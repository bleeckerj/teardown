import * as THREE from 'three';
import {group,box,ball,cylinder,ring,wire,markPart} from './parts.js';
import {fastener} from './hardware.js';
import {createArmor} from './armor.js';
import {createRoof} from './roof.js';
export function createBody(actor,m,parts){
  const shell=markPart(group(actor),'armor',parts),sensors=markPart(group(actor),'sensors',parts),roof=markPart(group(actor),'roof',parts),bay=markPart(group(actor),'bay',parts);
  const armor=createArmor(shell,m);createRoof(roof,m);sensors.scale.x=1.28;
  const core=box(bay,[17.1,10.0,9.8],m.black,[0,34.5,-.3]);
  box(sensors,[6.9,2.9,.32],m.darkSteel,[0,32.1,5.98]);box(sensors,[6.35,2.37,.22],m.black,[0,32.1,6.18]);
  for(const x of [-2.3,2.3]){
    cylinder(sensors,.48,.15,m.darkSteel,[x,32.6,6.36],[0,0,1]);cylinder(sensors,.34,.12,m.chrome,[x,32.6,6.46],[0,0,1]);cylinder(sensors,.28,.08,m.lens,[x,32.6,6.56],[0,0,1]);
    ring(sensors,.225,.027,m.black,[x,32.6,6.61],[0,0,1]);ball(sensors,.065,m.lens,[x-.07,32.67,6.62],[1,1,.18]);
    cylinder(sensors,.29,.17,m.darkSteel,[x,31.5,6.4],[0,0,1]);cylinder(sensors,.18,.08,m.black,[x,31.5,6.52],[0,0,1]);
  }
  for(const x of [-.8,.15,.95]){
    box(sensors,[.53,1.25,.17],m.pcb,[x,32.1,6.36]);box(sensors,[.31,.42,.12],m.black,[x,32.2,6.51]);
    for(const y of [31.7,32.6])fastener(sensors,m,[x,y,6.58],[0,0,1],.058);
  }
  for(const x of [-3.12,3.12])for(const y of [31.0,33.21])fastener(sensors,m,[x,y,6.3],[0,0,1],.12);
  // The internal bay is inferred for the service sequence.
  box(bay,[14.6,.5,8.1],m.darkSteel,[0,29.8,-.2]);box(bay,[7,3.3,3.5],m.steel,[-2,32.3,0]);
  for(let i=0;i<4;i++){
    cylinder(bay,.52,2.3,m.black,[-4+i*1.6,34.6,1]);ring(bay,.49,.08,m.yellow,[-4+i*1.6,35.4,1],[0,1,0]);
    fastener(bay,m,[-4+i*1.6,35.8,1],[0,1,0],.12);
  }
  box(bay,[4.1,3.8,.5],m.pcb,[4.3,34.1,1.5]);for(let i=0;i<6;i++)box(bay,[.6,.45,.4],m.black,[3.2+(i%2)*1.25,33.1+Math.floor(i/2)*1.1,1.98]);
  const hoses=markPart(group(bay),'hydraulics',parts),wiring=markPart(group(bay),'wiring',parts);
  for(const side of [-1,1]){
    wire(hoses,[[side*2,34,1],[side*5,32,3],[side*6.5,28,2],[side*6.6,25,1.2]],.25,m.rubber);
    wire(wiring,[[side*4,35,2.3],[side*6.8,36,3],[side*7,29.1,3.5]],.09,m.yellow);
  }
  for(const z of [-2.1,.2,2.6]){cylinder(bay,.22,13.6,m.darkSteel,[0,25.6,z],[1,0,0]);for(const x of [-6.8,6.8])ring(bay,.32,.08,m.black,[x,25.6,z]);}
  box(bay,[14,1,2.2],m.black,[0,26.1,-.8]);
  function update(s,d){
    shell.position.z=d.explode*3;roof.position.y=d.explode*5.5;sensors.position.z=d.explode*4;
    armor.front.visible=!d.section;core.visible=!d.section&&!d.transparent;
    for(const material of [armor.paint,armor.sidePaint]){material.transparent=d.transparent;material.opacity=d.transparent?.22:1;material.depthWrite=!d.transparent;}
    hoses.visible=d.hydraulics||d.section;wiring.visible=d.wiring||d.section;m.blue.emissive.setHex(s.powered?0x003d72:0);m.blue.emissiveIntensity=s.powered?.45:0;
  }
  return {shell,sensors,roof,bay,update};
}
