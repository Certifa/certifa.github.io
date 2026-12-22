import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const V=(...a)=>new T.Vector3(...a)
export const mix=T.MathUtils.lerp, ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
export function group(p,x=0,y=0,z=0){
  const g=new T.Group();p.add(g);g.position.set(x,y,z);return g
}
export function paint(w,h,draw,data=false){
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c)
  if(!data)map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
export function random(seed=923){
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
export const finish=(color,roughness=.5,metalness=0,detail=.001)=>new T.MeshStandardMaterial({
  color,metalness,roughness,bumpMap:detail?grain:null,bumpScale:detail,roughnessMap:detail?grain:null
})
export const ink=(color,map=null)=>new T.MeshBasicMaterial({color,map,toneMapped:false})
export const alu=finish(0xb4bdcd,.33,.92),carbon=finish(0x171b23,.58,.22),rubber=finish(0x080a10,.86,0),white=finish(0xdde0dd,.49,.06),gold=finish(0xf3b24d,.34,.92),glass=finish(0x070b12,.16,.25,0)
export function mesh(p,geo,m,x,y,z){
  const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);p.add(obj)
  obj.castShadow=obj.receiveShadow=!m.isMeshBasicMaterial;return obj
}
export function box(p,w,h,d,x,y,z,m=carbon,r=.025){
  return mesh(p,r?new RoundedBoxGeometry(w,h,d,r>.065?3:1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}
export function plate(p,w,h,d,x,y,z,m,r=.12,b=.018){
  const a=w/2-b,k=h/2-b,s=new T.Shape()
  s.moveTo(-a+r,-k);s.lineTo(a-r,-k);s.quadraticCurveTo(a,-k,a,-k+r)
  s.lineTo(a,k-r);s.quadraticCurveTo(a,k,a-r,k);s.lineTo(-a+r,k);s.quadraticCurveTo(-a,k,-a,k-r)
  s.lineTo(-a,-k+r);s.quadraticCurveTo(-a,-k,-a+r,-k)
  const geo=new T.ExtrudeGeometry(s,{depth:d-b*2,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:8})
  geo.translate(0,0,-d*.5+b)
  return mesh(p,geo,m,x,y,z)
}
export function disc(p,r,h,x,y,z,m=alu,axis='z',segments=32){
  const o=mesh(p,new T.CylinderGeometry(r,r,h,segments),m,x,y,z)
  if(axis==='z')o.rotation.x=Math.PI/2
  if(axis==='x')o.rotation.z=Math.PI/2
  return o
}
export function plane(p,w,h,x,y,z,m){
  return mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)
}
export function label(p,str,w,x,y,z,color='#eee',weight='bold',family='Arial'){
  const map=paint(512,128,(c,W,H)=>{
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
    c.font=weight+' 100px '+family;c.fillText(str,W/2,H/2,W)
  })
  const mat=ink(0xffffff,map);mat.transparent=true;mat.depthWrite=false
  return plane(p,w,w*.25,x,y,z,mat)
}
export function cable(p,points,r,m=rubber){
  const path=new T.CatmullRomCurve3(points.map(t=>V(...t)))
  return mesh(p,new T.TubeGeometry(path,34,r,8,false),m,0,0,0)
}
const soft=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'white');g.addColorStop(.38,'#ffffff8a');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,128,128)
})
export function contact(p,x,y,z,w,d,a=.9){
  const m=ink(0,soft);m.transparent=true;m.opacity=a;m.depthWrite=false
  const o=plane(p,w,d,x,y,z,m);o.rotation.x=-Math.PI/2;return o
}
export function glow(p,x,y,z,size,color,opacity=.55){
  const m=new T.SpriteMaterial({map:soft,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})
  const o=new T.Sprite(m);o.position.set(x,y,z);o.scale.setScalar(size);p.add(o);return o
}
// Consolidate repeated details in the local coordinate space of each moving part.
export function batch(g){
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
export function environment(renderer,scene,room){
  const stage=new T.Scene()
  stage.background=new T.Color(room?0x101524:0x141821)
  function panel(x,y,z,w,h,color,intensity){
    const m=new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(intensity),side:T.DoubleSide})
    plane(stage,w,h,x,y,z,m).lookAt(0,0,0)
  }
  panel(-3,4,2,2,8,0xedf6ff,5)
  panel(4,1,-1,.55,7,0x90b6ff,9)
  panel(0,4,-3,8,2,0xf5faff,4)
  panel(-1,-2,4,6,.45,room?0xffaa55:0xb8c9ff,1.3)
  const pm=new T.PMREMGenerator(renderer)
  scene.environment=pm.fromScene(stage,0,.1,30,{size:128}).texture
  scene.environmentIntensity=room?.21:.73
  pm.dispose()
  stage.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
}
export function keyLight(root,x,y,z,power,color,extent=4){
  const key=new T.DirectionalLight(color,power)
  key.position.set(x,y,z);key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent,near:.1,far:28})
  key.shadow.normalBias=.007;key.shadow.bias=-.00015;key.shadow.radius=3
  root.add(key);return key
}
