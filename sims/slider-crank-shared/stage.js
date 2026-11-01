import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const RED=0xd6182b, INK=0x252a32;
export function createStage(canvas) {
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setClearColor(0xffffff);
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NeutralToneMapping;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(32,1,0.1,2000);
  camera.position.set(220,130,370);
  const controls=new OrbitControls(camera,canvas);controls.target.set(80,0,0);controls.enableDamping=false;controls.enablePan=false;
  controls.minDistance=160;controls.maxDistance=800;controls.update();
  scene.add(new THREE.HemisphereLight(0xffffff,0x929eaf,2.5));
  const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(50,180,200);scene.add(light);
  const mat=(color,metalness=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness:0.4});
  const metal=mat(0x8b97a8,0.65), ink=mat(INK), red=mat(RED,0.2), white=mat(0xe2e8ef,0.2);
  const mesh=(geometry,material,parent=scene)=>{const m=new THREE.Mesh(geometry,material);parent.add(m);return m;};
  const block=(w,h,d,x,y,z,material=white)=>{const m=mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);return m;};
  const base=block(330,6,95,95,-57,0,white);
  for (const x of [-35,220]) for (const z of [-33,33]) {const m=mesh(new THREE.CylinderGeometry(4,4,3,16),ink);m.position.set(x,-52,z);}
  block(25,37,22,0,-36,-15,ink);
  const disc=mesh(new THREE.CylinderGeometry(32,32,8,64),metal);disc.rotation.x=Math.PI/2;disc.position.z=-15;
  const hub=mesh(new THREE.CylinderGeometry(10,10,20,32),ink);hub.rotation.x=Math.PI/2;hub.position.z=-7;
  const crank=mesh(new THREE.CylinderGeometry(5,5,1,16),red);
  const rod=mesh(new THREE.CylinderGeometry(4.5,4.5,1,16),metal);
  const pin=mesh(new THREE.CylinderGeometry(7,7,19,24),ink);pin.rotation.x=Math.PI/2;
  const piston=block(25,32,29,125,0,0,red);
  const wrist=mesh(new THREE.CylinderGeometry(6,6,34,24),metal);wrist.rotation.x=Math.PI/2;
  const sleeveMaterial=new THREE.MeshStandardMaterial({color:0xa9b8cb,metalness:0.2,roughness:0.45,transparent:true,opacity:0.25,side:THREE.DoubleSide,depthWrite:false});
  let sleeve=mesh(new THREE.CylinderGeometry(24,24,78,48,1,true,0,Math.PI),sleeveMaterial);
  sleeve.rotation.z=Math.PI/2;sleeve.position.x=125;
  const ring=mesh(new THREE.TorusGeometry(24,1.2,10,64),metal);ring.rotation.y=Math.PI/2;
  const axis=new THREE.Vector3(0,1,0), vector=new THREE.Vector3();
  const link=(m,a,b)=>{vector.subVectors(b,a);m.position.copy(a).add(b).multiplyScalar(0.5);m.quaternion.setFromUnitVectors(axis,vector.clone().normalize());m.scale.y=vector.length();};
  let cut=true, previousRadius=25;
  function update(state,params,{isolate='all',cutaway=true}={}) {
    if (cut!==cutaway) {cut=cutaway;sleeve.geometry.dispose();sleeve.geometry=new THREE.CylinderGeometry(24,24,78,48,1,true,0,cut?Math.PI:Math.PI*2);}
    const a=new THREE.Vector3(0,0,0),b=new THREE.Vector3(...state.crank,0),c=new THREE.Vector3(state.piston,0,0);
    link(crank,a,b);link(rod,b,c);pin.position.copy(b);piston.position.x=state.piston;wrist.position.x=state.piston;
    disc.rotation.y=-state.angle*Math.PI/180;disc.scale.setScalar(params.radius/25);previousRadius=params.radius;
    sleeve.position.x=params.rod;ring.position.x=params.rod-39;
    base.scale.x=Math.max(1,(params.rod+params.radius+70)/260);
    for (const [part,group] of [[crank,'crank'],[rod,'rod'],[piston,'piston'],[pin,'crank'],[wrist,'piston']]) {
      part.visible=isolate==='all'||isolate===group;
    }
    sleeve.visible=isolate==='all'||isolate==='piston';
  }
  function resize(width,height,dpr=Math.min(devicePixelRatio||1,2)) {
    renderer.setPixelRatio(dpr);renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
  }
  function view(name='overview') {
    const positions={overview:[220,130,370],crank:[90,70,280],rod:[170,110,320],piston:[210,70,270],section:[120,70,300]};
    camera.position.set(...(positions[name]||positions.overview));controls.target.set(name==='crank'?10:85,0,0);controls.update();
  }
  const render=()=>renderer.render(scene,camera);
  return {renderer,scene,camera,controls,update,resize,view,render};
}
