import {DEFAULTS,frame,clamp,matchingConditions} from './model.js';
import {newSession,dispatch,beginTest,advanceTest} from './workflow.js';
import {guideAt,timeline} from './guide.js';
import {createConsole} from './console.js';
import {createStage} from './stage.js';
import {referenceURL,logoURL} from './assets.js';
import {SOURCE_ID} from './catalog.js';

export async function run(){
  document.title='Scout-Sentinel / John Deere Service Workstation';document.documentElement.dataset.theme='light';
  const capture=window.__CAPTURE||new URLSearchParams(location.search).has('capture');
  const params={...DEFAULTS},app=document.getElementById('app'),ui=createConsole(app,{referenceURL,logoURL});
  const stage=await createStage(ui.canvas,logoURL);
  let session=newSession(),mode='guide',guideTime=32,paused=true,message='',ready=false,lastView='';
  const display={selected:'lh-cylinder',isolate:'all',view:'source',section:false,transparent:false,explode:0,labels:true,highlight:true,hydraulics:false,wiring:false};
  let activeSession=session,activeDisplay={...display};
  function render(forceView=false){
    if(mode==='guide'){
      const g=guideAt(guideTime,params);activeSession=g.session;activeDisplay={...display,selected:g.selected,view:g.view,section:g.section,explode:g.explode};
    }else{activeSession=session;activeDisplay={...display};}
    const f=frame(activeSession,params);stage.update(f,activeSession,activeDisplay);
    const key=`${activeDisplay.view}/${activeDisplay.selected}/${activeDisplay.explode}/${activeDisplay.isolate}`;
    if(forceView||key!==lastView){stage.view(activeDisplay.view);lastView=key;}
    stage.render();ui.update(f,activeSession,params,activeDisplay,{mode,guideTime,paused,message});ui.callout(stage.anchor(activeDisplay.selected),activeDisplay);
    window.TEARDOWN_STATE={...f,params:{...params},session:structuredClone(activeSession),display:{...activeDisplay},mode,guideTime,paused,message};
  }
  function takeOver(){
    if(mode==='guide'){
      const g=guideAt(guideTime,params),old=session.tests;
      session=structuredClone(g.session);Object.assign(display,{selected:g.selected,view:g.view,section:g.section,explode:g.explode});
      const key=r=>JSON.stringify([r.params,r.repaired,r.label]);
      for(const result of old)if(!session.tests.some(r=>key(r)===key(result)))session.tests.push(result);
      session.tests=session.tests.map((r,i)=>({...r,id:i+1}));
      mode='bench';paused=true;
    }
  }
  function manual(action){takeOver();try{message='';action();}catch(error){message=error.message;}render();}
  function select(id,{focus=true}={}){manual(()=>{display.selected=id;display.isolate='all';if(['seal','bay','hydraulics','wiring'].includes(id))display.section=true;if(id==='hydraulics'||id==='wiring')display[id]=true;if(focus)display.view='component';});}
  const selectionFor={guard:'lh-guard',disconnect:'lh-cylinder',pin:'pin',remove:'lh-cylinder',inspect:'seal',replace:'seal',install:'lh-cylinder',retain:'pin',reconnect:'lh-cylinder',cover:'lh-guard'};
  function perform(action){manual(()=>{session=dispatch(session,action,params);if(selectionFor[action]){display.selected=selectionFor[action];display.view='component';}if(action==='inspect'||action==='replace')display.section=true;if(action==='cover')display.section=false;});}
  function runTest(){manual(()=>{session=beginTest(session,params);paused=false;display.selected='lh-cylinder';display.isolate='all';display.view='source';display.section=false;});}
  function pauseTest(){manual(()=>{if(session.testRunning)paused=!paused;});}
  function setGuide(time,{play=false}={}){mode='guide';guideTime=clamp(time,0,80);paused=!play;message='';display.isolate='all';render(true);}
  function next(){if(mode==='guide')setGuide(Math.min(79.5,(activeSession.step+1)*10+0.3));else perform('next');}
  function previous(){if(mode==='guide')setGuide(Math.max(0,(activeSession.step-1)*10+0.3));else perform('previous');}
  function resume(){if(mode==='guide'){if(guideTime>=80)guideTime=0;paused=!paused;render();}else setGuide(activeSession.step*10+0.3,{play:true});}
  function reset(){Object.assign(params,DEFAULTS);session=newSession();mode='guide';guideTime=32;paused=true;message='';Object.assign(display,{selected:'lh-cylinder',isolate:'all',view:'source',section:false,transparent:false,explode:0,labels:true,hydraulics:false,wiring:false});render(true);}
  app.addEventListener('click',event=>{
    const target=event.target.closest('button');if(!target||target.disabled)return;
    if(target.dataset.action)perform(target.dataset.action);
    if(target.dataset.select)select(target.dataset.select);
    if(target.dataset.view)manual(()=>{display.view=target.dataset.view;lastView='';});
    if(target.dataset.step!==undefined){if(mode==='guide')setGuide(Number(target.dataset.step)*10+0.3);else manual(()=>{session.step=Number(target.dataset.step);display.selected=session.step===5?'seal':'lh-cylinder';display.view=session.step>=3&&session.step<=6?'component':'source';});}
    if(target.hasAttribute('data-run-test'))runTest();if(target.hasAttribute('data-pause-test'))pauseTest();
  });
  for(const [id,key] of [['test-load','load'],['command','command'],['tolerance','tolerance']])ui.get(id).addEventListener('input',event=>manual(()=>{if(session.testRunning)return;params[key]=Number(event.target.value);session.verified=false;session.complete=false;}));
  ui.get('leak').oninput=event=>manual(()=>{if(session.testRunning)return;params.leak=Number(event.target.value)/100;session.verified=false;session.complete=false;});
  ui.get('playback').onchange=event=>{params.playback=Number(event.target.value);render();};
  ui.get('service-time').oninput=event=>setGuide(Number(event.target.value));
  ui.get('pause').onclick=resume;ui.get('replay').onclick=()=>setGuide(activeSession.step*10+0.3,{play:!matchMedia('(prefers-reduced-motion: reduce)').matches});
  ui.get('previous').onclick=previous;ui.get('next').onclick=next;ui.get('reset-case').onclick=reset;
  ui.get('new-case').onclick=()=>{session=newSession();mode='bench';guideTime=0;paused=true;message='New manual bench case. Review intake and install support.';Object.assign(display,{selected:'lh-cylinder',isolate:'all',view:'source',section:false,explode:0});render(true);};
  ui.get('complaint').onclick=()=>select('lh-cylinder');ui.get('overview').onclick=()=>manual(()=>{display.selected='lh-cylinder';display.isolate='all';display.view='source';display.section=false;display.explode=0;});
  ui.get('isolate').onclick=()=>manual(()=>{display.isolate=display.isolate==='all'?display.selected:'all';display.view=display.isolate==='all'?'source':'component';});
  ui.get('full-assembly').onclick=()=>manual(()=>{display.isolate='all';display.view='source';});
  for(const key of ['section','transparent','labels','hydraulics','wiring'])ui.get(key).onclick=()=>manual(()=>{display[key]=!display[key];});
  ui.get('explode').onclick=()=>manual(()=>{display.explode=display.explode>0?0:1;});ui.get('separation').oninput=event=>manual(()=>{display.explode=Number(event.target.value)/100;});
  ui.get('run-test').onclick=runTest;ui.get('pause-test').onclick=pauseTest;
  ui.get('match-baseline').onclick=()=>manual(()=>{if(session.baseline){Object.assign(params,session.baseline.params);session.verified=false;session.complete=false;message='Baseline test conditions restored.';}});
  ui.get('export-report').onclick=()=>{
    const report={title:'Scout-Sentinel bench service report',dataSource:'Bench model',sourceImageId:SOURCE_ID,manufacturerSpecifications:null,
      createdAt:new Date().toISOString(),params:{...params},session:structuredClone(activeSession),conditionsMatch:!activeSession.baseline||matchingConditions(activeSession.baseline.params,params)};
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download='scout-sentinel-bench-report.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  ui.get('reference').onclick=()=>ui.get('reference-dialog').showModal();ui.get('close-reference').onclick=()=>ui.get('reference-dialog').close();
  let pointerStart=null;
  ui.canvas.addEventListener('pointerdown',event=>{takeOver();pointerStart={x:event.clientX,y:event.clientY};render();});
  ui.canvas.addEventListener('pointerup',event=>{if(pointerStart&&Math.hypot(event.clientX-pointerStart.x,event.clientY-pointerStart.y)<4){const id=stage.pick(event.clientX,event.clientY);if(id)select(id,{focus:false});}pointerStart=null;});
  ui.canvas.addEventListener('wheel',()=>{takeOver();render();},{passive:true});
  stage.controls.addEventListener('change',()=>{if(ready&&window.TEARDOWN_STATE){stage.render();ui.callout(stage.anchor(activeDisplay.selected),activeDisplay);}});
  addEventListener('keydown',event=>{
    if(ui.get('reference-dialog').open||event.target.matches('input,button,select,a')||event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.key===' '){event.preventDefault();if(mode==='bench'&&session.testRunning)pauseTest();else resume();}
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();setGuide(guideTime+(event.key==='ArrowRight'?0.5:-0.5));}
    if(event.key==='Escape')manual(()=>{display.isolate='all';display.view='source';});
  });
  const resize=()=>{stage.resize(ui.viewport.clientWidth,ui.viewport.clientHeight);lastView='';if(ready)render(true);};new ResizeObserver(resize).observe(ui.viewport);resize();
  const initial=guideAt(32,params);stage.update(frame(initial.session,params),initial.session,{...display});stage.view('source');await stage.warm();ready=true;
  window.SIM={ready:true,duration:timeline.duration,fps:60,render(t){mode='guide';guideTime=clamp(t,0,80);paused=true;render(true);}};
  window.SCOUT={params,stage,display,perform,select,setGuide,runTest,reset,getSession:()=>structuredClone(activeSession),
    advanceTest(seconds){takeOver();session=advanceTest(session,params,seconds);if(!session.testRunning)paused=true;render();},
    getReport:()=>({params:{...params},session:structuredClone(activeSession),dataSource:'Bench model'})};
  render(true);if(capture)return;
  let previousTime=performance.now();function loop(now){const dt=Math.max(0,Math.min((now-previousTime)/1000,0.1)),wasRunning=!paused;previousTime=now;
    if(!paused){if(mode==='guide'){const stop=Math.min(80,(Math.floor((guideTime+0.0001)/10)+1)*10),next=guideTime+dt*params.playback;if(next>=stop){guideTime=stop;paused=true;}else guideTime=next;}
      else if(session.testRunning){session=advanceTest(session,params,dt*params.playback);if(!session.testRunning)paused=true;}}
    if(wasRunning)render();requestAnimationFrame(loop);
  }requestAnimationFrame(loop);
}
