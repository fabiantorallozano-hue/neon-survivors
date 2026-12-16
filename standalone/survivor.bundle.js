(()=>{
const GAME_VERSION='0.9.0';
const skills = [
 {id:'power',name:'Pulso de plasma',icon:'✦',desc:'+35% de daño del disparo',max:5},
 {id:'rapid',name:'Sobrecarga',icon:'ϟ',desc:'Dispara un 22% más rápido',max:5},
 {id:'multi',name:'Fragmentación',icon:'⋔',desc:'+1 proyectil de daño completo por ataque',max:4},
 {id:'pierce',name:'Munición perforante',icon:'➳',desc:'+1 enemigo atravesado por proyectil, sin perder daño',max:5},
 {id:'orbit',name:'Satélites de defensa',icon:'◉',desc:'Drones orbitales que dañan al contacto',max:5},
 {id:'nova',name:'Onda de choque',icon:'◎',desc:'Explosión periódica alrededor del héroe',max:5},
 {id:'speed',name:'Propulsores',icon:'»',desc:'+13% velocidad de movimiento',max:5},
 {id:'magnet',name:'Imán cuántico',icon:'◇',desc:'Aumenta la distancia de recogida',max:5},
 {id:'vital',name:'Blindaje',icon:'✚',desc:'+25 de vida máxima y recupera 35',max:5}
];
const research = [
 {id:'damage',name:'Armamento',desc:'+10% daño inicial por nivel',base:12,max:20},
 {id:'flatDamage',name:'Daño adicional',desc:'+5 de daño base por nivel',base:8,growth:1.24,max:50},
 {id:'health',name:'Armadura',desc:'+12 vida inicial por nivel',base:10,max:20},
 {id:'speed',name:'Movilidad',desc:'+4% velocidad inicial por nivel',base:15,max:15}
];
const freshProfile=()=>({credits:0,best:0,runs:0,unlockedStage:1,completedStages:0,research:{damage:0,flatDamage:0,health:0,speed:0}});
const researchCost=(p,r)=>Math.ceil(r.base*(r.growth??1.6)**(p.research[r.id]||0));
function buyResearch(p,id){const r=research.find(x=>x.id===id);if(!r)return false;const cost=researchCost(p,r);if(p.credits<cost||p.research[id]>=r.max)return false;p.credits-=cost;p.research[id]=(p.research[id]||0)+1;return true;}
const startingDamage=p=>(17+5*(p.research.flatDamage||0))*(1+.1*p.research.damage);
const stageCatalog=[
 {name:'Ciudad infectada',boss:'Mutante alfa',hero:'Explorador urbano',enemies:['Infectado','Corredor','Bruto','Mutante alfa'],speed:[1,1,1,1],accent:'#79c8bb',description:'Calles abandonadas y hordas de infectados.'},
 {name:'Distrito industrial',boss:'Fundidor MK-IV',hero:'Ingeniero de asalto',enemies:['Autómata','Dron de corte','Blindado industrial','Fundidor MK-IV'],speed:[.93,1.10,.90,.94],accent:'#efad61',description:'Cintas transportadoras, maquinaria y robots de fábrica.'},
 {name:'Laboratorio abandonado',boss:'Quimera X',hero:'Agente de contención',enemies:['Sujeto mutado','Parásito','Experimento blindado','Quimera X'],speed:[1.04,1.12,.96,1.02],accent:'#9de5c4',description:'Cápsulas biológicas, bancos de pruebas y mutaciones.'},
 {name:'Zona de cuarentena',boss:'Reina del enjambre',hero:'Operador biológico',enemies:['Espora viviente','Acechador','Coloso fúngico','Reina del enjambre'],speed:[.98,1.14,.91,.96],accent:'#c9df82',description:'Vegetación invasiva, hongos gigantes y criaturas del enjambre.'},
 {name:'Fortaleza del colapso',boss:'Centinela de obsidiana',hero:'Vanguardia',enemies:['Guardián','Hoja espectral','Caballero pesado','Centinela de obsidiana'],speed:[1.02,1.06,.96,.92],accent:'#e5b3ff',description:'Losas oscuras, estandartes y guardianes acorazados.'},
 {name:'Desierto de ceniza',boss:'Escorpión titán',hero:'Rastreador del desierto',enemies:['Escarabajo','Escorpión veloz','Caparazón gigante','Escorpión titán'],speed:[1.05,1.15,.88,1.04],accent:'#ffcf8a',description:'Dunas, ruinas y artrópodos del desierto.'},
 {name:'Estación glacial',boss:'Yeti cristalino',hero:'Explorador polar',enemies:['Errante helado','Lobo de escarcha','Gólem de hielo','Yeti cristalino'],speed:[.97,1.13,.91,.97],accent:'#91dfff',description:'Nieve, grietas congeladas y criaturas de hielo.'},
 {name:'Núcleo dimensional',boss:'Devorador del vacío',hero:'Piloto dimensional',enemies:['Sonda del vacío','Espectro','Monolito vivo','Devorador del vacío'],speed:[1.08,1.16,.94,1.03],accent:'#d6a5ff',description:'Plataformas alienígenas, fisuras de energía y seres del vacío.'}
];
function stageInfo(stage=1){
 stage=Math.max(1,Math.floor(stage)||1);
 const theme=(stage-1)%stageCatalog.length,cycle=Math.floor((stage-1)/stageCatalog.length),base=stageCatalog[theme],rank=cycle?' · Sector '+(cycle+1):'';
 return {...base,number:stage,theme,cycle,name:base.name+rank,boss:base.boss+rank,hero:base.hero,bossAt:180,healthScale:1.6**Math.min(stage-1,12)*1.25**Math.min(Math.max(0,stage-13),120),damageScale:1+.16*Math.min(stage-1,100),reward:30+10*(stage-1)};
}
function enemyHealthScale(stage,elapsed){return stageInfo(stage).healthScale*(1+Math.max(0,elapsed)/75+Math.floor(Math.max(0,elapsed)/90)*.25);}
function availableSkills(s){return skills.filter(k=>skillLevel(s,k.id)<k.max);}
function newRun(p,random=Math.random,stage=1){const info=stageInfo(stage);const hp=100+12*p.research.health;return {stage:info.number,theme:info.theme,bossSpawned:false,bossDefeated:false,completionOffered:false,completionRecorded:false,x:0,y:0,hp,maxHp:hp,elapsed:0,level:1,xp:0,nextXp:5,kills:0,credits:0,completedWaves:0,paidWaves:0,waveCredits:0,mode:'playing',enemies:[],bullets:[],gems:[],effects:[],damageTexts:[],skills:{},choices:[],shot:0,spawn:0,nova:0,bossAt:info.bossAt,random,baseDamage:startingDamage(p),baseSpeed:225*(1+.04*p.research.speed),hurt:0,finished:false};}
const skillLevel=(s,id)=>s.skills[id]||0;
const WAVE_SECONDS=20;
const wave=s=>1+Math.floor((s.elapsed+1e-8)/WAVE_SECONDS);
function waveReward(stage,round){return Math.max(0,Math.floor(round))*(5+2*(Math.max(1,Math.floor(stage)||1)-1));}
// Reward only survived waves. Pay once, directly into the persistent wallet.
function claimWaveRewards(s,p){
 const from=s.paidWaves||0,to=s.completedWaves||0;
 if(to<=from)return 0;
 const earned=waveReward(s.stage,1)*(to-from)*(to+from+1)/2;
 s.paidWaves=to;s.waveCredits=(s.waveCredits||0)+earned;p.credits+=earned;return earned;
}
function levelUp(s){if(s.mode!=='playing'||s.xp<s.nextXp)return false;s.xp-=s.nextXp;s.level++;s.nextXp=Math.floor(5+s.level*2.7);const pool=availableSkills(s);for(let i=pool.length-1;i>0;i--){const j=Math.floor(s.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}s.choices=pool.slice(0,3);if(s.choices.length){s.mode='choice';}else{s.hp=Math.min(s.maxHp,s.hp+15);}return true;}
function choose(s,id){if(s.mode!=='choice'||!s.choices.some(k=>k.id===id&&skillLevel(s,id)<k.max))return false;s.skills[id]=skillLevel(s,id)+1;if(id==='vital'){s.maxHp+=25;s.hp=Math.min(s.maxHp,s.hp+35);}s.choices=[];s.mode='playing';levelUp(s);return true;}
function spawnEnemy(s,boss=false){if(boss&&s.bossSpawned)return null;if(boss)s.bossSpawned=true;const info=stageInfo(s.stage);const a=s.random()*Math.PI*2,dist=340+s.random()*140;const kind=boss?'boss':s.elapsed>35&&s.random()<.23?'tank':s.elapsed>15&&s.random()<.28?'fast':'grunt';const scale=boss?info.healthScale*1.75:enemyHealthScale(s.stage,s.elapsed);const stats={grunt:[26,65,13,9,1],fast:[19,110,10,7,1],tank:[85,43,20,15,3],boss:[1250,50,37,23,15]}[kind];const role=({grunt:0,fast:1,tank:2,boss:3})[kind];const e={theme:info.theme,chapter:info.number,name:boss?info.boss:info.enemies[role],x:s.x+Math.cos(a)*dist,y:s.y+Math.sin(a)*dist,hp:stats[0]*scale,maxHp:stats[0]*scale,speed:stats[1]*info.speed[role]*(1+Math.min(.5,s.elapsed/600)),r:stats[2],damage:Math.ceil(stats[3]*info.damageScale*(boss?1:1+Math.min(2,s.elapsed/600))),xp:stats[4],kind,flash:0,orbitHit:0};s.enemies.push(e);return e;}
function hit(s,e,damage){if(e.hp<=0)return;e.hp-=damage;e.flash=.10;if(e.lastDamageText&&e.lastDamageText.life>.46){e.lastDamageText.amount+=Math.round(damage);e.lastDamageText.x=e.x;e.lastDamageText.y=e.y-27;e.lastDamageText.life=.55;}else if(s.damageTexts.length<70){const label={x:e.x,y:e.y-27,amount:Math.round(damage),life:.55,max:.55};s.damageTexts.push(label);e.lastDamageText=label;}if(e.hp<=0){s.kills++;s.credits+=e.kind==='boss'?15:e.kind==='tank'?2:1;s.gems.push({x:e.x,y:e.y,xp:e.xp});s.effects.push({x:e.x,y:e.y,life:.25,max:.25,r:e.r+12,color:'#f9edb1'});if(e.kind==='boss'){s.bossDefeated=true;s.effects.push({x:e.x,y:e.y,life:.7,max:.7,r:95,color:'#ffca77'});}}}
function shoot(s){
 const n=1+skillLevel(s,'multi'),targets=[];
 // Assign full-damage rounds to actual targets. With one enemy every round aims at it.
 for(const e of s.enemies){if(e.hp<=0)continue;const d=(e.x-s.x)**2+(e.y-s.y)**2;let at=targets.findIndex(t=>d<t.d);if(at<0)at=targets.length;if(at<n){targets.splice(at,0,{e,d});if(targets.length>n)targets.pop();}}
 if(!targets.length)return;
 const damage=s.baseDamage*1.35**skillLevel(s,'power'),pierce=skillLevel(s,'pierce');
 for(let i=0;i<n;i++){const e=targets[i%targets.length].e,angle=Math.atan2(e.y-s.y,e.x-s.x),offset=(i-(n-1)/2)*5;const x=s.x-Math.sin(angle)*offset,y=s.y+Math.cos(angle)*offset,a=Math.atan2(e.y-y,e.x-x);s.bullets.push({x,y,vx:Math.cos(a)*650,vy:Math.sin(a)*650,life:1.55,damage,remainingHits:1+pierce,piercing:pierce>0});}
}
const CELL=64;
const gridKey=(x,y)=>x*1048576+y;
function buildGrid(enemies){
 const grid=new Map();
 for(let i=0;i<enemies.length;i++){const e=enemies[i];if(e.hp<=0)continue;const key=gridKey(Math.floor(e.x/CELL),Math.floor(e.y/CELL));let cell=grid.get(key);if(!cell){cell=[];grid.set(key,cell);}cell.push(i);}
 return grid;
}
function separateEnemies(enemies,dt){
 const grid=buildGrid(enemies);
 // Accumulate offsets before moving, so the grid remains valid during the search.
 const count=enemies.length,dxs=new Float64Array(count),dys=new Float64Array(count);
 for(let i=0;i<count;i++){const a=enemies[i];if(a.hp<=0)continue;const cx=Math.floor(a.x/CELL),cy=Math.floor(a.y/CELL);
  for(let yy=cy-1;yy<=cy+1;yy++)for(let xx=cx-1;xx<=cx+1;xx++){const cell=grid.get(gridKey(xx,yy));if(!cell)continue;
   for(const j of cell){if(j<=i)continue;const b=enemies[j],dx=b.x-a.x,dy=b.y-a.y,range=(a.r+b.r)*.83,d2=dx*dx+dy*dy;if(d2>0&&d2<range*range){const d=Math.sqrt(d2),push=Math.min((range-d)*.5,75*dt)/d;dxs[i]-=dx*push;dys[i]-=dy*push;dxs[j]+=dx*push;dys[j]+=dy*push;}}
  }
 }
 for(let i=0;i<count;i++){const e=enemies[i],dx=dxs[i],dy=dys[i],length=Math.sqrt(dx*dx+dy*dy);if(length){const factor=Math.min(1,150*dt/length);e.x+=dx*factor;e.y+=dy*factor;}}
}
function bulletCollisions(s,b,grid,oldX,oldY){
 const enemies=s.enemies,dx=b.x-oldX,dy=b.y-oldY,len2=dx*dx+dy*dy;
 // Largest collision radius is the boss (37 + 5). Query only cells touched by the swept segment.
 const pad=42,minX=Math.floor((Math.min(oldX,b.x)-pad)/CELL),maxX=Math.floor((Math.max(oldX,b.x)+pad)/CELL),minY=Math.floor((Math.min(oldY,b.y)-pad)/CELL),maxY=Math.floor((Math.max(oldY,b.y)+pad)/CELL);
 let remaining=b.remainingHits??1,best=null,bestT=Infinity;const candidates=remaining>1?[]:null;
 for(let yy=minY;yy<=maxY;yy++)for(let xx=minX;xx<=maxX;xx++){
  const cell=grid.get(gridKey(xx,yy));if(!cell)continue;
  for(const i of cell){const e=enemies[i];if(e.hp<=0||b.hitEnemies?.has(e))continue;
   const ex=oldX-e.x,ey=oldY-e.y,r=e.r+5,c=ex*ex+ey*ey-r*r;let t;
   if(c<=0)t=0;else{if(!len2)continue;const dot=ex*dx+ey*dy,disc=dot*dot-len2*c;if(disc<0||dot>=0)continue;t=(-dot-Math.sqrt(disc))/len2;if(t<0||t>1)continue;}
   if(candidates)candidates.push({e,t,i});else if(t<bestT){best=e;bestT=t;}
  }
 }
 if(!candidates){if(best){hit(s,best,b.damage);b.remainingHits=0;b.life=0;}return;}
 candidates.sort((a,b)=>a.t-b.t||a.i-b.i);
 for(const {e} of candidates){if(e.hp<=0)continue;hit(s,e,b.damage);(b.hitEnemies??=new Set()).add(e);b.remainingHits=--remaining;if(remaining<=0){b.life=0;break;}}
}
function step(s,dt,input={x:0,y:0}){if(s.mode!=='playing')return;dt=Math.max(0,Math.min(.05,dt));if(!dt)return;s.elapsed+=dt;s.hurt=Math.max(0,s.hurt-dt);const l=Math.hypot(input.x,input.y)||1,sp=s.baseSpeed*(1+.13*skillLevel(s,'speed'));s.walking=Math.hypot(input.x,input.y)>.05;if(Math.abs(input.x)>.05)s.face=Math.sign(input.x);s.x+=input.x/Math.max(1,l)*sp*dt;s.y+=input.y/Math.max(1,l)*sp*dt;
 s.spawn-=dt;if(s.spawn<=0){s.spawn=Math.max(.14,.64-s.elapsed*.003);if(s.enemies.length<260){spawnEnemy(s);if(s.elapsed<8&&s.random()<.5)spawnEnemy(s);if(s.elapsed>40&&s.random()<.35)spawnEnemy(s);}}
 if(!s.bossSpawned&&s.elapsed>=s.bossAt)spawnEnemy(s,true);
 s.shot-=dt;if(s.shot<=0){shoot(s);s.shot=.68*.78**skillLevel(s,'rapid');}
 const orbit=skillLevel(s,'orbit'),nova=skillLevel(s,'nova');const satellites=[];if(orbit){const count=Math.min(5,orbit+1);for(let j=0;j<count;j++){const a=s.elapsed*2.4+j*Math.PI*2/count;satellites.push({x:s.x+Math.cos(a)*72,y:s.y+Math.sin(a)*72});}}s.nova-=dt;if(nova&&s.nova<=0){s.nova=Math.max(1.7,4.4-.35*nova);const r=100+nova*20;s.effects.push({x:s.x,y:s.y,life:.42,max:.42,r,color:'#b78cff'});for(const e of s.enemies)if(Math.hypot(e.x-s.x,e.y-s.y)<r+e.r)hit(s,e,22*nova);}
 for(const e of s.enemies){if(e.hp<=0)continue;e.flash=Math.max(0,e.flash-dt);e.orbitHit=Math.max(0,e.orbitHit-dt);const dx=s.x-e.x,dy=s.y-e.y,d=Math.hypot(dx,dy)||1;if(d>e.r+12){e.x+=dx/d*e.speed*dt;e.y+=dy/d*e.speed*dt;}else if(s.hurt<=0){s.hp=Math.max(0,s.hp-e.damage);s.hurt=.48;}if(orbit&&e.orbitHit<=0){for(const sat of satellites){const dx=e.x-sat.x,dy=e.y-sat.y,r=e.r+13;if(dx*dx+dy*dy<r*r){hit(s,e,12+orbit*7);e.orbitHit=.35;break;}}}}
 separateEnemies(s.enemies,dt);
 const grid=s.bullets.length?buildGrid(s.enemies):null;
 for(const b of s.bullets){const oldX=b.x,oldY=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.life<=0)continue;bulletCollisions(s,b,grid,oldX,oldY);}
 s.bullets=s.bullets.filter(b=>b.life>0);s.enemies=s.enemies.filter(e=>e.hp>0);const magnet=65+skillLevel(s,'magnet')*35;for(const g of s.gems){const dx=s.x-g.x,dy=s.y-g.y,d2=dx*dx+dy*dy;if(d2<magnet*magnet){const d=Math.sqrt(d2);const move=Math.min(d,340*dt);if(d>0){g.x+=dx/d*move;g.y+=dy/d*move;}if(d<18+move){s.xp+=g.xp;g.xp=0;}}}s.gems=s.gems.filter(g=>g.xp>0);s.effects=s.effects.filter(e=>(e.life-=dt)>0);s.damageTexts=s.damageTexts.filter(e=>(e.life-=dt)>0);
 if(s.hp<=0){s.mode='dead';return;}s.completedWaves=Math.max(s.completedWaves||0,wave(s)-1);if(s.bossDefeated&&!s.completionOffered){s.completionOffered=true;s.mode='stageClear';return;}levelUp(s);}
function recordCompletion(s,p){
 if(!s.bossDefeated||s.completionRecorded)return 0;
 s.completionRecorded=true;const stage=s.stage||1,bonus=stageInfo(stage).reward;
 p.unlockedStage=Math.max(p.unlockedStage||1,stage+1);p.completedStages=Math.max(p.completedStages||0,stage);p.credits+=bonus;return bonus;
}
function continueSurvival(s){if(s.mode!=='stageClear'||!s.bossDefeated)return false;s.mode='playing';levelUp(s);return true;}
function finishRun(s,p){
 if(s.finished||!(s.mode==='dead'||s.mode==='won'&&s.bossDefeated))return 0;
 s.finished=true;const waveBonus=claimWaveRewards(s,p),bonus=recordCompletion(s,p),earned=Math.floor(s.credits/4);p.credits+=earned;p.runs++;p.best=Math.max(p.best,Math.floor(s.elapsed));return earned+bonus+waveBonus;
}
function advanceStage(s,p){if(!s.bossDefeated||s.finished||!['stageClear','paused'].includes(s.mode))return null;s.mode='won';finishRun(s,p);return s.stage+1;}

const PROFILE_KEY='neon-survivors-profile-v1';
function loadProfile(){const p=freshProfile();try{const v=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null');if(!v)return p;for(const k of ['credits','best','runs'])if(Number.isFinite(v[k])&&v[k]>=0)p[k]=Math.floor(v[k]);if(Number.isSafeInteger(v.unlockedStage)&&v.unlockedStage>=1)p.unlockedStage=v.unlockedStage;if(Number.isSafeInteger(v.completedStages)&&v.completedStages>=0)p.completedStages=Math.min(v.completedStages,p.unlockedStage-1);for(const k of Object.keys(p.research))if(Number.isFinite(v.research?.[k]))p.research[k]=Math.max(0,Math.min(research.find(r=>r.id===k).max,Math.floor(v.research[k])));}catch{}return p;}
function saveProfile(p){try{localStorage.setItem(PROFILE_KEY,JSON.stringify(p));return true;}catch{return false;}}

const TAU=Math.PI*2;
const camera=new WeakMap();
function circle(c,x,y,r,fill,stroke,width=1){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function oval(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=fill;c.fill();}
function rect(c,x,y,w,h,r,fill,stroke,width=2){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function line(c,x,y,x2,y2,color,width=2){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();}
function poly(c,points,fill,stroke,width=2){c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
const rand=(x,y,n=0)=>{const a=Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453;return a-Math.floor(a);};
function crate(c,x,y){rect(c,x+3,y+6,30,26,4,'#24333255');rect(c,x,y,30,26,3,'#927952','#4b4d40');rect(c,x+4,y+4,22,18,2,'#b4a078','#625e46');line(c,x+6,y+5,x+24,y+21,'#716143',3);line(c,x+24,y+5,x+6,y+21,'#716143',3);}
function cone(c,x,y){oval(c,x,y+5,9,5,'#273b3b66');rect(c,x-8,y+1,16,6,2,'#57544a');poly(c,[[x-5,y+2],[x-2,y-13],[x+2,y-13],[x+5,y+2]],'#e8a351','#624f38',1.5);line(c,x-3,y-3,x+3,y-3,'#fbebc5',3);}
function manhole(c,x,y){circle(c,x,y,14,'#5c6869','#475657',2);circle(c,x,y,11,'#758183','#4c5c60',1);for(let n=-6;n<=6;n+=4)line(c,x-7,y+n,x+7,y+n,'#525e61',1.4);}
function car(c,x,y,col){rect(c,x+4,y+5,43,73,9,'#35494977');for(const xx of [x-3,x+39])for(const yy of [y+8,y+51])rect(c,xx,yy,7,17,3,'#303a3e');rect(c,x,y,42,70,10,col,'#3b4c52',2.4);rect(c,x+5,y+17,32,31,5,'#b4d5d8','#4b6970',2);rect(c,x+7,y+20,28,8,2,'#547983');rect(c,x+7,y+39,28,6,2,'#547983');line(c,x+8,y+7,x+34,y+7,'#e1e9d8',2);rect(c,x+4,y+2,9,5,2,'#fff2b0');rect(c,x+29,y+2,9,5,2,'#fff2b0');rect(c,x+4,y+62,9,5,2,'#e97864');rect(c,x+29,y+62,9,5,2,'#e97864');}
function drawMapVector(c,l,t,r,b){
 c.fillStyle='#84918e';c.fillRect(l,t,r-l,b-t);
 const size=256;
 for(let iy=Math.floor(t/size);iy<=Math.floor(b/size);iy++)for(let ix=Math.floor(l/size);ix<=Math.floor(r/size);ix++){
  const x=ix*size,y=iy*size;const p=rand(ix,iy);c.fillStyle=['#84928f','#818e8b','#899592','#8c9995'][Math.floor(p*4)];c.fillRect(x,y,size,size);
  // Asphalt patches, cracked concrete and yellow road markings.
  for(let n=0;n<8;n++){const xx=x+rand(ix,iy,n*3+1)*size,yy=y+rand(ix,iy,n*3+2)*size;oval(c,xx,yy,3+rand(ix,iy,n+17)*13,1+rand(ix,iy,n+23)*5,'#6d807d35');}
  if((ix%3+3)%3===0){c.fillStyle='#a1aca2';c.fillRect(x,y,34,size);c.fillStyle='#b8bfb0';c.fillRect(x+32,y,5,size);for(let k=0;k<8;k++)line(c,x,y+k*32,x+31,y+k*32,'#87958c',1);line(c,x+122,y+30,x+122,y+82,'#e5d4a0',4);line(c,x+122,y+158,x+122,y+210,'#e5d4a0',4);}
  else if((iy%3+3)%3===0){c.fillStyle='#a7b3a8';c.fillRect(x,y,size,32);c.fillStyle='#c2c8b7';c.fillRect(x,y+30,size,5);for(let k=0;k<8;k++)line(c,x+k*32,y,x+k*32,y+30,'#89998f',1);line(c,x+44,y+122,x+95,y+122,'#e5d4a0',4);line(c,x+165,y+122,x+216,y+122,'#e5d4a0',4);}
  else {line(c,x+30,y+90,x+58,y+93,'#667b7833',2);line(c,x+58,y+93,x+72,y+110,'#667b7855',2);if(p<.37){for(let k=0;k<5;k++)rect(c,x+44+k*22,y+35,12,52,1,'#c7cebd99');}}
  if(p>.72)manhole(c,x+174,y+194);
  if(p<.15){car(c,x+45,y+142,p<.07?'#d8a969':'#83a8b2');cone(c,x+99,y+204);}
  if(p>.83){crate(c,x+204,y+15);cone(c,x+192,y+46);}
  if(p>.36&&p<.48){rect(c,x+168,y+48,40,8,2,'#576d6d');for(let k=0;k<4;k++)line(c,x+174+k*8,y+48,x+174+k*8,y+56,'#9baf9f',2);}
 }
}
const sceneColors=[
 ['#84928f','#818e8b','#899592','#8c9995'],['#53565d','#5f5a53','#595c61','#62605b'],['#a9bfc4','#9db3bd','#a6b8bf','#b2c4c6'],
 ['#6c8652','#748c58','#63804c','#7e925a'],['#53505e','#5c5865','#625c68','#4a4956'],['#b98b57','#c99d68','#c09560','#d1ab73'],
 ['#a8c9d6','#b9dbe3','#a0bfce','#c6dce5'],['#393b58','#46445f','#403a59','#34384f']
];
function warningStripe(c,x,y,w){rect(c,x,y,w,12,2,'#d7aa56','#333b3d');for(let i=4;i<w-8;i+=13)line(c,x+i,y+2,x+i+6,y+10,'#363d40',5);}
function machine(c,x,y){rect(c,x+5,y+7,70,53,5,'#272e37aa');rect(c,x,y,70,53,4,'#a4916d','#393b42');rect(c,x+5,y+5,60,15,2,'#626b6c','#353d43');for(let i=0;i<5;i++)line(c,x+10+i*11,y+9,x+10+i*11,y+16,'#a9b4ae',2);rect(c,x+8,y+28,28,17,2,'#404a51');circle(c,x+51,y+35,5,'#e3b15b','#303e44');circle(c,x+61,y+35,3,'#83bd8f');}
function capsule(c,x,y){rect(c,x+4,y+4,38,64,10,'#38596744');rect(c,x,y,38,64,10,'#dbe6e3','#546e77',2);rect(c,x+6,y+8,26,47,10,'#609c99','#456b74');oval(c,x+19,y+30,9,16,'#b3edd0');circle(c,x+19,y+21,6,'#d5f7c4');line(c,x+10,y+11,x+10,y+46,'#e3fff3',2);rect(c,x+4,y+54,30,7,3,'#778b92');}
function fungi(c,x,y,r){oval(c,x+2,y+7,r+6,r*.47,'#354f3e55');rect(c,x-4,y-8,8,18,3,'#c8c0a0','#536344');oval(c,x,y-9,r,r*.65,'#bf7860');line(c,x-r*.6,y-9,x+r*.6,y-9,'#e7b08a',2);circle(c,x-r*.35,y-12,2.4,'#f1dab0');circle(c,x+r*.3,y-9,2.5,'#f1dab0');}
function rock(c,x,y,r,fill,edge){poly(c,[[x-r,y+4],[x-r*.65,y-r*.65],[x+r*.15,y-r],[x+r,y-r*.2],[x+r*.75,y+r*.48],[x-r*.3,y+r*.65]],fill,edge);line(c,x-r*.55,y-r*.45,x+r*.1,y-r*.75,'#ffffff45',2);}
function crystal(c,x,y,r,fill,edge){poly(c,[[x,y-r],[x+r*.42,y-r*.28],[x+r*.29,y+r*.66],[x-r*.32,y+r*.5],[x-r*.46,y-r*.22]],fill,edge,2);line(c,x,y-r+3,x,y+r*.42,'#e0f9ff88',2);}
function drawThemeTile(c,ix,iy,theme,chapter){
 const n=256,seed=chapter*31,p=rand(ix+seed,iy,theme),pal=sceneColors[theme];c.fillStyle=pal[Math.floor(p*4)];c.fillRect(0,0,n,n);
 const R=(i)=>rand(ix+seed,iy,i+theme*71);
 if(theme===1){
  for(let i=0;i<8;i++){const y=i*32;line(c,0,y,256,y,'#2d363d44',1);for(let j=12;j<256;j+=64)circle(c,j,y+5,1.7,'#a9a59a');}
  if((ix+iy)%2===0){rect(c,0,85,256,43,2,'#353e47','#78828a');for(let i=5;i<256;i+=14)line(c,i,90,i,122,'#68747b',3);warningStripe(c,0,77,256);warningStripe(c,0,129,256);}else{rect(c,101,0,42,256,3,'#434e55','#747b79');for(let i=6;i<256;i+=16)line(c,107,i,137,i,'#7c898c',3);}
  if(p>.45)machine(c,25,24);else {crate(c,40,25);crate(c,72,29);}if(p<.7){rect(c,189,175,25,45,5,'#ae7757','#414746');rect(c,188,183,27,5,1,'#65534b');rect(c,188,207,27,5,1,'#65534b');}
 }else if(theme===2){
  for(let i=0;i<256;i+=64){line(c,i,0,i,256,'#627e8c55',1);line(c,0,i,256,i,'#627e8c55',1);}
  rect(c,0,113,256,30,1,'#88a6b2');line(c,0,115,256,115,'#d6f1e5',3);line(c,0,140,256,140,'#d6f1e5',3);
  if(p>.25){capsule(c,22,25);capsule(c,66,25);}else{rect(c,20,20,110,45,4,'#e0e7e4','#536f7e');rect(c,29,25,29,19,3,'#52778a');line(c,34,32,53,32,'#91e0c8',2);for(let i=0;i<3;i++){rect(c,73+i*12,32,8,23,2,'#b1e2c7','#64868a');}}
  oval(c,184,190,20,12,'#72bc9f77');for(let i=0;i<5;i++)circle(c,164+R(i)*40,180+R(i+10)*20,3,'#ccf6bc');
  if(p<.4){warningStripe(c,150,15,80);rect(c,152,34,76,45,3,'#6a8b99','#4b6677');rect(c,165,44,50,21,3,'#adc9cc');}
 }else if(theme===3){
  for(let i=0;i<18;i++){let x=R(i*2)*256,y=R(i*2+1)*256;oval(c,x,y,7+R(i+40)*18,4+R(i+50)*10,'#3f684633');for(let j=0;j<3;j++)line(c,x+j*3,y,x+j*4-3,y-7,'#adc48688',1.5);}
  if((ix+iy)%3===0){c.fillStyle='#b1a78a';c.fillRect(0,110,256,42);for(let i=0;i<256;i+=23)line(c,i,114,i+9,145,'#877e6955',2);}
  for(let i=0;i<4;i++){const x=28+R(60+i)*195,y=28+R(70+i)*195;fungi(c,x,y,9+R(80+i)*13);}
  if(p>.5){for(let i=0;i<5;i++){circle(c,45+i*6,205+Math.sin(i)*6,8,'#406d4d');line(c,45+i*6,209,46+i*6,198,'#9cc88c',2);}}
 }else if(theme===4){
  for(let y=0;y<256;y+=32){for(let x=-32;x<256;x+=64){const xx=x+(y%64?32:0);rect(c,xx+1,y+1,62,30,1,p>.5?'#686574':'#5c5968','#434353',1);line(c,xx+3,y+3,xx+59,y+3,'#88818e66',1);}}
  if((ix+iy)%2===0){rect(c,90,0,76,256,1,'#6e5368');line(c,93,0,93,256,'#c19c72',3);line(c,163,0,163,256,'#c19c72',3);poly(c,[[128,92],[145,128],[128,164],[111,128]],'#bd9c7d','#4d4054');}
  if(p>.35){for(const x of [30,200]){rect(c,x,29,29,32,4,'#373947','#918895');rect(c,x+5,17,19,32,3,'#7a7585','#444352');circle(c,x+14,21,5,'#f9be70');}}
  else {rect(c,30,24,52,66,2,'#474252');poly(c,[[34,27],[78,27],[78,73],[56,84],[34,73]],'#9c576b','#412f4b');}
 }else if(theme===5){
  for(let i=0;i<10;i++){let x=R(i*2)*256,y=R(i*2+1)*256;c.beginPath();c.moveTo(x-25,y);c.quadraticCurveTo(x,y-10,x+25,y);c.strokeStyle='#e7c08a88';c.lineWidth=2;c.stroke();}
  if(p>.25){rock(c,47,55,22,'#ac815c','#836345');rock(c,74,63,12,'#c6a076','#836345');}
  if(p<.8){rect(c,164,159,50,11,2,'#aa845d','#806344');rect(c,170,135,13,35,3,'#b7a079','#806344');rect(c,195,142,13,26,3,'#b7a079','#806344');}
  for(let i=0;i<4;i++)oval(c,26+R(i+31)*210,30+R(i+37)*196,4,2,'#88654777');
 }else if(theme===6){
  for(let i=0;i<12;i++){let x=R(i*2)*256,y=R(i*2+1)*256;oval(c,x,y,8+R(i+25)*18,5+R(i+37)*8,'#edfaff88');}
  if((ix+iy)%2===0){poly(c,[[0,105],[54,120],[100,103],[160,125],[256,108],[256,150],[164,164],[100,143],[54,158],[0,144]],'#709dae','#d7eff8');line(c,0,124,54,141,'#407c99',2);line(c,54,141,100,124,'#407c99',2);}
  if(p>.2){crystal(c,32,52,21,'#93d7e9','#5c97b4');crystal(c,50,61,13,'#c8f2f7','#5c97b4');}
  if(p<.6){rect(c,184,174,44,29,4,'#7595a2','#4e728a');rect(c,188,179,36,6,2,'#d1e8ed');}
 }else{
  for(let y=0;y<256;y+=64)for(let x=0;x<256;x+=64){poly(c,[[x+2,y+32],[x+32,y+2],[x+62,y+32],[x+32,y+62]],'#66577d66','#8970ad55',1);}
  if((ix+iy)%2===0){line(c,0,128,64,99,'#b694f3',3);line(c,64,99,128,138,'#b694f3',3);line(c,128,138,196,114,'#b694f3',3);line(c,196,114,256,136,'#b694f3',3);}
  if(p>.15){crystal(c,38,54,26,'#9c79d6','#473d76');crystal(c,57,65,13,'#d9b6ff','#64528a');}
  if(p<.7){circle(c,185,190,28,'#36354d','#8266b1',3);circle(c,185,190,21,'#524769','#ba91ef',2);poly(c,[[185,171],[199,190],[185,209],[171,190]],'#ad85e8','#e5c4ff');}
 }
}
function legs(c,phase,coat,boot){for(const sign of [-1,1]){const k=Math.sin(phase+sign*Math.PI/2)*4;rect(c,sign*6-4,9+k,8,12,3,coat,'#253744',1.8);rect(c,sign*6-5,17+k,10,6,2,boot,'#253744',1.5);}}
function hero(c,s){const theme=stageInfo(s.stage).theme,gear=[["#395b83","#7ec2ce","#dbe5e1","#89e5e9"],["#8b6849","#e6be72","#d8b27e","#f4da8c"],["#537b79","#a7dcbf","#e0e9dd","#98ffd4"],["#59774c","#a7bd73","#b6c4a0","#e0f0a1"],["#66577f","#d0adeb","#a9a2c0","#eccbff"],["#ad8050","#ebc583","#e1cc9f","#fce2a4"],["#638da5","#b4e5ef","#e7f2ef","#9aefff"],["#625183","#ceabf2","#aaa4c8","#e7b5ff"]][theme],phase=s.elapsed*12,walking=s.walking?phase:0,face=s.face||1;c.save();c.translate(s.x,s.y);oval(c,0,14,18,8,'#2d3e4655');c.scale(face,1);const bob=s.walking?Math.sin(phase*2)*1.3:0;c.translate(0,bob);legs(c,walking,'#45576b','#344154');
 // Backpack, jacket, hands, head, helmet, visor and rifle.
 rect(c,-14,-7,14,23,5,'#576b63','#273c42',2.4);rect(c,-11,-5,22,25,6,gear[0],'#21364b',2.8);
 rect(c,-10,0,20,7,2,gear[1]);rect(c,-10,10,20,5,2,'#263f57');rect(c,-3,10,6,5,1,'#f1cb73');
 rect(c,-18,-3,9,16,4,'#628eb0','#273a4d',2);circle(c,-14,10,4,'#e9b38e','#344451',1.5);
 rect(c,8,-2,9,15,4,'#628eb0','#273a4d',2);circle(c,13,9,4,'#e9b38e','#344451',1.5);
 rect(c,-13,-23,26,23,8,s.hurt>0?'#ffe1c1':'#edc39b','#283d4c',2.5);
 rect(c,-15,-27,30,15,8,gear[2],'#334955',2.5);rect(c,-14,-17,28,7,2,'#91aeb8','#334955',2);
 rect(c,-10,-14,20,8,3,'#315269','#273e52',1.5);rect(c,-7,-13,14,3,1,gear[3]);
 if(theme===1){rect(c,-17,-26,34,8,3,gear[2],'#334955');rect(c,-4,-29,8,5,2,'#e6be72','#334955');}
 if(theme===2||theme===3){rect(c,-9,-7,18,8,4,'#4e6a66','#334955');circle(c,-5,-3,2.5,gear[3]);circle(c,5,-3,2.5,gear[3]);}
 if(theme===4){poly(c,[[-16,-20],[-11,-30],[0,-33],[11,-30],[16,-20]],gear[2],'#334955');line(c,0,-30,0,-21,gear[1],3);}
 if(theme===5){rect(c,-18,-24,36,6,3,gear[2],'#334955');rect(c,-11,-30,22,9,4,gear[2],'#334955');}
 if(theme===6){oval(c,0,-19,17,14,gear[2]);rect(c,-12,-22,24,11,4,'#54768f','#334955');line(c,-8,-18,8,-18,gear[3],3);}
 if(theme===7){poly(c,[[-15,-19],[-9,-31],[9,-31],[15,-19]],gear[2],'#334955');circle(c,0,-24,4,gear[3],'#334955');}
 rect(c,2,1,25,9,3,'#344c62','#223746',2);rect(c,20,3,10,5,1,'#b7d4da','#344c62',1.5);rect(c,7,9,6,7,1,'#344c62');
 c.restore();
}
function drawEnemyVector(c,e,s){const big=e.kind==='boss',tank=e.kind==='tank',fast=e.kind==='fast';const scale=big?2.45:tank?1.38:fast?.82:1;const face=s.x>=e.x?1:-1;const phase=s.elapsed*(fast?16:9)+e.x*.04;c.save();c.translate(e.x,e.y);oval(c,0,12*scale,16*scale,7*scale,'#2f424655');c.scale(face*scale,scale);c.translate(0,Math.sin(phase*2)*1.2);
 const skin=e.flash?'#fff5cd':big?'#a675ab':tank?'#91a46b':fast?'#dfb776':'#9fbd82';const shirt=big?'#574563':tank?'#8a675c':fast?'#a26a43':'#6d7667';const edge='#3f5048';
 legs(c,phase,'#5d625b','#434e4d');
 rect(c,-12,-6,24,23,5,shirt,edge,2.4);line(c,-8,2,7,12,'#d3bf8c55',2);poly(c,[[-8,10],[-3,7],[1,13],[7,10],[9,17],[-9,17]],'#424d4d');
 for(const sign of [-1,1]){const shift=Math.sin(phase+sign*2)*3;rect(c,sign*12-4,-3+shift,9,17,4,shirt,edge,2);circle(c,sign*12,12+shift,4.7,skin,edge,1.8);}
 rect(c,-13,-23,26,24,7,skin,edge,2.5);poly(c,[[-13,-19],[-10,-26],[-2,-24],[4,-27],[12,-22],[13,-16],[6,-19],[-7,-16]],big?'#54495b':'#536452',edge,1.5);
 rect(c,-9,-13,7,5,1,'#f8eab9',edge,1);rect(c,3,-13,7,5,1,'#f8eab9',edge,1);circle(c,-4,-10,1.8,'#35423f');circle(c,7,-10,1.8,'#35423f');rect(c,-3,-5,10,5,1,'#45534b');rect(c,-2,-5,6,2,1,'#dce0be');
 if(tank||big){rect(c,-17,-8,10,10,3,'#b2a18c',edge);rect(c,7,-8,10,10,3,'#b2a18c',edge);}
 if(big){poly(c,[[-14,-18],[-18,-36],[-6,-27]],'#d2a989',edge);poly(c,[[14,-18],[18,-36],[6,-27]],'#d2a989',edge);}
 c.restore();
}
function drawChapterEnemy(c,e,s){
 const theme=e.theme||0;if(!theme){drawEnemyVector(c,e,s);return;}
 const big=e.kind==='boss',tank=e.kind==='tank',fast=e.kind==='fast',scale=big?2.45:tank?1.38:fast?.82:1,face=s.x>=e.x?1:-1,phase=s.elapsed*(fast?16:9)+e.x*.04,bob=Math.sin(phase*2)*1.2;
 c.save();c.translate(e.x,e.y);oval(c,0,13*scale,18*scale,7*scale,'#202b394f');c.scale(face*scale,scale);c.translate(0,bob);
 const glow=e.flash?'#fff5cd':null;
 if(theme===1){
  const edge='#333f47',metal=glow||(big?'#a36749':tank?'#a29a8d':'#89999e'),light=big?'#ff8b55':'#f9d56d';
  if(fast){poly(c,[[-21,-4],[-14,-18],[14,-18],[21,-4],[12,11],[-12,11]],metal,edge,2.4);rect(c,-23,-10,8,18,3,'#596970',edge);rect(c,15,-10,8,18,3,'#596970',edge);circle(c,0,-5,9,'#3b4e56',edge);circle(c,0,-5,4,light);line(c,-9,16,9,16,'#e4be6c',3);}
  else{legs(c,phase,'#68777a','#333f47');rect(c,-14,-8,28,25,4,metal,edge,2.5);rect(c,-11,-4,22,10,2,'#47555d');for(let i=-8;i<=8;i+=8)line(c,i,0,i,4,light,2);rect(c,-13,-23,26,17,3,metal,edge,2.5);rect(c,-9,-18,18,6,2,'#35424a');line(c,-6,-15,6,-15,light,3);for(const d of [-1,1]){rect(c,d*15-5,-8,10,20,3,'#59686e',edge);rect(c,d*15-6,9,12,8,2,metal,edge);}if(tank||big){rect(c,-22,-12,13,12,2,'#b7a176',edge);rect(c,9,-12,13,12,2,'#b7a176',edge);}if(big){rect(c,-21,-32,42,10,4,'#61565b',edge);circle(c,0,-7,7,light,edge);line(c,-15,12,15,12,'#eec576',3);}}
 }else if(theme===2){
  const edge='#375b5d',skin=glow||(big?'#af78c4':tank?'#6aab99':'#96cdbc');
  if(fast){oval(c,0,0,15,12,skin);for(const d of [-1,1])for(let i=0;i<3;i++){line(c,d*5,i*6-7,d*(19+i%2*4),i*9-12+Math.sin(phase+i)*3,edge,3);}circle(c,8,-3,6,'#d9efaa',edge);circle(c,10,-3,2,'#3f5961');}
  else{legs(c,phase,skin,'#527d78');oval(c,0,4,tank||big?15:11,17,skin);circle(c,0,-15,big?15:12,skin,edge,2.4);for(const d of [-1,1]){line(c,d*9,-3,d*18,6+Math.sin(phase+d)*4,edge,8);line(c,d*9,-3,d*18,6+Math.sin(phase+d)*4,skin,5);circle(c,d*6,-15,4,'#d8ffbc',edge);circle(c,d*6,-15,1.5,edge);}poly(c,[[-7,-6],[0,-3],[7,-6],[3,2],[-3,2]],'#4b686c',edge);if(tank||big)for(const d of [-1,1])poly(c,[[d*8,-7],[d*21,-18],[d*17,4]],'#d2bde0',edge);if(big){for(let i=-1;i<=1;i++)poly(c,[[i*9-4,-23],[i*11,-38],[i*9+4,-23]],'#e4b7ed',edge);circle(c,0,7,6,'#d8ffbc',edge);}}
 }else if(theme===3){
  const edge='#435739',skin=glow||(big?'#bdb969':tank?'#96ac67':'#b4c88a'),cap=big?'#ad6669':fast?'#dca16b':'#b98e64';
  if(fast){for(const d of [-1,1])for(let i=0;i<3;i++)line(c,d*5,i*6-4,d*20,i*9-10+Math.sin(phase+i)*3,edge,3);oval(c,0,1,16,11,skin);oval(c,5,-4,12,10,cap);circle(c,12,-3,3,'#f8e9ae',edge);}
  else{legs(c,phase,skin,edge);rect(c,-12,-6,24,23,7,skin,edge);for(const d of [-1,1]){line(c,d*10,-3,d*17,10,edge,7);line(c,d*10,-3,d*17,10,skin,4);}oval(c,0,-12,big?22:tank?18:15,11,cap);line(c,-14,-9,14,-9,'#e8c69b',2);for(let i=-1;i<=1;i++)circle(c,i*9,-14,2.8,'#f5e1b5');circle(c,-5,1,2.5,'#e9f4ab',edge);circle(c,5,1,2.5,'#e9f4ab',edge);if(tank||big){fungi(c,-16,-7,7);fungi(c,15,-6,7);}if(big){for(let i=-2;i<=2;i++)line(c,i*7,-19,i*9,-32+Math.abs(i)*3,'#e1ba95',3);}}
 }else if(theme===4){
  const edge='#312b45',metal=glow||(big?'#776487':tank?'#8f879b':'#777c95'),light='#e9bbff';
  if(fast){poly(c,[[0,-24],[15,-4],[9,17],[0,12],[-9,17],[-15,-4]],metal,edge);line(c,-10,8,-21,23,light,4);line(c,10,8,21,23,light,4);rect(c,-7,-13,14,7,2,edge);line(c,-4,-10,4,-10,light,2);}
  else{legs(c,phase,'#605b77',edge);poly(c,[[-14,-9],[14,-9],[10,17],[-10,17]],metal,edge,2.4);poly(c,[[-12,-11],[-14,-23],[0,-29],[14,-23],[12,-11]],metal,edge,2.4);rect(c,-9,-19,18,8,2,edge);line(c,-5,-16,5,-16,light,3);poly(c,[[-19,-7],[-8,-10],[-8,10],[-17,17],[-22,6]],'#82788c',edge);line(c,14,6,22,-16,'#d7d2df',5);line(c,12,2,19,5,'#bca17c',4);if(tank||big){poly(c,[[8,-9],[21,-13],[22,-2],[10,1]],metal,edge);}if(big){poly(c,[[-13,-24],[-20,-38],[-6,-28]],'#bba5d6',edge);poly(c,[[13,-24],[20,-38],[6,-28]],'#bba5d6',edge);poly(c,[[0,-6],[6,2],[0,10],[-6,2]],light,edge);}}
 }else if(theme===5){
  const edge='#674a3b',shell=glow||(big?'#aa6654':tank?'#a48357':'#be925b'),shine='#edc785';
  for(const d of [-1,1])for(let i=0;i<3;i++){const y=-8+i*8,k=Math.sin(phase+i+d)*3;line(c,d*8,y,d*16,y-4+k,edge,4);line(c,d*16,y-4+k,d*21,y+2+k,edge,3);}
  oval(c,0,5,tank||big?15:12,16,shell);oval(c,0,4,tank||big?15:12,16,'#c7a36777');line(c,0,-8,0,17,edge,2);circle(c,0,-12,9,shell,edge,2);circle(c,-4,-15,2.4,shine,edge);circle(c,4,-15,2.4,shine,edge);
  if(fast||big){line(c,0,16,9,23,edge,5);line(c,9,23,16,14,edge,5);line(c,16,14,11,7,shell,5);}
  if(tank||big){for(const d of [-1,1]){line(c,d*8,-9,d*17,-20,edge,6);poly(c,[[d*13,-18],[d*22,-29],[d*22,-18],[d*17,-13]],shell,edge);}}
 }else if(theme===6){
  const edge='#436a87',ice=glow||(big?'#b0e5f7':tank?'#8cc6df':'#bce3ed'),light='#e7fcff';
  if(fast){poly(c,[[-18,4],[-10,-10],[3,-12],[14,-7],[20,5],[9,12],[-12,12]],ice,edge);poly(c,[[7,-8],[9,-22],[15,-10],[21,-19],[22,-3]],ice,edge);circle(c,16,-3,2.5,edge);for(const d of [-1,1])line(c,d*10,8,d*11+Math.sin(phase+d)*3,18,edge,4);}
  else{legs(c,phase,ice,edge);poly(c,[[-16,-6],[-9,-15],[9,-15],[16,-6],[12,16],[-12,16]],ice,edge);poly(c,[[-13,-14],[-9,-27],[7,-30],[14,-18],[10,-7],[-9,-7]],ice,edge);line(c,-7,-16,7,-16,edge,4);line(c,-6,-17,6,-17,light,2);for(const d of [-1,1]){poly(c,[[d*10,-8],[d*20,-1],[d*17,14],[d*10,8]],ice,edge);line(c,d*13,-5,d*17,6,light,2);}if(tank||big){crystal(c,-15,-13,10,'#7cbdd8',edge);crystal(c,15,-13,10,'#7cbdd8',edge);}if(big){crystal(c,0,-32,11,'#ccf6ff',edge);crystal(c,0,3,12,'#81b5e3',edge);}}
 }else{
  const edge='#302b50',shell=glow||(big?'#b18ce1':tank?'#8371b5':'#917bc5'),light='#e8ccff';
  if(fast){poly(c,[[0,-23],[13,-6],[6,17],[0,10],[-6,17],[-13,-6]],shell,edge);for(const d of [-1,1])poly(c,[[d*8,-8],[d*21,-17],[d*17,6],[d*9,8]],'#ad94d7',edge);circle(c,0,-5,5,light,edge);}
  else{poly(c,[[0,-26],[17,-11],[13,13],[0,22],[-13,13],[-17,-11]],shell,edge,2.6);poly(c,[[0,-17],[11,-6],[0,10],[-11,-6]],'#494269',edge);circle(c,0,-5,big?9:5,light,edge);for(const d of [-1,1]){const k=Math.sin(phase+d)*3;poly(c,[[d*16,-12+k],[d*22,-3+k],[d*18,9+k],[d*12,-1+k]],shell,edge);}if(tank||big)for(const d of [-1,1])crystal(c,d*15,-14,10,'#d2acf6',edge);if(big){for(let i=-2;i<=2;i++)poly(c,[[i*7-3,-20],[i*9,-37+Math.abs(i)*3],[i*7+3,-20]],'#d6b3f5',edge);}}
 }
 // Distinct expedition insignia for later procedural sectors.
 if((e.chapter||1)>8){const rank=Math.floor(((e.chapter||1)-1)/8);circle(c,0,10,3,['#e7d185','#95e9cf','#e8a4c0','#a2c6ff'][rank%4], '#3c4254');}
 c.restore();
}
const tiles=new Map(),sprites=new Map(),gemSprites=new Map(),damageSprites=new Map();
function surface(w,h){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas;}
function map(c,l,t,r,b,theme=0,chapter=1){
 const size=256;
 for(let iy=Math.floor(t/size);iy<=Math.floor(b/size);iy++)for(let ix=Math.floor(l/size);ix<=Math.floor(r/size);ix++){
  const key=chapter+':'+ix+':'+iy,x=ix*size,y=iy*size;let tile=tiles.get(key);
  if(!tile){tile=surface(size,size);const tc=tile.getContext('2d',{alpha:false});if(theme===0){tc.translate(-x,-y);const offset=Math.floor((chapter-1)/8)*256*3;tc.translate(-offset,0);drawMapVector(tc,x+offset,y,x+offset+size-.001,y+size-.001);}else drawThemeTile(tc,ix,iy,theme,chapter);tiles.set(key,tile);if(tiles.size>64)tiles.delete(tiles.keys().next().value);}
  c.drawImage(tile,x,y);
 }
}
function drawGem(c,g){
 const rare=g.xp>=3;let img=gemSprites.get(rare);
 if(!img){img=surface(22,26);const gc=img.getContext('2d');gc.translate(11,12);oval(gc,0,5,6,3,'#38595255');poly(gc,[[0,-7],[5,-1],[0,6],[-5,-1]],rare?'#bfa3ec':'#63e5a5','#3b8272',1.6);line(gc,0,-5,-3,-1,'#f4fff1',1.8);gemSprites.set(rare,img);}
 c.drawImage(img,g.x-11,g.y-12);
}
function drawDamage(c,d){
 let img=damageSprites.get(d.amount);
 if(!img){img=surface(80,24);const dc=img.getContext('2d');dc.font='bold 14px system-ui';dc.textAlign='center';dc.lineWidth=3;dc.strokeStyle='#334342';dc.fillStyle='#fff3c0';dc.strokeText(String(d.amount),40,17);dc.fillText(String(d.amount),40,17);damageSprites.set(d.amount,img);if(damageSprites.size>64)damageSprites.delete(damageSprites.keys().next().value);}
 c.globalAlpha=Math.min(1,d.life/.2);c.drawImage(img,d.x-40,d.y-25*(1-d.life/d.max)-17);c.globalAlpha=1;
}
function enemy(c,e,s){
 const big=e.kind==='boss',tank=e.kind==='tank',fast=e.kind==='fast';const scale=big?2.45:tank?1.38:fast?.82:1;
 const face=s.x>=e.x?1:-1,phase=s.elapsed*(fast?16:9)+e.x*.04,frame=Math.floor(((phase%TAU+TAU)%TAU)/TAU*8)%8,flash=!!e.flash,key=(e.chapter||1)+':'+e.kind+':'+face+':'+frame+':'+Number(flash);
 let sprite=sprites.get(key);
 if(!sprite){
  const width=Math.ceil(48*scale),height=Math.ceil(72*scale),anchorY=Math.ceil(40*scale),quality=1.5;
  const canvas=surface(Math.ceil(width*quality),Math.ceil(height*quality));const sc=canvas.getContext('2d');sc.scale(quality,quality);sc.translate(width/2,anchorY);
  drawChapterEnemy(sc,{x:0,y:0,kind:e.kind,theme:e.theme||0,chapter:e.chapter||1,flash:flash?1:0},{x:face,elapsed:frame*TAU/8/(fast?16:9)});
  sprite={canvas,width,height,anchorY};sprites.set(key,sprite);if(sprites.size>192)sprites.delete(sprites.keys().next().value);
 }
 c.drawImage(sprite.canvas,e.x-sprite.width/2,e.y-sprite.anchorY,sprite.width,sprite.height);
 if(big||e.hp<e.maxHp){const ww=big?64:26,y=e.y-33*scale;c.fillStyle='#394849';c.fillRect(e.x-ww/2,y,ww,5);c.fillStyle=big?'#e98b6f':'#e4ad68';c.fillRect(e.x-ww/2,y,ww*Math.max(0,e.hp/e.maxHp),5);}
}
function drawArena(ctx,canvas,s){
 const w=canvas.width,h=canvas.height;if(!w||!h)return;const scale=Math.min(w/810,h/490),cx=w/2,cy=h/2;let cam=camera.get(s);if(!cam){cam={x:s.x,y:s.y};camera.set(s,cam);}cam.x+=(s.x-cam.x)*.13;cam.y+=(s.y-cam.y)*.13;
 const left=cam.x-w/2/scale,top=cam.y-h/2/scale,right=cam.x+w/2/scale,bottom=cam.y+h/2/scale;const visible=(x,y,pad=30)=>x>=left-pad&&x<=right+pad&&y>=top-pad&&y<=bottom+pad;ctx.save();ctx.translate(cx,cy);ctx.scale(scale,scale);ctx.translate(-cam.x,-cam.y);const info=stageInfo(s.stage);canvas.dataset.chapter=String(info.number);canvas.dataset.theme=String(info.theme);map(ctx,left,top,right,bottom,info.theme,info.number);
 for(const g of s.gems){if(visible(g.x,g.y))drawGem(ctx,g);}
 for(const f of s.effects){if(!visible(f.x,f.y,f.r))continue;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(1-f.life/f.max*.5),0,TAU);ctx.globalAlpha=f.life/f.max;ctx.strokeStyle=f.color;ctx.lineWidth=6;ctx.stroke();ctx.globalAlpha=1;}
 const entities=s.enemies.filter(e=>visible(e.x,e.y,e.kind==="boss"?100:45)).sort((a,b)=>a.y-b.y);let drewHero=false;for(const e of entities){if(!drewHero&&e.y>=s.y){hero(ctx,s);drewHero=true;}enemy(ctx,e,s);}if(!drewHero)hero(ctx,s);
 const bullets=s.bullets.filter(b=>visible(b.x,b.y));
 ctx.lineCap='round';
 if(bullets.length){ctx.strokeStyle='#e3b552';ctx.lineWidth=7;ctx.beginPath();for(const b of bullets){ctx.moveTo(b.x-b.vx*.028,b.y-b.vy*.028);ctx.lineTo(b.x,b.y);}ctx.stroke();
 ctx.strokeStyle='#fff5c3';ctx.lineWidth=3;ctx.beginPath();for(const b of bullets){ctx.moveTo(b.x-b.vx*.018,b.y-b.vy*.018);ctx.lineTo(b.x,b.y);}ctx.stroke();
 ctx.fillStyle='#fff4bf';ctx.beginPath();for(const b of bullets){ctx.moveTo(b.x+3.8,b.y);ctx.arc(b.x,b.y,3.8,0,TAU);}ctx.fill();if(bullets.some(b=>b.piercing)){ctx.strokeStyle='#7de8ff';ctx.lineWidth=3;ctx.beginPath();for(const b of bullets){if(!b.piercing)continue;ctx.moveTo(b.x-b.vx*.028,b.y-b.vy*.028);ctx.lineTo(b.x,b.y);}ctx.stroke();}}
 for(const d of s.damageTexts||[])if(visible(d.x,d.y))drawDamage(ctx,d);
 const orbit=skillLevel(s,'orbit');if(orbit){ctx.beginPath();ctx.arc(s.x,s.y,72,0,TAU);ctx.strokeStyle='#e6ffff80';ctx.lineWidth=1.5;ctx.stroke();for(let j=0;j<Math.min(5,orbit+1);j++){const a=s.elapsed*2.4+j*TAU/Math.min(5,orbit+1),x=s.x+Math.cos(a)*72,y=s.y+Math.sin(a)*72;rect(ctx,x-10,y-7,20,14,5,'#d1e6e1','#334c5c');circle(ctx,x,y,4,'#62d9df','#3c8b9b');}}
 ctx.restore();
}
function mountSurvival(root){
 const profile=loadProfile();let selectedStage=profile.unlockedStage||1,completionBonus=0,run=null,frame=0,last=0,previousMode='',earned=0,disposed=false,stick=null;
 root.innerHTML='<div class="sv"><header class="sv-header"><div class="sv-brand"><span class="sv-logo">✦</span><div><b>NEON <em>SURVIVORS</em></b><small><span data-game-version>v'+GAME_VERSION+'</span> · <span data-stage-label>CAPÍTULO 01 / CIUDAD INFECTADA</span></small></div></div><div class="sv-wallet">◈ <b data-credits>0</b> <span>CRÉDITOS</span></div></header><main class="sv-main"><section class="sv-hud"><div><small data-stage-hud>CAPÍTULO 01 · OLEADA</small><b data-wave>01</b><small class="sv-next-reward" data-wave-next></small></div><div class="sv-clock"><small>TIEMPO DE SUPERVIVENCIA</small><b data-time>00:00</b></div><div><small>ELIMINACIONES</small><b data-kills>0</b></div></section><div class="sv-arena"><canvas tabindex="0" aria-label="Campo de combate. Usa WASD o las flechas para moverte."></canvas><div class="sv-bars"><div><span>VIDA</span><span data-hp>100 / 100</span></div><i><b data-health></b></i><div><span data-level>NIVEL 1</span><span data-xp>0 / 5 XP</span></div><i class="xp"><b data-progress></b></i></div><div class="sv-boss-status" data-boss-status><small data-boss-label>JEFE FINAL</small><b data-boss-time>03:00</b><i data-boss-track hidden><span data-boss-hp></span></i></div><div class="sv-wave-toast" data-wave-toast hidden role="status"></div><button class="sv-pause" data-action="pause" aria-label="Pausar">Ⅱ</button><div class="sv-overlay" data-overlay></div><div class="sv-stick" hidden><span></span></div></div><footer class="sv-footer"><div data-build><b>ARMAMENTO</b> · Pulso básico</div><span>WASD / FLECHAS · 1-3 MEJORAS · ESC PAUSA</span></footer></main></div>';
 const q=sel=>root.querySelector(sel),canvas=q('canvas'),ctx=canvas.getContext('2d',{alpha:false}),overlay=q('[data-overlay]'),keys=new Set(),joystick=q('.sv-stick');
 const clock=t=>Math.floor(t/60).toString().padStart(2,'0')+':'+Math.floor(t%60).toString().padStart(2,'0');
 let quality=1,slowFrames=0,fastFrames=0,qualityAt=0;function resize(){const rect=canvas.getBoundingClientRect();const dpr=Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(1300000/Math.max(1,rect.width*rect.height)))*quality;canvas.width=Math.max(1,Math.floor(rect.width*dpr));canvas.height=Math.max(1,Math.floor(rect.height*dpr));}
 function wallet(){q('[data-credits]').textContent=profile.credits;}
 function payWaves(){const amount=claimWaveRewards(run,profile);if(!amount)return;saveProfile(profile);wallet();const toast=q('[data-wave-toast]');toast.textContent='OLEADA '+run.paidWaves+' SUPERADA · +'+amount+' CRÉDITOS';toast.hidden=false;run.waveToastUntil=run.elapsed+3;}
 function home(){q("[data-wave-toast]").hidden=true;const stage=stageInfo(selectedStage);run=newRun(profile,Math.random,selectedStage);hud();run=null;keys.clear();previousMode='';wallet();overlay.hidden=false;overlay.innerHTML='<div class="sv-card sv-home"><div class="sv-tag">MISIÓN DE SUPERVIVENCIA</div><h1>Sobrevive al <em>colapso.</em></h1><p>La infección se ha apoderado de la ciudad. Esquiva las hordas, recoge cristales y mejora tu arsenal. Cada intento te hace más fuerte.</p><div class="sv-record"><span>MEJOR TIEMPO <b>'+clock(profile.best)+'</b></span><span>PARTIDAS <b>'+profile.runs+'</b></span><span>DAÑO INICIAL <b>'+Number(startingDamage(profile).toFixed(1))+'</b></span></div><div class="sv-stage-select"><button data-stage="prev" aria-label="Capítulo anterior" '+(selectedStage<=1?'disabled':'')+'>‹</button><div><small>CAPÍTULO '+selectedStage+' / '+profile.unlockedStage+' DESBLOQUEADOS</small><b>'+stage.name+'</b><small class="sv-stage-detail">VIDA ENEMIGA ×'+Number(stage.healthScale.toFixed(2))+'</small></div><button data-stage="next" aria-label="Capítulo siguiente" '+(selectedStage>=profile.unlockedStage?'disabled':'')+'>›</button></div><div class="sv-stage-intel"><span>'+stage.description+'</span><span><b>JEFE:</b> '+stage.boss+' · <b>PERSONAJE:</b> '+stage.hero+'</span></div><button class="sv-primary" data-action="start">INICIAR MISIÓN <span>→</span></button><h3>MEJORAS PERMANENTES · COMPRA CON CRÉDITOS</h3><div class="sv-research">'+research.filter(r=>profile.research[r.id]<r.max).map(r=>'<button data-research="'+r.id+'" '+(profile.credits<researchCost(profile,r)||profile.research[r.id]>=r.max?'disabled':'')+'><b>'+r.name+' <small>NV. '+profile.research[r.id]+'</small></b><span>'+r.desc+'</span><strong>'+(profile.research[r.id]>=r.max?'NIVEL MÁXIMO':'◈ '+researchCost(profile,r))+'</strong></button>').join('')+(research.every(r=>profile.research[r.id]>=r.max)?'<p>Todas las mejoras permanentes están al máximo.</p>':'')+'</div><small>Derrota al único jefe final, que aparece a los 3 minutos. No hay límite de tiempo. Cada oleada superada da más créditos que la anterior.</small></div>';drawArena(ctx,canvas,previewStage());}
 function previewStage(){const p=newRun(profile,()=>.5,selectedStage);const positions=[[-235,-100],[235,-100],[-240,80],[240,80]];for(let i=0;i<4;i++){const e=spawnEnemy(p,i===3);e.kind=["grunt","fast","tank","boss"][i];e.x=positions[i][0];e.y=positions[i][1];}return p;}
 function start(stage=selectedStage){selectedStage=Math.max(1,Math.min(profile.unlockedStage,Math.floor(Number(stage)||1)));completionBonus=0;q("[data-wave-toast]").hidden=true;accumulator=0;renderAt=0;slowFrames=fastFrames=0;quality=1;resize();run=newRun(profile,Math.random,selectedStage);earned=0;previousMode='';overlay.hidden=true;keys.clear();last=performance.now();hud();drawArena(ctx,canvas,run);canvas.focus({preventScroll:true});}
 function hud(){if(!run)return;canvas.dataset.initialEnemyHp=String(26*stageInfo(run.stage).healthScale);const info=stageInfo(run.stage),boss=run.enemies.find(e=>e.kind==='boss'&&e.hp>0);root.querySelector('.sv').style.setProperty('--stage-accent',info.accent);q('[data-stage-label]').textContent='CAPÍTULO '+String(run.stage).padStart(2,'0')+' / '+info.name.toUpperCase();q('[data-stage-hud]').textContent='CAPÍTULO '+String(run.stage).padStart(2,'0')+' · OLEADA';q('[data-boss-label]').textContent=run.bossDefeated?'JEFE DERROTADO':boss?info.boss.toUpperCase():info.boss.toUpperCase()+' EN';q('[data-boss-time]').textContent=run.bossDefeated?'SUPERVIVENCIA LIBRE':boss?Math.ceil(100*boss.hp/boss.maxHp)+'% VIDA':clock(Math.max(0,Math.ceil(run.bossAt-run.elapsed)));q('[data-boss-track]').hidden=!boss;if(boss)q('[data-boss-hp]').style.width=100*boss.hp/boss.maxHp+'%';q('[data-time]').textContent=clock(run.elapsed);q('[data-wave]').textContent=String(wave(run)).padStart(2,'0');q('[data-wave-next]').textContent='+'+waveReward(run.stage,wave(run))+' CRÉDITOS EN '+clock(Math.max(0,Math.ceil(wave(run)*WAVE_SECONDS-run.elapsed)))+' · '+run.waveCredits+' GANADOS';if(run.elapsed>=(run.waveToastUntil||0))q('[data-wave-toast]').hidden=true;q('[data-kills]').textContent=run.kills;q('[data-hp]').textContent=Math.ceil(run.hp)+' / '+run.maxHp;q('[data-health]').style.width=100*run.hp/run.maxHp+'%';q('[data-level]').textContent='NIVEL '+run.level;q('[data-xp]').textContent=run.xp+' / '+run.nextXp+' XP';q('[data-progress]').style.width=Math.min(100,run.xp/run.nextXp*100)+'%';q('[data-build]').textContent='DAÑO '+Number((run.baseDamage*1.35**(run.skills.power||0)).toFixed(1))+' · BALAS '+(1+(run.skills.multi||0))+' · IMPACTOS POR BALA '+(1+(run.skills.pierce||0))+' · '+(skills.filter(k=>run.skills[k.id]).map(k=>k.name+' '+run.skills[k.id]).join(' · ')||'Pulso básico');}
 function modal(){if(!run||previousMode===run.mode)return;previousMode=run.mode;if(run.mode!=='playing'){keys.clear();stick=null;joystick.hidden=true;}overlay.hidden=run.mode==='playing';if(run.mode==='choice'){overlay.innerHTML='<div class="sv-card sv-choice"><div class="sv-tag">NIVEL '+run.level+' ALCANZADO</div><h2>Elige tu evolución</h2><p>La simulación está detenida mientras eliges.</p><div class="sv-options">'+run.choices.map(k=>'<button data-skill="'+k.id+'"><span class="sv-skill-icon">'+k.icon+'</span><b>'+k.name+'</b><small>NIVEL '+((run.skills[k.id]||0)+1)+' / '+k.max+'</small><p>'+(k.id==='pierce'?'Cada disparo podrá dañar hasta '+((run.skills.pierce||0)+2)+' enemigos diferentes.':k.desc)+'</p></button>').join('')+'</div></div>';}else if(run.mode==='stageClear'){completionBonus=recordCompletion(run,profile);saveProfile(profile);wallet();overlay.innerHTML='<div class="sv-card sv-complete"><div class="sv-tag">CAPÍTULO '+run.stage+' COMPLETADO</div><h2>¡Jefe final derrotado!</h2><p>Has desbloqueado el capítulo '+(run.stage+1)+'. Puedes seguir enfrentándote a hordas cada vez más fuertes hasta morir o pasar al siguiente capítulo.</p><div class="sv-reward">◈ +'+completionBonus+' créditos por el jefe</div><p>Oleadas: '+run.waveCredits+' créditos ya guardados. Sigue sobreviviendo para obtener recompensas crecientes.</p><button class="sv-primary" data-action="advance">SIGUIENTE CAPÍTULO →</button><button class="sv-secondary" data-action="endless">SEGUIR SOBREVIVIENDO</button><small>El siguiente capítulo comienza una partida nueva, conservando tus mejoras permanentes.</small></div>';}else if(run.mode==='paused'){overlay.innerHTML='<div class="sv-card"><h2>Partida en pausa</h2><button class="sv-primary" data-action="pause">CONTINUAR →</button>'+(run.bossDefeated?'<button class="sv-secondary" data-action="advance">SIGUIENTE CAPÍTULO →</button>':'')+'<button class="sv-secondary" data-action="home">ABANDONAR MISIÓN</button></div>';}else if(run.mode==='dead'||run.mode==='won'){earned=finishRun(run,profile);saveProfile(profile);wallet();overlay.innerHTML='<div class="sv-card"><div class="sv-tag">MISIÓN FINALIZADA</div><h2>'+(run.bossDefeated?'Supervivencia finalizada.':'Has caído en combate.')+'</h2><p>'+clock(run.elapsed)+' de supervivencia · '+run.kills+' eliminaciones · Nivel '+run.level+'</p><div class="sv-reward">◈ +'+earned+' créditos adicionales</div><p>Oleadas: '+run.waveCredits+' créditos ya guardados. '+(completionBonus?'Jefe: '+completionBonus+' créditos ya guardados.':'')+'</p><button class="sv-primary" data-action="home">VOLVER AL REFUGIO →</button><button class="sv-secondary" data-action="start">REINTENTAR</button></div>';}}
 function pause(){if(!run)return;if(run.mode==='playing'){run.mode='paused';keys.clear();stick=null;joystick.hidden=true;}else if(run.mode==='paused'){run.mode='playing';last=performance.now();canvas.focus({preventScroll:true});}modal();}
 function click(e){const btn=e.target.closest('button');if(!btn||btn.disabled)return;const {action,skill,research:id,stage}=btn.dataset;if(stage){selectedStage=Math.max(1,Math.min(profile.unlockedStage,selectedStage+(stage==='next'?1:-1)));home();return;}if(action==='start')start();else if(action==='endless'&&run&&continueSurvival(run)){previousMode='';last=performance.now();modal();hud();canvas.focus({preventScroll:true});}else if(action==='advance'&&run){const next=advanceStage(run,profile);if(next){saveProfile(profile);wallet();start(next);}}else if(action==='home'){if(run?.bossDefeated&&!run.finished&&run.mode==='paused'){run.mode='won';finishRun(run,profile);saveProfile(profile);}home();}else if(action==='pause')pause();else if(skill&&run){choose(run,skill);previousMode='';modal();hud();canvas.focus({preventScroll:true});}else if(id&&buyResearch(profile,id)){saveProfile(profile);home();}}
 const directions={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};const fallback={w:'KeyW',a:'KeyA',s:'KeyS',d:'KeyD',arrowup:'ArrowUp',arrowdown:'ArrowDown',arrowleft:'ArrowLeft',arrowright:'ArrowRight'};const inputCode=e=>directions[e.code]?e.code:fallback[String(e.key).toLowerCase()];
 function keydown(e){if(!run)return;const k=inputCode(e);if(e.key==='Escape'&&!e.repeat){e.preventDefault();pause();return;}if(run.mode==='choice'&&/^[123]$/.test(e.key)&&!e.repeat){const option=run.choices[Number(e.key)-1];if(option){e.preventDefault();choose(run,option.id);previousMode='';modal();hud();canvas.focus({preventScroll:true});}return;}if(k&&run.mode==='playing'){e.preventDefault();keys.add(k);}}
 function keyup(e){const k=inputCode(e);if(k){e.preventDefault();keys.delete(k);}}
 function blur(){keys.clear();stick=null;joystick.hidden=true;if(run?.mode==='playing')pause();}
 function down(e){if(!run||run.mode!=='playing')return;canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};const rect=canvas.getBoundingClientRect();joystick.style.left=e.clientX-rect.left+'px';joystick.style.top=e.clientY-rect.top+'px';joystick.hidden=false;}
 function move(e){if(!stick||stick.id!==e.pointerId)return;const dx=e.clientX-stick.x,dy=e.clientY-stick.y,l=Math.max(45,Math.hypot(dx,dy));stick.dx=dx/l;stick.dy=dy/l;joystick.firstElementChild.style.transform='translate('+stick.dx*25+'px,'+stick.dy*25+'px)';}
 function up(e){if(stick?.id===e.pointerId){stick=null;joystick.hidden=true;}}
 let hudAt=0,renderAt=0,accumulator=0;function loop(t){if(disposed)return;const dt=Math.min(.12,Math.max(0,(t-(last||t))/1000));last=t;if(run&&run.mode==="playing"){let x=stick?.dx||0,y=stick?.dy||0;const held=[...keys].map(k=>directions[k]);x+=Number(held.some(d=>d[0]===1))-Number(held.some(d=>d[0]===-1));y+=Number(held.some(d=>d[1]===1))-Number(held.some(d=>d[1]===-1));accumulator+=dt;while(accumulator>=1/60&&run.mode==="playing"){step(run,1/60,{x,y});accumulator-=1/60;}payWaves();if(run.mode!=="playing")accumulator=0;if(t-renderAt>=16||run.mode!=="playing"){const interval=renderAt?t-renderAt:16;drawArena(ctx,canvas,run);renderAt=t;if(run.mode==="playing"&&run.enemies.length>80){if(interval>24){slowFrames++;fastFrames=0;}else if(interval<19){fastFrames++;slowFrames=Math.max(0,slowFrames-1);}else{slowFrames=Math.max(0,slowFrames-1);fastFrames=0;}if(slowFrames>30&&quality>.66&&t-qualityAt>2500){quality=quality>.85?.8:.65;qualityAt=t;slowFrames=fastFrames=0;resize();drawArena(ctx,canvas,run);}else if(fastFrames>240&&quality<1&&t-qualityAt>6000){quality=quality<.8?.8:1;qualityAt=t;slowFrames=fastFrames=0;resize();drawArena(ctx,canvas,run);}}}modal();if(t-hudAt>100||run.mode!=="playing"){canvas.dataset.x=run.x.toFixed(2);canvas.dataset.y=run.y.toFixed(2);hud();hudAt=t;}}else{accumulator=0;}frame=requestAnimationFrame(loop);}
 const observer=new ResizeObserver(()=>{resize();drawArena(ctx,canvas,run||previewStage());});observer.observe(canvas);resize();home();root.addEventListener('click',click);window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);frame=requestAnimationFrame(loop);
 return ()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();root.removeEventListener('click',click);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);canvas.removeEventListener('lostpointercapture',up);root.replaceChildren();};
}

mountSurvival(document.getElementById("root"));
})();
