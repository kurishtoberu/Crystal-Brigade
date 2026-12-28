// Jalankan: node test.js
const assert=require('node:assert'),G=require('./js/engine.js'),t=1e6;
// CI hanya mengecek sintaks .js di folder utama, jadi berkas di js/ dicek di sini.
const fs=require('node:fs');for(const f of fs.readdirSync(__dirname+'/js'))new(require('node:vm').Script)(fs.readFileSync(__dirname+'/js/'+f,'utf8'),{filename:'js/'+f});
{
 const hero=G.create('Status',0);
 assert.equal(G.statPoints(hero),0);
 assert.equal(G.raiseStat(hero,'str'),false);
 assert.equal(G.gainXP(hero,G.threshold(1)+G.threshold(2)),2);
 assert.equal(G.statPoints(hero),6);
 const hp=G.maxHP(hero),atk=G.getBonus(hero,'damage'),cp=G.maxCP(hero),dodge=G.dodgeRate(hero);
 for(const key of ['str','dex','int'])assert(G.raiseStat(hero,key));
 assert.equal(G.maxHP(hero),hp+5);
 assert.equal(G.getBonus(hero,'damage'),atk+1);
 assert.equal(G.maxCP(hero),cp+5);
 assert(Math.abs(G.dodgeRate(hero)-dodge-.005)<1e-9);
 assert.equal(G.raiseStat(hero,'gold'),false);
 const saved=G.migrate(JSON.parse(JSON.stringify(hero)));
 assert.deepStrictEqual(saved.stats,{str:1,dex:1,int:1});
 assert.equal(G.statPoints(saved),3);
 for(let i=0;i<3;i++)assert(G.raiseStat(saved,'int'));
 assert(!G.raiseStat(saved,'dex'));
 delete hero.stats;
 assert.equal(G.statPoints(G.migrate(hero)),6);
 hero.level=30;
 hero.stats.dex=62;
 assert.equal(G.dodgeRate(hero),.35);
 assert(!G.raiseStat(hero,'dex'));
}
const p=G.create('Uji',0);p.farm.plots=[null,null,null,null,null,null];p.farm.bag=[0,0,0];p.gold=100;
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
const q=G.create('Uji',0);assert.equal(G.getBonus(q,'damage'),2);G.trainReward(q,59);assert.equal(q.uyo,0);
q.xp=95;for(let i=0;i<3;i++)G.trainReward(q,80);assert.equal(q.level,2);assert.equal(G.getBonus(q,'damage'),4);
// simpanan v0.5 tetap terbaca, data rusak dibersihkan
const old=G.migrate({name:'Lama',element:'air',look:0,level:4,xp:0,gold:7,potions:1,boost:0,ownedPets:['fox'],activePet:'fox',completed:{}});
assert.equal(old.activePet,'fox');assert(old.ownedPets.includes('uyo'));assert.equal(old.gold,7);assert.equal(old.farm.plots.length,6);
old.farm.bag=['x',-3,2.5];old.farm.plots=[{c:9,t}];G.migrate(old);assert.deepEqual(old.farm.bag,[0,0,2]);assert.equal(old.farm.plots[0],null);
// ---------- aturan pertarungan ----------
const mid=()=>.5,M=id=>G.allMissions.find(m=>m.id===id),hero=(lv=5)=>{const h=G.create('Uji',0,undefined,'elyra','petarung');h.level=lv;h.gold=999;h.completed=Object.fromEntries(G.missions.map(m=>[m.id,1]));return h};
// kelincahan: ninja setara menyerang dulu, roh tidak
let h=hero(1);assert(G.begin(h,M('m2')).hp<G.maxHP(h));assert.equal(G.begin(h,M('m1')).hp,G.maxHP(h));
h=hero(4);for(let i=0;i<3;i++)G.trainTalent(h,'swift');assert.equal(G.begin(h,M('m2')).hp,G.maxHP(h));
// ilusi: tanpa damage, lawan tidur 2 giliran, bangun jika diserang
let f=G.begin(h,M('m4')),hp=f.hp;h.activePet=null;G.act(h,f,'gen',mid);assert.equal(f.enemyHP,M('m4').hp);G.act(h,f,'charge',mid);assert.equal(f.hp,hp);
f=G.begin(h,M('m4'));hp=f.hp;G.act(h,f,'gen',mid);G.act(h,f,'attack',mid);assert(f.hp<hp);assert.equal(G.act(h,f,'gen',mid),false);
// taijutsu memakai HP dan membuat lawan berdarah
f=G.begin(h,M('m1'));G.act(h,f,'tai',()=>.99);assert.equal(f.done||f.foe.bleed===2,true);
f=G.begin(h,M('m4'));f.hp=1;assert.equal(G.act(h,f,'tai',mid),false);
// jurus lawan tiap giliran ketiga: mengunci jurus, ditahan oleh Bertahan, dihapus ramuan
h=hero(2);h.activePet=null;const third=key=>{const b=G.begin(h,M('h2'));G.act(h,b,'charge',mid);G.act(h,b,'charge',mid);assert(G.foeReady(b));G.act(h,b,key,mid);return b};
assert.equal(third('guard').self.bind,undefined);f=third('charge');assert.equal(f.self.bind,2);assert.equal(G.act(h,f,'skill0',mid),false);assert(G.act(h,f,'potion',mid));assert.equal(f.self.bind,0);
// gulungan: semua bangsa boleh membeli semua jenis, dibatasi level dan gold saja
h=hero(3);for(const id of ['arus-mutiara','busur-kilat','bara-lotus'])assert(G.buyScroll(h,id));h.gold=0;assert.equal(G.buyScroll(h,'pilar-jade'),false);h.gold=999;
// teman: paling banyak dua, habis dipakai satu misi, tidak ikut arena
assert(G.hireAlly(h,'sena')&&G.hireAlly(h,'toma'));assert.equal(G.hireAlly(h,'rui'),false);assert.deepEqual(G.begin(h,M('a1')).allies,[]);assert.equal(h.allies.length,2);assert.deepEqual(G.begin(h,M('m1')).allies,['sena','toma']);assert.equal(h.allies.length,0);
// ujian: empat lawan, hadiah sekali di akhir, pangkat naik
h=hero(5);assert.equal(G.rank(h),'Petarung');const gold=h.gold;f=G.begin(h,G.exam);
for(let i=0;i<4;i++){assert.equal(f.stage,i);assert.equal(h.gold,gold);f.enemyHP=1;f.hp=G.maxHP(h);G.act(h,f,'attack',mid)}
assert.equal(f.result,'win');assert.equal(h.gold,gold+G.exam.gold);assert.equal(G.rank(h),'Penjaga');assert.equal(G.exam.next.length,3);
// hadiah harian sekali sehari
assert(G.claimDaily(h,'2026-1-1'));assert.equal(G.claimDaily(h,'2026-1-1'),null);assert(G.claimDaily(h,'2026-1-2'));
// pertarungan yang tersimpan sebelum aturan ini tetap bisa dilanjutkan
h=hero(2);f=JSON.parse(JSON.stringify({mission:{id:'m1',enemy:'Roh Bambu',type:'spirit',level:1,hp:85,atk:12,xp:55,gold:45},hp:100,cp:50,enemyHP:85,turn:1,cool:0,scrollCooldowns:{},burn:0,done:false,logs:[],last:'',result:null}));
assert(G.canTai(h,f)&&G.act(h,f,'attack',mid));
const lama=G.migrate({name:'Lama',element:'air',look:0,level:6,xp:0,gold:7,potions:1,boost:0,completed:{},talents:{power:2,vital:1,focus:1},learned:['bara-lotus','busur-kilat','pilar-jade']});
assert.deepEqual(lama.learned.filter(id=>!id.startsWith('j-')),['bara-lotus','busur-kilat','pilar-jade']);assert.equal(G.talentPoints(lama),1);
// ---------- bos harian, pandai besi, segel ----------
h=hero(3);h.activePet=null;const boss=M('b1');f=G.begin(h,boss);
assert.equal(G.foeMove(f),null);G.act(h,f,'charge',mid);assert.equal(G.foeMove(f).effect,'bind');f.foeTurns=4;assert.equal(G.foeMove(f),null);
// pukulan berat: menjatuhkan satu teman kecuali ditahan, dan Kabut Mimpi hanya satu giliran
for(const [key,n] of [['guard',2],['charge',1]]){const b=G.begin(h,boss);b.allies=['sena','toma'];b.hp=999;b.foeTurns=3;G.act(h,b,key,mid);assert.equal(b.allies.length,n)}
f=G.begin(h,boss);G.act(h,f,'gen',mid);assert.equal(f.foe.sleep,0);
// memulihkan diri tidak melebihi HP penuh
{const k=hero(5),b=G.begin(k,M('b2'));b.foeTurns=4;G.act(k,b,'charge',mid);assert.equal(b.enemyHP,M('b2').hp)}
// kalah boleh diulang, menang sekali sehari, bahan dipakai menempa
f=G.begin(h,boss);f.hp=1;f.foeTurns=0;G.act(h,f,'charge',mid);assert.equal(f.result,'lose');assert.equal(G.bossDone(h,boss),false);
f=G.begin(h,boss);f.enemyHP=1;G.act(h,f,'attack',mid);assert.equal(h.mats.kunai,2);assert(G.bossDone(h,boss));assert.equal(G.bossDone(h,boss,'2000-1-1'),false);assert.throws(()=>G.begin(h,boss));
h.gold=200;const dmg=G.getBonus(h,'damage');assert(G.forge(h,'kunai'));assert.equal(h.gold,140);assert.equal(h.mats.kunai,0);assert.equal(G.getBonus(h,'damage'),dmg+6);assert.equal(G.forge(h,'kunai'),false);
h.mats.kunai=99;h.gold=9999;while(G.forge(h,'kunai'));assert.equal(h.weapons.kunai,5);assert.equal(G.getBonus(h,'damage'),dmg+14);assert.equal(G.setGear(h,'palu'),false);
h.weapons.kunai=77;h.mats.kunai=-4;h.gear.push('palsu','palu');G.migrate(h);assert.deepEqual(h.gear,['kunai']);assert.equal(h.weapons.kunai,5);assert.equal(h.mats.kunai,undefined);
assert.deepEqual(G.checkSeal(['fajar','fajar','bulan','bintang'],['fajar','bulan','fajar','fajar']),['ok','near','near','no']);assert.equal(G.newSeal().length,4);assert(G.newSeal(()=>.99).every(id=>G.runes.some(r=>r.id===id)));
// ---------- perlengkapan 5 slot dan penampilan ----------
// satu item per slot, senjata toko dan senjata tempa saling menggantikan
assert(G.buyGear(h,'blade'));assert.deepEqual(h.gear,['kunai']);assert(G.setGear(h,'blade'));assert.deepEqual(h.gear,['blade']);assert(G.setGear(h,'kunai'));assert.deepEqual(h.gear,['kunai']);
assert.equal(G.buyGear(h,'palu'),false);assert(G.setGear(h,'robe'));assert.equal(h.gear.length,2);assert(G.setGear(h,'robe'));assert.deepEqual(h.gear,['kunai']);assert.equal(G.setGear(h,'crown'),false);
// simpanan lama: tiga perlengkapan dan senjata tempa tetap terpasang
const v6=G.migrate({name:'V6',element:'api',look:0,level:5,xp:0,gold:1,potions:0,boost:0,completed:{},gear:['charm','vest','seal'],weapons:{palu:2},weapon:'palu'});
assert.deepEqual([...v6.gear].sort(),['charm','palu','seal','vest']);assert(!('weapon'in v6));assert.equal(v6.ownedGear.includes('vest'),true);assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(v6))).gear,v6.gear);
assert.equal(v6.appearance,undefined);assert(G.setAppearance(v6,{gender:'x',hairStyle:99,hairColor:3,skinColor:-1},9));assert.deepEqual(v6.appearance,{gender:'pria',hairStyle:0,hairColor:3,skinColor:1});assert.equal(v6.look,0);
// ---------- bangsa dan tipe tempur ----------
const nation=(race,type,lv=1)=>{const h=G.create('Uji',0,undefined,race,type);h.level=lv;h.gold=999;h.activePet=null;h.completed={m1:1};return h};
assert.deepEqual(G.typesFor('mekara'),['petarung','penembak']);assert.deepEqual(G.typesFor('elyra'),['petarung','penembak','pemusat']);assert.deepEqual(G.typesFor('x'),[]);
assert.equal(G.maxHP(nation('mekara','penembak')),150);assert.equal(G.maxHP(nation('durgan','petarung',2)),156);
assert.equal(G.maxCP(nation('elyra','pemusat')),110);assert.equal(G.getBonus(nation('durgan','penembak'),'damage'),3);
{const a=nation('elyra','petarung'),c=nation('elyra','penembak');assert.equal(G.agility(c)-G.agility(a),3);assert(Math.abs(G.critRate(c)-G.critRate(a)-.06)<1e-9)}
// Pukulan Beruntun +25% untuk Petarung, semua jurus +15% untuk Pemusat
const deal=(h,key)=>{const b=G.begin(h,M('m2'));assert(G.act(h,b,key,mid));return b.lastTurn.damage};
assert.equal(deal(nation('elyra','penembak'),'tai'),33);assert.equal(deal(nation('elyra','petarung'),'tai'),41);
assert.equal(deal(nation('elyra','penembak'),'skill0'),32);assert.equal(deal(nation('elyra','pemusat'),'skill0'),37);
{const k=nation('elyra','pemusat');k.learned=['bara-lotus'];k.equipped=['bara-lotus'];assert.equal(deal(k,'scroll:bara-lotus'),52)}
// ganti tipe: bayar sekali, bangsa terkunci
h=nation('mekara','petarung');assert.equal(G.changeType(h,'pemusat'),false);assert(G.changeType(h,'penembak'));assert.equal(h.gold,849);assert.equal(G.changeType(h,'penembak'),false);assert.equal(h.gold,849);
h.gold=149;assert.equal(G.changeType(h,'petarung'),false);assert.equal(G.setNation(h,'elyra','petarung'),false);
assert.throws(()=>G.create('Uji',0,undefined,'mekara','pemusat'));
// simpanan lama dan simpanan rusak: progres aman, bangsa dipilih ulang
const kuno=G.migrate({name:'Kuno',element:'api',look:0,level:4,xp:9,gold:77,potions:1,boost:0,completed:{m1:2},race:'mekara',type:'pemusat'});
assert.deepEqual([kuno.race,kuno.type,kuno.level,kuno.gold,kuno.completed.m1],[null,null,4,77,2]);
assert.equal(G.changeType(kuno,'petarung'),false);assert(G.setNation(kuno,'durgan','pemusat'));assert.equal(kuno.gold,77);assert.equal(G.migrate(kuno).type,'pemusat');
// ---------- jurus pusaka ----------
const fight=(race,id,lv=1)=>{const h=nation(race,'penembak',lv);return [h,G.begin(h,M(id))]};
// Meriam Baja: tiga tembakan 15+4L, sekali per misi
{const [k,b]=fight('mekara','m2');const hps=[];assert(G.canPusaka(k,b));assert(G.act(k,b,'pusaka',mid));hps.push(b.enemyHP);assert.equal(G.canPusaka(k,b),false);assert.equal(G.act(k,b,'pusaka',mid),false);
for(let i=0;i<3;i++){G.act(k,b,'charge',mid);hps.push(b.enemyHP)}assert.deepEqual(hps,[131,112,93,93]);assert.equal(b.pusaka.left,0)}
// tembakan ke lawan tertidur hangus
{const [k,b]=fight('mekara','m2');b.foe.sleep=2;G.act(k,b,'pusaka',mid);assert.equal(b.enemyHP,150);assert.equal(b.pusaka.left,2);assert(b.logs.some(t=>t.includes('hangus')))}
assert.deepEqual(['mekara','durgan','elyra'].map(r=>G.pusakaPower(nation(r,'petarung',3))),[27,0,85]);
// Zirah Raksasa: separuh damage serangan selama 3 giliran, dikalikan dengan Bertahan
{const [k,b]=fight('durgan','m1');const lost=key=>{const x=b.hp;G.act(k,b,key,mid);return x-b.hp};assert.deepEqual([lost('pusaka'),lost('guard'),lost('charge'),lost('potion')<=0],[8,3,5,true])}
// luka tidak dikurangi zirah
{const [k,b]=fight('durgan','m1');b.self.bleed=1;const x=b.hp;G.act(k,b,'pusaka',mid);assert.equal(x-b.hp,15)}
// Roh Fajar: 55+10L tetap, tidak kritis, dan membangunkan lawan
{const [k,b]=fight('elyra','m2');b.foe.sleep=2;const cp=b.cp;G.act(k,b,'pusaka',()=>0);assert.equal(b.enemyHP,85);assert.equal(b.foe.sleep,0);assert.equal(b.cp,cp);assert.equal(b.lastTurn.critical,false)}
// terbawa ke lawan berikutnya, dan tetap bisa dipakai saat jurus terkunci
{const [k,b]=fight('mekara','exam',5);b.self.bind=2;b.enemyHP=1;assert(G.act(k,b,'pusaka',mid));assert.equal(b.stage,1);assert.equal(b.pusaka.left,2);assert.equal(G.canPusaka(k,b),false);const e=b.enemyHP;G.act(k,b,'charge',mid);assert.equal(e-b.enemyHP,35)}
// pertarungan lama tanpa data pusaka, dan pemain tanpa bangsa
{const [k,b]=fight('elyra','m2'),old=JSON.parse(JSON.stringify(b));delete old.pusaka;assert(G.act(k,old,'pusaka',mid));const n=G.create('Uji',0);assert.equal(G.act(n,G.begin(n,M('m1')),'pusaka',mid),false)}
// ---------- duel antarbangsa ----------
for(const r of G.races){const k=nation(r.id,'petarung',3),foes=['a1','a2'].map(id=>G.begin(k,M(id)).mission);
 assert.equal(new Set([r.id,...foes.map(m=>m.race)]).size,3);
 foes.forEach((m,i)=>{const o=M(['a1','a2'][i]);assert.deepEqual([m.id,m.type,m.hp,m.atk,m.gold,m.xp],[o.id,o.type,o.hp,o.atk,o.gold,o.xp]);assert.notEqual(m.enemy,o.enemy)})}
assert.equal(G.duelFor(nation('mekara','petarung'),M('m1')),M('m1'));assert.equal(M('a1').race,undefined);
// ---------- wujud bangsa: hanya Elyra punya pilihan wanita ----------
{const w={...G.appearanceDefault,gender:'wanita',hairColor:3},make=(r,t)=>G.create('Uji',0,w,r,t).appearance;
assert.equal(make('elyra','petarung').gender,'wanita');for(const r of ['mekara','durgan'])assert.deepEqual([make(r,'petarung').gender,make(r,'petarung').hairColor],['pria',3]);
const k=G.migrate({name:'Kuno',element:'api',look:0,level:4,xp:0,gold:7,potions:1,boost:0,completed:{},appearance:w});assert.equal(k.appearance.gender,'wanita');
assert(G.setNation(k,'durgan','petarung'));assert.equal(k.appearance.gender,'pria');G.setAppearance(k,w);assert.equal(k.appearance.gender,'pria')}
// cerita: misi berurutan, tiap level punya dua misi, dan teksnya lengkap
{const S=require('./js/story.js'),st=G.create('Uji',0,undefined,'durgan','petarung');st.level=10;
assert.equal(G.missions.length,20);for(let l=1;l<=10;l++)assert.equal(G.missions.filter(m=>m.level===l).length,2);
assert(G.missionOpen(st,G.missions[0]));assert(!G.missionOpen(st,G.missions[1]));assert.throws(()=>G.begin(st,G.missions[1]));
let s=G.begin(st,G.missions[0]);assert.equal(s.first,true);const g0=st.gold,r0=st.potions;s.enemyHP=1;G.act(st,s,'attack',()=>.5);assert.equal(st.gold-g0,G.missions[0].gold*2);assert.equal(st.potions-r0,1);
assert(G.missionOpen(st,G.missions[1])&&G.missionOpen(st,G.missions[0]));s=G.begin(st,G.missions[0]);assert.equal(s.first,false);const g1=st.gold;s.enemyHP=1;G.act(st,s,'attack',()=>.5);assert.equal(st.gold-g1,G.missions[0].gold);
// simpanan lama: misi lama tetap selesai, dan cerita lanjut dari misi baru pertama
const lm=G.migrate({name:'Lama',element:'api',look:0,level:7,xp:0,gold:1,potions:0,boost:0,completed:{m1:3,m2:1,m3:1,m4:1,m5:2},race:'elyra',type:'pemusat'});
assert.equal(G.missions.find(m=>!lm.completed[m.id]).id,'m6');assert(G.missionOpen(lm,M('m6'))&&G.missionOpen(lm,M('m5'))&&!G.missionOpen(lm,M('m7')));
const low=G.create('Uji',0);low.completed={m1:1,m2:1};assert(!G.missionOpen(low,M('m6')));
// dua misi per level cukup untuk naik level
for(let l=1;l<=9;l++)assert(G.missions.filter(m=>m.level===l).reduce((n,m)=>n+m.xp,0)>=G.threshold(l));
for(const m of G.missions){for(const k of ['before','after'])for(const r of G.races){const t=S.lines(m.id,k,r.id,'Uji');assert(t.length>=2,m.id+k);for(const [who,text] of t){assert(who===''||S.cast[who]||[m,...(m.next||[])].some(x=>x.enemy===who),m.id+' '+who);assert(typeof text==='string'&&text&&!/[{}]|undefined/.test(text),m.id+k)}}}
for(const m of G.allMissions)for(const x of [m,...(m.next||[])])assert(S.say[x.enemy]||m.kind==='arena',x.enemy);for(const n of ['Vektor-7','Brogan','Selune'])assert(S.say[n]);
assert.equal(S.chapters.flatMap(c=>c.levels).join(),'1,2,3,4,5,6,7,8,9,10')}
// jurus bangsa: dua jurus utama, efek yang dikenal, satu jurus baru tiap level, dan tidak ada sisa elemen
{const mk=(race,lv,t='petarung')=>{const h=G.create('Uji',0,undefined,race,t);h.level=lv;h.activePet=null;h.completed=Object.fromEntries(G.missions.map(m=>[m.id,1]));return G.migrate(h)};
const fx=fs.readFileSync(__dirname+'/js/battle-fx.js','utf8').match(/flying=\{(.*)\};/)[1];
for(const s of [...Object.values(G.kits).flat(),...G.jurus,...G.scrolls]){assert(G.effects[s.effect],s.name);assert(fx.includes(s.fx+':['),s.name);assert(!('element'in s))}
for(const x of G.allMissions)for(const f of [x,...(x.next||[])])assert(!('el'in f),f.enemy);
for(const r of G.races){assert.equal(G.kitOf(mk(r.id,1)).length,2);for(const key of ['skill0','skill1']){const h=mk(r.id,3),b=G.begin(h,M('m1'));assert(G.act(h,b,key,()=>.5));assert(b.lastTurn.damage>0)}
for(const t of G.typesFor(r.id))for(let l=2;l<=10;l++){const names=G.jurusFor(mk(r.id,l,t)).filter(s=>s.level===l);assert(l===3?names.length===0:names.length===1)}}
{const n=G.create('Uji',0),b=G.begin(n,M('m1'));assert.equal(G.act(n,b,'skill0',mid),false)}
assert.equal(G.burnTick(mk('mekara',1)),8);assert.equal(G.flowHeal(mk('elyra',1)),24);
// simpanan lama berelemen: jurus elemen ditukar di slot yang sama, gulungan dan progres tetap
{const e=G.migrate({name:'Lama',element:'api',look:0,level:8,xp:3,gold:70,potions:1,boost:0,completed:{m1:1},race:'mekara',type:'petarung',learned:['bara-lotus','j-api-4','j-api-6','j-petarung-2'],equipped:['j-api-6','bara-lotus','j-petarung-2']});
assert.deepEqual(e.equipped,['j-mekara-6','bara-lotus','j-petarung-2']);assert(e.learned.includes('j-mekara-4')&&e.learned.includes('j-mekara-8')&&!e.learned.some(id=>id.startsWith('j-api')));assert.deepEqual([e.level,e.gold,e.xp],[8,70,3])}
const up=G.create('Uji',0,undefined,'durgan','petarung');up.xp=G.threshold(1)-1;const b=G.begin(up,M('m1'));b.enemyHP=1;G.act(up,b,'attack',()=>.5);assert.equal(up.level,2);assert.deepEqual(b.jurus,['Tendangan Baja']);assert.deepEqual(up.equipped,['j-petarung-2']);
up.gold=999;assert(G.changeType(up,'penembak'));assert.deepEqual(up.equipped,['j-penembak-2']);assert(!up.learned.includes('j-petarung-2'));
// simpanan lama level tinggi langsung menguasai jurus levelnya; pilihan jurus lama tidak dibuang
const o=mk('durgan',8);assert.deepEqual(o.learned.length,6);const q=G.migrate({...o,learned:['bara-lotus'],equipped:['bara-lotus']});assert(q.equipped.includes('bara-lotus')&&q.learned.length===7)}
// temuan tinjauan: hadiah jurus level 3, slot terisi saat memilih bangsa, jurus gratis tidak bisa dibeli, dan pertarungan lama
{const t=G.create('Uji',0,undefined,'durgan','petarung');t.level=2;G.migrate(t);t.xp=G.threshold(2)-1;const b=G.begin(t,M('m1'));b.enemyHP=1;G.act(t,b,'attack',()=>.5);assert.deepEqual(b.jurus,['Ledakan Tambang']);
const n=G.migrate({name:'Lama',element:'air',look:0,level:8,xp:0,gold:500,potions:0,boost:0,completed:{}});assert(G.setNation(n,'elyra','pemusat'));assert.deepEqual(n.equipped,['j-elyra-8','j-pemusat-7','j-elyra-6','j-pemusat-5']);
assert.equal(G.buyScroll(n,'j-petarung-2'),false);assert.equal(n.gold,500);
const o={mission:{...M('m4')}},fresh=G.create('Uji',0);assert.equal(G.fixBattle(fresh,o).first,true);assert.equal(G.fixBattle({...fresh,completed:{m4:1}},{mission:{...M('m4')}}).first,false);assert.equal(G.fixBattle(fresh,null),null)}
// job lanjutan: setelah ujian, sesuai tipe, pertama gratis, dan hilang saat ganti tipe
{const J=(type,race='elyra')=>{const h=G.create('Uji',0,undefined,race,type);h.level=8;h.gold=400;h.activePet=null;h.exam=true;h.completed={m1:1};return G.migrate(h)};
assert.equal(G.jobs.length,6);for(const t of G.types)assert.equal(G.jobsFor({type:t.id}).length,2);
const a=J('petarung');a.exam=false;assert.equal(G.setJob(a,'perisai'),false);a.exam=true;assert.equal(G.setJob(a,'tabib'),false);
const hp=G.maxHP(a);assert(G.setJob(a,'perisai'));assert.equal(a.gold,400);assert.equal(G.maxHP(a),hp+40);assert(a.learned.includes('j-perisai'));assert.equal(G.setJob(a,'perisai'),false);
assert(G.setJob(a,'pendobrak'));assert.equal(a.gold,250);assert(!a.learned.includes('j-perisai')&&a.learned.includes('j-pendobrak'));assert.equal(G.maxHP(a),hp);
assert.equal(G.migrate(JSON.parse(JSON.stringify(a))).job,'pendobrak');assert(G.changeType(a,'penembak'));assert.equal(a.job,null);assert(!a.learned.includes('j-pendobrak'));
const poor=J('penembak');G.setJob(poor,'bidik');poor.gold=149;assert.equal(G.setJob(poor,'intai'),false);
const c=J('penembak'),c0=G.critRate(c),d0=G.dodgeRate(c);G.setJob(c,'bidik');assert(Math.abs(G.critRate(c)-c0-.08)<1e-9);G.setJob(c,'intai');assert(Math.abs(G.dodgeRate(c)-d0-.08)<1e-9);assert.equal(G.critRate(c),c0);
const loss=job=>{const h=J('petarung');if(job)G.setJob(h,job);const b=G.begin(h,M('m1'));b.enemyHP=b.mission.hp=9999;b.mission.atk=100;const x=b.hp;G.act(h,b,'charge',()=>.5);return x-b.hp};assert(loss('perisai')<loss());
const heal=J('pemusat');G.setJob(heal,'tabib');const b=G.begin(heal,M('m1'));b.enemyHP=b.mission.hp=9999;b.mission.atk=1;b.hp=100;G.act(heal,b,'charge',()=>.5);assert(b.hp>100);
const pow=job=>{const h=J('pemusat');if(job)G.setJob(h,job);const b=G.begin(h,M('m1'));b.enemyHP=b.mission.hp=9999;G.act(h,b,'skill0',()=>.5);return b.lastTurn.damage};assert(pow('perang')>pow());
for(const j of G.jobs){const h=J(j.type);G.setJob(h,j.id);h.equipped=['j-'+j.id];const b=G.begin(h,M('m1'));b.enemyHP=b.mission.hp=9999;assert(G.act(h,b,'scroll:j-'+j.id,()=>.5));assert(b.lastTurn.damage>0)}
for(const old of [{job:'palsu'},{job:'bidik'}])assert.equal(G.migrate({...J('petarung'),...old}).job,null)}
// tempat di peta dan kekuatan yang bisa dibeli dibatasi level, bukan gold
{const n=G.create('Uji',0,undefined,'durgan','petarung');n.gold=99999;const open=l=>Object.keys(G.placeLevel).filter(id=>G.placeOpen({level:l},id));
assert.deepEqual(open(1).sort(),['academy','hq','missions','shop']);for(let l=2;l<=5;l++)assert(open(l).length>open(l-1).length);assert.equal(open(5).length,11);assert(G.placeOpen(n,'profile')&&!G.placeOpen(n,'arena'));
assert(G.buy(n,'training'));assert.equal(G.buy(n,'training'),false);n.level=5;while(G.buy(n,'training'));assert.equal(n.boost,15);
const s=G.create('Uji',0);s.gold=999;assert.equal(G.adoptPet(s,'fox'),false);assert.equal(G.hireAlly(s,'sena'),false);assert.equal(s.gold,999);s.level=4;assert(G.adoptPet(s,'fox')&&G.hireAlly(s,'sena'))}
// ganti penampilan: pertama gratis, berikutnya memakai diamond, dan diamond tidak didapat dari bermain
{const w={gender:'pria',hairStyle:2,hairColor:3,skinColor:4},n=G.create('Uji',0,G.appearanceDefault,'durgan','petarung');assert.equal(n.diamond,0);n.gold=99999;
assert.equal(G.changeAppearance(n,w,1),false);assert.equal(n.appearance.hairColor,0);assert.equal(n.gold,99999);
n.diamond=G.appearancePrice;assert(G.changeAppearance(n,w,1));assert.equal(n.diamond,0);assert.deepEqual([n.appearance.hairColor,n.look],[3,1]);
assert(G.changeAppearance(n,w,1));assert.equal(n.diamond,0);assert.equal(G.changeAppearance(n,w,2),false);assert.equal(n.look,1);
const lama=G.migrate({name:'Lama',element:'api',look:0,level:4,xp:0,gold:7,potions:1,boost:0,completed:{}});assert.equal(lama.diamond,0);assert(G.changeAppearance(lama,w,1));assert.equal(G.changeAppearance(lama,G.appearanceDefault,0),false);
assert.equal(G.migrate({...n,diamond:-5}).diamond,0);assert.equal(G.migrate({...n,diamond:30}).diamond,30)}
// toko diamond: pesanan, pembayaran sekali, dan barang yang hanya mengubah tampilan
{const n=G.create('Uji',0,G.appearanceDefault,'elyra','petarung'),k=G.diamondPacks[1];n.gold=99999;
assert.equal(G.createOrder(n,'palsu'),null);const o=G.createOrder(n,k.id,1000);assert.equal(o.status,'menunggu');assert.deepEqual([o.diamond,o.price],[k.diamond+k.bonus,k.price]);assert.equal(n.diamond,0);
assert.equal(G.createOrder(n,k.id),null);assert.equal(G.payOrder(n,o.id,o.price-1),false);assert.equal(G.payOrder(n,'lain',o.price),false);assert.equal(n.diamond,0);
assert(G.payOrder(n,o.id,o.price));assert.equal(n.diamond,k.diamond+k.bonus);assert.equal(G.payOrder(n,o.id,o.price),false);assert.equal(n.diamond,k.diamond+k.bonus);assert.equal(G.cancelOrder(n,o.id),false);
const c=G.createOrder(n,k.id);assert.notEqual(c.id,o.id);assert(G.cancelOrder(n,c.id));assert.equal(G.payOrder(n,c.id,c.price),false);
n.diamond=0;assert.equal(G.buyCostume(n,'armor'),false);assert.equal(G.renamePlayer(n,'Baru'),false);assert.equal(n.name,'Uji');n.diamond=500;
const st=()=>JSON.stringify([G.maxHP(n),G.maxCP(n),G.getBonus(n,'damage'),G.agility(n)]),before=st();
assert.equal(G.setCostume(n,'armor'),false);assert(G.buyCostume(n,'armor'));assert.equal(n.diamond,500-G.costumePrice);assert.equal(G.buyCostume(n,'armor'),false);assert.equal(G.buyCostume(n,'blade'),false);assert.equal(st(),before);
assert.deepEqual(G.shownGear(n),['armor']);n.gear=['blade','robe'];assert.deepEqual(G.shownGear(n).sort(),['armor','blade']);assert(G.setCostume(n,null));assert.deepEqual(G.shownGear(n),n.gear);
const d=n.diamond;assert.equal(G.renamePlayer(n,'   '),false);assert.equal(G.renamePlayer(n,'Uji'),false);assert(G.renamePlayer(n,'  Nama Baru  '));assert.equal(n.name,'Nama Baru');assert.equal(n.diamond,d-G.renamePrice);
G.setCostume(n,'armor');const s=G.migrate(JSON.parse(JSON.stringify(n)));assert.deepEqual([s.orders,s.costumes,s.costume],[n.orders,['armor'],'armor']);
const x=G.migrate({...n,orders:[{id:'<b>',status:'lunas'},null,5],costumes:['palsu','blade'],costume:'vest'});assert.deepEqual([x.orders,x.costumes,x.costume],[[],[],null])}
// perang tambang: 5 serangan sehari, poin, hasil sekali, dan bonus gold 24 jam
{const N=()=>{const h=G.create('Uji',0,undefined,'durgan','petarung');h.level=6;h.activePet=null;h.completed={m1:1};return G.migrate(h)},mid=()=>.5,D='2026-1-1';
const n=N(),w=G.getWar(n,D,mid);assert.equal(w.left,5);assert.equal(w.score.durgan,0);assert(w.score.mekara>=40&&w.score.elyra<=55);assert.equal(G.getWar(n,D),w);
assert.equal(G.warFoe(n,'durgan'),null);assert.equal(G.claimWar(n),null);const low=N();low.level=4;G.getWar(low,D);assert.equal(G.warFoe(low,'elyra'),null);
const fight=(h,to,win)=>{const m=G.warFoe(h,to);assert.equal(m.race,to);const b=G.begin(h,m);assert.deepEqual(b.allies,[]);if(win){b.enemyHP=1;G.act(h,b,'attack',mid)}else{b.hp=1;b.mission.atk=999;b.enemyHP=9999;while(!b.done)G.act(h,b,'charge',()=>.99)}assert.equal(b.result,win?'win':'lose');return b};
const e0=w.score.elyra;fight(n,'elyra',true);assert.deepEqual([w.score.durgan,w.score.elyra,w.left],[20,e0-10,4]);assert.equal(n.completed.war,undefined);fight(n,'elyra',false);assert.deepEqual([w.score.elyra,w.left],[e0,3]);
const m0=w.score.mekara,q=G.begin(n,G.warFoe(n,'mekara')),L=n.losses;G.abandon(n,q);assert.deepEqual([w.score.mekara,w.left,n.losses],[m0+10,2,L+1]);
fight(n,'mekara',true);fight(n,'mekara',true);assert.equal(w.left,0);assert.equal(G.warFoe(n,'elyra'),null);
w.score.durgan=999;const g=n.gold,r=G.claimWar(n,1000);assert.equal(r.won,true);assert.equal(n.gold,g+r.gold);assert.equal(n.warBonus,1000+864e5);assert.equal(G.claimWar(n),null);
n.warBonus=Date.now()+1e6;let b=G.begin(n,M('m1')),g1=n.gold;b.enemyHP=1;G.act(n,b,'attack',mid);assert.equal(n.gold-g1,Math.round(M('m1').gold*1.2));assert.equal(b.earned,n.gold-g1);
n.warBonus=1;b=G.begin(n,M('m1'));g1=n.gold;b.enemyHP=1;G.act(n,b,'attack',mid);assert.equal(n.gold-g1,M('m1').gold);
const k=N();const kw=G.getWar(k,D,mid);kw.left=0;const kr=G.claimWar(k);assert.equal(kr.won,false);assert(kr.gold>0&&kr.gold<r.gold);assert.equal(k.warBonus,0);assert.equal(G.getWar(k,'2026-1-2').left,5);
const s=G.migrate(JSON.parse(JSON.stringify(n)));assert.deepEqual(s.war,n.war);for(const bad of [5,{day:D},{day:D,left:9,score:{}}])assert.equal(G.migrate({...N(),war:bad,warBonus:'x'}).war,null)}
// wujud khas bangsa: gambarnya ada, letaknya terdaftar, dan barang yang tidak cocok tidak bisa dipakai atau dibeli
{const art=fs.readFileSync(__dirname+'/js/gear-art.js','utf8');for(const [r,v] of Object.entries(G.variants))for(const id in v){const g=G.shopGears.find(x=>x.id===id);assert(G.gearFits({race:r},g),r+id);assert(fs.existsSync(__dirname+'/img/karakter/perlengkapan-'+r+'-'+id+'.png'),r+id);assert(art.includes("'"+r+'-'+id+"':[")||g.slot==='accessory',r+id)}
const body=fs.readFileSync(__dirname+'/js/appearance-art.js','utf8');for(const g of G.shopGears){if(g.slot==='weapon'){assert(fs.existsSync(__dirname+'/img/karakter/senjata-'+g.id+'.png'),g.id);assert(!g.race||body.includes("'"+g.id+"':["),g.id)}if(g.slot==='accessory')assert(fs.existsSync(__dirname+'/img/karakter/perlengkapan-'+g.id+'.png'),g.id)}
for(const r of G.races){const own=G.shopGears.filter(g=>g.race===r.id&&g.slot==='weapon');assert.equal(own.length,6);assert(own.every((g,i)=>!i||g.level>own[i-1].level&&g.damage>own[i-1].damage&&g.price>own[i-1].price))}
{const w=G.create('Uji',0,undefined,'elyra','petarung');w.level=9;w.gold=9999;const a=G.agility(w);assert.equal(G.buyGear(w,'mekara-pistol'),false);assert(G.buyGear(w,'elyra-belati')&&G.buyGear(w,'kompas'));assert.equal(G.agility(w),a+6)}
const n=G.create('Uji',0,undefined,'mekara','petarung');assert.equal(G.setGear(n,'scarf'),false);assert.equal(G.gearName(n,G.gears.find(g=>g.id==='hood')),'Visor Jingga');
n.gear=['scarf','band'];assert.deepEqual(G.migrate(n).gear,['band']);assert(n.ownedGear.includes('scarf'));
const e=G.create('Uji',0,undefined,'elyra','petarung');assert(G.setGear(e,'scarf'))}
// zirah khas bangsa: satu per bangsa, hanya untuk bangsanya, bukan kostum
{const own=G.shopGears.filter(g=>g.race&&g.slot==='body');assert.deepEqual(own.map(g=>g.race).sort(),G.races.map(r=>r.id).sort());assert(own.every(g=>g.slot==='body'&&g.level===9));assert(!G.costumes().some(g=>g.race));
const n=G.create('Uji',0,undefined,'durgan','petarung');n.gold=99999;n.level=8;assert.equal(G.buyGear(n,'zirah-durgan'),false);n.level=9;assert.equal(G.buyGear(n,'zirah-elyra'),false);assert(G.buyGear(n,'zirah-durgan'));assert(n.ownedGear.includes('zirah-durgan'))}
console.log('Semua tes lolos');
