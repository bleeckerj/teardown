import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GEAR} from './model.js';
import {gearGeometry,annulusGeometry} from './geometry.js';
const RED=0xd6182b,BLUE=0x2559b7;
export function createStage(canvas){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
  renderer.setClearColor(0xffffff);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NeutralToneMapping;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,0.1,2000);
  const controls=new OrbitControls(camera,canvas);controls.enableDamping=false;controls.enablePan=false;controls.target.set(0,0,6);controls.minDistance=210;controls.maxDistance=600;
  scene.add(new THREE.HemisphereLight(0xffffff,0x9faec1,2.6));
  for(const [position,intensity] of [[[100,140,220],3],[[-160,-80,90],1.3]]){const light=new THREE.DirectionalLight(0xffffff,intensity);light.position.set(...position);scene.add(light);}
  const material=(color,metalness=0.3)=>new THREE.MeshStandardMaterial({color,metalness,roughness:0.42});
  const red=material(RED),blue=material(BLUE),silver=material(0xa8b3c3,0.65),dark=material(0x343d49,0.5),white=material(0xffffff,0.1);
  const mesh=(geometry,mat,parent=scene)=>{const object=new THREE.Mesh(geometry,mat);parent.add(object);return object;};
  const cylinder=(radius,depth,z,mat,parent=scene)=>{const object=mesh(new THREE.CylinderGeometry(radius,radius,depth,48),mat,parent);object.rotation.x=Math.PI/2;object.position.z=z;return object;};
  const ringGroup=new THREE.Group();scene.add(ringGroup);
  const ring=mesh(gearGeometry(GEAR.ring,GEAR.module,18,{internal:true,outer:82}),dark,ringGroup);
  for(let i=0;i<12;i++){const angle=i*Math.PI/6;const bolt=cylinder(1.7,1.8,10,silver,ringGroup);bolt.position.x=78*Math.cos(angle);bolt.position.y=78*Math.sin(angle);}
  const ringIndex=mesh(new THREE.BoxGeometry(3,4,0.5),white,ringGroup);ringIndex.position.set(78,0,9.5);
  const rear=mesh(annulusGeometry(85,74.7,3),silver);rear.position.z=-12;
  const sunGroup=new THREE.Group();scene.add(sunGroup);
  const sun=mesh(gearGeometry(GEAR.sun,GEAR.module,12,{bore:4.7}),red,sunGroup);
  const input=cylinder(4.6,48,18,red,sunGroup),cap=cylinder(7,3,43,red,sunGroup);
  const sunMark=mesh(new THREE.BoxGeometry(9,1.4,0.4),white,sunGroup);sunMark.position.set(15,0,6.4);
  const planets=Array.from({length:GEAR.count},()=>{
    const group=new THREE.Group();scene.add(group);mesh(gearGeometry(GEAR.planet,GEAR.module,12,{bore:4.2}),silver,group);
    const mark=cylinder(1.7,0.7,6.5,dark,group);mark.position.x=16;return group;
  });
  const carrier=new THREE.Group();scene.add(carrier);
  const plateMaterial=blue.clone();plateMaterial.transparent=true;plateMaterial.opacity=0.72;plateMaterial.depthWrite=false;
  const hub=mesh(annulusGeometry(14,6,6),blue,carrier);hub.position.z=18;
  const output=mesh(annulusGeometry(10,6,13),blue,carrier);output.position.z=27.5;
  for(let i=0;i<GEAR.count;i++){
    const a=i*Math.PI*2/GEAR.count;
    const arm=mesh(new THREE.BoxGeometry(48,7,4),plateMaterial,carrier);arm.position.set(24*Math.cos(a),24*Math.sin(a),18);arm.rotation.z=a;
    const pin=cylinder(3.8,14,12,blue,carrier);pin.position.x=48*Math.cos(a);pin.position.y=48*Math.sin(a);
    const bearing=cylinder(6.2,3,20.5,blue,carrier);bearing.position.x=pin.position.x;bearing.position.y=pin.position.y;
  }
  const locks=Array.from({length:3},(_,i)=>{
    const angle=(i+0.5)*Math.PI*2/3;
    const object=mesh(new THREE.BoxGeometry(12,10,20),material(0x16181b));object.position.set(86*Math.cos(angle),86*Math.sin(angle),0);object.rotation.z=angle;return object;
  });
  function update(pose,{ringLocked,lifted=false}){
    sunGroup.rotation.z=pose.sun;ringGroup.rotation.z=pose.ring;carrier.rotation.z=pose.carrier;carrier.position.z=lifted?29:0;
    planets.forEach((group,i)=>{group.position.set(pose.planets[i].x,pose.planets[i].y,0);group.rotation.z=pose.planets[i].angle;});
    locks.forEach(lock=>lock.visible=ringLocked);
  }
  function resize(width,height){renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();}
  function view(name='oblique'){
    camera.position.set(...(name==='front'?[0,0,345]:[115,135,280]));controls.target.set(0,0,6);controls.update();
  }
  function project(x,y,z=6){const p=new THREE.Vector3(x,y,z).project(camera),r=canvas.getBoundingClientRect();return {x:r.left+(p.x+1)*r.width/2,y:r.top+(1-p.y)*r.height/2};}
  function bindInputDrag({begin,turn}){
    const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,0,1),-6),hit=new THREE.Vector3();let drag=null;
    const point=event=>{const rect=canvas.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);return ray.ray.intersectPlane(plane,hit);};
    canvas.addEventListener('pointerdown',event=>{
      point(event);const picked=ray.intersectObjects([sun,input,cap],false)[0];if(!picked)return;
      event.preventDefault();event.stopImmediatePropagation();controls.enabled=false;canvas.setPointerCapture(event.pointerId);
      drag={angle:Math.atan2(hit.y,hit.x),x:event.clientX,nearCenter:picked.object===input||picked.object===cap||Math.hypot(hit.x,hit.y)<3};begin();canvas.style.cursor='grabbing';
    },true);
    canvas.addEventListener('pointermove',event=>{
      if(!drag)return;event.preventDefault();event.stopImmediatePropagation();if(!point(event))return;
      const angle=Math.atan2(hit.y,hit.x),delta=drag.nearCenter?(event.clientX-drag.x)*0.018:Math.atan2(Math.sin(angle-drag.angle),Math.cos(angle-drag.angle));
      drag.angle=angle;drag.x=event.clientX;turn(delta);
    },true);
    const end=event=>{if(!drag)return;event.stopImmediatePropagation();drag=null;controls.enabled=true;canvas.style.cursor='grab';};
    canvas.addEventListener('pointerup',end,true);canvas.addEventListener('pointercancel',end,true);
  }
  view();return {renderer,scene,camera,controls,update,resize,view,project,bindInputDrag,render:()=>renderer.render(scene,camera)};
}
