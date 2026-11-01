import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULTS,DIMENSIONS,LEG_IDS,TAU,stateAt,wingAt,changeFrequency,flightAt} from '../sims/bee-shared/model.js';
import {timeline,tourAt} from '../sims/bee-shared/timeline.js';
import {reviewTimes} from '../sims/kit/timeline.js';
const close=(a,b,epsilon=1e-8)=>assert.ok(Math.abs(a-b)<epsilon,`${a} != ${b}`);
const length=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
test('all six legs retain every segment length throughout the flight',()=>{
  for(let t=0;t<=24;t+=0.07)for(const leg of stateAt(t).legs){
    close(length(leg.root,leg.coxa),DIMENSIONS.coxa);close(length(leg.coxa,leg.knee),DIMENSIONS.femur);close(length(leg.knee,leg.foot),DIMENSIONS.tibia);
    assert.ok(leg.flex>0&&leg.flex<Math.PI);
  }
});
test('four wing slider linkages retain their connecting-rod lengths',()=>{
  for(const amplitude of [0,5,32,60])for(let phase=0;phase<TAU;phase+=0.04)for(const side of [-1,1])for(const hind of [false,true]){
    const wing=wingAt(phase,{...DEFAULTS,amplitude},side,hind);close(length(wing.tip,wing.slider),DIMENSIONS.rod);
    assert.ok(Math.abs(wing.flap)<=amplitude*Math.PI/180+1e-8);
  }
});
test('wing rate is the derivative of the rendered angle and has the requested frequency',()=>{
  for(const frequency of [1,7.5,12]){
    const params={...DEFAULTS,frequency},t=7.321,dt=1e-6;
    const wing=stateAt(t,params).wings[0],derivative=(stateAt(t+dt,params).wings[0].flap-stateAt(t-dt,params).wings[0].flap)/(2*dt);
    close(wing.angularVelocity,derivative,1e-5);close(stateAt(t+1/frequency,params).wings[0].flap,wing.flap);
  }
});
test('frequency changes preserve stroke phase at the control handoff',()=>{
  const t=8.137,next=changeFrequency(DEFAULTS,3.2,t);close(stateAt(t,next).phase,stateAt(t).phase);close(stateAt(t,next).wings[0].flap,stateAt(t).wings[0].flap);
});
test('flight starts and lands on the ground with zero velocity',()=>{
  for(const t of [0,24]){const f=flightAt(t);close(f.position[1],0);close(Math.hypot(...f.velocity),0);for(const leg of stateAt(t).legs)close(leg.foot[1]+DIMENSIONS.clearance,0);}
});
test('flight readouts are derivatives of the same position used by the scene',()=>{
  for(let t=0.2;t<23.9;t+=0.19){const dt=1e-5,a=flightAt(t-dt),b=flightAt(t+dt),f=flightAt(t);for(let i=0;i<3;i++)close((b.position[i]-a.position[i])/(2*dt),f.velocity[i],1e-6);}
});
test('power and battery estimates use consistent units and energy',()=>{
  const a=stateAt(3),b=stateAt(17);assert.ok(b.power.battery<a.power.battery);close(a.power.watts,a.power.voltage*a.power.current);
  close(a.power.battery-b.power.battery,(b.power.energy-a.power.energy)/(0.9*3600));
  assert.ok(stateAt(9,{...DEFAULTS,frequency:12,amplitude:60}).power.mean>stateAt(9).power.mean);
});
test('every tour event has a repeatable state and a review frame',()=>{
  const times=reviewTimes(timeline);assert.ok(times.length>=timeline.events.length);
  for(const event of timeline.events){assert.equal(tourAt(event.t).title,event.title);assert.deepEqual(stateAt(event.t),stateAt(event.t));}
  assert.deepEqual(stateAt(7.2),stateAt(7.2));assert.equal(stateAt(24).flight.mode,'LANDED');
});
test('boundary controls remain finite and invalid controls fail',()=>{
  for(const frequency of [0,12])for(const amplitude of [0,60])for(const t of [0,2,6,13,17,20,24]){
    const s=stateAt(t,{...DEFAULTS,frequency,amplitude});assert.equal(s.wings.length,4);assert.deepEqual(s.legs.map(l=>l.id),LEG_IDS);assert.ok(Number.isFinite(s.power.watts));
  }
  for(const patch of [{frequency:13},{frequency:NaN},{amplitude:61},{playback:0}])assert.throws(()=>stateAt(0,{...DEFAULTS,...patch}));
  assert.throws(()=>stateAt(Infinity));
});
