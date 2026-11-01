import data from '../bee-live/timeline.json' with {type:'json'};
import {validateTimeline} from '../kit/timeline.js';
export const timeline=validateTimeline(data);
export const FLIGHT_STOPS=Object.freeze([
  {t:0,p:[0,0,0],label:'PREFLIGHT'},
  {t:2,p:[0,0,0],label:'TAKE-OFF'},
  {t:6,p:[0,0.28,0],label:'HOVER'},
  {t:13,p:[0,0.28,0],label:'TRANSLATE'},
  {t:17,p:[0.18,0.28,0.08],label:'APPROACH'},
  {t:20,p:[0.18,0.28,0.08],label:'LAND'},
  {t:24,p:[0.18,0,0.08],label:'LANDED'},
]);
export function tourAt(time){
  let event=timeline.events[0];
  for(const next of timeline.events){if(time<next.t)break;event=next;}
  return {...event};
}
