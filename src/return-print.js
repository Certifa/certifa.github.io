import { positionKey, read } from './books.js'

const turn=2*Math.PI
const smooth=(a,b,t)=>{
  const p=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return p*p*(3-2*p)
}

export function returnPrint(entry,trip,print){
  const cover=entry && !entry.hidden && entry.querySelector('.picture')
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  const canvas=document.getElementById('shelf-flight')
  const events=new AbortController()
  let frame
  function finish(){
    events.abort()
    cancelAnimationFrame(frame)
    entry?.classList.remove('landing')
    canvas?.dispatchEvent(new Event('interrupt'))
    if(canvas)canvas.width=canvas.height=1
  }
  const opts={passive:true,signal:events.signal}
  for(const name of ['pagehide','wheel','pointerdown','touchstart','keydown','resize']){
    window.addEventListener(name,finish,opts)
  }
  still.addEventListener('change',finish,opts)
  document.addEventListener('visibilitychange',finish,opts)

  // Restore after applying filters and sorting. On rotation the same card
  // stays at the same relative height, even if it moved to another grid row.
  const reflow=cover && (innerWidth!==trip.width || innerHeight!==trip.height)
  function align(){
    if(events.signal.aborted)return
    let top=trip.scroll
    if(reflow){
      const rect=cover.getBoundingClientRect()
      top=scrollY+rect.top+rect.height/2-trip.y*innerHeight/trip.height
    }
    scrollTo({top,behavior:'instant'})
  }
  align()
  // Back can apply the old document's pixel offset after pageshow. Re-anchor
  // once layout has settled, unless the visitor has already taken control.
  if(reflow){
    window.addEventListener('pageshow',()=>requestAnimationFrame(align),opts)
    document.fonts.ready.then(align)
    requestAnimationFrame(align)
  }
  if(trip.keyboard && cover)entry.querySelector('h2 a').focus({preventScroll:true})
  const scene=cover && cover.querySelector('canvas')?.dataset.scene
  if(!scene || !trip.animate || still.matches || !canvas || document.hidden){
    const done=()=>document.fonts.ready.then(()=>requestAnimationFrame(()=>{align();finish()}))
    if(reflow && document.readyState!=='complete')window.addEventListener('pageshow',done,opts)
    else done()
    return
  }
  const gallery=trip.view==='gallery'
  const img=cover.querySelector('img')
  if(gallery)img.loading='eager'
  const ctx=canvas.getContext('2d')
  const plate=ctx && print(scene,trip.w,trip.h)
  if(!plate){finish();return}
  const ratio=Math.min(devicePixelRatio,1.75,2200/innerWidth,1700/innerHeight)
  canvas.width=Math.ceil(innerWidth*ratio)
  canvas.height=Math.ceil(innerHeight*ratio)
  ctx.scale(ratio,ratio)
  const {cells,step}=plate
  const progress=read(positionKey(trip.book),0)
  const color=scene==='lantern'?'#ffdda0':'#d7e4ff'
  const span=trip.mini?655:810
  let seed=127
  const random=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  for(const c of cells){
    c.x-=trip.w/2
    c.y-=trip.h/2
    const u=c.x/trip.w,v=c.y/trip.h
    c.angle=Math.atan2(v,u)
    const order={
      ship:.5-u,void:Math.hypot(u,v)*1.6,gavel:.5+u,lantern:.5+v,
      camera:.5-u,bolt:.5-v,printer:.5+v,cicada:Math.abs(u)*2,road:.5-v
    }[scene]??.5
    c.delay=.13*order+.16*random()**3
    c.spin=(scene==='void'?4.8:1.55)*(.45+random())
    c.dust=random()
  }
  const start=performance.now()
  let last=-100
  entry.classList.add('landing')
  const initialY=scrollY
  if(!reflow)window.addEventListener('scroll',()=>{
    if(Math.abs(scrollY-initialY)>2)finish()
  },opts)
  function draw(now){
    const t=Math.max(0,(now-start)/span)
    if(t>=1){finish();return}
    frame=requestAnimationFrame(draw)
    if(now-last<12)return
    last=now
    const box=cover.getBoundingClientRect()
    const tx=box.left+box.width/2,ty=box.top+box.height/2
    if(ty<0 || ty>innerHeight || !box.width){finish();return}
    const arc=Math.min(96,innerHeight*.12)
    const radius=gallery?Math.min(31,box.height*.22):box.width/2
    ctx.clearRect(0,0,innerWidth,innerHeight)
    // Let the ink read against the library without the labels competing.
    ctx.globalAlpha=.74*smooth(.015,.16,t)*(1-smooth(.36,.72,t))
    ctx.fillStyle='#07080b'
    ctx.fillRect(0,0,innerWidth,innerHeight)
    ctx.font=step*1.76+'px monospace'
    ctx.fillStyle=color
    const bendX=trip.mini?Math.min(65,innerWidth*.11):0
    const bendY=trip.mini?arc*.53:-arc*.7
    // Each printed character unwinds at its own depth, then finds a point
    // on the rim. Use the live cover bounds while fonts and badges settle.
    for(const c of cells){
      const p=smooth(.1+c.delay,.48+c.delay,t)
      if(p===1)continue
      const lift=4*p*(1-p)
      const a=c.angle+p*c.spin
      const d=radius*p+lift*28*c.dust**3
      const scale=(1-p)**2
      const x=trip.x+(tx-trip.x)*p+c.x*scale+Math.cos(a)*d+lift*bendX
      const y=trip.y0+(ty-trip.y0)*p+c.y*scale+Math.sin(a)*d+lift*bendY
      const ink=c.tone*(trip.mini?smooth(0,.12,t):.9)*(1-smooth(.035,.65,p)*(c.dust>.15?.97:.42))*(1-smooth(.7,1,p))
      if(ink<.045)continue
      ctx.globalAlpha=ink
      ctx.fillText(p>.22&&c.dust<.05?'+':c.char,x,y)
    }
    // A tapered trail of punctuation leads the scattered characters home.
    for(let i=0;i<48;i++){
      const u=i/48
      const p=smooth(.14+u*.14,.525+u*.14,t)
      if(!p||p===1)continue
      const lift=4*p*(1-p)
      const x=trip.x+(tx-trip.x)*p+lift*bendX
      const y=trip.y0+(ty-trip.y0)*p+lift*bendY
      ctx.globalAlpha=lift*(1-u)
      ctx.fillText(i===0?'+':i%4?'·':':',x,y+Math.sin(i*9)*u*9)
    }
    if(t<.29)return
    ctx.save()
    ctx.translate(tx,ty)
    const light=smooth(.29,.55,t)*(1-smooth(.72,1,t))
    ctx.globalAlpha=light
    const bloom=ctx.createRadialGradient(0,0,radius*.7,0,0,radius*2.7)
    bloom.addColorStop(0,color+'62')
    bloom.addColorStop(.38,color+'21')
    bloom.addColorStop(1,color+'00')
    ctx.fillStyle=bloom
    ctx.fillRect(-radius*3,-radius*3,radius*6,radius*6)
    if(img.complete && img.naturalWidth){
      ctx.save()
      const r=radius*(1+.34*(1-smooth(.36,.7,t)))
      ctx.beginPath()
      ctx.arc(0,0,r,0,turn)
      ctx.clip()
      ctx.globalAlpha=smooth(.39,.57,t)*(1-smooth(.68,.95,t))
      ctx.drawImage(img,-r,-r,r*2,r*2)
      ctx.restore()
    }
    // A glint traces exactly the saved portion of the rim.
    const a=-Math.PI*.5
    const b=a+turn*(progress>0?progress/100:1)*smooth(.39,.84,t)
    ctx.beginPath()
    ctx.arc(0,0,radius+4,a,b)
    ctx.lineWidth=1.35
    ctx.strokeStyle=color
    ctx.stroke()
    ctx.translate(Math.cos(b)*(radius+4),Math.sin(b)*(radius+4))
    ctx.fillStyle='#f9fbff'
    ctx.beginPath()
    for(let i=0;i<8;i++){
      const len=i%2?1.35:8
      ctx.lineTo(Math.cos(i*turn/8)*len,Math.sin(i*turn/8)*len)
    }
    ctx.fill()
    ctx.restore()
    ctx.fillStyle=color
  }
  draw(start)
}

