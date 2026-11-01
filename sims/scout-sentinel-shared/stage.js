import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {box,cylinder,group,createMaterials} from './parts.js';
import {createBody} from './body.js';
import {createLegs} from './legs.js';
const VIEWS={source:[57,25,84],front:[0,10,103],side:[103,13,0],rear:[-45,21,-89],underside:[35,-54,74]};
export async function createStage(canvas,logoURL){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});renderer.setClearColor(0xffffff);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,0.1,600),controls=new OrbitControls(camera,canvas);controls.enableDamping=false;controls.enablePan=false;controls.minDistance=9;controls.maxDistance=200;
  const generator=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=generator.fromScene(room,0.04).texture;generator.dispose();room.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff,0xa1afa8,1.9));
  const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(35,75,45);light.castShadow=true;light.shadow.mapSize.set(1024,1024);Object.assign(light.shadow.camera,{left:-40,right:40,top:55,bottom:-30,far:200});light.shadow.bias=-0.0005;scene.add(light);light.target.position.set(0,22,0);scene.add(light.target);
  const fill=new THREE.DirectionalLight(0xd9e8e7,1.4);fill.position.set(-40,25,-35);scene.add(fill);
  const logoImage=new Image();logoImage.src=logoURL;await logoImage.decode();
  const logoCanvas=document.createElement('canvas');logoCanvas.width=logoCanvas.height=256;logoCanvas.getContext('2d').drawImage(logoImage,0,0,256,256);
  const texture=new THREE.CanvasTexture(logoCanvas);texture.colorSpace=THREE.SRGBColorSpace;
  const m=createMaterials(texture),actor=new THREE.Group(),parts={};scene.add(actor);
  const body=createBody(actor,m,parts),legs=createLegs(actor,m,parts);
  const supports=group(scene);for(const side of [-1,1]){
    box(supports,[6.7,0.65,7],m.steel,[side*10.3,0.5,-3]);cylinder(supports,0.8,24,m.steel,[side*10.3,12.7,-3]);
    box(supports,[1.9,3.5,2.2],m.yellow,[side*10.3,25.8,-3]);box(supports,[6.6,0.7,4.6],m.black,[side*8.7,27.9,-2]);
    for(let i=0;i<5;i++)box(supports,[2,0.27,2.3],m.black,[side*10.3,24.7+i*0.5,-3]);
  }
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(250,250),new THREE.ShadowMaterial({opacity:0.15}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;ground.position.y=0;scene.add(ground);
  const outline=new THREE.Box3Helper(new THREE.Box3(),0xc3a200);outline.material.depthTest=false;outline.renderOrder=10;scene.add(outline);
  let aspect=1,frameView='source',selection='lh-cylinder',explode=0,lastLift=0;
  function objectFor(id){return parts[id]||parts['lh-cylinder'];}
  function update(f,s,d){
    actor.position.y=f.lift;const delta=f.lift-lastLift;camera.position.y+=delta;controls.target.y+=delta;lastLift=f.lift;
    for(const object of Object.values(parts))object.visible=true;
    body.update(s,d);legs.update(f,s,d);supports.visible=s.supported;
    if(d.isolate!=='all'){
      const target=objectFor(d.isolate),isAncestor=(a,b)=>{for(let p=b.parent;p;p=p.parent)if(p===a)return true;return false;};
      for(const object of Object.values(parts))object.visible=object===target||isAncestor(object,target)||isAncestor(target,object);
      supports.visible=false;
    }
    actor.updateMatrixWorld(true);selection=d.selected;explode=d.explode;
    outline.box.setFromObject(objectFor(selection));outline.visible=d.highlight;ground.visible=d.isolate==='all'&&d.view!=='underside';controls.update();
  }
  function view(name='source'){
    frameView=name;let target=new THREE.Vector3(0,25+lastLift,0),offset=new THREE.Vector3(...(VIEWS[name]||VIEWS.source));
    if(name==='component'){const object=objectFor(selection==='seal'?'lh-cylinder':selection);const bounds=new THREE.Box3().setFromObject(object),size=bounds.getSize(new THREE.Vector3());target=bounds.getCenter(new THREE.Vector3());const length=Math.max(7,size.length());offset=new THREE.Vector3(0.65,0.22,1).normalize().multiplyScalar(length*2.3);}
    offset.multiplyScalar((1+explode*0.32)*Math.max(1,0.85/aspect));controls.target.copy(target);camera.position.copy(target).add(offset);controls.update();
  }
  function resize(w,h,quality=1){aspect=w/h;renderer.setPixelRatio(Math.min(devicePixelRatio||1,quality<1?1:1.75));renderer.setSize(w,h,false);camera.aspect=aspect;camera.updateProjectionMatrix();view(frameView);}
  function anchor(id){const bounds=new THREE.Box3().setFromObject(objectFor(id)),point=bounds.getCenter(new THREE.Vector3()).project(camera);return {x:(point.x+1)/2,y:(1-point.y)/2,visible:Number.isFinite(point.x)&&Number.isFinite(point.y)&&point.z>=-1&&point.z<=1};}
  function pick(clientX,clientY){
    const rect=canvas.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((clientX-rect.left)/rect.width*2-1,-(clientY-rect.top)/rect.height*2+1),camera);
    for(const hit of ray.intersectObject(actor,true)){
      let visible=true,part='';for(let p=hit.object;p&&p!==actor;p=p.parent){if(!p.visible)visible=false;if(!part&&p.userData.part)part=p.userData.part;}
      if(visible&&part)return part;
    }return null;
  }
  view();return {renderer,scene,camera,controls,actor,parts,body,legs,update,view,resize,anchor,pick,render:()=>renderer.render(scene,camera),warm:()=>renderer.compileAsync(scene,camera)};
}
