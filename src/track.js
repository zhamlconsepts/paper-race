export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const edge=10.5,deck=edge+3.8,forkLength=88

// Closed circuits mirror a half lap. The hall has its own start and finish.
const layouts=[
 {id:'stadium',color:'#1372ca',paper:'#c95842',cut:143,start:28,hill:4,forks:true,
  half:[[-145,-256],[145,-256]],props:['hurdle','cone','football'],hazards:['tacks','water']},
 {id:'street',color:'#006c90',paper:'#414b60',cut:52,start:18,hill:8,
  half:[[-182,-169],[-70,-258],[70,-258],[182,-169]],props:['barrier','tyre','cone'],hazards:['oil','tacks']},
 {id:'yard',color:'#ce5218',paper:'#d4ad89',cut:33,start:14,hill:3,
  half:[[-166,-254],[-58,-254],[-58,-181],[54,-181],[54,-108],[166,-108]],props:['bench','planter','football'],hazards:['mud','water']},
 {id:'garden',color:'#008268',paper:'#e5bc73',cut:53,start:22,hill:10,forks:true,
  half:[[-190,-203],[-76,-203],[0,-100],[76,-203],[190,-203]],props:['log','planter','apple'],hazards:['water','mud']},
 {id:'notebook',color:'#ca285a',paper:'#fff0ec',cut:33,start:30,hill:2.5,forks:true,
  half:[[-139,-179],[-22,-179],[-38,-62],[37,-62],[58,-149],[139,-149]],props:['case','eraser','ball'],hazards:['tacks','glue']},
 {id:'library',color:'#834029',paper:'#8b3941',cut:37,start:22,hill:2.5,
  half:[[-216,-228],[-128,-228],[-128,-83],[-41,-83],[-41,-189],[45,-189],[45,-65],[131,-65],[131,-185],[216,-185]],props:['books','book','ball'],hazards:['inkspot','glue']},
 {id:'hall',color:'#3455ad',paper:'#b8d6e1',cut:64,hill:3,laps:1,
  path:[[-118,500],[-118,310],[118,310],[118,100],[-118,100],[-118,-105],[118,-105],[118,-308],[-118,-308],[-118,-500]],
  props:['locker','bin','ball'],hazards:['water','glue']},
 {id:'cafe',color:'#c3394a',paper:'#f4d9b4',cut:43,start:0,hill:2,
  half:[[-198,-182],[-35,-182],[54,-92],[198,-92]],props:['tray','juice','apple'],hazards:['syrup','water']},
 {id:'gym',color:'#ad5613',paper:'#e7a759',cut:175,start:32,hill:1.8,laps:1,
  half:[[-176,-326],[176,-326]],props:['hurdle','tyre','basketball'],hazards:['water','mat']},
 {id:'lab',color:'#7339b3',paper:'#324158',cut:54,start:18,hill:4,
  half:[[-194,-212],[-76,-212],[0,-131],[128,-246],[194,-143]],props:['rack','flask','atom'],hazards:['foam','static']},
 {id:'fields',color:'#8a710c',paper:'#b17743',cut:73,start:10,hill:12,forks:true,
  half:[[-241,-226],[-47,-226],[135,-145],[241,-264]],props:['hay','crate','pumpkin'],hazards:['mud','logstrip']},
 {id:'rooms',color:'#3853ad',paper:'#8cb5a4',cut:46,start:16,hill:3,
  half:[[-208,-210],[-103,-210],[-103,-108],[19,-108],[19,-236],[208,-236]],props:['chair','bin','basketball'],hazards:['mat','inkspot']}
]

const heading=([x,z],[u,v])=>Math.atan2(u-x,z-v)
function buildCourse(layout,index){
 const {id,color,paper,cut,start,half,path,hill,laps=3,props,hazards}=layout
 const open=!!path
 const corners=open?path.slice(1,-1):[...half,...half.map(([x,z])=>[-x,-z])]
 const segments=[]
 let length=0
 function add(x,z,a,len,curve=0){
  segments.push({x,z,a,start:length,end:length+len,curve})
  length+=len
 }
 const origin=open?path[0]:[half[0][0],start]
 let last=origin
 for(let i=0;i<corners.length;i++){
  const p=corners[i],next=corners[i+1]||(open?path.at(-1):corners[0])
  const a=heading(last,p),b=heading(p,next)
  const turn=Math.atan2(Math.sin(b-a),Math.cos(b-a))
  const r=cut/Math.tan(Math.abs(turn)/2)
  const x=p[0]-cut*Math.sin(a),z=p[1]+cut*Math.cos(a)
  add(...last,a,Math.hypot(x-last[0],z-last[1]))
  add(x,z,a,r*Math.abs(turn),Math.sign(turn)/r)
  last=[p[0]+cut*Math.sin(b),p[1]-cut*Math.cos(b)]
 }
 add(...last,0,last[1]-(open?path.at(-1):origin)[1])
 const lap=length,total=lap*laps,mid=lap/2
 const ramps=[laps===1?mid:lap*1.5,total-34]
 const wrap=open?d=>d:d=>((d%lap)+lap)%lap
 const gap=open?(a,b)=>a-b:(a,b)=>wrap(a-b+mid)-mid
 // Smooth, level run-ins keep the grid and both launch/landing zones flat.
 const waves=Math.max(2,Math.round((mid-112)/285))
 function elevation(distance){
  const d=wrap(distance)
  if(open&&(d<0||d>lap))return 0
  const u=d%mid-44,span=mid-112
  if(u<=0||u>=span)return 0
  const fade=clamp(Math.min(u,span-u)/68,0,1)
  const phase=(index%4)*Math.PI/4+(d>=mid?Math.PI:0)
  return hill*fade*fade*(3-2*fade)*Math.sin(u/span*waves*2*Math.PI+phase)
 }
 function place(distance,offset=0){
  const d=wrap(distance)
  const seg=segments.find(s=>d<s.end)||segments.at(-1)
  const {a,curve}=seg,u=d-seg.start,angle=a+curve*u
  const sin=Math.sin(angle),cos=Math.cos(angle)
  const x=seg.x+(curve?(Math.cos(a)-cos)/curve:u*sin)
  const z=seg.z+(curve?(Math.sin(a)-sin)/curve:-u*cos)
  return {x:x+offset*cos,z:z+offset*sin,y:elevation(d),yaw:-angle,sin,cos,metric:1-offset*curve,curve}
 }
 const gradeAt=(d,x=0)=>(elevation(d+1)-elevation(d-1))/Math.max(1,2*place(d,x).metric)
 const forks=layout.forks?[48,mid+48]:[]
 function split(d){
  if(!forks.length)return 0
  const u=wrap(d)%mid-forks[0]
  const t=clamp(Math.min(u,forkLength-u)/27,0,1)
  return 6*t*t*(3-2*t)
 }
 const onDesk=(d,x)=>Math.abs(x)<=deck+split(d)&&Math.abs(x)>=split(d)-1.7
 const obstacles=[],pickups=[],traps=[]
 for(let i=0;i<2;i++){
  const base=i*mid,sign=i?-1:1
  for(const [d,x,k] of [
   [105,-sign*(forks.length?11:5),1],[151,sign*5,2],[mid*.32,4.5,0],
   [mid*.47,-3.8,2],[mid*.55,-4.7,0],[mid*.68,3.2,1],
   [mid*.79,0,2],[mid-97,-sign*3,0]
  ]){
   const [w,h,yaw]=[[2.54,1,.15],[1.62,.98,-.12],[1.25,1.25,0]][k]
   obstacles.push({d:d+base,x,type:props[k],w,h,yaw,solid:k!==2})
  }
  for(const [d,x,type] of [[mid*.423,sign*2,hazards[0]],[mid*.73,-sign*4,hazards[1]]]){
   traps.push({d:d+base,x,type,w:2.25})
  }
  // Six or more triplets per half lap. Keep the lanes clear of corners' inner
  // edges, jump gaps, forks and nearby obstacles, even on shorter courses.
  const rows=Math.max(6,Math.round(mid/108))
  for(let j=0;j<rows;j++){
   let d=base+(j===0?31:166+(j-1)*(mid-229)/(rows-2))
   while([...obstacles,...traps].some(o=>Math.abs(o.d-d)<13))d+=3
   for(let lane=0;lane<3;lane++){
    pickups.push({d,x:(lane-1)*(i===0&&j===0?4.5:6.4),kind:(index+2*j+i+lane)%5})
   }
  }
 }
 const bounds=open?path:corners
 return {id,color,paper,lap,laps,total,open,hill,ramps,wrap,gap,place,gradeAt,elevation,forks,split,onDesk,obstacles,pickups,traps,
  width:Math.max(...bounds.map(p=>Math.abs(p[0])))*2,height:Math.max(...bounds.map(p=>Math.abs(p[1])))*2,turns:corners.length}
}
export const courses=layouts.map(buildCourse)
export const {lap,total,ramps,wrap,gap,place,forks,split,onDesk,obstacles,pickups}=courses[0]
