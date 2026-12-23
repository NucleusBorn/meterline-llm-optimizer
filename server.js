import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import {intakeHandler,leadHandler,makeRateLimiter} from './api/handlers.js';
const root=path.dirname(new URL(import.meta.url).pathname);
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.md':'text/plain'};
const limit=makeRateLimiter({limit:20});
const server=http.createServer(async(req,res)=>{
  const send=(s,b,t='application/json')=>{res.writeHead(s,{'content-type':t});res.end(typeof b==='string'?b:JSON.stringify(b));};
  if(req.url.startsWith('/api/')){
    if(!limit(req.socket.remoteAddress||'unknown')) return send(429,{error:'rate limited'});
    let raw=''; for await(const c of req){raw+=c; if(raw.length>10000) return send(413,{error:'too large'});}
    let body={}; try{body=JSON.parse(raw||'{}');}catch{return send(400,{error:'bad json'});}
    const r=req.url==='/api/intake'?await intakeHandler(body)
          :req.url==='/api/lead'?leadHandler(body):{status:404,json:{error:'not found'}};
    return send(r.status,r.json);
  }
  const file=path.join(root,req.url==='/'?'index.html':req.url.split('?')[0]);
  if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory()) return send(404,'not found','text/plain');
  send(200,fs.readFileSync(file,'utf8'),types[path.extname(file)]||'text/plain');
});
if(import.meta.url===`file://${process.argv[1]}`) server.listen(process.env.PORT||3000,()=>console.log('Meterline on',process.env.PORT||3000));
export default server;
