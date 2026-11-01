import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {CHROMIUM,DEPS,FFMPEG,FFPROBE,PYTHON,playwright} from '../paths.mjs';
const video=process.argv.includes('--video');
const required=[];
function check(label,ok,detail,mandatory=true){console.log(`${ok?'OK':'MISSING'} ${label}: ${detail}`);if(!ok&&mandatory)required.push(label);}
check('Node',Number(process.versions.node.split('.')[0])>=20,process.version);
for(const dependency of ['esbuild','three','@fontsource/jetbrains-mono'])check(dependency,fs.existsSync(`${DEPS}/${dependency}`),'locked dependency');
try{const executable=CHROMIUM||playwright().chromium.executablePath();check('capture browser',fs.existsSync(executable),executable,video);}catch(error){check('capture browser',false,error.message,video);}
for(const [label,command,args] of [['FFmpeg',FFMPEG,['-version']],['FFprobe',FFPROBE,['-version']],['Python',PYTHON,['--version']]]){
 const result=spawnSync(command,args,{encoding:'utf8'});check(label,result.status===0,(result.stdout||result.stderr||result.error?.message||'not found').split('\n')[0],video);
}
console.log(video?'Checking film requirements.':'HTML builds work without capture and sound tools. Use --video to require them.');
if(required.length)process.exitCode=1;
