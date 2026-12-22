// The link positions stay fixed while two engraved ridges move at different speeds.
const clamp = v => Math.min(1, Math.max(0, v))
function ease(v) {
  const x = clamp(v)
  return x*x*(3-2*x)
}
const hash = n => {
  const v = Math.sin(n*127.1+83.4)*43758.5453
  return v-Math.floor(v)
}
function noise(x) {
  const i = Math.floor(x)
  return hash(i)+(hash(i+1)-hash(i))*ease(x-i)
}

function surface(width,height,dpr) {
  const c = document.createElement('canvas')
  c.width = Math.ceil(width*dpr)
  c.height = Math.ceil(height*dpr)
  const g = c.getContext('2d')
  g.scale(dpr,dpr)
  return g
}

// Print the relief once per size. Each column has a summit plus a striated rock face.
function ridge(w,h,dpr,near) {
  const g = surface(w,h,dpr)
  const step = w < 700 ? 4 : 5
  g.font = step*1.72+'px monospace'
  const chars = '  ..,:;i!+xvX#%@'
  const seed = near ? 74 : 19
  for (let x=0;x<w;x+=step) {
    const u = x/w
    const edge = Math.abs(u-.5)*2
    const a = u*14+seed
    const rock = noise(a)*.12 + noise(a*2.7)*.066 + noise(a*7)*.03 + noise(a*18)*.019
    const flank = Math.max(0,1-Math.abs(edge-.49)*5.8)
    const summit = h*((near ? .96 : .84) - edge*(near ? .51 : .45) - rock - flank*(near ? .03 : .19))
    g.fillStyle = near ? '#0a0a0bf7' : '#101117'
    g.fillRect(x,summit,step,h-summit)
    for (let y=Math.ceil(summit/(step*1.6))*step*1.6; y<h; y+=step*1.6) {
      const depth = (y-summit)/h
      const t = a + depth*(u<.5?-6:6)
      const striation = noise(t*9+noise(y*.03))*noise(t*3)
      const light = clamp(.53* Math.exp(-depth*23)+striation*.9 + hash(x+317*y)*.26-depth*1.75)
      const char = chars[Math.floor(light*(chars.length-1))]
      if (char===' ') continue
      g.fillStyle = near ? '#838ba0' : '#c4cce1'
      g.globalAlpha = (.18+light*.55)*(.42+.58*ease(edge*3))
      g.fillText(char,x,y+step)
    }
    g.globalAlpha=1
  }
  return g.canvas
}

function lunarDisc(r,dpr) {
  const g = surface(r*2,r*2,dpr)
  g.fillStyle = '#767d92'
  g.beginPath()
  g.arc(r,r,r,0,Math.PI*2)
  g.clip()
  g.fillRect(0,0,r*2,r*2)
  g.font='8px monospace'
  g.fillStyle='#f8faff'
  for(let y=0;y<2*r+7;y+=7) {
    for(let x=0;x<2*r;x+=4) {
      const light=hash(x+y*48)*.5+noise(x*.11+noise(y*.085)*4)*.5
      g.fillText('.,:xX@#%'[Math.floor(light*8)],x,y)
    }
  }
  return g.canvas
}

export function mount(story) {
  const canvas = story.querySelector('.valley-art')
  const g = canvas.getContext('2d')
  if(!g) return
  const stars = [...story.querySelectorAll('.star')]
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const wide = matchMedia('(min-width:901px) and (min-height:620px)')
  let w,h,r,far,near,moon,frame,visible,previous=-100,lastReveal=-1,points
  story.classList.add('enhanced')

  function layout() {
    const ratio = Math.min(2,devicePixelRatio,2400/canvas.clientWidth,1800/canvas.clientHeight)
    w=canvas.clientWidth
    h=canvas.clientHeight
    canvas.width=Math.round(w*ratio)
    canvas.height=Math.round(h*ratio)
    g.setTransform(ratio,0,0,ratio,0,0)
    r=Math.round(Math.min(w*.093,h*(wide.matches ? .081 : .096),90))
    far=ridge(w,h,ratio,false)
    near=ridge(w,h,ratio,true)
    moon=lunarDisc(r,ratio)
    const map=story.querySelector('.map')
    points=stars.map(star=>{
      const portrait=star.querySelector('.portrait')
      return {
        x:map.offsetLeft+star.offsetLeft,
        y:star.offsetTop-star.offsetHeight/2+portrait.offsetTop+portrait.offsetHeight/2
      }
    })
  }

  // Only the invitation carries the moon. Leave modified clicks, history,
  // the search box and direct article links to normal browser navigation.
  let phase, requestedAt=0
  story.querySelector('.invitation a').addEventListener('click',event=>{
    if(event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey ||
       event.shiftKey || event.altKey || still.matches) return
    requestedAt=Date.now()
  })
  window.addEventListener('pageswap',event=>{
    const transition=event.viewTransition
    const requested=requestedAt
    requestedAt=0
    if(!transition)return
    const destination=event.activation?.entry?.url
    if(!requested || Date.now()-requested>5000 || !Number.isFinite(phase) ||
       still.matches || destination!==new URL('/writeups/',location.origin).href){
      transition.skipTransition()
      return
    }
    const box=canvas.getBoundingClientRect()
    const x=box.left+box.width/2
    // On a short phone the link can still be visible after the moon scrolls
    // away. Enter from just beyond that edge instead of losing the shot.
    const y=Math.max(-r,box.top+box.height*(.215-.028*phase))
    if(y>innerHeight || !r){transition.skipTransition();return}
    try {
      sessionStorage.setItem('certifa.eclipse',JSON.stringify({x,y,r,phase,time:Date.now()}))
    } catch { transition.skipTransition() }
  })
  window.addEventListener('pageshow',()=>{requestedAt=0})

  function eclipse(p) {
    phase=p
    g.save()
    g.translate(w/2,h*(.215-.028*p))
    const glow=g.createRadialGradient(0,0,r*.8,0,0,r*3.1)
    glow.addColorStop(0,'rgba(200,218,255,'+(.35+.36*p)+')')
    glow.addColorStop(.14,'rgba(161,183,233,.16)')
    glow.addColorStop(1,'rgba(116,138,209,0)')
    g.fillStyle=glow
    g.fillRect(-r*3.1,-r*3.1,r*6.2,r*6.2)
    g.drawImage(moon,-r,-r,r*2,r*2)
    g.beginPath()
    g.arc(0,0,r,0,Math.PI*2)
    g.strokeStyle='#e7edff'
    g.lineWidth=1.3
    g.stroke()
    g.clip()
    g.fillStyle='#0a0b10'
    g.beginPath()
    g.arc(-r*(1-p)*1.6,-r*(1-p)*.33,r*.986,0,Math.PI*2)
    g.fill()
    g.restore()
    // A pinprick of light at the rim as the last sliver disappears.
    if(p>.73) {
      g.save()
      g.translate(w/2+r*.92,h*(.215-.028*p)+r*.39)
      g.globalAlpha=ease((p-.73)/.23)
      g.fillStyle='#f8fbff'
      g.shadowColor='#dde8ff'
      g.shadowBlur=8
      g.beginPath()
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4, len=j%2 ? 1.8 : r*.29
        g.lineTo(Math.cos(a)*len,Math.sin(a)*len)
      }
      g.fill()
      g.restore()
    }
  }

  // Draw from both ends of the arc towards the lowest portrait.
  function trace(p) {
    g.save()
    g.strokeStyle='#c9d6f7'
    g.fillStyle='#e7edff'
    g.lineWidth=1.2
    g.setLineDash([1.5,5])
    for(let i=0;i<points.length-1;i++) {
      const n=Math.min(i,points.length-i-2)
      const a=i<4 ? points[i] : points[i+1]
      const b=i<4 ? points[i+1] : points[i]
      const sweep=clamp(p*4-n)
      const d=Math.hypot(a.x-b.x,a.y-b.y)
      const cx=(a.x+b.x)/2+(a.x<w/2 ? -1 : 1)*d*.1
      const cy=(a.y+b.y)/2+d*.08
      g.globalAlpha=.32
      g.beginPath()
      let x,y
      for(let j=0;j<=sweep*80;j++) {
        const f=j/80
        x=a.x*(1-f)**2+2*cx*(1-f)*f+b.x*f*f
        y=a.y*(1-f)**2+2*cy*(1-f)*f+b.y*f*f
        g.lineTo(x,y)
      }
      g.stroke()
      if(sweep>0 && sweep<1) {
        g.globalAlpha=.96
        g.fillRect(x-1.5,y-1.5,3,3)
      }
    }
    g.restore()
  }

  function paint(time) {
    frame=0
    if(!visible) return
    const isStatic = still.matches
    const animate = !isStatic && wide.matches
    if(animate) frame=requestAnimationFrame(paint)
    if(time-previous<32 && far && animate) return
    previous=time
    if(!far || w!==canvas.clientWidth || h!==canvas.clientHeight) layout()
    const {top,height}=story.getBoundingClientRect()
    const pin = animate
    const reveal=pin ? clamp(1-top/h) : 1
    if(reveal!==lastReveal) {
      stars.forEach((star,i)=>{
        const start = .12+.145*Math.min(i,8-i)
        star.style.setProperty('--appear',ease((reveal-start)/.26).toFixed(3))
      })
      lastReveal=reveal
    }
    const p = pin ? ease((h*.65-top)/(height-h*.35)) : .94
    g.clearRect(0,0,w,h)
    eclipse(p)
    for (const [layer,scale,shift] of [[far,.09,.045],[near,.28,.09]]) {
      const zoom=1+p*scale
      g.drawImage(layer,w*(1-zoom)/2,h*((1-zoom)*.68+(1-p)*shift),w*zoom,h*zoom)
    }
    if(wide.matches) trace(ease((p-.07)/.92))
    g.font='10px monospace'
    g.fillStyle='#c9d6f7'
    const t=!animate ? 0 : time*.000018
    for(let i=1;i<=w*.45;i++) {
      const x=hash(i)*w+Math.sin(i+t*13)*11
      const y=(1-((hash(i+134)+t*(.1+hash(i+975)*.45)+p*.08)%1))*h
      if(Math.hypot(x-w/2,y-h*(.215-.028*p))<r)continue
      g.globalAlpha=(.28+.18*Math.cos(t*63+i))*hash(i*7)
      g.fillText(i%15===0?'+':i%4===0?'·':'.',x,y)
    }
    g.globalAlpha=1
  }
  function refresh() {
    cancelAnimationFrame(frame)
    if(visible) frame=requestAnimationFrame(paint)
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    refresh()
  },{rootMargin:'160px'}).observe(story)
  new ResizeObserver(refresh).observe(canvas)
  still.addEventListener('change',refresh)
  wide.addEventListener('change',refresh)
}

