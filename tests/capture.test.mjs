import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {assertVideo} from '../scripts/lib/process.mjs';
import {FFPROBE} from '../paths.mjs';
import {spawnSync} from 'node:child_process';
const script=new URL('../sims/capture.mjs',import.meta.url).pathname;
for(const mode of ['missing encoder','throwing renderer'])test(`capture fails cleanly with ${mode}`,()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'teardown failure '));
 try {
  const html=path.join(dir,'test.html'),out=path.join(dir,'failed.mp4');
  fs.writeFileSync(html,`<!doctype html><body><script>window.SIM={ready:true,duration:0.1,fps:60,render(){${mode==='throwing renderer'?"throw new Error('intentional render failure')":"document.body.style.background='white'"}}};</script>`);
  if(mode==='missing encoder')fs.writeFileSync(path.join(dir,'teardown.config.json'),JSON.stringify({ffmpeg:'/definitely/missing/encoder'}));
  fs.writeFileSync(out,'previous completed export');
  const result=spawnSync(process.execPath,[script,html,'--out',out,'--size','100x100','--dpr','1'],{cwd:dir,encoding:'utf8',timeout:30000});
  assert.equal(result.status,1,result.stderr);assert.equal(fs.readFileSync(out,'utf8'),'previous completed export');
  assert.ok(!fs.readdirSync(dir).some(name=>name.includes('.partial-')));
  assert.match(result.stderr,mode==='throwing renderer'?/intentional render failure/:/ENOENT/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('capture respects the page frame rate and atomically replaces a completed export',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'teardown success '));
 try {
  const html=path.join(dir,'test.html'),out=path.join(dir,'completed.mp4');
  fs.writeFileSync(html,"<!doctype html><body style='margin:0'><canvas width='320' height='240'></canvas><script>const ctx=document.querySelector('canvas').getContext('2d');window.SIM={ready:true,duration:0.125,fps:24,render(t){ctx.fillStyle='white';ctx.fillRect(0,0,320,240);ctx.fillStyle='red';ctx.fillRect(20+t*100,20,80,80);}};</script>");
  fs.writeFileSync(out,'previous completed export');
  const result=spawnSync(process.execPath,[script,html,'--out',out,'--size','320x240','--dpr','1'],{cwd:dir,encoding:'utf8',timeout:30000});
  assert.equal(result.status,0,result.stdout+result.stderr);assertVideo(out,FFPROBE,{fps:24,duration:0.125});
  assert.ok(!fs.readdirSync(dir).some(name=>name.includes('.partial-')));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
