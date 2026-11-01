/** Tour times are explicit; dimensions and event payloads never become frame times. */
export function validateTimeline(timeline) {
  if (!Number.isFinite(timeline.duration) || timeline.duration <= 0) throw new Error('timeline.duration must be positive');
  if (!Number.isFinite(timeline.fps) || timeline.fps <= 0) throw new Error('timeline.fps must be positive');
  if (!Array.isArray(timeline.events) || !timeline.events.length) throw new Error('timeline.events must contain tour events');
  let previous = -1;
  for (const event of timeline.events) {
    if (!Number.isFinite(event.t) || event.t < 0 || event.t >= timeline.duration || event.t < previous) throw new Error('timeline event times must be ordered and inside the duration');
    previous = event.t;
  }
  return timeline;
}
export function reviewTimes(timeline, {offset = 0.3, from = 0, to = timeline.duration} = {}) {
  validateTimeline(timeline);
  if (![offset, from, to].every(Number.isFinite) || from < 0 || to <= from) throw new Error('invalid review interval');
  return [...new Set([from, ...timeline.events.map(event => event.t + offset)]
    .filter(t => t >= from && t < to).map(t => Math.min(t, timeline.duration - 1 / timeline.fps)))].sort((a,b) => a-b);
}
export function sampleTimes(from, to, step) {
  if (![from,to,step].every(Number.isFinite) || from < 0 || to <= from || step <= 0) throw new Error('sample interval and step must be positive');
  if ((to-from)/step > 10000) throw new Error('too many review frames');
  return Array.from({length: Math.ceil((to-from)/step)}, (_,i) => from+i*step);
}
