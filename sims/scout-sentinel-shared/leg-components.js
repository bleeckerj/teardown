import * as THREE from 'three';
import {group,box,cylinder,ring,wire,plate,mesh} from './parts.js';
import {fastener,edgeScuffs} from './hardware.js';
export function joint(parent,m,radius){
  const root=group(parent);cylinder(root,radius*.93,2.8,m.black,[0,0,0],[1,0,0]);
  for(const side of [-1,1]){
    cylinder(root,radius,.58,m.darkGreen,[side*1.2,0,0],[1,0,0]);ring(root,radius*.86,.15,m.darkSteel,[side*1.55,0,0]);
    cylinder(root,radius*.69,.25,m.green,[side*1.62,0,0],[1,0,0]);cylinder(root,radius*.37,.39,m.darkSteel,[side*1.83,0,0],[1,0,0]);
    cylinder(root,radius*.23,.1,m.steel,[side*2.08,0,0],[1,0,0]);
    for(let i=0;i<10;i++){const a=i*Math.PI/5;fastener(root,m,[side*1.83,Math.cos(a)*radius*.55,Math.sin(a)*radius*.55],[side,0,0],Math.min(.15,radius*.08));}
    if(radius>1.4&&radius<2){
      const rocker=group(root);rocker.position.x=side*2.15;rocker.rotation.y=side*Math.PI/2;
      const profile=[[-2.25,-.76],[1.85,-.76],[2.7,-.1],[2.1,.8],[-1.8,.8],[-2.6,.1]];plate(rocker,profile,.32,m.green);edgeScuffs(rocker,profile,.41,m,29);
      for(const x of [-1.8,1.8])fastener(rocker,m,[x,0,.46],[0,0,1],.19);
    }
  }return root;
}
export function linkage(parent,m,length,width,upper=false){
  const root=group(parent),shape=[[-.53,-length/2+.6],[.53,-length/2+.6],[.72,-length/2+1.5],[.54,length/2-1],[-.54,length/2-1],[-.72,-length/2+1.5]];
  for(const side of [-1,1]){
    const rail=group(root);rail.position.x=side*width*.41;rail.rotation.y=side*Math.PI/2;
    plate(rail,shape,.35,m.darkGreen);edgeScuffs(rail,shape,.44,m,side>0?19:43);
    for(const y of [-length*.3,0,length*.3])fastener(rail,m,[0,y,.5],[0,0,1],.12);
    for(const z of [-.7,.7]){cylinder(root,.15,length-1.8,m.darkSteel,[side*width*.32,0,z]);ring(root,.25,.08,m.steel,[side*width*.32,length*.25,z],[0,1,0]);}
  }
  for(let i=0;i<6;i++)box(root,[width*.65,.32,.5],m.black,[0,-length*.35+i*length*.14,-.35]);
  for(const side of [-1,1]){
    const face=group(root);face.position.set(side*width*.29,0,-.95);face.rotation.y=Math.PI;
    const cheek=[[-.46,-length*.43],[.46,-length*.43],[.59,-length*.32],[.43,length*.41],[-.43,length*.41],[-.59,length*.3]];
    plate(face,cheek,.22,m.green);edgeScuffs(face,cheek,.31,m,side>0?43:67);
    for(const y of [-length*.35,0,length*.35])fastener(face,m,[0,y,.36],[0,0,1],.12);
  }
  for(const side of [-1,1])wire(root,[[side*.65,-length*.42,-.9],[side*.85,-length*.1,-1.15],[side*.75,length*.42,-.9]],.12,m.rubber);
  if(upper)box(root,[width*.55,1.4,1.2],m.darkSteel,[0,-length*.3,0]);
  return root;
}
export function guard(parent,m,length,side){
  const root=group(parent),panel=group(root);panel.position.x=side*2.25;panel.rotation.y=side*Math.PI/2;
  const shape=[[-1.8,-length*.43],[1.8,-length*.43],[3,-length*.3],[3.2,-length*.14],[1.5,length*.43],[-1.2,length*.43],[-2.15,length*.14],[-2.65,-length*.22]];
  plate(panel,shape,.48,m.green);edgeScuffs(panel,shape,.57,m,side>0?73:37);
  for(const [x,y] of [[-1.1,-length*.36],[1.15,-length*.36],[2.06,-length*.14],[.85,length*.33],[-.6,length*.33],[-1.65,-length*.1]])fastener(panel,m,[x,y,.62],[0,0,1],.15);
  const badge=mesh(panel,new THREE.PlaneGeometry(2.7,2.7),m.logo,[.1,-length*.02,.59]);badge.rotation.z=Math.PI;
  for(let i=0;i<5;i++){const rib=box(panel,[.09,1.15,.15],m.darkGreen,[-1+i*.43,-length*.3,.58]);rib.rotation.z=(i-2)*.13;}
  return root;
}
export function foot(parent,m){
  const root=group(parent);
  for(const x of [-1.3,1.3]){
    const shoe=group(root);shoe.position.x=x+.95;shoe.rotation.y=-Math.PI/2;
    const shape=[[-2.85,.16],[5.1,.16],[5.15,.48],[3.4,1.1],[1.3,1.4],[-1.9,.85],[-2.85,.5]];
    plate(shoe,shape,1.9,m.green);edgeScuffs(shoe,shape,1.99,m,x>0?17:59);
    for(const [z,y] of [[-2.1,.6],[0,.8],[3,.7]])fastener(shoe,m,[z,y,2.04],[0,0,1],.16);
    box(root,[1.94,.15,7.95],m.black,[x,.12,1.1]);
    for(const z of [-1.5,.5,2.5]){const strap=box(root,[1.85,.1,.42],m.darkSteel,[x,.85,z]);strap.rotation.x=-.08;}
  }
  cylinder(root,.58,4.1,m.darkSteel,[0,1.55,.5],[1,0,0]);
  for(const side of [-1,1]){
    cylinder(root,.73,.3,m.darkGreen,[side*2,1.55,.5],[1,0,0]);fastener(root,m,[side*2.18,1.55,.5],[side,0,0],.22);
    const bar=box(root,[.3,.52,4.5],m.black,[side*.78,1,-.65]);bar.rotation.x=.18;
    wire(root,[[side*.6,1.1,-1.9],[side*.4,1.9,-.6],[side*.4,1.3,.2]],.12,m.rubber);
  }return root;
}
