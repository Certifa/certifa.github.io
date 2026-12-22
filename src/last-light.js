import { awaken } from './world.js'

const windows=[[1231,254],[1291,264],[1266,194],[1200,270],[1251,234],
  [1312,266],[1231,211],[1266,236],[1214,293]]

export function lastLight(canvas,reduced,wake){
  const blade=canvas.parentElement.querySelector('.valley-sword')
  const status=canvas.parentElement.querySelector('.valley-reply')
  let start=null,hover=false,revealed=false
  blade.hidden=false
  blade.onclick=()=>{
    if(start!==null&&performance.now()-start<3700&&!reduced.matches)return
    start=performance.now()
    revealed=false
    status.textContent=''
    awaken()
    wake()
  }
  blade.onpointerenter=blade.onfocus=()=>{hover=true;wake()}
  blade.onpointerleave=blade.onblur=()=>{hover=false;wake()}

  function draw(ctx,w,h,now,t,scene,world,elapsed){
    // The sword's signal and the castle's reply are printed over the same plate.
    const age=start===null?-1:reduced.matches?5:Math.max(0,(now-start)/1000)
    const unit=a=>Math.min(1,Math.max(0,a))
    const smooth=a=>unit(a)**2*(3-2*unit(a))
    const scale=Math.min(1.3,Math.max(.6,w/1280))
    const X=a=>a*w/1440,Y=a=>a*h/500
    const silver='#b3d3ff',gold='#ffc580'
    ctx.save()
    ctx.globalCompositeOperation='lighter'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    const glow=(cx,cy,r,color,strength)=>{
      if(strength<=.001)return
      const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r)
      g.addColorStop(0,color)
      g.addColorStop(.24,color+'64')
      g.addColorStop(1,color+'00')
      ctx.globalAlpha=unit(strength)
      ctx.fillStyle=g
      ctx.fillRect(cx-r,cy-r,r*2,r*2)
    }
    const star=(x,y,b,color=silver,r=1)=>{
      if(b<=.001)return
      glow(x,y,24*scale*r,color,b*.54)
      ctx.globalAlpha=unit(b)
      ctx.fillStyle=color
      ctx.font=(17*scale*r)+'px monospace'
      ctx.fillText('+',x,y)
      ctx.fillRect(x-1,y-1,2,2)
    }
    const idle=age<0||age>9
    const glint=reduced.matches ? .46:.18+.76*Math.max(0,Math.cos((t-.6)*.92))**22
    const flash=idle?(hover?1:glint):.15+.85*unit(1-age*1.25)
    star(X(166),Y(180),flash,silver,1.45)
    glow(X(166),Y(180),80*scale,silver,.28*flash)
    if(age>=0&&age<.8){
      const p=smooth(age/.56)
      for(let j=0;j<20;j++){
        const a=p-j*.018
        if(a>0)glow(X(183-17*a),Y(310-130*a),5*scale,silver,(1-j/20)*unit((.8-age)*4))
      }
    }
    // A comet of type crosses the bend in the sky. Each fleck follows its own arc.
    if(age>.38&&age<2.66){
      const phase=(age-.38)/1.62
      for(let j=86;j>=0;j--){
        const delay=j/245,u=phase-delay
        if(u<0||u>1)continue
        const f=.28*u+.72*smooth(u)
        const a=X(166+1102*f),b=Y(180-86*f-(w<680?72:87)*Math.sin(Math.PI*f))
        const strength=(1-j/87)*unit((1-u)*30)
        if(!j){star(a,b,strength,silver,1.6);continue}
        ctx.font=(8+j%5)*scale+'px monospace'
        ctx.fillStyle=j%7?silver:'#fff2dd'
        ctx.globalAlpha=.88*strength
        ctx.fillText('·:.+.*'[j%6],a+Math.sin(j*25)*delay*22*scale,b+delay*(22+Math.sin(7*j)*49)*scale)
      }
    }
    // The permanent windows follow the actual window slits in plate().
    const flicker=.86+.1*Math.sin(t*2.7)
    for(let i=0;i<world.count&&i<windows.length;i++){
      const [x,y]=windows[i]
      glow(X(x),Y(y),Math.min(w*.013,19),gold,flicker*.9)
      ctx.globalAlpha=.96
      ctx.fillStyle='#ffdc9e'
      ctx.fillRect(X(x)-.5,Y(y)-1,Math.max(1.45,X(2.4)),Math.max(2,Y(5)))
    }
    if(world.awakened)star(X(158),Y(129),.68,gold,.75)
    if(world.tower)star(X(1268),Y(94),flicker*.82,gold,1.3)
    if(world.bridge){
      for(let i=0;i<6;i++){
        const a=1175-i*61
        star(X(a),Y(336-(a-845)*.08),.61+.13*Math.cos(i+t*2),gold,.68)
      }
    }
    if(world.traveller){
      // A hooded traveller walks out from behind the wordmark towards the keep.
      const stride=reduced.matches?0:elapsed*8
      const u=reduced.matches ? .55:unit((elapsed%18)/10)
      const x=1080+109*u, y=337-(x-845)*.08
      const alpha=smooth(u*6)*smooth((1-u)*7)
      ctx.save()
      ctx.translate(X(x),Y(y)+Math.abs(Math.sin(stride))*.8)
      ctx.scale(scale*1.16,scale*1.16)
      ctx.globalAlpha=alpha
      ctx.globalCompositeOperation='source-over'
      ctx.fillStyle='#080916'
      ctx.strokeStyle='#acbada'
      ctx.lineWidth=.85
      ctx.beginPath()
      ctx.moveTo(-12,Math.sin(stride)*1.6)
      ctx.lineTo(-5,-19)
      ctx.quadraticCurveTo(-3,-34,5,-21)
      ctx.lineTo(3,-16)
      ctx.lineTo(7,0)
      ctx.lineTo(1,-2)
      ctx.fill()
      ctx.stroke()
      ctx.font='10px monospace'
      ctx.fillStyle='#c2cfea'
      ctx.fillText('^',-1,-23)
      ctx.fillText('/',-4,-14)
      ctx.fillText('·',3,-20)
      ctx.fillText('\\',-6,-6)
      const ly=-11+Math.sin(stride)
      ctx.fillStyle='#100f15'
      ctx.fillRect(3,ly-6,9,2)
      ctx.globalCompositeOperation='lighter'
      glow(12,ly,20,gold,alpha*.96)
      ctx.globalAlpha=alpha
      ctx.fillStyle='#ffe2a6'
      ctx.fillRect(11,ly-2,3,5)
      ctx.restore()
    }
    if(age>=0&&age<9){
      const reply=smooth((age-1.91)*6)*(1-smooth((age-7)/2))
      const peak=reply*(.24+.76*Math.exp(-((age-2.12)**2)*7))
      star(X(1268),Y(94),peak,gold,2.1)
      glow(X(1268),Y(94),115*scale,gold,.5*peak)
      for(const [lx,ly] of scene.lights){
        const power=reply*smooth((age-2-((ly-180)/260)-Math.abs(lx-1268)/140)*5)
        glow(X(lx+1),Y(ly+2),Math.min(15*scale,w*.011),gold,power*.46)
      }
      if(age>=2.15&&age<9){
        for(let i=0;i<9;i++){
          const a=1208-i*38
          const p=age-2.15-i*.105
          star(X(a),Y(338-(a-845)*.08),smooth(p*5)*(1-smooth((p-.25)/1.45)),gold,.76)
        }
        // Laila. Nine larger stars, connected by short runs of faint type.
        const s=Math.min(h*.00292,w*.0018)
        const cx=w*.427,cy=h*(.203+.064*unit((2.72-w/h)/.99))
        const outline=[[-32,44],[-28,38],[-22,36],[-22,5],[-33,-4],[-37,-14],[-33,-24],[-35,-43],[-21,-32],[-10,-33],[3,-46],[2,-23],[-1,-13],[-6,-7],[4,2],[13,13],[17,25],[16,34],[26,33],[37,25],[39,13],[34,5],[27,6],[24,12],[29,14],[30,11],[33,13],[32,20],[24,25],[16,25]]
        const floor=[[-32,44],[-12,44],[-12,23],[-10,44],[7,44],[15,40],[16,34]]
        const points=[outline[0],outline[3],outline[5],outline[7],outline[10],outline[13],floor[4],outline[19],outline[22]]
        const fade=1-smooth((age-7.4)/1.5)
        glow(cx,cy,80*s,silver,.078*fade*smooth(age-2.5))
        const xy=([x,y])=>[cx+x*s,cy+y*s]
        ctx.font=Math.max(4,6*s)+'px monospace'
        for(const path of [outline,floor]){
          for(let k=1;k<path.length;k++){
            const [a,b]=xy(path[k-1]),[c,d]=xy(path[k])
            const n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/Math.max(2,2.7*s)))
            for(let j=0;j<n;j++){
              const u=j/n,x=a+(c-a)*u,y=b+(d-b)*u
              const id=k*41+j*3
              const p=smooth((age-2.48+(x-cx)/s*.009-.12*Math.sin(id))/.92)
              const vanish=smooth((age-7.28-.27*Math.cos(id))/1.25)
              ctx.globalAlpha=(.55+.21*Math.sin(id+t))*p*(1-vanish)
              ctx.fillStyle=silver
              ctx.fillText('·:*+.'[id%5],x+(1-p)**2*(X(1268)-x)*.58+vanish**2*(id%39),y-(1-p)*s*40*Math.sin(id)-vanish**2*s*43)
            }
          }
        }
        points.forEach(([a,b],i)=>{
          const p=smooth((age-2.61+a*.009)/.65)*fade
          star(cx+a*s,cy+b*s,p*(.83+.16*Math.sin(i+t*2)),silver,i%3?.64:1)
        })
        star(cx-25*s,cy-16*s,smooth((age-3.54)*4)*fade,gold,.85)
      }
    }
    if(age>3.67&&!revealed){
      status.textContent='The castle lights up. Nine stars form the silhouette of Laila, a cat with a curled tail.'
      blade.setAttribute('aria-label','Wake the sword again')
      revealed=true
    }
    ctx.restore()
  }
  return {draw,animating:now=>start!==null&&now-start<9000}
}
