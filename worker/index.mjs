import {lockPage,adminPage} from './lock-ui.mjs';
// ASSETS supplied by the deterministic build.
const COOKIE='gift_unlock_v1',TTL=8*60*60*1000,WINDOW=15*60*1000;
const enc=new TextEncoder();
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const pinHash=async(pin,salt,pepper)=>{
 const key=await crypto.subtle.importKey('raw',enc.encode(pin+':'+pepper),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:100000},key,256));
};
const safeEqual=(a,b)=>{if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0};
const headers={'Cache-Control':'private, no-store, max-age=0','Pragma':'no-cache','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'no-referrer'};
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{...headers,'Content-Type':'application/json; charset=utf-8',...extra}});
const html=(body,status=200)=>new Response(body,{status,headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'self'"}});
const owner=(r,env)=>!!r.headers.get('oai-authenticated-user-id')&&!!env.LOCK_OWNER_EMAIL&&r.headers.get('oai-authenticated-user-email')?.trim().toLowerCase()===env.LOCK_OWNER_EMAIL.trim().toLowerCase();
const pinValid=p=>typeof p==='string'&&/^[0-9]{4,8}$/.test(p);
const config=env=>env.DB.prepare('SELECT salt,pin_hash,version FROM lock_settings WHERE id=1').first();
const cookie=r=>r.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
const makeCookie=t=>COOKIE+'='+t+'; Path=/; HttpOnly; Secure; SameSite=Strict';
async function session(r,env,row){
 const t=cookie(r);if(!row||!t||!/^[a-f0-9]{64}$/.test(t))return false;
 return !!await env.DB.prepare('SELECT 1 AS ok FROM lock_sessions WHERE token_hash=? AND version=? AND expires>?').bind(await hash(t),row.version,Date.now()).first();
}
async function body(r){
 if(r.headers.get('content-type')?.split(';')[0]!=='application/json')return null;
 if(r.headers.get('origin')!==new URL(r.url).origin)return null;
 if(Number(r.headers.get('content-length')||0)>1024)return null;
 try{const raw=await r.text();return raw.length<=1024?JSON.parse(raw):null}catch{return null}
}
async function rate(env,scope,now){
 const r=await env.DB.prepare('INSERT INTO lock_attempts(scope,started,n) VALUES(?,?,1) ON CONFLICT(scope) DO UPDATE SET n=CASE WHEN started<=? THEN 1 ELSE n+1 END, started=CASE WHEN started<=? THEN excluded.started ELSE started END RETURNING n').bind(scope,now,now-WINDOW,now-WINDOW).first();
 return r?.n||999;
}
function assetResponse(r,asset){
 const [type,base64]=asset,bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
 const h={...headers,'Content-Type':type,'Content-Length':String(bytes.length),'Accept-Ranges':'bytes'};
 let start=0,end=bytes.length-1;
 const range=r.headers.get('range');
 if(range){
  const m=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{...h,'Content-Length':'0','Content-Range':'bytes */'+bytes.length}});
  if(!m[1])start=Math.max(0,bytes.length-Number(m[2]));else{start=Number(m[1]);if(m[2])end=Math.min(Number(m[2]),end)}
  if(start>end||start>=bytes.length)return new Response(null,{status:416,headers:{...h,'Content-Length':'0','Content-Range':'bytes */'+bytes.length}});
  h['Content-Range']='bytes '+start+'-'+end+'/'+bytes.length;h['Content-Length']=String(end-start+1);
 }
 return new Response(r.method==='HEAD'?null:bytes.slice(start,end+1),{status:range?206:200,headers:h});
}
function isPage(path){return path==='/'||path==='/index.html'||path==='/admin.html'}
export default {
 async fetch(r,env){
  const u=new URL(r.url),path=u.pathname;
  try{
   if(path==='/lock-texture.webp'&&(r.method==='GET'||r.method==='HEAD'))return assetResponse(r,ASSETS['/velvet-sculpted.webp']);
   if(path==='/lock-admin'&&r.method==='GET'){
    const isOwner=owner(r,env),identity=!!r.headers.get('oai-authenticated-user-id');
    const row=isOwner?await config(env):null;
    return html(adminPage({identity,owner:isOwner,ready:!!row}),identity&&!isOwner?403:200);
   }
   if(path==='/api/lock/manage'&&r.method==='POST'){
    if(!owner(r,env))return json({error:'Only the website owner can change the PIN.'},403);
    const b=await body(r);if(!b||!pinValid(b.pin))return json({error:'Enter a PIN of 4–8 digits.'},400);
    if(!env.LOCK_PEPPER)return json({error:'Lock configuration is unavailable.'},503);
    const salt=random(),v=crypto.randomUUID(),digest=await pinHash(b.pin,salt,env.LOCK_PEPPER);
    await env.DB.batch([
     env.DB.prepare('INSERT INTO lock_settings(id,salt,pin_hash,version,changed_at) VALUES(1,?,?,?,?) ON CONFLICT(id) DO UPDATE SET salt=excluded.salt,pin_hash=excluded.pin_hash,version=excluded.version,changed_at=excluded.changed_at').bind(salt,digest,v,Date.now()),
     env.DB.prepare('DELETE FROM lock_sessions'),
     env.DB.prepare('DELETE FROM lock_attempts')
    ]);
    return json({ok:true},200,{'Set-Cookie':makeCookie('')+'; Max-Age=0'});
   }
   if(path==='/api/lock/unlock'&&r.method==='POST'){
    const row=await config(env);if(!row)return json({error:'The PIN has not been set yet.'},503);
    if(!env.LOCK_PEPPER)return json({error:'Lock configuration is unavailable.'},503);
    const b=await body(r);if(!b||!pinValid(b.pin))return json({error:'Enter 4–8 digits.'},400);
    const now=Date.now(),ip=r.headers.get('cf-connecting-ip')||'unknown';
    if(await rate(env,'ip:'+await hash(ip),now)>5)return json({error:'Too many attempts. Try again in 15 minutes.'},429,{'Retry-After':'900'});
    if(await rate(env,'global',now)>40)return json({error:'Too many attempts. Try again in 15 minutes.'},429,{'Retry-After':'900'});
    if(!safeEqual(await pinHash(b.pin,row.salt,env.LOCK_PEPPER),row.pin_hash))return json({error:'That PIN is not quite right. Try again.'},401);
    const t=random();
    await env.DB.batch([
     env.DB.prepare('DELETE FROM lock_sessions WHERE expires<=?').bind(now),
     env.DB.prepare('INSERT INTO lock_sessions(token_hash,version,expires) VALUES(?,?,?)').bind(await hash(t),row.version,now+TTL),
     env.DB.prepare('DELETE FROM lock_attempts WHERE scope=?').bind('ip:'+await hash(ip))
    ]);
    return json({ok:true},200,{'Set-Cookie':makeCookie(t)});
   }
   if(path==='/lock-again'&&(r.method==='GET'||r.method==='POST')){
    const t=cookie(r);if(t&&/^[a-f0-9]{64}$/.test(t))await env.DB.prepare('DELETE FROM lock_sessions WHERE token_hash=?').bind(await hash(t)).run();
    return new Response(null,{status:303,headers:{...headers,Location:'/', 'Set-Cookie':makeCookie('')+'; Max-Age=0'}});
   }
   if(r.method!=='GET'&&r.method!=='HEAD')return json({error:'Method not allowed'},405);
   const row=await config(env),unlocked=await session(r,env,row),isOwner=owner(r,env);
   if(path==='/lock'||path==='/'){
    if(path==='/'&&unlocked)return assetResponse(r,ASSETS['/index.html']);
    return html(lockPage({ready:!!row,burgundy:['burgundy','red'].includes(u.searchParams.get('theme')),next:'/'+u.search}));
   }
   if(path==='/admin.html'&&!unlocked&&!isOwner)return html(adminPage({identity:!!r.headers.get('oai-authenticated-user-id'),owner:false,ready:!!row}));
   if(path==='/index.html'&&!unlocked)return html(lockPage({ready:!!row,burgundy:['burgundy','red'].includes(u.searchParams.get('theme')),next:u.pathname+u.search}));
   if(!unlocked&&!isOwner)return json({error:'Unlock the gift first.'},401);
   if(!Object.hasOwn(ASSETS,path))return new Response('Not found',{status:404,headers});
   return assetResponse(r,ASSETS[path]);
  }catch(e){
   console.error('Lock request failed',e?.name||'Error');
   if(isPage(path)||path==='/lock-admin'||path==='/lock')return html('<!doctype html><meta name="viewport" content="width=device-width"><title>Gift temporarily unavailable</title><body style="background:#111;color:#f6e6c7;font:20px Georgia;text-align:center;padding:3rem">The gift is temporarily unavailable. Please try again shortly.</body>',503);
   return json({error:'The lock service is temporarily unavailable.'},503);
  }
 }
};
