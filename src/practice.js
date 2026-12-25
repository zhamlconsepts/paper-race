import {Race} from './race.js'

// Practice uses a separate simulation. No practice time, equipment or damage
// carries over into the timed race.
export class Practice extends Race{
 constructor(...args){
  super(...args)
  this.practice=true
  this.lesson=0
  this.cars.length=2
  this.rival=this.cars[1]
  this.rival.d=-16
  this.items=[{x:0,d:15,kind:0,wait:Infinity}]
 }
 positionToken(){
  const {split}=this.track
  const c=this.me,b=this.items[0]
  b.wait=0
  b.d=c.d+12
  const aim=c.x-12*Math.sin(c.yaw)
  b.x=(Math.sign(aim)||1)*Math.max(split(b.d)+.4,Math.min(9+split(b.d),Math.abs(aim)))
 }
 bot(c){
  // Keep a target behind the learner, in a different lane.
  const {gap,split}=this.track
  const back=gap(this.me.d,c.d)
  if(back<8||back>26)c.d=this.me.d-17
  c.v=this.me.v
  const lane=(Math.sign(c.x)||-1)*(split(c.d)+4)
  return Math.max(-1,Math.min(1,lane-c.x))
 }
 next(){
  this.lesson++
  if(this.lesson===2)this.positionToken()
  if(this.lesson===3)this.items[0].wait=Infinity
  if(this.lesson===4)this.me.items=[1,2,3]
  if(this.lesson===6){
   this.rival.item=1
   super.use(this.rival)
  }
  if(this.lesson===7)this.me.items=[4]
  if(this.lesson===8)this.completed=this.clock
 }
 use(c=this.me,backwards=false,slot=c.selected){
  if(c!==this.me||this.lesson<3||this.lesson>7||slot!==0)return false
  if(this.lesson===3&&backwards||this.lesson===4&&!backwards)return false
  if(!super.use(c,backwards,slot))return false
  this.next()
  return true
 }
 step(dt,input){
  const {gap}=this.track
  super.step(dt,input)
  const c=this.me,b=this.items[0]
  if(c.fall)return
  if(this.lesson===0&&input.turn&&Math.abs(c.vx)>.18)this.next()
  else if(this.lesson===1&&input.brake&&c.v<13)this.next()
  else if(this.lesson===2){
   if(c.item===0)this.next()
   else if(gap(b.d,c.d)<-2||gap(b.d,c.d)>16||b.wait)this.positionToken()
  }
 }
}
