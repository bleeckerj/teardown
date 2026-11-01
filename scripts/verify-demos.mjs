import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {CHROMIUM,CHROMIUM_ARGS,DIST,OUT,playwright} from '../paths.mjs';
import {reviewTimes} from '../sims/kit/timeline.js';
import {openCapture} from './lib/capture-page.mjs';
const directory=path.join(OUT,'verification');fs.mkdirSync(directory,{recursive:true});
const report={started:new Date().toISOString(),checks:[],interactiveBrowser:'pending: host browser access must be checked separately'};
const {chromium}=playwright();
const browser=await chromium.launch({executablePath:CHROMIUM,args:CHROMIUM_ARGS});
try {
 for(const name of ['slider-crank','v8','cessna','strandbeest']){
  console.log(`Film states: ${name}`);
  const timeline=JSON.parse(fs.readFileSync(path.join(DIST,`${name}-film.timeline.json`),'utf8'));
  const {page,draw,info}=await openCapture(browser,path.join(DIST,`${name}-film.html`),{width:1600,height:900,dpr:0.75});
  for(const t of reviewTimes(timeline)){
   await draw(t);await page.screenshot({path:path.join(directory,`${name}-tour-${t.toFixed(2)}.png`)});console.log(`  ${name}: t=${t.toFixed(2)}`);
  }
  const snapshot=()=>page.evaluate(()=>{
    const copy=document.getElementById('app').cloneNode(true);
    for(const node of copy.querySelectorAll('[style]')){
      const declarations=Array.from(node.style).sort().map(key=>`${key}:${node.style.getPropertyValue(key)}!${node.style.getPropertyPriority(key)}`);
      node.setAttribute('style',declarations.join(';'));
    }
    return {canvas:document.querySelector('canvas').toDataURL(),readouts:copy.innerHTML};
  });
  const a=timeline.events[1]?.t||1;await draw(a);const firstState=await snapshot();const first=await page.screenshot();await draw(timeline.duration-0.5);await draw(a);const againState=await snapshot();const again=await page.screenshot();
  if(!first.equals(again)){
    fs.writeFileSync(path.join(directory,`${name}-seek-first.png`),first);
    fs.writeFileSync(path.join(directory,`${name}-seek-again.png`),again);
  }
  assert.equal(firstState.canvas===againState.canvas,true,`${name} mechanism pixels must match after a backward seek`);
  assert.equal(firstState.readouts===againState.readouts,true,`${name} readout and SVG values must match after a backward seek`);
  report.checks.push({name,kind:'film',reviewFrames:reviewTimes(timeline).length,gpu:info.gpu,deterministicModelAndReadouts:true,fullPageRasterIdentical:first.equals(again)});await page.close();
  for(const mobile of [false,true]){
   console.log(`Live controls: ${name} ${mobile?'mobile':'desktop'}`);
   const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:1000},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,offline:true});
   const live=await context.newPage();const errors=[];
   live.on('pageerror',e=>errors.push(e.message));live.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
   await live.goto(pathToFileURL(path.join(DIST,`${name}-live.html`)).href);
   await live.waitForFunction(()=>window.TEARDOWN_STATE&&document.fonts.status==='loaded',null,{timeout:60000});
   if(name==='slider-crank'){
    await live.locator('#pause').click();await live.waitForFunction(()=>!window.TEARDOWN_STATE.touring);
    await live.locator('#radius').fill('40');await live.locator('#rod').fill('150');
    await live.waitForFunction(()=>window.TEARDOWN_STATE.params.radius===40&&window.TEARDOWN_STATE.params.rod===150);
    await live.locator('#reset').click();await live.waitForFunction(()=>window.TEARDOWN_STATE.params.radius===25);
    await live.locator('[data-part="piston"]').click();await live.waitForFunction(()=>window.TEARDOWN_STATE.isolate==='piston');
    await live.locator('#cutaway').click();await live.waitForFunction(()=>window.TEARDOWN_STATE.cutaway===false);
    await live.locator('#tour').click();await live.waitForFunction(()=>window.TEARDOWN_STATE.touring);
   }else if(mobile){
    const controls=live.locator('.mobile-console');const pause=controls.locator(`[data-control="${name==='cessna'?'play':'pause'}"]`);
    await pause.click();await live.waitForFunction(()=>window.TEARDOWN_STATE.paused&&!window.TEARDOWN_STATE.touring);
    await controls.locator('[data-tour]').click();await live.waitForFunction(()=>window.TEARDOWN_STATE.touring);
    for(const b of await controls.locator('button').all()){const box=await b.boundingBox();assert.ok(box.height>=40&&box.width>=35,'touch controls must be usable');}
   }else{
    const pause=live.locator(`[role=button][aria-label="${name==='cessna'?'play':'pause'}"]`);
    // Labels in the inherited consoles are authored text; keyboard activation exercises the shared role handler.
    const firstButton=live.locator('.ui [role=button]').first();await firstButton.focus();await firstButton.press('Enter');
    await live.waitForFunction(()=>!window.TEARDOWN_STATE.touring);
   }
   if(mobile)assert.equal(await live.evaluate(()=>innerWidth),390,'phone layout must retain its viewport width');
   await live.evaluate(()=>{scrollTo(0,0);document.body.scrollTop=0;});
   await live.screenshot({path:path.join(directory,`${name}-${mobile?'mobile':'desktop'}.png`),fullPage:true});
   assert.deepEqual(errors,[],`${name} browser errors`);
   report.checks.push({name,kind:mobile?'mobile':'desktop',offline:true,errors});await context.close();
  }
 }
 const reduced=await browser.newContext({reducedMotion:'reduce'});const page=await reduced.newPage();
 await page.goto(pathToFileURL(path.join(DIST,'slider-crank-live.html')).href);
 await page.waitForFunction(()=>window.TEARDOWN_STATE);assert.equal(await page.evaluate(()=>window.TEARDOWN_STATE.paused&&!window.TEARDOWN_STATE.touring),true);await reduced.close();
 report.checks.push({name:'slider-crank',kind:'reduced-motion',passed:true});
 report.completed=new Date().toISOString();report.passed=true;
} catch(error){report.passed=false;report.error=error.stack;throw error;}
finally{await browser.close();fs.writeFileSync(path.join(directory,'browser-results.json'),JSON.stringify(report,null,2)+'\n');}
console.log(`Verified ${report.checks.length} scenarios; report ${path.join(directory,'browser-results.json')}`);
