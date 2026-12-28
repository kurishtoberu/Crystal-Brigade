(function(root){
// Efek jurus: nama, lambang, dan warna di kartu. `text` keterangan otomatis jurus bangsa, `rate` penyeimbang dayanya.
const effects={
 burn:{name:'Membakar',symbol:'✹',color:'#fa7445',rate:1.05,text:'Lawan terbakar 2 giliran.',detail:'Membakar lawan selama 2 giliran. Damage bara naik setiap level.'},
 stun:{name:'Melumpuhkan',symbol:'ϟ',color:'#ecc360',rate:.92,text:'Peluang stun 55%.',detail:'Peluang 55% membuat lawan kehilangan giliran. Bos kebal.'},
 guard:{name:'Bertahan',symbol:'◆',color:'#c89b71',rate:.98,text:'Damage masuk berkurang 70%.',detail:'Mengurangi damage balasan sebesar 70% setelah jurus digunakan.'},
 bleed:{name:'Melukai',symbol:'✖',color:'#df725a',rate:1,text:'Lawan berdarah 3 giliran.',detail:'Lawan kehilangan HP selama 3 giliran. Damage luka naik setiap level.'},
 heal:{name:'Memulihkan',symbol:'✚',color:'#80c79a',rate:.95,text:'Memulihkan HP dan menghapus luka serta bara.',detail:'Memulihkan HP sambil menyerang. Pemulihannya naik setiap level.'},
 evade:{name:'Menghindar',symbol:'≋',color:'#79d6c0',rate:.92,text:'Peluang menghindar 75%.',detail:'Peluang 75% menghindari serangan balasan.'},
 energy:{name:'Mengisi energi',symbol:'◉',color:'#6bb6e8',rate:.92,text:'Mengembalikan 20 energi.',detail:'Mengembalikan 20 energi setelah menyerang.'}
};
// Dua jurus utama tiap bangsa. `fx` adalah nama gambar di js/battle-fx.js.
const kits={
 mekara:[{name:'Tembakan Plasma',cost:22,power:35,effect:'burn',fx:'peluru',desc:'Peluru plasma panas. Lawan terbakar 2 giliran.'},{name:'Kejut Tegangan',cost:40,power:64,effect:'stun',fx:'petir',desc:'Sengatan listrik dari telapak tangan. Peluang stun 55%.',level:3}],
 durgan:[{name:'Palu Batu',cost:20,power:30,effect:'guard',fx:'batu',desc:'Hantaman palu yang memunculkan dinding batu. Damage masuk berkurang 70%.'},{name:'Ledakan Tambang',cost:38,power:62,effect:'bleed',fx:'api',desc:'Bubuk tambang yang meledak. Lawan berdarah 3 giliran.',level:3}],
 elyra:[{name:'Panah Cahaya',cost:22,power:29,effect:'heal',fx:'cahaya',desc:'Cahaya tajam yang juga memulihkan HP.'},{name:'Sayap Fajar',cost:37,power:57,effect:'evade',fx:'angin',desc:'Menyerang sambil melayang. Peluang menghindar 75%.',level:3}]
};
const kitOf=p=>kits[p.race]||[];
// Scrolls are one-time, fixed-price acquisitions using only earned game gold.
const scrolls=[
 {id:'bara-lotus',name:'Teratai Bara',fx:'api',level:1,price:70,cost:28,power:42,cooldown:2,effect:'burn',desc:'Ledakan kelopak api dan bara selama 2 giliran.'},
 {id:'arus-mutiara',name:'Arus Mutiara',fx:'air',level:1,price:65,cost:26,power:33,cooldown:2,effect:'heal',desc:'Gelombang air dan pemulihan HP.'},
 {id:'sabit-fajar',name:'Sabit Fajar',fx:'angin',level:1,price:65,cost:25,power:37,cooldown:2,effect:'evade',desc:'Pusaran angin dengan peluang menghindar 75%.'},
 {id:'busur-kilat',name:'Busur Kilat',fx:'petir',level:1,price:75,cost:30,power:46,cooldown:2,effect:'stun',desc:'Sambaran petir dengan peluang stun 55%.'},
 {id:'pilar-jade',name:'Pilar Giok',fx:'batu',level:1,price:65,cost:25,power:35,cooldown:2,effect:'guard',desc:'Pilar batu dan pengurangan damage masuk 70%.'},
 {id:'matahari-giok',name:'Matahari Giok',fx:'api',level:3,price:175,cost:43,power:75,cooldown:3,effect:'burn',desc:'Bara besar dan efek bara selama 2 giliran.'},
 {id:'pasang-samudra',name:'Pasang Samudra',fx:'air',level:3,price:160,cost:39,power:61,cooldown:3,effect:'heal',desc:'Gelombang besar dan pemulihan HP.'},
 {id:'topan-sakura',name:'Topan Kelopak',fx:'angin',level:3,price:165,cost:38,power:67,cooldown:3,effect:'evade',desc:'Badai kelopak dengan peluang menghindar 75%.'},
 {id:'guntur-bintang',name:'Guntur Bintang',fx:'petir',level:3,price:180,cost:45,power:80,cooldown:3,effect:'stun',desc:'Guntur besar dengan peluang stun 55%.'},
 {id:'benteng-obsidian',name:'Benteng Obsidian',fx:'batu',level:3,price:165,cost:38,power:64,cooldown:3,effect:'guard',desc:'Pilar obsidian dan pengurangan damage masuk 70%.'}
];
// Jurus gratis yang terbuka saat naik level: bangsa di level genap (4-10), tipe tempur di level 2, 5, 7, 9.
const jurusAt=(owner,key,level,step,name,effect,desc,fx)=>({id:'j-'+key+'-'+level,name,[owner]:key,level,cost:[24,40,44,52,60][step],power:Math.round([40,76,88,104,122][step]*effects[effect].rate),cooldown:[2,3,3,4,5][step],effect,desc,fx});
const raceJurus=(key,rows)=>rows.map(([name,effect,fx,desc],i)=>jurusAt('race',key,[4,6,8,10][i],i+1,name,effect,desc+' '+effects[effect].text,fx));
const typeJurus=(key,names,effect,fx,desc)=>names.map((name,i)=>jurusAt('type',key,[2,5,7,9][i],i,name,effect,desc,fx));
const jurus=[
 ...raceJurus('mekara',[['Roket Bahu','burn','peluru','Roket kecil dari kedua bahu.'],['Jaring Listrik','stun','petir','Kabel bertegangan yang menjerat lawan.'],['Bor Plasma','burn','peluru','Bor panas yang menembus baja.'],['Badai Tegangan','stun','petir','Semua daya reaktor dilepas sekaligus.']]),
 ...raceJurus('durgan',[['Dinding Granit','guard','batu','Lempeng granit yang didorong ke arah lawan.'],['Pecahan Bijih','bleed','batu','Pecahan bijih tajam dari tungku.'],['Gempa Terowongan','guard','batu','Hentakan yang mengguncang tanah.'],['Runtuhan Gunung','bleed','api','Satu gudang bubuk tambang diledakkan.']]),
 ...raceJurus('elyra',[['Tirai Cahaya','evade','cahaya','Kilau yang menyilaukan lawan.'],['Nyanyian Roh','heal','roh','Roh penjaga datang menyerang.'],['Tarian Sayap','evade','angin','Tebasan berputar dari udara.'],['Fajar Abadi','heal','cahaya','Cahaya pagi memenuhi medan perang.']]),
 ...typeJurus('petarung',['Tendangan Baja','Siku Penghancur','Terjangan Banteng','Seratus Pukulan'],'bleed','tebas','Pukulan keras, lawan berdarah 3 giliran.'),
 ...typeJurus('penembak',['Tembakan Cepat','Peluru Pantul','Bidikan Sunyi','Hujan Peluru'],'evade','peluru','Menembak sambil menjauh, peluang menghindar 75%.'),
 ...typeJurus('pemusat',['Percik Energi','Gelombang Pusat','Lingkar Cahaya','Ledakan Inti'],'energy','hampa','Serangan energi yang mengembalikan 20 energi.'),
 {id:'j-pendobrak',name:'Palu Runtuh',job:'pendobrak',fx:'batu',level:5,cost:46,power:112,cooldown:4,effect:'bleed',desc:'Hantaman penghancur, lawan berdarah 3 giliran.'},
 {id:'j-perisai',name:'Dinding Baja',job:'perisai',fx:'tebas',level:5,cost:40,power:88,cooldown:3,effect:'guard',desc:'Menyerang dari balik perisai, damage masuk berkurang 70%.'},
 {id:'j-bidik',name:'Tembakan Inti',job:'bidik',fx:'peluru',level:5,cost:46,power:108,cooldown:4,effect:'stun',desc:'Membidik titik lemah dengan peluang stun 55%.'},
 {id:'j-intai',name:'Langkah Senyap',job:'intai',fx:'tebas',level:5,cost:40,power:92,cooldown:3,effect:'evade',desc:'Menyerang dari titik buta, peluang menghindar 75%.'},
 {id:'j-perang',name:'Badai Hampa',job:'perang',fx:'hampa',level:5,cost:48,power:106,cooldown:4,effect:'burn',desc:'Ledakan energi yang membakar lawan 2 giliran.'},
 {id:'j-tabib',name:'Cahaya Penyembuh',job:'tabib',fx:'cahaya',level:5,cost:42,power:82,cooldown:3,effect:'heal',desc:'Menyerang dengan cahaya sambil memulihkan HP.'}
];
const jurusFor=p=>jurus.filter(s=>s.job?s.job===p.job:s.race?s.race===p.race:s.type===p.type).sort((a,b)=>a.level-b.level);
const scrollById=Object.fromEntries([...scrolls,...jurus].map(s=>[s.id,s])), equipLimit=4;
// Jurus level milik bangsa atau tipe lain dilepas (misalnya setelah ganti tipe). Yang baru dipasang bila `equip` dan slotnya kosong.
function grantJurus(p,equip){
 const mine=jurusFor(p).filter(s=>s.level<=p.level).map(s=>s.id),keep=id=>!id.startsWith('j-')||mine.includes(id),fresh=mine.filter(id=>!p.learned.includes(id));
 p.learned=[...p.learned.filter(keep),...fresh];p.equipped=p.equipped.filter(keep);
 if(equip)p.equipped=[...p.equipped,...fresh].slice(0,equipLimit);
 return fresh.map(id=>scrollById[id].name);
}
// Bara dan pemulihan ikut naik bersama level, supaya jurusnya tidak tertinggal.
const burnTick=p=>6+p.level*2,flowHeal=p=>20+p.level*4;
const pets=[
 {id:'uyo',name:'Uyo',icon:'',price:0,damage:0,hp:0,cp:0,desc:'Makin kuat lewat minigame · memukul tiap 3 giliran'},
 {id:'fox',name:'Rubah Senja',icon:'🦊',price:120,damage:4,hp:0,cp:0,desc:'+4 daya serangan · membakar lawan tiap 3 giliran'},
 {id:'owl',name:'Burung Rembulan',icon:'🦉',price:120,damage:0,hp:0,cp:14,desc:'+14 energi · memulihkan 16 energi tiap 3 giliran'},
 {id:'turtle',name:'Kura Giok',icon:'🐢',price:120,damage:0,hp:26,cp:0,desc:'+26 HP · memulihkan 18 HP tiap 3 giliran'}
];
const gearSlots=[{id:'head',name:'Kepala',icon:'◈'},{id:'body',name:'Pakaian',icon:'▣'},{id:'back',name:'Punggung',icon:'❖'},{id:'weapon',name:'Senjata',icon:'✦'},{id:'accessory',name:'Aksesori',icon:'⬡'}];
const shopGears=[
 {id:'band',slot:'head',name:'Ikat Dahi Awan',price:0,level:1,damage:0,hp:6,cp:0,color:'#8ea8ba'},
 {id:'hood',slot:'head',name:'Tudung Rembulan',price:105,level:2,damage:0,hp:14,cp:8,color:'#a899dc'},
 {id:'crown',slot:'head',name:'Mahkota Fajar',price:235,level:5,damage:3,hp:26,cp:16,color:'#fac477'},
 {id:'robe',slot:'body',name:'Jubah Murid',price:0,level:1,damage:0,hp:10,cp:0,color:'#648b9b'},
 {id:'vest',slot:'body',name:'Rompi Penjaga',price:150,level:2,damage:0,hp:32,cp:0,color:'#6ccaad'},
 {id:'rimba',slot:'body',name:'Baju Rimba',price:120,level:2,damage:0,hp:24,cp:0,color:'#6f9a55'},
 {id:'bara',slot:'body',name:'Baju Bara',price:180,level:3,damage:2,hp:18,cp:0,color:'#c4763c'},
 {id:'salju',slot:'body',name:'Jubah Salju',price:230,level:4,damage:0,hp:26,cp:12,color:'#d5dcec'},
 {id:'armor',slot:'body',name:'Baju Zirah Aurora',price:290,level:6,damage:5,hp:65,cp:0,color:'#c8a9ed'},
 // Zirah khas bangsa: hanya bisa dibeli bangsanya sendiri.
 {id:'zirah-mekara',race:'mekara',slot:'body',name:'Rangka Benteng Mekara',price:650,level:9,damage:6,hp:100,cp:0,color:'#61b5ed'},
 {id:'zirah-durgan',race:'durgan',slot:'body',name:'Zirah Tungku Durgan',price:650,level:9,damage:9,hp:82,cp:0,color:'#e0a04f'},
 {id:'zirah-elyra',race:'elyra',slot:'body',name:'Zirah Cahaya Elyra',price:650,level:9,damage:7,hp:80,cp:20,color:'#8fd6a0'},
 {id:'scarf',not:'mekara',slot:'back',name:'Selendang Embun',price:0,level:1,damage:0,hp:0,cp:5,color:'#83b7ce'},
 {id:'seal',slot:'back',name:'Segel Energi',price:170,level:3,damage:0,hp:0,cp:18,color:'#71b1ea'},
 {id:'wings',slot:'back',name:'Sayap Giok Astral',price:280,level:5,damage:3,hp:12,cp:30,color:'#80e6c2'},
 {id:'wand',slot:'weapon',name:'Tongkat Kabut',price:0,level:1,damage:2,hp:0,cp:0,color:'#9ac5d8'},
 {id:'blade',slot:'weapon',name:'Bilah Cahaya Surya',price:125,level:2,damage:4,hp:0,cp:0,color:'#f0b875'},
 {id:'scepter',slot:'weapon',name:'Tongkat Bintang Ungu',price:275,level:5,damage:8,hp:0,cp:12,color:'#bd91fa'},
 // Senjata khas bangsa. Cara menggenggamnya di `hold` pada js/appearance-art.js.
 {id:'mekara-pedang',race:'mekara',slot:'weapon',name:'Pedang Plasma',price:150,level:2,damage:5,hp:0,cp:0,color:'#61b5ed'},
 {id:'mekara-pistol',race:'mekara',slot:'weapon',name:'Revolver Baja',price:200,level:3,damage:6,hp:0,cp:0,agi:2,color:'#61b5ed'},
 {id:'mekara-palu',race:'mekara',slot:'weapon',name:'Palu Hidrolik',price:260,level:4,damage:7,hp:10,cp:0,color:'#61b5ed'},
 {id:'mekara-senapan',race:'mekara',slot:'weapon',name:'Senapan Rel',price:380,level:6,damage:10,hp:0,cp:0,agi:3,color:'#61b5ed'},
 {id:'mekara-gergaji',race:'mekara',slot:'weapon',name:'Gergaji Putar',price:480,level:7,damage:12,hp:12,cp:0,color:'#61b5ed'},
 {id:'mekara-tombak',race:'mekara',slot:'weapon',name:'Tombak Tegangan',price:600,level:8,damage:14,hp:0,cp:18,color:'#61b5ed'},
 {id:'durgan-pedang',race:'durgan',slot:'weapon',name:'Pedang Tambang',price:150,level:2,damage:5,hp:0,cp:0,color:'#e0a04f'},
 {id:'durgan-beliung',race:'durgan',slot:'weapon',name:'Beliung Kristal',price:200,level:3,damage:6,hp:10,cp:0,color:'#e0a04f'},
 {id:'durgan-kapak',race:'durgan',slot:'weapon',name:'Kapak Dua Mata',price:260,level:4,damage:7,hp:10,cp:0,color:'#e0a04f'},
 {id:'durgan-gada',race:'durgan',slot:'weapon',name:'Gada Ambar',price:380,level:6,damage:10,hp:18,cp:0,color:'#e0a04f'},
 {id:'durgan-senapan',race:'durgan',slot:'weapon',name:'Senapan Corong',price:480,level:7,damage:12,hp:0,cp:0,agi:3,color:'#e0a04f'},
 {id:'durgan-palu',race:'durgan',slot:'weapon',name:'Palu Tungku',price:600,level:8,damage:14,hp:28,cp:0,color:'#e0a04f'},
 {id:'elyra-pedang',race:'elyra',slot:'weapon',name:'Pedang Lengkung',price:150,level:2,damage:5,hp:0,cp:0,color:'#f0d890'},
 {id:'elyra-belati',race:'elyra',slot:'weapon',name:'Belati Kembar',price:200,level:3,damage:6,hp:0,cp:0,agi:3,color:'#f0d890'},
 {id:'elyra-tongkat',race:'elyra',slot:'weapon',name:'Tongkat Cahaya',price:260,level:4,damage:7,hp:0,cp:10,color:'#f0d890'},
 {id:'elyra-busur',race:'elyra',slot:'weapon',name:'Busur Fajar',price:380,level:6,damage:10,hp:0,cp:0,agi:3,color:'#f0d890'},
 {id:'elyra-tombak',race:'elyra',slot:'weapon',name:'Tombak Ametis',price:480,level:7,damage:12,hp:0,cp:12,color:'#f0d890'},
 {id:'elyra-surya',race:'elyra',slot:'weapon',name:'Tongkat Surya',price:600,level:8,damage:14,hp:0,cp:22,color:'#f0d890'},
 {id:'bead',not:'mekara',slot:'accessory',name:'Manik Sungai',price:0,level:1,damage:0,hp:0,cp:4,color:'#82d1c8'},
 {id:'charm',slot:'accessory',name:'Liontin Angin',price:100,level:1,damage:3,hp:0,cp:0,color:'#9cddac'},
 {id:'moonstone',slot:'accessory',name:'Kristal Bulan',price:210,level:4,damage:4,hp:10,cp:22,color:'#bba7ef'},
 {id:'cincin-besi',slot:'accessory',name:'Cincin Besi',price:40,level:1,damage:0,hp:8,cp:0,color:'#9aa3ab'},
 {id:'taring',slot:'accessory',name:'Kalung Taring Ambar',price:120,level:2,damage:3,hp:8,cp:0,color:'#e0a04f'},
 {id:'kompas',slot:'accessory',name:'Kompas Perak',price:160,level:3,damage:2,hp:0,cp:8,agi:3,color:'#b8c6d0'},
 {id:'rubi',slot:'accessory',name:'Kalung Rubi',price:280,level:5,damage:6,hp:16,cp:0,color:'#e0607a'},
 {id:'cincin-ambar',slot:'accessory',name:'Cincin Ambar',price:360,level:6,damage:6,hp:30,cp:0,color:'#f0b04a'},
 {id:'cincin-ungu',slot:'accessory',name:'Cincin Ametis',price:420,level:7,damage:6,hp:10,cp:32,color:'#b48cf0'},
 {id:'gelang-mekara',race:'mekara',slot:'accessory',name:'Gelang Arus',price:560,level:8,damage:7,hp:36,cp:14,color:'#61b5ed'},
 {id:'gelang-durgan',race:'durgan',slot:'accessory',name:'Gelang Perunggu',price:560,level:8,damage:7,hp:50,cp:0,color:'#e0a04f'},
 {id:'gelang-elyra',race:'elyra',slot:'accessory',name:'Gelang Surya',price:560,level:8,damage:7,hp:20,cp:30,color:'#f0d890'}
];
const talents=[
 {id:'power',name:'Kekuatan Batin',icon:'✹',desc:'+2 daya serangan per poin'},
 {id:'vital',name:'Ketahanan Jiwa',icon:'◆',desc:'+12 HP maksimum per poin'},
 {id:'focus',name:'Fokus Batin',icon:'◉',desc:'+8 energi maksimum per poin'},
 {id:'swift',name:'Langkah Angin',icon:'≋',desc:'+2 kelincahan dan +1% menghindar per poin'},
 {id:'spark',name:'Naluri Petir',icon:'ϟ',desc:'+1,5% peluang kritis per poin'}
];
// Teman bayaran: ikut satu misi, bertindak setiap giliran.
const allies=[
 {id:'sena',name:'Sena',icon:'✦',price:40,desc:'Wakil Elyra. Menyerang lawan setiap giliran'},
 {id:'toma',name:'Toma',icon:'✚',price:40,desc:'Wakil Durgan. Memulihkan HP setiap giliran'},
 {id:'rui',name:'Rui',icon:'ϟ',price:60,desc:'Wakil Mekara. Tiap 3 giliran melumpuhkan lawan, atau memukul bos'}
];
// Senjata tempa memakai bahan bos. Tiap tingkat menambah damage sebesar `per`.
const weapons=[
 {id:'kunai',name:'Belati Kabut',mat:'Taring Kabut',gold:60,level:1,damage:6,per:2,hp:0,cp:0,color:'#9fd8e8'},
 {id:'palu',name:'Palu Inti Batu',mat:'Inti Batu',gold:90,level:1,damage:8,per:2,hp:24,cp:0,color:'#e0784f'},
 {id:'kipas',name:'Kipas Badai',mat:'Bulu Badai',gold:120,level:1,damage:11,per:3,hp:0,cp:0,agi:4,color:'#b79cf0'},
 {id:'tombak',name:'Tombak Senja',mat:'Permata Senja',gold:160,level:1,damage:14,per:3,hp:0,cp:16,color:'#f2a65a'}
].map(w=>({...w,slot:'weapon',forge:true}));
const gears=[...shopGears,...weapons];
// Nama dan wujud khas bangsa untuk barang yang sama. Gambarnya img/karakter/perlengkapan-<bangsa>-<id>.png, letaknya di js/gear-art.js.
const variants={
 mekara:{band:'Headset Antena',hood:'Visor Jingga',crown:'Helm Sirkuit',wings:'Ransel Jet',charm:'Kalung Roda Gigi'},
 durgan:{band:'Kacamata Tambang',hood:'Helm Tambang',crown:'Helm Tanduk',scarf:'Ransel Tambang',wings:'Perisai Gunung',charm:'Kalung Palu'},
 elyra:{band:'Tiara Sulur',hood:'Tiara Bersayap',crown:'Mahkota Surya',scarf:'Jubah Ungu',wings:'Sayap Cahaya',charm:'Kalung Surya'}
};
const gearName=(p,g)=>variants[p.race]?.[g.id]||g.name;
// `race`: hanya untuk bangsa itu. `not`: tidak cocok dan disembunyikan dari bangsa itu.
const gearFits=(p,g)=>(!g.race||g.race===p.race)&&(!g.not||g.not!==p.race);
const equippedGear=(p,slot)=>gears.find(g=>g.slot===slot&&p.gear?.includes(g.id));
const gearStat=(p,g,stat)=>stat==='damage'&&g.forge?weaponDamage(g,p.weapons?.[g.id]||1):g[stat]||0;
const gearText=(p,g)=>[['damage','daya serangan'],['hp','HP'],['cp','energi'],['agi','kelincahan']].map(([k,n])=>gearStat(p,g,k)?'+'+gearStat(p,g,k)+' '+n:'').filter(Boolean).join(' · ');
const weaponMax=5,sealSize=4,sealTries=7;
const weaponDamage=(w,lv)=>w.damage+Math.max(0,lv-1)*w.per;
const forgeCost=(p,w)=>{const lv=p.weapons[w.id]||0;return lv>=weaponMax?null:{mats:lv+(lv?1:2),gold:w.gold*(lv+1)}};
const allyLimit=2,examBonus=3;
const taiCost=10,genCost=24,genLevel=2;
const statusName={burn:'Terbakar',bleed:'Berdarah',bind:'Jurus terkunci',sleep:'Tertidur'};
const dailyPrizes=[{gold:30},{gold:50},{gold:100},{potions:1},{potions:2},{xp:40}];
const schools=[
 {id:'cedar',name:'Perguruan Cemara',icon:'♧',desc:'Tradisi para pelindung hutan.'},
 {id:'moon',name:'Perguruan Rembulan',icon:'☾',desc:'Mempelajari keseimbangan dan ketenangan.'},
 {id:'sun',name:'Perguruan Fajar',icon:'☀',desc:'Menghargai semangat dan ketekunan.'}
];
// Bangsa terkunci setelah dipilih, tipe tempur boleh diganti. `tone` mengganti warna kulit, `height` tinggi badan,
// `genders` wujud yang tersedia, `bare` berarti badan utuh tanpa rambut dan baju bawaan.
const races=[
 {id:'mekara',name:'Mekara',desc:'Manusia mesin yang percaya pada baja. Tidak mengenal sihir.',hp:30,damage:0,cp:0,tone:'#8fa3b3',height:1,genders:['pria'],bare:true,skill:{name:'Meriam Baja',desc:'Menembak otomatis 3 giliran.'}},
 {id:'durgan',name:'Durgan',desc:'Bangsa cebol, ahli tambang dan pembuat mesin.',hp:0,damage:3,cp:0,tone:null,height:.66,genders:['pria'],skill:{name:'Zirah Raksasa',desc:'Damage serangan lawan berkurang 50% selama 3 giliran.'}},
 {id:'elyra',name:'Elyra',desc:'Bangsa tinggi bertelinga runcing, pemuja cahaya.',hp:0,damage:0,cp:15,tone:null,height:1,genders:['pria','wanita'],skill:{name:'Roh Fajar',desc:'Memanggil roh untuk satu serangan besar.'}}
];
const types=[
 {id:'petarung',name:'Petarung',desc:'+6 HP per level · Pukulan Beruntun +25%'},
 {id:'penembak',name:'Penembak',desc:'+3 kelincahan · +6% kritis'},
 {id:'pemusat',name:'Pemusat',desc:'+15 energi · semua jurus +15%'}
];
// Job lanjutan terbuka setelah ujian. Pilihan pertama gratis, ganti job seharga `typePrice`.
const jobs=[
 {id:'pendobrak',type:'petarung',name:'Pendobrak',damage:8,desc:'+8 daya serangan'},
 {id:'perisai',type:'petarung',name:'Perisai',hp:40,armor:.1,desc:'+40 HP · damage serangan lawan -10%'},
 {id:'bidik',type:'penembak',name:'Juru Bidik',crit:.08,desc:'+8% kritis'},
 {id:'intai',type:'penembak',name:'Pengintai',dodge:.08,desc:'+8% menghindar'},
 {id:'perang',type:'pemusat',name:'Penyihir Perang',skill:.1,desc:'semua jurus +10% lagi'},
 {id:'tabib',type:'pemusat',name:'Tabib Cahaya',regen:.025,desc:'pulih 2,5% HP tiap giliran'}
];
const jobsFor=p=>jobs.filter(j=>j.type===p.type);
const jobStat=(p,k)=>valid(jobs,p.job)?.[k]||0;
function setJob(p,id){migrate(p);const j=valid(jobs,id),cost=p.job?typePrice:0;if(!p.exam||!j||j.type!==p.type||p.job===id||p.gold<cost)return false;p.gold-=cost;p.job=id;grantJurus(p,true);return true}
// Tempat di peta terbuka karena level, tidak bisa dibeli. Tempat yang tidak ada di daftar selalu terbuka.
const placeLevel={missions:1,academy:1,shop:1,hq:1,talent:2,guild:2,hunt:3,dojo:3,farm:4,pets:4,arena:5};
const placeOpen=(p,id)=>p.level>=(placeLevel[id]||1);
const boostMax=p=>Math.min(15,p.level*3);
const typePrice=150;
const typesFor=race=>valid(races,race)?types.map(t=>t.id).filter(id=>race!=='mekara'||id!=='pemusat'):[];
const nationBonus=(p,stat)=>(valid(races,p.race)?.[stat]||0)+(stat==='hp'&&p.type==='petarung'?6*p.level:0)+(stat==='cp'&&p.type==='pemusat'?15:0)+jobStat(p,stat);
const raceGender=(race,gender)=>valid(races,race)?.genders.includes(gender)===false?'pria':gender;
function fitGender(p){if(p.appearance)p.appearance.gender=raceGender(p.race,p.appearance.gender)}
function setNation(p,race,type){migrate(p);if(p.race||!typesFor(race).includes(type))return false;p.race=race;p.type=type;fitGender(p);grantJurus(p);p.equipped=[...p.equipped,...jurusFor(p).map(s=>s.id).filter(id=>p.learned.includes(id)&&!p.equipped.includes(id)).reverse()].slice(0,equipLimit);return true}
function changeType(p,type){migrate(p);if(p.type===type||!typesFor(p.race).includes(type)||p.gold<typePrice)return false;p.gold-=typePrice;p.type=type;p.job=null;grantJurus(p,true);return true}
const valid=(items,id)=>items.find(x=>x.id===id);
const talentPoints=p=>Math.max(0,p.level-1+(p.exam?examBonus:0)-talents.reduce((n,t)=>n+(p.talents?.[t.id]||0),0));
function getBonus(p,stat){const gear=gears.filter(x=>p.gear?.includes(x.id)).reduce((n,x)=>n+gearStat(p,x,stat),0),pet=p.activePet==='uyo'?(stat==='damage'?uyoDamage(p):0):valid(pets,p.activePet)?.[stat]||0,t=p.talents||{};const bonus=stat==='damage'?p.stats?.str:stat==='hp'?5*p.stats?.str:stat==='cp'?5*p.stats?.int:0;
 return (bonus||0)+nationBonus(p,stat)+gear+pet+(stat==='damage'?(t.power||0)*2:stat==='hp'?(t.vital||0)*12:(t.focus||0)*8);}
const agility=p=>10+p.level*2+(p.type==='penembak'?3:0)+(p.talents?.swift||0)*2+gears.reduce((n,g)=>n+(p.gear?.includes(g.id)&&g.agi||0),0);
const foeAgility=m=>m.level*2+({ninja:11,mask:12,spirit:8,golem:5}[m.type]||8);
const critRate=p=>Math.min(.5,.09+(p.type==='penembak'?.06:0)+jobStat(p,'crit')+(p.talents?.spark||0)*.015);
const attributes=['str','dex','int'];
const statPoints=p=>Math.max(0,3*(p.level-1)-attributes.reduce((sum,key)=>sum+(p.stats?.[key]||0),0));
const dodgeCap=.35;
const canRaise=(p,key)=>attributes.includes(key)&&statPoints(p)>0&&(key!=='dex'||dodgeRate(p)<dodgeCap-1e-9);
function raiseStat(p,key){
 if(!canRaise(p,key))return false;
 p.stats[key]++;
 return true;
}
const dodgeRate=p=>Math.min(dodgeCap,(p.stats?.dex||0)*.005+.04+jobStat(p,'dodge')+(p.talents?.swift||0)*.01);
function hireAlly(p,id){migrate(p);const a=valid(allies,id);if(!a||!placeOpen(p,'guild')||p.allies.includes(id)||p.allies.length>=allyLimit||p.gold<a.price)return false;p.gold-=a.price;p.allies.push(id);return true;}
const today=(d=new Date())=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
function claimDaily(p,day=today(),rng=Math.random){if(p.daily===day)return null;p.daily=day;const z=dailyPrizes[Math.floor(rng()*dailyPrizes.length)];p.gold+=z.gold||0;p.potions+=z.potions||0;return {...z,gained:gainXP(p,z.xp||0)};}
function forge(p,id){migrate(p);const w=valid(weapons,id),c=w&&forgeCost(p,w);if(!c||p.gold<c.gold||(p.mats[id]||0)<c.mats)return false;p.gold-=c.gold;p.mats[id]-=c.mats;p.weapons[id]=(p.weapons[id]||0)+1;p.ownedGear=[...new Set([...p.ownedGear,id])];if(!equippedGear(p,'weapon'))p.gear.push(id);return true;}
const runes=[{id:'fajar',name:'Fajar',symbol:'☀',color:'#ecc360'},{id:'bulan',name:'Bulan',symbol:'☾',color:'#6bb6e8'},{id:'bintang',name:'Bintang',symbol:'★',color:'#bca4d8'},{id:'gunung',name:'Gunung',symbol:'▲',color:'#c89b71'},{id:'kristal',name:'Kristal',symbol:'◆',color:'#79d6a0'}];
const newSeal=(rng=Math.random)=>Array.from({length:sealSize},()=>runes[Math.floor(rng()*runes.length)].id);
// 'ok' tepat, 'near' ada tetapi salah posisi, 'no' tidak ada. Rune kembar hanya dihitung sebanyak aslinya.
function checkSeal(code,guess){const left=code.filter((x,i)=>x!==guess[i]);return guess.map((x,i)=>{if(x===code[i])return 'ok';const k=left.indexOf(x);if(k<0)return 'no';left.splice(k,1);return 'near'})}
function buyGear(p,id){migrate(p);const g=valid(shopGears,id);if(!g||p.ownedGear.includes(id)||p.gold<g.price||p.level<g.level||!gearFits(p,g))return false;p.gold-=g.price;p.ownedGear.push(id);if(!equippedGear(p,g.slot))p.gear.push(id);return true;}
function setGear(p,id){migrate(p);const g=valid(gears,id);if(!g||!gearFits(p,g)||!p.ownedGear.includes(id)||p.level<g.level)return false;if(p.gear.includes(id)){p.gear=p.gear.filter(x=>x!==id);}else{p.gear=p.gear.filter(x=>valid(gears,x)?.slot!==g.slot);p.gear.push(id);}return true;}
const hairstyles=['Runcing Fajar','Poni Senja','Belah Tengah','Kuncir Tinggi','Bob Rembulan','Rambut Panjang','Sanggul Giok','Gelombang Awan','Undercut','Kuncir Samping'];
const hairColors=[{name:'Hitam arang',hex:'#252631'},{name:'Cokelat gelap',hex:'#624434'},{name:'Cokelat tembaga',hex:'#a16b45'},{name:'Pirang emas',hex:'#e3bc64'},{name:'Perak',hex:'#c2c7dc'},{name:'Merah delima',hex:'#a13b43'},{name:'Ungu malam',hex:'#74528d'},{name:'Biru arktik',hex:'#447d9e'}];
const skinColors=[{name:'Gading',hex:'#f8d7bc'},{name:'Persik',hex:'#edbd9b'},{name:'Pasir',hex:'#dfab86'},{name:'Karamel muda',hex:'#cb936c'},{name:'Karamel',hex:'#a97852'},{name:'Cokelat hangat',hex:'#946047'},{name:'Cokelat tua',hex:'#724b38'},{name:'Mahoni',hex:'#54362f'}];
const appearanceDefault={gender:'pria',hairStyle:0,hairColor:0,skinColor:1};
function normalizeAppearance(a){const idx=(v,len,f)=>Number.isInteger(v)&&v>=0&&v<len?v:f;return {gender:a?.gender==='wanita'?'wanita':'pria',hairStyle:idx(a?.hairStyle,hairstyles.length,0),hairColor:idx(a?.hairColor,hairColors.length,0),skinColor:idx(a?.skinColor,skinColors.length,1)}}
function setAppearance(p,a,look=p.look){if(!p||!a)return false;p.appearance=normalizeAppearance(a);fitGender(p);p.look=Number.isInteger(look)&&look>=0&&look<3?look:0;return true}
// Diamond hanya untuk penampilan, tidak pernah untuk kekuatan. Penampilan pertama gratis.
// shortcut: jumlahnya tersimpan di browser dan bisa diubah pemain, pindahkan ke server sebelum dijual.
const appearancePrice=50;
const sameAppearance=(p,a,look)=>p.look===look&&JSON.stringify(p.appearance)===JSON.stringify(normalizeAppearance(a));
const appearanceCost=(p,a,look)=>!p.appearance||sameAppearance(p,a,look)?0:appearancePrice;
function changeAppearance(p,a,look){migrate(p);const cost=appearanceCost(p,a,look);if(p.diamond<cost)return false;p.diamond-=cost;return setAppearance(p,a,look)}
// ---------- Toko diamond ----------
// Harga paket masih contoh. `salesOpen` baru boleh true setelah payOrder dijalankan server, bukan browser.
const salesOpen=false,costumePrice=100,renamePrice=30;
const diamondPacks=[
 {id:'d1',diamond:50,bonus:0,price:10000},
 {id:'d2',diamond:100,bonus:10,price:20000},
 {id:'d3',diamond:250,bonus:50,price:50000},
 {id:'d4',diamond:500,bonus:150,price:100000}
];
const orderStates=['menunggu','lunas','batal'];
const cleanOrders=a=>Array.isArray(a)?a.filter(o=>/^CB-[A-Z0-9-]+$/.test(o?.id)&&orderStates.includes(o.status)&&valid(diamondPacks,o.pack)&&[o.diamond,o.price,o.at].every(Number.isFinite)):[];
// Isi dan harga dicatat saat memesan, jadi perubahan harga tidak mengubah pesanan lama. Satu pesanan menunggu per pemain.
function createOrder(p,packId,now=Date.now()){
 migrate(p);const k=valid(diamondPacks,packId);if(!k||p.orders.some(o=>o.status==='menunggu'))return null;
 const o={id:'CB-'+now.toString(36).toUpperCase()+'-'+(p.orders.length+1),pack:k.id,diamond:k.diamond+k.bonus,price:k.price,status:'menunggu',at:now};p.orders.unshift(o);return o;
}
// Dipanggil saat pembayaran terbukti masuk. Aman bila terpanggil dua kali: diamond hanya masuk sekali.
function payOrder(p,id,paid){migrate(p);const o=valid(p.orders,id);if(!o||o.status!=='menunggu'||paid!==o.price)return false;o.status='lunas';p.diamond+=o.diamond;return true}
function cancelOrder(p,id){migrate(p);const o=valid(p.orders,id);if(!o||o.status!=='menunggu')return false;o.status='batal';return true}
// Kostum hanya mengganti gambar baju. Kekuatan tetap dari baju yang dipasang.
const costumes=()=>shopGears.filter(g=>g.slot==='body'&&g.price>0&&!g.race);
function buyCostume(p,id){migrate(p);if(!valid(costumes(),id)||p.costumes.includes(id)||p.diamond<costumePrice)return false;p.diamond-=costumePrice;p.costumes.push(id);p.costume=id;return true}
function setCostume(p,id){migrate(p);if(id!==null&&!p.costumes.includes(id))return false;p.costume=id;return true}
const shownGear=p=>p.costume?[...p.gear.filter(id=>valid(gears,id)?.slot!=='body'),p.costume]:p.gear;
function renamePlayer(p,name){migrate(p);const n=typeof name==='string'?name.trim().slice(0,20):'';if(!n||n===p.name||p.diamond<renamePrice)return false;p.diamond-=renamePrice;p.name=n;return true}
function adoptPet(p,id){migrate(p);const pet=valid(pets,id);if(!pet||!placeOpen(p,'pets')||p.ownedPets.includes(id)||p.gold<pet.price)return false;p.gold-=pet.price;p.ownedPets.push(id);if(!p.activePet)p.activePet=id;return true;}
function setPet(p,id){migrate(p);if(!p.ownedPets.includes(id))return false;p.activePet=p.activePet===id?null:id;return true;}
function trainTalent(p,id){migrate(p);if(!valid(talents,id)||talentPoints(p)<1)return false;p.talents[id]++;return true;}
function joinSchool(p,id){migrate(p);if(!valid(schools,id))return false;p.school=id;return true;}
// ---------- Kebun dan latihan Uyo ----------
const crops=[
 {id:'akar',name:'Akar Api',dur:20,cost:4},
 {id:'daun',name:'Daun Angin',dur:40,cost:6},
 {id:'bunga',name:'Bunga Bulan',dur:60,cost:10}
];
const ripeTime=90,plotCount=6,raidTime=40,raidGap=100,trainSlots=['ayam','es','joget-koplo'];
const clock=()=>Date.now()/1000;
const uyoLevel=p=>Math.min(8,1+Math.floor((p.uyo||0)/3));
const uyoDamage=p=>uyoLevel(p)*2;
const count=n=>Math.max(0,Math.floor(Number(n)||0));
function newFarm(t=clock()){return {plots:[{c:2,t:t-crops[2].dur-1},null,null,null,null,null],bag:[1,1,0],seed:0,harvests:0,raid:0,raidAt:t}}
function cleanFarm(f,t=clock()){
 if(!f||!Array.isArray(f.plots)||!Array.isArray(f.bag))return newFarm(t);
 f.plots=Array.from({length:plotCount},(_,i)=>{const x=f.plots[i];return x&&crops[x.c]&&Number.isFinite(x.t)?Object.assign(x,{t:Math.min(x.t,t)}):null});
 f.bag=crops.map((_,i)=>count(f.bag[i]));f.seed=crops[f.seed]?f.seed:0;f.harvests=count(f.harvests);f.raid=Math.min(raidTime,count(f.raid));f.raidAt=Number.isFinite(f.raidAt)?Math.min(f.raidAt,t):t;return f;
}
function plotPhase(x,t=clock()){if(!x)return 'empty';const age=t-x.t,d=crops[x.c].dur;return age<d?'grow':age<d+ripeTime?'ripe':'wilt'}
function pickSeed(p,i){if(!crops[i])return false;p.farm.seed=+i;return true}
function tapPlot(p,i,t=clock()){
 const f=p.farm,x=f.plots[i],ph=plotPhase(x,t);if(!(i>=0&&i<plotCount))return null;
 if(ph==='empty'){const c=crops[f.seed];if(p.gold<c.cost)return {ok:false,text:'Gold kurang. Bibit '+c.name+' harganya '+c.cost+' gold.'};p.gold-=c.cost;f.plots[i]={c:f.seed,t};return {ok:true,text:c.name+' ditanam.'}}
 if(ph==='grow'){if(x.watered)return {ok:false,text:'Sudah disiram. Tunggu sampai matang.'};x.t-=(x.t+crops[x.c].dur-t)*.3;x.watered=true;return {ok:true,text:'Disiram, tumbuh lebih cepat!'}}
 if(ph==='ripe'){const n=x.saved?1:2;f.bag[x.c]+=n;f.plots[i]=null;f.harvests++;return {ok:true,text:'+'+n+' '+crops[x.c].name}}
 x.t=t-crops[x.c].dur;x.saved=true;return {ok:true,text:'Tanaman terselamatkan, tapi hasilnya tinggal separuh.'};
}
function craftPotion(p){if(!p.farm.bag.every(n=>n>0))return false;p.farm.bag=p.farm.bag.map(n=>n-1);p.potions++;return true}
const extraValue=p=>p.farm.bag.reduce((sum,n,i)=>sum+Math.max(0,n-1)*crops[i].cost,0);
function sellExtra(p){const v=extraValue(p);if(!v)return 0;p.gold+=v;p.farm.bag=p.farm.bag.map(n=>Math.min(n,1));return v}
function spoil(p,t){const x=p.farm.plots.find(x=>plotPhase(x,t)==='ripe');if(x)x.t=t-crops[x.c].dur-ripeTime;return !!x}
// Dipanggil sekali per detik. Mengembalikan 'start' atau 'lost' saat keadaan monyet berubah.
function farmTick(p,t=clock()){
 const f=p.farm;
 if(f.raid>0){if(--f.raid>0)return null;f.raidAt=t;return spoil(p,t)?'lost':'left'}
 if(f.harvests>=2&&t-f.raidAt>raidGap&&f.plots.some(x=>plotPhase(x,t)==='ripe')){f.raid=raidTime;return 'start'}
 return null;
}
function finishRaid(p,score,t=clock()){const f=p.farm;f.raid=0;f.raidAt=t;if(score>=60){p.gold+=15;p.uyo++;return 'win'}return spoil(p,t)?'lost':'left'}
function gainXP(p,xp){p.learned??=[];p.equipped??=[];p.xp+=xp;let gained=0;while(p.xp>=threshold(p.level)){p.xp-=threshold(p.level);p.level++;gained++}const third=kitOf(p)[1];p.newJurus=gained?[...(third&&p.level>=third.level&&p.level-gained<third.level?[third.name]:[]),...grantJurus(p,true)]:[];return gained}
function trainReward(p,score,rng=Math.random){
 if(score<60){p.gold+=3;return {ok:false,gold:3,xp:0,gained:0}}
 const gold=5+Math.round(score/10),xp=10+Math.round(score/5),before=uyoLevel(p);p.gold+=gold;p.uyo++;
 const crop=score>=90?Math.floor(rng()*crops.length):null;if(crop!==null)p.farm.bag[crop]++;
 return {ok:true,gold,xp,gained:gainXP(p,xp),crop:crop===null?null:crops[crop].name,uyoUp:uyoLevel(p)>before};
}
function migrate(p){
 const stats=p.stats;
 p.stats={str:0,dex:0,int:0};
 for(const key of attributes){
  const value=stats?.[key];
  if(Number.isSafeInteger(value)&&value>0)p.stats[key]=Math.min(value,statPoints(p));
 }
 if(!typesFor(p.race).includes(p.type))p.race=p.type=null;
 p.job=p.exam===true&&valid(jobs,p.job)?.type===p.type?p.job:null;
 // Simpanan lama: jurus elemen ditukar dengan jurus bangsa di level yang sama.
 const swap=x=>typeof x==='string'?x.replace(/^j-(api|air|angin|petir|tanah)-/,'j-'+p.race+'-'):x;
 const clean=a=>Array.isArray(a)?[...new Set(a.map(swap).filter(x=>Object.hasOwn(scrollById,x)))]:[];
 p.learned=clean(p.learned);p.scrolls=clean(p.scrolls).filter(x=>!p.learned.includes(x));p.equipped=clean(p.equipped).filter(x=>p.learned.includes(x)).slice(0,equipLimit);grantJurus(p);
 const cleanItems=(a,list)=>Array.isArray(a)?[...new Set(a.filter(id=>valid(list,id)))]:[];
 p.ownedPets=cleanItems(p.ownedPets,pets);if(!p.ownedPets.includes('uyo'))p.ownedPets.unshift('uyo');p.activePet=p.ownedPets.includes(p.activePet)?p.activePet:null;
 const keep=(o,f)=>Object.fromEntries(weapons.map(w=>[w.id,f(o?.[w.id])]).filter(x=>x[1]));p.mats=keep(p.mats,count);p.weapons=keep(p.weapons,n=>Math.min(weaponMax,count(n)));
 // Simpanan lama: perlengkapan yang dibeli selalu aktif, dan senjata tempa disimpan di p.weapon.
 const worn=cleanItems(p.weapon?[p.weapon,...(p.gear||[])]:p.gear,gears).filter(id=>!valid(weapons,id)||p.weapons[id]);delete p.weapon;
 p.ownedGear=[...new Set([...shopGears.filter(g=>g.price===0).map(g=>g.id),...cleanItems(p.ownedGear,shopGears),...weapons.filter(w=>p.weapons[w.id]).map(w=>w.id),...worn])];
 p.gear=gearSlots.map(x=>worn.find(id=>valid(gears,id).slot===x.id&&gearFits(p,valid(gears,id)))).filter(Boolean);if(p.appearance)p.appearance=normalizeAppearance(p.appearance);fitGender(p);
 p.war=cleanWar(p.war);p.warBonus=Number.isFinite(p.warBonus)?p.warBonus:0;p.diamond=count(p.diamond);p.orders=cleanOrders(p.orders);p.costumes=cleanItems(p.costumes,costumes());p.costume=p.costumes.includes(p.costume)?p.costume:null;p.bossDay=p.bossDay&&typeof p.bossDay==='object'?p.bossDay:{};
 p.allies=cleanItems(p.allies,allies).slice(0,allyLimit);p.exam=p.exam===true;p.daily=typeof p.daily==='string'?p.daily:'';p.uyo=count(p.uyo);p.farm=cleanFarm(p.farm);p.slots=Array.isArray(p.slots)&&p.slots.length===3?p.slots:[...trainSlots];p.sound=p.sound!==false;
 const old=p.talents||{};p.talents=Object.fromEntries(talents.map(t=>[t.id,Math.max(0,Math.floor(Number(old[t.id])||0))]));p.school=valid(schools,p.school)?p.school:null;return p;
}
function buyScroll(p,id){migrate(p);const s=valid(scrolls,id);if(!s||p.level<s.level||p.gold<s.price||p.scrolls.includes(id)||p.learned.includes(id))return false;p.gold-=s.price;p.scrolls.push(id);return true;}
function learnScroll(p,id){migrate(p);const s=Object.hasOwn(scrollById,id)?scrollById[id]:null;if(!s||p.level<s.level||!p.scrolls.includes(id))return false;p.scrolls=p.scrolls.filter(x=>x!==id);p.learned.push(id);if(p.equipped.length<equipLimit)p.equipped.push(id);return true;}
function toggleEquip(p,id){migrate(p);if(!p.learned.includes(id))return false;if(p.equipped.includes(id)){p.equipped=p.equipped.filter(x=>x!==id);return true;}if(p.equipped.length>=equipLimit||p.level<scrollById[id].level)return false;p.equipped.push(id);return true;}
function scrollCooldown(b,id){return Math.max(0,Number(b.scrollCooldowns?.[id])||0);}
function canCastScroll(p,b,id){const s=Object.hasOwn(scrollById,id)?scrollById[id]:null;return !!(s&&!b.done&&!b.self?.bind&&p.learned?.includes(id)&&p.equipped?.includes(id)&&p.level>=s.level&&b.cp>=s.cost&&!scrollCooldown(b,id));}
// Misi cerita, urut. Id lama (m1-m5) tetap karena tersimpan di data pemain. Teksnya di story.js.
const missions=[
{id:'m1',name:'Roh yang Mengamuk',rank:'D',level:1,enemy:'Roh Bambu',type:'spirit',hp:85,atk:12,xp:55,gold:45,desc:'Tenangkan roh penjaga hutan kristal.'},
{id:'m2',name:'Patroli Lembah',rank:'D',level:1,enemy:'Prajurit Pengembara',type:'ninja',hp:150,atk:17,skill:{name:'Sayatan Lembah',effect:'bleed'},xp:80,gold:70,desc:'Seorang pengembara menutup jalan lembah.'},
{id:'m6',name:'Lampu yang Padam',rank:'C',level:2,enemy:'Kelelawar Gua',type:'spirit',hp:165,atk:22,skill:{name:'Jeritan Gua',effect:'stun'},xp:75,gold:80,desc:'Sesuatu memadamkan lampu tambang utara.'},
{id:'m3',name:'Jejak di Kuil Tua',rank:'C',level:2,enemy:'Roh Lentera',type:'spirit',hp:90,atk:19,next:[{enemy:'Penjaga Kuil',type:'golem',hp:225,atk:30,skill:{name:'Segel Kuil',effect:'bind'}}],xp:125,gold:100,desc:'Ikuti rel tua ke kuil penjaga kristal.'},
{id:'m7',name:'Terowongan Miring',rank:'C',level:3,enemy:'Cacing Tambang',type:'golem',hp:270,atk:28,skill:{name:'Gigitan Bor',effect:'bleed'},xp:110,gold:110,desc:'Selidiki terowongan yang tidak terdaftar.'},
{id:'m4',name:'Bayangan Gunung',rank:'B',level:3,enemy:'Penjaga Topeng',type:'mask',hp:345,atk:33,skill:{name:'Topan Topeng',effect:'stun'},xp:200,gold:165,desc:'Tanyai saksi bermata tiga di gunung.'},
{id:'m8',name:'Peti yang Berdengung',rank:'B',level:4,enemy:'Penyelundup',type:'ninja',hp:340,atk:33,skill:{name:'Bom Asap',effect:'stun'},xp:120,gold:130,desc:'Hadang penyelundup kristal.'},
{id:'m9',name:'Sarang di Kedalaman',rank:'B',level:4,enemy:'Laba-laba Kristal',type:'spirit',hp:170,atk:29,next:[{enemy:'Ratu Laba Kristal',type:'mask',hp:330,atk:35,skill:{name:'Jaring Kristal',effect:'bind'}}],xp:150,gold:190,desc:'Temukan tempat kristal curian disimpan.'},
{id:'m10',name:'Bangsa yang Dituduh',rank:'B',level:5,enemy:'Drone Penjaga',type:'spirit',hp:190,atk:30,next:[{enemy:'Robot Rongsok',type:'golem',hp:360,atk:36,skill:{name:'Bor Karat',effect:'bleed'}}],xp:150,gold:180,desc:'Hentikan robot penjaga yang diberi perintah palsu.'},
{id:'m5',name:'Sang Roh Puncak',rank:'A',level:5,enemy:'Pengawal Puncak',type:'ninja',hp:182,atk:30,skill:{name:'Bilah Puncak',effect:'bleed'},next:[{enemy:'Roh Gunung',type:'golem',hp:448,atk:41,skill:{name:'Kurungan Es',effect:'bind'}}],xp:330,gold:260,desc:'Minta kesaksian roh yang mengingat segalanya.'},
{id:'m11',name:'Saksi Terakhir',rank:'A',level:6,enemy:'Serigala Debu',type:'ninja',hp:240,atk:33,skill:{name:'Gigitan Debu',effect:'bleed'},next:[{enemy:'Penyelundup',type:'ninja',hp:360,atk:38,skill:{name:'Bom Asap',effect:'stun'}}],xp:170,gold:210,desc:'Cari orang yang bisa membersihkan nama bangsamu.'},
{id:'m12',name:'Mesin Purba',rank:'A',level:6,enemy:'Mesin Purba',type:'golem',hp:800,atk:42,skill:{name:'Tungku Merah',effect:'burn'},xp:200,gold:280,desc:'Mesin raksasa di gurun menyala kembali.'},
{id:'m13',name:'Jalan Abu',rank:'A',level:7,enemy:'Kadal Lahar',type:'golem',hp:620,atk:43,skill:{name:'Napas Lahar',effect:'burn'},xp:190,gold:240,desc:'Gunung tua terbangun dan hewannya mengungsi.'},
{id:'m14',name:'Penjaga yang Retak',rank:'A',level:7,enemy:'Golem Kristal',type:'golem',hp:790,atk:45,skill:{name:'Kurungan Kristal',effect:'bind'},xp:210,gold:300,desc:'Penjaga kristal merasakan sakit Jantung Kristal.'},
{id:'m15',name:'Gerbang Tanduk',rank:'A',level:8,enemy:'Kumbang Tanduk',type:'mask',hp:380,atk:43,skill:{name:'Seruduk Tanduk',effect:'stun'},next:[{enemy:'Burung Bangkai',type:'spirit',hp:480,atk:45,skill:{name:'Paruh Karat',effect:'bleed'}}],xp:210,gold:280,desc:'Menangkan duel terhormat di gerbang gunung.'},
{id:'m16',name:'Raja Lahar',rank:'S',level:8,enemy:'Raja Lahar',type:'golem',hp:1020,atk:49,skill:{name:'Palu Lahar',effect:'burn'},xp:240,gold:380,desc:'Yakinkan raja gunung bahwa kamu bukan pencurinya.'},
{id:'m17',name:'Langit yang Sobek',rank:'S',level:9,enemy:'Ubur-ubur Langit',type:'spirit',hp:920,atk:49,skill:{name:'Sengat Langit',effect:'stun'},xp:230,gold:320,desc:'Tutup sobekan di atas kota Astera.'},
{id:'m18',name:'Tiga Topeng',rank:'S',level:9,enemy:'Topeng Baja',race:'mekara',type:'mask',hp:340,atk:45,skill:{name:'Kunci Palsu',effect:'bind'},next:[{enemy:'Topeng Batu',race:'durgan',type:'golem',hp:390,atk:47,skill:{name:'Hantaman Palsu',effect:'bleed'}},{enemy:'Topeng Cahaya',race:'elyra',type:'mask',hp:420,atk:49,skill:{name:'Fajar Palsu',effect:'burn'}}],xp:250,gold:420,desc:'Bongkar para penyamar sebelum perang pecah.'},
{id:'m19',name:'Pintu Jantung',rank:'S',level:10,enemy:'Golem Hampa',type:'golem',hp:1080,atk:52,skill:{name:'Kurungan Hampa',effect:'bind'},xp:260,gold:400,desc:'Bebaskan penjaga pintu Jantung Kristal.'},
{id:'m20',name:'Jantung Kristal',rank:'S',level:10,enemy:'Penyihir Hampa',type:'mask',hp:1380,atk:54,skill:{name:'Dunia Hampa',effect:'stun'},xp:400,gold:800,desc:'Hadapi dalang yang mengadu domba tiga bangsa.'}
];
const hunts=[
 {kind:'hunt',id:'h1',name:'Roh Daun Liar',rank:'D',level:1,enemy:'Roh Daun',type:'spirit',hp:95,atk:13,xp:65,gold:55,desc:'Tantangan perburuan roh hutan.'},
 {kind:'hunt',id:'h2',name:'Penjaga Batu Selatan',rank:'C',level:2,enemy:'Roh Batu Selatan',type:'golem',hp:267,atk:31,skill:{name:'Himpitan Batu',effect:'bind'},xp:140,gold:120,desc:'Perburuan penjaga pegunungan.'},
 {kind:'hunt',id:'h3',name:'Roh Badai Tua',rank:'A',level:4,enemy:'Roh Badai',type:'mask',hp:399,atk:36,skill:{name:'Petir Tua',effect:'stun'},xp:255,gold:210,desc:'Pertarungan fantasi memelawan roh badai.'},
 {kind:'hunt',id:'h4',name:'Capit Karat',rank:'A',level:6,enemy:'Kepiting Besi',type:'golem',hp:640,atk:41,skill:{name:'Jepitan Karat',effect:'bleed'},xp:300,gold:240,desc:'Mesin tambang berkarat yang menghadang jalan.'}
];
const duels=[
 {kind:'arena',id:'a1',name:'Sparring Pemula',rank:'D',level:1,enemy:'Prajurit Akira',type:'ninja',hp:100,atk:14,xp:60,gold:50,desc:'Uji strategi dengan lawan latihan.'},
 {kind:'arena',id:'a2',name:'Sparring Petarung',rank:'B',level:3,enemy:'Prajurit Renga',type:'mask',hp:336,atk:35,skill:{name:'Tebasan Ganda',effect:'bleed'},xp:180,gold:145,desc:'Latihan lanjutan dengan lawan komputer.'}
];
const exam={kind:'hq',id:'exam',name:'Ujian Kenaikan Pangkat',rank:'S',level:5,enemy:'Penguji Pertama',type:'ninja',hp:160,atk:28,skill:{name:'Sayatan Uji',effect:'bleed'},xp:400,gold:300,desc:'Empat lawan beruntun tanpa kembali ke kota.',next:[
 {enemy:'Roh Penguji',type:'spirit',hp:189,atk:29,skill:{name:'Bara Uji',effect:'burn'}},
 {enemy:'Batu Penguji',type:'golem',hp:232,atk:31,skill:{name:'Segel Uji',effect:'bind'}},
 {enemy:'Ketua Penguji',type:'mask',hp:348,atk:36,skill:{name:'Guncangan Akhir',effect:'stun'}}]};
// Pola serangan bos selalu berulang. null = serangan biasa, heavy = pukulan berat, heal = memulihkan diri.
const bosses=[
 {kind:'hunt',boss:true,id:'b1',weapon:'kunai',name:'Raja Kabut',rank:'B',level:3,enemy:'Raja Kabut',type:'spirit',hp:730,atk:27,xp:170,gold:120,desc:'Roh kabut yang mengunci jurus.',pattern:[null,{name:'Kabut Beku',effect:'bind'},null,{name:'Cakar Kabut',effect:'heavy'}]},
 {kind:'hunt',boss:true,id:'b2',weapon:'palu',name:'Raksasa Batu Merah',rank:'A',level:5,enemy:'Raksasa Batu Merah',type:'golem',hp:1050,atk:33,xp:280,gold:190,desc:'Lambat, tetapi bisa menambal tubuhnya.',pattern:[null,{name:'Retakan Tajam',effect:'bleed'},{name:'Hantaman Gunung',effect:'heavy'},null,{name:'Lapisan Batu',effect:'heal'}]},
 {kind:'hunt',boss:true,id:'b3',weapon:'kipas',name:'Topeng Badai',rank:'A',level:7,enemy:'Topeng Badai',type:'mask',hp:1205,atk:38,xp:390,gold:260,desc:'Cepat dan suka melumpuhkan.',pattern:[null,{name:'Sengatan Badai',effect:'stun'},null,{name:'Bilah Angin',effect:'bleed'},{name:'Mata Badai',effect:'heavy'}]},
 {kind:'hunt',boss:true,id:'b4',weapon:'tombak',name:'Pendekar Senja',rank:'S',level:9,enemy:'Pendekar Senja',type:'ninja',hp:1650,atk:43,xp:520,gold:340,desc:'Pendekar terkuat di perbatasan Astera.',pattern:[null,{name:'Api Malam',effect:'burn'},{name:'Kunci Bayangan',effect:'bind'},{name:'Tebasan Senja',effect:'heavy'},null,{name:'Napas Senja',effect:'heal'}]}
];
const bossDone=(p,m,day=today())=>!!m.boss&&p.bossDay?.[m.id]===day;
function bossLoot(p,m,rng){if(!m.boss)return null;const n=2+(rng()<.35?1:0);p.mats[m.weapon]=(p.mats[m.weapon]||0)+n;p.bossDay[m.id]=today();return '+'+n+' '+valid(weapons,m.weapon).mat}
const allMissions=[...missions,...hunts,...duels,exam,...bosses];
// Cerita terbuka berurutan: yang sudah selesai boleh diulang, dan satu misi berikutnya terbuka bila levelnya cukup.
// Pertarungan yang tersimpan sebelum ada bonus kemenangan pertama.
const fixBattle=(p,b)=>{if(b&&b.first===undefined)b.first=!b.done&&missions.some(m=>m.id===b.mission.id)&&!p.completed[b.mission.id];return b};
const missionOpen=(p,m)=>!missions.some(x=>x.id===m.id)||!!p.completed[m.id]||p.level>=m.level&&missions.find(x=>!p.completed[x.id])?.id===m.id;
const foeCount=m=>1+(m.next?.length||0);
const threshold=l=>100+(l-1)*45;
const maxHP=p=>120+(p.level-1)*24+getBonus(p,'hp');
const maxCP=p=>80+(p.level-1)*10+getBonus(p,'cp');
const rank=p=>p.exam&&p.level>=10?'Master':p.exam?'Penjaga':p.level>=3?'Petarung':'Murid';
function create(name,look,appearance,race,type){if(typeof name!=='string'||!name.trim()||(race||type)&&!typesFor(race).includes(type))throw Error('Data karakter tidak valid');return migrate({name:name.trim().slice(0,20),look:look%3,race,type,...(appearance?{appearance}:{}),level:1,xp:0,gold:100,wins:0,losses:0,completed:{},potions:3,boost:0,scrolls:[],learned:[],equipped:[],activePet:'uyo',ownedPets:['uyo']})}
// Lawan arena selalu dari dua bangsa selain bangsa pemain; kekuatannya tetap dari `duels`.
const duelists={mekara:'Vektor-7',durgan:'Brogan',elyra:'Selune'};
function duelFor(p,m){
 if(m.kind!=='arena'||!p.race)return m;
 const foe=races.filter(x=>x.id!==p.race)[duels.findIndex(d=>d.id===m.id)];
 return foe?{...m,race:foe.id,enemy:duelists[foe.id],desc:'Duel melawan prajurit bangsa '+foe.name+', dikendalikan komputer.'}:m;
}
function begin(p,m){
 if(p.level<m.level)throw Error('Level belum cukup');
 migrate(p);if(!missionOpen(p,m))throw Error('Misi ini belum terbuka');if(m.war){if(!p.war?.left)throw Error('Serangan hari ini habis');p.war.left--}m=duelFor(p,m);if(bossDone(p,m))throw Error('Bos ini sudah dikalahkan hari ini');const team=m.kind==='arena'?[]:p.allies;if(team.length)p.allies=[];
 const b={mission:{...m},first:missions.some(x=>x.id===m.id)&&!p.completed[m.id],stage:0,allies:team,hp:maxHP(p),cp:maxCP(p),enemyHP:m.hp,turn:1,cool:0,scrollCooldowns:{},burn:0,foe:{},self:{},foeTurns:0,done:false,logs:[m.enemy+' muncul! Pertarungan dimulai.'],last:'',result:null};
 opening(p,b);return b;
}
// Yang lebih lincah bergerak dulu. Setelah itu giliran selalu bergantian.
function opening(p,b){const m=b.mission;if(foeAgility(m)<=agility(p))return;const hit=Math.max(0,Math.min(b.hp-1,m.atk));b.hp-=hit;b.logs.unshift(m.enemy+' lebih lincah dan menyerang dulu: -'+hit+' HP.')}
function nextFoe(p,b){
 const n=b.mission.next?.[0];if(!n)return false;
 b.mission={...b.mission,skill:null,...n,next:b.mission.next.slice(1)};b.stage=(b.stage||0)+1;b.enemyHP=n.hp;b.burn=0;b.foe={};b.foeTurns=0;
 b.hp=Math.min(maxHP(p),b.hp+Math.round(maxHP(p)*.25));b.cp=Math.min(maxCP(p),b.cp+30);
 b.logs.unshift(n.enemy+' maju! Kamu sempat memulihkan diri.');opening(p,b);return true;
}
// ---------- Perang Tambang ----------
const warAttacks=5,warBonusRate=.2,warHours=24;
const cleanWar=w=>w&&typeof w.day==='string'&&Number.isInteger(w.left)&&w.left>=0&&w.left<=warAttacks&&races.every(r=>Number.isFinite(w.score?.[r.id]))?w:null;
// Perang hari ini. Hari baru memulai perang baru.
function getWar(p,day=today(),rng=Math.random){
 migrate(p);if(!p.race)return null;
 if(p.war?.day!==day)p.war={day,left:warAttacks,claimed:false,score:Object.fromEntries(races.map(r=>[r.id,r.id===p.race?0:40+Math.floor(rng()*16)]))};
 return p.war;
}
// Prajurit bangsa lawan yang mengikuti level pemain.
function warFoe(p,target){
 const w=p.war,l=p.level,race=valid(races,target);if(!w||!w.left||!race||target===p.race||!placeOpen(p,'arena'))return null;
 const kit={mekara:['golem','Rentetan Baja','bleed'],durgan:['golem','Hantaman Palu','bleed'],elyra:['mask','Panah Cahaya','burn']}[target];
 return {kind:'arena',war:target,id:'war',name:'Perang Tambang',rank:'-',level:l,race:target,enemy:duelists[target],type:kit[0],skill:{name:kit[1],effect:kit[2]},hp:200+l*105,atk:26+l*4,xp:25+l*8,gold:20+l*10,desc:'Prajurit '+race.name+' di garis depan.'};
}
function warResult(p,m,won){const s=p.war?.score;if(!m.war||!s)return;if(won){s[p.race]+=20;s[m.war]=Math.max(0,s[m.war]-10)}else s[m.war]+=10}
const warLeads=p=>races.every(r=>r.id===p.race||p.war.score[p.race]>p.war.score[r.id]);
function claimWar(p,now=Date.now()){
 const w=p.war;if(!w||w.left||w.claimed)return null;w.claimed=true;
 const won=warLeads(p),full=150+p.level*30,gold=won?full:Math.round(full/3);p.gold+=gold;if(won)p.warBonus=now+warHours*36e5;return {won,gold};
}
function abandon(p,b){p.losses++;warResult(p,b.mission,false)}
const earnedGold=(p,m,first)=>Math.round(m.gold*(first?2:1)*(p.warBonus>Date.now()?1+warBonusRate:1));
function reward(p,m,first,gold){p.gold+=gold;if(first)p.potions++;p.wins++;if(m.war)warResult(p,m,true);else p.completed[m.id]=(p.completed[m.id]||0)+1;if(m.id==='exam')p.exam=true;return gainXP(p,m.xp)}
const hasStatus=b=>Object.values(b.self||{}).some(n=>n>0);
const canPotion=(p,b)=>p.potions>0&&(b.hp<maxHP(p)||hasStatus(b));
const taiHP=p=>Math.round(maxHP(p)*.08);
const canTai=(p,b)=>!b.done&&b.cp>=taiCost&&b.hp>taiHP(p)&&!scrollCooldown(b,'tai');
const canGen=(p,b)=>!b.done&&p.level>=genLevel&&b.cp>=genCost&&!b.self?.bind&&!scrollCooldown(b,'gen');
// Damage jurus pusaka: per tembakan untuk Mekara, sekali serang untuk Elyra.
const pusakaPower=p=>p.race==='mekara'?15+4*p.level:p.race==='elyra'?55+10*p.level:0;
const canPusaka=(p,b)=>!b.done&&!!p.race&&!b.pusaka?.used;
const foeMove=b=>{const m=b.mission,n=b.foeTurns||0;return m.pattern?m.pattern[n%m.pattern.length]:m.skill&&(n+1)%3===0?m.skill:null};
const foeReady=b=>!!foeMove(b);
function act(p,b,key,rng=Math.random){
 if(b.done)return false;
 b.foe??={};b.self??={};b.allies??=[];b.foeTurns??=0;b.scrollCooldowns??={};
 const m=b.mission,foe=b.foe,self=b.self,top=maxHP(p),topCP=maxCP(p),log=t=>b.logs.unshift(t);
 let damage=0,guard=0,evade=false,stun=false,label='';
 const turn={key,ultimate:key==='skill1',damage:0,burn:0,heal:0,chakra:0,counter:0,critical:false,reply:'none'},hpBefore=b.hp,cpBefore=b.cp;
 const power=n=>n+p.boost+getBonus(p,'damage')+Math.floor(rng()*7);
 const heal=n=>{const got=Math.min(n,top-b.hp);b.hp+=got;turn.heal+=got;return got};
 const hurt=n=>{const got=Math.min(b.enemyHP,n);b.enemyHP-=got;turn.damage+=got;if(got)foe.sleep=0};
 if(key==='attack'){damage=power(18+(p.level-1)*5);label='Serangan dasar'}
 else if(key==='charge'){b.cp=Math.min(topCP,b.cp+35);log('Kamu memulihkan 35 energi.');guard=.3;label='Fokus energi'}
 else if(key==='potion'){if(!canPotion(p,b))return false;p.potions--;heal(50);for(const k in self)self[k]=0;log('Ramuan memulihkan hingga 50 HP dan menghapus status buruk.');label='Ramuan'}
 else if(key==='guard'){guard=.65;b.cp=Math.min(topCP,b.cp+9);log('Kamu bertahan dan memulihkan energi.');label='Bertahan'}
 else if(key==='tai'){if(!canTai(p,b))return false;b.cp-=taiCost;b.hp-=taiHP(p);b.scrollCooldowns.tai=3;damage=Math.round(power(30+(p.level-1)*6)*(p.type==='petarung'?1.25:1));foe.bleed=3;label='Pukulan Beruntun'}
 // Jurus pusaka: sekali per misi, tanpa energi, damage tetap, dan tidak terkunci oleh status.
 else if(key==='pusaka'){
  if(!canPusaka(p,b))return false;
  b.pusaka={used:true,left:p.race==='elyra'?0:3};label=valid(races,p.race).skill.name;
  if(p.race==='elyra'){const n=pusakaPower(p);hurt(n);log(label+' memberikan '+n+' damage.')}
  else log(p.race==='mekara'?label+' dipasang dan menembak 3 giliran.':label+' aktif: damage serangan berkurang 50% selama 3 giliran.');
 }
 else if(key==='gen'){if(!canGen(p,b))return false;b.cp-=genCost;b.scrollCooldowns.gen=6;foe.sleep=m.boss?1:2;log(m.enemy+' terjebak ilusi dan tertidur.');label='Kabut Mimpi'}
 else if(key==='skill0'||key==='skill1'||key.startsWith('scroll:')){
  const isScroll=key.startsWith('scroll:'),id=isScroll?key.slice(7):null;
  if(isScroll&&!canCastScroll(p,b,id))return false;
  const s=isScroll?scrollById[id]:kitOf(p)[Number(key.slice(-1))];
  if(!s||!isScroll&&(self.bind||b.cp<s.cost||p.level<(s.level||1)||b.cool>0))return false;
  b.cp-=s.cost;turn.fx=s.fx;
  if(isScroll){b.scrollCooldowns[id]=s.cooldown+1;turn.ultimate=s.level>=3}
  else b.cool=2;
  damage=Math.round(power(s.power+(p.level-1)*6)*(p.type==='pemusat'?1.15+jobStat(p,'skill'):1));label=s.name;
  if(s.effect==='burn')b.burn=2;
  if(s.effect==='bleed')foe.bleed=3;
  if(s.effect==='energy')b.cp=Math.min(topCP,b.cp+20);
  if(s.effect==='heal'){const n=heal(flowHeal(p));self.burn=self.bleed=0;log(s.name+' memulihkan '+n+' HP.')}
  if(s.effect==='guard')guard=.7;
  if(s.effect==='evade')evade=rng()<.75;
  if(s.effect==='stun')stun=rng()<.55;
 }else return false;
 turn.chakra=b.cp-cpBefore;
 if(damage){if(rng()<critRate(p)){damage=Math.round(damage*1.5);label+=' (kritis)';turn.critical=true}hurt(damage);log(label+' memberikan '+damage+' damage.')}
 // Teman dan pendamping tidak membangunkan lawan yang tertidur
 const strike=(who,n)=>{if(b.enemyHP>0&&!foe.sleep){hurt(n);log(who+' menyerang: '+n+' damage.')}};
 for(const id of b.allies){
  if(id==='sena')strike('Sena',8+p.level*3);
  else if(id==='toma'){const n=heal(8+p.level*2);if(n)log('Toma memulihkan '+n+' HP.')}
  else if(id==='rui'&&m.boss){if(b.turn%3===0)strike('Rui',14+p.level*3)}
  else if(id==='rui'&&b.turn%3===0&&b.enemyHP>0&&!foe.sleep){stun=true;log('Rui melumpuhkan lawan.')}
 }
 if(jobStat(p,'regen')){const n=heal(Math.round(top*jobStat(p,'regen')));if(n)log('Cahaya memulihkan '+n+' HP.')}
 if(p.race==='mekara'&&b.pusaka?.left){if(foe.sleep)log('Tembakan Meriam Baja hangus: lawan tertidur.');else strike('Meriam Baja',pusakaPower(p))}
 if(b.turn%3===0){
  if(p.activePet==='uyo')strike('Uyo',uyoDamage(p)*3);
  if(p.activePet==='fox'&&b.enemyHP>0&&!foe.sleep){strike('Rubah Senja',12);b.burn=2}
  if(p.activePet==='owl'){const n=Math.min(16,topCP-b.cp);b.cp+=n;turn.chakra+=n;if(n)log('Burung Rembulan memulihkan '+n+' energi.')}
  if(p.activePet==='turtle'){const n=heal(18);if(n)log('Kura Giok memulihkan '+n+' HP.')}
 }
 const drain=(n,text)=>{const got=Math.min(n,b.enemyHP);b.enemyHP-=got;turn.burn+=got;log(text+' memberikan '+n+' damage.')};
 if(b.burn&&b.enemyHP>0){drain(burnTick(p),'Bara');b.burn--}
 if(foe.bleed&&b.enemyHP>0){drain(6+p.level*2,'Luka');foe.bleed--}
 b.last=label;b.lastTurn=turn;
 const cool=()=>{b.turn++;if(b.pusaka?.left)b.pusaka.left--;b.cool=Math.max(0,b.cool-1);for(const id of Object.keys(b.scrollCooldowns))b.scrollCooldowns[id]=Math.max(0,b.scrollCooldowns[id]-1)};
 if(b.enemyHP<=0){
  turn.cleared=true;log(m.enemy+' tumbang!');
  if(nextFoe(p,b)){cool();return true}
  b.done=true;b.result='win';b.earned=earnedGold(p,m,b.first);b.gained=reward(p,m,b.first,b.earned);b.jurus=p.newJurus;b.loot=bossLoot(p,m,rng);if(b.loot)log(b.loot+'.');log('Misi selesai! +'+m.xp+' EXP, +'+b.earned+' gold'+(b.first?', +1 ramuan':'')+'.');return true;
 }
 if(self.bind)self.bind--;
 for(const k of ['burn','bleed'])if(self[k]){const n=Math.min(b.hp,5+m.level*2);b.hp-=n;self[k]--;log(statusName[k]+': -'+n+' HP.')}
 if(stun&&m.boss){stun=false;log(m.enemy+' kebal terhadap lumpuh.')}
 if(b.hp>0){
  const move=foeMove(b);
  if(stun){turn.reply='stun';log(m.enemy+' kehilangan giliran.')}
  else if(foe.sleep){foe.sleep--;turn.reply='stun';log(m.enemy+' masih tertidur.')}
  else if(move?.effect==='heal'){b.foeTurns++;const n=Math.min(m.hp-b.enemyHP,Math.round(m.hp*.08));b.enemyHP+=n;log(m.enemy+' memakai '+move.name+': +'+n+' HP.')}
  else{
   const special=!!move,heavy=move?.effect==='heavy';turn.move=move?.effect;turn.guarded=guard>=.65;b.foeTurns++;
   if(evade||rng()<dodgeRate(p)){turn.reply='evade';log('Kamu menghindari serangan!')}
   else{
    const hit=mult=>{const n=Math.min(b.hp,Math.max(1,Math.round((m.atk+Math.floor(rng()*7))*mult*(1-guard)*(1-jobStat(p,'armor'))*(p.race==='durgan'&&b.pusaka?.left?.5:1))));b.hp-=n;turn.counter+=n;return n};
    turn.reply='hit';log((special?m.enemy+' memakai '+move.name:m.enemy+' menyerang')+': -'+hit(heavy?1.8:special?1.25:1)+' HP.');
    if(heavy&&key!=='guard'&&b.allies.length)log(valid(allies,b.allies.pop()).name+' ikut terkena dan mundur dari pertarungan.');
    if(special&&!heavy&&b.hp>0){
     if(key==='guard')log('Pertahananmu menahan efek '+move.name+'.');
     else if(move.effect==='stun')log('Kamu lumpuh! '+m.enemy+' menyerang lagi: -'+hit(.8)+' HP.');
     else{self[move.effect]=2;log('Kamu terkena: '+statusName[move.effect]+'.')}
    }
   }
  }
  if(b.hp>0&&turn.reply!=='stun'&&foeReady(b))log(m.enemy+' menyiapkan '+foeMove(b).name+'.'+(foeMove(b).effect==='heal'?'':' Bertahanlah!'));
 }
 if(b.hp<=0){b.done=true;b.result='lose';p.losses++;warResult(p,m,false);log('Kamu kembali ke kota untuk pulih.')}
 cool();return true;
}
function buy(p,item){if(item==='potion'&&p.gold>=30){p.gold-=30;p.potions++;return true}if(item==='training'&&p.gold>=100&&p.boost<boostMax(p)){p.gold-=100;p.boost+=3;return true}return false}
const api={statPoints,canRaise,raiseStat,gainXP,variants,gearName,gearFits,getWar,warFoe,claimWar,warLeads,abandon,warAttacks,warBonusRate,warHours,salesOpen,diamondPacks,createOrder,payOrder,cancelOrder,costumes,costumePrice,buyCostume,setCostume,shownGear,renamePrice,renamePlayer,appearancePrice,appearanceCost,changeAppearance,placeLevel,placeOpen,boostMax,jobs,jobsFor,setJob,fixBattle,jurus,jurusFor,burnTick,flowHeal,missionOpen,raceGender,pusakaPower,duelFor,canPusaka,races,types,typesFor,typePrice,setNation,changeType,weapons,weaponMax,weaponDamage,forgeCost,forge,setGear,equippedGear,gearSlots,gearText,shopGears,hairstyles,hairColors,skinColors,appearanceDefault,normalizeAppearance,setAppearance,newSeal,checkSeal,sealSize,sealTries,bosses,bossDone,foeMove,allies,allyLimit,statusName,examBonus,genLevel,genCost,taiCost,taiHP,agility,foeAgility,critRate,dodgeRate,hireAlly,today,claimDaily,exam,foeCount,canPotion,canTai,canGen,foeReady,crops,uyoLevel,uyoDamage,plotPhase,pickSeed,tapPlot,craftPotion,extraValue,sellExtra,farmTick,finishRaid,trainReward,effects,kits,kitOf,runes,missions,hunts,duels,allMissions,pets,gears,talents,schools,talentPoints,getBonus,buyGear,adoptPet,setPet,trainTalent,joinSchool,scrolls,scrollById,equipLimit,migrate,buyScroll,learnScroll,toggleEquip,scrollCooldown,canCastScroll,threshold,maxHP,maxCP,rank,create,begin,act,buy};if(typeof module!=='undefined')module.exports=api;else root.Game=api;
})(typeof window!=='undefined'?window:globalThis);
