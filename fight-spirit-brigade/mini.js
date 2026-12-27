/* Minigame dari prototipe Rusuh Bareng, dipakai sebagai latihan, jaga lahan, dan adu joget bos.
   Mini.play({ids:[...], n:1|2, sp:1}, skor => ...)  skor = 0-100, atau null kalau keluar. */
(()=>{
const $=i=>document.getElementById(i),INK='#2a1140',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),{sin,cos,PI,min,max,round,floor,abs}=Math;
const rngOf=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- suara ---------- */
let AC=null,sound=true;
function beep(f,d=.1,type='square',to=f,vol=.07){
  if(!sound)return;
  try{AC??=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
    const o=AC.createOscillator(),a=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(max(30,to),t+d);
    a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(AC.destination);o.start(t);o.stop(t+d)}catch{}
}
const good=()=>beep(620,.14,'triangle',1100,.12),bad=()=>beep(210,.3,'sawtooth',70,.08),boom=()=>beep(130,.6,'sawtooth',30,.16);

/* ---------- alat gambar ---------- */
let g;
const P=(fill,fn,lw=5)=>{g.beginPath();fn();if(fill){g.fillStyle=fill;g.fill()}if(lw){g.lineWidth=lw;g.strokeStyle=INK;g.lineJoin=g.lineCap='round';g.stroke()}};
const C=(x,y,r,f,lw=5)=>P(f,()=>g.arc(x,y,r,0,7),lw);
const E=(x,y,a,b,f,lw=5,rot=0)=>P(f,()=>g.ellipse(x,y,a,b,rot,0,7),lw);
const R=(x,y,w,h,r,f,lw=5)=>P(f,()=>g.roundRect(x,y,w,h,r),lw);
const L=(pts,lw=5,f=null)=>P(f,()=>pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p)),lw);
const at=(x,y,s,rot,fn,sy=s)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(s,sy);fn();g.restore()};
function T(s,x,y,size,fill='#fff',al='center'){g.font=`800 ${size*1.12}px "Baloo 2","Arial Black",sans-serif`;g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*.24;g.strokeStyle=INK;g.strokeText(s,x,y);g.fillStyle=fill;g.fillText(s,x,y)}
const fill=(b,c)=>{g.fillStyle=c;g.fillRect(b.l-60,b.t-60,b.r-b.l+120,b.b-b.t+120)};
const floorAt=(b,y,c)=>{g.fillStyle=c;g.fillRect(b.l-60,y,b.r-b.l+120,b.b-y+60);L([[b.l-60,y],[b.r+60,y]])};

function uyo(x,y,s,o={}){at(x,y,s*(o.flip?-1:1),o.rot||0,()=>{
  const c=o.c||'#ff8a3c',st=o.step||0,m=o.mouth??.6;
  L([[-18,46],[-20+sin(st)*12,66],[-32+sin(st)*12,67]],8);L([[16,46],[18-sin(st)*12,66],[31-sin(st)*12,67]],8);
  const a=o.arms||0;L([[-42,8],[-64,22-a*48],[-70,16-a*62]],8);L([[42,8],[64,22-a*48],[70,16-a*62]],8);
  P(c,()=>{g.moveTo(-30,-42);g.bezierCurveTo(-60,-20,-58,48,-22,52);g.bezierCurveTo(-4,58,8,50,24,53);g.bezierCurveTo(62,50,52,-14,32,-42);g.bezierCurveTo(14,-56,-14,-54,-30,-42)});
  E(6,30,22,14,'#fff5',0);
  C(-15,-14,17,'#fff');C(19,-17,11,'#fff');const lx=o.look||0;C(-13+lx*7,-12,6,INK,0);C(20+lx*4,-16,4.5,INK,0);
  L([[-32,-34],[-8,-31+m*3],[30,-36]],7);
  P('#7a1238',()=>g.ellipse(4,13,17,3+m*13,0,0,7));if(m>.25)R(-3,12-m*13,10,9,2,'#fff',3);
  g.translate(0,17);P('#fff8e1',()=>{g.moveTo(-34,-58);g.quadraticCurveTo(-30,-86,0,-86);g.quadraticCurveTo(30,-86,34,-58);g.closePath()});
  L([[-24,-68],[24,-68]],4);R(-11,-94,22,9,3,'#ff4d8d',4);
  if(o.sweat){E(56,-50,5,9,'#8fdcff',3);E(-60,-42,4,8,'#8fdcff',3)}
},s)}
function nenek(x,y,s,o={}){at(x,y,s,o.rot||0,()=>{
  P('#b46cf0',()=>{g.moveTo(-16,4);g.lineTo(-34,58);g.lineTo(34,58);g.lineTo(16,4);g.closePath()});
  const a=o.arms?-34:16;L([[-18,18],[-42,18+a]],8);L([[18,18],[42,18+a]],8);
  C(0,-44,13,'#d9d6e6');P('#d9d6e6',()=>g.ellipse(0,-20,30,26,0,0,7));E(0,-12,24,22,'#ffd2a8');
  C(-10,-14,9,'#fff',4);C(11,-14,9,'#fff',4);C(-9,-13,3,INK,0);C(12,-13,3,INK,0);
  P('#7a1238',()=>g.ellipse(0,3,7,o.arms?6:2.5,0,0,7),3);
  if(o.cake){R(-26,28,52,20,5,'#ff9cc4');L([[0,28],[0,16]],4);C(0,13,4,'#ffcf1f',3)}
})}
function sandal(x,y,s,rot=0){at(x,y,s,rot,()=>{E(0,0,34,14,'#19b8a6');E(0,-3,30,10,'#8ff0e2',0);L([[18,-3],[-4,-14],[-12,4]],6);L([[18,-3],[4,8],[-10,6]],6)})}
function ayam(x,y,s,o={}){at(x,y,s*(o.look?-1:1),0,()=>{
  L([[-8,38],[-8,56],[-18,58]],5);L([[12,38],[12,56],[2,58]],5);
  P('#e8452c',()=>{g.moveTo(-40,0);g.quadraticCurveTo(-74,-40,-52,-46);g.quadraticCurveTo(-36,-44,-28,-14)});
  E(0,8,46,34,'#fff');E(-6,10,22,14,'#ffe3b0');C(34,-30,22,'#fff');
  P('#e8452c',()=>{g.moveTo(20,-50);g.lineTo(24,-66);g.lineTo(33,-54);g.lineTo(42,-66);g.lineTo(46,-48);g.closePath()});
  P('#ffb01f',()=>{g.moveTo(54,-34);g.lineTo(74,-27);g.lineTo(54,-20);g.closePath()});
  C(40,-34,o.look?8:5,'#fff',3);C(42,-34,3,INK,0);if(o.look)L([[28,-46],[48,-42]],5);
},s)}
function kucing(x,y,s,o={}){at(x,y,s,0,()=>{
  P('#6f7bd8',()=>{g.moveTo(-34,60);g.quadraticCurveTo(-40,10,0,8);g.quadraticCurveTo(40,10,34,60);g.closePath()});
  P('#6f7bd8',()=>{g.moveTo(-36,-24);g.lineTo(-34,-50);g.lineTo(-14,-36);g.lineTo(14,-36);g.lineTo(34,-50);g.lineTo(36,-24);g.bezierCurveTo(48,26,-48,26,-36,-24)});
  E(-14,-10,8,o.sad?3:9,'#fff',4);E(14,-10,8,o.sad?3:9,'#fff',4);C(-14+(o.look||0)*4,-9,3.5,INK,0);C(14+(o.look||0)*4,-9,3.5,INK,0);
  P('#ff9cc4',()=>{g.moveTo(-5,1);g.lineTo(5,1);g.lineTo(0,6);g.closePath()},3);L([[-44,0],[-24,3]],3);L([[44,0],[24,3]],3);
})}
function monyet(x,y,s,o={}){at(x,y,s,o.rot||0,()=>{
  C(-38,-2,14,'#b0693a');C(38,-2,14,'#b0693a');C(0,0,36,'#b0693a');P('#ffd2a8',()=>g.ellipse(0,8,27,22,0,0,7),4);
  C(-11,-4,9,'#fff',4);C(12,-5,7,'#fff',4);C(-10,-3,3.5,INK,0);C(12,-4,3,INK,0);
  P('#7a1238',()=>g.ellipse(0,17,13,7,0,0,7),4);L([[-6,-34],[0,-48],[6,-34]],5);
})}
function durian(x,y,s,o={}){at(x,y,s,o.rot||0,()=>{
  const n=18;P(o.c||'#a6c531',()=>{for(let i=0;i<=n*2;i++){const a=i/n*PI,r=i%2?44:62;g.lineTo(cos(a)*r,sin(a)*r*.92)}});
  L([[0,-52],[4,-74]],9);C(4,-76,5,'#8a5a2b',4);
  C(-13,-4,10,'#fff',4);C(14,-4,8,'#fff',4);C(-12,-3,4,INK,0);C(14,-3,3.5,INK,0);P('#7a1238',()=>g.ellipse(0,20,12,4+(o.panic||0)*9,0,0,7),4);
})}
function botol(x,y,s,rot,fn){at(x,y,s,rot,()=>{
  R(-13,-92,26,44,6,'#5b2416');R(-16,-104,32,18,6,'#e8452c');P('#5b2416',()=>{g.moveTo(-13,-52);g.quadraticCurveTo(-36,-40,-36,-14);g.lineTo(-36,70);g.quadraticCurveTo(-36,82,-24,82);g.lineTo(24,82);g.quadraticCurveTo(36,82,36,70);g.lineTo(36,-14);g.quadraticCurveTo(36,-40,13,-52)});
  R(-36,-2,72,46,3,'#ffcf1f');C(-8,18,6,'#fff',3);C(10,18,5,'#fff',3);C(-7,19,2,INK,0);C(10,19,2,INK,0);L([[-8,32],[10,32]],4);fn?.()})}
const cloud=(x,y,s,c='#fff')=>{at(x,y,s,0,()=>{P(c,()=>{g.arc(-24,0,18,PI/2,PI*1.5);g.arc(-2,-14,22,PI,0);g.arc(26,0,17,-PI/2,PI/2);g.closePath()},4)})};
const COL=['#ff8a3c','#3fc7e8'];

/* ---------- minigame ----------
   make(p, rnd, sp) -> {press,up,step,draw,score,left,done}. Angka penyetelan ada di awal tiap game. */
const GAMES=[
{id:'kecap',n:'Roket Kecap',cmd:'KOCOK!',how:'Gebuk dua-duanya secepatnya',lab:['Kocok','Kocok'],
 make(){const DUR=6,TARGET=48;let t=DUR,n=0,j=0,fly=0;return{
  press(){if(t>0){n++;j=1;beep(180+n*9,.05)}},up(){},
  get left(){return t/DUR},get done(){return fly>3},score:()=>min(100,round(n/TARGET*100)),
  step(dt){j=max(0,j-dt*7);if(t>0){t-=dt;if(t<=0){t=0;beep(120,1.6,'sawtooth',900,.1)}}else fly+=dt},
  draw(b,tm){const s=this.score();
   if(t>0){fill(b,'#ff9a4a');floorAt(b,330,'#d9523a');for(let i=0;i<4;i++)R(24+i*96,36,70,56,8,'#ffd9a0');
    const r=sin(tm*60)*.16*j;botol(200,250-j*14,1,r,()=>nenek(0,-160,.95,{arms:j>.2}));
    const k=min(1,n/TARGET);R(338,120,26,200,13,'#fff');R(338,320-200*k,26,max(26,200*k),13,'#ff4d8d');T(n,351,96,30)}
   else{const u=min(1,fly/2.2),h=s*(1-(1-u)**2)/100;
    const sky=['#ff9a4a','#ff6f91','#7b4bd1','#24135c'];fill(b,sky[min(3,floor(h*3.99))]);
    for(let i=0;i<7;i++){const y=((i*97+h*2600)%700)-120;h<.62?cloud((i*131)%420,y,1):C((i*131)%420,y,4,'#fff',0)}
    if(h>.7)C(200,60+(1-h)*-900,64,'#fff3b8');
    const y=230-40*sin(u*PI);P('#ffcf1f',()=>{g.moveTo(180,y+78);g.lineTo(200,y+130+sin(tm*50)*16);g.lineTo(220,y+78)});
    botol(200,y,.8,sin(tm*9)*.06,()=>nenek(0,-160,.95,{arms:1}));
    T(round(h*384)+' ribu km',200,360,34,'#ffcf1f');if(u>=1)T(s>=100?'SAMPAI BULAN!':s>55?'NENEK TERBANG!':'NENEK KECEWA',200,40,32)}
  }}}},
{id:'sandal',n:'Lempar Sandal',cmd:'LARI, LALU LEMPAR!',how:'Tekan bergantian, lalu tahan dan lepas di 45°',lab:['Kaki kiri','Kaki kanan'],
 make(p){const RUN=5,AIM=3.4;let ph=0,t=RUN,v=0,last=-1,ang=0,hold=false,f=0,d=0,st=0;
  const go=()=>{if(ph!==1)return;ph=2;d=v*v*sin(2*ang)+2;beep(300,.9,'sine',900,.1)};return{
  press(k){if(ph===0){if(k!==last){v=min(10,v+.95);last=k;beep(150+v*20,.05,'triangle')}else v=max(0,v-.4)}else if(ph===1&&!hold&&t<AIM-.35){hold=true;ang=0}},
  up(){if(hold){hold=false;if(ang<.2)ang=0;else go()}},
  get left(){return ph?ph===1?t/AIM:0:t/RUN},get done(){return f>3.3},score:()=>ph<2?0:min(100,round(d*1.45)),
  step(dt){st+=dt*v*3;if(ph===0){v=max(0,v-v*dt*.95);t-=dt;if(t<=0){ph=1;t=AIM;beep(900,.12)}}
   else if(ph===1){t-=dt;if(hold)ang=min(1.5,ang+dt*.95);if(t<=0){if(ang<.05)ang=.12;hold=false;go()}}else f+=dt},
  draw(b,tm){fill(b,'#7fdcf5');const u=min(1,f/2),X=d*u*15,Y=d*Math.tan(min(ang,1.35))*u*(1-u)*15,cam=ph===2?X:0,cy=max(0,Y-190);
   for(let i=-1;i<6;i++)cloud(((i*120-cam*.3)%720+720)%720-60,70+(i%2)*40+cy*.4,.9);
   g.save();g.translate(0,cy);floorAt({...b,t:0},300,'#7ac74f');
   const off=ph===0?-(st*14)%60:-cam%60;for(let i=-3;i<14;i++)L([[i*60+off,318],[i*60+off-14,340]],5);
   if(ph===2)for(let m=0;m<=150;m+=10){const x=110+m*15-cam;if(x>b.l-40&&x<b.r+40){L([[x,300],[x,274]],5);T(m,x,258,20)}}
   if(110-cam>b.l-90)uyo(110-cam,238,.9,{c:COL[p],step:ph?0:st*3,arms:ph===2?1:ph?.6:.1,look:1,sweat:v>5,mouth:ph===2?1:.5});
   if(ph===2)sandal(110,285-Y,.9,u<1?f*12:.1);
   else{const sx=176,sy=238;if(ph===1){const a=hold?ang:0;L([[sx,sy],[sx+cos(a)*110,sy-sin(a)*110]],7);g.setLineDash([4,12]);L([[sx,sy],[sx+92,sy-92]],4);g.setLineDash([])}sandal(sx,sy,.8,-ang)}
   g.restore();
   if(ph===0){R(60,360,280,22,11,'#fff');R(60,360,max(22,280*v/10),22,11,'#ff4d8d');T('Gantian kiri, kanan!',200,40,26)}
   if(ph===1)T(hold?round(ang*57.3)+'°  LEPAS!':'TAHAN TOMBOL!',200,40,32,'#ffcf1f');
   if(ph===2)T((d*u).toFixed(1)+' m',200,u<1?40:180,u<1?34:60,'#ffcf1f')}
 }}},
{id:'ayam',n:'Intip Ayam',cmd:'JANGAN KETAHUAN!',how:'Tahan untuk jalan. Ayam menoleh? LEPAS!',lab:['Jalan','Jalan'],
 make(p,rnd,sp){const DUR=16,WALK=.155;let t=DUR,x=0,s='away',c=1.4,stun=0,st=0,win=0,caught=0,out=0,lk=0;return{
  press(){},up(){},get left(){return t/DUR},get done(){return out>1.5},score:()=>win?100:round(clamp(x,0,1)*90),
  step(dt,h){if(win||t<=0){out+=dt;return}t-=dt;const e=dt*sp;stun=max(0,stun-dt);c-=e;lk+=dt;
   if(c<=0){if(s==='away'){s='warn';c=.5;beep(700,.06,'square',900)}else if(s==='warn'){s='look';c=.8+rnd()*.7;lk=0;beep(420,.2,'sawtooth',800)}else{s='away';c=.7+rnd()*1.7}}
   const mv=(h[0]||h[1])&&!stun;if(mv){x+=WALK*dt;st+=dt*13;if(s==='look'&&lk>.16){x=max(0,x-.34);stun=1.1;caught++;bad()}}
   if(x>=1){win=1;good()}if(t<=0){t=0;bad()}},
  draw(b,tm){fill(b,'#25406b');C(320,60,30,'#fff3b8');for(let i=0;i<9;i++)C(20+i*47,30+(i*53)%90,2.5,'#fff',0);
   floorAt(b,300,'#4f8f4a');for(let i=0;i<9;i++)R(-40+i*60,210,16,90,6,'#a8703e',4);L([[-60,240],[460,240]],9);
   const ax=306;E(ax-6,306,58,14,'#ffcf1f');C(ax-20,296,11,'#fff',4);C(ax+6,297,11,'#fff',4);
   ayam(ax,248,.95,{look:s==='look'});if(s==='warn')T('?',ax+10,140,58,'#ffcf1f');if(s==='look')T('!',ax-10,140,66,'#ff4d8d');
   uyo(52+x*176,248,.85,{c:COL[p],step:st,look:1,mouth:stun?1:.15,arms:stun?1:win?1:.35,sweat:stun||s==='look',rot:stun?sin(tm*30)*.12:0});
   if(stun)T('KETAHUAN!',200,60,42,'#ff4d8d');if(win)T('DAPAT TELURNYA!',200,60,36,'#ffcf1f');if(!win&&t<=0)T('KESIANGAN!',200,60,40)}
 }}},
{id:'es',n:'Menara Es Krim',cmd:'TANGKAP!',how:'Geser kucing. Awas cabai!',lab:['◀ Kiri','Kanan ▶'],
 make(p,rnd,sp){const DUR=18,GOAL=10,FL=['#ff9cc4','#8ff0e2','#fff3b8','#c9a0ff','#ffb27a'];let t=DUR,x=200,v=0,n=[],dr=[],c=.3,out=0,sad=0;return{
  press(){},up(){},get left(){return t/DUR},get done(){return out>1.4},score:()=>min(100,n.length*10),
  step(dt,h){if(t<=0||n.length>=GOAL){out+=dt;return}t-=dt;sad=max(0,sad-dt);v+=((h[1]-h[0])*350-v)*min(1,dt*14);x=clamp(x+v*dt,36,364);
   c-=dt*sp;if(c<=0){c=.72;const hot=rnd()<.24;dr.push({x:40+rnd()*320,y:-40,hot,f:floor(rnd()*5)})}
   const top=290-n.length*21;for(const d of dr){const y0=d.y;d.y+=(175+(DUR-t)*4)*sp*dt;if(!d.hit&&y0<=top&&d.y>=top-10&&abs(d.x-x)<(d.hot?34:44)){d.hit=1;
     if(d.hot){n.length=max(0,n.length-2);sad=.9;bad()}else{n.push({f:d.f,o:clamp((d.x-x)*.25,-9,9)});good();if(n.length>=GOAL)beep(500,.5,'triangle',1500,.12)}}}
   dr=dr.filter(d=>!d.hit&&d.y<460);if(t<=0)t=0},
  draw(b,tm){fill(b,'#ff8fb8');for(let i=0;i<6;i++)for(let j=0;j<6;j++)C(i*84-10+(j%2)*42,j*76+10,9,'#ffb3d0',0);floorAt(b,362,'#fff3d6');
   const lean=-v/350;kucing(x,322,.72,{sad:sad>0,look:v/200});
   n.forEach((q,i)=>{const w=lean*(i+1)*(i+1)*.35;C(x+q.o+w,284-i*21,19,FL[q.f],4);E(x+q.o+w-6,278-i*21,5,3,'#fff9',0)});
   for(const d of dr)if(d.hot)at(d.x,d.y,1,sin(d.y*.03)*.5,()=>{P('#e8262c',()=>{g.moveTo(-8,-18);g.quadraticCurveTo(18,-6,4,26);g.quadraticCurveTo(-14,8,-8,-18)},4);L([[-4,-18],[2,-28]],5)});else C(d.x,d.y,19,FL[d.f],4);
   T(n.length+'/'+GOAL,b.l+50,30,30);if(sad>0)T('PEDAAAS!',200,90,44,'#ffcf1f');if(n.length>=GOAL)T('MENARA JADI!',200,60,40,'#ffcf1f');else if(t<=0)T('HABIS!',200,90,48)}
 }}},
{id:'jendela',n:'Awas Monyet',cmd:'BANTING JENDELA!',how:'Banting ke monyet. Jangan ke nenek!',lab:['Kiri','Kanan'],
 make(p,rnd,sp){const DUR=18;let t=DUR,ok=0,all=0,miss=0,out=0,msg='',mt=0;const W=[0,1].map(i=>({q:null,c:.3+i*.6,shut:0,jam:0,x:104+i*192}));
  const res=(gd,m)=>{all++;if(gd){ok++;good()}else bad();msg=m;mt=.6};return{
  press(k){const w=W[k];if(t<=0||w.shut>0||w.jam>0)return;w.shut=.32;beep(110,.1,'square',60,.12);
   if(w.q&&w.q.e>.12){const n=w.q.nek;w.q=null;w.c=.35+rnd()*.5;res(!n,n?'MAAF NEK!':'BRAK!')}else{w.jam=1;miss++;beep(90,.15)}},up(){},
  get left(){return t/DUR},get done(){return out>1.4},score:()=>all?max(0,round(ok/max(all,8)*100)-miss*5):0,
  step(dt){if(t<=0){out+=dt;return}t-=dt;mt-=dt;const life=(1.45-(1-t/DUR)*.6)/sp;
   for(const w of W){w.shut=max(0,w.shut-dt);w.jam=max(0,w.jam-dt);if(w.q){w.q.e+=dt/life;if(w.q.e>=1){const n=w.q.nek;w.q=null;w.c=.4+rnd()*.6;res(n,n?'DAPAT KUE!':'KEMASUKAN!')}}else{w.c-=dt*sp;if(w.c<=0)w.q={e:0,nek:rnd()<.25}}}
   if(t<=0)t=0},
  draw(b,tm){fill(b,'#19b8a6');for(let i=-3;i<12;i++){g.fillStyle='#14a595';g.fillRect(i*56,b.t-60,24,900)}floorAt(b,346,'#8a5a2b');
   for(const w of W){g.save();g.translate(w.x,190);if(w.jam&&!w.shut)g.translate(sin(tm*60)*3,0);R(-80,-112,160,226,8,'#fff');R(-66,-98,132,198,4,'#8fd8ff');
    g.save();g.beginPath();g.rect(-64,-96,128,194);g.clip();cloud(20,-60,.8);
    if(w.q){const e=w.q.e,y=100-min(1,e*2.6)*78,s=1.05+e*.45;w.q.nek?nenek(0,y,s*.9,{cake:1}):monyet(sin(e*20)*5,y,s)}
    g.restore();if(w.shut>0||w.jam>.05){R(-66,-98,132,198,4,'#d98b4a');L([[-66,0],[66,0]]);L([[0,-98],[0,100]]);if(w.jam&&!w.shut)T('MACET',0,0,30)}
    R(-90,100,180,18,6,'#fff');g.restore()}
   if(mt>0)T(msg,200,30,40,'#ffcf1f');if(t<=0)T('SELESAI!',200,190,54,'#ffcf1f')}
 }}},
{id:'durian',n:'Oper Durian',cmd:'POMPA, LALU OPER!',how:'Pompa 1 sampai 3 kali, lalu oper. Jangan meledak!',lab:['Pompa','Oper'],
 make(p,rnd,sp,sh,two){
  if(!sh.d)sh.d={who:rnd()<.5?0:1,n:0,cap:0,lim:6+floor(rnd()*7),hit:[0,0],wait:0,idle:0,bot:1,out:0,fly:0,k:0};
  const D=sh.d,ROUNDS=3;
  const pump=w=>{if(D.wait||D.fly>0||D.who!==w||D.n>=3)return;D.n++;D.cap++;D.idle=0;D.k=1;beep(160+D.cap*45,.12,'square',240+D.cap*50);if(D.cap>=D.lim){D.hit[w]++;D.wait=1.7;boom()}};
  const pass=w=>{if(D.wait||D.who!==w||D.fly>0)return;if(D.n<1){beep(120,.1);return}D.who=1-w;D.n=0;D.idle=0;D.fly=.3;D.bot=.6+rnd()*.5;beep(500,.15,'sine',800,.1)};
  const over=()=>D.hit[0]+D.hit[1]>=ROUNDS;return{
  press(k){if(over())return;k?pass(p):pump(p)},up(){},
  get left(){return 1-(D.hit[0]+D.hit[1])/ROUNDS},get done(){return D.out>.3},score:()=>round(100-D.hit[p]*100/ROUNDS),
  step(dt){if(p)return;D.k=max(0,D.k-dt*5);D.fly=max(0,D.fly-dt);
   if(D.wait){D.wait-=dt;if(D.wait<=0){D.wait=0;if(!over()){D.n=0;D.cap=0;D.idle=0;D.lim=6+floor(rnd()*7);D.who=1-D.who;D.bot=1}}return}
   if(over()){D.out+=dt;return}
   D.idle+=dt*sp;if(D.idle>2.6&&D.n<3){D.idle=1.6;pump(D.who)}else if(D.idle>2.6)pass(D.who);
   if(!two&&D.who===1&&!D.wait){D.bot-=dt*sp;if(D.bot<=0){D.bot=.45+rnd()*.5;if(D.n<1||(D.n<3&&rnd()<.42&&D.cap<8))pump(1);else pass(1)}}},
  draw(b,tm){const me=D.who===p,r=min(1,D.cap/11);fill(b,D.wait&&me?'#ff6a3c':me?'#ffd64a':'#8fc9ff');floorAt(b,330,'#c98a4b');
   const foe=1-p;uyo(320,150,.62,{c:COL[foe],look:-1,mouth:me?.9:.3,arms:me?.8:.3,sweat:!me});T(two?'Lawan':'Bot',320,84,20);
   uyo(98,262,1,{c:COL[p],look:1,mouth:me?.9:.2,arms:me?.5:.9,sweat:me});
   const tx=me?232:318,ty=me?250:226,fx=me?318:232,fy=me?226:250,u=1-D.fly/.3;
   if(D.wait){at(tx,ty,1.2+(1.7-D.wait)*.4,0,()=>{P('#ffcf1f',()=>{for(let i=0;i<=24;i++){const a=i/12*PI,q=i%2?52:104;g.lineTo(cos(a)*q,sin(a)*q)}});T('DUAR!',0,0,40,'#ff4d8d')})}
   else durian(fx+(tx-fx)*u,fy+(ty-fy)*u-sin(u*PI)*70,(me?.72:.5)+r*.5+D.k*.12,{rot:sin(tm*(8+r*40))*.05*(1+r*3),panic:r,c:r>.7?'#ff7a3c':r>.4?'#e2c431':'#a6c531'});
   if(!D.wait)T(me?D.n>=3?'OPER!':D.n?'POMPA LAGI ATAU OPER?':'POMPA!':'Fiuh...',200,30,me?28:26,me?'#fff':'#ffcf1f');
   T('Meledak: '+D.hit[p]+' lawan '+D.hit[foe],200,368,22)}
 }}}
];

/* ---------- Joget Uyo ----------
   Musik orisinal dibuat dari kode. Satu jam lagu (pos) dipakai untuk musik, panah, dan penilaian. */
let music=null;
const ac=()=>{try{AC??=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch{}return AC};
const stopMusic=()=>{if(music?.out)try{music.out.gain.setTargetAtTime(0,AC.currentTime,.05)}catch{}music=null};
let NB=null;
const noise=()=>{if(!NB){NB=AC.createBuffer(1,AC.sampleRate*.3|0,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return NB};
function tone(o,t,f,d,type,vol,to=f,cut=0){const s=AC.createOscillator(),a=AC.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(to!==f)s.frequency.exponentialRampToValueAtTime(to,t+d*.7);
  a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(vol,t+.006);a.gain.exponentialRampToValueAtTime(.0008,t+d);
  let n=s;if(cut){const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=cut;n=s.connect(l)}n.connect(a).connect(o);s.start(t);s.stop(t+d+.02)}
function hiss(o,t,d,vol,hp){const s=AC.createBufferSource(),a=AC.createGain(),h=AC.createBiquadFilter();s.buffer=noise();h.type='highpass';h.frequency.value=hp;a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(h).connect(a).connect(o);s.start(t);s.stop(t+d+.02)}
const hz=m=>440*2**((m-69)/12),MIN=[0,2,3,5,7,8,10];
const deg=(k,d)=>hz(k+MIN[((d%7)+7)%7]+12*floor(d/7));
const kick=(o,t,v=.5)=>tone(o,t,150,.2,'sine',v,45),snare=(o,t,v=.22)=>{hiss(o,t,.14,v,1200);tone(o,t,210,.1,'triangle',v*.7,140)};
/* Melodi: derajat tangga nada per 1/16, dua birama, digeser mengikuti akor */
const SONGS={
 koplo:{n:'Joget Koplo',how:'Ikuti panah. Temponya makin ngebut!',b0:112,b1:158,key:57,ch:[0,0,3,4],
  mel:[4,,4,5,4,,2,,3,,2,1,2,,,, 0,,2,,4,,5,4,2,,1,,0,,,,],
  play(o,t,s,r,k){const q=s%16;if(q%4===0)kick(o,t,.42);
   if([3,6,10,14].includes(q))tone(o,t,330,.13,'sine',.3,190);if([2,7,11,15].includes(q))hiss(o,t,.045,.2,2500);if(q%4===2)hiss(o,t,.05,.1,7000);if(q===12||q===13)tone(o,t,240,.16,'sine',.28,130);
   if(q%4===0||q%8===6)tone(o,t,deg(k-24,r+(q%8===4?4:0)),.24,'triangle',.4);if(q%4===2)for(const d of[0,2,4])tone(o,t,deg(k,r+d),.1,'square',.035,undefined,2200);
   const m=this.mel[s%32];if(m!=null){const f=deg(k+12,m+(r===4?-1:0));tone(o,t,f*.97,.24,'triangle',.24,f)}}},
 disko:{n:'Joget Disko',how:'Ikuti panah. Awas ayam lewat!',b0:122,b1:122,key:53,ch:[0,5,3,4],
  mel:[7,,,6,,,4,,,,4,6,7,,,, 9,,,8,,,7,,6,,4,,6,,,,],
  play(o,t,s,r,k){const q=s%16;if(q%4===0)kick(o,t,.52);if(q%8===4)snare(o,t,.2);if(q%4===2)hiss(o,t,.09,.15,6500);else if(q%2)hiss(o,t,.03,.05,8000);
   if(q%2===0)tone(o,t,deg(k-24+(q%4===2?12:0),r),.15,'sawtooth',.26,undefined,700);if(q===3||q===6||q===11)for(const d of[0,2,4,6])tone(o,t,deg(k,r+d),.13,'sawtooth',.045,undefined,2600);
   const m=this.mel[s%32];if(m!=null)tone(o,t,deg(k+12,m),.2,'square',.075,undefined,3000)}},
 rock:{n:'Joget Rock',how:'Panah ungu? Tekan kebalikannya!',b0:138,b1:138,key:52,ch:[0,0,5,6],
  mel:[,,,,,,,,,,,,,,,, 7,,7,9,7,,6,,4,,3,4,6,,,,],
  play(o,t,s,r,k){const q=s%16;if([0,6,8,10].includes(q))kick(o,t,.5);if(q===4||q===12||(s%64>59))snare(o,t,.27);if(q%2===0)hiss(o,t,.05,.1,6000);
   if([0,2,3,6,8,10,11,14].includes(q)){const f=deg(k-12,r);for(const x of[1,1.498,2])tone(o,t,f*x,q%8===6?.3:.13,'sawtooth',.1,undefined,1900)}if(q%2===0)tone(o,t,deg(k-24,r),.16,'square',.16,undefined,500);
   const m=this.mel[s%32];if(m!=null)tone(o,t,deg(k+12,m),.19,'sawtooth',.1,undefined,3400)}}
};
const LEAD=4,FEV=40,LAST=48; // hitungan: ancang-ancang, mulai Fever, tamat
function makeSong(id,rnd,sp){
  const G=SONGS[id],J={id,at:[0],notes:[],p0:0,seen:0,step:0,off:null,out:null,ended:false},m=1+(sp-1)*.5;
  for(let i=0;i<=LAST*4+16;i++){const u=min(1,max(0,(i/4-LEAD)/(FEV-LEAD)));J.at.push(J.at[i]+15/((G.b0+(G.b1-G.b0)*u)*m))}
  const rev=b=>id==='rock'&&((b>=12&&b<16)||(b>=24&&b<28)||(b>=34&&b<38));let prev=0;
  for(let b=LEAD;b<FEV-1;b++){const u=(b-LEAD)/(FEV-LEAD);if(b<12&&b%4===3)continue;
    let k=rnd()<.62?1-prev:prev;if(b%8===0&&b>LEAD||(b%4===2&&rnd()<.18+u*.2&&!rev(b)))k=2;if(k<2)prev=k;
    J.notes.push({s:b*4,k,rev:k<2&&rev(b)});
    if(b>=12&&k<2&&!rev(b)&&b%8!==7&&rnd()<.1+u*.38){prev=1-k;J.notes.push({s:b*4+2,k:prev})}}
  J.notes.forEach(n=>{n.t=J.at[n.s];n.need=n.k===2?3:n.rev?2-n.k:n.k+1});
  J.pos=()=>J.p0?(performance.now()-J.p0)/1000:0;
  // yang terdengar telat sedikit di sebagian HP, jadi panah ikut mundur
  J.vis=()=>J.pos()-(sound&&AC?.state==='running'?min(.25,AC.outputLatency||AC.baseLatency||0):0);
  J.beat=t=>{let i=0;while(i<J.at.length-2&&J.at[i+1]<=t)i++;return(i+(t-J.at[i])/(J.at[i+1]-J.at[i]))/4};
  J.end=J.at[LAST*4];
  J.tick=()=>{const now=performance.now();if(!J.p0){J.p0=now;J.seen=now;if(ac()){J.out=AC.createGain();J.out.gain.value=.62;const c=AC.createDynamicsCompressor();J.out.connect(c).connect(AC.destination)}music=J}
    if(now-J.seen>400){J.p0+=now-J.seen-16;J.off=null}J.seen=now;const pos=J.pos();
    if(J.out&&AC.state==='running'){const o=AC.currentTime-pos;if(J.off===null||abs(o-J.off)>.04)J.off=o;
      while(J.step<LAST*4&&J.at[J.step]<pos+.16){const t=J.at[J.step];if(sound&&t>pos-.02)G.play(J.out,max(AC.currentTime,t+J.off),J.step,G.ch[floor(J.step/16)%4],G.key);J.step++}
      if(J.step===LAST*4&&!J.ended){J.ended=true;const t=max(AC.currentTime,J.end+J.off);if(sound){kick(J.out,t);hiss(J.out,t,.28,.25,3000);for(const d of[0,2,4,7])tone(J.out,t,deg(G.key,d),.7,'sawtooth',.07,undefined,2400)}}}};
  return J}
const sqrtH=x=>Math.sqrt(max(0,34*34-x*x));
const panah=(x,y,k,f,s=1)=>at(x,y,s*(k?1:-1),0,()=>P(f,()=>{g.moveTo(30,0);g.lineTo(2,-28);g.lineTo(2,-12);g.lineTo(-28,-12);g.lineTo(-28,12);g.lineTo(2,12);g.lineTo(2,28);g.closePath()}),s);
const JOGET=Object.keys(SONGS).map(id=>({id:'joget-'+id,n:SONGS[id].n,cmd:'JOGET!',how:SONGS[id].how,lab:['◀ Kiri','Kanan ▶'],
 make(p,rnd,sp,sh){
  const J=sh.J??=makeSong(id,rnd,sp),N=J.notes.map(n=>({...n,got:0,err:0,st:0})),WIN=.16,LX=[96,304],HY=318,FALL=1.5,FT=22;
  let pts=0,combo=0,top=0,fev=0,word='',wt=-9,pose=2,pt=-9,fl=[-9,-9],bad_=0;
  const inFev=t=>t>=J.at[FEV*4]-.05&&t<J.end;
  const say=(w,t)=>{word=w;wt=t};return{
  press(k){const t=J.vis();if(!J.p0)return;fl[k]=t;if(t>=J.end)return;if(inFev(t)){fev++;pose=k;pt=t;return}if(t<J.at[LEAD*4]-.5)return;
   let b=null;for(const n of N)if(!n.st&&n.need>>k&1&&!(n.got>>k&1)&&abs(n.t-t)<WIN&&(!b||abs(n.t-t)<abs(b.t-t)))b=n;
   if(!b){bad_++;combo=0;say('SALAH!',t);beep(140,.08,'square',90,.05);return}
   b.got|=1<<k;b.err=max(b.err,abs(b.t-t));if(b.got===b.need){b.st=1;const m=b.err<.075;pts+=m?1:.65;combo++;top=max(top,combo);say(m?'MANTAP!':'OKE!',t);pose=b.need-1;pt=t}},
  up(){},get left(){return 1-J.vis()/J.end},get done(){return J.vis()>J.end+1.4},
  score:()=>max(0,min(100,round((pts-bad_*.3)/N.length*85+min(1,fev/FT)*15))),
  step(){if(!p)J.tick();const t=J.vis();for(const n of N)if(!n.st&&t-n.t>WIN){n.st=2;combo=0;say('LUPUT!',t)}},
  draw(b){const t=J.vis(),bt=J.beat(t),fr=bt%1,hop=calm?0:abs(sin(bt*PI)),ph=floor(max(0,bt)),f=inFev(t),over=t>=J.end;
   if(id==='koplo'){fill(b,f?'#ff4d8d':'#5b2a9d');for(let r=0;r<2;r++)for(let i=-3;i<12;i++){const x=i*48+(r?24:0),y=b.t+26+r*30+sin(i*.9)*7;C(x,y,9,(i+r+ph)&1?'#ffcf1f':'#ff8a3c',4)}
     for(const x of[b.l+8,b.r-68])for(let i=0;i<2;i++){R(x,190+i*62,60,60,6,'#2f1550');C(x+30,220+i*62,20+(i?1:0)*3+hop*3,'#8fdcff',4);C(x+30,220+i*62,7,INK,0)}floorAt(b,310,'#e8452c')}
   if(id==='disko'){fill(b,f?'#ff4d8d':'#1d2f8f');L([[200,b.t-10],[200,60]],4);C(200,84,34,'#c9d8ff');for(let i=-2;i<3;i++){L([[200+i*13,84-sqrtH(i*13)],[200+i*13,84+sqrtH(i*13)]],2);L([[200-sqrtH(i*13),84+i*13],[200+sqrtH(i*13),84+i*13]],2)}
     floorAt(b,300,'#19b8a6');for(let i=-4;i<12;i++)for(let j=0;j<4;j++)if((i+j+(calm?0:ph))&1){g.fillStyle='#ffcf1f';g.fillRect(i*50,303+j*40,50,40)}}
   if(id==='rock'){fill(b,f?'#ff4d8d':'#c22f3f');for(let i=-3;i<13;i++){const h=60+(i*37%5)*12+(calm?0:sin(bt*3+i)*12);P('#ff8a3c',()=>{g.moveTo(i*44-26,312);g.quadraticCurveTo(i*44-16,300-h*.5,i*44,312-h);g.quadraticCurveTo(i*44+18,300-h*.5,i*44+26,312)},4)}floorAt(b,310,'#3a2350')}
   for(const k of[0,1]){g.fillStyle='#2a114066';g.fillRect(LX[k]-38,b.t-60,76,HY-b.t+60+38)}
   const ps=t-pt<.45||f?pose:2,mv=ps===0?-1:ps===1?1:0,big=t-pt<.45&&pose===2;
   at(200+mv*14,238,1,0,()=>uyo(0,0,.86,{c:COL[p],arms:f||over||big?1:.25+hop*.4,rot:f&&!calm?sin(t*22)*.3:mv*.24,look:mv,step:bt*PI,mouth:f||big?1:.35+hop*.3,sweat:f||combo>12}),1-.07*(1-hop));
   for(const k of[0,1]){const on=t-fl[k]<.12;C(LX[k],HY,on?37:33,on?'#fff':'#ffffff55',6);panah(LX[k],HY,k,on?(k?'#ffcf1f':'#ff4d8d'):'#ffffff44',.72)}
   if(!f&&!over)for(let i=N.length;i--;){const n=N[i],u=(n.t-t)/FALL;if(u>1.4||n.st===1||(n.st===2&&u<-.2))continue;const y=HY-u*(HY+70);if(y<b.t-50)continue;
     if(n.k===2){L([[LX[0],y],[LX[1],y]],16);L([[LX[0]+8,y],[LX[1]-8,y]],6);g.lineWidth=6;g.strokeStyle='#8ff0e2';g.beginPath();g.moveTo(LX[0],y);g.lineTo(LX[1],y);g.stroke();for(const k of[0,1]){C(LX[k],y,31,'#19b8a6');panah(LX[k],y,k,'#fff',.62)}}
     else{C(LX[n.k],y,31,n.rev?'#8b4be0':n.k?'#ffcf1f':'#ff4d8d');panah(LX[n.k],y,n.k,'#fff',.62)}}
   if(id==='disko'&&!f)for(const a of[15,29]){const u=(bt-a)/8;if(u>0&&u<1)ayam(b.l-90+u*(b.r-b.l+180),150-hop*12,1.45)}
   if(bt<LEAD)T(bt<1?'SIAP':String(max(1,LEAD-ph)),200,130,64,'#ffcf1f');
   if(id==='rock'&&!f&&[12,24,34].some(a=>bt>a-3&&bt<a+3.6))T('UNGU = KEBALIKAN!',200,b.t+34,27,'#d9b8ff');
   if(f){T('FEVER! GEBUK!',200,120,40,'#ffcf1f');R(90,356,220,22,11,'#fff');R(90,356,max(22,220*min(1,fev/FT)),22,11,'#ff4d8d')}
   else if(over)T('JOSSS!',200,120,64,'#ffcf1f');
   else{if(t-wt<.5)T(word,200,150-(calm?0:min(1,(t-wt)*6)*10),32,word==='MANTAP!'?'#ffcf1f':word==='OKE!'?'#8ff0e2':'#ff9cc4');if(combo>=4)T(combo+' beruntun',200,356,22)}}
 }}}));
const ALL=[...GAMES,...JOGET];

/* ---------- panggung ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
#arena{position:fixed;inset:0;z-index:20;background:#2a1230;color:#fff}
#mStage{position:absolute;inset:0;display:flex;flex-direction:column;gap:4px}
#arena .panel{flex:1;display:flex;flex-direction:column;min-height:0}
#arena .mhud{min-height:54px;display:flex;align-items:center;gap:10px;padding:5px 10px;font-weight:700}
#arena .mhud b{white-space:nowrap}#arena .ms{font-weight:800;font-size:22px;min-width:44px;text-align:right}
#arena .mbar{flex:1;height:12px;border-radius:9px;background:#56305a;overflow:hidden}#arena .mbar i{display:block;height:100%;width:100%;background:#ffe14d}
#arena .cv{flex:1;position:relative;min-height:0}#arena canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#arena .btns{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px 8px 14px}
#arena .btns button{height:clamp(64px,17vh,140px);font-size:clamp(18px,5vw,28px);font-weight:800;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;box-shadow:0 7px 0 #0007;background:#ff6b4a;color:#2a1230}
#arena .btns button+button{background:#ffe14d}
#arena .btns button.on{transform:translateY(6px);box-shadow:0 1px 0 #0007;filter:brightness(1.12)}
#arena .duo .btns button{height:clamp(52px,11vh,120px)}
#arena .duo .panel:nth-child(2){order:-1;transform:rotate(180deg)}
@media(min-aspect-ratio:1/1){#arena .duo{flex-direction:row}#arena .duo .panel:nth-child(2){order:0;transform:none}}
#mEnd{position:absolute;inset:0;overflow-y:auto;display:grid;align-content:center;justify-items:stretch;gap:12px;padding:20px;width:min(100%,560px);margin:auto}
#mEnd h2{font-size:40px;text-align:center}#mEnd ul{list-style:none;margin:0;padding:0}#mEnd li{display:flex;justify-content:space-between;gap:12px;padding:8px 2px;border-bottom:2px solid #56305a;font-weight:700}
</style>`);
const box=document.createElement('div');box.id='arena';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-label','Minigame');
box.innerHTML='<div id="mStage"></div><div id="mEnd" hidden><h2 id="mT"></h2><ul id="mL"></ul><button class="go" id="mHome">Kembali ke Minigame</button></div>';document.body.append(box);
let S={m:'off'},panels=[],raf=0,lastT=0,tm=0,cb=null;
function buildStage(n){
  $('mStage').className=n===2?'duo':'';
  $('mStage').innerHTML=[...Array(n)].map((_,i)=>`<div class="panel"><div class="mhud">${i?'<b>P2</b>':'<button id="mQuit">Keluar</button>'}<b class="nm"></b><span class="mbar"><i></i></span><span class="ms">0</span></div><div class="cv"><canvas></canvas></div><div class="btns"><button id="p${i}k0"></button><button id="p${i}k1"></button></div></div>`).join('');
  panels=[...box.querySelectorAll('.panel')].map((el,i)=>{const p={i,cv:el.querySelector('canvas'),nm:el.querySelector('.nm'),bar:el.querySelector('.mbar i'),sc:el.querySelector('.ms'),bt:[$(`p${i}k0`),$(`p${i}k1`)],h:[0,0]};
    p.bt.forEach((b,k)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}down(p,k)});for(const x of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(x,()=>up(p,k));b.addEventListener('contextmenu',e=>e.preventDefault())});return p});
  $('mQuit').onclick=()=>close(null);
}
function down(p,k){if(p.h[k])return;p.h[k]=1;p.bt[k].classList.add('on');if(S.m==='play'){p.hits++;p.o.press(k)}else if(S.m==='intro'&&S.t>.7)S.t=min(S.t,.7)}
function up(p,k){if(!p.h[k])return;p.h[k]=0;p.bt[k].classList.remove('on');if(S.m==='play')p.o.up(k)}
function close(v){stopMusic();cancelAnimationFrame(raf);S={m:'off'};box.hidden=true;document.body.style.overflow='';const f=cb;cb=null;f?.(v)}
function shuffle(a){a=[...a];for(let i=a.length;i--;){const j=floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function play({ids,n=1,sp=1},done){
  const list=ids==='party'?[...shuffle(GAMES),shuffle(JOGET)[0]]:ids.map(i=>ALL.find(x=>x.id===i));
  cb=done;S={m:'x',n,list,sp,i:-1,res:[]};box.hidden=false;document.body.style.overflow='hidden';$('mStage').hidden=false;$('mEnd').hidden=true;buildStage(n);document.activeElement?.blur?.();next();lastT=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function next(){
  if(++S.i>=S.list.length)return finish();
  const G=S.g=S.list[S.i],seed=floor(Math.random()*1e9),sh={};S.m='intro';S.t=2.6;
  panels.forEach(p=>{p.hits=0;p.o=G.make(p.i,rngOf(seed),S.sp,sh,S.n===2);p.nm.textContent=G.n;p.bt.forEach((b,k)=>b.textContent=G.lab[k]);p.sc.textContent=0;p.bar.style.width='100%'});
  beep(440,.12,'triangle',660,.1);
}
function loop(now){
  if(S.m==='off'||S.m==='end')return;raf=requestAnimationFrame(loop);
  const dt=min(.05,(now-lastT)/1000);lastT=now;tm+=dt;
  if(S.m==='intro'){S.t-=dt;if(S.t<=0){S.m='play';beep(880,.2,'triangle',1200,.12);panels.forEach(p=>{p.h=[0,0];p.bt.forEach(b=>b.classList.remove('on'))})}}
  else if(S.m==='play'){for(const p of panels)p.o.step(dt,p.h);
    if(panels.every(p=>p.o.done)){const r=panels.map(p=>p.hits?p.o.score():0); // diam saja tidak dapat skor
      S.res.push(r);S.m='result';S.t=2;stopMusic();r[0]>=60?good():bad()}}
  else if(S.m==='result'){S.t-=dt;if(S.t<=0){next();if(S.m!=='intro')return}}
  for(const p of panels)paint(p);
}
function fit(cv){const w=cv.clientWidth,h=cv.clientHeight,d=min(2,devicePixelRatio||1);if(cv.width!==round(w*d)||cv.height!==round(h*d)){cv.width=round(w*d);cv.height=round(h*d)}return[w,h,d]}
function paint(p){
  const[w,h,d]=fit(p.cv);if(!w||!h)return;g=p.cv.getContext('2d');const s=min(w,h)/400,ox=(w/s-400)/2,oy=(h/s-400)/2,b={l:-ox,r:400+ox,t:-oy,b:400+oy};
  g.setTransform(d*s,0,0,d*s,ox*d*s,oy*d*s);p.o.draw(b,calm?tm*.2:tm);
  p.sc.textContent=p.o.score();p.bar.style.width=clamp(p.o.left,0,1)*100+'%';
  if(S.m==='intro'){g.fillStyle='#8f4a86f2';g.fillRect(b.l,b.t,b.r-b.l,b.b-b.t);const k=1+(calm?0:max(0,S.t-2.3)*2);
    T(S.g.n,200,86,30,'#ffe14d');at(200,170,k,0,()=>T(S.g.cmd,0,0,S.g.cmd.length>13?34:50));
    const ws=S.g.how.split(' ');let ln=['',''],q=0;for(const x of ws){if((ln[q]+x).length>24&&!q)q=1;ln[q]+=x+' '}T(ln[0].trim(),200,250,25);if(ln[1])T(ln[1].trim(),200,284,25);T(max(1,Math.ceil(S.t)),200,346,44,'#ffe14d')}
  if(S.m==='play'&&p.o.done&&S.n===2&&!panels[1-p.i].o.done)T('Tunggu lawan...',200,200,34);
  if(S.m==='result'){g.fillStyle='#2a1230e0';g.fillRect(b.l,b.t,b.r-b.l,b.b-b.t);
    const r=S.res.at(-1),me=r[p.i];
    if(S.n===2){const o=r[1-p.i];T(me>o?'MENANG!':me<o?'KALAH!':'SERI!',200,110,58,me>=o?'#ffe14d':'#ff9cc4');uyo(200,220,.9,{c:COL[p.i],arms:me>=o?1:0,mouth:me>=o?1:.1,rot:me>o&&!calm?sin(tm*12)*.15:0});T(me+' lawan '+o,200,330,36)}
    else{T(me>=90?'GILA!':me>=60?'BERHASIL!':me>=40?'HAMPIR!':'HANCUR!',200,80,54,'#ffe14d');uyo(200,200,.95,{c:COL[0],arms:me>=60?1:0,mouth:me>=60?1:.1,sweat:me<60});T('Skor '+me,200,310,42);if(me<60)T('Butuh 60 untuk hadiah',200,352,24)}}
}
function finish(){
  if(S.list.length===1&&S.n===1)return close(S.res[0][0]);
  const w=[0,1].map(k=>S.res.filter(r=>r[k]>r[1-k]).length);S.m='end';$('mStage').hidden=true;$('mEnd').hidden=false;
  $('mT').textContent=S.n===2?(w[0]===w[1]?'Seri!':`Pemain ${w[0]>w[1]?1:2} menang!`):'Selesai!';
  $('mL').replaceChildren(...S.res.map((r,i)=>{const l=document.createElement('li'),x=document.createElement('span'),y=document.createElement('span');x.textContent=S.list[i].n;y.textContent=r.join(' lawan ');l.append(x,y);return l}));
  $('mHome').onclick=()=>close(0);$('mHome').focus();
}
const KEY={KeyA:[0,0],KeyD:[0,1],ArrowLeft:[1,0],ArrowRight:[1,1]};
const key=(e,f)=>{const k=KEY[e.code];if(!k||S.m==='off'||S.m==='end')return;e.preventDefault();if(e.repeat)return;f(panels[S.n===2?k[0]:0],k[1])};
addEventListener('keydown',e=>key(e,down));addEventListener('keyup',e=>key(e,up));
addEventListener('blur',()=>panels.forEach(p=>{up(p,0);up(p,1)}));
window.Mini={play,list:ALL.map(x=>({id:x.id,n:x.n,how:x.how})),beep,good,bad,boom,set sound(v){sound=v},get mode(){return S.m},get game(){return S.g?.id}};
})();
