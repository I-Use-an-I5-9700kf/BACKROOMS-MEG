/* CANVAS, INTERNE AUFLOESUNG & HD-GRAFIK */
const c=document.getElementById('game'),ctx=c.getContext('2d');
// Interne Aufloesung: RENDER_SCALE Bildpunkte pro Spielkoordinate (Spielflaeche bleibt 800x520).
// Vorbereitete Bilder (Kachel-Sprites) werden in derselben Aufloesung gebaut.
const RENDER_SCALE=2;
c.width=800*RENDER_SCALE;c.height=520*RENDER_SCALE;ctx.scale(RENDER_SCALE,RENDER_SCALE);
let hdGraphicsEnabled=true,fpsVisible=false;

/* TEXTUREN & KACHEL-SPRITES */
// Bildtexturen in assets/
const TEXTURE_DATA={
 wallpaper:'assets/wallpaper.webp',
 carpet:'assets/carpet.webp',
 tile:'assets/tile.webp',
 water:'assets/water.webp'
};
const TEXTURES={};
Object.keys(TEXTURE_DATA).forEach(k=>{const im=new Image();im.src=TEXTURE_DATA[k];TEXTURES[k]=im;});
// Jede Kachel-Variante (Textur, Deckkraft, Toenung) wird einmal in Bildschirmaufloesung vorbereitet
// und danach 1:1 kopiert, statt die 256-px-Textur in jedem Bild neu herunterzurechnen und zu toenen.
function tileSprite(img,alpha,tint){
 const cache=img.tileSprites||(img.tileSprites={}),key=alpha+'|'+tint;
 let cv=cache[key];
 if(!cv){
  const s=tile*RENDER_SCALE;cv=document.createElement('canvas');cv.width=cv.height=s;
  const g=cv.getContext('2d');g.imageSmoothingQuality='high';
  g.globalAlpha=alpha;g.drawImage(img,0,0,s,s);g.globalAlpha=1;
  if(tint){g.fillStyle=tint;g.fillRect(0,0,s,s);}
  cache[key]=cv;
 }
 return cv;
}
function drawTextureTile(img,x,y,alpha=1,tint=null,k=ctx){
 if(img&&img.complete&&img.naturalWidth){k.drawImage(tileSprite(img,alpha,tint),x*tile,y*tile,tile,tile);return true;}
 return false;
}

/* LEVEL FUN: PARTYGAST & DEKO */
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
const FUN_TABLES=[{x:18,y:5},{x:22,y:7},{x:21,y:20},{x:7,y:23}];
function drawFunDecor(now){
 const balloons=[
  {x:12,y:5,c:'#e85c8a'},{x:23,y:5,c:'#5db8e8'},{x:27,y:9,c:'#f0c85c'},
  {x:8,y:21,c:'#8bd18a'},{x:28,y:21,c:'#bd83e8'},{x:36,y:7,c:'#e85c8a'}
 ];
 for(const b of balloons){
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

/* WELT ZEICHNEN: TUEREN, BODEN, MOEBEL & GOLFKART */
const ease=t=>t*t*(3-2*t);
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

function drawHazardStripe(x,y,w,h){
ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
ctx.fillStyle='#d9b23a';ctx.fillRect(x,y,w,h);ctx.fillStyle='#262420';
for(let i=-h;i<w;i+=6){
 ctx.beginPath();ctx.moveTo(x+i,y+h);ctx.lineTo(x+i+3,y+h);ctx.lineTo(x+i+3+h,y);ctx.lineTo(x+i+h,y);ctx.fill();
}
ctx.restore();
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

function hashTile(x,y){let h=(x*374761393+y*668265263)>>>0;h=((h^(h>>>13))*1274126177)>>>0;return (h^(h>>>16))>>>0}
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
// Offenes M.E.G.-Golfkart von oben, Front nach -y: 32 x 60 Punkte (0,8 x 1,5 m). empty: geparkt, ohne Fahrer.
function drawGolfKartWorld(x,y,dir,passenger,now,empty){
 const a=typeof dir==='number'?dir:(dir==='right'?Math.PI/2:(dir==='down'?Math.PI:(dir==='left'?-Math.PI/2:0)));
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

/* BIBLIOTHEK & KANTINE: MOEBEL UND ANZEIGEN */
const BOOK_COLS=['#a14f4a','#4f7a9a','#c8b062','#5c8a63','#8a6fa5'];
// Feste Zufallsfolge je Regal, damit die Buecher in jedem Bild gleich stehen.
function bookRng(p){
 let s=hashTile(p.tx*7+3,p.ty*13+1)|1;
 return n=>{s=(Math.imul(s,1103515245)+12345)>>>0;return (s>>>16)%n}
}
// Breites Regal von vorn mit zwei Faechern, schmales Regal an der Seitenwand von oben
// (face: offene Seite 'w' oder 'e').
// Buecher als schlichte Farbbloecke in Gruppen, passend zu den uebrigen Moebeln.
function drawBookcase(p,pw,ph,F){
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
function drawReadTable(p,pw,ph,F){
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
function drawLibDesk(p,pw,ph,F){
 const top=Math.round(ph*.55);
 F('#3a2516',0,1,pw,ph-1);F('#8a6640',0,1,pw,top);F('#a07a4c',0,1,pw,2);F('#6e4a2e',0,top-1,pw,2);
 F('#4e3622',0,top+1,pw,ph-top-2);for(let x=4;x<pw-8;x+=18)F('#5e4329',x,top+4,14,ph-top-8);
 F('#f4edda',pw/2-10,5,20,12);F('#e7dec5',pw/2,5,10,12);F('#5c3828',pw/2-11,4,22,1);F('#7c6747',pw/2,5,1,12);
 F('#c9b48a',pw/2-7,8,6,1);F('#c9b48a',pw/2-7,11,5,1);F('#c9b48a',pw/2+3,8,5,1);
 F('#c9a44a',pw-14,8,7,4);F('#e8cc6a',pw-12,6,3,2);
 F('#2f5a7a',5,10,12,3);F('#8e2f35',6,7,11,3);F('#b0893a',5,4,12,3);
}
function drawCatalog(p,pw,ph,F){
 F('#3a2516',3,1,pw-6,ph-2);F('#6e4a2e',4,2,pw-8,ph-4);
 for(let r=0;r<5;r++)for(let c=0;c<3;c++){
  const x=6+c*10,y=4+r*7;
  F('#8a6640',x,y,8,5);F('#efe4c4',x+2,y+1,4,2);F('#c9a44a',x+3,y+3,2,1);
 }
}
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

// Statische Zeichenreihenfolge einmal berechnen statt sie pro Frame neu zu sortieren.
// Teppiche und Matten zuerst, dann die uebrigen begehbaren Moebel, zuletzt die festen; je Gruppe von oben nach unten.
const propLayer=p=>p.kind==='rug'||p.kind==='mat'?0:(p.solid?2:1);
const BASE_PROPS_RENDER_ORDER=BASE_PROPS.slice().sort((a,b)=>propLayer(a)-propLayer(b)||a.y-b.y);
function drawBaseProps(now){
const list=BASE_PROPS_RENDER_ORDER;
for(const p of list){
 const px=p.tx*tile,py=p.ty*tile,pw=p.tw*tile,ph=p.th*tile;
 if(px+pw<camX-48||py+ph<camY-48||px>camX+848||py>camY+568)continue;
 const k=p.kind,F=(c,a,b,w,hh)=>{ctx.fillStyle=c;ctx.fillRect(px+a,py+b,w,hh)};
 // Das fahrbare Kart steht nur in der Garage, wenn niemand faehrt und es nicht in Level 0 geparkt ist.
 if(k==='golfcart'){
  if(!(p.drivable&&(kartMode||parkedGolfKart)))drawGolfKartWorld(p.x*tile,p.y*tile,'right',false,now,true);
  continue;
 }
 if(p.solid){
  const sx=k==='bed'&&!p.chest?pw-BED_LEN:0;
  ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(px+sx+2,py+ph-2,pw-sx-2,4)
 }
 if(k==='rug'){
  const c=p.tone==='moss'?['#4f6b45','#5f8052','#a8c08a']:
   p.tone==='lib'?['#5a1c22','#7a2a30','#c9a44a']:
   ['#8a5a4a','#a96f5a','#d3b88a'];
  F(c[0],2,2,pw-4,ph-4);F(c[1],5,5,pw-10,ph-10);F(c[2],9,9,pw-18,ph-18);F(c[0],12,12,pw-24,ph-24)
 }
 else if(k==='clutter')drawClutter(p,px,py,F);
 else if(k==='mat'){F('#3f5f80',2,2,pw-4,ph-4);F('#4f7396',5,5,pw-10,ph-10);F('#d8d8c0',2,ph/2,pw-4,1)}
 else if(k==='chair'){F('#5a4129',9,9,22,22);F('#7a5b3a',11,11,18,16);F('#4a3320',11,6,18,4)}
 else if(k==='bed'){const med=/Kranken|OP/.test(p.name||''),bx=pw-BED_LEN;
  if(p.chest){
   F('#4a3823',2,4,16,32);
   if(med){F('#e6ebe8',3,5,14,30);F('#c3ccc9',3,5,14,2);F('#c8453a',8,15,4,10);F('#c8453a',5,18,10,4);}
   else{F('#7d6242',3,5,14,30);F('#4a3823',3,5,14,2);F('#4a3823',3,19,14,2);F('#b9a46a',8,18,4,4);}
  }
  F('#4a3320',bx,2,BED_LEN,ph-3);F(bedBlanketColor(p),bx+3,5,BED_LEN-14,ph-9);
  F(med?'#c3ccc9':'#5a7c8c',bx+BED_LEN/2-2,5,2,ph-9);F('#eceee6',pw-11,6,8,ph-12);F('#cdd1c8',pw-11,6,8,2);
  if(p.messy){const b=bedBlanketColor(p),lo=shade(b,-30);
   F(shade(b,16),bx+4,7,18,7);F(lo,bx+4,14,20,2);F(lo,bx+22,7,2,9);F(lo,bx+26,20,16,2);F(shade(b,12),bx+30,9,12,10);
   F(b,bx+6,ph-6,16,8);F(lo,bx+6,ph+1,16,1);F('#eceee6',pw-15,10,9,13);F('#cdd1c8',pw-15,22,9,1);}}
 else if(k==='sofa'){
  F('#5e3e2e',0,2,pw,ph-3);F('#8d614a',3,10,pw-6,ph-14);F('#6b4735',3,4,pw-6,7);
  for(let i=1;i<Math.round(pw/40);i++)F('#5e3e2e',i*40-1,10,2,ph-14)
 }
 else if(k==='desk_pc'){F('#4e3d2c',0,6,pw,ph-8);F('#6b543d',1,7,pw-2,ph-10);
  for(let i=0;i<Math.max(1,Math.round(pw/40));i++){
   F('#1c2622',i*40+9,8,22,14);
   F(Math.floor(now/700+i)%2===0?'#7fd196':'#5ca874',i*40+11,10,18,9);F('#2e3a35',i*40+17,22,6,3)
  }}
 else if(k==='table'){F('#5a432c',0,3,pw,ph-3);F('#7a5f43',1,2,pw-2,ph-6);F('#8a6e50',3,4,pw-6,2)}
 else if(k==='bookcase')drawBookcase(p,pw,ph,F);
 else if(k==='readtable')drawReadTable(p,pw,ph,F);
 else if(k==='libdesk')drawLibDesk(p,pw,ph,F);
 else if(k==='catalog')drawCatalog(p,pw,ph,F);
 else if(k==='trashbin'){
  F('#4a5256',8,6,24,6);F('#5d666a',10,11,20,25);F('#7d878b',11,12,18,22);
  F('#6a7478',14,14,2,18);F('#6a7478',19,14,2,18);F('#6a7478',24,14,2,18);
  F('#8a9498',9,7,22,2);F('#3a4044',17,3,6,3)
 }
 else if(k==='shelf'){F('#3f372f',0,0,pw,ph);F('#58503f',2,2,pw-4,ph-4);
  const vert=ph>pw;
  for(let i=0;i<(vert?ph:pw)/8;i++){
   const c=['#a14f4a','#4f7a9a','#c8b062','#5c8a63','#8a6fa5'][(hashTile(p.tx+i,p.ty)>>>3)%5];
   if(vert)F(c,5,3+i*8,pw-10,6);else F(c,3+i*8,5,6,ph-10)
  }}
 else if(k==='crate'){
  F('#5c4630',0,0,pw,ph);F('#7d6242',2,2,pw-4,ph-4);F('#4a3823',2,2,pw-4,2);
  F('#4a3823',0,ph/2-1,pw,2);F('#4a3823',pw/2-1,0,2,ph)
 }
 else if(k==='plant'){
  F('#6b4a32',12,24,16,12);F('#7d5a3d',12,24,16,3);
  F('#2f6b3a',8,6,24,20);F('#3f8a4c',12,3,16,16);F('#2f6b3a',16,10,8,8)
 }
 else if(k==='locker'){
  F('#566770',0,0,pw,ph);
  const n=Math.max(1,Math.round(pw/20));
  for(let i=0;i<n;i++){F('#6f828c',i*(pw/n)+2,3,pw/n-4,ph-6);F('#2a3338',i*(pw/n)+pw/n-8,ph/2,3,6)}
 }
 else if(k==='counter'){
  F('#6f7873',0,6,pw,ph-6);F('#cfd5cf',0,2,pw,10);F('#aeb6b0',0,12,pw,2);F('#8fa0a8',pw/2-8,4,16,6)
 }
 else if(k==='sink'){F('#6f7873',0,0,pw,ph);F('#dfe5e6',2,2,pw-6,ph-4);
  for(let i=0;i<p.th;i++){
   const y=i*tile;
   F('#9fb4bd',5,y+8,24,24);F('#c9dbe0',7,y+10,20,20);F('#6a7a80',16,y+19,3,3);
   F('#8a9aa2',pw-12,y+18,9,3);F('#b8c6cc',pw-9,y+15,4,9)
  }}
 else if(k==='watercooler'){
  F('#aab4b8',7,12,26,26);F('#d5dcde',9,14,22,20);
  F('#3f88c0',10,0,20,15);F('#7cc4ee',12,2,7,11);F('#2f6f9e',15,14,10,3);
  F('#c0392b',12,20,4,4);F('#2e7fc2',24,20,4,4);F('#6b777b',11,28,18,4)}
 else if(k==='vending'){F('#2f5f8a',3,0,34,38);F('#3f78a8',5,2,30,6);F('#e8f0f2',8,3,14,4);
  F('#1c2a33',6,10,20,20);for(let r=0;r<2;r++)for(let c=0;c<3;c++)F('#6cc0ea',8+c*6,12+r*9,4,7);
  F('#202a30',28,11,6,8);F(Math.floor(now/1100)%2?'#7fd196':'#4f9a66',29,12,4,2);F('#141c22',8,32,18,4)}
 else if(k==='fridge'){
  F('#aeb6b8',0,0,pw,ph);F('#d8dfe0',3,3,pw-6,ph-6);F('#8a9498',pw-9,10,3,14);F('#8a9498',3,ph/2,pw-6,1)
 }
 else if(k==='bench')drawBench(p,pw,ph,F);
 else if(k==='tv'){
  F('#2b2b2b',0,4,pw,ph-10);F('#142230',3,7,pw-6,ph-16);
  F(Math.floor(now/900)%2?'#27465e':'#2d5270',5,9,pw-10,ph-20);F('#3a3a3a',pw/2-6,ph-6,12,4)
 }
 else if(k==='desk'){
  F('#4e3d2c',0,6,pw,ph-8);F('#6b543d',1,7,pw-2,ph-10);
  F('#e9e3cf',6,11,12,9);F('#cfc7ad',8,13,8,1);F('#cfc7ad',8,16,6,1);
  F('#3a3328',pw-12,8,3,10);F('#f0d77a',pw-15,7,9,4)
 }
 else if(k==='console'){
  F('#3a3028',2,14,pw-4,ph-16);F('#57483a',4,16,pw-8,ph-20);
  F('#141814',9,9,22,8);F('#1d2620',10,10,20,6);F(Math.floor(now/1200)%2?'#5fd068':'#3f9e4a',27,11,2,2);
  F('#2a2f2b',12,24,9,5);F('#8a8f8a',14,25,2,2)
 }
 else if(k==='gamingchair'){
  F('#1d1f24',9,6,22,10);F('#b8323a',11,7,18,7);F('#1d1f24',8,15,24,14);F('#b8323a',10,17,20,9);
  F('#2b2d33',18,29,4,6);F('#2b2d33',12,34,16,2)
 }
 else if(k==='radio'){
  F('#4a3424',3,7,pw-6,ph-10);F('#765338',5,9,pw-10,ph-14);F('#242a2a',7,11,pw-14,ph-18);
  F('#b5a16b',9,13,pw-18,ph-22);F('#343b39',pw/2-5,ph-11,10,3);F(radioPlaying?'#8de0a0':'#d8c98c',pw-11,9,3,3)
 }
}}

/* FIGUREN-SPRITES & FARBPALETTE */
const PAL={
'Jonas':{skin:'#d8ba9a',hair:'#38271b',pants:'#293242'},
'Leon':{skin:'#e4c6a0',hair:'#5a3c26',pants:'#35404f'},
'Elena':{skin:'#e8c9a6',hair:'#7a3f2a',pants:'#3a4638',long:1},
'David':{skin:'#d9b48c',hair:'#1f1f24',pants:'#2f3b42',glasses:1},
'Dr. Weber':{skin:'#e4c6a0',hair:'#b8b8bc',pants:'#4a4252',glasses:1},
'Thomas':{skin:'#deb892',hair:'#c9a45a',pants:'#4a3b2c',beard:'#b8923f'},
'Markus':{skin:'#dfc09c',hair:'#4a3b2b',pants:'#2f3d38',glasses:1,notebook:1},
'Sara Khan':{skin:'#e0c4a0',hair:'#2a1f18',pants:'#3a4638',long:1},
'Noah Berger':{skin:'#d4b48c',hair:'#3b3228',pants:'#2f3b42'},
'Lena Vogt':{skin:'#e8c9a6',hair:'#6a3a28',pants:'#4a3b2c',long:1},
'Miller':{skin:'#d2b18f',hair:'#51402f',pants:'#37423b'},
'Darwin':{skin:'#d6b995',hair:'#332a25',pants:'#35444a',glasses:1},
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
 const f=v=>Math.max(0,Math.min(255,v+a));
 return'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')'
}

// Stehende Personen 1,2-fach um die Fuesse skaliert: 36 px hoch, bei 1 m pro Feld etwa 0,9 m in der Draufsicht.
const PERSON_SCALE=1.2,PERSON_FOOT_Y=11,SEAT_UP_SHIFT=9;
function sprite(cx,cy,dir,frame,pal,shirt,bob,writing=false){
ctx.save();
ctx.translate(cx,cy+PERSON_FOOT_Y);ctx.scale(PERSON_SCALE,PERSON_SCALE);ctx.translate(-cx,-(cy+PERSON_FOOT_Y));
spriteFigure(cx,cy,dir,frame,pal,shirt,bob,writing);
ctx.restore();
}
// Sitzende Figur: etwas tiefer gesetzt, die Unterschenkel verdecken Bank, Stuhl oder Tisch.
// Mit Blick nach oben sitzt sie auf der Vorderkante der Bank, zum Tisch hin, nicht auf der Lehne.
function drawSeatedFigure(cx,cy,dir,pal,shirt){
 if(dir==='up')cy-=SEAT_UP_SHIFT;
 ctx.save();ctx.beginPath();ctx.rect(cx-30,cy-60,60,60+PERSON_FOOT_Y-4);ctx.clip();
 sprite(cx,cy+5,dir,0,pal,shirt,0);
 ctx.restore();
}
function spriteFigure(cx,cy,dir,frame,pal,shirt,bob,writing,asleep=false){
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
// Baenke von oben. a laeuft entlang der Bank, b quer dazu (0..40).
// back: Seite der Lehne (n/s/w/e), ohne back keine Lehne.
// Holzbank: Sitzlatten laengs, Stahlrahmen an den Enden. style 'cushion': gepolstert mit Rueckenkissen.
// Hantelbank: schmales Polster mit Langhantelablage am Ende.
function drawBench(p,pw,ph,F){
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
function drawClutter(p,px,py,F){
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
spriteFigure(0,18,'down',0,pal,shirt,0,false,true);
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
function drawSleepingJonas(shared){
const b=jonasLyingBed();if(!b)return;
const px=b.x*tile,py=b.y*tile,off=shared?BED_SHARE_OFF[1]:0;
ctx.save();
drawLyingFigure(px,py,PAL.Jonas,'#293b52',restPropAt(b.x,b.y),off);
if(sleepAnim){ctx.fillStyle='#f0e9b2';ctx.font='bold 11px system-ui';ctx.textAlign='center';
ctx.fillText('Zzz\u2026',px-(shared?24:0),py-14);}
ctx.restore();
}
// Infusionsstaender am Kopfende von Krankenbett 2. Er steht ab der Bergung, bis die Medizinstation aus dem Bild ist.
const IV_STAND={x:37.25,y:11.15};
let ivStandShown=false;
function updateIvStand(){
 const sx=IV_STAND.x*tile,sy=IV_STAND.y*tile;
 if(worldZone!=='base')ivStandShown=false;
 else if(medWakeT>0)ivStandShown=true;
 else if(ivStandShown&&(sx+14<camX||sx-14>camX+800||sy+6<camY||sy-50>camY+520))ivStandShown=false;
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

/* BACTERIA-SPRITE + BETAEUBUNGSANIMATION + ROTES ! */
function drawBacteriaSprite(now){
if(worldZone!=='level0'||!bacteria.active)return;
const cx=bacteria.x*tile,cy=bacteria.y*tile;
const stunned=bacteria.state==='stunned';
const alert=bacteria.state==='detected'||bacteria.state==='chase';
const defeated=bacteria.state==='defeated';
const baseAlpha=ctx.globalAlpha;
ctx.save();
if(defeated){
 const f=Math.max(0,Math.min(1,bacteria.defeatT/1.4));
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
if(worldZone!=='level0'||!smiler.active||smiler.scareTimer>0||!seenNow(smiler.x,smiler.y))return;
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
if(worldZone!=='poolrooms'||!poolEntity.active||!seenNow(poolEntity.x,poolEntity.y))return;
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

// Eine Kachel der Hinterraeume (Boden, Wand, Wasser oder Unerkundetes) auf den Kontext k, in Spielkoordinaten.
function drawZoneTile(k,g,x,y){
if(worldZone==='level0'&&!exploredTiles.has(x+','+y)){
k.fillStyle='#161710';k.fillRect(x*tile,y*tile,tile,tile);return;
}
if(worldZone==='poolrooms'&&!exploredPoolTiles.has(x+','+y)){
k.fillStyle='#0c1a1e';k.fillRect(x*tile,y*tile,tile,tile);return;
}
if(worldZone==='fun'&&!exploredFunTiles.has(x+','+y)){
k.fillStyle='#17101b';k.fillRect(x*tile,y*tile,tile,tile);return;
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
  /* Animierte Reflexionen werden zentral und ausgeduennt in drawPoolCaustics gerendert. */
 }
}else{
 if(worldZone==='base')return;
 if(worldZone==='fun'){
  const fx=x*tile,fy=y*tile,h=hashTile(x,y);
  if(isWall){
   const wallPalette=['#49364f','#55405b','#40334b'];
   k.fillStyle=wallPalette[h%wallPalette.length];k.fillRect(fx,fy,tile,tile);
   k.fillStyle='rgba(255,255,255,.10)';k.fillRect(fx,fy,40,5);
   k.fillStyle='rgba(22,14,29,.20)';k.fillRect(fx+4,fy+26,30,4);
  }
  else{
   const palette=['#d9b7d5','#c6d6a5','#f0c77e','#9ec9d4','#e7c2a8','#b9b4e0'];
   k.fillStyle=palette[(Math.floor(x/2)+Math.floor(y/2)+h%3)%palette.length];k.fillRect(fx,fy,40,40);
   k.fillStyle='rgba(255,255,255,.22)';k.fillRect(fx+8+(h%15),fy+7,5,3);
   if(h%3===0){k.fillStyle='rgba(76,45,75,.12)';k.fillRect(fx+24,fy+23,7,3);}
  }
  return;
 }
 if(worldZone==='level0'){
  if(isWall){
   if(!drawTextureTile(TEXTURES.wallpaper,x,y,1,'rgba(74,57,20,.22)',k)){
    k.fillStyle='#6d653c';k.fillRect(x*tile,y*tile,tile,tile);
   }
   k.fillStyle='rgba(68,49,16,.22)';k.fillRect(x*tile,y*tile+34,40,6);
   k.fillStyle='rgba(255,246,174,.13)';k.fillRect(x*tile,y*tile,40,3);
  }else{
   if(!drawTextureTile(TEXTURES.carpet,x,y,1,'rgba(81,61,16,.12)',k)){
    k.fillStyle='#c6b56f';k.fillRect(x*tile,y*tile,tile,tile);
   }
   const h=hashTile(x,y);
   if(h%11===0){k.fillStyle='rgba(66,48,21,.13)';k.fillRect(x*tile+(h%24),y*tile+((h>>>5)%25),9,7);}
   if(h%17===0){k.fillStyle='rgba(235,214,135,.18)';k.fillRect(x*tile+5,y*tile+6,13,2);}
  }
  drawLevel0Detail(x,y,isWall,k);
  // Deterministische Pixelakzente fuer mehr Materialtiefe ohne zusaetzliche Laufzeit-Texturen.
  const h=hashTile(x,y),tx=x*tile,ty=y*tile;
  if(isWall&&h%5===0){
   k.fillStyle='rgba(231,207,129,.16)';k.fillRect(tx+5+(h%19),ty+7,7,2);
   k.fillStyle='rgba(35,29,17,.16)';k.fillRect(tx+27,ty+22+(h%8),5,3);
  }
  else if(!isWall&&h%4===0){
   k.fillStyle='rgba(82,61,24,.10)';k.fillRect(tx+5+(h%21),ty+12+(h%13),3,2);
   k.fillStyle='rgba(255,235,166,.18)';k.fillRect(tx+26,ty+29,5,2);
  }
  return;
 }
}
}

/* GESPEICHERTE KACHELEBENE DER HINTERRAEUME */
// Boden, Waende, Zonentoenung und Fallgruben aendern sich nur, wenn ein Feld entdeckt wird.
// Sie liegen in einer Ebene in Bildschirmaufloesung, etwas groesser als das Bild, und werden je Bild 1:1 kopiert.
// Neu gezeichnet wird nur eine Kachel, deren Zustand sich geaendert hat; beim Scrollen wird der Inhalt verschoben.
const ZT_MARGIN=2,ZT_W=Math.ceil(800/tile)+1+2*ZT_MARGIN,ZT_H=Math.ceil(520/tile)+1+2*ZT_MARGIN;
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
const set=worldZone==='poolrooms'?exploredPoolTiles:(worldZone==='fun'?exploredFunTiles:exploredTiles);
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
ctx.drawImage(ztCanvas,(cxr-ztX*tile)*RENDER_SCALE,(cyr-ztY*tile)*RENDER_SCALE,800*RENDER_SCALE,520*RENDER_SCALE,
 cxr,cyr,800,520);
ctx.imageSmoothingEnabled=true;
}

function drawShoutEffect(now){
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
// Ein vorgezeichnetes Lampen-Sprite; das Flackern steuert nur globalAlpha (f/1.2 bleibt unter 1).
let level0LightSprite=null;
function makeLevel0LightSprite(){
 const cv=document.createElement('canvas');cv.width=cv.height=164*RENDER_SCALE;
 const g=cv.getContext('2d');g.scale(RENDER_SCALE,RENDER_SCALE);
 const rad=g.createRadialGradient(82,82,4,82,82,82);
 rad.addColorStop(0,'rgba(255,244,185,.264)');rad.addColorStop(1,'rgba(255,244,185,0)');
 g.fillStyle=rad;g.beginPath();g.arc(82,82,82,0,Math.PI*2);g.fill();
 g.fillStyle='rgba(250,245,210,.696)';g.fillRect(73,65,18,4);
 return cv;
}
function drawLevel0Lighting(now){
 if(!level0LightSprite)level0LightSprite=makeLevel0LightSprite();
 const lights=[[6,3],[14,3],[10,9],[23,4],[32,8],[43,15],[53,16],[49,29],[58,34]];
 lights.forEach(([lx,ly],idx)=>{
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
let neonDarkSprite=null;
function makeNeonDarkSprite(){
 const cv=document.createElement('canvas');cv.width=cv.height=150*RENDER_SCALE;
 const g=cv.getContext('2d');g.scale(RENDER_SCALE,RENDER_SCALE);
 const rad=g.createRadialGradient(75,75,6,75,75,75);
 rad.addColorStop(0,'rgba(12,10,4,.5)');rad.addColorStop(.55,'rgba(12,10,4,.26)');rad.addColorStop(1,'rgba(12,10,4,0)');
 g.fillStyle=rad;g.fillRect(0,0,150,150);
 return cv;
}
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
 const inSchleuse=zone==='base'&&!(sx+sw<camX||sy+sh<camY||sx>camX+800||sy>camY+520);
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
 if(!neonDarkSprite)neonDarkSprite=makeNeonDarkSprite();
 if(!level0LightSprite)level0LightSprite=makeLevel0LightSprite();
 ctx.imageSmoothingEnabled=false;
 if(f.on){ctx.globalAlpha=.5;ctx.drawImage(level0LightSprite,f.x-82,f.y-82,164,164);}
 else ctx.drawImage(neonDarkSprite,f.x-75,f.y-75,150,150);
 ctx.globalAlpha=1;ctx.imageSmoothingEnabled=true;
}

function drawLevel0Extras(now){
// Zonentoenung und Fallgruben liegen in der gespeicherten Kachelebene (drawZoneTileLayer).

drawLevel0Doors();
drawLevel0Furniture();
drawLevel0Lighting(now);

const markers=[
 [19,6,'SEKTOR 0-B \u2192'],[9,19,'\u2193 TIEFE 0-C'],[31,7,'ARCHIV'],[9,8,'GARAGE / BASE'],
 [53,33,'LEVEL 37 \u2192']
];
ctx.fillStyle='rgba(66,58,28,.75)';ctx.font='bold 10px system-ui';
markers.forEach(([mx,my,label])=>ctx.fillText(label,mx*tile+4,my*tile+24));

// Rueckweg-Schleuse ('R')
const ex=level0Exit();
if(ex){
const px=ex.x*tile,py=ex.y*tile,pulse=.65+Math.sin(now/320)*.25;
ctx.fillStyle='#2b4636';ctx.fillRect(px+3,py+3,34,34);
ctx.strokeStyle='rgba(184,212,155,'+pulse+')';ctx.lineWidth=2.5;ctx.strokeRect(px+3,py+3,34,34);
ctx.fillStyle='#b8d49b';ctx.font='bold 10px system-ui';ctx.textAlign='center';
ctx.fillText(kartMode?'GARAGE':'BASIS',px+20,py+17);ctx.fillText(kartMode?'PARKEN + E':'\u2190 E \u2192',px+20,py+29);
ctx.textAlign='left';ctx.lineWidth=1;
}

// Uebergang zu Level Fun ('F')
if(funPortal){
 const px=funPortal.x*tile,py=funPortal.y*tile,pulse=.65+Math.sin(now/250)*.25;
 ctx.fillStyle='#6b315e';ctx.fillRect(px+3,py+3,34,34);
 ctx.strokeStyle='rgba(255,155,225,'+pulse+')';ctx.lineWidth=2.5;ctx.strokeRect(px+3,py+3,34,34);
 ctx.fillStyle='#ffe0f5';ctx.font='bold 9px system-ui';ctx.textAlign='center';
 ctx.fillText('LEVEL',px+20,py+16);ctx.fillText('FUN',px+20,py+28);
 ctx.textAlign='left';ctx.lineWidth=1;
}

// Uebergang zu Level 37 -- Poolrooms ('P')
if(poolPortal){
const px=poolPortal.x*tile,py=poolPortal.y*tile,pulse=.65+Math.sin(now/280)*.25;
ctx.fillStyle='#195461';ctx.fillRect(px+3,py+3,34,34);
ctx.strokeStyle='rgba(130,235,245,'+pulse+')';ctx.lineWidth=2.5;ctx.strokeRect(px+3,py+3,34,34);
ctx.fillStyle='#9cf6ff';ctx.font='bold 9px system-ui';ctx.textAlign='center';
ctx.fillText('LVL 37',px+20,py+17);ctx.fillText('POOLS',px+20,py+29);
ctx.textAlign='left';ctx.lineWidth=1;
}

drawSmilerSprite(now);

drawSoftDarkZones();

drawLevel0Light(now);
drawShoutEffect(now);
}
/* POOLROOMS-SZENE ZEICHNEN (TUERKISFARBENES WASSER, TIEFE & TREPPEN) */
function drawPoolBoatWorld(now){
 if(worldZone!=='poolrooms'||!poolBoat)return;
 const al=poolBoatMode?1:seenAlpha(poolBoat.x,poolBoat.y);
 if(al<=0.01)return;
 const x=(poolBoatMode?player.x:poolBoat.x)*tile,y=(poolBoatMode?player.y:poolBoat.y)*tile;
 const heading=Number.isFinite(poolBoat.heading)?poolBoat.heading:-Math.PI/2;
 ctx.save();ctx.globalAlpha*=al;ctx.translate(x,y);ctx.rotate(heading+Math.PI/2);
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
function drawPoolroomsExtras(now){
const vr=visibleTileRange(WP,HP);
for(let y=vr.y0;y<vr.y1;y++){
for(let x=vr.x0;x<vr.x1;x++){
if(!exploredPoolTiles.has(x+','+y))continue;
const ch=MAP_POOL[y][x];
if(ch==='.'){
 // Wasserfarbe und Grundtextur wurden bereits im Haupt-Tile-Render gezeichnet.
}else if(ch==='S'){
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
drawPoolBoatWorld(now);
drawPoolEntitySprite(now);
ctx.fillStyle='#d8f8ff';ctx.font='18px system-ui';
ctx.fillText('LEVEL 37 \u00b7 POOLROOMS (SEED '+worldSeed+')',20,30);
ctx.font='12px system-ui';
ctx.fillText('Geflieste Becken \u00b7 Wasserreflexionen \u00b7 Tiefes Wasser kostet Ausdauer \u00b7 L: R\u00fcckweg',20,48);
}

// Schriftzug auf der Eingangsmatte.
function drawLibraryEntrance(now){
 ctx.fillStyle='#e8cf8a';ctx.font='bold 9px system-ui';ctx.textAlign='center';
 ctx.fillText('BIBLIOTHEK',50.5*tile,14.5*tile+3);ctx.textAlign='left';
}
function drawRobertOilChange(now){
 if(robertOilChangeEventTimer<=0||worldZone!=='base')return;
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

// Die HD-Farbtoenung je Zone liegt als CSS-Ebene ueber dem Bild: der Browser mischt sie ohne Zeichenaufwand.
// Hier wird nur die Klasse gewechselt, wenn sich Zone oder HD-Schalter aendern.
// HD-Farbtoenung je Zone: ein Hauch Farbe ueber dem ganzen Bild, als letzte Flaeche gezeichnet.
const HD_TINT={
 level0:'rgba(245,207,120,0.018)',
 poolrooms:'rgba(105,220,235,0.018)',
 fun:'rgba(235,145,220,0.018)',
 base:'rgba(185,215,160,0.018)'
};
function drawHDAtmosphere(){
 const t=hdGraphicsEnabled&&HD_TINT[worldZone];
 if(!t)return;
 ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 ctx.fillStyle=t;ctx.fillRect(0,0,800,520);ctx.restore();
}
// Bildgrund in der Farbe des Seitenhintergrunds.
function clearFrame(){ctx.fillStyle='#080d0a';ctx.fillRect(0,0,800,520);}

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
 if(worldZone!=='level0')return;
 const m=level0DarkMap(),w=MAP0[0].length,h=MAP0.length;
 if(softDarkKey!==m){softDarkKey=m;softDarkSprites=darkAreas.filter(a=>a.kind===1).map(a=>makeSoftDarkSprite(a,w));}
 ctx.imageSmoothingEnabled=false;
 for(const s of softDarkSprites){
  if(s.x+s.w<camX||s.y+s.h<camY||s.x>camX+800||s.y>camY+520)continue;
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
  const c=['#a14f4a','#4f7a9a','#c8b062','#5c8a63','#8a6fa5'];
  for(let i=0;i<7;i++)box(c[i%5],-9,-26+i*8,18,6);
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

/* WELTBILD: ZWISCHENSPEICHER & HAUPTZEICHNUNG */
// Unter fast deckenden Fenstern (Dialog, Missionslog, Bericht, Leseansicht) wird die Welt nur jedes fuenfte Bild
// neu gezeichnet und dazwischen als Kopie eingesetzt; die Fenster selbst laufen mit jedem Bild.
const worldSnap=document.createElement('canvas'),worldSnapCtx=worldSnap.getContext('2d');
let worldSnapAge=99,mapDrawnKey='';
function mapSignature(){
 const set=worldZone==='level0'?exploredTiles:(worldZone==='poolrooms'?exploredPoolTiles:exploredFunTiles);
 return worldZone+'|'+set.size+'|'+getActiveGrid(worldZone).w+'|'+Math.floor(player.x)+','+Math.floor(player.y)+'|'+
  c.width+'|'+mapMarkers.map(m=>m.zone+m.x+','+m.y+m.label).join(';');
}
function draw(){
const now=performance.now();
// Die Karte deckt das ganze Bild ab; sie wird nur neu gezeichnet, wenn sich ihr Inhalt aendert.
if(mapOpen){
 const k=mapSignature();
 if(k!==mapDrawnKey){clearFrame();drawWorldMap();drawHDAtmosphere();mapDrawnKey=k;}
 return;
}
mapDrawnKey='';
const covered=!!(dlg||missionOpen||reportModalData||readerOpen);
clearFrame();
if(covered&&worldSnapAge<4&&worldSnap.width===c.width&&worldSnap.height===c.height){
 worldSnapAge++;ctx.drawImage(worldSnap,0,0,800,520);
}
else{
 drawWorld(now);
 if(covered){
  if(worldSnap.width!==c.width||worldSnap.height!==c.height){worldSnap.width=c.width;worldSnap.height=c.height;}
  worldSnapCtx.clearRect(0,0,worldSnap.width,worldSnap.height);worldSnapCtx.drawImage(c,0,0);worldSnapAge=0;
 }else worldSnapAge=99;
}
drawUI(now);
drawHDAtmosphere();
}
/* SICHTFELD-LICHT: LICHTKARTE, SCHATTEN UND UEBERBLENDUNG (NUR ANZEIGE) */
// Die Formen des Blicks kommen aus fovShape() und fovLitShape() (world.js). 720 Strahlen rundum liefern gerade,
// weiche Schattenkanten. Eine Lichtkarte mit 8 x 8 Zellen pro Feld blendet schnell ein und langsam aus.
// Wandfelder leuchten als Ganzes. Jede Zelle hat eine Dunkelheit 0..1, am Rand der Dunkelzonen weich.
// Die Dunkelheit am Standort von Jonas mischt die beiden Blickformen und die Farbe des Nebels.
// Alles hier ist reiner Anzeigezustand: Zeit aus performance.now(), nicht im Spielstand.
// Personen, Wesen und Gegenstaende verschwinden schneller als Waende und Boden (FOV_TAU_SEEN_OUT, fovSeenLvl je Feld):
// wer nicht mehr im Blick ist, bleibt nur noch hoerbar (Geraeuschspuren).
const FOV_CELL=8,FOV_CPX=tile/FOV_CELL,FOV_TAU_IN=25,FOV_TAU_OUT=750,FOV_TAU_SEEN_OUT=150,FOV_TURN_MS=70;
const FOV_RAYS=720,FOV_SOFT=[1,2,3,4,3,2,1],FOV_SOFT_SUM=16;
const fovRayHit=new Float32Array(FOV_RAYS);
let fovLight=null,fovLightT=null,fovTileLit=null,fovWallLvl=null,fovSeenLvl=null,
 fovLightRows=null,fovLightW=0,fovLightH=0;
let fovDark=null,fovDarkKey=null;
// fovViewDark: Dunkelheit am Standort von Jonas, langsam nachgefuehrt,
// damit sich die Stimmung beim Wechsel allmaehlich aendert.
let fovViewAng=null,fovViewX=0,fovViewY=1,fovLastNow=null,fovViewDark=null;
const FOV_ADAPT_MS=450,FOV_ADAPT_HARD_MS=90;
const fovShadeC=document.createElement('canvas'),fovShadeX=fovShadeC.getContext('2d');
const fovFogC=document.createElement('canvas'),fovFogX=fovFogC.getContext('2d');
let fovShadeImg=null,fovShadePx=null,fovRayWall=-1;

// Rautenwinkel 0..4: steigt mit dem Winkel wie atan2, kostet aber nur eine Division.
function fovDiamond(x,y){
if(y>=0)return x>=0?y/(x+y):1-x/(y-x);
return x<0?2-y/(-x-y):3+x/(x-y);
}
// Weg eines Strahls durch das Raster: Abstand bis zur ersten Wandflaeche; fovRayWall = Index dieser Wand (-1 = keine).
function fovCastRay(g,px,py,dx,dy,maxD){
let mx=Math.floor(px),my=Math.floor(py);
const sx=dx>0?1:-1,sy=dy>0?1:-1;
const tdx=dx!==0?Math.abs(1/dx):Infinity,tdy=dy!==0?Math.abs(1/dy):Infinity;
let tmx=dx>0?(mx+1-px)*tdx:(px-mx)*tdx,tmy=dy>0?(my+1-py)*tdy:(py-my)*tdy,t=0;
for(;;){
 if(tmx<tmy){t=tmx;tmx+=tdx;mx+=sx;}else{t=tmy;tmy+=tdy;my+=sy;}
 if(t>maxD){fovRayWall=-1;return maxD;}
 if(mx<0||my<0||mx>=g.w||my>=g.h){fovRayWall=-1;return t;}
 if(blocksSight(g,mx,my)){fovRayWall=my*g.w+mx;return t;}
}
}
// Dunkelheit je Zelle: 1 im Dunkeln, 0 im Hellen. Am Rand einer Dunkelzone ein Saum von einem Feld,
// am Rand eines dunklen Raums eine harte Kante.
function fovDarkSource(){return worldZone==='level0'?level0DarkMap():null;}
function buildFovDark(g){
const m=fovDarkSource();
fovDarkKey=m;fovDark=new Float32Array(fovLightW*fovLightH);
if(!m||m.length!==g.w*g.h)return;
const w=g.w,h=g.h,inv=1/FOV_CELL;
const soft=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&m[y*w+x]===1?1:0;
for(let ty=0;ty<h;ty++)for(let tx=0;tx<w;tx++){
 const k=m[ty*w+tx];
 if(k===2){
  for(let j=0;j<FOV_CELL;j++)
   fovDark.fill(1,(ty*FOV_CELL+j)*fovLightW+tx*FOV_CELL,(ty*FOV_CELL+j)*fovLightW+tx*FOV_CELL+FOV_CELL);
  continue;
 }
 let near=k===1;
 for(let dy=-1;dy<=1&&!near;dy++)for(let dx=-1;dx<=1;dx++)if(soft(tx+dx,ty+dy)){near=true;break;}
 if(!near)continue;
 for(let cj=0;cj<FOV_CELL;cj++){
  const uy=ty+(cj+.5)*inv-.5,iy=Math.floor(uy),fy=uy-iy,row=(ty*FOV_CELL+cj)*fovLightW+tx*FOV_CELL;
  for(let ci=0;ci<FOV_CELL;ci++){
   const ux=tx+(ci+.5)*inv-.5,ix=Math.floor(ux),fx=ux-ix;
   const a=soft(ix,iy)+(soft(ix+1,iy)-soft(ix,iy))*fx,b=soft(ix,iy+1)+(soft(ix+1,iy+1)-soft(ix,iy+1))*fx;
   fovDark[row+ci]=fovSmooth(a+(b-a)*fy);
  }
 }
}
}
// Ohne Sichtfeld-Nebel: nur die weiche Dunkelkarte, fuer den Lichtschein der Taschenlampe.
// fovLight bleibt leer; schaltet der Nebel ein, legt updateFovLight alles neu an.
function smoothDarkMap(){
const g=getActiveGrid(worldZone);
if(fovLightW!==g.w*FOV_CELL||fovLightH!==g.h*FOV_CELL||!fovDark){
 fovLightW=g.w*FOV_CELL;fovLightH=g.h*FOV_CELL;fovLightRows=null;buildFovDark(g);
}
else if(fovDarkKey!==fovDarkSource())buildFovDark(g);
}
// Helligkeit eines Punkts, wenn Jonas in der Dunkelheit k steht.
function fovMixShape(cs,d,R,k){
if(k<=0)return fovLitShape(cs,d);
if(k>=1)return fovShape(cs,d,R);
const a=fovLitShape(cs,d);
return a+(fovShape(cs,d,R)-a)*k;
}
function updateFovLight(now){
const g=getActiveGrid(worldZone);
if(g.rows!==fovLightRows||!fovLight){
 fovLightRows=g.rows;fovLightW=g.w*FOV_CELL;fovLightH=g.h*FOV_CELL;
 fovLight=new Float32Array(fovLightW*fovLightH);fovLightT=new Float64Array(g.w*g.h).fill(now);
 fovTileLit=new Uint8Array(g.w*g.h);fovWallLvl=new Float32Array(g.w*g.h);fovSeenLvl=new Float32Array(g.w*g.h);
 fovViewAng=null;fovLastNow=null;fovViewDark=null;
 buildFovDark(g);
}else if(fovDarkKey!==fovDarkSource())buildFovDark(g);
const dt=fovLastNow===null?16.7:Math.max(0,Math.min(100,now-fovLastNow));fovLastNow=now;
const target=Math.atan2(fovDirY,fovDirX);
if(fovViewAng===null)fovViewAng=target;
let diff=target-fovViewAng;while(diff>Math.PI)diff-=2*Math.PI;while(diff<-Math.PI)diff+=2*Math.PI;
fovViewAng+=diff*(1-Math.exp(-dt/FOV_TURN_MS));
const dx=Math.cos(fovViewAng),dy=Math.sin(fovViewAng);fovViewX=dx;fovViewY=dy;
const pci=Math.min(fovLightW-1,Math.max(0,Math.floor(player.x*FOV_CELL))),
 pcj=Math.min(fovLightH-1,Math.max(0,Math.floor(player.y*FOV_CELL)));
const kv=fovDark[pcj*fovLightW+pci];
// An Tueren und in dunklen Raeumen wechselt die Stimmung fast sofort: harter Hell-Dunkel-Kontrast.
const ptx=Math.floor(player.x),pty=Math.floor(player.y),
 hard=worldZone==='level0'&&(darkKindAt(ptx,pty)===2||(MAP0[pty]&&MAP0[pty][ptx]==='D'));
fovViewDark=fovViewDark===null||Math.abs(kv-fovViewDark)<0.002?kv:
 fovViewDark+(kv-fovViewDark)*(1-Math.exp(-dt/(hard?FOV_ADAPT_HARD_MS:FOV_ADAPT_MS)));
const vd=fovViewDark,R=getFogRadius(),RD=R*FOV_FWD,RM=vd>=1?RD:Math.max(RD,FOV_LIT_REACH),
 SC=vd>=1?FOV_DARK_COS:FOV_LIT_COS;
const px=player.x,py=player.y,gw=g.w;
const solid=(x,y)=>x<0||y<0||x>=g.w||y>=g.h||blocksSight(g,x,y);
fovWallLvl.fill(0);
for(let b=0;b<FOV_RAYS;b++){
 const p=(b+.5)*4/FOV_RAYS,q=Math.floor(p),r=p-q;
 let rx=q===0?1-r:(q===1?-r:(q===2?r-1:r)),ry=q===0?r:(q===1?1-r:(q===2?-r:r-1));
 const n=hyp(rx,ry);rx/=n;ry/=n;
 const cs=rx*dx+ry*dy,h=fovCastRay(g,px,py,rx,ry,cs>SC?RM+1:FOV_NEAR+1);
 fovRayHit[b]=h;
 if(fovRayWall>=0){const v=fovMixShape(cs,h,R,vd);if(v>fovWallLvl[fovRayWall])fovWallLvl[fovRayWall]=v;}
}
const tx0=Math.max(0,Math.floor(camX/tile)-1),tx1=Math.min(g.w,Math.ceil((camX+800)/tile)+1);
const ty0=Math.max(0,Math.floor(camY/tile)-1),ty1=Math.min(g.h,Math.ceil((camY+520)/tile)+1);
// Wand in der Innenecke: so hell wie die schwaecher beleuchtete ihrer beiden Nachbarwaende.
for(let ty=ty0;ty<ty1;ty++)for(let tx=tx0;tx<tx1;tx++){
 const wi=ty*gw+tx;
 if(!solid(tx,ty)||fovWallLvl[wi]>=FOV_SEEN)continue;
 for(let c=0;c<4;c++){
  const sx=c&1?-1:1,sy=c&2?-1:1;
  if(!solid(tx+sx,ty)||!solid(tx,ty+sy)||solid(tx+sx,ty+sy))continue;
  const v=Math.min(fovWallLvl[wi+sx],fovWallLvl[wi+sy*gw]);
  if(v>fovWallLvl[wi])fovWallLvl[wi]=v;
 }
}
const inv=1/FOV_CELL,binK=FOV_RAYS/4;
for(let ty=ty0;ty<ty1;ty++)for(let tx=tx0;tx<tx1;tx++){
 const wi=ty*gw+tx,wall=solid(tx,ty);
 const cvx=tx+.5-px,cvy=ty+.5-py,dc=hyp(cvx,cvy);
 // Feld sicher ausserhalb des Blicks (zu weit, oder hinter Jonas ausserhalb des kleinen Kreises): Licht ist 0.
 const out=wall?fovWallLvl[wi]<FOV_SEEN:(dc>RM+0.75||(dc>FOV_NEAR+1.65&&cvx*dx+cvy*dy+0.8<SC*dc));
 if(out&&!fovTileLit[wi]){fovLightT[wi]=now;fovSeenLvl[wi]=0;continue;}
 const tdt=Math.max(0,now-fovLightT[wi]);fovLightT[wi]=now;
 const kin=1-Math.exp(-tdt/FOV_TAU_IN),kout=1-Math.exp(-tdt/FOV_TAU_OUT);
 let maxL=0,maxV=0;
 for(let cj=0;cj<FOV_CELL;cj++){
  const row=(ty*FOV_CELL+cj)*fovLightW+tx*FOV_CELL,vy=ty+(cj+.5)*inv-py;
  for(let ci=0;ci<FOV_CELL;ci++){
   let V=wall&&!out?1:0;
   if(!wall&&!out){
    const vx=tx+(ci+.5)*inv-px,d=hyp(vx,vy);
    if(d<=RM){
     V=fovMixShape(d>1e-6?(vx*dx+vy*dy)/d:1,d,R,vd);
     if(V>0.003){
      let bc=Math.floor(fovDiamond(vx,vy)*binK);if(bc>=FOV_RAYS)bc=FOV_RAYS-1;
      let w=0;
      for(let s=0;s<7;s++){
       let bb=bc+s-3;
       if(bb<0)bb+=FOV_RAYS;else if(bb>=FOV_RAYS)bb-=FOV_RAYS;
       if(d<=fovRayHit[bb])w+=FOV_SOFT[s];
      }
      V*=w/FOV_SOFT_SUM;
     }
    }
   }
   const l=fovLight[row+ci],nl=V>l?l+(V-l)*kin:l+(V-l)*kout;
   fovLight[row+ci]=nl;if(nl>maxL)maxL=nl;if(V>maxV)maxV=V;
  }
 }
 fovTileLit[wi]=maxL>0.002?1:0;
 const sl=fovSeenLvl[wi];
 fovSeenLvl[wi]=maxV>sl?sl+(maxV-sl)*kin:sl+(maxV-sl)*(1-Math.exp(-tdt/FOV_TAU_SEEN_OUT));
}
}
function fovLightAtTile(tx,ty){
if(!fovLight||tx<0||ty<0||tx*FOV_CELL>=fovLightW||ty*FOV_CELL>=fovLightH)return 0;
if(!fovTileLit[ty*(fovLightW/FOV_CELL)+tx])return 0;
let m=0;
for(let j=0;j<FOV_CELL;j++){
 const row=(ty*FOV_CELL+j)*fovLightW+tx*FOV_CELL;
 for(let i=0;i<FOV_CELL;i++)if(fovLight[row+i]>m)m=fovLight[row+i];
}
return m;
}
// Deckkraft fuer Personen, Wesen und Gegenstaende:
// sichtbar, sobald ihr Feld beruehrt wird, schnell ein- und ausgeblendet.
function seenAlpha(x,y){
const tx=Math.floor(x),ty=Math.floor(y);
if(fovActive()){
 const w=fovLightW/FOV_CELL;
 return fovSeenLvl&&tx>=0&&ty>=0&&tx<w&&ty*FOV_CELL<fovLightH?fovSmooth(fovSeenLvl[ty*w+tx]/0.45):0;
}
if(!fogZone())return 1;
return simpleSeen&&tx>=0&&ty>=0&&tx<simpleW&&ty*simpleW<simpleSeen.length?simpleSeen[ty*simpleW+tx]:0;
}
function seenNow(x,y){return seenAlpha(x,y)>0.01;}
// Die Bacteria ist gross: sichtbar, sobald irgendein Teil ihres Koerpers im Blick ist, nicht nur das Feld unter ihr.
// Jagt sie Jonas, bleibt sie nach dem letzten Blick CHASER_HOLD_MS voll sichtbar und blendet dann aus;
// bis CHASER_FEEL Felder hinter ihm spuert er sie bei freier Linie. Sonst flackert sie, wenn er vor ihr wegrennt.
// Reiner Anzeigezustand, Zeit aus performance.now().
const CHASER_HOLD_MS=1500,CHASER_FADE_MS=700,CHASER_FEEL=4;
const BACTERIA_BODY=[[0,0],[-.6,0],[.6,0],[0,-.8],[-.5,-.8],[.5,-.8]];
const bacteriaVis={a:0,seen:-1e9,t:0};
function bacteriaAlpha(now){
 let a=0;
 for(const [ox,oy] of BACTERIA_BODY)a=Math.max(a,seenAlpha(bacteria.x+ox,bacteria.y+oy));
 const hunting=(bacteria.state==='chase'||bacteria.state==='detected'||bacteria.state==='search')&&
  bacteria.targetKind!=='markus';
 if(hunting&&hyp(bacteria.x-player.x,bacteria.y-player.y)<CHASER_FEEL&&
  fovLineOpen(getActiveGrid(worldZone),player.x,player.y,bacteria.x,bacteria.y))a=1;
 const v=bacteriaVis,dt=Math.max(0,Math.min(250,now-v.t));v.t=now;
 if(a>=0.5)v.seen=now;
 if(a>=v.a||!hunting)v.a=a;
 else if(now-v.seen>CHASER_HOLD_MS)v.a=Math.max(a,v.a-dt/CHASER_FADE_MS);
 return v.a;
}
function drawAlpha(al,fn){
 if(al<=0.01)return;
 if(al>=1){fn();return;}
 ctx.save();ctx.globalAlpha*=al;fn();ctx.restore();
}

/* GERAEUSCHSPUREN: HOERBARES AUSSERHALB DES BLICKS (NUR ANZEIGE) */
// Wer sich im Bild, aber ausserhalb des Blickfelds bewegt,
// hinterlaesst verblassende Schritte und kurze Geraeuschwoerter.
// Hinter Waenden oder geschlossenen Tueren bleibt nur das Wort, ungenau verortet.
// Reiner Anzeigezustand aus den Positionen je Bild, nicht im Spielstand.
const SOUND_PRINT_MS=2600,SOUND_WORD_MS=1300,SOUND_STEP=0.5,SOUND_VAGUE=1.5;
const SOUND_COL={danger:'224,82,60',person:'232,220,160'};
let soundZone='',soundTracks={},soundPrints=[],soundWords=[];
function soundSources(){
 const s=[];
 if(worldZone==='level0'){
  if(bacteria.active&&bacteria.state!=='defeated')s.push({
   id:'bacteria',x:bacteria.x,y:bacteria.y,kind:'danger',big:true,words:['schlurf','kratz']
  });
  if(!markusAtBase)s.push({id:'markus',x:markus.x,y:markus.y,kind:'person',words:['tapp','tapp tapp']});
  if(leonFollowing&&!kartMode){
   const l=people.find(q=>q.id==='leon');
   if(l)s.push({id:'leon',x:l.x,y:l.y,kind:'person',words:['tapp','tapp tapp']});
  }
 }else if(worldZone==='poolrooms'){
  if(poolEntity.active)s.push({
   id:'pool',x:poolEntity.x,y:poolEntity.y,kind:'danger',big:true,words:['platsch','blubb']
  });
 }else if(worldZone==='fun')s.push({
  id:'party',x:funPartygoer.x,y:funPartygoer.y,kind:'person',words:['kicher','hihi']
 });
 return s;
}
function drawSoundMarks(now){
 if(!fogZone()){soundTracks={};soundPrints=[];soundWords=[];return;}
 if(soundZone!==worldZone){soundZone=worldZone;soundTracks={};soundPrints=[];soundWords=[];}
 const onScreen=(x,y)=>x*tile>camX&&x*tile<camX+800&&y*tile>camY&&y*tile<camY+520;
 for(const s of soundSources()){
  const t=soundTracks[s.id];
  if(!t){soundTracks[s.id]={x:s.x,y:s.y,side:1,word:0};continue;}
  const dx=s.x-t.x,dy=s.y-t.y,d=hyp(dx,dy);
  if(d>3){t.x=s.x;t.y=s.y;continue;}
  if(d<SOUND_STEP)continue;
  t.x=s.x;t.y=s.y;t.side=-t.side;
  if(!onScreen(s.x,s.y)||(s.id==='bacteria'?bacteriaVis.a:seenAlpha(s.x,s.y))>0.05)continue;
  const muffled=!fovLineOpen(getActiveGrid(worldZone),player.x,player.y,s.x,s.y),j=muffled?SOUND_VAGUE:0;
  if(!muffled)soundPrints.push({x:s.x,y:s.y,ux:dx/d,uy:dy/d,side:t.side,t:now,kind:s.kind,big:s.big});
  if(now>=t.word){
   t.word=now+1100;
   soundWords.push({
    x:s.x+(Math.random()*2-1)*j,y:s.y+(Math.random()*2-1)*j,t:now,kind:s.kind,big:s.big,
    text:s.words[Math.floor(Math.random()*s.words.length)]
   });
  }
 }
 soundPrints=soundPrints.filter(p=>now-p.t<SOUND_PRINT_MS);
 soundWords=soundWords.filter(w=>now-w.t<SOUND_WORD_MS);
 ctx.save();
 for(const p of soundPrints){
  const a=(1-(now-p.t)/SOUND_PRINT_MS)*0.85*(1-Math.min(1,seenAlpha(p.x,p.y)*3));
  if(a<=0.01)continue;
  const px=p.x*tile-p.uy*p.side*4,py=p.y*tile+p.ux*p.side*4;
  ctx.fillStyle='rgba('+SOUND_COL[p.kind]+','+a+')';
  ctx.beginPath();ctx.ellipse(px,py,p.big?5:4,p.big?3.5:2.5,Math.atan2(p.uy,p.ux),0,Math.PI*2);ctx.fill();
 }
 ctx.textAlign='center';ctx.lineWidth=3;ctx.lineJoin='round';
 for(const w of soundWords){
  const k=(now-w.t)/SOUND_WORD_MS,a=k<0.15?k/0.15:1-(k-0.15)/0.85;
  ctx.font=(w.big?'bold italic 15px':'bold italic 13px')+' system-ui';
  const x=w.x*tile,y=w.y*tile-14-k*10;
  ctx.strokeStyle='rgba(20,22,20,'+(a*0.75)+')';ctx.strokeText(w.text,x,y);
  ctx.fillStyle='rgba('+SOUND_COL[w.kind]+','+a+')';ctx.fillText(w.text,x,y);
 }
 ctx.textAlign='left';ctx.lineWidth=1;ctx.lineJoin='miter';
 ctx.restore();
}
// Sichtfeld-Nebel: nie Gesehenes fast deckend, Erinnertes weniger, Gesehenes frei.
// Steht Jonas im Hellen, liegt ueber allem ausserhalb des Blicks grauer Nebel: ungleich dicht, langsam treibend,
// nahe bei Jonas duenner als in der Ferne. Erinnertes behaelt zarte Umrisse.
// Steht er im Dunkeln, ist alles schwarz verhangen, auch der Lichtkegel etwas. Abseits der Blickachse ist es
// dichter, damit es geradeaus am hellsten wirkt. Erinnerte helle Bereiche bleiben etwas heller als Dunkelzonen.
// Beim Wechsel blendet fovViewDark zwischen beiden.
// Eine kleine Ebene mit einem Bildpunkt je Lichtzelle, bilinear hochskaliert.
const FOV_LIT_MEM_NEAR=0.62,FOV_LIT_MEM_FAR=0.86,FOV_LIT_NEW=0.96,
 FOV_LIT_RGB_LO=[124,126,121],FOV_LIT_RGB_HI=[198,200,195];
// Schleier im Lichtkegel: auf dunklem Boden FOV_DARK_VEIL, auf hellem FOV_LIT_VEIL
// (dort scheint die eigene Beleuchtung).
const FOV_DARK_MEM=0.885,FOV_DARK_MEM_LIT=0.91,FOV_DARK_NEW=0.98,FOV_DARK_VEIL=0.04,FOV_LIT_VEIL=0.05,
 FOV_DARK_RGB=[6,7,5];
// Nebelschwaden: Rauschgitter mit einem Wert je FOV_NOISE_TILES Feldern, wiederholt sich alle FOV_NOISE_N Punkte.
// Zwei Lagen treiben gegeneinander und schwingen leicht hin und her: der Nebel wabert.
const FOV_NOISE_N=32,FOV_NOISE_TILES=2.5,FOV_NOISE_DRIFT=0.00025;
const fovNoise=Float32Array.from({length:FOV_NOISE_N*FOV_NOISE_N},()=>Math.random());
function fovNoiseAt(x,y){
const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,N=FOV_NOISE_N;
const x0=(ix%N+N)%N,y0=(iy%N+N)%N,x1=(x0+1)%N,y1=(y0+1)%N;
const sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
const a=fovNoise[y0*N+x0]+(fovNoise[y0*N+x1]-fovNoise[y0*N+x0])*sx;
const b=fovNoise[y1*N+x0]+(fovNoise[y1*N+x1]-fovNoise[y1*N+x0])*sx;
return a+(b-a)*sy;
}
const fovFillCache=new Map();
function fovFill(p){
let s=fovFillCache.get(p);
if(!s){
 if(fovFillCache.size>4096)fovFillCache.clear();
 s='rgba('+(p&255)+','+(p>>>8&255)+','+(p>>>16&255)+','+((p>>>24)/255)+')';
 fovFillCache.set(p,s);
}
return s;
}
function drawFovShade(){
if(!fovActive()||!fovLight)return;
const g=getActiveGrid(worldZone),
 set=worldZone==='poolrooms'?exploredPoolTiles:(worldZone==='fun'?exploredFunTiles:exploredTiles);
const RM=getFogRadius()*FOV_FWD,px=player.x,py=player.y,inv=1/FOV_CELL;
const cx0=Math.max(0,Math.floor(camX/FOV_CPX)-1),cy0=Math.max(0,Math.floor(camY/FOV_CPX)-1);
const cw=Math.min(fovLightW-cx0,Math.ceil(800/FOV_CPX)+3),ch=Math.min(fovLightH-cy0,Math.ceil(520/FOV_CPX)+3);
if(cw<=0||ch<=0)return;
if(!fovShadeImg||fovShadeImg.width!==cw||fovShadeImg.height!==ch){
 fovShadeC.width=cw;fovShadeC.height=ch;fovShadeImg=fovShadeX.createImageData(cw,ch);
 fovShadePx=new Uint32Array(fovShadeImg.data.buffer);
}
// Erkundet oder nicht, einmal je Feld (mit einem Feld Rand). Der Uebergang zu nie Gesehenem liegt weich
// in der aeusseren Haelfte der erkundeten Felder.
const kx0=Math.floor(cx0*inv)-1,ky0=Math.floor(cy0*inv)-1,
 kw=Math.floor((cx0+cw-1)*inv)-kx0+3,kh=Math.floor((cy0+ch-1)*inv)-ky0+3;
const known=new Uint8Array(kw*kh);
for(let y=0;y<kh;y++)for(let x=0;x<kw;x++)known[y*kw+x]=set.has((kx0+x)+','+(ky0+y))?1:0;
const vd=fovViewDark,lv=1-vd,drift=(fovLastNow||0)*FOV_NOISE_DRIFT,nk=1/FOV_NOISE_TILES,R2=FOV_LIT_REACH*FOV_LIT_REACH;
// Der Nebel selbst (Dichte vor dem Licht und Farbe) aendert sich nur ueber halbe Felder: er wird auf einem Gitter
// je 2 x 2 Zellen berechnet, je Zelle nur gemischt. Die Verwirbelung ist je eine Sinuswelle ueber Zeilen und Spalten.
const nw=(cw>>1)+2,nh=(ch>>1)+2,fogA=new Float32Array(nw*nh),fogC=new Uint32Array(nw*nh);
const t=drift*4,sx=new Float32Array(nw);
for(let h=0;h<nw;h++)sx[h]=0.35*Math.sin((cx0+h*2)*inv*0.9-t);
for(let v=0;v<nh;v++){
 const cj=cy0+v*2,y=(cj+.5)*inv,vy=y-py,sy=0.35*Math.sin(y*0.8+t*0.7),ay=y*nk;
 const ty=Math.floor(y),uy=y-.5,iy=Math.floor(uy),fy=uy-iy,ry0=(iy-ky0)*kw,ry1=ry0+kw,
  lrow=Math.min(cj,fovLightH-1)*fovLightW;
 for(let h=0;h<nw;h++){
  const ci=cx0+h*2,x=(ci+.5)*inv,vx=x-px;
  let kn=0;
  if(known[(ty-ky0)*kw+Math.floor(x)-kx0]){
   const ux=x-.5,ix=Math.floor(ux),fx=ux-ix,c0=ix-kx0;
   const a=known[ry0+c0]+(known[ry0+c0+1]-known[ry0+c0])*fx,b=known[ry1+c0]+(known[ry1+c0+1]-known[ry1+c0])*fx;
   kn=fovSmooth((a+(b-a)*fy)*2-1);
  }
  let al=0,r=FOV_DARK_RGB[0],gg=FOV_DARK_RGB[1],bb=FOV_DARK_RGB[2];
  if(lv>0){
   const ax=x*nk+sy,by=ay+sx[h];
   const n=0.62*fovNoiseAt(ax+drift,by-drift*0.6)+0.38*fovNoiseAt(ax*2.3-drift*1.7,by*2.3+drift);
   const mem=(FOV_LIT_MEM_NEAR+(FOV_LIT_MEM_FAR-FOV_LIT_MEM_NEAR)*fovSmooth((vx*vx+vy*vy)/R2))*(0.78+0.44*n);
   al=Math.min(1,mem+(FOV_LIT_NEW+0.08*n-mem)*(1-kn))*lv;
   r=r*vd+(FOV_LIT_RGB_LO[0]+(FOV_LIT_RGB_HI[0]-FOV_LIT_RGB_LO[0])*n)*lv;
   gg=gg*vd+(FOV_LIT_RGB_LO[1]+(FOV_LIT_RGB_HI[1]-FOV_LIT_RGB_LO[1])*n)*lv;
   bb=bb*vd+(FOV_LIT_RGB_LO[2]+(FOV_LIT_RGB_HI[2]-FOV_LIT_RGB_LO[2])*n)*lv;
  }
  if(vd>0){
   const dm=(FOV_DARK_MEM_LIT+(FOV_DARK_MEM-FOV_DARK_MEM_LIT)*fovDark[lrow+Math.min(ci,fovLightW-1)])*vd;
   al+=dm+(FOV_DARK_NEW*vd-dm)*(1-kn);
  }
  fogA[v*nw+h]=al>1?1:al;
  fogC[v*nw+h]=(bb+.5|0)<<16|(gg+.5|0)<<8|(r+.5|0);
 }
}
for(let j=0;j<ch;j++){
 const cj=cy0+j,vy=(cj+.5)*inv-py,lrow=cj*fovLightW,fy=(j&1)*.5,qr=(j>>1)*nw,krow=((cj>>3)-ky0)*kw-kx0;
 for(let i=0;i<cw;i++){
  // Licht nimmt den Nebel nur von erkundeten Feldern. Was die Spiellogik noch nicht entdeckt hat, bleibt verhangen,
  // sonst schiene dort die schwarze Kachel fuer Unerkundetes durch.
  const ci=cx0+i,l=known[krow+(ci>>3)]?fovLight[lrow+ci]:0;
  // Ganz Gesehenes im Hellen bleibt leer: glatte Flaeche, die nicht hochskaliert werden muss.
  if(l>0.995&&vd<=0){fovShadePx[j*cw+i]=0;continue;}
  const q=qr+(i>>1),fx=(i&1)*.5;
  const na=fogA[q]+(fogA[q+1]-fogA[q])*fx,nb=fogA[q+nw]+(fogA[q+nw+1]-fogA[q+nw])*fx;
  let al=(na+(nb-na)*fy)*(1-l);
  if(vd>0&&l>0.01){
   const vx=(ci+.5)*inv-px,d=hyp(vx,vy);
   al+=(FOV_LIT_VEIL+(FOV_DARK_VEIL-FOV_LIT_VEIL)*fovDark[lrow+ci])*vd*l;
   if(d>1e-6)al+=0.14*vd*l*(1-fovSmooth(((vx*fovViewX+vy*fovViewY)/d-0.75)/0.25)*fovSmooth(1-d/RM));
   if(al>1)al=1;
  }
  fovShadePx[j*cw+i]=((al*255+.5|0)<<24|fogC[q])>>>0;
 }
}
fovShadeX.putImageData(fovShadeImg,0,0);
// Hochskalieren mit Glaettung ist teuer. Es geschieht darum in Spielaufloesung auf fovFogC, das danach ohne
// Glaettung verdoppelt ins Bild kommt. Felder, deren Zellen samt Rand alle gleich sind, werden als einfache
// Flaeche gefuellt (gleiches Ergebnis); nur weiche Felder kommen aus der skalierten Ebene.
const ft0=Math.floor(cx0*inv),ft1=Math.floor((cx0+cw-1)*inv),fr0=Math.floor(cy0*inv),fr1=Math.floor((cy0+ch-1)*inv);
const flatPx=(tx,ty)=>{
 const i0=Math.max(0,tx*FOV_CELL-1-cx0),i1=Math.min(cw-1,tx*FOV_CELL+FOV_CELL-cx0);
 const j0=Math.max(0,ty*FOV_CELL-1-cy0),j1=Math.min(ch-1,ty*FOV_CELL+FOV_CELL-cy0);
 const a=fovShadePx[j0*cw+i0];
 for(let j=j0;j<=j1;j++){const r=j*cw;for(let i=i0;i<=i1;i++)if(fovShadePx[r+i]!==a)return -1;}
 return a;
};
const bx0=cx0*FOV_CPX,by0=cy0*FOV_CPX,bx1=(cx0+cw)*FOV_CPX,by1=(cy0+ch)*FOV_CPX;
const flush=(t0,t1,ty,a)=>{
 const x0=Math.max(bx0,t0*tile),x1=Math.min(bx1,t1*tile),y0=Math.max(by0,ty*tile),y1=Math.min(by1,(ty+1)*tile);
 if(x1<=x0||y1<=y0||(a>=0&&a>>>24===0))return;
 if(a>=0){k.fillStyle=fovFill(a);k.fillRect(x0,y0,x1-x0,y1-y0);return;}
 const si0=Math.max(0,t0*FOV_CELL-1-cx0),si1=Math.min(cw,t1*FOV_CELL+1-cx0);
 const sj0=Math.max(0,ty*FOV_CELL-1-cy0),sj1=Math.min(ch,ty*FOV_CELL+FOV_CELL+1-cy0);
 k.save();k.beginPath();k.rect(x0,y0,x1-x0,y1-y0);k.clip();
 k.drawImage(fovShadeC,si0,sj0,si1-si0,sj1-sj0,(cx0+si0)*FOV_CPX,(cy0+sj0)*FOV_CPX,(si1-si0)*FOV_CPX,(sj1-sj0)*FOV_CPX);
 k.restore();
};
const cxr=Math.round(camX),cyr=Math.round(camY),k=fovFogX;
if(fovFogC.width!==800||fovFogC.height!==520){fovFogC.width=800;fovFogC.height=520;}
k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,800,520);k.setTransform(1,0,0,1,-cxr,-cyr);
k.imageSmoothingEnabled=true;k.imageSmoothingQuality='low';
for(let ty=fr0;ty<=fr1;ty++){
 let start=ft0,runA=flatPx(ft0,ty);
 for(let tx=ft0+1;tx<=ft1+1;tx++){
  const a=tx<=ft1?flatPx(tx,ty):-2;
  if(a!==runA||a===-2){flush(start,tx,ty,runA);start=tx;runA=a;}
 }
}
ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(fovFogC,cxr,cyr,800,520);
if(fovViewDark<1)drawFovOutlines(g,set,Math.max(0,ft0),Math.min(g.w-1,ft1),Math.max(0,fr0),Math.min(g.h-1,fr1));
ctx.restore();
}
// Zarte Umrisse des Erinnerten, wenn Jonas im Hellen steht: Wandkanten zum Boden,
// besondere Felder, Fallgruben, Gegenstaende,
// Moebel und das geparkte Kart. Nur erkundete Felder ausserhalb der Dunkelzonen. Jeder Umriss blendet mit dem
// Licht seines Felds und mit der Dunkelheit am Standort aus; dafuer gibt es acht Pfade mit gestufter Deckkraft.
const FOV_OUTLINE_STEPS=8,FOV_OUTLINE_ALPHA=0.4;
function drawFovOutlines(g,set,x0,x1,y0,y1){
const paths=[],wall=(x,y)=>x<0||y<0||x>=g.w||y>=g.h||g.rows[y][x]==='#';
const pathAt=(x,y)=>{
 if(x<x0||x>x1||y<y0||y>y1||!set.has(x+','+y)||fovDarkAt(x,y))return null;
 const s=Math.floor((1-fovLightAtTile(x,y))*FOV_OUTLINE_STEPS);
 if(s<=0)return null;
 return paths[s]||(paths[s]=new Path2D());
};
for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
 const ch=g.rows[ty][tx];
 if(ch==='.')continue;
 const p=pathAt(tx,ty);
 if(!p)continue;
 const X=tx*tile,Y=ty*tile;
 if(ch==='#'){
  if(!wall(tx,ty-1)){p.moveTo(X,Y+1);p.lineTo(X+tile,Y+1);}
  if(!wall(tx,ty+1)){p.moveTo(X,Y+tile-1);p.lineTo(X+tile,Y+tile-1);}
  if(!wall(tx-1,ty)){p.moveTo(X+1,Y);p.lineTo(X+1,Y+tile);}
  if(!wall(tx+1,ty)){p.moveTo(X+tile-1,Y);p.lineTo(X+tile-1,Y+tile);}
 }else p.rect(X+4,Y+4,tile-8,tile-8);
}
if(worldZone==='level0'){
 for(const f of pitfalls){const p=pathAt(f.x,f.y);if(p)p.rect(f.x*tile+4,f.y*tile+4,32,32);}
 const k=parkedGolfKart,p=k&&!kartMode?pathAt(Math.floor(k.x),Math.floor(k.y)):null;
 if(p){
  const a=typeof k.dir==='number'?k.dir:
   (k.dir==='right'?Math.PI/2:
   (k.dir==='down'?Math.PI:(k.dir==='left'?-Math.PI/2:0)));
  const cs=Math.cos(a),sn=Math.sin(a),cx=k.x*tile,cy=k.y*tile;
  [[-27,-18],[27,-18],[27,18],[-27,18]].forEach(([u,v],i)=>{
   const x=cx+u*cs-v*sn,y=cy+u*sn+v*cs;
   if(i)p.lineTo(x,y);else p.moveTo(x,y);
  });
  p.closePath();
 }
}else if(worldZone==='fun'){
 for(const t of FUN_TABLES){const p=pathAt(t.x,t.y);if(p)p.rect(t.x*tile+2,t.y*tile+8,42,20);}
}else if(worldZone==='poolrooms'){
 const p=pathAt(48,6),x=46*tile,y=5*tile;
 if(p){p.rect(x+5,y+2,4*tile-10,15);p.rect(x+tile+4,y+2*tile+3,2*tile-8,20);p.rect(x+2*tile+5,y+2*tile+2,25,24);}
}
for(const it of activePickups()){
 const p=pathAt(Math.floor(it.x),Math.floor(it.y));
 if(p){p.moveTo(it.x*tile+9,it.y*tile);p.arc(it.x*tile,it.y*tile,9,0,Math.PI*2);}
}
ctx.strokeStyle='#cfcfc6';ctx.lineWidth=1.5;
for(let s=1;s<=FOV_OUTLINE_STEPS;s++){
 if(!paths[s])continue;
 ctx.globalAlpha=FOV_OUTLINE_ALPHA*(1-fovViewDark)*s/FOV_OUTLINE_STEPS;ctx.stroke(paths[s]);
}
ctx.globalAlpha=1;ctx.lineWidth=1;
}
/* EINFACHE SICHT OHNE SICHTFELD-NEBEL: WEICHER NEBELRAND UND ERINNERUNG (NUR ANZEIGE) */
// Je Feld blenden "erkundet" und "gerade gesehen" (fovVisible) kurz ueber; Personen, Wesen und Gegenstaende
// folgen dem Gesehen. Eine Ebene mit einem Bildpunkt je Feldecke deckt Unerkundetes ab und verhaengt Erinnertes
// ausserhalb des Blicks leicht. Bilinear hochskaliert ergibt das weiche Raender.
// Wie beim Sichtfeld-Nebel haengt die Farbe vom Standort von Jonas ab: im Hellen grauer Nebel mit ruhenden
// Schwaden (fovNoiseAt), im Dunkeln die Farbe der unerkundeten Kachel. simpleViewDark blendet zwischen beiden.
const SIMPLE_MEM_LIT=0.55,SIMPLE_MEM_DARK=0.4,SIMPLE_TAU_IN=60,SIMPLE_TAU_OUT=200,SIMPLE_STALE_MS=250;
const SIMPLE_FOG_RGB={level0:[22,23,16],poolrooms:[12,26,30],fun:[23,16,27]};
let simpleRows=null,simpleW=0,simpleH=0,simpleExp=null,simpleSeen=null,simpleT=null,
 simpleViewDark=null,simpleLastNow=null;
const simpleFogC=document.createElement('canvas'),simpleFogX=simpleFogC.getContext('2d');
let simpleFogImg=null,simpleFogPx=null;
function updateSimpleSight(now){
const g=getActiveGrid(worldZone),set=exploredSetOf(worldZone);
if(g.rows!==simpleRows||g.w!==simpleW||g.h!==simpleH){
 simpleRows=g.rows;simpleW=g.w;simpleH=g.h;
 simpleExp=new Float32Array(g.w*g.h);simpleSeen=new Float32Array(g.w*g.h);simpleT=new Float64Array(g.w*g.h).fill(-1e9);
}
// Rand wie beim Zeichnen der Moebel: lange Stuecke ragen bis 6 Felder links und 2 oben ins Bild.
const x0=Math.max(0,Math.floor(camX/tile)-7),x1=Math.min(g.w-1,Math.floor((camX+800)/tile)+2);
const y0=Math.max(0,Math.floor(camY/tile)-3),y1=Math.min(g.h-1,Math.floor((camY+520)/tile)+2);
for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
 const i=y*g.w+x,k=x+','+y,e=set.has(k)?1:0,s=fovVisible.has(k)?1:0,dt=now-simpleT[i];
 simpleT[i]=now;
 // Zu lange nicht im Bild: ohne Ueberblendung uebernehmen.
 if(dt>SIMPLE_STALE_MS||dt<0){simpleExp[i]=e;simpleSeen[i]=s;continue;}
 const kin=1-Math.exp(-dt/SIMPLE_TAU_IN),kout=1-Math.exp(-dt/SIMPLE_TAU_OUT),sv=simpleSeen[i];
 simpleExp[i]+=(e-simpleExp[i])*kin;
 simpleSeen[i]=sv+(s-sv)*(s>sv?kin:kout);
}
// Dunkelheit am Standort, wie in updateFovLight nachgefuehrt.
smoothDarkMap();
const pci=Math.min(fovLightW-1,Math.max(0,Math.floor(player.x*FOV_CELL))),
 pcj=Math.min(fovLightH-1,Math.max(0,Math.floor(player.y*FOV_CELL)));
const kv=fovDark[pcj*fovLightW+pci]||0,dt=simpleLastNow===null?16.7:Math.max(0,Math.min(100,now-simpleLastNow));
simpleLastNow=now;
const ptx=Math.floor(player.x),pty=Math.floor(player.y),
 hard=worldZone==='level0'&&(darkKindAt(ptx,pty)===2||(MAP0[pty]&&MAP0[pty][ptx]==='D'));
simpleViewDark=simpleViewDark===null||Math.abs(kv-simpleViewDark)<0.002?kv:
 simpleViewDark+(kv-simpleViewDark)*(1-Math.exp(-dt/(hard?FOV_ADAPT_HARD_MS:FOV_ADAPT_MS)));
}
function drawSimpleFog(){
if(fovActive()||!fogZone()||!simpleSeen)return;
// Auch ueber den Kartenrand hinaus: dort gilt alles als unerkundet.
const w=simpleW,h=simpleH,x0=Math.floor(camX/tile)-1,y0=Math.floor(camY/tile)-1;
const nw=Math.floor((camX+800)/tile)+1-x0,nh=Math.floor((camY+520)/tile)+1-y0;
if(!simpleFogImg||simpleFogImg.width!==nw||simpleFogImg.height!==nh){
 simpleFogC.width=nw;simpleFogC.height=nh;simpleFogImg=simpleFogX.createImageData(nw,nh);
 simpleFogPx=new Uint32Array(simpleFogImg.data.buffer);
}
const vd=simpleViewDark||0,lv=1-vd,mem=SIMPLE_MEM_DARK*vd+SIMPLE_MEM_LIT*lv,nk=1/FOV_NOISE_TILES;
const fogAt=(x,y)=>{
 if(x<0||y<0||x>=w||y>=h)return 1;
 const i=y*w+x,e=simpleExp[i];
 return 1-e+e*(1-simpleSeen[i])*mem;
};
const D=SIMPLE_FOG_RGB[worldZone],L0=FOV_LIT_RGB_LO,L1=FOV_LIT_RGB_HI;
// Bildpunkt (i,j) ist die Feldecke (x0+1+i, y0+1+j): so dicht wie das dichteste ihrer vier Felder.
for(let j=0;j<nh;j++)for(let i=0;i<nw;i++){
 const x=x0+1+i,y=y0+1+j;
 const a=Math.max(fogAt(x-1,y-1),fogAt(x,y-1),fogAt(x-1,y),fogAt(x,y));
 let r=D[0],gg=D[1],b=D[2];
 if(lv>0){
  const n=0.62*fovNoiseAt(x*nk,y*nk)+0.38*fovNoiseAt(x*nk*2.3,y*nk*2.3);
  r=r*vd+(L0[0]+(L1[0]-L0[0])*n)*lv;gg=gg*vd+(L0[1]+(L1[1]-L0[1])*n)*lv;b=b*vd+(L0[2]+(L1[2]-L0[2])*n)*lv;
 }
 simpleFogPx[j*nw+i]=((a*255+.5|0)<<24|(b+.5|0)<<16|(gg+.5|0)<<8|(r+.5|0))>>>0;
}
simpleFogX.putImageData(simpleFogImg,0,0);
ctx.imageSmoothingEnabled=true;
ctx.drawImage(simpleFogC,0,0,nw,nh,(x0+.5)*tile,(y0+.5)*tile,nw*tile,nh*tile);
}
// Zeichnet fn mit der Deckkraft des Felds bei (x,y); unsichtbar bleibt es ungezeichnet.
function drawSeen(x,y,fn){
const al=seenAlpha(x,y);
if(al<=0.01)return;
if(al>=1){fn();return;}
ctx.save();ctx.globalAlpha*=al;fn();ctx.restore();
}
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
function drawMegSurveyTeam(now){
 const t=surveyTeams[worldZone];if(!t)return;
 const x=t.x+Math.sin(now/6200+t.seed%11)*.12,y=t.y+Math.cos(now/7100+t.seed%7)*.08;
 const alpha=seenAlpha(x,y);if(alpha<=.02)return;
 ctx.save();ctx.globalAlpha*=alpha;
 const offsets=[[-.62,.08],[.02,-.18],[.65,.12],[.08,.62]];
 for(let i=0;i<t.count;i++){
  const ox=offsets[i][0],oy=offsets[i][1],px=(x+ox)*tile,py=(y+oy)*tile;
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
function drawWorld(now){
const g=getActiveGrid(worldZone);
if(fovActive())updateFovLight(now);else if(fogZone())updateSimpleSight(now);
const cxr=Math.round(camX),cyr=Math.round(camY);
ctx.save();ctx.translate(-cxr,-cyr);

if(worldZone==='base'){
 ctx.imageSmoothingEnabled=false;ctx.drawImage(baseFloorLayer(),cxr,cyr,800,520,cxr,cyr,800,520);
 ctx.imageSmoothingEnabled=true;
}

if(worldZone!=='base')drawZoneTileLayer(g,cxr,cyr);

drawZoneDecor(now);
drawVentHatches(now);
drawPickups(now);

const {ents,jlb,jonasShares}=collectWorldEntities();
ents.forEach(e=>drawWorldEntity(e,now,jlb,jonasShares));
ctx.textAlign='left';
drawMegSurveyTeam(now);

// Bacteria wird im Hauptfeld gezeichnet, aber NICHT auf der Minimap/Erkundungskarte angezeigt
if(worldZone==='level0'&&bacteria.active)drawAlpha(bacteriaAlpha(now),()=>drawBacteriaSprite(now));
drawMarkusSwing();
drawNeonFlicker(now);
drawFovShade();
drawSimpleFog();
drawSoundMarks(now);

drawTargetPrompt(jlb);
ctx.restore();
drawScreenTints();
}
// Teile von drawWorld, in Zeichenreihenfolge. Alle ausser drawScreenTints zeichnen mit verschobener Kamera.
function drawZoneDecor(now){
if(worldZone==='level0'){
drawLevel0Extras(now);
if(parkedGolfKart&&!kartMode)drawSeen(parkedGolfKart.x,parkedGolfKart.y,()=>drawGolfKartWorld(
 parkedGolfKart.x*tile,parkedGolfKart.y*tile,
 typeof parkedGolfKart.heading==='number'?parkedGolfKart.heading:parkedGolfKart.dir,false,now,true
));
ctx.fillStyle='#d8d0a0';ctx.font='18px system-ui';ctx.fillText('LEVEL 0 \u00b7 SEED '+worldSeed,20,30);
ctx.font='12px system-ui';
ctx.fillText('Gemusterte Tapeten \u00b7 abgenutzter Teppich \u00b7 flackerndes Neonlicht.',20,48);
}else if(worldZone==='poolrooms'){
drawPoolroomsExtras(now);drawOutpostBeta(now);
}else if(worldZone==='fun'){
drawFunDecor(now);
ctx.fillStyle='#f8d7f0';ctx.font='bold 18px system-ui';ctx.fillText('LEVEL FUN \u00b7 PARTY ZONE',20,30);
}else{
// Nur Raeume, Tueren und Personen im Bild zeichnen (mit Rand fuer Beschriftungen und Sprechblasen).
const roomInView=r=>!((r.x+r.w)*tile<camX||(r.y+r.h)*tile<camY||r.x*tile>camX+800||r.y*tile>camY+520);
rooms.forEach(r=>{
 if(!roomInView(r))return;
 ctx.fillStyle=r.color;ctx.globalAlpha=.10;ctx.fillRect(r.x*tile,r.y*tile,r.w*tile,r.h*tile);ctx.globalAlpha=1;
});
ctx.fillStyle='#596f59';ctx.fillRect(9*tile,0,2*tile,7);
ctx.fillStyle='#d4d6b7';ctx.font='11px system-ui';ctx.fillText('M.E.G. BASIS \u00b7 NORDTOR',10,18);
drawBaseProps(now);
drawLibraryEntrance(now);
drawCanteenSign(now);
drawRobertOilChange(now);
doors.forEach(d=>{
 if((d.x+2)*tile<camX||(d.y+2)*tile<camY||(d.x-1)*tile>camX+800||(d.y-1)*tile>camY+520)return;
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
}
function drawPickups(now){
activePickups().forEach(p=>{
const px=p.x*tile,py=p.y*tile+Math.sin(now/360+px)*2;
if(px+20<camX||py+20<camY||px-20>camX+800||py-20>camY+520)return;
const draw=()=>{
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(p.x*tile,p.y*tile+9,11,4,0,0,Math.PI*2);ctx.fill();
 if(p.crate){
  ctx.fillStyle='#59402a';ctx.fillRect(px-12,py-10,24,19);
  ctx.fillStyle='#9b7041';ctx.fillRect(px-10,py-8,20,15);
  ctx.fillStyle='#d5b16a';ctx.fillRect(px-10,py-2,20,3);ctx.fillRect(px-2,py-8,4,15);
  ctx.strokeStyle='#382a1d';ctx.strokeRect(px-12,py-10,24,19);
  ctx.fillStyle='#e7d48e';ctx.fillRect(px-4,py-15,8,4);
 }else drawItemIcon(ITEM_DEFS[p.itemId].icon,px,py,1.15);
};
if(worldZone==='base')draw();else drawSeen(p.x,p.y,draw);
});
}
function collectWorldEntities(){
const ents=[];
const jlb=jonasLyingBed(),jonasBed=jlb?restPropAt(jlb.x,jlb.y):null;
let jonasShares=false;
if(worldZone==='base'){
const usedBeds=new Set();
people.forEach((p,i)=>{
 const st=!p.moving&&MEAL_ACT.test(p.currentAct||'')?seatAt(p.x,p.y):null;
 const bed=npcLying(p)?sleepBedFor(p,usedBeds):null;
 const share=Boolean(bed&&bed===jonasBed&&bed.kind==='bed');if(share)jonasShares=true;
 ents.push({
  n:p.name,x:bed?bed.x:p.x,y:bed?bed.y:p.y,shirt:p.color,i,
  moving:p.moving,walkT:p.walkT,dir:p.lastDir,
  seated:Boolean(st),seatDir:st&&st.dir,
  lying:Boolean(bed),bed,off:share?BED_SHARE_OFF[0]:0
 });
});
if(markusAtBase){const mb=restPropAt(14,21.5),share=Boolean(mb&&mb===jonasBed);if(share)jonasShares=true;
 ents.push({
  n:'Markus',x:14,y:21.5,shirt:markus.color,i:12,
  isMarkus:true,isMarkusBase:true,bed:mb,off:share?BED_SHARE_OFF[0]:0
 });}
}else if(['level0','poolrooms','fun'].includes(worldZone)){
if(leonFollowing&&!(poolBoatMode&&worldZone==='poolrooms')){
 const leon=people.find(q=>q.id==='leon');
 if(leon)ents.push({
  n:'Leon',
  x:kartMode&&worldZone==='level0'?player.x+0.22:leon.x,
  y:kartMode&&worldZone==='level0'?player.y+0.05:leon.y,
  shirt:leon.color,i:2,isLeonFollower:true,moving:leon.moving,walkT:leon.walkT,dir:leon.lastDir
 });
}
if(worldZone==='level0'&&!markusAtBase&&seenNow(markus.x,markus.y)){
 ents.push({n:markus.name,x:markus.x,y:markus.y,shirt:markus.color,i:6,isMarkus:true});
}
}
if(worldZone==='poolrooms')ents.push({
 n:poolOutpostNPC.name,x:poolOutpostNPC.x,y:poolOutpostNPC.y,shirt:poolOutpostNPC.color,i:14,
 isPoolOutpostNPC:true,moving:false,dir:'down'
});
if(worldZone==='fun'){
 ents.push({
  n:funGuideNPC.name,x:funGuideNPC.x,y:funGuideNPC.y,shirt:funGuideNPC.color,i:15,moving:false,dir:'down'
 });
 ents.push({
  n:'Partygoer',x:funPartygoer.x,y:funPartygoer.y,shirt:'#9c304b',i:16,
  isPartygoer:true,moving:true,dir:funPartygoer.dir
 });
}
if(!jlb&&!poolBoatMode&&!playerHidden){
ents.push({n:'JONAS',x:player.x,y:player.y,shirt:'#253b52',me:1,seated:Boolean(seat),seatDir:seat&&seat.dir});
}else if(jlb)ents.push({n:'JONAS',x:jlb.x,y:jlb.y,me:1,lyingJonas:true});
if(updateIvStand())ents.push({x:IV_STAND.x,y:IV_STAND.y,ivStand:true});
ents.sort((p,q)=>p.y-q.y);
return {ents,jlb,jonasShares};
}
function drawWorldEntity(e,now,jlb,jonasShares){
if(e.x*tile<camX-200||e.x*tile>camX+1000||e.y*tile<camY-120||e.y*tile>camY+640)return;
if(e.lyingJonas){drawSleepingJonas(jonasShares);return;}
if(e.ivStand){
 if(medWakeT>0&&jlb)drawIvStand(jlb.x*tile,jlb.y*tile+(jonasShares?BED_SHARE_OFF[1]:0));else drawIvStand();
 return;
}
const fa=!e.me&&!e.isLeonFollower?seenAlpha(e.x,e.y):1;
if(fa<=0.01)return;
if(fa<1){ctx.save();ctx.globalAlpha*=fa;}
let dir='down',frame=0,bob=0,writing=false;
if(e.me){dir=face;frame=moving?Math.floor(walkT/120)%4:0;bob=moving?frame%2:(Math.sin(now/450)>.7?1:0)}
else if(e.isMarkusBase){dir='down';frame=0;bob=0;}
else if(e.isMarkus){
const talking=dlg&&dlg.npc.name==='Markus';
dir=talking?faceTo(markus.x,markus.y,player.x,player.y):markus.dir;
frame=markus.writing?0:Math.floor(markus.walkT/140)%4;
bob=markus.writing?(Math.sin(now/240)>.5?1:0):(frame%2);
writing=markus.writing;
}else{
const talking=dlg&&dlg.npc.name===e.n;
dir=talking?faceTo(e.x,e.y,player.x,player.y):(e.moving?e.dir:'down');
frame=e.moving?Math.floor(e.walkT/135)%4:0;
bob=e.moving?(frame%2):(Math.sin(now/500+e.i*1.7)>.7?1:0);
}
if(e.seated){dir=e.seatDir||dir;frame=0;bob=0;}
if(e.isPartygoer)drawPartygoerSprite(now);
else if(e.isMarkusBase)drawSleepingMarkus(e.x*tile,e.y*tile,e.shirt,e.bed,e.off);
else if(e.lying)drawLyingFigure(e.x*tile,e.y*tile,PAL[e.n]||PAL.Leon,e.shirt,e.bed,e.off);
else if(e.me&&kartMode)drawGolfKartWorld(e.x*tile,e.y*tile,kartHeading,Boolean(leonFollowing),now);
else if(e.isLeonFollower&&kartMode&&worldZone==='level0'){}
else if(e.seated)drawSeatedFigure(e.x*tile,e.y*tile,dir,PAL[e.me?'Jonas':e.n]||PAL.Leon,e.shirt);
else sprite(e.x*tile,e.y*tile,dir,frame,PAL[e.me?'Jonas':e.n]||PAL.Leon,e.shirt,bob,writing);
if(e.isLeonFollower&&!kartMode){
 ctx.fillStyle='#cfe3a8';ctx.font='10px system-ui';ctx.textAlign='center';
 ctx.fillText('Leon \u00b7 Team',e.x*tile,e.y*tile-41);
}
if(e.isMarkus&&markus.alertedTimer>0){
ctx.fillStyle='#d97828';ctx.fillRect(Math.round(e.x*tile)-5,Math.round(e.y*tile)-47,10,12);
ctx.fillStyle='#fff';ctx.font='bold 10px system-ui';ctx.textAlign='center';
ctx.fillText('!',Math.round(e.x*tile),Math.round(e.y*tile)-37);
}
ctx.fillStyle=e.me?'#fff':'#172018';ctx.font='11px system-ui';ctx.textAlign='center';
const labelTxt=e.me?'JONAS':
 (e.isMarkusBase?'Markus (schl\u00e4ft)':
 (e.isMarkus?
  (markus.fleeingBacteria?'Markus (flieht!)':
  (markus.writing?'Markus (notiert\u2026)':e.n)):
 e.n));
if(!(e.isLeonFollower&&kartMode))ctx.fillText(labelTxt,e.x*tile,e.y*tile+(e.lying?31:-29));
drawNpcBubble(e,now);
if(fa<1)ctx.restore();
}
function drawTargetPrompt(jlb){
const t=dlg?{kind:'person',obj:dlg.npc}:(jlb?null:target());
if(t&&t.kind==='person'){
 ctx.strokeStyle='#f0e9b2';ctx.lineWidth=2;
 ctx.beginPath();ctx.arc(t.obj.x*tile,t.obj.y*tile-5,19,0,Math.PI*2);ctx.stroke();
}
else if(t&&t.kind==='door'){
 const d=t.obj,cx=d.x*tile+(d.w||1)*20,cy=d.y*tile+20;
 ctx.strokeStyle='#f0e9b2';ctx.lineWidth=2;ctx.strokeRect(d.x*tile+1,d.y*tile+1,(d.w||1)*tile-2,38);
 ctx.fillStyle='#f0e9b2';ctx.fillRect(cx-8,cy-34,16,16);
 ctx.fillStyle='#172018';ctx.font='bold 12px system-ui';ctx.textAlign='center';
 ctx.fillText('E',cx,cy-22);ctx.textAlign='left';
}
else if(t&&t.kind==='survey'){
 const p=t.obj,px=p.x*tile,py=p.y*tile;
 ctx.strokeStyle='#f0e9b2';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,42,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle='#f0e9b2';ctx.fillRect(px-8,py-48,16,15);
 ctx.fillStyle='#172018';ctx.font='bold 11px system-ui';ctx.textAlign='center';
 ctx.fillText('E',px,py-37);ctx.textAlign='left';
}
else if(t&&t.kind==='pickup'){
 const p=t.obj,px=p.x*tile,py=p.y*tile;
 ctx.strokeStyle='#f0e9b2';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,14,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle='#f0e9b2';ctx.fillRect(px-8,py-28,16,15);
 ctx.fillStyle='#172018';ctx.font='bold 11px system-ui';ctx.textAlign='center';
 ctx.fillText('E',px,py-17);ctx.textAlign='left';
}
else if(t&&t.kind==='rest'){
 const r=t.obj,bx=r.kind==='bed'?(r.tx+r.tw)*tile-BED_LEN:(r.x-r.w/2)*tile,bw=r.kind==='bed'?BED_LEN:r.w*tile,
  rx=bx+bw/2,ry=r.y*tile;
 ctx.strokeStyle='#a8d6c4';ctx.lineWidth=2;ctx.strokeRect(bx-2,(r.y-r.h/2)*tile-2,bw+4,r.h*tile+4);
 ctx.fillStyle='#a8d6c4';ctx.fillRect(rx-24,ry-28,48,15);
 ctx.fillStyle='#172018';ctx.font='bold 10px system-ui';ctx.textAlign='center';
 ctx.fillText(r.kind==='sofa'?'E Ausruhen':'E Schlafen',rx,ry-17);ctx.textAlign='left';
}
else if(t&&t.kind==='prop')drawPropPrompt(t.obj);
ctx.lineWidth=1;
}
function drawScreenTints(){
// Tentakelhieb der Bacteria: kurz roter Rand.
if(worldZone==='level0'&&bacteria.lashT>0){
const g=ctx.createRadialGradient(400,260,150,400,260,480);
g.addColorStop(0,'rgba(200,20,20,0)');g.addColorStop(1,'rgba(200,20,20,'+(Math.min(1,bacteria.lashT/0.35)*0.45)+')');
ctx.fillStyle=g;ctx.fillRect(0,0,800,520);
}
if(worldZone==='base'){
const ph=getDayPhase().key;
if(ph==='evening'||ph==='night'){
ctx.fillStyle=ph==='night'?'rgba(10,18,28,0.16)':'rgba(28,22,12,0.08)';
ctx.fillRect(0,0,800,520);
}
}
}

/* SPRECHBLASEN & SCHLAGANIMATION */
function drawNpcBubble(e,now){
 const b=npcBubbles[e.n];
 let text=e.isMarkusBase?null:(b&&b.t>0?b.text:null);
 if(!text&&!e.me&&!e.isMarkus){
  const p=people.find(q=>q.name===e.n);
  if(p&&npcLying(p))text='z Z';
  else if(p&&p.actKind==='talk'&&!p.moving&&
    people.some(q=>q!==p&&q.actKind==='talk'&&!q.moving&&hyp(q.x-p.x,q.y-p.y)<1.8))
   text=Math.floor(now/900+e.i)%2?'\u2026':'!?';
  else if(p&&p.currentAct&&!p.moving){
   if(/Fr\u00fchst\u00fcck|Mittagspause|Abendessen/.test(p.currentAct))text='MAHLZEIT';
   else if(/Lesen|B\u00fccher|Archiv/.test(p.currentAct))text='LIEST';
   else if(/Visite|Patienten|Verb\u00e4nde|Medizin/.test(p.currentAct))text='MEDIZIN';
   else if(/Wartung|pr\u00fcfen|Reparatur|Werkzeug|Systemdiagnose/.test(p.currentAct))text='ARBEIT';
  }
 }
 if(!text)return;
 ctx.font='bold 10px system-ui';
 const w=ctx.measureText(text).width+12,bx=e.x*tile-w/2,by=e.y*tile-(e.lying?40:58);
 ctx.fillStyle='rgba(250,248,232,.95)';ctx.fillRect(bx,by,w,16);
 ctx.strokeStyle='#4a4a3a';ctx.lineWidth=1;ctx.strokeRect(bx,by,w,16);
 ctx.fillStyle='rgba(250,248,232,.95)';ctx.fillRect(e.x*tile-3,by+16,6,4);
 ctx.fillStyle='#262a20';ctx.textAlign='center';ctx.fillText(text,e.x*tile,by+12);ctx.textAlign='left';
}
function drawMarkusSwing(){
 if(worldZone!=='level0'||markus.swingT<=0)return;
 const t=1-markus.swingT/0.35,mx=markus.x*tile,my=markus.y*tile-10;
 const a=Math.atan2(bacteria.y-markus.y,bacteria.x-markus.x);
 ctx.strokeStyle='rgba(170,230,255,'+(0.9-t*0.6)+')';ctx.lineWidth=3;
 ctx.beginPath();ctx.arc(mx,my,22,a-1.1+t*1.6,a-0.2+t*1.6);ctx.stroke();
 ctx.fillStyle='rgba(220,245,255,'+(0.85-t*0.7)+')';ctx.font='bold 11px system-ui';ctx.textAlign='center';
 ctx.fillText('ZAP!',mx+Math.cos(a)*30,my+Math.sin(a)*30-6);ctx.textAlign='left';ctx.lineWidth=1;
}

/* STATISCHE EBENE: DER BASIS-BODEN WIRD EINMAL GEZEICHNET */
let baseLayer=null;
function baseFloorLayer(){
 if(!baseLayer){
  baseLayer=document.createElement('canvas');baseLayer.width=W*tile;baseLayer.height=H*tile;
  const g=baseLayer.getContext('2d');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)drawBaseTile(x,y,map[y][x]==='#',undefined,g);
 }
 return baseLayer;
}

/* HINWEIS ZUR MOEBEL-AKTION */
function propActionLabel(p){
 if(p.store)return 'E \u00d6ffnen';
 return {
  terminal:'E Terminal',nightstand:'E Ansehen',
  desk_jonas:'E Untersuchen',desk_leon:'E Untersuchen',shelf_quarters:'E Untersuchen',
  tv_quarters:'E Fernsehen',tv_common:'E Fernsehen',xbox:'E Zocken',
  nap:'E Ausruhen',workbench:'E Werkbank',kitchen:'E Tee kochen',training:'E Trainieren',
  tap:'E Trinken',cooler:'E Trinken',bottle_machine:'E Flasche ziehen',
  seat:seat?'E Aufstehen':'E Hinsetzen'
 }[p.act]||(p.act==='meal'?(mealReady()?'E '+mealReady().name:'E Kantine'):'E Benutzen');
}
function drawPropPrompt(p){
 const label=propActionLabel(p);
 ctx.strokeStyle='#cfe3a8';ctx.lineWidth=2;
 ctx.strokeRect(p.tx*tile-2,p.ty*tile-2,p.tw*tile+4,p.th*tile+4);
 ctx.font='bold 10px system-ui';
 const w=Math.max(54,ctx.measureText(label).width+12);
 const cx=p.x*tile,cy=p.ty*tile-6;
 ctx.fillStyle='#cfe3a8';ctx.fillRect(cx-w/2,cy-15,w,15);
 ctx.fillStyle='#172018';ctx.textAlign='center';ctx.fillText(label,cx,cy-4);ctx.textAlign='left';
}

/* ATMOSPHAERE LEVEL 0 & POOLROOMS (NUR SICHTBARER AUSSCHNITT) */
function visibleTileRange(w,h){
 return {
  x0:Math.max(0,Math.floor(camX/tile)),x1:Math.min(w,Math.ceil((camX+800)/tile)),
  y0:Math.max(0,Math.floor(camY/tile)),y1:Math.min(h,Math.ceil((camY+520)/tile))
 };
}
// Taschenlampe und Dunst entstehen in einem Lichtpuffer mit Viertelaufloesung aus vorbereiteten Lichtflecken.
// Der Puffer wird einmal weich hochskaliert; das ersetzt vier Verlaeufe pro Bild ueber mehr als die ganze Bildflaeche.
// Weiche Lichtflecken (Taschenlampe, Dunst) in Bildschirmaufloesung, einmal erzeugt und 1:1 kopiert.
let lightSprites=null;
function makeGlowSprite(inner,outer,stops){
 const S=RENDER_SCALE,d=Math.ceil(outer*2*S)+2,cv=document.createElement('canvas');cv.width=cv.height=d;
 const g=cv.getContext('2d'),gr=g.createRadialGradient(d/2,d/2,inner*S,d/2,d/2,outer*S);
 stops.forEach(([o,col])=>gr.addColorStop(o,col));g.fillStyle=gr;g.fillRect(0,0,d,d);
 return cv;
}
// Lichtschein von Taschenlampe oder Golfkart, je Lichtzelle berechnet: auf dunklem Boden voll, auf hellem nur
// ein Hauch (TORCH_LIT_GAIN), denn dort leuchtet schon die Deckenbeleuchtung. Kleines Bild, weich hochskaliert.
const TORCH_LIT_GAIN=0.18;
const torchGlowC=document.createElement('canvas'),torchGlowX=torchGlowC.getContext('2d');
let torchGlowImg=null,torchGlowPx=null;
function drawTorchGlow(outer,a0,a1){
 const inv=1/FOV_CPX,pcx=player.x*tile*inv,pcy=player.y*tile*inv,rc=outer*inv;
 const i0=Math.floor(pcx-rc),j0=Math.floor(pcy-rc),n=Math.ceil(rc*2)+2;
 if(torchGlowC.width!==n||!torchGlowImg){
  torchGlowC.width=torchGlowC.height=n;torchGlowImg=torchGlowX.createImageData(n,n);
  torchGlowPx=new Uint32Array(torchGlowImg.data.buffer);
 }
 if(!fovActive())smoothDarkMap();
 for(let j=0;j<n;j++){
  const cj=j0+j,dy=cj+.5-pcy;
  for(let i=0;i<n;i++){
   const ci=i0+i,t=(hyp(ci+.5-pcx,dy)*FOV_CPX-10)/(outer-10);
   if(t>=1){torchGlowPx[j*n+i]=0;continue;}
   const a=t<=0?a0:(t<0.65?a0+(a1-a0)*t/0.65:a1*(1-t)/0.35);
   const k=ci>=0&&cj>=0&&ci<fovLightW&&cj<fovLightH?fovDark[cj*fovLightW+ci]:0;
   const al=a*(TORCH_LIT_GAIN+(1-TORCH_LIT_GAIN)*k);
   torchGlowPx[j*n+i]=((al*255+.5|0)<<24|208<<16|248<<8|255)>>>0;
  }
 }
 torchGlowX.putImageData(torchGlowImg,0,0);
 ctx.imageSmoothingEnabled=true;
 ctx.drawImage(torchGlowC,i0*FOV_CPX,j0*FOV_CPX,n*FOV_CPX,n*FOV_CPX);
}
function drawLevel0Light(now){
 if(!lightSprites)lightSprites={haze:makeGlowSprite(20,240,[[0,'rgba(232,224,170,0.045)'],[1,'rgba(232,224,170,0)']])};
 if(kartMode)drawTorchGlow(420,0.56,0.26);
 else if(hasItem('taschenlampe')&&torchCharge>0)drawTorchGlow(240,0.56,0.26);
 else drawTorchGlow(85,0.14,0.05);
 const sx=Math.round(camX),sy=Math.round(camY),S=RENDER_SCALE;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);
 const blob=(cv,wx,wy)=>ctx.drawImage(cv,Math.round((wx-sx)*S-cv.width/2),Math.round((wy-sy)*S-cv.height/2));
 if(hdGraphicsEnabled){
  const cx=camX+400,cy=camY+260;
  for(let i=0;i<3;i++)blob(lightSprites.haze,cx+Math.sin(now/7000+i*2.1)*260,cy+Math.cos(now/9000+i*1.7)*150);
 }
 ctx.restore();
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
function drawOutpostBeta(now){
if(worldZone!=='poolrooms'||!exploredPoolTiles.has('48,6'))return;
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

/* KAMERA */
let camX=0,camY=0,camSnap=true;
function updateCam(dt){
const g=getActiveGrid(worldZone);
const ww=g.w*tile,hh=g.h*tile;
const tx=Math.max(0,Math.min(ww-800,player.x*tile-400)),ty=Math.max(0,Math.min(hh-520,player.y*tile-260));
if(camSnap||Math.abs(tx-camX)>400||Math.abs(ty-camY)>400){camX=tx;camY=ty;camSnap=false;return}
const k=1-Math.exp(-dt/110);camX+=(tx-camX)*k;camY+=(ty-camY)*k;
}

/* BILDSCHLEIFE: SIMULATION NACHHOLEN, ZWISCHENPOSITION, KAMERA, ZEICHNEN & FPS */
let last=performance.now(),menuFrame=false;
// FPS-Anzeige: Bilder und Simulationsschritte pro Sekunde, alle 0,5 s neu gemittelt.
let fpsFrames=0,fpsT0=last,fpsTick0=0,fpsShown=0,tpsShown=0;
function countFps(now){
 fpsFrames++;
 if(now-fpsT0<500)return;
 const s=(now-fpsT0)/1000;
 fpsShown=Math.round(fpsFrames/s);tpsShown=Math.max(0,Math.round((simTick-fpsTick0)/s));
 fpsFrames=0;fpsT0=now;fpsTick0=simTick;
}
function drawFpsCounter(){
 if(!fpsVisible)return;
 const txt=fpsShown+' FPS \u00b7 '+tpsShown+' Ticks/s';
 ctx.save();ctx.font='bold 11px ui-monospace,Consolas,monospace';ctx.textBaseline='middle';
 ctx.fillStyle='rgba(8,13,10,.8)';ctx.fillRect(6,6,ctx.measureText(txt).width+12,18);
 ctx.fillStyle=fpsShown>=55?'#a8d69b':(fpsShown>=30?'#f0d58a':'#f08f7a');ctx.fillText(txt,12,15);
 ctx.restore();
}
function loop(now){
const frame=Math.min(100,now-last);last=now;
countFps(now);
const a=advanceSim(frame);
// Spieler und Kamera werden zwischen zwei Schritten gezeichnet, damit 120/144-Hz-Bildschirme fluessig bleiben.
const simX=player.x,simY=player.y;
if(prevZone===worldZone&&Math.abs(simX-prevPX)<1.5&&Math.abs(simY-prevPY)<1.5){
 player.x=prevPX+(simX-prevPX)*a;player.y=prevPY+(simY-prevPY)*a;
}
updateCam(frame);
updateMusic();
// Hinter dem fast deckenden Hauptmenue und der Einfuehrung reicht ein einziges Bild
const menuOpen=simPaused();
if(!menuOpen||!menuFrame)draw();
player.x=simX;player.y=simY;
menuFrame=menuOpen;
requestAnimationFrame(loop);
}
