// Jalankan: node test.js
const assert=require('node:assert'),G=require('./engine.js'),t=1e6;
const p=G.create('Uji','api',0);p.farm.plots=[null,null,null,null,null,null];p.farm.bag=[0,0,0];p.gold=100;
// tanam, siram, panen, racik
assert(G.tapPlot(p,0,t).ok);assert.equal(p.gold,96);assert.equal(G.plotPhase(p.farm.plots[0],t+19),'grow');
G.tapPlot(p,0,t);assert.equal(G.plotPhase(p.farm.plots[0],t+14),'ripe');assert.equal(G.tapPlot(p,0,t).ok,false);
G.tapPlot(p,0,t+14);assert.deepEqual(p.farm.bag,[2,0,0]);assert.equal(G.craftPotion(p),false);
p.farm.bag=[3,1,1];assert.equal(G.sellExtra(p),8);assert.equal(G.craftPotion(p),true);assert.equal(p.potions,4);assert.deepEqual(p.farm.bag,[0,0,0]);
// layu lalu diselamatkan: hasil separuh
p.farm.plots[1]={c:0,t:t-200};assert.equal(G.plotPhase(p.farm.plots[1],t),'wilt');G.tapPlot(p,1,t);G.tapPlot(p,1,t);assert.equal(p.farm.bag[0],1);
p.gold=0;assert.equal(G.tapPlot(p,2,t).ok,false);assert.equal(p.farm.plots[2],null);
// monyet
p.farm.plots[0]={c:0,t:t-21};p.farm.harvests=2;p.farm.raidAt=t-101;assert.equal(G.farmTick(p,t),'start');
let last;for(let i=0;i<40;i++)last=G.farmTick(p,t);assert.equal(last,'lost');assert.equal(G.plotPhase(p.farm.plots[0],t),'wilt');
// latihan, naik level, bonus Uyo
const q=G.create('Uji','api',0);assert.equal(G.getBonus(q,'damage'),2);G.trainReward(q,59);assert.equal(q.uyo,0);
q.xp=95;for(let i=0;i<3;i++)G.trainReward(q,80);assert.equal(q.level,2);assert.equal(G.getBonus(q,'damage'),4);
// simpanan v0.5 tetap terbaca, data rusak dibersihkan
const old=G.migrate({name:'Lama',element:'air',look:0,level:4,xp:0,gold:7,potions:1,boost:0,ownedPets:['fox'],activePet:'fox',completed:{}});
assert.equal(old.activePet,'fox');assert(old.ownedPets.includes('uyo'));assert.equal(old.gold,7);assert.equal(old.farm.plots.length,6);
old.farm.bag=['x',-3,2.5];old.farm.plots=[{c:9,t}];G.migrate(old);assert.deepEqual(old.farm.bag,[0,0,2]);assert.equal(old.farm.plots[0],null);
// ---------- aturan pertarungan ----------
const mid=()=>.5,M=id=>G.allMissions.find(m=>m.id===id),hero=(el='api',lv=5)=>{const h=G.create('Uji',el,0);h.level=lv;h.gold=999;return h};
// kelincahan: ninja setara menyerang dulu, roh tidak
let h=hero('api',1);assert(G.begin(h,M('m2')).hp<G.maxHP(h));assert.equal(G.begin(h,M('m1')).hp,G.maxHP(h));
h=hero('api',4);for(let i=0;i<3;i++)G.trainTalent(h,'swift');assert.equal(G.begin(h,M('m2')).hp,G.maxHP(h));
// ilusi: tanpa damage, lawan tidur 2 giliran, bangun jika diserang
let f=G.begin(h,M('m4')),hp=f.hp;h.activePet=null;G.act(h,f,'gen',mid);assert.equal(f.enemyHP,M('m4').hp);G.act(h,f,'charge',mid);assert.equal(f.hp,hp);
f=G.begin(h,M('m4'));hp=f.hp;G.act(h,f,'gen',mid);G.act(h,f,'attack',mid);assert(f.hp<hp);assert.equal(G.act(h,f,'gen',mid),false);
// taijutsu memakai HP dan membuat lawan berdarah
f=G.begin(h,M('m1'));G.act(h,f,'tai',()=>.99);assert.equal(f.done||f.foe.bleed===2,true);
f=G.begin(h,M('m4'));f.hp=1;assert.equal(G.act(h,f,'tai',mid),false);
// jurus lawan tiap giliran ketiga: mengunci jurus, ditahan oleh Bertahan, dihapus ramuan
h=hero('tanah',2);h.activePet=null;const third=key=>{const b=G.begin(h,M('h2'));G.act(h,b,'charge',mid);G.act(h,b,'charge',mid);assert(G.foeReady(b));G.act(h,b,key,mid);return b};
assert.equal(third('guard').self.bind,undefined);f=third('charge');assert.equal(f.self.bind,2);assert.equal(G.act(h,f,'skill0',mid),false);assert(G.act(h,f,'potion',mid));assert.equal(f.self.bind,0);
// batas dua elemen, tiga setelah ujian
h=hero('api',3);assert(G.buyScroll(h,'arus-mutiara'));assert.equal(G.buyScroll(h,'busur-kilat'),false);assert(G.buyScroll(h,'bara-lotus'));h.exam=true;assert(G.buyScroll(h,'busur-kilat'));
// teman: paling banyak dua, habis dipakai satu misi, tidak ikut arena
assert(G.hireAlly(h,'sena')&&G.hireAlly(h,'toma'));assert.equal(G.hireAlly(h,'rui'),false);assert.deepEqual(G.begin(h,M('a1')).allies,[]);assert.equal(h.allies.length,2);assert.deepEqual(G.begin(h,M('m1')).allies,['sena','toma']);assert.equal(h.allies.length,0);
// ujian: empat lawan, hadiah sekali di akhir, pangkat naik
h=hero('api',5);assert.equal(G.rank(h),'Petarung');const gold=h.gold;f=G.begin(h,G.exam);
for(let i=0;i<4;i++){assert.equal(f.stage,i);assert.equal(h.gold,gold);f.enemyHP=1;f.hp=G.maxHP(h);G.act(h,f,'attack',mid)}
assert.equal(f.result,'win');assert.equal(h.gold,gold+G.exam.gold);assert.equal(G.rank(h),'Penjaga');assert.equal(G.exam.next.length,3);
// hadiah harian sekali sehari
assert(G.claimDaily(h,'2026-1-1'));assert.equal(G.claimDaily(h,'2026-1-1'),null);assert(G.claimDaily(h,'2026-1-2'));
// pertarungan yang tersimpan sebelum aturan ini tetap bisa dilanjutkan
h=hero('api',2);f=JSON.parse(JSON.stringify({mission:{id:'m1',enemy:'Roh Bambu',type:'spirit',level:1,hp:85,atk:12,xp:55,gold:45},hp:100,cp:50,enemyHP:85,turn:1,cool:0,scrollCooldowns:{},burn:0,done:false,logs:[],last:'',result:null}));
assert(G.canTai(h,f)&&G.act(h,f,'attack',mid));
const lama=G.migrate({name:'Lama',element:'air',look:0,level:6,xp:0,gold:7,potions:1,boost:0,completed:{},talents:{power:2,vital:1,focus:1},learned:['bara-lotus','busur-kilat','pilar-jade']});
assert.equal(lama.learned.length,3);assert.equal(G.talentPoints(lama),1);
console.log('Semua tes lolos');
