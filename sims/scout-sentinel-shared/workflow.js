import {DEFAULTS,testResult,matchingConditions} from './model.js';
export const STAGES=Object.freeze(['Intake','Diagnose','Prepare','Inspect','Remove','Repair','Reassemble','Verify']);
export const INSTRUCTIONS=[
  'Review the reported left-leg settling condition and establish the supported bench state.',
  'Run the hold test. Compare the left actuator with the healthy right leg and retain the result.',
  'Isolate service power and confirm the bench circuit has released stored pressure.',
  'Remove the left knee guard. Examine the actuator, pin, hose connections, and adjacent linkage.',
  'Disconnect the bench line, withdraw the illustration retaining pin, and separate the actuator.',
  'Inspect the exposed sealing surfaces and fit the replacement seal in the bench assembly.',
  'Install the actuator, retain the pin, reconnect the line, and restore the guard.',
  'Restore bench power and repeat the hold test under the baseline conditions.'
];
export function newSession(params=DEFAULTS,{prepared=false}={}){
  const baseline={...testResult(params,false),id:1,label:'Preloaded baseline'};
  return {step:prepared?3:0,intakeReviewed:prepared,supported:prepared,powered:false,isolated:prepared,pressureReleased:prepared,
    guardRemoved:false,lineDisconnected:false,pinOut:false,actuatorRemoved:false,sealInspected:false,repaired:false,reassembled:false,
    diagnosed:prepared,verified:false,complete:false,testRunning:false,testTime:prepared?params.duration:0,
    tests:prepared?[baseline]:[],baseline:prepared?baseline:null};
}
export function serviceSafe(s){return s.supported&&!s.powered&&s.isolated&&s.pressureReleased;}
export function actuationReason(s){
  if(!s.supported)return 'Install the support fixture first.';
  if(s.actuatorRemoved||s.pinOut||s.lineDisconnected)return 'Restore the actuator, retaining pin, and line before actuation.';
  if(s.guardRemoved)return 'Restore the knee guard before the hold test.';
  if(!s.powered||s.isolated)return 'Restore bench power to run the hold test.';
  if(s.testRunning)return 'A hold test is already running.';
  return '';
}
export function stageReason(s,params=DEFAULTS){
  return [!s.intakeReviewed?'Review the intake condition.':!s.supported?'Install the support fixture.':'',
    !s.diagnosed?'Complete a baseline hold test.':'',!serviceSafe(s)?'Isolate power and confirm pressure release.':'',
    !s.guardRemoved?'Remove the left knee guard.':'',!s.actuatorRemoved?'Complete line, pin, and actuator removal.':'',
    !s.repaired?'Inspect the seal and fit its replacement.':'',!s.reassembled?'Restore the actuator, pin, line, and guard.':'',
    !s.verified?'Complete a passing verification under matching baseline conditions.':!s.baseline||!matchingConditions(s.baseline.params,params)?'Restore the baseline test conditions.':''][s.step];
}
export const ACTIONS={
  review:{label:'Confirm intake',when:s=>!s.intakeReviewed},
  support:{label:'Install support',when:s=>!s.supported&&!s.powered},
  power:{label:'Restore bench power',when:s=>s.supported&&!s.powered&&!s.actuatorRemoved&&!s.pinOut&&!s.lineDisconnected&&!s.guardRemoved},
  isolate:{label:'Isolate power',when:s=>!s.isolated&&!s.testRunning},
  release:{label:'Confirm pressure release',when:s=>s.supported&&s.isolated&&!s.powered&&!s.pressureReleased},
  guard:{label:'Remove knee guard',when:s=>serviceSafe(s)&&!s.guardRemoved&&!s.testRunning},
  disconnect:{label:'Disconnect line',when:s=>serviceSafe(s)&&s.guardRemoved&&!s.lineDisconnected},
  pin:{label:'Withdraw retaining pin',when:s=>serviceSafe(s)&&s.lineDisconnected&&!s.pinOut},
  remove:{label:'Remove actuator',when:s=>serviceSafe(s)&&s.pinOut&&!s.actuatorRemoved},
  inspect:{label:'Inspect sealing surfaces',when:s=>serviceSafe(s)&&s.actuatorRemoved&&!s.sealInspected},
  replace:{label:'Fit replacement seal',when:s=>serviceSafe(s)&&s.actuatorRemoved&&s.sealInspected&&!s.repaired},
  install:{label:'Install actuator',when:s=>serviceSafe(s)&&s.actuatorRemoved&&s.repaired},
  retain:{label:'Retain pin',when:s=>serviceSafe(s)&&!s.actuatorRemoved&&s.pinOut&&s.repaired},
  reconnect:{label:'Reconnect line',when:s=>serviceSafe(s)&&!s.actuatorRemoved&&!s.pinOut&&s.lineDisconnected&&s.repaired},
  cover:{label:'Restore knee guard',when:s=>serviceSafe(s)&&!s.lineDisconnected&&!s.pinOut&&!s.actuatorRemoved&&s.guardRemoved&&s.repaired},
  finish:{label:'Complete bench case',when:s=>s.verified&&s.reassembled&&!s.complete}
};
export const STEP_ACTIONS=[['review','support'],['power'],['isolate','release'],['guard'],['disconnect','pin','remove'],['inspect','replace'],['install','retain','reconnect','cover'],['power','finish']];
export function dispatch(session,action,params=DEFAULTS){
  const s=structuredClone(session);
  if(action==='next'){const reason=stageReason(s,params);if(reason)throw new Error(reason);s.step=Math.min(7,s.step+1);return s;}
  if(action==='previous'){s.step=Math.max(0,s.step-1);return s;}
  if(action==='finish'&&(!s.baseline||!matchingConditions(s.baseline.params,params)))throw new Error('Restore the baseline test conditions.');
  const rule=ACTIONS[action];if(!rule||!rule.when(s))throw new Error('Action unavailable: verify support, isolation, and removal order.');
  const patches={review:{intakeReviewed:true},support:{supported:true},power:{powered:true,isolated:false,pressureReleased:false},isolate:{powered:false,isolated:true},release:{pressureReleased:true},
    guard:{guardRemoved:true},disconnect:{lineDisconnected:true},pin:{pinOut:true},remove:{actuatorRemoved:true},inspect:{sealInspected:true},replace:{repaired:true,verified:false},install:{actuatorRemoved:false},retain:{pinOut:false},reconnect:{lineDisconnected:false},cover:{guardRemoved:false,reassembled:true},finish:{complete:true}};
  Object.assign(s,patches[action]);return s;
}
export function beginTest(session,params=DEFAULTS){
  const reason=actuationReason(session);if(reason)throw new Error(reason);
  return {...structuredClone(session),testTime:0,testRunning:true,verified:false,complete:false};
}
export function advanceTest(session,params,seconds){
  if(!Number.isFinite(seconds)||seconds<0)throw new Error('invalid test time step');
  if(!session.testRunning)return session;
  const s=structuredClone(session);s.testTime=Math.min(params.duration,s.testTime+seconds);
  if(s.testTime>=params.duration){
    s.testRunning=false;const result={...testResult(params,s.repaired),id:s.tests.length+1,label:s.repaired?'Repair verification':'Baseline hold test'};s.tests.push(result);
    if(!s.repaired){s.baseline=result;s.diagnosed=true;}
    s.verified=Boolean(s.repaired&&s.reassembled&&result.passed&&s.baseline&&matchingConditions(s.baseline.params,params));
  }
  return s;
}
