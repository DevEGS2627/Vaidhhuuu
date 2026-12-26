const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const style=`
:root{color-scheme:dark;--gold:#e5c991;--cream:#fff2d5;--deep:#090909;--line:#bea36b5c;--panel:#0c0b0be8;--text:#f6e6c7;font-family:Georgia,serif}
*{box-sizing:border-box}html,body{margin:0;min-height:100%;color:var(--text);background:var(--deep)}
body{position:relative;isolation:isolate;min-height:100svh;display:grid;place-items:center;padding:max(22px,env(safe-area-inset-top)) 16px max(22px,env(safe-area-inset-bottom));}
body::before{content:"";position:fixed;inset:0;background:url('/lock-texture.webp') center/cover no-repeat;filter:grayscale(1) brightness(1.6);z-index:-2;}
body.burgundy::before{filter:saturate(1.08) brightness(1.05)}
body::after{content:"";position:fixed;inset:clamp(7px,1.3vw,20px);border:1px solid #b8975b70;box-shadow:0 0 0 5px #09090935,inset 0 0 0 4px #09090933;pointer-events:none;z-index:-1;}
main{width:min(100%,390px);padding:24px 29px 26px;text-align:center;background:var(--panel);border:1px solid var(--line);border-radius:140px 140px 12px 12px;box-shadow:0 18px 80px #000b,0 0 60px #c1a57013;position:relative}
main::before{content:"";position:absolute;inset:7px;border:1px solid #c6a8702e;border-radius:134px 134px 8px 8px;pointer-events:none}
.burgundy main{background:#21090de8}
.crest{font-size:20px;color:var(--gold);margin:6px 0 0;letter-spacing:.2em}
h1{font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(31px,7vw,41px);font-weight:500;line-height:1.07;margin:11px 0 8px;color:var(--cream);font-style:italic}
p{font-size:14px;line-height:1.55;margin:8px 0;color:#e7d8b9}
.lock{position:relative;width:70px;height:78px;margin:12px auto 3px;filter:drop-shadow(0 0 24px #b99b6552)}
.shackle{position:absolute;width:43px;height:44px;top:0;left:13px;border:7px solid #e0be7f;border-bottom:0;border-radius:25px 25px 0 0;background:transparent;box-shadow:inset 2px 0 1px #6c4a1c,0 0 1px #fff4cc;transform-origin:100% 100%;transition:transform .7s cubic-bezier(.4,0,.15,1)}
.lock-body{position:absolute;left:2px;right:2px;top:29px;bottom:0;border-radius:8px 8px 11px 11px;border:1px solid #f7daa1;background:linear-gradient(137deg,#987040,#f7df9f 24%,#b78b4d 50%,#6d4b21 77%,#d7b075);box-shadow:inset 0 1px 3px #fff8d5,inset 0 -5px 10px #62421699}
.lock-body::before{content:"";position:absolute;inset:5px;border:1px solid #ffecb97d;border-radius:5px}
.keyhole{position:absolute;top:11px;left:50%;transform:translateX(-50%);width:10px;height:10px;background:#3b2818;border-radius:100%;box-shadow:0 1px 1px #fff0bb}
.keyhole::after{content:"";position:absolute;top:7px;height:12px;width:7px;left:1.5px;background:#3b2818;border-radius:1px;clip-path:polygon(32% 0,68% 0,100% 100%,0 100%)}
.pin{display:block;width:100%;height:50px;border:1px solid #b3996878;background:#06060691;border-radius:5px;color:var(--cream);font:24px system-ui;letter-spacing:.35em;text-align:center;padding-left:.35em;margin:12px 0 9px;outline:0}
.pin:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid #f7d69a;outline-offset:3px}.pin::placeholder{color:#c1a16c7d;letter-spacing:.23em;font-size:19px}
.keys{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:10px 0 12px}
button{font:inherit;cursor:pointer;color:var(--cream);touch-action:manipulation}
.keys button{height:45px;border:1px solid #b99d653f;border-radius:7px;background:#cfaf6610;font:19px Georgia;color:var(--cream);transition:background .15s,transform .15s}
.keys button:hover{background:#d7b8732c;border-color:var(--gold)}.keys button:active{transform:scale(.95)}
.keys .function{color:var(--gold);font-size:15px}
.primary{width:100%;min-height:46px;border:1px solid #e0c48e;background:#e2c997;color:#321c11;border-radius:5px;font-size:15px;font-weight:bold;letter-spacing:.04em;padding:10px 15px;box-shadow:0 5px 22px #c9a56b26}
.primary:hover{background:#f6dfae}.primary:disabled{opacity:.6;cursor:wait}
.status{min-height:21px;margin:11px 0 0;font:13px/1.4 system-ui;color:#f0cc96}.status.error{color:#ffc1ad}
main.shake{animation:shake .36s ease} @keyframes shake{20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(5px)}}
main.unlocked .shackle{transform:translateY(-9px) rotate(28deg)} main.unlocked{animation:openGlow .75s forwards}@keyframes openGlow{50%{box-shadow:0 0 70px #e6c98b63}100%{opacity:.25;transform:scale(1.04)}}
.admin-main{border-radius:12px;text-align:left;padding:26px 29px;max-width:440px;width:100%}.admin-main::before{border-radius:8px}.admin-main h1,.admin-main .lock,.admin-main .crest{text-align:center}
.admin-main label{display:block;font:14px system-ui;color:#eedbb8;margin:18px 0 7px}
.admin-main .pin{letter-spacing:.15em;text-align:left;padding:10px 14px;font:18px system-ui}
.admin-main .status{min-height:24px}.admin-main a{color:var(--cream);text-decoration:underline;text-underline-offset:3px;font-size:14px}
.links{display:flex;justify-content:space-between;gap:10px;margin-top:22px}
a.primary{display:block;text-decoration:none;text-align:center;margin:20px 0 0}
@media(max-height:700px){main{padding-top:17px;padding-bottom:17px}.lock{transform:scale(.86);margin-top:4px;margin-bottom:-3px}.keys button{height:40px}.keys{gap:5px}.crest{margin:1px 0}.pin{height:43px;margin-top:9px}h1{font-size:31px;margin:6px 0}.status{margin-top:7px}}
@media(max-width:340px){main{padding-left:20px;padding-right:20px}.keys button{height:40px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`;
const head=(title,burgundy)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow,noarchive"><meta name="theme-color" content="'+(burgundy?'#30070b':'#090909')+'"><title>'+esc(title)+'</title><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500&display=swap" rel="stylesheet"><style>'+style+'</style></head><body class="'+(burgundy?'burgundy':'')+'">';
const lock='<div class="crest" aria-hidden="true">❧ ✦ ❧</div><div class="lock" aria-hidden="true"><div class="shackle"></div><div class="lock-body"><span class="keyhole"></span></div></div>';
export function lockPage({ready,burgundy,next}){
 return head('A little surprise — Locked',burgundy)+
 '<main id="panel">'+lock+'<h1>A little surprise</h1><p id="instruction">'+(ready?'Enter your PIN to open.':'The surprise is still being prepared.')+'</p><form id="unlock"><input id="pin" class="pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" autocomplete="off" placeholder="••••••" aria-label="PIN" required><div class="keys" aria-label="PIN keypad">'+[1,2,3,4,5,6,7,8,9].map(n=>'<button type="button" data-digit="'+n+'">'+n+'</button>').join('')+'<button type="button" data-action="clear" class="function">Clear</button><button type="button" data-digit="0">0</button><button type="button" data-action="back" class="function" aria-label="Delete last digit">⌫</button></div><button class="primary" id="submit" type="submit">Unlock</button><p id="status" class="status" role="status" aria-live="polite"></p></form></main><script>'+
 'const form=document.querySelector("#unlock"),pin=document.querySelector("#pin"),status=document.querySelector("#status"),panel=document.querySelector("#panel"),submit=document.querySelector("#submit");const next='+JSON.stringify(next).replace(/</g,'\\u003c')+';let busy=false;'+
 'pin.addEventListener("input",()=>{pin.value=pin.value.replace(/[^0-9]/g,"").slice(0,8)});document.querySelector(".keys").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||busy)return;status.textContent="";if(b.dataset.digit!==undefined)pin.value=(pin.value+b.dataset.digit).slice(0,8);else if(b.dataset.action==="clear")pin.value="";else pin.value=pin.value.slice(0,-1)});'+
 'form.addEventListener("submit",async e=>{e.preventDefault();if(busy)return;busy=true;submit.disabled=true;status.className="status";status.textContent="Checking PIN…";try{const r=await fetch("/api/lock/unlock",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pin:pin.value}),credentials:"same-origin"});const d=await r.json();if(!r.ok)throw Error(d.error||"Could not unlock. Try again.");status.textContent="Unlocked";panel.classList.add("unlocked");pin.value="";setTimeout(()=>location.replace(next),matchMedia("(prefers-reduced-motion:reduce)").matches?0:750)}catch(err){status.className="status error";status.textContent=err.message;pin.value="";panel.classList.remove("shake");void panel.offsetWidth;panel.classList.add("shake");busy=false;submit.disabled=false}});</script></body></html>';
}
export function adminPage({identity,owner,ready}){
 let content;
 if(!identity)content='<h1>Manage the PIN</h1><p>Sign in with the ChatGPT account that owns this website.</p><a class="primary" href="/signin-with-chatgpt?return_to=%2Flock-admin" target="_top">Sign in to set the PIN</a>';
 else if(!owner)content='<h1>Owner access only</h1><p>This account cannot change the lock.</p><a class="primary" href="/signout-with-chatgpt?return_to=%2Flock-admin" target="_top">Switch account</a>';
 else content='<h1>Manage the PIN</h1><p>'+(ready?'Your gift is locked. You can set a new PIN below.':'Set the PIN to make the gift ready to open.')+'</p><form id="manage"><label for="newPin">New PIN (4–8 digits)</label><input class="pin" id="newPin" type="password" maxlength="8" inputmode="numeric" pattern="[0-9]{4,8}" autocomplete="new-password" required><label for="confirmPin">Confirm PIN</label><input class="pin" id="confirmPin" type="password" maxlength="8" inputmode="numeric" pattern="[0-9]{4,8}" autocomplete="new-password" required><button class="primary" id="save" type="submit">Save PIN</button><p class="status" id="message" role="status"></p></form><div class="links"><a href="/admin.html">Content editor</a><a href="/">Open gift</a></div><script>const f=document.querySelector("#manage"),p=document.querySelector("#newPin"),c=document.querySelector("#confirmPin"),m=document.querySelector("#message"),b=document.querySelector("#save");f.onsubmit=async e=>{e.preventDefault();if(p.value!==c.value){m.className="status error";m.textContent="PINs do not match.";return}b.disabled=true;m.className="status";m.textContent="Saving…";try{const r=await fetch("/api/lock/manage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pin:p.value}),credentials:"same-origin"}),d=await r.json();if(!r.ok)throw Error(d.error||"Could not save.");p.value=c.value="";m.textContent="PIN saved. Share it separately with your recipient."}catch(e){m.className="status error";m.textContent=e.message}finally{b.disabled=false}};</script>';
 return head('PIN settings — Private owner',false)+'<main class="admin-main">'+lock+content+'</main></body></html>';
}
