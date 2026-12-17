const PALETTES=new Set(['purple','teal','rose','ink','forest']);
const PAPERS=new Set(['#ffffff','#fff7e6','#f4e8f8','#0f1117']);
const INKS=new Set(['#222222','#ffffff','#c52e68','#7852c4','#197e9c','#e5a03d']);
function json(data,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})}
function database(env){if(!env.DB)throw new Error('Wall database unavailable');return env.DB}
function publicPin(row){return {id:row.id,name:row.name,message:row.message,color:row.color,paper:row.paper,drawing:JSON.parse(row.drawing),createdAt:row.created_at}}
export function validatePin(body){
 if(!body||typeof body!=='object')throw new Error('Please fill in your note.');
 const name=typeof body.name==='string'?body.name.trim():'';const message=typeof body.message==='string'?body.message.trim():'';
 if(!name||name.length>50)throw new Error('Please enter a name of up to 50 characters.');if(message.length>500)throw new Error('Please keep your note under 500 characters.');
 if(!PALETTES.has(body.color)||!PAPERS.has(body.paper))throw new Error('Choose one of the available colors.');
 const drawing=body.drawing;if(!Array.isArray(drawing)||drawing.length>150)throw new Error('This drawing is too detailed. Please simplify it.');let count=0;
 for(const stroke of drawing){if(!stroke||!INKS.has(stroke.color)||!Number.isFinite(stroke.width)||stroke.width<1||stroke.width>20||!Array.isArray(stroke.points)||!stroke.points.length)throw new Error('The drawing could not be read.');for(const point of stroke.points){if(!Array.isArray(point)||point.length!==2||point.some(v=>!Number.isFinite(v)||v<0||v>1))throw new Error('The drawing could not be read.');count++}}
 if(count>6000)throw new Error('This drawing is too detailed. Please simplify it.');if(!message&&!drawing.length)throw new Error('Write a note or draw something first.');
 return {name,message,color:body.color,paper:body.paper,drawing};
}
async function readLimited(request){const reader=request.body?.getReader();if(!reader)throw new Error('Empty request');const chunks=[];let length=0;while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>160000){await reader.cancel();throw new Error('The note is too large.')}chunks.push(value)}const all=new Uint8Array(length);let offset=0;for(const c of chunks){all.set(c,offset);offset+=c.length}return JSON.parse(new TextDecoder().decode(all))}
export async function handleAPI(request,env){const url=new URL(request.url);
 if(request.method==='GET'){const raw=url.searchParams.get('before');const before=raw===null?Date.now()+1:Number(raw);if(!Number.isSafeInteger(before)||before<0)return json({error:'Invalid page.'},400);const rows=await database(env).prepare('SELECT id,name,message,color,paper,drawing,created_at FROM wall_pins WHERE created_at < ? ORDER BY created_at DESC LIMIT 31').bind(before).all();const items=rows.results||[];const page=items.slice(0,30);return json({pins:page.map(publicPin),next:items.length>30?page.at(-1).created_at:null})}
 if(request.method!=='POST')return json({error:'Method not allowed'},405);
 if(request.headers.get('origin')!==url.origin||!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Please pin your note from this website.'},403);
 let pin;try{pin=validatePin(await readLimited(request))}catch(e){return json({error:e.message||'Invalid note'},400)}
 const source=request.headers.get('cf-connecting-ip')||'private-site';const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('roshh-wall-v1:'+source));const actor=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');const now=Date.now();const id=crypto.randomUUID();
 const result=await database(env).prepare('INSERT INTO wall_pins (id,name,message,color,paper,drawing,created_at,actor) SELECT ?,?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM wall_pins WHERE actor = ? AND created_at > ?) < 5').bind(id,pin.name,pin.message,pin.color,pin.paper,JSON.stringify(pin.drawing),now,actor,actor,now-60000).run();
 if(!result.meta?.changes)return json({error:'A few too many pins at once. Please try again in a minute.'},429);
 return json({pin:{...pin,id,createdAt:now}},201);
}
export default {async fetch(request,env){const url=new URL(request.url);try{if(url.pathname==='/api/wall')return await handleAPI(request,env);if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});let route=url.pathname;if(route==='/')route='/index.html';if(route==='/wall'||route==='/wall/')route='/wall.html';const asset=ASSETS[route];if(!asset)return new Response('Page not found',{status:404});const body=Uint8Array.from(atob(asset.body),c=>c.charCodeAt(0));return new Response(request.method==='HEAD'?null:body,{headers:{'Content-Type':asset.type,'Cache-Control':'public,max-age=0,must-revalidate','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"}})}catch(error){console.error('Wall request failed:',error.message);return json({error:'The wall is taking a short break. Your draft is still here — please try again.'},503)}}};
