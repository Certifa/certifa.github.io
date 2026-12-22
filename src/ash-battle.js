import {arms,terrain} from './ash-run.js'
import { crossing, advance, recall } from './ash-path.js'

// Relics change the same combat rules in every room, including the keep.
export const relics = [
  {id:'glass',curse:true,name:'Glass crown',mark:'<V>',text:'Double damage. Half HP.'},
  {id:'hunger',curse:true,name:'Hollow vow',mark:'{-}',text:'No potions. Kills heal 2.'},
  {id:'fang',name:'Wolf fang',mark:'+/+',text:'Strikes deal +1 damage.'},
  {id:'heart',name:'Iron heart',mark:'<+>',text:'Gain two more hearts.'},
  {id:'veil',name:'Mist veil',mark:'~:~',text:'Rolls cost half stamina.'},
  {id:'flask',name:'Twin chalice',mark:'U U',text:'One more heal per life.'},
  {id:'spark',name:'Witchfire',mark:'~*~',text:'Fire a spark on attack.'},
  {id:'thorn',name:'Briar ring',mark:'{X}',text:'Roll into foes for 2 damage.'},
  {id:'echo',name:'Cinder echo',mark:'*:*',text:'Rolls fire sparks both ways.'},
  {id:'fork',name:'Split star',mark:'\\|/',text:'Sparks split into a fan.'},
  {id:'tide',name:'Deep breath',mark:'>><',text:'Recover stamina twice as fast.'}
]
export function draft(owned,rng=Math.random,skip=[]){
  if(!owned.length)return relics.filter(r=>r.id==='spark'||r.id==='thorn')
  const pool=relics.filter(r=>!owned.includes(r.id)&&!skip.includes(r.id)&&
    (r.id!=='fork'||owned.includes('spark')||owned.includes('echo')))
  // Offer a new combat interaction alongside a random alternative.
  const combo=pool.filter(r=>['spark','thorn','echo','fork'].includes(r.id))
  const link=combo[Math.floor(rng()*combo.length)]
  if(link)pool.splice(pool.indexOf(link),1)
  const curse=pool.find(r=>r.curse)
  if(link&&curse&&rng()<.58)return [link,curse]
  const take=()=>pool.splice(Math.floor(rng()*pool.length),1)[0]
  return [link||take(),take()]
}
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
function monster(type,p,x,hp){
  return {type,p,x,y:p.y,home:x,hp,max:hp,mode:'walk',timer:.75,pattern:0,
    dir:-1,flash:0,mark:0,targets:[],phase:1,hit:0,spun:0}
}
export function run(stage=0,owned=[],falls=0,route){
  const s=crossing(stage,falls,route)
  const hp=owned.includes('heart')?7:5
  const keep=stage===3, end=s.ledges.at(-1), mobs=[]
  if(keep){
    s.x=75;s.bonfire=[75,0]
    mobs.push(monster('boss',end,341,owned.length?58:48))
  }else if(!route){
    const add=(kind,i,offset,life)=>mobs.push(monster(kind,s.ledges[i],s.ledges[i].x+offset,life))
    if(stage===0){add('sentry',1,73,2);add('wisp',3,61,1)}
    if(stage===1){add('wisp',1,82,2);add('sentry',3,32,3);add('wisp',6,105,1)}
    if(stage===2){add('sentry',1,56,3);add('wisp',4,72,2);add('sentry',7,94,3)}
    mobs.push(monster('warden',end,s.gate-31,3+stage))
  }
  return Object.assign(s,{arm:arms[0],powers:[],arcs:[],rank:0,keep,owned,mobs,hp,maxHp:hp,flasks:owned.includes('flask')?2:1,energy:100,
    rest:0,roll:0,rollDir:1,rollCd:0,spin:0,parried:0,swing:0,reach:0,serial:0,chain:0,chainLeft:0,
    immune:0,hurt:0,heal:0,shots:[],sealed:true,hitstop:0,focus:0,kills:0,ending:false})
}
export function enter(j,region){
  const depth=j.visited.length
  if(depth<3){
    j.visited.push(region.id)
    j.powers.push(region.id)
  }
  const route=depth===3?null:terrain(region,depth,j.rng)
  const s=run(depth,j.owned,0,route)
  s.trip=j;s.arm=arms[j.weapon];s.rank=j.rank;s.powers=j.powers
  const adjusted=s.maxHp+[0,-1,2][j.hero]
  s.maxHp=s.owned.includes('glass')?Math.ceil(adjusted/2):adjusted
  s.hp=Math.min(s.maxHp,j.hp==null?s.maxHp:j.hp+2)
  if(j.flasks!=null)s.flasks=j.flasks
  if(s.owned.includes('hunger'))s.flasks=0
  if(!s.keep){
    s.mobs=[]
    for(let i=1;i<s.ledges.length-1;i++){
      const p=s.ledges[i]
      if(p.lift||i!==1&&i!==3&&i!==s.ledges.length-2&&j.rng()<.62)continue
      const type=i===1||i===s.ledges.length-2?region.enemy:j.rng()<.5?'sentry':'wisp'
      const x=p.x+p.w*(.45+j.rng()*.3)
      s.mobs.push(monster(type,p,x,(type==='wisp'?2:type==='shade'?6:3)+depth+j.rank))
    }
    // Put a second threat on a common ledge so arcs and explosions can propagate.
    const host=s.mobs.find(m=>m.p.id>=3&&m.p.w>=120)||s.mobs[0]
    const echo=monster(j.rng()<.5?'wisp':'sentry',host.p,host.p.x+20,2+j.rank)
    echo.timer=1.3
    s.mobs.push(echo)
    const guard=monster('warden',s.ledges.at(-1),s.gate-38,7+depth*3+j.rank*2)
    s.mobs.push(guard)
    if(region.id==='veil')guard.secret=true
  }else{
    const boss=s.mobs[0]
    boss.hp=boss.max=86+j.rank*24
  }
  return s
}
const caster=m=>['wisp','cantor','lich'].includes(m.type)
function spend(s,cost,emit){
  if(s.energy<cost){emit('tired',s.x,s.y);return false}
  s.energy-=cost;s.rest=.32;return true
}
function sparks(s,dir){
  for(const vy of s.owned.includes('fork')?[-105,0,105]:[0]){
    s.shots.push({x:s.x,y:s.y-14,vx:dir*245,vy,life:1.04,friendly:true})
  }
}
export function action(s,kind,axis,emit){
  if(s.reset||s.finish||s.hp<=0||s.hitstop>0&&kind==='strike')return
  if(kind==='dodge' && !s.rollCd && !s.heal && spend(s,s.owned.includes('veil')?15:30,emit)){
    s.rollDir=axis||s.dir;s.roll=.26;s.rollCd=s.trip?.hero===1 ? .32 : .44;s.immune=Math.max(s.immune,.32);s.spin++;s.swing=0;s.dir=s.rollDir
    if(s.owned.includes('echo')){sparks(s,1);sparks(s,-1)}
    emit('roll',s.x,s.y-9)
  }
  if(kind==='strike'&&!s.swing&&!s.roll&&!s.heal&&spend(s,s.arm.drain,emit)){
    const near=s.mobs.filter(m=>m.hp>0&&Math.abs(m.x-s.x)<s.arm.reach+16&&Math.abs(m.y-s.y)<50)
      .sort((a,b)=>Math.abs(a.x-s.x)-Math.abs(b.x-s.x))[0]
    s.dir=(near?Math.sign(near.x-s.x):0)||axis||s.dir
    s.chain=s.chainLeft>0?s.chain%3+1:1;s.chainLeft=.85
    s.swing=s.arm.speed*(s.chain===3?1.19:1);s.duration=s.swing;s.serial++
    s.reach=s.arm.reach+(s.chain===3?9:0)
    if(s.arm.id==='book'){
      s.shots.push({x:s.x,y:s.y-16,vx:s.dir*324,vy:0,life:1.04,friendly:true,
        spell:true,target:near,power:2+Number(s.chain===3)+Number(s.owned.includes('fang'))})
    }
    emit('swing',s.x,s.y-10)
    if(s.owned.includes('spark'))sparks(s,s.dir)
  }
  if(kind==='heal'&&!s.heal&&!s.roll&&!s.swing&&s.hp<s.maxHp&&s.flasks){
    s.heal=.48;s.flasks--;emit('heal',s.x,s.y-12)
  }
}
function hurt(s,emit,source){
  // The first 120ms of a roll can turn a hit into a counterattack.
  if(s.roll>.13&&s.parried!==s.spin&&s.hp>0&&!s.reset&&!s.finish){
    s.parried=s.spin
    s.energy=Math.min(100,s.energy+30)
    sparks(s,Math.sign(source.x-s.x)||-s.rollDir)
    emit('counter',s.x,s.y-12)
  }
  if(s.immune||s.reset||s.finish||s.hp<=0)return
  s.hp--;s.immune=1.04;s.hurt=.23;s.hitstop=.062
  emit('hurt',s.x,s.y-11)
  if(s.hp===0){
    recall(s,emit,true);s.reset=1.15
    s.shots=[]
  }
}
function impact(s,m,n,emit){
  if(!m.hp||m.mode==='change')return
  const frost=s.powers.includes('ice'),fire=s.powers.includes('fire')
  if(m.cold>0){
    n+=s.powers.filter(id=>id==='ice').length*2;m.cold=0;emit('shatter',m.x,m.y-13)
  }else if(frost)m.cold=1.6
  if(fire){m.burn=1.65;m.nextBurn=.52}
  if(s.owned.includes('glass'))n*=2
  hit(s,m,n,emit)
  if(!s.powers.includes('bolt'))return
  const next=s.mobs.filter(other=>other!==m&&other.hp>0&&Math.abs(m.x-other.x)<270).sort((a,b)=>Math.abs(a.x-m.x)-Math.abs(b.x-m.x))[0]
  if(next){
    s.arcs.push({x:m.x,y:m.y-12,x2:next.x,y2:next.y-12,time:.21})
    hit(s,next,s.powers.filter(id=>id==='bolt').length*2,emit)
  }else if(s.chain===3&&m.hp)hit(s,m,s.powers.filter(id=>id==='bolt').length,emit)
}
function hit(s,m,n,emit){
  if(m.hp<=0||m.mode==='change')return
  m.hp=Math.max(0,m.hp-n);m.flash=.13;s.hitstop=m.hp?.025:.049
  emit('cut',m.x,m.y-(m.type==='boss'?40:16))
  if(m.type==='boss'&&m.phase===1&&m.hp<=m.max/2){
    m.hp=m.max/2;m.burn=m.cold=0;m.phase=2;m.mode='change';m.origin=m.x;m.timer=1.5;m.pattern=0;m.targets=[];s.shots=[]
    emit('toll',m.x,m.y-58)
  }else if(!m.hp){
    s.kills++;emit('slain',m.x,m.y-20)
    if(s.arm.id==='reap'||s.owned.includes('hunger'))s.hp=Math.min(s.maxHp,s.hp+(s.owned.includes('hunger')?2:1))
    if(m.burn>0){
      emit('explode',m.x,m.y-14)
      for(const other of s.mobs)if(other.hp&&Math.abs(other.x-m.x)<210)hit(s,other,3,emit)
    }
    if(m.type==='boss'){s.ending=true;s.finish=.001;s.shots=[];emit('gate',m.x,m.y-45)}
    if(m.type==='warden'){s.sealed=false;emit('unseal',s.gate,m.y-26)}
  }
}
const first=['cleave','march','toll','cleave','quake']
const second=['toll','march','cleave','quake','march','toll','quake']
function prepare(s,m){
  const boss=m.type==='boss'
  const pattern=m.phase===2?second:first
  m.move=boss?pattern[m.pattern++%pattern.length]:caster(m)?'bolt':m.type==='shade'&&m.pattern++%2?'quake':'thrust'
  m.dir=Math.sign(s.x-m.x)||m.dir
  m.origin=m.x
  m.distance={cleave:111,march:171,thrust:53,bolt:0,quake:0,toll:0}[m.move]
  if(m.type==='wolf')m.distance=81
  m.end=clamp(m.x+m.dir*m.distance,m.move==='march'?44:4,s.length-(m.move==='march'?44:4))
  m.targets=[s.x]
  if(m.move==='toll'){
    for(const delta of m.phase===2?[-176,-88,88,176]:[-135,135]){
      if(s.x+delta>0&&s.x+delta<480)m.targets.push(s.x+delta)
    }
  }
  m.mode='wind'
  m.timer=m.wind=({cleave:.81,march:.96,toll:1.12,quake:1.0,thrust:.7,bolt:1.04}[m.move])*(m.phase===2?.84:1)*(1-.08*s.rank)*(m.type==='wolf'?.78:1)
}
function release(s,m,emit){
  m.mode='attack';m.timer=m.active=m.move==='march'?.29:.18
  if(m.move==='bolt'){
    const a=Math.atan2(s.y-12-m.y+12,s.x-m.x)
    for(const delta of m.type==='cantor'?[-.28,0,.28]:m.type==='lich'?[-.45,-.22,0,.22,.45]:s.stage===0?[0]:[-.31,0,.31]){
      s.shots.push({x:m.x,y:m.y-12,vx:Math.cos(a+delta)*110,vy:Math.sin(a+delta)*110,life:2.4,source:m})
    }
  }
  if(m.move==='quake'){
    for(const d of [-1,1])s.shots.push({x:m.x,y:m.y-7,vx:d*(m.phase===2?193:142),vy:0,life:3.5,wave:true,source:m})
    emit('smash',m.x,m.y)
  }
  if(m.move==='toll')for(const x of m.targets)emit('smash',x,m.y)
}
function enemy(s,m,dt,emit){
  const boss=m.type==='boss',dx=s.x-m.x,ax=Math.abs(dx)
  if(m.burn>0){
    m.burn-=dt;m.nextBurn-=dt
    if(m.nextBurn<=0){m.nextBurn=.52;hit(s,m,s.powers.filter(id=>id==='fire').length,emit)}
    if(!m.hp)return
  }
  if(m.cold>0){m.cold-=dt;if(m.mode!=='attack')dt*=boss?.82:.48}
  m.flash=Math.max(0,m.flash-dt);m.timer-=dt
  if(caster(m))m.y=m.p.y-18+Math.sin(s.clock*2.9+m.home)*7
  if(m.mode==='change'){
    // The second toll pulls Vesper into the eclipse, clearing the corners.
    const u=clamp(1-m.timer/1.5,0,1)
    m.x=m.origin+(240-m.origin)*u*u*(3-2*u)
    m.y=m.p.y-48*Math.sin(Math.PI*u)
    if(m.timer<=0){m.mode='walk';m.timer=.5;m.y=m.p.y}
    return
  }
  const inReach=Math.abs(s.y-12-(m.y-(boss?33:12)))<(boss?50:26)
  if(inReach&&s.roll>0&&ax<(boss?30:18)&&s.owned.includes('thorn')&&m.spun!==s.spin){
    m.spun=s.spin;impact(s,m,2,emit)
  }
  const age=s.duration-s.swing
  if(inReach&&s.arm.id!=='book'&&s.swing>0&&age>.021&&age<s.duration*.66&&m.hit!==s.serial&&
     ax<s.reach+(boss?19:7)&&(s.arm.id==='reap'||dx*s.dir<=(boss?20:9))){
    m.hit=s.serial
    impact(s,m,s.arm.power+Number(s.chain===3)+Number(s.owned.includes('fang')),emit)
  }
  if(!m.hp||m.mode==='change')return
  if(m.mode==='walk'){
    m.dir=Math.sign(dx)||m.dir
    if(caster(m)){
      if(ax<198&&m.timer<=0)prepare(s,m)
      return
    }
    const reach=boss?82:m.type==='wolf'?79:50
    if(ax>reach*.65&&ax<(boss?490:146)){
      m.x=clamp(m.x+m.dir*dt*(boss?(m.phase===2?70:48):m.type==='wolf'?82:36),m.p.x+(boss?44:18),m.p.x+m.p.w-(boss?44:18))
    }
    if(m.timer<=0&&(boss||ax<reach&&Math.abs(s.y-m.y)<44))prepare(s,m)
  }else if(m.mode==='wind'){
    if(m.timer<=0)release(s,m,emit)
  }else if(m.mode==='attack'){
    if(m.move==='march'){
      m.x=clamp(m.origin+(m.end-m.origin)*(1-m.timer/m.active),44,436)
      if(Math.abs(s.x-m.x)<25&&s.y>m.y-56)hurt(s,emit,m)
    }else if(m.move==='toll'){
      if(m.targets.some(x=>Math.abs(s.x-x)<18))hurt(s,emit,m)
    }else if(m.move==='cleave'||m.move==='thrust'){
      if(dx*m.dir>=-8&&ax<m.distance&&Math.abs(s.y-m.y)<(boss?38:26))hurt(s,emit,m)
    }
    if(m.timer<=0){m.mode='rest';m.timer=boss?(m.phase===2?.63:.94):.93}
  }else if(m.timer<=0){m.mode='walk';m.timer=boss?.5:.23}
}
export function update(s,dt,axis,emit){
  if(s.trip&&!s.hp)return
  s.arcs=s.arcs.filter(a=>(a.time-=dt)>0)
  if(s.hitstop>0){s.hitstop=Math.max(0,s.hitstop-dt);return}
  if(s.reset>0||s.finish){
    advance(s,dt,0,emit)
    if(!s.reset&&!s.finish){
      if(!s.hp){
        if(s.keep)Object.assign(s,run(3,s.owned,s.falls))
        s.hp=s.maxHp;s.flasks=s.owned.includes('flask')?2:1
      }
      Object.assign(s,{roll:0,swing:0,heal:0,immune:1.1,hurt:0,energy:100,shots:[]})
    }
    return
  }
  for(const key of ['roll','rollCd','swing','immune','hurt','heal','rest','chainLeft']){
    if(!s[key])continue
    s[key]=Math.max(0,s[key]-dt)
    if(!s[key]&&key==='heal'){s.hp=Math.min(s.maxHp,s.hp+3);emit('restored',s.x,s.y-12)}
    if(!s[key]&&key==='roll')s.vx=axis*176
  }
  if(!s.rest)s.energy=Math.min(100,s.energy+dt*(s.owned.includes('tide')?114:57)*(s.trip?.hero===2 ? .8 : 1))
  const before=s.embers.size
  advance(s,dt,axis,emit)
  if(s.trip&&s.reset)s.hp=Math.max(0,s.hp-1)
  if(s.embers.size>before&&s.hp)s.hp=Math.min(s.maxHp,s.hp+1)
  if(s.reset||s.finish)return
  for(const m of s.mobs)if(m.hp>0&&!s.finish&&!s.reset)enemy(s,m,dt,emit)
  for(const b of s.shots){
    if(s.finish||s.reset)break
    if(b.spell&&b.target?.hp){
      const theta=Math.atan2(b.target.y-15-b.y,b.target.x-b.x)
      b.vx=Math.cos(theta)*324;b.vy=Math.sin(theta)*324
    }
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt
    if(b.friendly){
      const target=s.mobs.find(m=>m.hp&&Math.abs(m.x-b.x)<15&&Math.abs(m.y-15-b.y)<31)
      if(target){impact(s,target,b.power||1,emit);b.life=0}
    }else if(Math.hypot(s.x-b.x,s.y-11-b.y)<(b.wave?17:12)){
      hurt(s,emit,b.source);b.life=0
    }
  }
  s.shots=s.shots.filter(b=>b.life>0&&b.x>0&&b.x<s.length)
}
