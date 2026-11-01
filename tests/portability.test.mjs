import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
test('custom entry builds from another working directory with spaces and configured output',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'teardown external project '));
 try {
  const entry=path.join(dir,'custom machine');fs.mkdirSync(entry);
  fs.writeFileSync(path.join(entry,'main.js'),"import {runSim} from 'teardown-kit/runtime.js'; runSim({duration:2,hud:{enabled:false}},async()=>({render(t){return {t};}}));");
  fs.writeFileSync(path.join(dir,'teardown.config.json'),JSON.stringify({output:'project output'}));
  const build=new URL('../sims/build.mjs',import.meta.url).pathname;
  execFileSync(process.execPath,[build,'./custom machine'],{cwd:dir});
  assert.ok(fs.existsSync(path.join(dir,'project output/dist/custom machine.html')));
  execFileSync(process.execPath,[build,'./custom machine','--out-dir','explicit output'],{cwd:dir});
  assert.ok(fs.existsSync(path.join(dir,'explicit output/custom machine.html')));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
