import { skillLevel, stageInfo } from './engine.js';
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
export function drawArena(ctx,canvas,s){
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