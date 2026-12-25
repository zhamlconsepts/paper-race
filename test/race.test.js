import test from 'node:test'
import assert from 'node:assert/strict'
import {follow} from '../src/camera.js'
import {Race,topSpeed,nitroSpeed,lap,total,place,ramps,contact,split} from '../src/race.js'
import {Practice} from '../src/practice.js'
import {deck,edge,courses} from '../src/track.js'

const dt=1/90
const coast={turn:0,brake:false}
const gas={gas:true}
function sample(id=0,count=1){
 const race=new Race(id,id,()=>{})
 race.cars.length=count
 return race
}
function advance(r,n,input=coast){
 for(let i=0;i<n;i++)r.step(dt,input)
}
test('six unique models share steering, top speed and acceleration',()=>{
 const trace=[]
 for(let i=0;i<6;i++){
  const race=sample(i)
  advance(race,17,{turn:-1,gas:true})
  advance(race,149,gas)
  trace.push([race.me.x,race.me.d,race.me.v])
 }
 assert.equal(topSpeed,32)
 assert.equal(trace[0][2],topSpeed)
 for(let row of trace)assert.deepEqual(row,trace[0])
})
test('all three circuits close and both jumps occur once, in order',()=>{
 for(let d of [0,109,318,400]){
  const p=place(d),q=place(d+lap)
  assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<1e-8)
 }
 const r=sample()
 let crossed=0
 r.props=[];r.traps=[];r.me.x=7
 for(let frame=0;!r.place&&frame<20000;frame++){
  // Deliberately steer through the wide stadium bends with taps.
  const c=r.me,turn=c.yaw-(c.x-7)*.1
  advance(r,1,{gas:true,turn:Math.abs(turn)>.01?Math.sign(turn):0})
  assert.ok(!c.fall)
  if(r.me.jumps>crossed){
   assert.ok(Math.abs(r.me.d-ramps[crossed]+4)<.5)
   assert.equal(r.round,crossed+2)
   crossed++
  }
 }
 assert.equal(crossed,2)
 assert.equal(r.place,1)
 assert.equal(r.round,3)
 assert.equal(r.me.d,total)
})
test('automated opponents race to the line and the player receives the correct position',()=>{
 const r=sample(5,6)
 assert.equal(new Set(r.cars.map(c=>c.model)).size,6)
 advance(r,26000)
 assert.ok(r.cars.slice(1).every(c=>c.time>0))
 assert.equal(r.me.time,null)
 for(const at of [...ramps,total]){
  Object.assign(r.me,{d:at-10,x:0,v:22,yaw:0})
  advance(r,60,gas)
 }
 assert.ok(r.me.time>0)
 assert.equal(r.rank,1+r.cars.filter(c=>c.time&&c.time<r.me.time).length)
 assert.equal(r.me.jumps,2)
})
test('nitro pickup is used once and exceeds the common top speed',()=>{
 const r=sample()
 r.me.x=r.items[0].x
 advance(r,190,gas)
 assert.equal(r.me.item,0)
 r.use()
 assert.equal(r.me.item,-1)
 advance(r,35)
 assert.ok(r.me.v>topSpeed)
})
test('ink loses grip, counts distinct cars once and dries after the second',()=>{
 const r=sample(0,3)
 r.me.item=2;r.me.d=17
 r.use()
 const stain=r.spills[0],a=r.cars[1],b=r.cars[2]
 Object.assign(a,{x:0,d:stain.d,v:22,paint:1})
 r.interact(a);r.interact(a)
 assert.equal(stain.victims.size,1)
 assert.equal(a.paint,1)
 assert.ok(a.slip>1&&a.v<22&&a.v>10)
 Object.assign(b,{x:0,d:stain.d+lap,v:22})
 r.interact(b)
 advance(r,1)
 assert.equal(r.spills.length,0)
 assert.ok(b.slip>1)
})
test('paper rocket homes in on the closest opponent ahead',()=>{
 const r=sample(0,3)
 r.me.item=1
 r.cars[1].d=13;r.cars[2].d=8
 r.use()
 assert.equal(r.shots[0].target,r.cars[2])
 advance(r,15)
 assert.equal(r.shots.length,0)
 assert.ok(r.cars[2].stun>0)
})
test('shockwave only affects rivals within its radius',()=>{
 const r=sample(0,3)
 r.me.item=3;r.cars[1].d=lap-2;r.cars[2].d=lap+24
 r.use()
 advance(r,19)
 assert.ok(r.cars[1].stun>0)
 assert.equal(r.cars[2].stun,0)
 assert.equal(r.me.stun,0)
})
test('boost transfers momentum without passing through the other car',()=>{
 const r=sample(0,2),[a,b]=r.cars
 Object.assign(a,{d:10,x:0,v:33,boost:2,paint:1})
 Object.assign(b,{d:13.7,x:0,v:11,paint:1})
 r.separate()
 assert.equal(contact(a,b),null)
 assert.ok(b.v>11&&a.v<33&&a.d<b.d)
 assert.ok(b.paint<1&&b.paint>=.45)
})
test('a small nudge pushes sideways without washing out or braking',()=>{
 const r=sample(0,2),[a,b]=r.cars
 Object.assign(a,{x:0,vx:2,v:22,paint:1})
 Object.assign(b,{x:2,v:22,paint:1})
 r.separate()
 assert.equal(contact(a,b),null)
 assert.ok(b.x>2&&b.vx>0)
 assert.equal(b.paint,1)
 assert.equal(a.v,22)
})
test('three cars resolve a pileup on the inside of a bend',()=>{
 const r=sample(5,3)
 r.cars.forEach((c,i)=>Object.assign(c,{d:129+i*2.6,x:4,v:30-i*7,yaw:i*.15}))
 r.separate()
 for(const a of r.cars)for(const b of r.cars)if(a!==b)assert.equal(contact(a,b),null)
})
test('gas is manual and the brake reverses signed wheel travel',()=>{
 const r=sample()
 advance(r,300)
 assert.equal(r.me.d,0)
 assert.equal(r.me.v,0)
 advance(r,170,gas)
 assert.equal(r.me.paint,1)
 assert.equal(r.me.v,topSpeed)
 assert.ok(Math.abs(r.me.travel-r.me.d)<1e-6)
 advance(r,110,{turn:0,brake:true})
 const travel=r.me.travel
 advance(r,20,{turn:0,brake:true})
 assert.ok(r.me.travel<travel)
 advance(r,180)
 assert.equal(r.me.v,0)
})
test('fork choices are manual, and a fall respawns a stopped car',()=>{
 for(const side of [-1,1]){
  const r=sample()
  r.me.x=side*7
  r.me.d=46
  r.props=[]
  advance(r,220,gas)
  assert.ok(split(r.me.d)>5)
  assert.equal(r.me.x,side*7)
  // Stop just beyond the junction, before the straight turns into a bend.
  for(let n=0;n<200&&r.me.d<138;n++)advance(r,1,gas)
  assert.ok(r.me.d>=138&&r.me.d<139)
  assert.equal(split(r.me.d),0)
  assert.ok(Math.abs(r.me.x-side*7)<.01)
  r.me.x=side*(deck-.1)
  advance(r,16,{turn:side,gas:true})
  assert.equal(r.me.fall,0)
  assert.ok(Math.abs(r.me.x)<=deck)
  const desk=new Race(0,0,undefined,{course:4})
  Object.assign(desk.me,{x:side*(deck-.1),v:topSpeed})
  advance(desk,16,{turn:side,gas:true})
  assert.ok(desk.me.fall>0)
  advance(desk,90)
  assert.equal(desk.me.fall,0)
  assert.ok(Math.abs(desk.me.x)<8)
  assert.equal(desk.me.v,0)
 }
 const r=sample()
 Object.assign(r.me,{d:47,v:22})
 advance(r,60,gas)
 assert.ok(r.me.fall>0)
})
test('three items can be selected independently and return to the track at three seconds',()=>{
 const r=sample()
 r.items=[0,1,2,4].map(kind=>({kind,d:0,x:0,wait:0}))
 for(let i=0;i<4;i++)r.interact(r.me)
 assert.deepEqual(r.me.items,[0,1,2])
 assert.equal(r.items[3].wait,0)
 assert.equal(r.items[0].wait,3)
 assert.ok(r.use(r.me,false,1))
 assert.deepEqual(r.me.items,[0,2])
 advance(r,269)
 assert.ok(r.items[0].wait>0)
 advance(r,1)
 assert.equal(r.items[0].wait,0)
})
test('a missed rocket explodes at 5 seconds, including after its target disappears',()=>{
 for(const count of [1,2]){
  const r=sample(0,count)
  if(count===2)r.cars[1].d=20
  r.me.item=1
  r.use()
  if(count===2)r.cars[1].time=1
  advance(r,449)
  assert.equal(r.shots.length,1)
  advance(r,1)
  assert.equal(r.shots.length,0)
  assert.ok(r.effects.some(e=>e.type==='blast'))
 }
})
test('backward shot turns the target about 25 degrees, limiting steering temporarily',()=>{
 const r=sample(0,2)
 const c=r.cars[1]
 c.d=-10
 r.me.item=1;r.use(r.me,true)
 assert.equal(r.shots[0].target,c)
 advance(r,18)
 assert.ok(c.kick>1)
 assert.ok(Math.abs(Math.abs(c.yaw)*180/Math.PI-25)<2)
 advance(r,123)
 assert.equal(c.kick,0)
})
test('an expanding pulse intercepts an incoming rocket',()=>{
 const r=sample(0,2),c=r.cars[1]
 c.d=-16;c.item=1
 r.use(c)
 r.me.item=3;r.use()
 advance(r,31)
 assert.equal(r.shots.length,0)
 assert.equal(r.me.kick,0)
 assert.ok(r.effects.some(e=>e.type==='blast'))
})
test('shield protects from a rocket, a hard hit and ink until it expires',()=>{
 const r=sample()
 r.me.item=4;r.use()
 for(const kind of ['rocket','bump','ink'])r.hit(r.me,kind,24)
 assert.equal(r.me.damage+r.me.slip+r.me.kick,0)
 advance(r,451)
 assert.equal(r.me.shield,0)
 r.hit(r.me,'rocket')
 assert.ok(r.me.kick>0)
})
test('damage depends on impact strength, is bounded, and recovers smoothly',()=>{
 const r=sample(),c=r.me
 advance(r,40)
 r.hit(c,'bump',8)
 const light=c.paint
 assert.ok(light<1&&light>.9)
 c.recover=0;r.hit(c,'bump',45)
 assert.ok(Math.abs(c.paint-.45)<1e-9)
 advance(r,90)
 assert.ok(c.paint>.45&&c.paint<light)
})
test('the slow-motion tutorial waits for the correct actions and never sets a race result',()=>{
 const p=new Practice(2,1)
 advance(p,30,gas)
 assert.equal(p.lesson,0)
 advance(p,20,{turn:-1,gas:true})
 assert.equal(p.lesson,1)
 advance(p,35,{turn:0,brake:true})
 assert.equal(p.lesson,2)
 advance(p,160,gas)
 assert.equal(p.lesson,3)
 assert.ok(p.use(p.me))
 assert.equal(p.use(p.me),false)
 assert.equal(p.lesson,4)
 assert.ok(p.use(p.me,true))
 for(let i=0;i<3;i++)assert.ok(p.use(p.me))
 assert.ok(p.completed)
 assert.equal(p.place,0)
})

test('releasing the steering wheel preserves world heading, even on a curve',()=>{
 const r=sample(),c=r.me
 Object.assign(c,{d:168,v:22})
 advance(r,9,{turn:1,gas:true})
 const heading=place(c.d).yaw+c.yaw
 assert.ok(c.yaw<0)
 advance(r,80,gas)
 assert.ok(Math.abs(place(c.d).yaw+c.yaw-heading)<1e-6)
 advance(r,12,{turn:-1,gas:true})
 assert.ok(place(c.d).yaw+c.yaw>heading)
 assert.ok(Math.abs(c.v-topSpeed)<1)
 assert.equal(c.damage,0)
})
test('cycling inventory wraps without spending a bonus, then uses the selected one',()=>{
 const r=sample()
 r.me.items=[0,1,4]
 r.select(-1)
 assert.equal(r.me.item,4)
 r.select(1)
 assert.equal(r.me.item,0)
 r.select(1)
 assert.deepEqual(r.me.items,[0,1,4])
 assert.ok(r.use(r.me,true))
 assert.equal(r.shots[0].dir,-1)
 assert.deepEqual(r.me.items,[0,4])
 assert.equal(r.me.item,4)
 assert.ok(r.use())
 assert.ok(r.me.shield)
 assert.equal(r.me.selected,0)
 assert.equal(r.me.item,0)
})
test('nitro winds up, releases at normal boost speed and works in both directions',()=>{
 for(const dir of [-1,1]){
  const r=sample(),c=r.me
  c.x=7 // carry the boost through the right branch
  advance(r,160,gas)
  c.item=0
  r.use(c,dir<0)
  advance(r,17)
  assert.ok(c.v<topSpeed&&c.v>19&&c.charge>0&&!c.boost)
  advance(r,5)
  assert.equal(c.v,nitroSpeed*dir)
  assert.ok(c.burst&&c.boost&&r.effects.some(e=>e.type==='launch'))
  advance(r,35)
  assert.equal(c.v,nitroSpeed*dir)
 }
})
test('full throttle reaches racing speed in under 1.6 seconds and covers more ground',()=>{
 const r=sample()
 advance(r,144,gas)
 assert.equal(Math.round(r.me.v*6.4),205)
 assert.equal(Math.round(nitroSpeed*6.4),294)
 assert.ok(r.me.d>26)
})
test('solid objects do not steer the player around them, paper flies away',()=>{
 for(const o of sample().props){
  const r=sample(5)
  const obj=r.props.find(b=>b.d===o.d)
  const c=r.me
  Object.assign(c,{d:o.d-7,x:o.x,v:33,boost:2,branch:Math.sign(o.x)||1})
  for(let i=0;i<43;i++){
   advance(r,1,gas)
   if(o.solid)assert.equal(contact(c,obj),null)
  }
  assert.equal(obj.d,o.d)
  assert.equal(obj.x,o.x)
  assert.equal(Number.isFinite(obj.knocked),!o.solid)
  if(!o.solid)assert.ok(c.d>o.d+3)
  assert.equal(c.deflect,0)
 }
})
test('pickups and barriers have clearance, including around the bends and both forks',()=>{
 const r=sample()
 assert.equal(edge*2,21)
 assert.equal(r.items.length,36)
 const anchors=[...r.items,...r.props]
 for(const [i,a] of anchors.entries()){
  const p=place(a.d,a.x)
  assert.ok(Math.abs(a.x)-split(a.d)+(a.w||1.3)<edge)
  for(const b of anchors.slice(i+1)){
   const q=place(b.d,b.x)
   assert.ok(Math.hypot(q.x-p.x,q.z-p.z)>(a.w||1.3)+(b.w||1.3))
  }
 }
})
test('oil always falls behind, avoids other spills and is retained if there is no space',()=>{
 const r=sample()
 r.me.d=15
 r.me.items=[2,2,2]
 assert.ok(r.use(r.me,true))
 assert.ok(r.use(r.me,false))
 assert.ok(r.spills.every(s=>s.d<r.me.d))
 assert.ok(Math.abs(r.spills[0].d-r.spills[1].d)>4.75)
 assert.equal(r.use(),false)
 assert.equal(r.me.item,2)
})
test('even a shielded car cannot cross a pencil case or be compressed into it by another car',()=>{
 const r=new Race(0,0,undefined,{course:4}),[a,b]=r.cars
 const o=r.props.find(p=>p.type==='case')
 Object.assign(a,{x:o.x,d:o.d-1.8,shield:3,v:22})
 Object.assign(b,{x:o.x,d:a.d-3.1,v:33,boost:2})
 r.separate()
 assert.equal(contact(a,b),null)
 assert.equal(contact(a,o),null)
 assert.equal(contact(b,o),null)
 assert.equal(o.knocked,-Infinity)
})
test('rockets cannot stack at the muzzle or pass through each other',()=>{
 const r=sample(0,2),[a,b]=r.cars
 a.items=[1,1]
 b.item=1;b.d=24;b.x=0
 assert.ok(r.use(a))
 assert.equal(r.use(a),false)
 assert.equal(a.item,1)
 assert.ok(r.use(b,true))
 r.bot=()=>0
 advance(r,20)
 assert.equal(r.shots.length,0)
 assert.equal(a.kick+b.kick,0)
})

test('twelve distinct layouts have continuous hills, clear triplets and local hazards',()=>{
 assert.equal(courses.length,12)
 assert.equal(new Set(courses.map(t=>t.lap)).size,12)
 assert.equal(new Set(courses.map(t=>t.obstacles.map(o=>o.type).join())).size,12)
 for(const track of courses){
  const {lap,place,split,gap,pickups,traps,obstacles}=track
  assert.ok(lap>1300)
  let low=0,high=0
  for(let d=0;d<lap;d++){
   const p=place(d),q=place(d+1)
   assert.ok(Math.abs(Math.hypot(q.x-p.x,q.z-p.z)-1)<.001,track.id)
   assert.ok(Math.abs(q.y-p.y)<.35)
   low=Math.min(low,p.y);high=Math.max(high,p.y)
  }
  assert.ok(low< -1&&high>1)
  assert.equal(track.open,Math.hypot(place(0).x-place(lap).x,place(0).z-place(lap).z)>1)
  for(const ramp of track.ramps)for(let s=-10;s<=11;s++){
   assert.equal(place(ramp+s).y,0)
   assert.equal(place(ramp+s).curve,0)
  }
  assert.ok(pickups.length>=36)
  assert.equal(new Set(pickups.map(o=>o.kind)).size,5)
  const rows=Object.groupBy(pickups,p=>p.d)
  for(const row of Object.values(rows)){
   assert.equal(row.length,3)
   assert.equal(new Set(row.map(b=>b.kind)).size,3)
   assert.ok(row[0].x<0&&row[1].x===0&&row[2].x>0)
   assert.ok(row.every(b=>track.onDesk(b.d,b.x)))
   for(const o of [...obstacles,...traps])assert.ok(Math.abs(gap(row[0].d,o.d))>=12)
  }
  assert.equal(new Set(traps.map(o=>o.type)).size,2)
  const all=[...pickups,...traps,...obstacles]
  for(const [i,a] of all.entries()){
   assert.ok(Math.abs(a.x)-split(a.d)+(a.w||1.3)<edge)
   const p=place(a.d,a.x)
   for(const b of all.slice(i+1)){
    const q=place(b.d,b.x)
    assert.ok(Math.hypot(q.x-p.x,q.z-p.z)>(a.w||1.3)+(b.w||1.3))
   }
  }
 }
})
test('traps slow each car only once per crossing and respect shields',()=>{
 for(const [course] of courses.entries()){
 const r=new Race(0,0,undefined,{course}),c=r.me
 for(const trap of r.traps){
  Object.assign(c,{x:trap.x,d:trap.d,v:22,shield:1})
  r.interact(c)
  assert.equal(c.v,22)
  c.shield=0
  r.interact(c)
  const speed=c.v
  assert.ok(speed<16,trap.type)
  r.interact(c)
  assert.equal(c.v,speed)
  c.d+=10;r.interact(c)
  c.d=trap.d;c.v=22;r.interact(c)
  assert.equal(c.v,speed)
 }
 }
})
const second={model:0,skin:0}
test('two drivers have independent inputs, bonus slots and finishing times',()=>{
 const r=new Race(0,0,undefined,{second,course:3})
 const [a,b]=r.players
 assert.equal(r.cars.filter(c=>c.ai).length,4)
 assert.equal(a.ai+b.ai,0)
 for(let i=0;i<90;i++)r.step(dt,gas,{})
 assert.equal(b.v,0)
 assert.ok(a.v>10)
 a.items=[1,2];b.items=[3,4]
 r.select(1,b);r.use(b)
 assert.equal(b.shield,5)
 assert.deepEqual(a.items,[1,2])
 r.step(dt,{turn:-1,gas:true},{turn:1,gas:true})
 assert.ok(a.yaw>0&&b.yaw<0)
 a.d=r.track.total-.05
 r.step(dt,gas,{})
 assert.equal(a.rank,1)
 assert.equal(r.place,0)
 assert.equal(r.use(a),false)
 Object.assign(b,{d:r.track.total-.05,v:20})
 r.step(dt,{},gas)
 assert.equal(b.rank,2)
 assert.equal(r.place,1)
 assert.ok(a.time<b.time)
})
test('one-lap hall and gym have correct finishes and separate corridor endpoints',()=>{
 for(const course of [6,8]){
  const r=new Race(1,2,undefined,{course,second})
  const {lap,open,total,gap}=r.track
  assert.equal(total,lap)
  assert.equal(gap(lap,0),open?lap:0)
  r.me.d=lap-.02;r.me.v=22
  r.step(dt,gas)
  assert.equal(r.round,1)
  assert.equal(r.me.rank,1)
  assert.equal(r.place,0)
  r.closeRace()
  assert.equal(r.players[1].dnf,true)
  assert.equal(r.place,1)
 }
})
test('knockout removes one racer after the first lap, then every 15 seconds',()=>{
 const r=new Race(0,0,undefined,{mode:'eliminate',second})
 const [a,b]=r.players
 a.d=-10;b.d=lap+.1
 r.step(dt)
 assert.equal(a.out,true)
 assert.equal(a.rank,6)
 assert.equal(r.place,0)
 assert.equal(r.active.length,5)
 b.d=lap-5;r.step(dt)
 b.d=lap+3;r.step(dt)
 assert.equal(r.active.length,5)
 for(let i=2;i<=5;i++){
  b.d=lap*4+.1
  r.clock=r.nextCut-.01
  r.adjudicate(dt)
  assert.equal(r.cars.filter(c=>c.out).length,i-1)
  r.clock+=.01
  r.adjudicate(dt)
  assert.equal(r.cars.filter(c=>c.out).length,i)
  assert.ok(Math.abs(r.nextCut-dt-15*i)<1e-7)
 }
 assert.equal(b.rank,1)
 assert.equal(r.place,6)
 assert.equal(new Set(r.cars.map(c=>c.rank)).size,6)
})
test('knockout ends as soon as the last human loses',()=>{
 const r=new Race(1,1,undefined,{mode:'eliminate'})
 r.me.d=-20;r.cars[2].d=lap
 r.step(dt)
 assert.equal(r.place,6)
 assert.ok(r.me.out)
})
test('each grade increases bot pace and top grades defend against incoming rockets',()=>{
 let previous=0
 for(let grade=1;grade<=5;grade++){
  const r=new Race(0,0,undefined,{grade})
  const bot=r.cars[1]
  r.cars.length=2
  advance(r,175)
  assert.ok(bot.v>previous)
  previous=bot.v
  bot.item=4;bot.wait=3
  r.shots.push({target:bot,d:bot.d-16})
  r.bot(bot,dt)
  assert.equal(bot.shield>0,grade>=4)
 }
})

test('a steering tap is gentle, while held inputs can still take tight curves',()=>{
 for(const side of [-1,1]){
  const r=sample(),c=r.me
  c.v=topSpeed
  advance(r,9,{gas:true,turn:side})
  assert.ok(-side*c.yaw>.055&&-side*c.yaw<.08)
  advance(r,20,{gas:true,turn:side})
  const yaw=c.yaw
  advance(r,9,{gas:true,turn:side})
  assert.ok(Math.abs((c.yaw-yaw)*10+side*1.36)<.001)
 }
})
test('the chase view damps yaw across ±π, keeps the car centred and switches rear view instantly',()=>{
 const c=sample().me
 c.yaw=Math.PI-.06
 follow(c,1.77,1,1/60)
 c.yaw=-Math.PI+.06
 const cam=follow(c,1.77,1,1/60)
 assert.ok(cam.yaw<c.yaw&&cam.yaw>c.yaw-.12)
 const rear=()=>follow(c,1.77,1,1/60)
 c.rear=true
 assert.ok(Math.abs(rear().yaw-c.yaw-Math.PI)<1e-8)
 c.rear=false
 assert.equal(rear().yaw,c.yaw)
 for(const track of courses){
  c.track=track;c.yaw=0;c.v=topSpeed
  for(let d=0;d<track.lap;d+=1){
   c.d=d
   const p=track.place(d),view=follow(c,.9,1,.04)
   const dx=view.x-p.x,dz=view.z-p.z
   assert.ok(Math.abs(dx*Math.cos(view.yaw)-dz*Math.sin(view.yaw))<1e-6)
   assert.ok(view.y>p.y+1.3&&view.y<p.y+8.5)
   assert.ok(Math.abs(Math.sin(view.yaw-p.yaw))<=.18)
   assert.ok(view.y>track.elevation(d-10)+1.6)
  }
 }
})
test('uphills and descents affect acceleration and cruising speed',()=>{
 const r=new Race(0,0,undefined,{course:10}),c=r.me
 const speeds=[]
 for(const sign of [-1,1]){
  c.d=0
  while(c.d<r.track.lap&&r.track.gradeAt(c.d)*sign<.18)c.d++
  c.v=topSpeed
  r.throttle(c,.25,false,1,true)
  speeds.push(c.v)
 }
 assert.ok(speeds[0]>topSpeed&&speeds[1]<topSpeed)
})
test('a knockout run through the corridor keeps the lead and changes rank only at the deadline',()=>{
 const r=new Race(0,0,undefined,{course:6,mode:'eliminate'})
 const {lap}=r.track
 r.me.d=lap+.25
 r.cars[1].d=lap-4
 r.adjudicate(dt)
 assert.equal(r.me.d,.25)
 assert.equal(r.me.progress,lap+.25)
 assert.equal(r.rank,1)
 assert.equal(r.nextCut,15)
 assert.equal(r.active.length,5)
 r.cars[1].d=lap+.1
 advance(r,1349)
 assert.equal(r.active.length,5)
 advance(r,1)
 assert.equal(r.active.length,4)
 assert.equal(r.nextCut,30)
})
test('finish ranks stay unique as the timer runs without another lap',()=>{
 const r=new Race(0,0,undefined,{mode:'eliminate'})
 r.me.d=lap+.01
 r.step(dt)
 assert.equal(r.active.length,5)
 for(let i=0;i<4;i++){
  r.clock=r.nextCut
  r.adjudicate(dt)
 }
 assert.equal(r.place,1)
 assert.deepEqual(r.cars.map(c=>c.rank).sort(),[1,2,3,4,5,6])
 assert.ok(Math.abs(r.clock-60-dt)<1e-7)
})
