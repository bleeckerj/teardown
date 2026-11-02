export const DIMENSIONS=Object.freeze({thigh:12.7,shank:13.4,hipY:25.3,ankleY:3.2,hipX:6.2,footZ:2.8,scale:0.05,lift:3,barrel:6.2});
export const DEFAULTS=Object.freeze({load:1800,leak:0.16,healthyLeak:0.0015,tolerance:6,command:50,duration:8,bore:0.055,stiffness:22000,playback:0.65});
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const degrees=v=>v*180/Math.PI;
export const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const mix=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
export function validateParams(p){
  for(const key of Object.keys(DEFAULTS))if(!Number.isFinite(p[key]))throw new Error(`${key} must be finite`);
  if(p.load<300||p.load>3000||p.leak<0.02||p.leak>0.25||p.healthyLeak<0||p.healthyLeak>p.leak||p.tolerance<1||p.tolerance>15||p.command<35||p.command>65||p.bore<=0||p.stiffness<=0||p.duration<=0||p.duration>20||p.playback<=0||p.playback>2)throw new Error('bench parameter outside supported range');
}
export function legPose(side=1,drop=0,command=50){
  const d=DIMENSIONS,x=side*d.hipX,root=[x,d.hipY,-0.6];
  const ankle=[x,d.ankleY+(command-50)*0.012-drop,d.footZ];
  const dz=ankle[2]-root[2],dy=ankle[1]-root[1],length=Math.hypot(dz,dy);
  if(length>=d.thigh+d.shank||length<=Math.abs(d.thigh-d.shank))throw new Error('leg outside workspace');
  const a=(d.thigh**2-d.shank**2+length**2)/(2*length),h=Math.sqrt(d.thigh**2-a**2);
  const knee=[x,root[1]+a*dy/length+h*dz/length,root[2]+a*dz/length-h*dy/length];
  const anchor=mix(root,knee,0.22),end=mix(knee,ankle,0.25);anchor[0]+=side*1.62;end[0]+=side*1.62;
  const cylinderLength=distance(anchor,end),hip=Math.atan2(knee[2]-root[2],root[1]-knee[1]);
  const flex=Math.acos(clamp((length**2-d.thigh**2-d.shank**2)/(2*d.thigh*d.shank),-1,1));
  return {side,root,knee,ankle,anchor,end,cylinderLength,hip,flex,ankleAngle:Math.atan2(ankle[2]-knee[2],knee[1]-ankle[1]),foot:[x,ankle[1]-d.ankleY,ankle[2]+1.3]};
}
export function holdSample(time,params=DEFAULTS,repaired=false){
  validateParams(params);if(!Number.isFinite(time))throw new Error('sample time must be finite');
  const t=clamp(time,0,params.duration),leak=repaired?params.healthyLeak:params.leak;
  const nominal=legPose(1,0,params.command),delta=1e-5;
  const derivative=(legPose(1,delta,params.command).cylinderLength-nominal.cylinderLength)/delta;
  const leverage=1/Math.abs(derivative),area=Math.PI*(params.bore/2)**2,initialPressure=params.load*leverage/area/1e5;
  const pressure=initialPressure*Math.exp(-leak*t),loss=1-pressure/initialPressure;
  const unconstrained=params.load*loss/params.stiffness,maxDrop=0.06,dropMeters=Math.min(maxDrop,unconstrained);
  const velocity=unconstrained<maxDrop?params.load*leak*Math.exp(-leak*t)/params.stiffness:0;
  const actual=legPose(1,dropMeters/DIMENSIONS.scale,params.command),actualAhead=legPose(1,Math.min(maxDrop,dropMeters+velocity*delta)/DIMENSIONS.scale,params.command);
  return {time:t,leak,pressure,initialPressure,loss,drop:dropMeters,velocity,force:pressure*1e5*area,area,leverage,
    commandLength:nominal.cylinderLength,actualLength:actual.cylinderLength,strokeError:(actual.cylinderLength-nominal.cylinderLength)*DIMENSIONS.scale,
    rodVelocity:(actualAhead.cylinderLength-actual.cylinderLength)*DIMENSIONS.scale/delta,actual};
}
export function testResult(params,repaired=false){
  const sample=holdSample(params.duration,params,repaired);
  return {params:{...params},repaired,sample,passed:sample.drop*1000<=params.tolerance&&sample.loss<=0.15,source:'Bench model',criterion:'Operator-set bench criterion'};
}
export function matchingConditions(a,b){return ['load','command','duration','bore','stiffness','tolerance'].every(key=>a[key]===b[key]);}
export function isRepairSample(session){return session.repaired&&(session.testRunning||session.tests.some(r=>r.repaired));}
export function frame(session,params=DEFAULTS){
  let sample=holdSample(session.testTime,params,isRepairSample(session)),healthy=holdSample(session.testTime,params,true);
  if(!session.supported){
    const actual=legPose(1,0,50),parked=s=>({...s,pressure:0,loss:0,drop:0,velocity:0,force:0,rodVelocity:0,actual,actualLength:actual.cylinderLength,strokeError:(actual.cylinderLength-s.commandLength)*DIMENSIONS.scale});
    sample=parked(sample);healthy=parked(healthy);
  }
  const drop=session.supported?sample.drop/DIMENSIONS.scale:0,rhDrop=session.supported?healthy.drop/DIMENSIONS.scale:0;
  const stance=session.supported?params.command:50,legs=[legPose(1,drop,stance),legPose(-1,rhDrop,stance)];
  const lift=session.supported?DIMENSIONS.lift:0;
  return {sample,healthy,legs,lift,circuitPressure:session.powered&&!session.lineDisconnected?sample.pressure:0,
    contact:legs.map(l=>Math.abs(l.foot[1]+lift)<0.01),travel:clamp((sample.actualLength-11)/4)*100,commandTravel:clamp((sample.commandLength-11)/4)*100,
    beacon:session.powered,load:params.load,testTime:session.testTime};
}
