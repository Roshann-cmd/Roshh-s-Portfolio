import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFile} from 'node:fs/promises';
import {handleAPI,validatePin} from '../worker/index.js';
import site from '../dist/server/index.js';
const sqlite=new DatabaseSync(':memory:');sqlite.exec(await readFile('drizzle/0000_brainy_shard.sql','utf8'));
const env={DB:{
 prepare(sql){
  return {bind(...args){
   const statement=sqlite.prepare(sql);
   return {
    all:async()=>({results:statement.all(...args)}),
    run:async()=>({meta:{changes:Number(statement.run(...args).changes)}})
   };
  }};
 }
}};
const origin='https://portfolio.test';const pin={name:'Test visitor',message:'Hello <script>literal text</script>',color:'teal',paper:'#ffffff',drawing:[{color:'#222222',width:6,points:[[.1,.2],[.3,.4]]}]};
const request=(body,from=origin)=>new Request(origin+'/api/wall',{method:'POST',headers:{origin:from,'content-type':'application/json'},body:JSON.stringify(body)});
let r=await handleAPI(request(pin),env);assert.equal(r.status,201);const saved=(await r.json()).pin;assert.equal(saved.message,pin.message);
r=await handleAPI(new Request(origin+'/api/wall'),env);const data=await r.json();assert.equal(data.pins.length,1);assert.deepEqual(data.pins[0].drawing,pin.drawing);
assert.equal((await handleAPI(request(pin,'https://other.test'),env)).status,403);
assert.equal((await handleAPI(request({...pin,message:'',drawing:[]}),env)).status,400);
assert.throws(()=>validatePin({...pin,drawing:[{color:'#222222',width:6,points:[[2,0]]}]}));
for(let i=0;i<4;i++)assert.equal((await handleAPI(request(pin),env)).status,201);
assert.equal((await handleAPI(request(pin),env)).status,429);
assert.equal((await handleAPI(new Request(origin+'/api/wall?before=bad'),env)).status,400);
for(const route of ['/','/wall','/wall.html','/style.css','/wall.css','/watch.js','/wall.js','/assets/film.webp'])assert.equal((await site.fetch(new Request(origin+route),env)).status,200,route);
console.log('Passed: create/read persistence, drawing round-trip, empty/invalid note checks, cross-site blocking, rate limit, and all page/asset routes.');
