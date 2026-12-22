import * as T from 'three'
import { paint } from './studio.js'

// Read metric depth from the same perspective projection used to shoot the room.
// A narrow focal plane follows the selected object. Use one pass for focus,
// short-range occlusion, lens falloff and a small highlight diffusion kernel.
export function lens(renderer,cam){
  const half=renderer.extensions.has('EXT_color_buffer_float')
  const glyphs=paint(16*24,36,(ctx,w,h)=>{
    ctx.fillStyle='black';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='white';ctx.font='bold 34px monospace';ctx.textAlign='center'
    Array.from(' .:;!i/+vxIX#%M@').forEach((ch,i)=>ctx.fillText(ch,i*24+12,29))
  },true)
  const buffer=new T.WebGLRenderTarget(1,1,{
    samples:Math.min(2,renderer.capabilities.maxSamples),type:half?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  })
  const frame=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const uniforms={
    glyphs:{value:glyphs},print:{value:0},grid:{value:new T.Vector2()},
    photo:{value:buffer.texture},distanceMap:{value:buffer.depthTexture},
    resolution:{value:new T.Vector2()},focus:{value:9},amount:{value:1}
  }
  const lensMat=new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`
    varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 coord;
    uniform sampler2D photo, distanceMap, glyphs;
    uniform vec2 grid;
    uniform float print;
    uniform vec2 resolution;
    uniform float focus,amount;
    float zAt(vec2 uv){
      float z=texture2D(distanceMap,uv).r;
      return .04*85./(85.-z*(85.-.04));
    }
    void main(){
      vec2 px=1./resolution;
      float z=zAt(coord);
      float coc=clamp((abs(1.-focus/z)-.138)*.008,0.,.0055)*resolution.y*amount;
      vec3 center=texture2D(photo,coord).rgb;
      vec3 col=center;
      float total=1.;
      float shadow=0.;
      float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      // Rasterise the same perspective view into a 16-glyph page.
      float sweep=print*1.25-coord.x+.045*(seed-.5);
      vec3 chalk=vec3(0.);
      if(sweep>0.){
        vec2 cell=coord*grid;
        vec2 at=(floor(cell)+.5)/grid;
        vec3 sampleRGB=texture2D(photo,at).rgb;
        float value=dot(sampleRGB,vec3(.2126,.7152,.0722));
        float shade=clamp(pow(max(value,0.),.36)*1.6,0.,.999);
        float index=floor(16.*shade);
        float letter=texture2D(glyphs,vec2((index+fract(cell.x))/16.,fract(cell.y))).r;
        chalk=vec3(.019,.02,.025)+vec3(.82,.89,1.)*(.07+letter)*shade;
        if(sweep>=.16){gl_FragColor=vec4(chalk,1.);return;}
      }
      vec2 dir=vec2(cos(seed*6.283),sin(seed*6.283));
      for(int i=0;i<12;i++){
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
        float f=sqrt((float(i)+.5)/12.);
        vec2 delta=dir*px*f;
        vec2 uv=coord+delta*max(.38,coc);
        float dz=z-zAt(uv);
        float weight=1.-smoothstep(.11,.6,abs(dz));
        vec3 sampleColor=texture2D(photo,uv).rgb;
        col+=sampleColor*weight;
        total+=weight;
        float nearDiff=z-zAt(coord+delta*resolution.y*.012);
        shadow+=smoothstep(.015,.07,nearDiff)*(1.-smoothstep(.14,.46,nearDiff));
      }
      col/=total;
      col*=1.-min(.47,shadow*.084)*amount;
      vec3 haze=vec3(0.);
      for(int j=0;j<6;j++){
        dir=mat2(.5,.866,-.866,.5)*dir;
        haze+=clamp(texture2D(photo,coord+dir*px*resolution.y*.012).rgb-.87,0.,1.4);
      }
      col+=min(vec3(.12),haze*.01)*amount;
      vec2 p=coord*2.-1.;
      col*=1.-.26*smoothstep(.22,1.9,dot(p,p))*amount;
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(seed-.5)*.014*amount;
      if(sweep>0.) gl_FragColor.rgb=mix(gl_FragColor.rgb,chalk,smoothstep(0.,.16,sweep));
    }`
  })
  frame.add(new T.Mesh(new T.PlaneGeometry(2,2),lensMat))
  return scene=>{
    const {width,height}=renderer.domElement
    buffer.setSize(width,height)
    uniforms.resolution.value.set(width,height)
    const cols=Math.floor(Math.min(250,renderer.domElement.clientWidth/4.7))
    uniforms.grid.value.set(cols,Math.round(cols*height/width*.65))
    uniforms.print.value=cam.userData.print||0
    uniforms.focus.value=cam.userData.focus||9
    uniforms.amount.value=cam.userData.effect??1
    renderer.setRenderTarget(buffer);renderer.render(scene,cam)
    renderer.setRenderTarget(null);renderer.render(frame,screen)
  }
}
