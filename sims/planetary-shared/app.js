import {DEFAULTS,speeds,pose,advance,nearestAngle,radians} from './model.js';
import {createStage} from './stage.js';
import {createConsole} from './console.js';
export function run(){
  document.title='Planetary gearbox / Teardown';
  const params={...DEFAULTS},ui=createConsole(document.getElementById('app'),params),stage=createStage(ui.canvas);
  const capture=window.__CAPTURE||new URLSearchParams(location.search).has('capture');
  let angles={sun:0,ring:0},paused=matchMedia('(prefers-reduced-motion: reduce)').matches,lifted=false;
  function render(){
    const state=pose(angles.sun,angles.ring),rate=speeds(params);stage.update(state,{ringLocked:params.ringLocked,lifted});stage.render();ui.update(state,rate,{paused,lifted,params});
    window.TEARDOWN_STATE={angles:{...angles},pose:state,rates:rate,params:{...params},paused,lifted};
  }
  const resize=()=>{stage.resize(ui.viewport.clientWidth,ui.viewport.clientHeight);render();};new ResizeObserver(resize).observe(ui.viewport);resize();
  ui.get('sun-rpm').addEventListener('input',e=>{params.sunRpm=Number(e.target.value);render();});
  ui.get('ring-rpm').addEventListener('input',e=>{params.ringRpm=Number(e.target.value);render();});
  ui.get('input-angle').addEventListener('input',e=>{paused=true;angles.sun=nearestAngle(angles.sun,Number(e.target.value));render();});
  for(const [id,step] of [['back',-15],['forward',15]])ui.get(id).onclick=()=>{paused=true;angles.sun+=radians(step);render();};
  ui.get('ring-lock').onclick=()=>{params.ringLocked=!params.ringLocked;render();};
  ui.get('play').onclick=()=>{paused=!paused;render();};
  ui.get('reset').onclick=()=>{Object.assign(params,DEFAULTS);angles={sun:0,ring:0};paused=matchMedia('(prefers-reduced-motion: reduce)').matches;lifted=false;stage.view();render();};
  for(const name of ['front','oblique'])ui.get(name).onclick=()=>{stage.view(name);render();};
  ui.get('lift').onclick=()=>{lifted=!lifted;render();};
  ui.get('reduction').onclick=()=>{params.sunRpm=60;params.ringLocked=true;paused=false;render();};
  ui.get('cancel').onclick=()=>{params.sunRpm=60;params.ringLocked=false;params.ringRpm=-20;paused=false;render();};
  stage.bindInputDrag({begin(){paused=true;render();},turn(delta){angles.sun+=delta;render();}});
  addEventListener('keydown',event=>{if(event.target.matches('input,button,a')||event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.key===' '){event.preventDefault();paused=!paused;render();}
    else if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();paused=true;angles.sun+=radians(event.key==='ArrowLeft'?-15:15);render();}
  });
  window.SIM={ready:true,duration:24,fps:60,render(time){angles=advance({sun:0,ring:0},params,time);render();}};
  window.PLANETARY={params,stage,render,setAngles(sun,ring=angles.ring){paused=true;angles={sun,ring};render();}};
  render();if(capture)return;
  let last=performance.now();function loop(now){const dt=Math.max(0,Math.min((now-last)/1000,0.1));last=now;if(!paused)angles=advance(angles,params,dt);render();requestAnimationFrame(loop);}requestAnimationFrame(loop);
}
