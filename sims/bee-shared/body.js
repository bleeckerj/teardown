import * as THREE from 'three';
import {mesh,ball,box,cylinder,ring,wire,link,group} from './parts.js';
export function createBody(parent,m){
  const shell=group(parent),drive=group(parent),head=group(parent),abdomen=group(parent);
  const cap=mesh(shell,new THREE.SphereGeometry(1,48,28,0,Math.PI*2,0,Math.PI*0.62),m.white,[0,0.05,0]);cap.scale.set(3.75,2.75,2.65);
  for(const side of [-1,1]){
    ball(shell,1,m.white,[1.2,0.1,side*2.35],[1.7,1.55,0.48]);
    ring(shell,2.48,0.1,m.orange,[-0.6,0.1,0]);
    wire(shell,[[-2.8,1.35,side*1.9],[-1.7,2.45,side*1.2],[0.7,2.6,side*1.4],[2.4,1.5,side*1.9]],0.13,m.ink);
    wire(shell,[[-2.5,1.6,side*1.8],[-1.1,2.6,side*1.3],[0.7,2.7,side*1.45],[2.1,1.6,side*1.95]],0.055,m.orange);
    for(let i=0;i<5;i++){const vent=box(shell,[0.16,0.6,0.12],m.ink,[-1.8+i*0.4,1.5,side*2.28]);vent.rotation.x=side*0.55;}
    for(const x of [-2.2,1.8])cylinder(shell,0.11,0.15,m.metal,[x,0.2,side*2.76],[0,0,side]);
  }
  const core=ball(drive,1,m.ink,[0,-0.2,0],[3.3,2,2.1]);
  box(drive,[5.5,0.36,3.25],m.carbon,[-0.3,-1.8,0]);
  box(drive,[4.3,0.2,2.9],m.pcb,[-0.6,0.4,0]);
  for(let i=0;i<5;i++){
    box(drive,[0.55,0.3,0.7],m.ink,[-2+i*0.75,0.67,0]);
    for(const z of [-0.55,0.55])for(let j=0;j<4;j++)box(drive,[0.04,0.07,0.24],m.metal,[-2.18+i*0.75+j*0.1,0.59,z]);
  }
  const drives=[];
  for(const [i,side,hind] of [[0,1,false],[1,-1,false],[2,1,true],[3,-1,true]]){
    const x=hind?-1.6:0.7,z=side*0.85;
    cylinder(drive,0.48,1.65,m.ink,[x,-0.75,z]);ring(drive,0.47,0.07,m.orange,[x,-1.45,z],[0,1,0]);
    const slider=cylinder(drive,0.16,1.1,m.metal,[x,0,z]);
    const rod=cylinder(drive,0.105,1,m.metal);
    cylinder(drive,0.44,0.6,m.ink,[x,1.65,side*2.15],[1,0,0]);
    ring(drive,0.43,0.065,m.orange,[x+0.33,1.65,side*2.15]);
    const horn=cylinder(drive,0.14,1,m.carbon);
    const pin=ball(drive,0.22,m.metal,[0,0,0]);
    drives[i]={slider,rod,horn,pin};
  }
  for(const side of [-1,1])wire(drive,[[-3,0,side*1.1],[-1.7,-1.5,side*1.8],[1,-1.7,side*1.8],[2.8,0.6,side*0.9]],0.1,m.orange);
  cylinder(drive,1.2,1.1,m.metal,[3.6,0.1,0],[1,0,0]);ring(drive,1.21,0.12,m.ink,[3.8,0.1,0]);
  head.position.set(5.1,0.3,0);
  ball(head,1,m.white,[0,0,0],[2.5,2.3,2.65]);
  ring(head,2.28,0.08,m.ink,[-0.4,0,0]);
  for(const side of [-1,1]){
    const eye=group(head);eye.position.set(2.3,0,side*1.9);eye.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(0.97,0.05,side*0.24).normalize());
    cylinder(eye,1.69,0.66,m.white);cylinder(eye,1.49,0.72,m.ink);
    ring(eye,1.46,0.1,m.orange,[0,0.41,0],[0,1,0]);
    ball(eye,1.24,m.lens,[0,0.49,0],[1,0.25,1]);
    cylinder(eye,0.72,0.04,m.ink,[0,0.8,0]);
    for(let i=0;i<7;i++){
      const a=i*Math.PI*2/7;ball(eye,0.16,m.lens,[0.71*Math.cos(a),0.82,0.71*Math.sin(a)],[1,0.2,1]);
    }
    ball(eye,0.13,m.white,[-0.43,0.84,0.53],[1,0.1,1]);ball(eye,0.07,m.white,[0.48,0.83,-0.25],[1,0.1,1]);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;cylinder(eye,0.075,0.08,m.metal,[1.58*Math.cos(a),0.37,1.58*Math.sin(a)]);}
    wire(head,[[0.4,1.8,side*1.2],[0.2,3.1,side*1.45],[0.9,4.8,side*1.75]],0.1,m.carbon);
    wire(head,[[0.78,4.35,side*1.7],[0.9,4.8,side*1.75]],0.16,m.orange);
    ball(head,0.17,m.ink,[0.94,4.96,side*1.76]);
  }
  ball(head,0.35,m.ink,[2.35,-0.8,0],[0.7,1,1]);
  box(head,[0.1,0.16,0.64],m.led,[2.55,0.5,0]);
  wire(head,[[1.4,-1.65,-0.6],[2.6,-2,-0.35],[2.8,-1.65,0]],0.13,m.metal);
  wire(head,[[1.4,-1.65,0.6],[2.6,-2,0.35],[2.8,-1.65,0]],0.13,m.metal);
  const abdomenShell=group(abdomen),battery=group(abdomen);
  for(let i=0;i<5;i++){
    const x=-4.1-i*0.92,r=2.15-i*0.2;
    ball(abdomenShell,1,m.white,[x,-0.05,0],[0.73,r,r*0.91]);
    ring(abdomenShell,r*0.93,0.08,i===1||i===3?m.orange:m.ink,[x-0.45,-0.05,0]);
  }
  cylinder(battery,1.35,4.4,m.ink,[-5.8,-0.1,0],[1,0,0]);
  box(battery,[3.9,1.5,1.9],m.orange,[-5.5,-0.1,0]);
  for(let i=0;i<6;i++)box(battery,[0.2,0.06,1.6],m.ink,[-7+i*0.5,0.7,0]);
  for(const side of [-1,1])wire(battery,[[-5,-0.1,side],[-3.4,-0.8,side*1.5],[-2,-1.2,side*1.1]],0.12,m.orange);
  function update(state,options){
    head.position.set(5.1+options.explode*4,0.3,0);head.rotation.y=state.headYaw;
    abdomen.position.x=-options.explode*4;shell.position.y=options.explode*4.6;
    shell.visible=!options.cutaway;abdomenShell.visible=!options.cutaway;
    core.visible=!options.cutaway&&options.explode===0;abdomenShell.position.y=options.explode*4;
    state.wings.forEach((wing,i)=>{const d=drives[i];d.slider.position.set(...wing.slider);link(d.rod,wing.slider,wing.tip);link(d.horn,wing.root,wing.tip);d.pin.position.set(...wing.tip);});
  }
  return {shell,drive,head,abdomen,update};
}
