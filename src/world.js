import { positionKey, read, store } from './books.js'

// One key per book lets two tabs finish different stories without overwriting each other.
const prefix='certifa.valley.v1:'
const changed='valley-change'
const transient=new Set()
function known(key){
  return transient.has(key)||read(key,false)===true
}
function remember(key,notify=true){
  if(known(key))return
  store(key,true)
  if(!known(key))transient.add(key)
  if(notify)window.dispatchEvent(new Event(changed))
}
export const rememberLaila=()=>remember(prefix+'laila')
export const rememberFinish=path=>remember(prefix+path)

export function valleyState(paths){
  let count=0
  for(const path of paths){
    // Import earlier finishes before the reader updates its independent resume point.
    if(read(positionKey(path),0)===100)remember(prefix+path,false)
    if(known(prefix+path))count++
  }
  return {count,tower:count>=3,bridge:count>=6,traveller:count>=9,
    laila:known(prefix+'laila'),awakened:known(prefix+'sword')}
}
export const awaken=()=>remember(prefix+'sword')

// These are multi-page documents. Re-read on a cached Back/Forward navigation too.
const observers=new Set()
let current
export function watchValley(update){
  if(!observers.size){
    const paths=JSON.parse(document.querySelector('#wordmark')?.dataset.books||'[]')
    const sync=()=>{
      current=valleyState(paths)
      observers.forEach(show=>show(current))
    }
    window.addEventListener(changed,sync)
    window.addEventListener('pageshow',e=>{if(e.persisted)sync()})
    window.addEventListener('storage',e=>{
      if(!e.key||e.key.startsWith(prefix)||e.key.startsWith(positionKey(''))&&e.newValue==='100')sync()
    })
    sync()
  }
  observers.add(update)
  update(current)
}
