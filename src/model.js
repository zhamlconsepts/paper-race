import * as T from 'three'
export const skins=[
 ['#fff9ea','#184cc3','#ffbf0c','#122342'],
 ['#252047','#0af4ff','#ff39ae','#3c1a60'],
 ['#eace94','#816340','#fff0cb','#573d29'],
 ['#322830','#ff5616','#ffbe17','#8f1710'],
 ['#f6be3c','#502185','#fff7cb','#472343'],
 ['#b7e8ff','#4896c5','#ffffff','#366487'],
 ['#118354','#ff9823','#192a23','#143d33']
]
const black='#151927',grey='#5d6b82'
const v=(x,y,z)=>new T.Vector3(x,y,z)
const lerp=(a,b,t)=>a.clone().lerp(b,t)

export function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
let smudge
export function shadow(w,d,opacity=.75){
 smudge??=texture(128,128,c=>{
  let g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#210c08');g.addColorStop(.5,'#210c08cf');g.addColorStop(1,'#210c0800')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:smudge,transparent:true,depthWrite:false,opacity}))
 m.rotation.x=-Math.PI/2;m.position.y=.018
 return m
}
// Construct each vehicle as a single batch of flat folded triangular panels.
class Fold {
 pos=[]; colors=[]; edges=[]; wheels=[]
 poly(col,points,outline=true){
  const c=new T.Color(col)
  for(let i=2;i<points.length;i++){
   const light=i%2?1:.91
   for(const p of [points[0],points[i-1],points[i]]){
    this.pos.push(p.x,p.y,p.z)
    this.colors.push(c.r*light,c.g*light,c.b*light)
   }
  }
  if(outline)points.forEach((p,i)=>{const b=points[(i+1)%points.length];this.edges.push(p.x,p.y,p.z,b.x,b.y,b.z)})
 }
 box(col,x,y,z,w,h,d){
  const rings=[-1,1].map(s=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>v(x+a*w/2,y+b*h/2,z+s*d/2)))
  this.poly(col,rings[0]);this.poly(col,rings[1])
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   this.poly(col,[rings[0][j],rings[1][j],rings[1][k],rings[0][k]])
  }
 }
 finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:.78}))
  const eg=new T.BufferGeometry()
  eg.setAttribute('position',new T.Float32BufferAttribute(this.edges,3))
  const edge=new T.LineSegments(eg,new T.LineBasicMaterial({color:0x1d1a2c,transparent:true,opacity:.26,depthWrite:false}))
  mesh.add(edge)
  let last=-1
  mesh.paint=value=>{
   value=Math.round(Math.min(1,Math.max(0,value))*32)/32
   if(last===value)return
   last=value
   const attr=g.attributes.color
   for(let i=0;i<this.colors.length;i+=3){
    const c=this.colors
    const blend=value
    const base=.55+.38*c[i+1]
    for(let k=0;k<3;k++)attr.array[i+k]=base*(1-blend)+c[i+k]*blend
   }
   attr.needsUpdate=true
  }
  return mesh
 }
}
function wheel(body,x,z,s,r,trim,style){
 const f=new Fold()
 const circ=(rad,offset,i)=>{
  const a=i*2*Math.PI/14
  return v(s*offset,rad*Math.sin(a),rad*Math.cos(a))
 }
 for(let i=0;i<14;i++){
  const seg=(col,r1,d1,r2,d2)=>f.poly(col,[circ(r1,d1,i),circ(r2,d2,i),circ(r2,d2,i+1),circ(r1,d1,i+1)],false)
  seg(i%2?'#171a22':'#282937',r,-.26,r,0);seg(black,r,0,r*.84,.038)
  seg('#272c3c',r*.84,.038,0,.04)
  seg(style===3?trim:grey,r*.76,.048,r*.64,.048)
  if(i%2===0)f.poly(i%4?grey:'#9baabc',[circ(.047,.055,i),circ(r*.7,.055,i+.8),circ(r*.7,.055,i+1.45),circ(.047,.055,i+1.3)],false)
  seg(trim,.061,.061,0,.061)
 }
 const tire=f.finish()
 tire.position.set(s*x,r,z)
 tire.radius=r
 body.wheels.push(tire)
}
// Apply the same livery in the local coordinates of a folded hood or wing.
function printPanel(f,skin,pal,A,B,C,D,s){
 const [,ink,trim]=pal
 let depth=.012
 const pt=(u,t)=>lerp(lerp(A,B,u),lerp(D,C,u),t).add(v(0,depth,0))
 const cut=(col,points)=>{
  depth+=.0015
  f.poly(col,points.map(([u,t])=>pt(u,t)),false)
 }
 if(skin===1){
  cut(trim,[[.02,.12],[.94,.62],[.94,.7],[.02,.21]])
  cut(ink,[[.06,.79],[.59,.55],[.7,.62],[.05,.93]])
 }else if(skin===2){
  for(let i=0;i<5;i++){
   const x=.04+i*.18,t=.29+.2*sinSeed(i,s)
   cut(i%2?'#674d31':'#ae8651',[[x,t],[x+.12,t-.05],[x+.21,t+.14],[x+.08,t+.24],[x+.02,t+.53],[x-.027,t+.42]])
   cut(i%2?'#ae8651':trim,[[x,t+.55],[x+.18,t+.36],[x+.15,.95],[x+.02,.94]])
  }
 }else if(skin===3){
  for(const [col,r] of [[ink,.09],[trim,.025]]){
   cut(col,[[.15,.03],[.64,.38],[.47,.55],[.95,.9],[.45-r,.56],[.6-r,.4]])
   cut(col,[[.47,.55],[.32,.6],[.04,.92],[.29-r,.55]])
  }
 }else if(skin===4){
  cut(trim,[[0,0],[1,.36],[1,.49],[0,.12]])
  cut(ink,[[.05,.5],[.64,.71],[.97,.95]])
 }else if(skin===5){
  cut('#e8fcff',[[0,.08],[.49,.86],[.71,.66]])
  cut('#8ec3de',[[.15,.94],[.4,.32],[.81,.24]])
 }else if(skin===6){
  cut(ink,[[0,.18],[1,.06],[1,1],[0,.81]])
  for(let i=0;i<5;i++){
   const x=.16*i+.05
   cut(trim,[[x,.17],[x+.13,.16],[x+.21,.52+.24*(i%2)]])
   cut(trim,[[x,.81],[x+.1,.55],[x+.07,.86]])
  }
 }
}
function sinSeed(n,s){return Math.sin(42*n+s*61)}
function carBody(f,model,palette,skin){
 const [base,ink,trim,glass]=palette
 const [width,nose,hood,roof,front,rear,tail,spoiler,split]=[
  [.93,.48,.66,1.01,.24,.93,.65,.34,1.08],
  [.88,.47,.71,1.13,.03,.76,.69,.23,.91],
  [.86,.53,.65,1.17,-.16,.66,.6,.15,.96],
  [.85,.64,.73,1.23,-.22,.76,.77,.09,1.27],
  [.88,.56,.69,1.16,-.15,.63,.72,0,1.22]
 ][model]
 // Longitudinal cross-sections of the floor, folded sills, waist, hood and roof.
 const rings=[
  [-1.86,.81,nose,nose,.68],[-1.60,.98,nose+.06,nose+.073,.7],[-1.14,1,hood,hood+.02,.7],
  [-.65,1,hood,hood+.02,.76],[front,.98,hood,roof,.68],[rear,1,hood+.01,roof-.017,.69],
  [split+.22,1,tail,tail+.055,.75],[1.64,.99,tail,tail+.045,.74],[1.78,.89,tail-.05,tail,.73]
 ]
 for(const s of [-1,1]){
  const rows=rings.map(([z,w,y,h,q])=>{
   const x=width*w*s
   return [v(x*.94,.13,z),v(x*1.022,.21,z),v(x,.53*y+.14,z),v(x*.97,y-.04,z),v(x*q,h-.016,z),v(x*.32,h+.023,z),v(x*.18,h+.033,z),v(0,h+.036,z)]
  })
  for(let i=0;i<rows.length-1;i++){
   const a=rows[i],b=rows[i+1]
   for(let j=0;j<7;j++){
    let col=[i===1?trim:ink,base,base,base,base,ink,ink][j]
    if(j===5&&i!==4)col=trim
    if((i===3||i===5)&&j>=4 || i===4&&j===3)col=glass
    if(i===4&&j>=4)col=ink
    if(i===6&&j>=4&&model===0)col='#273651'
    if(i===5&&j<3&&model===0)col=black
    f.poly(col,[a[j],b[j],b[j+1],a[j+1]])
   }
   if(i===4||i===3||i===5){
    const A=a[1],B=b[1],C=b[3],D=a[3]
    const p=(u,vv)=>lerp(lerp(A,D,vv),lerp(B,C,vv),u).add(v(.019*s,0,0))
    f.poly(ink,[p(0,.04),p(1,.23),p(1,.96),p(.25,.28)],false)
    f.poly(trim,[p(.13,.03),p(1,.07),p(1,.2)],false)
    if(skin===6||skin===2||skin===3)for(let k=0;k<4;k++)f.poly(skin===6?black:trim,[p(k*.23,.84),p(k*.23+.13,.8),p(k*.23+.23,.32)],false)
    if(i===4&&(model===3||model===4))f.poly(black,[lerp(a[3],b[3],.47),lerp(a[3],b[3],.55),lerp(a[4],b[4],.55),lerp(a[4],b[4],.47)])
   }
  }
  const fi=rows[0],bk=rows.at(-1)
  printPanel(f,skin,palette,rows[2][4],rows[3][4],rows[3][5],rows[2][5],s)
  printPanel(f,skin,palette,rows[4][4],rows[5][4],rows[5][5],rows[4][5],s)
  if(model===2){
   for(let i=0;i<5;i++)f.box(black,s*.22,tail+.092,1.2+i*.073,.44,.014,.045)
  }
  if(model===1){
   f.poly(black,[v(s*.52,.71,-1.17),v(s*.29,.735,-.84),v(s*.56,.735,-.84)])
  }
  for(const [row,isFront] of [[fi,true],[bk,false]]){
   let z=row[0].z, h=row[7].y
   f.poly(base,[v(0,.13,z),...row])
   const p=(x,y)=>v(x*s,y,z+(isFront?-.018:.018))
   f.poly(black,[p(0,.16),p(.73,.16),p(.65,h*.65),p(0,h*.55)])
   f.poly(ink,[p(0,.12),p(.77,.12),p(.77,.19),p(0,.19)])
   if(isFront&&model===2){
    const pts=Array.from({length:10},(_,i)=>p(.51+.112*Math.sin(.628*i),h-.124+.09*Math.cos(.628*i)).add(v(0,0,-.01)))
    f.poly('#e6f6ff',pts)
   }else if(!isFront&&model===2){
    f.poly('#db0831',[p(0,h-.095),p(.68,h-.095),p(.64,h-.16),p(0,h-.16)])
   }else if(isFront&&model>=3){
    f.box(black,s*.154,h-.17,-1.884,.279,.196,.04)
    for(let i=0;i<4;i++)f.box(grey,s*(.048+i*.06),h-.17,-1.912,.018,.153,.01)
    f.poly('#def7ff',[p(.32,h-.125),p(.66,h-.082),p(.61,h-.20),p(.38,h-.19)])
   }else {
    f.poly(black,[p(.06,h-.08),p(.7,h-.048),p(.64,h-.22),p(.24,h-.19)])
    const lamp=(x,y)=>p(x,y).add(v(0,0,isFront?-.012:.012))
    f.poly(isFront?'#ddfaff':'#ff1731',[lamp(.15,h-.096),lamp(.68,h-.07),lamp(.57,h-.16),lamp(.25,h-.16)])
   }
  }
  if(s===1)f.box(trim,0,.125,-1.84,1.64,.057,.15)
  f.box(black,.36*s,.233,1.795,.21,.105,.09)
  f.box(trim,.36*s,.24,1.846,.135,.06,.02)
  wheel(f,width+.014,-1.11,s,.352,trim,model)
  wheel(f,width+.014,1.13,s,.36,trim,model)
  f.box(ink,s*width,hood+.032,-.43,.26,.083,.15)
  if(spoiler){
   const y=tail+spoiler+.1
   f.box(black,.55*s,tail+.04+spoiler/2,1.52,.066,spoiler,.14)
   f.box(ink,.46*s,y,1.54,.92,.064,model===0?.34:.21)
   f.poly(trim,[v(s*.94,y-.13,1.75),v(s*.94,y+.14,1.77),v(s*.94,y+.051,1.36),v(s*.94,y-.047,1.4)])
  }
 }
}
function jet(f,palette,skin){
 const [base,ink,trim,glass]=palette
 for(const s of [-1,1]){
  const p=(x,y,z)=>v(x*s,y,z)
  const rows=[[-2.16,.012,.29],[-1.45,.28,.46],[-.76,.46,.59],[-.27,.55,.87],[.55,.57,.84],[.94,.55,.58],[1.62,.56,.53]].map(([z,w,h])=>[p(0,.12,z),p(w,.25,z),p(.74*w,.47*h+.18,z),p(.57*w,h-.065,z),p(0,h,z)])
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
   let c=i===0?trim:j===0?black:j===1?ink:j===2?base:(i>=2&&i<=4)?glass:ink
   f.poly(c,[rows[i][j],rows[i+1][j],rows[i+1][j+1],rows[i][j+1]])
  }
  f.poly(ink,rows[6])
  const tip=p(1.49,.28,1.27),start=p(.42,.22,-.71),end=p(.4,.22,1.47)
  f.poly(ink,[start,tip,p(1.45,.19,1.54),end])
  f.poly(base,[p(.48,.261,-.68),tip,p(.52,.36,.55)])
  f.poly(trim,[p(.52,.363,.55),tip,p(1.04,.31,.99)])
  printPanel(f,skin,palette,p(.53,.362,.59),p(1.2,.33,1.21),p(1.29,.28,1.42),p(.52,.29,1.42),s)
  f.poly(trim,[tip,p(1.48,.56,1.49),p(1.45,.19,1.54)])
  f.poly(base,[p(.19,.24,-1.39),p(.71,.27,-.92),p(.21,.29,-1.04)])
  f.poly(ink,[p(.53,.31,.65),p(.88,.99,1.55),p(.89,.94,1.78),p(.58,.33,1.59)])
  f.poly(trim,[p(.53,.33,.65),p(.88,.995,1.55),p(.8,.79,1.5)])
  for(let j=0;j<9;j++){
   const at=(a,r,z)=>p(.314+Math.cos(a*.698)*r,.31+Math.sin(a*.698)*r,z)
   for(let [r1,r2,z1,z2,c] of [[.23,.245,1.33,1.69,grey],[.245,.19,1.69,1.8,black],[.19,.13,1.8,1.8,trim],[.13,0,1.8,1.72,black]])
    f.poly(c,[at(j,r1,z1),at(j+1,r1,z1),at(j+1,r2,z2),at(j,r2,z2)])
  }
 }
}
export function makeCar(id,skin){
 const f=new Fold(),pal=id===5&&skin===0?['#e9292c','#154499','#ffca19','#162638']:skins[skin]
 if(id===5)jet(f,pal,skin)
 else carBody(f,id,pal,skin)
 const body=f.finish()
 body.roll=(travel,steer)=>{
  for(const tire of f.wheels){
   tire.rotation.set(-travel/tire.radius,tire.position.z<0?steer:0,0,'YXZ')
  }
 }
 for(const tire of f.wheels)body.add(tire)
 if(id===5)body.scale.set(.88,1,.91)
 const exhaust=new T.Group()
 for(const s of [-1,1])for(let i=0;i<2;i++){
  const flame=new T.Mesh(new T.ConeGeometry(i?.116:.185,i?1.35:.88,5),new T.MeshBasicMaterial({color:i?'#a7faff':'#008bff'}))
  flame.rotation.x=Math.PI/2
  flame.position.set(s*(id===5?.28:.36),id===5?.31:.235,(id===5?1.61:1.85)+(i?.66:.42))
  exhaust.add(flame)
 }
 exhaust.visible=false
 body.add(exhaust);body.exhaust=exhaust
 return body
}
