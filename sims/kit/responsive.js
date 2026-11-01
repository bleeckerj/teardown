export function prepareResponsiveStage(app) {
  const shell=document.createElement('div');shell.id='reference-stage';
  app.before(shell);shell.appendChild(app);
  const style=document.createElement('style');
  style.textContent='#reference-stage{position:fixed;inset:0;overflow:hidden;contain:strict}@media(max-width:820px){#reference-stage{position:absolute;inset:64px 0 auto;height:90vw;width:100%;overflow:hidden;contain:strict}}';
  document.head.appendChild(style);
}
/** Readable mobile controls for the fixed-composition reference machines. */
export function mountResponsiveConsole({title,ui,tourChip,takeOver,startTour,state,setting}) {
  const style=document.createElement('style');
  style.textContent=`.mobile-console{display:none}.ui [role=button]:focus-visible{outline:4px solid #d6182b;outline-offset:3px}@media(max-width:820px){html,body{overflow-x:hidden!important;overflow-y:auto!important;height:auto!important;min-height:100%;background:#fff!important}#app{overflow:hidden}.ui{visibility:hidden}.turn{display:none!important}.mobile-console{display:block;font:14px Inter,system-ui,sans-serif;color:#111;background:#fff;position:relative;padding:20px 18px;margin-top:calc(64px + 90vw);min-height:300px}.mobile-heading{position:absolute;left:0;top:0;right:0;height:64px;padding:12px 18px;display:flex;justify-content:space-between;align-items:center;font:600 18px Inter,system-ui,sans-serif;background:#fff;z-index:2}.mobile-heading a{font-size:12px;color:#111}.mobile-console output{display:block;font:12px/1.8 'JetBrains Mono',monospace;min-height:44px;border-top:1px solid #d9dee5;padding:12px 0}.mobile-buttons{display:flex;gap:8px;flex-wrap:wrap;margin:15px 0}.mobile-console button{min-height:44px;padding:10px 12px;border:1px solid #b8c1cc;background:#fff;color:#111;font:500 12px Inter,sans-serif;border-radius:3px}.mobile-console button:focus-visible,.mobile-console input:focus-visible{outline:3px solid #d6182b}.mobile-console input{display:block;width:100%;min-height:44px;accent-color:#d6182b}.mobile-console label{display:block;margin-top:15px}.mobile-console p{font-size:12px;line-height:1.6;color:#58616e}.mobile-console button[data-tour]{background:#111;color:#fff}}`;
  document.head.appendChild(style);
  for(const [key,button] of Object.entries(ui.btn)) {
    button.setAttribute('role','button');button.tabIndex=0;button.setAttribute('aria-label',button.textContent.trim()||key);
    button.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();button.click();}});
  }
  const heading=document.createElement('header');heading.className='mobile-heading';heading.hidden=innerWidth>820;
  heading.innerHTML=`<span>${title}</span><a href="index.html">All mechanisms ↗</a>`;document.body.appendChild(heading);
  addEventListener('resize',()=>heading.hidden=innerWidth>820);
  const root=document.createElement('section');root.className='mobile-console';root.setAttribute('aria-label',title+' controls');
  const output=document.createElement('output');root.appendChild(output);
  const buttons=document.createElement('div');buttons.className='mobile-buttons';
  for(const [key,original] of Object.entries(ui.btn)) {
    const button=document.createElement('button');button.textContent=original.textContent.trim()||key;button.dataset.control=key;
    button.onclick=()=>{takeOver();original.click();};buttons.appendChild(button);
  }
  root.appendChild(buttons);
  const tour=document.createElement('button');tour.dataset.tour='true';tour.textContent='Start tour';
  tour.onclick=()=>{if(state().touring){takeOver();}else startTour();};root.appendChild(tour);
  if(setting){const label=document.createElement('label');label.textContent=setting.label;const input=document.createElement('input');input.type='range';input.min=setting.min;input.max=setting.max;input.step=setting.step;input.value=setting.value;input.setAttribute('aria-label',setting.label);input.oninput=()=>{takeOver();setting.set(Number(input.value));};label.appendChild(input);root.appendChild(label);}
  const note=document.createElement('p');note.textContent='Drag the mechanism to orbit. Use the controls to change its motion and examine a part.';root.appendChild(note);document.body.appendChild(root);
  let previous=-Infinity;
  return function update(time){if(time-previous<0.2)return;previous=time;const s=state();output.textContent=s.text;tour.textContent=s.touring?'Take control':'Start tour';window.TEARDOWN_STATE=s;};
}
