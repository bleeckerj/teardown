import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from './lib/cli.mjs';
import {validateTimeline} from '../sims/kit/timeline.js';
import {thetaAt as v8Angle} from '../sims/v8-shared/timing.js';
import {thetaAt as beestAngle} from '../sims/strandbeest-shared/timing.js';
import {angleAt} from '../sims/slider-crank-shared/model.js';
import {SEQ} from '../sims/cessna-shared/flight.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function crossings(fn,duration,interval,phase=0) {
  const result=[];let previous=Math.floor((fn(0)-phase)/interval);
  for(let t=1/120;t<duration;t+=1/120){const current=Math.floor((fn(t)-phase)/interval);if(current>previous){for(let k=previous+1;k<=current;k++){let lo=Math.max(0,t-1/120),hi=t;for(let n=0;n<20;n++){const mid=(lo+hi)/2;if(fn(mid)<phase+k*interval)lo=mid;else hi=mid;}result.push((lo+hi)/2);}previous=current;}}
  return result;
}
export function audioCues(name,timeline) {
  validateTimeline(timeline);
  const cues=timeline.events.filter(e=>e.t>0).map(e=>({t:e.t,kind:'click'}));
  const add=(t,kind,duration)=>{if(t>=0&&t<timeline.duration-0.08)cues.push({t,kind,...(duration?{duration:Math.min(duration,timeline.duration-t)}:{})});};
  if(name==='v8')for(const t of crossings(v8Angle,timeline.duration,90))add(t,'thud');
  if(name==='strandbeest'){
    for(const t of crossings(beestAngle,timeline.duration,Math.PI*2,290*Math.PI/180))add(t,'thud');
    const event=timeline.events.find(e=>e.iso===1);
    if(event)for(let i=0;i<timeline.labels.count;i++)add(event.t+timeline.labels.delay+i*timeline.labels.interval,'label');
  }
  if(name==='slider-crank')for(const t of crossings(angleAt,timeline.duration,180))add(t,'thud');
  if(name==='cessna')for(const event of timeline.events.filter(e=>e.seq)){
    const seq=SEQ[event.seq];
    const phases=seq.phases;
    const motion=phases.find(([t,title])=>title.startsWith('ACTUATOR'));
    const stop=phases.find(([t,title])=>title.includes('LOCKED'));
    if(motion)add(event.t+motion[0],'motor',stop?stop[0]-motion[0]:2.4);
    const touchdown=phases.find(([t,title])=>title==='TOUCHDOWN');
    if(touchdown)add(event.t+touchdown[0],'thud');
  }
  for(const event of timeline.events){if(event.cam||event.view)add(event.t,'air',1.1);if(event.rpm||event.wind)add(event.t,'air',(event.rpm||event.wind)[2]);}
  return cues.sort((a,b)=>a.t-b.t);
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const {values,positional:[name]}=parseArgs(process.argv.slice(2));
 if(!['v8','cessna','strandbeest','slider-crank'].includes(name))throw new Error('unknown machine');
 const timeline=JSON.parse(fs.readFileSync(path.join(root,`sims/${name}-film/timeline.json`),'utf8'));
 const result={duration:timeline.duration,cues:audioCues(name,timeline)};
 if(values.out){fs.mkdirSync(path.dirname(path.resolve(values.out)),{recursive:true});fs.writeFileSync(values.out,JSON.stringify(result,null,2)+'\n');console.log(`wrote ${values.out}: ${result.cues.length} cues`);}else console.log(JSON.stringify(result));
}
