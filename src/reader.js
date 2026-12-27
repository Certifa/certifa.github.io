import { bookmarks, illustrations, positionKey, read, store } from './books.js'
import { lightValley } from './closing.js'
import { rememberFinish } from './world.js'
import { illuminate } from './illuminate.js'
import { bindReaderReturn } from './shelf-position.js'

export function mount(){
  const $=sel=>document.querySelector(sel)
  const article=$('#wuBody')
  const body=$('.wbody')
  const tools=$('.reader-tools')
  const nav=$('.toc')
  const menu=$('.section-menu')
  const size=$('.large-type')
  const resume=$('.continue')
  const meter=$('.book-progress')
  const percent=$('.book-percent')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const mobile=matchMedia('(max-width:980px)')
  const path=$('[data-bookmark]').dataset.bookmark
  const key=positionKey(path)
  const saved=Number(read(key,0))
  const anchorKey=key+':passage'
  const savedPassage=read(anchorKey,null)
  // Use block geometry only. No article text is copied to storage.
  const blocks=[...article.children]
  const readingLine=()=>mobile.matches ? 114 : 85
  let passage=null,viewport=innerWidth
  function locate(){
    const y=readingLine()
    if(!blocks.length || article.getBoundingClientRect().top>y)return null
    let lo=0,hi=blocks.length
    while(lo+1<hi){
      const mid=(lo+hi)>>1
      if(blocks[mid].getBoundingClientRect().top<=y)lo=mid
      else hi=mid
    }
    const top=blocks[lo].getBoundingClientRect().top
    const next=blocks[lo+1]?.getBoundingClientRect().top ?? article.getBoundingClientRect().bottom
    const heading=heads.filter(h=>h.el.getBoundingClientRect().top<=y+1).at(-1)
    return {block:lo,fraction:Math.min(1,Math.max(0,(y-top)/Math.max(1,next-top))),section:heading?.el.id||'',length:blocks.length}
  }
  function position(mark){
    if(!mark||!Number.isInteger(mark.block)||!Number.isFinite(mark.fraction))return null
    const heading=heads.find(h=>h.el.id===mark.section)
    const block=blocks[mark.block]
    if(!block||blocks.length!==mark.length){
      return heading?scrollY+heading.el.getBoundingClientRect().top-readingLine():null
    }
    const top=block.getBoundingClientRect().top
    const next=blocks[mark.block+1]?.getBoundingClientRect().top ?? article.getBoundingClientRect().bottom
    return scrollY+top+mark.fraction*(next-top)-readingLine()
  }
  const typeKey='certifa.larger.v1'
  const heads=[...nav.querySelectorAll('a')].map(link=>({
    link,el:document.getElementById(link.hash.slice(1))
  })).filter(o=>o.el)
  const toggle=open=>menu.setAttribute('aria-expanded',String(open))
  function layout(){
    nav.hidden=!heads.length
    nav.classList.toggle('is-mobile',mobile.matches)
    toggle(false)
  }
  layout()
  mobile.addEventListener('change',layout)
  menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true')
  nav.addEventListener('click',e=>{
    if(!mobile.matches||!e.target.closest('a'))return
    toggle(false)
  })
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){
      toggle(false)
      menu.focus()
    }
  })
  document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))toggle(false)})
  nav.addEventListener('focusout',e=>{if(e.relatedTarget&&!nav.contains(e.relatedTarget))toggle(false)})

  function setLarge(large){
    size.hidden=false
    body.classList.toggle('enlarged',large)
    size.setAttribute('aria-pressed',String(large))
  }
  setLarge(read(typeKey,false))
  size.onclick=()=>{
    const was=locate()
    const large=!body.classList.contains('enlarged')
    setLarge(large)
    store(typeKey,large)
    const top=position(was)
    if(top!==null)window.scrollTo({top,behavior:'instant'})
    update()
  }
  // Screenshots open at full size in a dialog. Without JavaScript the link opens the file.
  article.addEventListener('click',e=>{
    const link=e.target.closest('.zoom')
    if(!link||e.ctrlKey||e.metaKey||e.shiftKey)return
    e.preventDefault()
    const box=document.createElement('dialog')
    const close=document.createElement('button')
    const image=new Image()
    box.className='zoomed'
    close.textContent='Close'
    image.src=link.href
    image.alt=link.firstElementChild.alt
    box.setAttribute('aria-label',image.alt||'Screenshot')
    box.append(close,image)
    box.onclick=()=>box.close()
    box.onclose=()=>box.remove()
    document.body.append(box)
    box.showModal()
  })
  let current=-2,lastPercent=-1,timer,frame
  function range(){
    const rect=article.getBoundingClientRect()
    const start=rect.top+scrollY-(mobile.matches ? 114 : 85)
    return {start,span:Math.max(1,rect.bottom+scrollY-innerHeight-start)}
  }
  function save(){
    clearTimeout(timer)
    if(lastPercent>=4){
      store(key,lastPercent)
      if(lastPercent===100)rememberFinish(path)
      if(passage)store(anchorKey,{...passage,percent:lastPercent})
    }
  }
  function update(){
    frame=0
    if(viewport!==innerWidth){
      viewport=innerWidth
      const top=position(passage)
      if(top!==null && lastPercent<100)window.scrollTo({top,behavior:'instant'})
    }
    const {start,span}=range()
    const value=Math.min(1,Math.max(0,(scrollY-start)/span))
    meter.style.transform='scaleX('+value+')'
    const progress=Math.round(value*100)
    if(progress!==lastPercent){
      percent.textContent=progress+'%'
      lastPercent=progress
    }
    passage=scrollY>=start?locate():null
    clearTimeout(timer)
    if(progress>=4){
      resume.hidden=true
      timer=setTimeout(save,400)
    }
    const offset=mobile.matches ? 130 : 106
    let index=-1
    heads.forEach(({el},i)=>{if(el.getBoundingClientRect().top<=offset)index=i})
    if(index!==current){
      current=index
      heads.forEach(({link},i)=>{
        link.classList.toggle('on',i===index)
        if(i===index)link.setAttribute('aria-current','location')
        else link.removeAttribute('aria-current')
      })
      const active=heads[index]?.link
      if(active&&!mobile.matches){
        const {top,bottom}=active.getBoundingClientRect()
        const bounds=nav.getBoundingClientRect()
        if(top<bounds.top+12||bottom>bounds.bottom-12) nav.scrollTop+=top-bounds.top-nav.clientHeight*.35
      }
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  if(saved>=4&&saved<100&&(!location.hash||location.hash==='#resume-reading')){
    resume.hidden=false
    resume.title='Continue at '+saved+'%'
    const jump=instant=>{
      const {start,span}=range()
      const top=savedPassage?.percent===saved?position(savedPassage):null
      window.scrollTo({top:top??start+span*saved/100,behavior:instant||reduced.matches?'instant':'smooth'})
      resume.hidden=true
    }
    resume.onclick=()=>jump(false)
    if(location.hash==='#resume-reading'){
      history.replaceState(history.state,'',location.pathname+location.search)
      document.fonts.ready.then(()=>{if(scrollY<100)jump(true)})
    }
  }
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  window.addEventListener('pagehide',save)
  new ResizeObserver(schedule).observe(article)
  update()
  bindReaderReturn(()=>{
    // Flush the current passage even when the link is clicked during a scroll.
    cancelAnimationFrame(frame)
    update()
    save()
  })
  bookmarks(tools)
  illustrations($('.whead'),illuminate)
  lightValley($('#wordmark'))
}
