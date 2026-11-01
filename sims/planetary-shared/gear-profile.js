/** Involute flanks with radial root transitions; dimensions are in millimeters. */
export function involuteAt(radius,base){
  if(radius<=base)return 0;
  const alpha=Math.acos(base/radius);return Math.tan(alpha)-alpha;
}
export function gearDimensions(teeth,module=2,pressureAngle=20,internal=false){
  const pitch=teeth*module/2,base=pitch*Math.cos(pressureAngle*Math.PI/180);
  return {pitch,base,tip:pitch+(internal?-module:module),root:pitch+(internal?1.25*module:-1.25*module)};
}
export function toothBoundary(teeth,module=2,pressureAngle=20,internal=false){
  const d=gearDimensions(teeth,module,pressureAngle,internal);
  const invPitch=involuteAt(d.pitch,d.base),halfPitch=Math.PI/(2*teeth),step=2*Math.PI/teeth;
  const half=radius=>halfPitch+(internal?1:-1)*(involuteAt(radius,d.base)-invPitch);
  const points=[];
  const add=(radius,angle)=>points.push([radius*Math.cos(angle),radius*Math.sin(angle)]);
  for(let i=0;i<teeth;i++){
    const center=i*step,rootHalf=half(d.root),tipHalf=half(d.tip);
    for(let j=0;j<=3;j++)add(d.root,center-step/2+(step/2-rootHalf)*j/3);
    for(let j=1;j<=10;j++){const radius=d.root+(d.tip-d.root)*j/10;add(radius,center-half(radius));}
    for(let j=1;j<=4;j++)add(d.tip,center-tipHalf+2*tipHalf*j/4);
    for(let j=1;j<=10;j++){const radius=d.tip+(d.root-d.tip)*j/10;add(radius,center+half(radius));}
    for(let j=1;j<=3;j++)add(d.root,center+rootHalf+(step/2-rootHalf)*j/3);
  }
  return points;
}
