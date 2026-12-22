import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const $=s=>document.querySelector(s), V=(...a)=>new T.Vector3(...a)
const mix=T.MathUtils.lerp, ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
function group(p,x=0,y=0,z=0){
  const g=new T.Group();p.add(g);g.position.set(x,y,z);return g
}
function paint(w,h,draw,data=false){
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c)
  if(!data)map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
function random(seed=923){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const rng=random()
const grain=paint(512,512,(c,w,h)=>{
  const img=c.createImageData(w,h)
  for(let i=0;i<img.data.length;i+=4){
    const l=100+155*rng()
    img.data.set([l,l,l,255],i)
  }
  c.putImageData(img,0,0)
},true)
grain.wrapS=grain.wrapT=T.RepeatWrapping
const finish=(color,roughness=.5,metalness=0,detail=.001)=>new T.MeshStandardMaterial({
  color,metalness,roughness,bumpMap:detail?grain:null,bumpScale:detail,roughnessMap:detail?grain:null
})
const ink=(color,map=null)=>new T.MeshBasicMaterial({color,map,toneMapped:false})
const alu=finish(0xb4bdcd,.33,.92),carbon=finish(0x171b23,.58,.22),rubber=finish(0x080a10,.86,0),shellFinish=finish(0x454954,.57,.35),gold=finish(0xf3b24d,.34,.92),glass=finish(0x070b12,.16,.25,0)
function mesh(p,geo,m,x,y,z){
  const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);p.add(obj)
  obj.castShadow=obj.receiveShadow=!m.isMeshBasicMaterial;return obj
}
function box(p,w,h,d,x,y,z,m=carbon,r=.025){
  return mesh(p,r?new RoundedBoxGeometry(w,h,d,r>.065?3:1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}
function plate(p,w,h,d,x,y,z,m,r=.12,b=.018){
  const a=w/2-b,k=h/2-b,s=new T.Shape()
  s.moveTo(-a+r,-k);s.lineTo(a-r,-k);s.quadraticCurveTo(a,-k,a,-k+r)
  s.lineTo(a,k-r);s.quadraticCurveTo(a,k,a-r,k);s.lineTo(-a+r,k);s.quadraticCurveTo(-a,k,-a,k-r)
  s.lineTo(-a,-k+r);s.quadraticCurveTo(-a,-k,-a+r,-k)
  const geo=new T.ExtrudeGeometry(s,{depth:d-b*2,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:8})
  geo.translate(0,0,-d*.5+b)
  return mesh(p,geo,m,x,y,z)
}
function disc(p,r,h,x,y,z,m=alu,axis='z',segments=32){
  const o=mesh(p,new T.CylinderGeometry(r,r,h,segments),m,x,y,z)
  if(axis==='z')o.rotation.x=Math.PI/2
  if(axis==='x')o.rotation.z=Math.PI/2
  return o
}
function plane(p,w,h,x,y,z,m){
  return mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)
}
function label(p,str,w,x,y,z,color='#eee',weight='bold',family='Arial'){
  const map=paint(512,128,(c,W,H)=>{
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
    c.font=weight+' 100px '+family;c.fillText(str,W/2,H/2,W)
  })
  const mat=ink(0xffffff,map);mat.transparent=true;mat.depthWrite=false
  return plane(p,w,w*.25,x,y,z,mat)
}
const soft=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'white');g.addColorStop(.38,'#ffffff8a');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,128,128)
})
function glow(p,x,y,z,size,color,opacity=.55){
  const m=new T.SpriteMaterial({map:soft,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})
  const o=new T.Sprite(m);o.position.set(x,y,z);o.scale.setScalar(size);p.add(o);return o
}
// Consolidate repeated details in the local coordinate space of each moving part.
function batch(g){
  const sets=new Map()
  g.updateWorldMatrix(true,true)
  const inv=g.matrixWorld.clone().invert()
  g.traverse(o=>{
    if(!o.isMesh||o.material.transparent||o.isInstancedMesh)return
    if(!sets.has(o.material))sets.set(o.material,[])
    sets.get(o.material).push(o)
  })
  for(const [m,objects] of sets){
    if(objects.length<2)continue
    const geos=objects.map(o=>{
      const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
      o.removeFromParent();o.geometry.dispose()
      return geo
    })
    mesh(g,mergeGeometries(geos),m,0,0,0)
    geos.forEach(geo=>geo.dispose())
  }
}
function environment(renderer,scene,room){
  const stage=new T.Scene()
  stage.background=new T.Color(room?0x101524:0x141821)
  function panel(x,y,z,w,h,color,intensity){
    const m=new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(intensity),side:T.DoubleSide})
    plane(stage,w,h,x,y,z,m).lookAt(0,0,0)
  }
  panel(-3,4,2,2,8,0xedf6ff,5)
  panel(4,1,-1,.55,7,0x90b6ff,9)
  panel(0,4,-3,8,2,0xf5faff,4)
  panel(-1,-2,4,6,.25,room?0xffaa55:0xb8c9ff,.5)
  const pm=new T.PMREMGenerator(renderer)
  scene.environment=pm.fromScene(stage,0,.1,30,{size:128}).texture
  scene.environmentIntensity=room?.21:.73
  pm.dispose()
  stage.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
}
function keyLight(root,x,y,z,power,color,extent=4){
  const key=new T.DirectionalLight(color,power)
  key.position.set(x,y,z);key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent,near:.1,far:28})
  key.shadow.normalBias=.007;key.shadow.bias=-.00015;key.shadow.radius=3
  root.add(key);return key
}

const blue=finish(0x164aba,.35,.08),pin=ink(0x9fe5ff)
function screw(p,x,y,z){
  disc(p,.041,.005,x,y,z,rubber)
  disc(p,.033,.007,x,y,z+.001,alu)
  for(const a of [-.7,.87])box(p,.048,.009,.002,x,y,z+.005,rubber,0).rotation.z=a
}
function moduleCard(root){
  const card=group(root),bottom=group(card),pcb=group(card),cap=group(card)
  const resin=finish(0x18202d,.53,.07,.002)
  plate(bottom,1.22,1.24,.088,0,0,-.074,resin,.072,.014)
  plate(bottom,1.13,1.15,.025,0,0,-.026,carbon,.05,.009)
  plate(pcb,1.135,1.17,.036,0,0,0,finish(0x005143,.58,.21),.045,.007)
  const traces=paint(1024,1060,(c,w,h)=>{
    c.fillStyle='#063c36';c.fillRect(0,0,w,h)
    const rng=random()
    for(let i=0;i<60;i++){
      const x=38+16*i,offset=80+rng()*280
      c.strokeStyle=i%4?'#187265':'#3e8979';c.lineWidth=5;c.beginPath();c.moveTo(x,1000);c.lineTo(x,1000-offset);c.lineTo(x+95,905-offset);c.lineTo(x+95,300-offset*.4);c.lineTo(x-25,180-offset*.4);c.lineTo(x-25,40);c.stroke()
      c.fillStyle='#d5a353';c.beginPath();c.arc(x+95,905-offset,6,0,7);c.fill()
    }
    c.fillStyle='white';c.font='bold 34px monospace';c.fillText('C / 01   REV 2.0',44,82)
    c.fillText('U2',735,592);c.fillText('R1',76,717)
  })
  plane(pcb,1.1,1.11,0,0,.019,new T.MeshStandardMaterial({map:traces,roughness:.43,metalness:.29}))
  for(let i=0;i<14;i++){
    const x=(i-6.5)*.077
    box(pcb,.053,i%4?.205:.24,.009,x,-.456,.025,gold,.004)
  }
  for(const [x,y,w,h,n] of [[-.105,.109,.503,.56,15],[.375,.28,.227,.25,7]]){
    box(pcb,w,h,.067,x,y,.059,rubber,.015)
    for(const dir of [-1,1])for(let i=0;i<n;i++)box(pcb,.06,.016,.028,x+dir*(w*.5+.021),y+(i-(n-1)/2)*.032,.04,alu,.004)
    disc(pcb,.012,.002,x-w*.37,y+h*.38,.094,carbon)
  }
  label(pcb,'certifa',.34,-.105,.163,.093,'#888f98')
  label(pcb,'CF  01',.203,-.105,.072,.093,'#777e85','normal','monospace')
  for(let i=0;i<9;i++){
    const x=-.45+.112*i
    box(pcb,.079,.04,.031,x,-.257,.038,alu,.004)
    box(pcb,.048,.042,.034,x,-.257,.038,i%2?carbon:gold,.002)
  }
  for(const a of [-1,1])screw(pcb,.49*a,.5,.026)
  plate(cap,1.22,1.24,.082,0,0,.131,resin,.067,.012)
  plate(cap,1.125,.916,.014,0,.075,.175,rubber,.053,.005)
  const sticker=paint(1024,808,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#596077');g.addColorStop(.64,'#1d2541');g.addColorStop(1,'#080a12')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.strokeStyle='#c2daff';c.lineWidth=2
    for(let i=0;i<65;i++){c.beginPath();c.ellipse(950,495,345-i*3.4,530-i*4,1+i*.012,0,7);c.stroke()}
    c.fillStyle='white';c.font='bold 52px Arial';c.fillText('certifa',53,85)
    c.font='bold 284px Arial';c.letterSpacing='-18px';c.fillText('R4',35,385)
    c.letterSpacing='3px';c.font='bold 41px monospace';c.fillText('FLASHCART',54,485)
    c.fillStyle='#080b19';c.fillRect(0,635,w,180)
    c.fillStyle='white';c.font='31px monospace';c.fillText('MODULE   001',55,708);c.fillText('UTRECHT   NL',55,755)
    for(let i=0;i<69;i++)c.fillRect(554+i*6,684,1+(i*i%5),72)
  })
  plane(cap,1.085,.866,0,.075,.183,new T.MeshStandardMaterial({map:sticker,roughness:.43,metalness:.13,bumpMap:sticker,bumpScale:.001}))
  for(let i=0;i<19;i++)box(cap,.021,.111,.025,(i-9)*.055,-.486,.174,resin,.009)
  for(const o of [bottom,pcb,cap])batch(o)
  return {card,bottom,pcb,cap}
}
function device(root,screenMat,lower){
  const shell=group(root),base=group(shell),lid=group(shell,0,0,.1)
  for(const [obj,y] of [[lid,1.085],[base,-1.085]]){
    plate(obj,4.03,2.105,.178,0,y,-.066,shellFinish,.22,.036)
    plate(obj,4.013,2.09,.032,0,y,.021,carbon,.205,.008)
    plate(obj,4.036,2.105,.133,0,y,.099,shellFinish,.22,.028)
    for(const dir of [-1,1]){
      screw(obj,1.814*dir,y+.835,.168)
      screw(obj,1.814*dir,y-.835,.168)
    }
  }
  for(const dir of [-1,1]){
    disc(base,.132,.71,dir*1.516,0,.111,shellFinish,'x')
    disc(base,.124,.053,dir*1.128,0,.111,alu,'x')
    disc(base,.118,.015,dir*1.088,0,.111,rubber,'x')
    disc(base,.094,.02,dir*1.873,0,.111,alu,'x')
    for(let j=0;j<8;j++)for(let i=0;i<3;i++)disc(lid,.016,.004,dir*(1.747+i*.057),.834+j*.072,.166,rubber,'z',10)
  }
  disc(base,.127,2.145,0,0,.11,shellFinish,'x')
  plate(lid,3.319,1.928,.052,0,1.085,.174,glass,.11,.015)
  plate(base,2.118,1.713,.033,0,-1.064,.176,glass,.092,.01)
  const cover=finish(0x030303,.105,.05,0)
  cover.transparent=true;cover.opacity=.155;cover.depthWrite=false
  plane(lid,3.095,1.74,0,1.085,.202,screenMat)
  plane(lid,3.25,1.832,0,1.085,.204,cover)
  plane(base,1.945,1.52,0,-1.065,.194,lower)
  plane(base,2.03,1.58,0,-1.065,.196,cover)
  const controls={}
  disc(base,.414,.008,-1.535,-1,.168,alu)
  disc(base,.392,.018,-1.535,-1,.172,rubber)
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,dx=Math.sin(a),dy=Math.cos(a),x=1.526+.296*dx,y=-1+.296*dy
    const pad=group(shell,-1.535+dx*.21,-1+dy*.21,.206);pad.rotation.z=-a
    box(pad,.217,.316,.104,0,0,0,carbon,.028)
    box(pad,.048,.097,.003,0,.048,.053,alu)
    controls['↑→↓←'[i]]=pad
    disc(base,.157,.012,x,y,.17,alu)
    disc(base,.142,.019,x,y,.18,rubber)
    const key=group(shell,x,y,.215)
    disc(key,.128,.09,0,0,0,i===1?blue:carbon)
    disc(key,.114,.014,0,0,.047,i===1?blue:carbon)
    label(key,'XABY'[i],.44,0,0,.056)
    controls['xaby'[i]]=key
  }
  disc(base,.123,.064,-1.535,-1,.21,carbon)
  for(let i of [-1,1]){
    plate(base,.283,.086,.038,i*1.52,-1.703,.18,carbon,.039,.009)
    label(base,i===1?'START':'SELECT',.28,i*1.52,-1.836,.169,'#adb3c5')
  }
  for(let i=0;i<3;i++)box(base,.075,.026,.008,1.405+.12*i,-.37,.166,i===0?pin:carbon)
  glow(base,1.405,-.37,.173,.21,0x679cff,.74)
  box(base,1.31,.074,.272,0,-2.129,0,rubber)
  label(base,'C / 0 1',.305,0,-2.012,.17,'#a1aabe')
  batch(base);batch(lid)
  return {shell,lid,controls}
}

// The same moonlit valley seen on the board, now on the upper LCD.
function displays(){
  let valley
  document.dispatchEvent(new CustomEvent('origin-landscape',{detail:plate=>valley=plate}))
  const top=paint(768,432,()=>{}), ctx=top.image.getContext('2d')
  const screenMat=ink(0xffffff,top)
  const lower=ink(0xffffff,paint(640,495,(c,w,h)=>{
    c.fillStyle='#0a0c12';c.fillRect(0,0,w,h)
    c.fillStyle='#91b4ff';c.font='bold 31px monospace';c.fillText('01  /  FLASHCART',43,70)
    c.fillStyle='#edeff3';c.font='bold 224px Arial';c.letterSpacing='-14px';c.fillText('R4',34,286)
    c.letterSpacing='0px'
    const tile=['11111110','10000011','10111001','10000001','11111111','10101011']
    for(let i=0;i<tile.length;i++)for(let j=0;j<8;j++){
      c.fillStyle=tile[i][j]==='1'?'#9fa9ba':'#0a0c12';c.fillRect(434+j*19,164+i*19,19,19)
    }
    c.fillStyle='#293041';c.fillRect(43,351,w-86,3)
    c.fillStyle='#dee5f5';c.font='bold 37px monospace';c.fillText('PLAY ASHLIGHT',118,436)
    c.beginPath();c.arc(70,421,26,0,Math.PI*2);c.fillStyle='#477dff';c.fill()
    c.font='bold 34px monospace';c.fillStyle='#fff';c.fillText('A',60,433)
    for(let y=0;y<h;y+=5){c.fillStyle='#08091630';c.fillRect(0,y,w,1)}
  }))
  function refresh(t){
    ctx.fillStyle='#080a10';ctx.fillRect(0,0,768,432)
    if(valley){
      ctx.filter='brightness(175%) contrast(118%)'
      ctx.drawImage(valley,222+8*Math.cos(t*.32),0,480,270,0,0,768,432)
      ctx.filter='none'
      ctx.fillStyle='#99baff';ctx.globalCompositeOperation='screen';ctx.globalAlpha=.12
      ctx.fillRect(0,0,768,432);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
    }
    ctx.lineWidth=3;ctx.strokeStyle='#06070d'
    for(let i=0;i<6;i++){
      const x=740-(i*30+t*31)%910,y=133+i*11+16*Math.sin(t*.6+i*.7),lift=6*Math.sin(t*5+i)
      ctx.beginPath();ctx.moveTo(x-9,y-lift);ctx.lineTo(x,y);ctx.lineTo(x+9,y-lift);ctx.stroke()
    }
    ctx.fillStyle='#ffffff20'
    for(let y=0;y<432;y+=5)ctx.fillRect(0,y,768,1)
    top.needsUpdate=true
  }
  refresh(0)
  return {screenMat,lower,refresh}
}

// Glyphs trace the eclipse behind the shell. They spread out on ejection.
function corona(canvas){
  const c=canvas.getContext('2d'),rng=random(19)
  canvas.width=canvas.height=1000
  const dust=Array.from({length:4300},()=>{
    const angle=rng()*Math.PI*2,spread=rng()**2
    return {angle,spread,side:rng()<.54?1:-1,seed:rng()*7,ch:' .:-+=X01#'[Math.floor(rng()*10)]}
  })
  return (time,part)=>{
    c.clearRect(0,0,1000,1000)
    c.font='14px monospace';c.textAlign='center'
    for (const {angle,spread,side,seed,ch} of dust){
      const theta=angle+.04*time*(1+spread*side)+part*spread*.46
      const r=348+(spread*140+seed*3)*side+part*(spread*95-29)+Math.sin(theta*7+time)*4
      const x=Math.round((500+Math.cos(theta)*r)/10)*10
      const y=Math.round((493+Math.sin(theta)*r)/14)*14
      c.fillStyle=seed<.63?'#6697ff':'#bcc5d4'
      c.globalAlpha=(.45+.2*Math.sin(seed+time*.6))*(1-spread*.76)
      c.fillText(ch,x,y)
    }
    c.globalAlpha=1
  }
}

export function mount(root){
  const canvas=root.querySelector('#pocket'),button=root.querySelector('button')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const halo=corona(root.querySelector('.dust'))
  let inspecting=root.querySelector('#inspect-ash').getAttribute('aria-pressed')==='true',dirty=true
  halo(0,0)
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!context){root.dispatchEvent(new Event('fallback'));return}
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.04,85)
  environment(renderer,scene,false)
  const {screenMat,lower,refresh}=displays()
  const {shell,lid,controls}=device(scene,screenMat,lower)
  const {card,bottom,cap}=moduleCard(scene)
  const key=keyLight(scene,-4,6,6,2.4,0xfff4e9)
  const rim=new T.DirectionalLight(0x9ab8ff,3.8);rim.position.set(3,3,-4);scene.add(rim)
  scene.environmentIntensity=.53
  const fill=new T.DirectionalLight(0xe4edff,1.16);fill.position.set(-2,-2,4);scene.add(fill)
  const rotation=new T.Quaternion(),target=new T.Quaternion(),pos=V()
  let prev=0,frameId=0,time=0,phase=0,x=0,y=0,mx=0,my=0,active=false,lastLCD=-1,boot=0,awake=false,cost=0
  // If the still is already on screen, continue from the open console.
  if(!root.querySelector('.still').hidden){boot=1;awake=true}
  function resize(){
    const size=canvas.clientWidth
    if(!size)return
    renderer.setPixelRatio(Math.min(2,devicePixelRatio,1100/size))
    renderer.setSize(size,size,false);dirty=true
  }
  new ResizeObserver(()=>{ resize();sync() }).observe(canvas);resize()
  function frame(now){
    if(!active||document.hidden||root.querySelector('dialog').open)return
    const reduced=motion.matches
    if(!reduced)frameId=requestAnimationFrame(frame)
    if(!dirty&&(reduced||now-prev<Math.max(16,cost*2.5)))return
    const start=performance.now()
    const dt=Math.min(.06,(now-prev)/1000);prev=now
    const rect=canvas.getBoundingClientRect()
    if(rect.top<innerHeight-rect.height*.47||inspecting)awake=true
    if(!reduced)time+=dt
    if(reduced){phase=Number(inspecting);boot=1}
    else{
      if(awake)boot=Math.min(1,boot+dt/1.53)
      phase=Math.min(1,Math.max(0,phase+(inspecting?1:-1)*dt/1.88))
    }
    const pan=1-Math.exp(-dt*5)
    x=reduced?0:mix(x,mx,pan);y=reduced?0:mix(y,my,pan)
    const open=ease(boot,0,.92), eject=ease(phase,.06,.37)
    const macro=ease(phase,.26,.68),split=ease(phase,.67,1)
    const gy=reduced?0:.029*Math.sin(time*.93)
    const orient=macro*(1-macro)*4
    shell.visible=macro<.995
    shell.rotation.set(-.53+.056*open-.12*eject+y*.135,-.76+.46*open+.52*eject+x*.34,.24-.12*open-.22*eject)
    shell.position.set(-.8*macro,gy+.06+macro*6.6,0)
    lid.rotation.x=mix(2.36,.82,open)-.24*eject
    controls.a.position.z=.215-.052*Math.sin(Math.PI*ease(phase,0,.135))
    
    card.visible=phase>.055
    pos.set(0,-1.60-eject*1.35,-.056).applyQuaternion(shell.quaternion)
    pos.y+=gy+.06
    card.position.copy(pos).lerp(V(0,gy,0),macro)
    rotation.copy(shell.quaternion)
    target.setFromEuler(new T.Euler(-.21+y*.44,-.29-.62*split+x*.48,.12))
    card.quaternion.copy(rotation).slerp(target,macro)
    cap.position.z=.98*split;bottom.position.z=-.98*split
    key.position.x=-6+open+Math.sin(phase*6)*2
    key.position.y=3.1+macro*3;key.position.z=4.2+macro*1.8
    key.intensity=1.85+open*.56
    const energy=ease(boot,.48,.84)
    screenMat.color.setScalar(.015+.985*energy)
    lower.color.setScalar(.015+.985*ease(boot,.58,.97))
    const span=6.47-.23*open+.23*eject+.42*orient-4.28*macro+1.21*split
    const focus=-2.50*eject*(1-macro)+.11*(1-macro)
    cam.position.set(.56*(1-macro),focus,span*.5/Math.tan(cam.fov*Math.PI/360))
    cam.lookAt(0,focus,0)
    if(dirty||time-lastLCD>.075){
      if(shell.visible)refresh(time)
      halo(time,split);lastLCD=time
    }
    renderer.render(scene,cam)
    if(!root.classList.contains('live'))root.classList.add('live')
    dirty=false
    cost=performance.now()-start
  }
  function sync(){
    cancelAnimationFrame(frameId);dirty=true
    if(active&&!document.hidden){prev=performance.now();frameId=requestAnimationFrame(frame)}
  }
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;sync()}).observe(canvas)
  motion.addEventListener('change',sync)
  root.addEventListener('inspectchange',()=>{
    inspecting=root.querySelector('#inspect-ash').getAttribute('aria-pressed')==='true';sync()
  })
  root.addEventListener('gamechange',sync)
  document.addEventListener('visibilitychange',sync)
  button.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return
    const r=canvas.getBoundingClientRect()
    mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5
  })
  button.addEventListener('pointerleave',()=>{mx=my=0})
  canvas.addEventListener('webglcontextlost',()=>{active=false;sync();root.dispatchEvent(new Event('fallback'))})
}
