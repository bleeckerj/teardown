export const GEAR = Object.freeze({sun:24,planet:24,ring:72,count:3,module:2,pressureAngle:20});
export const DEFAULTS = Object.freeze({sunRpm:60,ringRpm:0,ringLocked:true,playback:0.25});
const TAU=Math.PI*2;
export const radians=degrees=>degrees*Math.PI/180;
export const degrees=radians=>radians*180/Math.PI;
export const wrap=angle=>((angle%TAU)+TAU)%TAU;
export function validateGear(gear=GEAR){
  for(const key of ['sun','planet','ring','count'])if(!Number.isInteger(gear[key])||gear[key]<=0)throw new Error(`${key} must be a positive integer`);
  if(!Number.isFinite(gear.module)||gear.module<=0)throw new Error('module must be positive');
  if(gear.ring!==gear.sun+2*gear.planet)throw new Error('ring teeth must equal sun plus twice planet teeth');
  if((gear.sun+gear.ring)%gear.count!==0)throw new Error('equally spaced planets cannot be assembled with these tooth counts');
  if(gear.count>1&&gear.planet+2>=(gear.sun+gear.planet)*Math.sin(Math.PI/gear.count))throw new Error('adjacent planet tips overlap');
  return gear;
}
export function speeds(params=DEFAULTS,gear=GEAR){
  validateGear(gear);
  for(const key of ['sunRpm','ringRpm'])if(!Number.isFinite(params[key]))throw new Error(`${key} must be finite`);
  const sun=params.sunRpm,ring=params.ringLocked?0:params.ringRpm;
  const carrier=(gear.sun*sun+gear.ring*ring)/(gear.sun+gear.ring);
  const planet=carrier-gear.sun/gear.planet*(sun-carrier);
  return {sun,ring,carrier,planet,lockedRatio:(gear.sun+gear.ring)/gear.sun};
}
export function pose(sunAngle=0,ringAngle=0,gear=GEAR){
  validateGear(gear);
  if(![sunAngle,ringAngle].every(Number.isFinite))throw new Error('angles must be finite');
  const carrier=(gear.sun*sunAngle+gear.ring*ringAngle)/(gear.sun+gear.ring);
  const distance=gear.module*(gear.sun+gear.planet)/2;
  const planets=Array.from({length:gear.count},(_,i)=>{
    const phase=i*TAU/gear.count,orbit=carrier+phase;
    const angle=carrier-gear.sun/gear.planet*(sunAngle-carrier)+(1+gear.sun/gear.planet)*phase-Math.PI/gear.planet;
    return {x:distance*Math.cos(orbit),y:distance*Math.sin(orbit),orbit,angle};
  });
  return {sun:sunAngle,ring:ringAngle,carrier,planets,distance};
}
export function advance(angles,params,seconds){
  if(!Number.isFinite(seconds)||seconds<0)throw new Error('time step must be nonnegative');
  if(!Number.isFinite(params.playback)||params.playback<=0)throw new Error('playback must be positive');
  const rate=speeds(params),factor=TAU/60*seconds*params.playback;
  return {sun:angles.sun+rate.sun*factor,ring:angles.ring+rate.ring*factor};
}
export function nearestAngle(current,degreesValue){
  const target=radians(degreesValue),delta=Math.atan2(Math.sin(target-current),Math.cos(target-current));
  return current+delta;
}
