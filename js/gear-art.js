/* Topi, punggung, dan aksesori: img/karakter/perlengkapan-<id>.png. Aksesori hanya tampil sebagai ikon. */
(function(root){
 const slots=['head','back','accessory'];
 // Kotak tiap barang saat dipakai: [x, y, lebar, tinggi] pada kanvas 260x300. Minus pada lebar berarti dibalik.
 const spots={band:[106,31,-50,20],hood:[88,12,-74,89],crown:[106,9,50,36],scarf:[40,66,110,95],seal:[62,58,104,104],wings:[28,28,190,137],
  'mekara-band':[103,22,50,42],'mekara-hood':[106,38,48,31],'mekara-crown':[105,18,51,57],'mekara-wings':[56,52,108,110],
  'durgan-band':[104,34,54,30],'durgan-hood':[98,8,64,42],'durgan-crown':[96,2,68,66],'durgan-scarf':[44,54,96,100],'durgan-wings':[46,52,100,104],
  'elyra-band':[106,22,50,32],'elyra-hood':[98,10,62,48],'elyra-crown':[104,18,54,40],'elyra-scarf':[58,66,110,130],'elyra-wings':[28,28,190,137]};
 const key=(race,id)=>(Game.variants[race]?.[id]?race+'-':'')+id,file=(race,id)=>'perlengkapan-'+key(race,id);
 function put(c,name,x,y,w,h){const im=root.AppearanceArt.image(name);if(!root.AppearanceArt.ready(im))return;
  c.save();c.imageSmoothingQuality='high';c.translate(x+Math.abs(w)/2,y+h/2);if(w<0)c.scale(-1,1);w=Math.abs(w);c.drawImage(im,-w/2,-h/2,w,h);c.restore()}
 function drawIcon(c,name){const im=root.AppearanceArt.image(name);if(!root.AppearanceArt.ready(im))return;const k=84/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;put(c,name,50-w/2,50-h/2,w,h)}
 function icon(canvas){const g=Game.gears.find(x=>x.id===canvas.dataset.gearicon);if(g){const c=canvas.getContext('2d');c.setTransform(canvas.width/100,0,0,canvas.height/100,0,0);c.clearRect(0,0,100,100);if(slots.includes(g.slot))drawIcon(c,file(canvas.dataset.race,g.id));else root.AppearanceArt.icon(c,g)}}
 function layer(canvas,phase){if(canvas.dataset.type||!canvas.dataset.equip)return;const ids=canvas.dataset.equip.split(','),c=canvas.getContext('2d');c.save();c.scale(canvas.width/260,canvas.height/300);
  const race=canvas.dataset.race;
  for(const g of Game.gears){const name=key(race,g.id),box=spots[name];if(!ids.includes(g.id)||!box)continue; // aksesori hanya ikon, jadi tidak punya letak di `spots`
   const wrap=name==='mekara-band'; // headset melingkari kepala: separuh di belakang, separuh di depan
   if(phase==='back'?g.slot!=='back'&&!wrap:g.slot==='back')continue;
   c.save();if(phase==='front'&&wrap){c.beginPath();c.rect(0,0,box[0]+box[2]*.45,300);c.clip()}
   put(c,file(race,g.id),...box);c.restore()}
  c.restore();}
 root.GearArt={icon,layer,slots,file,spots};
})(window);
