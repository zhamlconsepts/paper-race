import * as T from 'three'
import {texture,shadow} from './model'
import {group,put,box,cylinder,plane,align} from './geometry'
import {deck} from './track'

const {PI,sin,cos}=Math
const navy='#1b2d49',white='#fff8df',gold='#ffbf29',red='#db4132'
const palette=[red,gold,'#36ac91','#1463ac','#eb8444','#754591']
const venues={
 // Haze, ground, shoulder, interior wall
 stadium:['#b7e6ff','#519d58','#3b87b8'],
 street:['#fac697','#6e7182','#96989e'],
 yard:['#a4dafe','#79aa6b','#c69064'],
 garden:['#b5eddf','#5caa59','#93c65b'],
 library:['#ffdb9b','#714133','#b18152','#d39554'],
 hall:['#d1eeff','#5990aa','#81a8c7','#fff4dd'],
 cafe:['#ffdebd','#ebac77','#e2654e','#fff0b8'],
 gym:['#ffebc3','#c78045','#225e92','#ecb374'],
 lab:['#90bdd8','#425471','#2c7b9b','#204263'],
 fields:['#ffdea2','#adc348','#b2b745'],
 rooms:['#e4f0f7','#b17d55','#4f9480','#f5d69c']
}
const tile=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
function line(c,x1,y1,x2,y2,color,width){
 c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=width;c.strokeStyle=color;c.stroke()
}

export function paintRoad(c,w,h,{id,color}){
 const dark=['street','stadium','library','lab','fields'].includes(id)
 const paint=dark?white:color
 if(['cafe','hall','lab','rooms','yard'].includes(id)){
  const size=id==='yard'?64:128
  for(let y=0;y<h;y+=size)for(let x=0;x<w;x+=size){
   const dx=x+(id==='yard'&&y%128?32:0)
   tile(c,dx,y,size-3,size-3,(x+y)%(size*2)?'#ffffff16':'#15203312')
   if(id==='cafe'&&(x+y)%256)tile(c,x,y,size-3,size-3,'#fc826448')
   if(id==='lab')tile(c,dx,y,12,4,'#71ffef')
  }
 }else if(id==='gym'){
  for(let x=0;x<w;x+=64)for(let y=x%128?-256:0;y<h;y+=512){
   tile(c,x,y,62,509,['#88421a22','#fff1ad44','#c8781c42'][(x/64+Math.floor(y/512)+2)%3])
   for(let j=0;j<18;j++)tile(c,x+j*3,y+sin(j)*98,1,303,'#74261310')
  }
  c.beginPath();c.arc(512,1024,225,0,2*PI);c.strokeStyle=white;c.lineWidth=9;c.stroke()
  tile(c,0,1019,w,10,white)
 }else if(id==='garden'||id==='fields'){
  for(let i=0;i<4800;i++){
   const x=Math.random()*w
   tile(c,x,Math.random()*h,1+Math.random()*6,Math.random()*10,i%2?'#5c31152d':'#ffefd331')
  }
  if(id==='fields')for(const x of [180,800])tile(c,x,0,40,h,'#68331538')
 }else if(id==='library'){
  for(const x of [55,969])for(let y=0;y<h;y+=64){
   line(c,x-19,y,x+19,y+32,gold,5);line(c,x+19,y+32,x-19,y+64,gold,5)
  }
  for(let i=0;i<h;i+=6)tile(c,0,i,w,2,'#35142618')
 }
 for(const x of [8,1004]){
  tile(c,x,0,12,h,paint)
  if(id!=='library'&&id!=='stadium'){
   for(let y=0;y<h;y+=128)tile(c,x===8?20:980,y,24,128,y%256?white:id==='street'?red:color)
  }
 }
 if(id==='stadium'){
  for(const x of [170,340,512,680,850])tile(c,x,0,6,h,white)
  c.font='bold 84px Arial';c.fillStyle=white
  for(let n=1;n<=6;n++)c.fillText(n,n*170-105,312)
 }else if(id==='street'){
  for(const x of [493,522])tile(c,x,0,10,h,gold)
  for(const x of [244,770])for(let y=0;y<h;y+=256)tile(c,x,y,8,117,white)
 }else if(id!=='gym'&&id!=='library'){
  for(const x of [332,684])for(let y=0;y<h;y+=256)tile(c,x,y,8,98,paint+'98')
 }
 for(const x of [111,913])for(let y=510;y<h;y+=1024)for(let i=0;i<2;i++){
  const top=y+i*44
  line(c,x-26,top+37,x,top,paint,10);line(c,x,top,x+26,top+37,paint,10)
 }
 const edges=c.createLinearGradient(0,0,w,0)
 edges.addColorStop(0,'#18254233');edges.addColorStop(.2,'#16243b00')
 edges.addColorStop(.8,'#16243b00');edges.addColorStop(1,'#18254233')
 tile(c,0,0,w,h,edges)
}

function repeatMap(draw){
 const tex=texture(512,512,draw)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}
function wallArt(id,color){
 return repeatMap(c=>{
  tile(c,0,0,512,512,color)
  if(id==='library'){
   for(let y=0;y<512;y+=128){
    tile(c,0,y,512,128,'#3d1d21')
    for(let x=4,i=0;x<496;i++){
     const w=13+(i*17+y)%15,h=71+(x*13+y)%42
     tile(c,x,y+116-h,w,h,palette[(i*7+y)%6])
     for(const dy of [6,11,h-13])tile(c,x+2,y+116-h+dy,w-4,2,'#ffdfa4')
     if(i%3)tile(c,x+4,y+126-h,w-8,13,'#fff1c896')
     x+=w+2
    }
    tile(c,0,y+116,512,12,'#915036');tile(c,0,y+116,512,3,'#e09958')
   }
   tile(c,0,0,12,512,'#6c3829')
  }else if(id==='stadium'){
   for(let j=0;j<12;j++){
    tile(c,0,j*43,512,5,'#eaedf6')
    for(let i=0;i<24;i++){
     const x=i*22+(j%2)*11,y=j*43+10
     tile(c,x,y+10,18,18,palette[(i*i+3*j+i*j)%6])
     tile(c,x+4,y,10,10,(i+j)%2?'#ffdfbd':'#b87e52')
    }
   }
   tile(c,10,0,19,512,'#dfdfdf')
  }else if(id==='hall'){
   for(let i=0;i<6;i++){
    const x=i*85
    tile(c,x,62,82,450,i%3?'#377ba6':'#46aaa8')
    tile(c,x+4,67,73,438,'#ffffff16')
    for(let k=0;k<5;k++)tile(c,x+18,88+k*8,48,4,navy)
    tile(c,x+7,272,12,32,navy);tile(c,x+8,280,8,10,white)
    tile(c,x+18,166,47,26,white)
    c.fillStyle=navy;c.font='bold 19px Arial';c.fillText(103+i,x+23,186)
   }
  }else{
   const high=id==='street'||id==='yard',n=high?4:2
   for(let j=0;j<n;j++)for(let i=0;i<4;i++){
    const x=i*128+13,y=j*512/n+27,glass=c.createLinearGradient(0,y,0,y+88)
    glass.addColorStop(0,high?'#344b70':'#6bbdcb');glass.addColorStop(1,high?'#91b4ce':'#fcf9c5')
    tile(c,x-6,y-6,111,108,high?'#533946':'#fff8ec')
    tile(c,x,y,99,95,id==='street'&&(i*j+j)%3===1?'#ffc56a':glass)
    tile(c,x+47,y,5,95,white);tile(c,x,y+37,99,5,white)
    tile(c,x-12,y+96,124,6,'#493844')
   }
   if(!high){
    tile(c,0,404,512,108,id==='lab'?'#179baf':id==='gym'?navy:'#4f8e82')
    tile(c,0,404,512,9,white)
   }
  }
 })
}

// Cross sections follow the same centreline and elevation samples as the road.
// Width and height are independent so a strip can be a verge, railing or wall.
function ribbon(root,track,side,a,b,color,period=24){
 const pts=[],uv=[],idx=[],step=track.open?24:0
 const n=Math.ceil((track.lap+step*2)/2)
 for(let i=0;i<=n;i++){
  const d=(track.lap+step*2)*i/n-step
  for(const [x,y] of [a,b]){
   const p=track.place(d,side*(x+track.split(d)))
   pts.push(p.x,y===null?-track.hill-.8:p.y+y,p.z)
   uv.push(-side*d/period,uv.length/2%2)
  }
  const j=i*2
  if(i)idx.push(j-2,j-1,j,j,j-1,j+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 put(root,geo,color,0,0,0)
}
function tree(g,n,blossom=false){
 cylinder(g,'#704127',0,3,0,.87,7,7,.54)
 for(let i=0;i<3;i++){
  const color=(blossom?['#ff8287','#ffb6be','#f36885']:['#329461','#88bd47','#5daa41'])[(n+i)%3]
  const m=put(g,new T.DodecahedronGeometry(1),color,(i-1)*2.2,8+(i%2)*2.4,i%2)
  m.scale.set(3.5,4.7,3.6)
 }
}
function hoop(g){
 cylinder(g,navy,0,5,0,.38,10,8)
 box(g,white,0,10,0,8,5,.44)
 box(g,red,0,9.3,.26,3.8,2.7,.14);box(g,white,0,9.3,.35,3.34,2.28,.12)
 const ring=put(g,new T.TorusGeometry(1.26,.14,6,16),red,0,8.1,1.47)
 ring.rotation.x=PI/2
 for(let i=0;i<8;i++)cylinder(g,white,cos(i*PI/4),7.27,1.47+sin(i*PI/4),.055,1.66,4)
}
function flask(g,col){
 cylinder(g,'#cbecff',0,1.01,0,.93,1.96,10,.34)
 cylinder(g,col,0,.67,0,.98,1.3,10,.6)
 cylinder(g,'#a3e4f4',0,2.35,0,.34,.76)
 cylinder(g,'#e4fbff',0,2.77,0,.45,.2)
 for(let i=0;i<3;i++)box(g,white,0,.36+i*.27,.91-i*.081,.31,.046,.04)
}
function bench(g,color){
 for(const x of [-1.83,1.83]){
  box(g,navy,x,.54,0,.28,1.08,1.58)
  box(g,navy,x,1.56,-.75,.19,1.33,.22)
 }
 for(let i=-1;i<=1;i++)box(g,color,0,1.11,i*.54,4.95,.27,.49)
 box(g,color,0,1.88,-.71,4.95,.89,.24)
}
function table(g,col){
 box(g,col,0,4.1,0,14,.85,6.4)
 for(const x of [-5.6,5.6])for(const z of [-2.3,2.3])box(g,navy,x,1.95,z,.6,4,.6)
}
function banner(g,n){
 cylinder(g,navy,0,5,0,.13,10,6)
 box(g,n%2?red:gold,1.7,8.6,0,3.4,2.65,.15)
 for(let i=0;i<3;i++)box(g,white,.65+i*.9,8.6,.09,.27,2.65,.05).rotation.z=.27
}
function roadside(g,id,n){
 if(id==='stadium'){
  if(n%3)banner(g,n)
  else{
   cylinder(g,navy,0,11,0,.36,22,8)
   box(g,navy,0,22,0,9,4,.9)
   for(let i=0;i<5;i++)for(const k of [-1,1])box(g,'#fffdd9',i*1.7-3.4,22+k*.87,.5,1.51,1.48,.17)
  }
 }else if(id==='garden'||id==='yard'){
  if(id==='yard'&&n%4===1){hoop(g);return}
  if(n%5===2){bench(g,'#b46532');g.scale.setScalar(1.9);return}
  tree(g,n,id==='garden'&&n%3===0)
  g.scale.setScalar(1+(n%4)*.12)
  if(id==='garden')for(let j=0;j<4;j++){
   cylinder(g,'#328d4c',j-1,.75,3,.089,1.7,5)
   put(g,new T.IcosahedronGeometry(.5),[white,'#ff5b69',gold][(j+n)%3],j-1,1.67,3)
  }
 }else if(id==='street'){
  cylinder(g,navy,0,6,0,.21,12,7)
  box(g,navy,0,12,1.65,.26,.32,3.7)
  box(g,'#fff3ae',0,11.8,3.6,1.85,.41,2)
  if(n%2){
   box(g,navy,0,6,.6,1.65,4,.8)
   for(let j=-1;j<=1;j++)cylinder(g,j===-1?'#49f578':'#581f27',0,6+j*1.21,1.04,.53,.14,10).rotation.x=PI/2
  }
 }else if(id==='fields'){
  if(n%4===0){
   cylinder(g,'#ffe4a0',0,7,0,4.4,14,8,2.7)
   cylinder(g,'#aa3432',0,16,0,3.4,4,8,0)
   for(let j=0;j<4;j++){
    const arm=group(g,0,12,4);arm.rotation.z=.36+j*PI/2
    box(arm,'#7e4233',0,4.2,0,.38,8.4,.41)
    box(arm,white,.91,5.6,0,1.65,5.7,.27)
   }
   cylinder(g,red,0,12,4.2,1,.87,10).rotation.x=PI/2
  }else{
   for(let i=-2;i<=2;i++){
    const y=2+sin(n+i)*.7
    cylinder(g,'#498533',i*1.2,y/2,0,.12,y,5)
    cylinder(g,gold,i*1.2,y,0,.72,.32,9).rotation.x=PI/2
    cylinder(g,'#773f23',i*1.2,y,.21,.4,.11,9).rotation.x=PI/2
   }
   if(n%3===0)tree(group(g,0,0,-3),n)
  }
 }else if(id==='gym'){
  if(n%3===1)hoop(g)
  else{
   for(let i=0;i<3;i++)box(g,i===2?red:navy,0,i*1.45+.68,-i*1.25,18,1.44,2.1)
   banner(group(g,0,4,-2),n)
  }
 }else if(id==='library'){
  box(g,'#593225',0,8,0,.85,16,1)
  if(n%2){
   cylinder(g,'#f1ba51',0,6,1,.23,12,8)
   cylinder(g,'#259062',0,12,1,2.7,2.4,10,1.1)
   cylinder(g,'#fff2a1',0,10.7,1,1.65,.4)
  }
 }else if(id==='hall'){
  box(g,'#fff6e0',0,8,0,7.4,16,1.8)
  box(g,'#83442b',0,7.95,1,6.8,15.9,.6)
  box(g,'#a6ddeb',0,11,1.39,4.82,5.31,.34)
  box(g,gold,2,6.3,1.51,1.3,.34,.41)
 }else if(id==='cafe'){
  table(g,n%2?red:'#2889a1')
  for(let i=-1;i<=1;i++){
   cylinder(g,white,i*4,4.64,0,1.66,.21,14)
   cylinder(g,'#ef942c',i*4,4.92,0,1.18,.46,10,.84)
   cylinder(g,red,i*4,2,4.4,1.5,.45,10)
   cylinder(g,navy,i*4,1,4.4,.35,2,8)
  }
 }else if(id==='lab'){
  table(g,'#88bdd2')
  for(let i=-1;i<=1;i++){
   const base=group(g,i*4,4.5,0)
   flask(base,['#36ffb9','#d86bff','#ffac22'][(n+i+1)%3])
   base.scale.setScalar(i===0?2.35:1.58)
  }
  if(n%2)for(let i=-1;i<=1;i++){
   const molecule=group(g,0,14,0);molecule.rotation.z=i*.98
   cylinder(molecule,white,0,0,0,.13,7,6)
   for(const s of [-1,1])put(molecule,new T.IcosahedronGeometry(1.05,1),s>0?'#4dffed':'#bc67fe',0,s*3.5,0)
  }
 }else if(id==='rooms'){
  if(n%3===1){
   box(g,'#864534',0,8,0,15,8,1);box(g,'#245749',0,8,.52,14.44,7.45,.18)
   for(let i=0;i<3;i++)box(g,white,-2,9.5-i,.65,7-i*1.2,.15,.1)
  }else{
   table(g,n%3?gold:'#c77d40')
   for(const x of [-4,4]){
    const chair=group(g,x,0,4)
    sceneryObstacle(chair,'chair')
    chair.scale.setScalar(1.75)
   }
  }
 }
}

function gate(root,track,d,finish){
 const g=align(group(root),track,d)
 for(const s of [-1,1]){
  box(g,navy,s*15,5.5,0,1,11,1.2)
  box(g,finish?gold:track.color,s*15,5.5,.66,.62,11,.18)
 }
 box(g,navy,0,11.2,0,31,2.6,1.28)
 for(let i=0;i<24;i++)for(let j=0;j<2;j++){
  if((i+j)%2===0)box(g,white,(i-11.5)*1.24,10.58+1.24*j,.66,1.24,1.24,.15)
 }
}
export function buildVenue(scene,root,track){
 const {id,width,height,hill,lap,split,place}=track
 const [sky,floor,verge,wall]=venues[id]
 scene.background=new T.Color(sky)
 scene.fog=new T.Fog(sky,wall?38:47,wall?166:247)
 const ceiling=hill+23
 plane(root,floor,0,-hill-.73,0,width+520,height+520)
 if(wall)box(root,wall,0,ceiling,0,width+140,.7,height+140)
 const sideArt=wallArt(id,id==='street'?'#964d45':id==='yard'?'#d28c57':wall||navy)
 const shade=repeatMap((c,w,h)=>{
  tile(c,0,0,w,h,verge)
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#14254c66');g.addColorStop(.53,'#14254c22');g.addColorStop(.95,'#14254c00')
  tile(c,0,0,w,h,g)
 })
 if(wall||id==='yard'){
  for(const s of [-1,1]){
   box(root,sideArt,0,12,s*(height/2+45),width+100,61,1)
   box(root,sideArt,s*(width/2+45),12,0,1,61,height+100)
  }
 }
 const count=Math.round(lap/({garden:16,fields:17,library:20,rooms:31,hall:36}[id]||27))
 for(const s of [-1,1]){
  const green=id==='garden'||id==='fields'
  const reach=green?23:wall?22:24
  ribbon(root,track,s,[deck-.04,-.15],[reach,-.23],shade)
  ribbon(root,track,s,[reach,-.23],[reach+3,null],floor)
  ribbon(root,track,s,[deck-.38,-.13],[deck-.38,.32],id==='fields'?'#70372b':white)
  ribbon(root,track,s,[deck-.38,.32],[deck,.32],id==='street'?gold:track.color)
  if(id==='stadium'&&s<0){
   ribbon(root,track,s,[23,-.3],[51,17],sideArt,28)
   ribbon(root,track,s,[51,17],[51,18.5],navy)
   ribbon(root,track,s,[51,18.5],[36,21],white)
  }
  if(wall&&id!=='gym'){
   const x=id==='library'||id==='hall'?20:25
   ribbon(root,track,s,[x,-.28],[x,16],sideArt,id==='library'?18:29)
   ribbon(root,track,s,[x,16],[x,ceiling+hill],wall)
   ribbon(root,track,s,[x-.25,15.9],[x-.25,16.65],id==='lab'?'#67fff2':navy)
  }
  if(green||id==='stadium'){
   for(const h of [1,2])ribbon(root,track,s,[16,h],[16,h+.36],green?'#975831':white)
  }
  for(let i=0;i<count;i++){
   const d=(i+.45)*lap/count
   const x=(id==='hall'||id==='library'?19:green?19:wall?21:20)+split(d)
   const p=place(d,s*x)
   // Buildings and furniture are upright even on sloping ground.
   if(p.metric>.53){
    const g=group(root,p.x,p.y-.23,p.z)
    g.rotation.y=p.yaw-s*PI/2
    roadside(g,id,i+(s===1?1:0))
   }
   if(id==='street'){
    const base=place(d,s*36),h=25+((i+3)*(s+4)*11)%42
    const block=group(root,base.x,p.y-9,base.z)
    block.rotation.y=p.yaw
    box(block,sideArt,0,h*.5,0,20,h,24)
    box(block,navy,0,h,0,21,1.2,25)
    box(block,palette[i%6],0,15,0,21,1.8,25)
   }
   if(wall&&s>0){
    const a=place(d)
    const beam=group(root,a.x,ceiling-.85,a.z)
    beam.rotation.y=a.yaw
    box(beam,id==='lab'?navy:'#aca4a0',0,0,0,53,1.22,1.52)
    for(const k of [-1,1])box(beam,id==='lab'?'#77ffff':'#ffffeb',9*k,-.68,0,12,.28,1.7)
    if(id==='rooms'&&i%3===0){
     const portal=align(group(root),track,d)
     const tone=palette[(i/3)%6]
     for(const k of [-1,1])box(portal,tone,k*19,6,0,7.4,13,1.4)
     box(portal,tone,0,17,0,50,10,1.4)
     box(portal,white,0,12,0,31,.6,1.6)
    }
   }
  }
  if(green||id==='stadium')for(let d=0;d<lap;d+=8){
   const p=place(d,s*(16+split(d)))
   box(root,green?'#6f4029':navy,p.x,p.y+1,p.z,.41,2.9,.46)
  }
  // Chevrons on the outside of turns give a reading of the bend over a crest.
  for(let d=0;d<lap;d+=14){
   const x=s*(deck+split(d)+.6),p=place(d,x)
   if(p.curve*s>-.007)continue
   const sign=group(root,p.x,p.y,p.z)
   sign.rotation.y=p.yaw-s*.52
   box(sign,navy,0,1.2,0,.21,2.72,.21)
   box(sign,navy,0,2.55,0,3.1,1.97,.24)
   for(const side of [-1,1])for(const dy of [-1,1]){
    box(sign,gold,side*.64,2.55+dy*.37,.139,.48,1.12,.05).rotation.z=-dy*s*.76
   }
  }
 }
 if(id==='garden'||id==='fields'){
  for(let i=0;i<32;i++){
   const angle=i*PI/16
   const hill=put(root,new T.IcosahedronGeometry(1,1),['#59965d','#7db04b','#b8c060'][i%3],(width*.78+70)*sin(angle),-15,(height*.78+70)*cos(angle))
   hill.scale.set(85,44+23*cos(7*angle),85)
  }
 }
 gate(root,track,0,!track.open)
 if(track.open)gate(root,track,lap,true)
 return verge
}

export function sceneryObstacle(g,id){
 switch(id){
  case 'cone':
   box(g,navy,0,.16,0,2.42,.3,1.87)
   cylinder(g,'#ff611c',0,1.16,0,.95,2,10,.18)
   cylinder(g,white,0,1.3,0,.601,.45,10,.44)
   break
  case 'hurdle':case 'barrier':
   for(const s of [-1,1]){
    box(g,navy,s*2,.2,0,.55,.4,1.94);box(g,navy,s*2,1,0,.27,1.8,.4)
   }
   box(g,white,0,1.39,0,5,1.15,.45)
   for(let i=-3;i<=3;i++)box(g,id==='hurdle'?red:gold,i*.66,1.39,0,.37,1.16,.47).rotation.z=-.37
   break
  case 'basketball':case 'football':case 'apple':case 'pumpkin':case 'atom':{
   const fruit=id==='apple'||id==='pumpkin',football=id==='football'
   put(g,new T.IcosahedronGeometry(1.18,2),football?white:id==='apple'?red:id==='atom'?'#13d2c9':'#f97919',0,1.14,0)
   if(fruit){
    cylinder(g,'#5c3221',0,2.39,0,.14,.58,6).rotation.z=.26
    box(g,'#48852c',.36,2.46,0,.86,.18,.44).rotation.z=.45
   }else for(let i=0;i<3;i++){
    const ring=put(g,new T.TorusGeometry(1.173,.045,4,25),id==='atom'?'#e8ffff':navy,0,1.14,0)
    ring.rotation.set(i===0?PI/2:0,i===1?PI/2:0,0)
   }
   if(football)for(const dir of [-1,1])cylinder(g,navy,0,1.14,dir*1.1,.47,.18,5).rotation.x=PI/2
   break
  }
  case 'tyre':
   for(let i=0;i<3;i++){
    const tyre=put(g,new T.TorusGeometry(.78,.34,6,14),i===1?red:navy,0,.34+.63*i,0)
    tyre.rotation.x=PI/2;tyre.scale.x=1.34
   }
   break
  case 'bench':bench(g,'#c37133');break
  case 'planter':
   box(g,'#ae4c2b',0,.55,0,3.05,1.1,1.75)
   box(g,'#e58e53',0,1.03,0,3.22,.33,1.94)
   for(let i=-1;i<=1;i++){
    put(g,new T.IcosahedronGeometry(.69),'#438e3b',i,1.49,0)
    put(g,new T.IcosahedronGeometry(.35),i===0?gold:'#f84a70',i,2,.15)
   }
   break
  case 'log':
   cylinder(g,'#834221',0,.89,0,.91,4.88,10).rotation.z=PI/2
   for(const x of [-2.44,2.44])cylinder(g,'#edc483',x,.89,0,.74,.1,10).rotation.z=PI/2
   break
  case 'books':case 'book':
   for(let j=0;j<(id==='book'?2:4);j++){
    const b=group(g,0,j*.55,0),w=id==='book'?2.96:4.74
    b.rotation.y=j%2?.08:-.06
    box(b,white,0,.26,0,w,.45,1.78)
    for(const y of [.06,.5])box(b,palette[j],0,y,0,w+.12,.1,1.93)
    box(b,palette[j],-w/2,.26,0,.15,.5,1.94)
   }
   break
  case 'locker':
   box(g,'#2666a0',0,1.14,0,4.91,2.28,1.86)
   for(let j=-2;j<3;j++)box(g,navy,-1.75,1.11+j*.26,.95,.94,.09,.06)
   box(g,gold,1.72,1.1,.96,.43,.85,.1)
   break
  case 'bin':
   cylinder(g,'#376f8b',0,1.11,0,.84,2.21,10,1.12)
   cylinder(g,navy,0,2.18,0,1.23,.22,10)
   break
  case 'tray':
   box(g,'#cb3640',0,.36,0,5,.72,2)
   for(let i=-1;i<=1;i++){
    cylinder(g,white,i*1.54,.85,0,.83,.3,10)
    cylinder(g,gold,i*1.54,1.18,0,.67,.48,10,.51)
   }
   break
  case 'juice':
   box(g,'#ff8d1a',0,1.15,0,2.6,2.3,1.7)
   box(g,white,0,2.24,0,2.69,.33,1.76)
   cylinder(g,red,.56,2.8,0,.114,1.16,8).rotation.z=-.31
   cylinder(g,gold,0,1,.86,.74,.12,12).rotation.x=PI/2
   break
  case 'rack':
   for(let i=-2;i<3;i++){
    cylinder(g,palette[i+2],i,1.11,0,.35,2.22,10)
    cylinder(g,'#82e4fa',i,2.42,0,.4,.42,10)
   }
   for(const y of [.2,1.38])box(g,'#a5bfd2',0,y,0,5,.26,1.55)
   break
  case 'flask':flask(g,'#94eb29');break
  case 'hay':case 'crate':{
   const hay=id==='hay',w=hay?5:3.1
   box(g,hay?'#efb438':'#b36f38',0,.87,0,w,1.75,1.75)
   for(const s of [-1,1])box(g,hay?'#995925':'#f6b951',s*w*.32,.9,0,.26,1.87,1.86)
   if(!hay)box(g,'#f6b951',0,.93,.92,3.24,.28,.16).rotation.z=.5
   break
  }
  case 'chair':
   box(g,'#bc6838',0,1.22,0,4.68,.36,1.82)
   box(g,'#ca7540',0,2.08,-.74,4.68,1.68,.2)
   for(const x of [-2,2])for(const z of [-.71,.71])box(g,navy,x,.61,z,.22,1.22,.22)
 }
 g.add(shadow(6.2,3.7,.72))
}

export function paintTrap(g,id){
 const colors={water:'#3bcbff',mud:'#7f4326',oil:'#1b1835',inkspot:'#703eac',syrup:'#ed642d',foam:'#3cb949'}
 if(colors[id]){
  const stain=cylinder(g,colors[id],0,.071,0,1.8,.113,16)
  stain.scale.set(1.24,1,.9)
  for(let i=0;i<9;i++){
   const x=1.74*cos(i*2.4),z=1.16*sin(i*2.4)
   cylinder(g,colors[id],x,.08,z,.3+i%3*.11,.14,9)
   if(id==='foam')put(g,new T.IcosahedronGeometry(.34,1),'#bcff69',x,.32,z)
   else box(g,id==='mud'?'#b2774d':'#c9eaff',x*.73,.164,z*.82,.49,.01,.107).rotation.y=.24
  }
 }else if(id==='static'){
  box(g,navy,0,.054,0,4.62,.1,3.38)
  for(let j=-2;j<=2;j++)for(let i=0;i<3;i++)box(g,i===1?white:'#34fff5',j*.82,.17,i-1,.19,.18,1.28).rotation.y=i===1?-.57:.57
 }else if(id==='logstrip'){
  for(let z=-1;z<=1;z++)cylinder(g,'#885331',0,.21,z,.28,4.73,8).rotation.z=PI/2
 }else{
  box(g,'#18438c',0,.127,0,4.64,.25,3.45)
  for(let j=-2;j<=2;j++)box(g,'#3988dc',0,.28,j*.67,4.53,.13,.54)
 }
 for(const x of [-2.18,2.18]){
  box(g,navy,x,.15,0,.44,.11,3.5)
  for(let i=-2;i<=2;i++)box(g,gold,x,.219,i*.71,.44,.06,.34).rotation.y=.32
 }
}
