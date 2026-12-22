import assert from 'node:assert/strict'
import { positionKey } from '../src/books.js'
import { valleyState, rememberFinish, rememberLaila } from '../src/world.js'

const data=new Map()
globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
globalThis.window=new EventTarget()
const paths=Array.from({length:9},(_,i)=>'/writeups/book'+i+'/')
const state=()=>valleyState(paths)
data.set(positionKey(paths[0]),'100')
data.set(positionKey(paths[1]),'99')
data.set(positionKey('/unrelated/'),'100')
assert.equal(state().count,1)
data.set(positionKey(paths[0]),'12')
rememberFinish(paths[0])
assert.equal(state().count,1)
assert.equal(data.get(positionKey(paths[0])),'12')
assert.equal(state().laila,false)
rememberLaila()
assert.equal(state().laila,true)
for(let i=1;i<9;i++){
  rememberFinish(paths[i])
  const v=state()
  assert.equal(v.count,i+1)
  assert.equal(v.tower,i>=2)
  assert.equal(v.bridge,i>=5)
  assert.equal(v.traveller,i===8)
}
data.clear()
assert.equal(state().count,0)
assert.equal(state().laila,false)
globalThis.localStorage={getItem(){throw Error()},setItem(){throw Error()}}
assert.equal(state().count,0)
rememberLaila()
rememberFinish(paths[0])
assert.equal(state().laila,true)
assert.equal(state().count,1)
console.log('Valley memory and milestones passed')
