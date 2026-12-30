/* FIGUREN-SPRITES & FARBPALETTE */
const PAL={
  'Jonas':{skin:'#d8ba9a',hair:'#38271b',pants:'#293242'},
  'Leon':{skin:'#e4c6a0',hair:'#5a3c26',pants:'#35404f'},
  'Elena':{skin:'#e8c9a6',hair:'#7a3f2a',pants:'#3a4638',long:1},
  'Dr. Weber':{skin:'#e4c6a0',hair:'#b8b8bc',pants:'#4a4252',glasses:1},
  'Thomas':{skin:'#deb892',hair:'#c9a45a',pants:'#4a3b2c',beard:'#b8923f'},
  'Markus':{skin:'#dfc09c',hair:'#4a3b2b',pants:'#2f3d38',glasses:1,notebook:1},
  'Hayes':{skin:'#d9b48c',hair:'#1f1f24',pants:'#3a2f42',glasses:1,glassesColor:'#c3a15e',beard:'#292526'},
  'Miller':{skin:'#d2b18f',hair:'#b8b4a9',pants:'#37423b',beard:'#77736c',goatee:1,glasses:1,glassesColor:'#6e777c'},
  'Darwin':{skin:'#d6b995',hair:'#332a25',pants:'#35444a',bald:1,beard:'#493b32',goatee:1},
  'David':{skin:'#d9b48c',hair:'#1f1f24',pants:'#2f3b42',glasses:1,glassesColor:'#4c91b8'},
  'Sara Khan':{skin:'#e0c4a0',hair:'#2a1f18',pants:'#3a4638',long:1,glasses:1,glassesColor:'#9b744c'},
  'Noah Berger':{skin:'#d4b48c',hair:'#3b3228',pants:'#2f3b42',beard:'#49382c',goatee:1},
  'Lena Vogt':{skin:'#e8c9a6',hair:'#6a3a28',pants:'#4a3b2c',long:1,glasses:1,glassesColor:'#a05c4b'},
  'Robert':{skin:'#dfb58e',hair:'#a65f32',pants:'#343b42',beard:'#a65f32',cap:1},
  'Mia':{skin:'#d8bca7',hair:'#b8b7c8',pants:'#35464b',long:1,glasses:1,glassesColor:'#8d79b5'},
  'Maartje':{skin:'#e3c2a8',hair:'#684d70',pants:'#51445b',long:1,glasses:1,glassesColor:'#a98bc0'}
};
function shade(h,a){
  const n=parseInt(h.slice(1),16);
  const f=v=>clamp(v+a,0,255);
  return'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')'
}

// Stehende Personen 1,2-fach um die Fuesse skaliert: 36 px hoch, bei 1 m pro Feld etwa 0,9 m in der Draufsicht.
const PERSON_SCALE=1.2,PERSON_FOOT_Y=11,SEAT_UP_SHIFT=9;
function drawPerson(cx,cy,dir,frame,pal,shirt,bob,writing=false){
  ctx.save();
  ctx.translate(cx,cy+PERSON_FOOT_Y);ctx.scale(PERSON_SCALE,PERSON_SCALE);ctx.translate(-cx,-(cy+PERSON_FOOT_Y));
  drawPersonPixels(cx,cy,dir,frame,pal,shirt,bob,writing);
  ctx.restore();
}
// Sitzende Figur: etwas tiefer gesetzt, die Unterschenkel verdecken Bank, Stuhl oder Tisch.
// Mit Blick nach oben sitzt sie auf der Vorderkante der Bank, zum Tisch hin, nicht auf der Lehne.
function drawSeatedFigure(cx,cy,dir,pal,shirt){
  if(dir==='up')cy-=SEAT_UP_SHIFT;
  ctx.save();ctx.beginPath();ctx.rect(cx-30,cy-60,60,60+PERSON_FOOT_Y-4);ctx.clip();
  drawPerson(cx,cy+5,dir,0,pal,shirt,0);
  ctx.restore();
}
function drawPersonPixels(cx,cy,dir,frame,pal,shirt,bob,writing,asleep=false){
  const ox=Math.round(cx)-8,oy=Math.round(cy)-18,side=dir==='left'||dir==='right',mir=dir==='left',shoes='#26201c';
  const R=(x,y,w,h,col,nb)=>{ctx.fillStyle=col;ctx.fillRect(ox+(mir?16-x-w:x),oy+y-(nb?0:bob),w,h)};
  if(!asleep){ctx.fillStyle='rgba(0,0,0,.24)';ctx.beginPath();ctx.ellipse(ox+8,oy+29,8,3,0,0,Math.PI*2);ctx.fill();}
  const sh=shade(shirt,-28),pd=shade(pal.pants,-18),hi=shade(shirt,22);
  if(!side){
    const lL=frame===1?-2:0,lR=frame===3?-2:0,aL=frame===1?2:frame===3?-2:0;
    R(4,22+lL,4,5,pal.pants,1);R(4,27+lL,4,3,shoes,1);R(8,22+lR,4,5,pal.pants,1);R(8,27+lR,4,3,shoes,1);
    R(3,12,10,10,shirt);R(4,13,8,2,hi);R(3,20,10,2,sh);
    R(1,13+aL,2,7,shirt);R(1,20+aL,2,2,pal.skin);R(13,13-aL,2,7,shirt);R(13,20-aL,2,2,pal.skin);
    if(dir==='down'){
      R(2,0,12,12,pal.skin);
      if(!pal.bald){R(2,0,12,4,pal.hair);R(2,4,2,3,pal.hair);R(12,4,2,3,pal.hair);}else R(3,0,10,2,shade(pal.skin,-12));
      if(pal.cap){R(2,0,12,4,'#8a4c2b');R(1,3,14,2,'#6f3b25');}
      if(asleep){
        const lid=shade(pal.skin,-70);R(5,7,2,1,lid);R(9,7,2,1,lid);
      }else{
        R(5,6,2,2,'#1b1b1b');R(9,6,2,2,'#1b1b1b');
      }
      // Browline-Brille: kraeftiger oberer Rand, duenner dunklerer unterer Rand, leicht getoente Glaeser ueber den Augen.
      if(pal.glasses){const g=pal.glassesColor||'#2a2a2a',d=shade(g,-25);
        R(4,6,2,2,'rgba(200,230,255,.28)');R(10,6,2,2,'rgba(200,230,255,.28)');
        R(3,5,10,1,g);R(3,6,1,2,d);R(12,6,1,2,d);R(4,8,3,1,d);R(9,8,3,1,d);R(7,6,2,1,d);
        R(2,5,1,1,g);R(13,5,1,1,g);R(11,6,1,1,'rgba(255,255,255,.7)');}
      if(pal.beard){R(5,9,6,1,pal.beard);
        if(pal.goatee){R(6,11,4,1,pal.beard);R(7,10,2,1,shade(pal.skin,-35));}
        else{R(3,10,3,1,pal.beard);R(10,10,3,1,pal.beard);R(4,11,8,1,pal.beard);}}
      if(pal.long){R(2,4,2,10,pal.hair);R(12,4,2,10,pal.hair)}
    }else{
      if(!pal.bald)R(2,0,12,12,pal.hair);
      else{
        R(2,0,12,12,pal.skin);R(3,0,10,3,shade(pal.skin,-12));R(2,5,2,7,pal.hair);R(12,5,2,7,pal.hair);R(4,9,8,3,pal.hair);
      }
      if(pal.cap){R(2,0,12,4,'#8a4c2b');R(1,3,14,2,'#6f3b25');}
      if(pal.long)R(2,0,12,15,pal.hair)
    }
  }else{
    const lx=frame===1?2:frame===3?-2:0;
    R(8-lx,22,4,5,pd,1);R(8-lx,27,5,3,shade(shoes,10),1);
    R(4,12,8,10,shirt);R(5,13,6,2,hi);R(4,20,8,2,sh);
    R(5+lx,22,4,5,pal.pants,1);R(5+lx,27,5,3,shoes,1);
    R(3,0,11,12,pal.skin);if(!pal.bald){R(3,0,11,4,pal.hair);R(2,2,5,8,pal.hair);}else R(4,0,9,3,shade(pal.skin,-12));
    if(pal.cap){R(2,0,12,4,'#8a4c2b');R(1,3,14,2,'#6f3b25');}
    R(10,6,2,2,'#1b1b1b');
    if(pal.glasses){const g=pal.glassesColor||'#2a2a2a',d=shade(g,-25);
      R(10,6,2,2,'rgba(200,230,255,.28)');R(9,5,4,1,g);R(12,6,1,2,d);R(10,8,2,1,d);R(5,5,4,1,g);}
    if(pal.beard){R(11,9,3,1,pal.beard);
      if(pal.goatee)R(11,11,3,1,pal.beard);
      else{R(8,9,2,1,pal.beard);R(8,10,4,1,pal.beard);R(9,11,5,1,pal.beard);}}
    if(pal.long)R(2,2,5,13,pal.hair);
    R(6-lx,13,3,7,sh);R(6-lx,20,3,2,pal.skin);
  }
  if(pal.notebook){
    const penShift=writing?(Math.floor(performance.now()/160)%2):0;
    R(11,16,5,6,'#8c5e34');
    R(12,17,3,4,'#f2ebd4');
    if(writing)R(10+penShift,15,3,1,'#222');
  }
}

/* FIGUREN IM BETT & INFUSIONSSTAND */
// Schlafende NPCs stehen im Sim neben dem Bett (Betten sind solide); gezeichnet liegen sie darin.
// Liegend erst, wenn sie am Schlafplatz angekommen sind: nicht im kurzen Halt an der Tuer, blockiert oder im Gespraech.
function npcLying(p){
  return p.actKind==='sleep'&&!p.moving&&!(p.socialHold>0)&&!(p.stuckT>0)&&!(p.path&&p.path.length);
}
function sleepBedFor(p,used){
  let best=null,bd=2.5;
  for(const b of BASE_PROPS){
    if(!b.rest||used.has(b)||/Jonas/.test(b.name||'')||(markusAtBase&&/Markus/.test(b.name||'')))continue;
    const d=hyp(b.x-p.x,b.y-p.y);if(d<bd){bd=d;best=b;}
  }
  if(best)used.add(best);
  return best;
}
// Betten sind 1,5 Felder lang und belegen zwei Felder; der Rest am Fussende (BED_GAP) traegt bei chest eine Truhe,
// sonst ist er fuer den Spieler begehbar.
const BED_LEN=(2-BED_GAP)*tile;
function bedBlanketColor(p){
  return p.blanket||(/Kranken|OP/.test(p.name||'')?'#dfe6e3':(/Leon/.test(p.name||'')?'#6f9a74':'#6f93a6'))
}

function restPropAt(x,y){return BASE_PROPS.find(b=>b.rest&&b.x===x&&b.y===y)||null}
// Zu zweit im Bett: wer zuerst lag, oben; Jonas kommt unten dazu.
const BED_SHARE_OFF=[-8,9];
// Liegende Figur in Standgroesse: auf dem Ruecken, Kopf rechts auf dem Kissen, Koerper unter der Decke.
// px,py ist die Mitte der zwei Bettfelder; das Bett selbst ist BED_LEN lang und liegt am Kopfende (rechts).
// Auf Sofas liegt die Figur ohne Decke.
// off: Querversatz im geteilten Bett; jede Figur bekommt dann ihre Betthaelfte.
function drawLyingFigure(px,py,pal,shirt,bed,off=0){
  const head=35;
  ctx.save();ctx.translate(px+head,py+off);ctx.rotate(Math.PI/2);ctx.scale(PERSON_SCALE,PERSON_SCALE);
  drawPersonPixels(0,18,'down',0,pal,shirt,0,false,true);
  ctx.restore();
  if(!(bed&&bed.kind==='bed'))return;
  const bl=bedBlanketColor(bed),shared=off!==0;
  const fold=head-21,feet=head-38,hi=shade(bl,24),lo=shade(bl,-48),mid=shade(bl,6),b0=40-BED_LEN+3;
  const bt=shared?(off<0?-15:0):-15,bh=shared?16:31,hw=shared?7:9;
  const F=(col,a,b,w,h)=>{ctx.fillStyle=col;ctx.fillRect(px+a,py+b,w,h)};
  F(bl,b0,bt,fold-b0,bh);
  F(lo,feet-1,off-hw+1,fold-feet+1,hw*2);F(mid,feet,off-hw,fold-feet,hw*2-1);F(hi,feet+2,off-hw,fold-feet-2,2);
  F(lo,feet,off,Math.round((fold-feet)/2),1);
  F(lo,feet-4,off-hw+2,4,hw-2);F(mid,feet-4,off-hw+2,3,hw-3);F(lo,feet-4,off+1,4,hw-2);F(mid,feet-4,off+1,3,hw-3);
  F('#eceee6',fold,bt,4,bh);F('#cdd1c8',fold,bt+bh-2,4,2);
}
function drawSleepingMarkus(px,py,shirt,bed,off=0){
  ctx.save();
  drawLyingFigure(px,py,PAL.Markus,shirt,bed,off);
  ctx.fillStyle='#d8e6c4';ctx.font='bold 11px system-ui';ctx.textAlign='center';
  ctx.fillText('Zzz\u2026',px+(off?12:0),py-15);
  ctx.restore();
}

// Bett, in dem Jonas gerade liegt: beim Schlafen oder am Tropf nach der Bergung.
function jonasLyingBed(){
  if(worldZone!=='base')return null;
  if(sleepAnim)return {x:sleepAnim.bedX,y:sleepAnim.bedY};
  return medWakeT>0?MED_WAKE_BED:null;
}
// b: das Bett aus jonasLyingBed(), off: Querversatz im geteilten Bett.
function drawSleepingJonas(b,off){
  const px=b.x*tile,py=b.y*tile;
  ctx.save();
  drawLyingFigure(px,py,PAL.Jonas,'#293b52',restPropAt(b.x,b.y),off);
  if(sleepAnim){ctx.fillStyle='#f0e9b2';ctx.font='bold 11px system-ui';ctx.textAlign='center';
    ctx.fillText('Zzz\u2026',px-(off?24:0),py-14);}
  ctx.restore();
}
// Infusionsstaender am Kopfende von Krankenbett 2. Er steht ab der Bergung, bis die Medizinstation aus dem Bild ist.
const IV_STAND={x:37.25,y:11.15};
let ivStandShown=false;
function updateIvStand(){
  const sx=IV_STAND.x*tile,sy=IV_STAND.y*tile;
  if(worldZone!=='base')ivStandShown=false;
  else if(medWakeT>0)ivStandShown=true;
  else if(ivStandShown&&(sx+14<camX||sx-14>camX+VIEW_W||sy+6<camY||sy-50>camY+VIEW_H))ivStandShown=false;
  return ivStandShown;
}
function drawIvStand(armX,armY){
  const sx=IV_STAND.x*tile,sy=IV_STAND.y*tile,top=sy-46;
  const F=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(sx+x,top+y,w,h)};
  ctx.save();
  // Fuss: Rollenkreuz mit vier Rollen
  ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(sx,sy+2,11,3.5,0,0,Math.PI*2);ctx.fill();
  F('#6d7776',-10,45,20,2);F('#6d7776',-1,42,2,7);
  F('#2b2f30',-12,44,3,3);F('#2b2f30',9,44,3,3);F('#2b2f30',-5,47,3,3);F('#2b2f30',2,47,3,3);
  // Stange und Haken oben
  F('#aab4b2',-1,0,2,45);F('#d3dad8',-1,0,1,45);
  F('#aab4b2',-7,0,14,2);F('#aab4b2',-7,2,1,2);F('#aab4b2',6,2,1,2);
  // Beutel: Folie mit Fuellstand, Etikett, Anschluss
  F('#dfeef0',-11,3,9,15);F('#b9dbe6',-11,8,9,10);F('#9cc9da',-11,16,9,2);
  F('#f5f7f2',-10,9,6,4);F('#c8453a',-8,10,2,2);
  F('#eef4f3',-11,3,9,1);F('#8fb9c7',-12,3,1,15);F('#8fb9c7',-2,3,1,15);F('#8fb9c7',-11,18,9,1);
  // Tropfkammer und Schlauch
  F('#cfe3e8',-8,19,3,5);F('#7fb6c9',-8,22,3,2);F('#5f8fa0',-8,19,3,1);
  ctx.strokeStyle='#e3eeee';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(sx-6.5,top+24);
  if(armX!==undefined)ctx.bezierCurveTo(sx-6,top+40,armX+30,armY+18,armX+20,armY+8);
  else ctx.bezierCurveTo(sx-6,top+34,sx-11,top+36,sx-9,top+42);
  ctx.stroke();
  if(armX!==undefined){ctx.fillStyle='#f5f7f2';ctx.fillRect(armX+18,armY+6,5,4);}
  ctx.restore();
}

/* ENTITIES: BACTERIA (BETAEUBUNG & ROTES !), SMILER, STROEMUNGSSCHATTEN & PARTYGAST */
function drawBacteriaSprite(now){
  const cx=bacteria.x*tile,cy=bacteria.y*tile;
  const stunned=bacteria.state==='stunned';
  const alert=bacteria.state==='detected'||bacteria.state==='chase';
  const defeated=bacteria.state==='defeated';
  const baseAlpha=ctx.globalAlpha;
  ctx.save();
  if(defeated){
    const f=clamp(bacteria.defeatT/1.4,0,1);
    ctx.globalAlpha=f*baseAlpha;
    ctx.fillStyle='#080a09';
    ctx.beginPath();ctx.ellipse(cx,cy+5,25+(1-f)*20,7*f+1,0,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=baseAlpha;ctx.fillStyle='#172018';ctx.font='bold 10px system-ui';ctx.textAlign='center';
    ctx.fillText('Bacteria (BESIEGT)',cx,cy-20);ctx.restore();return;
  }
  const phase=now/175;
  const sway=stunned?0:Math.sin(phase)*2.2;
  const coreX=cx+sway,coreY=cy-37+(stunned?4:Math.sin(phase*0.72)*2);
  const droop=stunned?0.35:1;
  // Schatten
  ctx.fillStyle='rgba(0,0,0,.48)';
  ctx.beginPath();ctx.ellipse(cx,cy+8,29,8,0,0,Math.PI*2);ctx.fill();
  // 16 lange, einzelne schwarze Fasern/Tentakel hinter dem Koerper
  for(let i=0;i<16;i++){
    const a=(Math.PI*2*i/16)-Math.PI/2;
    const sx=coreX+Math.cos(a)*10,sy=coreY+Math.sin(a)*15;
    const len=(29+(i%5)*7)*droop;
    const wave=Math.sin(phase*1.35+i*1.71)*(4+(i%3)*2)*(stunned?0.18:1);
    const side=Math.cos(a);
    const ex=cx+Math.cos(a)*(18+(i%4)*5)+wave;
    const ey=cy-17+Math.sin(a)*len+(i%3)*4;
    const bendX=coreX+Math.cos(a)*len*0.52+side*wave;
    const bendY=coreY+Math.sin(a)*len*0.55+Math.cos(phase+i)*3;
    ctx.beginPath();ctx.moveTo(sx,sy);
    ctx.bezierCurveTo(bendX-side*7,bendY-8,bendX+side*10,bendY+12,ex,ey);
    ctx.lineCap='round';ctx.lineWidth=2.2+(i%4)*0.85;
    ctx.strokeStyle=i%4===0?'#202321':'#050706';ctx.stroke();
    // dezente Kante, damit die einzelnen Straehnen im dunklen Level lesbar bleiben
    if(i%3===0){
      ctx.beginPath();ctx.moveTo(sx-0.8,sy);
      ctx.bezierCurveTo(bendX-side*7-1,bendY-8,bendX+side*10-1,bendY+12,ex-1,ey);
      ctx.lineWidth=0.7;ctx.strokeStyle='rgba(105,112,106,.42)';ctx.stroke();
    }
  }
  // Zweite Lage kurzer, abstehender Fasern um die Silhouette
  for(let i=0;i<8;i++){
    const side=i<4?-1:1,idx=i%4;
    const sx=coreX+side*(11+idx*2),sy=coreY-9+idx*7;
    const wave=Math.sin(phase*1.8+i*2.2)*(stunned?1:5);
    ctx.beginPath();ctx.moveTo(sx,sy);
    ctx.quadraticCurveTo(sx+side*(15+idx*3),sy-8+wave,sx+side*(24+idx*5),sy+10+wave);
    ctx.lineCap='round';ctx.lineWidth=2.1+(idx%2);
    ctx.strokeStyle=i%2?'#080a09':'#252a27';ctx.stroke();
  }
  // Hauptkoerper: unregelmaessiger, pechschwarzer Kern
  const body=ctx.createRadialGradient(coreX-7,coreY-12,2,coreX,coreY,27);
  body.addColorStop(0,'#252a27');body.addColorStop(0.38,'#0c0f0d');body.addColorStop(1,'#010202');
  ctx.fillStyle=body;
  ctx.beginPath();ctx.moveTo(coreX,coreY-29);
  ctx.bezierCurveTo(coreX+19,coreY-27,coreX+17,coreY-4,coreX+11,coreY+18);
  ctx.quadraticCurveTo(coreX+2,coreY+29,coreX-10,coreY+18);
  ctx.bezierCurveTo(coreX-20,coreY-1,coreX-17,coreY-23,coreX,coreY-29);
  ctx.fill();
  // Schmale, matte Gesichtsspalte und zwei schwach reflektierende Augenpunkte
  ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(coreX,coreY+1,4,11,Math.sin(phase)*0.08,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=stunned?'#79c9e8':(alert?'#b7d5c2':'#91a99a');
  ctx.globalAlpha=(stunned?0.9:0.72)*baseAlpha;
  ctx.fillRect(coreX-7,coreY-12,2.4,2.4);ctx.fillRect(coreX+5,coreY-12,2.4,2.4);
  ctx.globalAlpha=baseAlpha;
  // Zwei vordere Fasern liegen sichtbar ueber dem Koerper
  for(let i=0;i<4;i++){
    const side=i%2===0?-1:1,sy=coreY+5+(i>>1)*8;
    const wave=Math.sin(phase*1.5+i*2.4)*(stunned?0.5:4);
    ctx.beginPath();ctx.moveTo(coreX+side*8,sy);
    ctx.bezierCurveTo(coreX+side*23,sy+wave,coreX+side*19,sy+17+wave,coreX+side*(27+i*3),cy+1);
    ctx.lineWidth=2.8-(i%2)*0.5;ctx.lineCap='round';ctx.strokeStyle='#030504';ctx.stroke();
  }
  if(stunned){
    ctx.fillStyle='#4fd1c5';ctx.fillRect(coreX+15,coreY+4,12,2);
    ctx.fillStyle='#e53e3e';ctx.fillRect(coreX+25,coreY+3,3,4);
    ctx.fillStyle='#90cdf4';ctx.font='bold 10px system-ui';ctx.textAlign='center';
    ctx.fillText('\u2726 BET\u00c4UBT \u2726',cx,coreY-43);
  }else if(alert){
    ctx.fillStyle='#d92626';ctx.fillRect(cx-4,coreY-51,8,13);
    ctx.fillStyle='#fff';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('!',cx,coreY-41);
  }
  ctx.fillStyle='#172018';ctx.font='bold 10px system-ui';ctx.textAlign='center';
  const stLabel=stunned?'Bacteria (BET\u00c4UBT)':
    (bacteria.state==='chase'?'Bacteria (JAGT)':
    (bacteria.state==='search'?'Bacteria (SUCHT)':'Bacteria'));
  ctx.fillText(stLabel,cx,coreY-57);
  if(bacteria.hp<bacteria.maxHp){
    ctx.fillStyle='#2a1414';ctx.fillRect(cx-18,coreY-70,36,4);
    ctx.fillStyle='#e0453a';ctx.fillRect(cx-18,coreY-70,36*bacteria.hp/bacteria.maxHp,4);
  }
  if(bacteria.hurtT>0){ctx.fillStyle='rgba(200,240,255,'+(bacteria.hurtT*2)+')';ctx.fillRect(cx-29,coreY-31,58,66);}
  ctx.textAlign='left';ctx.lineWidth=1;ctx.restore();
}

function drawSmilerSprite(now){
  if(!smiler.active||smiler.scareTimer>0||!seenNow(smiler.x,smiler.y))return;
  const cx=smiler.x*tile,cy=smiler.y*tile;
  const pulse=0.82+Math.sin(now/180)*0.18;
  ctx.save();
  ctx.globalAlpha*=seenAlpha(smiler.x,smiler.y);
  ctx.fillStyle='rgba(4,5,6,'+(0.88*pulse)+')';
  ctx.beginPath();ctx.arc(cx,cy-4,15,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#eef5e6';
  ctx.fillRect(Math.round(cx)-6,Math.round(cy)-9,3,3);
  ctx.fillRect(Math.round(cx)+3,Math.round(cy)-9,3,3);
  ctx.fillRect(Math.round(cx)-6,Math.round(cy)-2,12,2);
  ctx.fillRect(Math.round(cx)-7,Math.round(cy)-4,2,2);
  ctx.fillRect(Math.round(cx)+5,Math.round(cy)-4,2,2);
  ctx.restore();
}

function drawPoolEntitySprite(now){
  if(!poolEntity.active||!seenNow(poolEntity.x,poolEntity.y))return;
  const cx=poolEntity.x*tile,cy=poolEntity.y*tile;
  const wave=Math.sin(now/240)*3;
  ctx.save();
  ctx.globalAlpha*=seenAlpha(poolEntity.x,poolEntity.y);
  ctx.fillStyle='rgba(12,68,82,0.72)';
  ctx.beginPath();ctx.ellipse(cx,cy+wave,14,10,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#9cf6ff';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.arc(cx,cy+wave,17+Math.sin(now/300)*2,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#e6ffff';
  ctx.fillRect(Math.round(cx)-5,Math.round(cy-3+wave),2,2);
  ctx.fillRect(Math.round(cx)+3,Math.round(cy-3+wave),2,2);
  ctx.font='bold 10px system-ui';ctx.textAlign='center';
  ctx.fillText('Str\u00f6mungsschatten',cx,cy-18+wave);
  ctx.restore();
}
function drawPartygoerSprite(now){
  if(!hdGraphicsEnabled){
    const x=funPartygoer.x*tile,y=funPartygoer.y*tile,step=Math.sin(now/105)*2.5;
    ctx.save();ctx.translate(x,y);
    ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(0,11,21,9,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#7d253b';ctx.fillRect(-15,-37,30,44);
    ctx.fillStyle='#b83b52';ctx.fillRect(-18,-34,36,9);
    ctx.fillStyle='#f1c84f';ctx.fillRect(-13,-29,26,5);
    ctx.fillStyle='#7d253b';ctx.fillRect(-23,-32+step,8,37);ctx.fillRect(15,-32-step,8,37);
    ctx.fillStyle='#f2d34f';ctx.fillRect(-14,-61,28,26);
    ctx.fillStyle='#ffe88a';ctx.fillRect(-10,-64,20,5);
    ctx.fillStyle='#fff4d0';ctx.fillRect(-9,-54,6,6);ctx.fillRect(3,-54,6,6);
    ctx.fillStyle='#4b1728';ctx.fillRect(-9,-43,18,3);ctx.fillRect(-7,-40,3,2);ctx.fillRect(4,-40,3,2);
    ctx.fillStyle='#f0e9b2';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('PARTYGOER',0,-73);
    if(funPartygoer.alertT>0){
      ctx.fillStyle='#e65d65';ctx.fillRect(-5,-83,10,10);
      ctx.fillStyle='#fff';ctx.font='bold 9px system-ui';ctx.fillText('!',0,-75);
    }
    ctx.restore();
    return;
  }
  const x=funPartygoer.x*tile,y=funPartygoer.y*tile,breath=Math.sin(now/420)*1.3;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='rgba(0,0,0,.34)';ctx.beginPath();ctx.ellipse(0,12,24,8,0,0,Math.PI*2);ctx.fill();
  const suit=ctx.createLinearGradient(-18,-35,18,8);
  suit.addColorStop(0,'#a72f4d');suit.addColorStop(.48,'#702036');suit.addColorStop(1,'#351522');
  ctx.fillStyle=suit;ctx.beginPath();ctx.moveTo(-13,-39);ctx.quadraticCurveTo(-20,-33,-18,-12);ctx.lineTo(-14,8);
  ctx.quadraticCurveTo(0,13,14,8);ctx.lineTo(18,-12);ctx.quadraticCurveTo(20,-33,13,-39);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,190,190,.22)';ctx.lineWidth=1.2;
  ctx.beginPath();ctx.moveTo(-12,-34);ctx.quadraticCurveTo(-8,-20,-10,5);
  ctx.moveTo(12,-34);ctx.quadraticCurveTo(8,-20,10,5);ctx.stroke();
  ctx.fillStyle='#e7d8c6';ctx.beginPath();ctx.moveTo(-10,-38);ctx.lineTo(0,-29);ctx.lineTo(10,-38);
  ctx.lineTo(6,-23);ctx.lineTo(-6,-23);ctx.closePath();ctx.fill();
  ctx.fillStyle='#d5a53e';ctx.beginPath();
  ctx.moveTo(0,-29);ctx.lineTo(5,-19);ctx.lineTo(0,-10);ctx.lineTo(-5,-19);ctx.closePath();ctx.fill();
  ctx.fillStyle='#f0d47a';for(let by=-14;by<3;by+=7){ctx.beginPath();ctx.arc(0,by,1.3,0,Math.PI*2);ctx.fill();}
  ctx.lineCap='round';ctx.lineWidth=7;ctx.strokeStyle='#622035';ctx.beginPath();
  ctx.moveTo(-13,-31);ctx.quadraticCurveTo(-24,-21+Math.sin(now/115)*3,-21,-3);
  ctx.moveTo(13,-31);ctx.quadraticCurveTo(24,-21-Math.sin(now/115)*3,21,-3);ctx.stroke();
  ctx.fillStyle='#d9cdb5';ctx.beginPath();
  ctx.ellipse(-21,-1,5,4,-.2,0,Math.PI*2);ctx.ellipse(21,-1,5,4,.2,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#421526';ctx.lineWidth=8;
  ctx.beginPath();ctx.moveTo(-7,4);ctx.lineTo(-8,13);ctx.moveTo(7,4);ctx.lineTo(8,13);ctx.stroke();
  ctx.fillStyle='#17171b';ctx.beginPath();
  ctx.ellipse(-9,14,7,3,0,0,Math.PI*2);ctx.ellipse(9,14,7,3,0,0,Math.PI*2);ctx.fill();
  const mask=ctx.createRadialGradient(-5,-51,2,0,-49,19);
  mask.addColorStop(0,'#fff0a0');mask.addColorStop(.65,'#e6c34c');mask.addColorStop(1,'#9b7428');
  ctx.fillStyle=mask;ctx.beginPath();ctx.ellipse(0,-49+breath,16,19,.02,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='rgba(74,49,22,.55)';ctx.lineWidth=1.4;ctx.stroke();
  ctx.fillStyle='#6b4a25';ctx.beginPath();
  ctx.ellipse(-6,-52+breath,4.2,5.3,-.12,0,Math.PI*2);ctx.ellipse(6,-52+breath,4.2,5.3,.12,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#f7f1dc';ctx.beginPath();
  ctx.arc(-5,-52+breath,1.7,0,Math.PI*2);ctx.arc(5,-52+breath,1.7,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#29171b';ctx.beginPath();ctx.moveTo(-9,-42+breath);
  ctx.quadraticCurveTo(0,-34+breath,9,-42+breath);ctx.quadraticCurveTo(0,-38+breath,-9,-42+breath);ctx.fill();
  ctx.fillStyle='#fff4dc';ctx.beginPath();ctx.moveTo(-7,-41+breath);ctx.lineTo(7,-41+breath);
  ctx.lineTo(5,-38+breath);ctx.lineTo(-5,-38+breath);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.42)';ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(-5,-58+breath,4.5,3.5,5.5);ctx.stroke();
  ctx.fillStyle='#e9cf73';ctx.beginPath();ctx.arc(10,-25,2.2,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#eee4d0';ctx.fillRect(-8,-19,16,5);
  ctx.fillStyle='#633044';ctx.font='bold 3.5px system-ui';ctx.textAlign='center';ctx.fillText('GUEST',0,-15);
  ctx.fillStyle='#f0e9b2';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('PARTYGOER',0,-74);
  if(funPartygoer.alertT>0){
    ctx.fillStyle='#e65d65';ctx.beginPath();ctx.arc(0,-83,7,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='bold 10px system-ui';ctx.fillText('!',0,-79);
  }
  ctx.restore();
}

/* M.E.G.-FELDTEAMS */
const SURVEY_OFFSETS=[[-.62,.08],[.02,-.18],[.65,.12],[.08,.62]];
function drawMegSurveyTeam(now){
  const t=surveyTeams[worldZone];if(!t)return;
  const x=t.x+Math.sin(now/6200+t.seed%11)*.12,y=t.y+Math.cos(now/7100+t.seed%7)*.08;
  const alpha=seenAlpha(x,y);if(alpha<=.02)return;
  ctx.save();ctx.globalAlpha*=alpha;
  for(let i=0;i<t.count;i++){
    const ox=SURVEY_OFFSETS[i][0],oy=SURVEY_OFFSETS[i][1],px=(x+ox)*tile,py=(y+oy)*tile;
    const step=Math.sin(now/150+i*1.7)*1.7;
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(px,py+10,10,4,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=i===1?'#c7a33f':'#e0bd4e';ctx.fillRect(px-7,py-27+step,14,25);
    ctx.fillStyle='#f0d66c';ctx.fillRect(px-8,py-29+step,16,5);
    ctx.fillStyle='#9a792d';ctx.fillRect(px-7,py-8+step,4,9);ctx.fillRect(px+3,py-8-step,4,9);
    ctx.fillStyle='#3c4240';ctx.fillRect(px-6,py-38+step,12,11);
    ctx.fillStyle='#b8d0c8';ctx.fillRect(px-4,py-35+step,8,4);
    ctx.fillStyle='#293331';ctx.fillRect(px-5,py-32+step,10,3);
    ctx.fillStyle='#6b5528';ctx.fillRect(px-8,py-5,5,5);ctx.fillRect(px+3,py-5,5,5);
    ctx.fillStyle='#4b4c42';ctx.fillRect(px+7,py-23+step,5,13);
    if(i===1){
      ctx.fillStyle='#b9c9bd';ctx.fillRect(px+7,py-28+step,10,8);
      ctx.fillStyle='#3b514c';ctx.fillRect(px+9,py-26+step,6,4);
    }
    else if(i===2){
      ctx.fillStyle='#333b39';ctx.fillRect(px-13,py-24+step,6,8);
      ctx.fillStyle='#9db9b2';ctx.fillRect(px-12,py-23+step,4,3);
    }
  }
  ctx.fillStyle='rgba(17,26,22,.86)';ctx.fillRect(x*tile-72,y*tile-59,144,14);
  ctx.strokeStyle='#d7bd63';ctx.lineWidth=1;ctx.strokeRect(x*tile-72,y*tile-59,144,14);
  ctx.fillStyle='#f0d77a';ctx.font='bold 9px system-ui';ctx.textAlign='center';
  ctx.fillText('M.E.G. \u00b7 FELDDOKUMENTATION',x*tile,y*tile-49);
  ctx.restore();ctx.textAlign='left';
}

/* 16-BIT PIXEL-ITEM-ICONS */
function drawItemIcon(kind,cx,cy,sz=1){
  ctx.save();ctx.translate(cx,cy);ctx.scale(sz,sz);
  if(kind==='water'){
    // Blaue Feldflasche mit Verschluss
    ctx.fillStyle='#1f2933';ctx.fillRect(-5,-8,10,16);
    ctx.fillStyle='#3b94d9';ctx.fillRect(-4,-4,8,11);
    ctx.fillStyle='#9cd8ff';ctx.fillRect(-2,-3,2,9);
    ctx.fillStyle='#d9e2ec';ctx.fillRect(-3,-7,6,3);
  }else if(kind==='bar'){
    // Verpackter Muesliriegel mit Gold- und Hafer-Akzent
    ctx.fillStyle='#2b2117';ctx.fillRect(-8,-5,16,10);
    ctx.fillStyle='#c98a3e';ctx.fillRect(-7,-4,14,8);
    ctx.fillStyle='#f0cf88';ctx.fillRect(-4,-2,8,4);
    ctx.fillStyle='#8c5823';ctx.fillRect(-2,-1,2,2);ctx.fillRect(2,-1,2,2);
  }else if(kind==='torch'){
    // Dunkles Taschenlampengehaeuse mit Lichtflaeche
    ctx.fillStyle='#1b2024';ctx.fillRect(-8,-4,13,8);
    ctx.fillStyle='#4a5560';ctx.fillRect(-6,-2,9,4);
    ctx.fillStyle='#fff099';ctx.fillRect(5,-5,4,10);
  }else if(kind==='battery'){
    // Zwei einzelne Rundzellen-Batterien
    ctx.fillStyle='#1d2226';ctx.fillRect(-8,-6,16,5);ctx.fillRect(-8,1,16,5);
    ctx.fillStyle='#68b868';ctx.fillRect(-6,-5,9,3);ctx.fillStyle='#d97b43';ctx.fillRect(-6,2,9,3);
    ctx.fillStyle='#e2e8f0';ctx.fillRect(8,-5,2,3);ctx.fillRect(8,2,2,3);
  }else if(kind==='medkit'){
    // Aufgerollte Verbandsrolle
    ctx.fillStyle='#2a2622';ctx.fillRect(-7,-5,14,10);
    ctx.fillStyle='#efe9dc';ctx.fillRect(-6,-4,12,8);
    ctx.fillStyle='#c9b99f';ctx.fillRect(-2,-4,3,8);
    ctx.fillStyle='#c94a4a';ctx.fillRect(3,-2,2,4);
  }else if(kind==='keycard'){
    // Schluesselkarte mit Magnetstreifen & Chip
    ctx.fillStyle='#1c2633';ctx.fillRect(-8,-5,16,10);
    ctx.fillStyle='#3d7eb5';ctx.fillRect(-7,-4,14,8);
    ctx.fillStyle='#f2cf5b';ctx.fillRect(-5,-2,4,3);
    ctx.fillStyle='#181d22';ctx.fillRect(-7,2,14,2);
  }else if(kind==='notebook'){
    // Kleines geschlossenes Notizbuch
    ctx.fillStyle='#241911';ctx.fillRect(-6,-7,13,14);
    ctx.fillStyle='#8c5d32';ctx.fillRect(-5,-6,10,12);
    ctx.fillStyle='#f0ead6';ctx.fillRect(4,-5,2,10);
  }else if(kind==='radio'){
    // Tragbares Funkgeraet mit Antenne
    ctx.fillStyle='#1b211e';ctx.fillRect(-6,-5,12,12);
    ctx.fillRect(2,-11,2,6);
    ctx.fillStyle='#9cc489';ctx.fillRect(-4,-3,8,4);
    ctx.fillStyle='#4f5d54';ctx.fillRect(-4,2,8,4);
  }else if(kind==='dart'){
    // Betaeubungspfeil mit Spitze & Stabilisator
    ctx.fillStyle='#1f2624';ctx.fillRect(-8,-2,16,4);
    ctx.fillStyle='#cbd5e1';ctx.fillRect(5,-3,4,6);
    ctx.fillStyle='#4fd1c5';ctx.fillRect(-3,-1,7,2);
    ctx.fillStyle='#e53e3e';ctx.fillRect(-8,-4,3,8);
  }else if(kind==='doc'){
    // Aktenmappe / Dokument
    ctx.fillStyle='#2a2c26';ctx.fillRect(-6,-7,12,14);
    ctx.fillStyle='#e5e1ce';ctx.fillRect(-5,-6,10,12);
    ctx.fillStyle='#4a5d4e';ctx.fillRect(-3,-3,6,2);ctx.fillRect(-3,1,6,2);
  }else if(kind==='note'){
    // Vergilbte Notiz
    ctx.fillStyle='#38301c';ctx.fillRect(-6,-6,12,12);
    ctx.fillStyle='#ebd99a';ctx.fillRect(-5,-5,10,10);
    ctx.fillStyle='#6e5b2e';ctx.fillRect(-3,-2,6,1);ctx.fillRect(-3,1,5,1);
  }else if(kind==='relic'){
    // Unbekanntes Fundstueck
    ctx.fillStyle='#1d2428';ctx.fillRect(-6,-6,12,12);
    ctx.fillStyle='#64748b';ctx.fillRect(-5,-5,10,10);
    ctx.fillStyle='#7ef0cf';ctx.fillRect(-2,-2,4,4);
  }else if(kind==='tile_sample'){
    // Tuerkis-weisse Fliesenprobe aus Level 37
    ctx.fillStyle='#1c383d';ctx.fillRect(-6,-6,12,12);
    ctx.fillStyle='#e8f8f8';ctx.fillRect(-5,-5,5,5);ctx.fillStyle='#48b8c4';ctx.fillRect(0,-5,5,5);
    ctx.fillStyle='#48b8c4';ctx.fillRect(-5,0,5,5);ctx.fillStyle='#8ce0e8';ctx.fillRect(0,0,5,5);
  }else if(kind==='meter'){
    // Wasser-Messgeraet
    ctx.fillStyle='#1c262b';ctx.fillRect(-6,-6,12,12);
    ctx.fillStyle='#38bdf8';ctx.fillRect(-4,-4,8,5);
    ctx.fillStyle='#94a3b8';ctx.fillRect(-3,2,6,3);
  }else if(kind==='map'){
    ctx.fillStyle='#e8dcb0';ctx.fillRect(-7,-6,14,12);
    ctx.fillStyle='#b7a774';ctx.fillRect(-2,-6,1,12);ctx.fillRect(3,-6,1,12);
    ctx.fillStyle='#c0392b';ctx.fillRect(-5,-2,3,2);ctx.fillStyle='#5a7a4a';ctx.fillRect(0,1,5,2);
  }else if(kind==='tools'){
    ctx.fillStyle='#8a5a2b';ctx.fillRect(-7,-2,14,8);ctx.fillStyle='#6b4420';ctx.fillRect(-7,-2,14,2);
    ctx.fillStyle='#b0b8bf';ctx.fillRect(-4,-7,2,6);ctx.fillRect(2,-6,2,5);
  }else if(kind==='parts'){
    ctx.fillStyle='#7d8a8f';ctx.fillRect(-6,-1,5,5);ctx.fillStyle='#c9a227';ctx.fillRect(1,-5,5,3);
    ctx.fillStyle='#d24d3a';ctx.fillRect(1,1,5,2);ctx.fillStyle='#2f3a3d';ctx.fillRect(-5,0,3,3);
  }else if(kind==='pills'){
    ctx.fillStyle='#eef1f2';ctx.fillRect(-4,-7,8,14);ctx.fillStyle='#3a7bd5';ctx.fillRect(-4,-7,8,4);
    ctx.fillStyle='#c94a4a';ctx.fillRect(-2,0,4,4);
  }else if(kind==='firstaid'){
    ctx.fillStyle='#f2f2ee';ctx.fillRect(-7,-5,14,11);
    ctx.fillStyle='#c62828';ctx.fillRect(-1,-3,3,7);ctx.fillRect(-3,-1,7,3);
    ctx.fillStyle='#9a9a94';ctx.fillRect(-3,-7,6,2);
  }else if(kind==='uniform'){
    ctx.fillStyle='#4a5a3a';ctx.fillRect(-6,-5,12,12);ctx.fillRect(-9,-5,3,7);ctx.fillRect(6,-5,3,7);
    ctx.fillStyle='#b8d49b';ctx.fillRect(1,-2,3,3);ctx.fillStyle='#2f3a26';ctx.fillRect(-1,-5,2,12);
  }else if(kind==='mask'){
    ctx.fillStyle='#2f3437';ctx.fillRect(-6,-4,12,9);
    ctx.fillStyle='#8fb3c2';ctx.fillRect(-5,-3,4,3);ctx.fillRect(1,-3,4,3);
    ctx.fillStyle='#55606a';ctx.fillRect(-2,2,4,5);
  }else if(kind==='goggles'){
    ctx.fillStyle='#2b2b2b';ctx.fillRect(-8,-2,16,2);
    ctx.fillStyle='#d4a017';ctx.fillRect(-7,-4,6,6);ctx.fillRect(1,-4,6,6);
    ctx.fillStyle='#ffe58a';ctx.fillRect(-6,-3,2,2);ctx.fillRect(2,-3,2,2);
  }else if(kind==='backpack'){
    ctx.fillStyle='#5b4a2f';ctx.fillRect(-6,-6,12,14);ctx.fillStyle='#7a6440';ctx.fillRect(-5,0,10,6);
    ctx.fillStyle='#3d311f';ctx.fillRect(-3,-8,6,2);ctx.fillStyle='#c9a24a';ctx.fillRect(-1,2,2,2);
  }else if(kind==='gloves'){
    ctx.fillStyle='#6b4a2f';ctx.fillRect(-7,-3,6,9);ctx.fillRect(1,-3,6,9);
    ctx.fillStyle='#8a6440';for(let i=0;i<3;i++){ctx.fillRect(-7+i*2,-6,1,3);ctx.fillRect(1+i*2,-6,1,3);}
  }
  ctx.restore();
}
