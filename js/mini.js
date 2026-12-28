/* Minigame dari prototipe Rusuh Bareng, dipakai sebagai latihan, jaga lahan, dan adu joget bos.
   Mini.play({ids:[...], n:1|2, sp:1}, skor => ...)  skor = 0-100, atau null kalau keluar. */
(()=>{
const $=i=>document.getElementById(i),INK='#241a16',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),{sin,cos,PI,min,max,round,floor,abs,ceil}=Math;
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
const P=(fill,fn,lw=5)=>{g.beginPath();fn();if(fill){g.fillStyle=fill;g.fill()}if(lw){g.lineWidth=lw*.6;g.strokeStyle=INK;g.lineJoin=g.lineCap='round';g.stroke()}};
const C=(x,y,r,f,lw=5)=>P(f,()=>g.arc(x,y,r,0,7),lw);
const E=(x,y,a,b,f,lw=5,rot=0)=>P(f,()=>g.ellipse(x,y,a,b,rot,0,7),lw);
const R=(x,y,w,h,r,f,lw=5)=>P(f,()=>g.roundRect(x,y,w,h,r),lw);
const L=(pts,lw=5,f=null)=>P(f,()=>pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p)),lw);
const at=(x,y,s,rot,fn,sy=s)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(s,sy);fn();g.restore()};
function T(s,x,y,size,fill='#fff4dc',al='center'){
  const font=k=>g.font=`bold ${size*k}px Georgia,serif`;font(1);const w=g.measureText(s).width;if(w>372)font(372/w);
  g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*.2;g.strokeStyle='#17120f';g.strokeText(s,x,y);g.fillStyle=fill;g.fillText(s,x,y)}
const fill=(b,c)=>{g.fillStyle=c;g.fillRect(b.l-60,b.t-60,b.r-b.l+120,b.b-b.t+120)};

/* ---------- gambar ---------- */
const PIC={};
for(const[k,src]of Object.entries({uyo:'img/benda/uyo.png',lari:'img/benda/uyo-lari1.png',lempar:'img/benda/uyo-lempar.png',lompat:'img/benda/uyo-lompat.png',kaget:'img/benda/uyo-kaget.png',sedih:'img/benda/uyo-sedih.png',es0:'img/benda/es-stroberi.png',es1:'img/benda/es-mint.png',cabai:'img/benda/cabai.png',lampion:'img/benda/lampion.png',sarang:'img/benda/sarang.png',jendela:'img/benda/jendela.png',dinding:'img/latar/dinding.jpg',kura:'img/benda/kura.png',monyet:'img/benda/monyet.png',ayam:'img/benda/ayam.png',durian:'img/benda/durian.png',kecap:'img/benda/kecap.png',sandal:'img/benda/sandal.png',drum:'img/benda/joget.png',desa:'img/latar/latar-kota.jpg',hutan:'img/latar/latar-tempur.jpg'})){const i=PIC[k]=new Image();i.src=src}
const TINT={};
// Salinan berwarna dibuat sekali lalu dipakai ulang
function tinted(k,filter){const i=PIC[k];if(!filter||!i.naturalWidth)return i;const id=k+filter;if(!TINT[id]){const c=TINT[id]=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');x.filter=filter;x.drawImage(i,0,0)}return TINT[id]}
// Titik (0,0) ada di tengah bawah gambar
function pic(k,h,filter){const i=tinted(k,filter),w=i.naturalWidth||i.width;if(!w)return;const r=h/(i.naturalHeight||i.height);g.drawImage(i,-w*r/2,-h,w*r,h)}
const shade=(x,y,w)=>E(x,y,w,w*.2,'#0e0a0866',0);
function bg(b,k,{x=0,y=0,tint='#0f1a2055'}={}){
  fill(b,'#8fb4bd');const i=PIC[k],iw=i.naturalWidth,ih=i.naturalHeight;
  if(iw){const W=b.r-b.l,H=b.b-b.t,r=max(W/iw,H/ih),w=iw*r,h=ih*r,ox=b.l+(W-w)/2-x,oy=b.t+(H-h)/2+y;
    // gambar dicerminkan bergantian supaya sambungannya tidak terlihat saat layar bergeser
    for(let n=floor((b.l-ox)/w);ox+n*w<b.r;n++){g.save();g.translate(ox+n*w+(n&1?w:0),oy);g.scale(n&1?-1:1,1);g.drawImage(i,0,0,w+.5,h);g.restore()}}
  fill(b,tint)}
const night=(b,a,z)=>{const q=g.createLinearGradient(0,b.t,0,b.b);q.addColorStop(0,a);q.addColorStop(1,z);fill(b,q)};
const glow=(x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
function bar(x,y,w,h,v,c='#e2b05c'){R(x,y,w,h,min(w,h)/2,'#131d24e0',4);if(v>0){if(w>h)R(x+3,y+3,max(h-6,(w-6)*v),h-6,(h-6)/2,c,0);else R(x+3,y+3+(h-6)*(1-v),w-6,max(w-6,(h-6)*v),(w-6)/2,c,0)}}

function uyo(x,y,s,o={}){
  const k=o.pose==='lari'?sin(o.step)>0?'lari':'uyo':o.pose||'uyo',st=o.step||0,a=o.arms||0,hop=calm?0:abs(sin(st))*7,left=(o.look||0)<0;
  if(!o.fly)shade(x,y+67*s,46*s);
  at(x,y+(67-hop-a*5)*s,s*(left?-1:1),(o.rot||0)*(left?-1:1)+(st&&!calm?sin(st)*.09:0),()=>pic(k,150*(PIC[k].naturalHeight||360)/360,o.c===COL[1]?'hue-rotate(165deg) saturate(.8)':''),s*(1+a*.05));
  if(o.sweat){E(x+50*s,y-52*s,4*s,8*s,'#a9dcf0',2);E(x-52*s,y-40*s,3.5*s,7*s,'#a9dcf0',2)}
}
const sandal=(x,y,s,rot=0)=>at(x,y,s,rot-.95+PI,()=>{g.translate(0,40);pic('sandal',80)});
const ayam=(x,y,s,o={})=>{shade(x,y+56*s,44*s);at(x,y+58*s,s*(o.look?1:-1),0,()=>pic('ayam',132),s)};
const monyet=(x,y,s,o={})=>at(x,y+74*s,s,o.rot||0,()=>pic('monyet',150));
const kura=(x,y,s)=>at(x,y+58*s,s,0,()=>pic('kura',104));
function durian(x,y,s,o={}){if(o.panic>.4)glow(x,y,95*s,'#ff7a35'+(o.panic>.7?'cc':'77'));at(x,y,s,o.rot||0,()=>{g.translate(0,66);pic('durian',142,o.panic>.7?'hue-rotate(-45deg) saturate(2)':o.panic>.4?'hue-rotate(-20deg) saturate(1.5)':'')})}
const botol=(x,y,s,rot,fn)=>at(x,y,s,rot,()=>{g.save();g.translate(0,84);pic('kecap',186);g.restore();fn?.()});
const RASA=['','','hue-rotate(55deg) brightness(1.08)','hue-rotate(-75deg)','hue-rotate(30deg) saturate(1.6)'];
const scoop=(x,y,f)=>at(x,y,1,0,()=>{g.translate(0,20);pic(f===1?'es1':'es0',40,RASA[f])});
const lantern=(x,y,on)=>{glow(x,y,on?46:24,on?'#ffb347aa':'#ffb34744');at(x,y,1,0,()=>{g.translate(0,38);pic('lampion',62,on?'':'brightness(.55)')})};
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
   if(t>0){bg(b,'desa');shade(200,332,60);
    const r=sin(tm*60)*.16*j;botol(200,250-j*14,1,r,()=>uyo(0,-138,.62,{arms:j,fly:1,pose:j>.2?'kaget':''}));
    bar(338,120,26,200,min(1,n/TARGET));T(n,351,96,30)}
   else{const u=min(1,fly/2.2),h=s*(1-(1-u)**2)/100;
    const sky=[['#5f9fb8','#f3c79a'],['#3c5f94','#e79a7c'],['#1f2f5c','#6d5a92'],['#070b1c','#1f2a4f']][min(3,floor(h*3.99))];night(b,...sky);
    for(let i=0;i<16;i++){const x=b.l+(i*131)%(b.r-b.l),y=b.t+((i*97+h*2600)%700);h<.62?i<8&&cloud(x,y,1):C(x,y,1.5+i%3*.7,'#fff8e0',0)}
    if(h>.7){glow(200,60+(1-h)*-900,120,'#fff0c4aa');C(200,60+(1-h)*-900,64,'#f6e6bd',0)}
    const y=230-40*sin(u*PI);glow(200,y+100,50,'#ff9a3caa');P('#ffb648',()=>{g.moveTo(184,y+66);g.lineTo(200,y+120+sin(tm*50)*16);g.lineTo(216,y+66)},0);
    botol(200,y,.8,sin(tm*9)*.06,()=>uyo(0,-138,.62,{arms:1,fly:1,pose:u>=1&&s<=55?'sedih':'lompat'}));
    T(round(h*384)+' ribu km',200,360,34,'#f2c46a');if(u>=1)T(s>=100?'SAMPAI BULAN!':s>55?'UYO TERBANG!':'KURANG KENCANG',200,40,32)}
  }}}},
{id:'sandal',n:'Lempar Sandal',cmd:'LARI, LALU LEMPAR!',how:'Tekan bergantian, lalu tahan dan lepas di 45°',lab:['Kaki kiri','Kaki kanan'],
 make(p){const RUN=5,AIM=3.4;let ph=0,t=RUN,v=0,last=-1,ang=0,hold=false,f=0,d=0,st=0;
  const go=()=>{if(ph!==1)return;ph=2;d=v*v*sin(2*ang)+2;beep(300,.9,'sine',900,.1)};return{
  press(k){if(ph===0){if(k!==last){v=min(10,v+.95);last=k;beep(150+v*20,.05,'triangle')}else v=max(0,v-.4)}else if(ph===1&&!hold&&t<AIM-.35){hold=true;ang=0}},
  up(){if(hold){hold=false;if(ang<.2)ang=0;else go()}},
  get left(){return ph?ph===1?t/AIM:0:t/RUN},get done(){return f>3.3},score:()=>ph<2?0:min(100,round(d*1.45)),
  step(dt){st+=dt*v*3;if(ph===0){v=max(0,v-v*dt*.95);t-=dt;if(t<=0){ph=1;t=AIM;beep(900,.12)}}
   else if(ph===1){t-=dt;if(hold)ang=min(1.5,ang+dt*.95);if(t<=0){if(ang<.05)ang=.12;hold=false;go()}}else f+=dt},
  draw(b,tm){const u=min(1,f/2),X=d*u*15,Y=d*Math.tan(min(ang,1.35))*u*(1-u)*15,cam=ph===2?X:0,cy=max(0,Y-190);
   bg(b,'hutan',{x:ph?cam*.6+st*8:st*8,y:min(cy*.5,(b.b-b.t)*.6),tint:'#0f1a2026'});
   g.save();g.translate(0,cy);
   if(ph===2)for(let m=0;m<=150;m+=10){const x=110+m*15-cam;if(x>b.l-40&&x<b.r+40){R(x-4,274,8,34,2,'#8a6440',3);T(m,x,258,20)}}
   if(110-cam>b.l-90)uyo(110-cam,238,.9,{c:COL[p],pose:ph===2?'lempar':!ph&&v>.6?'lari':'',step:ph?0:st*3,arms:ph===2?1:ph?.6:.1,look:1,sweat:v>5,mouth:ph===2?1:.5});
   if(ph===2)sandal(110,285-Y,.9,u<1?f*12:.1);
   else{const sx=176,sy=238;if(ph===1){const a=hold?ang:0;L([[sx,sy],[sx+cos(a)*110,sy-sin(a)*110]],7);g.setLineDash([4,12]);L([[sx,sy],[sx+92,sy-92]],4);g.setLineDash([])}sandal(sx,sy,.8,-ang)}
   g.restore();
   if(ph===0){bar(60,350,280,22,v/10);T('Gantian kiri, kanan!',200,40,26)}
   if(ph===1)T(hold?round(ang*57.3)+'°  LEPAS!':'TAHAN TOMBOL!',200,40,32,'#f2c46a');
   if(ph===2)T((d*u).toFixed(1)+' m',200,u<1?40:180,u<1?34:60,'#f2c46a')}
 }}},
{id:'ayam',n:'Intip Ayam',cmd:'JANGAN KETAHUAN!',how:'Tahan untuk jalan. Ayam menoleh? LEPAS!',lab:['Jalan','Jalan'],
 make(p,rnd,sp){const DUR=16,WALK=.155;let t=DUR,x=0,s='away',c=1.4,stun=0,st=0,win=0,caught=0,out=0,lk=0,go=0;return{
  press(){},up(){},get left(){return t/DUR},get done(){return out>1.5},score:()=>win?100:round(clamp(x,0,1)*90),
  step(dt,h){if(win||t<=0){out+=dt;return}t-=dt;const e=dt*sp;stun=max(0,stun-dt);c-=e;lk+=dt;
   if(c<=0){if(s==='away'){s='warn';c=.5;beep(700,.06,'square',900)}else if(s==='warn'){s='look';c=.8+rnd()*.7;lk=0;beep(420,.2,'sawtooth',800)}else{s='away';c=.7+rnd()*1.7}}
   const mv=(h[0]||h[1])&&!stun;go=mv;if(mv){x+=WALK*dt;st+=dt*13;if(s==='look'&&lk>.16){x=max(0,x-.34);stun=1.1;caught++;bad()}}
   if(x>=1){win=1;good()}if(t<=0){t=0;bad()}},
  draw(b,tm){bg(b,'desa',{tint:'#0a1638a8'});for(const x of[b.l+50,b.r-50])lantern(x,b.t+70+sin(tm*1.6+x)*2,1);
   const ax=306;shade(ax-6,328,60);
   ayam(ax,240,.95,{look:s==='look'});at(ax-4,334,1,0,()=>pic('sarang',74));if(s==='warn')T('?',ax+10,140,58,'#f2c46a');if(s==='look')T('!',ax-10,140,66,'#e0664a');
   uyo(52+x*176,248,.85,{c:COL[p],pose:stun?'kaget':win?'lompat':t<=0?'sedih':go?'lari':'',step:go?st:0,look:1,mouth:stun?1:.15,arms:stun?1:win?1:.35,sweat:stun||s==='look',rot:stun?sin(tm*30)*.12:0});
   if(stun)T('KETAHUAN!',200,60,42,'#e0664a');if(win)T('DAPAT TELURNYA!',200,60,36,'#f2c46a');if(!win&&t<=0)T('KESIANGAN!',200,60,40)}
 }}},
{id:'es',n:'Menara Es Krim',cmd:'TANGKAP!',how:'Geser Uyo. Awas cabai!',lab:['◀ Kiri','Kanan ▶'],
 make(p,rnd,sp){const DUR=18,GOAL=10;let t=DUR,x=200,v=0,n=[],dr=[],c=.3,out=0,sad=0;return{
  press(){},up(){},get left(){return t/DUR},get done(){return out>1.4},score:()=>min(100,n.length*10),
  step(dt,h){if(t<=0||n.length>=GOAL){out+=dt;return}t-=dt;sad=max(0,sad-dt);v+=((h[1]-h[0])*350-v)*min(1,dt*14);x=clamp(x+v*dt,36,364);
   c-=dt*sp;if(c<=0){c=.72;const hot=rnd()<.24;dr.push({x:40+rnd()*320,y:-40,hot,f:floor(rnd()*5)})}
   const top=290-n.length*21;for(const d of dr){const y0=d.y;d.y+=(175+(DUR-t)*4)*sp*dt;if(!d.hit&&y0<=top&&d.y>=top-10&&abs(d.x-x)<(d.hot?34:44)){d.hit=1;
     if(d.hot){n.length=max(0,n.length-2);sad=.9;bad()}else{n.push({f:d.f,o:clamp((d.x-x)*.25,-9,9)});good();if(n.length>=GOAL)beep(500,.5,'triangle',1500,.12)}}}
   dr=dr.filter(d=>!d.hit&&d.y<460);if(t<=0)t=0},
  draw(b,tm){bg(b,'desa',{tint:'#0f1a204d'});
   const lean=-v/350;uyo(x,337,.42,{c:COL[p],pose:sad>0?'kaget':n.length>=GOAL?'lompat':t<=0?'sedih':abs(v)>20?'lari':'',look:v<-20?-1:1,step:abs(v)>20?tm*14:0,sweat:sad>0,rot:sad>0?sin(tm*30)*.1:0});
   n.forEach((q,i)=>{const w=lean*(i+1)*(i+1)*.35;scoop(x+q.o+w,284-i*21,q.f)});
   for(const d of dr)if(d.hot){glow(d.x,d.y,36,'#ff5a2f88');at(d.x,d.y,1,sin(d.y*.03)*.5,()=>{g.translate(0,27);pic('cabai',54)})}else scoop(d.x,d.y,d.f);
   T(n.length+'/'+GOAL,b.l+50,30,30);if(sad>0)T('PEDAAAS!',200,90,44,'#f2c46a');if(n.length>=GOAL)T('MENARA JADI!',200,60,40,'#f2c46a');else if(t<=0)T('HABIS!',200,90,48)}
 }}},
{id:'jendela',n:'Awas Monyet',cmd:'BANTING JENDELA!',how:'Banting ke monyet. Jangan ke kura!',lab:['Kiri','Kanan'],
 make(p,rnd,sp){const DUR=18;let t=DUR,ok=0,all=0,miss=0,out=0,msg='',mt=0;const W=[0,1].map(i=>({q:null,c:.3+i*.6,shut:0,jam:0,x:104+i*192}));
  const res=(gd,m)=>{all++;if(gd){ok++;good()}else bad();msg=m;mt=.6};return{
  press(k){const w=W[k];if(t<=0||w.shut>0||w.jam>0)return;w.shut=.32;beep(110,.1,'square',60,.12);
   if(w.q&&w.q.e>.12){const n=w.q.kura;w.q=null;w.c=.35+rnd()*.5;res(!n,n?'MAAF, KURA!':'BRAK!')}else{w.jam=1;miss++;beep(90,.15)}},up(){},
  get left(){return t/DUR},get done(){return out>1.4},score:()=>all?max(0,round(ok/max(all,8)*100)-miss*5):0,
  step(dt){if(t<=0){out+=dt;return}t-=dt;mt-=dt;const life=(1.45-(1-t/DUR)*.6)/sp;
   for(const w of W){w.shut=max(0,w.shut-dt);w.jam=max(0,w.jam-dt);if(w.q){w.q.e+=dt/life;if(w.q.e>=1){const n=w.q.kura;w.q=null;w.c=.4+rnd()*.6;res(n,n?'KURA MAMPIR!':'KEMASUKAN!')}}else{w.c-=dt*sp;if(w.c<=0)w.q={e:0,kura:rnd()<.25}}}
   if(t<=0)t=0},
  draw(b,tm){bg(b,'dinding',{tint:'#0f1a2018'});
   for(const x of[b.l+36,b.r-36,200])if(x===200||b.r-b.l>560)lantern(x,b.t+(x===200?150:90),1);
   for(const w of W){g.save();g.translate(w.x,190);if(w.jam&&!w.shut)g.translate(sin(tm*60)*3,0);R(-80,-112,160,226,6,'#3f2a1d');
    g.save();g.beginPath();g.rect(-66,-98,132,198);g.clip();const im=PIC.hutan;if(im.naturalWidth)g.drawImage(im,w.x<200?500:900,120,430,645,-66,-98,132,198);
    if(w.q){const e=w.q.e,y=100-min(1,e*2.6)*78,s=.8+e*.4;w.q.kura?kura(0,y+16,s*.95):monyet(sin(e*20)*5,y,s)}
    g.restore();if(w.shut>0||w.jam>.05){g.save();g.translate(0,116);pic('jendela',230);g.restore();if(w.jam&&!w.shut)T('MACET',0,0,30)}
    R(-90,100,180,16,4,'#5a3d29');g.restore()}
   if(mt>0)T(msg,200,30,40,'#f2c46a');if(t<=0)T('SELESAI!',200,190,54,'#f2c46a')}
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
  draw(b,tm){const me=D.who===p,r=min(1,D.cap/11);bg(b,'hutan',{tint:D.wait&&me?'#b0301aa0':me?'#c9822a40':'#10243a80'});
   const foe=1-p;uyo(320,208,.62,{c:COL[foe],pose:D.wait?me?'lompat':'kaget':D.fly&&me?'lempar':'',look:-1,mouth:me?.9:.3,arms:me?.8:.3,sweat:!me});T(two?'Lawan':'Bot',320,142,20);
   uyo(98,262,1,{c:COL[p],pose:D.wait?me?'kaget':'lompat':D.fly&&!me?'lempar':me&&r>.7?'kaget':'',look:1,mouth:me?.9:.2,arms:me?.5:.9,sweat:me});
   const tx=me?232:318,ty=me?250:270,fx=me?318:232,fy=me?270:250,u=1-D.fly/.3;
   if(D.wait){at(tx,ty,1.2+(1.7-D.wait)*.4,0,()=>{glow(0,0,130,'#ff8a35cc');P('#f2c46a',()=>{for(let i=0;i<=24;i++){const a=i/12*PI,q=i%2?52:104;g.lineTo(cos(a)*q,sin(a)*q)}});T('DUAR!',0,0,40,'#e0664a')})}
   else durian(fx+(tx-fx)*u,fy+(ty-fy)*u-sin(u*PI)*70,(me?.72:.5)+r*.5+D.k*.12,{rot:sin(tm*(8+r*40))*.05*(1+r*3),panic:r,c:r>.7?'#ff7a3c':r>.4?'#e2c431':'#a6c531'});
   if(!D.wait)T(me?D.n>=3?'OPER!':D.n?'POMPA LAGI ATAU OPER?':'POMPA!':'Fiuh...',200,30,me?28:26,me?'#fff':'#f2c46a');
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
   bg(b,id==='rock'?'hutan':'desa',{tint:f?'#c2641f70':{koplo:'#3a1420a0',disko:'#0c1e3cb0',rock:'#3d100cb0'}[id]});
   for(let i=0,n=ceil((b.r-b.l)/62);i<n;i++){const x=b.l+31+i*62;lantern(x,b.t+34+sin(i*1.3)*9,f||(i+ph)%2===0)}
   for(const x of[b.l+62,b.r-62])if(b.r-b.l>620){shade(x,318,56);at(x,322,1+hop*.05,0,()=>pic('drum',118),1-hop*.04)}
   if(id==='rock')for(let i=0;i<14;i++){const y=b.b-((i*61+(calm?0:t*70))%(b.b-b.t));C(b.l+(i*97+sin(t*2+i)*14)%(b.r-b.l),y,2+i%3,'#ff9d4acc',0)}
   for(const k of[0,1]){g.fillStyle='#0c141a80';g.fillRect(LX[k]-38,b.t-60,76,HY-b.t+60+38)}
   const ps=t-pt<.45||f?pose:2,mv=ps===0?-1:ps===1?1:0,big=t-pt<.45&&pose===2;
   at(200+mv*14,238,1,0,()=>uyo(0,0,.86,{c:COL[p],pose:f||over||big?'lompat':t-wt<.4&&(word==='SALAH!'||word==='LUPUT!')?'kaget':mv?'lempar':'',arms:f||over||big?1:.25+hop*.4,rot:f&&!calm?sin(t*22)*.3:mv*.24,look:mv,step:bt*PI,mouth:f||big?1:.35+hop*.3,sweat:f||combo>12}),1-.07*(1-hop));
   for(const k of[0,1]){const on=t-fl[k]<.12;C(LX[k],HY,on?37:33,on?'#fff':'#ffffff55',6);panah(LX[k],HY,k,on?(k?'#f2c46a':'#e0664a'):'#ffffff44',.72)}
   if(!f&&!over)for(let i=N.length;i--;){const n=N[i],u=(n.t-t)/FALL;if(u>1.4||n.st===1||(n.st===2&&u<-.2))continue;const y=HY-u*(HY+70);if(y<b.t-50)continue;
     if(n.k===2){L([[LX[0],y],[LX[1],y]],16);L([[LX[0]+8,y],[LX[1]-8,y]],6);g.lineWidth=6;g.strokeStyle='#a8dcc8';g.beginPath();g.moveTo(LX[0],y);g.lineTo(LX[1],y);g.stroke();for(const k of[0,1]){C(LX[k],y,31,'#3f9c86');panah(LX[k],y,k,'#fff',.62)}}
     else{C(LX[n.k],y,31,n.rev?'#8a63c9':n.k?'#f2c46a':'#e0664a');panah(LX[n.k],y,n.k,'#fff',.62)}}
   if(id==='disko'&&!f)for(const a of[15,29]){const u=(bt-a)/8;if(u>0&&u<1)ayam(b.l-90+u*(b.r-b.l+180),150-hop*12,1)}
   if(bt<LEAD)T(bt<1?'SIAP':String(max(1,LEAD-ph)),200,130,64,'#f2c46a');
   if(id==='rock'&&!f&&[12,24,34].some(a=>bt>a-3&&bt<a+3.6))T('UNGU = KEBALIKAN!',200,b.t+84,27,'#d3bdf5');
   if(f){T('FEVER! GEBUK!',200,120,40,'#f2c46a');bar(90,350,220,22,min(1,fev/FT))}
   else if(over)T('JOSSS!',200,120,64,'#f2c46a');
   else{if(t-wt<.5)T(word,200,150-(calm?0:min(1,(t-wt)*6)*10),32,word==='MANTAP!'?'#f2c46a':word==='OKE!'?'#a8dcc8':'#f0a58e');if(combo>=4)T(combo+' beruntun',200,356,22)}}
 }}}));
const ALL=[...GAMES,...JOGET];

/* ---------- panggung ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
#arena{position:fixed;inset:0;z-index:20;background:#111921;color:#ebeee7}
#mStage{position:absolute;inset:0;display:flex;flex-direction:column;gap:4px}
#arena .panel{flex:1;display:flex;flex-direction:column;min-height:0;background:none;border:0;border-radius:0}
#arena .mhud{min-height:58px;display:flex;align-items:center;gap:12px;padding:6px 12px;background:linear-gradient(115deg,#293f43,#203038 75%);border-bottom:1px solid #6d593e}
#arena .mhud button{padding:0 14px}#arena .mhud b{white-space:nowrap;font:bold 18px Georgia,serif;color:#ffe1a9}#arena .ms{font:bold 24px Georgia,serif;min-width:44px;text-align:right;color:#ebbb73}
#arena .mbar{flex:1;height:10px;border-radius:9px;background:#0e171d;border:1px solid #3c4950;overflow:hidden}#arena .mbar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#c78c46,#efc684)}
#arena .cv{flex:1;position:relative;min-height:0}#arena canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#arena .btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px 12px 16px;background:#182630;border-top:1px solid #6d593e}
#arena .btns button{height:clamp(60px,14vh,120px);font:bold clamp(18px,4.5vw,26px) Georgia,serif;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;border:1px solid #e58d70;border-radius:12px;box-shadow:0 5px 0 #0b1216;background:linear-gradient(#b9523d,#8c3528);color:#fff0dc;transition:none}
#arena .btns button+button{background:linear-gradient(#efc684,#c78c46);border-color:#f5cb89;color:#241b15}
#arena .btns button.on{transform:translateY(4px);box-shadow:0 1px 0 #0b1216;filter:brightness(1.15)}
#arena .duo .btns button{height:clamp(52px,11vh,100px)}
#arena .duo .panel:nth-child(2){order:-1;transform:rotate(180deg)}
@media(min-aspect-ratio:1/1){#arena .duo{flex-direction:row}#arena .duo .panel:nth-child(2){order:0;transform:none}}
#mEnd{position:absolute;inset:0;overflow-y:auto;display:grid;align-content:center;justify-items:stretch;gap:12px;padding:20px;width:min(100%,560px);margin:auto}
#mEnd h2{font:bold 38px Georgia,serif;color:#ebbb73;text-align:center;margin:0}#mEnd ul{list-style:none;margin:0;padding:0}#mEnd li{display:flex;justify-content:space-between;gap:12px;padding:9px 2px;border-bottom:1px solid #34444e}
#mHome{background:linear-gradient(#efc684,#c78c46);border-color:#f5cb89;color:#241b15;font-weight:bold}
</style>`);
const box=document.createElement('div');box.id='arena';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-label','Minigame');
box.innerHTML='<div id="mStage"></div><div id="mEnd" hidden><h2 id="mT"></h2><ul id="mL"></ul><button class="go" id="mHome">Kembali ke Tempat Latihan</button></div>';document.body.append(box);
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
  if(S.m==='intro'){g.fillStyle='#101a21d9';g.fillRect(b.l,b.t,b.r-b.l,b.b-b.t);const k=1+(calm?0:max(0,S.t-2.3)*2);
    T(S.g.n,200,86,30,'#f2c46a');at(200,170,k,0,()=>T(S.g.cmd,0,0,S.g.cmd.length>13?34:50));
    const ws=S.g.how.split(' ');let ln=['',''],q=0;for(const x of ws){if((ln[q]+x).length>24&&!q)q=1;ln[q]+=x+' '}T(ln[0].trim(),200,250,25);if(ln[1])T(ln[1].trim(),200,284,25);T(max(1,Math.ceil(S.t)),200,346,44,'#f2c46a')}
  if(S.m==='play'&&p.o.done&&S.n===2&&!panels[1-p.i].o.done)T('Tunggu lawan...',200,200,34);
  if(S.m==='result'){g.fillStyle='#101a21d9';g.fillRect(b.l,b.t,b.r-b.l,b.b-b.t);
    const r=S.res.at(-1),me=r[p.i];
    if(S.n===2){const o=r[1-p.i];T(me>o?'MENANG!':me<o?'KALAH!':'SERI!',200,110,58,me>=o?'#f2c46a':'#f0a58e');uyo(200,220,.9,{c:COL[p.i],pose:me>o?'lompat':me<o?'sedih':'',arms:me>=o?1:0,mouth:me>=o?1:.1,rot:me>o&&!calm?sin(tm*12)*.15:0});T(me+' lawan '+o,200,330,36)}
    else{T(me>=90?'GILA!':me>=60?'BERHASIL!':me>=40?'HAMPIR!':'HANCUR!',200,80,54,'#f2c46a');uyo(200,200,.95,{c:COL[0],pose:me>=60?'lompat':'sedih',arms:me>=60?1:0,mouth:me>=60?1:.1,sweat:me<60});T('Skor '+me,200,310,42);if(me<60)T('Butuh 60 untuk hadiah',200,352,24)}}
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
