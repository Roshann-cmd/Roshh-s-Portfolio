import http from 'node:http';
import {readFile,mkdir,readdir} from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {handleAPI} from '../worker/index.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
await mkdir(path.join(root,'data'),{recursive:true});
const db=new DatabaseSync(path.join(root,'data','wall.sqlite'));
db.exec('CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)');
for(const name of (await readdir(path.join(root,'drizzle'))).filter(x=>x.endsWith('.sql')).sort()){
 if(!db.prepare('SELECT name FROM local_migrations WHERE name=?').get(name)){
  db.exec('BEGIN');try{db.exec(await readFile(path.join(root,'drizzle',name),'utf8'));db.prepare('INSERT INTO local_migrations(name) VALUES(?)').run(name);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
 }
}
const env={DB:{
 prepare(sql){
  return {bind(...args){
   const statement=db.prepare(sql);
   return {
    all:async()=>({results:statement.all(...args)}),
    run:async()=>({meta:{changes:Number(statement.run(...args).changes)}})
   };
  }};
 }
}};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml'};
const port=Number(process.env.PORT)||3000;
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,`http://localhost:${port}`);
  if(url.pathname==='/api/wall'){
   const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>160000){res.writeHead(413);res.end(JSON.stringify({error:'The note is too large.'}));return}chunks.push(chunk)}
   const request=new Request(url,{method:req.method,headers:req.headers,...(!['GET','HEAD'].includes(req.method)?{body:Buffer.concat(chunks)}:{})});
   const response=await handleAPI(request,env);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));return;
  }
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
  let route=url.pathname;if(route==='/')route='/index.html';if(route==='/wall'||route==='/wall/')route='/wall.html';
  const target=path.resolve(root,'public','.'+decodeURIComponent(route));const base=path.join(root,'public')+path.sep;
  if(!target.startsWith(base)){res.writeHead(403);res.end();return}
  const bytes=await readFile(target);res.writeHead(200,{'Content-Type':types[path.extname(target)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?null:bytes);
 }catch(e){res.writeHead(e.code==='ENOENT'?404:500,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.code==='ENOENT'?'Page not found':'Unable to load the wall. Please try again.'}));}
}).listen(port,'127.0.0.1',()=>console.log(`Roshh portfolio: http://localhost:${port}\nVisitor notes are saved in data/wall.sqlite. Press Ctrl+C to stop.`));
