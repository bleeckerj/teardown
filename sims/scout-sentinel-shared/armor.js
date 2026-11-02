import * as THREE from 'three';
import {group,box,plate,mesh,cylinder} from './parts.js';
import {fastener,edgeScuffs} from './hardware.js';
export function createArmor(shell,m){
  const paint=m.green.clone(),sidePaint=m.green.clone(),front=group(shell),upper=group(front),lower=group(front);
  upper.position.set(0,37.35,4.75);upper.rotation.x=-.22;
  const upperShape=[[-9.6,-2.7],[9.6,-2.7],[8.6,2.7],[-8.6,2.7]];
  plate(upper,upperShape,.31,paint);edgeScuffs(upper,upperShape,.4,m,83);
  mesh(upper,new THREE.PlaneGeometry(4.8,4.8),m.logo,[0,-.05,.405]);
  for(const x of [-8.6,8.6])for(const y of [-2.25,0,2.1])fastener(upper,m,[x,y,.43],[0,0,1],.13);
  for(const x of [-5.8,5.8])fastener(upper,m,[x,2.18,.43],[0,0,1],.11);
  const lowerShape=[[-9.7,29.8],[9.7,29.8],[9.7,34.5],[-9.7,34.5]];lower.position.z=5.5;
  plate(lower,lowerShape,.28,paint);edgeScuffs(lower,lowerShape,.37,m,107);
  for(const x of [-9.25,9.25])for(const y of [30.3,32.1,34.05])fastener(lower,m,[x,y,.42],[0,0,1],.13);
  const belly=group(shell),bellyShape=[[-8.7,29.3],[8.7,29.3],[7.2,24.8],[-7.2,24.8]];
  box(shell,[18.6,.5,.8],m.black,[0,29.55,5.15]);
  belly.position.z=4.8;plate(belly,bellyShape,.37,paint);edgeScuffs(belly,bellyShape,.46,m,53);mesh(belly,new THREE.PlaneGeometry(8.6,1.1),m.letters,[0,28.1,.5]);
  for(const x of [-6.3,6.3]){
    box(belly,[.75,1.7,.35],m.darkSteel,[x,26.4,.58]);cylinder(belly,.22,1.0,m.black,[x,26.55,.95],[1,0,0]);box(belly,[.48,.7,.48],m.black,[x,25.75,.8]);
    for(const y of [25.1,28.8])fastener(belly,m,[x*1.14,y,.5],[0,0,1],.13);
  }
  for(const side of [-1,1]){
    const panel=group(shell);panel.position.x=side*9.65;panel.rotation.y=side*Math.PI/2;
    const points=[[-5.3,29.8],[-5.3,38.8],[-4.2,40],[4.0,40],[5.55,34.7],[5.4,29.8]].map(([z,y])=>[-side*z,y]);
    plate(panel,points,.32,sidePaint);edgeScuffs(panel,points,.41,m,side>0?39:57);
    mesh(panel,new THREE.PlaneGeometry(4.1,4.1),m.logo,[-side*.1,35.7,.43]);
    for(const z of [-4.8,4.8])for(const y of [30.3,32.2,34.3,38.4])fastener(panel,m,[-side*z,y,.43],[0,0,1],.13);
    for(let i=0;i<6;i++)box(panel,[.13,.27,.12],m.black,[-side*3.7,36+i*.41,.47]);
    for(const z of [-4.6,4.6]){box(panel,[.45,1.5,.2],m.black,[-side*z,32.5,.5]);fastener(panel,m,[-side*z,31.55,.52],[0,0,1],.13);}
    const mount=group(shell);mount.position.set(side*8.55,26.7,.6);mount.rotation.y=side*Math.PI/2;
    const bracket=[[-3.8,-2.1],[3.4,-2.1],[4.0,1.5],[2.5,2.5],[-3.8,2.5]];plate(mount,bracket,.6,m.yellow);edgeScuffs(mount,bracket,.69,m,21);
    for(const x of [-3.3,2.7])for(const y of [-1.5,1.8])fastener(mount,m,[x,y,.74],[0,0,1],.19);
  }
  box(shell,[17.2,.36,9.2],paint,[0,40.2,-.6]);
  const rear=plate(shell,[[-9.3,30],[9.3,30],[8.8,39.8],[-8.8,39.8]],.32,sidePaint,-5.55);rear.rotation.y=Math.PI;
  return {front,paint,sidePaint};
}
