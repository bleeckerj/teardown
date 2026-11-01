import {TAU,degrees,wingAt} from './model.js';
export const ORANGE='#f45b29';
export const number=(value,digits=1)=>Math.abs(value)<0.5*10**(-digits)?(0).toFixed(digits):value.toFixed(digits);
export function wingPlot(state,params){
  const W=238,H=92,x0=8,x1=225,y=45,scale=0.58;
  const trace=hind=>Array.from({length:91},(_,i)=>{
    const dt=(90-i)/90*0.4,angle=degrees(wingAt(state.phase-TAU*params.frequency*dt,params,1,hind).flap);
    return `${i?'L':'M'}${(x0+(x1-x0)*i/90).toFixed(2)},${(y-angle*scale).toFixed(2)}`;
  }).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Forewing and hindwing stroke over the last 0.4 simulation seconds"><path d="M8 10H225M8 45H225M8 80H225" stroke="#e3e7ec" fill="none"/><path d="M225 7V83" stroke="#a8b1ba" stroke-dasharray="2 3"/><path d="${trace(true)}" stroke="#9da8b2" fill="none" stroke-width="1"/><path d="${trace(false)}" stroke="${ORANGE}" fill="none" stroke-width="1.7"/><circle cx="225" cy="${y-degrees(state.wings[0].flap)*scale}" r="2.7" fill="${ORANGE}"/><text x="10" y="89">−0.4 s</text><text x="204" y="89">NOW</text></svg>`;
}
export function horizon(state){
  const roll=-degrees(state.flight.roll),pitch=degrees(state.flight.pitch)*1.8;
  return `<svg viewBox="0 0 100 94" role="img" aria-label="Attitude from the flight model"><defs><clipPath id="attitude-circle"><circle cx="50" cy="44" r="35"/></clipPath></defs><circle cx="50" cy="44" r="35" fill="#fff" stroke="#dce2e8"/><g clip-path="url(#attitude-circle)" transform="rotate(${roll} 50 44)"><path d="M12 ${44+pitch}H88" stroke="#9da8b2"/><path d="M35 ${34+pitch}H65M40 ${24+pitch}H60M35 ${54+pitch}H65" stroke="#dce2e8"/></g><path d="M22 44H42L50 48L58 44H78" stroke="${ORANGE}" fill="none" stroke-width="2"/><path d="M50 6V11M12 44H17M83 44H88" stroke="#9da8b2"/><text x="50" y="91" text-anchor="middle">ATTITUDE</text></svg>`;
}
export function calloutMarkup(anchors,width,height){
  return anchors.filter(a=>a.x>=0&&a.x<=1&&a.y>=0&&a.y<=1).map(a=>{
    const [sx,sy]=a.slot,x=sx*width,y=sy*height,end=x+(sx<0.5?110:-8),ax=a.x*width,ay=a.y*height;
    return `<g><path d="M${ax} ${ay}L${end} ${y+4}H${x}" fill="none" stroke="#a7afb7" stroke-width="0.8"/><circle cx="${ax}" cy="${ay}" r="2.2" fill="${ORANGE}"/><text x="${x}" y="${y-5}" class="callout-name">${a.label}</text><text x="${x}" y="${y+8}" class="callout-sub">${a.sub}</text></g>`;
  }).join('');
}
