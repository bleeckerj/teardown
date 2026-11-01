import {spawn, execFileSync} from 'node:child_process';
import fs from 'node:fs';
export function run(command, args, options = {}) {
  return new Promise((resolve,reject) => {
    const child = spawn(command,args,{stdio:'inherit',...options});
    child.on('error',reject);
    child.on('close',(code,signal) => code === 0 ? resolve() : reject(new Error(`${command} failed (${signal || code})`)));
  });
}
export function probe(file, binary = 'ffprobe') {
  if (!fs.existsSync(file) || fs.statSync(file).size === 0) throw new Error(`missing or empty output: ${file}`);
  return JSON.parse(execFileSync(binary,['-v','error','-show_streams','-show_format','-of','json',file],{encoding:'utf8'}));
}
export function assertVideo(file, binary, {fps, duration, audio = false} = {}) {
  const result = probe(file,binary);
  const stream = result.streams.find(s => s.codec_type === 'video');
  if (!stream) throw new Error('output has no video stream');
  const [a,b] = stream.avg_frame_rate.split('/').map(Number);
  if (fps && Math.abs(a/b-fps)>0.01) throw new Error('output frame rate does not match');
  if (duration && Math.abs(Number(result.format.duration)-duration)>0.12) throw new Error('output duration does not match');
  if (audio && !result.streams.some(s => s.codec_type === 'audio')) throw new Error('output has no audio stream');
  return result;
}
