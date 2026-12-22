import { rememberLaila } from './world.js'

// A window on Utrecht. Background and foreground are separate prints so the
// rain can pass behind the glass and the cat stays perfectly dry.
function printWindow(width){
  const tone=document.createElement('canvas')
  tone.width=1200
  tone.height=870
  const p=tone.getContext('2d',{willReadFrequently:true})
  const lights=[]
  let seed=5629
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const gray=l=>'rgb('+l+','+l+','+l+')'
  const box=(x,y,w,h,l)=>{p.fillStyle=gray(l);p.fillRect(x,y,w,h)}
  function path(l,b,...xy){
    p.beginPath()
    for(let i=0;i<xy.length;i+=2)p.lineTo(xy[i],xy[i+1])
    if(b){p.strokeStyle=gray(l);p.lineWidth=b;p.stroke()}
    else {p.closePath();p.fillStyle=gray(l);p.fill()}
  }
  function ellipse(x,y,rx,ry,l,b=0){
    p.beginPath()
    p.ellipse(x,y,rx,ry,0,0,Math.PI*2)
    if(b){p.strokeStyle=gray(l);p.lineWidth=b;p.stroke()}
    else{p.fillStyle=gray(l);p.fill()}
  }
  function glow(x,y,r,l){
    const g=p.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,gray(l));g.addColorStop(1,'rgba(0,0,0,0)')
    p.fillStyle=g;p.fillRect(x-r,y-r,2*r,2*r)
  }
  function arch(x,y,r,floor){
    p.beginPath()
    p.moveTo(x-r,floor)
    p.lineTo(x-r,y+r*1.21)
    p.bezierCurveTo(x-r,y+r*.59,x-r*.51,y+r*.3,x,y)
    p.bezierCurveTo(x+r*.51,y+r*.3,x+r,y+r*.59,x+r,y+r*1.21)
    p.lineTo(x+r,floor)
  }
  function stone(x,y,r,floor,w,l){
    arch(x,y,r,floor)
    p.strokeStyle=gray(l);p.lineWidth=w;p.stroke()
  }
  function print(layer){
    const c=document.createElement('canvas')
    c.width=1200;c.height=870
    const g=c.getContext('2d')
    const ink=p.getImageData(0,0,1200,870).data
    g.globalAlpha=layer?1:.4
    g.drawImage(tone,0,0)
    g.globalAlpha=1
    const pitch=width<420?7.2:5.4
    g.font=pitch*1.83+'px monospace'
    const ramp=' .:;~+itxX%#@'
    for(let y=1;y<870;y+=pitch*1.46){
      for(let x=0;x<1200;x+=pitch){
        const i=(Math.floor(y)*1200+Math.floor(x))*4
        const v=ink[i]/255
        if(v<.053||!ink[i+3])continue
        const glyph=ramp[Math.max(1,Math.min(12,Math.floor(v*13+rand()*2.9-.76)))]
        const warm=layer&&(ink[i]-ink[i+2]>12 || x>845&&y>544)
        g.fillStyle='rgba('+(warm?'250,199,136':'204,219,252')+','+Math.min(1,.044+v*(.82+rand()*.65))+')'
        g.fillText(glyph,x,y+pitch*.85)
      }
    }
    return c
  }
  box(0,0,1200,870,10)
  p.save()
  arch(600,60,449,760);p.clip()
  glow(543,455,542,192)
  glow(516,329,197,245)
  ellipse(516,329,91,91,250)
  for(let i=0;i<540;i++){
    const a=rand()*Math.PI*2,r=rand()**.5*88
    ellipse(516+r*Math.cos(a),329+r*Math.sin(a),rand()*6,rand()*3,192+rand()*61)
  }
  for(let i=0;i<460;i++){
    p.globalAlpha=.06+rand()*.225
    box(rand()*1100,248+rand()*301,40+rand()*135,1+rand()*8,rand()>.5?168:32)
  }
  p.globalAlpha=1
  // Three receding stages and the open bell chamber of the Dom.
  const x=371
  for(const [w,y,h] of [[85,450,148],[69,363,88],[48,283,88]]){
    box(x-w/2,y,w,h,17)
    box(x-w/2,y,w*.2,h,33)
    box(x+w/2-5,y,6,h,76)
    box(x-w/2-7,y,w+14,6,9)
    box(x-w/2-6,y+7,w+12,3,77)
    for(const k of [-1,1]){
      const a=x+k*(w*.5-2)
      box(a-3,y-18,6,h+19,22)
      path(19,0,a-4,y-15,a,y-40,a+4,y-15)
    }
    for(let j=-1;j<2;j++){
      const a=x+j*w*.24
      arch(a,y+19,w*.075,y+h-14)
      p.fillStyle=gray(y===283?143:4);p.fill()
    }
  }
  for(let j=-3;j<=3;j++)box(x+j*7-1,270,3,16,24)
  box(x-24,277,49,6,19)
  path(18,2,x,280,x,221)
  ellipse(x,395,17,17,123)
  ellipse(x,395,15,15,12)

  for(let i=0;i<2;i++){
    for(let a=80;a<1130;){
      const w=30+rand()*49
      const y=520+96*i-76*rand()+Math.sin(a*.019)*22
      const l=i?10+rand()*16:27+rand()*28
      box(a,y,w,180,l)
      if(rand()>.46){
        for(let k=0;k<5;k++)box(a+k*w*.09,y-11*k,w-k*w*.18,12,l)
      }else path(l,0,a-4,y,a+w*.5,y-w*.78,a+w+4,y)
      box(a+w*.74,y-34,8,36,l)
      for(let j=0;j<3;j++)for(let k=0;k<3;k++){
        const u=a+w*(.17+.27*j),v=y+14+28*k
        box(u,v,6,13,rand()>.71?160:3)
        if(rand()>.93)lights.push([u,v])
      }
      a+=w-2
    }
  }
  box(0,637,1200,140,17)
  for(let i=0;i<1060;i++){
    const u=rand()*1200
    box(u,638+rand()*122,rand()*37,rand()*4,rand()*Math.max(30,174-Math.abs(u-494)*.59))
  }
  p.restore()
  const sky=print(false)
  p.clearRect(0,0,1200,870)

  // Stone reveals, narrow shafts, tracery and the deep sill.
  for(let n=0;n<6;n++)stone(600,60-11*n,449+12*n,760,12,[15,81,18,40,9,47][n])
  for(const side of [-1,1]){
    for(let j=0;j<4;j++){
      const a=600+side*(463+17*j)
      box(a,387,12,360,16+j*4)
      box(a-1,387,3,360,84-j*8)
      for(let k=0;k<4;k++)box(a-12-k*3,372+9*k,36+k*6,7,k%2?54:14)
    }
    const u=600+side*334
    stone(u,326,71,750,13,9)
    stone(u,326,76,750,3,69)
    for(let i=0;i<3;i++)ellipse(u,394+i*23,8,9,17,5)
  }
  // Narrow pointed side arches, silhouetted against the rooftops.

  for(const x of [260,926]){
    box(x,436,14,308,10)
    box(x+9,436,3,308,56)
  }
  box(0,744,1200,126,9)
  for(let i=0;i<252;i++)box(rand()*1050,746+rand()*53,rand()*136,rand()*3,rand()*91)
  box(0,802,1200,4,91);box(0,819,1200,7,36)
  for(let n=0;n<3;n++){
    const x=144+rand()*54,y=754-26*n
    box(x,y,202,26,34)
    box(x+3,y+3,193,18,85+rand()*62)
    box(x+7,y+6,188,3,36)
    box(x+5,y+18,190,2,34)
    box(x+151,y,45,24,16)
    box(x+155,y+1,4,21,93)
  }
  glow(951,568,157,184)
  box(922,600,57,154,127)
  box(952,605,27,144,74)
  path(204,0,921,594,944,603,980,590,966,634,952,609,941,648,931,621)
  box(949,579,4,20,10)
  ellipse(950,757,58,8,104)
  // Laila in profile. Moonlight picks out one cheek and the white bib.
  const cat=new Path2D('M552 765 Q544 753 567 746 L576 661 Q553 616 582 552 L573 542 Q545 541 535 512 L550 504 L560 482 L558 431 L597 466 Q610 462 625 464 L658 429 L660 493 Q669 512 651 539 Q655 575 694 616 C757 700 727 768 677 769 Z')
  p.fillStyle=gray(9);p.fill(cat)
  p.save();p.clip(cat)
  glow(546,567,100,124)
  glow(717,703,89,61)
  path(139,0,536,503,576,530,600,527,588,544,607,566,591,617,596,660,583,733,598,773,544,779)
  p.fillStyle='#57351d'
  p.fill(new Path2D('M561 441 L582 489 Q592 537 644 507 L645 460 L584 421Z M662 632 C598 661 663 749 741 706 L734 628 Z'))
  path(45,0,638,475,654,445,650,484)

  path(8,11,626,692,642,606,684,573)
  p.restore()
  p.strokeStyle=gray(177);p.lineWidth=3;p.stroke(cat)
  for(let i=0;i<4;i++)path(157,1.8,559,520+i*3,504-i*2,510+i*10)
  return {sky,room:print(true),lights}
}
export function windowsill(){
  const canvas=document.querySelector('#window')
  const ctx=canvas.getContext('2d')
  const button=document.querySelector('.pet')
  const message=button.querySelector('span')
  const clock=document.querySelector('#utrecht')
  const local=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit'})
  let hour=0,minute=0
  function time(){
    const now=new Date()
    const stamp=local.format(now)
    ;[hour,minute]=stamp.split(':').map(Number)
    clock.textContent='Utrecht · '+stamp
    clock.dateTime=now.toISOString()
  }
  time()

  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let start=-5000,frame=0,last=-100,visible=false,art,w,timeout
  function wake(){
    if(ctx&&visible&&!document.hidden&&!frame)frame=requestAnimationFrame(draw)
  }
  function pet(){
    rememberLaila()
    start=performance.now()
    message.textContent='Prrrr…'
    button.classList.add('purring')
    clearTimeout(timeout)
    timeout=setTimeout(()=>{
      button.classList.remove('purring')
      message.textContent='Pet Laila'
      wake()
    },2150)
    wake()
  }
  button.addEventListener('click',pet)
  function near(e){
    return Math.hypot((e.offsetX/canvas.clientWidth-.53)*5.7,(e.offsetY/canvas.clientHeight-.72)*3.8)<1
  }
  canvas.addEventListener('pointermove',e=>canvas.style.cursor=near(e)?'pointer':'')
  canvas.addEventListener('click',e=>{if(near(e))pet()})
  function draw(now){
    frame=0
    if(!visible||document.hidden)return
    if(!reduce.matches){
      wake()
      if(art&&now-last<46)return
    }
    last=now
    if(!art||w!==canvas.clientWidth){
      w=canvas.clientWidth
      if(!w)return
      art=printWindow(w)
      canvas.width=1200
      canvas.height=870
    }
    const t=reduce.matches?0:now/1000
    const elapsed=now-start
    const petting=elapsed<2150
    ctx.drawImage(art.sky,0,0)
    ctx.save()
    ctx.translate(371,395)
    ctx.strokeStyle='#e7e2cc'
    ctx.lineWidth=3
    for(const [angle,r] of [[(hour+minute/60)/12,9],[minute/60,13]]){
      ctx.beginPath()
      ctx.moveTo(0,0)
      ctx.lineTo(r*Math.sin(angle*Math.PI*2),-r*Math.cos(angle*Math.PI*2))
      ctx.stroke()
    }
    ctx.restore()
    ctx.save()
    ctx.strokeStyle='#c1cbeb'
    ctx.lineWidth=1.6
    ctx.beginPath()
    for(let i=0;i<195;i++){
      const y=243+(i*177+t*(280+i%7*41))%502
      const x=260+(i*235)%667-(y-480)*.09
      if(y<240+Math.abs(x-600)*.53)continue
      ctx.moveTo(x,y);ctx.lineTo(x-1,y+7+i%15)
    }
    ctx.globalAlpha=.24
    ctx.stroke()
    ctx.shadowColor='#efaf61';ctx.shadowBlur=10
    ctx.fillStyle='#ffdc9b'
    for(const [x,y] of art.lights){
      if(y>630||x<175||x>980)continue
      ctx.globalAlpha=.6+.24*Math.cos(x+t*2)
      ctx.fillRect(x,y,5,9)
    }
    ctx.restore()
    ctx.drawImage(art.room,0,0)
    ctx.save()
    ctx.shadowColor='#ffd19c';ctx.shadowBlur=24
    ctx.fillStyle='#ffdeb6'
    ctx.beginPath()
    ctx.moveTo(950,584)
    ctx.bezierCurveTo(921,578,956,548,946+Math.sin(t*5)*5,537+Math.cos(t*7)*4)
    ctx.quadraticCurveTo(976,578,950,584);ctx.fill()
    const closed=petting||t>0&&t%6.3<.17
    ctx.fillStyle='#fff9de'
    if(closed){
      ctx.strokeStyle='#ccc5a4';ctx.lineWidth=2.2
      ctx.beginPath();ctx.moveTo(566,497);ctx.quadraticCurveTo(572,503,581,496);ctx.stroke()
    }else ctx.fillRect(571,496,6,5)
    ctx.shadowBlur=0
    // Keep the base anchored. The tip curls up when Laila is petted.
    const lift=petting&&!reduce.matches?Math.sin(elapsed*Math.PI/2150):0
    const sway=Math.sin(t*1.72)*8+lift*44
    ctx.beginPath()
    ctx.moveTo(671,746)
    ctx.bezierCurveTo(700,786,801,724,821,777)
    ctx.bezierCurveTo(840+sway,823,765+sway,803,749+sway,845-lift*28)
    ctx.lineCap='round'
    ctx.lineWidth=35;ctx.strokeStyle='#534e49';ctx.stroke()
    ctx.lineWidth=31;ctx.strokeStyle='#141316';ctx.stroke()
    ctx.setLineDash([26,44]);ctx.strokeStyle='#633e27';ctx.stroke()
    ctx.lineWidth=2;ctx.setLineDash([2,4]);ctx.strokeStyle='#bc8b60';ctx.stroke()
    ctx.restore()
    if(now-start<2150){
      const f=reduce.matches?.4:(now-start)/2150
      ctx.globalAlpha=Math.min(1,(1-f)*3)
      ctx.fillStyle='#ffc598'
      ctx.font='bold 34px monospace'
      ctx.fillText('<3',689+Math.sin(f*5)*12,479-f*125)
      ctx.globalAlpha=1
    }
  }
  setInterval(()=>{time();wake()},15000)
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(canvas)
  new ResizeObserver(wake).observe(canvas)
  document.addEventListener('visibilitychange',wake)
  reduce.addEventListener('change',wake)
}

