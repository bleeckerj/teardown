import * as THREE from 'three';
import {group,mesh,box,ball,cylinder,ring,wire,plate,markPart,wear} from './parts.js';
export function createBody(actor,m,parts){
  const shell=markPart(group(actor),'armor',parts),sensors=markPart(group(actor),'sensors',parts),roof=markPart(group(actor),'roof',parts),bay=markPart(group(actor),'bay',parts);
  const paint=m.green.clone(),sidePaint=m.green.clone();
  const core=box(bay,[17.2,10.2,10.2],m.black,[0,34.2,0]);
  const front=plate(shell,[[-9.2,40.3],[8.4,40.3],[9.6,37],[9.6,29.7],[-9.5,29.7],[-10,34]],0.32,paint,5.55);
  const sidePanels=[];
  for(const side of [-1,1]){
    const sidePanel=box(shell,[0.38,10.9,11.2],sidePaint,[side*9.5,34.9,0]);sidePanels.push(sidePanel);
    box(shell,[1.2,4.2,8.9],m.yellow,[side*7.9,27.7,0]);
    box(shell,[1.9,3.1,9.4],m.darkGreen,[side*8.8,29.1,0]);
    const decal=mesh(shell,new THREE.PlaneGeometry(4.5,4.5),m.logo,[side*9.72,35.4,0.7]);decal.rotation.y=side*Math.PI/2;
    for(const y of [30.1,32.7,35.3,38.8])for(const z of [-4.7,4.7])cylinder(shell,0.13,0.16,m.steel,[side*9.8,y,z],[side,0,0]);
    for(let i=0;i<5;i++)box(shell,[0.18,0.24,2.1],m.black,[side*9.79,31.6+i*0.5,-2.5]);
    for(const z of [-3.6,3.6])cylinder(shell,0.18,0.25,m.steel,[side*8.7,27.2,z],[side,0,0]);
  }
  box(shell,[19,0.4,11.4],m.green,[0,40.45,0]);
  plate(shell,[[-7.7,29.4],[7.7,29.4],[6.9,25.2],[-6.8,25.2]],0.5,m.green,4.8);
  mesh(shell,new THREE.PlaneGeometry(8.8,1.25),m.letters,[0,28,5.36]);
  const badge=mesh(shell,new THREE.PlaneGeometry(4.4,4.4),m.logo,[0,36.3,5.94]);
  for(const x of [-8.8,8.5])for(const y of [30.2,32.8,35.5,39.8])cylinder(shell,0.13,0.16,m.steel,[x,y,6.03],[0,0,1]);
  for(const x of [-5.9,5.9]){
    box(shell,[0.7,0.35,0.34],m.black,[x,26.8,5.53]);
    cylinder(shell,0.23,0.75,m.steel,[x,26.6,5.6],[1,0,0]);
  }
  wear(shell,[-8.8,8.4,30,40,5.93],90,m.chip);wear(shell,[-6.7,6.7,25.5,28.6,5.4],40,m.chip,73);
  box(sensors,[7.1,2.8,0.4],m.black,[0,32.2,6.07]);box(sensors,[6.5,2.25,0.2],m.steel,[0,32.2,6.33]);box(sensors,[6.2,2,0.16],m.black,[0,32.2,6.48]);
  for(const x of [-2.3,2.3])for(const y of [31.6,32.8]){
    cylinder(sensors,0.39,0.16,m.steel,[x,y,6.63],[0,0,1]);ball(sensors,0.28,m.lens,[x,y,6.77],[1,1,0.35]);
  }
  for(const x of [-0.8,0,0.8])box(sensors,[0.5,0.9,0.18],m.lens,[x,32.2,6.68]);
  for(const x of [-3.25,3.25])for(const y of [31.1,33.3])cylinder(sensors,0.1,0.14,m.chrome,[x,y,6.55],[0,0,1]);
  cylinder(roof,0.95,0.45,m.black,[-6,40.95,2]);cylinder(roof,0.74,1.7,m.blue,[-6,42,2]);ball(roof,0.74,m.blue,[-6,42.85,2],[1,0.55,1]);
  for(const x of [-0.45,0,0.45])box(roof,[0.07,1.25,0.1],m.chrome,[-6+x,42,2]);
  cylinder(roof,0.65,0.6,m.black,[4.1,41.1,-2.6]);cylinder(roof,0.11,9.9,m.black,[4.1,46.3,-2.6]);ball(roof,0.13,m.black,[4.1,51.3,-2.6]);
  for(let i=0;i<4;i++)wire(roof,[[-5+i*0.6,40.9,-2.8],[-5.4+i*0.5,43.3,-1.1],[0,43.6,0.7],[5-i*0.4,40.9,-0.2]],0.24,m.rubber);
  for(const x of [-6,6])for(const z of [-3.7,3.7])cylinder(roof,0.14,0.25,m.chrome,[x,40.8,z]);
  // The inferred service bay is exposed by section and transparency controls.
  box(bay,[13.5,0.5,8.3],m.steel,[0,29.8,0]);box(bay,[7,3.3,3.5],m.steel,[-2,32.3,0]);
  for(let i=0;i<4;i++){cylinder(bay,0.52,2.3,m.black,[-4+i*1.6,34.6,1]);ring(bay,0.49,0.08,m.yellow,[-4+i*1.6,35.4,1],[0,1,0]);}
  box(bay,[4.1,3.8,0.5],m.pcb,[4.3,34.1,1.5]);for(let i=0;i<6;i++)box(bay,[0.6,0.45,0.4],m.black,[3.2+(i%2)*1.25,33.1+Math.floor(i/2)*1.1,1.98]);
  const hoses=markPart(group(bay),'hydraulics',parts),wiring=markPart(group(bay),'wiring',parts);
  for(const side of [-1,1]){
    wire(hoses,[[side*2,34,1],[side*5,32,3],[side*6.5,28,2],[side*6.6,25,1.2]],0.25,m.rubber);
    wire(wiring,[[side*4,35,2.3],[side*6.8,36,3],[side*7,29.1,3.5]],0.09,m.yellow);
  }
  box(bay,[14,1,2.2],m.black,[0,26.1,-0.8]);
  function update(s,display){
    shell.position.z=display.explode*3;roof.position.y=display.explode*5.5;sensors.position.z=display.explode*4;
    front.visible=badge.visible=!display.section;
    core.visible=!display.section&&!display.transparent;
    for(const material of [paint,sidePaint]){material.transparent=display.transparent;material.opacity=display.transparent?0.22:1;material.depthWrite=!display.transparent;}
    hoses.visible=display.hydraulics||display.section;wiring.visible=display.wiring||display.section;
    m.blue.emissive.setHex(s.powered?0x003d72:0x000000);m.blue.emissiveIntensity=s.powered?0.45:0;
  }
  return {shell,sensors,roof,bay,update};
}
