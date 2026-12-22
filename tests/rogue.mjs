import {arms,journey,regions,routes,readSave,earn,terrain,dice} from '../src/ash-run.js'
import {crossing,advance} from '../src/ash-path.js'
import {action,run,update,enter} from '../src/ash-battle.js'
import assert from 'node:assert/strict'
const dt=1/120,emit=()=>{}
function height(held){
 const s=crossing()
 s.jumpHeld=held;s.buffer=.12
 let y=s.y
 for(let i=0;i<100;i++){advance(s,dt,0,emit);y=Math.min(y,s.y)}
 return 201-y
}
assert.ok(height(true)>height(false)+15)
const stop=crossing()
for(let i=0;i<30;i++)advance(stop,dt,1,emit)
const old=stop.x
for(let i=0;i<8;i++)advance(stop,dt,0,emit)
assert.equal(stop.vx,0)
assert.ok(stop.x-old<4)
console.log('Tap, hold and braking passed')
for(let seed=1;seed<=30;seed++)for(const r of regions)for(let depth=0;depth<3;depth++){
 const road=terrain(r,depth,dice(seed*128))
 const s=crossing(depth,0,road)
 s.jumpHeld=true
 for(let i=0;i<s.ledges.length-1;i++){
   const p=s.ledges[i],q=s.ledges[i+1]
   const start=p.x+p.w-49
   for(let j=0;j<175&&s.x<start;j++)advance(s,dt,1,emit)
   for(let j=0;j<200&&(j===0||s.ground===-1);j++){
     if(j===0||j===39)s.buffer=.12
     advance(s,dt,s.x<q.x+q.w/2-5?1:0,emit)
   }
   assert.equal(s.ground,i+1,JSON.stringify([seed,r.id,depth,i,s.x,s.y,p,q]))
 }
 assert.equal(s.embers.size,3)
 assert.equal(s.falls,0)
}
console.log('360 generated routes cleared, all 1080 embers reached')
for(let seed=1;seed<=50;seed++){
  const j=journey(seed),k=journey(seed)
  for(let i=0;i<3;i++){
    const options=routes(j,20)
    assert.deepEqual(options,routes(k,20))
    assert.notEqual(options[0].id,options[1].id)
    assert.ok(!options.some(r=>r.id===j.visited.at(-1)))
    if(i===1)assert.equal(options[1].id,'veil')
    const s=enter(j,options[1]),t=enter(k,options[1])
    assert.deepEqual(s.road,t.road)
    assert.ok(s.mobs.some(m=>m.type===s.road.enemy))
  }
}
console.log('50 seeded itineraries, distinct forks and secret path passed')
for(let weapon=0;weapon<arms.length;weapon++){
  const j=journey(148,weapon)
  const s=enter(j,regions[0]),m=s.mobs[0]
  s.x=m.x-29;s.y=m.y;s.ground=m.p.id
  action(s,'strike',1,emit)
  for(let i=0;i<19;i++)update(s,dt,0,emit)
  assert.ok(m.hp<m.max,s.arm.name)
  assert.ok(m.cold>0)
}
const cursed=journey(20,0,1,2)
cursed.owned.push('glass','hunger')
const c=enter(cursed,regions[1])
assert.equal(c.maxHp,2);assert.equal(c.flasks,0)
const e=enter(journey(74),regions[2])
const a=e.mobs[0],b=e.mobs[1]
e.powers.push('ice','bolt')
e.x=a.x-30;e.ground=a.p.id;e.y=a.y;b.p=a.p;b.x=a.p.x+18;b.hp=20;b.mode='rest';b.timer=3;e.mobs=[a,b]
action(e,'strike',1,emit)
for(let i=0;i<20;i++)update(e,dt,0,emit)
assert.ok(a.burn>0&&a.cold>0&&e.arcs.length)
for(let i=0;i<90;i++)update(e,dt,0,emit)
assert.equal(a.hp,0);assert.ok(b.hp<=15)
e.hp=1;e.y=290;e.ground=-1
update(e,dt,0,emit)
assert.equal(e.hp,0)
console.log('All weapons, curses, elemental combo and permadeath passed')
const data=new Map()
globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
earn(readSave(),18,true)
assert.deepEqual(readSave(),{ash:18,wins:1})
delete globalThis.localStorage
const fallback=readSave();earn(fallback,1);assert.ok(fallback.temporary)
console.log('Persistence and storage fallback passed')

// Use ordinary player inputs from first spawn to the final boss.
for(let weapon=0;weapon<4;weapon++){
 const j=journey(298,weapon)
 for(let stage=0;stage<3;stage++){
  const s=enter(j,regions[stage])
  s.jumpHeld=true
  function step(axis){
    if(!j.owned.length&&s.embers.size)j.owned.push('spark')
    if(s.mobs.some(m=>m.hp>0&&Math.abs(m.x-s.x)<s.arm.reach+7&&Math.abs(m.y-s.y)<38))action(s,'strike',axis,emit)
    if(s.hp<3)action(s,'heal',axis,emit)
    update(s,dt,axis,emit)
  }
  for(let i=0;i<s.ledges.length-1;i++){
    const p=s.ledges[i],q=s.ledges[i+1]
    for(let k=0;k<200&&s.x<p.x+p.w-49;k++)step(1)
    const start=s.clock
    let twice=false
    s.buffer=.12
    for(let k=0;k<260;k++){
      if(!twice&&s.clock-start>.32){s.buffer=.12;twice=true}
      step(s.x<q.x+q.w/2-5?1:0)
      if(s.ground===i+1)break
    }
    assert.equal(s.ground,i+1,[weapon,stage,i,s.hp,s.x,s.y].join('/'))
  }
  for(let k=0;k<1050&&!s.finish;k++)step(1)
  assert.ok(s.finish,[weapon,stage,s.x,s.hp,s.mobs.at(-1).hp,s.embers.size].join('/'))
  j.hp=s.hp;j.flasks=s.flasks
  j.owned.push(['fang','echo','fork'][stage])
 }
 const s=enter(j),m=s.mobs[0]
 for(let i=0;i<120*90&&!s.finish&&s.hp;i++){
   const dx=m.x-s.x,dist=Math.abs(dx)
   const wind=m.mode==='wind'
   let dir=dist>Math.min(s.arm.reach-5,50)?Math.sign(dx):0
   if(wind&&m.move==='quake'&&m.timer<.18&&s.ground===0)s.buffer=.12
   else if(wind&&m.timer<.125&&m.move!=='quake'&&!s.roll)action(s,'dodge',Math.sign(dx)||1,emit)
   if(!wind&&s.hp<=2)action(s,'heal',0,emit)
   if(dist<s.arm.reach+12&&m.mode!=='change'&&s.energy>=s.arm.drain+(wind?30:0))action(s,'strike',0,emit)
   update(s,dt,dir,emit)
 }
 assert.equal(s.ending,true)
 console.log('Three gates and Vesper cleared with',s.arm.name)
}

