import { idle } from './idle.js'
// The four off-duty drawings from the original site, joined by chapter prints.
const W=640,H=400
const lit = (g, x0, y0, x1, y1, a = 0.95, b = 0.18) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, `rgba(255,255,255,${b})`); return gr; };
  const floor = (g, cx, cy, rx) => { const r = g.createRadialGradient(cx, cy, 0, cx, cy, rx); r.addColorStop(0, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const SCENES = {
    gym(g) {
      floor(g, 320, 300, 300);
      g.fillStyle = lit(g, 0, 220, 0, 245); rr(g, 160, 222, 320, 18, 9); g.fill();
      for (const [x, h] of [[128, 190], [168, 150], [452, 150], [490, 190]]) { g.fillStyle = lit(g, x, 231 - h / 2, x + 30, 231 + h / 2); rr(g, x, 231 - h / 2, 26, h, 8); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,.55)'; for (const x of [138, 178, 462, 500]) { rr(g, x, 222, 6, 18, 3); g.fill(); }
    },
    cat(g) {
      floor(g, 320, 340, 280);
      g.fillStyle = lit(g, 200, 80, 440, 380, 0.98, 0.25);
      g.beginPath(); g.ellipse(340, 278, 112, 92, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(268, 250, 62, 88, -0.15, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(252, 150, 62, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(204, 118); g.lineTo(214, 56); g.lineTo(252, 98); g.fill();
      g.beginPath(); g.moveTo(258, 94); g.lineTo(296, 54); g.lineTo(304, 118); g.fill();
      g.strokeStyle = lit(g, 300, 300, 450, 360, 0.8, 0.3); g.lineWidth = 26; g.lineCap = 'round';
      g.beginPath(); g.moveTo(440, 320); g.bezierCurveTo(480, 370, 380, 372, 300, 360); g.stroke();
      // calico patches and eyes
      g.save(); g.globalCompositeOperation = 'source-atop';
      g.fillStyle = 'rgba(0,0,0,.55)';
      for (const [x, y, rx, ry] of [[300, 120, 40, 34], [380, 250, 60, 40], [330, 320, 40, 28]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0.4, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,.85)';
      for (const x of [228, 276]) { g.beginPath(); g.ellipse(x, 148, 10, 4, 0, 0, Math.PI * 2); g.fill(); }
      g.restore();
    },
    pad(g) {
      floor(g, 320, 320, 280);
      g.fillStyle = lit(g, 180, 140, 460, 340);
      rr(g, 200, 150, 240, 120, 56); g.fill();
      g.beginPath(); g.ellipse(222, 268, 50, 78, -0.45, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(418, 268, 50, 78, 0.45, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(0,0,0,.6)';
      rr(g, 240, 194, 44, 14, 4); g.fill(); rr(g, 255, 179, 14, 44, 4); g.fill();
      for (const [x, y] of [[392, 186], [414, 204], [370, 204], [392, 222]]) { g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill(); }
      for (const x of [286, 354]) { g.beginPath(); g.arc(x, 250, 20, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.stroke(); }
    },
    laptop(g) {
      floor(g, 320, 300, 320);
      // screen glow on the table
      const glow = g.createRadialGradient(320, 270, 0, 320, 270, 220); glow.addColorStop(0, 'rgba(255,255,255,.24)'); glow.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
      g.fillStyle = lit(g, 0, 270, 0, 330, 0.7, 0.25);
      g.beginPath(); g.moveTo(170, 300); g.lineTo(470, 300); g.lineTo(520, 340); g.lineTo(120, 340); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(190, 70); g.lineTo(450, 70); g.lineTo(470, 300); g.lineTo(170, 300); g.closePath(); g.fill();
      g.fillStyle = lit(g, 200, 90, 440, 280, 0.9, 0.55); g.beginPath(); g.moveTo(200, 84); g.lineTo(440, 84); g.lineTo(456, 286); g.lineTo(184, 286); g.closePath(); g.fill();
      g.fillStyle = 'rgba(0,0,0,.55)';
      for (const [y, w] of [[118, 150], [140, 210], [162, 120], [184, 180], [206, 90], [228, 160]]) { rr(g, 222, y, w, 7, 3); g.fill(); }
    },

  handheld(g){
    floor(g,314,318,269)
    g.lineWidth=6
    g.strokeStyle=lit(g,178,54,525,294)
    for(const y of [31,205]){
      rr(g,155,y,330,162,16)
      g.stroke()
      g.fillStyle=lit(g,188,y,238,y+166,.4,.06)
      g.fill()
      g.fillStyle='#070707'
      rr(g,220,y+16,199,129,8);g.fill();g.stroke()
    }
    g.fillStyle='#bbb';g.fillRect(162,193,317,10)
    g.fillRect(168,274,42,12);g.fillRect(183,259,12,42)
    for(let i=0;i<4;i++){
      g.beginPath()
      g.arc(453+Math.sin(i*1.57)*18,278+Math.cos(i*1.57)*18,7,0,Math.PI*2);g.fill()
    }
    g.beginPath();g.arc(336,91,36,0,Math.PI*2);g.fill()
    g.fillStyle='#333'
    g.beginPath()
    for(let j=223;j<418;j+=3)g.lineTo(j,113+Math.sin(j*.063)*14+Math.cos(j*.13)*8)
    g.lineTo(415,152);g.lineTo(222,152);g.fill()
    g.fillStyle='#eee';g.font='600 40px monospace';g.fillText('R4',292,294)
  },
  desk(g){
    SCENES.laptop(g)
    g.fillStyle='#141414';g.font='bold 54px monospace';g.fillText('certifa',206,188)
    g.fillRect(210,205,172,7);g.fillRect(216,230,127,7)
    g.fillStyle='#bbb';g.fillRect(401,203,13,35)
  },
  blade(g){
    floor(g,320,228,190)
    g.fillStyle=lit(g,273,0,360,338,1,.41)
    const shape=new Path2D('M308 38 L332 38 331 99 383 92 403 107 351 120 343 152 338 300 320 367 302 300 297 152 289 120 237 107 257 92 309 99 Z')
    g.fill(shape)
    g.fillStyle='#252525'
    g.fill(new Path2D('M321 123 L335 153 332 299 321 340 Z'))
    g.strokeStyle='#aaa';g.lineWidth=5
    g.beginPath();g.arc(320,25,14,0,2*Math.PI);g.stroke()
    for(const r of [101,125,133]){
      g.strokeStyle='#555';g.lineWidth=3
      g.beginPath();g.arc(320,206,r,-.71,3.8);g.stroke()
    }
  },
  fire(g){
    floor(g,320,316,230)
    g.fillStyle=lit(g,298,78,350,312,1,.4)
    g.fill(new Path2D('M317 313 C209 296 232 224 254 192 Q256 226 277 224 Q241 140 332 51 Q315 134 365 178 Q384 201 377 220 L405 171 Q452 280 317 313'))
    g.fillStyle='#171717'
    g.fill(new Path2D('M320 304 Q261 271 313 171 Q310 226 339 255 L354 213 Q381 271 320 304'))
    g.lineWidth=18;g.strokeStyle='#ccc';g.lineCap='round'
    g.beginPath();g.moveTo(212,302);g.lineTo(417,353);g.moveTo(433,303);g.lineTo(217,356);g.stroke()
    g.fillStyle='#fff'
    for(let i=0;i<33;i++)g.fillRect(202+i*137%238,36+i*77%159,5,6)
  }
}

function draw(canvas){
  const high=document.createElement('canvas')
  high.width=640;high.height=400
  const p=high.getContext('2d')
  p.fillStyle='#000';p.fillRect(0,0,640,400)
  const key=canvas.dataset.item
  SCENES[key](p)
  const data=p.getImageData(0,0,640,400).data
  canvas.width=640;canvas.height=400
  const g=canvas.getContext('2d')
  if(!g)return
  g.fillStyle='#0a0a0a';g.fillRect(0,0,640,400)
  g.globalCompositeOperation='screen'
  g.globalAlpha=.22;g.drawImage(high,0,0)
  g.fillStyle=['cat','fire'].includes(key)?'#ffd09f':'#c6daff'
  g.font='12px monospace'
  for(let y=3;y<400;y+=10)for(let x=0;x<640;x+=7){
    const l=data[(y*640+x)*4]
    if(l<11)continue
    g.globalAlpha=Math.min(1,.17+l/232)
    g.fillText(' .:~/+iX#@'[Math.min(9,Math.ceil(l/30))],x,y+5)
  }
}
export function memories(){
  document.querySelectorAll('.memoir [data-item]').forEach(canvas=>idle(()=>draw(canvas),{timeout:400}))
  const articles=[...document.querySelectorAll('.chapters article')]
  const links=[...document.querySelectorAll('.sticky nav a')]
  const art=[...document.querySelectorAll('.relics canvas')]
  const mobile=matchMedia('(max-width:760px)')
  const rail=document.querySelector('.relics')
  function place(){
    art.forEach((canvas,i)=>{
      if(mobile.matches)articles[i].prepend(canvas)
      else rail.append(canvas)
    })
    queue()
  }
  let frame=0,index=-1
  function update(){
    frame=0
    const next=articles.reduce((n,article,i)=>article.getBoundingClientRect().top<=innerHeight*.34?i:n,0)
    if(index===next)return
    index=next
    links.forEach((a,i)=>{
      if(i===next)a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
      art[i].classList.toggle('active',i===next)
    })
  }
  function queue(){if(!frame)frame=requestAnimationFrame(update)}
  addEventListener('scroll',queue,{passive:true})
  addEventListener('resize',queue)
  mobile.addEventListener("change",place)
  place()
  document.fonts.ready.then(queue)
  update()
}
