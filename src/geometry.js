import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {PI}=Math
export const group=(root,x=0,y=0,z=0)=>{
 const g=new T.Group();g.position.set(x,y,z);root.add(g);return g
}
export function put(root,geo,color,x,y,z){
 const mat=color.isMaterial?color:new T.MeshLambertMaterial(color.isTexture?{map:color}:{color})
 const m=new T.Mesh(geo,mat);root.add(m);m.position.set(x,y,z);return m
}
export function box(root,color,x,y,z,w,h,d){
 return put(root,new T.BoxGeometry(w,h,d),color,x,y,z)
}
export function plane(root,color,x,y,z,w,d){
 const m=put(root,new T.PlaneGeometry(w,d),color,x,y,z);m.rotation.x=-PI/2;return m
}
export function cylinder(root,color,x,y,z,r,h,sides=12,r2=r){
 return put(root,new T.CylinderGeometry(r2,r,h,sides),color,x,y,z)
}
export function align(obj,track,d,x=0,y=0){
 const a=track.place(d,x)
 obj.position.set(a.x,a.y+y,a.z)
 obj.rotation.set(Math.atan(track.gradeAt(d,x)),a.yaw,0,'YXZ')
 return obj
}
// Batch static classroom geometry so even a desk full of pencils costs few draw calls.
export function batch(root){
 root.updateWorldMatrix(true,true)
 const inv=new T.Matrix4().copy(root.matrixWorld).invert()
 const sets=new Map(),remove=[]
 root.traverse(m=>{
  if(!m.isMesh||m.material.transparent)return
  const mat=m.material,k=mat.map||mat.type
  if(!sets.has(k))sets.set(k,[])
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld))
  const array=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<array.length;i+=3)mat.color.toArray(array,i)
  g.setAttribute('color',new T.BufferAttribute(array,3))
  sets.get(k).push(g); remove.push(m)
 })
 for(const m of remove){m.removeFromParent();m.geometry.dispose();m.material.dispose()}
 for(const [k,list] of sets){
  const mat=new T.MeshLambertMaterial({vertexColors:true,map:k.isTexture?k:null,side:T.DoubleSide})
  put(root,mergeGeometries(list),mat,0,0,0)
  for(const g of list)g.dispose()
 }
}
