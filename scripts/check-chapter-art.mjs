import {spawn} from 'node:child_process';
import {mkdtemp,rm,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=await mkdtemp(join(tmpdir(),'neon-perf-'));
async function source(base){return (await Promise.all(['engine.js','renderer.js'].map(x=>readFile(join(base,x),'utf8')))).join('\n').replace(/^import .*?;\r?\n/gm,'').replace(/^export /gm,'');}
const old=await source('.perf-before'),next=await source('src/features/survival/services');
const body=(code)=>'(()=>{'+code+'\nreturn {newRun,freshProfile,step,spawnEnemy,drawArena};})()';
const html='<!doctype html><meta charset="utf-8"><canvas width="1280" height="720"></canvas><script>window.engines=['+body(old)+','+body(next)+'];</script>';
const file=join(dir,'benchmark.html');await writeFile(file,html);
const chrome=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--remote-debugging-port=0','--user-data-dir='+join(dir,'profile'),pathToFileURL(file).href],{stdio:['ignore','ignore','pipe']});
const delay=ms=>new Promise(r=>setTimeout(r,ms));let ws;
try{
const port=await new Promise((ok,fail)=>{let buf='';const timer=setTimeout(()=>fail(Error('Chrome startup timeout')),5000);chrome.stderr.on('data',d=>{buf+=d;const m=buf.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/);if(m){clearTimeout(timer);ok(m[1]);}});chrome.on('error',fail);});
const pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((ok,fail)=>{ws.onopen=ok;ws.onerror=fail;});let id=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}};
const c=(method,params={})=>new Promise((resolve,reject)=>{const i=++id;pending.set(i,{resolve,reject});ws.send(JSON.stringify({id:i,method,params}));});
const evalJS=async expression=>{const r=await c('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
for(let i=0;i<30&&!await evalJS('!!window.engines');i++)await delay(100);
const result=await evalJS(`(()=>{
const api=engines[1],sheet=document.createElement('canvas');sheet.width=1280;sheet.height=736;const sc=sheet.getContext('2d',{alpha:false}),c=document.createElement('canvas');c.width=320;c.height=340;const ctx=c.getContext('2d',{alpha:false});const checks=[];
for(let stage=1;stage<=8;stage++){const s=api.newRun(api.freshProfile(),()=>.5,stage);s.elapsed=1.5;const kinds=['grunt','fast','tank','boss'];for(let i=0;i<4;i++){const e=api.spawnEnemy(s,i===3);e.kind=kinds[i];e.x=[-140,140,-130,125][i];e.y=[-100,-100,95,115][i];}api.drawArena(ctx,c,s);const x=((stage-1)%4)*320,y=Math.floor((stage-1)/4)*368;sc.drawImage(c,x,y);sc.fillStyle='#182a30';sc.fillRect(x,y+340,320,28);sc.fillStyle='#eaf3e9';sc.font='bold 14px sans-serif';sc.fillText('CAPÍTULO '+stage,x+12,y+359);const pixels=ctx.getImageData(0,0,c.width,c.height).data;let hash=2166136261;for(let i=0;i<pixels.length;i+=16)hash=Math.imul(hash^pixels[i],16777619)>>>0;checks.push({stage,hash});}return {checks,png:sheet.toDataURL('image/jpeg',.72).split(',')[1]};
})()`);
if(new Set(result.checks.map(x=>x.hash)).size!==8)throw Error('Duplicate chapter rendering');
await writeFile('standalone/review-chapters.jpg',Buffer.from(result.png,'base64'));
console.log(JSON.stringify({rendered:result.checks,unique:true}));
}finally{ws?.close();chrome.kill();await delay(250);try{await rm(dir,{recursive:true,force:true});}catch{}}
