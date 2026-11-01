#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn, execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {CHROMIUM, CHROMIUM_ARGS, DIST, FFMPEG, FFPROBE, OUT, PYTHON, playwright} from '../paths.mjs';
import {parseArgs, positive} from '../scripts/lib/cli.mjs';
import {run, assertVideo} from '../scripts/lib/process.mjs';
import {openCapture} from '../scripts/lib/capture-page.mjs';
import {reviewTimes, sampleTimes} from './kit/timeline.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
async function main() {
  const {values:o, positional:[name]} = parseArgs(process.argv.slice(2),['no-sync']);
  if (!name) throw new Error('usage: node sims/capture.mjs <name|file.html> [--out file] [--stills beats|every:0.2|0,4,8]');
  const html = name.endsWith('.html') ? path.resolve(name) : path.join(DIST,`${name}.html`);
  if (!fs.existsSync(html)) throw new Error(`missing ${html}; build it first`);
  const [width,height] = (o.size || '1080x1350').split('x').map(Number);
  if (![width,height].every(n => Number.isInteger(n) && n>0 && n<=8192)) throw new Error('invalid --size');
  const dpr = positive(o.dpr ?? 4/3,'dpr');
  if (dpr>4) throw new Error('dpr must be at most 4');
  if (o.fps !== undefined && positive(o.fps,'fps')>240) throw new Error('fps must be at most 240');
  const from = Number(o.from ?? 0);
  if (!Number.isFinite(from) || from<0) throw new Error('from must be nonnegative');
  if (o.to !== undefined && (!Number.isFinite(Number(o.to)) || Number(o.to)<=from)) throw new Error('to must exceed from');
  if (o.still !== undefined && (!Number.isFinite(Number(o.still)) || Number(o.still)<0)) throw new Error('invalid still time');
  if (o.stills?.startsWith('every:')) positive(o.stills.slice(6),'review step');
  const config = o.config ? JSON.parse(fs.readFileSync(o.config,'utf8')) : {};
  let musicBeats;
  if (o.music) {
    const duration=Number(o.to ?? config.duration ?? 30)-from;
    const cache=path.join(OUT,'beats',`${path.basename(o.music)}-${duration}.json`);
    fs.mkdirSync(path.dirname(cache),{recursive:true});
    execFileSync(PYTHON,['-I',path.join(HERE,'beats.py'),o.music,'--duration',String(duration),'--start',o['music-start'] || 'auto','-o',cache],{stdio:'inherit'});
    musicBeats=JSON.parse(fs.readFileSync(cache,'utf8'));
    if (!o['no-sync']) config.beats=musicBeats;
  }
  const label=path.basename(name,'.html');
  const png=o.still!==undefined || o.stills;
  const out=path.resolve(o.out || path.join(OUT,`${label}.${png?'png':'mp4'}`));
  if (png && !out.endsWith('.png')) throw new Error('still output must end in .png');
  if (!png && !out.endsWith('.mp4')) throw new Error('video output must end in .mp4');
  fs.mkdirSync(path.dirname(out),{recursive:true});
  const extension=path.extname(out);
  const working=path.join(path.dirname(out),`.${path.basename(out,extension)}.partial-${process.pid}${extension}`);
  let browser, encoder;
  let succeeded=false;
  const silent=o.music ? working.replace(/\.mp4$/,'-silent.mp4') : working;
  const stop = () => { encoder?.kill('SIGTERM'); void browser?.close(); };
  process.once('SIGINT',stop); process.once('SIGTERM',stop);
  try {
    const {chromium}=playwright();
    browser=await chromium.launch({executablePath:CHROMIUM,args:CHROMIUM_ARGS});
    const {page,info,draw,assertClean}=await openCapture(browser,html,{width,height,dpr,config});
    const fps=positive(o.fps ?? info.fps ?? 60,'fps');
    if(fps>240)throw new Error('fps must be at most 240');
    const end=Number(o.to ?? info.duration);
    if (!Number.isFinite(end) || end<=from) throw new Error('pass --to or expose a positive duration');
    console.log(`gpu: ${info.gpu}; ${width}x${height} at DPR ${dpr}`);
    if (o.still!==undefined) {
      if (Number(o.still)>=end) throw new Error('still must be inside the duration');
      await draw(Number(o.still)); await page.screenshot({path:working}); assertClean();
    } else if (o.stills) {
      let times;
      if (o.stills==='beats') {
        const timeline=o.timeline || html.replace(/\.html$/,'.timeline.json');
        times=reviewTimes(JSON.parse(fs.readFileSync(timeline,'utf8')),{from,to:end});
      } else if (o.stills.startsWith('every:')) times=sampleTimes(from,end,Number(o.stills.slice(6)));
      else times=o.stills.split(',').map(Number);
      if (!times.length || times.some(t=>!Number.isFinite(t)||t<0||t>=end)) throw new Error('review times must be inside duration');
      const dir=out.replace(/\.png$/,'')+'-frames'; fs.mkdirSync(dir,{recursive:true});
      for (let i=0;i<times.length;i++) {
        const t=times[i]; await draw(t);
        await page.evaluate(text=>{
          const el=document.createElement('div');el.id='__review_time';el.textContent=text;
          el.style.cssText='position:fixed;right:12px;top:12px;z-index:2147483647;font:600 24px "JetBrains Mono",monospace;color:white;background:black;padding:8px';
          document.body.appendChild(el);
        },`t=${t.toFixed(2)} s`);
        await page.screenshot({path:path.join(dir,`${String(i).padStart(3,'0')}.png`)});
        await page.evaluate(()=>document.getElementById('__review_time').remove());
        console.log(`review ${i+1}/${times.length}: t=${t.toFixed(2)}`);
      }
      const cols=Math.min(times.length,positive(o.cols ?? 4,'cols'));
      await run(FFMPEG,['-v','error','-y','-framerate','1','-i',path.join(dir,'%03d.png'),'-vf',`scale=640:-2,tile=${cols}x${Math.ceil(times.length/cols)}:padding=4:color=black`,'-frames:v','1',working]);
    } else {
      const frames=Math.round((end-from)*fps);
      if (!frames) throw new Error('capture has no frames');
      encoder=spawn(FFMPEG,['-v','error','-y','-f','image2pipe','-framerate',String(fps),'-i','-','-c:v','libx264','-preset','fast','-crf',String(o.crf ?? 18),'-pix_fmt','yuv420p','-movflags','+faststart',silent],{stdio:['pipe','inherit','inherit']});
      let encoderError;
      const done=new Promise((resolve,reject)=>{
        encoder.on('error',reject);
        encoder.on('close',(code,signal)=>code===0?resolve():reject(new Error(`encoder failed (${signal || code})`)));
      });
      done.catch(error=>{encoderError=error;});
      encoder.stdin.on('error',error=>{encoderError=error;});
      await Promise.race([once(encoder,'spawn'),done]);
      const t0=Date.now(); let lastProgress=0;
      for (let i=0;i<frames;i++) {
        if (encoderError) throw encoderError;
        await draw(from+i/fps);
        const buf=await page.screenshot({type:'jpeg',quality:97});
        if (encoderError) throw encoderError;
        if (!encoder.stdin.write(buf)) await Promise.race([once(encoder.stdin,'drain'),done.then(()=>{throw new Error('encoder exited early');})]);
        if (Date.now()-lastProgress>3000) {console.log(`${new Date().toISOString()} ${i+1}/${frames} frames; ${((Date.now()-t0)/1000).toFixed(1)} s`);lastProgress=Date.now();}
      }
      encoder.stdin.end(); await done; assertClean();
      assertVideo(silent,FFPROBE,{fps,duration:frames/fps});
      if (o.music) {
        await run(FFMPEG,['-v','error','-y','-i',silent,'-ss',String(musicBeats.start),'-i',o.music,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-af',`loudnorm=I=${Number(o.lufs ?? -21)}:TP=-3`,'-shortest','-movflags','+faststart',working]);
        assertVideo(working,FFPROBE,{fps,duration:frames/fps,audio:true});fs.rmSync(silent);
      }
    }
    if (!fs.existsSync(working)||!fs.statSync(working).size) throw new Error('output missing or empty');
    fs.renameSync(working,out);
    succeeded=true;console.log(`wrote ${out}`);
  } finally {
    process.removeListener('SIGINT',stop);process.removeListener('SIGTERM',stop);
    if (encoder && encoder.exitCode===null) {encoder.kill('SIGTERM');await once(encoder,'close').catch(()=>{});}
    await browser?.close();
    if (!succeeded) {for (const file of new Set([working,silent])) fs.rmSync(file,{force:true});}
  }
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
