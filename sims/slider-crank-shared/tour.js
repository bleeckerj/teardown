import timeline from '../slider-crank-film/timeline.json' with {type:'json'};
import {angleAt, DEFAULTS, pose} from './model.js';
export {timeline};
export function tourAt(time) {
  const t=Math.max(0,Math.min(time,timeline.duration-0.0001));
  const event=timeline.events.filter(e=>e.t<=t).at(-1);
  return {...event, t, angle:angleAt(t), state:pose(angleAt(t),DEFAULTS)};
}
