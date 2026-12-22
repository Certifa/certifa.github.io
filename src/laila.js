// Tiny companion, drawn in the coordinate system of each engraving.
// Origin is the ground under her front paws. The calico markings stay on the
// same cheek, chest and haunch as the portrait on the Utrecht windowsill.
export function laila(ctx,x,y,height,t,pose='sit',facing=1,opacity=1){
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(facing*height/40,height/40)
  ctx.globalAlpha=opacity
  ctx.lineJoin=ctx.lineCap='round'
  ctx.shadowBlur=0
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  const dark='#10111b',cream='#d0d5df',rust='#ba7547',rim='#9baacc'
  function shape(d,fill,edge,width=1){
    const path=new Path2D(d)
    if(fill){ctx.fillStyle=fill;ctx.fill(path)}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke(path)}
  }
  const walk=pose==='walk',nap=pose==='nap'
  const breath=Math.sin(t*2.18),step=Math.sin(t*8)
  const sway=3*Math.sin(t*1.65)
  const tail=walk?'M25 -18 Q34 -20 36 -31 T'+(44+sway)+' -34':
    nap?'M25 -5 Q22 1 4 -2 T-13 '+(-4+sway*.3):
    'M16 -5 Q36 1 32 -14 Q31 -20 '+(27+sway)+' -17'
  shape(tail,null,rim,5.4)
  shape(tail,null,dark,3.8)
  if(walk){
    for(let i=0;i<4;i++){
      const leg=i<2?0:22,foot=leg+(i%2?1:-1)*step*6
      const lift=Math.max(0,Math.sin(t*8+i*Math.PI+(i<2?0:2.1)))*4
      shape('M'+leg+' -13 L'+foot+' '+(-2-lift),null,i%2?cream:'#586080',3)
    }
  }
  ctx.translate(0,walk?Math.abs(step)*1.25:0)
  ctx.scale(1,1+breath*.017)
  const body=walk?'M-4 -24 Q0 -20 21 -22 Q32 -21 26 -10 Q13 -13 3 -9 L-3 -10Z':
    nap?'M-8 -3 Q-8 -16 7 -20 Q29 -25 32 -8 Q31 0 15 -2Z':
    'M-4 -25 Q-9 -19 -4 -12 L-5 -3 Q-10 -2 -7 0 H15 Q29 -3 13 -20 L6 -29Z'
  shape(body,dark,rim,1.3)
  ctx.save()
  ctx.clip(new Path2D(body))
  shape(walk?'M14 -27 Q8 -15 26 -15 L31 -26Z':'M13 -19 Q2 -10 17 -6 L29 -7 L25 -21Z',rust)
  if(!nap)shape('M-7 -26 L3 -23 L-1 -16 L1 -12 L-2 -3 L-1 1 L-10 2Z',cream)
  ctx.fillStyle='#8490a3'
  ctx.font='7px monospace'
  ctx.fillText(':/',8,-6)
  ctx.fillText('+',16,-10)
  ctx.restore()
  ctx.translate(nap?-6:walk?-4:0,nap?-8:walk?-24:-29)
  ctx.rotate(nap?-.23:.03*breath)
  shape('M-11 0 L-8 -4 L-9 -11 L-3 -7 L2 -7 L8 -11 L8 -1 Q8 7 0 7 Q-9 7 -11 0Z',dark,cream,1.2)
  shape('M-8 -9 L-3 -6 L2 -6 Q4 -1 -3 -1Z',rust)
  shape('M-10 1 L-7 -1 L-4 4 L1 6 Q-9 6 -10 1Z',cream)
  shape('M-7 2 L-15 1 M-7 3 L-14 5',null,rim,.8)
  if(nap||t%6.3>6.09)shape('M-6 0 Q-4 2 -2 0',null,cream,1.2)
  else{
    ctx.fillStyle='#ffd38d'
    ctx.shadowColor='#ffc775'
    ctx.shadowBlur=3
    ctx.fillRect(-6,-2,2.4,2.6)
  }
  ctx.restore()
}

// The landing and the etched edge below the paws share the same height field.
function ridge(u){
  return .907-.081*Math.exp(-(((u-.162)*7)**2))-.07*Math.exp(-(((u-.89)*6)**2))+.006*Math.cos(u*36)
}

export function printRidge(ctx,w,h){
  ctx.save()
  ctx.fillStyle='#08090e'
  ctx.strokeStyle='#65739266'
  ctx.lineWidth=.85
  ctx.beginPath()
  for(let x=0;x<=w+3;x+=3)ctx.lineTo(x,ridge(x/w)*h+Math.sin(x*5))
  ctx.lineTo(w,h)
  ctx.lineTo(0,h)
  ctx.fill()
  ctx.stroke()
  ctx.font='7px monospace'
  for(let x=0;x<w;x+=4){
    const noise=Math.sin(x*9.41)
    const y=ridge(x/w)*h
    ctx.fillStyle='#8c9bbb'
    ctx.globalAlpha=.27+.18*noise
    ctx.fillText('.,:+/~'[x%7]||'.',x,y+3+noise*4)
    if(noise>.4)ctx.fillText('·',x+1,y+11+noise*4)
  }
  ctx.restore()
}

// Cross the foreground once, then settle by the sword.
export function walkValley(ctx,w,h,elapsed,still){
  const u=still?1:Math.min(1,elapsed/9)
  const x=w*(.794-.644*u),y=h*ridge(x/w)
  const size=Math.max(18,Math.min(40,h*.084))
  laila(ctx,x,y,size,still?0:elapsed,u<1?'walk':'sit',1,Math.min(.89,u*12))
}
