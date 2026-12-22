import {roads} from '../src/ash-path.js'
import {action,run,update,draft} from '../src/ash-battle.js'
import assert from 'node:assert/strict'
const dt=1/120
const emit=()=>{}
let data=[]
for(let level=0;level<roads.length-1;level++){
 const s=run(level,level?["thorn"]:[]),log=[],steps=[]
 function press(fr,jump=false,dir=1){
  if(jump){s.buffer=.125;steps.push([Math.round(s.clock/dt),'jump'])}
  if(!dir&&steps.at(-1)?.[1]!=='stop')steps.push([Math.round(s.clock/dt),'stop'])
  for(let i=0;i<fr;i++){
    if(!s.owned.length&&s.embers.size)s.owned.push('thorn')
    if(s.mobs.some(m=>m.hp&&Math.abs(m.x-s.x)<50&&Math.abs(m.y-s.y)<25))action(s,'strike',0,emit)
    const stop=s.hitstop>0
    update(s,dt,dir,emit)
    if(stop)i--
  }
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
 for(let j=0;j<480&&!s.finish&&!s.reset;j++)press(1)
 if(!s.finish)console.log(log,s.x,s.hp,s.falls,s.mobs.map(m=>[m.x,m.hp]))
 assert.ok(s.finish>0 && s.embers.size===3 && !s.falls)
 console.log('Cleared',s.road.name,s.embers.size,'embers')
 data.push(steps)
}


for(const kit of [[],['thorn','echo','fork','veil'],['spark','fork','fang','heart']]){
  const s=run(3,kit),m=s.mobs[0]
  const seen=new Set()
  for(let i=0;i<120*100&&!s.finish&&!s.reset;i++){
    const dx=m.x-s.x,dist=Math.abs(dx)
    const wind=m.mode==='wind'
    let dir=dist>40?Math.sign(dx):0
    if(wind)seen.add(m.move)
    if(wind&&m.move==='quake'&&m.timer<.18&&s.ground===0)s.buffer=.12
    else if(wind&&m.timer<.125&&m.move!=='quake'&&!s.roll){
      action(s,'dodge',Math.sign(dx)||1,emit)
    }
    if(!wind&&s.hp<=2)action(s,'heal',0,emit)
    if(dist<56&&m.mode!=='change'&&s.energy>=(wind?49:19))action(s,'strike',0,emit)
    update(s,dt,dir,emit)
  }
  console.log('Duel',kit,Math.round(s.clock)+'s',s.hp,'hearts left, boss HP',m.hp,[...seen])
  assert.equal(m.phase,2)
  assert.equal(s.ending,true)
}

const owned=['thorn','echo','fork']
const s=run(3,owned)
for(let i=0;i<120*90&&!s.reset;i++)update(s,dt,0,emit)
assert.equal(s.hp,0)
for(let i=0;i<180;i++)update(s,dt,0,emit)
assert.equal(s.falls,1)
assert.equal(s.hp,s.maxHp)
assert.equal(s.mobs[0].hp,s.mobs[0].max)
assert.deepEqual(s.owned,owned)
console.log('Boss respawn with relics passed')
const ids=list=>list.map(r=>r.id)
assert.deepEqual(ids(draft([])),['spark','thorn'])
for(let i=0;i<100;i++){
 const build=[i%2?'spark':'thorn']
 for(let g=0;g<3;g++){
   const first=ids(draft(build))
   const next=ids(draft(build,Math.random,first))
   assert.equal(new Set([...build,...first,...next]).size,build.length+4)
   if(!build.includes('spark')&&!build.includes('echo'))assert.ok(![...first,...next].includes('fork'))
   build.push(next[i%2])
 }
}
console.log('100 draft and redraw paths passed')
const perfect=run(3,['echo','fork'])
const boss=perfect.mobs[0]
Object.assign(boss,{x:perfect.x+53,mode:'attack',move:'cleave',timer:.18,distance:111,dir:-1})
action(perfect,'dodge',1,emit)
assert.equal(perfect.energy,70)
assert.equal(perfect.shots.length,6)
update(perfect,dt,1,emit)
assert.equal(perfect.energy,100)
assert.equal(perfect.shots.length,9)
assert.equal(perfect.hp,perfect.maxHp)
console.log('Perfect roll and split sparks passed')

