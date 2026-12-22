// A single travelling light. The old page recedes underneath this transparent
// canvas while the live archive (including its search controls) is available.
const turn=Math.PI*2
const smooth=(a,b,t)=>{
  const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return x*x*(3-2*x)
}

export function enterLibrary(art,still){
  let moon
  try{
    const raw=sessionStorage.getItem('certifa.eclipse')
    if(!raw)return
    sessionStorage.removeItem('certifa.eclipse')
    moon=JSON.parse(raw)
  }catch{return}
  if(!moon || still.matches || document.hidden || location.search ||
    performance.getEntriesByType('navigation')[0]?.type!=='navigate' ||
    ![moon.x,moon.y,moon.r,moon.phase,moon.time].every(Number.isFinite) ||
    Date.now()-moon.time>3500 || moon.r<=0 || moon.r>100)return

  const canvas=document.getElementById('rose-flight')
  const g=canvas?.getContext('2d')
  if(!g)return
  let started=false
  return rose=>{
    if(started)return
    started=true
    const box=art.getBoundingClientRect()
    const end={x:box.left+rose.x,y:box.top+rose.y,r:rose.r}
    const narrow=innerWidth<700
    const peak=Math.max(moon.r,Math.min(innerHeight*.162,innerWidth*.143,145))
    const lift=moon.y<peak ? peak*.62 : narrow ? -Math.min(24,moon.y*.27) : peak*.44
    // Keep the backing store local to the arc, even on an ultrawide display.
    const pad=peak*2.35
    const left=Math.max(0,Math.floor(Math.min(moon.x,end.x)-pad))
    const top=Math.max(0,Math.floor(Math.min(moon.y,end.y)-pad+Math.min(0,lift)))
    const width=Math.ceil(Math.min(innerWidth,Math.max(moon.x,end.x)+pad)-left)
    const height=Math.ceil(Math.min(innerHeight,Math.max(moon.y,end.y)+pad+Math.max(0,lift))-top)
    const ratio=Math.min(2,devicePixelRatio)
    canvas.width=Math.ceil(width*ratio)
    canvas.height=Math.ceil(height*ratio)
    Object.assign(canvas.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'})
    const root=document.documentElement.style
    root.setProperty('--moon-x',moon.x+'px')
    root.setProperty('--moon-y',moon.y+'px')
    const print=engrave(peak,ratio)
    const duration=narrow?860:1040
    const signal=new AbortController()
    let frame,epoch
    function finish(){
      cancelAnimationFrame(frame)
      signal.abort()
      root.removeProperty('--moon-x')
      root.removeProperty('--moon-y')
      art.style.removeProperty('opacity')
      canvas.remove()
    }
    const options={once:true,passive:true,signal:signal.signal}
    for(const type of ['pagehide','wheel','pointerdown','keydown','input','resize','scroll']){
      window.addEventListener(type,finish,options)
    }
    still.addEventListener('change',finish,options)
    document.addEventListener('visibilitychange',finish,options)

    function render(now){
      epoch??=now
      const t=Math.max(0,(now-epoch)/duration)
      if(t>=1){finish();return}
      const path=smooth(.08,.848,t)
      const push=smooth(.01,.39,t)
      const settle=smooth(.39,.858,t)
      const x=moon.x+(end.x-moon.x)*path
      const y=moon.y+(end.y-moon.y)*path+4*path*(1-path)*lift
      const r=moon.r+(peak-moon.r)*push+(end.r-peak)*settle
      const glass=smooth(.17,.57,t)
      art.style.opacity=String(smooth(.54,.91,t))
      g.setTransform(ratio,0,0,ratio,0,0)
      g.clearRect(0,0,width,height)
      g.translate(x-left,y-top)
      g.globalAlpha=1-smooth(.79,.995,t)
      paint(g,print,r,t,glass,moon.phase)
      frame=requestAnimationFrame(render)
    }
    render(performance.now())
  }
}

// Preprint a layer of the same tiny letters as the hall, with light between
// the sixteen mullions. Scale the print as a whole instead of retyping it.
function engrave(peak,ratio){
  const c=document.createElement('canvas')
  c.width=c.height=Math.ceil(2*peak*ratio)
  const p=c.getContext('2d')
  p.translate(c.width/2,c.height/2)
  p.scale(ratio,ratio)
  const pitch=Math.max(2.15,peak/32)
  p.font=pitch*1.8+'px monospace'
  let seed=127
  const rnd=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  for(let y=-peak;y<peak;y+=pitch*1.49){
    for(let x=-peak;x<peak;x+=pitch){
      const d=Math.hypot(x,y)/peak
      if(d>1)continue
      const light=.28+.38*Math.abs(Math.sin(8*Math.atan2(y,x)))+.34*rnd()
      p.fillStyle='rgba(226,234,255,'+light+')'
      p.fillText('.:;=+ixX#%@'[Math.floor(10*light)],x,y)
    }
  }
  return c
}

function paint(g,print,r,t,glass,phase){
  const alpha=g.globalAlpha
  const ring=(x,y,radius,fill,line=0)=>{
    g.beginPath()
    g.arc(x,y,radius,0,turn)
    if(line){g.lineWidth=line;g.strokeStyle=fill;g.stroke()}
    else {g.fillStyle=fill;g.fill()}
  }
  const flare=Math.sin(Math.PI*smooth(.01,.86,t))
  const halo=g.createRadialGradient(0,0,r*.75,0,0,r*2.25)
  halo.addColorStop(0,'rgba(200,218,255,.62)')
  halo.addColorStop(.24,'rgba(142,168,228,'+(.10+.11*flare)+')')
  halo.addColorStop(1,'rgba(108,141,221,0)')
  ring(0,0,r*2.25,halo)
  g.save()
  g.rotate(-.16*flare)
  ring(0,0,r,'#0a0b10')
  g.save()
  g.beginPath()
  g.arc(0,0,r*.988,0,turn)
  g.clip()
  g.fillStyle='#4b5672'
  g.fillRect(-r,-r,r*2,r*2)
  g.drawImage(print,-r,-r,2*r,2*r)
  // The lunar shadow contracts into the dark central boss.
  const close=smooth(0,.18,t)
  ring(-r*(1-phase)*1.6*(1-close),-r*(1-phase)*.33*(1-close),r*(.986-.65*glass),'#0a0b10')
  g.restore()
  ring(0,0,r,'#e7edff',1.25)
  if(glass>0){
    const stone='#1b1e2b'
    g.globalAlpha=alpha*smooth(.18,.44,t)
    ring(0,0,.92*r,stone,.115*r)
    ring(0,0,.942*r,'#a8b7d8',.012*r)
    ring(0,0,.55*r,stone,.05*r)
    for(let i=0;i<16;i++){
      const span=smooth(.19+.008*(i%2),.49+.08*(i%2),t)
      g.rotate(turn/16)
      g.fillStyle=stone
      g.fillRect(.31*r,-.028*r,.43*r*span,.056*r)
      const bud=smooth(.29+.007*i,.46+.007*i,t)
      if(bud>0){
        ring(.74*r,0,.126*r*bud,stone,.05*r)
        ring(.74*r,0,.042*r*bud,'#f1f5ff')
      }
    }
    ring(0,0,.35*r,stone,.07*r)
    ring(0,0,.336*r,'#e4edff',.036*r)
    ring(.035*r,-.026*r,.31*r,'#10121b')
    g.globalAlpha=alpha*.26*smooth(.28,.8,t)
    g.drawImage(print,-r,-r,2*r,2*r)
  }
  g.restore()
  // Flecks of type lift off the rim, swing out and fall back into the glass.
  g.font=Math.max(7,r*.086)+'px monospace'
  g.fillStyle='#d3e2ff'
  for(let i=0;i<112;i++){
    const u=smooth(.044+.002*i,.67+.0017*i,t)
    if(!u||u===1)continue
    const burst=Math.sin(u*Math.PI)
    const d=r*(1+burst*(.08+(i*29%79)*.013))
    const a=turn*i*.618+u*(.24+i%5*.08)
    g.globalAlpha=alpha*burst*(.22+.075*(i%7))
    g.fillText('·:..+*;x'[i%8],d*Math.cos(a),d*Math.sin(a))
  }
  g.globalAlpha=alpha*(1-smooth(.36,.75,t))
  const angle=.4-turn*.59*smooth(0,.72,t)
  g.translate(Math.cos(angle)*r,Math.sin(angle)*r)
  g.fillStyle='#f8fbff'
  g.shadowColor='#dde8ff'
  g.shadowBlur=9
  g.beginPath()
  for(let j=0;j<8;j++){
    const a=j*turn/8,len=j%2 ? 1.8 : r*(.29+flare*.17)
    g.lineTo(Math.cos(a)*len,Math.sin(a)*len*(j%4?.68:1))
  }
  g.fill()
  g.shadowBlur=0
}

