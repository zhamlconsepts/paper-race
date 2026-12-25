import * as T from 'three'
import {texture,shadow} from './model'
import {edge,deck,forkLength} from './track'
import {box,group,plane,cylinder,align,batch,put} from './geometry'
import {buildVenue,paintRoad,sceneryObstacle,paintTrap} from './venues'
const {PI}=Math
function noise(c,w,h,n){
 const data=c.getImageData(0,0,w,h)
 for(let i=0;i<data.data.length;i+=4){
  let r=n*(Math.random()-.5)
  for(let j=0;j<3;j++)data.data[i+j]+=r
 }
 c.putImageData(data,0,0)
}
export function woodTexture(){
 const map=texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#c9874e';c.fillRect(0,0,w,h)
  for(let i=0;i<1700;i++){
   let x=Math.random()*w,y=Math.random()*h
   c.strokeStyle=i%2?'#6b301518':'#ffdf9a39';c.lineWidth=Math.random()*2.9
   c.beginPath();c.moveTo(x,y)
   c.bezierCurveTo(x-180,y+Math.random()*16,x-200,y-6,x-Math.random()*630,y);c.stroke()
  }
  for(let i=0;i<45;i++){
   c.fillStyle='#7837190e';c.fillRect(0,h*Math.random(),w,2+Math.random()*65)
  }
  noise(c,w,h,16)
 })
 map.wrapT=map.wrapS=T.RepeatWrapping
 return map
}
function roadMap(track){
 const t=texture(1024,2048,(c,w,h)=>{
  c.fillStyle=track.paper;c.fillRect(0,0,w,h)
  if(track.id!=='notebook'){
   paintRoad(c,w,h,track)
   noise(c,w,h,track.id==='street'?41:15)
   return
  }
  c.fillStyle='#8fafd450'
  for(let i=0;i<h;i+=32){c.fillRect(i,0,1,h);c.fillRect(0,i,w,1)}
  c.fillStyle='#273147';c.fillRect(25,0,6,h);c.fillRect(w-31,0,6,h)
  for(let j=0;j<h;j+=64){
   c.fillStyle=(j/64)%2?'#ffbe21':track.color
   c.fillRect(2,j,23,64);c.fillRect(w-25,j,23,64)
  }
  for(let x of [337,687]){
   c.fillStyle='#292c38'
   for(let j=0;j<h;j+=256)c.fillRect(x,j+10,10,105)
  }
  for(let i=0;i<18;i++){
   c.strokeStyle='#69513b16';c.lineWidth=1+Math.random()*7
   let x=Math.random()*w,y=Math.random()*h
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+8,y-60,x+8,y-170);c.stroke()
  }
  for(let x of [91,932]){
   c.lineWidth=8;c.strokeStyle=track.color+'ad'
   for(let y=180;y<h;y+=640)for(let k=0;k<2;k++){
    c.beginPath();c.moveTo(x-34,y+37*k);c.lineTo(x,y-36+37*k);c.lineTo(x+34,y+37*k);c.stroke()
   }
  }
  c.fillStyle='#9b948178';c.fillRect(0,h/2,w,4)
  c.fillStyle='#fffef8';c.fillRect(0,h/2+4,w,6)
  for(let y of [200,1330]){
   const g=c.createLinearGradient(0,y,0,y+530)
   g.addColorStop(0,'#ffe98900');g.addColorStop(.06,'#ffdc6644');g.addColorStop(.4,'#fff7bd80');g.addColorStop(.44,'#ffed8d00');g.addColorStop(.51,'#ffed8d00');g.addColorStop(.54,'#ffffbc80');g.addColorStop(.95,'#fff5ae69');g.addColorStop(1,'#ffe98900')
   c.save();c.transform(1,.38,0,1,0,0);c.fillStyle=g;c.fillRect(0,y,w,540);c.restore()
  }
  noise(c,w,h,20)
 })
 t.wrapT=T.RepeatWrapping;return t
}
function strip(root,track,start,end,width,y,mat,scale=1,side=0){
 const {place,split}=track
 const pos=[],uv=[],ix=[],count=Math.ceil((end-start)/.74)
 for(let i=0;i<=count;i++){
  const part=i/count,d=start+part*(end-start)
  for(const s of [-1,1]){
   const fork=split(d),wood=width===deck*2
   const outer=(width/2+fork)*side,inner=Math.max(0,fork-(wood?1.7:0))*side
   const p=place(d,side?(s===side?outer:inner):s*width/2)
   pos.push(p.x,p.y+y,p.z);uv.push(side?(s===side?(s<0?0:1):.5):s<0?0:1,part*scale)
  }
  const j=i*2
  if(i>0)ix.push(j-2,j-1,j,j,j-1,j+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals()
 put(root,geo,mat,0,0,0)
}
function table(root,track,start,end,wood,road){
 const {place,split}=track
 for(const s of [-1,1]){
  strip(root,track,start,end,deck*2,-.14,wood,(end-start)/19,s)
  strip(root,track,start,end,edge*2,0,road,(end-start)/32,s)
  // Give the exposed edges of the desks thickness, including inside each fork.
  for(const inner of [true,false]){
   const verts=[],indices=[],n=Math.ceil((end-start)/.74)
   for(let i=0;i<=n;i++){
    const d=start+(end-start)*i/n
    const x=inner?Math.max(0,split(d)-1.7):deck+split(d)
    const p=place(d,s*x)
    verts.push(p.x,p.y-.14,p.z,p.x,track.id==='notebook'?p.y-1.52:-track.hill-1,p.z)
    const j=2*i
    if(i>0&&(!inner||x>0))indices.push(j-2,j-1,j,j,j-1,j+1)
   }
   if(!indices.length)continue
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(verts.length/3*2),2))
   geo.setIndex(indices);geo.computeVertexNormals()
   put(root,geo,new T.MeshLambertMaterial({color:track.id==='notebook'?0xa95e29:0x485369,side:T.DoubleSide}),0,0,0)
  }
 }
}
function junction(root,track,start){
 const {split}=track
 // Ink arrows at each decision point and striped inner edges on the two branches.
 for(const s of [-1,1]){
  for(let i=0;i<forkLength;i++){
   const d=start+i+.5
   const g=align(group(root),track,d,s*(split(d)+.21),.025)
   g.rotation.y-=Math.atan(s*(split(d+.5)-split(d-.5)))
   box(g,i%2?'#ffbf25':'#222635',0,0,0,.36,.025,1.12)
  }
  const arrow=align(group(root),track,start-3,s*1.35,.032)
  arrow.rotation.y-=s*.47
  box(arrow,'#232b3c',0,0,0,.33,.02,3.7)
  for(const k of [-1,1])box(arrow,'#232b3c',k*.53,0,-1.18,.35,.025,1.86).rotation.y=k*.66
 }
 for(const t of [0,1]){
  const g=align(group(root),track,start+(t?forkLength-19:19),0,-.34)
  g.rotation.y+=t?Math.PI:0
  box(g,'#a65d26',0,-.55,0,4.85,1.1,2)
  box(g,'#252c41',0,.67,0,4.4,1.45,.42)
  for(const s of [-1,1])for(const k of [-1,1])for(let j=0;j<2;j++)
   box(g,'#ffcb21',s*(.56+j*.94),.67+.29*k,.224,.7,.21,.04).rotation.z=-s*k*.72
 }
}
export function pencil(g,x,z,angle,color='#ffb820',size=1){
 const a=group(g,x,.28*size,z);a.rotation.y=angle;a.scale.setScalar(size)
 const p=group(a);p.rotation.z=-PI/2
 cylinder(p,color,0,0,0,.28,6,6)
 cylinder(p,'#f1ce98',0,3.5,0,.28,1,6,.055)
 cylinder(p,'#262332',0,4.05,0,.059,.2,6,0)
 cylinder(p,'#bbc2cb',0,-3.33,0,.29,.69,10)
 cylinder(p,'#dd664c',0,-3.94,0,.267,.56,10)
 const shade=shadow(9,1.2,.56);shade.position.y=-.26;a.add(shade)
}
export function eraser(root,x,z,angle){
 const a=group(root,x,0,z);a.rotation.y=angle
 box(a,'#ed5d66',0,.48,0,3.2,.96,1.56)
 box(a,'#fcf3db',-.99,.49,0,1.25,.98,1.57)
 box(a,'#174fbd',.1,.5,0,1.41,1,1.61)
 for(let n=-1;n<=1;n++)box(a,'#c7dcff',.13+n*.21,.43,.811,.08,.48,.016).rotation.z=-.19
 a.add(shadow(5.5,3))
}
function book(g,w,d,color){
 box(g,'#fffbe8',0,.51,0,w,1,d)
 for(let y of [.08,1])box(g,color,0,y,0,w+.23,.15,d+.22)
 box(g,color,-w/2,.5,0,.24,1,d)
 for(let j=0;j<5;j++)box(g,'#bdb599',0,.26+j*.11,d/2,.96*w,.015,.03)
}
function drawBoard(c,w,h){
 c.fillStyle='#17514a';c.fillRect(0,0,w,h)
 c.fillStyle=c.strokeStyle='#e7f5e4b0';c.lineWidth=4;c.font='italic 53px Georgia'
 for(const [s,x,y] of [['a² + b² = c²',90,123],['f (x) = 2x + 1',570,380],['π r²',760,148],['x °',240,343]]){
  c.fillText(s,x,y)
 }
 c.beginPath();c.arc(585,149,95,0,2*PI);c.moveTo(150,224);c.lineTo(150,423);c.lineTo(425,423);c.closePath();c.stroke()
 c.beginPath();c.moveTo(150,390);c.lineTo(183,390);c.lineTo(183,423);c.moveTo(506,95);c.lineTo(680,149);c.lineTo(510,205);c.closePath();c.stroke()
 noise(c,w,h,22)
}
function windows(){
 return texture(512,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#8bdaff');g.addColorStop(.55,'#fffff6');g.addColorStop(1,'#ffeba4');c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<490;i++){
   c.fillStyle=['#aad74a60','#7ca74256','#fbff8370','#ffffcb72'][i%4]
   c.beginPath();const x=Math.random()*w
   c.arc(x,250+Math.random()*300+80*Math.sin(x*.019),Math.random()*44,0,2*PI);c.fill()
  }
 })
}
function classroom(root){
 const board=texture(1024,512,drawBoard),sky=windows()
 box(root,'#9e7559',0,-22,0,220,1,260)
 const colors=['#1a73bc','#facc35','#db5c48','#389785']
 for(const s of [-1,1]){
  const wall=group(root,0,0,-s*122);wall.rotation.y=s===1?0:PI
  box(wall,'#f9e6bf',0,8,0,188,99,2)
  box(wall,'#659389',0,-9,1,188,24,1)
  box(wall,'#855332',0,21,1,90,37,1.8)
  box(wall,board,0,21,2,87,34.5,1)
  box(wall,'#c88954',0,2,2,93,1.4,4)
  const clock=group(wall,0,47,2);clock.rotation.x=PI/2
  cylinder(clock,'#253448',0,0,0,5.5,1,40);cylinder(clock,'#fffcee',0,.8,0,5,.7,40)
  box(clock,'#253448',0,1.33,-1.8,.32,.25,4);box(clock,'#222333',1.24,1.33,.6,3,.25,.33).rotation.y=-.45
  for(let i=0;i<12;i++){
   const a=i*PI/6
   box(clock,'#304153',Math.cos(a)*4.45,1.24,Math.sin(a)*4.45,.5,.25,.5)
  }
  for(const j of [-1,1]){
   box(wall,'#ab6a39',65*j,21,1,30,31,2)
   for(let k=0;k<6;k++)box(wall,colors[k%4],65*j-9+9*(k%3),27-13*(k%2),2.2,7.4,10,.3).rotation.z=.1*Math.sin(k)
  }
  const side=group(root,s*94,0,0);side.rotation.y=-s*PI/2
  box(side,'#f9dfaf',0,10,0,244,98,2)
  for(let i=-3;i<=3;i++){
   const x=i*34
   box(side,sky,x,23,1,30,46,2)
   for(let j=-1;j<=1;j++)box(side,'#fff6df',x+j*15,23,2.5,1.3,47,1.4)
   for(let j=0;j<=2;j++)box(side,'#fff8e6',x,j*23,2.4,31,1.5,1.7)
   box(side,'#d9c09d',x,0,3,32,2,5)
  }
 }
}
function furniture(root,track){
 const colors=['#1a73bc','#facc35','#db5c48','#389785']
 const road=[]
 for(let d=0;d<track.lap;d+=3){
  road.push({...track.place(d),margin:deck+track.split(d)+10})
 }
 // Desks, chair backs and pencil pots must stay outside the road and chase camera.
 for(let x=-track.width/2-22;x<=track.width/2+22;x+=48)
 for(let z=-track.height/2-28;z<=track.height/2+24;z+=55){
  if(road.some(p=>Math.abs(p.x-x)<16+p.margin&&Math.abs(p.z-z-4)<16+p.margin))continue
  const desk=group(root,x,-2,z)
  box(desk,'#ce8c51',0,0,0,30,2.2,20)
  box(desk,'#995832',0,-3,0,29,4,18)
  for(const a of [-1,1])for(const b of [-1,1])cylinder(desk,'#42576a',a*12,-10,b*8,1,18,8)
  box(desk,'#a26135',0,-6,14,18,1,10)
  box(desk,'#c28045',0,2,17,18,8,1.6)
  for(const j of [-1,1])cylinder(desk,'#324755',j*7,-7,17,.65,22,8)
  const books=group(desk,-5,1.1,-1)
  for(let i=0;i<3;i++){
   const bk=group(books,0,i*1.16,0);bk.rotation.y=.17*i;book(bk,10,11,colors[i])
  }
  cylinder(desk,'#2866a6',8,4,-5,2.4,6)
  for(let i=0;i<5;i++)cylinder(desk,colors[i%4],7.2+i*.45,9,-5,.33,10,6).rotation.z=(2-i)*.16
 }
}
function obstacle(root,o){
 const g=group(root)
 g.rotation.y=o.yaw
 if(o.type==='eraser')eraser(g,0,0,0)
 else if(o.type==='case'){
  box(g,'#154ba6',0,.86,0,4.85,1.66,1.85)
  box(g,'#29a5d1',0,1.53,0,4.82,.49,1.89)
  for(const s of [-1,1]){
   cylinder(g,'#0b3476',s*2.36,.87,0,.88,.3,12).rotation.z=PI/2
   box(g,'#ffbf25',s*1.97,.9,0,.21,1.78,1.92)
  }
  box(g,'#f5bc19',0,1.25,0,4.91,.09,1.98)
  box(g,'#f9f3ca',.5,.86,.954,.9,.46,.04)
  g.add(shadow(7.9,3.9))
 }else if(o.type==='ball'){
  const geo=new T.IcosahedronGeometry(1.2,1)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
   let p=new T.Vector3().fromBufferAttribute(pos,i)
   p.multiplyScalar(1+.21*Math.sin(p.x*47+p.y*12+p.z*7));pos.setXYZ(i,p.x,p.y,p.z)
  }
  geo.computeVertexNormals()
  put(g,geo,'#eae7de',0,1.06,0);g.add(shadow(4.4,3.7))
 }else sceneryObstacle(g,o.type)
}
function hazard(scene,track,trap){
 const g=align(group(scene),track,trap.d,trap.x)
 if(!['tacks','glue'].includes(trap.type)){
  paintTrap(g,trap.type)
  batch(g)
  return g
 }
 const spikes=trap.type==='tacks',color=spikes?'#e22721':'#1183dc'
 box(g,'#152344',0,.05,0,4.64,.1,3.15)
 box(g,color,0,.114,0,4.45,.04,2.93)
 for(const side of [-1,1]){
  for(let i=-3;i<=3;i++)box(g,'#ffefad',i*.59,.15,side*1.18,.29,.036,.43).rotation.y=.42
 }
 if(spikes){
  for(let i=-3;i<=3;i++)for(const s of [-1,1]){
   cylinder(g,'#5e1325',i*.6,.19,s*.4,.29,.11,8)
   cylinder(g,'#ffefd9',i*.6,.52,s*.4,.245,.6,8,0)
  }
 }else{
  for(let i=-2;i<=2;i++)cylinder(g,'#61f9ff',i*.68,.14,Math.sin(i)*.28,.66,.04,18)
  for(let i=-1;i<=1;i++)cylinder(g,'#0476c9',i*.86,.17,0,.22,.05,15)
 }
 batch(g)
 return g
}
export function buildTrack(scene,track){
 const {lap,ramps,obstacles,wrap,split,forks,traps}=track
 const set=group(scene),road=roadMap(track),onTable=track.id==='notebook'
 const wood=onTable?woodTexture():buildVenue(scene,set,track)
 if(onTable){
  furniture(set,track)
  const walls=group(set)
  classroom(walls);walls.scale.set((track.width/2+49)/94,1,(track.height/2+54)/122)
 }
 const rule=texture(1024,384,(c,w,h)=>{
  c.fillStyle=onTable?'#edb654':'#182746';c.fillRect(0,0,w,h)
  c.fillStyle='#42301e';c.font='bold 40px sans-serif'
  if(onTable)for(let i=0;i<100;i++){
   const x=i*10+12;c.fillRect(x,0,3,i%5===0?81:40)
   if(i%5===0)c.fillText(i/5,x-8,127)
  }
  c.strokeStyle=onTable?'#e15f19':'#ffd034';c.lineWidth=23
  if(!onTable)for(let j=0;j<7;j++){
   const x=j*145+76;c.beginPath();c.moveTo(x-55,180);c.lineTo(x,75);c.lineTo(x+55,180);c.stroke()
  }
  for(let i=0;i<7;i++){const x=i*145+76;c.beginPath();c.moveTo(x-55,330);c.lineTo(x,225);c.lineTo(x+55,330);c.stroke()}
  noise(c,w,h,27)
 })
 const jumpObjects=[]
 const gaps=ramps.map(d=>wrap(d)).sort((a,b)=>a-b)
 let start=track.open?-27:0
 for(const [i,d] of gaps.entries()){
  table(set,track,start,d-4,wood,road)
  start=d+4
  const bridge=group(scene)
  table(bridge,track,d-4,d+4,wood,road)
  const ramp=align(group(scene),track,d-7,0,.88);ramp.rotation.order='YXZ';ramp.rotation.x=.31
  box(ramp,onTable?'#c17c32':track.color,0,-.14,0,edge*2+.7,.34,6.5)
  plane(ramp,rule,0,.041,0,edge*2+.72,6.52)
  for(const a of [-1,1]){
   const ledge=align(group(set),track,d+a*4.56)
   box(ledge,onTable?'#ad6631':'#475369',0,-.9,0,deck*2,1.49,1.1)
  }
  jumpObjects.push({ramp,bridge,at:ramps[i]})
 }
 table(set,track,start,lap+(track.open?30:0),wood,road)
 const finish=texture(512,64,(c,w,h)=>{
  c.fillStyle='white';c.fillRect(0,0,w,h);c.fillStyle='#15233a'
  for(let i=0;i<16;i++)c.fillRect(i*32,i%2*32,32,32)
 })
 for(const d of track.open?[0,lap]:[0])plane(align(group(set),track,d),finish,0,.02,0,edge*2,1.8)
 for(const d of forks)junction(set,track,d)
 if(onTable)for(let i=0;i<24;i++){
  const d=i*lap/24
  if(gaps.some(s=>Math.abs(s-d)<9)||split(d))continue
  const g=align(group(set),track,d);box(g,'#85512c',0,-.098,0,deck*2,.032,.115)
  for(const s of [-1,1])cylinder(g,'#49505a',s*(edge+1.8),-11,0,.85,21)
 }
 const props=obstacles.map(o=>{
  const holder=group(scene)
  obstacle(holder,o)
  batch(holder)
  return holder
 })
 batch(set)
 return {jumps:jumpObjects,props,hazards:traps.map(t=>hazard(scene,track,t))}
}
