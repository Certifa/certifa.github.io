import {arms, classes, regions, unlocks, journey, routes, readSave, earn} from './ash-run.js'
import {run, enter, draft, action, update, relics} from './ash-battle.js'

const amber='#ffd187', azure='#91baff', snow='#eff4ff'
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const mod=(n,d)=>(n%d+d)%d
const hash=n=>mod(Math.sin(n*36.891+97.7)*43817.21,1)
const rune=(i,letters)=>letters[Math.floor(hash(i)*letters.length)]
const font='"Geist Mono",monospace'

// A layer of small glyphs cut from the homepage engraving.
function horizon(){
  const strip=document.createElement('canvas')
  strip.width=1760;strip.height=540
  const g=strip.getContext('2d')
  let valley
  document.dispatchEvent(new CustomEvent('origin-landscape',{detail:plate=>valley=plate}))
  if(!valley)return strip
  g.drawImage(valley,0,0)
  const data=g.getImageData(0,0,880,270).data
  g.clearRect(0,0,1760,540);g.scale(2,2)
  g.fillStyle='#080b12';g.fillRect(0,0,880,270)
  g.globalAlpha=.72;g.drawImage(valley,0,0);g.globalAlpha=1
  const ramp=' .:-=+xX%#@'
  g.font='6px '+font;g.textAlign='center'
  for(let x=2;x<880;x+=4)for(let y=2;y<270;y+=5){
    const l=data[(y*880+x)*4]
    g.fillStyle='rgba(200,218,255,'+Math.min(.78,l/195)+')'
    g.fillText(ramp[Math.min(10,Math.floor(l/15))],x,y+2)
  }
  return strip
}
function renderer(c){
  const bg=horizon()
  c.setTransform(2,0,0,2,0,0)
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function glyph(text,x,y,size,color,align='center',weight=500){
    c.font=weight+' '+size+'px '+font;c.textAlign=align;c.fillStyle=color;c.fillText(text,x,y)
  }
  function shine(x,y,r,color){
    const grad=c.createRadialGradient(x,y,0,x,y,r)
    grad.addColorStop(0,color);grad.addColorStop(1,'transparent')
    box(x-r,y-r,2*r,2*r,grad)
  }
  function gem(x,y,on){
    if(on)shine(x,y,24,'#ffb43b78')
    glyph(on?'◆':'◇',x,y+5,16,on?amber:'#9999a8')
    if(on)box(x-1,y-2,2,3,'#fffbdd')
  }
  function arch(x,y,open,t){
    box(x-22,y-45,44,45,'#0d1017')
    for(let d=-1;d<=1;d+=2){
      for(let j=0;j<5;j++)glyph(j%2?'#':'H',x+20*d,y-2-j*10,12,'#8e9db5')
      for(let j=0;j<4;j++)glyph('/',x+d*(18-j*5),y-52-j*4,11,'#b1bccd')
    }
    if(open){
      shine(x,y-23,57,'#ffae4d91')
      for(let j=0;j<30;j++)glyph(rune(j,'+.:'),x+hash(j*4)*26-13,y-mod(t*20+j*12,43),10,amber)
    }
    glyph(open?'✦':'×',x,y-20,21,open?snow:'#d9a392')
    glyph(open?'ENTER':'SEALED',x,y-78,10,open?amber:'#f0e2d4')
  }
  function rock(p,t,s){
    const {x,w,y}=p
    const base=p.lift?23:270-y+15
    box(x,y,w,base,'#0b0e16')
    for(let j=0;j<base-4;j+=9) {
      for(let i=3;i<w-1;i+=6) {
        const seed=i*73+j*97+p.id
        const flank=i<11||i>w-11
        if(!flank&&j>22&&hash(seed)<.62)continue
        glyph(rune(seed,j<11?'X#+:=H':'|/:.T-'),x+i,y+j+9,9,flank?'#475468':j<11?'#546881':'#222c3d')
      }
    }
    for(let i=3;i<w;i+=6)glyph(rune(i+p.id,'=^~"-'),x+i,y+3,10,p.lift?'#a1c6ff':'#cbd6e8')
    box(x,y,w,1,p.lift?'#6599eb':'#a0afc3')
    if(p.lift)glyph('⋮',x+w*.5,y+35,15,azure)
    if(p.light){
      const on=s.embers.has(p.id)
      box(p.light-1,y-11,2,11,on?amber:'#969597')
      if(!on)gem(p.light,y-22+2*Math.sin(t*3+p.id),true)
      else {shine(p.light,y-12,17,'#ffbf645e');glyph('*',p.light,y-6,13,amber)}
    }
  }
  function backdrop(s,t){
    const shift=s.camera*.46
    if(s.road.id==='bolt'||s.road.id==='veil'){
      for(let j=0;j<20;j++){
        const x=j*84-shift, y=50+hash(j+3)*87
        const hue=s.road.id==='veil'?'#271931':'#0a1a1b'
        box(x-3,y,6,230,hue)
        for(let i=0;i<11;i++){
          const side=i%2?1:-1
          path([x,y+i*7,x+side*23,y+i*7-13,x+side*30,y+i*7-29],hue,3)
          glyph('Y',x+side*30,y+i*7-28,15,hue)
        }
      }
    }
    if(s.road.id==='ice'){
      // A broken arcade silhouetted against the open valley.
      for(let j=0;j<6;j++){
        const x=52+j*238-shift
        if(x>510||x< -250)continue
        box(x-11,0,22,270,'#060813b5')
        for(let y=22;y<256;y+=12)glyph('║',x,y,15,'#34334b')
        for(let d=-1;d<=1;d+=2){
          for(let k=0;k<11;k++)glyph('#',x+d*k*8,115-Math.sqrt(k)*25,14,'#131321')
        }
        const bx=x+113,by=69+10*Math.cos(j*2.7)
        for(let k=6;k<by;k+=8)glyph(':',bx,k,12,'#080810')
        glyph('∩',bx,by+10,24,'#0f0d17','center',700)
        glyph('===',bx,by+15,12,'#14111f')
        glyph('•',bx+3*Math.sin(t*1.6+j),by+20,12,'#1b1420')
      }
    }
    if(s.road.id==='fire'){
      const x=401-s.camera/(s.length-480)*170
      shine(x,100,110,'#ea634963')
      c.beginPath();c.arc(x,100,35,0,Math.PI*2);c.fillStyle='#160f17';c.fill()
      for(let i=0;i<48;i++){
        const a=i/48*Math.PI*2
        glyph(i%3?'·':'+',x+Math.cos(a)*37,103+Math.sin(a)*37,9,'#ffb067')
      }
      for(let i=0;i<18;i++){
        const tx=hash(i)*1220-shift,ty=130+hash(i+12)*87
        box(tx,ty,24,160,'#160d17c9')
        for(let j=0;j<6;j++)glyph(j>3?'##':j>1?'XX':'+',tx+12,ty-48+j*10,13,'#160e18')
        for(let j=1;j<4;j++)glyph('∩',tx+12,ty+j*16,9,'#d6694c88')
      }
    }
  }
  function path(points,color,width=1) {
    c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function keep(s,t){
    const blood=s.mobs[0].phase===2
    const light=blood?'#ff7857':'#ffc17e'
    box(0,0,480,270,'#060810a8')
    shine(240,119,189,blood?'#a21d10aa':'#a66a3788')
    for(let i=0;i<72;i++){
      const a=i/36*Math.PI+t*.025
      const x=Math.cos(a),y=Math.sin(a)
      glyph(i%6?'·':'+',240+x*88,120+y*88,10,light+'95')
      if(i%3===0)path([240+x*54,117+y*54,240+x*84,117+y*84],light+'38')
      glyph(i%2?':':'*',240+x*53,119+y*53,10,light)
    }
    shine(240,117,72,light)
    c.beginPath();c.arc(240,117,48,0,7);c.fillStyle='#100e17';c.fill()
    for(const dir of [-1,1]){
      for(let j=0;j<2;j++){
        const x=240+dir*(126+88*j)
        box(x-12,0,24,217,'#080911')
        for(let y=4;y<218;y+=12)glyph('║╫║',x,y,11,'#484254')
        for(const y of [55,178,200])box(x-17,y,34,4,'#544555')
        for(let k=0;k<11;k++)glyph('▓',x-dir*k*7,74-Math.sqrt(k)*24,14,'#090a12')
        for(let k=-1;k<=1;k++)glyph('†',x+k*9,70+14*(1-Math.abs(k)),12,light+'cc')
      }
      const x=240+dir*164
      for(let j=4;j<116;j+=9)glyph('o',x,j,8,'#9b7955')
      glyph('∇',x,122,16,amber)
      shine(x,118,22+3*Math.sin(t*5),light+'bb')
      for(let i=0;i<10;i++)box(240+dir*(60+i*7)-3,174+i*4,7,48,'#11101b')
    }
    for(let k=0;k<9;k++)box(177-k*5,180+k*4,126+k*10,3,'#15141c')
  }
  const armour=[
    '      |      ',
    '    |\\|/|    ',
    '   .[XXX].   ',
    '   /|:::|\\   ',
    '  /_+===+_\\  ',
    ' /##| V |##\\ ',
    '<##[| X |]##>',
    ' //{+===+}\\\\ ',
    ' | |/|||\\| | ',
    '  /|//|\\\\|\\  ',
    ' /x|/|||\\|x\\ ',
    ' // |/ \\| \\\\ ',
    ' /_/#   #\\_\\ '
  ]
  function opponent(m,t){
    if(!m.hp)return
    const boss=m.type==='boss',wind=m.mode==='wind',attack=m.mode==='attack'
    const ink=m.flash>0?'#fff':wind?'#ff9b75':m.phase===2?'#ff684f':'#d6b690'
    const progress=wind?1-m.timer/m.wind:0
    const face=m.dir
    if((wind||attack)&&m.move==='toll'){
      for(const x of m.targets){
        box(x-18,38,36,m.y-38,attack?'#ff9730b5':'#ff611621')
        if(attack)box(x-3,38,6,m.y-38,'#fff6b8')
        for(let j=0;j<11;j++)glyph(attack?'#':'⋮',x,54+j*14,13,attack?snow:'#ff9969')
        box(x-18,m.y-3,36,3,'#ff815e')
      }
    }
    if(wind&&m.distance){
      const start=Math.min(m.end,m.x),w=Math.abs(m.end-m.x)
      box(start,m.y-31,w,32,'#ff59301a')
      box(start,m.y-2,w,2,'#ff6441')
      for(let i=8;i<w;i+=14)glyph(face===1?'>':'<',start+i,m.y-11,10,'#ff836a')
    }
    if(wind&&m.move==='quake'){
      for(let i=10;i<480;i+=16)glyph('^',i,m.y-4,10,'#ff8065')
    }
    c.save();c.translate(Math.round(m.x),Math.round(m.y))
    if(boss){
      if(m.mode==='change'){
        shine(0,-50,89,'#ff522688')
        for(let i=0;i<32;i++){
          const a=i/16*Math.PI+t*1.6
          glyph(i%2?'+':'*',58*Math.cos(a),-48+54*Math.sin(a),12,amber)
        }
      }
      const lean=m.mode==='rest'?9:wind?-4:0
      shine(0,-65,60,m.phase===2?'#ff421288':'#ffbb4536')
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6+t*.24
        glyph(i%3?'+':'†',Math.cos(a)*25,lean-69+Math.sin(a)*25,11,ink)
      }
      box(-18,-76+lean,36,66,'#100d17')
      for(let j=0;j<armour.length;j++){
        const dy=lean*(1-j/12)
        glyph(armour[j],0,-88+j*7.25+dy,8.5,j<7?ink:'#9c8b91','center',700)
      }
      box(-6,-71+lean,12,2,'#fff2ab')
      for(let j=0;j<6;j++)glyph('~',-face*(18+j*6),-55+j*4+4*Math.sin(j+t*4),15,'#cb624f')
      // The clapper swings out from the iron bell.
      c.save();c.scale(face,1);c.translate(21,-40+lean)
      c.rotate(wind?-progress*1.35:attack?.68:m.mode==='rest'?.82:.25)
      path([0,0,43,-5],ink,2)
      glyph('[X]',44,0,14,ink)
      glyph('/###\\',44,9,10,ink)
      glyph('o',44,16,10,amber)
      c.restore()
    }else{
      shine(0,-14,22,wind?'#ff633a88':'#c95f6e45')
      if(m.type==='wolf'){
        glyph('/^v^\\',0,-14,12,ink)
        glyph('<x==>',0,-6,12,'#ffb879')
        glyph('/  |',0,1,11,ink)
      }else if(m.type==='shade'){
        glyph('\\|/',0,-28,13,'#eda6ff')
        glyph('[:]',0,-18,14,ink)
        glyph('/XX\\',0,-7,14,'#dc9af3')
        glyph('/  \\',0,0,13,ink)
      }else if(m.type==='wisp'||m.type==='lich'||m.type==='cantor'){
        if(m.type!=='wisp')glyph(m.type==='lich'?'***':'+|+',0,-25,12,m.type==='lich'?'#ff8e5e':azure)
        glyph('<o>',0,-9,14,ink,'center',700)
        glyph('^ ^',0,-15,10,ink)
        glyph('~',0,0,12,'#fc7562')
      }else{
        const guard=m.type==='warden'
        glyph(guard?'\\|/':'/\\',0,-24,guard?15:11,ink)
        glyph('[=]',0,-15,11,'#ff9b75')
        glyph(guard?'{X}':'#',0,-6,13,ink)
        glyph('/ \\',0,0,11,ink)
        path([0,-11,face*(attack?50:23),attack?-11:-23],ink,1.6)
      }
      for(let j=0;j<m.max;j++)box(j*6-3*m.max,-43,5,3,j<m.hp?'#ff9074':'#3e2525')
    }
    if(m.cold>0)glyph('❄',-16,-25,14,'#a4eaff')
    if(m.burn>0){shine(0,-12,24,'#ff660072');glyph('^^',14,-16,11,'#ff903d')}
    if(wind){
      const y=boss?-107:-58
      box(-18,y,36,3,'#42262a');box(-18,y,36*progress,3,'#ff7041')
      glyph('!',0,y-3,12,'#ffd0a5')
    }
    if(attack&&m.move==='cleave'){
      c.scale(face,1)
      for(let k=0;k<24;k++)glyph('/',105*Math.cos(k*.045),-8-43*Math.sin(k*.045),15,'#ffd790')
      path([0,-35,58,-32,102,-10],'#ff8065',4)
    }
    c.restore()
  }
  function blade(s){
    c.save();c.translate(s.x,s.y-11);c.scale(s.dir,1)
    if(s.heal){shine(0,0,30,'#79ffad99');glyph('+',0,-23,14,'#8effd0')}
    const weapon=s.arm.id
    if(weapon==='book'){
      glyph('[*]',13,1,11,amber)
      if(s.swing){
        shine(20,-3,25,'#ffc25288')
        glyph('{+}',24,-3,16,amber)
      }
    }else if(s.swing){
      const f=clamp((1-s.swing/s.duration)*1.45,0,1)
      const start=weapon==='reap'?-2.96:-1.45
      const a=start+(.78-start)*(1-(1-f)**2)
      const reach=s.reach
      for(let k=0;k<23;k++){
        const angle=Math.max(start,a-k*.088)
        c.globalAlpha=1-k/23
        const x=reach*Math.cos(angle),y=reach*.6*Math.sin(angle)
        glyph(k%3?'=':'*',x,y,13,amber)
        path([x*.46,y*.46,x,y],'#ffb53b44',3)
      }
      c.globalAlpha=1
      const x=reach*Math.cos(a),y=reach*.6*Math.sin(a)
      path([2,0,x,y],amber,3);path([3,-1,x,y-1],snow,1)
      if(weapon==='reap')path([x,y,x+6,y-9,x-3,y-17,x-11,y-19],amber,2)
      if(weapon==='twin')path([1,0,x,-y],amber,2)
    }else{
      path([5,2,weapon==='twin'?14:21,-12],amber,2)
      if(weapon==='twin')path([5,1,16,-3],snow)
      if(weapon==='reap')glyph('∩',21,-10,15,amber)
    }
    c.restore()
  }
  function tumble(s){
    const x=s.x,y=s.y-9,d=s.rollDir
    for(let k=0;k<6;k++){
      c.globalAlpha=1-k/6
      glyph(k%2?'~':'=',x-k*d*7,y+3+k%3,14,azure)
    }
    c.globalAlpha=1
    shine(x,y,24,'#4caeffb0')
    c.save();c.translate(x,y);c.rotate(d*(1-s.roll/.26)*6.28)
    glyph(s.owned.includes('thorn')?'{#}':'(@)',0,4,14,snow,'center',700)
    for(let i=0;i<11;i++)glyph('·',Math.cos(i*.48)*12,4+Math.sin(i*.48)*11,13,azure)
    c.restore()
  }
  function vitals(s){
    for(let i=0;i<s.maxHp;i++)glyph('♥',16+i*14,19,13,i<s.hp?'#ff8072':'#683d46')
    box(10,25,90,3,'#2a3445');box(10,25,.90*s.energy,3,azure)
    box(10,31,90,2,'#2a3445')
    box(10,31,90*(1-s.rollCd/(s.trip?.hero===1?.32:.44)),2,'#84e0ff')
    glyph('+'+s.flasks,109,20,12,'#91e6ba','left')
    if(s.keep){
      const m=s.mobs[0]
      glyph('VESPER  /  '+(m.phase===1?'I':'II'),240,19,12,amber)
      box(144,25,192,4,'#462c2b')
      box(144,25,192*m.hp/m.max,4,'#ed7955')
      if(m.mode==='wind'||m.mode==='change')glyph(m.mode==='change'?'SECOND TOLL':({cleave:'SWEEP',march:'RUSH',quake:'SHOCKWAVE',toll:'BELLFIRE'})[m.move],468,20,11,'#ffab82','right')
    }else{
      glyph('0'+(s.stage+1)+'   '+s.road.name.toUpperCase(),240,20,11,'#e1e6f4','center',600)
      for(let i=0;i<3;i++)gem(411+i*24,17,i<s.embers.size)
    }
  }
  function armory(s,t){
    box(0,0,480,270,'#060912aa')
    const a=arms[s.pick],locked=s.profile.ash<a.cost
    glyph('CHOOSE A WEAPON',240,26,13,snow,'center',700)
    glyph(s.profile.ash+' ASH',19,26,11,amber,'left')
    glyph('RANK '+(s.trip.rank+1),461,26,11,azure,'right')
    const ink=locked?'#8a8b9b':amber
    shine(240,96,98,locked?'#7084ab37':'#ab58204a')
    for(let i=0;i<54;i++){
      const angle=Math.PI*2*i/54+t*.09
      glyph(i%9?'·':'+',240+Math.cos(angle)*56,97+Math.sin(angle)*56,10,ink)
    }
    const icons=[
      ['    ^    ','   /I\\   ','   |:|   ','   |:|   ','   |:|   ','   |:|   ','  +===+  ','    X    ','    o    '],
      ['         ','  ^   ^  ',' /|   |\\ ',' ||   || ',' ||   || ','-++   ++-','  x   x  ','  o   o  '],
      ['   * +   ',' +  .  * ',' _.. .._ ','|---V---|','| = | = |','| - | - |','|___^___|','    +    '],
      ['  .----. ',' +#~~--.\\',' X     \\|',' I      V',' I       ',' I       ',' x       ',' x       ',' o       ']
    ]
    icons[s.pick].forEach((row,i)=>glyph(row,240,55+i*11+Math.sin(t*2)*2,14,ink,'center',700))
    for(const d of [-1,1]){
      const other=arms[(s.pick+d+4)%4]
      glyph(other.mark,240+d*148,98,14,'#939eb7')
      glyph(other.name,240+d*148,119,11,'#8994ac')
      glyph(d===1?'›':'‹',240+d*213,111,30,snow)
    }
    glyph(a.name,240,177,21,snow,'center',700)
    glyph(a.text,240,197,12,azure)
    glyph(locked?'Unlock at '+a.cost+' ash':'A / Space   Equip',240,225,14,ink,'center',700)
    glyph('Y  '+classes[s.trip.hero].name+'    ·    X  Rank '+(s.trip.rank+1),240,252,11,'#ccd5e4')
  }
  function options(s){
    box(0,0,480,270,'#060810e6')
    glyph(s.map?'CHOOSE A PATH':s.owned.length?'CHOOSE A RELIC':'FIRST EMBER',240,30,15,snow,'center',700)
    for(const [i,r] of s.offers.entries()){
      const x=126+i*228,on=i===s.pick,ink=r.ink||(r.curse?'#ff8b79':on?amber:'#96abc9')
      box(x-108,44,216,157,on?ink:'#33384d')
      box(x-106,46,212,153,on?'#14151e':'#090c14')
      shine(x,101,64,ink+'23')
      for(let j=0;j<20;j++){
        const a=j*Math.PI/10
        glyph(j%5?'·':'+',x+Math.sin(a)*36,97+Math.cos(a)*25,10,ink)
      }
      glyph(r.curse?'CURSE':s.map?({fire:'FIRE',ice:'FROST',bolt:'STORM',veil:'SECRET'})[r.id]:'RELIC',x,63,10,ink)
      glyph(r.mark,x,102,19,ink,'center',700)
      glyph((i+1)+'  '+r.name,x,144,14,snow,'center',700)
      const lines=['']
      for(const w of r.text.split(' ')){
        if(lines.at(-1).length+w.length>23)lines.push('')
        lines[lines.length-1]+=w+' '
      }
      lines.forEach((v,j)=>glyph(v.trim(),x,166+j*16,12,ink))
    }
    glyph('Tap a card   /   ← → + A   /   1 or 2',240,226,12,snow)
    glyph(s.map?'Power lasts for this run':s.reroll&&s.owned.length?'X   Draw again (once per run)':'Kept for this run',240,251,12,azure)
  }
  function endPanel(s,state){
    const paused=state==='paused',lost=state==='lost',j=s.trip
    box(0,0,480,270,'#060810df')
    glyph(paused?'II':lost?'†':'*   *   *',240,44,18,amber)
    glyph(paused?'PAUSED':lost?'THE FLAME FADES':'THE BELL FALLS SILENT',240,86,22,snow,'center',700)
    glyph(s.arm.name+'   /   '+(j?classes[j.hero].name:'Practice'),240,114,13,azure)
    if(j){
      glyph(j.kills+' slain   /   +'+j.earned+' ash   /   '+s.profile.ash+' total',240,137,12,amber)
      glyph(s.powers.map(id=>regions.find(r=>r.id===id).name).join(' · '),240,163,10,azure)
      for(let i=0;i<s.owned.length;i+=2)
        glyph(s.owned.slice(i,i+2).map(id=>relics.find(r=>r.id===id).name).join('  ·  '),240,185+i*8,12,snow)
    }
    if(j&&j.opened.length)glyph('Unlocked  /  '+j.opened.slice(-3).join(' · '),240,222,10,amber)
    glyph(paused?'A   Resume':s.practice?'A   Duel again':'A   New run',240,244,14,amber)
  }
  function pilgrim(s,t){
    const {x,y,dir}=s
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1)
    c.scale(1.13,1.13)
    if(s.ground>=0)c.transform(1,0,-Math.abs(s.vx)*.00076,1,0,0)
    const stride=s.ground<0?2:Math.sin(s.step*.19)*3
    shine(0,-12,22,'#548cff40')
    // Scarf, hood and boots occupy a three-column character sprite.
    for(let j=0;j<4;j++)glyph(j%2?'~':'=',-6-j*4,-11+Math.sin(t*7-j)*1.8+j,10,j>1?'#73a0ec':'#bddcff')
    glyph('/',-3-stride,-1,10,snow);glyph('I',3+stride,-1,9,snow)
    box(-6,-21,12,12,'#101620')
    glyph('@',0,-6,14,snow,'center',700)
    glyph('/\\',0,-16,11,snow,'center',700)
    box(1,-17,4,2,amber)
    if(s.air&&s.ground<0)glyph('+',0,-26,10,azure)
    c.restore()
  }
  return (s,t,bits,state,note)=>{
    if(state==='armory'){
      c.drawImage(bg,0,0,1760,540,-160,0,880,270);armory(s,t);return
    }
    const x0=Math.floor(s.camera)
    const drift=s.keep?0:x0/(s.length-480)
    c.drawImage(bg,0,0,1760,540,-(90+drift*170),0,880,270)
    box(0,0,480,270,['#20376e20','#462f602b','#91241220','#41201455'][s.stage])
    if(s.keep)keep(s,t)
    else backdrop(s,t)
    const haze=c.createLinearGradient(0,100,0,270)
    haze.addColorStop(0,'#03050800');haze.addColorStop(1,'#11192fbb')
    box(0,100,480,170,haze)
    for(let i=0;i<80;i++) {
      const px=mod(hash(i)*520-x0*(.1+hash(i+1)*.52)-t*6,520)-20
      const py=mod(hash(i+74)*252-t*(3+hash(i)*10),252)
      glyph(i%6?'.':'+',px,py,7,i%8?'#d1daef77':'#fbe1b1aa')
    }
    c.save();c.translate(-x0,0)
    for(const p of s.ledges)if(p.x+p.w>x0-20&&p.x<x0+500)rock(p,t,s)
    for(const [x,y,w] of s.road.thorns){
      for(let u=3;u<w;u+=6)glyph('^',x+u,y+1,13,'#ff8477','center',700)
    }
    if(!s.keep)arch(s.gate,s.ledges.at(-1).y,!s.sealed&&s.embers.size===3,t)
    for(const m of s.mobs)if(m.x>x0-130&&m.x<x0+610)opponent(m,t)
    for(const a of s.arcs){
      const pts=[]
      for(let j=0;j<=13;j++)pts.push(a.x+(a.x2-a.x)*j/13,a.y+(a.y2-a.y)*j/13+(j%2?4:-4))
      path(pts,azure,3);path(pts,snow)
    }
    for(const b of s.shots){
      const ink=b.spell?amber:b.friendly?azure:'#ff7042'
      shine(b.x,b.y,18,ink+'aa')
      glyph(b.wave?'^^^':b.friendly?'*':'o',b.x,b.y+3,15,ink,'center',700)
      glyph('·:',b.x-Math.sign(b.vx)*11,b.y+3,10,ink)
    }
    if(!s.reset){
      if(s.roll)tumble(s)
      else{
        c.save()
        if(s.immune)c.globalAlpha=.68
        pilgrim(s,t)
        c.restore()
        blade(s,t)
      }
    }
    for(const b of bits){
      c.globalAlpha=clamp(b.life*2,0,1)
      glyph(b.ch,b.x,b.y,10,b.color)
    }
    c.restore()
    const shade=c.createLinearGradient(0,0,0,48)
    shade.addColorStop(0,'#06080dfa');shade.addColorStop(1,'#06080d00')
    box(0,0,480,48,shade)
    vitals(s)
    if((s.roll||s.swing)&&!s.reset){
      const x=clamp(s.x-x0,37,443),y=Math.max(51,s.y-(s.roll?27:52))
      const label=s.roll?'ROLL':'ATTACK'
      box(x-24,y-10,48,13,'#050813e0')
      glyph(label,x,y,10,s.roll?azure:amber,'center',700)
    }
    if(s.hurt&&!s.reset)box(0,0,480,270,'#d72c2325')
    if(s.hp===0)glyph('ASHES FALL',240,115,23,'#ff8368','center',700)
    if(s.unlock&&s.clock<s.unlockUntil&&state==='running'){
      box(132,40,216,20,'#080b13f2')
      glyph('+ '+s.unlock+' unlocked',240,54,11,amber)
    }
    if(note) {
      const w=note.length*6.9+22
      box(240-w/2,234,w,24,'#080b13f2')
      glyph(note,240,250,11,'#eef4ff')
    }
    if(state==='choice'){options(s);return}
    if(s.finish && state!=='won')box(0,0,480,270,'rgba(255,215,155,'+Math.min(.6,s.finish*.78)+')')
    if(['paused','won','lost'].includes(state))endPanel(s,state)
  }
}
let instance
export function play(dialog){
  if(!instance)instance=createGame(dialog)
  instance()
}
function createGame(dialog){
  const q=sel=>dialog.querySelector(sel)
  const screen=q('#ash-screen'),render=renderer(screen.getContext('2d'))
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const controls=[...dialog.querySelectorAll('[data-ash]')]
  const pause=q('#pause-ash'),zoom=q('#zoom-ash')
  const keys=new Map(), bits=[]
  const duel=q('#duel-ash'),label=screen.getAttribute('aria-label')
  const profile=readSave()
  let saved=null
  let s=run(),state='ready',frame=0,last=0,elapsed=0,clock=0,readout='',flash='',until=0
  let lastFrame=''
  const bindings={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump',ShiftLeft:'dodge',ShiftRight:'dodge',KeyB:'dodge',KeyK:'dodge',KeyX:'strike',KeyJ:'strike',KeyY:'heal',KeyL:'heal',KeyP:'start'}
  function emit(type,x,y){
    if(type==='swing')return
    if(type==='slain'&&s.trip){
      s.trip.kills++;pay(1+s.rank)
      if(s.road.id==='veil'&&!onceLocked(s)&&!s.rewarded){
        s.rewarded=true;pay(8);flash='The lost choir   +8 ash';until=clock+1.6
      }
    }
    if(type==='ember')pay(1)
    if(type==='counter'){flash='Perfect roll   /   +30 stamina';until=clock+1}
    if(type==='tired'){flash='Low stamina';until=clock+.5;return}
    if(type==='unseal'){flash='Warden slain';until=clock+.9}
    if(type==='ember'){flash=s.embers.size===3?'Three embers lit':'Ember lit   /   checkpoint';until=clock+1.15}
    if(type==='rise'){flash='Back at the flame';until=clock+.86}
    if(motion.matches)return
    const color=type==='shatter'?azure:type==='explode'?'#ff6434':type==='ember'||type==='gate'?amber:type==='burst'||type==='roll'?azure:type==='hurt'||type==='cut'||type==='smash'?'#ff8e5c':snow
    const n=type==='gate'?70:type==='jump'||type==='land'?6:23
    for(let i=0;i<n;i++)bits.push({x,y,vx:Math.random()*106-53,vy:-Math.random()*93,life:.27+Math.random()*.38,color,ch:rune(i,'#*+-:.01')})
  }
  function pay(value,win=false){
    if(!s.trip)return
    const previous=profile.ash
    earn(profile,value,win)
    for(const [threshold,name] of unlocks){
      if(previous<threshold&&profile.ash>=threshold){
        s.trip.opened.push(name)
        s.unlock=name;s.unlockUntil=s.clock+2.6
      }
    }
    s.trip.earned+=value
  }
  function status(){
    const j=s.trip,n=s.embers.size,m=s.mobs[0]
    const armory=state==='armory',choice=state==='choice',ready=state==='ready'
    const over=state==='lost'||state==='won',pauseOn=state==='paused'
    const needed=s.ledges.find(p=>p.light&&!s.embers.has(p.id))
    const missed=needed&&s.x>needed.light+35
    const warn=s.keep&&m.mode==='wind'?({cleave:'Roll through the sweep',march:'Dodge the rush',quake:'Jump the shockwave',toll:'Leave the marked columns'})[m.move]:''
    let sector=s.keep?'VESPER  /  '+(m.phase===2?'II':'I'):'0'+(s.stage+1)+'   /   '+s.road.name
    let title=s.arm.name
    let prompt=warn||(s.keep?'Roll as a hit lands to counter.':missed?'← Find the missed ember':n===3?s.sealed?'Slay the gate warden':'Enter the gate →':'Collect 3 embers. Slay the warden.')
    const hint=s.road.id==='veil'?'Slay all shades for 8 ash':''
    if(armory){
      const next=unlocks.find(([v])=>v>profile.ash)
      sector=profile.ash+' ash'+(profile.temporary?' · session only':next?' · '+next[1]+' at '+next[0]:' · all unlocked')
      title=classes[j.hero].name
      prompt=clock<until?flash:classes[j.hero].text+' · '+(s.pick<2||profile.ash>=arms[s.pick].cost?'A to equip':'Locked')
    }else if(choice){
      const r=s.offers[s.pick]
      sector=s.map?'Choose a path':r.curse?'Cursed relic':'Relic'
      title=r.name;prompt=r.text
    }else if(pauseOn||over){
      title=pauseOn?'Paused':state==='won'?'Dawn':'Ashes remain'
      sector=s.practice?'Boss duel':profile.ash+' ash   /   '+profile.wins+' wins'
      prompt=pauseOn?'A to resume':s.practice?'A to duel again':'A to start a new run'
    }else if(s.roll)prompt='Roll · Invulnerable'
    else if(s.swing)prompt='Attack · '+s.chain+' / 3'
    else if(onceLocked(s))prompt=hint
    const id=[state,sector,title,prompt,n,s.practice,s.pick,s.reroll,j?.rank].join('/')
    if(id!==readout){
      readout=id
      q('#ash-sector').textContent=sector;q('#ash-title').textContent=title
      q('#ash-note').textContent=prompt
      q('.ash-pips').hidden=!!s.keep||choice||armory||over||pauseOn
      dialog.querySelectorAll('.ash-pips i').forEach((el,i)=>el.classList.toggle('found',i<n))
      pause.disabled=over||armory||choice;pause.textContent=pauseOn?'Resume':'Pause'
      duel.textContent=s.practice?'Journey':'Boss duel'
      dialog.dataset.mode=armory?'armory':choice?'choice':'play'
      q('#ash-tips').textContent=armory?'← →  Weapon    A  Equip    Y  Hero    X  Rank':choice?'← →  Select    A  Confirm'+(!s.map&&s.reroll&&s.owned.length?'    X  Redraw':''):''
      q('#restart-ash').textContent=s.practice?'Restart duel':'New run'
      if(armory)screen.setAttribute('aria-label',arms[s.pick].name+'. '+arms[s.pick].text+'. Arrow keys change weapon. Space equips it.')
    }
    if(over||choice||armory||pauseOn||s.reset)return ''
    if(s.finish)return s.keep?'Vesper falls':'Passage opened'
    if(ready)return s.keep?'Vesper   /   Move to begin':'Hold to jump higher  /  Jump twice'
    if(warn)return warn
    if(clock<until)return flash
    if(missed||n===3)return n===3?(s.sealed?'Slay the gate warden':'Enter the gate →'):'← Find the missed ember'
    return ''
  }
  function onceLocked(s){
    return s.road.id==='veil'&&s.mobs.some(m=>m.type==='shade'&&m.hp)
  }
  function released(){
    keys.clear()
    controls.forEach(b=>b.classList.remove('down'))
  }
  function load(next,mode='ready'){
    s=next;s.profile=profile;state=mode
    until=0;bits.length=0;released();readout='';lastFrame=''
    screen.setAttribute('aria-label',mode==='choice'?s.offers.map(r=>r.name+'. '+r.text).join(' '):label)
  }
  function reset(){
    if(s.practice)load({...run(3),practice:true})
    else{
      const j=journey(Math.floor(Math.random()*4294967296),s.trip?.weapon,s.trip?.hero,s.trip?.rank)
      load({...run(),trip:j,pick:j.weapon},'armory')
    }
  }
  duel.onclick=()=>{
    if(s.practice){load(saved.s,saved.state);saved=null}
    else{
      saved={s,state:state==='running'?'paused':state}
      load({...run(3),practice:true})
    }
    screen.focus({preventScroll:true})
  }
  function toggle(){
    if(!['paused','running','ready'].includes(state)||s.finish)return
    state=state==='paused'?'running':'paused'
    released()
  }
  function offer(map,skip=[]){
    s.map=map
    s.offers=map?routes(s.trip,profile.ash):draft(s.owned,s.trip.rng,skip)
    if(map)s.offers=s.offers.map(r=>s.trip.powers.includes(r.id)?{...r,text:({fire:'Double your burn damage.',ice:'Double shatter damage.',bolt:'Double lightning damage.'})[r.id]}:r)
    s.pick=0;s.reroll=s.trip.reroll
    load(s,'choice')
  }
  function choose(i){
    const j=s.trip,r=s.offers[i]
    if(s.map){load(enter(j,r));return}
    j.owned.push(r.id)
    if(s.finish){
      j.hp=s.hp+(r.id==='heart'?2:0)
      j.flasks=s.flasks+(r.id==='flask'?1:0)
      if(s.stage===2)load(enter(j))
      else offer(true)
    }else{
      load(s,'running')
      flash=r.name+'  /  '+r.text;until=clock+1.65
    }
  }
  function press(key,command){
    if(keys.has(key))return
    const confirm=command==='jump'||command==='up'
    if(state==='armory'){
      const j=s.trip
      until=0
      if(command==='left'||command==='right')s.pick=(s.pick+(command==='left'?3:1))%4
      if(command==='heal'){
        const count=classes.filter(h=>profile.ash>=h.cost).length
        j.hero=(j.hero+1)%count
        if(count===1){flash='Wraith unlocks at 10 ash';until=clock+2}
      }
      if(command==='strike'){
        j.rank=(j.rank+1)%(Math.min(3,profile.wins)+1)
        if(!profile.wins){flash='Defeat Vesper to raise rank';until=clock+2}
      }
      if(confirm&&profile.ash>=arms[s.pick].cost){j.weapon=s.pick;offer(true)}
      return
    }
    if(state==='choice'){
      if(command==='left'||command==='right')s.pick=Number(command==='right')
      if(confirm)choose(s.pick)
      else if(!s.map&&command==='strike'&&s.trip.reroll&&s.owned.length){
        s.trip.reroll=false;offer(false,s.offers.map(r=>r.id))
      }
      return
    }
    if(state==='lost'||state==='won'){if(confirm||command==='start')reset();return}
    if(command==='start'){toggle();return}
    if(state==='paused'){if(confirm)toggle();return}
    if(s.finish||s.reset)return
    if(state==='ready')state='running'
    keys.set(key,command)
    if(confirm)s.buffer=.145
    const held=new Set(keys.values())
    if(['strike','dodge','heal'].includes(command)){
      if(command==='dodge'&&s.rollCd>0)s.dodgeBuffer=.12
      if(command==='strike'&&(s.swing||s.roll||s.hitstop))s.strikeBuffer=.14
      action(s,command,+held.has('right')-Number(held.has('left')),emit)
    }
    controls.forEach(b=>{if(b.dataset.ash===command)b.classList.add('down')})
  }
  function release(key){
    keys.delete(key)
    const held=new Set(keys.values())
    controls.forEach(b=>b.classList.toggle('down',held.has(b.dataset.ash)))
  }
  function tick(dt){
    if(['lost','paused','won','choice'].includes(state))return
    clock+=dt
    if(state==='running'){
      const held=new Set(keys.values())
      const axis=+held.has('right')-Number(held.has('left'))
      s.jumpHeld=held.has('jump')||held.has('up')
      if(s.dodgeBuffer>0){
        s.dodgeBuffer-=dt
        if(!s.rollCd){s.dodgeBuffer=0;action(s,'dodge',axis,emit)}
      }
      if(s.strikeBuffer>0)s.strikeBuffer-=dt
      const reserve=s.strikeBuffer>0?0:s.owned.includes('veil')?15:30
      if((held.has('strike')||s.strikeBuffer>0)&&s.energy>=s.arm.drain+reserve&&!s.swing&&!s.roll&&!s.hitstop){
        action(s,'strike',axis,emit);s.strikeBuffer=0
      }
      update(s,dt,axis,emit)
      if(s.trip&&!s.hp){state='lost';released();return}
      if(!s.keep&&!s.owned.length&&s.embers.size)offer(false)
      if(s.finish>.7){
        bits.length=0;until=0;released()
        if(s.keep){state='won';pay(12,true)}
        else offer(false)
      }
    }
    for(let i=bits.length-1;i>=0;i--){
      const b=bits[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;b.vy+=dt*144
      if(b.life<=0)bits.splice(i,1)
    }
  }
  // Fixed physics steps preserve jumps on slow displays and fast ones alike.
  function draw(now){
    if(!dialog.open)return
    if(now>last && now-last<14){frame=requestAnimationFrame(draw);return}
    elapsed+=Math.min(.1,(now-last)/1000);last=now
    while(elapsed>=1/120){tick(1/120);elapsed-=1/120}
    const frozen=state==='lost'||state==='paused'||state==='won'||state==='choice'||(motion.matches&&state==='ready')
    const stamp=state+':'+s.pick+':'+s.stage+':'+s.embers.size
    if(!frozen || lastFrame!==stamp) render(s,motion.matches?0:clock,bits,state,status())
    lastFrame=stamp
    frame=requestAnimationFrame(draw)
  }
  for(const b of controls){
    b.addEventListener('pointerdown',e=>{
      if(e.button!==0)return
      e.preventDefault();b.setPointerCapture(e.pointerId)
      press(e.pointerId,b.dataset.ash)
    })
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>release(e.pointerId))
    b.addEventListener('click',e=>{
      if(e.detail===0){press('access',b.dataset.ash);release('access')}
    })
  }
  dialog.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    e.stopPropagation()
    if(state==='choice'&&['Digit1','Digit2'].includes(e.code)){
      e.preventDefault();if(!e.repeat)choose(e.code==='Digit1'?0:1);return
    }
    const command=e.code==='KeyA'&&state!=='running'&&state!=='ready'?'jump':bindings[e.code]
    if(e.code==='Enter'&&e.target===screen){e.preventDefault();press('enter','jump');release('enter');return}
    if(!command)return
    e.preventDefault()
    if(!e.repeat)press(e.code,command)
  })
  dialog.addEventListener('keyup',e=>release(e.code))
  screen.addEventListener('pointerdown',e=>{e.preventDefault()
    if(state==='armory'){
      const r=screen.getBoundingClientRect(),x=(e.clientX-r.left)/r.width
      press('screen',x<.3?'left':x>.7?'right':'jump');return
    }
    if(state==='choice'){
      const r=screen.getBoundingClientRect()
      choose(Number(e.clientX>=r.left+r.width/2));return
    }
    screen.setPointerCapture(e.pointerId)
    press(e.pointerId,'jump')
  })
  for(const name of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(name,e=>release(e.pointerId))
  function suspend(){
    released()
    if(dialog.open&&state==='running')toggle()
  }
  addEventListener('blur',suspend)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
  function size(wide){
    dialog.classList.toggle('wide',wide)
    zoom.textContent=wide?'Handheld':'Enlarge'
    zoom.setAttribute('aria-pressed',String(wide))
  }
  zoom.onclick=()=>size(!dialog.classList.contains('wide'))
  pause.onclick=toggle
  q('#exit-ash').onclick=()=>dialog.close()
  q('#restart-ash').onclick=reset
  dialog.addEventListener('close',()=>{
    cancelAnimationFrame(frame);suspend()
    if(state==='running')state='paused'
    dialog.closest('.relic').dispatchEvent(new Event('gamechange'))
  })
  reset()
  return ()=>{
    dialog.showModal();screen.focus({preventScroll:true})
    size(innerHeight<510)
    dialog.closest('.relic').dispatchEvent(new Event('gamechange'))
    last=performance.now();elapsed=0;draw(last)
  }
}
