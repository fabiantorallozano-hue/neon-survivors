(() => {
'use strict';
const KEY='neon-forge-save-v1';
const machines=[
{id:'spark',name:'Colector de chispas',icon:'⚡',desc:'Recoge energía residual.',base:15,growth:1.15,rate:.2,unlock:0},
{id:'drone',name:'Dron extractor',icon:'🛸',desc:'Extracción automatizada.',base:110,growth:1.15,rate:1.5,unlock:30},
{id:'reactor',name:'Reactor de plasma',icon:'🔮',desc:'Fusión en una cámara estable.',base:1100,growth:1.15,rate:12,unlock:450},
{id:'factory',name:'Fábrica de antimateria',icon:'🏭',desc:'Producción industrial cuántica.',base:12000,growth:1.15,rate:95,unlock:5500},
{id:'planet',name:'Cosechadora planetaria',icon:'🪐',desc:'Absorbe energía de planetas.',base:150000,growth:1.15,rate:800,unlock:70000},
{id:'star',name:'Forja estelar',icon:'🌟',desc:'Construye y alimenta estrellas.',base:2200000,growth:1.15,rate:6500,unlock:900000},
{id:'galaxy',name:'Tejedora de galaxias',icon:'🌌',desc:'Escala la producción al cosmos.',base:50000000,growth:1.15,rate:150000,unlock:15000000}
];
const upgrades=[
{id:'tap1',name:'Pulso reforzado',icon:'👆',desc:'Duplica la energía de los clics.',cost:50,req:15,type:'click',factor:2},
{id:'spark2',name:'Bobinas mejoradas',icon:'🧲',desc:'Colectores de chispas ×2.',cost:350,req:150,type:'machine',target:'spark',factor:2},
{id:'tap2',name:'Contacto resonante',icon:'💫',desc:'Clics 3 veces más fuertes.',cost:1700,req:600,type:'click',factor:3},
{id:'drone2',name:'Drones sincronizados',icon:'📡',desc:'Drones extractores ×2.',cost:4500,req:1600,type:'machine',target:'drone',factor:2},
{id:'all1',name:'Red energética',icon:'🔗',desc:'Toda producción automática ×2.',cost:20000,req:7000,type:'auto',factor:2},
{id:'reactor2',name:'Cámara supercrítica',icon:'🧪',desc:'Reactores de plasma ×3.',cost:95000,req:35000,type:'machine',target:'reactor',factor:3},
{id:'all2',name:'Singularidad controlada',icon:'🌀',desc:'Toda producción automática ×3.',cost:900000,req:300000,type:'auto',factor:3},
{id:'click3',name:'Pulso cuántico',icon:'✨',desc:'Clics 10 veces más fuertes.',cost:4500000,req:1000000,type:'click',factor:10},
{id:'all3',name:'Red de universos',icon:'🌠',desc:'Toda producción automática ×5.',cost:200000000,req:40000000,type:'auto',factor:5}
];
const milestones=[
{goal:100,text:'Produce 100 de energía'},
{goal:1000,text:'Produce 1 K de energía'},
{goal:10000,text:'Produce 10 K de energía'},
{goal:100000,text:'Alcanza tu primera estrella'},
{goal:1000000,text:'Produce 1 M de energía'},
{goal:100000000,text:'Produce 100 M de energía'}
];
const fresh=()=>({energy:0,total:0,runTotal:0,stars:0,ascensions:0,machines:{},upgrades:[],last:Date.now(),sound:false});
let state=fresh(),tab='machines',buyMode='1',lastRender=0,dirty=true;
const $=id=>document.getElementById(id);
const fmt=n=>{if(!Number.isFinite(n))return '∞';if(n<1000)return n<10?n.toFixed(n%1?1:0):Math.floor(n).toLocaleString('es-ES');const suffix=['K','M','B','T','Qa','Qi','Sx','Sp','Oc','No'];const tier=Math.floor(Math.log10(Math.max(1,n))/3);if(tier>suffix.length)return n.toExponential(2);return (n/Math.pow(1000,tier)).toFixed(n/Math.pow(1000,tier)<10?2:1).replace(/\.0+$/,'').replace(/(\.\d*[1-9])0+$/,'$1')+' '+suffix[tier-1]};
const count=id=>state.machines[id]||0;
const starMult=()=>1+state.stars*.1;
const clickValue=()=>upgrades.filter(u=>state.upgrades.includes(u.id)&&u.type==='click').reduce((n,u)=>n*u.factor,1)*starMult();
const rate=()=>machines.reduce((sum,m)=>sum+m.rate*count(m.id)*upgrades.filter(u=>state.upgrades.includes(u.id)&&(u.type==='auto'||u.type==='machine'&&u.target===m.id)).reduce((n,u)=>n*u.factor,1),0)*starMult();
function machineCost(m,n=1){let price=0,owned=count(m.id);for(let i=0;i<n;i++){price+=Math.ceil(m.base*Math.pow(m.growth,owned+i));if(!Number.isFinite(price))return Infinity;}return price;}
function affordableCount(m){let owned=count(m.id),money=state.energy,total=0;for(let i=0;i<10000;i++){const price=Math.ceil(m.base*Math.pow(m.growth,owned+i));if(!Number.isFinite(price)||total+price>money+1e-8)break;total+=price;}return Math.max(0,Math.floor(Math.log(1+money*(m.growth-1)/m.base/Math.pow(m.growth,owned))/Math.log(m.growth))||0);}
function priceFor(m){const qty=buyMode==='max'?Math.min(10000,affordableCount(m)):Number(buyMode);return {qty,cost:qty?machineCost(m,qty):m.base*Math.pow(m.growth,count(m.id))};}
function toast(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2300);}
function store(){state.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(state));$('saveStatus').textContent='Partida guardada ✓';}catch{$('saveStatus').textContent='Guardado no disponible';}}
function load(){try{const raw=localStorage.getItem(KEY);if(raw){const old=JSON.parse(raw);if(old&&typeof old==='object'&&Number.isFinite(old.energy)&&Number.isFinite(old.total)){state={...fresh(),...old,machines:old.machines||{},upgrades:Array.isArray(old.upgrades)?old.upgrades:[]};state.stars=Math.max(0,Math.min(1e12,Number(state.stars)||0));state.energy=Math.max(0,state.energy);state.total=Math.max(0,state.total);state.runTotal=Math.max(0,Number(state.runTotal)||0);const seconds=Math.min(8*3600,Math.max(0,(Date.now()-(Number(old.last)||Date.now()))/1000));const earned=rate()*seconds;if(earned>=1){gain(earned);toast('Mientras estabas fuera has generado '+fmt(earned)+' ⚡');}}}}catch{state=fresh();}}
function gain(n){if(!Number.isFinite(n)||n<=0)return;state.energy+=n;state.total+=n;state.runTotal+=n;dirty=true;}
function clickCore(event){gain(clickValue());const p=document.createElement('span');p.className='particle';p.textContent='+'+fmt(clickValue());const rect=$('particles').getBoundingClientRect();const x=event&&event.clientX?event.clientX-rect.left:rect.width/2;const y=event&&event.clientY?event.clientY-rect.top:rect.height/2;p.style.left=Math.max(20,Math.min(rect.width-75,x))+'px';p.style.top=Math.max(20,Math.min(rect.height-30,y))+'px';$('particles').appendChild(p);setTimeout(()=>p.remove(),950);const core=$('core');core.classList.remove('pulse');void core.offsetWidth;core.classList.add('pulse');setTimeout(()=>core.classList.remove('pulse'),100);if(state.sound)beep();}
let audio=null;function beep(){try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();const osc=audio.createOscillator(),vol=audio.createGain();osc.type='sine';osc.frequency.setValueAtTime(420,audio.currentTime);osc.frequency.exponentialRampToValueAtTime(650,audio.currentTime+.09);vol.gain.setValueAtTime(.055,audio.currentTime);vol.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.1);osc.connect(vol);vol.connect(audio.destination);osc.start();osc.stop(audio.currentTime+.1)}catch{}}
function buyMachine(id){const m=machines.find(m=>m.id===id);if(!m)return;const {qty,cost}=priceFor(m);if(!qty||state.energy+1e-7<cost)return;state.energy=Math.max(0,state.energy-cost);state.machines[id]=count(id)+qty;dirty=true;renderShop();render();store();}
function buyUpgrade(id){const u=upgrades.find(u=>u.id===id);if(!u||state.upgrades.includes(id)||state.energy<u.cost||state.total<u.req)return;state.energy-=u.cost;state.upgrades.push(id);dirty=true;renderShop();render();store();toast(u.name+' desbloqueada');}
const prestigeThreshold=100000;
const reward=()=>Math.floor(Math.sqrt(state.runTotal/prestigeThreshold));
function prestige(){const r=reward();if(r<=0)return;if(!confirm('¿Renacer y ganar '+r+' estrellas? Se reiniciarán las máquinas y mejoras, pero conservarás las estrellas obtenidas.'))return;const oldStars=state.stars;const ascensions=state.ascensions;const sound=state.sound;state={...fresh(),stars:oldStars+r,ascensions:ascensions+1,sound};dirty=true;renderShop();render();store();toast('¡Renacimiento estelar! +'+r+' ✦');}
function renderShop(){const container=$('shopItems');container.replaceChildren();if(tab==='machines'){for(const m of machines){if(state.total<m.unlock)continue;const {qty,cost}=priceFor(m);const el=document.createElement('button');el.className='item';el.disabled=!qty||state.energy+1e-7<cost;el.innerHTML='<span class="item-icon">'+m.icon+'</span><span class="item-main"><span class="item-name">'+m.name+'</span><div class="item-desc">'+m.desc+' · +'+fmt(m.rate*starMult())+'/s base</div><div class="item-price">⚡ '+fmt(cost)+(buyMode==='max'?' · ×'+qty:'')+'</div></span><span class="item-count">'+count(m.id)+'</span>';el.addEventListener('click',()=>buyMachine(m.id));container.appendChild(el);}if(!container.children.length)container.innerHTML='<div class="empty">Pulsa el núcleo para comenzar.</div>';}else{const visible=upgrades.filter(u=>!state.upgrades.includes(u.id)&&state.total>=u.req);if(!visible.length)container.innerHTML='<div class="empty">Sigue produciendo energía para descubrir mejoras nuevas.</div>';for(const u of visible){const el=document.createElement('button');el.className='item';el.disabled=state.energy<u.cost;el.innerHTML='<span class="item-icon">'+u.icon+'</span><span class="item-main"><span class="item-name">'+u.name+'</span><div class="item-desc">'+u.desc+'</div><div class="item-price">⚡ '+fmt(u.cost)+'</div></span>';el.addEventListener('click',()=>buyUpgrade(u.id));container.appendChild(el);}}}
function render(){if(!dirty)return;dirty=false;$('energy').textContent=fmt(state.energy);$('rate').textContent='+'+fmt(rate())+' /s';$('clickRate').textContent='+'+fmt(clickValue())+' por clic';$('total').textContent=fmt(state.total);$('multiplier').textContent='×'+starMult().toFixed(1);$('stars').textContent='✦ '+fmt(state.stars);const r=reward();$('prestigeReward').textContent='✦ '+r;$('prestigeProgress').style.width=Math.min(100,state.runTotal/prestigeThreshold*100)+'%';$('prestigeHint').textContent=r?'Puedes obtener '+r+' estrellas':'Necesitas '+fmt(prestigeThreshold-state.runTotal)+' más de energía';$('prestigeBtn').disabled=r===0;const done=milestones.filter(m=>state.total>=m.goal).length;$('milestonesCount').textContent=done+'/'+milestones.length;$('milestones').innerHTML=milestones.map(m=>'<div class="milestone '+(state.total>=m.goal?'done':'')+'"><span class="check">'+(state.total>=m.goal?'✓':'○')+'</span><span>'+m.text+'</span></div>').join('');}
load();
$('core').addEventListener('click',clickCore);
$('prestigeBtn').addEventListener('click',prestige);
$('soundBtn').addEventListener('click',()=>{state.sound=!state.sound;$('soundBtn').textContent=state.sound?'♫':'♩';store();});
$('soundBtn').textContent=state.sound?'♫':'♩';
$('resetBtn').addEventListener('click',()=>{if(confirm('¿Borrar todo tu progreso de NEON FORGE? Esta acción no se puede deshacer.')){state=fresh();renderShop();dirty=true;render();store();toast('Nueva partida iniciada');}});
document.querySelectorAll('.tab').forEach(el=>el.addEventListener('click',()=>{tab=el.dataset.tab;document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t===el));renderShop();}));
document.querySelectorAll('[data-buy]').forEach(el=>el.addEventListener('click',()=>{buyMode=el.dataset.buy;document.querySelectorAll('[data-buy]').forEach(t=>t.classList.toggle('active',t===el));renderShop();}));
let previous=performance.now();function loop(time){const delta=Math.min(.25,Math.max(0,(time-previous)/1000));previous=time;gain(rate()*delta);if(time-lastRender>160){render();renderShop();lastRender=time;}requestAnimationFrame(loop);}render();renderShop();requestAnimationFrame(loop);setInterval(store,5000);document.addEventListener('visibilitychange',()=>{if(document.hidden)store();else{const seconds=Math.min(8*3600,Math.max(0,(Date.now()-state.last)/1000));if(seconds>2){const earned=rate()*seconds;gain(earned);if(earned>1)toast('Producción en ausencia: +'+fmt(earned));}previous=performance.now();}});window.addEventListener('beforeunload',store);
})();