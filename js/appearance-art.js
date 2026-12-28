/* Karakter disusun dari lapisan bergaya sama di img/karakter/ (dibuat oleh art/alat/buat-karakter.py).
   Semua lapisan memakai kanvas 1024x1024 yang sama, jadi tidak perlu digeser. */
(function(root){
 const SIZE=1024,FIST=[781,257],NECK=300,VIEW={x:83,y:10,w:858,h:990};
 const looks=['safir','giok','amethyst'],outfits={robe:'jubah',vest:'rompi',armor:'zirah',rimba:'rimba',bara:'bara',salju:'salju','zirah-mekara':'zirah','zirah-durgan':'zirah','zirah-elyra':'zirah'};
 // shortcut: zirah bangsa memakai gambar Zirah Aurora yang diwarnai, ganti di `outfits` dan hapus di sini saat gambar aslinya ada.
 const standIn={'zirah-mekara':'#7fc4ff','zirah-durgan':'#ffb060','zirah-elyra':'#9dffb0'};
 // Titik genggam: bagian panjang senjata yang ada di bawah kepalan.
 const grip={kunai:.2,palu:.3,kipas:.13,tombak:.5,blade:.13,scepter:.5,wand:.5};
 const images=new Map(),tints=new Map();let pending=0;
 function redraw(){document.querySelectorAll('canvas[data-look]').forEach(c=>root.SpriteArt.paint(c));document.querySelectorAll('canvas[data-gearicon]').forEach(c=>root.GearArt.icon(c))}
 function image(name){let im=images.get(name);if(!im){im=new Image();images.set(name,im);pending++;im.onload=im.onerror=()=>{if(!--pending)redraw()};im.src='img/karakter/'+name+'.png'}return im}
 const ready=im=>im.complete&&im.naturalWidth>0;
 // Mewarnai dengan blending, bukan getImageData, karena pembacaan piksel diblokir di file://.
 function tint(name,hex){const key=name+hex;let cn=tints.get(key);if(cn)return cn;const im=image(name);
  cn=document.createElement('canvas');cn.width=cn.height=SIZE;const c=cn.getContext('2d');
  c.fillStyle=hex;c.fillRect(0,0,SIZE,SIZE);c.globalCompositeOperation='multiply';c.drawImage(im,0,0);c.globalCompositeOperation='destination-in';c.drawImage(im,0,0);
  if(tints.size>=14)tints.delete(tints.keys().next().value);tints.set(key,cn);return cn}
 // Bangsa pendek: kepala tetap utuh, badan dan kaki dimampatkan ke arah tanah. Perlengkapan ikut karena sudah tergambar.
 function shorten(canvas,c,height,neck){
  const W=canvas.width,H=canvas.height,foot=H*.965,k=(foot*height-neck)/(foot-neck),top=Math.round(foot*(1-height)),cut=top+neck,copy=document.createElement('canvas');
  copy.width=W;copy.height=H;copy.getContext('2d').drawImage(canvas,0,0);c.clearRect(0,0,W,H);
  c.drawImage(copy,0,0,W,neck,0,top,W,neck);c.drawImage(copy,0,neck,W,H-neck,0,cut,W,(H-neck)*k);
 }
 function paint(canvas){
  const d=canvas.dataset,q=(d.appearance||'').split(','),a=Game.normalizeAppearance({gender:q[0],hairStyle:+q[1],hairColor:+q[2],skinColor:+q[3]});
  const worn=Game.gears.filter(g=>(d.equip||'').split(',').includes(g.id)),weapon=worn.find(g=>g.slot==='weapon'),body=worn.find(g=>g.slot==='body');
  const outfit=body?outfits[body.id]:looks[d.look]||looks[0],gender=Game.raceGender(d.race,a.gender),skin='kulit-'+(d.race==='durgan'?'durgan':gender),hair='rambut-'+String(a.hairStyle+1).padStart(2,'0');
  const race=Game.races.find(x=>x.id===d.race),tone=race?.tone||Game.skinColors[a.skinColor].hex,hairHex=Game.hairColors[a.hairColor].hex,wear='baju-'+(d.race==='durgan'?'durgan-':gender==='wanita'?'wanita-':'')+outfit,clothes=[[wear,standIn[body?.id]],...(outfit==='jubah'&&d.race!=='durgan'?[[wear+'-warna',tone]]:[])];
  const layers=race?.bare?[[race.id],...(body?clothes:[])]:[[skin],[skin+'-warna',tone],...clothes,...(d.race==='durgan'?[['janggut'],['janggut-warna',hairHex]]:[]),[hair,hairHex],...(d.race==='durgan'?[]:[['telinga-'+gender],['telinga-'+gender+'-warna',tone]])];
  const held=weapon&&image('senjata-'+weapon.id),all=[...layers.map(([n])=>image(n)),...(held?[held]:[])];
  if(!all.every(ready))return; // redraw() memanggil lagi setelah semua gambar siap
  const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height,scale=Math.min(W/VIEW.w,H/VIEW.h);
  c.clearRect(0,0,W,H);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.save();c.translate(W/2,H*.965);c.scale(1,.2);const shadow=c.createRadialGradient(0,0,0,0,0,W*.38);shadow.addColorStop(0,'#0b172176');shadow.addColorStop(1,'#0b172100');c.fillStyle=shadow;c.beginPath();c.arc(0,0,W*.38,0,Math.PI*2);c.fill();c.restore();
  root.GearArt.layer(canvas,'back');
  c.save();c.scale(scale,scale);c.translate(-VIEW.x,-VIEW.y);
  // Senjata di belakang kepalan, jadi jari terlihat menggenggam gagangnya.
  if(held){c.save();c.translate(...FIST);c.rotate(.14);c.drawImage(held,-held.naturalWidth/2,-held.naturalHeight*(1-grip[weapon.id]));c.restore()}
  for(const [name,hex] of layers)c.drawImage(hex?tint(name,hex):image(name),0,0,SIZE,SIZE);
  c.restore();root.GearArt.layer(canvas,'front');
  if(race?.height<1)shorten(canvas,c,race.height,Math.round((NECK-VIEW.y)*scale));
 }
 // Ikon toko untuk baju dan senjata, digambar pada kotak 100x100.
 function icon(c,g){const im=image(g.slot==='body'?'baju-'+(c.canvas.dataset.race==='durgan'?'durgan-':'')+outfits[g.id]:'senjata-'+g.id);if(!ready(im))return;
  if(g.slot==='body'){c.drawImage(standIn[g.id]?tint(im.src.match(/([^/]+)\.png/)[1],standIn[g.id]):im,335,225,390,390,4,4,92,92);return}
  const k=94/Math.max(im.naturalWidth,im.naturalHeight)*(im.naturalHeight>im.naturalWidth*2?1.2:.95);c.save();c.translate(50,50);c.rotate(.65);c.drawImage(im,-im.naturalWidth*k/2,-im.naturalHeight*k/2,im.naturalWidth*k,im.naturalHeight*k);c.restore()}
 root.AppearanceArt={paint,icon};
})(window);
