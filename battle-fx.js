/* Original, lightweight fantasy effects; no external animation libraries. */
(function(root){
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)), mix=(a,b,t)=>a+(b-a)*t, ease=t=>1-Math.pow(1-clamp(t),3);
 const palette={api:['#ffdd85','#ff9238','#e63c24'],air:['#e0fbff','#48cdfd','#2678db'],angin:['#eafdeb','#65ecbb','#209e90'],petir:['#fffdd7','#ffe26a','#b88cff'],tanah:['#f4d4a0','#d7a66e','#80604c'],attack:['#fff2c7','#ffcc76','#e78a4f'],counter:['#fef6e7','#a7dcf7','#6f94bd'],guard:['#e2f7ff','#84cdf7','#4789ae'],charge:['#e2f7ff','#65c7ff','#5665e8'],potion:['#f5ffe0','#7df6a4','#3ebd82']};
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function play(scene,data){
  if(!scene)return Promise.resolve();
  const hero=scene.querySelector('.fighter:not(.enemy)'),enemy=scene.querySelector('.fighter.enemy'),cards=scene.querySelectorAll('.fighter-card');
  if(!hero||!enemy)return Promise.resolve();
  const box=scene.getBoundingClientRect(), w=box.width,h=box.height,dpr=Math.min(2,devicePixelRatio||1),small=reduced(), scale=Math.min(1.2,Math.max(.56,w/720));
  const pos=node=>{const r=node.getBoundingClientRect();return {x:r.left-box.left+r.width*.5,y:r.top-box.top+r.height*.55}};
  const A=pos(hero),B=pos(enemy);
  const fx=document.createElement('canvas');fx.className='fight-fx';fx.width=Math.round(w*dpr);fx.height=Math.round(h*dpr);fx.setAttribute('aria-hidden','true');scene.append(fx);
  const c=fx.getContext('2d');c.scale(dpr,dpr);c.lineCap='round';c.lineJoin='round';
  const banner=document.createElement('div');banner.className='fight-banner';banner.innerHTML='<span>GILIRAN NINJA</span><strong></strong>';banner.querySelector('strong').textContent=data.name;scene.append(banner);
  const turn=data.turn, skill=data.key.startsWith('skill')||data.key.startsWith('scroll:'), kind=skill?data.element:data.key, offensive=skill||kind==='attack', ultimate=data.ultimate||data.key==='skill1', first=small?320:ultimate?1350:960, reply=turn.reply==='hit'||turn.reply==='evade'||turn.reply==='stun', duration=first+(reply?(small?260:820):200);
  const hitAt=offensive?first*.62:first*.45, counterAt=first+(duration-first)*.55;
  const color=palette[kind]||palette.attack, base=ultimate?1.45:1;
  let hitShown=false,replyShown=false,ended=false,raf,timer,start;
  let originalAnimations=[hero.style.animation,enemy.style.animation];
  hero.style.animation='none';enemy.style.animation='none';scene.classList.add('fx-playing');banner.style.setProperty('--fx-color',color[1]);
  function text(at,message,cls=''){const el=document.createElement('span');el.className='fight-number '+cls;el.textContent=message;el.style.left=at.x+'px';el.style.top=(at.y-20*scale)+'px';scene.append(el);}
  function meter(card,index,value,max){const m=card?.querySelectorAll('.meter')[index];if(!m)return;m.querySelector('.labels span:last-child').textContent=value+' / '+max;m.querySelector('.bar').setAttribute('aria-valuenow',value);m.querySelector('.bar i').style.width=clamp(value/max)*100+'%';}
  function glow(x,y,r,colors,alpha=1){if(r<=0)return;c.save();c.globalAlpha=clamp(alpha);const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,colors[0]);g.addColorStop(.26,colors[1]);g.addColorStop(1,colors[2]+'00');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore()}
  function arc(x,y,rx,ry,from,to,col,width,alpha=1,angle=0){c.save();c.globalAlpha=clamp(alpha);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),angle,from,to);c.stroke();c.restore()}
  function stroke(points,col,width,alpha=1){c.save();c.globalAlpha=clamp(alpha);c.strokeStyle=col;c.lineWidth=width;c.beginPath();points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();c.restore()}
  function dot(x,y,r,col,a=1){c.save();c.globalAlpha=clamp(a);c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,r),0,6.283);c.fill();c.restore()}
  function polygon(points,col,alpha=1){c.save();c.globalAlpha=clamp(alpha);c.fillStyle=col;c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill();c.restore()}
  function burst(at,t,colors,power=1){if(t<0||t>1)return;const r=scale*power,fade=1-t;glow(at.x,at.y,75*r*(.4+t),colors,fade*.7);arc(at.x,at.y,(15+100*t)*r,(9+57*t)*r,0,6.283,colors[0],4*r*fade,fade);for(let i=0;i<24;i++){let a=i*2.399,dist=(12+ease(t)*94)*(0.6+i%5*.13)*r,x=at.x+Math.cos(a)*dist,y=at.y+Math.sin(a)*dist*.7;stroke([[x,y],[x-Math.cos(a)*18*r*fade,y-Math.sin(a)*18*r*fade]],colors[i%3],(2+i%3)*r,fade);dot(x,y,(2+i%4)*r*fade,colors[0],fade);}}
  function aura(at,t,colors,shield=false){let r=scale*(shield?65:49);glow(at.x,at.y,r*1.45,colors,.6*Math.sin(Math.PI*clamp(t)));for(let j=0;j<3;j++){const z=(t+j*.33)%1;arc(at.x,at.y+35*scale-z*80*scale,r*(.5+.5*z),r*.28,0,6.28,colors[j],2.5*scale,(1-z)*.9);}for(let i=0;i<16;i++){let a=i*2.399+t*4, f=(i*.113+t)%1;dot(at.x+Math.cos(a)*r,at.y+37*scale-f*90*scale,2.3*scale,colors[i%3],Math.sin(f*Math.PI));}if(shield){arc(at.x,at.y,48*scale,75*scale,0,6.28,colors[0],3*scale,.65);}}
  function elemental(t){const launch=.18,impact=.62,travel=clamp((t-launch)/(impact-launch)),x=mix(A.x,B.x,ease(travel)),y=mix(A.y,B.y,ease(travel))-Math.sin(travel*Math.PI)*20*scale, r=scale*base;
   if(t<launch){aura(A,t/launch,color);return;}
   if(t<impact+.05){
    if(kind==='api'){
     for(let i=0;i<18;i++){const f=i/18,lx=x-f*120*r,ly=y+Math.sin(i*2.4+t*20)*f*28*r;glow(lx,ly,(29-17*f)*r,color,(1-f)*.87);dot(lx,ly,(5-f*4)*r,color[i%3],.8-f*.35);}
     glow(x,y,(ultimate?57:39)*r,color,1);dot(x,y,11*r,color[0]);if(ultimate)glow(x-25*r,y-30*r,25*r,color,.9);
    }else if(kind==='air'){
     for(let i=0;i<5;i++){let shift=i*15*r;arc(x-shift,y+Math.sin(i+t*12)*10*r,32*r,22*r,-1.1,1.55,color[i%3],(10-i)*r,.85,0.2);}
     for(let i=0;i<19;i++){let f=i/19;dot(x-f*105*r,y+Math.sin(i*2.1+t*20)*30*r,3*r,color[i%3],1-f*.5);}glow(x,y,40*r,color,.45);
    }else if(kind==='angin'){
     for(let i=0;i<6;i++){let s=t*20+i*1.1;arc(x-15*r,y,55*r,19*r,s,s+Math.PI*1.25,color[i%3],(3+i%2)*r,.85,Math.sin(s)*.75);}
     for(let i=0;i<14;i++){let a=t*22+i*2.399;const px=x+Math.cos(a)*55*r,py=y+Math.sin(a)*33*r;polygon([[px,py],[px-8*r,py-2*r],[px-4*r,py+5*r]],color[i%3],.8);}
    }else if(kind==='petir'){
     for(let j=0;j<(ultimate?5:3);j++){let pts=[[A.x,A.y]];for(let i=1;i<9;i++){const f=i/9;pts.push([mix(A.x,x,f),mix(A.y,y,f)+Math.sin(i*16+j*8+Math.floor(t*32))*27*r*Math.sin(f*Math.PI)]);}pts.push([x,y]);stroke(pts,color[2],12*r,.19);stroke(pts,color[1],5*r,.9);stroke(pts,color[0],1.8*r,1);}glow(x,y,41*r,color,.8);
    }else if(kind==='tanah'){
     for(let i=0;i<8;i++){const f=i/8,xx=mix(A.x,x,f),yy=mix(A.y+67*r,y+53*r,f);const rise=14+Math.sin(f*Math.PI)*40*r;polygon([[xx-12*r,yy],[xx-8*r,yy-rise],[xx+7*r,yy-rise-10*r],[xx+19*r,yy]],color[i%3],.95);polygon([[xx-8*r,yy-rise],[xx+7*r,yy-rise-10*r],[xx+8*r,yy]],color[0],.7);}glow(x,y+27*r,39*r,color,.4);
    }
   }
   if(t>=impact-.06){let q=(t-impact+.06)/(.44);burst(B,q,color,base);if(kind==='petir'){let pts=[[B.x-30*r,Math.max(92,B.y-125*r)],[B.x+10*r,B.y-65*r],[B.x-15*r,B.y-35*r],[B.x,B.y]];stroke(pts,color[0],6*r,1-clamp(q));}if(kind==='tanah'){for(let i=0;i<7;i++){let dx=(i-3)*15*r;polygon([[B.x+dx-12*r,B.y+52*r],[B.x+dx,B.y+45*r-(1-clamp(q))*60*r],[B.x+dx+12*r,B.y+52*r]],color[i%3],1-clamp(q));}}}
  }
  function transform(el,x,y=0,rot=0,sc=1){el.style.translate=x+'px '+y+'px';el.style.rotate=rot+'deg';el.style.scale=sc;}
  function move(t){let z=clamp(t),dist=(B.x-A.x)*.68; if(kind==='attack'){let dash=z<.38?ease(z/.38):z<.7?1:1-ease((z-.7)/.3);transform(hero,dist*dash,-Math.sin(dash*Math.PI)*16*scale,7*dash);if(z>.32&&z<.78){let q=(z-.32)/.46;arc(B.x-22*scale,B.y,58*scale,47*scale,-2.5+q*1.4,.2+q*1.4,color[1],12*scale*(1-q),.8,-.5);arc(B.x-22*scale,B.y,53*scale,42*scale,-2.5+q*1.4,.2+q*1.4,color[0],4*scale,.9*(1-q),-.5);burst(B,q,color,.8);}}
   else if(skill){let cast=Math.sin(Math.PI*clamp(z/.62));transform(hero,-12*scale*cast,-5*scale*cast,-6*cast,1+cast*.035);elemental(z);}
   else{aura(A,z,color,kind==='guard');transform(hero,0,-Math.sin(Math.PI*z)*5*scale,0,1+.035*Math.sin(Math.PI*z));}
   if(offensive&&z>.60){let q=(z-.60)/.4;transform(enemy,Math.sin(q*24)*12*scale*(1-q),-Math.sin(q*Math.PI)*7*scale,Math.sin(q*13)*5*(1-q));}
  }
  function counter(t){let z=clamp(t),dist=(B.x-A.x)*.66;transform(hero,0);transform(enemy,0);
   if(turn.reply==='stun'){for(let j=0;j<3;j++){let a=z*9+j*2.1;dot(B.x+Math.cos(a)*29*scale,B.y-44*scale+Math.sin(a)*8*scale,4*scale,'#ffe785',1-z*.4);}return;}
   let dash=z<.4?ease(z/.4):z<.65?1:1-ease((z-.65)/.35);transform(enemy,-dist*dash,-Math.sin(dash*Math.PI)*10*scale,-6*dash);
   if(turn.reply==='evade'){let dodge=Math.sin(Math.PI*clamp((z-.15)/.75));transform(hero,-25*scale*dodge,-15*scale*dodge,-8*dodge);if(z>.3)arc(A.x,A.y,50*scale,32*scale,0,4.8,'#b5fff6',3*scale,(1-z));}
   else if(z>.42){const q=(z-.42)/.58;transform(hero,-Math.sin(q*19)*10*scale*(1-q),0,-3*Math.sin(q*10)*(1-q));burst(A,q,palette.counter,.75);if(kind==='guard'||kind==='tanah')aura(A,q,palette.guard,true);}
  }
  function applyHit(){if(hitShown)return;hitShown=true;
   if(turn.damage||turn.burn){text(B,'−'+(turn.damage+turn.burn),turn.critical?'critical':'damage');if(turn.critical)text({x:B.x,y:B.y-42*scale},'KRITIS!','critlabel');meter(cards[1],0,data.after.enemyHP,data.enemyMax);}
   if(turn.heal){text(A,'+'+turn.heal+' HP','heal');meter(cards[0],0,data.before.hp+turn.heal,data.before.maxHP);}
   if(turn.chakra){if(turn.chakra>0)text({x:A.x,y:A.y-35*scale},'+'+turn.chakra+' CP','chakra');meter(cards[0],1,data.after.cp,data.before.maxCP);}
   if(kind==='guard')text(A,'BERTAHAN','chakra');
  }
  function applyReply(){if(replyShown)return;replyShown=true;
   if(turn.reply==='hit'){text(A,'−'+turn.counter,'damage');meter(cards[0],0,data.after.hp,data.before.maxHP);}
   if(turn.reply==='evade')text(A,'MENGHINDAR','heal');if(turn.reply==='stun')text(B,'STUN','chakra');
  }
  return new Promise(resolve=>{
   function finish(){if(ended)return;ended=true;cancelAnimationFrame(raf);clearTimeout(timer);fx.remove();banner.remove();scene.querySelectorAll('.fight-number').forEach(x=>x.remove());scene.classList.remove('fx-playing');[hero,enemy].forEach((el,i)=>{el.style.animation=originalAnimations[i];el.style.translate='';el.style.rotate='';el.style.scale='';});resolve();}
   function frame(now){if(!start)start=now;let elapsed=now-start;c.clearRect(0,0,w,h);
    if(elapsed>=hitAt)applyHit();
    if(elapsed<first){if(!small)move(elapsed/first);}
    else{transform(hero,0);transform(enemy,0);if(reply){if(!replyShown){banner.querySelector('span').textContent='GILIRAN LAWAN';banner.querySelector('strong').textContent=turn.reply==='stun'?'Lawan kehilangan giliran':data.enemyName;banner.style.setProperty('--fx-color','#a9d9ff');}if(!small)counter((elapsed-first)/(duration-first));if(elapsed>=counterAt)applyReply();}}
    if(elapsed>=duration){applyHit();if(reply)applyReply();finish();}else raf=requestAnimationFrame(frame);
   }
   raf=requestAnimationFrame(frame);timer=setTimeout(finish,duration+1000);
  });
 }
 root.BattleFX={play};
})(window);
