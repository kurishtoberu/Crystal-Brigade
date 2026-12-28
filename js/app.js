'use strict';
const G=Game, $=s=>document.querySelector(s), main=$('#main'), side=$('#sidebar'), modal=$('#modal'), KEY='shinobi-legacy-v01',DRAFT_KEY=KEY+'-onboarding';
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let animating=false;
G.pets.forEach(x=>x.icon=FarmArt.pets[x.id]);
let p=null,b=null,page='village',draft={name:'',element:null,look:0,race:null,type:null,appearance:{...G.appearanceDefault}},toastTimer,scrollFilter='all',gearFilter='weapon',gearOwnedOnly=false;
try{const data=JSON.parse(localStorage.getItem(KEY));if(data?.p&&G.elements[data.p.element]&&data.p.level>=1){const known=data.p.learned?.length||0;p=G.migrate(data.p);if(p.race&&p.learned.length>known)setTimeout(()=>toast('Jurus gratis dari levelmu sudah terbuka. Pasang di Inventaris Jurus.'));Mini.sound=p.sound;b=G.fixBattle(p,data.b||null);if(b)page='battle'}}catch{}
if(!p){try{const pending=JSON.parse(localStorage.getItem(DRAFT_KEY)),q=pending?.draft;if(q){const known=G.typesFor(q.race),ok=known.includes(q.type);draft={name:typeof q.name==='string'?q.name.slice(0,20):'',element:Object.hasOwn(G.elements,q.element)?q.element:null,look:[0,1,2].includes(q.look)?q.look:0,race:known.length?q.race:null,type:ok?q.type:null,appearance:G.normalizeAppearance(q.appearance)};page=!ok||pending.stage==='nation'?'village':pending.stage==='element'&&draft.name.trim()?'element':'looks';}}catch{}}
function saveDraft(){try{localStorage.setItem(DRAFT_KEY,JSON.stringify({draft,stage:page==='element'||page==='looks'?page:'nation'}))}catch{}}
function clearDraft(){try{localStorage.removeItem(DRAFT_KEY)}catch{}}
function save(){try{localStorage.setItem(KEY,JSON.stringify({p,b}));$('#saveState').textContent='● Tersimpan otomatis'}catch{$('#saveState').textContent='Progres gagal disimpan'}}
function toast(t){const el=$('#toast');el.textContent=t;el.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display='none',2700)}
function meter(n,v,max,color){return '<div class="meter"><div class="labels"><span>'+n+'</span><span>'+v+' / '+max+'</span></div><div class="bar" role="progressbar" aria-label="'+n+'" aria-valuenow="'+v+'" aria-valuemax="'+max+'"><i style="width:'+Math.max(0,Math.min(100,v/max*100))+'%;background:'+color+'"></i></div></div>'}
const plainLook=look=>({...G.appearanceDefault,hairColor:[0,1,4][look]||0});
const cv=(look,element,type='',cls='',a=p?.appearance||plainLook(look),w=type?260:520,h=type?300:600,race=p?.race||draft.race||'',gear=p&&page!=='appearance'?G.shownGear(p):[])=>'<canvas class="'+cls+'" data-look="'+look+'" data-element="'+element+'" data-type="'+type+'" data-appearance="'+(!type&&a?[a.gender,a.hairStyle,a.hairColor,a.skinColor].join(','):'')+'" data-race="'+(type?'':race)+'" data-equip="'+(type?'':gear.join(','))+'" width="'+w+'" height="'+h+'" aria-label="Karakter prajurit"></canvas>';
function sprite(canvas){
 if(window.SpriteArt?.paint(canvas))return;
 const c=canvas.getContext('2d'),i=+canvas.dataset.look||0,type=canvas.dataset.type,element=G.elements[canvas.dataset.element]||G.elements.api,accent=type?'#a38c63':element.color;
 c.clearRect(0,0,260,300);c.lineJoin='round';c.lineCap='round';
 function poly(points,fill,stroke='#18212b',lw=4){c.beginPath();points.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}}
 function oval(x,y,rx,ry,fill,stroke='#17222a',lw=4){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}}
 function line(points,color,w){c.beginPath();points.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 oval(131,281,78,13,'#121d2f55',null);
 if(type==='spirit'){for(let j=0;j<7;j++){let x=70+j*20;poly([[x,195],[x-17,114-j%2*18],[x+3,64+j%3*13],[x+15,122],[x+13,208]],j%2?'#6eaa62':'#307e60','#174b48',4)}oval(132,190,63,65,'#357e6a');oval(112,175,10,15,'#f6d583');oval(151,175,10,15,'#f6d583');line([[119,205],[132,210],[145,205]],'#c1eab1',3);return}
 if(type==='golem'){poly([[70,122],[100,76],[169,80],[194,124],[177,176],[87,176]],'#747f79');poly([[82,170],[176,169],[202,245],[159,268],[130,234],[101,268],[57,245]],'#65706f');poly([[70,160],[44,150],[25,199],[48,222],[80,195]],'#9a9f8c');poly([[180,160],[216,151],[235,202],[208,223],[174,195]],'#9a9f8c');poly([[95,111],[162,110],[151,129],[107,129]],'#e3cc70');line([[122,83],[135,104],[126,113]],'#374f4f',4);return}
 const skin=['#edbd94','#c98d70','#f2c3a8'][i],hair=['#26313c','#684333','#b6b6c9'][i],cloth=type?'#553e51':['#293e51','#354d43','#443b58'][i],light=type?'#7c596d':['#506d80','#60796b','#665a7c'][i];
 // flowing scarf, stance and boots
 poly([[107,137],[60,151],[26,130],[43,171],[75,184],[125,154]],accent);
 poly([[107,207],[138,208],[130,245],[103,272],[68,272],[79,257],[99,241]],cloth);
 poly([[139,205],[164,201],[177,240],[202,268],[165,273],[146,251],[134,235]],cloth);
 line([[90,251],[120,259]],'#c1bba9',7);line([[160,251],[184,247]],'#c1bba9',7);
 poly([[80,260],[107,263],[109,277],[61,277],[63,269]],'#20262e');
 poly([[169,261],[194,260],[207,273],[202,279],[166,278]],'#20262e');
 poly([[108,140],[154,138],[177,177],[166,219],[98,221],[87,174]],cloth);
 poly([[105,149],[154,147],[163,183],[147,201],[113,189],[96,172]],light);
 poly([[115,147],[137,176],[151,146],[150,190],[133,207],[115,186]],'#1b2935');
 poly([[97,153],[80,170],[66,207],[87,219],[114,182]],cloth);
 oval(77,211,12,12,skin);
 poly([[158,152],[182,169],[213,152],[226,168],[199,197],[171,189]],cloth);oval(220,159,13,13,skin);
 line([[95,201],[165,202]],accent,9);line([[101,208],[161,209]],'#25303a',4);
 poly([[124,199],[139,199],[143,211],[126,216]],'#d5b57d');
 oval(130,99,50,51,skin);
 if(i===0){poly([[77,101],[68,72],[80,39],[98,48],[116,23],[130,41],[164,27],[164,43],[190,58],[186,99],[170,79],[156,66],[136,86],[122,65],[105,83],[92,96]],hair)}
 else if(i===1){poly([[75,104],[74,63],[89,36],[120,23],[156,31],[181,51],[190,105],[170,85],[154,67],[125,71],[109,90],[98,75],[87,105]],hair)}
 else {poly([[73,101],[64,71],[83,38],[101,45],[116,20],[134,36],[151,26],[177,42],[192,64],[180,104],[168,83],[158,65],[138,91],[125,67],[112,80],[95,91]],hair)}
 poly([[82,72],[176,64],[182,81],[84,89]],cloth);
 poly([[114,69],[147,67],[149,81],[113,83]],'#b9c7c9');line([[123,78],[132,72],[139,77]],'#4c6873',2.5);
 if(type==='mask'){poly([[92,94],[167,91],[166,126],[132,151],[99,130]],'#e5d7bd');line([[104,102],[122,100]],'#a35247',5);line([[138,100],[156,100]],'#a35247',5);poly([[126,123],[132,112],[138,123]],'#8d675b',null);}
 else {line([[94,101],[112,97]],hair,4);line([[145,97],[164,100]],hair,4);oval(107,106,5,8,'#f6f0dd',null);oval(153,106,5,8,'#f6f0dd',null);oval(109,106,3,6,'#263b4b',null);oval(151,106,3,6,'#263b4b',null);line([[121,128],[133,131],[143,127]],'#9e5b56',2.5);if(i===2)line([[90,117],[168,118]],cloth,11)}
 poly([[99,139],[156,139],[154,151],[108,155]],accent);
}
const draw=()=>{document.querySelectorAll('canvas[data-look]').forEach(sprite);document.querySelectorAll('canvas[data-gearicon]').forEach(c=>window.GearArt.icon(c));document.querySelectorAll('canvas[data-elementicon]').forEach(c=>window.ElementArt.draw(c));};
const tabs=[['village','⌂','Kota'],['missions','▤','Misi'],['farm','❀','Kebun'],['dojo','✪','Latihan'],['profile','♟','Profil'],['pets','♧','Pendamping'],['gear','◇','Perlengkapan'],['inventory','▧','Jurus'],['talent','✷','Bakat']];
const places=[
 ['academy','✦','Akademi',22,19],['shop','◈','Toko',53,20],['hq','⌑','Markas',86,15],
 ['hunt','♧','Pondok Perburuan',14,44],['arena','✹','Arena',48,47],['pets','♧','Pusat Pendamping',85,39],
 ['missions','▤','Ruang Misi',21,75],['talent','✷','Kuil Bakat',74,69],['guild','☾','Perguruan',92,76],
 ['farm','❀','Kebun',75,85],['dojo','✪','Tempat Latihan',14,62]
];
const lock=id=>G.placeOpen(p,id)?'':' disabled',needs=id=>G.placeOpen(p,id)?'':' · Lv. '+G.placeLevel[id];
const newPlaces=gained=>{const n=places.filter(([id])=>G.placeLevel[id]>p.level-gained&&G.placeLevel[id]<=p.level).map(x=>x[2]);return '+'+(3*gained)+' poin status di Profil.'+(n.length?' Tempat baru terbuka: '+n.join(', ')+'.':'')};
function sidebar(){
 if(!p?.race){side.innerHTML='';$('#gameLayout').classList.add('nochar');return}
 $('#gameLayout').classList.remove('nochar');const el=G.elements[p.element],school=G.schools.find(x=>x.id===p.school),active=G.pets.find(x=>x.id===p.activePet);
 side.innerHTML='<section class="game-hud panel"><div class="hud-user"><div class="hud-avatar">'+cv(p.look,p.element)+'</div><div><strong>'+escapeHTML(p.name)+'</strong><span class="hud-level">Lv. '+p.level+' · '+G.rank(p)+'</span><small style="color:'+el.color+'">'+el.symbol+' '+el.name+(school?' · '+school.name:'')+'</small><small>'+nationName()+'</small></div></div><div class="hud-meters">'+meter('HP',b&&!b.done?b.hp:G.maxHP(p),G.maxHP(p),'#d76c61')+meter('Energi',b&&!b.done?b.cp:G.maxCP(p),G.maxCP(p),'#59a8e1')+meter('EXP',p.xp,G.threshold(p.level),'#80c79a')+'</div><div class="hud-resources"><span class="gold-pill">◈ '+p.gold+' gold</span><button class="diamond-pill" data-nav="diamond" aria-label="Toko diamond, milikmu '+p.diamond+'">◆ '+p.diamond+'</button><span>✚ '+p.potions+' ramuan</span>'+(active?'<span>'+active.icon+' '+active.name+'</span>':'')+'</div></section><nav class="panel game-dock" aria-label="Menu permainan">'+tabs.map(([id,icon,name])=>'<button data-nav="'+id+'" class="'+(page===id?'active':'')+'"'+lock(id)+'><span>'+icon+'</span>'+name+(G.placeOpen(p,id)?id==='farm'&&p.farm.raid?' !':'':' · Lv. '+G.placeLevel[id])+'</button>').join('')+'<button data-options><span>⚙</span>Pengaturan</button></nav>';
}
// Bangsa dipilih sekali: sebelum penampilan untuk pemain baru, atau saat membuka simpanan lama.
const needNation=()=>p?!p.race:page!=='looks'&&page!=='element';
const raceOf=id=>G.races.find(x=>x.id===id),nationName=()=>raceOf(p.race).name+' · '+(p.job?G.jobs.find(x=>x.id===p.job).name:'Tipe '+G.types.find(x=>x.id===p.type).name);
const raceBonus=r=>[['hp','HP'],['damage','daya serangan'],['cp','energi']].filter(([k])=>r[k]).map(([k,n])=>'+'+r[k]+' '+n).join(' · ');
// Ikon layar bangsa, kotak 24x24, warnanya ikut teks.
const ico=body=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>';
const nationIcons={
 mekara:ico('<circle cx="12" cy="12" r="9" stroke-width="3.4" stroke-dasharray="3.6 3.47" stroke-linecap="butt"/><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2"/>'),
 durgan:ico('<path d="M5 20 16 8M19 20 9 9"/><path d="M4 9.5 9.5 4l3 3L7 12.500z" fill="currentColor"/><path d="M12.500 3.500c4 0 7.500 3 8.500 8"/>'),
 elyra:ico('<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 1.500v4M12 18.500v4M1.500 12h4M18.500 12h4M4.600 4.600l2.500 2.500M16.900 16.900l2.500 2.500M4.600 19.400l2.500-2.500M16.900 7.100l2.500-2.500"/>'),
 petarung:ico('<path d="M6 11V7.500a1.600 1.600 0 0 1 3.200 0V6a1.600 1.600 0 0 1 3.200 0v.5a1.600 1.600 0 0 1 3.200 0V8a1.600 1.600 0 0 1 3.200 0v6c0 3-2 4.500-3 5.500V22H8v-3c-2-1.500-3-3.500-3-5.500S7.500 11 9 11h3.500a1.700 1.700 0 0 1 0 3.400H10"/>'),
 penembak:ico('<circle cx="12" cy="12" r="7"/><path d="M12 1.500v6M12 16.500v6M1.500 12h6M16.500 12h6"/>'),
 pemusat:ico('<path d="M12 2l4.500 7L12 22 7.500 9zM7.500 9h9M3.500 12.500 7 19M20.500 12.500 17 19"/>')};
const pusakaIcons={
 mekara:ico('<path d="M3 13 16 5l3 5L6 17.500z"/><circle cx="8" cy="18" r="3"/><path d="M21 3.500l-1.500 1M22 8h-1"/>'),
 durgan:ico('<path d="M12 2.500 20 5.500v6c0 5-3.500 8-8 10-4.500-2-8-5-8-10v-6z"/><path d="M12 6v12" />'),
 elyra:ico('<path d="M6 17a6 6 0 0 1 12 0z" fill="currentColor"/><path d="M2 20.500h20M12 3v4M4 8l2.500 2.500M20 8l-2.500 2.500"/>')};
function nation(){
 const race=raceOf(draft.race),open=G.typesFor(draft.race),ready=open.includes(draft.type);
 main.innerHTML='<section class="nation-select panel"><header class="nation-head"><span class="element-step">'+(p?'Pembaruan · progresmu tetap tersimpan':'Langkah 1 dari 3')+'</span><h1>Pilih Bangsamu</h1>'+(p?'':'<div class="nation-steps" aria-hidden="true"></div>')+'<p>Bangsa tidak dapat diganti. Tipe tempur bisa diganti nanti di Markas.</p></header><div class="nation-body"><div class="race-grid" role="group" aria-label="Pilih satu bangsa">'+G.races.map(r=>{const on=draft.race===r.id;return '<button type="button" class="race-card race-'+r.id+(on?' selected':'')+'" data-racepick="'+r.id+'" aria-pressed="'+on+'"><span class="race-name">'+nationIcons[r.id]+'<strong>'+r.name+'</strong></span><span class="race-mark">'+(on?'<em>Terpilih</em>':'')+'</span>'+cv(p?p.look:draft.look,'api','','',p?undefined:draft.appearance,undefined,undefined,r.id,[])+'<span class="race-text"><span>'+r.desc+'</span><b class="race-bonus">'+raceBonus(r)+'</b><span class="race-skill">'+pusakaIcons[r.id]+'<span><b>Pusaka: '+r.skill.name+'</b><small>'+r.skill.desc+'</small></span></span></span></button>'}).join('')+'</div><h2>Tipe tempur</h2>'+(race?'<div class="type-grid" role="group" aria-label="Pilih satu tipe tempur">'+G.types.filter(t=>open.includes(t.id)).map(t=>'<button type="button" class="type-card '+(draft.type===t.id?'selected':'')+'" data-typepick="'+t.id+'" aria-pressed="'+(draft.type===t.id)+'">'+nationIcons[t.id]+'<strong>'+t.name+'</strong><span>'+t.desc+'</span></button>').join('')+'</div>':'<p>Pilih bangsa dulu untuk melihat tipe yang tersedia.</p>')+'</div><footer class="element-selection-actions">'+(ready?'<p class="nation-pick">'+nationIcons[race.id]+race.name+' <i>·</i> '+nationIcons[draft.type]+G.types.find(t=>t.id===draft.type).name+'</p>':'<p>Pilih bangsa dan tipe untuk melanjutkan.</p>')+'<button class="primary" data-confirmnation '+(ready?'':'disabled')+'>'+(p?'Lanjutkan permainan':'Lanjut')+' →</button></footer></section>';
}
function creation(){
 const editing=!!p,cost=editing?G.appearanceCost(p,draft.appearance,draft.look):0,race=raceOf(p?.race||draft.race),el=G.elements[draft.element]||G.elements.api,a=draft.appearance;
 const swatches=(items,key,label)=>'<div class="appearance-field"><div class="appearance-label"><span id="'+key+'Label">'+label+'</span><strong>'+items[a[key]].name+'</strong></div><div class="color-swatches" role="group" aria-labelledby="'+key+'Label">'+items.map((x,i)=>'<button type="button" class="swatch '+(a[key]===i?'selected':'')+'" style="--swatch:'+x.hex+'" data-appearancekey="'+key+'" data-appearancevalue="'+i+'" aria-label="'+label+': '+x.name+'" aria-pressed="'+(a[key]===i)+'" title="'+x.name+'">'+(a[key]===i?'✓':'')+'</button>').join('')+'</div></div>';
 const options=(items,key)=>items.map(([value,label])=>'<button type="button" class="appearance-choice '+(a[key]===value?'selected':'')+'" data-appearancekey="'+key+'" data-appearancevalue="'+value+'" aria-pressed="'+(a[key]===value)+'">'+label+'</button>').join('');
 main.innerHTML='<section class="character-creator panel"><header class="creator-header"><div><h1>'+(editing?'Ubah Penampilan':'Buat Karakter')+'</h1><p>'+(editing?'Sesuaikan penampilan tanpa menghapus progres.':'Langkah 2 dari 3 · Tentukan penampilan dan nama prajuritmu.')+'</p></div>'+(editing?'<button type="button" data-nav="profile">Kembali</button>':'<button type="button" data-backnation>Kembali</button>')+'</header><form id="createForm" class="creator-layout"><div class="creator-preview"><div class="creator-scene"><div class="creator-halo"></div><div class="creator-avatar">'+cv(draft.look,draft.element||'api','','creator-sprite',a)+'</div><div class="creator-caption"><strong id="previewName">'+escapeHTML(draft.name||'Prajurit baru')+'</strong><span style="color:'+(editing?el.color:'#d4e1dd')+'">'+(editing?el.symbol+' '+el.name+' · ':'')+(race.genders.length>1?(a.gender==='wanita'?'Wanita':'Pria'):race.name)+'</span></div></div>'+(race.bare?'':'<button type="button" class="random-appearance" data-randomappearance>✦ Acak penampilan</button>')+'</div><div class="creator-controls">'+(!editing?'<div class="appearance-field"><label for="name">Nama prajurit</label><input id="name" name="name" maxlength="20" required placeholder="Masukkan nama karakter" value="'+escapeHTML(draft.name)+'"></div>':'')+(race.genders.length>1?'<div class="appearance-field"><div class="appearance-label"><span>Gender</span></div><div class="appearance-options">'+options([['pria','Pria'],['wanita','Wanita']],'gender')+'</div></div>':'')+(race.bare?'<p>Prajurit '+race.name+' berbadan mesin utuh. Baju dan perlengkapan bisa dipasang nanti.</p>':'<div class="appearance-field"><div class="appearance-label"><span>Model rambut</span><strong>'+String(a.hairStyle+1).padStart(2,'0')+' / '+G.hairstyles.length+'</strong></div><div class="hair-stepper"><button type="button" data-hairstep="-1" aria-label="Model rambut sebelumnya">‹</button><select aria-label="Model rambut" id="hairStyleSelect">'+G.hairstyles.map((h,i)=>'<option value="'+i+'" '+(a.hairStyle===i?'selected':'')+'>'+h+'</option>').join('')+'</select><button type="button" data-hairstep="1" aria-label="Model rambut berikutnya">›</button></div></div>'+swatches(G.hairColors,'hairColor','Warna rambut')+swatches(G.skinColors,'skinColor','Warna kulit')+'<div class="appearance-field"><div class="appearance-label"><span>Pakaian awal</span></div><div class="appearance-options outfit-options">'+[[0,'Safir','#7297c8'],[1,'Giok','#72b5a2'],[2,'Amethyst','#bca4d8']].map(([i,n,col])=>'<button type="button" class="appearance-choice '+(draft.look===i?'selected':'')+'" data-lookpick="'+i+'" aria-pressed="'+(draft.look===i)+'"><i style="background:'+col+'"></i>'+n+'</button>').join('')+'</div></div>')+(!editing?race.bare?'':'<p class="sub">Pilih dengan teliti. Setelah ini, ganti penampilan butuh '+G.appearancePrice+' diamond.</p>':'<p class="sub">'+(p.appearance?'Tiap perubahan '+G.appearancePrice+' diamond. Milikmu: '+p.diamond+'. Lihat Toko Diamond.':'Perubahan pertama gratis.')+'</p>')+'<button type="submit" class="primary creator-submit" '+(cost>(p?.diamond||0)?'disabled':'')+'>'+(editing?cost?'Simpan · '+cost+' diamond':'Simpan penampilan':'Lanjut pilih elemen')+'</button></div></form></section>';
}
function chooseElement(){
 const ids=['angin','api','tanah','air','petir'],selected=Object.hasOwn(G.elements,draft.element)?draft.element:null,e=selected?G.elements[selected]:null,guide=selected?G.elementGuide[selected]:null;
 const cards=ids.map(id=>{const v=G.elements[id],g=G.elementGuide[id],active=selected===id;return '<button type="button" class="element-card '+(active?'selected':'')+'" style="--element-color:'+v.color+'" data-chooseelement="'+id+'" aria-pressed="'+active+'" aria-label="'+v.name+' — '+g.role+'"><div class="element-card-art"><canvas width="120" height="120" data-elementicon="'+id+'" aria-hidden="true"></canvas><span class="element-indicator">'+(active?'✓':'')+'</span></div><strong>'+v.name+'</strong><span>'+g.role+'</span></button>'}).join('');
 const detail=e?'<div class="element-detail-content" style="--element-color:'+e.color+'"><div class="selected-element-title"><span class="element-detail-symbol">'+e.symbol+'</span><div><h2>'+e.name+' · '+guide.role+'</h2><p>'+guide.detail+'</p>'+'<p class="element-match">Unggul melawan '+elementName(G.beats[selected])+' (+25%) · Lemah melawan '+elementName(G.weakTo(selected))+' (-15%)</p>'+'</div></div><div class="element-skill"><span>Jurus awal</span><strong>'+e.skills[0].name+'</strong><small>'+e.skills[0].power+' daya · '+e.skills[0].cost+' energi</small></div><div class="element-skill"><span>Terbuka Lv. 3</span><strong>'+e.skills[1].name+'</strong><small>'+e.skills[1].power+' daya · '+e.skills[1].cost+' energi</small></div></div>':'<div class="element-detail-empty"><span class="element-detail-symbol">✦</span><p>Pilih salah satu elemen di atas untuk melihat keunggulan dan jurus awalnya.</p></div>';
 main.innerHTML='<section class="element-selection panel"><header class="element-select-header"><div><span class="element-step">Langkah 3 dari 3</span><h1>Pilih Elemen Utama</h1><p>'+(draft.race==='mekara'?'Satu elemen menjadi modul senjata utamamu.':'Satu elemen menjadi dasar jurus dan gaya bertarung prajuritmu.')+'</p></div><button data-backappearance>Kembali</button></header><div class="element-altar"><div class="element-character"><div class="element-character-avatar">'+cv(draft.look,selected||'api','','element-avatar',draft.appearance)+'</div><div><strong>'+escapeHTML(draft.name)+'</strong><small>Lv. 1 · Murid</small></div></div><div class="element-altar-heading"><h2>Jalan Lima Elemen</h2><p>Pilih satu aliran</p></div><div class="element-card-grid" role="group" aria-label="Pilih satu elemen">'+cards+'</div><div class="element-detail" aria-live="polite">'+detail+'</div></div><footer class="element-selection-actions"><p>'+(e?'Elemen '+e.name+' dipilih. Elemen utama tidak dapat diganti setelah karakter dibuat.':'Tentukan elemen untuk melanjutkan ke Kota Astera.')+'</p><button class="primary" data-confirmelement '+(!e?'disabled':'')+'>Mulai petualangan</button></footer></section>';
}
// Titik suasana peta: jenis, x%, y%. Letaknya mengikuti img/peta-kota.jpg.
const mapLife=[['smoke',55,9],['smoke',36.4,9],['spark',4,22],['spark',73.8,60],['spark',3,90],['lamp',12.7,82.3],['lamp',25.3,85],['lamp',37.5,69],['lamp',64,51]].map(([k,x,y],i)=>'<i class="'+k+'" style="left:'+x+'%;top:'+y+'%;animation-delay:-'+i*.7+'s"></i>').join('')+'<div class="ship"><i></i></div>';
function village(){
 main.innerHTML='<section class="village-frame panel"><div class="map-heading"><div><span>WILAYAH NETRAL</span><h1>Kota Astera</h1></div><p>Pilih lokasi. Tempat baru terbuka saat levelmu naik.</p></div><div class="village-map"><div class="map-life" aria-hidden="true">'+mapLife+'</div><div class="map-locations">'+places.map(([id,icon,name,x,y])=>'<button class="map-marker" style="--x:'+x+'%;--y:'+y+'%" data-nav="'+id+'" aria-label="'+name+needs(id)+'" title="'+name+needs(id)+'"'+lock(id)+'><span class="marker-icon">'+icon+'</span><span class="marker-name">'+name+needs(id)+'</span></button>').join('')+'</div><div class="map-region"><span>✦ Zona aman</span><span>HP & energi pulih</span></div></div><div class="mobile-map-menu">'+places.map(([id,icon,name])=>'<button data-nav="'+id+'"'+lock(id)+'><span>'+icon+'</span>'+name+needs(id)+'</button>').join('')+'</div></section>';
}
const moveName=x=>x?x.name+(x.effect==='heavy'?' (berat)':x.effect==='heal'?' (pulih)':' ('+(G.statusName[x.effect]||'Lumpuh').toLowerCase()+')'):'Serang';
const bossInfo=m=>m.boss?'<p>Pola: '+m.pattern.map(moveName).join(' › ')+'</p><p>Bahan: '+G.weapons.find(w=>w.id===m.weapon).mat+' · Kebal lumpuh · Disarankan membawa 2 teman</p>':'';
const elementName=id=>'<span style="color:'+G.elements[id].color+'">'+G.elements[id].symbol+' '+G.elements[id].name+'</span>';
const jurusEl=sc=>sc.element?G.elements[sc.element]:{name:(sc.job?G.jobs.find(j=>j.id===sc.job):G.types.find(t=>t.id===sc.type)).name,symbol:'✦',color:'#ebbb73'};
const newJurus=()=>p.newJurus?.length?' Jurus baru: '+p.newJurus.join(', ')+'.':'';
const isStory=m=>G.missions.some(x=>x.id===m.id);
function missionCard(m){
 const low=p.level<m.level,early=!low&&!G.missionOpen(p,m),shut=(low||early)&&!p.completed[m.id],done=G.bossDone(p,m),els=[...new Set([m,...(m.next||[])].map(x=>x.el).filter(Boolean))];
 return '<article class="mission '+(shut?'locked':'')+'"><div class="ranktile">'+m.rank+'</div><div><h3>'+m.name+'</h3><p>'+m.desc+' · Lv. '+m.level+'+'+(G.foeCount(m)>1?' · '+G.foeCount(m)+' lawan':'')+'</p>'+(els.length?'<p>Elemen lawan: '+els.map(elementName).join(' ')+'</p>':'')+bossInfo(m)+'<div class="reward">✦ '+m.xp+' EXP &nbsp; ◈ '+m.gold+' gold '+(p.completed[m.id]?' · ✓ Selesai '+p.completed[m.id]+'x':isStory(m)?' · Pertama kali: gold 2x dan 1 ramuan':'')+'</div>'+(isStory(m)&&p.completed[m.id]?'<button class="story-again" data-story="'+m.id+'">Baca cerita</button>':'')+'</div><button class="primary" data-mission="'+m.id+'" '+(shut||done?'disabled':'')+'>'+(shut?low?'Terkunci Lv. '+m.level:'Selesaikan misi sebelumnya':done?'Kembali besok':'Mulai')+'</button></article>';
}
const boardHTML=(title,description,content)=>'<section class="panel screen"><div class="section-head"><div><h1>'+title+'</h1><p>'+description+'</p></div><button data-nav="village">Kembali ke kota</button></div>'+content+'</section>';
function missionBoard(title,description,list){main.innerHTML=boardHTML(title,description,'<div class="list">'+list.map(missionCard).join('')+'</div>')}
function missions(){
 const next=G.missions.find(m=>!p.completed[m.id])||G.missions.at(-1);
 main.innerHTML=boardHTML('Ruang Misi','Cerita Jantung Kristal. HP dan energi penuh saat misi dimulai.',Story.chapters.map((c,i)=>{const list=G.missions.filter(m=>c.levels.includes(m.level)),n=list.filter(m=>p.completed[m.id]).length;return '<details class="chapter" '+(list.includes(next)?'open':'')+'><summary>Bab '+(i+1)+': '+c.name+'<span>'+n+' / '+list.length+'</span></summary><div class="list">'+list.map(missionCard).join('')+'</div></details>'}).join(''));
}
// Percakapan cerita. `end` dijalankan setelah baris terakhir atau setelah dilewati.
let scene=null;
function playScene(rows,foes,end){if(!rows.length)return end();scene={rows,foes,end,i:0};showLine()}
function showLine(){
 const [who,text]=scene.rows[scene.i],c=Story.cast[who],foe=scene.foes.find(x=>x.enemy===who),last=scene.i===scene.rows.length-1,name=who==='Kamu'?p.name:who;
 const face=who==='Kamu'?cv(p.look,p.element,'','portrait'):c?cv(c.look,'api','','portrait',c.appearance,undefined,undefined,c.race,[]):foe?cv(1,'tanah',SpriteArt.names[foe.enemy]||foe.type,'portrait'):'';
 modal.hidden=false;modal.innerHTML='<div class="panel story" role="dialog" aria-modal="true" aria-label="Cerita">'+face+'<div class="story-text" aria-live="polite">'+(who?'<strong>'+escapeHTML(name)+'</strong>':'')+'<p>'+escapeHTML(text)+'</p></div><div class="row"><small>'+(scene.i+1)+' / '+scene.rows.length+'</small>'+(last?'':'<button data-skipstory>Lewati</button>')+'<button class="primary" data-nextline>'+(last?'Tutup':'Lanjut')+'</button></div></div>';
 modal.querySelectorAll('canvas').forEach(sprite);modal.querySelector('[data-nextline]').focus();
}
function endScene(){const {end}=scene;scene=null;closeModal();end()}
const storyRows=(m,part)=>[...(m.id==='m1'&&part==='before'?Story.lines('intro','',p.race,p.name):[]),...Story.lines(m.id,part,p.race,p.name)];
const foesOf=m=>[m,...(m.next||[])];
// Penutup cerita diputar sekali; `told` disimpan supaya tetap muncul setelah muat ulang.
function playEnding(){if(!b?.first||b.result!=='win'||b.told)return;const m=G.missions.find(x=>x.id===b.mission.id);playScene(storyRows(m,'after'),foesOf(m),()=>{b.told=true;save();main.querySelector('[data-finish]')?.focus()})}
const heard=new Set();
function startMission(id,ready){
 const m=G.allMissions.find(x=>x.id===id);if(!m||p.level<m.level&&!p.completed[id]||!G.missionOpen(p,m)||G.bossDone(p,m))return;
 if(isStory(m)&&!p.completed[id]&&!heard.has(id)){heard.add(id);playScene(storyRows(m,'before'),foesOf(m),()=>startMission(id,ready));return}
 const finale=isStory(m)&&G.missions.filter(x=>x.level===m.level).at(-1)===m&&Story.chapters.some(c=>c.levels.at(-1)===m.level);
 if((m.boss||finale)&&!ready&&(!p.allies.length||!p.potions)){showModal('Lawan berat di depan',m.name+' jauh lebih kuat dari lawan biasa. Ramuan: '+p.potions+'. Teman: '+p.allies.length+' / '+G.allyLimit+'. Beli ramuan di toko dan rekrut teman di perguruan.','<button data-close>Bersiap dulu</button><button class="primary" data-fight="'+id+'">Bertarung sekarang</button>');return}
 b=G.begin(p,m);page='battle';save();render();scrollTo(0,0);
}
function hunt(){missionBoard('Pondok Perburuan','Bos harian bisa dikalahkan sekali sehari dan memberi bahan senjata. Kalah boleh diulang.',[...G.bosses,...G.hunts])}
function warPanel(){
 const w=G.getWar(p),max=Math.max(100,...Object.values(w.score)),active=p.warBonus>Date.now(),order=[...G.races].sort((a,b)=>w.score[b.id]-w.score[a.id]);
 return '<section class="war"><h2>Perang Tambang hari ini</h2><p class="sub">Rebut tambang untuk '+raceOf(p.race).name+'. Menang: +20 poin untukmu dan -10 untuk lawan. Kalah: +10 untuk lawan.'+(active?' <b>Bonus gold +'+G.warBonusRate*100+'% aktif sampai '+new Date(p.warBonus).toLocaleString('id-ID',{weekday:'long',hour:'2-digit',minute:'2-digit'})+'.</b>':'')+'</p>'+
 order.map(r=>meter(r.name+(r.id===p.race?' (kamu)':''),w.score[r.id],max,{mekara:'#61b5ed',durgan:'#e0a04f',elyra:'#8fd6a0'}[r.id])).join('')+
 '<div class="row">'+(w.left?G.races.filter(r=>r.id!==p.race).map(r=>'<button class="primary" data-war="'+r.id+'">Serang '+r.name+'</button>').join('')+'<span class="sub">Sisa serangan: '+w.left+' / '+G.warAttacks+'</span>':w.claimed?'<span class="sub">Perang hari ini selesai. '+(G.warLeads(p)?'Bangsamu menguasai tambang!':'Tambang direbut bangsa lain.')+' Perang berikutnya besok.</span>':'<button class="primary" data-claimwar>Ambil hasil perang</button>')+'</div></section>';
}
function arena(){missionBoard('Arena Astera','Duel dan perang melawan dua bangsa lain, dikendalikan komputer.',G.duels.map(m=>G.duelFor(p,m)));main.querySelector('.section-head').insertAdjacentHTML('afterend',warPanel()+'<h2>Duel latihan</h2>')}
function locationScreen(title,desc,content){
 main.innerHTML='<section class="panel screen"><div class="section-head"><div><h1>'+title+'</h1><p>'+desc+'</p></div><button data-nav="village">Kembali ke kota</button></div>'+content+'</section>';
}
function hq(){
 const next=p.level<3?'Petarung · Lv. 3':!p.exam?'Penjaga · lulus ujian Lv. 5':p.level<10?'Master · Lv. 10':'Pangkat tertinggi';
 locationScreen('Markas Astera','Catatan perkembangan dan pangkat prajurit.', '<div class="grid2"><div class="skillCard"><div class="skillSymbol" style="color:var(--gold)">⌑</div><h3>'+G.rank(p)+'</h3><p>Pangkat berikutnya: '+next+'</p>'+meter('EXP',p.xp,G.threshold(p.level),'#80c79a')+'</div><div class="skillCard"><h3>Catatan misi</h3><p>'+p.wins+' kemenangan · '+p.losses+' kekalahan</p><p>'+Object.keys(p.completed).length+' / '+G.allMissions.length+' tantangan unik selesai</p><button class="primary" data-nav="missions">Lihat misi</button></div>'+
 '<div class="skillCard"><h3>'+G.exam.name+'</h3><p>Tahap 1: minigame Intip Ayam, skor minimal 60. Tahap 2: Tebak Segel. Tahap 3: '+G.foeCount(G.exam)+' lawan beruntun.</p><p>Hadiah: pangkat Penjaga, '+G.examBonus+' poin bakat, elemen ketiga, dan job lanjutan.</p><button class="primary" data-exam '+(p.exam||p.level<G.exam.level?'disabled':'')+'>'+(p.exam?'✓ Lulus':p.level<G.exam.level?'Terkunci Lv. '+G.exam.level:'Mulai ujian')+'</button> <button data-sealpractice>Latihan Tebak Segel</button></div>'+
 '<div class="skillCard"><h3>Tipe tempur</h3><p>Ganti tipe seharga '+G.typePrice+' gold. Bangsamu tetap '+raceOf(p.race).name+'.</p>'+G.types.filter(t=>G.typesFor(p.race).includes(t.id)).map(t=>'<button data-changetype="'+t.id+'" '+(p.type===t.id||p.gold<G.typePrice?'disabled':'')+'>'+t.name+(p.type===t.id?' ✓':'')+'</button><p>'+t.desc+'</p>').join('')+'</div>'+
 '<div class="skillCard"><h3>Job lanjutan</h3><p>'+(p.exam?p.job?'Ganti job seharga '+G.typePrice+' gold.':'Pilih satu job. Pilihan pertama gratis.':'Terbuka setelah lulus '+G.exam.name+'.')+' Ganti tipe akan menghapus job.</p>'+G.jobsFor(p).map(j=>'<button data-setjob="'+j.id+'" '+(!p.exam||p.job===j.id||p.job&&p.gold<G.typePrice?'disabled':'')+'>'+j.name+(p.job===j.id?' ✓':'')+'</button><p>'+j.desc+' · Jurus '+G.jurus.find(s=>s.job===j.id).name+'</p>').join('')+'</div>'+
 '<div class="skillCard"><h3>Hadiah harian</h3><p>Satu undian per hari: gold, ramuan, atau EXP.</p><button class="primary" data-daily '+(p.daily===G.today()?'disabled':'')+'>'+(p.daily===G.today()?'Sudah diambil hari ini':'Ambil hadiah')+'</button></div></div><h2>Aktivitas selesai</h2>'+(Object.keys(p.completed).length?'<div class="list">'+G.allMissions.filter(m=>p.completed[m.id]).map(m=>'<div class="mission"><div class="ranktile">'+m.rank+'</div><div><h3>'+m.name+'</h3><p>Selesai '+p.completed[m.id]+' kali</p></div></div>').join('')+'</div>':'<div class="empty-inventory">Belum ada misi selesai.</div>'));
}
function pets(){
 locationScreen('Pusat Pendamping','Pilih satu pendamping aktif yang memberikan bonus statistik saat bertarung. Harga menggunakan gold game.', '<div class="collection-grid">'+G.pets.map(x=>{const owned=p.ownedPets.includes(x.id),active=p.activePet===x.id;return '<article class="skillCard collectible"><div class="collectible-icon">'+x.icon+'</div><h3>'+x.name+'</h3><p>'+(x.id==='uyo'?'Tingkat '+G.uyoLevel(p)+' · +'+G.uyoDamage(p)+' daya serangan. Naikkan di Tempat Latihan.':x.desc)+'</p><button class="'+(active?'':'primary')+'" '+(owned?'data-setpet':'data-adoptpet')+'="'+x.id+'" '+(!owned&&p.gold<x.price?'disabled':'')+'>'+(active?'Lepas pendamping':owned?'Aktifkan':'Adopsi · '+x.price+' gold')+'</button>'+(active?'<span class="active-mark">✓ Aktif</span>':'')+'</article>'}).join('')+'</div>');
}
const gearIcon=g=>'<div class="gear-thumb" style="--item-color:'+g.color+'"><canvas data-gearicon="'+g.id+'" data-race="'+(p?.race||'')+'" width="200" height="200" aria-hidden="true"></canvas></div>';
const gearRarity=g=>g.forge?'Tempaan':g.level>=5?'Langka':g.price?'Terampil':'Dasar';
function wardrobe(){
 const categories=[...G.gearSlots,{id:'pet',name:'Pendamping',icon:'♧'}],pet=G.pets.find(x=>x.id===p.activePet);
 const slots=categories.map(slot=>{let g=slot.id==='pet'?pet:G.equippedGear(p,slot.id);return '<button class="wardrobe-slot '+(gearFilter===slot.id?'selected':'')+'" data-gearfilter="'+slot.id+'" aria-pressed="'+(gearFilter===slot.id)+'"><span class="slot-art">'+(g?(slot.id==='pet'?'<span class="slot-pet">'+g.icon+'</span>':gearIcon(g)):'<span class="slot-empty">'+slot.icon+'</span>')+'</span><span><small>'+slot.name+'</small><strong>'+(g?g.name:'Kosong')+'</strong></span></button>'}).join('');
 const items=gearFilter==='pet'?G.pets.filter(g=>!gearOwnedOnly||p.ownedPets.includes(g.id)):G.gears.filter(g=>g.slot===gearFilter&&(!g.race||g.race===p.race)&&(!g.forge||p.weapons[g.id])&&(!gearOwnedOnly||p.ownedGear.includes(g.id)));
 const cards=items.map(g=>{const isPet=gearFilter==='pet',owned=isPet?p.ownedPets.includes(g.id):p.ownedGear.includes(g.id),active=isPet?p.activePet===g.id:p.gear.includes(g.id),locked=!isPet&&p.level<g.level;let label,attr,disabled=false;
 if(active){label='Lepas';attr=isPet?'data-setpet':'data-setgear'}else if(owned){label=locked?'Lv. '+g.level+' diperlukan':'Pasang';attr=isPet?'data-setpet':'data-setgear';disabled=locked}else{const early=isPet&&!G.placeOpen(p,'pets');label=locked||early?'Terkunci Lv. '+(early?G.placeLevel.pets:g.level):'Beli · '+g.price+' gold';attr=isPet?'data-adoptpet':'data-buygear';disabled=locked||early||p.gold<g.price;}
 return '<article class="wardrobe-item '+(active?'equipped':'')+'"><div class="item-art-wrap">'+(isPet?'<div class="gear-thumb pet-thumb">'+g.icon+'</div>':gearIcon(g))+'<span class="gear-rarity">'+(isPet?'Pendamping':gearRarity(g))+'</span>'+(active?'<span class="gear-active">✓ Terpasang</span>':'')+'</div><h3>'+g.name+(g.forge?' +'+p.weapons[g.id]:'')+'</h3><p>'+(isPet?g.desc:G.gearText(p,g))+'</p><small>'+(isPet?'':('Lv. '+g.level+' · '))+(owned?'Dimiliki':g.price+' gold')+'</small><button class="'+(!active&&!disabled?'primary':'')+'" '+attr+'="'+g.id+'" '+(disabled?'disabled':'')+'>'+label+'</button></article>'
 }).join('');
 return '<section class="wardrobe"><div class="wardrobe-showcase"><div class="wardrobe-stage"><div class="stage-glow"></div><div class="stage-character">'+cv(p.look,p.element,'','fighter')+(pet?'<div class="stage-pet" title="'+pet.name+'">'+pet.icon+'</div>':'')+'</div><div class="stage-caption"><strong>'+escapeHTML(p.name)+'</strong><span>Lv. '+p.level+' · '+G.rank(p)+'</span></div></div><div class="wardrobe-slots">'+slots+'</div></div><div class="wardrobe-inventory"><div class="wardrobe-inventory-head"><div><h2>'+categories.find(x=>x.id===gearFilter).name+'</h2><p>Pilih perlengkapan untuk dipasang atau dibeli.</p></div><span class="gold-pill">◈ '+p.gold+'</span></div><div class="gear-tabs"><button data-gearmode="all" class="'+(!gearOwnedOnly?'selected':'')+'">Semua item</button><button data-gearmode="owned" class="'+(gearOwnedOnly?'selected':'')+'">Dimiliki</button></div><div class="wardrobe-items">'+(cards||'<div class="empty-inventory">Belum memiliki item di kategori ini.</div>')+'</div><p class="gear-note">Satu item aktif per kategori. Perubahan langsung tersimpan.</p></div></section>';
}
function gear(){
 locationScreen('Lemari Perlengkapan','Satu item aktif di tiap bagian tubuh. Bonus berlaku selama item dipasang.',wardrobe()+
 '<h2>Pandai besi</h2><p class="sub">Tempa senjata dari bahan bos harian di Pondok Perburuan. Pasang hasilnya di bagian Senjata.</p><div class="collection-grid">'+G.weapons.map(w=>{const lv=p.weapons[w.id]||0,c=G.forgeCost(p,w),have=p.mats[w.id]||0,on=p.gear.includes(w.id);
  return '<article class="skillCard collectible"><div class="forge-icon">'+gearIcon(w)+'</div><h3>'+w.name+(lv?' +'+lv:'')+'</h3><p>'+G.gearText(p,w)+(lv&&c?'<br>Berikutnya: +'+G.weaponDamage(w,lv+1)+' daya serangan':'')+'</p><div class="reward">'+w.mat+' '+have+(c?' / '+c.mats:'')+'</div><button class="primary" data-forge="'+w.id+'" '+(!c||have<c.mats||p.gold<c.gold?'disabled':'')+'>'+(!c?'Tingkat maksimum':(lv?'Tingkatkan':'Tempa')+' · '+c.gold+' gold')+'</button>'+(lv?'<button data-setgear="'+w.id+'">'+(on?'Lepas':'Pasang')+'</button>':'')+'</article>'}).join('')+'</div>');
}
let seal=null;
const MARK={ok:['✓','tepat'],near:['↔','salah posisi'],no:['×','tidak ada']};
const rune=(id,r)=>{const e=G.elements[id];return '<span class="rune '+(r||'')+'">'+(e?'<b style="color:'+e.color+'">'+e.symbol+'</b>'+e.name:'')+(r?'<small>'+MARK[r].join(' ')+'</small>':'')+'</span>'};
function sealScreen(){
 if(!seal){page='hq';return hq()}
 const left=G.sealTries-seal.rows.length,full=seal.guess.length===G.sealSize;
 locationScreen('Tebak Segel','Susun '+G.sealSize+' rune dengan urutan yang benar. Rune yang sama boleh muncul lebih dari sekali.',
 '<p class="sub">Sisa percobaan: '+left+'. '+Object.values(MARK).map(x=>x.join(' = ')).join(', ')+'.</p><div class="seal-rows" aria-live="polite">'+seal.rows.map(x=>'<div class="seal-row">'+x.guess.map((id,i)=>rune(id,x.marks[i])).join('')+'</div>').join('')+'<div class="seal-row now">'+Array.from({length:G.sealSize},(_,i)=>rune(seal.guess[i])).join('')+'</div></div>'+
 '<div class="seal-keys">'+Object.entries(G.elements).map(([id,e])=>'<button data-rune="'+id+'" '+(full?'disabled':'')+'><b style="color:'+e.color+'">'+e.symbol+'</b> '+e.name+'</button>').join('')+'</div><div class="row"><button data-runeback '+(seal.guess.length?'':'disabled')+'>Hapus</button><button class="primary" data-runecheck '+(full?'':'disabled')+'>Buka segel</button></div>');
}
function startSeal(exam){seal={exam,code:G.newSeal(),guess:[],rows:[]};page='seal';render();scrollTo(0,0)}
function trySeal(){
 const marks=G.checkSeal(seal.code,seal.guess),exam=seal.exam;seal.rows.push({guess:seal.guess,marks});seal.guess=[];
 if(marks.every(x=>x==='ok')){seal=null;if(exam){b=G.begin(p,G.exam);page='battle';save()}else page='hq';render();toast(exam?'Segel terbuka! Hadapi para penguji.':'Segel terbuka!');return}
 if(seal.rows.length>=G.sealTries){const answer=seal.code.map(id=>G.elements[id].name).join(', ');seal=null;page='hq';render();toast('Segel gagal dibuka. Jawabannya: '+answer+'.');return}
 render();
}
function talent(){
 locationScreen('Kuil Bakat','Dapatkan satu poin bakat setiap kali naik level. Kelincahan menentukan siapa yang menyerang dulu.', '<div class="gold-pill talent-points">✷ '+G.talentPoints(p)+' poin tersedia</div><div class="collection-grid">'+G.talents.map(x=>'<article class="skillCard collectible"><div class="collectible-icon">'+x.icon+'</div><h3>'+x.name+'</h3><p>'+x.desc+'</p><div class="reward">Tingkat '+p.talents[x.id]+'</div><button class="primary" data-traintalent="'+x.id+'" '+(G.talentPoints(p)<1?'disabled':'')+'>Tingkatkan · 1 poin</button></article>').join('')+'</div>');
}
const rupiah=n=>'Rp'+n.toLocaleString('id-ID');
function diamond(){
 const wait=p.orders.find(o=>o.status==='menunggu'),poor=n=>p.diamond<n?' disabled':'',canEdit=!raceOf(p.race).bare;
 locationScreen('Toko Diamond','Diamond hanya untuk tampilan dan tidak menambah kekuatan. Milikmu: ◆ '+p.diamond+'.',
 '<h2>Beli diamond</h2><p class="sub">'+(G.salesOpen?'Buat pesanan, lalu bayar sesuai nominalnya.':'Penjualan belum dibuka. Harga di bawah masih contoh.')+'</p><div class="collection-grid">'+G.diamondPacks.map(k=>'<article class="skillCard"><h3>◆ '+(k.diamond+k.bonus)+'</h3><p>'+(k.bonus?k.diamond+' + bonus '+k.bonus:'Paket awal')+'</p><button class="primary" data-order="'+k.id+'" '+(!G.salesOpen||wait?'disabled':'')+'>'+rupiah(k.price)+'</button></article>').join('')+'</div>'+
 (p.orders.length?'<h2>Pesanan</h2><div class="list">'+p.orders.map(o=>'<div class="mission"><div class="ranktile">◆</div><div><h3>'+o.id+'</h3><p>'+o.diamond+' diamond · '+rupiah(o.price)+' · '+{menunggu:'Menunggu pembayaran',lunas:'Lunas',batal:'Dibatalkan'}[o.status]+'</p></div>'+(o.status==='menunggu'?'<button data-cancelorder="'+o.id+'">Batalkan</button>':'')+'</div>').join('')+'</div>':'')+
 '<h2>Kostum</h2><p class="sub">Mengganti tampilan baju. Kekuatan tetap dari baju yang kamu pasang.</p><div class="collection-grid">'+G.costumes().map(g=>{const own=p.costumes.includes(g.id),on=p.costume===g.id;return '<article class="skillCard collectible">'+gearIcon(g)+'<h3>'+g.name+'</h3><button class="'+(own?'':'primary')+'" data-costume="'+g.id+'"'+(own?'':poor(G.costumePrice))+'>'+(on?'Lepas kostum':own?'Pakai':'◆ '+G.costumePrice)+'</button></article>'}).join('')+'</div>'+
 '<h2>Ubah karakter</h2><div class="grid2"><div class="skillCard"><h3>Ganti nama</h3><p><input id="rename" maxlength="20" aria-label="Nama baru" placeholder="'+escapeHTML(p.name)+'"></p><button class="primary" data-rename'+poor(G.renamePrice)+'>◆ '+G.renamePrice+'</button></div>'+(canEdit?'<div class="skillCard"><h3>Ubah penampilan</h3><p>Rambut, warna, dan kulit. Lihat hasilnya dulu sebelum membayar.</p><button class="primary" data-editappearance>◆ '+G.appearancePrice+'</button></div>':'')+'</div>');
}
function guild(){
 locationScreen('Perguruan Astera','Pilih identitas perguruan karakter. Perguruan saat ini bersifat solo, tanpa clan online.', '<div class="collection-grid">'+G.schools.map(x=>'<article class="skillCard collectible"><div class="collectible-icon">'+x.icon+'</div><h3>'+x.name+'</h3><p>'+x.desc+'</p><button class="primary" data-joinschool="'+x.id+'" '+(p.school===x.id?'disabled':'')+'>'+(p.school===x.id?'✓ Anggota':'Bergabung')+'</button></article>').join('')+'</div><h2>Rekrut teman</h2><p class="sub">Teman ikut satu misi, perburuan, atau ujian. Paling banyak '+G.allyLimit+' orang. Arena selalu satu lawan satu.</p><div class="collection-grid">'+G.allies.map(x=>{const on=p.allies.includes(x.id);return '<article class="skillCard collectible"><div class="collectible-icon">'+x.icon+'</div><h3>'+x.name+'</h3><p>'+x.desc+'</p><button class="primary" data-hire="'+x.id+'" '+(on||p.allies.length>=G.allyLimit||p.gold<x.price?'disabled':'')+'>'+(on?'✓ Siap ikut':p.allies.length>=G.allyLimit?'Tim penuh':'Rekrut · '+x.price+' gold')+'</button></article>'}).join('')+'</div>');
}
const PHASE={empty:'Tanam',ripe:'Panen',wilt:'Layu, siram'};
function plotView(x){
 const ph=G.plotPhase(x),age=x?Date.now()/1000-x.t:0,q=x?Math.min(1,age/G.crops[x.c].dur):0;
 return {ph,q,key:ph+(x?x.c:'')+(q<.4),label:ph==='grow'?Math.ceil(G.crops[x.c].dur-age)+' dtk':PHASE[ph]};
}
function farmRefresh(){
 main.querySelectorAll('[data-plot]').forEach(el=>{
  const x=p.farm.plots[el.dataset.plot],v=plotView(x);
  if(el.dataset.key!==v.key){el.dataset.key=v.key;el.className='plot '+v.ph;el.querySelector('.plant-slot').innerHTML=x?FarmArt.plant(x.c,v.ph,v.q):''}
  el.querySelector('.plot-label').textContent=v.label;el.querySelector('.plot-bar').style.width=(v.ph==='grow'?v.q*100:0)+'%';
  el.setAttribute('aria-label','Petak '+(+el.dataset.plot+1)+': '+(x?G.crops[x.c].name+', ':'')+v.label);
 });
 const alert=main.querySelector('[data-guard]');if(alert){alert.hidden=!p.farm.raid;alert.querySelector('b').textContent=p.farm.raid+' dtk'}
}
function farm(){
 const f=p.farm,extra=G.extraValue(p);
 locationScreen('Kebun Astera','Tanam bahan, siram, panen, lalu racik menjadi ramuan untuk bertarung.',
 '<button class="raid-alert" data-guard hidden>'+FarmArt.monkey+'<span>Monyet mengincar kebunmu! Jaga sekarang · <b></b></span></button>'+
 '<div class="plots">'+f.plots.map((_,i)=>'<button data-plot="'+i+'"><span class="plot-art"><img class="bed" src="img/benda/petak.png" alt="" draggable="false"><span class="plant-slot"></span></span><span class="plot-bar"></span><span class="plot-label"></span></button>').join('')+'</div>'+
 '<h2>Pilih bibit</h2><div class="seed-row">'+G.crops.map((c,i)=>'<button data-seed="'+i+'" class="'+(f.seed===i?'selected':'')+'" aria-pressed="'+(f.seed===i)+'">'+FarmArt.seed(i)+'<span><strong>'+c.name+'</strong><small>'+c.cost+' gold · '+c.dur+' dtk</small></span></button>').join('')+'</div>'+
 '<div class="grid2 farm-actions"><div class="skillCard"><h3>Racik ramuan</h3><p>Butuh 1 dari tiap bahan. Dimiliki: '+p.potions+' ramuan.</p><div class="reward">'+G.crops.map((c,i)=>c.name+' '+f.bag[i]).join(' · ')+'</div><button class="primary" data-craft '+(f.bag.every(n=>n>0)?'':'disabled')+'>Racik 1 ramuan</button></div><div class="skillCard"><h3>Jual bahan berlebih</h3><p>Satu dari tiap bahan disisakan untuk ramuan.</p><button data-sellcrops '+(extra?'':'disabled')+'>'+(extra?'Jual · '+extra+' gold':'Belum ada kelebihan')+'</button></div></div>');
 farmRefresh();
}
const game=id=>Mini.list.find(x=>x.id===id)||Mini.list[0];
const pace=()=>1+.05*(G.uyoLevel(p)-1);
function dojo(){
 const lv=G.uyoLevel(p),left=3-p.uyo%3;
 locationScreen('Tempat Latihan','Main minigame bersama Uyo untuk mendapat gold dan EXP.',
 '<div class="skillCard uyo-card">'+FarmArt.pets.uyo+'<div><h3>Uyo · Tingkat '+lv+'</h3>'+(lv>=8?'<p>Tingkat tertinggi.</p>':meter('Menuju tingkat '+(lv+1),p.uyo%3,3,'#80c79a')+'<p>'+left+' latihan sukses lagi.</p>')+'<p>Menambah '+G.uyoDamage(p)+' daya serangan'+(p.activePet==='uyo'?'.':' jika dijadikan pendamping aktif.')+'</p></div></div>'+
 '<h2>Latihan berhadiah</h2><p class="sub">Skor 60 ke atas mendapat gold, EXP, dan menguatkan Uyo.</p><div class="collection-grid">'+p.slots.map((id,i)=>{const m=game(id);return '<article class="skillCard collectible"><div class="collectible-icon">'+FarmArt.icon(m.id)+'</div><h3>'+m.n+'</h3><p>'+m.how+'</p><button class="primary" data-train="'+i+'">Mulai latihan</button></article>'}).join('')+'</div>'+
 '<h2>Main berdua</h2><p class="sub">7 ronde di satu perangkat. Laptop: pemain 1 pakai A dan D, pemain 2 pakai panah kiri dan kanan. HP: duduk berhadapan.</p><button class="wide-btn" data-duo>Mulai 7 ronde</button>'+
 '<h2>Main bebas</h2><p class="sub">Tanpa hadiah.</p><div class="free-grid">'+Mini.list.map(m=>'<button data-free="'+m.id+'">'+m.n+'</button>').join('')+'</div>');
}
function train(i){
 Mini.play({ids:[game(p.slots[i]).id],sp:pace()},score=>{
  if(score==null){toast('Latihan dibatalkan, tidak ada hadiah.');return}
  const r=G.trainReward(p,score),rest=Mini.list.map(x=>x.id).filter(id=>!p.slots.includes(id));
  p.slots[i]=rest[Math.floor(Math.random()*rest.length)];save();render();
  toast('Skor '+score+'. +'+r.gold+' gold'+(r.ok?', +'+r.xp+' EXP':'. Butuh 60 untuk hadiah penuh')+(r.crop?', bonus '+r.crop:'')+(r.uyoUp?'. Uyo naik tingkat!':'')+(r.gained?'. Kamu naik level!'+newJurus()+' '+newPlaces(r.gained):''));
 });
}
const RAID={win:'Kebun aman! +15 gold, dan Uyo makin kuat.',lost:'Monyet mengacak satu tanaman matang. Siram untuk menyelamatkannya.',left:'Monyet pergi dengan tangan kosong.',start:'Monyet mengincar kebunmu! Buka Kebun untuk menjaganya.'};
function guardFarm(){p.farm.raid=0;Mini.play({ids:['jendela'],sp:pace()},score=>{const r=G.finishRaid(p,score);save();render();toast(RAID[r])})}
setInterval(()=>{
 if(!p?.race||b||animating||Mini.mode!=='off')return;
 const r=G.farmTick(p);if(r){save();sidebar();draw();toast(RAID[r])}
 if(page==='farm')farmRefresh();
},1000);
function academy(){const e=G.elements[p.element];main.innerHTML='<section class="panel screen"><h1>Akademi Astera</h1><p>Aliran '+e.name+' · Jurus bawaan terbuka otomatis. Jurus tambahan dapat dipelajari dari scroll di toko.</p><div class="grid2">'+e.skills.map(s=>'<article class="skillCard"><div class="skillSymbol" style="color:'+e.color+'">'+e.symbol+'</div><h3>'+s.name+'</h3><p>'+s.desc+'</p><div class="reward">Energi '+s.cost+' · Daya '+s.power+' · Cooldown 1 giliran</div><p>'+(p.level>=(s.level||1)?'✓ Dikuasai':'Terkunci hingga level '+s.level)+'</p></article>').join('')+'</div><h2>Jurus tiap level</h2><p class="sub">Terbuka gratis saat naik level, dari elemen '+e.name+' tipe '+G.types.find(t=>t.id===p.type).name+', dan job lanjutan. Pasang paling banyak '+G.equipLimit+' di Inventaris Jurus.</p><div class="scroll-grid">'+G.jurusFor(p).map(sc=>'<article class="scroll-card"><div class="scroll-head">'+scrollIcon(sc)+'<div><div class="scroll-tag">'+(p.level>=sc.level?'✓ Dikuasai':'Terbuka Lv. '+sc.level)+'</div><h3>'+sc.name+'</h3></div></div><p>'+sc.desc+'</p>'+scrollMeta(sc)+'</article>').join('')+'</div><h2>Latihan dasar</h2><div class="grid2"><div class="skillCard"><h3>Serangan dasar</h3><p>Memberikan damage tanpa menggunakan energi.</p></div><div class="skillCard"><h3>Fokus & bertahan</h3><p>Fokus mengisi 35 energi. Bertahan mengurangi damage masuk, mengisi 9 energi, dan menahan efek jurus lawan.</p></div><div class="skillCard"><h3>Pukulan Beruntun</h3><p>Memakai '+G.taiCost+' energi dan '+G.taiHP(p)+' HP. Damage besar dan lawan berdarah 3 giliran.</p></div><div class="skillCard"><h3>Kabut Mimpi · Lv. '+G.genLevel+'</h3><p>Memakai '+G.genCost+' energi. Tanpa damage, lawan tertidur 2 giliran dan bangun jika diserang.</p></div><div class="skillCard"><h3>'+raceOf(p.race).skill.name+' · Pusaka '+raceOf(p.race).name+'</h3><p>'+raceOf(p.race).skill.desc+(G.pusakaPower(p)?' Damage '+G.pusakaPower(p)+(p.race==='mekara'?' per tembakan. Tembakan hangus jika lawan tertidur.':'.'):'')+' Sekali per misi, tanpa energi.</p></div></div><h2>Lima aliran elemen</h2><div class="grid2">'+Object.entries(G.elements).map(([id,x])=>'<div class="skillCard guide-card"><canvas width="120" height="120" data-elementicon="'+id+'" aria-hidden="true"></canvas><div><h3 style="color:'+x.color+'">'+x.name+' · '+G.elementGuide[id].role+'</h3><p>'+G.elementGuide[id].detail+'</p>'+'<p class="element-match">Unggul melawan '+elementName(G.beats[id])+' (+25%) · Lemah melawan '+elementName(G.weakTo(id))+' (-15%)</p>'+'</div></div>').join('')+'</div></section>'}
function scrollIcon(sc){const el=jurusEl(sc);return '<div class="scroll-icon" style="--el-color:'+el.color+'" aria-hidden="true"><span>'+el.symbol+'</span></div>'}
function scrollMeta(sc){const el=jurusEl(sc);return '<div class="scroll-meta"><span style="color:'+el.color+'">'+el.symbol+' '+el.name+'</span><span>Lv. '+sc.level+'+</span><span>'+sc.cost+' energi</span><span>Daya '+sc.power+'</span><span>CD '+sc.cooldown+'</span></div>'}
function scrollCard(sc,mode){
 const learned=p.learned.includes(sc.id),owned=p.scrolls.includes(sc.id),equipped=p.equipped.includes(sc.id),locked=p.level<sc.level;
 let label,disabled='',attr;
 if(mode==='shop'){attr='data-buyscroll';if(learned){label='Sudah dipelajari';disabled='disabled'}else if(owned){label='Ada di inventaris';disabled='disabled'}else if(locked){label='Terkunci Lv. '+sc.level;disabled='disabled'}else if(!G.elementOpen(p,sc.element)){label='Batas '+G.elementLimit(p)+' elemen';disabled='disabled'}else {label='Beli · '+sc.price+' gold';if(p.gold<sc.price){label+=' (gold kurang)';disabled='disabled'}}}
 else if(mode==='learn'){attr='data-learnscroll';label='Pelajari jurus';if(locked)disabled='disabled'}
 else{attr='data-equipskill';label=equipped?'Lepas jurus':'Pasang jurus';if(!equipped&&p.equipped.length>=G.equipLimit){label='Slot penuh';disabled='disabled'}}
 const badge=equipped?'Terpasang':learned?'Dikuasai':owned?'Belum dipelajari':sc.level>=3?'Lanjutan':'Dasar';
 return '<article class="scroll-card'+(equipped?' equipped':'')+'"><div class="scroll-head">'+scrollIcon(sc)+'<div><div class="scroll-tag">'+badge+'</div><h3>'+sc.name+'</h3></div></div><p>'+sc.desc+'</p>'+scrollMeta(sc)+'<button class="'+(!disabled&&!equipped?'primary':'')+'" '+attr+'="'+sc.id+'" '+disabled+'>'+label+'</button></article>';
}
function shop(){
 const filters=[['all','Semua'],...Object.entries(G.elements).map(([id,e])=>[id,e.name])];
 const list=G.scrolls.filter(sc=>scrollFilter==='all'||sc.element===scrollFilter);
 main.innerHTML='<section class="panel screen"><div class="section-head"><div><h1>Toko Astera</h1><p>Belanja menggunakan gold hasil misi.</p></div><div class="gold-pill">◈ '+p.gold+' gold</div></div><div class="section-head scroll-title"><div><h2>Scroll jurus</h2><p>Beli scroll, pelajari di inventaris, lalu pasang untuk bertarung. Batasnya '+G.elementLimit(p)+' elemen termasuk elemen utama, dan pilihan tidak bisa diganti. Milikmu: '+[...G.ownedElements(p)].map(id=>G.elements[id].name).join(', ')+'.</p></div><button data-nav="inventory">Buka inventaris</button></div><div class="scroll-filters" aria-label="Filter elemen">'+filters.map(([id,n])=>'<button class="'+(scrollFilter===id?'selected':'')+'" data-scrollfilter="'+id+'" aria-pressed="'+(scrollFilter===id)+'">'+n+'</button>').join('')+'</div><div class="scroll-grid">'+list.map(sc=>scrollCard(sc,'shop')).join('')+'</div><div class="section-head"><h2>Perbekalan</h2><button data-nav="gear">Buka toko perlengkapan</button></div><div class="grid2"><div class="skillCard"><div class="skillSymbol" style="color:var(--green)">✚</div><h3>Ramuan pemulihan</h3><p>Pulihkan hingga 50 HP dalam pertarungan. Dimiliki: '+p.potions+'</p><button data-buy="potion" '+(p.gold<30?'disabled':'')+'>Beli · 30 gold</button></div><div class="skillCard"><div class="skillSymbol" style="color:var(--gold)">✦</div><h3>Latihan daya</h3><p>Bonus +3 damage permanen. Bonus saat ini: +'+p.boost+' / +15. Batas di levelmu: +'+G.boostMax(p)+'.</p><button data-buy="training" '+(p.gold<100||p.boost>=G.boostMax(p)?'disabled':'')+'>'+(p.boost>=15?'Maksimum':p.boost>=G.boostMax(p)?'Naik level dulu':'Latih · 100 gold')+'</button></div></div></section>';
}
function inventory(){
 const slots=Array.from({length:G.equipLimit},(_,i)=>{const sc=G.scrollById[p.equipped[i]];return sc?'<div class="equip-slot filled">'+scrollIcon(sc)+'<div><strong>'+sc.name+'</strong><small>'+jurusEl(sc).name+' · '+sc.cost+' energi</small></div><button class="slot-remove" data-equipskill="'+sc.id+'" aria-label="Lepas '+sc.name+'">×</button></div>':'<div class="equip-slot empty"><span>＋</span><div><strong>Slot kosong</strong><small>Pasang jurus yang dikuasai</small></div></div>'}).join('');
 main.innerHTML='<section class="panel screen"><div class="section-head"><div><h1>Inventaris Jurus</h1><p>Kelola scroll dan jurus yang dapat digunakan oleh karakter.</p></div><button data-nav="shop" class="primary">Ke toko</button></div><div class="section-head scroll-title"><div><h2>Jurus terpasang</h2><p>Jurus tambahan tersedia saat bertarung.</p></div><div class="gold-pill">'+p.equipped.length+' / '+G.equipLimit+' slot</div></div><div class="equip-grid">'+slots+'</div><h2>Scroll belum dipelajari <span class="count">('+p.scrolls.length+')</span></h2>'+(p.scrolls.length?'<div class="scroll-grid">'+p.scrolls.map(id=>scrollCard(G.scrollById[id],'learn')).join('')+'</div>':'<div class="empty-inventory">Belum ada scroll untuk dipelajari. Beli scroll di toko.</div>')+'<h2>Jurus dikuasai <span class="count">('+p.learned.length+')</span></h2>'+(p.learned.length?'<div class="scroll-grid">'+p.learned.map(id=>scrollCard(G.scrollById[id],'equip')).join('')+'</div>':'<div class="empty-inventory">Pelajari scroll untuk membuka jurus baru secara permanen.</div>')+'</section>';
}
let pendingStats;
function attributePanel(stats={...p.stats}){
 pendingStats=stats;
 const preview={...p,stats};
 const rows=[['str','+5 HP dan +1 serangan'],['dex','+0,5% hindaran · maks. 35%'],['int','+5 mana (energi)']];
 const disabled=G.statPoints(preview)===G.statPoints(p)?'disabled':'';
 return '<section class="attributes"><h2>Status karakter · '+G.statPoints(preview)+' poin tersisa</h2><p>Setiap level memberi 3 poin. Hanya poin yang belum dikonfirmasi yang bisa dikurangi.</p>'+
 rows.map(([key,desc])=>{
  const name=key.toUpperCase(), extra=stats[key]-p.stats[key];
  return '<div><strong>'+name+' · '+p.stats[key]+(extra?' <em>+'+extra+'</em>':'')+'</strong>'+
   '<button aria-label="Kurangi '+name+'" data-lower="'+key+'" '+(extra?'':'disabled')+'>−</button>'+
   '<button class="primary" aria-label="Tambah '+name+'" data-raise="'+key+'" '+(G.canRaise(preview,key)?'':'disabled')+'>+</button><span>'+desc+'</span></div>';
 }).join('')+'<footer><button data-cancelstats '+disabled+'>Batal</button><button class="primary" data-confirmstats '+disabled+'>Konfirmasi status</button></footer></section>';
}
function profile(){main.innerHTML='<section class="panel screen"><div class="section-head"><div><h1>Profil Prajurit</h1><p>Perjalanan '+escapeHTML(p.name)+' dari Kota Astera.</p></div><div class="profile-head-actions">'+(raceOf(p.race).bare?'':'<button data-editappearance>Ubah penampilan</button>')+'<button data-nav="gear">Perlengkapan</button></div></div><div class="grid2"><div class="skillCard" style="text-align:center">'+cv(p.look,p.element,'','fighter')+'<h2>'+escapeHTML(p.name)+'</h2><p>Lv. '+p.level+' · '+G.rank(p)+' · '+G.elements[p.element].name+'</p><p>'+nationName()+'</p>'+meter('EXP',p.xp,G.threshold(p.level),'#80c79a')+attributePanel()+'</div><div class="stats">'+[['HP maksimum',G.maxHP(p)],['Energi maksimum',G.maxCP(p)],['Daya serangan',G.getBonus(p,'damage')+p.boost],['Kelincahan',G.agility(p)],['Peluang kritis',Math.round(G.critRate(p)*1000)/10+'%'],['Peluang menghindar',Math.round(G.dodgeRate(p)*1000)/10+'%'],['Kemenangan',p.wins],['Kekalahan',p.losses],['Gold',p.gold],['Diamond',p.diamond],['Misi unik',Object.keys(p.completed).length+'/'+G.allMissions.length]].map(([k,v])=>'<div class="stat">'+k+'<strong>'+v+'</strong></div>').join('')+'</div></div></section>'}
function combatDock(s,bind,cd){
 const icon=element=>'<canvas width="120" height="120" data-elementicon="'+element+'" aria-hidden="true"></canvas>';
 const action=(key,art,name,desc,disabled=false)=>{
  const hint=escapeHTML(name+' · '+desc);
  return '<button title="'+hint+'" aria-label="'+hint+'" data-act="'+key+'" '+(disabled?'disabled':'')+'><b>'+art+'</b><span>'+name+'</span><small>'+desc+'</small></button>';
 };
 const extra=p.equipped.map(id=>{
  const sc=G.scrollById[id];
  return action('scroll:'+id,sc.element?icon(sc.element):jurusEl(sc).symbol,sc.name,bind?'Jurus terkunci':cd(id)?'Jeda '+cd(id):'Energi '+sc.cost,!G.canCastScroll(p,b,id));
 });
 const left=[
  action('skill0',icon(p.element),s[0].name,bind?'Jurus terkunci':b.cool?'Cooldown '+b.cool:'Energi '+s[0].cost,bind||b.cp<s[0].cost||b.cool>0),
  action('skill1',icon(p.element),s[1].name,p.level<3?'Terbuka Lv. 3':bind?'Jurus terkunci':b.cool?'Cooldown '+b.cool:'Energi '+s[1].cost,bind||p.level<3||b.cp<s[1].cost||b.cool>0),
  action('tai','✊\uFE0E','Pukulan Beruntun',cd('tai')?'Cooldown '+cd('tai'):G.taiCost+' energi · '+G.taiHP(p)+' HP',!G.canTai(p,b)),...extra.slice(0,2)
 ];
 const right=[
  action('gen','☾','Kabut Mimpi',p.level<G.genLevel?'Terbuka Lv. '+G.genLevel:bind?'Jurus terkunci':cd('gen')?'Cooldown '+cd('gen'):'Energi '+G.genCost,!G.canGen(p,b)),
  action('pusaka','★',raceOf(p.race).skill.name,b.pusaka?.left?'Aktif '+b.pusaka.left+' giliran':b.pusaka?.used?'Sudah dipakai':'Siap · sekali per misi',!G.canPusaka(p,b)),
  action('potion','✚','Ramuan','Dimiliki '+p.potions,!G.canPotion(p,b)),...extra.slice(2)
 ];
 const slots=items=>'<div class="combat-slots">'+items.join('')+(items.length<4?'<i aria-hidden="true"></i>':'')+'</div>';
 const core=(key,label,path)=>'<button '+(key?'data-act="'+key+'"':'data-nav="village"')+'><svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+path+'"/></svg>'+label+'</button>';
 return '<div class="combat-dock">'+slots(left)+'<div class="combat-core">'+
  core('attack','Serang','M4 26l8-8 -4-4 2-2 3 1L24 2h6v6L19 19l1 3 -2 2 -4-4 -8 8z')+
  core('guard','Bertahan','M16 2L28 7Q28 24 16 30Q4 24 4 7Z M16 5v21L8 10Z')+
  core('charge','Fokus','M19 1L4 19h10l-2 12 16-19H18Z')+
  core('','Kabur','M3 14h15V6l12 11 -12 10v-8H3Z')+
  '</div>'+slots(right)+'</div>';
}
function battle(){if(!b){page='missions';return missions()}const e=G.elements[p.element],m=b.mission;let s=e.skills;const bind=b.self?.bind>0,status=o=>Object.entries(o||{}).filter(x=>x[1]>0).map(([k,n])=>G.statusName[k]+' '+n).join(' · '),mine=status(b.self),theirs=status({burn:b.burn,...b.foe}),pose=hero=>!b.done?'':(b.result==='win')===hero?(hero?' menang':''):' tumbang',team=(b.allies||[]).map(id=>G.allies.find(x=>x.id===id).name).join(', '),total=(b.stage||0)+G.foeCount(m),cd=k=>G.scrollCooldown(b,k);main.innerHTML='<section class="scene battle duel"><div class="battle-top"><div class="fighter-card"><strong>'+escapeHTML(p.name)+' · Lv. '+p.level+'</strong>'+meter('HP',b.hp,G.maxHP(p),'#dc7267')+meter('Energi',b.cp,G.maxCP(p),'#61b5ed')+(mine||team?'<span class="sub">'+[mine,team&&'Tim: '+team].filter(Boolean).join(' · ')+'</span>':'')+'</div><div class="fighter-card"><strong>'+m.enemy+' · Lv. '+m.level+'</strong>'+meter('HP',b.enemyHP,m.hp,'#dc7267')+'<span class="sub">'+[total>1?'Lawan '+((b.stage||0)+1)+'/'+total:m.boss?'Bos harian':m.name,m.el&&elementName(m.el)+({1.25:' (elemenmu unggul)',.85:' (elemenmu lemah)'}[G.matchup(p.element,m.el)]||''),theirs,!b.done&&G.foeReady(b)&&'Berikutnya: '+moveName(G.foeMove(b))].filter(Boolean).join(' · ')+'</span></div></div>'+(!b.done&&b.enemyHP===m.hp&&Story.say[m.enemy]?'<div class="speech">'+Story.say[m.enemy]+'</div>':'')+'<div class="fighters">'+cv(p.look,p.element,'','fighter'+pose(true))+(SpriteArt.bosses[m.id]?cv(1,'tanah',m.id,'fighter enemy boss'+pose(false),null,640,600):m.race?cv(1,'tanah','','fighter enemy'+pose(false),plainLook(1),undefined,undefined,m.race,[]):cv(1,'tanah',SpriteArt.names[m.enemy]||m.type,'fighter enemy'+pose(false),null,520,600))+'</div><div class="turn">'+(b.done?(b.result==='win'?'Misi selesai':'Pertarungan selesai'):'Giliran '+b.turn)+'</div>'+(b.done?'':combatDock(s,bind,cd))+'</section>'+
(b.done?'<section class="panel result"><h2>'+(b.result==='win'?'Kemenangan!':'Belum berhasil')+'</h2><p>'+(b.result==='win'?'+'+m.xp+' EXP · +'+(b.earned??m.gold*(b.first?2:1))+' gold'+(b.first?' · +1 ramuan':'')+(b.loot?' · '+b.loot:'')+(m.id==='exam'?' · Job lanjutan terbuka di Markas':'')+(b.gained?' · Naik '+b.gained+' level!':'')+(b.jurus?.length?'</p><p class="new-jurus">Jurus baru terbuka: '+b.jurus.join(', ')+'. Atur di Inventaris Jurus.':'')+(b.gained&&newPlaces(b.gained)?'</p><p class="new-jurus">'+newPlaces(b.gained):''):'Kembali ke kota dan coba lagi. Tidak ada gold atau EXP yang hilang.')+'</p><button class="primary" data-finish="village">Kembali ke kota</button> '+(m.war||m.id==='exam'||G.bossDone(p,m)||!G.missionOpen(p,m)?'':'<button data-mission="'+m.id+'">Ulangi pertarungan</button> ')+'<button data-finish="'+(m.kind||'missions')+'">Tantangan lainnya</button></section>':'')+
'<section class="panel log" aria-live="polite"><strong>Catatan pertarungan</strong>'+b.logs.slice(0,20).map(l=>'<p>'+escapeHTML(l)+'</p>').join('')+'</section>';
}
async function playTurn(key){
 if(animating||!b||b.done)return;
 const before={hp:b.hp,cp:b.cp,enemyHP:b.enemyHP,level:p.level,maxHP:G.maxHP(p),maxCP:G.maxCP(p)},foe=b.mission;
 if(!G.act(p,b,key))return;
 save();animating=true;
 const fx=key==='pusaka'?{mekara:{key:'scroll:pusaka',element:'api'},durgan:{key:'charge'},elyra:{key:'scroll:pusaka',element:'petir',ultimate:true}}[p.race]:{};
 const scene=main.querySelector('.battle'), name=b.last.replace(' (kritis)','');
 const buttons=Array.from(document.querySelectorAll('button')).filter(x=>!x.disabled);
 buttons.forEach(x=>x.disabled=true);
 try{await BattleFX.play(scene,{key:{tai:'attack',gen:'charge'}[key]||key,element:b.lastTurn.element||p.element,ultimate:b.lastTurn.ultimate,...fx,name,turn:b.lastTurn,before,after:{hp:b.hp,cp:b.cp,enemyHP:b.lastTurn.cleared?0:b.enemyHP},enemyName:foe.enemy,enemyMax:foe.hp});}
 catch(err){console.warn('Animasi dilewati:',err);}
 finally{animating=false;buttons.forEach(x=>x.disabled=false);render();playEnding()}
}
function render(){sidebar();if(needNation())nation();else if(!p){if(page==='element')chooseElement();else creation();}else({diamond,farm,dojo,village,missions,hunt,arena,hq,pets,gear,talent,guild,academy,shop,inventory,profile,battle,seal:sealScreen,appearance:creation}[page]||village)();draw()}
function navigate(dest){if(!p?.race||animating)return;if(!G.placeOpen(p,dest)){toast('Tempat ini terbuka di level '+G.placeLevel[dest]+'.');return}if(b&&!b.done){showModal('Tinggalkan pertarungan?','Misi akan dianggap gagal. Tidak ada hadiah yang diperoleh.','<button data-retreat="'+dest+'">Tinggalkan misi</button><button class="primary" data-close>Terus bertarung</button>');return}if(b){b=null;save()}page=dest;render();scrollTo(0,0)}
function showModal(title,body,actions){modal.hidden=false;modal.innerHTML='<div class="panel" role="dialog" aria-modal="true" aria-label="'+title+'"><h2>'+title+'</h2><p>'+body+'</p><div class="row">'+actions+'</div></div>';modal.querySelector('button')?.focus()}
function closeModal(){scene=null;modal.hidden=true;modal.innerHTML=''}
document.addEventListener('input',ev=>{if(ev.target.id==='name'){draft.name=ev.target.value;const preview=$('#previewName');if(preview)preview.textContent=draft.name||'Prajurit baru'}});
document.addEventListener('change',ev=>{if(ev.target.id==='hairStyleSelect'){draft.appearance.hairStyle=+ev.target.value;creation();draw();}});
document.addEventListener('submit',ev=>{if(ev.target.id!=='createForm')return;ev.preventDefault();try{if(p&&page==='appearance'){if(!G.changeAppearance(p,draft.appearance,draft.look)){toast('Diamond belum cukup.');return}page='profile';save();render();toast('Penampilan diperbarui!')}else if(!p){if(!draft.name.trim())throw Error('Nama kosong');draft.name=draft.name.trim().slice(0,20);page='element';saveDraft();render();main.scrollIntoView({block:'start'});}}catch{toast('Isi nama prajurit terlebih dahulu.')}});
document.addEventListener('click',ev=>{
 const btn=ev.target.closest('button');if(!btn||btn.disabled||animating)return;const d=btn.dataset;
 if(btn.id==='settings'||'options'in d){showModal('Pengaturan','Progres tersimpan pada browser ini. Menghapus data atau berganti perangkat dapat menghilangkan progres.',(p?'<button data-sound>Suara minigame: '+(p.sound?'nyala':'mati')+'</button><button data-reset>Mulai ulang game</button>':'')+'<button class="primary" data-close>Tutup</button>');return}
 if('sound'in d&&p){p.sound=!p.sound;Mini.sound=p.sound;save();btn.textContent='Suara minigame: '+(p.sound?'nyala':'mati');return}
 if('nextline'in d&&scene){if(++scene.i<scene.rows.length)showLine();else endScene();return}
 if('skipstory'in d&&scene){endScene();return}
 if('close'in d){closeModal();return}
 if(d.fight){closeModal();startMission(d.fight,true);return}
 if(d.story&&p){const m=G.missions.find(x=>x.id===d.story);if(m&&p.completed[m.id])playScene([...storyRows(m,'before'),...storyRows(m,'after')],foesOf(m),()=>{});return}
 if('reset'in d){showModal('Hapus progres?','Semua level, gold, dan misi akan dihapus secara permanen dari browser ini.','<button data-confirmreset>Ya, hapus</button><button class="primary" data-close>Batal</button>');return}
 if('confirmreset'in d){p=null;b=null;heard.clear();draft={name:'',element:null,look:0,race:null,type:null,appearance:{...G.appearanceDefault}};page='village';try{localStorage.removeItem(KEY)}catch{}clearDraft();closeModal();render();return}
 if('retreat'in d){G.abandon(p,b);b=null;page=d.retreat;closeModal();save();render();return}
 if(needNation()){
  if(d.racepick){draft.race=d.racepick;if(!G.typesFor(draft.race).includes(draft.type))draft.type=null;draft.appearance.gender=G.raceGender(draft.race,draft.appearance.gender)}
  else if(d.typepick)draft.type=d.typepick;
  else if('confirmnation'in d){if(p){if(G.setNation(p,draft.race,draft.type)){save();toast('Selamat datang di bangsa '+raceOf(p.race).name+'!')}}else page='looks';}
  else return;
  if(!p)saveDraft();render();if('confirmnation'in d)scrollTo(0,0);return;
 }
 if('backnation'in d&&!p){page='village';saveDraft();render();return}
 if('lookpick'in d){draft.look=+d.lookpick;creation();draw();return}
 if(!p&&page==='element'){
  if('backappearance'in d){page='looks';saveDraft();render();main.scrollIntoView({block:'start'});return}
  if(d.chooseelement&&Object.hasOwn(G.elements,d.chooseelement)){draft.element=d.chooseelement;saveDraft();chooseElement();draw();return}
  if('confirmelement'in d&&Object.hasOwn(G.elements,draft.element)){try{p=G.create(draft.name,draft.element,draft.look,draft.appearance,draft.race,draft.type);page='village';save();clearDraft();render();toast('Karakter berhasil dibuat!')}catch{page='looks';render();toast('Isi nama prajurit terlebih dahulu.')}return}
 }
 if('editappearance'in d&&p&&(page==='profile'||page==='diamond')){draft={name:p.name,element:p.element,look:p.look,appearance:p.appearance?{...p.appearance}:plainLook(p.look)};page='appearance';render();return}
 if((!p||page==='appearance')&&d.appearancekey){const key=d.appearancekey;draft.appearance=G.normalizeAppearance({...draft.appearance,[key]:key==='gender'?d.appearancevalue:+d.appearancevalue});creation();draw();return}
 if((!p||page==='appearance')&&d.hairstep){draft.appearance.hairStyle=(draft.appearance.hairStyle+Number(d.hairstep)+G.hairstyles.length)%G.hairstyles.length;creation();draw();return}
 if((!p||page==='appearance')&&'randomappearance'in d){const rnd=n=>Math.floor(Math.random()*n);draft.appearance={gender:draft.appearance.gender,hairStyle:rnd(G.hairstyles.length),hairColor:rnd(G.hairColors.length),skinColor:rnd(G.skinColors.length)};draft.look=rnd(3);creation();draw();return}
 if('lookpick'in d){draft.look=+d.lookpick;creation();draw();return}
 if(d.nav){navigate(d.nav);return}
 if(d.mission){startMission(d.mission);return}
 if(d.war&&page==='arena'){G.getWar(p);const m=G.warFoe(p,d.war);if(m){b=G.begin(p,m);page='battle';save();render();scrollTo(0,0)}else render();return}
 if('claimwar'in d&&page==='arena'){const r=G.claimWar(p);if(r){save();toast(r.won?'Tambang dikuasai! +'+r.gold+' gold, dan bonus gold selama '+G.warHours+' jam.':'Tambang direbut bangsa lain. +'+r.gold+' gold.')}render();return}
 if(d.act&&b&&!b.done){playTurn(d.act);return}
 if(d.finish){b=null;page=d.finish;save();render();scrollTo(0,0);return}
 if(page==='farm'&&p){
  if('guard'in d){guardFarm();return}
  if(d.plot){const r=G.tapPlot(p,+d.plot);if(r){save();render();main.querySelector('[data-plot="'+d.plot+'"]').focus();toast(r.text)}return}
  if(d.seed){G.pickSeed(p,d.seed);save();render();main.querySelector('[data-seed="'+d.seed+'"]').focus();return}
  if('craft'in d){if(G.craftPotion(p)){save();render();toast('Satu ramuan siap dipakai bertarung!')}return}
  if('sellcrops'in d){const v=G.sellExtra(p);if(v){save();render();toast('Bahan terjual, +'+v+' gold.')}return}
 }
 if(page==='dojo'&&p){
  if(d.train){train(+d.train);return}
  if(d.free){Mini.play({ids:[d.free]},score=>{if(score!=null)toast('Skor '+score+'. Main bebas tidak memberi hadiah.')});return}
  if('duo'in d){Mini.play({ids:'party',n:2},()=>{});return}
 }
 if(d.nav){navigate(d.nav);return}
 if('exam'in d&&page==='hq'){Mini.play({ids:['ayam']},score=>{
  if(score==null)return;
  if(score<60){toast('Skor '+score+'. Tahap 1 butuh 60, coba lagi.');return}
  startSeal(true);toast('Tahap 1 lulus! Sekarang buka segelnya.');
 });return}
 if('sealpractice'in d&&page==='hq'){startSeal(false);return}
 if(page==='seal'&&seal){
  if(d.rune){seal.guess.push(d.rune);render();(main.querySelector('[data-rune="'+d.rune+'"]:not(:disabled)')||main.querySelector('[data-runecheck]')).focus();return}
  if('runeback'in d){seal.guess.pop();render();return}
  if('runecheck'in d){trySeal();return}
 }
 if(d.forge&&page==='gear'){if(G.forge(p,d.forge)){save();render();toast('Senjata berhasil ditempa!')}return}
 if(d.changetype&&page==='hq'){if(G.changeType(p,d.changetype)){save();render();toast('Tipe tempur diganti.')}return}
 if(page==='diamond'&&p){
  if(d.order){if(G.salesOpen&&G.createOrder(p,d.order)){save();render();toast('Pesanan dibuat. Diamond masuk setelah pembayaran diterima.')}return}
  if(d.cancelorder){if(G.cancelOrder(p,d.cancelorder)){save();render();toast('Pesanan dibatalkan.')}return}
  if(d.costume){const own=p.costumes.includes(d.costume);if(own?G.setCostume(p,p.costume===d.costume?null:d.costume):G.buyCostume(p,d.costume)){save();render();toast(own?'Kostum diperbarui.':'Kostum dibeli dan dipakai!')}return}
  if('rename'in d){if(G.renamePlayer(p,$('#rename').value)){save();render();toast('Nama diganti menjadi '+p.name+'.')}else toast('Isi nama baru yang berbeda.');return}
 }
 if(d.setjob&&page==='hq'){if(G.setJob(p,d.setjob)){save();render();toast('Kamu sekarang '+G.jobs.find(j=>j.id===p.job).name+'! Jurusnya ada di Inventaris Jurus.')}return}
 if('daily'in d&&page==='hq'){const z=G.claimDaily(p);if(z){save();render();toast('Hadiah harian: +'+(z.gold?z.gold+' gold':z.potions?z.potions+' ramuan':z.xp+' EXP')+(z.gained?'. Kamu naik level!'+newJurus()+' '+newPlaces(z.gained):'.'))}return}
 if(d.hire&&page==='guild'){if(G.hireAlly(p,d.hire)){save();render();toast('Teman siap ikut misi berikutnya!')}return}
 if(d.act&&b&&!b.done){playTurn(d.act);return}
 if(d.adoptpet&&(page==='pets'||page==='gear')){if(G.adoptPet(p,d.adoptpet)){save();render();toast('Pendamping diadopsi!')}return}
 if(d.setpet&&(page==='pets'||page==='gear')){if(G.setPet(p,d.setpet)){save();render();toast('Pendamping diperbarui.')}return}
 if(page==='gear'){
 if(d.gearfilter){gearFilter=d.gearfilter;render();return}
 if(d.gearmode){gearOwnedOnly=d.gearmode==='owned';render();return}
 if(d.buygear){if(G.buyGear(p,d.buygear)){save();render();toast('Item berhasil dibeli!')}return}
 if(d.setgear){if(G.setGear(p,d.setgear)){save();render();toast(p.gear.includes(d.setgear)?'Item dipasang!':'Item dilepas.')}return}
 }
 if(page==='profile'&&(d.raise||d.lower||'cancelstats'in d||'confirmstats'in d)){
  if('confirmstats'in d){
   p.stats={...pendingStats};
   save();render();toast('Status karakter tersimpan.');return;
  }
  if(d.raise)G.raiseStat({...p,stats:pendingStats},d.raise);
  if(d.lower&&pendingStats[d.lower]>p.stats[d.lower])pendingStats[d.lower]--;
  main.querySelector('.attributes').outerHTML=attributePanel('cancelstats'in d?undefined:pendingStats);
  const selector=d.raise?'[data-raise="'+d.raise+'"]':d.lower?'[data-lower="'+d.lower+'"]':'[data-raise]:enabled';
  main.querySelector(selector)?.focus({preventScroll:true});
  return;
 }
 if(d.traintalent&&page==='talent'){if(G.trainTalent(p,d.traintalent)){save();render();toast('Bakat meningkat!')}return}
 if(d.joinschool&&page==='guild'){if(G.joinSchool(p,d.joinschool)){save();render();toast('Perguruan diperbarui!')}return}
 if(d.scrollfilter&&page==='shop'){scrollFilter=d.scrollfilter;render();return}
 if(d.buyscroll&&page==='shop'){if(G.buyScroll(p,d.buyscroll)){save();render();toast('Scroll dibeli! Pelajari di inventaris.')}return}
 if(d.learnscroll&&page==='inventory'){if(G.learnScroll(p,d.learnscroll)){save();render();toast(G.scrollById[d.learnscroll].name+' dipelajari'+(p.equipped.includes(d.learnscroll)?' dan dipasang!':'!'))}return}
 if(d.equipskill&&page==='inventory'){if(G.toggleEquip(p,d.equipskill)){save();render();toast(p.equipped.includes(d.equipskill)?'Jurus dipasang!':'Jurus dilepas.')}return}
 if(d.buy){if(G.buy(p,d.buy)){save();render();toast(d.buy==='potion'?'Ramuan dibeli!':'Daya serangan meningkat!')}return}
});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!modal.hidden){if(scene)endScene();else closeModal()}});
document.querySelector('.brand').addEventListener('click',e=>{e.preventDefault();if(p)navigate('village')});
render();playEnding();
// Layar digambar ulang setelah klik, jadi fokus keyboard dikembalikan ke tombol yang sama.
document.addEventListener('click',ev=>{
 const old=ev.target.closest('button');if(!old||old.isConnected||document.activeElement!==document.body)return;
 const data=x=>JSON.stringify({...x.dataset});if(data(old)==='{}')return;
 [...document.querySelectorAll('button')].find(x=>data(x)===data(old))?.focus({preventScroll:true});
});
