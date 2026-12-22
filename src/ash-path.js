// Ashlight. Coordinates use a 480 x 270 LCD. A row is [left, width,
// floor, ember offset, vertical travel]. Only fixed ledges have checkpoints.
export const roads = [
  {name:'The Crossing', platforms:[
    [0,186,211,130],[236,109,187],[398,151,206,74],[597,105,173],
    [743,80,147],[884,146,188,68],[1085,175,169]
  ], thorns:[]},
  {name:'The Belfry', platforms:[
    [0,134,206],[198,92,177,49],[366,102,148,0,20],[545,154,192,87],
    [758,86,159],[928,78,171,0,24],[1085,151,198,62],[1312,171,165]
  ],thorns:[[660,192,22]]},
  {name:'Crown of Ash', platforms:[
    [0,130,207],[209,95,160],[372,132,195,40],[588,79,158,0,27],
    [758,98,142,54],[941,126,191],[1112,86,145,0,25],[1283,143,171,71],
    [1511,79,198],[1680,174,157]
  ],thorns:[[464,195,24],[973,191,22]]},
  {name:'The Hollow Bell',platforms:[[0,480,215]],thorns:[]}
]
export function crossing(stage=0,falls=0,route) {
  const road=route||roads[stage],end=road.platforms.at(-1)
  const ledges=road.platforms.map(([x,w,base,light,lift=0],i)=>({x,w,y:base,base,lift,light:light?x+light:0,id:i}))
  return {stage,road,ledges,falls,x:47,y:ledges[0].y,vx:0,vy:0,dir:1,clock:0,ground:0,air:1,
    grace:.09,buffer:0,bonfire:[47,0],embers:new Set(),gate:end[0]+end[1]-51,
    length:end[0]+end[1],camera:0,reset:0,finish:0,step:0}
}
export function recall(s,emit,lost=false){
  if (s.reset || s.finish) return
  s.reset=.36
  s.falls+=Number(lost)
  emit('ash',s.x,s.y-9)
}
export function advance(s,dt,axis,emit){
  if(s.finish) {s.finish+=dt;return}
  if(s.reset>0){
    s.reset=Math.max(0,s.reset-dt)
    if(!s.reset){
      const [x,i]=s.bonfire
      Object.assign(s,{x,y:s.ledges[i].y,vx:0,vy:0,ground:i,air:1,grace:.115,buffer:0})
      emit('rise',s.x,s.y-10)
    }
    return
  }
  s.clock+=dt
  for(const p of s.ledges)if(p.lift)p.y=p.base+Math.sin(s.clock*1.65+p.id)*p.lift
  const support=s.ledges[s.ground]
  if(support){s.y=support.y;s.grace=.115}
  else s.grace=Math.max(0,s.grace-dt)
  if(s.roll>0) s.vx=s.rollDir*(152+202*s.roll/.26)
  else {
    const top=184, delta=axis*top-s.vx
    const accel=!axis?(support?4800:2400):axis*s.vx<0?5900:support?3800:2750
    s.vx+=Math.sign(delta)*Math.min(Math.abs(delta),accel*dt)
    if(axis && !(s.swing>0))s.dir=axis
  }
  if(!(s.roll>0)&&s.buffer>0&&(s.grace>0||s.air)){
    const second=!s.grace
    if(second)s.air=0
    s.vy=second?-341:-376;s.ascent=0
    s.buffer=0;s.ground=-1;s.grace=0
    emit(second?'burst':'jump',s.x,s.y-3)
  }
  s.buffer=Math.max(0,s.buffer-dt)
  const last=s.y
  s.x=Math.max(7,Math.min(s.length-9,s.x+s.vx*dt))
  s.ascent=(s.ascent||0)+dt
  if(s.jumpHeld===false&&s.ascent>.09&&s.vy< -134)s.vy=-134
  const gravity=s.vy>55?1620:Math.abs(s.vy)<55?850:1170
  s.vy=Math.min(560,s.vy+gravity*dt);s.y+=s.vy*dt
  s.ground=-1
  for(const p of s.ledges){
    if(s.x<p.x-6||s.x>p.x+p.w+6)continue
    if(s.vy>=0 && last<=p.y+.6 && s.y>=p.y){
      if(s.vy>100)emit('land',s.x,p.y)
      s.y=p.y;s.vy=0;s.ground=p.id;s.air=1;s.grace=.095
      s.step+=Math.abs(s.vx)*dt
    }
    if(p.light&&!s.embers.has(p.id)&&Math.abs(s.x-p.light)<21&&Math.abs(s.y-p.y+14)<28){
      s.embers.add(p.id);s.bonfire=[p.light,p.id]
      emit('ember',p.light,p.y-21)
    }
  }
  for(const [x,y,w] of s.road.thorns)if(s.x>x-1&&s.x<x+w+1&&s.y>y-10&&s.y<y+4)recall(s,emit,true)
  if(s.y>288)recall(s,emit,true)
  if(!s.reset && !s.sealed && s.x>=s.gate-8&&s.embers.size===3&&s.ground===s.ledges.length-1){
    s.finish=dt;emit('gate',s.gate,s.y-26)
  }
  s.camera+=(Math.max(0,Math.min(s.length-480,s.x-168))-s.camera)*(1-Math.exp(-dt*13))
}
