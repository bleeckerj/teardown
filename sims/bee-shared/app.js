import {DEFAULTS,stateAt,changeFrequency,clamp} from './model.js';
import {timeline,tourAt} from './timeline.js';
import {createStage} from './stage.js';
import {createConsole} from './console.js';

export async function run(){
  document.title='Mellis HB-7 / Teardown';document.documentElement.dataset.theme='light';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const capture=window.__CAPTURE||new URLSearchParams(location.search).has('capture');
  const params={...DEFAULTS},ui=createConsole(document.getElementById('app'),params),stage=createStage(ui.canvas);
  const options={isolate:'all',cutaway:false,explode:0,labels:true,trails:true,turntable:false,view:'hero',touring:!reduced,paused:reduced,title:''};
  let time=6.08,viewKey='',ready=false;
  function render(forceView=false){
    if(options.touring){const event=tourAt(time);Object.assign(options,{view:event.view,isolate:event.isolate,cutaway:event.cutaway,explode:event.explode,title:event.title});}
    const state=stateAt(time,params);stage.update(state,params,options);
    const key=`${options.view}/${options.isolate}/${options.explode}`;
    if(forceView||key!==viewKey){stage.view(options.view,options);viewKey=key;}
    stage.spinAt(time);stage.render();ui.update(state,params,options);ui.callouts(stage.anchors(state,options),options.labels);
    window.TEARDOWN_STATE={...state,params:{...params},options:{...options},paused:options.paused,touring:options.touring,isolate:options.isolate};
  }
  function takeOver(){options.touring=false;}
  function turntableOff(){options.turntable=false;stage.setTurntable(false,time);}
  function manual(action){takeOver();action();render();}
  const resize=()=>{stage.resize(ui.viewport.clientWidth,ui.viewport.clientHeight);viewKey='';if(ready)render(true);};
  new ResizeObserver(resize).observe(ui.viewport);resize();
  ui.get('frequency').addEventListener('input',event=>manual(()=>Object.assign(params,changeFrequency(params,Number(event.target.value),time))));
  ui.get('amplitude').addEventListener('input',event=>manual(()=>{params.amplitude=Number(event.target.value);}));
  ui.get('playback').addEventListener('change',event=>manual(()=>{params.playback=Number(event.target.value);}));
  ui.get('timeline').addEventListener('input',event=>manual(()=>{time=Number(event.target.value);options.paused=true;}));
  for(const button of document.querySelectorAll('[data-seek]'))button.onclick=()=>manual(()=>{time=Number(button.dataset.seek);options.paused=true;});
  function togglePlay(){manual(()=>{if(time>=timeline.duration)time=0;options.paused=!options.paused;});}
  ui.get('play').onclick=togglePlay;
  ui.get('reset').onclick=()=>manual(()=>{Object.assign(params,DEFAULTS);time=0;Object.assign(options,{isolate:'all',cutaway:false,explode:0,labels:true,trails:true,view:'hero',paused:reduced,title:''});turntableOff();viewKey='';});
  ui.get('tour').onclick=()=>{
    if(options.touring){options.touring=false;}else{options.touring=true;options.paused=false;if(time>=timeline.duration)time=0;turntableOff();}
    render(true);
  };
  function selectPart(part){manual(()=>{
    options.isolate=part;options.explode=0;options.cutaway=part==='drive';turntableOff();
    options.view=part==='head'?'head':part==='drive'||part==='thorax'?'drive':part==='legs'||part.startsWith('leg-')?'legs':part==='wings'?'top':'hero';
  });}
  for(const button of document.querySelectorAll('[data-part]'))button.onclick=()=>selectPart(button.dataset.part);
  for(const button of document.querySelectorAll('[data-leg]'))button.onclick=()=>selectPart('leg-'+button.dataset.leg);
  for(const button of document.querySelectorAll('[data-view]'))button.onclick=()=>manual(()=>{options.view=button.dataset.view;turntableOff();viewKey='';});
  for(const key of ['labels','cutaway','trails'])ui.get(key).onclick=()=>manual(()=>{options[key]=!options[key];});
  ui.get('explode').onclick=()=>manual(()=>{options.explode=options.explode?0:1;});
  ui.get('explode-amount').addEventListener('input',event=>manual(()=>{options.explode=Number(event.target.value)/100;}));
  ui.get('turntable').onclick=()=>manual(()=>{options.turntable=!options.turntable;stage.setTurntable(options.turntable,time);});
  const orbitTakeover=()=>{takeOver();turntableOff();render();};
  ui.canvas.addEventListener('pointerdown',orbitTakeover);ui.canvas.addEventListener('wheel',orbitTakeover,{passive:true});
  stage.controls.addEventListener('change',()=>{if(ready&&window.TEARDOWN_STATE){stage.render();ui.callouts(stage.anchors(window.TEARDOWN_STATE,options),options.labels);}});
  addEventListener('keydown',event=>{
    if(event.target.matches('input,button,a,select')||event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.key===' '){event.preventDefault();togglePlay();}
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();manual(()=>{options.paused=true;time=clamp(time+(event.key==='ArrowRight'?0.1:-0.1),0,timeline.duration);});}
    if(event.key==='Escape')selectPart('all');
  });
  const initial=stateAt(time,params);stage.update(initial,params,options);stage.view('hero',options);await stage.warm();ready=true;
  window.SIM={ready:true,duration:timeline.duration,fps:timeline.fps,render(t){time=clamp(t,0,timeline.duration);render(true);}};
  window.BEE={params,options,stage,stateAt,setTime(t){takeOver();options.paused=true;time=clamp(t,0,timeline.duration);render();},render,tourAt};
  render(true);if(capture)return;
  let previous=performance.now();
  function loop(now){
    const dt=Math.max(0,Math.min((now-previous)/1000,0.1));previous=now;
    if(!options.paused){time=Math.min(timeline.duration,time+dt*params.playback);if(time>=timeline.duration)options.paused=true;}
    render();requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
