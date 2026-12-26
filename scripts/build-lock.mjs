import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd(),src=path.join(root,'gift-ui'),out=path.join(root,'dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.mp3':'audio/mpeg','.svg':'image/svg+xml'};
const assets={};
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else assets['/'+path.relative(src,p).split(path.sep).join('/')]=[types[path.extname(p)]||'application/octet-stream',fs.readFileSync(p).toString('base64')];}}
walk(src);
const ui=fs.readFileSync('worker/lock-ui.mjs','utf8').replace(/export function /g,'function ');
const server=fs.readFileSync('worker/index.mjs','utf8').replace(/^import .*\n/,'');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync('dist/server',{recursive:true});fs.mkdirSync('dist/.openai',{recursive:true});
fs.writeFileSync('dist/server/index.js','const ASSETS='+JSON.stringify(assets)+';\n'+ui+'\n'+server);
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
console.log('Built '+Object.keys(assets).length+' gated assets, '+fs.statSync('dist/server/index.js').size+' bytes');
