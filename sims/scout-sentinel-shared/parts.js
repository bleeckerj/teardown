import * as THREE from 'three';
import {coatedSurface,brushedSurface} from './surfaces.js';
import {rounded} from './hardware.js';
export {mesh,ball,cylinder,ring,wire,link,group} from '../bee-shared/parts.js';
export const box=(parent,size,material,position)=>rounded(parent,size,material,position);
function paintedMark(logo){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');ctx.drawImage(logo.image,0,0,256,256);
  const image=ctx.getImageData(0,0,256,256),pixels=image.data,visited=new Uint8Array(256*256),queue=[];
  const yellow=i=>pixels[i*4]>150&&pixels[i*4+1]>125&&pixels[i*4+2]<100;
  for(let n=0;n<256;n++)queue.push(n,255*256+n,n*256,n*256+255);
  while(queue.length){const i=queue.pop();if(i<0||i>=65536||visited[i]||!yellow(i))continue;visited[i]=1;const x=i%256;if(x>0)queue.push(i-1);if(x<255)queue.push(i+1);queue.push(i-256,i+256);}
  for(let i=0;i<65536;i++){if(visited[i]||!yellow(i))pixels[i*4+3]=0;else{pixels[i*4]=235;pixels[i*4+1]=201;pixels[i*4+2]=30;}}
  ctx.putImageData(image,0,0);ctx.strokeStyle='#ebc91e';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(42,32);ctx.quadraticCurveTo(128,8,214,32);ctx.quadraticCurveTo(235,128,214,216);ctx.quadraticCurveTo(128,244,42,216);ctx.quadraticCurveTo(21,128,42,32);ctx.stroke();
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
export function createMaterials(logo){
  const standard=(color,metalness=0.3,roughness=0.6)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
  const textCanvas=document.createElement('canvas');textCanvas.width=1024;textCanvas.height=128;
  const context=textCanvas.getContext('2d');context.fillStyle='#ffde00';context.font='bold 76px Arial';context.textAlign='center';context.textBaseline='middle';context.fillText('JOHN DEERE',512,64);
  const lettering=new THREE.CanvasTexture(textCanvas);lettering.colorSpace=THREE.SRGBColorSpace;
  const brushed=brushedSurface(),coat=(rgb,seed)=>new THREE.MeshPhysicalMaterial({color:0xffffff,...coatedSurface(rgb,seed),metalness:0.12,roughness:0.94,clearcoat:0.12,clearcoatRoughness:0.58});
  return {green:coat([53,80,39],61),darkGreen:coat([33,46,29],73),yellow:coat([183,159,21],89),
    black:standard(0x1a1e1c,0.62,0.42),darkSteel:standard(0x303733,0.88,0.39),rubber:standard(0x111412,0.02,0.82),steel:new THREE.MeshStandardMaterial({color:0x8c9691,metalness:0.93,roughness:0.48,roughnessMap:brushed}),chrome:new THREE.MeshPhysicalMaterial({color:0xbcc5bf,metalness:0.98,roughness:0.21,roughnessMap:brushed,clearcoat:0.2}),
    chip:standard(0x252e25,0.7,0.82),white:standard(0xe9eeeb,0.25,0.55),pcb:standard(0x20483c,0.35,0.65),
    blue:new THREE.MeshPhysicalMaterial({color:0x057bdb,roughness:0.1,transparent:true,opacity:0.65,metalness:0,clearcoat:1,ior:1.46}),
    lens:new THREE.MeshPhysicalMaterial({color:0x183b38,metalness:0.6,roughness:0.07,clearcoat:1}),
    logo:new THREE.MeshStandardMaterial({map:paintedMark(logo),transparent:true,alphaTest:0.15,depthWrite:false,roughness:0.72,metalness:0.05,polygonOffset:true,polygonOffsetFactor:-2}),
    letters:new THREE.MeshStandardMaterial({map:lettering,transparent:true,alphaTest:0.15,depthWrite:false,roughness:0.72,polygonOffset:true,polygonOffsetFactor:-2})};
}
export function plate(parent,points,depth,material,z=0){
  const shape=new THREE.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:0.075,bevelSize:0.09,bevelSegments:3,steps:1});geometry.computeBoundingBox();const bounds=geometry.boundingBox,size=bounds.getSize(new THREE.Vector3()),uv=geometry.attributes.uv,vertices=geometry.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(vertices.getX(i)-bounds.min.x)/size.x,(vertices.getY(i)-bounds.min.y)/size.y);
  const object=new THREE.Mesh(geometry,material);object.position.z=z;object.castShadow=object.receiveShadow=true;parent.add(object);return object;
}
export function markPart(object,id,parts){object.userData.part=id;parts[id]=object;return object;}
