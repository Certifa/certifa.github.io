import { lightKeep } from '../keep.js'
import * as T from 'three'
import { group,box,plate,disc,plane,mesh,label,glow,contact,cable,paint,finish,ink,alu,carbon,glass,gold,rubber,batch,random,keyLight } from './studio.js'

const rng=random(842), steel=finish(0x424755,.44,.83),plastic=finish(0x30313a,.68),led=ink(0x85e2ff),amber=ink(0xffcd86)
function walnut(){
  const grain=paint(1536,768,(c,w,h)=>{
    c.fillStyle='#704330';c.fillRect(0,0,w,h)
    for(let i=0;i<3200;i++){
      const y=rng()*h, a=rng()*5
      c.strokeStyle=rng()>.45?'#1f0a0470':'#b9815d4a'
      c.lineWidth=rng()*1.8;c.beginPath()
      for(let x=0;x<=w;x+=12)c.lineTo(x,y+a*Math.sin(x*.007+y*.08)+3*Math.sin(x*.024+y*.15)+rng())
      c.stroke()
    }
    for(let y=0;y<h;y+=128){c.fillStyle='#170c0b55';c.fillRect(0,y,w,1)}
  })
  return new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.004,roughness:.48})
}
function interior(root,wood,update){
  box(root,42,30,.2,-21,2,-4.4,finish(0x30333e,.95),0)
  box(root,65,.1,56,0,-2.36,6,finish(0x19191e,.79,.05,.00013),0)
  for(let i=0;i<49;i++)box(root,.112,18,.21,-9+i*.183,4,-4.19,i%2?wood:carbon,.01)
  box(root,24,24,.28,21.08,2.1,-4.08,carbon)
  box(root,9.24,16,.21,4.6,14,-4,carbon)
  box(root,9.24,3,.18,4.6,-1.7,-4,carbon)
  box(root,44,.12,42,0,6.27,0,carbon)
  box(root,24,.08,1.08,0,5.99,-3.76,steel)
  const city=new T.TextureLoader().load('/lab/night.webp',update)
  city.colorSpace=T.SRGBColorSpace
  const skyline=ink(0xffffff,city)
  skyline.color.setRGB(.63,.74,1.04)
  plane(root,43,21.5,12,1.13,-18,skyline)
  for(let i=0;i<16;i++){
    const x=i*1.12-2,h=rng()*1.14-1.08
    box(root,1.13,4,1,x,h-2,-9,carbon)
    if(i%3===0)box(root,.18,.51,.26,x,h+.19,-9,steel)
  }
  const beads=paint(1024,768,(c,w,h)=>{
    for(let i=0;i<1650;i++){
      const x=rng()*w,y=rng()*h,r=.4+2.55*rng()**4
      c.fillStyle='#06132080';c.beginPath();c.ellipse(x,y,r*.84,r*1.28,0,0,7);c.fill()
      c.fillStyle='#f9ffffac';c.fillRect(x-.54*r,y+.51*r,r*.88,.86)
    }
  })
  const windowMat=ink(0xffffff,beads);windowMat.transparent=true;windowMat.depthWrite=false
  windowMat.opacity=.72
  plane(root,9.2,7.56,4.6,2.1,-3.93,windowMat)
  for(const x of [.02,3.56,6.9,9.16])box(root,.16,7.7,.18,x,2.1,-3.8,rubber)
  for(let j=0;j<17;j++){
    const o=box(root,9.4,.032,.24,4.6,6-j*.155,-3.59,carbon,.009);o.rotation.x=-.48
  }
  for(const x of [.56,3.09,6.6])disc(root,.009,3,x,4.7,-3.55,steel,'y',8)
  // Separate falling droplets catch the light beyond the window.
  const rain=paint(512,512,(c,w,h)=>{
    for(let i=0;i<124;i++){
      const x=rng()*w,y=rng()*h
      c.fillStyle='#bad8ff35';c.fillRect(x,y,1,6+rng()*20)
      c.fillStyle='#bad8ff86';c.fillRect(x,y+21,1,2)
    }
  })
  rain.wrapS=rain.wrapT=T.RepeatWrapping;rain.repeat.set(2,2)
  const film=ink(0xffffff,rain);film.transparent=true;film.depthWrite=false;film.opacity=.64
  plane(root,9.2,7.56,4.6,2.1,-3.92,film)
  root.userData.rain=rain
  box(root,9.5,.13,.61,4.6,-.18,-3.56,wood)
  // Suspended work light, concentric metal shade and a ceramic bulb.
  const lamp=group(root,-3.08,2.566,-.34)
  disc(lamp,.019,5,0,2.76,0,rubber,'y')
  disc(lamp,.135,.32,0,.24,0,gold,'y')
  const profile=[[.07,.27],[.18,.24],[.31,.16],[.435,.02],[.49,-.13],[.49,-.17],[.465,-.17],[.42,-.07],[.15,.18]].map(a=>new T.Vector2(...a))
  mesh(lamp,new T.LatheGeometry(profile,56),steel,0,0,0)
  disc(lamp,.47,.02,0,-.17,0,amber,'y')
  const bulb=mesh(lamp,new T.SphereGeometry(.16,24,16),ink(0xffefd7),0,-.138,0)
  root.userData.halo=glow(lamp,0,-.21,.04,1.82,0xff963a,.38)
  const light=new T.SpotLight(0xffb572,12,6,1.22,.84,2)
  light.castShadow=true;light.shadow.bias=-.0002;light.shadow.normalBias=.004;light.shadow.radius=5
  light.shadow.mapSize.set(1024,1024);light.shadow.camera.near=.1;light.shadow.camera.far=7
  light.target.position.set(.56,-3,.43);lamp.add(light.target)
  light.position.set(0,-.34,0);lamp.add(light)
  root.userData.lamp=light
  root.userData.bulb=bulb.material
  const spill=new T.PointLight(0x718cda,5,5)
  spill.position.set(.5,1.3,-2.32);root.add(spill)
  const bounce=new T.PointLight(0xb7caff,2.9,3.3)
  bounce.position.set(.1,.94,.13);root.add(bounce)
  const warmWall=new T.PointLight(0xf3a15e,8,5.2)
  root.userData.warm=warmWall;warmWall.position.set(-3.3,1.5,-2.97);root.add(warmWall)
  batch(root)
}
function keyboard(p,w,x,y,z,notebook=false){
  const g=group(p,x,y,z)
  box(g,w,.082,w*.383,0,0,0,steel,.033)
  box(g,w*.986,.019,w*.364,0,.042,0,rubber)
  const key=finish(0x474b56,.63),alt=finish(0xa6a7a5,.72),blue=finish(0x1e4eb4,.37)
  const rows=['1234567890-=','QWERTYUIOP[]','ASDFGHJKL;', 'ZXCVBNM,./']
  const map=paint(1024,393,(c,W,H)=>{
    c.fillStyle='#e7e8ef';c.font='bold 23px monospace';c.textAlign='center'
    for(let i=0;i<4;i++)for(let j=0;j<rows[i].length;j++)c.fillText(rows[i][j],(j+1.5)*W/14,56+i*75)
  })
  for(let j=0;j<5;j++)for(let i=0;i<14;i++){
    if(j===4&&i>3&&i<10)continue
    const space=j===4&&i===3
    box(g,w*(space?.485:.064),.049,w*.064,(i-6.5+(space?3:0))*w/14,.076,(j-2)*w*.073,i===13&&j===2?blue:notebook?rubber:i===0||i===13?alt:key,.009)
  }
  const print=ink(0xffffff,map);print.transparent=true;print.opacity=.72
  plane(g,w,w*.383,0,.102,0,print).rotation.x=-Math.PI/2
  contact(p,x,y-.038,z,w*1.6,w*.77)
}
function equipment(rack,monitor,laptop,seat){
  const vents=paint(640,128,(c,w,h)=>{
    c.fillStyle='#666771';c.fillRect(0,0,w,h);c.fillStyle='black'
    for(let i=0;i<w;i+=14)for(let j=0;j<h;j+=12){
      c.beginPath();c.arc(i+((j/12)%2)*7,j,5.7,0,7);c.fill()
    }
  })
  const grille=new T.MeshStandardMaterial({map:vents,bumpMap:vents,bumpScale:.003,metalness:.46,roughness:.52})
  const lights=[]
  for(let i=0;i<3;i++){
    const y=i*.325
    box(rack,1.47,.294,1.37,0,y,0,steel,.044)
    box(rack,1.401,.261,.05,0,y,.683,carbon)
    plane(rack,.77,.193,-.263,y,.71,grille)
    for(let j=0;j<3;j++){
      const x=.219+.137*j
      box(rack,.121,.133,.026,x,y,.714,alu,.008)
      box(rack,.098,.091,.022,x,y,.73,rubber,.005)
      box(rack,.02,.014,.006,x+.036,y+.055,.732,led)
    }
    disc(rack,.04,.019,.607,y,.712,rubber)
    disc(rack,.025,.02,.607,y,.718,led)
    lights.push(glow(rack,.607,y,.74,.15,0x569fff))
    for(const x of [-.57,.57])disc(rack,.061,.038,x,y-.16,.48,rubber,'y')
  }
  const patch=finish(0x244eb1,.54)
  for(let i=0;i<2;i++){
    for(let j=0;j<2;j++){
      const x=j ? .493 : .219,y=(i+j)*.325
      box(rack,.084,.061,.092,x,y,.759,patch,.009)
      box(rack,.058,.01,.054,x,y+.035,.768,alu,.002)
      for(let k=0;k<4;k++)disc(rack,.032-k*.002,.01,x,y,.811+.013*k,patch)
    }
  }
  for(let i=0;i<3;i++){
    for(let j=0;j<16;j++)box(rack,.002,.078,.018,.736,i*.325,.48-j*.064,rubber,0)
    for(const x of [-.66,.657])for(const y of [-.097,.097]){
      disc(rack,.012,.004,x,i*.325+y,.712,steel)
      box(rack,.014,.003,.004,x,i*.325+y,.715,carbon,0)
    }
  }
  for(let i=0;i<2;i++)cable(rack,[[.219,i*.325,.73],[.219,i*.325,.94],[.458,i*.325+.1,1.09],[.493,i*.325+.32,.94],[.493,i*.325+.325,.73]],.021,patch)
  contact(rack,0,-.173,0,2.48,2.06)
  for(const z of [-.51,0,.56])contact(rack,0,-.17,z,2.38,1.23,.99)
  for(let j=0;j<3;j++){
    contact(rack,0,j*.325-.169,.51,2.12,.65)
    const decal=label(rack,['WS 02','WS 01','LAB 01'][j],.218,-.413,j*.325,.714,'#b4b1a3')
  }
  box(monitor,1.41,.054,.78,0,-1.289,-.115,steel,.026)
  contact(monitor,0,-1.318,-.115,2.5,1.76)
  box(monitor,.29,1.44,.152,0,-.6,-.205,steel)
  plate(monitor,3.49,1.987,.127,0,0,0,carbon,.07,.017)
  plate(monitor,3.455,1.939,.027,0,.012,.06,glass,.042,.008)
  const wallpaper=ink(0xffffff,paint(1536,864,engraving))
  plane(monitor,3.39,1.9,0,.012,.075,wallpaper)
  label(monitor,'C / 01',.155,0,-.965,.075,'#bec3ca')
  disc(monitor,.01,.004,1.64,-.966,.075,led)
  box(monitor,.195,.093,.15,0,1.034,0,carbon)
  disc(monitor,.031,.015,0,1.034,.077,glass)
  const lcd=paint(800,510,(c,w,h)=>{
    c.fillStyle='#0c1120';c.fillRect(0,0,w,h)
    c.fillStyle='#171f31';c.fillRect(0,0,183,h)
    c.font='bold 24px Arial';c.fillStyle='white';c.fillText('certifa',22,45)
    c.font='18px monospace';c.fillStyle='#b8c5dd'
    ;['Notes','Projects','Study log','Archive'].forEach((a,i)=>c.fillText(a,26,103+i*45))
    c.fillStyle='white';c.font='bold 34px Arial';c.fillText('Study log',223,68)
    for(let i=0;i<15;i++){
      c.fillStyle=i%4?'#98aed8':'#5088ff'
      c.font='18px monospace'
      c.fillText(['01  /  COMPUTER SCIENCE','  Operating systems','  Networks and routing','','02  /  DEVELOPMENT','  The C programming language','  Building visual tools','','03  /  HOME LAB','  Windows Server 2022','  Workstation notes','','04  /  PROJECTS','  Aegis','  Certifa'][i],225,111+i*25)
    }
  })
  box(laptop,1.712,.071,1.153,0,0,0,alu,.032)
  contact(laptop,0,-.034,0,2.9,2.2)
  for(const x of [-.59,.05,.59])contact(laptop,x,-.037,.161,1.66,1.67,.88)
  keyboard(laptop,1.59,0,.02,-.209,true)
  box(laptop,.61,.006,.326,0,.039,.334,steel)
  const frameMetal=finish(0x51555d,.48,.59,0)
  const lid=group(laptop,0,.014,-.558);lid.rotation.x=-.23
  plate(lid,1.713,1.12,.061,0,.554,0,frameMetal,.065,.012)
  plane(lid,1.658,1.066,0,.554,.038,rubber)
  plane(lid,1.585,1.002,0,.556,.045,ink(0xffffff,lcd))
  const leather=finish(0x27282b,.77,0,.003)
  for(const side of [-1,1]){
    for(let i=0;i<28;i++)box(seat,.014,.006,.02,side*.727,.144,(i-13.5)*.043,steel,0)
  }
  box(seat,1.71,.297,1.58,0,0,0,leather,.141)
  const back=group(seat,0,0,.661);back.rotation.x=.142
  box(back,1.589,2.047,.31,0,1.011,0,leather,.15)
  box(back,1.23,.448,.357,0,2.101,.046,leather,.17)
  const web=finish(0x464954,.6,.312)
  for(const d of [-1,1]){
    cable(back,[[0,.42,.202],[d*.54,.64,.193],[d*.657,1.14,.176],[d*.55,1.742,.155]],.058,steel)
    cable(back,[[d*.752,.127,.106],[d*.75,.998,.112],[d*.741,1.843,.108],[d*.578,1.99,.115]],.009,web)
    box(seat,.089,.696,.134,d*.86,.249,0,steel)
    box(seat,.179,.119,.844,d*.86,.578,0,leather,.058)
  }
  box(back,.183,.864,.18,0,.404,.22,steel)
  disc(seat,.108,1.26,0,-.699,0,steel,'y')
  for(let i=0;i<5;i++){
    const foot=group(seat,0,-1.237,0);foot.rotation.y=i*1.257
    box(foot,.135,.117,.923,0,0,.41,steel)
    disc(foot,.127,.162,0,-.128,.831,rubber,'x')
  }
  for(const part of [rack,monitor,laptop,seat])batch(part)
  return {lights,wallpaper}
}


function furniture(desk,wood){
  box(desk,8.35,.206,3.54,0,-.103,0,wood,.032)
  box(desk,8.16,.065,3.277,0,-.224,0,steel)
  for(const x of [-3.553,3.553]){
    box(desk,.31,2.053,.45,x,-1.257,0,steel)
    box(desk,.38,.123,2.683,x,-2.246,0,carbon)
    contact(desk,x,-2.305,0,1.3,4)
  }
  box(desk,4.474,.018,1.553,.103,.012,.823,rubber,.007)
  keyboard(desk,2.303,-.146,.062,.77)
  for(const x of [-.92,-.21,.56])contact(desk,x,.023,.829,1.935,1.465,.91)
  const mouse=group(desk,1.581,.032,.799);mouse.rotation.y=-.28
  const body=mesh(mouse,new T.SphereGeometry(1,28,18),plastic,0,.025,0)
  body.scale.set(.193,.157,.336)
  disc(mouse,.076,.031,0,.108,-.127,rubber,'x')
  box(mouse,.013,.028,.218,0,.127,-.172,carbon)
  contact(mouse,0,-.009,0,.62,.817)
  const mug=group(desk,-3.341,.021,.735)
  const ceramic=finish(0xf4eee0,.26,.02)
  const profile=[[0,0],[.212,0],[.23,.035],[.236,.493],[.221,.5],[.208,.48],[.2,.059],[0,.055]].map(a=>new T.Vector2(...a))
  mesh(mug,new T.LatheGeometry(profile,44),ceramic,0,0,0)
  cable(mug,[[-.215,.39,0],[-.385,.37,0],[-.419,.202,0],[-.224,.099,0]],.04,ceramic)
  disc(mug,.209,.017,0,.413,0,finish(0x211307,.16),'y')
  contact(mug,0,-.019,0,.892,.853)
  disc(desk,.346,.023,-3.341,.012,.735,finish(0x72442c,.9,0,.002),'y')
  for(let i=0;i<5;i++)contact(desk,-1.84+i*.94,.003,.84,1.69,2.37,.57)
  for(let i=0;i<24;i++)box(desk,4.35,.002,.001,.108,.022,1.504+i*.0016,steel,0)
  for(let j=0;j<4;j++)box(desk,.62,.045,.84,3.717,.024+j*.054,-1.108,j%2?steel:plastic).rotation.y=j*.058
  const book=group(desk,-2.256,.08,.966);book.rotation.y=-.18
  box(book,.734,.106,1.065,0,0,0,finish(0xc0ad8e,.97),.009)
  for(let i of [-1,1])box(book,.777,.027,1.111,0,i*.063,0,carbon,.009)
  box(book,.05,.143,1.115,-.367,0,0,carbon)
  label(book,'FIELD NOTES',.47,0,.078,-.24,'#c6af82').rotation.x=-Math.PI/2
  disc(book,.021,.889,.192,.105,.032,alu)
  contact(book,0,-.078,0,1.43,1.93)
  cable(desk,[[-.16,.1,.38],[-.494,.05,.137],[-1.3,.048,.125],[-1.7,.043,-.7],[-2.13,.14,-1.675]],.022)
  cable(desk,[[.15,1,-1.154],[.263,.059,-1.34],[1.6,.02,-1.51],[2,.06,-1.93],[2,-1.83,-2.174]],.023)
  cable(desk,[[-2.73,.421,-1.37],[-2.76,.309,-1.92],[-2.391,-1.31,-2.31],[-1,-1.45,-1.89],[0,.74,-1.214]],.029)
  batch(desk)
}
export function buildRoom(scene,renderer,update){
  const world=group(scene),desk=group(scene),rack=group(scene,-2.776,.177,-.637)
  const monitor=group(scene,.016,1.321,-.988),laptop=group(scene,2.91,.039,.092),seat=group(scene,-1.04,-.814,2.707)
  const wood=walnut()
  const notebook=group(scene,-2.326,.195,1.084)
  notebook.rotation.y=-.18
  // The spare cartridge on the notebook links the room to the handheld.
  box(notebook,.38,.064,.412,0,0,0,carbon).rotation.y=.12
  const stamp=plane(notebook,.321,.268,0,.034,-.025,ink(0x3569eb));stamp.rotation.x=-Math.PI/2
  label(notebook,'ASH',.28,0,.037,-.055).rotation.x=-Math.PI/2
  const cans=group(scene,3.747,1.15,-1.058)
  cans.rotation.y=-.71;cans.scale.setScalar(.88)
  cable(cans,[[-.527,-.26,0],[-.518,.14,0],[-.434,.46,0],[0,.635,0],[.434,.46,0],[.518,.14,0],[.527,-.26,0]],.064,carbon)
  for(const s of [-1,1]){
    disc(cans,.259,.091,s*.527,-.257,0,steel,'x')
    disc(cans,.229,.08,s*.574,-.257,0,carbon,'x')
    disc(cans,.099,.009,s*.623,-.257,0,alu,'x')
  }
  disc(cans,.025,2.07,0,-.285,0,steel,'y')
  disc(cans,.31,.06,0,-1.271,0,alu,'y')
  const vapor=Array.from({length:11},()=>glow(scene,-3.341,.71,.735,.15,0xc0ad99,.04))
  seat.rotation.y=-.46
  laptop.rotation.y=-.442
  interior(world,wood,update)
  furniture(desk,wood)
  const {lights,wallpaper}=equipment(rack,monitor,laptop,seat)
  keyLight(scene,4.2,6.8,-3.6,2.52,0xa2bcff,6.7)
  const fill=new T.DirectionalLight(0xffebdc,1.14)
  fill.position.set(-5,5,4)
  scene.add(fill,new T.HemisphereLight(0x98baff,0x594733,.46))
  scene.background=new T.Color(0x090b11)
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=true
  const room=world.userData
  // Light from the display lingers as the skyline crosses the glass.
  const beyond=ink(0xffffff,paint(1760,540,(c,w,h)=>{
    c.fillStyle='#0b1124'
    c.fillRect(0,0,w,h)
    document.dispatchEvent(new CustomEvent('origin-landscape',{detail:plate=>{
      c.drawImage(plate,0,0,w,h)
    }}))
    c.globalCompositeOperation='screen'
    const sky=c.createRadialGradient(985,204,14,985,204,485)
    sky.addColorStop(0,'#608ade30')
    sky.addColorStop(1,'#21336611')
    c.fillStyle=sky
    c.fillRect(0,0,w,h)
  }))
  const panes=[keepLayer(wallpaper.map,3.2,208),keepLayer(beyond.map,2,0)]
  beyond.transparent=true
  beyond.depthWrite=false
  beyond.color.setRGB(.86,1.04,1.48)
  const portal=plane(world,19.56,6,3.83,.77,-5.81,beyond)
  const sleeping=ink(0xffffff,paint(1536,864,nightClock))
  sleeping.transparent=true
  sleeping.depthWrite=false
  const screen=plane(monitor,3.39,1.9,0,.012,.077,sleeping)
  function ambience(t,power,realm){
    room.lamp.intensity=12*power
    room.warm.intensity=8*power
    room.halo.material.opacity=.38*power
    for(const bulb of [room.bulb,amber])bulb.color.setRGB(1,.76,.46).multiplyScalar(.018+.98*power)
    room.rain.offset.y=t*.21
    portal.visible=screen.visible=realm>.002
    beyond.opacity=realm
    sleeping.opacity=realm
    fill.intensity=1.14-.42*realm
    scene.environmentIntensity=.22+.11*realm
    if(screen.visible){
      const ctx=sleeping.map.image.getContext('2d')
      const timestamp=clock.format(new Date())
      if(timestamp!==ctx.canvas.dataset.stamp){
        nightClock(ctx,1536,864,timestamp)
        ctx.canvas.dataset.stamp=timestamp
        sleeping.map.needsUpdate=true
      }
    }
    vapor.forEach((v,i)=>{
      const u=(t*.28+i/11)%1
      v.position.y=.515+u*.661
      v.position.x=-3.34+Math.sin(7*u+t)*u*.081
      v.scale.set(.091+.166*u,.164+.229*u,1)
      v.material.opacity=.047*Math.sin(u*Math.PI)
    })
    lights.forEach((l,i)=>l.material.opacity=.35+.44*Math.pow(Math.sin(t*4+i),8))
  }
  return {ambience,parts:[world,rack,monitor,laptop],lightWindows:count=>panes.forEach(draw=>draw(count))}
}

// The same castle plate is also printed on the handheld and dashboard.
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit'})
function nightClock(c,w,h,stamp=clock.format(new Date())){
  c.fillStyle='#080b12'
  c.fillRect(0,0,w,h)
  const scatter=random(110)
  for(let i=0;i<550;i++){
    c.fillStyle='rgba(204,222,255,'+scatter()*.32+')'
    c.font='18px monospace'
    c.fillText(i%11===0?'+':'.',scatter()*w,scatter()*h)
  }
  c.fillStyle='#d5def5'
  c.textAlign='center'
  c.font='196px monospace'
  c.fillText(stamp,w/2,h*.55)
  c.font='30px monospace'
  c.letterSpacing='8px'
  c.fillText('UTRECHT',w/2,h*.67)
  c.letterSpacing='0px'
}
function keepLayer(map,scale,offset){
  const c=map.image.getContext('2d')
  const x=Math.floor((350-offset)*scale),y=Math.floor(14*scale)
  const plate=c.getImageData(x,y,Math.ceil(155*scale),Math.ceil(155*scale))
  let previous=0
  return count=>{
    if(count===previous)return
    c.putImageData(plate,x,y)
    lightKeep(c,count,scale,offset)
    map.needsUpdate=true
    previous=count
  }
}
function engraving(c,w,h){
  let plate
  document.dispatchEvent(new CustomEvent('origin-landscape',{detail:p=>plate=p}))
  c.fillStyle='#070910'
  c.fillRect(0,0,w,h)
  if(plate){
    c.filter='brightness(148%) contrast(115%)'
    c.drawImage(plate,208,0,480,270,0,0,w,h)
    c.filter='none'
    const v=c.createLinearGradient(0,0,0,h)
    v.addColorStop(0,'#070a1680')
    v.addColorStop(.33,'#19378922')
    v.addColorStop(1,'#03040bea')
    c.fillStyle=v
    c.fillRect(0,0,w,h)
    // Let the castle silhouette survive at desk distance. Cut the sky into type.
    const picture=c.getImageData(0,0,w,h).data
    c.font='13px monospace'
    for(let y=5;y<h;y+=12){
      for(let x=2;x<w;x+=8){
        const i=(y*w+x)*4, tone=picture[i+1]/255
        c.fillStyle='rgba(6,9,16,.36)'
        c.fillRect(x-2,y-5,8,12)
        c.fillStyle='rgba(193,210,255,'+Math.min(1,tone*1.65)+')'
        c.fillText(' .,:;!+xX#@'[Math.floor(tone*10)],x-2,y+5)
      }
    }
  }
  c.fillStyle='#f0f3ff'
  c.font='bold 145px Arial'
  c.letterSpacing='-6px'
  c.fillText('certifa',83,h-116)
  c.letterSpacing='3px'
  c.font='24px monospace'
  c.fillStyle='#becae6'
  c.fillText('HOME LAB    /    UTRECHT',92,h-61)
}
