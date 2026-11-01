import {ball,box,cylinder,ring,wire,link,group} from './parts.js';
function bone(parent,m){
  const result=group(parent);
  for(const z of [-0.16,0.16])cylinder(result,0.11,1,m.carbon,[0,0,z]);
  box(result,[0.32,0.63,0.49],m.white,[0,0,0]);
  box(result,[0.035,0.48,0.51],m.orange,[0.17,0,0]);
  return result;
}
function joint(parent,m){
  const result=group(parent);ball(result,0.37,m.ink,[0,0,0]);
  ring(result,0.32,0.065,m.orange,[0,0,0.25],[0,0,1]);cylinder(result,0.16,0.65,m.metal,[0,0,0],[0,0,1]);return result;
}
export function createLegs(parent,m){
  const assembly=group(parent),legs=[];
  for(let i=0;i<6;i++){
    const root=group(assembly),coxa=cylinder(root,0.24,1,m.metal),femur=bone(root,m),tibia=bone(root,m);
    const joints=Array.from({length:3},()=>joint(root,m));
    const foot=group(root);ball(foot,0.26,m.ink,[0,0,0]);
    for(const direction of [-1,0,1])wire(foot,[[0,0,0],[0.3,-0.1,direction*0.2],[0.55,-0.04,direction*0.42]],0.075,m.ink);
    legs.push({root,coxa,femur,tibia,joints,foot});
  }
  function update(state,options){
    legs.forEach((object,i)=>{
      const l=state.legs[i];object.root.position.set(0,-options.explode*2,l.side*options.explode*2.3);
      link(object.coxa,l.root,l.coxa);link(object.femur,l.coxa,l.knee);link(object.tibia,l.knee,l.foot);
      [l.root,l.coxa,l.knee].forEach((p,j)=>object.joints[j].position.set(...p));object.foot.position.set(...l.foot);
      object.root.visible=options.isolate==='all'||options.isolate==='legs'||options.isolate===`leg-${l.id}`;
    });
  }
  return {assembly,legs,update};
}
