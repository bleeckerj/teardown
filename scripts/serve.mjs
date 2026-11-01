import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {pipeline} from 'node:stream';
import {CONFIG,OUT} from '../paths.mjs';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.mp4':'video/mp4','.wav':'audio/wav','.woff2':'font/woff2'};
const host=CONFIG.preview?.host||'0.0.0.0',port=CONFIG.preview?.port||4317;
const server=http.createServer((request,response)=>{
 let route;try{route=decodeURIComponent(new URL(request.url,'http://local').pathname);}catch{response.writeHead(400).end();return;}
 if(route==='/'){response.writeHead(302,{Location:'/dist/index.html'}).end();return;}
 const file=path.resolve(OUT,'.'+route);
 if(!file.startsWith(OUT+path.sep)){response.writeHead(403).end();return;}
 let stat;try{stat=fs.statSync(file);}catch{response.writeHead(404).end('Not found');return;}
 if(!stat.isFile()){response.writeHead(404).end();return;}
 const range=request.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
 let start=range?Number(range[1]):0,end=range&&range[2]?Number(range[2]):stat.size-1;
 if(start>end||start>=stat.size||end>=stat.size){response.writeHead(416,{'Content-Range':`bytes */${stat.size}`}).end();return;}
 const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':end-start+1,'Accept-Ranges':'bytes','Cache-Control':'no-cache'};
 if(range)headers['Content-Range']=`bytes ${start}-${end}/${stat.size}`;
 response.writeHead(range?206:200,headers);
 if(request.method==='HEAD'){response.end();return;}
 pipeline(fs.createReadStream(file,{start,end}),response,()=>{});
});
server.on('error',error=>{console.error(error.message);process.exitCode=1;});
server.listen(port,host,()=>console.log(`Teardown gallery listening on ${host}:${port}/dist/index.html; root ${OUT}`));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit()));
