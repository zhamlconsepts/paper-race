import * as T from 'three'
import {makeCar,shadow,texture} from './model'
import {box,group,plane,cylinder,align,batch} from './geometry'
import {woodTexture,pencil,eraser,buildTrack} from './room'
import {clamp,chargeTime} from './race'
import {powers,icon,hues} from './ui'
import {follow} from './camera'
import {drawAtSpeed} from './motion'
const {PI,sin,cos}=Math
let renderer,scene,camera,garage,stage,ratio
let pixelLimit=2100000,slowFrames=0
const paper=new T.Color('#ffebc8')
function base(){
 const scene=new T.Scene()
 scene.background=paper
 scene.add(new T.HemisphereLight(0xfffcff,0xffdac3,1.42))
 const sun=new T.DirectionalLight(0xfff3d8,1.65);sun.position.set(5,10,-3);scene.add(sun)
 const fill=new T.DirectionalLight(0xc6e8ff,.72);fill.position.set(-5,4,5);scene.add(fill)
 return scene
}
export function init(){
 if(renderer)return
 renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
 const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
 if(debug&&/SwiftShader|llvmpipe|Basic Render/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)))pixelLimit=420000
 document.querySelector('#world').appendChild(renderer.domElement)
 resize()
}
export function resize(){
 ratio=innerWidth/innerHeight
 if(!renderer)return
 const scaling=Math.min(window.devicePixelRatio,Math.sqrt(pixelLimit/(innerWidth*innerHeight)))
 renderer.setPixelRatio(scaling);renderer.setSize(innerWidth,innerHeight,false)
 if(camera?.isPerspectiveCamera){camera.aspect=ratio;camera.updateProjectionMatrix()}
}
export function performanceCheck(dt){
 slowFrames=dt>.045?slowFrames+1:Math.max(0,slowFrames-1)
 if(slowFrames>=10&&pixelLimit>340000){
  pixelLimit=Math.max(340000,Math.min(pixelLimit*.65,innerWidth*innerHeight*.62))
  slowFrames=0;resize()
 }
}
export function clearWorld(){
 if(!renderer)return
 renderer.domElement.style.display='none'
 scene=null
 if(stage){
  for(const o of stage.dynamic.children.slice()){
   o.car?.removeFromParent()
   dispose(o)
  }
  stage.dynamic.clear()
 }
}
function dispose(obj){
 obj.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
}
const cars=new Map()
function getCar(i,k,copy=false){
 const key=i+'-'+k+(copy?'-2':'')
 if(!cars.has(key))cars.set(key,makeCar(i,k))
 const m=cars.get(key)
 m.position.set(0,0,0);m.rotation.set(0,0,0);m.paint(1);m.roll(0,0);m.exhaust.visible=false
 return m
}
function makeGarage(){
 const room=base()
 const cam=new T.OrthographicCamera(-10,10,7,-7,.1,100)
 const plank=woodTexture()
 plank.repeat.set(2,2)
 plane(room,plank,0,-.02,0,55,55)
 const holder=group(room),props=group(room)
 pencil(props,0,0,-.59,'#ffae18',1.45)
 pencil(props,1.1,1.04,-.59,'#2351a8',1.46)
 eraser(props,-1.4,2.9,-.3)
 const notebook=group(room)
 box(notebook,'#2347a1',0,.16,0,7,.3,11)
 box(notebook,'#fffbec',0,.37,0,6.8,.28,10.8)
 for(let i=0;i<18;i++){
  box(notebook,'#9db5d0',0,.514,i*.53-4.3,6.7,.01,.014)
  const ring=new T.Mesh(new T.TorusGeometry(.31,.045,5,10),new T.MeshLambertMaterial({color:'#222634'}))
  ring.position.set(3.24,.48,i*.58-4.95);notebook.add(ring)
 }
 notebook.rotation.y=-.28
 return {room,cam,holder,props,notebook}
}
export function showGarage(model=-1,skin=0){
 init();renderer.domElement.style.display='block'
 garage??=makeGarage()
 const {room,cam,holder}=garage
 scene=room;camera=cam
 holder.clear()
 const count=model<0?6:1
 for(let i=0;i<count;i++){
  const id=model<0?i:model,k=model<0?[0,3,5,4,6,1][i]:skin
  const root=group(holder)
  root.add(shadow(3.66,5.38,.95),getCar(id,k))
 }
}
export function renderGarage(t,choice,skinScreen){
 const {holder,props,notebook}=garage
 const tall=ratio<=1
 const h=15,w=h*ratio,angle=skinScreen?.46:.81
 camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2
 camera.position.set(0,sin(angle)*32,cos(angle)*32);camera.lookAt(0,0,0);camera.updateProjectionMatrix()
 props.scale.setScalar(Math.min(1,w/26))
 notebook.scale.setScalar(Math.min(1,w/29))
 props.position.set(w*.48,0,-h*.48/sin(angle))
 notebook.position.set(-w*.572,0,h*.39/sin(angle))
 const scale=tall?Math.min(.92,w*.096):Math.min(1.23,w*.062)
 holder.children.forEach((root,i)=>{
  const chosen=choice===i||skinScreen
  const x=skinScreen?(tall?.5:.32):tall?.26+i%2*.48:.211+i%3*.289
  const y=skinScreen?(tall?.343:.54):tall?.226+Math.floor(i/2)*.253:.304+Math.floor(i/3)*.362
  root.position.set((x-.5)*w,0,((y-.5)*h+.4*scale)/sin(angle))
  root.rotation.y=skinScreen?2.39+.29*sin(t*.73):2.41+(chosen?.12*sin(t*2):0)
  root.scale.setScalar(skinScreen?(tall?w*.175:Math.min(w*.113,3.04)):scale*(chosen?1.086:1))
  root.children[1].position.y=chosen?.07+.05*sin(t*3):0
 })
 renderer.render(scene,camera)
}
function pickup(kind){
 const tex=texture(192,192,(c,w,h)=>{
  const grad=c.createLinearGradient(52,18,128,171)
  grad.addColorStop(0,'#fff');grad.addColorStop(.32,hues[kind]);grad.addColorStop(.9,'#21275c');grad.addColorStop(1,hues[kind])
  c.shadowColor=hues[kind];c.shadowBlur=18;c.fillStyle=grad;c.beginPath();c.arc(96,96,76,0,2*PI);c.fill()
  c.strokeStyle='#fff7dc';c.lineWidth=6;c.stroke()
  c.shadowBlur=0;c.lineWidth=4;c.beginPath();c.arc(96,96,65,0,2*PI);c.strokeStyle=hues[kind];c.stroke()
  c.strokeStyle='white';c.beginPath();c.arc(96,96,69,3.45,4.97);c.stroke()
 })
 const img=new Image()
 img.onload=()=>{tex.image.getContext('2d').drawImage(img,55,55,82,82);tex.needsUpdate=true}
 img.src='data:image/svg+xml,'+encodeURIComponent(icon(powers[kind]).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"').replaceAll('currentColor','white'))
 return new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false})
}
function splashMap(){
 return texture(256,256,(c,w,h)=>{
  c.translate(128,128)
  c.fillStyle='#27104e'
  for(let i=0;i<18;i++){
   c.beginPath();c.arc((Math.random()-.5)*224,(Math.random()-.5)*224,2+7*Math.random(),0,PI*2);c.fill()
  }
  let g=c.createRadialGradient(-20,32,6,0,0,101)
  g.addColorStop(0,'#17142c');g.addColorStop(.73,'#302c50');g.addColorStop(.92,'#514976');g.addColorStop(1,'#171426')
  c.fillStyle=g;c.beginPath()
  for(let i=0;i<=240;i++){
   const a=2*PI*i/240,r=89+9*sin(7*a)+7*cos(11*a)+9*cos(5*a)
   c.lineTo(r*cos(a),r*sin(a))
  }
  c.fill();c.strokeStyle='#201238';c.lineWidth=4;c.stroke()
  c.strokeStyle='#e9eaff';c.lineCap='round';c.beginPath();c.arc(-9,6,69,3.22,4.02);c.stroke()
  c.beginPath();c.arc(2,-8,68,.42,1);c.stroke()
 })
}
function buildStage(track){
 const room=base()
 room.fog=new T.FogExp2(0xffeed4,.0051)
 const cam=new T.PerspectiveCamera(56,ratio,.1,270)
 const {jumps,props,hazards}=buildTrack(room,track),dynamic=group(room)
 const items=powers.map((_,k)=>pickup(k))
 const ink=new T.MeshBasicMaterial({map:splashMap(),transparent:true,depthWrite:false})
 return {track,room,cam,jumps,props,hazards,dynamic,items,ink}
}
export function showRace(race){
 init();renderer.domElement.style.display='block'
 if(stage&&stage.track!==race.track){
  for(const o of stage.dynamic.children.slice()){
   o.car?.removeFromParent()
   dispose(o)
  }
  stage.dynamic.clear()
  stage.room.traverse(o=>{if(o.material?.map&&!o.material.transparent)o.material.map.dispose()})
  dispose(stage.room)
  for(const mat of [...stage.items,stage.ink]){mat.map.dispose();mat.dispose()}
  stage=null
 }
 stage??=buildStage(race.track)
 scene=stage.room;camera=stage.cam;camera.aspect=ratio
 const {dynamic}=stage
 for(const a of dynamic.children.slice()){
  if(a.car)a.car.removeFromParent()
  dispose(a)
 }
 dynamic.clear()
 for(const c of race.cars){
  const o=group(dynamic);c.obj=o
  // Two players can choose exactly the same car and livery.
  const car=c.player===2&&c.model===race.me.model&&c.skin===race.me.skin?
   getCar(c.model,c.skin,true):getCar(c.model,c.skin)
  car.paint(0)
  o.add(shadow(3.74,5.6),car);o.car=car
  const shell=new T.IcosahedronGeometry(2.68,1)
  o.shield=new T.Mesh(shell,new T.MeshBasicMaterial({color:0x4ceaff,transparent:true,opacity:.19,depthWrite:false}))
  o.shield.add(new T.LineSegments(new T.EdgesGeometry(shell),new T.LineBasicMaterial({color:0xc5fcff,transparent:true,opacity:.68,depthWrite:false})))
  o.shield.scale.y=.72;o.add(o.shield)
 }
 for(const item of race.items){
  const sprite=new T.Sprite(stage.items[item.kind])
  const q=align(group(dynamic),race.track,item.d,item.x)
  sprite.scale.setScalar(3.05)
  q.add(shadow(2.6,1.6,.56),sprite);item.obj=q
 }
 stage.transient=new Map()
}
function rocket(q){
 const shell=group(q,0,1,0)
 const tube=(color,z,r,len,tip=r)=>{
  const m=cylinder(shell,color,0,0,z,r,len,8,tip)
  m.rotation.x=-PI/2
 }
 tube('#f6f5ec',0,.24,1.14)
 tube('#fd972c',-.84,.24,.54,0)
 tube('#295292',-.57,.248,.046)
 tube('#d4ac72',.18,.249,.18)
 tube('#9e5e34',.67,.23,.25,.18)
 tube('#422c27',.8,.17,.03)
 for(let i=0;i<4;i++){
  const fin=group(shell);fin.rotation.z=PI*i/2
  box(fin,'#1a67bb',.35,0,.39,.46,.045,.38).rotation.y=-.43
  box(fin,'#ff9522',.545,0,.489,.12,.049,.38).rotation.y=-.43
 }
 batch(shell)
 const flame=group(q,0,1,.8)
 for(let i=0;i<2;i++){
  const m=cylinder(flame,i?'#fff896':'#ff6322',0,0,i?.29:.52,i?.22:.184,i?.58:1.04,6,0)
  m.rotation.x=PI/2
 }
}
function buildEffect(e){
 const q=group(stage.dynamic)
 if(e.dir){
  rocket(q)
 }else if(e.type==='launch'){
  for(let i=0;i<2;i++){
   const m=new T.Mesh(new T.TorusGeometry(1,i?.043:.085,5,24),
    new T.MeshBasicMaterial({color:i?0xfff6b2:0x5bedff,transparent:true,depthWrite:false}))
   m.rotation.x=PI/2;q.add(m)
  }
 }else if(e.type==='skid'){
  const rubber=new T.MeshBasicMaterial({color:0x211939,transparent:true,depthWrite:false})
  for(const s of [-1,1])plane(q,rubber,s*.81,.034,1.12,.21,1.23)
 }else if(e.type==='smoke'){
  q.add(new T.Mesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xfff4dc,transparent:true,depthWrite:false})))
 }else if(e.type==='blast'){
  for(let i=0;i<17;i++)q.add(new T.Mesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:[0xff552a,0xffaa16,0xffeb68,0xfffbe2][i%4]})))
 }else if(e.type==='dry'){
  plane(q,stage.ink.clone(),0,.043,0,5.5,4.34)
 }else if(e.type==='hit'){
  for(let i=0;i<11;i++)box(q,['#ffca17','#ffffff','#2476df'][i%3],0,0,0,.105,.21,.027)
 }else if(e.type){
  const pulse=e.type==='pulse'
  const m=new T.Mesh(new T.TorusGeometry(1,pulse?.054:.041,5,48),new T.MeshBasicMaterial({color:e.type==='pick'?0xffae1c:0x71eeff,transparent:true,depthWrite:false}))
  m.rotation.x=PI/2;q.add(m)
  if(pulse){
   const wave=new T.Mesh(new T.TorusGeometry(.98,.07,3,32),new T.MeshBasicMaterial({color:0xe6faff,wireframe:true,transparent:true,depthWrite:false}))
   wave.rotation.x=PI/2;q.add(wave)
  }
 }else{
  plane(q,stage.ink,0,.052,0,5.5,4.34)
  const droplets=group(q)
  const material=new T.MeshStandardMaterial({color:'#432187',roughness:.12})
  const geometry=new T.SphereGeometry(.124,9,6)
  for(let i=0;i<13;i++)droplets.add(new T.Mesh(geometry,material))
 }
 return q
}
function renderEffects(race){
 const live=new Set([...race.effects,...race.shots,...race.spills])
 for(const [e,q] of stage.transient)if(!live.has(e)){dispose(q);q.removeFromParent();stage.transient.delete(e)}
 for(const e of live){
  if(!stage.transient.has(e))stage.transient.set(e,buildEffect(e))
  const q=align(stage.transient.get(e),race.track,e.d,e.x)
  if(e.dir){
   q.rotation.y+=e.angle??(e.dir<0?PI:0)
   q.children[1].scale.z=1+.21*sin(e.age*75)
   q.position.y+=e.target?.air||0
  }else if(e.born!==undefined){
   const t=clamp((race.clock-e.born)/.46,0,1)
   const [puddle,drops]=q.children
   const spread=.24+.76*(1-(1-t)**4)
   puddle.scale.set(spread,spread*(1+sin(t*12)*(1-t)*.16),1)
   drops.visible=t<1
   if(drops.visible)drops.children.forEach((m,i)=>{
    const a=i*2.399,r=(1.38+i%5*.27)*t
    m.position.set(cos(a)*r,.09+4*t*(1-t)*(.39+.22*(i%4)),sin(a)*r*.79)
    m.scale.set(1-t*.62,.45+Math.abs(t-.5),1-t*.62)
   })
  }else if(e.type){
   const p=e.t/e.duration
   if(e.type==='launch'){
    q.position.y+=.26
    q.children.forEach((m,i)=>{
     m.scale.setScalar(1.1+(1-(1-p)**2)*(i?3.6:5))
     m.material.opacity=1-p
    })
   }else if(e.type==='skid'){
    q.rotation.y+=e.yaw
    q.children[0].material.opacity=.48*(1-p)
   }else if(e.type==='smoke'){
    q.position.y+=e.height+1+p*.45;q.scale.setScalar(.14+p*.41)
    q.children[0].material.opacity=.68*(1-p)
   }else if(e.type==='dry'){
    q.children[0].material.opacity=1-p;q.scale.setScalar(1-.28*p)
   }else if(e.type==='blast')q.children.forEach((m,k)=>{
    const r=(k%5+1)*.85*p
    m.position.set(r*sin(k*2.4),.52+sin(p*PI)*(k%4+.3)*.79,r*cos(k*2.4))
    m.rotation.set(k+p*4,k*p,0);m.scale.setScalar((.57+sin(p*PI)*.56)*(1-p))
   })
   else if(e.type==='hit')q.children.forEach((m,k)=>{
    m.position.set(3*sin(k*5)*p,.3+sin(p*PI)*(k%4+.5)*.64,cos(k*5)*p*3)
    m.rotation.set(p*k,p*8,k)
   })
   else{
    q.scale.setScalar(.2+(e.type==='pulse'?Math.min(1,e.t/.44)*12:p*2.4))
    q.position.y+=.29
    for(const child of q.children)child.material.opacity=1-p*p
   }
  }
 }
}
export function renderRace(race,time,pre,dt=0){
 const {gap}=race.track
 for(const hazard of stage.hazards)hazard.visible=!race.practice
 for(const c of race.cars){
  const o=align(c.obj,race.track,c.d,c.x)
  const m=o.car
  const fall=c.fall?.92-c.fall:0
  m.position.y=c.air+(c.model===5?.09:0)+.007*sin(time*45)-fall**2*26
  m.position.x=0
  const dip=c.charge?-.065*(1-c.charge/chargeTime):c.burst*.27
  m.rotation.set(c.pitch+dip*c.boostDir-.08*c.landed,c.yaw,-(c.ai?c.vx:c.wheel||0)*.006+fall*3,'YXZ')
  m.roll(c.travel,c.ai?-c.vx*.024:-(c.wheel||0)*.31)
  m.paint(c.paint)
  o.shield.visible=!!c.shield;o.shield.position.y=m.position.y+.53
  o.shield.material.opacity=.17+.06*sin(time*8)
  const shieldColor=c.shield<1.15&&sin(time*15)>0?0xffcf41:0x4ceaff
  o.shield.material.color.setHex(shieldColor)
  o.shield.rotation.y=time*.74
  m.exhaust.visible=c.boost>0&&c.boostDir>0
  m.exhaust.scale.z=1+c.burst*3.7
  m.exhaust.position.z=(c.model===5?1.61:1.85)*(1-m.exhaust.scale.z)
  m.exhaust.scale.x=1+.07*sin(time*58);m.exhaust.scale.y=1+.21*sin(time*57)
  o.children[0].material.opacity=c.fall?0:.83/(1+c.air)
 }
 race.props.forEach((o,i)=>{
  const obj=stage.props[i],age=o.solid?Infinity:race.clock-o.knocked
  obj.visible=!race.practice&&(age<.84||age>=4)
  if(!obj.visible)return
  const t=age<.84?age:0
  obj.rotation.set(0,0,0,'YXZ')
  align(obj,race.track,o.d+t*16*(o.dir||1),o.x+t*14*(o.side||1),t*(12-13*t))
  obj.rotation.z=t*8*(o.side||1)
  obj.scale.setScalar(t?Math.min(1,(.84-t)*5):1)
 })
 race.items.forEach((b,i)=>{
  align(b.obj,race.track,b.d,b.x)
  const occupied=race.cars.some(c=>!c.fall&&!c.time&&Math.abs(gap(c.d,b.d))<4.3&&Math.abs(c.x-b.x)<2.6)
  b.obj.children[1].position.y=(occupied?2.85:1.48)+.15*sin(time*4+i)
 })
 renderEffects(race)
 const dual=race.players.length===2,vertical=ratio<=1
 const w=innerWidth,h=innerHeight
 renderer.setScissorTest(dual)
 for(const [i,player] of race.players.entries()){
  const width=dual&&!vertical?Math.floor(w/2):w
  const height=dual&&vertical?Math.floor(h/2):h
  const x=i*(w-width),y=(1-i)*(h-height)
  renderer.setViewport(x,y,width,height)
  renderer.setScissor(x,y,width,height)
  camera.aspect=width/height
  const me=player.rank?race.players.find(p=>!p.rank)||player:player
  renderDriver(race,me,player,pre,dt)
 }
 renderer.setScissorTest(false)
 renderer.setViewport(0,0,w,h)
}
function renderDriver(race,me,player,pre,dt){
 const {place,lap,gap}=race.track
 const a=place(me.d,me.x)
 // A finished driver's view mirrors the other camera without advancing it twice.
 const {x,y,z,pitch,yaw:angle,fov,back}=follow(me,camera.aspect,pre,player===me?dt:0)
 camera.position.set(x,y,z)
 camera.rotation.set(pitch,angle,0,'YXZ')
 camera.fov=fov
 camera.updateProjectionMatrix()
 // Visibility is per viewport. A token just passed by P1 can still be in
 // front of P2, and must never cover P1's car as it crosses the camera.
 function blocking(obj,radius){
  const dx=obj.position.x-a.x,dz=obj.position.z-a.z
  const behind=dx*sin(angle)+dz*cos(angle)
  return behind>2.6&&behind<back+1&&Math.abs(dx*cos(angle)-dz*sin(angle))<radius
 }
 for(const c of race.cars){
  c.obj.visible=c===me||c.time==null&&(!blocking(c.obj,2.3)||Math.abs(gap(c.d,me.d))>20)
 }
 for(const b of race.items)b.obj.visible=b.wait===0&&!blocking(b.obj,2.65)
 race.props.forEach((o,i)=>{
  if(o.solid)stage.props[i].visible=!race.practice&&!blocking(stage.props[i],o.w+.8)
 })
 const ramps=race.rampsAt(me)
 stage.jumps.forEach(({ramp,bridge},i)=>{
  const active=Math.abs(me.d-ramps[i])<lap*.48
  ramp.visible=active;bridge.visible=!active
 })
 drawAtSpeed(renderer,scene,camera,me,race.practice)
}
