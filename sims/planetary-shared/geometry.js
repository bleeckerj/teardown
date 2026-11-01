import * as THREE from 'three';
import {toothBoundary} from './gear-profile.js';
export function gearGeometry(teeth,module,depth,{internal=false,bore=5,outer=82}={}){
  const boundary=toothBoundary(teeth,module,20,internal);
  let shape;
  if(internal){
    shape=new THREE.Shape();shape.absarc(0,0,outer,0,Math.PI*2,false);
    const hole=new THREE.Path();boundary.slice().reverse().forEach(([x,y],i)=>i?hole.lineTo(x,y):hole.moveTo(x,y));hole.closePath();shape.holes.push(hole);
  }else{
    shape=new THREE.Shape();boundary.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
    const hole=new THREE.Path();hole.absarc(0,0,bore,0,-Math.PI*2,true);shape.holes.push(hole);
  }
  const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:1,steps:1,bevelThickness:0.12,bevelSize:0.12,curveSegments:64});
  geometry.translate(0,0,-depth/2);return geometry;
}
export function annulusGeometry(outer,inner,depth){
  const shape=new THREE.Shape();shape.absarc(0,0,outer,0,Math.PI*2,false);
  const hole=new THREE.Path();hole.absarc(0,0,inner,0,-Math.PI*2,true);shape.holes.push(hole);
  const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:64});geometry.translate(0,0,-depth/2);return geometry;
}
