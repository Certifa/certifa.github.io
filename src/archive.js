import { bookmarks, illustrations, read, store, positionKey } from './books.js'
import { cathedral } from './cathedral.js'
import { lightValley } from './closing.js'
import { trackShelf, takeReturn } from './shelf-position.js'
import { returnPrint } from './return-print.js'

export function mount(root){
  const $=sel=>root.querySelector(sel)
  const entries=[...root.querySelectorAll('.entry')]
  trackShelf(root)
  // Capture the actual thumbnail, including the current gallery frame. Never
  // intercept navigation or move focus, and keep Resume and history instant.
  window.addEventListener('pageswap',event=>{
    const transition=event.viewTransition
    if(!transition)return
    const destination=event.activation?.entry?.url
    const entry=entries.find(el=>!el.hidden && el.querySelector('h2 a').href===destination)
    const cover=entry?.querySelector('.picture')
    const box=cover?.getBoundingClientRect()
    if(event.activation?.navigationType!=='push' || !cover?.querySelector('[data-scene]') ||
      box.bottom<=0 || box.top>=innerHeight || matchMedia('(prefers-reduced-motion: reduce)').matches){
      transition.skipTransition()
      return
    }
    const print=root.dataset.view==='gallery'?cover.querySelector('[data-scene]'):cover
    print.style.viewTransitionName='machine-print'
    transition.finished.finally(()=>print.style.removeProperty('view-transition-name'))
  })
  const input=$('#q'),sort=$('#sort'),savedOnly=$('#saved')
  const clear=$('.clear'),empty=$('#empty')
  const facets=[...root.querySelectorAll('.facets')]
  const url=new URL(location.href)
  const viewKey='certifa.archive.view'
  const state={saved:url.searchParams.get('saved')==='1'}
  let saved=new Set()
  input.value=url.searchParams.get('q')||''
  sort.value=url.searchParams.get('sort')||'recent'
  if(!sort.value)sort.value='recent'
  for(const facet of facets){
    const key=facet.dataset.group
    const value=url.searchParams.get(key)
    state[key]=[...facet.children].some(b=>b.dataset.value===value)?value:'all'
    facet.onclick=e=>{
      const btn=e.target.closest('button')
      if(btn){state[key]=btn.dataset.value;update()}
    }
  }
  function changeLayout(mode){
    root.dataset.view=mode==='gallery'?'gallery':'list'
    root.querySelectorAll('[data-layout]').forEach(btn=>{
      btn.setAttribute('aria-pressed',String(btn.dataset.layout===root.dataset.view))
    })
  }
  root.querySelectorAll('[data-layout]').forEach(btn=>{
    btn.onclick=()=>{
      changeLayout(btn.dataset.layout)
      store(viewKey,root.dataset.view)
    }
  })
  changeLayout(read(viewKey,'gallery'))
  $('.controls').hidden=false

  function update(){
    const terms=input.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const isSaved=el=>saved.has(el.querySelector('a').pathname)
    const candidates=entries.filter(el=>(!state.saved || isSaved(el)) && terms.every(s=>el.dataset.filter.includes(s)))
    const match=(el,key)=>state[key]==='all'||state[key]===el.dataset[key]
    for(const facet of facets){
      const key=facet.dataset.group
      const subset=candidates.filter(el=>match(el,key==='diff'?'os':'diff'))
      for(const b of facet.children){
        const value=b.dataset.value
        b.setAttribute('aria-pressed',String(state[key]===value))
        b.querySelector('small').textContent=subset.filter(el=>value==='all'||el.dataset[key]===value).length
      }
    }
    savedOnly.setAttribute('aria-pressed',String(state.saved))
    savedOnly.querySelector('span').textContent=entries.filter(isSaved).length
    let count=0
    for(const el of entries){
      el.hidden=!(candidates.includes(el)&&match(el,'diff')&&match(el,'os'))
      if(!el.hidden) count++
    }
    const filtered=terms.length||state.saved||state.diff!=='all'||state.os!=='all'
    clear.hidden=!filtered
    $('.count').textContent=(filtered?count+' of ':'')+entries.length+' writeups'
    empty.hidden=count>0
    const noSaves=state.saved&&!entries.some(isSaved)
    empty.querySelector('h2').textContent=noSaves?'No saved writeups yet':'No matches'
    empty.querySelector('p').textContent=noSaves?'Use the bookmark beside a title to save it on this device.':'Try another search or clear the filters.'

    for(const [key,value] of Object.entries({q:input.value,diff:state.diff,os:state.os,saved:state.saved?'1':'',sort:sort.value})){
      if(!value || (key==='sort'&&value==='recent') || (key!=='q'&&value==='all'))url.searchParams.delete(key)
      else url.searchParams.set(key,value)
    }
    if(location.search!==url.search)history.replaceState(history.state,'',url.pathname+url.search+location.hash)
  }
  function order(){
    const sorted=entries.slice()
    if(sort.value==='title') sorted.sort((a,b)=>a.dataset.title.localeCompare(b.dataset.title))
    if(sort.value==='oldest') sorted.reverse()
    if(sort.value==='short') sorted.sort((a,b)=>Number(a.dataset.minutes)-Number(b.dataset.minutes))
    $('.results').append(...sorted)
    update()
  }
  sort.onchange=order
  input.oninput=update
  savedOnly.onclick=()=>{state.saved=!state.saved;update()}
  clear.onclick=empty.querySelector('button').onclick=()=>{
    state.os=state.diff='all'
    state.saved=false
    input.value=''
    update()
    input.focus()
  }
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
    if(e.key==='/'&&!e.target.closest('input,textarea,select,[contenteditable]')){
      e.preventDefault()
      input.focus()
    }else if(e.target===input){
      if(e.key==='Escape'){
        e.preventDefault()
        if(input.value){input.value='';update()}else input.blur()
      }
      if(e.key==='Enter'||e.key==='ArrowDown'){
        e.preventDefault()
        const first=$('.entry:not([hidden]) a')
        if(e.key==='Enter')first?.click()
        else first?.focus()
      }
    }
  })
  function progress(){
    entries.forEach(el=>{
      const p=read(positionKey(el.querySelector('a').pathname),0)
      const marker=el.querySelector('.reading')
      marker.hidden=!p
      if(p===100){
        marker.removeAttribute('href')
        marker.textContent='Finished'
      }else if(p>0){
        marker.href=el.querySelector('h2 a').href+'#resume-reading'
        marker.textContent='Resume · '+p+'%'
      }
    })
  }
  order()
  progress()
  bookmarks(root,urls=>{
    const active=document.activeElement?.closest('.entry')
    saved=urls
    update()
    if(active?.hidden) savedOnly.focus({preventScroll:true})
  })
  window.addEventListener('pageshow',progress)
  window.addEventListener('storage',progress)
  const print=illustrations(root)
  function restore(){
    const trip=takeReturn()
    if(!trip)return
    changeLayout(trip.view)
    progress()
    const entry=entries.find(el=>el.querySelector('h2 a').pathname===trip.book)
    returnPrint(entry,trip,print)
  }
  restore()
  window.addEventListener('pageshow',event=>{if(event.persisted)restore()})
  cathedral($('#archive-art'))
  lightValley(document.querySelector('#wordmark'))
}
