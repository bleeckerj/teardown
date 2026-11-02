import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {SMAAPass} from 'three/addons/postprocessing/SMAAPass.js';
export function createRendering(renderer,scene,camera){
  const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
  const occlusion=new GTAOPass(scene,camera,1,1,undefined,{radius:1.3,thickness:0.75,distanceExponent:1.5,distanceFallOff:1,scale:1,samples:8,screenSpaceRadius:false},{radius:4,samples:8,rings:2});occlusion.blendIntensity=0.65;composer.addPass(occlusion);composer.addPass(new OutputPass());const antialias=new SMAAPass();composer.addPass(antialias);
  const ready=Promise.all([antialias._areaTexture.image.decode(),antialias._searchTexture.image.decode()]);
  return {composer,occlusion,ready,resize(w,h,quality=1){composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(w,h);occlusion.enabled=quality>=1;},render(){composer.render(0);}};
}
