import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const pending=new Map(),geometries={washer:new THREE.CylinderGeometry(1,1,1,20),hex:new THREE.CylinderGeometry(1,1,1,6),socket:new THREE.CylinderGeometry(1,1,1,6)};
const axisY=new THREE.Vector3(0,1,0),matrix=new THREE.Matrix4(),position=new THREE.Vector3(),scale=new THREE.Vector3(),quaternion=new THREE.Quaternion();
function instance(parent,kind,material,point,axis,size){
  let batches=pending.get(parent);if(!batches){batches=new Map();pending.set(parent,batches);}const key=kind+'/'+material.uuid;
  let batch=batches.get(key);if(!batch){batch={kind,material,matrices:[]};batches.set(key,batch);}
  quaternion.setFromUnitVectors(axisY,new THREE.Vector3(...axis).normalize());position.set(...point);scale.set(...size);matrix.compose(position,quaternion,scale);batch.matrices.push(matrix.clone());
}
export function fastener(parent,m,point,axis=[0,0,1],radius=0.14){
  const offset=n=>point.map((v,i)=>v+axis[i]*n);
  instance(parent,'washer',m.darkSteel,point,axis,[radius*1.45,radius*0.25,radius*1.45]);
  instance(parent,'hex',m.steel,offset(radius*0.35),axis,[radius,radius*0.64,radius]);
  instance(parent,'socket',m.black,offset(radius*0.7),axis,[radius*0.44,radius*0.07,radius*0.44]);
}
export function finishHardware(){
  for(const [parent,batches] of pending)for(const batch of batches.values()){
    const object=new THREE.InstancedMesh(geometries[batch.kind],batch.material,batch.matrices.length);batch.matrices.forEach((m,i)=>object.setMatrixAt(i,m));object.castShadow=object.receiveShadow=true;object.instanceMatrix.needsUpdate=true;parent.add(object);
  }pending.clear();
}
export function rounded(parent,size,material,point=[0,0,0],radius=0.12){
  const object=new THREE.Mesh(new RoundedBoxGeometry(...size,3,Math.min(radius,Math.min(...size)*0.32)),material);object.position.set(...point);object.castShadow=object.receiveShadow=true;parent.add(object);return object;
}
export function edgeScuffs(parent,points,z,m,seed=11){
  let state=seed;const random=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;};
  const positions=[];
  for(let i=0;i<points.length;i++){
    const a=new THREE.Vector3(...points[i],z),b=new THREE.Vector3(...points[(i+1)%points.length],z),length=a.distanceTo(b),count=Math.floor(length*3);
    for(let j=0;j<count;j++){if(random()>0.48)continue;const t=random(),span=Math.min(0.065,(0.035+random()*0.11)/length);positions.push(...a.clone().lerp(b,t).toArray(),...a.clone().lerp(b,Math.min(1,t+span)).toArray());}
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));const lines=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:0x93917d,transparent:true,opacity:0.66}));parent.add(lines);return lines;
}
