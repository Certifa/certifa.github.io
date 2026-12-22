// The planet is printed at the display resolution. Only the small lights,
// orbital particles and the path to the focused link need to move.
function chart(w,h,dpr){
  function sheet(){
    const c=document.createElement('canvas')
    c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)
    const g=c.getContext('2d')
    g.scale(dpr,dpr)
    return g
  }
  const sky=sheet(),planet=sheet()
  const x=w*.5,y=h*.48,r=Math.min(w*.171,h*.19)
  let seed=2179
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function halo(g,radius,stops){
    const glow=g.createRadialGradient(x,y,0,x,y,radius)
    stops.forEach(([fraction,color])=>glow.addColorStop(fraction,color))
    g.fillStyle=glow
    g.fillRect(0,0,w,h)
  }
  function ellipse(g,a,b,color,angle=0){
    g.beginPath()
    g.ellipse(x,y,a,b,angle,0,Math.PI*2)
    g.lineWidth=.85;g.strokeStyle=color;g.stroke()
  }
  halo(sky,r*2.83,[[0,'#2c395a'],[.45,'#1b24394d'],[1,'#0a0a0a00']])
  sky.font='8px monospace'
  for(let i=0;i<1950;i++){
    const u=rand()*w,v=rand()*h
    const a=1-Math.hypot((u-x)/w,(v-y)/h)*1.54
    sky.fillStyle='rgba(195,212,253,'+Math.max(0,rand()*a*.8)+')'
    if(i%11===0)sky.fillText(i%3?'·':'+',u,v)
    else sky.fillRect(u,v,rand()*1.7,1)
  }
  ellipse(sky,w*.401,h*.395,'#899dcc45')
  sky.setLineDash([1.5,4])
  ellipse(sky,w*.37,h*.338,'#acb8cc59')
  ellipse(sky,w*.455,h*.444,'#929db146')
  sky.setLineDash([])
  for(let i=0;i<120;i++){
    const a=i/60*Math.PI,u=Math.cos(a),v=Math.sin(a)
    const len=i%5?2.5:6
    sky.beginPath()
    sky.moveTo(x+u*w*.401,y+v*h*.395)
    sky.lineTo(x+u*(w*.401+len),y+v*(h*.395+len))
    sky.strokeStyle=i%5?'#acbadb38':'#aabde278'
    sky.stroke()
  }
  // Inclined rings with a narrow gap and a soft band of loose rocks.
  function rings(g,front){
    g.save()
    g.translate(x,y)
    g.rotate(-.37)
    g.scale(1,.252)
    g.beginPath()
    g.rect(-3*r,front?0:-3*r,6*r,3*r)
    g.clip()
    for(let i=0;i<37;i++){
      const radius=r*(1.22+i*.021)
      if(i>19&&i<23)continue
      g.strokeStyle='rgba(179,202,255,'+((i%11?.045:.38)*(.38+rand()))+')'
      g.lineWidth=i%11?1:2.6
      g.beginPath();g.arc(0,0,radius,0,Math.PI*2);g.stroke()
    }
    for(let i=0;i<2500;i++){
      const a=rand()*Math.PI+(front?0:Math.PI),radius=r*(1.21+rand()**1.25*.92)
      if(radius>1.615*r&&radius<1.705*r)continue
      const u=Math.cos(a)*radius,v=Math.sin(a)*radius
      const a1=(2.18-radius/r)*rand()*(u>0?.75:1)
      g.fillStyle='rgba(201,218,250,'+a1+')'
      g.fillRect(u,v,.6+rand()*.95,1.8+rand()*2.9)
    }
    g.restore()
  }
  rings(sky,false)
  halo(planet,r*1.41,[[0,'#06070a'],[.698,'#a4bffe4f'],[.76,'#b1ceff20'],[1,'#6e9eff00']])
  const grad=planet.createRadialGradient(x+r*.31,y+r*.25,r*.16,x,y,r)
  grad.addColorStop(0,'#08090c')
  grad.addColorStop(.8,'#111724')
  grad.addColorStop(1,'#26334a')
  planet.beginPath();planet.arc(x,y,r,0,Math.PI*2);planet.fillStyle=grad;planet.fill()
  const pitch=Math.max(2.42,r*.029)
  planet.font=pitch*1.85+'px monospace'
  planet.textAlign='center'
  planet.textBaseline='middle'
  const ramp='.:;~+i1txX#%@'
  for(let j=-r;j<=r;j+=pitch*1.37){
    for(let i=-r;i<=r;i+=pitch){
      const u=i/r,v=j/r,d=u*u+v*v
      if(d>1)continue
      const depth=Math.sqrt(1-d)
      const band=v+.29*u+.06*Math.sin(u*4+v*12)+.042*Math.sin(depth*16-u*2)
      const ridges=.44+.24*Math.sin(band*24)+.16*Math.sin(band*61)+.14*rand()
      const light=Math.max(0,-.69*u-.64*v-.25*depth)
      const ink=Math.min(1,.075+rand()*.12+light*(.48+ridges)+.25*d**9)
      planet.fillStyle='rgba(211,226,255,'+ink+')'
      planet.fillText(ramp[Math.min(12,Math.floor((ink+rand()*.19)*11))],x+i,y+j)
    }
  }
  ellipse(planet,r,r,'#c7ddff77')
  planet.beginPath()
  planet.arc(x,y,r,Math.PI*.98,Math.PI*1.57)
  planet.strokeStyle='#e3edff'
  planet.shadowColor='#aacbff';planet.shadowBlur=8;planet.lineWidth=1.6;planet.stroke()
  planet.shadowBlur=0
  // The original Certifa c, engraved into the dark hemisphere.
  const mask=sheet()
  mask.font='600 '+r*.86+'px Geist, sans-serif'
  mask.textAlign='center';mask.textBaseline='middle'
  mask.fillText('c',x,y-r*.03)
  const data=mask.getImageData(0,0,mask.canvas.width,mask.canvas.height).data
  planet.fillStyle='#e7edff'
  for(let v=y-r*.38;v<y+r*.4;v+=pitch){
    for(let u=x-r*.35;u<x+r*.35;u+=pitch){
      if(data[4*(Math.floor(v*dpr)*mask.canvas.width+Math.floor(u*dpr))+3]>69){
        planet.fillRect(u,v,pitch*.68,pitch*.68)
      }
    }
  }
  rings(planet,true)
  return {x,y,r,sky:sky.canvas,planet:planet.canvas}
}

export function orbit(){
  const stage=document.querySelector('#hubStage')
  const canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d')
  if(!ctx)return
  const nodes=[...stage.querySelectorAll('.node')]
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let map,w,h,frame=0,last=-100,visible=false,over=null,focus=null,signal=-2000
  function wake(){
    if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)
  }
  function draw(now){
    frame=0
    if(!visible||document.hidden)return
    if(!reduced.matches){
      wake()
      if(map&&now-last<42)return
    }
    last=now
    const t=reduced.matches?0:now/1000
    if(!map||w!==stage.clientWidth||h!==stage.clientHeight){
      w=stage.clientWidth;h=stage.clientHeight
      if(!w||!h)return
      const dpr=Math.min(devicePixelRatio,2)
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
      ctx.setTransform(dpr,0,0,dpr,0,0)
      map=chart(w,h,dpr)
    }
    const {x,y,r,sky,planet}=map
    ctx.clearRect(0,0,w,h)
    ctx.drawImage(sky,0,0,w,h)
    function star(a,b,size,color){
      ctx.shadowColor=color;ctx.shadowBlur=7
      ctx.fillStyle=color
      ctx.beginPath();ctx.arc(a,b,size,0,Math.PI*2);ctx.fill()
      ctx.shadowBlur=0
    }
    for(let i=0;i<3;i++){
      const a=t*(.14+i*.027)+i*2.21
      const rx=[.401,.37,.455][i],ry=[.395,.338,.444][i]
      star(x+Math.cos(a)*w*rx,y+Math.sin(a)*h*ry,i===0?2.6:1.75,i===2?'#f6d4a9':'#b5cbff')
    }
    nodes.forEach((node,i)=>{
      const dx=node.offsetLeft-x,dy=node.offsetTop-y
      const active=node===(over||focus)
      ctx.setLineDash(active?[]:[2,5])
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy)
      ctx.strokeStyle=active?'#a1bdffbc':'#95b3ff4a'
      ctx.lineWidth=active?1.2:.85;ctx.stroke()
      const phase=(t*(active?.62:.17)+i*.381)%1
      if(phase>.45)star(x+phase*dx,y+phase*dy,active?2.75:1.45,active?'#e1efff':'#8cafff')
    })
    ctx.setLineDash([])
    ctx.drawImage(planet,0,0,w,h)
    // A copy or successful send emits a single ripple from the seal.
    const progress=(now-signal)/1020
    if(!reduced.matches&&progress<1){
      ctx.beginPath()
      ctx.arc(x,y,r*(.36+1.85*progress),0,Math.PI*2)
      ctx.strokeStyle='rgba(182,208,255,'+.65*(1-progress)**2+')'
      ctx.lineWidth=1.5;ctx.stroke()
    }
    const phase=t*.29
    const a=Math.cos(phase)*r*1.85,b=Math.sin(phase)*r*.47
    if(Math.sin(phase)>0||Math.abs(a)>r)star(x+a*.932+b*.362,y-a*.362+b*.932,2,'#d7e3ff')
    for(let i=0;i<58;i++){
      const u=6+(i*93.71)%(w-12),v=6+(i*113.32)%(h-12)
      if(Math.hypot(u-x,v-y)<r*1.15)continue
      ctx.fillStyle='rgba(220,230,255,'+(.34+.33*Math.sin(t*1.1+i))+')'
      ctx.fillRect(u-2,v,5,1);ctx.fillRect(u,v-2,1,5)
    }
  }
  for(const node of nodes){
    node.addEventListener('pointerenter',()=>{over=node;wake()})
    node.addEventListener('pointerleave',()=>{over=null;wake()})
    node.addEventListener('focus',()=>{focus=node;wake()})
    node.addEventListener('blur',()=>{focus=null;wake()})
  }
  stage.addEventListener('signal',()=>{signal=performance.now();wake()})
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(stage)
  new ResizeObserver(wake).observe(stage)
  document.fonts.ready.then(()=>{map=null;wake()})
  reduced.addEventListener('change',wake)
  document.addEventListener('visibilitychange',wake)
}

