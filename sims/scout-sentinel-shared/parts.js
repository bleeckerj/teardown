import * as THREE from 'three';
export {mesh,ball,box,cylinder,ring,wire,link,group} from '../bee-shared/parts.js';
export function createMaterials(logo){
  const standard=(color,metalness=0.3,roughness=0.6)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
  const textCanvas=document.createElement('canvas');textCanvas.width=1024;textCanvas.height=128;
  const context=textCanvas.getContext('2d');context.fillStyle='#ffde00';context.font='bold 76px Arial';context.textAlign='center';context.textBaseline='middle';context.fillText('JOHN DEERE',512,64);
  const lettering=new THREE.CanvasTexture(textCanvas);lettering.colorSpace=THREE.SRGBColorSpace;
  return {green:standard(0x456c39,0.28,0.68),darkGreen:standard(0x293f25,0.4,0.7),yellow:standard(0xf2cc00,0.3,0.54),
    black:standard(0x1b211e,0.45,0.48),rubber:standard(0x141916,0.1,0.78),steel:standard(0x68706d,0.8,0.36),chrome:standard(0xc1c9c7,0.92,0.17),
    chip:standard(0x252e25,0.7,0.82),white:standard(0xe9eeeb,0.25,0.55),pcb:standard(0x20483c,0.35,0.65),
    blue:new THREE.MeshPhysicalMaterial({color:0x0676cd,roughness:0.12,transparent:true,opacity:0.7,metalness:0.1,clearcoat:1}),
    lens:new THREE.MeshPhysicalMaterial({color:0x0b1b19,metalness:0.65,roughness:0.12,clearcoat:1}),
    logo:new THREE.MeshBasicMaterial({map:logo,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),
    letters:new THREE.MeshBasicMaterial({map:lettering,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})};
}
export function plate(parent,points,depth,material,z=0){
  const shape=new THREE.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const object=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:0.06,bevelSize:0.06,bevelSegments:1,steps:1}),material);object.position.z=z;object.castShadow=object.receiveShadow=true;parent.add(object);return object;
}
export function markPart(object,id,parts){object.userData.part=id;parts[id]=object;return object;}
export function wear(parent,bounds,count,material,seed=31){
  let state=seed;const random=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;};
  for(let i=0;i<count;i++){
    const x=bounds[0]+random()*(bounds[1]-bounds[0]),y=bounds[2]+random()*(bounds[3]-bounds[2]),w=0.02+random()*0.09;
    const chip=new THREE.Mesh(new THREE.PlaneGeometry(w,w*(0.4+random()*2.8)),material);chip.position.set(x,y,bounds[4]);chip.rotation.z=random()*Math.PI;parent.add(chip);
  }
}
