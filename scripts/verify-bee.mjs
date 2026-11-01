import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {CHROMIUM,CHROMIUM_ARGS,DIST,OUT,playwright} from '../paths.mjs';
import {openCapture} from './lib/capture-page.mjs';
import {timeline} from '../sims/bee-shared/timeline.js';
import {reviewTimes} from '../sims/kit/timeline.js';

const directory=path.join(OUT,'verification');fs.mkdirSync(directory,{recursive:true});
const html=path.join(DIST,'bee-live.html'),url=pathToFileURL(html).href;
const report={started:new Date().toISOString(),checks:[],interactiveBrowser:'Unavailable: Local browser use is disabled in Work settings'};
const close=(a,b,epsilon=1e-8)=>assert.ok(Math.abs(a-b)<epsilon,`${a} != ${b}`);
const state=page=>page.evaluate(()=>window.TEARDOWN_STATE);
const browser=await playwright().chromium.launch({executablePath:CHROMIUM,args:CHROMIUM_ARGS});
try{
  for(const mobile of [false,true]){
    const label=mobile?'mobile':'desktop';console.log(`Bee controls: ${label}`);
    const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1600,height:1000},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,offline:true});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});page.on('requestfailed',request=>errors.push(request.url()));
    await page.addInitScript(()=>{window.__CAPTURE=true;});await page.goto(url);await page.waitForFunction(()=>window.SIM?.ready&&document.fonts.status==='loaded');
    const initial=await state(page);assert.equal(initial.wings.length,4);assert.equal(initial.legs.length,6);assert.equal(initial.touring,true);
    const firstPhase=initial.phase;
    await page.locator('#frequency').fill('4.2');
    close((await state(page)).params.frequency,4.2);close((await state(page)).phase,firstPhase);assert.equal((await state(page)).touring,false);
    await page.locator('#amplitude').fill('50');
    assert.equal(await page.locator('#amplitude-reading').textContent(),'±50°');
    const mechanism=await page.evaluate(()=>({model:window.TEARDOWN_STATE.wings.map(w=>w.side*w.flap),mesh:window.BEE.stage.wings.wings.map(w=>w.root.rotation.x)}));
    mechanism.model.forEach((angle,i)=>close(angle,mechanism.mesh[i]));
    close(Number.parseFloat(await page.locator('#wing-angle').textContent()),(await state(page)).wings[0].flap*180/Math.PI,0.06);
    close(Number.parseFloat(await page.locator('#power-watts').textContent()),(await state(page)).power.watts,0.06);

    for(const part of ['head','thorax','drive','wings','legs','abdomen','all']){
      await page.locator(`[data-part="${part}"]`).click();assert.equal((await state(page)).isolate,part);
      const visibility=await page.evaluate(()=>({head:window.BEE.stage.body.head.visible,drive:window.BEE.stage.body.drive.visible,wings:window.BEE.stage.wings.assembly.visible,legs:window.BEE.stage.legs.assembly.visible}));
      assert.equal(visibility.head,part==='head'||part==='all');assert.equal(visibility.wings,part==='wings'||part==='all');
      if(part==='drive'){assert.equal((await state(page)).options.cutaway,true);assert.equal(await page.evaluate(()=>window.BEE.stage.body.shell.visible),false);}
    }
    for(const id of ['L1','L2','L3','R1','R2','R3']){
      await page.locator(`[data-part="leg-${id}"]`).click();assert.equal((await state(page)).isolate,'leg-'+id);
      const visible=await page.evaluate(()=>window.BEE.stage.legs.legs.map(l=>l.root.visible));assert.equal(visible.filter(Boolean).length,1);
    }
    await page.locator('[data-part="all"]').click();
    await page.locator('#explode').click();assert.equal((await state(page)).options.explode,1);
    close(await page.evaluate(()=>window.BEE.stage.body.head.position.x),9.1);
    await page.locator('#explode-amount').fill('40');close((await state(page)).options.explode,0.4);
    close(await page.evaluate(()=>window.BEE.stage.body.head.position.x),6.7);
    await page.locator('#cutaway').click();assert.equal(await page.evaluate(()=>window.BEE.stage.body.shell.visible),false);
    await page.locator('#labels').click();assert.equal(await page.locator('#callouts').isVisible(),false);
    await page.locator('#trails').click();assert.equal(await page.evaluate(()=>window.BEE.stage.wings.wings.every(w=>w.ghosts.every(g=>!g.root.visible))),true);

    for(const view of ['front','side','top','head','hero']){await page.locator(`[data-view="${view}"]`).click();assert.equal((await state(page)).options.view,view);}
    await page.locator('#turntable').click();const cameraBefore=await page.evaluate(()=>window.BEE.stage.camera.position.toArray());
    await page.evaluate(()=>window.SIM.render(8));const cameraAfter=await page.evaluate(()=>window.BEE.stage.camera.position.toArray());assert.notDeepEqual(cameraBefore,cameraAfter);
    await page.locator('#turntable').click();assert.equal((await state(page)).options.turntable,false);
    await page.locator('#timeline').fill('17.2');close((await state(page)).time,17.2);assert.equal((await state(page)).paused,true);assert.equal((await state(page)).flight.mode,'APPROACH');
    await page.locator('canvas').focus();await page.keyboard.press('ArrowRight');close((await state(page)).time,17.3);
    await page.locator('canvas').press('Space');assert.equal((await state(page)).paused,false);
    await page.locator('#playback').selectOption('0.5');close((await state(page)).params.playback,0.5);
    await page.locator('#reset').click();close((await state(page)).time,0);close((await state(page)).params.frequency,7.5);assert.equal((await state(page)).options.explode,0);
    await page.locator('#tour').click();assert.equal((await state(page)).touring,true);
    await page.evaluate(()=>window.SIM.render(6.08));await page.evaluate(()=>scrollTo(0,0));
    const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,modelTop:document.querySelector('.viewport').getBoundingClientRect().top,instrumentsTop:document.querySelector('.left-stack').getBoundingClientRect().top}));
    assert.ok(layout.scroll<=layout.width,'no horizontal overflow');
    if(mobile){
      assert.ok(layout.modelTop<230&&layout.modelTop<layout.instrumentsTop,'model comes before instruments on phones');
      for(const button of await page.locator('button').all()){
        if(!await button.isVisible())continue;const box=await button.boundingBox();assert.ok(box.width>=39&&box.height>=39,`${await button.textContent()}: touch target ${box.width} × ${box.height}`);
      }
      await page.locator('#play').tap();assert.equal((await state(page)).paused,true);
    }
    await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(directory,`bee-${label}.png`),fullPage:true});
    assert.deepEqual(errors,[]);report.checks.push({kind:label,offline:true,wingControls:true,allAssemblies:true,individualLegs:true,displayControls:true,timeline:true,noOverflow:true,errors});
    await context.close();
  }

  console.log('Bee tour states, repeatable frames, and lower resolution');
  const {page,draw,info,assertClean}=await openCapture(browser,html,{width:1600,height:1000,dpr:2});
  for(const t of reviewTimes(timeline)){
    await draw(t);await page.screenshot({path:path.join(directory,`bee-tour-${t.toFixed(2)}.png`)});const s=await state(page);
    report.checks.push({kind:'tour-state',time:t,isolate:s.isolate,view:s.options.view});console.log(`  t=${t.toFixed(2)} / ${s.options.view} / ${s.isolate}`);
  }
  const snapshot=()=>page.evaluate(()=>{
    const copy=document.getElementById('app').cloneNode(true);
    for(const node of copy.querySelectorAll('[style]')){const declarations=Array.from(node.style).sort().map(key=>`${key}:${node.style.getPropertyValue(key)}!${node.style.getPropertyPriority(key)}`);node.setAttribute('style',declarations.join(';'));}
    return {canvas:document.querySelector('canvas').toDataURL(),state:window.TEARDOWN_STATE,readouts:copy.innerHTML};
  });
  await draw(6.08);const first=await snapshot();await draw(19.3);await draw(6.08);const again=await snapshot();
  assert.deepEqual(again.state,first.state);assert.equal(again.readouts,first.readouts);assert.equal(again.canvas,first.canvas,'mechanism pixels repeat after backward seek');
  report.checks.push({kind:'deterministic-render',backwardSeek:true,gpu:info.gpu});
  const originalRatio=await page.evaluate(()=>window.BEE.stage.renderer.getPixelRatio());
  await page.evaluate(()=>{const box=document.querySelector('.viewport');window.BEE.stage.resize(box.clientWidth,box.clientHeight,0.5);window.BEE.render(true);});
  close(await page.evaluate(()=>window.BEE.stage.renderer.getPixelRatio()),1);assert.ok(originalRatio>1);assertClean();
  report.checks.push({kind:'lower-resolution',originalRatio,pixelRatio:1});await page.close();

  console.log('Bee live motion and reduced motion');
  const liveContext=await browser.newContext({offline:true}),live=await liveContext.newPage();await live.goto(url);await live.waitForFunction(()=>window.SIM?.ready);
  const start=await state(live);await live.waitForFunction(t=>window.TEARDOWN_STATE.time>t+0.1,start.time);
  assert.notEqual((await state(live)).phase,start.phase);
  await live.locator('#frequency').fill('6');assert.equal((await state(live)).touring,false);
  await live.locator('#play').click();const paused=await state(live);await live.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));close((await state(live)).time,paused.time);
  report.checks.push({kind:'live-animation',controlsInterruptTour:true,pause:true});await liveContext.close();
  const reduced=await browser.newContext({offline:true,reducedMotion:'reduce'}),still=await reduced.newPage();await still.goto(url);await still.waitForFunction(()=>window.SIM?.ready);
  const quiet=await state(still);assert.equal(quiet.paused,true);assert.equal(quiet.touring,false);await still.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));close((await state(still)).time,quiet.time);
  report.checks.push({kind:'reduced-motion',initiallyPaused:true,automaticTour:false});await reduced.close();report.passed=true;
}catch(error){report.passed=false;report.error=error.stack;throw error;}
finally{report.completed=new Date().toISOString();await browser.close();fs.writeFileSync(path.join(directory,'bee-results.json'),JSON.stringify(report,null,2)+'\n');}
console.log(`Verified ${report.checks.length} bee scenarios; report ${path.join(directory,'bee-results.json')}`);
