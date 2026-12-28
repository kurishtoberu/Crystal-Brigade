/* Original, hand-drawn fantasy equipment artwork, shared by icons and character layers. */
(function(root){
 const palette=g=>g.color;
 function poly(c,points,fill,stroke='#172532',width=2){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
 function line(c,points,color,w=2){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke()}
 function gem(c,x,y,r,col){poly(c,[[x,y-r],[x+r*.7,y],[x,y+r],[x-r*.7,y]],col,'#d9e8ec',1.5);poly(c,[[x,y-r],[x,y+r],[x-r*.7,y]],'#ffffff55',null)}
 function paint(c,g){const col=palette(g),dark='#243346',light='#e0f4f6';c.save();c.lineJoin='round';
 if(g.slot==='head'){if(g.id==='hood'){poly(c,[[15,80],[23,36],[45,10],[67,19],[87,80],[65,88],[57,56],[42,56],[34,88]],dark);line(c,[[23,77],[30,40],[49,17],[65,27],[79,78]],col,7);}
 else if(g.id==='crown'){poly(c,[[13,69],[21,26],[39,48],[50,12],[61,48],[79,26],[87,69],[80,82],[20,82]],col);gem(c,50,60,15,'#577d9c');}
 else{poly(c,[[8,43],[91,36],[94,63],[10,70]],dark);poly(c,[[32,36],[71,34],[74,64],[34,67]],col);gem(c,53,50,10,light);}}
 if(g.slot==='back'){if(g.id==='wings'){for(let side of [-1,1]){c.save();c.translate(50,49);c.scale(side,1);for(let i=0;i<3;i++){poly(c,[[0,7+i*7],[19,-24+i*12],[43,-34+i*17],[33,1+i*13],[7,24+i*2]],i%2?dark:col);line(c,[[3,10+i*7],[21,-5+i*12],[36,-26+i*17]],light,1.5)}c.restore()}gem(c,50,58,12,col);}
 else if(g.id==='seal'){c.fillStyle=dark;c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.arc(50,50,34,0,Math.PI*2);c.fill();c.stroke();for(let i=0;i<8;i++){let a=i*Math.PI/4;line(c,[[50+21*Math.cos(a),50+21*Math.sin(a)],[50+29*Math.cos(a),50+29*Math.sin(a)]],col,3)}gem(c,50,50,20,light);}
 else{poly(c,[[12,25],[45,22],[88,55],[66,70],[89,88],[53,76],[28,46],[12,50]],col);line(c,[[17,30],[43,28],[77,57]],light,3);}}
 if(g.slot==='accessory'){c.strokeStyle='#a7b9b9';c.lineWidth=4;c.beginPath();c.arc(50,37,28,Math.PI*.06,Math.PI*1.94);c.stroke();poly(c,[[50,45],[69,58],[65,79],[50,91],[35,79],[31,58]],dark,col,3);gem(c,50,68,17,col);}
 c.restore();}
 function icon(canvas){const g=Game.gears.find(x=>x.id===canvas.dataset.gearicon);if(g){const c=canvas.getContext('2d');c.setTransform(canvas.width/100,0,0,canvas.height/100,0,0);c.clearRect(0,0,100,100);if(g.slot==='body'||g.slot==='weapon')root.AppearanceArt.icon(c,g);else paint(c,g)}}
 function layer(canvas,phase){if(canvas.dataset.type||!canvas.dataset.equip)return;const ids=canvas.dataset.equip.split(','),c=canvas.getContext('2d');const list=Game.gears.filter(g=>ids.includes(g.id));c.save();c.scale(canvas.width/260,canvas.height/300);
 const take=slot=>list.find(g=>g.slot===slot),draw=(g,x,y,w,h=w)=>{if(!g)return;c.save();c.translate(x,y);c.scale(w/100,h/100);paint(c,g);c.restore()};
 if(phase==='back')draw(take('back'),21,45,210,150);
 else{const head=take('head');
 if(head?.id==='hood')draw(head,102,22,58,68);else if(head?.id==='crown')draw(head,106,10,52,38);else draw(head,105,25,52,32);
 draw(take('accessory'),119,82,27,32);}
 c.restore();}
 root.GearArt={icon,layer};
})(window);
