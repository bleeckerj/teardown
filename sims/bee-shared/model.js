import {FLIGHT_STOPS,timeline} from './timeline.js';
export const TAU=Math.PI*2;
export const radians=value=>value*Math.PI/180;
export const degrees=value=>value*180/Math.PI;
export const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,value));
export const DEFAULTS=Object.freeze({frequency:7.5,amplitude:32,playback:0.2,phaseOffset:0});
export const DIMENSIONS=Object.freeze({coxa:1.15,femur:3.8,tibia:4.3,rod:3.4,horn:0.9,clearance:7.4});
export const LEG_IDS=Object.freeze(['L1','L2','L3','R1','R2','R3']);
export function validateParams(params){
  for(const key of ['frequency','amplitude','playback','phaseOffset'])if(!Number.isFinite(params[key]))throw new Error(`${key} must be finite`);
  if(params.frequency<0||params.frequency>12)throw new Error('frequency must be between 0 and 12 Hz');
  if(params.amplitude<0||params.amplitude>60)throw new Error('amplitude must be between 0 and 60 degrees');
  if(params.playback<=0||params.playback>1)throw new Error('playback must be greater than zero and at most one');
}
const smooth=value=>{const u=clamp(value);return u*u*(3-2*u);};
const mix=(a,b,u)=>a+(b-a)*u;
export function flightAt(time){
  if(!Number.isFinite(time))throw new Error('time must be finite');
  const t=clamp(time,0,timeline.duration);
  let index=FLIGHT_STOPS.length-2;
  for(let i=0;i<FLIGHT_STOPS.length-1;i++)if(t<FLIGHT_STOPS[i+1].t){index=i;break;}
  const a=FLIGHT_STOPS[index],b=FLIGHT_STOPS[index+1],duration=b.t-a.t,u=clamp((t-a.t)/duration),s=smooth(u),ds=6*u*(1-u)/duration;
  const position=a.p.map((v,i)=>mix(v,b.p[i],s));
  const velocity=a.p.map((v,i)=>(b.p[i]-v)*ds);
  const air=position[1]/0.28,dAir=velocity[1]/0.28,omega=TAU*0.65;
  position[1]+=0.002*air*Math.sin(omega*t);
  velocity[1]+=0.002*(dAir*Math.sin(omega*t)+air*omega*Math.cos(omega*t));
  return {position,velocity,air,mode:t>=timeline.duration?'LANDED':a.label,
    pitch:radians(-velocity[0]*90+air*0.7*Math.sin(t*0.7)),
    roll:radians(velocity[2]*80+air*0.6*Math.cos(t*0.5)),yaw:radians(air*8*Math.sin(t*0.2))};
}
export function wingAt(phase,params,side=1,hind=false){
  const angle=phase+(hind?Math.PI*0.22:0),gain=hind?0.86:1;
  const flap=radians(params.amplitude)*gain*Math.sin(angle);
  const angularVelocity=radians(params.amplitude)*gain*TAU*params.frequency*Math.cos(angle);
  const root=[hind?-1.6:0.7,1.65,side*2.15];
  const tip=[root[0],root[1]-DIMENSIONS.horn*Math.sin(flap),root[2]+side*DIMENSIONS.horn*Math.cos(flap)];
  const sliderZ=root[2]-side*1.3,dz=tip[2]-sliderZ;
  const slider=[root[0],tip[1]-Math.sqrt(DIMENSIONS.rod**2-dz**2),sliderZ];
  return {side,hind,root,flap,angularVelocity,twist:radians(12)*Math.cos(angle),tip,slider};
}
export function legAt(id,deployment,time=0){
  const index=LEG_IDS.indexOf(id);if(index<0)throw new Error('unknown leg');
  const side=index<3?1:-1,i=index%3;
  const root=[[2.1,-1.25,side*2.1],[-0.7,-1.25,side*2.15],[-3.3,-1.15,side*1.85]][i];
  const deploy=clamp(deployment),air=1-deploy;
  const foot=[mix([3.5,-0.2,-4.1][i],[4.8,-0.5,-5.5][i],deploy)+air*0.13*Math.sin(time*1.7+i),mix(-4.4,-7.4,deploy),side*(mix(4.4,6.8,deploy)+air*0.12*Math.cos(time*1.4+i))];
  const dx=foot[0]-root[0],dz=foot[2]-root[2],horizontal=Math.hypot(dx,dz),direction=[dx/horizontal,dz/horizontal];
  const coxa=[root[0]+direction[0]*DIMENSIONS.coxa,root[1],root[2]+direction[1]*DIMENSIONS.coxa];
  const rho=horizontal-DIMENSIONS.coxa,dy=foot[1]-coxa[1],distance=Math.hypot(rho,dy);
  if(distance>=DIMENSIONS.femur+DIMENSIONS.tibia||distance<=Math.abs(DIMENSIONS.femur-DIMENSIONS.tibia))throw new Error('leg target outside workspace');
  const along=(DIMENSIONS.femur**2-DIMENSIONS.tibia**2+distance**2)/(2*distance);
  const height=Math.sqrt(Math.max(0,DIMENSIONS.femur**2-along**2));
  const radial=along*rho/distance-height*dy/distance,y=along*dy/distance+height*rho/distance;
  const knee=[coxa[0]+direction[0]*radial,coxa[1]+y,coxa[2]+direction[1]*radial];
  const flex=Math.acos(clamp((distance**2-DIMENSIONS.femur**2-DIMENSIONS.tibia**2)/(2*DIMENSIONS.femur*DIMENSIONS.tibia),-1,1));
  return {id,side,root,coxa,knee,foot,flex,hip:Math.atan2(y,radial),deployment:deploy};
}
export function stateAt(time,params=DEFAULTS){
  validateParams(params);if(!Number.isFinite(time))throw new Error('time must be finite');
  const t=clamp(time,0,timeline.duration),phase=TAU*params.frequency*t+params.phaseOffset,flight=flightAt(t);
  const deployment=1-0.58*smooth((flight.position[1]-0.02)/0.16);
  const wings=[wingAt(phase,params,1),wingAt(phase,params,-1),wingAt(phase,params,1,true),wingAt(phase,params,-1,true)];
  const legs=LEG_IDS.map(id=>legAt(id,deployment,t));
  const meanPower=5.2+0.48*(params.frequency*radians(params.amplitude))**2;
  const power=5.2+(meanPower-5.2)*(1+0.18*Math.cos(phase*2));
  const battery=clamp(0.84-meanPower*t/(0.9*3600)),voltage=3.7-0.28*(1-battery);
  return {time:t,phase,flight,wings,legs,deployment,headYaw:radians(7)*Math.sin(t*0.8),
    power:{watts:power,mean:meanPower,battery,voltage,current:power/voltage,temperature:22+meanPower*0.8*(1-Math.exp(-t/12)),energy:meanPower*t},
    strokeRange:params.amplitude/60,airspeed:Math.hypot(...flight.velocity),frequency:params.frequency,amplitude:params.amplitude};
}
export function changeFrequency(params,frequency,time){
  const next={...params,frequency,phaseOffset:params.phaseOffset+TAU*(params.frequency-frequency)*time};
  validateParams(next);return next;
}
