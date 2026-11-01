import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULTS,DIMENSIONS,legPose,holdSample,testResult,frame,distance,matchingConditions} from '../sims/scout-sentinel-shared/model.js';
import {newSession,dispatch,beginTest,advanceTest,stageReason,actuationReason} from '../sims/scout-sentinel-shared/workflow.js';
import {guideAt,timeline} from '../sims/scout-sentinel-shared/guide.js';
import {reviewTimes} from '../sims/kit/timeline.js';
const close=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
test('both legs preserve link lengths and cylinder endpoints over the full bench range',()=>{
  for(const side of [-1,1])for(let drop=0;drop<=1.21;drop+=0.04)for(const command of [35,50,65]){
    const p=legPose(side,drop,command);close(distance(p.root,p.knee),DIMENSIONS.thigh);close(distance(p.knee,p.ankle),DIMENSIONS.shank);close(distance(p.anchor,p.end),p.cylinderLength);assert.ok(p.cylinderLength>8&&p.cylinderLength<16);
  }
});
test('pressure, loss, displacement, and velocity describe the same hold model',()=>{
  const p=DEFAULTS,t=2.31,dt=1e-5,s=holdSample(t,p),a=holdSample(t-dt,p),b=holdSample(t+dt,p);
  close((b.pressure-a.pressure)/(2*dt),-p.leak*s.pressure,1e-5);close((b.drop-a.drop)/(2*dt),s.velocity,1e-6);
  close(s.drop,p.load*s.loss/p.stiffness);close(s.force,s.pressure*1e5*s.area);
});
test('fault fails and repaired model passes the operator-set criterion',()=>{assert.equal(testResult(DEFAULTS,false).passed,false);assert.equal(testResult(DEFAULTS,true).passed,true);});
test('replacing a seal retains the failed sample until verification begins',()=>{
  const before=frame(guideAt(53).session),after=frame(guideAt(57).session);close(before.sample.drop,after.sample.drop);close(before.legs[0].cylinderLength,after.legs[0].cylinderLength);
  assert.ok(frame(guideAt(78).session).sample.drop<before.sample.drop/10);
});
test('unsupported stance meets the ground and supported test feet remain above it',()=>{
  const s=newSession();for(const command of [35,50,65]){const f=frame(s,{...DEFAULTS,command});f.legs.forEach(l=>close(l.foot[1],0));close(f.sample.actualLength,f.legs[0].cylinderLength);assert.deepEqual(f.contact,[true,true]);}
  s.supported=true;s.testTime=8;const f=frame(s);assert.ok(f.legs.every(l=>l.foot[1]+f.lift>0));
});
test('isolation removes circuit pressure while retaining the selected sample geometry',()=>{const s=newSession(DEFAULTS,{prepared:true}),a=frame(s);close(a.circuitPressure,0);assert.ok(a.sample.pressure>0);s.powered=true;close(frame(s).circuitPressure,a.sample.pressure);});
test('unprepared and disconnected assemblies cannot run a hold test',()=>{
  const s=newSession();assert.throws(()=>beginTest(s));s.supported=true;s.powered=true;assert.equal(actuationReason(s),'');for(const key of ['actuatorRemoved','pinOut','lineDisconnected','guardRemoved'])assert.throws(()=>beginTest({...s,[key]:true}));
});
test('removal and replacement require safe conditions and ordered actions',()=>{
  assert.throws(()=>dispatch(newSession(),'remove'));let s=newSession(DEFAULTS,{prepared:true});assert.throws(()=>dispatch(s,'pin'));s=dispatch(s,'guard');s=dispatch(s,'disconnect');s=dispatch(s,'pin');s=dispatch(s,'remove');assert.throws(()=>dispatch(s,'replace'));s=dispatch(s,'inspect');s=dispatch(s,'replace');assert.equal(s.repaired,true);
});
test('a complete manual case retains the failed baseline and passes verification',()=>{
  let s=newSession();for(const a of ['review','support','next','power'])s=dispatch(s,a);s=beginTest(s);s=advanceTest(s,DEFAULTS,8);assert.equal(s.tests[0].passed,false);
  for(const a of ['next','isolate','release','next','guard','next','disconnect','pin','remove','next','inspect','replace','next','install','retain','reconnect','cover','next','power'])s=dispatch(s,a);
  s=advanceTest(beginTest(s),DEFAULTS,8);assert.equal(s.verified,true);assert.equal(s.tests.length,2);assert.equal(s.tests[0].passed,false);s=dispatch(s,'finish');assert.equal(s.complete,true);
});
test('changing bench conditions cannot complete a matching-baseline verification',()=>{
  let s={...guideAt(69.5).session,step:7};const p={...DEFAULTS,load:900};s=advanceTest(beginTest(s,p),p,8);assert.equal(s.tests.at(-1).passed,true);assert.equal(s.verified,false);assert.ok(stageReason(s,p));assert.equal(matchingConditions(DEFAULTS,p),false);assert.throws(()=>dispatch({...s,verified:true},'finish',p));
});
test('guided states are deterministic, constrained, and include every service stage',()=>{
  assert.ok(reviewTimes(timeline).length>=8);for(let t=0;t<=80;t+=0.27){const g=guideAt(t);assert.deepEqual(g,guideAt(t));const f=frame(g.session);assert.equal(f.legs.length,2);assert.ok(f.sample.drop>=0&&f.sample.drop<=0.06);}
  assert.equal(guideAt(80).session.complete,true);assert.equal(guideAt(52).session.actuatorRemoved,true);
});
test('invalid model controls and time fail before rendering',()=>{for(const p of [{load:NaN},{command:0},{bore:0},{tolerance:-1}])assert.throws(()=>holdSample(0,{...DEFAULTS,...p}));assert.throws(()=>holdSample(Infinity));});
