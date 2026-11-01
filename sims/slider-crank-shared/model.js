export const DEFAULTS = Object.freeze({radius:25, rod:100, rpm:60, playback:0.25});
export function validate(params) {
  for (const key of ['radius','rod','rpm','playback']) if (!Number.isFinite(params[key]) || params[key]<=0) throw new Error(`${key} must be positive`);
  if (params.rod <= params.radius) throw new Error('connecting rod must be longer than crank radius');
  return params;
}
/** Ideal planar slider-crank, dimensions in millimeters and angle in degrees. */
export function pose(degrees, params=DEFAULTS) {
  validate(params);
  if (!Number.isFinite(degrees)) throw new Error('angle must be finite');
  const angle=degrees*Math.PI/180, y=params.radius*Math.sin(angle), x=params.radius*Math.cos(angle);
  const piston=x+Math.sqrt(params.rod**2-y**2);
  return {angle:((degrees%360)+360)%360, crank:[x,y], piston, displacement:params.radius+params.rod-piston,
    stroke:2*params.radius, rodAngle:Math.atan2(-y,piston-x)};
}
export const angleAt=(time,params=DEFAULTS)=>time*params.rpm*6*params.playback;
