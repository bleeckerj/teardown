import * as THREE from 'three';
import {group,mesh,box,ball,cylinder,ring,wire,link,plate,markPart,wear} from './parts.js';
import {distance} from './model.js';
function joint(parent,m,radius){
  const root=group(parent);cylinder(root,radius,1.5,m.black,[0,0,0],[1,0,0]);
  for(const side of [-1,1]){
    cylinder(root,radius*0.9,0.25,m.green,[side*0.86,0,0],[1,0,0]);ring(root,radius*0.77,0.09,m.steel,[side,0,0]);cylinder(root,radius*0.34,0.3,m.steel,[side*1.08,0,0],[1,0,0]);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;cylinder(root,0.09,0.13,m.chrome,[side*1.04,Math.cos(a)*radius*0.69,Math.sin(a)*radius*0.69],[1,0,0]);}
  }
  return root;
}
function structuralBone(parent,m,width){
  const root=group(parent);
  for(const x of [-width*0.34,width*0.34]){cylinder(root,0.19,1,m.chrome,[x,0,-0.48]);box(root,[0.45,0.84,0.9],m.darkGreen,[x,0,0]);}
  box(root,[width,0.68,0.9],m.green,[0,0,0.45]);
  for(const y of [-0.39,-0.2,0,0.2,0.39])box(root,[width*0.85,0.012,0.12],m.black,[0,y,0.98]);
  return root;
}
function actuator(parent,m,side,parts){
  const root=markPart(group(parent),side>0?'lh-cylinder':'rh-cylinder',parts),barrelMat=m.green.clone();barrelMat.side=THREE.DoubleSide;
  const full=new THREE.CylinderGeometry(0.77,0.77,6.2,32),section=new THREE.CylinderGeometry(0.77,0.77,6.2,32,1,true,Math.PI*1.15,Math.PI);
  const barrel=mesh(root,full,barrelMat,[0,3.1,0]);
  for(const y of [0.2,6]){cylinder(root,0.84,0.35,m.steel,[0,y,0]);ring(root,0.77,0.08,m.black,[0,y,0],[0,1,0]);}
  const rod=cylinder(root,0.27,1,m.chrome),piston=cylinder(root,0.66,0.28,m.steel);
  const seal=group(root);ring(seal,0.68,0.08,m.yellow,[0,0,0],[0,1,0]);if(side>0)markPart(seal,'seal',parts);
  const clevis=group(root);box(clevis,[1.2,0.8,1.1],m.green,[0,0,0]);cylinder(clevis,0.23,1.8,m.steel,[0,0,0],[1,0,0]);
  const port=cylinder(root,0.23,0.6,m.steel,[0.86,1.1,0],[1,0,0]);
  const hose=wire(root,[[1.15,1.1,0],[1.7,2.6,-0.3],[1.8,5,-0.7],[1.4,6,-0.8]],0.15,m.rubber);
  function update(leg,s,d){
    const delta=new THREE.Vector3(...leg.end).sub(new THREE.Vector3(...leg.anchor)),length=delta.length();root.position.set(...leg.anchor);root.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    if(side>0){root.position.x+=side*((s.actuatorRemoved?7.8:0)+d.explode*3.5);root.position.z+=(s.actuatorRemoved?2.5:0);}
    barrel.geometry=d.section&&side>0?section:full;barrelMat.transparent=d.transparent;barrelMat.opacity=d.transparent?0.24:1;barrelMat.depthWrite=!d.transparent;
    const pistonY=2.8+(length-12.5);piston.position.y=pistonY;seal.position.y=pistonY;seal.children[0].material=m.yellow;
    rod.position.y=(pistonY+length)/2;rod.scale.y=length-pistonY;clevis.position.y=length;hose.visible=d.hydraulics||d.section||s.lineDisconnected;port.visible=true;
    seal.children[0].material= s.repaired?m.black:m.yellow;
  }
  return {root,barrel,rod,piston,seal,clevis,port,update};
}
export function createLegs(actor,m,parts){
  const legs=[];
  for(const side of [1,-1]){
    const prefix=side>0?'lh':'rh',root=markPart(group(actor),prefix+'-leg',parts);
    const hip=markPart(joint(root,m,2.9),prefix+'-hip',parts),knee=markPart(joint(root,m,1.6),prefix+'-knee',parts),ankle=markPart(joint(root,m,1.25),prefix+'-ankle',parts);
    const thigh=structuralBone(root,m,3.4),shank=structuralBone(root,m,2.6);
    const guard=markPart(group(root),prefix+'-guard',parts);
    const armor=plate(guard,[[-1.8,0.5],[1.8,0.5],[1.7,-0.28],[0.9,-0.5],[-1.2,-0.5],[-1.8,-0.15]],0.23,m.green,0.8);
    wear(guard,[-1.55,1.55,-0.4,0.45,1.12],32,m.chip,side>0?41:67);
    const mark=mesh(guard,new THREE.PlaneGeometry(2,0.19),m.logo,[0,0.18,1.14]);
    const ram=actuator(root,m,side,parts);
    const foot=markPart(group(root),prefix+'-foot',parts);
    const ankleLinks=[];for(const x of [-1,1])for(const z of [-0.8,1.4]){const strut=cylinder(root,0.16,1,m.steel);ankleLinks.push({strut,x,z});}
    for(const x of [-1.25,0,1.25]){
      box(foot,[1.05,0.55,6.1],m.green,[x,0.48,1.1]);box(foot,[1.1,0.16,6.3],m.black,[x,0.12,1.1]);
      const toe=plate(foot,[[-0.53,0.2],[0.53,0.2],[0.46,0.66],[-0.48,0.66]],1.0,m.green,3.7);toe.position.x=x;
      for(const z of [-1.25,0.5,2.5])cylinder(foot,0.11,0.15,m.steel,[x,0.82,z]);
    }
    box(foot,[4.2,0.7,1.4],m.darkGreen,[0,0.8,-0.9]);
    const retaining=cylinder(root,0.22,4.8,m.chrome,[0,0,0],[1,0,0]);if(side>0)markPart(retaining,'pin',parts);
    const hoses=group(root),supply=wire(hoses,[[0,0,0],[0,1,0],[0,2,0]],0.18,m.rubber);let hoseKey='';
    function update(leg,s,d){
      hip.position.set(...leg.root);knee.position.set(...leg.knee);ankle.position.set(...leg.ankle);link(thigh,leg.root,leg.knee);link(shank,leg.knee,leg.ankle);
      link(guard,leg.root,leg.knee);guard.scale.y=distance(leg.root,leg.knee)*0.82;guard.position.z+=0.65;guard.position.x+=side*((side>0&&s.guardRemoved?7:0)+d.explode*2);
      ram.update(leg,s,d);foot.position.set(...leg.foot);
      for(const linkObject of ankleLinks){const a=[leg.ankle[0]+linkObject.x,leg.ankle[1],leg.ankle[2]+linkObject.z],b=[leg.foot[0]+linkObject.x,leg.foot[1]+0.9,leg.foot[2]+linkObject.z];link(linkObject.strut,a,b);}
      retaining.position.set(leg.end[0]+side*(side>0&&s.pinOut?4.8:0),leg.end[1],leg.end[2]);hoses.visible=d.hydraulics||s.lineDisconnected;
      const key=[...leg.anchor,...leg.end,s.actuatorRemoved,s.lineDisconnected,d.explode].join('/');
      if(key!==hoseKey){
        hoseKey=key;const endpoint=new THREE.Vector3(1.16,1.1,0).applyQuaternion(ram.root.quaternion).add(ram.root.position);
        if(side>0&&s.lineDisconnected)endpoint.set(side*8.9,20.7,-1.1);
        const start=new THREE.Vector3(side*7.6,26.1,-0.2),curve=new THREE.CatmullRomCurve3([start,new THREE.Vector3(side*9,24.5,-1.8),new THREE.Vector3(endpoint.x+side*0.7,endpoint.y+1.4,endpoint.z-1),endpoint]);
        supply.geometry.dispose();supply.geometry=new THREE.TubeGeometry(curve,24,0.18,8,false);
      }
    }
    legs.push({root,hip,knee,ankle,thigh,shank,guard,ram,foot,update});
  }
  return {legs,update(frame,s,d){legs.forEach((leg,i)=>leg.update(frame.legs[i],s,d));}};
}
