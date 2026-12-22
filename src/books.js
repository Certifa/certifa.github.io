// Bookmark URLs match the home dashboard. Reading positions stay on this device.
const shelf='certifa.saved.v1'
export const positionKey=path=>'certifa.position.v1:'+path
export function read(key,fallback){
  try {return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback}
  catch {return fallback}
}
export function store(key,value){
  try {localStorage.setItem(key,JSON.stringify(value))}
  catch { /* Controls still work for this visit. */ }
}

export function bookmarks(root,changed){
  const buttons=[...root.querySelectorAll('[data-bookmark]')]
  function refresh(){
    const saved=read(shelf,[])
    const urls=new Set(Array.isArray(saved)?saved:[])
    buttons.forEach(b=>{
      b.hidden=false
      const on=urls.has(b.dataset.bookmark)
      b.setAttribute('aria-pressed',String(on))
      b.title=on?'Remove from saved':'Save for later'
    })
    changed?.(urls)
    return urls
  }
  let saved=refresh()
  buttons.forEach(b=>b.onclick=()=>{
    const url=b.dataset.bookmark
    if(saved.has(url))saved.delete(url)
    else saved.add(url)
    b.setAttribute('aria-pressed',String(saved.has(url)))
    b.title=saved.has(url)?'Remove from saved':'Save for later'
    store(shelf,[...saved])
    changed?.(saved)
  })
  window.addEventListener('pageshow',()=>{saved=refresh()})
  window.addEventListener('storage',e=>{if(e.key===shelf||e.key===null)saved=refresh()})
}

// Reuse the site's nine original illustrations, printing their luminance as type.
export function illustrations(root,opening){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const source=document.createElement('canvas')
  source.width=640
  source.height=400
  const g=source.getContext('2d')
  const small=document.createElement('canvas')
  const grid=small.getContext('2d',{willReadFrequently:true})
  const frames=new Map()
  function draw(canvas,t,collect=false,w=canvas.clientWidth,h=canvas.clientHeight){
    const scene=window.SCENES?.[canvas.dataset.scene]
    if(!scene||!w||!h)return
    const scale=Math.min(2,devicePixelRatio)
    const ctx=canvas.getContext('2d')
    if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
      canvas.width=Math.round(w*scale)
      canvas.height=Math.round(h*scale)
    }
    ctx.setTransform(scale,0,0,scale,0,0)
    ctx.clearRect(0,0,w,h)
    g.fillStyle='black'
    g.fillRect(0,0,640,400)
    g.save()
    scene(g,t)
    g.restore()
    const step=w>420?4.1:w<210?2.05:3.1
    const nx=Math.ceil(w/step),ny=Math.ceil(h/(step*1.52))
    small.width=nx
    small.height=ny
    const aspect=Math.min(w/640,h/400)
    const a=aspect*640*nx/w,b=aspect*400*ny/h
    grid.drawImage(source,(nx-a)/2,(ny-b)/2,a,b)
    const pixels=grid.getImageData(0,0,nx,ny).data
    const cells=collect?[]:null
    // Narrow lane markings otherwise disappear into the dot ramp at phone size.
    const road=canvas.dataset.scene==='road'
    ctx.font=step*1.76+'px monospace'
    ctx.fillStyle='#ced9f4'
    for(let i=0;i<nx*ny;i++){
      const sample=pixels[i*4]/255
      if(sample<.03)continue
      const v=road?Math.min(1,sample*1.52):sample
      const tone=Math.min(1,.17+v*1.48)
      const char=' .:-=+x*#%@'[Math.min(10,Math.ceil(v*10))]
      const x=(i%nx)*step,y=(1+Math.floor(i/nx))*step*1.52
      if(cells)cells.push({x,y,tone,char})
      else {
        ctx.globalAlpha=tone
        ctx.fillText(char,x,y)
      }
    }
    ctx.globalAlpha=1
    if(cells)return {cells,ctx,w,h,step,aspect}
  }
  const sizes=new ResizeObserver(items=>items.forEach(({target})=>{
    if(target.dataset.opened)target.dispatchEvent(new Event('reprint'))
    else draw(target,0)
  }))
  root.querySelectorAll('canvas[data-scene]').forEach(canvas=>{
    const host=canvas.closest('.entry') || canvas
    sizes.observe(canvas)
    function stop(){
      cancelAnimationFrame(frames.get(canvas))
      frames.delete(canvas)
      draw(canvas,0)
    }
    function start(){
      if(reduce.matches||!canvas.clientWidth||frames.has(canvas)||canvas.dataset.opened)return
      const startTime=performance.now()
      let last=0
      function frame(now){
        if(!canvas.clientWidth||reduce.matches){stop();return}
        if(now-last>67){draw(canvas,(now-startTime)/1000);last=now}
        frames.set(canvas,requestAnimationFrame(frame))
      }
      frames.set(canvas,requestAnimationFrame(frame))
    }
    if(opening){
      function enter(){
        const time=Number(canvas.dataset.opened)
        if(!time)return
        stop()
        if(reduce.matches||performance.now()-time>600){
          delete canvas.dataset.opened
          return
        }
        const plate=draw(canvas,0,true)
        if(plate)opening(plate,time,reduce,stop,()=>draw(canvas,0,true))
        else delete canvas.dataset.opened
      }
      canvas.addEventListener('illuminate',enter)
      enter()
    }
    host.addEventListener('pointerenter',start)
    host.addEventListener('pointerleave',()=>{if(!canvas.dataset.opened)stop()})
    host.addEventListener('focusin',start)
    host.addEventListener('focusout',stop)
  })
  // The return journey needs the same glyph grid as the reader, even when
  // the library is in list mode and its illustration is display:none.
  return (scene,w,h)=>{
    const print=document.createElement('canvas')
    print.dataset.scene=scene
    return draw(print,0,true,w,h)
  }
}
