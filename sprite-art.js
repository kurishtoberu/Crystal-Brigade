/* Original anime artwork. Clip each illustration to its own sprite region
   at render time, preserving full-resolution transparent source sheets. */
(function(root){
 const sheets={hero:new Image(),enemy:new Image()};
 const regions={
  heroes:[
   {box:[0,108,523,829],clip:[[0,0],[523,0],[523,278],[506,300],[506,1024],[0,1024]]},
   {box:[503,108,507,829],clip:[[523,0],[1010,0],[1010,1024],[506,1024],[506,300],[523,278]]},
   {box:[1009,108,527,829],clip:[[1009,0],[1536,0],[1536,1024],[1009,1024]]}
  ],
  enemies:{
   spirit:{box:[0,62,480,765],clip:[[0,0],[470,0],[470,350],[454,550],[445,720],[412,762],[412,887],[0,887]]},
   ninja:{box:[412,62,466,765],clip:[[470,0],[875,0],[875,887],[412,887],[412,762],[445,720],[454,550],[470,350]]},
   golem:{box:[873,62,410,765],clip:[[875,0],[1216,0],[1216,310],[1235,480],[1250,620],[1290,800],[1290,887],[875,887]]},
   mask:{box:[1200,62,574,765],clip:[[1216,0],[1774,0],[1774,887],[1290,887],[1290,800],[1250,620],[1235,480],[1216,310]]}
  }
 };
 function paint(canvas){
  const type=canvas.dataset.type, i=Number(canvas.dataset.look)||0;
  const im=type?sheets.enemy:sheets.hero;
  if(!im.complete||!im.naturalWidth)return false;
  const region=type?regions.enemies[type]:regions.heroes[i%3];if(!region)return false;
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
  c.beginPath();region.clip.forEach(([px,py],j)=>j?c.lineTo(px,py):c.moveTo(px,py));c.closePath();c.clip();
  c.drawImage(im,0,0);c.restore();
  canvas.classList.add('sprite-art');return true;
 }
 for(const [kind,im] of Object.entries(sheets)){im.onload=()=>document.querySelectorAll('canvas[data-look]').forEach(paint);im.src=kind==='hero'?'hero-sprites.png':'enemy-sprites.png';}
 root.SpriteArt={paint};
})(window);
