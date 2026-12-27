/* Modular original anime heads over the existing Kazehara body sprite. 
   Hair silhouettes, skin palette and outfit are independent, not fixed portraits. */
(function(root){
 const cache=new Map(),skinMask=new Image();
 skinMask.onload=()=>{cache.clear();document.querySelectorAll('canvas[data-look]').forEach(c=>root.SpriteArt.paint(c))};skinMask.src='img/hero-kulit.png';
 const centers=[278,771,1269];
 const hairShapes=[
 [[-50,25],[-71,3],[-62,-19],[-76,-36],[-53,-39],[-57,-61],[-34,-54],[-23,-78],[-7,-57],[13,-70],[24,-52],[47,-61],[44,-43],[63,-30],[58,-2],[39,-16],[28,4],[12,-17],[-1,4],[-17,-18],[-29,11],[-41,3]],
 [[-56,24],[-62,-12],[-56,-41],[-31,-61],[1,-67],[34,-57],[53,-35],[56,-3],[41,-9],[43,14],[27,5],[11,-9],[-10,3],[-32,19],[-33,-3],[-44,13]],
 [[-57,23],[-65,-11],[-50,-48],[-25,-62],[0,-57],[22,-64],[49,-50],[60,-19],[46,21],[39,-9],[14,-26],[0,-43],[-15,-19],[-34,4],[-37,23],[-48,12]],
 [[-54,24],[-58,-8],[-43,-48],[-18,-58],[-24,-80],[-12,-99],[3,-94],[17,-107],[29,-87],[14,-72],[7,-58],[40,-50],[55,-25],[48,2],[26,-21],[7,-36],[-12,-22],[-33,8],[-37,22]],
 [[-56,45],[-61,-6],[-54,-40],[-32,-62],[8,-65],[40,-52],[58,-26],[58,42],[40,43],[35,2],[24,-14],[8,-4],[-12,-15],[-35,10],[-38,45]],
 [[-59,68],[-67,-5],[-56,-41],[-33,-65],[0,-70],[38,-60],[58,-33],[68,44],[53,77],[30,52],[35,0],[15,-23],[-3,-33],[-25,-7],[-34,33],[-35,72]],
 [[-51,22],[-57,-10],[-39,-45],[-20,-60],[-25,-78],[-8,-91],[13,-91],[25,-76],[13,-59],[40,-49],[56,-18],[38,9],[27,-9],[11,-32],[-8,-30],[-22,-11],[-37,13]],
 [[-58,37],[-70,12],[-63,-8],[-71,-30],[-49,-43],[-35,-65],[-10,-57],[9,-70],[29,-57],[52,-53],[61,-25],[55,-8],[64,13],[48,35],[34,19],[42,-6],[24,-20],[5,-4],[-12,-22],[-28,2],[-37,32]],
 [[-47,10],[-56,-14],[-55,-38],[-37,-60],[-3,-66],[28,-63],[52,-46],[58,-18],[33,-16],[17,-27],[-3,-20],[-18,-8],[-39,7]],
 [[-55,24],[-59,-8],[-46,-42],[-22,-62],[11,-62],[43,-51],[58,-29],[48,-1],[26,-19],[8,-31],[-12,-16],[-32,8],[-40,20],[-55,30],[-71,54],[-86,76],[-83,42],[-82,17],[-64,-3]]
 ];
 function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
 function shade(hex,f){return '#'+rgb(hex).map(v=>Math.max(0,Math.min(255,Math.round(v*f))).toString(16).padStart(2,'0')).join('')}
 function path(c,pts,fill,stroke='#30262b',w=2){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}}
 function line(c,pts,col,w){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
 function gradient(c,h,x1,y1,x2,y2){const g=c.createLinearGradient(x1,y1,x2,y2);g.addColorStop(0,shade(h,1.23));g.addColorStop(.48,h);g.addColorStop(1,shade(h,.55));return g}
 function head(c,style,hair,skin,gender){
  c.lineJoin='round';c.lineCap='round';
  const hg=gradient(c,hair,-55,-70,42,40),sg=gradient(c,skin,9,-19,-42,42);
  // Back hair sits behind the head and neckline.
  if([3,4,5,6,9].includes(style)){const shapes=hairShapes[style];path(c,shapes,hg,'#29252d',3)}
  path(c,[[-28,15],[-12,24],[11,34],[15,57],[-8,62],[-28,53],[-36,44]],gradient(c,skin,-15,42,12,65),'#35292c',2.5);
  // Three-quarter anime face, oriented toward the spellcasting hand.
  c.beginPath();c.moveTo(-35,-24);c.bezierCurveTo(-21,-47,17,-47,35,-25);c.bezierCurveTo(48,-12,37,-1,44,5);c.lineTo(53,16);c.quadraticCurveTo(45,21,44,29);c.quadraticCurveTo(42,37,30,44);c.quadraticCurveTo(25,48,12,41);c.quadraticCurveTo(-6,33,-20,20);c.quadraticCurveTo(-45,9,-35,-24);c.closePath();c.fillStyle=sg;c.fill();c.strokeStyle='#382a30';c.lineWidth=2.5;c.stroke();
  c.beginPath();c.ellipse(-27,7,12,17,-.35,0,Math.PI*2);c.fillStyle=skin;c.fill();c.strokeStyle=shade(skin,.5);c.lineWidth=2;c.stroke();
  line(c,[[-31,2],[-25,-2],[-21,7],[-25,14]],shade(skin,.66),2);
  path(c,[[11,-6],[23,-10],[38,-5],[41,-1],[28,4],[15,1]],'#f5efdf','#362c31',1.6);c.beginPath();c.ellipse(28,-2,4.1,5.3,0,0,Math.PI*2);c.fillStyle='#48596a';c.fill();c.beginPath();c.ellipse(29,-1,2.0,3.5,0,0,Math.PI*2);c.fillStyle='#24242a';c.fill();
  line(c,[[10,-13],[23,-17],[38,-12]],shade(hair,.75),3);line(c,[[34,13],[42,17]],shade(skin,.65),1.5);line(c,[[30,30],[42,29]],shade(skin,.55),2);
  // Front silhouette is identical in the icon and actual game sprite.
  path(c,hairShapes[style],hg,'#29252d',2.7);
  // Trim the face-facing fringe from the hair where the style is long.
  if([4,5,7].includes(style)){path(c,[[-14,-20],[7,-22],[26,-12],[38,0],[41,15],[48,17],[41,29],[30,44],[12,41],[-8,26],[-15,10]],sg,null);
   path(c,[[12,-6],[24,-10],[38,-5],[40,-1],[28,4],[15,1]],'#f5efdf','#362c31',1.6);c.fillStyle='#414e60';c.beginPath();c.ellipse(28,-2,4.1,5.2,0,0,Math.PI*2);c.fill();line(c,[[12,-13],[24,-17],[38,-12]],shade(hair,.75),3);line(c,[[30,30],[41,29]],shade(skin,.55),2);}
  // Fine stylized highlights follow strands of each original silhouette.
  c.save();c.beginPath();hairShapes[style].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();
  for(let i=0;i<7;i++){const x=-48+i*14;c.beginPath();c.moveTo(x-5,-50+i%3*6);c.quadraticCurveTo(x+13,-34,x-4,1+i%2*6);c.strokeStyle=shade(hair,1.42)+'80';c.lineWidth=2.4;c.stroke();c.beginPath();c.moveTo(x+3,-44);c.quadraticCurveTo(x+15,-21,x+1,15);c.strokeStyle=shade(hair,.53)+'b0';c.lineWidth=1.4;c.stroke();}
  c.restore();
  if(gender==='wanita'){line(c,[[20,-8],[29,-11],[38,-6]],'#38303a',1.4);}
 }
 function body(im,region,look,skinIndex){
  const key=look+'-'+skinIndex;if(cache.has(key))return cache.get(key);
  const cn=document.createElement('canvas');cn.width=im.naturalWidth;cn.height=im.naturalHeight;const c=cn.getContext('2d');
  c.beginPath();region.clip.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();c.drawImage(im,0,0);
  const cx=centers[look],tint=document.createElement('canvas');tint.width=cn.width;tint.height=cn.height;const t=tint.getContext('2d');
  // Kulit tangan diwarnai dengan masker jadi (art/buat-masker-kulit.py); getImageData diblokir di file://.
  t.fillStyle=Game.skinColors[skinIndex].hex;t.fillRect(0,0,tint.width,tint.height);
  t.globalCompositeOperation='multiply';t.drawImage(skinMask,0,0);t.globalCompositeOperation='destination-in';t.drawImage(skinMask,0,0);
  c.globalCompositeOperation='source-atop';c.drawImage(tint,0,0);c.globalCompositeOperation='source-over';
  // Remove the original head only, keeping costume and scarf intact.
  c.save();c.globalCompositeOperation='destination-out';path(c,[[cx-100,100],[cx+83,100],[cx+83,238],[cx+40,238],[cx+20,250],[cx-27,245],[cx-80,242],[cx-100,241]],'#000',null);c.restore();
  if(cache.size>=6)cache.delete(cache.keys().next().value);cache.set(key,cn);return cn;
 }
 function paint(c,im,region,look,a){
  const cn=body(im,region,look,a.skinColor);c.drawImage(cn,0,0);
  c.save();c.translate(centers[look],186);head(c,a.hairStyle,Game.hairColors[a.hairColor].hex,Game.skinColors[a.skinColor].hex,a.gender);c.restore();
 }
 root.AppearanceArt={paint,head};
})(window);
