import { idle } from './idle.js'
import { watchValley } from './world.js'
import { lastLight } from './last-light.js'
import { walkValley, printRidge } from './laila.js'

// A fixed engraving and a separate type plate keep scrolling and pointer light cheap.
function layer(w,h,read=false){
  const c=document.createElement('canvas')
  c.width=w
  c.height=h
  return c.getContext('2d',{willReadFrequently:read})
}
// Yields between strips, so the caller can spread the work over several frames.
function* plate(w,h,dpr){
  const back=layer(Math.round(w*dpr),Math.round(h*dpr))
  const letters=layer(back.canvas.width,back.canvas.height)
  let seed=127
  const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  const ink=(grey,alpha=1)=>'rgba('+Math.round(grey*.92)+','+Math.round(grey*.96)+','+grey+','+alpha+')'
  const mobile=w<680
  // Sky, ramparts and broken bridge are drawn at print size before halftoning.
  const g=layer(1440,500,true)
  const poly=(tone,...points)=>{
    g.beginPath()
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
    g.closePath()
    g.fillStyle=ink(tone)
    g.fill()
  }
  const block=(tone,x,y,b,a)=>{g.fillStyle=ink(tone);g.fillRect(x,y,b,a)}
  const halo=g.createRadialGradient(1178,178,4,1178,178,430)
  halo.addColorStop(0,ink(235))
  halo.addColorStop(.21,ink(144))
  halo.addColorStop(.52,ink(44))
  halo.addColorStop(1,ink(9))
  g.fillStyle=halo
  g.fillRect(0,0,1440,500)
  const west=g.createRadialGradient(171,201,3,171,201,224)
  west.addColorStop(0,ink(105))
  west.addColorStop(1,ink(56,0))
  g.fillStyle=west
  g.fillRect(0,0,410,460)
  const horizon=g.createLinearGradient(0,10,0,390)
  horizon.addColorStop(0,'#55659500')
  horizon.addColorStop(.6,'#717faa40')
  horizon.addColorStop(1,'#707a9cbb')
  g.fillStyle=horizon
  g.fillRect(0,0,1440,500)
  const aspect=2.88*h/w
  const disc=(x,y,r,tone)=>{
    g.beginPath()
    g.ellipse(x,y,r*aspect,r,0,0,7)
    g.fillStyle=ink(tone)
    g.fill()
  }
  disc(1180,149,74,240)
  disc(1185,145,71,33)
  for(let i=0;i<650;i++){
    const x=rand()*1440
    g.fillStyle=ink(rand()>.42?12:184,.08)
    g.fillRect(x,96+Math.sin(x*.019)*14+rand()*172,rand()*158,1+rand()*3)
  }
  // Needles and ridges.
  function pine(x,y,size,tone){
    block(tone,x,y-size,1,size)
    for(let k=1;k<=8;k++){
      const b=y-size+k*.115*size
      const r=size*(.018+k*.02)*(.6+rand()*.45)
      poly(tone,x,b-size*.26,x-r,b,x,b-r*.36,x+r,b+rand()*2)
    }
  }
  for(let j=0;j<4;j++){
    let crag=0
    for(let x=0;x<1440;x++){
      if(x%90===0)yield
      const e=Math.abs((x-720)/720)
      crag=crag*.963+(rand()-.5)*8
      const y=342+j*46-195*e**1.65+Math.cos(x*.023+j)*21+Math.sin(x*.008+j*3)*34+crag
      const l=56-12*j+rand()*16
      block(l,x,y,1,510-y)
      if(j>0 && rand()<.36)pine(x,y+3,rand()*11*j+10,l)
    }
    const fog=g.createLinearGradient(0,222+j*38,0,420+j*28)
    fog.addColorStop(0,'#99a5c000')
    fog.addColorStop(1,'#99a5c074')
    g.fillStyle=fog
    g.fillRect(0,0,1440,500)
  }
  // Castle on the eastern ridge. Its lit windows are picked out after printing.
  const lights=[]
  function tower(x,y,b,roof){
    block(19,x-b/2,y,b,340-y)
    block(37,x-b/2,y,b*.28,338-y)
    block(14,x-b/2-2,y-2,b+4,5)
    if(roof){
      poly(13,x-b*.59,y,x,y-roof,x+b*.59,y)
      block(15,x-1,y-roof-12,2,16)
      block(14,x-4,y-roof-8,8,1.8)
    }else{
      for(let j=0;j<b;j+=7)block(13,x-b/2+j,y-7,4,7)
    }
    for(let k=y+12;k<303;k+=14){
      block(8,x-3,k,3,7)
      if(rand()<.4)lights.push([x-3,k])
    }
  }
  for(let x=845;x<1315;x++){
    const z=(x-845)%61-30
    const top=343-(x-845)*.08
    block(21,x,top,1,Math.abs(z)>25?178:46-Math.sqrt(625-z*z))
    if(x%7<4)block(20,x,top-5,1,6)
  }
  tower(1202,243,21,31)
  tower(1233,196,30,0)
  tower(1268,180,22,78)
  tower(1293,222,21,44)
  tower(1216,238,21,48)
  tower(1253,219,28,40)
  tower(1314,252,24,28)
  tower(1190,277,19,34)
  for(let x=0;x<1440;x++){
    if(x%90===0)yield
    const edge=Math.abs(x-720)/720
    const y=490-Math.pow(edge,1.55)*180-80*Math.exp(-(((x-1255)/85)**2))-96*Math.exp(-(((x-182)/103)**2))+rand()*12+Math.sin(x*.058)*4
    block(10+rand()*10,x,y,1,530-y)
    if(rand()<.21&&(x<96||x>266&&x<1168||x>1340))pine(x,y+7,18+rand()**3*113,10)
  }
  // A weathered blade on the nearer cliff.
  g.save()
  g.translate(183,312)
  g.rotate(-.128)
  poly(12,-5,0,-10,-134,10,-134,5,0)
  poly(175,0,-6,0,-132,8,-132,4,-35)
  block(16,-4,-181,8,54)
  for(let i=0;i<7;i++)block(90,-4,-143-i*5,8,1.5)
  poly(14,-40,-121,-30,-132,-6,-137,0,-142,6,-137,30,-132,40,-121,32,-124,0,-128,-32,-124)
  poly(12,0,-196,-9,-183,0,-174,9,-183)
  g.restore()
  // Print the plate as small glyphs, retaining the silhouettes underneath.
  back.scale(dpr,dpr)
  letters.scale(dpr,dpr)
  back.drawImage(g.canvas,0,0,w,h)
  back.fillStyle='rgba(6,7,10,.64)'
  back.fillRect(0,0,w,h)
  const data=g.getImageData(0,0,1440,500).data
  const step=mobile ? 2 : 3.85
  back.font=step*1.72+'px monospace'
  for(let y=0;y<h;y+=step*1.55){
    yield
    for(let x=0;x<w;x+=step){
      const value=data[(Math.floor(y/h*500)*1440+Math.floor(x/w*1440))*4+2]/255
      if(value<.084&&rand()>.09)continue
      const ch='.,:;+-/xvX#W@'[Math.floor(12*Math.min(1,value+rand()*.16))]
      back.fillStyle=ink(Math.round(225*value+30),.44+.43*rand())
      back.fillText(ch,x,y+step)
    }
  }
  // Generate the wordmark from Geist, then set it in a denser grid of type.
  const mask=layer(Math.round(w),Math.round(h),true)
  mask.font='600 100px Geist, sans-serif'
  const size=100*w*(mobile ? .645 : .615)/mask.measureText('certifa').width
  mask.font='600 '+size+'px Geist, sans-serif'
  mask.textAlign='center'
  mask.fillText('certifa',w*.49,h*(mobile ? .734 : .769))
  const alpha=mask.getImageData(0,0,mask.canvas.width,mask.canvas.height).data
  letters.font=step*1.84+'px monospace'
  for(let y=0;y<h;y+=step*1.54){
    yield
    for(let x=0;x<w;x+=step){
      const opacity=alpha[4*(Math.floor(y)*mask.canvas.width+Math.floor(x))+3] || 0
      if(opacity<110)continue
      const brightness=Math.min(1,1.04-y/h*.63+rand()*.26)
      letters.fillStyle=ink(244,brightness)
      letters.fillText('.,:;i+xtfX#%@'[Math.floor(brightness*12)],x,y+step)
    }
  }
  printRidge(back,w,h)
  return {back:back.canvas,letters:letters.canvas,lights}
}

export function lightValley(canvas){
  const row=canvas.closest('.foot').querySelector('.foot-row')
  const up=document.createElement('a')
  up.href='#top'
  up.textContent='Back to top ↑'
  row.lastElementChild.before(up)
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  const reduced=matchMedia('(prefers-reduced-motion:reduce)')
  let scene,visible=false,frame=0,last=-100,w,h,x=.48,y=.5,lit=0,over=false
  let world,elapsed=0
  const sword=lastLight(canvas,reduced,wake)
  watchValley(next=>{
    if(next.laila!==world?.laila||next.traveller!==world?.traveller)elapsed=0
    world=next
    const n=Math.min(9,world.count)
    canvas.setAttribute('aria-label','certifa. '+n+' castle '+(n===1?'window':'windows')+' lit.'+
      (world.tower?' A beacon shines on the watchtower.':'')+
      (world.bridge?' Lanterns line the bridge.':'')+
      (world.traveller?' A traveller crosses the bridge.':'')+
      (world.laila?' Laila is on the ridge.':''))
    wake()
  })
  // Print the plate in idle time, ahead of the visitor. A resize keeps the old one meanwhile.
  let job=0
  function print(){
    const width=canvas.clientWidth,height=canvas.clientHeight,id=++job
    if(!width||!height)return
    const dpr=Math.min(2,devicePixelRatio),work=plate(width,height,dpr)
    function strip(deadline){
      if(id!==job)return
      const until=performance.now()+Math.min(8,Math.max(4,deadline.timeRemaining()))
      let step
      do step=work.next()
      while(!step.done&&performance.now()<until)
      if(!step.done){idle(strip,{timeout:120});return}
      scene=step.value;w=width;h=height
      canvas.width=scene.back.width
      canvas.height=scene.back.height
      ctx.setTransform(dpr,0,0,dpr,0,0)
      wake()
    }
    idle(strip,{timeout:120})
  }
  function wake(){
    if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)
  }
  function draw(now){
    frame=0
    if(!visible||document.hidden||!scene)return
    if(!reduced.matches){
      wake()
      if(now-last<(sword.animating(now)?14:world.laila&&elapsed<9?31:50))return
      elapsed+=Math.min(.1,(now-last)/1000)
    }
    last=now
    const t=reduced.matches?0:now/1000
    ctx.drawImage(scene.back,0,0,w,h)
    ctx.drawImage(scene.letters,0,0,w,h)
    ctx.save()
    ctx.scale(w/1440,h/500)
    ctx.globalAlpha=.9
    ctx.strokeStyle='#12141d'
    ctx.lineWidth=2.2
    for(let j=0;j<7;j++){
      const a=1320-(t*17+j*26)%498,b=147+Math.cos(j*2.7+t*.6)*20-j*4
      const rise=4*Math.sin(j+t*4.5)
      ctx.beginPath()
      ctx.moveTo(a-6,b-rise)
      ctx.lineTo(a,b)
      ctx.lineTo(a+6,b-rise)
      ctx.stroke()
    }
    ctx.restore()
    ctx.fillStyle='#cdd7f9'
    for(let i=0;i<140;i++){
      const sx=(i*117.7+t*(2+i%8))%w
      const sy=(i**2*4.37+t*(1+i%3))%h
      ctx.globalAlpha=.23+.17*Math.sin(i+t)
      ctx.fillRect(sx,sy,i%7?1:2,1.4)
    }
    ctx.globalAlpha=1
    lit=reduced.matches?0:lit+((+over)-lit)*.18
    if(lit>.01){
      const glow=ctx.createRadialGradient(x*w,y*h,0,x*w,y*h,w*.135)
      glow.addColorStop(0,'rgba(169,195,255,'+.27*lit+')')
      glow.addColorStop(1,'rgba(126,157,225,0)')
      ctx.fillStyle=glow
      ctx.globalCompositeOperation='lighter'
      ctx.fillRect(0,0,w,h)
      ctx.globalCompositeOperation='source-over'
    }
    sword.draw(ctx,w,h,now,t,scene,world,elapsed)
    if(world.laila)walkValley(ctx,w,h,elapsed,reduced.matches)
  }
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return
    const bounds=canvas.getBoundingClientRect()
    x=(e.clientX-bounds.left)/w
    y=(e.clientY-bounds.top)/h
    over=true
  })
  canvas.addEventListener('pointerleave',()=>over=false)
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    wake()
  },{threshold:.18}).observe(canvas)
  document.fonts.ready.then(()=>new ResizeObserver(print).observe(canvas))
  reduced.addEventListener('change',wake)
  document.addEventListener('visibilitychange',wake)
}
