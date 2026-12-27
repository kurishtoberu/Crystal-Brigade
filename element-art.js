/* Original magic emblems for Kazehara's five elemental schools. */
(function(root){
 const art={
  angin:{color:'#84e0b4',dark:'#183b36',light:'#e3fff0'},
  api:{color:'#ff8353',dark:'#542c2b',light:'#ffe6ac'},
  tanah:{color:'#dcac7b',dark:'#47382d',light:'#f4dfbc'},
  air:{color:'#63c9f5',dark:'#173a51',light:'#d7f6ff'},
  petir:{color:'#efcb76',dark:'#473c5b',light:'#fff3cb'}
 };
 function draw(cv){const key=cv.dataset.elementicon,p=art[key];if(!p)return;const c=cv.getContext('2d');c.clearRect(0,0,120,120);c.lineJoin='round';c.lineCap='round';
 const bg=c.createRadialGradient(60,48,8,60,60,61);bg.addColorStop(0,p.color+'50');bg.addColorStop(.6,p.dark);bg.addColorStop(1,'#14242d');c.fillStyle=bg;c.fillRect(0,0,120,120);
 function path(points,fill,stroke,width=2){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
 function bez(start,curves,col,width){c.beginPath();c.moveTo(...start);curves.forEach(v=>c.bezierCurveTo(...v));c.strokeStyle=col;c.lineWidth=width;c.stroke()}
 c.strokeStyle=p.color+'60';c.lineWidth=1.5;c.beginPath();c.arc(60,60,49,0,Math.PI*2);c.stroke();c.beginPath();c.arc(60,60,42,0,Math.PI*2);c.stroke();
 for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(60+45*Math.cos(a),60+45*Math.sin(a));c.lineTo(60+49*Math.cos(a),60+49*Math.sin(a));c.stroke()}
 c.shadowBlur=13;c.shadowColor=p.color;
 if(key==='api'){
 const g=c.createLinearGradient(60,19,60,100);g.addColorStop(0,'#ffefd2');g.addColorStop(.35,'#ff9b49');g.addColorStop(1,'#c24133');
 c.beginPath();c.moveTo(58,17);c.bezierCurveTo(66,38,45,43,60,58);c.bezierCurveTo(76,45,85,37,78,29);c.bezierCurveTo(107,58,89,95,64,99);c.bezierCurveTo(37,101,23,81,33,56);c.bezierCurveTo(39,64,45,53,42,45);c.bezierCurveTo(44,35,55,30,58,17);c.fillStyle=g;c.fill();c.strokeStyle='#ffc594';c.lineWidth=1.5;c.stroke();c.shadowBlur=4;
 c.beginPath();c.moveTo(63,55);c.bezierCurveTo(73,70,57,78,72,87);c.bezierCurveTo(58,101,44,90,48,77);c.bezierCurveTo(50,70,60,66,63,55);c.fillStyle='#fff2b2';c.fill();
 }else if(key==='air'){
 const g=c.createLinearGradient(34,28,87,97);g.addColorStop(0,'#ecffff');g.addColorStop(.35,'#62cafa');g.addColorStop(1,'#265c9c');
 c.beginPath();c.moveTo(60,19);c.bezierCurveTo(76,42,93,61,84,82);c.bezierCurveTo(74,106,37,99,34,77);c.bezierCurveTo(31,58,46,42,60,19);c.fillStyle=g;c.fill();c.strokeStyle='#b6edff';c.lineWidth=2;c.stroke();bez([46,67],[[38,79,47,87,59,86]],'#edffff',4);
 bez([20,87],[[39,70,54,101,78,86],[87,80,95,84,102,91]],'#74d5fc',4);
 }else if(key==='angin'){
 bez([29,77],[[8,54,35,29,68,30],[102,30,103,58,79,66],[60,73,47,61,57,51]],p.color,10);
 bez([26,85],[[43,105,84,96,94,76]],'#e4fff0',5);
 bez([24,58],[[38,38,66,40,80,47]],'#f3fff7',4);
 bez([45,27],[[63,17,84,24,95,40]],'#9eedd1',3);
 }else if(key==='tanah'){
 path([[24,82],[40,47],[54,52],[64,26],[82,37],[100,82],[78,98],[43,98]],'#926a4d','#f1c99a',2);
 path([[40,47],[54,52],[61,71],[43,98],[24,82]],'#b58a60','#d7b58a');
 path([[64,26],[82,37],[74,61],[61,71],[54,52]],'#e3bd91','#f1d1aa');
 path([[82,37],[100,82],[78,98],[74,61]],'#6d5141','#b79470');
 path([[61,71],[74,61],[78,98],[43,98]],'#a47e5b','#d9b58a');
 bez([29,101],[[48,109,75,109,94,101]],p.color,2);
 }else if(key==='petir'){
 path([[69,15],[37,63],[58,63],[46,106],[91,49],[66,49],[83,15]],'#ffeeb2','#fff9df',2);
 bez([18,32],[[35,28,36,40,47,46]],'#c4a1fb',4);bez([91,74],[[78,85,91,90,99,91]],'#c4a1fb',3);
 }
 c.shadowBlur=0;
 // Four tiny magical points around the original sigil.
 c.fillStyle=p.light;for(const [x,y,r] of [[18,60,1.8],[101,61,2],[60,105,1.5],[60,13,1.5]]){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 }
 root.ElementArt={draw};
})(window);
