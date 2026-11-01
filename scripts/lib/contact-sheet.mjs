import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {CHROMIUM,CHROMIUM_ARGS,DEPS,playwright} from '../../paths.mjs';
/** Labels sit outside each complete frame, without an FFmpeg drawtext dependency. */
export async function contactSheet(frames,out,{cols=4,width=540}={}) {
  if(!frames.length||!Number.isInteger(cols)||cols<1||!Number.isInteger(width)||width<1)throw new Error('invalid contact sheet');
  const font=fs.readFileSync(path.join(DEPS,'@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2')).toString('base64');
  const tiles=frames.map(frame=>`<figure><figcaption>t=${frame.time.toFixed(2)} s</figcaption><img alt="Frame at ${frame.time.toFixed(2)} seconds" src="data:image/png;base64,${fs.readFileSync(frame.path).toString('base64')}"></figure>`).join('');
  const html=`<!doctype html><html><head><meta charset="utf-8"><style>@font-face{font-family:Review;src:url(data:font/woff2;base64,${font})}*{box-sizing:border-box}body{margin:0;background:#111;color:#fff}.sheet{display:grid;grid-template-columns:repeat(${Math.min(cols,frames.length)},${width}px);gap:6px;padding:6px;width:max-content}figure{margin:0;background:#111}figcaption{font:600 18px Review,monospace;padding:8px}img{display:block;width:100%;height:auto}</style></head><body><main class="sheet">${tiles}</main></body></html>`;
  const source=out.replace(/\.png$/,'.html');fs.writeFileSync(source,html);
  const browser=await playwright().chromium.launch({executablePath:CHROMIUM,args:CHROMIUM_ARGS});
  try {const page=await browser.newPage({viewport:{width:Math.min(cols,frames.length)*width+36,height:900}});await page.goto(pathToFileURL(source).href);await page.evaluate(()=>document.fonts.ready);await page.locator('.sheet').screenshot({path:out});}
  finally{await browser.close();}
}
