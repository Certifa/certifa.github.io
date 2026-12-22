// Paths are in the same 640 × 400 coordinates as the original illustrations.
// Each letter has a destination in the still print. Its journey is computed
// once, so the animation never has to sample the artwork again mid-flight.
const clamp=n=>Math.min(1,Math.max(0,n))
const tau=Math.PI*2
const paths={
  ship(x,y,n){
    // A moonrise, the swell passing under the hull, then the sails fill.
    if(x>368&&y<178)return [.03,0,85,0]
    if(y>=292)return [.05+.38*x/640,-90,26+32*Math.sin(x/47),0]
    return [.12+.33*(1-y/300),-42+22*n,82,0]
  },
  void(x,y,n){
    const dx=x-320,dy=y-200,d=Math.hypot(dx,dy)
    return [.04+.39*clamp((d-94)/185),dx,dy,1.65+1.4*n]
  },
  gavel(x,y){
    if(y>278)return [.01,0,64,0]
    return [.05+.1*x/640,0,-38,0]
  },
  lantern(x,y,n){
    const dx=x-300,dy=y-212
    return [.44*clamp(Math.hypot(dx,dy)/295),-dx*.58+28*(n-.5),66-dy*.48,0]
  },
  camera(x,y,n){
    // A fan of light scans out from the lens.
    const dx=x-334,dy=y-244
    return [.54*clamp((520-x)/500),-dx*.8,-dy*.75+dx*.38,0]
  },
  bolt(x,y,n){
    return [.37*y/400,24+20*n,-100-80*n,0]
  },
  printer(x,y,n){
    return [.42*y/400,0,y>230?-108:58,0]
  },
  cicada(x,y,n){
    const dx=x-320
    return [.44*clamp(Math.abs(dx)/147),-dx*.97,Math.abs(dx)*.56-32,0]
  },
  road(x,y,n){
    // Painted lane markers stream from the vanishing point.
    return [.45*clamp((y-86)/314),320-x,100-y,0]
  }
}

export function illuminate({cells,ctx,w,h,step,aspect},epoch,reduce,restore,reprint){
  const canvas=ctx.canvas
  const scene=canvas.dataset.scene
  const path=paths[scene]
  const events=new AbortController()
  let frame
  function finish(){
    events.abort()
    cancelAnimationFrame(frame)
    delete canvas.dataset.opened
    restore()
  }
  if(!path || !cells.length){finish();return}
  const options={signal:events.signal,passive:true}
  canvas.addEventListener('settle',finish,options)
  document.addEventListener('visibilitychange',finish,options)
  reduce.addEventListener('change',finish,options)
  let x0,y0
  function prepare(){
    x0=w/2-320*aspect
    y0=h/2-200*aspect
    let seed=127
    const next=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
    for(const c of cells){
      const x=(c.x-x0)/aspect,y=(c.y-y0)/aspect
      const n=next()
      const [delay,dx,dy,spin]=path(x,y,n)
      c.start=delay*.87+.083*n
      c.dx=dx*aspect
      c.dy=dy*aspect
      c.spin=spin
      c.hammer=scene==='gavel' && y<278 && c.tone>.72
      c.spark=next()>.87
    }
  }
  prepare()
  // A font swap can change header height during the approach. Keep the
  // original clock but recompute the glyph positions for the final size.
  canvas.addEventListener('reprint',()=>{
    if(canvas.clientWidth===w&&canvas.clientHeight===h)return
    const updated=reprint()
    if(!updated){finish();return}
    ;({cells,w,h,step,aspect}=updated)
    prepare()
    cancelAnimationFrame(frame)
    render(performance.now())
  },options)
  const ivory=scene==='lantern'?'#ffdda0':scene==='ship'?'#c5efff':'#eaf1ff'
  let last=-Infinity
  function render(now){
    const t=clamp((now-epoch-225)/655)
    if(t>=1){finish();return}
    if(now-last<12){frame=requestAnimationFrame(render);return}
    last=now
    ctx.clearRect(0,0,w,h)
    ctx.font=step*1.76+'px monospace'
    ctx.fillStyle='#ced9f4'
    // Pivot around the actual grip. The face meets the block at t=.62,
    // then returns to the raised pose of the printed illustration.
    const swing=t<.62 ? -.28+.60*clamp((t-.26)/.36)**2 : .32*(1-(t-.62)/.38)**3
    const cos=Math.cos(swing),sin=Math.sin(swing)
    const gripX=x0+150*aspect,gripY=y0+245*aspect
    for(const c of cells){
      const p=clamp((t-c.start)/.46)
      if(!p)continue
      const u=(1-p)**3
      const glow=p<1?Math.sin(p*Math.PI):0
      let x=c.x+c.dx*u,y=c.y+c.dy*u
      if(scene==='void'&&u){
        const angle=c.spin*u,scale=1+.64*u
        x=w/2+scale*(c.dx*Math.cos(angle)-c.dy*Math.sin(angle))
        y=h/2+scale*(c.dx*Math.sin(angle)+c.dy*Math.cos(angle))
      }else if(c.hammer){
        const dx=x-gripX,dy=y-gripY
        x=gripX+cos*dx-sin*dy
        y=gripY+sin*dx+cos*dy
      }
      ctx.globalAlpha=Math.min(1,c.tone*clamp(p*3)+glow*.42)
      if(c.spark&&glow>.3){
        ctx.fillStyle=ivory
        ctx.fillText(p<.44?'+':c.char,x,y)
        ctx.fillStyle='#ced9f4'
      }else ctx.fillText(c.char,x,y)
    }
    ctx.save()
    ctx.translate(x0,y0)
    ctx.scale(aspect,aspect)
    accents(ctx,scene,t,ivory)
    ctx.restore()
    ctx.globalAlpha=1
    frame=requestAnimationFrame(render)
  }
  render(performance.now())
}

// A single, short afterimage over the print. The last frame is always the
// unmodified scene so that hovering or enabling reduced motion has no seam.
function accents(g,scene,t,color){
  const life=Math.sin(Math.PI*t)
  g.fillStyle=color
  g.font='11px monospace'
  function mark(x,y,s,a){
    g.globalAlpha=clamp(a*life)
    g.fillText(s,x,y)
  }
  function light(x,y,r,intensity){
    g.save()
    const bloom=g.createRadialGradient(x,y,0,x,y,r)
    bloom.addColorStop(0,color)
    bloom.addColorStop(1,color+'00')
    g.fillStyle=bloom
    g.globalAlpha=life*intensity
    g.fillRect(x-r,y-r,r*2,r*2)
    g.restore()
  }
  switch(scene){
    case 'ship':
      light(470,90,90,.33)
      for(let i=0;i<94;i++){
        const x=(i*67+135*t)%620
        const y=303+(i%4)*19+9*Math.sin(x*.038+t*8+i%4)
        mark(x,y,i%3?'~':'=',.78)
      }
      break
    case 'void':
      for(let i=0;i<112;i++){
        const r=110+(1-t)*(i*53%216)
        const a=i*2.39+t*tau*(.32+i%5*.055)
        mark(320+r*Math.cos(a),200+r*Math.sin(a),i%13?'.':'+',.9)
      }
      break
    case 'gavel':
      light(395,299,98,.72*clamp(1-Math.abs(t-.62)*10))
      for(let i=0;i<48;i++){
        const p=clamp((t-.62)*3)
        const d=p*(48+i*19%180)
        mark(397+(i%2?d:-d),300-4*p*(1-p)*(i*7%83),i%5?'.':'*',p>0?1-p:0)
      }
      break
    case 'lantern':
      light(300,215,135,.4+.16*Math.sin(t*21))
      for(let i=0;i<49;i++){
        const p=(i*.618+t*.86)%1
        mark(298+Math.sin(i*28+p*5)*(24+p*78),232-206*p,i%6?'·':'+',1-p*.65)
      }
      break
    case 'camera':
      light(333,245,58,.68)
      for(let i=0;i<109;i++){
        const d=i*3.2,a=-.12+1.21*t
        mark(330-d*Math.cos(a),245+d*Math.sin(a),i%6?'·':'+',1-i/140)
        for(let j=1;j<=4;j++)mark(330-d*Math.cos(a-j*.055),245+d*Math.sin(a-j*.055),'.',.45-j*.08)
      }
      break
    case 'bolt':
      // One local travelling arc, with no full-screen flash.
      for(let i=0;i<94;i++){
        const p=i/94
        const x=p<.43?360-p*133:370-90*p
        const y=20+p*354
        mark(x+9*Math.sin(i*3),y,i%3?'/':'#',clamp(1-Math.abs(p-2*(t-.21))*4))
      }
      light(325,20+360*clamp((t-.21)*2),83,.48)
      for(let i=0;i<78;i++){
        const y=(i*47+t*425)%420
        mark((i*71)%680-y*.18,y,i%3?'/':'|',.54)
      }
      break
    case 'printer':
      for(let i=0;i<38;i++)mark(207+i*6,117+t*207,i%5?'=':'+',.85)
      for(let i=0;i<5;i++){
        const y=226+102*Math.sin(Math.PI*clamp((t-.26)/.74))-i*14
        if(y>230)mark(225,y,i%2?'== ==== =====':'==== === ==== === ===',.82)
      }
      break
    case 'cicada':
      for(const side of [-1,1])for(let i=0;i<42;i++){
        const a=i/42*Math.PI
        mark(320+side*(12+147*Math.sin(a))*Math.sin(t*2.25),199-98*Math.cos(a),i%5?'·':'+',.72)
      }
      break
    case 'road':
      light(320,100,111,.56)
      for(let i=0;i<94;i++){
        const p=((i*.618+t*.74)%1)**2
        mark(320+(i%2?1:-1)*p*(194+i*71%224),100+p*306,i%2?'\\':'/',.28+p)
      }
  }
}

