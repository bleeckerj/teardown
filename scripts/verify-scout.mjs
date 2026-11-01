import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {CHROMIUM,CHROMIUM_ARGS,DIST,OUT,playwright} from '../paths.mjs';
import {openCapture} from './lib/capture-page.mjs';
import {PARTS} from '../sims/scout-sentinel-shared/catalog.js';

const directory=path.join(OUT,'verification');fs.mkdirSync(directory,{recursive:true});
const html=path.join(DIST,'scout-sentinel-live.html'),url=pathToFileURL(html).href;
const report={started:new Date().toISOString(),checks:[]};
const close=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
const state=page=>page.evaluate(()=>window.TEARDOWN_STATE);
const browser=await playwright().chromium.launch({executablePath:CHROMIUM,args:CHROMIUM_ARGS});
try{
  console.log('Scout: offline desktop controls and mechanical agreement');
  const context=await browser.newContext({viewport:{width:1600,height:1000},deviceScaleFactor:1,offline:true});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('requestfailed',r=>errors.push(r.url().slice(0,150)));
  await page.addInitScript(()=>{window.__CAPTURE=true;});await page.goto(url);await page.waitForFunction(()=>window.SIM?.ready&&document.fonts.status==='loaded');
  assert.equal((await state(page)).legs.length,2);assert.equal((await state(page)).guideTime,32);assert.equal((await state(page)).paused,true);
  assert.equal(await page.locator('.panel-heading').count(),9);
  const geometry=await page.evaluate(()=>{
    const scout=window.SCOUT,s=window.TEARDOWN_STATE;
    return scout.stage.legs.legs.map((leg,i)=>({hip:leg.hip.position.toArray(),knee:leg.knee.position.toArray(),ankle:leg.ankle.position.toArray(),foot:leg.foot.position.toArray(),ram:leg.ram.root.position.toArray(),length:leg.ram.clevis.position.y,model:s.legs[i]}));
  });
  for(const g of geometry){for(const [actual,expected] of [[g.hip,g.model.root],[g.knee,g.model.knee],[g.ankle,g.model.ankle],[g.foot,g.model.foot],[g.ram,g.model.anchor]])actual.forEach((v,i)=>close(v,expected[i]));close(g.length,g.model.cylinderLength);}
  close(parseFloat(await page.locator('#pressure').textContent()),(await state(page)).sample.pressure,0.06);
  report.checks.push({kind:'mechanical-readout-agreement',legs:2,panels:9});

  await page.locator('#reference').click();assert.equal(await page.locator('#reference-dialog').isVisible(),true);
  const source=await page.locator('#reference-dialog img').evaluate(img=>({url:img.src,width:img.naturalWidth,height:img.naturalHeight,fit:getComputedStyle(img).objectFit}));
  assert.equal(source.width,1254);assert.equal(source.height,1254);assert.equal(source.fit,'contain');
  const original=Buffer.from(source.url.split(',')[1],'base64');assert.equal(crypto.createHash('sha256').update(original).digest('hex'),'b1210cd32f1b8241b5da6291e9d2a445fe616630b592894cd3135aa72c977c41');
  await page.screenshot({path:path.join(directory,'scout-reference.png')});await page.locator('#close-reference').click();
  report.checks.push({kind:'complete-source-image',width:1254,height:1254,sha256:true,offline:true});

  console.log('Scout: all 22 assembly selections and isolation');
  for(const part of PARTS){
    await page.locator(`.assembly-tree [data-select="${part.id}"]`).click();assert.equal((await state(page)).display.selected,part.id);
    assert.equal(await page.locator('#item-name').textContent(),part.name);
    assert.equal(await page.evaluate(()=>[...window.SCOUT.stage.camera.position.toArray(),...window.SCOUT.stage.controls.target.toArray()].every(Number.isFinite)),true,'camera remains finite for '+part.id);
    await page.locator('#isolate').click();assert.equal((await state(page)).display.isolate,part.id);
    assert.equal(await page.evaluate(id=>window.SCOUT.stage.parts[id].visible,part.id),true);
    const visible=await page.evaluate(()=>Object.entries(window.SCOUT.stage.parts).filter(([,o])=>o.visible).map(([id])=>id));
    assert.ok(visible.length<PARTS.length,'isolation hides unrelated assemblies');await page.locator('#full-assembly').click();
  }
  await page.locator('.assembly-tree [data-select="rh-cylinder"]').click();
  assert.equal(await page.locator('#pressure-channel').textContent(),'HOLD SAMPLE / RH');close(parseFloat(await page.locator('#pressure').textContent()),(await state(page)).healthy.pressure,0.06);
  for(const joint of ['hip','knee','ankle']){await page.locator('#lh-'+joint+'-reading').click();assert.equal((await state(page)).display.selected,'lh-'+joint);}
  report.checks.push({kind:'assembly-browser',count:PARTS.length,isolation:true,jointRows:true,rhReadout:true});

  await page.locator('#reset-case').click();
  for(const key of ['section','transparent','labels','hydraulics','wiring']){await page.locator('#'+key).click();assert.equal((await state(page)).display[key],key!=='labels');}
  await page.locator('#explode').click();assert.equal((await state(page)).display.explode,1);await page.locator('#separation').fill('40');close((await state(page)).display.explode,0.4);
  for(const view of ['source','front','side','rear','underside','component']){await page.locator(`[data-view="${view}"]`).click();assert.equal((await state(page)).display.view,view);}
  await page.locator('#test-load').fill('1200');assert.equal((await state(page)).params.load,1200);await page.locator('#command').fill('58');assert.equal((await state(page)).params.command,58);
  await page.locator('#leak').fill('9');close((await state(page)).params.leak,0.09);await page.locator('#tolerance').fill('5');assert.equal((await state(page)).params.tolerance,5);
  await page.locator('#playback').selectOption('0.35');close((await state(page)).params.playback,0.35);
  await page.locator('#reset-case').click();await page.locator('canvas').scrollIntoViewIfNeeded();
  const pick=await page.evaluate(()=>{const p=window.SCOUT.stage.anchor('sensors'),r=document.querySelector('canvas').getBoundingClientRect();return {x:p.x*r.width,y:p.y*r.height};});
  await page.locator('canvas').click({position:pick});assert.equal((await state(page)).display.selected,'sensors');
  await page.locator('canvas').focus();await page.keyboard.press('ArrowRight');close((await state(page)).guideTime,32.5);await page.keyboard.press('Space');assert.equal((await state(page)).paused,false);
  await page.keyboard.press('Space');assert.equal((await state(page)).paused,true);await page.keyboard.press('Escape');assert.equal((await state(page)).display.view,'source');
  report.checks.push({kind:'display-and-input',toggles:5,cameras:6,sliders:5,picking:true,keyboard:true});

  console.log('Scout: complete manual repair and matching-baseline gate');
  await page.locator('#new-case').click();assert.equal((await state(page)).mode,'bench');assert.equal(await page.locator('#next').isDisabled(),true);assert.equal(await page.locator('#run-test').isDisabled(),true);
  const action=async id=>{await page.locator(`[data-action="${id}"]`).first().click();};
  const next=async()=>{await page.locator('#next').click();};
  await action('review');await action('support');await next();await action('power');await page.locator('#run-test').click();
  assert.equal(await page.locator('#test-load').isDisabled(),true);assert.equal(await page.locator('[data-action="isolate"]').isDisabled(),true);
  await page.locator('#pause-test').click();assert.equal((await state(page)).paused,true);await page.locator('#pause-test').click();assert.equal((await state(page)).paused,false);
  await page.evaluate(()=>window.SCOUT.advanceTest(8));assert.equal((await state(page)).session.tests[0].passed,false);
  await next();await action('isolate');assert.equal((await state(page)).circuitPressure,0);await action('release');await next();await action('guard');await next();
  assert.equal(await page.locator('[data-action="remove"]').isDisabled(),true);await action('disconnect');assert.equal(await page.locator('#run-test').isDisabled(),true);await action('pin');await action('remove');await next();
  assert.equal(await page.locator('[data-action="replace"]').isDisabled(),true);await action('inspect');await action('replace');await next();
  await action('install');await action('retain');await action('reconnect');await action('cover');await next();await action('power');
  await page.locator('#test-load').fill('900');await page.locator('#run-test').click();await page.evaluate(()=>window.SCOUT.advanceTest(8));
  assert.equal((await state(page)).session.tests.at(-1).passed,true);assert.equal((await state(page)).session.verified,false);assert.equal(await page.locator('[data-action="finish"]').isDisabled(),true);
  await page.locator('#match-baseline').click();await page.locator('#run-test').click();await page.evaluate(()=>window.SCOUT.advanceTest(8));await action('finish');
  const completed=await state(page);assert.equal(completed.session.complete,true);assert.equal(completed.session.tests.length,3);assert.equal(completed.session.tests[0].passed,false);
  const downloadPromise=page.waitForEvent('download');await page.locator('#export-report').click();const download=await downloadPromise;const downloaded=path.join(directory,'scout-bench-report.json');await download.saveAs(downloaded);
  const exported=JSON.parse(fs.readFileSync(downloaded,'utf8'));assert.equal(exported.dataSource,'Bench model');assert.equal(exported.manufacturerSpecifications,null);assert.equal(exported.session.complete,true);assert.equal(exported.session.tests.length,3);
  await page.screenshot({path:path.join(directory,'scout-manual-complete.png'),fullPage:true});assert.deepEqual(errors,[]);
  report.checks.push({kind:'manual-repair',orderedActions:true,failedBaselineRetained:true,mismatchedPassBlocked:true,matchedPass:true,reportExport:true});await context.close();

  console.log('Scout: every guided state and deterministic backward seeking');
  const capture=await openCapture(browser,html,{width:1600,height:1000,dpr:2});
  for(const time of [0,10,20,32,39,44,48,53,57,63,67,71,79]){
    await capture.draw(time);const s=await state(capture.page);assert.equal(s.session.step,Math.min(7,Math.floor(time/10)));
    await capture.page.screenshot({path:path.join(directory,'scout-stage-'+time+'.png')});report.checks.push({kind:'guide-state',time,step:s.session.step,selected:s.display.selected});console.log(`  t=${time} / step ${s.session.step+1}`);
  }
  const snapshot=()=>capture.page.evaluate(()=>{
    const node=document.getElementById('app').cloneNode(true);for(const e of node.querySelectorAll('[style]'))e.setAttribute('style',Array.from(e.style).sort().map(k=>k+':'+e.style.getPropertyValue(k)).join(';'));
    return {canvas:document.querySelector('canvas').toDataURL(),state:window.TEARDOWN_STATE,html:node.innerHTML};
  });
  await capture.draw(32);const first=await snapshot();await capture.draw(53);await capture.draw(32);const again=await snapshot();assert.deepEqual(again.state,first.state);assert.equal(again.html,first.html);assert.equal(again.canvas,first.canvas);
  const originalRatio=await capture.page.evaluate(()=>window.SCOUT.stage.renderer.getPixelRatio());await capture.page.evaluate(()=>{const box=document.querySelector('.viewport');window.SCOUT.stage.resize(box.clientWidth,box.clientHeight,0.5);window.SIM.render(32);});
  assert.ok(originalRatio>1);close(await capture.page.evaluate(()=>window.SCOUT.stage.renderer.getPixelRatio()),1);capture.assertClean();
  report.checks.push({kind:'deterministic-and-lower-resolution',gpu:capture.info.gpu,backwardSeek:true,pixelRatio:1});await capture.page.close();

  console.log('Scout: portrait, touch targets, and source containment');
  const phone=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,offline:true});
  const mobile=await phone.newPage();await mobile.addInitScript(()=>{window.__CAPTURE=true;});await mobile.goto(url);await mobile.waitForFunction(()=>window.SIM?.ready&&document.fonts.status==='loaded');
  const layout=await mobile.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,model:document.querySelector('.viewport').offsetTop,procedure:document.querySelector('.procedure-panel').getBoundingClientRect().top,instruments:document.querySelector('.left-rail').getBoundingClientRect().top}));
  assert.ok(layout.scroll<=layout.width);assert.ok(layout.model<250&&layout.procedure<layout.instruments);
  for(const button of await mobile.locator('button').all()){if(!await button.isVisible())continue;const rect=await button.boundingBox();assert.ok(rect.width>=39&&rect.height>=39,`${await button.textContent()}: ${rect.width} × ${rect.height}`);}
  await mobile.locator('#new-case').tap();assert.equal((await state(mobile)).mode,'bench');await mobile.locator('#reset-case').tap();assert.equal((await state(mobile)).guideTime,32);
  await mobile.locator('#reference').tap();assert.equal(await mobile.locator('#reference-dialog img').evaluate(img=>getComputedStyle(img).objectFit),'contain');await mobile.locator('#close-reference').tap();
  await mobile.evaluate(()=>scrollTo(0,0));await mobile.screenshot({path:path.join(directory,'scout-mobile.png'),fullPage:true});report.checks.push({kind:'mobile',noOverflow:true,touch:true,modelAndProcedureFirst:true});await phone.close();

  console.log('Scout: live timeline, live hold-test progression, and reduced motion');
  const liveContext=await browser.newContext({offline:true}),live=await liveContext.newPage();await live.goto(url);await live.waitForFunction(()=>window.SIM?.ready);
  await live.locator('#pause').click();await live.waitForFunction(()=>window.TEARDOWN_STATE.guideTime>32.1);await live.locator('#pause').click();const stopped=(await state(live)).guideTime;
  await live.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));close((await state(live)).guideTime,stopped);
  await live.evaluate(()=>window.SCOUT.setGuide(10.2));await live.locator('#pause-test').click();await live.waitForFunction(()=>window.TEARDOWN_STATE.testTime>0.5);assert.equal((await state(live)).mode,'bench');
  report.checks.push({kind:'live-motion',guide:true,pause:true,testProgress:true});await liveContext.close();
  const reduced=await browser.newContext({offline:true,reducedMotion:'reduce'}),still=await reduced.newPage();await still.goto(url);await still.waitForFunction(()=>window.SIM?.ready);assert.equal((await state(still)).paused,true);await still.locator('#replay').click();assert.equal((await state(still)).paused,true);report.checks.push({kind:'reduced-motion',initiallyPaused:true,replayPaused:true});await reduced.close();report.passed=true;
}catch(error){report.passed=false;report.error=error.stack;throw error;}
finally{report.completed=new Date().toISOString();await browser.close();fs.writeFileSync(path.join(directory,'scout-results.json'),JSON.stringify(report,null,2)+'\n');}
console.log(`Verified ${report.checks.length} Scout-Sentinel scenarios; report ${path.join(directory,'scout-results.json')}`);
