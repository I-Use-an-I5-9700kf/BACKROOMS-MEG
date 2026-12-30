/* CANVAS, INTERNE AUFLOESUNG & HD-GRAFIK */
const c=document.getElementById('game'),ctx=c.getContext('2d');
// Interne Aufloesung: RENDER_SCALE Bildpunkte pro Spielkoordinate. Die Spielflaeche ist VIEW_W x VIEW_H gross.
// Vorbereitete Bilder (Kachel-Sprites) werden in derselben Aufloesung gebaut.
const RENDER_SCALE=2,VIEW_W=800,VIEW_H=520;
c.width=VIEW_W*RENDER_SCALE;c.height=VIEW_H*RENDER_SCALE;ctx.scale(RENDER_SCALE,RENDER_SCALE);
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

/* WELTBILD: ZWISCHENSPEICHER & HAUPTZEICHNUNG */
// Unter fast deckenden Fenstern (Dialog, Missionslog, Bericht, Leseansicht) wird die Welt nur jedes fuenfte Bild
// neu gezeichnet und dazwischen als Kopie eingesetzt; die Fenster selbst laufen mit jedem Bild.
const worldSnap=document.createElement('canvas'),worldSnapCtx=worldSnap.getContext('2d');
let worldSnapAge=99,mapDrawnKey='';
function mapSignature(){
 const set=mapExploredSet();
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
 worldSnapAge++;ctx.drawImage(worldSnap,0,0,VIEW_W,VIEW_H);
}
else{
 drawWorld(now);
 if(covered){
  if(worldSnap.width!==c.width||worldSnap.height!==c.height){worldSnap.width=c.width;worldSnap.height=c.height;}
  worldSnapCtx.clearRect(0,0,worldSnap.width,worldSnap.height);worldSnapCtx.drawImage(c,0,0);worldSnapAge=0;
 }else worldSnapAge=99;
}
drawUI();
drawHDAtmosphere();
}

// Bildgrund in der Farbe des Seitenhintergrunds.
function clearFrame(){ctx.fillStyle='#080d0a';ctx.fillRect(0,0,VIEW_W,VIEW_H);}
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
 ctx.fillStyle=t;ctx.fillRect(0,0,VIEW_W,VIEW_H);ctx.restore();
}

/* WELTBILD: DRAWWORLD UND SEINE TEILE */
function drawWorld(now){
const g=getActiveGrid(worldZone);
if(fovActive())updateFovLight(now);else if(fogZone())updateSimpleSight(now);
const cxr=Math.round(camX),cyr=Math.round(camY);
ctx.save();ctx.translate(-cxr,-cyr);

if(worldZone==='base'){
 ctx.imageSmoothingEnabled=false;ctx.drawImage(baseFloorLayer(),cxr,cyr,VIEW_W,VIEW_H,cxr,cyr,VIEW_W,VIEW_H);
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
 parkedGolfKart.x*tile,parkedGolfKart.y*tile,parkedGolfKart.heading,false,true
));
ctx.fillStyle='#d8d0a0';ctx.font='18px system-ui';ctx.fillText('LEVEL 0 \u00b7 SEED '+worldSeed,20,30);
ctx.font='12px system-ui';
ctx.fillText('Gemusterte Tapeten \u00b7 abgenutzter Teppich \u00b7 flackerndes Neonlicht.',20,48);
}else if(worldZone==='poolrooms'){
drawPoolroomsExtras(now);drawOutpostBeta();
}else if(worldZone==='fun'){
drawFunDecor(now);
ctx.fillStyle='#f8d7f0';ctx.font='bold 18px system-ui';ctx.fillText('LEVEL FUN \u00b7 PARTY ZONE',20,30);
}else{
// Nur Raeume, Tueren und Personen im Bild zeichnen (mit Rand fuer Beschriftungen und Sprechblasen).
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
}
function drawPickups(now){
activePickups().forEach(p=>{
const px=p.x*tile,py=p.y*tile+Math.sin(now/360+px)*2;
if(px+20<camX||py+20<camY||px-20>camX+VIEW_W||py-20>camY+VIEW_H)return;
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
}else if(fogZone()){
if(leonFollowing&&!(poolBoatMode&&worldZone==='poolrooms')){
 const leon=leonNpc();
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
 moving:false,dir:'down'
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
else if(e.me&&kartMode)drawGolfKartWorld(e.x*tile,e.y*tile,kartHeading,Boolean(leonFollowing));
else if(e.isLeonFollower&&kartMode&&worldZone==='level0'){}
else if(e.seated)drawSeatedFigure(e.x*tile,e.y*tile,dir,PAL[e.me?'Jonas':e.n]||PAL.Leon,e.shirt);
else drawPerson(e.x*tile,e.y*tile,dir,frame,PAL[e.me?'Jonas':e.n]||PAL.Leon,e.shirt,bob,writing);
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
const g=ctx.createRadialGradient(VIEW_W/2,VIEW_H/2,150,VIEW_W/2,VIEW_H/2,480);
g.addColorStop(0,'rgba(200,20,20,0)');g.addColorStop(1,'rgba(200,20,20,'+(Math.min(1,bacteria.lashT/0.35)*0.45)+')');
ctx.fillStyle=g;ctx.fillRect(0,0,VIEW_W,VIEW_H);
}
if(worldZone==='base'){
const ph=getDayPhase().key;
if(ph==='evening'||ph==='night'){
ctx.fillStyle=ph==='night'?'rgba(10,18,28,0.16)':'rgba(28,22,12,0.08)';
ctx.fillRect(0,0,VIEW_W,VIEW_H);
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
   if(MEAL_ACT.test(p.currentAct))text='MAHLZEIT';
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

/* HINWEIS ZUR MOEBEL-AKTION */
const PROP_ACTION_LABEL={
 terminal:'E Terminal',nightstand:'E Ansehen',
 desk_jonas:'E Untersuchen',desk_leon:'E Untersuchen',shelf_quarters:'E Untersuchen',
 tv_quarters:'E Fernsehen',tv_common:'E Fernsehen',xbox:'E Zocken',
 nap:'E Ausruhen',workbench:'E Werkbank',kitchen:'E Tee kochen',training:'E Trainieren',
 tap:'E Trinken',cooler:'E Trinken',bottle_machine:'E Flasche ziehen'
};
function propActionLabel(p){
 if(p.store)return 'E \u00d6ffnen';
 if(p.act==='seat')return seat?'E Aufstehen':'E Hinsetzen';
 if(p.act==='meal')return mealReady()?'E '+mealReady().name:'E Kantine';
 return PROP_ACTION_LABEL[p.act]||'E Benutzen';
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

/* KAMERA */
let camX=0,camY=0,camSnap=true;
function updateCam(dt){
const g=getActiveGrid(worldZone);
const ww=g.w*tile,hh=g.h*tile;
const tx=Math.max(0,Math.min(ww-VIEW_W,player.x*tile-VIEW_W/2)),ty=Math.max(0,Math.min(hh-VIEW_H,player.y*tile-VIEW_H/2));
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
