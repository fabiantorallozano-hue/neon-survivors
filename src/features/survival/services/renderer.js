import { skillLevel } from './engine.js';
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
function legs(c,phase,coat,boot){for(const sign of [-1,1]){const k=Math.sin(phase+sign*Math.PI/2)*4;rect(c,sign*6-4,9+k,8,12,3,coat,'#253744',1.8);rect(c,sign*6-5,17+k,10,6,2,boot,'#253744',1.5);}}
function hero(c,s){const phase=s.elapsed*12,walking=s.walking?phase:0,face=s.face||1;c.save();c.translate(s.x,s.y);oval(c,0,14,18,8,'#2d3e4655');c.scale(face,1);const bob=s.walking?Math.sin(phase*2)*1.3:0;c.translate(0,bob);legs(c,walking,'#45576b','#344154');
 // Backpack, jacket, hands, head, helmet, visor and rifle.
 rect(c,-14,-7,14,23,5,'#576b63','#273c42',2.4);rect(c,-11,-5,22,25,6,'#395b83','#21364b',2.8);
 rect(c,-10,0,20,7,2,'#7ec2ce');rect(c,-10,10,20,5,2,'#263f57');rect(c,-3,10,6,5,1,'#f1cb73');
 rect(c,-18,-3,9,16,4,'#628eb0','#273a4d',2);circle(c,-14,10,4,'#e9b38e','#344451',1.5);
 rect(c,8,-2,9,15,4,'#628eb0','#273a4d',2);circle(c,13,9,4,'#e9b38e','#344451',1.5);
 rect(c,-13,-23,26,23,8,s.hurt>0?'#ffe1c1':'#edc39b','#283d4c',2.5);
 rect(c,-15,-27,30,15,8,'#dbe5e1','#334955',2.5);rect(c,-14,-17,28,7,2,'#91aeb8','#334955',2);
 rect(c,-10,-14,20,8,3,'#315269','#273e52',1.5);rect(c,-7,-13,14,3,1,'#89e5e9');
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
const tiles=new Map(),sprites=new Map(),gemSprites=new Map(),damageSprites=new Map();
function surface(w,h){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas;}
function map(c,l,t,r,b,theme=0){
 const size=256;
 for(let iy=Math.floor(t/size);iy<=Math.floor(b/size);iy++)for(let ix=Math.floor(l/size);ix<=Math.floor(r/size);ix++){
  const key=theme+':'+ix+':'+iy,x=ix*size,y=iy*size;let tile=tiles.get(key);
  if(!tile){tile=surface(size,size);const tc=tile.getContext('2d',{alpha:false});tc.translate(-x,-y);drawMapVector(tc,x,y,x+size-.001,y+size-.001);if(theme){tc.fillStyle=["#0000","#85634330","#557eaf38","#718c5438","#8e51623b"][theme];tc.fillRect(x,y,size,size);}tiles.set(key,tile);if(tiles.size>64)tiles.delete(tiles.keys().next().value);}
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
 const face=s.x>=e.x?1:-1,phase=s.elapsed*(fast?16:9)+e.x*.04,frame=Math.floor(((phase%TAU+TAU)%TAU)/TAU*8)%8,flash=!!e.flash,key=e.kind+':'+face+':'+frame+':'+Number(flash);
 let sprite=sprites.get(key);
 if(!sprite){
  const width=Math.ceil(48*scale),height=Math.ceil(72*scale),anchorY=Math.ceil(40*scale),quality=1.5;
  const canvas=surface(Math.ceil(width*quality),Math.ceil(height*quality));const sc=canvas.getContext('2d');sc.scale(quality,quality);sc.translate(width/2,anchorY);
  drawEnemyVector(sc,{x:0,y:0,kind:e.kind,flash:flash?1:0},{x:face,elapsed:frame*TAU/8/(fast?16:9)});
  sprite={canvas,width,height,anchorY};sprites.set(key,sprite);
 }
 c.drawImage(sprite.canvas,e.x-sprite.width/2,e.y-sprite.anchorY,sprite.width,sprite.height);
 if(big||e.hp<e.maxHp){const ww=big?64:26,y=e.y-33*scale;c.fillStyle='#394849';c.fillRect(e.x-ww/2,y,ww,5);c.fillStyle=big?'#e98b6f':'#e4ad68';c.fillRect(e.x-ww/2,y,ww*Math.max(0,e.hp/e.maxHp),5);}
}
export function drawArena(ctx,canvas,s){
 const w=canvas.width,h=canvas.height;if(!w||!h)return;const scale=Math.min(w/810,h/490),cx=w/2,cy=h/2;let cam=camera.get(s);if(!cam){cam={x:s.x,y:s.y};camera.set(s,cam);}cam.x+=(s.x-cam.x)*.13;cam.y+=(s.y-cam.y)*.13;
 const left=cam.x-w/2/scale,top=cam.y-h/2/scale,right=cam.x+w/2/scale,bottom=cam.y+h/2/scale;const visible=(x,y,pad=30)=>x>=left-pad&&x<=right+pad&&y>=top-pad&&y<=bottom+pad;ctx.save();ctx.translate(cx,cy);ctx.scale(scale,scale);ctx.translate(-cam.x,-cam.y);map(ctx,left,top,right,bottom,((s.stage||1)-1)%5);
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