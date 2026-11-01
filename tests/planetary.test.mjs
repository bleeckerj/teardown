import test from 'node:test';
import assert from 'node:assert/strict';
import {GEAR,DEFAULTS,speeds,pose,advance,validateGear} from '../sims/planetary-shared/model.js';
import {gearDimensions,toothBoundary} from '../sims/planetary-shared/gear-profile.js';
const close=(a,b,eps=1e-9)=>assert.ok(Math.abs(a-b)<eps,`${a} != ${b}`);
const phase=angle=>Math.atan2(Math.sin(angle),Math.cos(angle));
test('locked ring gives exact 4:1 reduction and reverse operation',()=>{
 const s=speeds();close(s.carrier,15);close(s.planet,-30);close(s.lockedRatio,4);
 close(speeds({...DEFAULTS,sunRpm:-60}).carrier,-15);
 close(speeds({...DEFAULTS,ringRpm:120}).ring,0);
});
test('unlocked ring needs its own speed; equal speeds and cancellation satisfy Willis',()=>{
 close(speeds({...DEFAULTS,ringLocked:false,ringRpm:60}).carrier,60);
 close(speeds({...DEFAULTS,ringLocked:false,ringRpm:-20}).carrier,0);
 for(let sun=-180;sun<=180;sun+=15)for(let ring=-120;ring<=120;ring+=20){
  const s=speeds({...DEFAULTS,sunRpm:sun,ringRpm:ring,ringLocked:false});
  close(GEAR.sun*(s.sun-s.carrier)+GEAR.ring*(s.ring-s.carrier),0);
  close(GEAR.sun*(s.sun-s.carrier)+GEAR.planet*(s.planet-s.carrier),0);
 }
});
test('all planets retain center distance and both mesh phases through many turns',()=>{
 for(let sun=-12;sun<=12;sun+=0.31)for(const ring of [-3,0,2.7]){
  const p=pose(sun,ring);for(const planet of p.planets){
   close(Math.hypot(planet.x,planet.y),48);
   close(phase(GEAR.sun*(p.sun-planet.orbit)+GEAR.planet*(planet.angle-planet.orbit)+Math.PI),0);
   close(phase(GEAR.ring*(p.ring-planet.orbit)-GEAR.planet*(planet.angle-planet.orbit)-Math.PI),0);
  }
 }
});
test('locking holds the current ring angle without a position jump',()=>{
 const angles={sun:2,ring:1};const next=advance(angles,{...DEFAULTS,ringLocked:true},1);
 close(next.ring,1);close(pose(next.sun,next.ring).carrier-pose(angles.sun,angles.ring).carrier,(next.sun-angles.sun)/4);
});
test('one sun revolution advances locked carrier by a quarter turn',()=>{close(pose(Math.PI*2,0).carrier,Math.PI/2);});
test('tooth profiles have the specified pitch and radial limits',()=>{
 for(const [teeth,internal] of [[24,false],[72,true]]){
  const d=gearDimensions(teeth,2,20,internal),points=toothBoundary(teeth,2,20,internal);
  const radii=points.map(([x,y])=>Math.hypot(x,y));close(d.pitch,teeth);close(Math.min(...radii),Math.min(d.tip,d.root));close(Math.max(...radii),Math.max(d.tip,d.root));
  assert.ok(points.flat().every(Number.isFinite));
 }
});
test('invalid tooth assemblies and nonfinite controls fail',()=>{
 assert.throws(()=>validateGear({...GEAR,ring:71}));assert.throws(()=>validateGear({...GEAR,count:5}));
 assert.throws(()=>speeds({...DEFAULTS,sunRpm:NaN}));assert.throws(()=>pose(Infinity,0));
});
