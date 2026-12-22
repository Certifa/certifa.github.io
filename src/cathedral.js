import { watchValley } from './world.js'
import { laila } from './laila.js'

import { enterLibrary } from './eclipse.js'

// The archive is printed once per size. Only dust and candlelight move.
function drawHall(w,h,dpr){
  const sheet=document.createElement('canvas')
  sheet.width=Math.round(w*dpr)
  sheet.height=Math.round(h*dpr)
  const out=sheet.getContext('2d')
  out.scale(dpr,dpr)
  const plate=document.createElement('canvas')
  plate.width=1500
  plate.height=650
  const p=plate.getContext('2d')
  let seed=127
  const rnd=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  const gray=l=>'rgb('+l+','+l+','+l+')'
  const box=(x,y,b,a,l)=>{p.fillStyle=gray(l);p.fillRect(x,y,b,a)}
  function path(l,...coords){
    p.fillStyle=gray(l)
    p.beginPath()
    for(let i=0;i<coords.length;i+=2)p.lineTo(coords[i],coords[i+1])
    p.closePath()
    p.fill()
  }
  function line(l,b,...pts){
    p.lineWidth=b
    p.strokeStyle=gray(l)
    p.beginPath()
    for(let i=0;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1])
    p.stroke()
  }
  function circle(x,y,r,l,b=0){
    p.beginPath()
    p.arc(x,y,r,0,Math.PI*2)
    if(b){p.strokeStyle=gray(l);p.lineWidth=b;p.stroke()}
    else {p.fillStyle=gray(l);p.fill()}
  }
  function arch(x,y,r,b,l){
    p.beginPath()
    p.moveTo(x-r,550)
    p.lineTo(x-r,y)
    p.quadraticCurveTo(x-r,y-r*.88,x,y-r*1.52)
    p.quadraticCurveTo(x+r,y-r*.88,x+r,y)
    p.lineTo(x+r,550)
    if(b){p.strokeStyle=gray(l);p.lineWidth=b;p.stroke()}
    else {p.fillStyle=gray(l);p.fill()}
  }
  const halo=p.createRadialGradient(750,297,18,750,297,650)
  halo.addColorStop(0,'#e1e1e1')
  halo.addColorStop(.38,'#666')
  halo.addColorStop(1,'#080808')
  p.fillStyle=halo;p.fillRect(0,0,1500,650)
  for(const s of [-1,1]){
    for(let a=0;a<3;a++){
      const x=750+s*(288+a*212)
      arch(x,163,86,0,85-a*22)
      arch(x,163,89,13,16)
      for(let j=-2;j<=2;j++)box(x+j*29,95,5,440,24)
      for(let j=0;j<7;j++)box(x-78,128+j*63,155,4,36)
    }
  }
  for(const b of [219,204,186,172])arch(750,270,b,10,b===204?85:24)
  arch(750,268,163,0,220)
  for(let i=0;i<800;i++)box(600+rnd()*300,145+rnd()*338,4+rnd()*5,3+rnd()*12,115+rnd()*140)
  // Stone tracery and the circular window.
  for(let i=-2;i<=2;i++){
    const x=750+i*62,y=398-11*Math.abs(i)**2
    arch(x,y,31,9,24)
    box(x-1.6,y-19,4,160,50)
    circle(x,y-20,7,29,4)
  }
  circle(750,208,122,16)
  circle(750,208,116,174,3)
  circle(750,208,106,223)
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8
    const x=750+Math.cos(a)*86,y=208+Math.sin(a)*86
    line(17,7,750,208,x,y)
    circle(x,y,15,30,6)
    circle(x,y,5,255)
  }
  circle(750,208,64,16,6)
  circle(750,208,42,18)
  circle(750,208,39,255,5)
  circle(754,205,36,21)
  const lamps=[]
  for(const s of [-1,1]){
    p.save()
    if(s<0){p.translate(1500,0);p.scale(-1,1)}
    // The tall outer stacks recede towards the light.
    for(let j=0;j<11;j++){
      const y=18+j*48
      box(1058,y,460,48,11)
      for(let x=1060;x<1500;){
        const bw=5+rnd()*13,bh=21+rnd()*24,tone=12+rnd()*58
        box(x,y+47-bh,bw-2,bh,tone)
        box(x,y+55-bh,bw-2,2,tone+30)
        box(x,y+40,bw-2,1,tone+20)
        x+=bw
      }
      box(1058,y+46,460,4,62)
    }
    for(const x of [949,1065,1295]){
      const b=x===949?32:48
      box(x-b,0,b*2,550,13)
      for(let j=0;j<5;j++)box(x-b+j*11,0,4,520,75-j*13)
      for(let y=0;y<550;y+=75)box(x-b,y,b*2,4,9)
      for(let j=0;j<4;j++)box(x-b-8,486+j*9,b*2+16,8,50-j*11)
      box(x-b-12,509,2*b+25,41,12)
      path(28,x-b-34,20,x-b-8,21,x-b-8,310,x-b-24,293,x-b-34,320)
      line(71,2,x-b-31,20,x-b-31,306)
    }
    p.restore()
  }
  const haze=p.createRadialGradient(743,390,35,743,390,450)
  haze.addColorStop(0,'#ffffff82')
  haze.addColorStop(1,'#9b9b9b00')
  p.fillStyle=haze;p.fillRect(0,0,1500,545)
  for(let j=0;j<35;j++){
    const x=610+rnd()*290
    p.globalAlpha=.044
    path(255,x,224,x+15,198,x-140,579,x-206,583)
  }
  p.globalAlpha=1
  box(0,526,1500,124,10)
  for(let i=0;i<7;i++){
    box(520-i*42,515+i*20,460+i*84,7,158-i*17)
    box(520-i*42,522+i*20,460+i*84,13,20)
  }
  for(let j=0;j<135;j++){
    const x=750+(rnd()>.5?1:-1)*(258+rnd()*464),y=547+rnd()*66
    const a=rnd()*58
    box(x,y-a,6,a,65)
    const flame=y-a-5
    circle(x+3,flame,3,242)
    lamps.push([x+3,flame])
  }
  // A reader in silhouette at the head of the stairs.
  circle(742,396,14,9)
  path(7,729,404,720,413,716,440,708,490,688,511,737,504,755,514,774,508,764,465,765,416,752,405)
  path(20,749,418,755,424,759,470,764,501,751,477)
  line(8,9,730,497,728,519)
  line(8,9,753,496,755,519)
  line(12,6,761,420,784,439,798,428)
  line(13,5,803,379,791,516)
  path(14,802,375,814,390,802,400,792,390)
  circle(802,390,5,252)

  const scale=h/650
  const x0=w*(w<480 ? .70 : .572)-750*scale
  out.drawImage(plate,x0,0,1500*scale,h)
  out.fillStyle='#080911a8'
  out.fillRect(0,0,w,h)
  const pixels=p.getImageData(0,0,1500,650).data
  const pitch=w<460?2.45:3.3
  out.font=pitch*1.76+'px monospace'
  for(let y=0;y<h;y+=pitch*1.48){
    for(let x=0;x<w;x+=pitch){
      const u=Math.floor((x-x0)/scale)
      if(u<0||u>=1500)continue
      const v=pixels[4*(Math.floor(y/scale)*1500+u)]/255
      if(v<.065)continue
      out.fillStyle='rgba(212,222,247,'+Math.min(1,.08+v*(.85+rnd()*.4))+')'
      out.fillText(' .:;=+ixX#%@'[Math.min(11,Math.floor(v*12+rnd()*1.7))],x,y+pitch)
    }
  }
  // Carry the leading of the travelling window through the last layer of
  // printed type. The fine bars would otherwise fall between character cells.
  out.save()
  out.translate(x0+750*scale,208*scale)
  out.scale(scale,scale)
  const rim=(x,y,r,width,color)=>{
    out.beginPath()
    out.arc(x,y,r,0,Math.PI*2)
    out.lineWidth=width
    out.strokeStyle=color
    out.stroke()
  }
  const lead='#0d101c91'
  rim(0,0,116,3,'#d7e2ff99')
  rim(0,0,108,7,lead)
  rim(0,0,64,5,lead)
  rim(0,0,39,4,'#e5edffc9')
  out.fillStyle=lead
  for(let j=0;j<16;j++){
    out.rotate(Math.PI/8)
    out.fillRect(40,-2.5,31,5)
    rim(86,0,15,5,lead)
  }
  out.restore()
  return {sheet,lamps,scale,x0,rose:{x:x0+750*scale,y:208*scale,r:116*scale}}
}

export function cathedral(canvas){
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  const arrival=enterLibrary(canvas,still)
  let visible=false,frame=0,last=-100,w,h,hall
  let companion=false
  watchValley(world=>{companion=world.laila;wake()})
  function wake(){
    if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)
  }
  function draw(now){
    frame=0
    if(!visible||document.hidden)return
    if(!still.matches){
      wake()
      if(hall && now-last<55)return
    }
    last=now
    const t=still.matches?0:now/1000
    if(!hall||w!==canvas.clientWidth||h!==canvas.clientHeight){
      w=canvas.clientWidth;h=canvas.clientHeight
      if(!w||!h)return
      const dpr=Math.min(devicePixelRatio,2)
      hall=drawHall(w,h,dpr)
      canvas.width=hall.sheet.width;canvas.height=hall.sheet.height
      ctx.setTransform(dpr,0,0,dpr,0,0)
      if(arrival)arrival(hall.rose)
    }
    ctx.drawImage(hall.sheet,0,0,w,h)
    ctx.save()
    ctx.translate(hall.x0,0)
    ctx.scale(hall.scale,hall.scale)
    ctx.fillStyle='#ffe2ab'
    ctx.shadowColor='#ffad53'
    ctx.shadowBlur=6
    for(const [x,y] of hall.lamps){
      ctx.globalAlpha=.42+.36*Math.sin(t*4+x)*Math.cos(t*2+y)
      ctx.fillRect(x,y,3.8,7)
    }
    ctx.shadowBlur=0
    if(companion)laila(ctx,850,523,57,t,'nap')
    ctx.fillStyle='#e7eafa'
    for(let i=0;i<160;i++){
      ctx.globalAlpha=.23+.19*Math.sin(i+t)
      ctx.fillRect((i*179+t*9)%1500,550-((i*71+t*(4+i%9))%550),2,2)
    }
    ctx.restore()
  }
  if(arrival){
    visible=true
    draw(performance.now())
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(canvas)
  new ResizeObserver(wake).observe(canvas)
  still.addEventListener('change',wake)
  document.addEventListener('visibilitychange',wake)
}
