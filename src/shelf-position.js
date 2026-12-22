// The URL owns library filters. Keep only the visual position for this visit
// with its history entry, so opening the same machine twice stays independent.
const outbound='certifa.shelf.out'
const inbound='certifa.shelf.in'
const route=()=>location.pathname+location.search+location.hash

function send(key,value){
  try{sessionStorage.setItem(key,JSON.stringify({...value,time:Date.now()}));return true}
  catch{return false}
}
function receive(key){
  try{
    const value=JSON.parse(sessionStorage.getItem(key))
    sessionStorage.removeItem(key)
    if(value && Date.now()-value.time<15000)return value
  }catch{ /* Ordinary links and browser history remain available. */ }
}

export function trackShelf(root){
  root.addEventListener('click',event=>{
    const link=event.target.closest('.entry a')
    if(!link || event.defaultPrevented || event.button!==0 || event.ctrlKey ||
      event.metaKey || event.shiftKey || event.altKey)return
    const box=link.closest('.entry').querySelector('.picture').getBoundingClientRect()
    send(outbound,{
      shelf:route(),book:link.pathname,view:root.dataset.view,scroll:scrollY,
      width:innerWidth,height:innerHeight,y:box.top+box.height/2,
      keyboard:event.detail===0
    })
  })
}

export function bindReaderReturn(flush){
  const pending=receive(outbound)
  const ref=document.referrer && new URL(document.referrer)
  const fromShelf=ref && ref.origin===location.origin && ref.pathname==='/writeups/'
  let place=history.state?.shelfPlace
  if(pending?.book===location.pathname && fromShelf && pending.shelf.split('#')[0]===ref.pathname+ref.search){
    place=pending
    history.replaceState({...history.state,shelfPlace:place},'')
  }
  if(place?.book!==location.pathname || !/^\/writeups\/(?:[?#]|$)/.test(place.shelf))place=null
  const destination=place?.shelf || (fromShelf && ref.pathname+ref.search)
  if(destination){
    for(const link of document.querySelectorAll('a[href="/writeups/"]'))link.href=destination
  }
  function depart(animate){
    flush()
    const art=document.getElementById('scene')
    const box=art?.getBoundingClientRect()
    const visible=box && box.top+box.height*.5>0 && box.top+box.height*.5<innerHeight
    const source=visible?box:document.querySelector('.return-link').getBoundingClientRect()
    return send(inbound,{...place,animate:animate && !!art,
      x:source.left+source.width/2,y0:source.top+source.height/2,
      w:visible?art.clientWidth:152,h:visible?art.clientHeight:95,mini:!visible})
  }
  window.addEventListener('pageswap',event=>{
    const next=event.activation?.entry?.url
    if(!place || next!==new URL(place.shelf,location.href).href || !depart(!!event.viewTransition)){
      event.viewTransition?.skipTransition()
    }
  })
  // Store the link fallback first. A supported pageswap upgrades the same
  // one-shot record with the geometry at the moment of capture.
  if(place){
    document.addEventListener('click',event=>{
      const link=event.target.closest('a')
      if(link?.href===new URL(place.shelf,location.href).href && !event.defaultPrevented &&
        !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey)depart(false)
    })
  }
}

export function takeReturn(){
  const place=receive(inbound)
  if(place?.shelf===route() && [place.scroll,place.y,place.width,place.height,
    place.x,place.y0,place.w,place.h].every(Number.isFinite))return place
}

