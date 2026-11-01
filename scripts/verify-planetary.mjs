import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {CHROMIUM,CHROMIUM_ARGS,DIST,OUT,playwright} from '../paths.mjs';
import {openCapture} from './lib/capture-page.mjs';

const directory=path.join(OUT,'verification');
fs.mkdirSync(directory,{recursive:true});
const html=path.join(DIST,'planetary-live.html');
const report={started:new Date().toISOString(),checks:[]};
const close=(a,b,epsilon=1e-8)=>assert.ok(Math.abs(a-b)<epsilon,`${a} != ${b}`);
const state=page=>page.evaluate(()=>window.TEARDOWN_STATE);
const browser=await playwright().chromium.launch({executablePath:CHROMIUM,args:CHROMIUM_ARGS});
try {
  for(const mobile of [false,true]){
    const name=mobile?'mobile':'desktop';
    console.log(`Planetary controls: ${name}`);
    const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:1100},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,offline:true});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
    page.on('requestfailed',request=>errors.push(request.url()));
    await page.addInitScript(()=>{window.__CAPTURE=true;});
    await page.goto(pathToFileURL(html).href);
    await page.waitForFunction(()=>window.SIM?.ready&&document.fonts.status==='loaded');
    close((await state(page)).rates.carrier,15);
    assert.equal(await page.locator('#carrier-rpm').textContent(),'15.0');
    await page.locator('#sun-rpm').fill('120');
    close((await state(page)).rates.carrier,30);
    await page.locator('#sun-rpm').fill('-60');
    close((await state(page)).rates.carrier,-15);
    await page.locator('#sun-rpm').fill('60');
    await page.locator('#ring-lock').click();
    assert.equal(await page.locator('#ring-drive').isVisible(),true);
    await page.locator('#ring-rpm').fill('30');
    close((await state(page)).rates.carrier,37.5);
    await page.locator('#cancel').click();
    close((await state(page)).rates.carrier,0);
    assert.equal(await page.locator('#direction').textContent(),'Output stationary');

    // Locking a rotating ring retains its current assembly position.
    await page.evaluate(()=>window.PLANETARY.setAngles(2,1));
    const before=await state(page);
    await page.locator('#ring-lock').click();
    const locked=await state(page);
    close(locked.angles.ring,before.angles.ring);
    close(locked.pose.carrier,before.pose.carrier);
    close(locked.rates.ring,0);
    close(locked.rates.carrier,15);
    await page.locator('#forward').click();
    const stepped=await state(page);
    close(stepped.angles.sun-locked.angles.sun,Math.PI/12);
    close(stepped.pose.carrier-locked.pose.carrier,Math.PI/48);
    await page.locator('#back').click();
    close((await state(page)).angles.sun,locked.angles.sun);
    await page.locator('#input-angle').fill('180');
    close(Math.cos((await state(page)).angles.sun),-1);
    assert.equal((await state(page)).paused,true);

    await page.locator('#lift').click();
    assert.equal((await state(page)).lifted,true);
    await page.locator('#reset').click();
    close((await state(page)).angles.sun,0);
    assert.equal((await state(page)).lifted,false);
    assert.equal((await state(page)).params.ringLocked,true);
    await page.locator('#play').click();
    assert.equal((await state(page)).paused,true);
    await page.locator('#front').click();
    await page.evaluate(()=>document.activeElement.blur());
    await page.keyboard.press('ArrowRight');
    close((await state(page)).angles.sun,Math.PI/12);

    // Exercise raycast picking and pointer capture through the actual canvas.
    await page.locator('canvas').scrollIntoViewIfNeeded();
    const points=await page.evaluate(()=>[window.PLANETARY.stage.project(15,10),window.PLANETARY.stage.project(-10,15)]);
    const dragBefore=await state(page);
    await page.mouse.move(points[0].x,points[0].y);
    await page.mouse.down();
    await page.mouse.move(points[1].x,points[1].y,{steps:12});
    await page.mouse.up();
    const dragged=await state(page);
    close(dragged.angles.sun-dragBefore.angles.sun,Math.PI/2,0.03);
    close(dragged.pose.carrier-dragBefore.pose.carrier,(dragged.angles.sun-dragBefore.angles.sun)/4);

    await page.locator('#oblique').click();
    await page.locator('canvas').scrollIntoViewIfNeeded();
    const shaft=await page.evaluate(()=>window.PLANETARY.stage.project(0,0,44.5));
    const shaftBefore=await state(page);
    await page.mouse.move(shaft.x,shaft.y);await page.mouse.down();
    await page.mouse.move(shaft.x+50,shaft.y,{steps:10});await page.mouse.up();
    close((await state(page)).angles.sun-shaftBefore.angles.sun,0.9,0.03);

    if(mobile){
      // Touch pointer events use the same pick and capture path as a finger.
      const point=await page.evaluate(()=>window.PLANETARY.stage.project(15,10));
      await page.touchscreen.tap(point.x,point.y);
      assert.equal((await state(page)).paused,true);
      for(const button of await page.locator('button').all()){
        const box=await button.boundingBox();assert.ok(box.width>=40&&box.height>=40,'usable touch target');
      }
    }
    const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,view:document.querySelector('.viewport').getBoundingClientRect().toJSON()}));
    assert.ok(layout.scroll<=layout.width,'page must not overflow horizontally');
    assert.ok(layout.view.width<=layout.width,'mechanism must fit its viewport');
    await page.locator('#reset').click();
    await page.evaluate(()=>scrollTo(0,0));
    await page.screenshot({path:path.join(directory,`planetary-${name}.png`),fullPage:true});
    await page.locator('#cancel').click();
    await page.locator('#lift').click();
    await page.evaluate(()=>scrollTo(0,0));
    await page.screenshot({path:path.join(directory,`planetary-${name}-unlocked.png`),fullPage:true});
    assert.deepEqual(errors,[]);
    report.checks.push({kind:name,offline:true,drag:true,controls:true,noOverflow:true,errors});
    await context.close();
  }

  console.log('Planetary live animation and reduced motion');
  const context=await browser.newContext({offline:true});
  const page=await context.newPage();
  await page.goto(pathToFileURL(html).href);
  await page.waitForFunction(()=>window.TEARDOWN_STATE);
  const initial=await state(page);
  await page.waitForFunction(angle=>window.TEARDOWN_STATE.angles.sun>angle+0.2,initial.angles.sun);
  const moving=await state(page);
  close(moving.angles.ring,initial.angles.ring);
  close(moving.pose.carrier-initial.pose.carrier,(moving.angles.sun-initial.angles.sun)/4);
  await page.locator('#cancel').click();
  const cancel=await state(page);
  await page.waitForFunction(angle=>window.TEARDOWN_STATE.angles.sun>angle+0.2,cancel.angles.sun);
  const cancelling=await state(page);
  close(cancelling.pose.carrier,cancel.pose.carrier);
  assert.ok(cancelling.angles.ring<cancel.angles.ring);
  await page.locator('#play').click();
  const paused=await state(page);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  close((await state(page)).angles.sun,paused.angles.sun);
  report.checks.push({kind:'live-animation',lockedRatio:true,ringCancellation:true,pause:true});
  await context.close();

  const reduced=await browser.newContext({offline:true,reducedMotion:'reduce'});
  const reducedPage=await reduced.newPage();
  await reducedPage.goto(pathToFileURL(html).href);
  await reducedPage.waitForFunction(()=>window.TEARDOWN_STATE);
  assert.equal((await state(reducedPage)).paused,true);
  close((await state(reducedPage)).angles.sun,0);
  report.checks.push({kind:'reduced-motion',initiallyPaused:true});
  await reduced.close();

  console.log('Planetary deterministic rendering');
  const {page:capture,draw,info}=await openCapture(browser,html,{width:1440,height:1100,dpr:1});
  const snapshot=()=>capture.evaluate(()=>({canvas:document.querySelector('canvas').toDataURL(),state:window.TEARDOWN_STATE,output:document.querySelector('.output').innerHTML}));
  await draw(3.25);const first=await snapshot();
  await draw(13);await draw(3.25);assert.deepEqual(await snapshot(),first);
  await capture.locator('#front').click();
  await capture.screenshot({path:path.join(directory,'planetary-front.png'),fullPage:true});
  report.checks.push({kind:'deterministic-render',backwardSeek:true,gpu:info.gpu});
  await capture.close();
  report.passed=true;
}catch(error){report.passed=false;report.error=error.stack;throw error;}
finally{report.completed=new Date().toISOString();await browser.close();fs.writeFileSync(path.join(directory,'planetary-results.json'),JSON.stringify(report,null,2)+'\n');}
console.log(`Verified ${report.checks.length} planetary scenarios; report ${path.join(directory,'planetary-results.json')}`);
