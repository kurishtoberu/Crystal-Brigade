/* Original, hand-drawn fantasy equipment artwork, shared by icons and character layers. */
(function(root){
 const palette=g=>g.color;
 // Senjata tempa: digambar tegak pada kotak 100x100, gagang di bawah.
 function forged(c,g){const col=g.color,dark='#243346',light='#e0f4f6';
  if(g.id==='kunai'){line(c,[[50,58],[50,84]],dark,8);line(c,[[50,60],[50,82]],col,3);c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.arc(50,90,6,0,7);c.stroke();poly(c,[[50,4],[65,40],[50,60],[35,40]],light,dark);poly(c,[[50,4],[65,40],[50,60]],col,null);return}
  line(c,[[50,30],[50,97]],dark,9);line(c,[[50,32],[50,95]],g.id==='tombak'?'#8a5a34':col,4);
  if(g.id==='palu'){poly(c,[[18,8],[82,8],[88,22],[82,40],[18,40],[12,22]],dark);poly(c,[[24,13],[76,13],[80,22],[76,34],[24,34],[20,22]],col);gem(c,50,24,11,'#ffd08a')}
  if(g.id==='kipas'){for(let i=0;i<5;i++){const a=-2.5+i*.47,b=a+.44;poly(c,[[50,56],[50+50*Math.cos(a),56+50*Math.sin(a)],[50+50*Math.cos(b),56+50*Math.sin(b)]],i%2?light:col,dark,1.5)}gem(c,50,56,8,light)}
  if(g.id==='tombak'){poly(c,[[50,0],[60,22],[50,40],[40,22]],light,dark);poly(c,[[22,14],[30,34],[50,42],[70,34],[78,14],[72,42],[50,54],[28,42]],col,dark)}
 }
 function poly(c,points,fill,stroke='#172532',width=2){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
 function line(c,points,color,w=2){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke()}
 function gem(c,x,y,r,col){poly(c,[[x,y-r],[x+r*.7,y],[x,y+r],[x-r*.7,y]],col,'#d9e8ec',1.5);poly(c,[[x,y-r],[x,y+r],[x-r*.7,y]],'#ffffff55',null)}
 function paint(c,g){const col=palette(g),dark='#243346',light='#e0f4f6';c.save();c.lineJoin='round';
 if(g.slot==='head'){if(g.id==='hood'){poly(c,[[15,80],[23,36],[45,10],[67,19],[87,80],[65,88],[57,56],[42,56],[34,88]],dark);line(c,[[23,77],[30,40],[49,17],[65,27],[79,78]],col,7);}
 else if(g.id==='crown'){poly(c,[[13,69],[21,26],[39,48],[50,12],[61,48],[79,26],[87,69],[80,82],[20,82]],col);gem(c,50,60,15,'#577d9c');}
 else{poly(c,[[8,43],[91,36],[94,63],[10,70]],dark);poly(c,[[32,36],[71,34],[74,64],[34,67]],col);gem(c,53,50,10,light);}}
 if(g.slot==='body'){poly(c,[[33,12],[45,23],[55,23],[67,12],[89,32],[73,45],[70,88],[30,88],[27,45],[11,32]],dark);poly(c,[[33,14],[48,30],[43,74],[30,82],[27,40],[17,32]],col);poly(c,[[67,14],[52,30],[57,74],[70,82],[73,40],[83,32]],col);line(c,[[31,74],[69,74]],'#c5a778',6);if(g.id!=='robe'){poly(c,[[22,27],[33,16],[42,35],[26,44]],light);poly(c,[[78,27],[67,16],[58,35],[74,44]],light);gem(c,50,49,10,col);}}
 if(g.slot==='back'){if(g.id==='wings'){for(let side of [-1,1]){c.save();c.translate(50,49);c.scale(side,1);for(let i=0;i<3;i++){poly(c,[[0,7+i*7],[19,-24+i*12],[43,-34+i*17],[33,1+i*13],[7,24+i*2]],i%2?dark:col);line(c,[[3,10+i*7],[21,-5+i*12],[36,-26+i*17]],light,1.5)}c.restore()}gem(c,50,58,12,col);}
 else if(g.id==='seal'){c.fillStyle=dark;c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.arc(50,50,34,0,Math.PI*2);c.fill();c.stroke();for(let i=0;i<8;i++){let a=i*Math.PI/4;line(c,[[50+21*Math.cos(a),50+21*Math.sin(a)],[50+29*Math.cos(a),50+29*Math.sin(a)]],col,3)}gem(c,50,50,20,light);}
 else{poly(c,[[12,25],[45,22],[88,55],[66,70],[89,88],[53,76],[28,46],[12,50]],col);line(c,[[17,30],[43,28],[77,57]],light,3);}}
 if(g.slot==='weapon'){c.save();c.translate(50,50);c.rotate(.65);c.translate(-50,-50);
 if(g.forge)forged(c,g);else  if(g.id==='blade'){poly(c,[[43,72],[43,19],[50,5],[57,19],[57,72]],light);poly(c,[[50,7],[57,19],[57,72],[50,72]],col);line(c,[[34,72],[66,72]],col,6);line(c,[[50,76],[50,94]],dark,9);}
 else{line(c,[[50,28],[50,94]],dark,9);line(c,[[50,31],[50,91]],col,4);poly(c,[[37,37],[30,17],[39,7],[50,17],[61,7],[70,17],[63,37],[50,46]],dark,col);gem(c,50,22,17,g.id==='scepter'?col:light);}c.restore();}
 if(g.slot==='accessory'){c.strokeStyle='#a7b9b9';c.lineWidth=4;c.beginPath();c.arc(50,37,28,Math.PI*.06,Math.PI*1.94);c.stroke();poly(c,[[50,45],[69,58],[65,79],[50,91],[35,79],[31,58]],dark,col,3);gem(c,50,68,17,col);}
 c.restore();}
 function icon(canvas){const g=Game.gears.find(x=>x.id===canvas.dataset.gearicon);if(g){const c=canvas.getContext('2d');c.clearRect(0,0,100,100);paint(c,g)}}
 function layer(canvas,phase){if(canvas.dataset.type||!canvas.dataset.equip)return;const ids=canvas.dataset.equip.split(','),c=canvas.getContext('2d');const list=Game.gears.filter(g=>ids.includes(g.id));c.save();c.scale(canvas.width/260,canvas.height/300);
 const take=slot=>list.find(g=>g.slot===slot),draw=(g,x,y,w,h=w)=>{if(!g)return;c.save();c.translate(x,y);c.scale(w/100,h/100);paint(c,g);c.restore()};
 if(phase==='back'){const g=take('back');if(g)draw(g,25,70,210,150);}
 else{const head=take('head'),body=take('body'),weapon=take('weapon'),acc=take('accessory');
 if(body) {const col=body.color;c.save();c.translate(-5,-40);
 const shade=c.createLinearGradient(100,112,160,177);shade.addColorStop(0,col);shade.addColorStop(.55,'#263a4d');shade.addColorStop(1,col);
 poly(c,[[105,109],[118,118],[130,129],[142,119],[155,109],[150,146],[146,165],[139,173],[118,171],[105,163],[108,143]],shade,'#182936',1.5);
 line(c,[[111,164],[143,164]],'#d6b97b',4);line(c,[[118,120],[123,149],[122,159]],col,2);
 if(body.id!=='robe'){poly(c,[[96,109],[109,103],[118,119],[102,127]],col);poly(c,[[163,109],[151,103],[142,119],[156,127]],col);gem(c,130,140,8,col);}c.restore();}
 if(head){if(head.id==='hood')draw(head,99,4,55,62);else if(head.id==='crown')draw(head,96,1,60,44);else draw(head,99,12,55,37);}
 if(acc)draw(acc,110,76,29,34);
 if(weapon){const col=weapon.color;c.save();c.shadowColor=col;c.shadowBlur=5;
 if(weapon.forge){const small=weapon.id==='kunai'||weapon.id==='kipas',h=small?70:150;c.translate(small?214:200,small?62:92);c.rotate(small?.6:.26);c.scale(h/100*(small?1:.55),h/100);c.translate(-50,small?-88:-50);forged(c,weapon);}
 else  if(weapon.id==='blade'){poly(c,[[204,55],[235,8],[248,2],[246,17],[216,62]],'#e3f6fa',col,2);line(c,[[198,52],[220,65]],col,5);line(c,[[207,60],[197,74]],'#253140',7);}
 else{line(c,[[178,172],[218,25]],'#172635',6);line(c,[[178,172],[218,25]],col,3);poly(c,[[209,31],[203,15],[218,5],[229,12],[229,26],[218,36]],'#243346',col,2);gem(c,217,19,10,col);}
 c.restore();}
 }c.restore();}
 root.GearArt={icon,layer};
})(window);
