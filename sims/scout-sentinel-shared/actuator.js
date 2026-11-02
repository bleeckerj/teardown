import * as THREE from 'three';
import {group,mesh,box,cylinder,ring,wire,markPart} from './parts.js';
import {fastener} from './hardware.js';
export function actuator(parent,m,side,parts){
  const root=markPart(group(parent),side>0?'lh-cylinder':'rh-cylinder',parts),barrelMat=m.green.clone();barrelMat.side=THREE.DoubleSide;
  const full=new THREE.CylinderGeometry(.79,.79,6.2,48),section=new THREE.CylinderGeometry(.79,.79,6.2,48,1,true,Math.PI*1.15,Math.PI),barrel=mesh(root,full,barrelMat,[0,3.1,0]);
  for(const y of [.18,5.98]){
    cylinder(root,.86,.37,m.darkSteel,[0,y,0]);cylinder(root,.73,.16,m.steel,[0,y+.2,0]);
    for(let i=0;i<6;i++){const angle=i/6*Math.PI*2;fastener(root,m,[Math.cos(angle)*.63,y+.3,Math.sin(angle)*.63],[0,1,0],.095);}
  }
  for(const y of [5.45,5.57,5.69,5.81])ring(root,.8,.035,m.black,[0,y,0],[0,1,0]);
  const rod=cylinder(root,.27,1,m.chrome),piston=cylinder(root,.68,.32,m.steel),seal=group(root);ring(seal,.7,.08,m.yellow,[0,0,0],[0,1,0]);if(side>0)markPart(seal,'seal',parts);
  const clevis=group(root);for(const x of [-.53,.53])box(clevis,[.37,1.1,1.0],m.darkGreen,[x,0,0]);cylinder(clevis,.3,1.9,m.darkSteel,[0,0,0],[1,0,0]);
  for(const x of [-.83,.83])fastener(clevis,m,[x,0,0],[Math.sign(x),0,0],.17);
  const port=cylinder(root,.24,.6,m.steel,[.86,1.1,0],[1,0,0]);box(root,[.36,.45,.4],m.darkSteel,[1.15,1.1,0]);
  for(const x of [.86,1.01])ring(root,.24,.035,m.black,[x,1.1,0],[1,0,0]);
  wire(root,[[1.15,1.1,0],[1.75,2.5,-.3],[1.6,5.3,-.8],[.85,5.7,-.7]],.14,m.rubber);
  const axis=new THREE.Vector3(0,1,0),delta=new THREE.Vector3();
  function update(leg,s,d){
    delta.set(...leg.end).sub(new THREE.Vector3(...leg.anchor));const length=delta.length();root.position.set(...leg.anchor);root.quaternion.setFromUnitVectors(axis,delta.normalize());
    if(side>0){root.position.x+=(s.actuatorRemoved?7.8:0)+d.explode*3.5;root.position.z+=s.actuatorRemoved?2.5:0;}
    barrel.geometry=d.section&&side>0?section:full;barrelMat.transparent=d.transparent;barrelMat.opacity=d.transparent?.24:1;barrelMat.depthWrite=!d.transparent;
    const pistonY=2.8+(length-12.5);piston.position.y=seal.position.y=pistonY;rod.position.y=(pistonY+length)/2;rod.scale.y=length-pistonY;clevis.position.y=length;
    seal.children[0].material=s.repaired?m.black:m.yellow;
  }
  return {root,barrel,rod,piston,seal,clevis,port,update};
}
