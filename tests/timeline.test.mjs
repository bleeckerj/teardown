import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {reviewTimes,sampleTimes,validateTimeline} from '../sims/kit/timeline.js';
import {audioCues} from '../scripts/audio-cues.mjs';
import {thetaAt} from '../sims/v8-shared/timing.js';
test('review uses tour timestamps, excluding payload numbers',()=>{
 const timeline={duration:20,fps:60,events:[{t:0,rpm:[700,2400,1.4]},{t:4,track:6},{t:12,wind:[6,12.5,1.6]}]};
 assert.deepEqual(reviewTimes(timeline),[0,0.3,4.3,12.3]);
});
test('bad event ordering and nonpositive sampling fail',()=>{
 assert.throws(()=>validateTimeline({duration:10,fps:60,events:[{t:8},{t:2}]}));
 assert.throws(()=>sampleTimes(0,10,0));assert.throws(()=>sampleTimes(0,10,-1));
 assert.deepEqual(sampleTimes(1,2,0.25),[1,1.25,1.5,1.75]);
});
for(const name of ['v8','cessna','strandbeest','slider-crank'])test(`${name}: every event has a review frame and shared audio cues`,()=>{
 const timeline=JSON.parse(fs.readFileSync(new URL(`../sims/${name}-film/timeline.json`,import.meta.url)));
 validateTimeline(timeline);const times=reviewTimes(timeline);assert.ok(times.length>timeline.events.length);
 const cues=audioCues(name,timeline);assert.ok(cues.length>0);
 assert.ok(cues.every((cue,i)=>Number.isFinite(cue.t)&&cue.t>=0&&cue.t<timeline.duration&&(!i||cue.t>=cues[i-1].t)));
 for(const event of timeline.events.filter(e=>e.t>0))assert.ok(cues.some(c=>c.kind==='click'&&c.t===event.t));
 if(name==='v8')for(const cue of cues.filter(c=>c.kind==='thud'))assert.ok(Math.abs(thetaAt(cue.t)/90-Math.round(thetaAt(cue.t)/90))<1e-6);
});
