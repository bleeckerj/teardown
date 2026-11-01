import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {DIMENSIONS} from './model.js';
import {materials} from './parts.js';
import {createBody} from './body.js';
import {createWings} from './wings.js';
import {createLegs} from './legs.js';
const CAMERAS={hero:[34,14,27],front:[36,4,1],side:[1,6,40],top:[0.1,44,0.1],head:[14,6,17],drive:[9,6,12],legs:[22,5,23]};
export function createStage(canvas){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});renderer.setClearColor(0xffffff);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(33,1,0.1,500),controls=new OrbitControls(camera,canvas);
  controls.enableDamping=false;controls.enablePan=false;controls.minDistance=7;controls.maxDistance=95;
  const pmrem=new THREE.PMREMGenerator(renderer),environment=new RoomEnvironment();scene.environment=pmrem.fromScene(environment,0.04).texture;environment.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff,0xa7b4c2,1.8));
  const key=new THREE.DirectionalLight(0xffffff,3.2);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-24;key.shadow.camera.right=24;key.shadow.camera.top=24;key.shadow.camera.bottom=-24;key.shadow.bias=-0.0005;scene.add(key);scene.add(key.target);
  const fill=new THREE.DirectionalLight(0xe4edf6,1.8);fill.position.set(-20,15,-20);scene.add(fill);
  const actor=new THREE.Group();scene.add(actor);
  const m=materials(),body=createBody(actor,m),wings=createWings(actor,m),legs=createLegs(actor,m);
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:0.14}));plane.rotation.x=-Math.PI/2;plane.position.y=-0.13;plane.receiveShadow=true;scene.add(plane);
  const floor=new THREE.GridHelper(140,28,0xe5e9ed,0xf0f2f5);floor.position.y=-0.15;scene.add(floor);
  let previous=new THREE.Vector3(),frame='hero',explode=0,aspect=1,isolate='all',turntable=null;
  function view(name='hero',options={}){
    frame=name;explode=options.explode??explode;isolate=options.isolate??isolate;
    const local=name==='head'?new THREE.Vector3(5.5+explode*4,0.7,0):name==='legs'?new THREE.Vector3(0,-3,0):new THREE.Vector3(0,0.5,0);
    const target=actor.localToWorld(local),offset=new THREE.Vector3(...(CAMERAS[name]||CAMERAS.hero));offset.multiplyScalar((1+explode*0.23)*Math.max(1,1.12/aspect));
    controls.target.copy(target);camera.position.copy(target).add(offset);controls.update();
  }
  function update(state,params,options){
    actor.position.set(state.flight.position[0]*100,DIMENSIONS.clearance+state.flight.position[1]*100,state.flight.position[2]*100);
    actor.rotation.set(state.flight.roll,state.flight.yaw,state.flight.pitch,'YXZ');
    const delta=actor.position.clone().sub(previous);controls.target.add(delta);camera.position.add(delta);previous.copy(actor.position);
    body.update(state,options);wings.update(state,params,options);legs.update(state,options);
    const all=options.isolate==='all';body.head.visible=all||options.isolate==='head';body.abdomen.visible=all||options.isolate==='abdomen';
    body.drive.visible=all||options.isolate==='drive'||options.isolate==='thorax';body.shell.visible=(all||options.isolate==='thorax')&&!options.cutaway;
    wings.assembly.visible=all||options.isolate==='wings';legs.assembly.visible=all||options.isolate==='legs'||options.isolate.startsWith('leg-');
    plane.visible=floor.visible=all&&state.flight.position[1]<0.08;
    key.position.copy(actor.position).add(new THREE.Vector3(10,30,18));key.target.position.copy(actor.position);
    actor.updateMatrixWorld(true);controls.update();
  }
  function resize(width,height,quality=1){aspect=width/height;renderer.setPixelRatio(Math.min(devicePixelRatio||1,quality<1?1:1.75));renderer.setSize(width,height,false);camera.aspect=aspect;camera.updateProjectionMatrix();view(frame,{explode,isolate});}
  function anchors(state,options){
    const source=[{key:'head',label:'OPTIC HEAD',sub:'TWIN SENSOR ASSEMBLY',point:[6.8+options.explode*4,0.4,1.6],slot:[0.7,0.22]},
      {key:'wings',label:'FOREWING / L1',sub:'TRANSMISSION HINGE',point:[0.7,1.65,2.15+options.explode*4],slot:[0.08,0.19]},
      {key:'abdomen',label:'POWER CAPSULE',sub:'SEGMENTED ENCLOSURE',point:[-6-options.explode*4,0,0],slot:[0.08,0.69]},
      {key:'legs',label:'LEG SERVO / L2',sub:'COXA · FEMUR · TIBIA',point:state.legs[1].knee.map((v,i)=>v+(i===1?-options.explode*2:i===2?options.explode*2.3:0)),slot:[0.73,0.73]},
      {key:'drive',label:'WING ROOT',sub:'SLIDER + CONNECTING ROD',point:[0.7,0.5,0.9],slot:[0.1,0.38]}];
    return source.filter(v=>options.isolate==='all'?v.key!=='drive':v.key===options.isolate||(options.isolate.startsWith('leg-')&&v.key==='legs')).map(v=>{
      const p=actor.localToWorld(new THREE.Vector3(...v.point)).project(camera);return {...v,x:(p.x+1)/2,y:(1-p.y)/2};
    });
  }
  function setTurntable(enabled,time){turntable=enabled?{origin:time,offset:camera.position.clone().sub(controls.target)}:null;}
  function spinAt(time){if(!turntable)return;const offset=turntable.offset.clone().applyAxisAngle(new THREE.Vector3(0,1,0),(time-turntable.origin)*0.18);camera.position.copy(controls.target).add(offset);controls.update();}
  view();return {renderer,camera,controls,actor,body,wings,legs,update,resize,view,anchors,setTurntable,spinAt,render:()=>renderer.render(scene,camera),warm:()=>renderer.compileAsync(scene,camera)};
}
