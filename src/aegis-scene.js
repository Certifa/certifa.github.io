// A silver shield engraved with type. Only a change of decision wakes it.
export function shield(canvas){
  const g=canvas.getContext('2d')
  if(!g){canvas.hidden=true;return ()=>{}}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  g.scale(2,2)
  g.textAlign='center'
  g.textBaseline='middle'
  let seed=812
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const cells=[]
  const span=y=>76*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,y-76)/134,1.72)))
  const crown=x=>18+27*Math.sin(Math.abs(x)/76*Math.PI*.49)
  for(let row=0;row<45;row++){
    const y=5+row*5
    for(let i=-77;i<=77;i++){
      const x=i*3.25,a=Math.abs(x)
      const depth=Math.min(span(y)-a,(y-crown(x))*.88,(210-y)*.77)
      const u=rand(),v=rand()
      const inside=depth>=0&&y<211&&a<=76
      let glyph='.',alpha=0,inlay=false
      if(inside){
        // A raised lip, a recessed border and alternating facets.
        const side=x<0?1:.64
        const glint=Math.max(0,1-Math.abs(x+.43*y-30)/30)
        const edge=depth<4||Math.abs(depth-10)<1.9
        alpha=side*(edge?.86:depth<9?.22:.18+.18*glint+.08*Math.sin(a*.12))
        alpha*=.63+.42*u
        glyph=edge?(y<62?(x<0?'/':'\\'):(x<0?'\\':'/')):';:~+|/t#'[Math.floor(v*8)]
        if(Math.abs(depth-6)<2&&row%4===0){glyph='+';alpha=.98}
        if(a<2){glyph='|';alpha=.44}
        // Four-pointed, hollow star and the tapered edge of the blade.
        const height=y-104
        const radius=a/33+Math.abs(height)/(height<0?56:69)
        if(radius<1){
          inlay=true
          alpha=radius<.44?.12:.94
          glyph=radius<.44?'·':height*x>0?'/':'\\'
          if(a<2||Math.abs(height)<2)glyph=a<2?'|':'='
        }
        if(a<3&&Math.abs(height)<10){glyph='+';alpha=1}
      }else{
        const r=Math.hypot(x,(y-112)*1.02)
        const haze=Math.exp(-Math.abs(depth)/34)*Math.exp(-((y-111)**2)/7200)
        if(Math.abs(r-99)<1.65&&u>.30){glyph=v>.83?'+':'·';alpha=.38}
        else if(v<haze*.72){glyph='.:·+~'[Math.floor(u*5)];alpha=.08+.46*haze}
        else continue
      }
      cells.push({x,y,glyph,alpha,inlay,drift:rand()})
    }
  }
  let frame=0,first=true
  return blocked=>{
    cancelAnimationFrame(frame)
    const start=performance.now()
    const still=first||reduced.matches
    first=false
    function draw(now){
      const f=still?1:Math.min(1,(now-start)/650)
      g.clearRect(0,0,520,230)
      g.font='6.4px monospace'
      for(const p of cells){
        const dist=Math.hypot(p.x,p.y-104)
        const wave=still?0:Math.max(0,1-Math.abs(f*265-dist-18)/26)
        g.globalAlpha=Math.min(1,p.alpha+wave*.5)
        g.fillStyle=p.inlay?(blocked?'#edb09a':'#b0c9ff'):'#d3d8e2'
        g.fillText(p.glyph,260+p.x+wave*(p.drift-.5)*5,p.y)
      }
      g.globalAlpha=1
      if(f<1)frame=requestAnimationFrame(draw)
    }
    draw(start)
  }
}
