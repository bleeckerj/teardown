import * as THREE from 'three';
export function createLighting(renderer,scene){
  const studio=new THREE.Scene();studio.background=new THREE.Color(0x616970);
  const target=new THREE.Vector3(0,25,0);
  function softbox(position,size,intensity){const panel=new THREE.Mesh(new THREE.PlaneGeometry(...size),new THREE.MeshBasicMaterial({color:new THREE.Color(1,1,1).multiplyScalar(intensity),side:THREE.DoubleSide}));panel.position.set(...position);panel.lookAt(target);studio.add(panel);}
  softbox([-35,58,28],[26,45],6);softbox([38,35,12],[11,55],4);softbox([0,70,-10],[35,22],5);softbox([8,25,65],[30,14],1.2);
  const dark=new THREE.Mesh(new THREE.PlaneGeometry(35,60),new THREE.MeshBasicMaterial({color:0x101317,side:THREE.DoubleSide}));dark.position.set(-20,25,-40);dark.lookAt(target);studio.add(dark);
  const pmrem=new THREE.PMREMGenerator(renderer),environment=pmrem.fromScene(studio,0.015,0.1,200);scene.environment=environment.texture;scene.environmentIntensity=.9;pmrem.dispose();
  studio.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
  scene.add(new THREE.HemisphereLight(0xffffff,0x89938b,0.8));
  const key=new THREE.DirectionalLight(0xffffff,2.8);key.position.set(-28,100,45);key.target.position.set(0,22,0);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=14;key.shadow.blurSamples=12;
  Object.assign(key.shadow.camera,{left:-33,right:33,top:43,bottom:-35,near:1,far:170});key.shadow.bias=-0.00025;key.shadow.normalBias=0.035;scene.add(key,key.target);
  const fill=new THREE.DirectionalLight(0xe8f0f5,2.2);fill.position.set(45,40,30);scene.add(fill);
  return {environment,key};
}
