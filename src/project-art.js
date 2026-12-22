// Draw each engraving once per size. The little moving layer uses the same
// 1200-unit coordinate system so lamps, birds and sparks land on the artwork.
function engrave(name,width,height){
  const scene=document.createElement('canvas')
  scene.width=1200
  scene.height=600
  const p=scene.getContext('2d')
  const lights=[]
  let seed=707
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const gray=l=>'rgb('+l+','+l+','+l+')'
  const box=(x,y,w,h,l)=>{p.fillStyle=gray(l);p.fillRect(x,y,w,h)}
  function path(l,b,...pts){
    p.beginPath()
    for(let i=0;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1])
    if(b){p.strokeStyle=gray(l);p.lineWidth=b;p.stroke()}
    else {p.closePath();p.fillStyle=gray(l);p.fill()}
  }
  const fill=(l,...pts)=>path(l,0,...pts)
  function circle(x,y,r,l,b){
    p.beginPath()
    p.arc(x,y,r,0,Math.PI*2)
    if(b){p.lineWidth=b;p.strokeStyle=gray(l);p.stroke()}
    else{p.fillStyle=gray(l);p.fill()}
  }
  function glow(x,y,r,l){
    const g=p.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,gray(l))
    g.addColorStop(1,'rgba(0,0,0,0)')
    p.fillStyle=g;p.fillRect(x-r,y-r,2*r,2*r)
  }
  function haze(y,span,n){
    for(let i=0;i<n;i++){
      const x=random()*1200,a=y+random()*span
      p.globalAlpha=.05+random()*.23
      box(x,a,12+random()*180,random()*7+1,random()>.5?22:187)
    }
    p.globalAlpha=1
  }
  function ridge(y,l,phase,m){
    const pts=[-5,620]
    for(let x=0;x<=1210;x+=5){
      const shape=Math.sin(x*.012+phase)*.5+Math.cos(x*.033+phase*2)*.24+Math.sin(x*.09+phase)*.1
      pts.push(x,y+shape*m+random()*13)
    }
    fill(l,...pts,1210,620)
  }
  function arch(x,y,r,b,ground,l){
    p.beginPath()
    p.moveTo(x-r,ground)
    p.lineTo(x-r,y+r*1.35)
    p.quadraticCurveTo(x-r,y+r*.65,x,y)
    p.quadraticCurveTo(x+r,y+r*.65,x+r,y+r*1.35)
    p.lineTo(x+r,ground)
    p.strokeStyle=gray(l);p.lineWidth=b;p.stroke()
  }
  function tower(x,base,w,h,top,l){
    const y=base-h
    box(x-w/2,y,w,h,l)
    box(x-w/2,y,4,h,l+35)
    box(x-w/2-3,y,w+6,10,l+11)
    fill(l,x-w*.62,y,x,y-top,x+w*.62,y)
    path(l+36,2,x-w*.62,y,x,y-top,x,y-top-18)
    for(let k=0;k<4;k++){
      const a=y+22+k*31
      if(a>base-5)break
      for(let j=-1;j<2;j++){
        const X=x+j*w*.24
        box(X-2,a,4,10,random()>.84?228:4)
        if(random()>.88)lights.push([X,a])
      }
    }
  }
  const small=['book','astrolabe','forge'].includes(name)
  if(name==='bridge'){
    glow(693,220,560,190)
    glow(660,200,215,221)
    circle(660,200,98,247)
    for(let i=0;i<500;i++){
      const r=Math.sqrt(random())*94,a=random()*Math.PI*2
      circle(660+r*Math.cos(a),200+r*Math.sin(a),random()*4,196+random()*42)
    }
    haze(85,270,174)
    ridge(324,82,1,112)
    ridge(370,46,9,142)
    glow(646,494,386,159)
    haze(350,155,185)
    for(let i=0;i<26;i++){
      const x=800+random()*342
      tower(x,362,14+random()*21,50+random()*102,random()*46,38+random()*19)
    }
    for(const a of [[829,334,39,95,61],[887,323,57,157,86],[925,301,37,110,66],[957,304,58,192,83],[1002,329,38,144,71],[1053,320,45,91,62],[1097,345,26,68,34]])tower(...a,16)
    fill(40,956,24,973,30,1008,25,987,40,957,43)
    tower(921,344,60,78,32,12)
    tower(991,365,45,93,53,14)
    // The broken viaduct leads from the figure to the citadel.
    for(let i=0;i<6;i++){
      const x=335+i*102
      arch(x+49,374,52,16,610,15)
      arch(x+49,379,45,3,595,26)
      fill(15,x-6,367,x+48,367,x+14,409,x+5,447,x-8,438,x-24,391,x-51,367)
      box(x-11,352,17,260,11)
      box(x-11,368,4,212,37)
    }
    box(252,352,686,24,13)
    box(248,350,717,4,119)
    for(let x=280;x<900;x+=19)box(x,342,8,11,20)
    for(let i=0;i<2;i++){
      p.save()
      if(i){p.translate(1200,0);p.scale(-1,1)}
      fill(9,0,202,55,272,132,260,175,312,246,308,300,330,355,340,397,404,379,438,418,488,424,600,0,600)
      for(let n=0;n<150;n++){
        const x=random()*380,y=252+x*.42+random()*190
        fill(10+random()*19,x,y,x+random()*56,y+64,x+16,y+140)
      }
      p.restore()
    }
    for(let i=0;i<76;i++){
      const x=random()*320,y=310+x*.25,h=random()*143
      for(let j=0;j<4;j++)fill(6,x,y-h+j*h*.19,x-h*.14,y-h*.47+j*h*.19,x+h*.14,y-h*.47+j*h*.19)
    }
    circle(448,287,8,4)
    fill(5,439,292,456,293,460,312,461,341,443,338,420,346,430,330,401,334,430,318)
    path(8,5,442,332,441,353);path(7,6,453,329,456,353)
    path(6,3,466,291,463,353)
    lights.push([466,290])
    glow(618,625,209,71)
    haze(538,62,56)
  }
  if(name==='vault'){
    glow(602,555,480,118)
    for(const x of [165,1035]){
      glow(x,302,236,99)
      for(let j=0;j<5;j++)arch(x,74+j*17,98-j*10,8,504,j%2?7:74)
      for(let j=-1;j<=1;j++){
        arch(x+j*37,212,17,5,483,15)
        box(x+j*37-8,295,15,162,100)
      }
    }
    for(let i=0;i<4;i++)arch(600,-100+i*26,350-i*10,7,490,30)
    for(const x of [49,260,310,890,940,1151]){
      box(x-20,0,40,488,6)
      box(x-14,0,4,481,66)
      box(x+8,0,4,470,27)
      for(let k=0;k<6;k++)box(x-22-k*2,435+k*11,44+4*k,11,k%2?10:48)
    }
    for(let i=0;i<8;i++){
      box(0,495+i*14,1200,13,9)
      box(0,495+i*14,1200,2,90-i*9)
    }
    for(let i=0;i<46;i++){
      const x=random()*350+42,y=465+random()*68
      lights.push([i%2?x:1200-x,y])
    }
    circle(600,288,248,62,2)
    circle(600,288,258,41,2)
    for(let j=0;j<90;j++){
      const a=j*Math.PI/45,r=j%5?264:276
      path(94,2,600+253*Math.cos(a),288+253*Math.sin(a),600+r*Math.cos(a),288+r*Math.sin(a))
    }
  }
  if(name==='beacon'){
    glow(478,235,635,196)
    circle(529,200,116,212)
    haze(90,250,265)
    ridge(318,78,4,72)
    ridge(386,30,8,85)
    box(0,400,1200,200,37)
    for(let i=0;i<2200;i++){
      const x=random()*1200,y=400+random()*200
      const l=random()*(206-145*Math.min(1,Math.abs(x-518)/(y-260)))
      box(x,y,3+random()*52,random()*4,l)
    }
    fill(12,755,362,773,175,833,175,853,362)
    fill(125,755,362,773,175,797,175,784,353)
    box(751,162,104,17,8)
    box(766,118,74,44,13)
    box(775,123,54,30,244)
    fill(8,750,119,802,82,857,119)
    box(801,56,4,48,9)
    for(let i=0;i<5;i++)box(800,197+32*i,8,14,103)
    fill(13,621,370,621,320,681,284,733,319,736,369)
    for(let i=0;i<4;i++)box(634+21*i,333,9,12,164)
    fill(9,469,462,538,422,567,392,679,347,828,329,899,356,964,350,1036,395,1200,411,1200,601,1008,591,814,472,654,442)
    for(let i=0;i<83;i++){
      const x=565+random()*620,y=363+Math.abs(x-780)*.25+random()*38
      fill(random()*48,x,y,x+random()*80,y+47,x-52,y+58)
    }
    glow(800,138,52,241)
    lights.push([800,138])
  }
  if(small){
    glow(600,294,295,99)
    circle(600,290,232,82,3)
    circle(600,290,250,57,2)
    for(let i=0;i<64;i++){
      const a=i/32*Math.PI,r=i%4?245:264
      path(151,3,600+236*Math.cos(a),290+236*Math.sin(a),600+r*Math.cos(a),290+r*Math.sin(a))
    }
  }
  if(name==='book'){
    for(let k=0;k<2;k++){
      p.save()
      if(k){p.translate(1200,0);p.scale(-1,1)}
      fill(18,600,194,523,157,353,167,300,423,468,402,600,444)
      path(204,7,600,439,476,404,302,423,353,167)
      for(let j=0;j<5;j++){
        const d=j*6
        fill(78+j*35,599,213,504,157-d,380+d,165-d,324+d,402-d,469,385-d,599,429)
        path(24,5,326+d,403-d,469,385-d,599,429)
      }
      for(let j=0;j<9;j++){
        const y=188+j*19
        path(51,7,423-j*4,y-8,489-j*3,y-3,562,y+26)
      }
      p.restore()
    }
    fill(45,679,156,705,145,751,459,731,446,711,478)
    path(184,3,705,145,751,459)
  }
  if(name==='astrolabe'){
    for(let i=0;i<3;i++){
      p.save();p.translate(600,290);p.rotate(Math.PI*i/3+.27)
      p.beginPath();p.ellipse(0,0,211,85,0,0,Math.PI*2);p.strokeStyle=gray(210-i*38);p.lineWidth=7;p.stroke()
      circle(208,0,14,219)
      p.restore()
    }
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4+.35,r=j%2?93:191
      p.save();p.translate(600,290);p.rotate(a)
      fill(218,0,0,r,0,0,29);fill(49,0,0,r,0,0,-29);p.restore()
    }
    circle(600,290,29,235);circle(600,290,19,23)
  }
  if(name==='forge'){
    fill(17,310,242,837,242,837,291,759,309,687,354,697,394,760,420,760,448,434,448,434,419,506,394,524,351,487,317,395,300)
    path(181,9,310,242,837,242,837,291,759,309,687,354,697,394,760,420,760,448,434,448,434,419,506,394,524,351,487,317,395,300,310,242)
    fill(106,310,242,834,242,780,278,382,278)
    fill(74,503,317,734,308,662,351,680,402,555,402,580,358)
    fill(184,437,418,697,418,740,442,440,442)
    glow(593,227,141,245)
    p.save();p.translate(575,143);p.rotate(-.53)
    box(-19,-20,348,34,132);box(-19,-20,348,6,229)
    box(-67,-52,126,133,19);box(-77,63,146,34,218);box(-67,-52,18,115,148)
    p.restore()
  }

  const sheet=document.createElement('canvas')
  const ratio=Math.min(devicePixelRatio,2)
  sheet.width=Math.round(width*ratio)
  sheet.height=Math.round(height*ratio)
  const g=sheet.getContext('2d')
  g.scale(ratio,ratio)
  const zoom=name==='bridge'?1.04:small?1.02:1
  const s=height/600*zoom,offsetY=(height-600*s)*.5
  const offsetX=name==='bridge'?width-1200*s:width/2-600*s
  g.fillStyle='#0a0a0a'
  g.fillRect(0,0,width,height)
  g.globalAlpha=name==='vault'?.19:.36
  g.drawImage(scene,offsetX,offsetY,1200*s,600*s)
  g.globalAlpha=1
  const pixels=p.getImageData(0,0,1200,600).data
  const gold=name==='beacon'||name==='forge'
  const color=gold?'246,221,182':'211,222,250'
  const pitch=small?2.45:width<440?2.6:3.24
  const ramp=' .:;~+ixxX%#@'
  g.font=pitch*1.78+'px monospace'
  for(let y=1;y<height;y+=pitch*1.42){
    for(let x=0;x<width;x+=pitch){
      const u=Math.floor((x-offsetX)/s),v=Math.floor((y-offsetY)/s)
      if(u<0||u>=1200)continue
      const val=pixels[(v*1200+u)*4]/255
      if(val<.063)continue
      const light=(name==='vault'?.6:1)*val
      g.fillStyle='rgba('+color+','+Math.min(1,.08+light*(.74+.59*random()))+')'
      const glyph=ramp[Math.max(1,Math.min(ramp.length-1,Math.floor(val*ramp.length+(random()-.34)*3.2)))]
      g.fillText(glyph,x,y+pitch)
    }
  }
  if(name==='bridge'||small||name==='vault'){
    const fade=g.createLinearGradient(offsetX,0,offsetX+s*1200,0)
    const edge=small?.28:name==='bridge'?.35:.18
    fade.addColorStop(0,'#0a0a0a')
    fade.addColorStop(edge,'#0a0a0a00')
    fade.addColorStop(.8,'#0a0a0a00')
    if(name!=='bridge')fade.addColorStop(1,'#0a0a0a')
    g.fillStyle=fade;g.fillRect(0,0,width,height)
  }
  return {sheet,ratio,offsetX,offsetY,s,lights,small}
}

function overlay(ctx,name,plate,t,focus){
  const {s,offsetX,offsetY,lights,small}=plate
  ctx.save()
  ctx.translate(offsetX,offsetY)
  ctx.scale(s,s)
  if(name==='beacon'){
    ctx.save()
    ctx.translate(800,138)
    ctx.rotate(-.11+.09*Math.sin(t*.56)+focus*.17)
    const beam=ctx.createLinearGradient(0,0,-770,0)
    beam.addColorStop(0,'#ffecb8e3')
    beam.addColorStop(1,'#f1cb8300')
    ctx.fillStyle=beam
    ctx.beginPath();ctx.moveTo(0,3);ctx.lineTo(-810,104);ctx.lineTo(-810,-110);ctx.fill()
    ctx.restore()
    ctx.fillStyle='#ffeac1'
    for(let i=0;i<80;i++){
      const x=400+Math.cos(i*13+t*.4)*137,y=408+(i*79)%143
      ctx.globalAlpha=.4*Math.pow(Math.sin(i+t*1.25),6)
      ctx.fillRect(x,y,5+(i%21),1.8)
    }
  }
  ctx.fillStyle='#ffdc97'
  ctx.shadowBlur=6;ctx.shadowColor='#fcb451'
  for(const [x,y] of lights){
    ctx.globalAlpha=.68+.28*Math.sin(t*3+x)*Math.cos(t*2+y)
    ctx.fillRect(x-2,y-3,5,8)
  }
  ctx.shadowBlur=0
  if(name==='bridge'||name==='beacon'){
    ctx.strokeStyle='#09090b'
    ctx.lineWidth=3.6
    ctx.globalAlpha=.92
    for(let i=0;i<9;i++){
      const progress=((65*i+t*11)%480)/480
      ctx.globalAlpha=Math.min(.92,progress*8,(1-progress)*8)
      const x=350+progress*480,y=125+55*Math.sin(i*18)+8*Math.cos(t+i)
      const wing=7*Math.cos(t*3+i)
      ctx.beginPath()
      ctx.moveTo(x-11,y+wing);ctx.lineTo(x-4,y-1);ctx.lineTo(x,y+3)
      ctx.lineTo(x+5,y-2);ctx.lineTo(x+12,y+wing-2);ctx.stroke()
    }
  }
  const fire=name==='forge'
  ctx.fillStyle=fire?'#ffbf6a':'#d7dcff'
  for(let i=0;i<(small?60:108);i++){
    const phase=(i*.373+t*(fire?.42:.038))%1
    ctx.globalAlpha=Math.sin(phase*Math.PI)*(.16+.48*Math.pow(Math.sin(i),4))
    const x=fire?590+Math.cos(i)*phase*362:((i*179+t*9)%(small?620:1160))+(small?290:20)
    const y=fire?242-220*phase:560-phase*530
    ctx.fillRect(x,y,3,fire?8:3)
  }
  ctx.restore()
}

export function lightScenes(){
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  for(const canvas of document.querySelectorAll('canvas[data-art]')){
    const name=canvas.dataset.art,ctx=canvas.getContext('2d')
    if(!ctx)continue
    let visible=false,frame=0,last=-100,w,h,plate,focus=0,aim=0
    function wake(){
      if(visible&&!frame&&!document.hidden)frame=requestAnimationFrame(draw)
    }
    function draw(now){
      frame=0
      if(!visible||document.hidden)return
      if(!still.matches){
        wake()
        if(plate&&now-last<45)return
      }
      last=now
      if(!plate||w!==canvas.clientWidth||h!==canvas.clientHeight){
        w=canvas.clientWidth;h=canvas.clientHeight
        if(!w||!h)return
        plate=engrave(name,w,h)
        canvas.width=plate.sheet.width;canvas.height=plate.sheet.height
        ctx.setTransform(plate.ratio,0,0,plate.ratio,0,0)
      }
      focus=still.matches?0:focus+(aim-focus)*.18
      ctx.drawImage(plate.sheet,0,0,w,h)
      overlay(ctx,name,plate,still.matches?0:now/1000,focus)
    }
    if(name==='beacon'){
      canvas.addEventListener('pointermove',e=>{
        if(e.pointerType==='mouse')aim=1-2*e.offsetY/h
      })
      canvas.addEventListener('pointerdown',e=>{aim=1-2*e.offsetY/h})
      canvas.addEventListener('pointerleave',()=>aim=0)
    }
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()},{rootMargin:'100px'}).observe(canvas)
    new ResizeObserver(wake).observe(canvas)
    document.addEventListener('visibilitychange',wake)
    still.addEventListener('change',wake)
  }
}

