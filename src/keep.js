// The desk and the dashboard use the same 880 x 270 engraving.
const panes=[[408,127],[435,113],[423,92],[391,119],[458,129],
  [412,104],[444,133],[375,136],[476,146]]

export function lightKeep(ctx,count,scale=1,offset=0,flicker=1){
  ctx.save()
  ctx.shadowColor='#fed49d'
  ctx.shadowBlur=scale*2.7
  ctx.globalAlpha=flicker
  ctx.fillStyle='#ffdd9b'
  for(let i=0;i<Math.min(panes.length,count);i++){
    const [x,y]=panes[i]
    ctx.fillRect((x-offset)*scale,y*scale,1.65*scale,2.9*scale)
  }
  if(count>=3){
    ctx.shadowBlur=scale*5
    ctx.fillRect((421-offset)*scale,38*scale,2*scale,2*scale)
  }
  ctx.restore()
}
