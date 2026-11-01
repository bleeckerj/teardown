import {createStage} from './stage.js';
import {createConsole} from './console.js';
import {DEFAULTS,pose} from './model.js';
import {timeline,tourAt} from './tour.js';
export function run({film=false}={}) {
  const capture=film&&(window.__CAPTURE||new URLSearchParams(location.search).has('capture'));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.title='Slider-crank / Teardown';document.body.classList.toggle('film',film);
  const params={...DEFAULTS},ui=createConsole(document.getElementById('app'),params),stage=createStage(ui.canvas);
  let angle=0, paused=reduced&&!film, touring=!reduced||film, time=0, lastInput=0, isolate='all',cutaway=true,currentView='',title='Overview';
  const resize=()=>{
    if(film) {document.getElementById('app').style.cssText='width:1600px;height:900px;transform-origin:0 0';stage.resize(ui.viewport.clientWidth,ui.viewport.clientHeight,devicePixelRatio||1);}
    else stage.resize(ui.viewport.clientWidth,ui.viewport.clientHeight);
  };
  new ResizeObserver(resize).observe(ui.viewport);resize();
  const takeOver=()=>{touring=false;lastInput=performance.now();};
  const startTour=()=>{Object.assign(params,DEFAULTS);ui.chart(params);time=0;touring=true;paused=false;};
  for(const key of ['radius','rod','rpm'])ui.get(key).addEventListener('input',event=>{takeOver();params[key]=Number(event.target.value);ui.chart(params);});
  ui.get('pause').onclick=()=>{takeOver();paused=!paused;};
  for(const [key,step] of [['back',-15],['forward',15]])ui.get(key).onclick=()=>{takeOver();paused=true;angle+=step;};
  ui.get('reset').onclick=()=>{takeOver();Object.assign(params,DEFAULTS);angle=0;paused=false;isolate='all';cutaway=true;stage.view();ui.chart(params);};
  for(const b of document.querySelectorAll('[data-part]'))b.onclick=()=>{takeOver();isolate=b.dataset.part;stage.view(isolate==='all'?'overview':isolate);};
  ui.get('cutaway').onclick=()=>{takeOver();cutaway=!cutaway;};
  ui.get('tour').onclick=()=>{if(touring){takeOver();paused=true;}else startTour();};
  ui.canvas.addEventListener('pointerdown',takeOver);ui.canvas.addEventListener('wheel',takeOver,{passive:true});
  addEventListener('keydown',event=>{
    if(event.target.matches('input,button,a'))return;
    if([' ','ArrowLeft','ArrowRight'].includes(event.key)){takeOver();event.preventDefault();if(event.key===' ')paused=!paused;else{paused=true;angle+=event.key==='ArrowLeft'?-15:15;}}
  });
  function render(t) {
    if(touring){const tour=tourAt(((t%timeline.duration)+timeline.duration)%timeline.duration);angle=tour.angle;isolate=tour.part;cutaway=tour.cutaway;title=tour.title;if(tour.view!==currentView){stage.view(tour.view);currentView=tour.view;}}
    const state=pose(angle,params);stage.update(state,params,{isolate,cutaway});stage.render();ui.update(state,params,{paused,tour:touring,isolate,cutaway,title});
    window.TEARDOWN_STATE={...state,params:{...params},paused,touring,isolate,cutaway};
  }
  window.SIM={ready:true,duration:timeline.duration,fps:timeline.fps,render:t=>{time=t;render(t);}};
  window.TEARDOWN={params,pose,render,startTour,takeOver};
  render(0);
  if(capture)return;
  let previous=performance.now();
  function loop(now){const dt=Math.min((now-previous)/1000,0.1);previous=now;if(!paused){time+=dt;if(!touring)angle+=dt*params.rpm*6*params.playback;}if(!touring&&!paused&&!reduced&&lastInput&&now-lastInput>25000)startTour();render(time);requestAnimationFrame(loop);}
  requestAnimationFrame(loop);
}
