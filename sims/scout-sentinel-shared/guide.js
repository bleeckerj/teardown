import json from '../scout-sentinel-live/timeline.json' with {type:'json'};
import {validateTimeline} from '../kit/timeline.js';
import {DEFAULTS,clamp,testResult} from './model.js';
import {newSession} from './workflow.js';
export const timeline=validateTimeline(json);
export function guideAt(time,params=DEFAULTS){
  const t=clamp(time,0,80),step=Math.min(7,Math.floor(t/10)),s=newSession(params);
  s.step=step;s.intakeReviewed=t>=3;s.supported=t>=6;s.powered=t>=10&&t<20||t>=69;
  s.isolated=t>=20&&t<69;s.pressureReleased=t>=24&&t<69;s.guardRemoved=t>=34&&t<68;
  s.lineDisconnected=t>=42&&t<66;s.pinOut=t>=45&&t<64;s.actuatorRemoved=t>=47&&t<62;
  s.sealInspected=t>=51;s.repaired=t>=55;s.reassembled=t>=68;s.diagnosed=t>=18;
  s.testRunning=t>=10&&t<18||t>=70&&t<78;
  s.testTime=t<10?0:t<20?clamp((t-10)/8)*params.duration:t<70?params.duration:clamp((t-70)/8)*params.duration;
  if(t>=18){s.baseline={...testResult(params,false),id:1,label:'Baseline / guided bench'};s.tests=[s.baseline];}
  if(t>=78){const result={...testResult(params,true),id:2,label:'Verification / guided bench'};s.tests.push(result);s.verified=result.passed;s.complete=t>=79&&s.verified;}
  return {session:s,selected:step===5?'seal':'lh-cylinder',view:t>=36&&t<60?'component':t>=60&&t<68?'side':'source',
    section:t>=38&&t<60,explode:t>=47&&t<60?0.35:0,title:json.events[step].stage,time:t};
}
