export const skills = [
 {id:'power',name:'Pulso de plasma',icon:'✦',desc:'+35% de daño del disparo',max:5},
 {id:'rapid',name:'Sobrecarga',icon:'ϟ',desc:'Dispara un 22% más rápido',max:5},
 {id:'multi',name:'Fragmentación',icon:'⋔',desc:'+1 proyectil por ataque',max:4},
 {id:'orbit',name:'Satélites de defensa',icon:'◉',desc:'Drones orbitales que dañan al contacto',max:5},
 {id:'nova',name:'Onda de choque',icon:'◎',desc:'Explosión periódica alrededor del héroe',max:5},
 {id:'speed',name:'Propulsores',icon:'»',desc:'+13% velocidad de movimiento',max:5},
 {id:'magnet',name:'Imán cuántico',icon:'◇',desc:'Aumenta la distancia de recogida',max:5},
 {id:'vital',name:'Blindaje',icon:'✚',desc:'+25 de vida máxima y recupera 35',max:5}
];
export const research = [
 {id:'damage',name:'Armamento',desc:'+10% daño inicial por nivel',base:12,max:20},
 {id:'health',name:'Armadura',desc:'+12 vida inicial por nivel',base:10,max:20},
 {id:'speed',name:'Movilidad',desc:'+4% velocidad inicial por nivel',base:15,max:15}
];
export const freshProfile=()=>({credits:0,best:0,runs:0,research:{damage:0,health:0,speed:0}});
export const researchCost=(p,r)=>Math.ceil(r.base*1.6**(p.research[r.id]||0));
export function buyResearch(p,id){const r=research.find(x=>x.id===id);if(!r)return false;const cost=researchCost(p,r);if(p.credits<cost||p.research[id]>=r.max)return false;p.credits-=cost;p.research[id]++;return true;}
export function newRun(p,random=Math.random){const hp=100+12*p.research.health;return {x:0,y:0,hp,maxHp:hp,elapsed:0,level:1,xp:0,nextXp:5,kills:0,credits:0,mode:'playing',enemies:[],bullets:[],gems:[],effects:[],damageTexts:[],skills:{},choices:[],shot:0,spawn:0,nova:0,bossAt:60,random,baseDamage:17*(1+.1*p.research.damage),baseSpeed:225*(1+.04*p.research.speed),hurt:0,finished:false};}
export const skillLevel=(s,id)=>s.skills[id]||0;
export const wave=s=>1+Math.floor(s.elapsed/20);
export function levelUp(s){if(s.mode!=='playing'||s.xp<s.nextXp)return false;s.xp-=s.nextXp;s.level++;s.nextXp=Math.floor(5+s.level*2.7);const pool=skills.filter(k=>skillLevel(s,k.id)<k.max);for(let i=pool.length-1;i>0;i--){const j=Math.floor(s.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}s.choices=pool.slice(0,3);if(s.choices.length){s.mode='choice';}else{s.hp=Math.min(s.maxHp,s.hp+15);}return true;}
export function choose(s,id){if(s.mode!=='choice'||!s.choices.some(k=>k.id===id))return false;s.skills[id]=skillLevel(s,id)+1;if(id==='vital'){s.maxHp+=25;s.hp=Math.min(s.maxHp,s.hp+35);}s.choices=[];s.mode='playing';levelUp(s);return true;}
export function spawnEnemy(s,boss=false){const a=s.random()*Math.PI*2,dist=340+s.random()*140;const kind=boss?'boss':s.elapsed>35&&s.random()<.23?'tank':s.elapsed>15&&s.random()<.28?'fast':'grunt';const scale=1+s.elapsed/100;const stats={grunt:[26,65,13,9,1],fast:[19,110,10,7,1],tank:[85,43,20,15,3],boss:[1250,50,37,23,15]}[kind];const e={x:s.x+Math.cos(a)*dist,y:s.y+Math.sin(a)*dist,hp:stats[0]*scale,maxHp:stats[0]*scale,speed:stats[1]*(1+Math.min(.5,s.elapsed/600)),r:stats[2],damage:stats[3],xp:stats[4],kind,flash:0,orbitHit:0};s.enemies.push(e);return e;}
function hit(s,e,damage){if(e.hp<=0)return;e.hp-=damage;e.flash=.10;if(s.damageTexts.length<70)s.damageTexts.push({x:e.x,y:e.y-27,amount:Math.round(damage),life:.55,max:.55});if(e.hp<=0){s.kills++;s.credits+=e.kind==='boss'?15:e.kind==='tank'?2:1;s.gems.push({x:e.x,y:e.y,xp:e.xp});s.effects.push({x:e.x,y:e.y,life:.25,max:.25,r:e.r+12,color:'#f9edb1'});if(e.kind==='boss')s.effects.push({x:e.x,y:e.y,life:.7,max:.7,r:95,color:'#ffca77'});}}
function shoot(s){let target=null,best=Infinity;for(const e of s.enemies){const d=(e.x-s.x)**2+(e.y-s.y)**2;if(d<best){best=d;target=e;}}if(!target)return;const angle=Math.atan2(target.y-s.y,target.x-s.x),n=1+skillLevel(s,'multi');for(let i=0;i<n;i++){const a=angle+(i-(n-1)/2)*.16;s.bullets.push({x:s.x,y:s.y,vx:Math.cos(a)*650,vy:Math.sin(a)*650,life:1.55,damage:s.baseDamage*1.35**skillLevel(s,'power')});}}
export function step(s,dt,input={x:0,y:0}){if(s.mode!=='playing')return;dt=Math.max(0,Math.min(.05,dt));if(!dt)return;s.elapsed+=dt;s.hurt=Math.max(0,s.hurt-dt);const l=Math.hypot(input.x,input.y)||1,sp=s.baseSpeed*(1+.13*skillLevel(s,'speed'));s.walking=Math.hypot(input.x,input.y)>.05;if(Math.abs(input.x)>.05)s.face=Math.sign(input.x);s.x+=input.x/Math.max(1,l)*sp*dt;s.y+=input.y/Math.max(1,l)*sp*dt;
 s.spawn-=dt;if(s.spawn<=0){s.spawn=Math.max(.14,.64-s.elapsed*.003);if(s.enemies.length<260){spawnEnemy(s);if(s.elapsed<8&&s.random()<.5)spawnEnemy(s);if(s.elapsed>40&&s.random()<.35)spawnEnemy(s);}}
 if(s.elapsed>=s.bossAt){s.bossAt+=60;spawnEnemy(s,true);}
 s.shot-=dt;if(s.shot<=0){shoot(s);s.shot=.68*.78**skillLevel(s,'rapid');}
 const orbit=skillLevel(s,'orbit'),nova=skillLevel(s,'nova');s.nova-=dt;if(nova&&s.nova<=0){s.nova=Math.max(1.7,4.4-.35*nova);const r=100+nova*20;s.effects.push({x:s.x,y:s.y,life:.42,max:.42,r,color:'#b78cff'});for(const e of s.enemies)if(Math.hypot(e.x-s.x,e.y-s.y)<r+e.r)hit(s,e,22*nova);}
 for(const e of s.enemies){if(e.hp<=0)continue;e.flash=Math.max(0,e.flash-dt);e.orbitHit=Math.max(0,e.orbitHit-dt);const dx=s.x-e.x,dy=s.y-e.y,d=Math.hypot(dx,dy)||1;if(d>e.r+12){e.x+=dx/d*e.speed*dt;e.y+=dy/d*e.speed*dt;}else if(s.hurt<=0){s.hp=Math.max(0,s.hp-e.damage);s.hurt=.48;}if(orbit&&e.orbitHit<=0){for(let j=0;j<Math.min(5,orbit+1);j++){const a=s.elapsed*2.4+j*Math.PI*2/Math.min(5,orbit+1),ox=s.x+Math.cos(a)*72,oy=s.y+Math.sin(a)*72;if(Math.hypot(e.x-ox,e.y-oy)<e.r+13){hit(s,e,12+orbit*7);e.orbitHit=.35;break;}}}}
 for(let i=0;i<s.enemies.length;i++){const a=s.enemies[i];if(a.hp<=0)continue;for(let j=i+1;j<s.enemies.length;j++){const b=s.enemies[j];if(b.hp<=0)continue;const dx=b.x-a.x,dy=b.y-a.y,range=(a.r+b.r)*.83,d2=dx*dx+dy*dy;if(d2>0&&d2<range*range){const d=Math.sqrt(d2),push=Math.min((range-d)*.5,75*dt);a.x-=dx/d*push;a.y-=dy/d*push;b.x+=dx/d*push;b.y+=dy/d*push;}}}for(const b of s.bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.life<=0)continue;for(const e of s.enemies){if(e.hp>0&&Math.hypot(b.x-e.x,b.y-e.y)<e.r+5){hit(s,e,b.damage);b.life=0;break;}}}
 s.bullets=s.bullets.filter(b=>b.life>0);s.enemies=s.enemies.filter(e=>e.hp>0);const magnet=65+skillLevel(s,'magnet')*35;for(const g of s.gems){const dx=s.x-g.x,dy=s.y-g.y,d=Math.hypot(dx,dy);if(d<magnet){const move=Math.min(d,340*dt);if(d>0){g.x+=dx/d*move;g.y+=dy/d*move;}if(d<18+move){s.xp+=g.xp;g.xp=0;}}}s.gems=s.gems.filter(g=>g.xp>0);s.effects=s.effects.filter(e=>(e.life-=dt)>0);s.damageTexts=s.damageTexts.filter(e=>(e.life-=dt)>0);
 if(s.hp<=0){s.mode='dead';return;}if(s.elapsed>=180){s.mode='won';return;}levelUp(s);}
export function finishRun(s,p){if(s.finished||!['dead','won'].includes(s.mode))return 0;s.finished=true;const earned=Math.floor(s.credits/4)+(s.mode==='won'?30:0);p.credits+=earned;p.runs++;p.best=Math.max(p.best,Math.floor(s.elapsed));return earned;}
