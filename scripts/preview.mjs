import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {run} from './lib/process.mjs';
import {CONFIG} from '../paths.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const inventory=JSON.parse(execFileSync('serverctl',['list','--repo',root,'--json'],{encoding:'utf8'}));
const existing=inventory.managed.find(server=>server.name==='teardown-gallery' && server.repo===root);
if(existing) {
  await run('serverctl',['start',existing.id,'--repo',root,'--origin','agent','--lifetime','temporary-preview','--detach']);
} else {
await run('serverctl',['start','--name','teardown-gallery','--repo',root,'--purpose','Review four interactive mechanical demos and the slider-crank film','--owner','codex-teardown','--origin','agent','--lifetime','temporary-preview','--url',`http://127.0.0.1:${CONFIG.preview?.port||4317}/dist/index.html`,'--',process.execPath,path.join(root,'scripts/serve.mjs')]);

}
