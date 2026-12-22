import * as T from 'three'
import { V, ease, mix, environment, paint, plane, contact } from './studio.js'
import { laila } from '../laila.js'
import { watchValley } from '../world.js'
import { buildRoom } from './model.js'
import { lens } from './lens.js'

// Eye and subject of each shot, in desk coordinates.
const shots=[
  [2.56,2.68,8.14, 0,.9,-.12],
  [-1.34,1.46,2.85, -2.77,.5,-.05],
  [.54,1.69,2.98, .016,1.333,-.913],
  [1.32,1.51,2.79, 2.85,.54,-.27]
]

export function mount(root){
  const canvas=root.querySelector('canvas')
  const views=[...root.querySelectorAll('.camera-views button')]
  const lamp=root.querySelector('.lamp')
  const print=root.querySelector('.ascii-mode')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const context=canvas.getContext('webgl2',{alpha:false,antialias:false})
  if(!context){root.classList.add('fallback');return}
  const renderer=new T.WebGLRenderer({canvas,context})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.14
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.04,85)
  environment(renderer,scene,true)
  const render=lens(renderer,cam)
  let frame=0,visible=false,lost=false,previous=0,time=0,first=true,minuteTimer
  const {ambience,parts,lightWindows}=buildRoom(scene,renderer,wake)
  // A small illustrated familiar sits on the near corner, anchored in desk
  // space so the camera, depth test and ASCII pass all see the same silhouette.
  let familiar,shadow,lastPose=-1
  watchValley(world=>{
    lightWindows(world.count)
    if(world.laila&&!familiar){
      const map=paint(256,256,()=>{})
      const material=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,
        color:0x9ca5c5,emissiveMap:map,emissive:0x595884,roughness:.96,side:T.DoubleSide})
      familiar=plane(scene,.72,.72,3.48,.354,1.25,material)
      familiar.castShadow=false
      shadow=contact(scene,3.48,.008,1.25,.84,.42)
    }
    if(familiar)familiar.visible=shadow.visible=world.laila
    wake()
  })
  let active=0,orbit=0,tilt=0,mx=0,my=0,drag=null,manual=false
  let power=1,ink=0,brightness=1,ascii=0,realm=0
  const focus=V(),eye=V(),aim=V(),next=V(),up=V(0,1,0),front=V(...shots[2].slice(3))
  const ray=new T.Raycaster(),pointer=new T.Vector2()
  function wake(){
    if(!frame && !lost && visible && !document.hidden)frame=requestAnimationFrame(draw)
  }
  function select(index){
    manual=true
    active=index
    orbit=tilt=mx=my=0
    views.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)))
    wake()
  }
  views.forEach((btn,index)=>btn.addEventListener('click',()=>select(index)))
  lamp.onclick=()=>{
    power=1-power
    manual=true
    lamp.setAttribute('aria-pressed',String(!!power))
    wake()
  }
  print.onclick=()=>{
    manual=true
    ink=1-ink
    print.setAttribute('aria-pressed',String(!!ink))
    wake()
  }
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'){select(0);views[0].focus({preventScroll:true})}
  })
  function pick(){
    ray.setFromCamera(pointer,cam)
    let obj=ray.intersectObjects(parts.slice(1),true).find(hit=>hit.object.isMesh&&!hit.object.material.transparent)?.object
    while(obj && !parts.includes(obj))obj=obj.parent
    if(obj)return parts.indexOf(obj)
    const hit=ray.intersectObject(parts[0],true)[0]
    return hit && hit.point.distanceTo(V(-3.08,2.52,-.34))<.64 ? 4 : 0
  }
  function locate(e){
    const rect=canvas.getBoundingClientRect()
    pointer.set((e.clientX-rect.left)*2/rect.width-1,1-2*(e.clientY-rect.top)/rect.height)
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return
    drag={x:e.clientX,y:e.clientY,orbit,tilt,moved:false}
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!e.isPrimary)return
    locate(e)
    if(drag){
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y
      if(Math.hypot(dx,dy)>6)drag.moved=true
      if(!drag.moved)return
      manual=true
      orbit=T.MathUtils.clamp(drag.orbit-dx*.004,-.57,.48)
      tilt=T.MathUtils.clamp(drag.tilt+dy*.004,-.095,.27)
      canvas.style.cursor='grabbing'
    }else if(e.pointerType==='mouse'){
      canvas.style.cursor=pick()?'pointer':'grab'
      mx=pointer.x
      my=pointer.y
    }
    if(!reduced.matches || drag)wake()
  }
  canvas.onpointerleave=()=>{mx=my=0}
  canvas.onpointercancel=()=>{drag=null}
  canvas.onpointerup=e=>{
    if(!e.isPrimary||!drag)return
    const click=!drag.moved && Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<7
    drag=null
    canvas.style.cursor=''
    if(!click)return
    locate(e)
    const id=pick()
    if(id===4)lamp.click()
    else select(id===active?0:id)
  }
  function draw(now){
    frame=0
    if(lost||!visible||document.hidden)return
    const still=reduced.matches
    if(!still)wake()
    if(!still && now-previous<23)return
    clearTimeout(minuteTimer)
    if(still&&!power)minuteTimer=setTimeout(wake,60050-Date.now()%60000)
    const dt=Math.min(.09,(now-previous)/1000)
    previous=now
    if(!still)time+=dt
    const {width:w,height:h,top}=canvas.getBoundingClientRect()
    if(!w||!h)return
    const dpr=Math.min(Math.max(1.35,devicePixelRatio),2,1600/w,1024/h)
    const width=Math.round(w*dpr),height=Math.round(h*dpr)
    if(canvas.width!==width||canvas.height!==height){
      renderer.setSize(width,height,false)
      cam.aspect=w/h
      cam.updateProjectionMatrix()
    }
    const a=cam.aspect
    const show=still||manual ? 1 : ease((innerHeight-top)/Math.min(h,innerHeight),.04,.87)
    const shot=shots[active]
    aim.fromArray(shot,3)
    next.fromArray(shot).sub(aim)
    if(active===3&&familiar?.visible){
      aim.x+=.12
      next.multiplyScalar(1.13)
    }
    next.applyAxisAngle(up,orbit+(still?0:mx*.044))
    next.y+=next.length()*(tilt+(still?0:my*.027))
    const fit=[1.54,1.04,1.57,1.06][active]
    next.multiplyScalar(Math.max(1,fit/a)).add(aim)
    next.y=Math.min(4.66,next.y)
    if(show<1){
      next.lerp(V(front.x,front.y,front.z+Math.min(1.9,3.39/a)/.637),1-show)
      aim.lerp(front,1-show)
    }
    const follow=still||first?1:1-Math.exp(-dt*6.8)
    focus.lerp(aim,follow)
    eye.lerp(next,follow)
    cam.position.copy(eye)
    // Clear the headrest as the camera travels from the chair to the rack.
    if(cam.position.x<.4 && cam.position.z>2.66 && cam.position.z<4.2){
      const clearance=ease(cam.position.z,2.66,3.04)*(1-ease(cam.position.z,3.65,4.2))
      cam.position.y+=Math.max(0,1.94-cam.position.y)*clearance
    }
    cam.lookAt(focus)
    if(familiar?.visible){
      familiar.rotation.y=Math.atan2(eye.x-familiar.position.x,eye.z-familiar.position.z)
      const pose=still?0:Math.floor(time*10)
      if(lastPose!==pose){
        lastPose=pose
        const map=familiar.material.map
        const g=map.image.getContext('2d')
        g.clearRect(0,0,256,256)
        laila(g,72,251,202,pose/10)
        // Faint rows of silver type in the coat echo the monitor engraving.
        g.save()
        g.globalCompositeOperation='source-atop'
        g.fillStyle='#bfceec66'
        g.font='11px monospace'
        for(let y=53;y<252;y+=9)g.fillText(' .:/...+:.+::.;~:.'.repeat(3),0,y)
        g.restore()
        map.needsUpdate=true
      }
    }
    cam.userData.focus=cam.position.distanceTo(focus)
    brightness=mix(brightness,power,still?1:1-Math.exp(-dt*13))
    ascii=still?ink:ascii+T.MathUtils.clamp(ink-ascii,-dt*1.48,dt*1.48)
    realm=still?1-power:realm+T.MathUtils.clamp(1-power-realm,-dt*1.35,dt*.94)
    cam.userData.print=Math.max(ascii,1-ease(show,.04,.68))
    ambience(time,brightness,ease(realm,0,1))
    render(scene)
    if(first){
      first=false
      root.classList.add('ready')
    }
  }
  reduced.addEventListener('change',wake)
  new ResizeObserver(wake).observe(canvas)
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    if(!visible){
      first=true
      manual=active!==0 || ink!==0 || power!==1
      mx=my=0
      clearTimeout(minuteTimer)
    }
    wake()
  },{rootMargin:'70px'}).observe(canvas)
  document.addEventListener('visibilitychange',wake)
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault()
    lost=true
    root.classList.remove('ready')
  })
  canvas.addEventListener('webglcontextrestored',()=>{
    renderer.shadowMap.needsUpdate=true
    lost=false
    first=true
    wake()
  })
}
