import * as THREE from 'three';
export function materials(){
  const standard=(color,metalness=0,roughness=0.4)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
  return {white:new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.23,metalness:0.12,clearcoat:0.6}),
    ink:standard(0x191e24,0.55,0.32),carbon:standard(0x353e46,0.3,0.46),metal:standard(0xa6b1bc,0.85,0.26),
    orange:standard(0xf45b29,0.25,0.31),pcb:standard(0x183f37,0.25),
    lens:new THREE.MeshPhysicalMaterial({color:0x07121c,metalness:0.55,roughness:0.09,clearcoat:1}),
    led:new THREE.MeshStandardMaterial({color:0x71d5a5,emissive:0x3fbd86,emissiveIntensity:1.2}),
    membrane:new THREE.MeshPhysicalMaterial({color:0xd5e4ec,metalness:0.15,roughness:0.25,transparent:true,opacity:0.18,side:THREE.DoubleSide,depthWrite:false})};
}
export function mesh(parent,geometry,material,position=[0,0,0]){
  const object=new THREE.Mesh(geometry,material);object.position.set(...position);object.castShadow=!material.transparent;object.receiveShadow=true;parent.add(object);return object;
}
export function ball(parent,radius,material,position,scale=[1,1,1]){const object=mesh(parent,new THREE.SphereGeometry(radius,24,16),material,position);object.scale.set(...scale);return object;}
export const box=(parent,size,material,position)=>mesh(parent,new THREE.BoxGeometry(...size),material,position);
export function cylinder(parent,radius,length,material,position=[0,0,0],axis=[0,1,0]){
  const object=mesh(parent,new THREE.CylinderGeometry(radius,radius,length,32),material,position);object.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...axis).normalize());return object;
}
export function ring(parent,radius,tube,material,position=[0,0,0],axis=[1,0,0]){
  const object=mesh(parent,new THREE.TorusGeometry(radius,tube,10,56),material,position);object.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(...axis).normalize());return object;
}
export function wire(parent,points,radius,material){
  return mesh(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),32,radius,6,false),material);
}
const UP=new THREE.Vector3(0,1,0);
export function link(object,a,b){
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),direction=end.clone().sub(start);
  object.position.copy(start).add(end).multiplyScalar(0.5);object.quaternion.setFromUnitVectors(UP,direction.clone().normalize());object.scale.y=direction.length();
}
export const group=parent=>{const object=new THREE.Group();parent.add(object);return object;};
