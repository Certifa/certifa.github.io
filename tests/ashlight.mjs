import {crossing,advance,roads,recall} from '../src/ash-path.js'
import assert from 'node:assert/strict'
const dt=1/120
const emit=()=>{}
let data=[]
for(let level=0;level<roads.length-1;level++){
 const s=crossing(level),log=[],steps=[]
 function press(fr,jump=false,dir=1){
  if(jump){s.buffer=.125;steps.push([Math.round(s.clock/dt),'jump'])}
  if(!dir&&steps.at(-1)?.[1]!=='stop')steps.push([Math.round(s.clock/dt),'stop'])
  for(let i=0;i<fr;i++)advance(s,dt,dir,emit)
 }
 for(let i=0;i<s.ledges.length-1;i++){
   const p=s.ledges[i],q=s.ledges[i+1]
   if(s.ground!==i)break
   const spikes=s.road.thorns.find(([x])=>x>p.x&&x<p.x+p.w)
   const start=spikes?spikes[0]-11:Math.max(s.x+(s.vx<100?8:0),p.x+p.w-39)
   for(let j=0;j<175&&s.x<start;j++)press(1)
   if(s.reset)break
   const before=s.x
   press(1,true)
   for(let j=1;j<190&&s.ground===-1&&!s.reset;j++)press(1,j===42, s.x<q.x+(q.light?q.light-q.x:Math.min(q.w/2,24))-7?1:0)
   log.push([i,Math.round(before),Math.round(s.x),s.ground,s.embers.size])
   if(s.reset||s.ground!==i+1)break
 }
 for(let j=0;j<140&&!s.finish&&!s.reset;j++)press(1)
 assert.ok(s.finish>0 && s.embers.size===3 && !s.falls)
 console.log('Cleared',s.road.name,s.embers.size,'embers')
 data.push(steps)
}

const c=crossing()
for(let i=0;i<233;i++)advance(c,dt,1,emit)
assert.equal(c.falls,1)
assert.ok(c.embers.size===1)
for(let i=0;i<90;i++)advance(c,dt,0,emit)
assert.ok(c.x>=130 && c.x<=186 && c.ground===0)
const d=crossing(1)
d.x=666;d.y=192;d.ground=3
advance(d,dt,0,emit)
assert.equal(d.falls,1)
console.log('Checkpoint and thorns passed')

