import * as THREE from 'three';
import {box,cylinder,ball,wire,ring,mesh} from './parts.js';
import {fastener} from './hardware.js';
export function createRoof(roof,m){
  box(roof,[16.9,0.26,9.1],m.darkGreen,[0,40.3,-0.3]);
  for(const x of [-5,-1.3,2.4]){box(roof,[2.6,1.1,2.4],m.black,[x,41.0,-1.7]);for(const z of [-2.3,-1.1])fastener(roof,m,[x,41.6,z],[0,1,0],0.13);}
  const conduit=new THREE.CatmullRomCurve3([[-4.7,40.9,-2],[-5.5,42.9,-1.7],[-1.7,43.5,-2],[3,43,-2.1],[4.4,41,-2.4]].map(p=>new THREE.Vector3(...p)));
  mesh(roof,new THREE.TubeGeometry(conduit,48,0.43,12,false),m.rubber);
  for(let i=0;i<=38;i++){const t=i/38,point=conduit.getPoint(t),tangent=conduit.getTangent(t);ring(roof,0.44,0.045,m.black,point.toArray(),tangent.toArray());}
  for(let i=0;i<7;i++)wire(roof,[[-6+i*1.7,40.8,0.6],[-5+i*1.5,41.8,0.1],[1.2+i*.4,42.3,-0.1],[4.5+i*.2,40.8,1.1]],0.1+(i%3)*.035,i===3?m.darkSteel:m.rubber);
  cylinder(roof,1.03,0.3,m.darkSteel,[-6.2,40.6,2]);cylinder(roof,0.88,0.34,m.black,[-6.2,40.93,2]);
  cylinder(roof,0.64,1.48,m.chrome,[-6.2,41.75,2]);cylinder(roof,0.77,1.8,m.blue,[-6.2,42.0,2]);ball(roof,0.77,m.blue,[-6.2,42.9,2],[1,.4,1]);
  for(let i=0;i<20;i++){const angle=i/20*Math.PI*2;wire(roof,[[-6.2+Math.cos(angle)*.773,41.2,2+Math.sin(angle)*.773],[-6.2+Math.cos(angle)*.773,42.72,2+Math.sin(angle)*.773]],.018,m.blue);}
  cylinder(roof,.5,.45,m.black,[4.4,40.8,-1.9]);cylinder(roof,.29,1.1,m.rubber,[4.4,41.5,-1.9]);
  for(let i=0;i<8;i++)ring(roof,.29,.045,m.black,[4.4,41.1+i*.1,-1.9],[0,1,0]);
  const antenna=mesh(roof,new THREE.CylinderGeometry(.055,.105,9.8,12),m.darkSteel,[4.75,46.95,-2.0]);antenna.rotation.z=-.07;ball(roof,.095,m.black,[5.1,51.85,-2]);
  for(const x of [-7.8,7.8])for(const z of [-3.7,3.6])fastener(roof,m,[x,40.5,z],[0,1,0],.14);
}
