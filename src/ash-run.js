// The seed owns gameplay randomness. Particles never consume this stream.
export function dice(seed){
  let x=seed>>>0
  return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
}
export const arms=[
  {id:'iron',name:'Greatsword',mark:'==|======>',text:'Heavy arc. Third hit crushes.',cost:0,speed:.36,power:2,reach:58,drain:18},
  {id:'twin',name:'Twin knives',mark:'<==| |==>',text:'Quick cuts. Cheap combos.',cost:0,speed:.155,power:1,reach:37,drain:8},
  {id:'book',name:'Storm tome',mark:'[ * | * ]',text:'Cast homing stars at range.',cost:6,speed:.34,power:2,reach:195,drain:19},
  {id:'reap',name:'Pale scythe',mark:'(=======+',text:'Sweep both sides. Heal on kill.',cost:15,speed:.43,power:3,reach:66,drain:24}
]
export const regions=[
  {id:'ice',name:'Drowned cathedral',mark:'|+|',text:'Freeze foes. Smash the ice.',enemy:'cantor',ink:'#92dfff'},
  {id:'bolt',name:'Haunted forest',mark:'/Y\\',text:'Lightning jumps between foes.',enemy:'wolf',ink:'#b7dcac'},
  {id:'fire',name:'Ember crypt',mark:'{#}',text:'Burn foes. Kills explode.',enemy:'lich',ink:'#ff9973'},
  {id:'veil',name:'The lost choir',mark:'(X)',text:'Hunt the shade for 8 ash.',enemy:'shade',ink:'#e3acff'}
]
export const classes=[
  {name:'Pilgrim',cost:0,text:'Balanced'},
  {name:'Wraith',cost:10,text:'Faster rolls, one less heart'},
  {name:'Keeper',cost:25,text:'Two extra hearts, slower stamina'}
]
export const unlocks=[
  [6,'Storm tome'],[10,'Wraith'],[15,'Pale scythe'],[18,'Lost choir'],[25,'Keeper']
]
const key='certifa.ashlight.v1'
export function readSave(){
  try{
    const p=JSON.parse(localStorage.getItem(key))
    if(p&&[p.ash,p.wins].every(n=>Number.isSafeInteger(n)&&n>=0))return {ash:p.ash,wins:p.wins}
  }catch{}
  return {ash:0,wins:0}
}
export function earn(profile,ash,win=false){
  profile.ash+=ash
  if(win)profile.wins++
  try{localStorage.setItem(key,JSON.stringify(profile))}
  catch{profile.temporary=true}
}
export function journey(seed,weapon=0,hero=0,rank=0){
  return {seed,rng:dice(seed),weapon,hero,rank,visited:[],powers:[],owned:[],earned:0,kills:0,opened:[],
    hp:null,flasks:null,reroll:true}
}
export function routes(j,ash){
  const pool=regions.slice(0,3).filter(r=>r.id!==j.visited.at(-1))
  const first=pool.splice(Math.floor(j.rng()*pool.length),1)[0]
  const secret=ash>=18&&j.visited.length===1
  return [first,secret?regions[3]:pool[Math.floor(j.rng()*pool.length)]]
}
// Keep every gap inside a double jump, with flat safe ground around every checkpoint.
export function terrain(region,depth,rng){
  const platforms=[[0,193,201,122]],thorns=[]
  const count=7+depth+Math.floor(rng()*2)
  for(let i=1;i<count;i++){
    const [left,w,y]=platforms.at(-1)
    const last=i===count-1
    const width=last?218:112+Math.floor(rng()*46)
    const x=left+w+42+Math.floor(rng()*(29+depth*7))
    const floor=last?178:Math.max(145,Math.min(207,y+Math.round(rng()*66-38)))
    const lit=i===Math.floor(count/2)||i===count-2
    const lift=!last&&!lit&&i%3===2&&region.id==='ice'?14:0
    platforms.push([x,width,floor,lit?Math.floor(width/2):0,lift])
    if(region.id==='fire'&&!lit&&!last&&i%3===2)thorns.push([x+width-32,floor,17])
  }
  return {...region,platforms,thorns}
}

