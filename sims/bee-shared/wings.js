import * as THREE from 'three';
import {wingAt} from './model.js';
import {mesh,wire,group,ring} from './parts.js';
const OUTLINE=[[0,0],[0.55,2.8],[0.4,6.5],[-0.9,10.1],[-2.2,12],[-3.1,12.5],[-4.1,11.2],[-4.6,8.5],[-3.6,5],[-1.4,1.3],[0,0]];
function wingGeometry(){
  const shape=new THREE.Shape();shape.moveTo(...OUTLINE[0]);
  for(let i=1;i<OUTLINE.length;i++){const a=OUTLINE[i-1],b=OUTLINE[i];shape.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}
  shape.closePath();const geometry=new THREE.ShapeGeometry(shape,32);geometry.rotateX(Math.PI/2);return geometry;
}
export function createWings(parent,m){
  const assembly=group(parent),wings=[],geometry=wingGeometry();
  for(const [side,hind] of [[1,false],[-1,false],[1,true],[-1,true]]){
    const root=group(assembly),vane=group(root);vane.scale.set(1,1,side*(hind?0.78:1));if(hind)vane.rotation.y=side*0.25;
    mesh(vane,geometry,m.membrane);
    const vein=new THREE.MeshStandardMaterial({color:0x72808d,transparent:true,opacity:0.52,roughness:0.55});
    wire(vane,OUTLINE.map(([x,z])=>[x,0,z]),0.026,vein);
    wire(vane,[[0,0,0],[-0.6,0,3],[-1.3,0,7.6],[-2.2,0,11.8]],0.045,m.carbon);
    for(const [endX,endZ] of [[-3.9,8.9],[-3.1,11.7],[0.25,6.4],[-4.15,7.2]])wire(vane,[[-0.3,0,1.8],[-1.3,0,5.5],[endX,0,endZ]],0.017,vein);
    ring(root,0.26,0.08,m.metal,[0,0,0],[1,0,0]);
    const ghosts=[];
    for(const offset of [-0.9,-0.45,0.45,0.9]){
      const ghostRoot=group(assembly),ghostVane=group(ghostRoot);ghostVane.scale.copy(vane.scale);ghostVane.rotation.y=vane.rotation.y;
      const mat=new THREE.MeshBasicMaterial({color:0xa9bdc9,transparent:true,opacity:0.035,side:THREE.DoubleSide,depthWrite:false});mesh(ghostVane,geometry,mat);
      ghosts.push({root:ghostRoot,vane:ghostVane,offset});
    }
    wings.push({root,vane,ghosts,side,hind});
  }
  function update(state,params,options){
    wings.forEach((object,i)=>{
      const w=state.wings[i],spread=object.side*options.explode*4;
      object.root.position.set(w.root[0],w.root[1]+options.explode*1.2,w.root[2]+spread);object.root.rotation.x=object.side*w.flap;
      object.vane.rotation.z=w.twist;
      for(const ghost of object.ghosts){const p=wingAt(state.phase+ghost.offset,params,object.side,object.hind);ghost.root.visible=options.trails;ghost.root.position.copy(object.root.position);ghost.root.rotation.x=object.side*p.flap;ghost.vane.rotation.z=p.twist;}
    });
  }
  return {assembly,wings,update};
}
