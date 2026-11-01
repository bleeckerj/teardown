import test from 'node:test';
import assert from 'node:assert/strict';
import {pose,DEFAULTS} from '../sims/slider-crank-shared/model.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('slider-crank travel limits and periodicity',()=>{
 near(pose(0).displacement,0);near(pose(180).displacement,50);
 for(const angle of [-720,-45,0,90,225,719])near(pose(angle).piston,pose(angle+360).piston);
});
test('rod length and constrained travel through a complete revolution',()=>{
 for(const radius of [10,25,50])for(const rod of [60,100,200])for(let angle=0;angle<=360;angle++){
  const state=pose(angle,{...DEFAULTS,radius,rod});
  near(Math.hypot(state.piston-state.crank[0],state.crank[1]),rod);
  assert.ok(state.displacement>=-1e-8&&state.displacement<=2*radius+1e-8);
 }
});
test('invalid geometry and nonfinite inputs fail',()=>{
 for(const params of [{...DEFAULTS,rod:25},{...DEFAULTS,radius:0},{...DEFAULTS,rpm:NaN}])assert.throws(()=>pose(0,params));
 assert.throws(()=>pose(Infinity));
});
