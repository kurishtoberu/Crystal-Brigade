/* Original anime artwork. Clip each illustration to its own sprite region
   at render time, preserving full-resolution transparent source sheets. */
(function(root){
 const enemies=new Image();
 // Satu berkas per bos: img/musuh/bos-<id>.png. Bos yang tidak ada di sini memakai gambar lawan biasa.
 const bosses={b1:new Image(),b2:new Image(),b3:new Image(),b4:new Image()};
 // Gambar tiap lawan: img/musuh/<nilai>.png, dimuat saat pertama dibutuhkan. Lawan tanpa gambar memakai gambar lama sesuai tipenya.
 const names={'Roh Bambu':'monster-roh-bambu','Prajurit Pengembara':'monster-pengembara','Roh Lentera':'monster-roh-lentera','Penjaga Kuil':'monster-penjaga-kuil','Penjaga Topeng':'monster-penjaga-topeng','Pengawal Puncak':'monster-pengawal-puncak','Roh Gunung':'monster-roh-puncak','Roh Daun':'monster-roh-daun','Roh Batu Selatan':'monster-roh-batu','Roh Badai':'monster-roh-badai','Cacing Tambang':'monster-cacing-tambang','Laba-laba Kristal':'monster-laba-kristal','Ratu Laba Kristal':'monster-ratu-laba-kristal','Kepiting Besi':'monster-kepiting-besi',
  'Penyelundup':'monster-penyelundup','Kelelawar Gua':'monster-kelelawar-gua','Drone Penjaga':'monster-drone-penjaga','Robot Rongsok':'monster-robot-rongsok',
  'Serigala Debu':'monster-serigala-debu','Kadal Lahar':'monster-kadal-lahar','Golem Kristal':'monster-golem-kristal','Kumbang Tanduk':'monster-kumbang-tanduk',
  'Burung Bangkai':'monster-burung-bangkai','Ubur-ubur Langit':'monster-ubur-ubur-langit','Golem Hampa':'monster-golem-hampa','Penyihir Hampa':'monster-penyihir-hampa',
  'Mesin Purba':'monster-mesin-purba','Raja Lahar':'monster-raja-lahar','Penguji Pertama':'monster-penguji-pertama','Roh Penguji':'monster-roh-penguji','Batu Penguji':'monster-batu-penguji','Ketua Penguji':'monster-ketua-penguji'};
 const loaded={};
 function monster(file){
  if(!Object.values(names).includes(file))return null;
  if(!loaded[file]){const im=loaded[file]=new Image();im.onload=()=>document.querySelectorAll('canvas[data-type="'+file+'"]').forEach(paint);im.src='img/musuh/'+file+'.png'}
  return loaded[file];
 }
 const regions={
  enemies:{
   spirit:{box:[0,62,480,765],clip:[[0,0],[470,0],[470,350],[454,550],[445,720],[412,762],[412,887],[0,887]]},
   ninja:{box:[412,62,466,765],clip:[[470,0],[875,0],[875,887],[412,887],[412,762],[445,720],[454,550],[470,350]]},
   golem:{box:[873,62,410,765],clip:[[875,0],[1216,0],[1216,310],[1235,480],[1250,620],[1290,800],[1290,887],[875,887]]},
   mask:{box:[1200,62,574,765],clip:[[1216,0],[1774,0],[1774,887],[1290,887],[1290,800],[1250,620],[1235,480],[1216,310]]}
  }
 };
 function paint(canvas){
  const type=canvas.dataset.type;if(!type){window.AppearanceArt.paint(canvas);return true}
  const solo=bosses[type]||monster(type),im=solo||enemies;
  if(!im.complete||!im.naturalWidth)return !!solo;
  const region=solo?{box:[0,0,im.naturalWidth,im.naturalHeight]}:regions.enemies[type];if(!region)return false;
  const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
  c.clearRect(0,0,W,H);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  const [sx,sy,sw,sh]=region.box;
  const scale=Math.min((W-12)/sw,(H-18)/sh);
  const dw=sw*scale,dh=sh*scale,x=(W-dw)/2,y=H-11-dh;
  // A simple ground contact shadow; the character remains transparent.
  c.save();
  c.translate(W/2,H-12);c.scale(1,.23);
  let shadow=c.createRadialGradient(0,0,0,0,0,Math.min(W*.4,dw*.5));
  shadow.addColorStop(0,'#0b172176');shadow.addColorStop(1,'#0b172100');
  c.fillStyle=shadow;c.beginPath();c.arc(0,0,Math.min(W*.4,dw*.5),0,Math.PI*2);c.fill();c.restore();
  c.save();c.translate(x,y);c.scale(scale,scale);c.translate(-sx,-sy);
  if(region.clip){c.beginPath();region.clip.forEach(([px,py],j)=>j?c.lineTo(px,py):c.moveTo(px,py));c.closePath();c.clip();}
  c.drawImage(im,0,0);c.restore();
  canvas.classList.add('sprite-art');return true;
 }
 enemies.onload=()=>document.querySelectorAll('canvas[data-type]').forEach(paint);enemies.src='img/musuh/enemy-sprites.png';
 for(const [id,im] of Object.entries(bosses)){im.onload=()=>document.querySelectorAll('canvas[data-type="'+id+'"]').forEach(paint);im.src='img/musuh/bos-'+id+'.png?v=2';}
 root.SpriteArt={paint,bosses,names};
})(window);
