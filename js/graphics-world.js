/* GEMEINSAME HELFER */
const ease=t=>t*t*(3-2*t);
function hashTile(x,y){let h=(x*374761393+y*668265263)>>>0;h=((h^(h>>>13))*1274126177)>>>0;return (h^(h>>>16))>>>0}
function visibleTileRange(w,h){
  return {
    x0:Math.max(0,Math.floor(camX/tile)),x1:Math.min(w,Math.ceil((camX+VIEW_W)/tile)),
    y0:Math.max(0,Math.floor(camY/tile)),y1:Math.min(h,Math.ceil((camY+VIEW_H)/tile))
  };
}
function drawHazardStripe(x,y,w,h){
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  ctx.fillStyle='#d9b23a';ctx.fillRect(x,y,w,h);ctx.fillStyle='#262420';
  for(let i=-h;i<w;i+=6){
    ctx.beginPath();ctx.moveTo(x+i,y+h);ctx.lineTo(x+i+3,y+h);ctx.lineTo(x+i+3+h,y);ctx.lineTo(x+i+h,y);ctx.fill();
  }
  ctx.restore();
}

/* BASIS: BODEN & STATISCHE EBENE */
function drawBaseTile(x,y,isWall,ov,g=ctx){
  const px=x*tile,py=y*tile,h=hashTile(x,y);
  const F=(c,a,b,w,hh)=>{g.fillStyle=c;g.fillRect(px+a,py+b,w,hh)};
  if(isWall){
    F('#4b5141',0,0,40,40);
    for(let r=0;r<4;r++){F('#434a39',0,r*10+9,40,1);const o=(r%2)*10;F('#3f4535',o+10,r*10,1,9);F('#3f4535',o+30,r*10,1,9)}
    F('#5d654e',0,0,40,5);F('#3a4035',0,34,40,6);F('rgba(255,255,255,.06)',0,0,40,3);
    return;
  }
  const st=ov||FLOORS[y][x]||'corr';
  if(st==='wood'){
    F('#b28f5e',0,0,40,40);
    for(let r=0;r<4;r++){
      F((r%2)?'#a98856':'#b8965f',0,r*10,40,9);F('#8f7348',0,r*10+9,40,1);F('#8f7348',((h>>r)&1)*14+(r%2)*10+8,r*10,1,9)
    }
  }else if(st==='carpet'){
    F('#8b9a82',0,0,40,40);
    for(let i=0;i<7;i++){const q=(h>>>(i*3))&1023;F('#7b8a73',q%38,(q>>5)%38,2,2)}
    F('#76856d',0,39,40,1);F('#76856d',39,0,1,40);
  }else if(st==='library_red'){
    F('#6a2128',0,0,40,40);F('#74262d',0,0,20,20);F('#74262d',20,20,20,20);F('#8a5a3a',19,19,2,2);F('#8a5a3a',0,0,1,1);
    for(let i=0;i<5;i++){const q=(h>>>(i*3))&1023;F('#5e1c22',q%38,(q>>5)%38,2,1)}
  }else if(st==='tile'){
    F('#d3dbd5',0,0,40,40);F('#b5c0ba',0,0,40,1);F('#b5c0ba',0,0,1,40);F('#b5c0ba',19,0,1,40);F('#b5c0ba',0,19,40,1);
    F('#e9efe9',2,2,15,2);F('#e9efe9',22,22,15,2);
  }else if(st==='check'){
    for(let qx=0;qx<2;qx++)for(let qy=0;qy<2;qy++)F(((x*2+qx+y*2+qy)%2)?'#cbc3a6':'#b3ab8d',qx*20,qy*20,20,20);
    F('#9e9677',0,39,40,1);F('#9e9677',39,0,1,40);
  }else if(st==='conc'){
    F('#9b9b91',0,0,40,40);F('#8a8a80',0,39,40,1);F('#8a8a80',39,0,1,40);
    for(let i=0;i<4;i++){const q=(h>>>(i*4))&1023;F('#8e8e84',q%36,(q>>5)%36,3,1)}
    if(h%9===0){F('#868679',6,10,14,1);F('#868679',20,10,1,8)}
  }else if(st==='metal'){
    F('#7d878a',0,0,40,40);F('#6a7477',0,0,40,2);F('#6a7477',0,0,2,40);F('#6a7477',0,19,40,1);F('#6a7477',19,0,1,40);
    [[4,4],[34,4],[4,34],[34,34]].forEach(([a,b])=>F('#a2adb0',a,b,2,2));
  }else if(st==='door'){
    F('#8d8a74',0,0,40,40);F('#6f6c5a',0,0,40,2);F('#6f6c5a',0,38,40,2);F('#a9a690',4,17,32,6);
  }else{ // Korridor
    F('#b6b697',0,0,40,40);F('#a2a384',0,39,40,1);F('#a2a384',39,0,1,40);
    if(h%7===0)F('rgba(0,0,0,.05)',0,0,40,40);
    F('#c1c1a3',3,3,12,2);
  }}
let baseLayer=null;
function baseFloorLayer(){
  if(!baseLayer){
    baseLayer=document.createElement('canvas');baseLayer.width=W*tile;baseLayer.height=H*tile;
    const g=baseLayer.getContext('2d');
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)drawBaseTile(x,y,map[y][x]==='#',undefined,g);
  }
  return baseLayer;
}

/* BASIS: TUEREN & TORE */
function drawDoor(d){
  const px=d.x*tile,py=d.y*tile,e=ease(d.t);
  for(let i=0;i<(d.w||1);i++)drawBaseTile(d.x+i,d.y,false,'door');
  if(d.kind==='level0Gate'){drawSlidingGate(px,py,e);return;}
  if(d.kind==='rolltor'){drawRollerShutter(px,py,(d.w||1)*tile,e);return;}
  ctx.fillStyle='#3b2a1a';
  if(d.orient==='h'){
    ctx.fillRect(px,py+13,4,14);ctx.fillRect(px+36,py+13,4,14);
  }else{
    ctx.fillRect(px+13,py,14,4);ctx.fillRect(px+13,py+36,14,4);
  }
  const hx=d.orient==='h'?px+3:px+20,hy=d.orient==='h'?py+20:py+3,len=34;
  ctx.save();ctx.translate(hx,hy);ctx.rotate((d.orient==='h'?0:Math.PI/2)+d.sw*e*Math.PI/2);
  ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(1,-3,len,10);
  ctx.fillStyle='#8b5a2b';ctx.fillRect(0,-5,len,9);
  ctx.strokeStyle='#4a2f17';ctx.lineWidth=1.5;ctx.strokeRect(0,-5,len,9);
  ctx.fillStyle='#a8723a';ctx.fillRect(3,-3,len-14,2);
  ctx.fillStyle='#e3c16f';ctx.beginPath();ctx.arc(len-5,0,2,0,Math.PI*2);ctx.fill();
  ctx.restore();
  ctx.fillStyle='#4a2f17';ctx.beginPath();ctx.arc(hx,hy,2.5,0,Math.PI*2);ctx.fill();
}
// Garagen-Rolltor: Fuehrungsschienen an den Seiten, Wickelkasten oben. Der gerippte Stahlpanzer mit gestreifter
// Unterkante rollt beim Oeffnen nach oben in den Kasten; die Lampe am Kasten zeigt Rot oder Gruen.
function drawRollerShutter(px,py,w,e){
  ctx.fillStyle='#4a5357';ctx.fillRect(px,py+2,5,36);ctx.fillRect(px+w-5,py+2,5,36);
  ctx.fillStyle='#6b767a';ctx.fillRect(px+1,py+2,2,36);ctx.fillRect(px+w-4,py+2,2,36);
  const top=py+10,bot=py+37-e*27;
  if(bot-top>0.5){
    ctx.save();ctx.beginPath();ctx.rect(px+5,top,w-10,bot-top);ctx.clip();
    ctx.fillStyle='#8d989c';ctx.fillRect(px+5,top,w-10,bot-top);
    for(let y=bot-8;y>top-4;y-=4){
      ctx.fillStyle='#a7b1b4';ctx.fillRect(px+5,y,w-10,1);ctx.fillStyle='#6f7a7e';ctx.fillRect(px+5,y+3,w-10,1);
    }
    ctx.restore();
    const sh=Math.min(4,bot-top);drawHazardStripe(px+5,bot-sh,w-10,sh);
  }
  ctx.fillStyle='#3a4246';ctx.fillRect(px+2,py+1,w-4,9);ctx.fillStyle='#5b666a';ctx.fillRect(px+2,py+1,w-4,2);
  ctx.fillStyle='#262c2f';ctx.fillRect(px+2,py+9,w-4,1);
  ctx.fillStyle=e>0.98?'#5fd068':'#d0493c';ctx.fillRect(px+w-12,py+4,4,3);
}
// Nordtor: zwei Stahlhaelften gleiten seitlich in die Wand; die Lampe darueber zeigt Rot (zu) oder Gruen (offen).
function drawSlidingGate(px,py,e){
  ctx.fillStyle='#5d676a';ctx.fillRect(px+2,py+18,36,3);ctx.fillStyle='#8a9497';ctx.fillRect(px+2,py+18,36,1);
  const s=e*18;
  ctx.save();ctx.beginPath();ctx.rect(px+2,py+1,36,38);ctx.clip();
  for(const left of [true,false]){
    const x0=left?px+2-s:px+20+s;
    ctx.fillStyle='#7d898c';ctx.fillRect(x0,py+2,18,36);ctx.fillStyle='#95a1a3';ctx.fillRect(x0,py+2,18,3);
    ctx.fillStyle='#5f6a6d';ctx.fillRect(left?x0+16:x0,py+2,2,36);
    ctx.fillStyle='#4e585b';ctx.fillRect(x0+4,py+12,10,2);ctx.fillRect(x0+4,py+18,10,2);
    drawHazardStripe(x0,py+31,18,6);
  }
  ctx.restore();
  ctx.fillStyle='#3d4548';ctx.fillRect(px,py,2,40);ctx.fillRect(px+38,py,2,40);
  ctx.fillStyle=e>0.05?'#6fd36f':'#d64a3a';ctx.fillRect(px+17,py-3,6,3);
}

/* GOLFKART */
// Offenes M.E.G.-Golfkart von oben, Front nach -y: 32 x 60 Punkte (0,8 x 1,5 m). empty: geparkt, ohne Fahrer.
function drawGolfKartWorld(x,y,a,passenger,empty){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);
  const F=(c,x0,y0,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x0,y0,w,h)};
  // Der Schatten faellt immer nach rechts unten, egal wohin das Kart zeigt.
  F('rgba(0,0,0,.28)',-16+2*Math.cos(a)+3*Math.sin(a),-30-2*Math.sin(a)+3*Math.cos(a),32,58);
  for(const [wx,wy] of [[-17,-24],[12,-24],[-17,12],[12,12]]){F('#161b1d',wx,wy,5,11);F('#3c4548',wx+1,wy+3,3,5)}
  F('#2a3134',-14,-28,28,55);
  F('#c9b94e',-12,-30,24,18);F('#c9b94e',-13,-28,26,16);F('#e2d36a',-10,-29,20,3);F('#b3a443',-13,-14,26,2);
  F('#f6f1c8',-11,-31,5,2);F('#f6f1c8',6,-31,5,2);F('#262d30',-12,-32,24,1);
  F('#c9b94e',-14,-12,3,36);F('#c9b94e',11,-12,3,36);
  F('#3b4447',-11,-12,22,6);F('#14191b',-10,-11,8,2);F('#14191b',-7,-12,2,4);
  F('#5a3d2a',-11,-6,22,10);F('#7a553b',-10,-5,9,8);F('#7a553b',1,-5,9,8);F('#3e2a1d',-11,4,22,3);
  F('#59656a',-11,7,22,16);F('#6c7a80',-10,8,20,1);
  F('#8a6a46',-8,10,10,9);F('#6b5134',-8,14,10,1);F('#b9c4c6',4,10,4,10);
  F('#262d30',-12,24,24,2);F('#9a3a2e',-12,23,3,1);F('#9a3a2e',9,23,3,1);F('#f0e9b2',-7,18,14,1);
  const rider=(cx,skin,hair,shirt)=>{
    F(shirt,cx-5,-3,10,6);
    ctx.fillStyle=skin;ctx.beginPath();ctx.arc(cx,-5,3.5,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=hair;ctx.beginPath();ctx.arc(cx,-5.6,3.6,Math.PI*1.05,Math.PI*1.95);ctx.fill();
  };
  if(!empty){rider(-5,'#d8ba9a','#38271b','#34495a');if(passenger)rider(5,'#e4c6a0','#5a3c26','#4b7892');}
  ctx.restore();
}

/* BASIS: MOEBEL */
// Statische Zeichenreihenfolge einmal berechnen statt sie pro Frame neu zu sortieren.
// Teppiche und Matten zuerst, dann die uebrigen begehbaren Moebel, zuletzt die festen; je Gruppe von oben nach unten.
const propLayer=p=>p.kind==='rug'||p.kind==='mat'?0:(p.solid?2:1);
const BASE_PROPS_RENDER_ORDER=BASE_PROPS.slice().sort((a,b)=>propLayer(a)-propLayer(b)||a.y-b.y);
// Je Moebelart ein Zeichner. F(farbe,x,y,w,h) fuellt ein Rechteck ab der linken oberen Ecke des Moebels p;
// pw und ph sind seine Groesse in Punkten.
const PROP_DRAW={
  rug(F,pw,ph,p){
    const c=p.tone==='moss'?['#4f6b45','#5f8052','#a8c08a']:
      p.tone==='lib'?['#5a1c22','#7a2a30','#c9a44a']:
      ['#8a5a4a','#a96f5a','#d3b88a'];
    F(c[0],2,2,pw-4,ph-4);F(c[1],5,5,pw-10,ph-10);F(c[2],9,9,pw-18,ph-18);F(c[0],12,12,pw-24,ph-24)
  },
  clutter:drawClutter,
  mat(F,pw,ph){F('#3f5f80',2,2,pw-4,ph-4);F('#4f7396',5,5,pw-10,ph-10);F('#d8d8c0',2,ph/2,pw-4,1)},
  chair(F){F('#5a4129',9,9,22,22);F('#7a5b3a',11,11,18,16);F('#4a3320',11,6,18,4)},
  bed(F,pw,ph,p){const med=/Kranken|OP/.test(p.name||''),bx=pw-BED_LEN;
    if(p.chest){
      F('#4a3823',2,4,16,32);
      if(med){F('#e6ebe8',3,5,14,30);F('#c3ccc9',3,5,14,2);F('#c8453a',8,15,4,10);F('#c8453a',5,18,10,4);}
      else{F('#7d6242',3,5,14,30);F('#4a3823',3,5,14,2);F('#4a3823',3,19,14,2);F('#b9a46a',8,18,4,4);}
    }
    F('#4a3320',bx,2,BED_LEN,ph-3);F(bedBlanketColor(p),bx+3,5,BED_LEN-14,ph-9);
    F(med?'#c3ccc9':'#5a7c8c',bx+BED_LEN/2-2,5,2,ph-9);F('#eceee6',pw-11,6,8,ph-12);F('#cdd1c8',pw-11,6,8,2);
    if(p.messy){const b=bedBlanketColor(p),lo=shade(b,-30);
      F(shade(b,16),bx+4,7,18,7);F(lo,bx+4,14,20,2);F(lo,bx+22,7,2,9);F(lo,bx+26,20,16,2);F(shade(b,12),bx+30,9,12,10);
      F(b,bx+6,ph-6,16,8);F(lo,bx+6,ph+1,16,1);F('#eceee6',pw-15,10,9,13);F('#cdd1c8',pw-15,22,9,1);}},
  sofa(F,pw,ph){
    F('#5e3e2e',0,2,pw,ph-3);F('#8d614a',3,10,pw-6,ph-14);F('#6b4735',3,4,pw-6,7);
    for(let i=1;i<Math.round(pw/40);i++)F('#5e3e2e',i*40-1,10,2,ph-14)
  },
  desk_pc(F,pw,ph,p,now){F('#4e3d2c',0,6,pw,ph-8);F('#6b543d',1,7,pw-2,ph-10);
    for(let i=0;i<Math.max(1,Math.round(pw/40));i++){
      F('#1c2622',i*40+9,8,22,14);
      F(Math.floor(now/700+i)%2===0?'#7fd196':'#5ca874',i*40+11,10,18,9);F('#2e3a35',i*40+17,22,6,3)
    }},
  table(F,pw,ph){F('#5a432c',0,3,pw,ph-3);F('#7a5f43',1,2,pw-2,ph-6);F('#8a6e50',3,4,pw-6,2)},
  bookcase:drawBookcase,
  readtable:drawReadTable,
  libdesk:drawLibDesk,
  catalog:drawCatalog,
  trashbin(F){
    F('#4a5256',8,6,24,6);F('#5d666a',10,11,20,25);F('#7d878b',11,12,18,22);
    F('#6a7478',14,14,2,18);F('#6a7478',19,14,2,18);F('#6a7478',24,14,2,18);
    F('#8a9498',9,7,22,2);F('#3a4044',17,3,6,3)
  },
  shelf(F,pw,ph,p){F('#3f372f',0,0,pw,ph);F('#58503f',2,2,pw-4,ph-4);
    const vert=ph>pw;
    for(let i=0;i<(vert?ph:pw)/8;i++){
      const c=BOOK_COLS[(hashTile(p.tx+i,p.ty)>>>3)%5];
      if(vert)F(c,5,3+i*8,pw-10,6);else F(c,3+i*8,5,6,ph-10)
    }},
  crate(F,pw,ph){
    F('#5c4630',0,0,pw,ph);F('#7d6242',2,2,pw-4,ph-4);F('#4a3823',2,2,pw-4,2);
    F('#4a3823',0,ph/2-1,pw,2);F('#4a3823',pw/2-1,0,2,ph)
  },
  plant(F){
    F('#6b4a32',12,24,16,12);F('#7d5a3d',12,24,16,3);
    F('#2f6b3a',8,6,24,20);F('#3f8a4c',12,3,16,16);F('#2f6b3a',16,10,8,8)
  },
  locker(F,pw,ph){
    F('#566770',0,0,pw,ph);
    const n=Math.max(1,Math.round(pw/20));
    for(let i=0;i<n;i++){F('#6f828c',i*(pw/n)+2,3,pw/n-4,ph-6);F('#2a3338',i*(pw/n)+pw/n-8,ph/2,3,6)}
  },
  counter(F,pw,ph){
    F('#6f7873',0,6,pw,ph-6);F('#cfd5cf',0,2,pw,10);F('#aeb6b0',0,12,pw,2);F('#8fa0a8',pw/2-8,4,16,6)
  },
  sink(F,pw,ph,p){F('#6f7873',0,0,pw,ph);F('#dfe5e6',2,2,pw-6,ph-4);
    for(let i=0;i<p.th;i++){
      const y=i*tile;
      F('#9fb4bd',5,y+8,24,24);F('#c9dbe0',7,y+10,20,20);F('#6a7a80',16,y+19,3,3);
      F('#8a9aa2',pw-12,y+18,9,3);F('#b8c6cc',pw-9,y+15,4,9)
    }},
  watercooler(F){
    F('#aab4b8',7,12,26,26);F('#d5dcde',9,14,22,20);
    F('#3f88c0',10,0,20,15);F('#7cc4ee',12,2,7,11);F('#2f6f9e',15,14,10,3);
    F('#c0392b',12,20,4,4);F('#2e7fc2',24,20,4,4);F('#6b777b',11,28,18,4)},
  vending(F,pw,ph,p,now){F('#2f5f8a',3,0,34,38);F('#3f78a8',5,2,30,6);F('#e8f0f2',8,3,14,4);
    F('#1c2a33',6,10,20,20);for(let r=0;r<2;r++)for(let c=0;c<3;c++)F('#6cc0ea',8+c*6,12+r*9,4,7);
    F('#202a30',28,11,6,8);F(Math.floor(now/1100)%2?'#7fd196':'#4f9a66',29,12,4,2);F('#141c22',8,32,18,4)},
  fridge(F,pw,ph){
    F('#aeb6b8',0,0,pw,ph);F('#d8dfe0',3,3,pw-6,ph-6);F('#8a9498',pw-9,10,3,14);F('#8a9498',3,ph/2,pw-6,1)
  },
  bench:drawBench,
  tv(F,pw,ph,p,now){
    F('#2b2b2b',0,4,pw,ph-10);F('#142230',3,7,pw-6,ph-16);
    F(Math.floor(now/900)%2?'#27465e':'#2d5270',5,9,pw-10,ph-20);F('#3a3a3a',pw/2-6,ph-6,12,4)
  },
  desk(F,pw,ph){
    F('#4e3d2c',0,6,pw,ph-8);F('#6b543d',1,7,pw-2,ph-10);
    F('#e9e3cf',6,11,12,9);F('#cfc7ad',8,13,8,1);F('#cfc7ad',8,16,6,1);
    F('#3a3328',pw-12,8,3,10);F('#f0d77a',pw-15,7,9,4)
  },
  console(F,pw,ph,p,now){
    F('#3a3028',2,14,pw-4,ph-16);F('#57483a',4,16,pw-8,ph-20);
    F('#141814',9,9,22,8);F('#1d2620',10,10,20,6);F(Math.floor(now/1200)%2?'#5fd068':'#3f9e4a',27,11,2,2);
    F('#2a2f2b',12,24,9,5);F('#8a8f8a',14,25,2,2)
  },
  gamingchair(F){
    F('#1d1f24',9,6,22,10);F('#b8323a',11,7,18,7);F('#1d1f24',8,15,24,14);F('#b8323a',10,17,20,9);
    F('#2b2d33',18,29,4,6);F('#2b2d33',12,34,16,2)
  },
  radio(F,pw,ph){
    F('#4a3424',3,7,pw-6,ph-10);F('#765338',5,9,pw-10,ph-14);F('#242a2a',7,11,pw-14,ph-18);
    F('#b5a16b',9,13,pw-18,ph-22);F('#343b39',pw/2-5,ph-11,10,3);F(radioPlaying?'#8de0a0':'#d8c98c',pw-11,9,3,3)
  }
};
function drawBaseProps(now){
  for(const p of BASE_PROPS_RENDER_ORDER){
    const px=p.tx*tile,py=p.ty*tile,pw=p.tw*tile,ph=p.th*tile;
    if(px+pw<camX-48||py+ph<camY-48||px>camX+848||py>camY+568)continue;
    const k=p.kind;
    // Das fahrbare Kart steht nur in der Garage, wenn niemand faehrt und es nicht in Level 0 geparkt ist.
    if(k==='golfcart'){
      if(!(p.drivable&&(kartMode||parkedGolfKart)))drawGolfKartWorld(p.x*tile,p.y*tile,Math.PI/2,false,true);
      continue;
    }
    if(p.solid){
      const sx=k==='bed'&&!p.chest?pw-BED_LEN:0;
      ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(px+sx+2,py+ph-2,pw-sx-2,4)
    }
    const fn=PROP_DRAW[k];
    if(fn)fn((c,a,b,w,hh)=>{ctx.fillStyle=c;ctx.fillRect(px+a,py+b,w,hh)},pw,ph,p,now);
  }
}

/* SITZBAENKE & KLEINKRAM */
// Baenke von oben. a laeuft entlang der Bank, b quer dazu (0..40).
// back: Seite der Lehne (n/s/w/e), ohne back keine Lehne.
// Holzbank: Sitzlatten laengs, Stahlrahmen an den Enden. style 'cushion': gepolstert mit Rueckenkissen.
// Hantelbank: schmales Polster mit Langhantelablage am Ende.
function drawBench(F,pw,ph,p){
  const hz=pw>=ph,L=hz?pw:ph,R=(col,a,b,la,lb)=>hz?F(col,a,b,la,lb):F(col,b,a,lb,la);
  if(/Hantelbank/.test(p.name||'')){
    R('rgba(0,0,0,.18)',8,27,L-22,4);
    R('#55595e',8,25,3,4);R('#55595e',L-20,25,3,4);
    R('#2b2d30',6,15,L-22,10);R('#3d4044',6,15,L-22,2);R('#1f2023',6,24,L-22,1);
    R('#6b7075',L-13,7,4,5);R('#6b7075',L-13,28,4,5);
    R('#a9aeb3',L-12,3,2,34);R('#1e1f21',L-14,1,6,6);R('#1e1f21',L-14,33,6,6);R('#3a3c3f',L-14,1,6,1);
    return;
  }
  const lo=p.back==='n'||p.back==='w',hi=p.back==='s'||p.back==='e';
  const s0=lo?13:(hi?9:12),bk=lo?5:27;
  R('rgba(0,0,0,.18)',3,s0+16,L-4,4);
  if(p.style==='cushion'){
    R('#4a3524',2,s0-2,L-4,20);
    R('#8c4a3e',3,s0,L-6,15);R('#a45c4d',3,s0,L-6,2);R('#6e382f',3,s0+14,L-6,1);
    for(let x=40;x<L-4;x+=40)R('#6e382f',x-1,s0,2,15);
    for(let x=20;x<L-4;x+=40)R('#6e382f',x-1,s0+7,2,2);
    if(lo||hi){R('#4a3524',2,bk,L-4,8);R('#7a3f34',3,bk+1,L-6,6);R('#934c3f',3,bk+1,L-6,1);}
    return;
  }
  R('#3a3834',3,s0-1,3,18);R('#3a3834',L-6,s0-1,3,18);
  if(lo||hi){R('#3a3834',3,bk,3,8);R('#3a3834',L-6,bk,3,8);R('#7a5734',2,bk+2,L-4,4);R('#9a7448',2,bk+2,L-4,1);}
  for(let i=0;i<3;i++){
    const y=s0+i*5;
    R('#5a432c',2,y,L-4,5);R(i===1?'#94704a':'#a07a4c',2,y,L-4,4);R('#b48c5a',2,y,L-4,1);
  }
}
// Herumliegender Kram (Kleidung, Socken, Papier, Dosen, Pizzakarton, Hantel), je Feld fest aus hashTile gewaehlt.
function drawClutter(F,pw,ph,p){
  for(let ty=0;ty<p.th;ty++)for(let tx=0;tx<p.tw;tx++){
    const h=hashTile(p.tx+tx,p.ty+ty);
    for(let n=0;n<2;n++){
      const q=h>>>(n*11),x=tx*40+4+(q%22),y=ty*40+4+((q>>5)%22),kind=(q>>10)%6;
      if(kind===0){
        const c=['#a33f3f','#3f6aa3','#5a5a5a'][(q>>13)%3];
        F(c,x,y+2,12,9);F(c,x-3,y+2,3,4);F(c,x+12,y+2,3,4);F(shade(c,-25),x+4,y+2,4,1);
      }
      else if(kind===1){F('#e6e2d6',x,y,3,7);F('#e6e2d6',x,y+6,6,2);F('#e6e2d6',x+8,y+3,3,7);F('#e6e2d6',x+8,y+9,6,2);}
      else if(kind===2){
        F('#efeee6',x,y,10,13);F('#d8d6cb',x+3,y+2,10,13);F('#9a9a92',x+5,y+5,6,1);F('#9a9a92',x+5,y+8,6,1);
      }
      else if(kind===3){F('#c8453a',x,y,5,5);F('#e3e3e3',x+1,y+1,3,1);F('#3a7ec8',x+8,y+4,5,5);}
      else if(kind===4){F('#b58b55',x,y,15,15);F('#9a7445',x,y,15,2);F('#d8b06c',x+3,y+5,9,6);}
      else{F('#3a3d40',x,y+3,14,2);F('#25272a',x,y,3,8);F('#25272a',x+11,y,3,8);}
    }
  }
}

/* BIBLIOTHEK: MOEBEL */
const BOOK_COLS=['#a14f4a','#4f7a9a','#c8b062','#5c8a63','#8a6fa5'];
// Feste Zufallsfolge je Regal, damit die Buecher in jedem Bild gleich stehen.
function bookRng(p){
  let s=hashTile(p.tx*7+3,p.ty*13+1)|1;
  return n=>{s=(Math.imul(s,1103515245)+12345)>>>0;return (s>>>16)%n}
}
// Breites Regal von vorn mit zwei Faechern, schmales Regal an der Seitenwand von oben
// (face: offene Seite 'w' oder 'e').
// Buecher als schlichte Farbbloecke in Gruppen, passend zu den uebrigen Moebeln.
function drawBookcase(F,pw,ph,p){
  const R=bookRng(p);
  F('#3f372f',0,0,pw,ph);
  if(pw>=ph){
    const rh=Math.floor((ph-6)/2);
    for(let r=0;r<2;r++){const y0=3+r*(rh+1);F('#2a241e',3,y0,pw-6,rh);
      for(let x=4;x<pw-5;){
        const n=2+R(3),w=Math.min(n*5,pw-5-x),c=BOOK_COLS[R(BOOK_COLS.length)];
        const by=y0+2+R(2);
        F(c,x,by,w,y0+rh-by);
        for(let i=5;i<w;i+=5)F('rgba(0,0,0,.22)',x+i-1,by,1,y0+rh-by);
        x+=w+1+(R(5)===0?4:0);
      }
    }
  }else{
    const back=p.face==='e'?0:pw-6;F('#58503f',back,2,6,ph-4);
    for(let y=3;y<ph-4;){
      const n=2+R(3),t=Math.min(n*5,ph-4-y),c=BOOK_COLS[R(BOOK_COLS.length)];
      const bx=p.face==='e'?6:3,bl=pw-11-R(3);
      F(c,bx,y,bl,t);
      for(let i=5;i<t;i+=5)F('rgba(0,0,0,.22)',bx,y+i-1,bl,1);
      y+=t+1+(R(5)===0?4:0);
    }
  }
  for(let i=40;i<Math.max(pw,ph);i+=40)if(pw>=ph)F('#3f372f',i-1,2,2,ph-4);else F('#3f372f',2,i-1,pw-4,2);
}
// Lesetisch mit gruener Lederauflage, Bankerlampen und offenen Buechern.
function drawReadTable(F,pw,ph){
  F('#3a2516',0,3,pw,ph-4);F('#6e4a2e',1,2,pw-2,ph-6);F('#8a6640',2,3,pw-4,1);
  F('#34503a',5,7,pw-10,ph-16);F('#41604a',5,7,pw-10,1);
  const n=Math.max(1,Math.round(pw/80));
  for(let i=0;i<n;i++){const cx=Math.round(pw*(i+.5)/n),cy=Math.round(ph/2)-2;
    F('rgba(255,226,150,.18)',cx-14,cy-6,28,16);
    F('#f0e8d0',cx-22,cy+2,9,7);F('#e2d8bc',cx-14,cy+2,9,7);F('#9a8a6a',cx-14,cy+2,1,7);
    F('#a07a30',cx+8,cy+5,8,3);F('#c9a44a',cx+11,cy-1,2,6);
    F('#245a32',cx+5,cy-5,14,5);F('#3f8a4c',cx+6,cy-5,12,1);F('#ffe9a8',cx+7,cy,10,1);
  }
}
// Empfangspult aus Holz mit dem Bibliotheksbuch, Klingel und Buecherstapel.
function drawLibDesk(F,pw,ph){
  const top=Math.round(ph*.55);
  F('#3a2516',0,1,pw,ph-1);F('#8a6640',0,1,pw,top);F('#a07a4c',0,1,pw,2);F('#6e4a2e',0,top-1,pw,2);
  F('#4e3622',0,top+1,pw,ph-top-2);for(let x=4;x<pw-8;x+=18)F('#5e4329',x,top+4,14,ph-top-8);
  F('#f4edda',pw/2-10,5,20,12);F('#e7dec5',pw/2,5,10,12);F('#5c3828',pw/2-11,4,22,1);F('#7c6747',pw/2,5,1,12);
  F('#c9b48a',pw/2-7,8,6,1);F('#c9b48a',pw/2-7,11,5,1);F('#c9b48a',pw/2+3,8,5,1);
  F('#c9a44a',pw-14,8,7,4);F('#e8cc6a',pw-12,6,3,2);
  F('#2f5a7a',5,10,12,3);F('#8e2f35',6,7,11,3);F('#b0893a',5,4,12,3);
}
function drawCatalog(F,pw,ph){
  F('#3a2516',3,1,pw-6,ph-2);F('#6e4a2e',4,2,pw-8,ph-4);
  for(let r=0;r<5;r++)for(let c=0;c<3;c++){
    const x=6+c*10,y=4+r*7;
    F('#8a6640',x,y,8,5);F('#efe4c4',x+2,y+1,4,2);F('#c9a44a',x+3,y+3,2,1);
  }
}

/* BASIS: KANTINENSCHILD, BIBLIOTHEKSEINGANG & OELWECHSEL */
// Kantine: zur Essenszeit dampfen offene Toepfe und das Schild "WARMES ESSEN" leuchtet,
// sonst Deckel drauf und Schild aus.
function drawCanteenSign(now){
  const m=currentMeal(),x=35*tile,y=1*tile;
  for(const px of [x+50,x+73,x+96]){
    ctx.fillStyle='#4a5052';ctx.fillRect(px,y+2,21,11);ctx.fillStyle='#9aa4a6';ctx.fillRect(px+1,y+3,19,9);
    if(m){
      ctx.fillStyle=px===x+50?'#c8763a':(px===x+73?'#e2c25a':'#7a9a4a');ctx.fillRect(px+3,y+5,15,6);
      ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(px+4,y+5,6,1);
      for(let i=0;i<5;i++){const ph=((now/1700)+i/5+px*.013)%1,sx=px+10+Math.sin(now/500+i*2+px)*4*ph,sy=y+4-ph*34;
        ctx.fillStyle='rgba(240,240,235,'+(0.42*(1-ph)).toFixed(3)+')';
        ctx.beginPath();ctx.arc(sx,sy,3+ph*6,0,Math.PI*2);ctx.fill();}
    }
    else{ctx.fillStyle='#b8c0c2';ctx.fillRect(px+2,y+4,17,7);ctx.fillStyle='#6a7274';ctx.fillRect(px+8,y+3,4,2);}
  }
  const bx=x+8,by=9;
  if(m){ctx.fillStyle='rgba(255,190,90,.22)';ctx.fillRect(bx-8,by-4,120,44);}
  ctx.fillStyle='#2a2a2a';ctx.fillRect(bx,by,104,22);ctx.fillStyle=m?'#ffd27a':'#5a5446';ctx.fillRect(bx+2,by+2,100,18);
  ctx.textAlign='center';ctx.font='bold 10px system-ui';ctx.fillStyle=m?'#7a2a10':'#3a362c';
  ctx.fillText(m?'WARMES ESSEN':'K\u00dcCHE ZU',bx+52,by+15);ctx.textAlign='left';
}
// Schriftzug auf der Eingangsmatte.
function drawLibraryEntrance(){
  ctx.fillStyle='#e8cf8a';ctx.font='bold 9px system-ui';ctx.textAlign='center';
  ctx.fillText('BIBLIOTHEK',50.5*tile,14.5*tile+3);ctx.textAlign='left';
}
function drawRobertOilChange(now){
  if(robertOilChangeEventTimer<=0)return;
  const x=50.4*tile,y=22.1*tile;
  ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(x+1,y+18,44,5);
  ctx.fillStyle='#30383a';ctx.fillRect(x,y+10,46,9);ctx.fillStyle='#59666a';ctx.fillRect(x+3,y+11,40,5);
  ctx.fillStyle='#171b1c';ctx.fillRect(x+8,y+12,29,3);
  ctx.fillStyle='#d29a37';ctx.fillRect(x+51,y+1,13,19);ctx.fillStyle='#edc45b';ctx.fillRect(x+54,y-3,7,5);
  ctx.fillStyle='#4a3420';ctx.fillRect(x+54,y+7,7,8);
  ctx.fillStyle='#aab4b1';ctx.fillRect(x+27,y+1,22,3);ctx.fillRect(x+36,y-4,4,12);
  const drip=(Math.sin(now/170)+1)*2;ctx.fillStyle='#1b1b16';ctx.fillRect(x+19,y+5+drip,3,4);
  ctx.fillStyle='#f2d18a';ctx.font='bold 10px system-ui';
  ctx.fillText('\u00d6LWECHSEL \u00b7 '+Math.ceil(robertOilChangeEventTimer)+'s',x-8,y+38);
}

/* BASIS: SZENE */
function drawBaseDecor(now){
  // Raeume und Tueren ausserhalb des Bilds bleiben ungezeichnet.
  const roomInView=r=>!((r.x+r.w)*tile<camX||(r.y+r.h)*tile<camY||r.x*tile>camX+VIEW_W||r.y*tile>camY+VIEW_H);
  rooms.forEach(r=>{
    if(!roomInView(r))return;
    ctx.fillStyle=r.color;ctx.globalAlpha=.10;ctx.fillRect(r.x*tile,r.y*tile,r.w*tile,r.h*tile);ctx.globalAlpha=1;
  });
  ctx.fillStyle='#596f59';ctx.fillRect(9*tile,0,2*tile,7);
  ctx.fillStyle='#d4d6b7';ctx.font='11px system-ui';ctx.fillText('M.E.G. BASIS \u00b7 NORDTOR',10,18);
  drawBaseProps(now);
  drawLibraryEntrance();
  drawCanteenSign(now);
  drawRobertOilChange(now);
  doors.forEach(d=>{
    if((d.x+2)*tile<camX||(d.y+2)*tile<camY||(d.x-1)*tile>camX+VIEW_W||(d.y-1)*tile>camY+VIEW_H)return;
    drawDoor(d);
  });
  // Raumnamen ueber den Moebeln, mit hellem Rand fuer dunkle Moebel.
  ctx.font='10px system-ui';ctx.lineWidth=3;ctx.lineJoin='round';
  ctx.strokeStyle='rgba(225,222,200,.7)';ctx.fillStyle='rgba(30,35,25,.8)';
  rooms.forEach(r=>{
    if(!r.label||!roomInView(r))return;
    ctx.strokeText(r.name,r.x*tile+6,r.y*tile+14);ctx.fillText(r.name,r.x*tile+6,r.y*tile+14);
  });
  ctx.lineWidth=1;
}

/* KACHELN DER HINTERRAEUME */
const FUN_WALL_COLS=['#49364f','#55405b','#40334b'],
  FUN_FLOOR_COLS=['#d9b7d5','#c6d6a5','#f0c77e','#9ec9d4','#e7c2a8','#b9b4e0'];
// Eine Kachel der Hinterraeume (Boden, Wand, Wasser oder Unerkundetes) auf den Kontext k, in Spielkoordinaten.
function drawZoneTile(k,g,x,y){
  const fog=SIMPLE_FOG_RGB[worldZone];
  if(fog&&!exploredSetOf(worldZone).has(x+','+y)){
    k.fillStyle='rgb('+fog+')';k.fillRect(x*tile,y*tile,tile,tile);return;
  }
  const isWall=g.rows[y][x]==='#';
  if(worldZone==='poolrooms'){
    const depth=poolDepth[y]?poolDepth[y][x]:0;
    if(isWall){
      if(!drawTextureTile(TEXTURES.tile,x,y,1,'rgba(37,83,91,.42)',k)){
        k.fillStyle='#8fb3ba';k.fillRect(x*tile,y*tile,tile,tile);
      }
      k.fillStyle='rgba(36,76,83,.35)';k.fillRect(x*tile,y*tile,40,7);
      k.fillStyle='rgba(20,55,63,.32)';k.fillRect(x*tile,y*tile+34,40,6);
      const wh=hashTile(x,y);
      if(wh%4===0){
        k.fillStyle='rgba(229,250,250,.16)';k.fillRect(x*tile+7+(wh%17),y*tile+13,9,2);
        k.fillStyle='rgba(36,76,83,.16)';k.fillRect(x*tile+25,y*tile+23,5,3);
      }
    }else if(depth===0){
      if(!drawTextureTile(TEXTURES.tile,x,y,1,null,k)){
        k.fillStyle='#d6ecee';k.fillRect(x*tile,y*tile,tile,tile);
        k.strokeStyle='#9ac3c9';k.strokeRect(x*tile+2,y*tile+2,36,36);
      }
      if(hashTile(x,y)%9===0){k.fillStyle='rgba(255,255,255,.18)';k.fillRect(x*tile+4,y*tile+4,9,2);}
    }else{
      if(!drawTextureTile(TEXTURES.water,x,y,depth===2?.92:.72,depth===2?'rgba(0,64,86,.20)':'rgba(30,126,143,.12)',k)){
        k.fillStyle=depth===2?'#168ca5':'#4ac2d6';k.fillRect(x*tile,y*tile,tile,tile);
      }
      // Die bewegten Reflexe darueber zeichnet drawPoolCaustics.
    }
  }else if(worldZone==='fun'){
    const fx=x*tile,fy=y*tile,h=hashTile(x,y);
    if(isWall){
      k.fillStyle=FUN_WALL_COLS[h%FUN_WALL_COLS.length];k.fillRect(fx,fy,tile,tile);
      k.fillStyle='rgba(255,255,255,.10)';k.fillRect(fx,fy,40,5);
      k.fillStyle='rgba(22,14,29,.20)';k.fillRect(fx+4,fy+26,30,4);
    }
    else{
      k.fillStyle=FUN_FLOOR_COLS[(Math.floor(x/2)+Math.floor(y/2)+h%3)%FUN_FLOOR_COLS.length];k.fillRect(fx,fy,40,40);
      k.fillStyle='rgba(255,255,255,.22)';k.fillRect(fx+8+(h%15),fy+7,5,3);
      if(h%3===0){k.fillStyle='rgba(76,45,75,.12)';k.fillRect(fx+24,fy+23,7,3);}
    }
  }else{
    // Level 0
    const h=hashTile(x,y),tx=x*tile,ty=y*tile;
    if(isWall){
      if(!drawTextureTile(TEXTURES.wallpaper,x,y,1,'rgba(74,57,20,.22)',k)){k.fillStyle='#6d653c';k.fillRect(tx,ty,tile,tile);}
      k.fillStyle='rgba(68,49,16,.22)';k.fillRect(tx,ty+34,40,6);
      k.fillStyle='rgba(255,246,174,.13)';k.fillRect(tx,ty,40,3);
    }else{
      if(!drawTextureTile(TEXTURES.carpet,x,y,1,'rgba(81,61,16,.12)',k)){k.fillStyle='#c6b56f';k.fillRect(tx,ty,tile,tile);}
      if(h%11===0){k.fillStyle='rgba(66,48,21,.13)';k.fillRect(tx+(h%24),ty+((h>>>5)%25),9,7);}
      if(h%17===0){k.fillStyle='rgba(235,214,135,.18)';k.fillRect(tx+5,ty+6,13,2);}
    }
    drawLevel0Detail(x,y,isWall,k);
    // Deterministische Pixelakzente fuer mehr Materialtiefe ohne zusaetzliche Laufzeit-Texturen.
    if(isWall&&h%5===0){
      k.fillStyle='rgba(231,207,129,.16)';k.fillRect(tx+5+(h%19),ty+7,7,2);
      k.fillStyle='rgba(35,29,17,.16)';k.fillRect(tx+27,ty+22+(h%8),5,3);
    }
    else if(!isWall&&h%4===0){
      k.fillStyle='rgba(82,61,24,.10)';k.fillRect(tx+5+(h%21),ty+12+(h%13),3,2);
      k.fillStyle='rgba(255,235,166,.18)';k.fillRect(tx+26,ty+29,5,2);
    }
  }
}
function drawLevel0Detail(x,y,isWall,k=ctx){
  const h=hashTile(x+7,y+3),px=x*tile,py=y*tile;
  if(isWall){
    if(h%19===0){
      // Steckdosen nur an der Wandkante zum Gang: unten ueber der Fussleiste oder seitlich am Gang.
      const open=(xx,yy)=>!!MAP0[yy]&&MAP0[yy][xx]!==undefined&&MAP0[yy][xx]!=='#';
      k.fillStyle='#e8e2c4';
      if(open(x,y+1)){
        k.fillRect(px+16,py+27,8,6);k.fillStyle='#7a7250';k.fillRect(px+18,py+29,1,2);k.fillRect(px+21,py+29,1,2);
      }
      else if(open(x+1,y)||open(x-1,y)){
        const sx=open(x+1,y)?px+33:px+1;
        k.fillRect(sx,py+16,6,8);k.fillStyle='#7a7250';k.fillRect(sx+2,py+18,2,1);k.fillRect(sx+2,py+21,2,1);
      }
    }
    else if(h%23===0){
      k.fillStyle='#5f5838';k.fillRect(px+10,py+6,20,8);
      k.fillStyle='#3f3a24';for(let i=0;i<4;i++)k.fillRect(px+11,py+7+i*2,18,1);
    }
  }else if(h%29===0){
    k.fillStyle='rgba(60,70,50,.17)';k.beginPath();k.ellipse(px+20,py+22,13,7,0,0,Math.PI*2);k.fill();
  }else if(h%37===3){
    k.fillStyle='rgba(150,170,175,.22)';k.fillRect(px+6,py+29,14,3);
    k.fillStyle='rgba(255,255,240,.18)';k.fillRect(px+8,py+29,4,1);
  }
}

/* GESPEICHERTE KACHELEBENE DER HINTERRAEUME */
// Boden, Waende, Zonentoenung und Fallgruben aendern sich nur, wenn ein Feld entdeckt wird.
// Sie liegen in einer Ebene in Bildschirmaufloesung, etwas groesser als das Bild, und werden je Bild 1:1 kopiert.
// Neu gezeichnet wird nur eine Kachel, deren Zustand sich geaendert hat; beim Scrollen wird der Inhalt verschoben.
const ZT_MARGIN=2,ZT_W=Math.ceil(VIEW_W/tile)+1+2*ZT_MARGIN,ZT_H=Math.ceil(VIEW_H/tile)+1+2*ZT_MARGIN;
let ztCanvas=null,ztCtx=null,ztSpare=null,ztSpareCtx=null,ztState=new Int8Array(ZT_W*ZT_H);
let ztX=0,ztY=0,ztKey='',ztRows=null,ztDepth=null,ztPits=null,ztSet=null,ztSize=-1,
  ztVX=NaN,ztVY=NaN,ztVX1=NaN,ztVY1=NaN;
function ztMakeCanvas(){
  const cv=document.createElement('canvas');
  cv.width=ZT_W*tile*RENDER_SCALE;cv.height=ZT_H*tile*RENDER_SCALE;
  return cv;
}
function ztTexturesReady(){
  let m=0,i=0;
  for(const n in TEXTURES){const im=TEXTURES[n];if(im.complete&&im.naturalWidth)m|=1<<i;i++;}
  return m;
}
// Teil eines Rechtecks, der in der Kachel (tx,ty) liegt, mit Deckkraft a fuellen.
function ztFillPart(k,col,a,rx,ry,rw,rh,tx,ty){
  const x0=Math.max(rx,tx),y0=Math.max(ry,ty),x1=Math.min(rx+rw,tx+tile),y1=Math.min(ry+rh,ty+tile);
  if(x1<=x0||y1<=y0)return;
  k.globalAlpha=a;k.fillStyle=col;k.fillRect(x0,y0,x1-x0,y1-y0);k.globalAlpha=1;
}
// Eine Kachel neu: leeren, dann Kachel, Zonentoenung und Fallgrube, in derselben Reihenfolge wie im ganzen Bild.
function ztDrawTile(g,x,y,want){
  const k=ztCtx;
  k.setTransform(RENDER_SCALE,0,0,RENDER_SCALE,-ztX*tile*RENDER_SCALE,-ztY*tile*RENDER_SCALE);
  k.clearRect(x*tile,y*tile,tile,tile);
  ztState[(y-ztY)*ZT_W+(x-ztX)]=want;
  if(x<0||y<0||x>=g.w||y>=g.h)return;
  k.globalAlpha=1;k.lineWidth=1;
  drawZoneTile(k,g,x,y);
  // Zonentoenung und Fallgruben nur auf Erkundetem: sonst verraten sie Lage und Form der Zonen.
  if(worldZone!=='level0'||want!==2)return;
  const tx=x*tile,ty=y*tile;
  for(const z of level0Zones){
    const zx=z.x0*tile,zy=z.y0*tile,zw=(z.x1-z.x0+1)*tile,zh=(z.y1-z.y0+1)*tile;
    ztFillPart(k,z.tone,.24,zx,zy,zw,zh,tx,ty);
    ztFillPart(k,z.carpet,.18,zx+.4*tile,zy+.4*tile,Math.max(tile,zw-.8*tile),Math.max(tile,zh-.8*tile),tx,ty);
  }
  for(const p of pitfalls){
    if(p.x!==x||p.y!==y)continue;
    k.fillStyle='#1b1912';k.fillRect(tx+2,ty+2,36,36);
    k.fillStyle='#060706';k.fillRect(tx+5,ty+5,30,30);
    k.strokeStyle='#544926';k.lineWidth=1.5;k.strokeRect(tx+4,ty+4,32,32);k.lineWidth=1;
  }
}
function drawZoneTileLayer(g,cxr,cyr){
  const set=exploredSetOf(worldZone);
  if(!ztCanvas){
    ztCanvas=ztMakeCanvas();ztCtx=ztCanvas.getContext('2d');
    ztSpare=ztMakeCanvas();ztSpareCtx=ztSpare.getContext('2d');
  }
  const key=worldZone+'|'+ztTexturesReady()+'|'+poolShiftCount+'|'+pitfalls.length;
  const vx0=Math.floor(cxr/tile),vy0=Math.floor(cyr/tile),vx1=Math.floor((cxr+799)/tile),vy1=Math.floor((cyr+519)/tile);
  // Auch rechts und unten kann eine Kachelreihe neu ins Bild kommen, ohne dass sich die linke oder obere aendert.
  let scan=vx0!==ztVX||vy0!==ztVY||vx1!==ztVX1||vy1!==ztVY1||set!==ztSet||set.size!==ztSize;
  if(key!==ztKey||g.rows!==ztRows||poolDepth!==ztDepth||pitfalls!==ztPits){
    ztKey=key;ztRows=g.rows;ztDepth=poolDepth;ztPits=pitfalls;
    ztX=vx0-ZT_MARGIN;ztY=vy0-ZT_MARGIN;ztState.fill(0);scan=true;
    ztCtx.setTransform(1,0,0,1,0,0);ztCtx.clearRect(0,0,ztCanvas.width,ztCanvas.height);
  }else if(vx0<ztX||vy0<ztY||vx1>=ztX+ZT_W||vy1>=ztY+ZT_H){
    // Ausschnitt verschieben: Inhalt und Zustaende kopieren, nur neue Kacheln zeichnen.
    const nx=vx0-ZT_MARGIN,ny=vy0-ZT_MARGIN,dx=nx-ztX,dy=ny-ztY,s=tile*RENDER_SCALE;
    ztSpareCtx.setTransform(1,0,0,1,0,0);ztSpareCtx.clearRect(0,0,ztSpare.width,ztSpare.height);
    ztSpareCtx.drawImage(ztCanvas,-dx*s,-dy*s);
    const st=new Int8Array(ZT_W*ZT_H);
    for(let j=0;j<ZT_H;j++)for(let i=0;i<ZT_W;i++){
      const oi=i+dx,oj=j+dy;
      if(oi>=0&&oj>=0&&oi<ZT_W&&oj<ZT_H)st[j*ZT_W+i]=ztState[oj*ZT_W+oi];
    }
    ztState=st;
    const t=ztCanvas;ztCanvas=ztSpare;ztSpare=t;const tc=ztCtx;ztCtx=ztSpareCtx;ztSpareCtx=tc;
    ztX=nx;ztY=ny;scan=true;
  }
  if(scan){
    ztSet=set;ztSize=set.size;ztVX=vx0;ztVY=vy0;ztVX1=vx1;ztVY1=vy1;
    for(let y=vy0;y<=vy1;y++)for(let x=vx0;x<=vx1;x++){
      const want=set.has(x+','+y)?2:1;
      if(ztState[(y-ztY)*ZT_W+(x-ztX)]!==want)ztDrawTile(g,x,y,want);
    }
  }
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(ztCanvas,(cxr-ztX*tile)*RENDER_SCALE,(cyr-ztY*tile)*RENDER_SCALE,VIEW_W*RENDER_SCALE,VIEW_H*RENDER_SCALE,
    cxr,cyr,VIEW_W,VIEW_H);
  ctx.imageSmoothingEnabled=true;
}

/* LEVEL 0: TUEREN & MOEBEL DER DUNKLEN RAEUME */
// Tueren zu dunklen Raeumen: Zarge und Tuerblatt. Das Blatt haengt an einer Zarge und schwingt in den dunklen Raum.
function drawLevel0Doors(){
  const vr=visibleTileRange(W0,H0);
  for(let y=vr.y0;y<vr.y1;y++){
    const row=MAP0[y];
    if(row.indexOf('D')<0)continue;
    for(let x=vr.x0;x<vr.x1;x++){
      if(row[x]!=='D'||!exploredTiles.has(x+','+y))continue;
      // ns: Tuer in einer waagrechten Wand, der Weg fuehrt von Nord nach Sued hindurch.
      const X=x*tile,Y=y*tile,ns=row[x-1]==='#'&&row[x+1]==='#',e=ease(level0DoorState(x,y).t);
      ctx.fillStyle='#4f3f22';
      if(ns){ctx.fillRect(X,Y+10,5,20);ctx.fillRect(X+35,Y+10,5,20);}
      else{ctx.fillRect(X+10,Y,20,5);ctx.fillRect(X+10,Y+35,20,5);}
      // Geschlossen zeigt das Blatt quer durch den Durchgang, offen liegt es an der Raumseite der Zarge.
      const roomFirst=ns?darkKindAt(x,y-1)===2:darkKindAt(x-1,y)===2;
      ctx.save();
      if(ns){ctx.translate(X+5,Y+20);ctx.rotate((roomFirst?-1:1)*e*Math.PI/2);}
      else{ctx.translate(X+20,Y+5);ctx.rotate(Math.PI/2+(roomFirst?1:-1)*e*Math.PI/2);}
      ctx.fillStyle='#9a8250';ctx.fillRect(0,-4,30,8);
      ctx.fillStyle='#e0c97e';ctx.fillRect(22,-1,3,2);
      ctx.restore();
    }
  }
}
// Verzerrte Moebel in dunklen Raeumen (level0Furniture aus world.js), von oben, Mitte jedes Stuecks im Ursprung.
const FURN_DRAW=(()=>{
  let k=ctx;
  const box=(c,x,y,w,h)=>{k.fillStyle=c;k.fillRect(x,y,w,h);};
  const shadow=(w,h,d)=>box('rgba(0,0,0,'+(0.22+d*0.06)+')',-w/2+d*3,-h/2+d*4,w,h);
  const STAR=[0,1,2,3,4].map(i=>{const a=i*Math.PI*2/5-Math.PI/2;return [Math.cos(a)*14,Math.sin(a)*14];});
  function officeChair(up){
    if(up){box('#46494e',-11,-11,22,22);box('#5b5f65',-9,-9,18,18);}
    k.strokeStyle='#202226';k.lineWidth=3;k.beginPath();for(const [x,y] of STAR){k.moveTo(0,0);k.lineTo(x,y);}k.stroke();
    k.fillStyle='#15161a';for(const [x,y] of STAR){k.beginPath();k.arc(x,y,2.5,0,Math.PI*2);k.fill();}
    if(!up){
      box('#2d3036',-10,-8,20,18);box('#3d4148',-8,-6,16,13);box('#24262b',-11,-13,22,6);box('#3a3e44',-9,-12,18,2);
    }
  }
  function chair(){box('#5a4129',-11,-11,22,22);box('#7a5b3a',-9,-9,18,16);box('#4a3320',-9,-14,18,4);}
  function chairUp(){
    box('#4a3320',-11,-11,22,22);box('#5a4129',-9,-9,18,18);
    box('#3d2c1c',-11,-11,4,4);box('#3d2c1c',7,-11,4,4);box('#3d2c1c',-11,7,4,4);box('#3d2c1c',7,7,4,4);
  }
  function table(w,h,n){
    box('#5a432c',-w/2,-h/2+2,w,h-2);box('#8a6b48',-w/2+1,-h/2,w-2,h-4);box('#9c7c56',-w/2+3,-h/2+2,w-6,2);
    for(let i=0;i<n;i++)box('#3d2c1c',-w/2+2+i*(w-8)/(n-1),h/2-3,4,4);}
  function sofa(w,c){
    const lo=shade(c,-34),hi=shade(c,18);
    box(lo,-w/2,-16,w,32);box(c,-w/2+4,-6,w-8,18);box(hi,-w/2+4,-6,w-8,2);box(shade(c,-12),-w/2+4,-14,w-8,8);
    for(let x=-w/2+40;x<w/2-4;x+=40)box(lo,x-1,-6,2,18);}
  function lampDown(){
    box('#3a3934',-18,-1.5,30,3);
    k.fillStyle='#cdbf94';k.beginPath();k.moveTo(12,-9);k.lineTo(22,-12);k.lineTo(22,12);k.lineTo(12,9);k.fill();
    k.fillStyle='#2b2a26';k.beginPath();k.arc(-18,0,6,0,Math.PI*2);k.fill();}
  function cabinet(){
    box('#5f666b',-12,-16,24,32);box('#7b848a',-10,-14,20,28);
    for(let i=0;i<3;i++){box('#5f666b',-10,-14+i*10,20,1);box('#c9cfd2',-3,-10+i*10,6,2);}
  }
  function shelf(){
    box('#3f372f',-14,-30,28,60);box('#58503f',-12,-28,24,56);
    for(let i=0;i<7;i++)box(BOOK_COLS[i%5],-9,-26+i*8,18,6);
  }
  // Halb im Teppich versunken: der untere Teil verblasst in Bodenfarbe, ein dunkler Rand zeigt die Einsinkstelle.
  // Das Verblassen geschieht auf einem eigenen Sprite, damit nur der Stuhl und nicht der Boden darunter getoent wird.
  const sunkCache={};
  function sunk(fn,depth){
    const key=depth.toFixed(2);let cv=sunkCache[key];
    if(!cv){
      const S=RENDER_SCALE,keep=k;cv=document.createElement('canvas');cv.width=cv.height=60*S;
      const g=cv.getContext('2d');g.scale(S,S);g.translate(30,30);k=g;try{fn();}finally{k=keep;}
      g.globalCompositeOperation='source-atop';const gr=g.createLinearGradient(0,-6,0,14);
      gr.addColorStop(0,'rgba(120,104,52,0)');gr.addColorStop(1,'rgba(120,104,52,'+depth+')');
      g.fillStyle=gr;g.fillRect(-30,-30,60,60);
      sunkCache[key]=cv;
    }
    k.drawImage(cv,-30,-30,60,60);
    k.strokeStyle='rgba(60,50,20,.55)';k.lineWidth=2;k.beginPath();k.ellipse(0,8,14,4,0,0,Math.PI*2);k.stroke();
  }
  const at=(x,y,rot,s,fn,skx,sy)=>{
    k.save();k.translate(x,y);if(rot)k.rotate(rot);if(skx)k.transform(1,0,skx,1,0,0);k.scale(s,sy||s);
    fn();k.restore();
  };
  const one={chair,chairUp,officeUp:()=>officeChair(true)};
  return function(p){
    const cx=p.x*tile+20+p.ox,cy=p.y*tile+20+p.oy;
    if(p.kind==='sofaLong'){
      const L=p.len*tile+10,hz=p.dir==='h',mx=hz?p.x*tile+p.len*tile/2:p.x*tile+20+p.side*4,
        my=hz?p.y*tile+20+p.side*4:p.y*tile+p.len*tile/2;
      at(mx,my,hz?(p.side<0?0:Math.PI):(p.side<0?-Math.PI/2:Math.PI/2),1,()=>{shadow(L,32,0);sofa(L,'#9b8a5e');});return;
    }
    if(p.kind==='table')at(cx,cy,p.rot,1,()=>{shadow(44,34,0);table(44,34,2);});
    else if(p.kind==='tableSkew')at(cx,cy,p.rot*0.3,1,()=>{shadow(40,32,0);table(40,32,6);},p.skew);
    else if(p.kind==='cabinetSide')at(cx,cy,p.rot,1,()=>{shadow(24,32,1);cabinet();});
    else if(p.kind==='lampDown')at(cx,cy,p.rot,1,lampDown);
    else if(p.kind==='chairSunk')at(cx,cy,p.rot,1,()=>sunk(chair,p.depth));
    else if(p.kind==='shelfLean')at(p.x*tile+20+p.wall*6,cy,0,1,()=>{shadow(28,60,1);shelf();},p.skew*0.7,0.62);
    else if(one[p.kind])at(cx,cy,p.rot,1,()=>{shadow(22,22,0);one[p.kind]();});
    if(p.top&&one[p.top])at(cx+p.tox,cy+p.toy,p.topRot,1.12,()=>{shadow(22,22,2);one[p.top]();});
  };
})();
// Moebel sind Gegenstaende: sichtbar nur, solange ihr Feld im Blick ist (seenAlpha), nicht als Erinnerung an den Raum.
function drawLevel0Furniture(){
  // level0Furniture entsteht zusammen mit der Dunkelkarte.
  level0DarkMap();
  const vr=visibleTileRange(W0,H0);
  for(const p of level0Furniture){
    if(p.y<vr.y0-2||p.y>vr.y1+1||p.x<vr.x0-6||p.x>vr.x1+1)continue;
    let a=0;
    for(let i=0;i<(p.len||1);i++)a=Math.max(a,p.dir==='v'?seenAlpha(p.x+.5,p.y+i+.5):seenAlpha(p.x+i+.5,p.y+.5));
    if(a<0.01)continue;
    ctx.globalAlpha=a;FURN_DRAW(p);ctx.globalAlpha=1;
  }
}

/* LEVEL 0: DECKENLAMPEN */
// Ein vorgezeichnetes Lampen-Sprite; das Flackern steuert nur globalAlpha (f/1.2 bleibt unter 1).
const level0LightSprite=(()=>{
  const cv=document.createElement('canvas');cv.width=cv.height=164*RENDER_SCALE;
  const g=cv.getContext('2d');g.scale(RENDER_SCALE,RENDER_SCALE);
  const rad=g.createRadialGradient(82,82,4,82,82,82);
  rad.addColorStop(0,'rgba(255,244,185,.264)');rad.addColorStop(1,'rgba(255,244,185,0)');
  g.fillStyle=rad;g.beginPath();g.arc(82,82,82,0,Math.PI*2);g.fill();
  g.fillStyle='rgba(250,245,210,.696)';g.fillRect(73,65,18,4);
  return cv;
})();
const LEVEL0_LAMPS=[[6,3],[14,3],[10,9],[23,4],[32,8],[43,15],[53,16],[49,29],[58,34]];
function drawLevel0Lamps(now){
  LEVEL0_LAMPS.forEach(([lx,ly],idx)=>{
    if(isDarkTile(lx,ly))return;
    const px=lx*tile+20,py=ly*tile+20;
    if(px<camX-90||py<camY-90||px>camX+890||py>camY+610)return;
    if(!hdGraphicsEnabled){ctx.fillStyle='rgba(250,245,210,.58)';ctx.fillRect(px-9,py-17,18,4);return;}
    const baseF=.92+Math.sin(now/620+idx*2.1)*.06,extraF=flickerBoost>0?Math.sin(now/55+idx)*.18:0,
      f=Math.max(.4,baseF+extraF);
    ctx.globalAlpha=f/1.2;ctx.imageSmoothingEnabled=false;
    ctx.drawImage(level0LightSprite,px-82,py-82,164,164);ctx.imageSmoothingEnabled=true;
  });
  ctx.globalAlpha=1;
}

/* NEONROEHREN-FLACKERN (NUR DARSTELLUNG) */
// Selten setzt eine Roehre kurz aus: in der Nordtor-Schleuse am Tor und in Ecken von Level 0.
// Reiner Bildeffekt mit Math.random und Bildzeit, er beruehrt den Spielzustand nicht.
const neonFlicker={zone:'',next:0,until:0,toggle:0,on:true,x:0,y:0};
const neonDarkSprite=(()=>{
  const cv=document.createElement('canvas');cv.width=cv.height=150*RENDER_SCALE;
  const g=cv.getContext('2d');g.scale(RENDER_SCALE,RENDER_SCALE);
  const rad=g.createRadialGradient(75,75,6,75,75,75);
  rad.addColorStop(0,'rgba(12,10,4,.5)');rad.addColorStop(.55,'rgba(12,10,4,.26)');rad.addColorStop(1,'rgba(12,10,4,0)');
  g.fillStyle=rad;g.fillRect(0,0,150,150);
  return cv;
})();
function pickLevel0NeonCorner(){
  const x0=Math.floor(camX/tile),y0=Math.floor(camY/tile),found=[];
  for(let y=y0+1;y<y0+12;y++)for(let x=x0+1;x<x0+19;x++){
    if(isTileBlocked(x,y,'level0')||isDarkTile(x,y))continue;
    const l=isTileBlocked(x-1,y,'level0'),r=isTileBlocked(x+1,y,'level0'),
      u=isTileBlocked(x,y-1,'level0'),d=isTileBlocked(x,y+1,'level0');
    if((l||r)&&(u||d))found.push({x,y,l,u});
  }
  if(!found.length)return null;
  const c=found[Math.floor(Math.random()*found.length)];
  return {x:(c.x+(c.l?0.15:0.85))*tile,y:(c.y+(c.u?0.15:0.85))*tile};
}
function drawNeonFlicker(now){
  const f=neonFlicker,zone=worldZone;
  if(zone!=='base'&&zone!=='level0'){f.zone='';return;}
  const sx=9*tile,sy=1*tile,sw=4*tile,sh=5*tile;
  const inSchleuse=zone==='base'&&!(sx+sw<camX||sy+sh<camY||sx>camX+VIEW_W||sy>camY+VIEW_H);
  if(f.zone!==zone){f.zone=zone;f.until=0;f.on=true;f.next=now+20000+Math.random()*40000;}
  if(inSchleuse){
    ctx.fillStyle='rgba(205,235,240,.85)';ctx.fillRect(sx+tile+4,sy+3,tile*2-8,4);
    if(f.on){ctx.fillStyle='rgba(205,235,240,.10)';ctx.fillRect(sx,sy,sw,tile*2);}
  }
  if(now>=f.until&&now>=f.next){
    f.next=now+45000+Math.random()*75000;
    if(zone==='base'){if(!inSchleuse)return;f.x=sx+sw/2;f.y=sy+tile;}
    else{const c=pickLevel0NeonCorner();if(!c)return;f.x=c.x;f.y=c.y;}
    f.until=now+400+Math.random()*1200;f.toggle=now;f.on=true;
    playSfx('neon');
  }
  if(now>=f.until){f.on=true;return;}
  if(now>=f.toggle){f.on=!f.on;f.toggle=now+(f.on?30+Math.random()*120:40+Math.random()*180);}
  if(zone==='base'){
    if(!inSchleuse)return;
    if(!f.on){
      ctx.fillStyle='rgba(14,16,20,.42)';ctx.fillRect(sx,sy,sw,sh);
      ctx.fillStyle='rgba(60,70,72,.9)';ctx.fillRect(sx+tile+4,sy+3,tile*2-8,4);
    }
    return;
  }
  if(f.x<camX-120||f.y<camY-120||f.x>camX+920||f.y>camY+640)return;
  ctx.imageSmoothingEnabled=false;
  if(f.on){ctx.globalAlpha=.5;ctx.drawImage(level0LightSprite,f.x-82,f.y-82,164,164);}
  else ctx.drawImage(neonDarkSprite,f.x-75,f.y-75,150,150);
  ctx.globalAlpha=1;ctx.imageSmoothingEnabled=true;
}

/* LEVEL 0: WEICHE DUNKELHEIT */
// Dunkelheit ueber der Welt (darkAreas aus world.js). Jede Dunkelzone wird einmal als weichgezeichnetes Sprite in
// Bildaufloesung vorbereitet und 1:1 kopiert. Der Weichzeichner kommt vom Schatten der Feldflaechen
// ausserhalb des Sprites (shadowBlur laeuft in jedem Browser). Dunkle Raeume bekommen eine harte Kante, Feld fuer Feld.
const SOFT_DARK_FEATHER=32,DARK_FILL='rgba(0,0,0,.62)';
let softDarkSprites=[],softDarkKey=null;
function makeSoftDarkSprite(a,w){
  const F=SOFT_DARK_FEATHER,S=RENDER_SCALE,bw=(a.x1-a.x0+1)*tile+F*2,bh=(a.y1-a.y0+1)*tile+F*2,
    cv=document.createElement('canvas');
  cv.width=bw*S;cv.height=bh*S;
  const g=cv.getContext('2d');
  // Schattenunschaerfe und -versatz gelten in Bildpunkten, nicht in Spielkoordinaten.
  g.shadowColor=DARK_FILL;g.shadowBlur=F*S;g.shadowOffsetX=cv.width;
  g.fillStyle='#000';g.beginPath();
  for(const i of a.tiles){const x=i%w,y=(i-x)/w;g.rect((F+(x-a.x0)*tile)*S-cv.width,(F+(y-a.y0)*tile)*S,tile*S,tile*S);}
  g.fill();
  return {cv,x:a.x0*tile-F,y:a.y0*tile-F,w:bw,h:bh};
}
function drawSoftDarkZones(){
  const m=level0DarkMap(),w=MAP0[0].length,h=MAP0.length;
  if(softDarkKey!==m){softDarkKey=m;softDarkSprites=darkAreas.filter(a=>a.kind===1).map(a=>makeSoftDarkSprite(a,w));}
  ctx.imageSmoothingEnabled=false;
  for(const s of softDarkSprites){
    if(s.x+s.w<camX||s.y+s.h<camY||s.x>camX+VIEW_W||s.y>camY+VIEW_H)continue;
    ctx.drawImage(s.cv,s.x,s.y,s.w,s.h);
  }
  ctx.imageSmoothingEnabled=true;
  const vr=visibleTileRange(w,h);
  ctx.fillStyle=DARK_FILL;
  for(let y=vr.y0;y<vr.y1;y++){
    let x=vr.x0;
    while(x<vr.x1){
      if(m[y*w+x]!==2){x++;continue;}
      const x0=x;while(x<vr.x1&&m[y*w+x]===2)x++;
      ctx.fillRect(x0*tile,y*tile,(x-x0)*tile,tile);
    }
  }
}

/* LEVEL 0: TASCHENLAMPE & DUNST */
// Dunst: ein weicher Lichtfleck in Bildschirmaufloesung, einmal erzeugt und 1:1 kopiert.
const hazeSprite=(()=>{
  const S=RENDER_SCALE,d=Math.ceil(240*2*S)+2,cv=document.createElement('canvas');cv.width=cv.height=d;
  const g=cv.getContext('2d'),gr=g.createRadialGradient(d/2,d/2,20*S,d/2,d/2,240*S);
  gr.addColorStop(0,'rgba(232,224,170,0.045)');gr.addColorStop(1,'rgba(232,224,170,0)');
  g.fillStyle=gr;g.fillRect(0,0,d,d);
  return cv;
})();
// Lichtschein von Taschenlampe oder Golfkart, je Lichtzelle berechnet: auf dunklem Boden voll, auf hellem nur
// ein Hauch (TORCH_LIT_GAIN), denn dort leuchtet schon die Deckenbeleuchtung. Kleines Bild, weich hochskaliert.
// Das Hochskalieren mit Glaettung geschieht in Viertelaufloesung auf torchGlowBC (wie bei drawSimpleFog);
// von dort kommt nur das Rechteck des Scheins ohne Glaettung ins Bild.
const TORCH_LIT_GAIN=0.18;
const torchGlowC=document.createElement('canvas'),torchGlowX=torchGlowC.getContext('2d');
const torchGlowBC=document.createElement('canvas'),torchGlowBX=torchGlowBC.getContext('2d');
torchGlowBC.width=VIEW_W/2;torchGlowBC.height=VIEW_H/2;
let torchGlowImg=null,torchGlowPx=null;
function drawTorchGlow(outer,a0,a1){
  const inv=1/FOV_CPX,pcx=player.x*tile*inv,pcy=player.y*tile*inv,rc=outer*inv;
  const i0=Math.floor(pcx-rc),j0=Math.floor(pcy-rc),n=Math.ceil(rc*2)+2;
  if(torchGlowC.width!==n||!torchGlowImg){
    torchGlowC.width=torchGlowC.height=n;torchGlowImg=torchGlowX.createImageData(n,n);
    torchGlowPx=new Uint32Array(torchGlowImg.data.buffer);
  }
  // Bis zum halben Radius sinkt die Helligkeit von a0 auf a1, danach faellt sie bis zum Rand auf 0.
  const half=outer/2;
  for(let j=0;j<n;j++){
    const cj=j0+j,dy=cj+.5-pcy;
    for(let i=0;i<n;i++){
      const ci=i0+i,d=hyp(ci+.5-pcx,dy)*FOV_CPX;
      if(d>=outer){torchGlowPx[j*n+i]=0;continue;}
      const a=d<=10?a0:(d<half?a0+(a1-a0)*(d-10)/(half-10):a1*(outer-d)/half);
      const k=ci>=0&&cj>=0&&ci<fovLightW&&cj<fovLightH?fovDark[cj*fovLightW+ci]:0;
      const al=a*(TORCH_LIT_GAIN+(1-TORCH_LIT_GAIN)*k);
      torchGlowPx[j*n+i]=((al*255+.5|0)<<24|208<<16|248<<8|255)>>>0;
    }
  }
  torchGlowX.putImageData(torchGlowImg,0,0);
  const cxr=Math.round(camX),cyr=Math.round(camY),gx=i0*FOV_CPX,gy=j0*FOV_CPX,gs=n*FOV_CPX;
  const bx0=Math.max(0,Math.floor((gx-cxr)/2)),by0=Math.max(0,Math.floor((gy-cyr)/2));
  const bx1=Math.min(VIEW_W/2,Math.ceil((gx+gs-cxr)/2)),by1=Math.min(VIEW_H/2,Math.ceil((gy+gs-cyr)/2));
  if(bx1<=bx0||by1<=by0)return;
  const b=torchGlowBX;
  b.setTransform(1,0,0,1,0,0);b.clearRect(bx0,by0,bx1-bx0,by1-by0);b.setTransform(.5,0,0,.5,-cxr/2,-cyr/2);
  b.imageSmoothingEnabled=true;
  b.drawImage(torchGlowC,gx,gy,gs,gs);
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(torchGlowBC,bx0,by0,bx1-bx0,by1-by0,cxr+bx0*2,cyr+by0*2,(bx1-bx0)*2,(by1-by0)*2);
  ctx.restore();
}
function drawTorchAndHaze(now){
  if(kartMode)drawTorchGlow(6*tile,0.56,0.26);
  else if(hasItem('taschenlampe')&&torchCharge>0)drawTorchGlow(4*tile,0.56,0.26);
  else drawTorchGlow(2*tile,0.14,0.05);
  if(!hdGraphicsEnabled)return;
  // Drei Dunstflecken treiben um die Bildmitte, in Bildpunkten gezeichnet.
  const sx=Math.round(camX),sy=Math.round(camY),S=RENDER_SCALE,cx=camX+VIEW_W/2,cy=camY+VIEW_H/2,half=hazeSprite.width/2;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  for(let i=0;i<3;i++)ctx.drawImage(hazeSprite,
    Math.round((cx+Math.sin(now/7000+i*2.1)*260-sx)*S-half),Math.round((cy+Math.cos(now/9000+i*1.7)*150-sy)*S-half));
  ctx.restore();
}

/* LEVEL 0: SCHREI-EFFEKT & SZENE */
function drawShoutEffect(){
  if(shoutEffectTimer<=0)return;
  const p=1-shoutEffectTimer/1.1;
  const px=player.x*tile,py=player.y*tile;
  ctx.save();
  ctx.strokeStyle='rgba(125,225,135,'+(1-p)*0.75+')';
  ctx.lineWidth=2.5;
  ctx.beginPath();ctx.arc(px,py,18+p*135,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#248a3d';
  ctx.fillRect(Math.round(px)-12,Math.round(py)-42,24,15);
  ctx.fillStyle='#eaffec';
  ctx.font='bold 11px system-ui';
  ctx.textAlign='center';
  ctx.fillText('!!!',Math.round(px),Math.round(py)-31);
  ctx.restore();
}
const LEVEL0_SIGNS=[
  [19,6,'SEKTOR 0-B \u2192'],[9,19,'\u2193 TIEFE 0-C'],[31,7,'ARCHIV'],[9,8,'GARAGE / BASE'],
  [53,33,'LEVEL 37 \u2192']
];
// Uebergangsfelder: Flaeche, pulsierender Rand (rgb, Pulsdauer in ms) und zwei Textzeilen (y: Grundlinie der ersten).
const PORTAL_STYLE={
  exit:{fill:'#2b4636',rgb:'184,212,155',text:'#b8d49b',font:'bold 10px system-ui',y:17,pulse:320},
  fun:{fill:'#6b315e',rgb:'255,155,225',text:'#ffe0f5',font:'bold 9px system-ui',y:16,pulse:250},
  pool:{fill:'#195461',rgb:'130,235,245',text:'#9cf6ff',font:'bold 9px system-ui',y:17,pulse:280}
};
function drawPortalTile(p,now,s,line1,line2){
  const px=p.x*tile,py=p.y*tile;
  ctx.fillStyle=s.fill;ctx.fillRect(px+3,py+3,34,34);
  ctx.strokeStyle='rgba('+s.rgb+','+(.65+Math.sin(now/s.pulse)*.25)+')';ctx.lineWidth=2.5;ctx.strokeRect(px+3,py+3,34,34);
  ctx.fillStyle=s.text;ctx.font=s.font;ctx.textAlign='center';
  ctx.fillText(line1,px+20,py+s.y);ctx.fillText(line2,px+20,py+s.y+12);
  ctx.textAlign='left';ctx.lineWidth=1;
}
function drawLevel0Decor(now){
  drawLevel0Doors();
  drawLevel0Furniture();
  drawLevel0Lamps(now);
  ctx.fillStyle='rgba(66,58,28,.75)';ctx.font='bold 10px system-ui';
  LEVEL0_SIGNS.forEach(([mx,my,label])=>ctx.fillText(label,mx*tile+4,my*tile+24));
  // Rueckweg-Schleuse ('R'), Level Fun ('F') und Level 37 ('P')
  const ex=level0Exit();
  if(ex)drawPortalTile(ex,now,PORTAL_STYLE.exit,kartMode?'GARAGE':'BASIS',kartMode?'PARKEN + E':'\u2190 E \u2192');
  if(funPortal)drawPortalTile(funPortal,now,PORTAL_STYLE.fun,'LEVEL','FUN');
  if(poolPortal)drawPortalTile(poolPortal,now,PORTAL_STYLE.pool,'LVL 37','POOLS');
  drawSmilerSprite(now);
  drawSoftDarkZones();
  drawTorchAndHaze(now);
  drawShoutEffect();
  if(parkedGolfKart&&!kartMode)drawSeen(parkedGolfKart.x,parkedGolfKart.y,()=>drawGolfKartWorld(
    parkedGolfKart.x*tile,parkedGolfKart.y*tile,parkedGolfKart.heading,false,true
  ));
  ctx.fillStyle='#d8d0a0';ctx.font='18px system-ui';ctx.fillText('LEVEL 0 \u00b7 SEED '+worldSeed,20,30);
  ctx.font='12px system-ui';
  ctx.fillText('Gemusterte Tapeten \u00b7 abgenutzter Teppich \u00b7 flackerndes Neonlicht.',20,48);
}

/* POOLROOMS-SZENE ZEICHNEN (TUERKISFARBENES WASSER, TIEFE & TREPPEN) */
function drawPoolBoatWorld(){
  const al=poolBoatMode?1:seenAlpha(poolBoat.x,poolBoat.y);
  if(al<=0.01)return;
  const x=(poolBoatMode?player.x:poolBoat.x)*tile,y=(poolBoatMode?player.y:poolBoat.y)*tile;
  ctx.save();ctx.globalAlpha*=al;ctx.translate(x,y);ctx.rotate(poolBoat.heading+Math.PI/2);
  ctx.fillStyle='rgba(0,0,0,.24)';ctx.beginPath();ctx.ellipse(2,8,19,29,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#b9a36e';ctx.beginPath();ctx.moveTo(0,-31);ctx.quadraticCurveTo(17,-19,17,17);
  ctx.quadraticCurveTo(0,31,-17,17);ctx.quadraticCurveTo(-17,-19,0,-31);ctx.fill();
  ctx.strokeStyle='#594d36';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#456b78';ctx.fillRect(-11,-12,22,22);
  ctx.fillStyle='#d9e7d5';ctx.fillRect(-8,-8,16,13);
  ctx.fillStyle='#7b6040';ctx.fillRect(-12,10,24,4);
  ctx.fillStyle='#e7d9a8';ctx.fillRect(-2,-24,4,8);
  ctx.restore();
}
function drawPoolCaustics(now){
  const r=visibleTileRange(WP,HP);
  ctx.lineWidth=1;
  for(let y=r.y0;y<r.y1;y++)for(let x=r.x0;x<r.x1;x++){
    if(!exploredPoolTiles.has(x+','+y)||MAP_POOL[y][x]!=='.')continue;
    const d=poolDepth[y][x]||0;
    if(!d)continue;
    // Caustics nur auf jedem dritten Wassertile: spart viele Pfade/Trigonometrie pro Frame.
    if(hashTile(x,y)%3!==0)continue;
    const ph=now/1400+x*0.7+y*1.3,px=x*tile,py=y*tile;
    ctx.strokeStyle='rgba(225,255,255,'+(0.10+0.06*Math.sin(ph))+')';
    ctx.beginPath();ctx.moveTo(px+4,py+12+Math.sin(ph)*3);
    ctx.quadraticCurveTo(px+20,py+6+Math.cos(ph)*4,px+36,py+14+Math.sin(ph+1)*3);ctx.stroke();
    if(hashTile(x,y)%7===0){
      ctx.fillStyle='rgba(255,255,235,'+(0.16+0.08*Math.sin(now/400+x))+')';
      ctx.fillRect(px+12+Math.sin(now/700+y)*3,py+24,16,2);
    }
  }
}
function drawPoolroomsDecor(now){
  const vr=visibleTileRange(WP,HP);
  for(let y=vr.y0;y<vr.y1;y++){
    for(let x=vr.x0;x<vr.x1;x++){
      if(!exploredPoolTiles.has(x+','+y))continue;
      const ch=MAP_POOL[y][x];
      if(ch==='S'){
        ctx.fillStyle='#c9dfe3';ctx.fillRect(x*tile+3,y*tile+3,34,34);
        ctx.fillStyle='#78969e';
        for(let s=0;s<4;s++)ctx.fillRect(x*tile+6,y*tile+7+s*7,28,3);
      }else if(ch==='L'){
        ctx.fillStyle='#3b4228';ctx.fillRect(x*tile+3,y*tile+3,34,34);
        ctx.strokeStyle='#e8df9e';ctx.lineWidth=2;ctx.strokeRect(x*tile+3,y*tile+3,34,34);
        ctx.fillStyle='#f5eeb8';ctx.font='bold 9px system-ui';ctx.textAlign='center';
        ctx.fillText('LVL 0',x*tile+20,y*tile+17);ctx.fillText('\u2190 E \u2192',x*tile+20,y*tile+29);
        ctx.textAlign='left';ctx.lineWidth=1;
      }
    }
  }
  drawPoolCaustics(now);
  drawPoolBoatWorld();
  drawPoolEntitySprite(now);
  ctx.fillStyle='#d8f8ff';ctx.font='18px system-ui';
  ctx.fillText('LEVEL 37 \u00b7 POOLROOMS (SEED '+worldSeed+')',20,30);
  ctx.font='12px system-ui';
  ctx.fillText('Geflieste Becken \u00b7 Wasserreflexionen \u00b7 Tiefes Wasser kostet Ausdauer \u00b7 L: R\u00fcckweg',20,48);
  drawOutpostBeta();
}
function drawOutpostBeta(){
  if(!exploredPoolTiles.has('48,6'))return;
  const x=46*tile,y=5*tile;
  ctx.save();
  ctx.fillStyle='#42636a';ctx.fillRect(45*tile+3,5*tile+5,3,31);
  ctx.fillStyle='#d5e7df';ctx.fillRect(45*tile+5,5*tile+7,2,5);
  ctx.fillStyle='rgba(16,35,39,.88)';ctx.fillRect(x+5,y+2,4*tile-10,15);
  ctx.strokeStyle='#7ed6d0';ctx.lineWidth=2;ctx.strokeRect(x+5,y+2,4*tile-10,15);
  ctx.fillStyle='#b9e8df';ctx.font='bold 11px system-ui';ctx.textAlign='center';
  ctx.fillText('M.E.G.  OUTPOST BETA',x+2*tile,y+13);
  ctx.fillStyle='#30474a';ctx.fillRect(x+tile+4,y+2*tile+3,2*tile-8,20);
  ctx.fillStyle='#9ec4bd';ctx.fillRect(x+tile+7,y+2*tile+6,2*tile-14,4);
  ctx.fillStyle='#e2d9a3';ctx.fillRect(x+tile+9,y+2*tile+12,3,3);
  ctx.fillStyle='#3d565a';ctx.fillRect(x+2*tile+5,y+2*tile+2,25,24);
  ctx.fillStyle='#a5d5d0';ctx.fillRect(x+2*tile+9,y+2*tile+6,17,9);
  ctx.fillStyle='#29464a';ctx.fillRect(x+2*tile+11,y+2*tile+8,13,5);
  ctx.fillStyle='#c9d5c9';ctx.font='9px system-ui';ctx.fillText('FUNK',x+2*tile+17,y+2*tile+21);
  ctx.restore();
}

/* LEVEL FUN: DEKO */
const FUN_TABLES=[{x:18,y:5},{x:22,y:7},{x:21,y:20},{x:7,y:23}];
const FUN_BALLOONS=[
  {x:12,y:5,c:'#e85c8a'},{x:23,y:5,c:'#5db8e8'},{x:27,y:9,c:'#f0c85c'},
  {x:8,y:21,c:'#8bd18a'},{x:28,y:21,c:'#bd83e8'},{x:36,y:7,c:'#e85c8a'}
];
function drawFunDecor(now){
  for(const b of FUN_BALLOONS){
    if(!exploredFunTiles.has(b.x+','+b.y))continue;
    const x=b.x*tile+20,y=b.y*tile+18+Math.sin(now/500+b.x)*2;
    ctx.strokeStyle='rgba(70,55,70,.7)';ctx.beginPath();ctx.moveTo(x,y+8);ctx.lineTo(x-3,y+22);ctx.stroke();
    ctx.fillStyle=b.c;ctx.beginPath();ctx.ellipse(x,y,7,9,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x-3,y-5,2,4);
  }
  for(const t of FUN_TABLES){
    if(!exploredFunTiles.has(t.x+','+t.y))continue;
    const tx=t.x*tile,ty=t.y*tile;
    ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(tx+1,ty+24,46,6);
    ctx.fillStyle='#684333';ctx.fillRect(tx+2,ty+9,42,19);
    ctx.fillStyle='#b98a64';ctx.fillRect(tx+2,ty+8,42,5);
    ctx.fillStyle='#f0dfc8';ctx.fillRect(tx+4,ty+10,38,3);
    ctx.fillStyle='#684333';ctx.fillRect(tx+6,ty+27,4,8);ctx.fillRect(tx+36,ty+27,4,8);
    ctx.fillStyle='#f6d8b7';ctx.fillRect(tx+14,ty+1,18,9);
    ctx.fillStyle='#e58ca8';ctx.fillRect(tx+13,ty,20,4);
    ctx.fillStyle='#fff0d9';ctx.fillRect(tx+16,ty+4,14,2);
    ctx.fillStyle='#f5d36a';ctx.fillRect(tx+18,ty-6,2,7);ctx.fillRect(tx+25,ty-6,2,7);
    ctx.fillStyle='#ff9a54';ctx.fillRect(tx+18,ty-9,2,3);ctx.fillRect(tx+25,ty-9,2,3);
  }
  ctx.fillStyle='rgba(255,239,188,.9)';ctx.font='bold 11px system-ui';ctx.fillText('PARTY HALL',16*tile,2*tile+15);
  // Klar markierter Rueckweg direkt im Eingangsraum
  if(exploredFunTiles.has('3,3')||exploredFunTiles.has('4,3')){
    const ex=3*tile,ey=3*tile,p=.72+Math.sin(now/260)*.22;
    ctx.save();
    ctx.fillStyle='rgba(25,12,30,.88)';ctx.fillRect(ex+5,ey+2,30,36);
    ctx.strokeStyle='rgba(255,190,245,'+p+')';ctx.lineWidth=4;ctx.strokeRect(ex+4,ey+2,32,37);
    ctx.fillStyle='rgba(210,105,205,.25)';ctx.fillRect(ex+9,ey+7,22,28);
    ctx.fillStyle='#ffe0fa';ctx.font='bold 10px system-ui';ctx.textAlign='center';
    ctx.fillText('LEVEL 0',ex+20,ey-5);ctx.fillText('E \u00b7 AUSGANG',ex+20,ey+51);
    ctx.restore();
  }
  ctx.fillStyle='#f8d7f0';ctx.font='bold 18px system-ui';ctx.fillText('LEVEL FUN \u00b7 PARTY ZONE',20,30);
}

/* LUEFTUNGSKLAPPEN */
function drawVentHatches(now){
  for(const h of ventHatches[worldZone]||[]){
    const al=seenAlpha(h.x,h.y);if(al<=0.01)continue;
    const x=h.x*tile,y=h.y*tile,open=playerHidden&&hiddenVent&&hiddenVent.id===h.id;
    let danger=false;
    if(worldZone==='level0')danger=(bacteria.active&&hyp(h.x-bacteria.x,h.y-bacteria.y)<4.5)||
   (smiler.active&&hyp(h.x-smiler.x,h.y-smiler.y)<4.5);
    else if(worldZone==='poolrooms')danger=poolEntity.active&&hyp(h.x-poolEntity.x,h.y-poolEntity.y)<4.5;
    else if(worldZone==='fun')danger=hyp(h.x-funPartygoer.x,h.y-funPartygoer.y)<4.5;
    ctx.save();ctx.globalAlpha*=al;
    ctx.fillStyle='rgba(0,0,0,.24)';ctx.fillRect(x-14,y-10,28,21);
    ctx.fillStyle=open?'#20272a':'#68777a';ctx.fillRect(x-13,y-12,26,22);
    ctx.strokeStyle='#c2d0cb';ctx.lineWidth=1.5;ctx.strokeRect(x-13,y-12,26,22);
    ctx.strokeStyle=open?'#0c1113':'#344347';ctx.lineWidth=2;
    for(let k=-2;k<=2;k++)if(!open){ctx.beginPath();ctx.moveTo(x-9,y+k*3);ctx.lineTo(x+9,y+k*3);ctx.stroke();}
    if(open){ctx.fillStyle='#080d10';ctx.fillRect(x-9,y-8,18,14);ctx.fillStyle='#a5b2ae';ctx.fillRect(x+10,y-13,5,4);}
    // Kleine Status-LED: rot blinkend bei einer nahen Entity, sonst ruhiges M.E.G.-Blau.
    const blink=danger?(0.45+0.55*Math.sin(now/125)**2):1;
    ctx.globalAlpha*=blink;
    ctx.fillStyle=danger?'#ff554b':'#70c9e8';
    ctx.fillRect(x+8,y-9,3,3);
    if(danger){ctx.globalAlpha*=0.22;ctx.fillStyle='#ff554b';ctx.fillRect(x+5,y-12,9,9);}
    ctx.restore();
  }
}
