import {courses,clamp,deck} from './track.js'
export {place,gap,wrap,lap,total,split,edge,obstacles,ramps,clamp} from './track.js'

const lanes=[-8,-5.4,-2.7,0,2.7,5.4,8]
const radians=Math.PI/180
export const capacity=3
export const topSpeed=32,nitroSpeed=46,chargeTime=.24,cutInterval=15
const distance=(a,b)=>Math.hypot(a.track.gap(a.d,b.d),a.x-b.x)
function worldDistance(a,b){
 const {place}=a.track
 const p=place(a.d,a.x),q=place(b.d,b.x)
 return Math.hypot(p.x-q.x,p.z-q.z)
}
const approach=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt))
function advance(c,next){
 const {split}=c.track
 const before=split(c.d),after=split(next)
 // Carry a lane with its branch as the road forks, allowing free steering on either side.
 if(before===0&&after>0){
  c.branch=Math.sign(c.x)||Math.sign(c.vx)||1
  c.forkBias=Math.max(0,1.85-Math.abs(c.x))
 }
 if(before||after){
  if(before>1.7)c.branch=Math.sign(c.x)||c.branch
  c.x+=c.branch*(after-before)*(1+(c.forkBias||0)/6)
 }
 c.d=next
}
function racer(model,skin,i,track,human){
 return {
  model,skin,track,ai:human?0:i,player:human?i+1:0,rear:false,stuck:0,side:0,glue:0,notice:null,rank:0,d:i<3?0:-5,x:[0,-6.4,6.4,-3.2,3.2,9.6][i],v:0,vx:0,travel:0,
  stun:0,recover:0,boost:0,shield:0,slip:0,skid:0,yaw:0,kick:0,hitAngle:0,fall:0,branch:1,
  charge:0,boostDir:1,burst:0,steerTime:0,steerSign:0,deflect:0,slide:0,
  items:[],selected:0,wait:0,paint:0,damage:0,avoid:0,goal:0,landed:0,jumps:0,air:0,pitch:0,time:null,passes:0,
  get progress(){return this.d+this.passes*track.lap},
  get item(){return this.items[this.selected]??-1},
  set item(value){this.selected=0;this.items=value<0?[]:[value]}
 }
}
// Oriented rectangles in world space, including the actual heading during skids.
// Project onto both pairs of axes to get the minimum translation for this contact.
function hull(c,track){
 const p=track.place(c.d,c.x),a=p.yaw+c.yaw
 return {p,rx:Math.cos(a),rz:-Math.sin(a),w:c.w??(c.model===5?1.35:1.074),h:c.h??(c.model===5?2:1.94)}
}
function radius(o,x,z){
 return o.w*Math.abs(o.rx*x+o.rz*z)+o.h*Math.abs(o.rx*z-o.rz*x)
}
export function contact(a,b){
 const track=a.track||b.track||courses[0]
 if(a.time!=null||b.time!=null||a.fall||b.fall||Math.abs(track.gap(a.d,b.d))>23||Math.abs((a.air||0)-(b.air||0))>1.23)return null
 const A=hull(a,track),B=hull(b,track)
 const dx=A.p.x-B.p.x,dz=A.p.z-B.p.z
 if(dx*dx+dz*dz>31)return null
 let depth=Infinity,x=0,z=0
 for(const [nx,nz] of [[A.rx,A.rz],[-A.rz,A.rx],[B.rx,B.rz],[-B.rz,B.rx]]){
  const projection=dx*nx+dz*nz
  const overlap=radius(A,nx,nz)+radius(B,nx,nz)-Math.abs(projection)
  if(overlap<=0)return null
  if(overlap<depth){
   depth=overlap
   const sign=projection<0?-1:1
   x=nx*sign;z=nz*sign
  }
 }
 const local=p=>({right:p.cos*x+p.sin*z,forward:p.sin*x-p.cos*z,metric:p.metric})
 return {depth,na:local(A.p),nb:local(B.p)}
}
function push(c,n,amount,impulse){
 c.x+=amount*n.right
 c.d+=amount*n.forward/Math.max(.28,n.metric)
 c.vx+=impulse*n.right
 if(c.ai)c.v+=impulse*n.forward
 else{
  c.side+=impulse*n.right
  c.v+=impulse*(n.forward*Math.cos(c.yaw)-n.right*Math.sin(c.yaw))
 }
}
export class Race{
 constructor(model,skin,sfx=()=>{},{course=0,grade=3,mode='classic',second=null}={}){
  this.track=courses[course]||courses[0]
  this.grade=clamp(Math.round(grade)||3,1,5)
  this.mode=mode==='eliminate'?mode:'classic'
  this.clock=0;this.sfx=sfx;this.shots=[];this.spills=[];this.effects=[];this.place=0
  this.nextCut=null
  const {pickups,obstacles,traps}=this.track
  this.items=pickups.map(b=>({...b,wait:0}))
  this.props=obstacles.map(o=>({...o,knocked:-Infinity}))
  this.traps=traps.map(o=>({...o,cooldown:new Map()}))
  const entries=[{model,skin}]
  if(second)entries.push(second)
  this.cars=entries.map(({model,skin},i)=>racer(model,skin,i,this.track,true))
  this.players=this.cars.slice()
  this.me=this.players[0]
  for(const m of [0,1,2,3,4,5]){
   if(this.cars.length===6)break
   if(!entries.some(e=>e.model===m))this.cars.push(racer(m,(skin+this.cars.length)%7,this.cars.length,this.track,false))
  }
  if(second){this.me.x=-3.2;this.players[1].x=3.2;this.cars[2].x=0;this.cars[3].x=-6.4;this.cars[4].x=6.4;this.cars[5].x=-9.6}
 }
 get rank(){return this.rankOf(this.me)}
 get round(){return this.lapOf(this.me)}
 get active(){return this.cars.filter(c=>c.time==null)}
 rankOf(c){
  return c.rank||1+this.cars.filter(b=>b!==c&&(b.time==null?b.progress>c.progress||b.progress===c.progress&&this.cars.indexOf(b)<this.cars.indexOf(c):this.mode==='classic'&&b.rank)).length
 }
 lapOf(c){return clamp(Math.floor(c.progress/this.track.lap)+1,1,this.mode==='classic'?this.track.laps:Infinity)}
 rampsAt(c){
  const {lap,ramps}=this.track
  if(this.practice)return []
  if(this.mode==='classic'||this.track.open)return ramps
  // During knockout both jumps are active on every lap.
  return ramps.map(d=>d+Math.round((c.d-d)/lap)*lap)
 }
 resetCar(c){
  if(c.time!=null||c.fall)return
  c.fall=.92;c.v=0;c.vx=0;c.side=0;c.boost=0;c.charge=0;c.slip=0;c.kick=0;c.stun=0;c.glue=0
  c.air=0;c.pitch=0
  this.audio('paper',c,.95,.74);this.effect('hit',c,.4)
 }
 effect(type,c,duration){
  const e={track:this.track,type,x:c.x,d:c.d,t:0,duration}
  if(type==='pulse'){e.owner=c;e.touched=new Set([c])}
  if(type==='skid')e.yaw=c.yaw
  if(type==='smoke')e.height=c.target?.air||0
  this.effects.push(e)
 }
 audio(name,c,volume=1,pitch=1){
  const dist=Math.min(...this.players.map(p=>Math.abs(this.track.gap(c.d,p.d))))
  if(dist<20)this.sfx(name,volume*(c.player?1:.35*(1-dist/20)),pitch)
 }
 hit(c,kind='crash',force=16,sign=0){
  if(c.time!=null||c.fall||c.air>.4&&kind!=='rocket')return
  if(c.shield){
   this.effect('guard',c,.32)
   return
  }
  sign=sign||Math.sign(-c.x)||1
  if(kind==='ink'){
   if(!c.ai)c.side+=sign*4.6
   c.slip=1.9;c.skid=sign;c.v*=.6;c.vx=c.vx*.7+sign*4.6;c.boost=0
   this.audio('ink',c,.94)
   return
  }
  if(kind==='pulse'){
   if(!c.ai)c.side+=sign*4
   c.stun=.48;c.v*=.65;c.vx+=sign*4;c.boost=0
   this.effect('hit',c,.36)
   return
  }
  if(kind==='rocket'){
   c.kick=1.25;c.hitAngle=sign*25*radians;c.yaw+=c.hitAngle
   if(!c.ai)c.side-=sign*3.5
   c.v*=.56;c.vx+=sign*-3.5;c.stun=.38;c.boost=0
  }else if(force<6.5||c.recover>0)return
  else if(kind==='crash'){
   c.v*=1-clamp((force-5)*.029,.12,.56)
   c.vx+=sign*2.3;c.boost=0
  }
  // A glancing contact only transfers momentum. Hard impacts fade the livery in proportion.
  c.recover=.54
  c.damage=clamp(c.damage+(force-5)*.022,0,.55)
  c.paint=Math.min(c.paint,1-c.damage)
  this.audio('crash',c,clamp(force/20,.28,1))
  this.effect('hit',c,.42)
 }
 select(delta,c=this.me){
  const n=c.items.length
  if(n<2||this.place||c.time!=null)return false
  c.selected=(c.selected+delta+n)%n
  return true
 }
 oilSpot(c){
  const {onDesk,wrap}=this.track
  // Check actual distances on the inside of bends and keep both branches separate.
  for(const trail of [3.5,5,6.5,8,10]){
   const spot={track:this.track,x:c.x,d:c.d,branch:c.branch,forkBias:c.forkBias}
   advance(spot,c.d-trail)
   if(!onDesk(spot.d,spot.x)||worldDistance(spot,c)<3.15)continue
   if(this.spills.some(b=>worldDistance(spot,b)<4.8))continue
   if(!this.practice&&this.items.some(b=>worldDistance(spot,b)<3.45))continue
   if(!this.practice&&this.props.some(o=>worldDistance(spot,o)<o.w+2.3))continue
   if(this.traps.some(o=>worldDistance(spot,o)<4.5))continue
   return {track:this.track,d:wrap(spot.d),x:spot.x,born:this.clock,victims:new Set()}
  }
 }
 use(c=this.me,backwards=false,slot=c.selected){
  const {gap,place}=this.track
  if(!Number.isInteger(slot)||slot<0||slot>=c.items.length||c.stun>0||c.time!=null||c.fall||this.place)return false
  const kind=c.items[slot]
  if(kind===0){
   if(c.charge)return false
   c.charge=chargeTime;c.boost=0;c.burst=0;c.boostDir=backwards?-1:1
   this.audio('paper',c,.55,.77)
  }else if(kind===1){
   const dir=backwards?-1:1
   if(this.shots.some(b=>b.owner===c&&b.dir===dir&&b.age<.14))return false
   const ahead=a=>dir*gap(a.d,c.d)
   const target=this.cars.filter(a=>a!==c&&a.time==null&&!a.fall&&ahead(a)>1.4).sort((a,b)=>ahead(a)-ahead(b))[0]||null
   if(!target&&c.player)c.notice={text:'noLock',until:this.clock+1}
   const shot={track:this.track,d:c.d,x:c.x,target,owner:c,dir,age:0,branch:c.branch,forkBias:c.forkBias}
   advance(shot,c.d+dir*3.1/Math.max(.5,place(c.d,c.x).metric))
   this.shots.push(shot)
   this.audio('boost',c,.8,1.55)
  }else if(kind===2){
   const spill=this.oilSpot(c)
   if(!spill){
    if(c.player)c.notice={text:'noSpace',until:this.clock+.85}
    else c.wait=.27
    return false
   }
   this.spills.push(spill)
   this.audio('ink',c)
  }else if(kind===3){
   this.effect('pulse',c,.58)
   this.audio('boost',c,.7,.75)
  }else{
   c.shield=5;this.effect('guard',c,.42);this.audio('pickup',c,.86,1.32)
  }
  c.items.splice(slot,1)
  if(slot<c.selected)c.selected--
  if(c.selected>=c.items.length)c.selected=0
  if(c.items.length)c.wait=.86+Math.random()
  return true
 }
 bot(c,dt){
  const {split,gap,place}=this.track
  const skill=(this.grade-1)/4
  c.avoid-=dt
  const lane=c.x-split(c.d)*c.branch
  if(this.clock<1.05)return 0
  if(c.avoid<=0){
   c.avoid=(.38-.29*skill)*(1+.35*Math.random())
   const sight=21+24*skill
   const ahead=o=>gap(o.d,c.d)
   const danger=[...this.props,...this.spills,...this.traps].filter(o=>
    !(this.clock-o.knocked<4)&&ahead(o)>-3.2&&ahead(o)<sight)
   const traffic=this.cars.filter(o=>o!==c&&o.time==null&&!o.fall&&ahead(o)>-4&&ahead(o)<7+skill*6)
   const curve=place(c.d+18).curve
   let best=-Infinity
   for(const x of lanes){
    if(split(c.d)>0&&x*c.branch<1)continue
    let score=-Math.abs(x-lane)*.38+Math.random()*(2.7-2.5*skill)
    // Take the inside line, unless a hazard or another racer blocks it.
    if(curve)score+=Math.sign(curve)*x*skill*.55
    if(!x&&split(c.d+16)>0)score-=3
    const to=b=>Math.abs(x+Math.sign(x)*split(b.d)-b.x)
    for(const b of danger)if(to(b)<(b.w??1.55)+1.55)score-=(b.solid===false?.5:14)*(ahead(b)<16?1:.62)
    for(const b of traffic)if(to(b)<2.75)score-=5
    for(const b of this.items)if(!b.wait&&ahead(b)>0&&ahead(b)<sight&&to(b)<1.55&&c.items.length<capacity)score+=3.6+skill*1.7
    if(score>best){best=score;c.goal=x}
   }
  }
  c.wait-=dt
  if(c.item!==-1){
   const threat=this.shots.some(s=>s.target===c&&Math.abs(gap(s.d,c.d))<23)
   const defense=c.items.findIndex(k=>k===3||k===4)
   if(this.grade>=4&&threat&&!c.shield&&defense>=0)this.use(c,false,defense)
   else if(c.wait<=0){
    const ahead=this.cars.some(a=>a!==c&&a.time==null&&gap(a.d,c.d)>0&&gap(a.d,c.d)<85)
    const near=this.cars.some(a=>a!==c&&a.time==null&&distance(c,a)<11)
    if(this.grade<3||c.item!==3||near||threat||c.items.length===capacity)this.use(c,c.item===1&&!ahead)
   }
  }
  return clamp((c.goal-lane)*.85,-1,1)
 }
 throttle(c,dt,braking,pace,gas){
  if(c.charge>0){
   c.charge=Math.max(0,c.charge-dt)
   c.v*=Math.exp(-dt*.92)
   if(c.charge===0){
    c.boost=2.25;c.burst=.32;c.v=c.boostDir*nitroSpeed*pace
    this.effect('launch',c,.32)
    this.audio('boost',c)
   }
   return
  }
  const slope=c.air?0:this.track.gradeAt(c.d,c.x)*Math.cos(c.yaw)
  const limit=c.glue?8:c.slip?16:topSpeed-9*slope
  const target=braking?-10:c.boost?nitroSpeed*c.boostDir:gas?limit:0
  const rate=braking?44:c.boost||c.v<0?40:gas?21-14*slope:12+12*slope*Math.sign(c.v)
  c.v+=clamp(target*pace-c.v,-dt*rate,dt*rate)
 }
 driveBot(c,dt,steering){
  const {place,split}=this.track
  const slip=clamp(c.slip/.65,0,1),kick=clamp(c.kick/.85,0,1)
  const turn=(c.deflect?c.slide*9:steering*(8.6+this.grade))*(1-.5*kick)*(c.stun?.52:1)
  c.vx=approach(c.vx,turn+slip*c.skid*Math.sin(c.slip*5)*3.7,slip?2:13,dt)
  c.x+=c.vx*dt
  const bend=(split(c.d+.5)-split(c.d-.5))*c.branch*(1+(c.forkBias||0)/6)
  const yaw=kick?c.hitAngle*(.5-.5*Math.cos(Math.PI*kick)):-c.vx*(.018+.028*slip)
  c.yaw=approach(c.yaw,yaw-Math.atan(bend),slip?4.2:16,dt)
  const ds=c.v*dt/Math.hypot(1,this.track.gradeAt(c.d,c.x))
  c.travel+=ds*Math.hypot(1,bend)
  advance(c,c.d+ds/Math.max(.32,place(c.d,c.x).metric))
 }
 drivePlayer(c,dt,steering){
  const {place}=this.track
  const start=place(c.d,c.x)
  if(c.steerSign!==Math.sign(steering))c.steerTime=0
  c.steerSign=Math.sign(steering)
  c.steerTime+=dt
  const speed=Math.min(1,Math.abs(c.v)/7)
  const grip=(c.kick?.6:c.slip?.48:1)*(c.stun?.42:1)
  const turn=steering*(.58+.78*clamp(c.steerTime/.28,0,1))*speed*grip*Math.sign(c.v)
  c.wheel=steering
  // Integrate in world coordinates. Neither a curve nor a fork rotates a player's car.
  const yaw=start.yaw+c.yaw-turn*dt
  const ds=c.v*dt/Math.hypot(1,this.track.gradeAt(c.d,c.x)*Math.cos(c.yaw))
  const drift=c.side+(c.slip?Math.sin(c.slip*5)*c.skid*5:0)
  const x=start.x-Math.sin(yaw)*ds+start.cos*drift*dt
  const z=start.z-Math.cos(yaw)*ds+start.sin*drift*dt
  c.side=approach(c.side,0,c.slip?1.5:7,dt)
  // Project back onto the same local section for ranking and collision checks.
  let p=start
  for(let i=0;i<3;i++){
   const along=(x-p.x)*p.sin-(z-p.z)*p.cos
   if(Math.abs(along)<1e-8)break
   c.d+=along/Math.max(.25,p.metric)
   p=place(c.d,c.x)
  }
  c.x+=(x-p.x)*p.cos+(z-p.z)*p.sin
  c.yaw=Math.atan2(Math.sin(yaw-p.yaw),Math.cos(yaw-p.yaw))
  c.vx=-Math.sin(c.yaw)*c.v+drift
  c.branch=Math.sign(c.x)||c.branch
  c.travel+=ds
 }
 drive(c,dt,input){
  const {split}=this.track
  for(const key of ['stun','recover','boost','burst','deflect','shield','kick','slip','landed','glue'])c[key]=Math.max(0,c[key]-dt)
  if(c.fall){
   c.fall=Math.max(0,c.fall-dt)
   if(!c.fall){
    const sign=Math.sign(c.x)||1
    const lanes=[4,7,1,-4,-7,-1].map(x=>sign*Math.sign(x)*(split(c.d)+Math.abs(x)))
    c.x=lanes.find(x=>![...this.props,...this.traps,...this.cars].some(o=>o!==c&&o.time==null&&
     Math.abs(this.track.gap(c.d,o.d))<5&&Math.abs(o.x-x)<(o.w||1.25)+1.5))??lanes[0]
    c.v=c.ai?9:0;c.vx=0;c.yaw=0;c.landed=.25;c.avoid=0
    c.branch=Math.sign(c.x);c.paint=1-c.damage
   }
   return
  }
  if(c.ai&&!this.practice){
   c.stuck=c.v<2?c.stuck+dt:0
   if(c.stuck>1.4){c.stuck=0;this.resetCar(c);return}
  }
  const steering=c.ai?this.bot(c,dt):input.turn||0
  const pace=c.ai&&!this.practice?[0,.59,.73,.85,.946,1][this.grade]+.014*Math.sin(c.ai*2+this.clock*.57):1
  this.throttle(c,dt,!c.ai&&input.brake,pace,c.ai||input.gas)
  const prev=c.d
  if(c.ai)this.driveBot(c,dt,steering)
  else this.drivePlayer(c,dt,steering)
  if(this.track.open&&c.d< -14){c.d=-14;c.v=0}
  c.air=0;c.pitch=0
  for(const center of this.rampsAt(c)){
   const a=c.d-center
   if(a>=-10&&a<11){
    c.air=a<-4?(a+10)*.32:1.92+(a+4)*.47-.039866667*(a+4)**2
    c.pitch=a<-4?.307:Math.atan(.47-.0797333*(a+4))
    if(prev<center-4&&a>=-4){c.jumps++;this.audio('boost',c,.69,1.2)}
   }
   if(prev<center+11&&a>=11){
    this.audio('paper',c,1,.72);c.landed=.25;this.effect('hit',c,.28)
   }
  }
  if(!c.recover)c.damage=Math.max(0,c.damage-dt*.095)
  c.paint=Math.min(1-c.damage,this.clock*2.85)
 }
 interact(c){
  const {gap,onDesk}=this.track
  if(c.fall||c.time!=null)return
  if(c.air===0){
   if(c.slip&&this.clock>=(c.nextMark||0)&&Math.abs(c.v)>3){
    this.effect('skid',c,1.45);c.nextMark=this.clock+.06
   }
   // Ground-level tracks have kerbs. Only the desk edges and fork gaps drop away.
   const limit=deck+this.track.split(c.d)
   if(this.track.id!=='notebook'&&Math.abs(c.x)>limit){
    const s=Math.sign(c.x)
    c.x=s*(limit-.3)
    c.side=-s*3
    if(!c.recover){
     this.hit(c,'bump',Math.abs(c.vx))
     c.v*=.78
    }
    c.yaw*=.72
   }else if(!onDesk(c.d,c.x)){
    this.resetCar(c)
    return
   }
   if(!this.practice)for(const o of this.props){
    if(!o.solid&&this.clock-o.knocked>=4&&contact(c,o)){
     o.knocked=this.clock;o.side=Math.sign(o.x-c.x)||1;o.dir=Math.sign(c.v)||1
     this.audio('paper',c,.85,1.18)
     this.effect('hit',o,.23)
    }
   }
   if(!this.practice)for(const trap of this.traps){
    if(Math.abs(gap(c.d,trap.d))>2.1||Math.abs(c.x-trap.x)>trap.w+.84){
     trap.cooldown.delete(c);continue
    }
    if(c.shield||trap.cooldown.has(c))continue
    trap.cooldown.set(c,true)
    c.boost=0;c.charge=0
    if(['glue','mud','syrup','foam'].includes(trap.type)){
     c.v*=.36;c.glue=trap.type==='mud'?1.4:1.85;this.audio('ink',c)
    }else if(['water','oil','inkspot'].includes(trap.type)){
     this.hit(c,'ink');c.slip=trap.type==='water'?1.15:2
    }else if(trap.type==='mat'||trap.type==='logstrip'){
     c.v*=.48;c.landed=.65;this.audio('paper',c)
    }else{
     c.v*=.22;c.stun=trap.type==='static'?.85:.42;this.hit(c,'bump',18)
    }
    this.effect('hit',c,.36)
    c.notice={text:trap.type,until:this.clock+1.15}
   }
   for(const b of this.spills){
    if(!c.shield&&b.victims.size<2&&!b.victims.has(c)&&Math.abs(gap(c.d,b.d))<1.68&&Math.abs(c.x-b.x)<2.02){
     b.victims.add(c);this.hit(c,'ink')
     if(b.victims.size===2)this.effect('dry',b,.48)
    }
   }
  }
  if(!(this.practice&&c.ai)&&c.items.length<capacity&&!c.stun)for(const b of this.items){
   if(!b.wait&&Math.abs(gap(c.d,b.d))<1.42&&Math.abs(c.x-b.x)<1.72){
    c.items.push(b.kind);c.wait=(.75+Math.random()*.94)*(c.ai?1.32-this.grade*.18:1);b.wait=3
    this.audio('pickup',c,.88);this.effect('pick',c,.36);break
   }
  }
 }
 resolveObstacle(c,o){
  const collision=contact(c,o)
  if(!collision)return false
  const {depth,na:n}=collision
  const force=Math.max(0,-c.vx*n.right-(c.ai?c.v:c.v*Math.cos(c.yaw))*n.forward)
  // The obstacle has infinite mass. Only the velocity into its surface is lost.
  push(c,n,depth+.007,force*1.08)
  if(force>=6.5&&!c.recover){
   this.hit(c,'bump',force)
   c.boost=0;c.burst=0
  }
  if(c.ai&&Math.abs(n.forward)>.58){
   // Nudge an auto-accelerating car off a flat face so it cannot get pinned.
   if(!c.deflect)c.slide=Math.sign(c.x-o.x)||Math.sign(-o.x)||1
   c.deflect=.18
   c.avoid=0
  }
  return true
 }
 separate(){
  const {gap}=this.track
  const walls=this.practice?[]:this.props.filter(o=>o.solid&&this.cars.some(c=>Math.abs(gap(c.d,o.d))<23))
  // Only a pile-up against a fixed barrier needs repeated passes.
  for(let pass=0;pass<56;pass++){
   let touching=false
   for(let i=0;i<this.cars.length;i++)for(let j=i+1;j<this.cars.length;j++){
    const a=this.cars[i],b=this.cars[j],collision=contact(a,b)
    if(!collision)continue
    touching=true
    const {depth,na,nb}=collision
    const closing=Math.max(0,b.vx*nb.right+b.v*Math.cos(b.yaw)*nb.forward-a.vx*na.right-a.v*Math.cos(a.yaw)*na.forward)
    const wa=a.shield?.25:a.boost?.64:1,wb=b.shield?.25:b.boost?.64:1
    const amount=(depth+.003)/(wa+wb),impulse=closing*1.18/(wa+wb)
    push(a,na,amount*wa,impulse*wa)
    push(b,nb,-amount*wb,-impulse*wb)
    if(closing>=6.5){
     this.hit(a,'bump',closing)
     this.hit(b,'bump',closing)
    }
   }
   for(const o of walls)for(const c of this.cars){
    if(this.resolveObstacle(c,o))touching=true
   }
   if(!touching)break
  }
 }
 projectiles(dt){
  const {gap}=this.track
  const waves=this.effects.filter(e=>e.type==='pulse')
  for(const e of waves){
   const radius=12*Math.min(1,e.t/.44)
   for(const c of this.cars)if(!e.touched.has(c)&&distance(c,e)<=radius+1){
    e.touched.add(c);this.hit(c,'pulse',0,Math.sign(c.x-e.x))
   }
  }
  for(const b of this.shots){
   b.age+=dt
   const target=b.target
   if(target?.time!=null||target?.fall)b.target=null
   const t=b.target
   if(t)b.dir= Math.abs(gap(t.d,b.d))<.6?b.dir:Math.sign(gap(t.d,b.d))
   const step=b.dir*dt*64
   if(b.age>(b.nextSmoke||0)&&this.players.some(p=>Math.abs(gap(b.d,p.d))<70)){
    this.effect('smoke',b,.34)
    b.nextSmoke=b.age+.044
   }
   const move=t?clamp(gap(t.d,b.d),-Math.abs(step),Math.abs(step)):step
   const before=b.x
   advance(b,b.d+move)
   if(t)b.x+=clamp(t.x-b.x,-dt*31,dt*31)
   b.angle=Math.atan2(before-b.x,step)
   b.w=.28;b.h=.94;b.yaw=b.angle;b.air=t?.air||0
  }
  const intercepted=new Set()
  for(let i=0;i<this.shots.length;i++)for(let j=i+1;j<this.shots.length;j++){
   const a=this.shots[i],b=this.shots[j]
   if(!intercepted.has(a)&&!intercepted.has(b)&&contact(a,b)){
    intercepted.add(a);intercepted.add(b)
   }
  }
  this.shots=this.shots.filter(b=>{
   const t=b.target
   const blocked=waves.some(e=>e.owner!==b.owner&&distance(b,e)<=12*Math.min(1,e.t/.44)+.7)||
    intercepted.has(b)||(!this.practice&&this.props.some(o=>o.solid&&contact(b,o)))
   const victim=this.cars.find(c=>c!==b.owner&&c.time==null&&!c.fall&&
    (c.shield?worldDistance(b,c)<2.7:contact(b,c)))
   const hit=victim||(t&&distance(b,t)<1.53?t:null)
   if(blocked||b.age>=5-1e-9||hit){
    if(!blocked&&hit&&b.age<5-1e-9)this.hit(hit,'rocket',21,Math.sign(hit.x-b.x)||b.dir)
    this.effect('blast',b,.56);this.audio('crash',b,.76,1.29)
    return false
   }
   return true
  })
 }
 closeRace(){
  // Freeze the ranking before marking any additional drivers as finished.
  const order=this.active.sort((a,b)=>b.progress-a.progress)
  const offset=this.mode==='classic'?this.cars.length-order.length:0
  order.forEach((c,i)=>{
   c.rank=i+1+offset;c.time=this.clock
   c.dnf=this.mode==='classic'
  })
  this.place=this.me.rank
 }
 adjudicate(dt){
  const {lap,total}=this.track
  if(this.mode==='classic'){
   const finished=this.cars.length-this.active.length
   const line=this.active.filter(c=>!c.fall&&c.d>=total)
   for(const c of line){
    c.time=this.clock-clamp((c.d-total)/Math.max(c.v,1),0,dt)
    c.d=total
   }
   line.sort((a,b)=>a.time-b.time).forEach((c,i)=>c.rank=finished+i+1)
   if(this.players.every(c=>c.rank))this.place=this.me.rank
   return
  }
  const active=this.active.sort((a,b)=>b.progress-a.progress)
  // Beyond the hall finish gate, knockout racers start the next run with
  // their lead intact. The two ends never share collision/rocket coordinates.
  if(this.track.open)for(const c of active)if(c.d>=lap){
   c.d-=lap;c.passes++
  }
  if(active.length>1&&(this.nextCut===null?active[0].progress>=lap:this.clock+1e-9>=this.nextCut)){
   this.nextCut=(this.nextCut??this.clock)+cutInterval
   const last=active.pop()
   last.time=this.clock;last.rank=active.length+1;last.out=true
   this.shots=this.shots.filter(s=>s.owner!==last)
   for(const p of this.players)if(!p.out)p.notice={text:'cut',left:active.length,until:this.clock+2.1}
   if(active.length===1||this.players.every(c=>c.out))this.closeRace()
  }
 }
 step(dt,input={},input2={}){
  if(this.place)return
  this.clock+=dt
  for(const e of this.effects)e.t+=dt
  this.effects=this.effects.filter(e=>e.t<e.duration)
  for(const b of this.items)b.wait=b.wait<=dt+1e-9?0:b.wait-dt
  for(const c of this.cars)if(c.time==null)this.drive(c,dt,c.player===2?input2:input)
  this.projectiles(dt)
  this.separate()
  for(const c of this.cars)this.interact(c)
  this.spills=this.spills.filter(b=>b.victims.size<2&&this.clock-b.born<60)
  if(!this.practice)this.adjudicate(dt)
 }
}
