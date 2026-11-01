import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {run,assertVideo} from '../scripts/lib/process.mjs';
import {parseArgs} from '../scripts/lib/cli.mjs';
test('nonzero and missing child processes reject',async()=>{
 await assert.rejects(run(process.execPath,['-e','process.exit(17)']));
 await assert.rejects(run('/definitely/missing/teardown-encoder',[]));
 assert.throws(()=>assertVideo('/definitely/missing/output.mp4'));
});
test('missing option values and invalid capture intervals fail before browser launch',()=>{
 assert.throws(()=>parseArgs(['--out']));
 const capture=new URL('../sims/capture.mjs',import.meta.url).pathname;
 const result=spawnSync(process.execPath,[capture,'slider-crank-film','--stills','every:0'],{encoding:'utf8'});
 assert.notEqual(result.status,0);assert.match(result.stderr,/review step must be positive/);
});
