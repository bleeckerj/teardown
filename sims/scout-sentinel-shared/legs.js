import * as THREE from 'three';
import {group,cylinder,wire,link,markPart} from './parts.js';
import {DIMENSIONS} from './model.js';
import {joint,linkage,guard as makeGuard,foot as makeFoot} from './leg-components.js';
import {actuator} from './actuator.js';
export function createLegs(actor,m,parts){
  const legs=[];
  for(const side of [1,-1]){
    const prefix=side>0?'lh':'rh',root=markPart(group(actor),prefix+'-leg',parts);
    const hip=markPart(joint(root,m,3.25),prefix+'-hip',parts),knee=markPart(joint(root,m,1.9),prefix+'-knee',parts),ankle=markPart(joint(root,m,1.4),prefix+'-ankle',parts);
    const thigh=linkage(root,m,DIMENSIONS.thigh,4.7,true),shank=linkage(root,m,DIMENSIONS.shank,4.3);
    const guard=markPart(makeGuard(root,m,DIMENSIONS.thigh,side),prefix+'-guard',parts),ram=actuator(root,m,side,parts),foot=markPart(makeFoot(root,m),prefix+'-foot',parts);
    const ankleLinks=[];for(const x of [-1,1])for(const z of [-.8,1.4]){const strut=cylinder(root,.22,1,m.darkSteel);ankleLinks.push({strut,x,z});}
    const retaining=cylinder(root,.23,4.8,m.chrome,[0,0,0],[1,0,0]);if(side>0)markPart(retaining,'pin',parts);
    const hoses=group(root),supply=wire(hoses,[[0,0,0],[0,1,0],[0,2,0]],.2,m.rubber);let hoseKey='';
    const fit=(object,a,b)=>{link(object,a,b);object.scale.y=1;};
    function update(leg,s,d){
      hip.position.set(...leg.root);knee.position.set(...leg.knee);ankle.position.set(...leg.ankle);fit(thigh,leg.root,leg.knee);fit(shank,leg.knee,leg.ankle);
      fit(guard,leg.root,leg.knee);guard.position.x+=side*((side>0&&s.guardRemoved?7:0)+d.explode*2);
      ram.update(leg,s,d);foot.position.set(...leg.foot);
      for(const object of ankleLinks){const a=[leg.ankle[0]+object.x,leg.ankle[1],leg.ankle[2]+object.z],b=[leg.foot[0]+object.x,leg.foot[1]+1.3,leg.foot[2]+object.z];link(object.strut,a,b);}
      retaining.position.set(leg.end[0]+side*(side>0&&s.pinOut?4.8:0),leg.end[1],leg.end[2]);
      const key=[...leg.anchor,...leg.end,s.actuatorRemoved,s.lineDisconnected,d.explode].join('/');
      if(key!==hoseKey){
        hoseKey=key;const endpoint=new THREE.Vector3(1.16,1.1,0).applyQuaternion(ram.root.quaternion).add(ram.root.position);
        if(side>0&&s.lineDisconnected)endpoint.set(side*8.9,20.7,-1.1);
        const start=new THREE.Vector3(side*7.6,26.1,-.2),curve=new THREE.CatmullRomCurve3([start,new THREE.Vector3(side*9,24.5,-1.8),new THREE.Vector3(endpoint.x+side*.7,endpoint.y+1.4,endpoint.z-1),endpoint]);
        supply.geometry.dispose();supply.geometry=new THREE.TubeGeometry(curve,32,.2,10,false);
      }
    }
    legs.push({root,hip,knee,ankle,thigh,shank,guard,ram,foot,update});
  }
  return {legs,update(frame,s,d){legs.forEach((leg,i)=>leg.update(frame.legs[i],s,d));}};
}
