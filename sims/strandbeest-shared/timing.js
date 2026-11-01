import TIMELINE from '../strandbeest-film/timeline.json' with {type: 'json'};
export const SCRIPT = TIMELINE.events;
export const DURATION = TIMELINE.duration;
const smoother = (x) => { const u = Math.min(1, Math.max(0, x)); return u*u*u*(u*(u*6-15)+10); };
const ss = (a,b,t) => smoother((t-a)/(b-a));
// ------------------------------------------------------------ wind, crank and the distance the wind has run
const WIND_EV = SCRIPT.find((e) => e.wind);
export const windAt = (t) => {
  const [w0, w1, dur] = WIND_EV.wind;
  const base = w0 + (w1 - w0) * ss(WIND_EV.t, WIND_EV.t + dur, t);
  return base + 0.35 * Math.sin(t * 0.9) + 0.2 * Math.sin(t * 2.3 + 1);
};
// the crank's turn rate for a wind: 0.42 rev/s at 6 m/s, rising slower than the wind
export const rpsAt = (w) => 0.42 * Math.pow(Math.max(0.5, w) / 6, 0.75);
export const HISTORY_START = -16;
const DT = 1 / 240;
const NTAB = Math.ceil((DURATION + 2 - HISTORY_START) / DT);
const TH = new Float64Array(NTAB + 1);
const FLOW = new Float64Array(NTAB + 1);
{
  // integrate from t = 0 both ways so theta(0) = 0 and the body starts at the origin
  const i0 = Math.round(-HISTORY_START / DT);
  for (let i = i0 + 1; i <= NTAB; i++) {
    const t = HISTORY_START + (i - 0.5) * DT;
    TH[i] = TH[i - 1] + rpsAt(windAt(t)) * Math.PI * 2 * DT;
    FLOW[i] = FLOW[i - 1] + windAt(t) * DT;
  }
  for (let i = i0 - 1; i >= 0; i--) {
    const t = HISTORY_START + (i + 0.5) * DT;
    TH[i] = TH[i + 1] - rpsAt(windAt(t)) * Math.PI * 2 * DT;
    FLOW[i] = FLOW[i + 1] - windAt(t) * DT;
  }
}
const lookup = (A, t) => {
  const u = Math.min(NTAB - 1e-6, Math.max(0, (t - HISTORY_START) / DT));
  const i = Math.floor(u);
  return A[i] + (A[i + 1] - A[i]) * (u - i);
};
export const thetaAt = (t) => lookup(TH, t);
export const flowAt = (t) => lookup(FLOW, t);
