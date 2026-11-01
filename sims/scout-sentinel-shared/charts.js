import {holdSample,isRepairSample} from './model.js';
export const fmt=(v,n=1)=>Math.abs(v)<0.5*10**(-n)?(0).toFixed(n):v.toFixed(n);
export function holdPlot(session,params,right=false){
  const base=session.baseline?.params||params,cap=Math.max(holdSample(0,base).pressure,holdSample(0,params).pressure)*1.05;
  const path=(p,repaired)=>Array.from({length:65},(_,i)=>{const time=i/64*p.duration,s=holdSample(time,p,repaired);return `${i?'L':'M'}${12+i/64*214},${85-s.pressure/cap*70}`;}).join(' ');
  const cursor=12+session.testTime/params.duration*214;
  return `<svg viewBox="0 0 244 112" role="img" aria-label="Stored baseline and current bench pressure across the hold test"><path d="M12 15H226M12 50H226M12 85H226" fill="none" stroke="#e1e7e3"/><path d="${path(base,false)}" stroke="#b57a19" stroke-width="1.7" fill="none"/><path d="${path(params,right||isRepairSample(session))}" stroke="#2a6b38" stroke-width="1.8" fill="none"/><path d="M${cursor} 10V88" stroke="#738078" stroke-dasharray="2 3"/><text x="12" y="103">0 s</text><text x="209" y="103">${fmt(params.duration,0)} s</text><text x="12" y="9">${fmt(cap,0)} bar</text></svg>`;
}
export function cylinderDiagram(frame,session){
  const x=42+frame.travel*0.95,command=42+frame.commandTravel*0.95;
  return `<svg viewBox="0 0 244 77" role="img" aria-label="Cylinder piston and hydraulic supply follow the selected modeled actuator"><path d="M5 11H30V25M158 25V11H234" fill="none" stroke="${session.powered?'#286737':'#a5b1a9'}" stroke-width="2"/><path d="M18 25H174V61H18Z" fill="#f6f9f7" stroke="#738078"/><path d="M18 25H${x}V61H18Z" fill="#dbe8dc"/><path d="M${x} 43H229" stroke="#889b91" stroke-width="6"/><path d="M${x} 25V61" stroke="#245b30" stroke-width="5"/><path d="M${command} 17V65" stroke="#b57a19" stroke-dasharray="2 3"/><text x="18" y="73">ACTUAL</text><text x="83" y="73">COMMAND</text><text x="178" y="73">${session.powered?'HOLD':'ISOLATED'}</text></svg>`;
}
export function errorPlot(params,session){
  const baseline=session?.baseline?.params||params;
  const curve=(p,repaired)=>Array.from({length:65},(_,i)=>{const s=holdSample(i/64*p.duration,p,repaired);return `${i?'L':'M'}${10+i/64*226},${70-s.drop/0.06*58}`;}).join(' ');
  const threshold=70-params.tolerance/60*58;
  return `<svg viewBox="0 0 246 90" role="img" aria-label="Retained baseline settling and repaired bench reference"><path d="M10 ${threshold}H236V70H10Z" fill="#edf4ee"/><path d="M10 ${threshold}H236" stroke="#6d8a73" stroke-dasharray="3 3"/><path d="${curve(baseline,false)}" stroke="#b57a19" stroke-width="1.6" fill="none"/><path d="${curve(params,true)}" stroke="#286737" stroke-width="1.6" fill="none"/><text x="10" y="84">FOOT SETTLING / mm</text><text x="178" y="10">${params.tolerance} mm BAND</text></svg>`;
}
