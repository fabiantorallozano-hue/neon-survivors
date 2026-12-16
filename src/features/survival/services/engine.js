export const GAME_VERSION='0.9.0';
export const skills = [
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
export const research = [
 {id:'damage',name:'Armamento',desc:'+10% daño inicial por nivel',base:12,max:20},
 {id:'flatDamage',name:'Daño adicional',desc:'+5 de daño base por nivel',base:8,growth:1.24,max:50},
 {id:'health',name:'Armadura',desc:'+12 vida inicial por nivel',base:10,max:20},
 {id:'speed',name:'Movilidad',desc:'+4% velocidad inicial por nivel',base:15,max:15}
];
export const freshProfile=()=>({credits:0,best:0,runs:0,unlockedStage:1,completedStages:0,research:{damage:0,flatDamage:0,health:0,speed:0}});
export const researchCost=(p,r)=>Math.ceil(r.base*(r.growth??1.6)**(p.research[r.id]||0));
export function buyResearch(p,id){const r=research.find(x=>x.id===id);if(!r)return false;const cost=researchCost(p,r);if(p.credits<cost||p.research[id]>=r.max)return false;p.credits-=cost;p.research[id]=(p.research[id]||0)+1;return true;}
export const startingDamage=p=>(17+5*(p.research.flatDamage||0))*(1+.1*p.research.damage);
export const stageCatalog=[
 {name:'Ciudad infectada',boss:'Mutante alfa',hero:'Explorador urbano',enemies:['Infectado','Corredor','Bruto','Mutante alfa'],speed:[1,1,1,1],accent:'#79c8bb',description:'Calles abandonadas y hordas de infectados.'},
 {name:'Distrito industrial',boss:'Fundidor MK-IV',hero:'Ingeniero de asalto',enemies:['Autómata','Dron de corte','Blindado industrial','Fundidor MK-IV'],speed:[.93,1.10,.90,.94],accent:'#efad61',description:'Cintas transportadoras, maquinaria y robots de fábrica.'},
 {name:'Laboratorio abandonado',boss:'Quimera X',hero:'Agente de contención',enemies:['Sujeto mutado','Parásito','Experimento blindado','Quimera X'],speed:[1.04,1.12,.96,1.02],accent:'#9de5c4',description:'Cápsulas biológicas, bancos de pruebas y mutaciones.'},
 {name:'Zona de cuarentena',boss:'Reina del enjambre',hero:'Operador biológico',enemies:['Espora viviente','Acechador','Coloso fúngico','Reina del enjambre'],speed:[.98,1.14,.91,.96],accent:'#c9df82',description:'Vegetación invasiva, hongos gigantes y criaturas del enjambre.'},
 {name:'Fortaleza del colapso',boss:'Centinela de obsidiana',hero:'Vanguardia',enemies:['Guardián','Hoja espectral','Caballero pesado','Centinela de obsidiana'],speed:[1.02,1.06,.96,.92],accent:'#e5b3ff',description:'Losas oscuras, estandartes y guardianes acorazados.'},
 {name:'Desierto de ceniza',boss:'Escorpión titán',hero:'Rastreador del desierto',enemies:['Escarabajo','Escorpión veloz','Caparazón gigante','Escorpión titán'],speed:[1.05,1.15,.88,1.04],accent:'#ffcf8a',description:'Dunas, ruinas y artrópodos del desierto.'},
 {name:'Estación glacial',boss:'Yeti cristalino',hero:'Explorador polar',enemies:['Errante helado','Lobo de escarcha','Gólem de hielo','Yeti cristalino'],speed:[.97,1.13,.91,.97],accent:'#91dfff',description:'Nieve, grietas congeladas y criaturas de hielo.'},
 {name:'Núcleo dimensional',boss:'Devorador del vacío',hero:'Piloto dimensional',enemies:['Sonda del vacío','Espectro','Monolito vivo','Devorador del vacío'],speed:[1.08,1.16,.94,1.03],accent:'#d6a5ff',description:'Plataformas alienígenas, fisuras de energía y seres del vacío.'}
];
export function stageInfo(stage=1){
 stage=Math.max(1,Math.floor(stage)||1);
 const theme=(stage-1)%stageCatalog.length,cycle=Math.floor((stage-1)/stageCatalog.length),base=stageCatalog[theme],rank=cycle?' · Sector '+(cycle+1):'';
 return {...base,number:stage,theme,cycle,name:base.name+rank,boss:base.boss+rank,hero:base.hero,bossAt:180,healthScale:1.6**Math.min(stage-1,12)*1.25**Math.min(Math.max(0,stage-13),120),damageScale:1+.16*Math.min(stage-1,100),reward:30+10*(stage-1)};
}
export function enemyHealthScale(stage,elapsed){return stageInfo(stage).healthScale*(1+Math.max(0,elapsed)/75+Math.floor(Math.max(0,elapsed)/90)*.25);}
export function availableSkills(s){return skills.filter(k=>skillLevel(s,k.id)<k.max);}
export function newRun(p,random=Math.random,stage=1){const info=stageInfo(stage);const hp=100+12*p.research.health;return {stage:info.number,theme:info.theme,bossSpawned:false,bossDefeated:false,completionOffered:false,completionRecorded:false,x:0,y:0,hp,maxHp:hp,elapsed:0,level:1,xp:0,nextXp:5,kills:0,credits:0,completedWaves:0,paidWaves:0,waveCredits:0,mode:'playing',enemies:[],bullets:[],gems:[],effects:[],damageTexts:[],skills:{},choices:[],shot:0,spawn:0,nova:0,bossAt:info.bossAt,random,baseDamage:startingDamage(p),baseSpeed:225*(1+.04*p.research.speed),hurt:0,finished:false};}
export const skillLevel=(s,id)=>s.skills[id]||0;
export const WAVE_SECONDS=20;
export const wave=s=>1+Math.floor((s.elapsed+1e-8)/WAVE_SECONDS);
export function waveReward(stage,round){return Math.max(0,Math.floor(round))*(5+2*(Math.max(1,Math.floor(stage)||1)-1));}
// Reward only survived waves. Pay once, directly into the persistent wallet.
export function claimWaveRewards(s,p){
 const from=s.paidWaves||0,to=s.completedWaves||0;
 if(to<=from)return 0;
 const earned=waveReward(s.stage,1)*(to-from)*(to+from+1)/2;
 s.paidWaves=to;s.waveCredits=(s.waveCredits||0)+earned;p.credits+=earned;return earned;
}
export function levelUp(s){if(s.mode!=='playing'||s.xp<s.nextXp)return false;s.xp-=s.nextXp;s.level++;s.nextXp=Math.floor(5+s.level*2.7);const pool=availableSkills(s);for(let i=pool.length-1;i>0;i--){const j=Math.floor(s.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}s.choices=pool.slice(0,3);if(s.choices.length){s.mode='choice';}else{s.hp=Math.min(s.maxHp,s.hp+15);}return true;}
export function choose(s,id){if(s.mode!=='choice'||!s.choices.some(k=>k.id===id&&skillLevel(s,id)<k.max))return false;s.skills[id]=skillLevel(s,id)+1;if(id==='vital'){s.maxHp+=25;s.hp=Math.min(s.maxHp,s.hp+35);}s.choices=[];s.mode='playing';levelUp(s);return true;}
export function spawnEnemy(s,boss=false){if(boss&&s.bossSpawned)return null;if(boss)s.bossSpawned=true;const info=stageInfo(s.stage);const a=s.random()*Math.PI*2,dist=340+s.random()*140;const kind=boss?'boss':s.elapsed>35&&s.random()<.23?'tank':s.elapsed>15&&s.random()<.28?'fast':'grunt';const scale=boss?info.healthScale*1.75:enemyHealthScale(s.stage,s.elapsed);const stats={grunt:[26,65,13,9,1],fast:[19,110,10,7,1],tank:[85,43,20,15,3],boss:[1250,50,37,23,15]}[kind];const role=({grunt:0,fast:1,tank:2,boss:3})[kind];const e={theme:info.theme,chapter:info.number,name:boss?info.boss:info.enemies[role],x:s.x+Math.cos(a)*dist,y:s.y+Math.sin(a)*dist,hp:stats[0]*scale,maxHp:stats[0]*scale,speed:stats[1]*info.speed[role]*(1+Math.min(.5,s.elapsed/600)),r:stats[2],damage:Math.ceil(stats[3]*info.damageScale*(boss?1:1+Math.min(2,s.elapsed/600))),xp:stats[4],kind,flash:0,orbitHit:0};s.enemies.push(e);return e;}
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
export function step(s,dt,input={x:0,y:0}){if(s.mode!=='playing')return;dt=Math.max(0,Math.min(.05,dt));if(!dt)return;s.elapsed+=dt;s.hurt=Math.max(0,s.hurt-dt);const l=Math.hypot(input.x,input.y)||1,sp=s.baseSpeed*(1+.13*skillLevel(s,'speed'));s.walking=Math.hypot(input.x,input.y)>.05;if(Math.abs(input.x)>.05)s.face=Math.sign(input.x);s.x+=input.x/Math.max(1,l)*sp*dt;s.y+=input.y/Math.max(1,l)*sp*dt;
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
export function recordCompletion(s,p){
 if(!s.bossDefeated||s.completionRecorded)return 0;
 s.completionRecorded=true;const stage=s.stage||1,bonus=stageInfo(stage).reward;
 p.unlockedStage=Math.max(p.unlockedStage||1,stage+1);p.completedStages=Math.max(p.completedStages||0,stage);p.credits+=bonus;return bonus;
}
export function continueSurvival(s){if(s.mode!=='stageClear'||!s.bossDefeated)return false;s.mode='playing';levelUp(s);return true;}
export function finishRun(s,p){
 if(s.finished||!(s.mode==='dead'||s.mode==='won'&&s.bossDefeated))return 0;
 s.finished=true;const waveBonus=claimWaveRewards(s,p),bonus=recordCompletion(s,p),earned=Math.floor(s.credits/4);p.credits+=earned;p.runs++;p.best=Math.max(p.best,Math.floor(s.elapsed));return earned+bonus+waveBonus;
}
export function advanceStage(s,p){if(!s.bossDefeated||s.finished||!['stageClear','paused'].includes(s.mode))return null;s.mode='won';finishRun(s,p);return s.stage+1;}
