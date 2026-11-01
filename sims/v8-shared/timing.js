import TIMELINE from '../v8-film/timeline.json' with {type: 'json'};
export const SCRIPT = TIMELINE.events;
export const DURATION = TIMELINE.duration;
const smoother = (x) => { const u = Math.min(1, Math.max(0, x)); return u*u*u*(u*(u*6-15)+10); };
const ss = (a,b,t) => smoother((t-a)/(b-a));
// ------------------------------------------------------------ engine speed and the crank angle
const RPM_EV = SCRIPT.find((e) => e.rpm);
export const rpmAt = (t) => RPM_EV.rpm[0] + (RPM_EV.rpm[1] - RPM_EV.rpm[0]) * ss(RPM_EV.t, RPM_EV.t + RPM_EV.rpm[2], t);
const DT = 1 / 240;
const TH = [];
{
  let th = 12;
  for (let t = 0; t <= DURATION + 1; t += DT) {
    TH.push(th);
    th += ((rpmAt(t + DT / 2) / 60) * 360 * DT) * TIMELINE.playback;
  }
}
export const thetaAt = (t) => {
  const u = Math.max(0, Math.min(TH.length - 2, t / DT));
  const i = Math.floor(u);
  return TH[i] + (TH[i + 1] - TH[i]) * (u - i);
};
export const trackAt = (t) => SCRIPT.filter((e) => e.track && e.t <= t).pop()?.track ?? 1;
