import {clamp} from './track.js'
import {chargeTime,topSpeed} from './race.js'

const delta=a=>Math.atan2(Math.sin(a),Math.cos(a))
const smooth=(a,b,dt,hz)=>a+(b-a)*-Math.expm1(-hz*dt)

// Anchor the boom to the car every frame. Only orientation, suspension and
// lens lag behind, so a sharp bend never pulls the car out of its own view.
export function follow(car,aspect,pre,dt){
 const {place,elevation}=car.track
 const p=place(car.d,car.x),narrow=aspect<1.1
 const intro=clamp(-pre/3.6,0,1)
 const speed=clamp(Math.abs(car.v)/topSpeed,0,1.45)
 const dir=car.rear?-1:1
 const along=dir*Math.cos(car.yaw)/Math.max(.6,p.metric)
 const rise=(elevation(car.d+along*14)-elevation(car.d-along*7))/21
 const heading=p.yaw+car.yaw+(car.rear?Math.PI:0)+.48*intro**2
 const lens=(narrow?65:55)+speed*7.5+(car.boost?4:0)+car.burst*8-(car.charge?2*car.charge/chargeTime:0)
 const back=(narrow?9.05:8.2)+speed*.84-.72*intro
 if(!car.chase||car.chase.rear!==car.rear){
  car.chase={rear:car.rear,yaw:heading,rise,lift:car.air*.6,fov:lens,back}
 }
 const state=car.chase
 const lag=delta(state.yaw-heading)*Math.exp(-dt*10)
 state.yaw=heading+clamp(lag,-.18,.18)
 state.rise=smooth(state.rise,rise,dt,10)
 state.lift=smooth(state.lift,car.air*.6,dt,12)
 state.fov=smooth(state.fov,lens,dt,7)
 state.back=smooth(state.back,back,dt,6)
 const pitch=Math.atan(state.rise)
 const distance=state.back*Math.cos(pitch)
 const height=(narrow?4.65:4.5)+.6*intro+state.lift
 return {
  x:p.x+Math.sin(state.yaw)*distance,y:p.y+height-state.back*Math.sin(pitch),z:p.z+Math.cos(state.yaw)*distance,
  yaw:state.yaw,pitch:(narrow?-.252:-.283)+pitch*.84-.069*intro-.022*state.lift,
  fov:state.fov,back:state.back
 }
}
