import * as T from 'three'
import {topSpeed,nitroSpeed} from './race.js'

const viewport=new T.Vector4()
let pass
const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)')

export function motionAmount(speed){
 const v=Math.abs(speed)
 const ramp=T.MathUtils.smoothstep(v,topSpeed*.45,topSpeed)
 return .58*ramp+.42*T.MathUtils.smoothstep(v,topSpeed,nitroSpeed)
}

function makePass(){
 const target=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace,samples:2})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={frame:{value:target.texture},power:{value:0},phase:{value:0},focus:{value:new T.Vector2()}}
 const material=new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:`
   varying vec2 coord;
   void main(){
    coord=uv;
    gl_Position=vec4(position.xy,0.,1.);
   }`,
  fragmentShader:`
   uniform sampler2D frame;
   uniform float power;
   uniform float phase;
   uniform vec2 focus;
   varying vec2 coord;
   void main(){
    vec2 ray=coord-focus;
    // Leave the road ahead and a wide central strip for the car in focus.
    float side=abs(coord.x-.5)*2.;
    float edge=smoothstep(.31,1.,side);
    vec2 stepUV=ray*(.007*power*edge);
    vec3 col=texture2D(frame,coord).rgb;
    if(edge>.001){
     col*=.24;
     col+=.20*(texture2D(frame,coord+stepUV).rgb+texture2D(frame,coord-stepUV).rgb);
     col+=.12*(texture2D(frame,coord+2.*stepUV).rgb+texture2D(frame,coord-2.*stepUV).rgb);
     col+=.06*(texture2D(frame,coord+3.*stepUV).rgb+texture2D(frame,coord-3.*stepUV).rgb);
     // Narrow streaks travel from the vanishing point towards the outer edge.
     float sector=atan(ray.y,ray.x)*24.;
     float seed=fract(sin(floor(sector)*34.21)*256.59);
     float width=max(.03,fwidth(sector));
     float streak=(1.-smoothstep(0.,width,abs(fract(sector)-.5)))*.03/width;
     float t=fract(length(ray)*2.7-phase*(.75+seed)+seed);
     float line=streak*smoothstep(.68,.96,t)*(1.-smoothstep(.96,1.,t));
     col=mix(col,vec3(.75,.94,1.),line*edge*power*.42);
    }
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 })
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return {scene,camera,uniforms,target}
}

// Render each viewport independently. Reuse the same buffer for the next
// driver so samples can never cross the divider. HUD elements stay in HTML.
export function drawAtSpeed(renderer,scene,camera,car,practice){
 const power=practice||car.fall||reduced.matches?0:motionAmount(car.v)
 if(power<.005){
  renderer.render(scene,camera)
  return
 }
 pass??=makePass()
 const {uniforms,target}=pass
 renderer.getCurrentViewport(viewport)
 target.setSize(viewport.z,viewport.w)
 uniforms.focus.value.set(.5-.07*Math.sin(car.yaw),.72)
 uniforms.power.value=power
 uniforms.phase.value=car.travel*.075
 renderer.setRenderTarget(target)
 renderer.render(scene,camera)
 renderer.setRenderTarget(null)
 renderer.render(pass.scene,pass.camera)
}
