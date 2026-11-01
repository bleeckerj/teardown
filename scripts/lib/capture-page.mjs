import {pathToFileURL} from 'node:url';
export async function openCapture(browser, html, {width, height, dpr, config = {}}) {
  const page = await browser.newPage({viewport:{width,height}, deviceScaleFactor:dpr});
  const errors = [];
  const assertClean = () => { if (errors.length) throw new Error(`browser errors: ${errors.join('; ')}`); };
  page.on('pageerror',e => errors.push(e.message));
  page.on('console',m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('requestfailed',r => errors.push(`request failed: ${r.url()} ${r.failure()?.errorText}`));
  await page.addInitScript(cfg => { window.__CAPTURE = true; window.__SIM_CONFIG = cfg; },config);
  await page.goto(pathToFileURL(html).href+'?render&capture',{timeout:60000});
  assertClean();
  try {
    await page.waitForFunction(() => window.SIM?.ready || typeof window.seek === 'function',null,{timeout:20000});
  } catch (error) {
    if (errors.length) throw new Error(`page failed to initialize: ${errors.join('; ')}`);
    throw error;
  }
  await page.evaluate(() => document.fonts.ready);
  const info = await page.evaluate(() => {
    const gl = document.querySelector('canvas')?.getContext('webgl2');
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    return {duration:window.SIM?.duration ?? window.DURATION, fps:window.SIM?.fps ?? window.FPS,
      gpu:ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown'};
  });
  assertClean();
  const draw = async time => {
    await page.evaluate(async t => {
      await (window.SIM?.render ? window.SIM.render(t) : window.seek(t));
      document.querySelector('canvas')?.getContext('webgl2')?.finish();
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    },time);
    assertClean();
  };
  return {page,info,draw,assertClean};
}
