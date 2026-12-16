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
function scenario(api,piercing=false,stage=1){let seed=123456;const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);const s=api.newRun(api.freshProfile(),random,stage);s.elapsed=90;s.spawn=999;s.bossAt=999;s.hp=s.maxHp=1e9;s.nextXp=1e9;s.skills={orbit:3,multi:3,rapid:4,...(piercing?{pierce:5}:{})};for(let i=0;i<260;i++){const e=api.spawnEnemy(s,i===0);e.x=(random()-.5)*1000;e.y=(random()-.5)*650;e.hp=e.maxHp=1000000;}for(let i=0;i<180;i++)s.gems.push({x:(random()-.5)*1200,y:(random()-.5)*800,xp:1});for(let i=0;i<45;i++){const a=random()*Math.PI*2;s.bullets.push({x:(random()-.5)*800,y:(random()-.5)*500,vx:Math.cos(a)*650,vy:Math.sin(a)*650,life:1.55,damage:20,...(piercing?{remainingHits:6,piercing:true}:{})});}return s;}
function run(api,piercing=false,stage=1){const s=scenario(api,piercing,stage),canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});for(let i=0;i<12;i++){s.elapsed+=1/60;api.drawArena(ctx,canvas,s);ctx.getImageData(640,360,1,1);}const times=[];for(let i=0;i<50;i++){s.elapsed+=1/60;const t=performance.now();api.drawArena(ctx,canvas,s);ctx.getImageData(640,360,1,1);times.push(performance.now()-t);}const sim=scenario(api,piercing,stage),start=performance.now();for(let i=0;i<300;i++)api.step(sim,1/60,{x:.1,y:0});const simMs=(performance.now()-start)/300;times.sort((a,b)=>a-b);return {enemies:s.enemies.length,renderMeanMs:times.reduce((a,b)=>a+b,0)/times.length,renderMedianMs:times[25],renderP95Ms:times[47],simMeanMs:simMs};}
return {before:run(engines[0]),after:run(engines[1]),maxPiercing:run(engines[1],true),dimensionalHorde:run(engines[1],true,8)};
})()`);
console.log(JSON.stringify(result,null,2));
}finally{ws?.close();chrome.kill();await delay(250);try{await rm(dir,{recursive:true,force:true});}catch{}}
