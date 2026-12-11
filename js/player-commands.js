/* BEFEHLE: TASTATUR FUER OVERLAYS, INVENTAR, LAGER, TERMINAL & WELT */
function clampInvSel(){if(invSel<100&&invSel>=invCapacity())invSel=invCapacity()-1;}
function keepMissionVisible(){
 const n=missionTab===0?MISSIONS.length:SIDE_QUESTS.length;
 missionSel=Math.max(0,Math.min(n-1,missionSel));
 if(missionSel<missionScroll)missionScroll=missionSel;
 if(missionSel>=missionScroll+8)missionScroll=missionSel-7;
 missionScroll=Math.max(0,Math.min(Math.max(0,n-8),missionScroll));
}
function handleInventoryKey(e,k){
 const cap=invCapacity(),cols=INV_UI.cols,rows=Math.ceil(cap/cols),inEq=invSel>=100,n=EQUIP_SLOTS.length;
 if(k==='ArrowRight'||k==='d'){invSel=inEq?100+(invSel-99)%n:(invSel+1)%cap;playSfx('menu');return true;}
 if(k==='ArrowLeft'||k==='a'){invSel=inEq?100+(invSel-100+n-1)%n:(invSel+cap-1)%cap;playSfx('menu');return true;}
 if(k==='ArrowDown'||k==='s'){
  invSel=inEq?Math.min(cap-1,invSel-100):(invSel+cols>=cap?100+Math.min(n-1,invSel%cols):invSel+cols);
  playSfx('menu');return true;
 }
 if(k==='ArrowUp'||k==='w'){
  invSel=inEq?Math.min(cap-1,(rows-1)*cols+invSel-100):(invSel-cols<0?100+Math.min(n-1,invSel):invSel-cols);
  playSfx('menu');return true;
 }
 if(k==='1'||k==='2'||k==='3'){
  if(!inEq){setHotbarFromInv(parseInt(k,10)-1,invSel);msg.textContent='In Hotbar-Slot '+k+' gelegt.';}
  return true;
 }
 if(k==='e'||e.key==='Enter'){
  if(inEq)unequipSlot(EQUIP_SLOTS[invSel-100].id);
  else useInventoryItem(invSel);
  clampInvSel();return true;
 }
 if(k==='f'){
  if(inEq)unequipSlot(EQUIP_SLOTS[invSel-100].id);
  else{
   const s=invSlots[invSel];
   if(s&&ITEM_DEFS[s.id].slot)toggleEquip(s.id,invSel);
   else{msg.textContent='Dieser Gegenstand kann nicht ausger\u00fcstet werden.';playSfx('menu');}
  }
  clampInvSel();return true;
 }
 if(k==='q'){if(!inEq&&invSlots[invSel])dropFromSlot(invSel,e.shiftKey);return true;}
 if(k==='r'){sortInventory();return true;}
 if(k==='x'){invInspect=!invInspect;playSfx('menu');return true;}
 if(k==='m'){
  if(inEq)return true;
  if(invGrab<0){if(invSlots[invSel]){invGrab=invSel;playSfx('menu');}}
  else{moveSlot(invSlots,invGrab,invSel);invGrab=-1;rebuildInventory();playSfx('menu');save();}
  return true;
 }
 return false;
}
function handleStorageKey(e,k){
 const def=storageDef(storageOpen.id),cols=ST_UI.cols,o=storageOpen;
 const capOf=side=>side===0?invCapacity():def.cap;
 if(e.key==='Tab'){o.side=1-o.side;o.sel=Math.min(o.sel,capOf(o.side)-1);playSfx('menu');return;}
 if(k==='ArrowRight'||k==='d'){
  if(o.side===0&&(o.sel%cols===cols-1||o.sel===capOf(0)-1)){
   o.side=1;o.sel=Math.min(def.cap-1,Math.floor(o.sel/cols)*cols);
  }
  else o.sel=Math.min(capOf(o.side)-1,o.sel+1);
  playSfx('menu');return;
 }
 if(k==='ArrowLeft'||k==='a'){
  if(o.side===1&&o.sel%cols===0){o.side=0;o.sel=Math.min(capOf(0)-1,o.sel+cols-1);}
  else o.sel=Math.max(0,o.sel-1);
  playSfx('menu');return;
 }
 if(k==='ArrowDown'||k==='s'){o.sel=Math.min(capOf(o.side)-1,o.sel+cols);playSfx('menu');return;}
 if(k==='ArrowUp'||k==='w'){o.sel=Math.max(0,o.sel-cols);playSfx('menu');return;}
 if(k==='e'||e.key==='Enter')storageTransfer(e.shiftKey);
}
function handleTerminalKey(e,k){
 const t=termOpen,nT=TERM_TABS.length;
 if(k==='ArrowRight'||k==='d'){t.tab=(t.tab+1)%nT;t.sel=0;t.detail=false;playSfx('menu');return;}
 if(k==='ArrowLeft'||k==='a'){t.tab=(t.tab+nT-1)%nT;t.sel=0;t.detail=false;playSfx('menu');return;}
 if(k==='r'&&terminalRepair())return;
 if(t.tab!==0||!megMessages.length)return;
 if(!t.detail&&(k==='ArrowDown'||k==='s')){t.sel=Math.min(megMessages.length-1,t.sel+1);playSfx('menu');return;}
 if(!t.detail&&(k==='ArrowUp'||k==='w')){t.sel=Math.max(0,t.sel-1);playSfx('menu');return;}
 if(k==='e'||e.key==='Enter'||(e.key==='Backspace'&&t.detail)){
  if(t.detail)t.detail=false;
  else if(megMessages[t.sel]){t.detail=true;megMessages[t.sel].read=true;save();}
  playSfx('menu');
 }
}
function closeTopOverlay(){
 if(readerOpen){readerOpen=null;return true;}
 if(storageOpen){
  const d=storageDef(storageOpen.id);
  if(d&&d.trash&&storageContents[d.id].some(Boolean))takeDaily('trash_'+d.id);
  storageOpen=null;invDrag=null;save();return true;
 }
 if(termOpen){if(termOpen.detail)termOpen.detail=false;else termOpen=null;return true;}
 if(statsOpen){statsOpen=false;return true;}
 return false;
}
function openMessages(){
 if(!hasItem('funkgeraet')){
  msg.textContent='Ohne Funkger\u00e4t kannst du keine Nachrichten abrufen. Nutze ein Terminal der Basis.';
  playSfx('menu');return;
 }
 termOpen={name:'Funkger\u00e4t \u00b7 Nachrichten',tab:0,sel:0,detail:false};
 keys={};moving=false;walkT=0;playSfx('radio');
}

/* BEFEHLE: VERTEILUNG AN DIE HANDLER */
function runCommand(cmd){
 const ev={
  key:cmd.key||'',repeat:!!cmd.repeat,shiftKey:!!cmd.shift,button:cmd.button|0,deltaY:cmd.dy||0,
  canvasX:cmd.x,canvasY:cmd.y,preventDefault(){}
 };
 cmdText=typeof cmd.text==='string'?cmd.text:null;
 if(cmd.t==='kd')handleKeyDown(ev);
 else if(cmd.t==='ku')handleKeyUp(ev);
 else if(cmd.t==='blur')keys={};
 else if(cmd.t==='pd')handlePointerDown(ev);
 else if(cmd.t==='pm')handlePointerMove(ev);
 else if(cmd.t==='pu')handlePointerUp(ev);
 else if(cmd.t==='wheel')handleWheel(ev);
 else if(cmd.t==='click')handleCanvasClick(ev);
 else if(cmd.t==='canteen')takeCanteenItem(cmd.id);
 else if(cmd.t==='canteenClose')closeCanteen();
 else if(cmd.t==='events'){eventsEnabled=!!cmd.v;if(started)save();}
 else if(cmd.t==='start')startSession(!!cmd.resume);
 else if(cmd.t==='pause')started=false;
 else if(cmd.t==='fov')chooseFovFog(!!cmd.v);
 else if(cmd.t==='reset'){
  resetGameState(false,cmd.seed,cmd.rng);
  if(typeof cmd.note==='string')msg.textContent=cmd.note;
 }
 cmdText=null;
}
function handleKeyUp(e){const k=e.key.length===1?e.key.toLowerCase():e.key;keys[k]=false;}
function handleKeyDown(e){
let k=e.key.length===1?e.key.toLowerCase():e.key;

if(e.key==='Escape'){
if(mapOpen){mapOpen=false;playSfx('menu');return;}
if(canteenOpen){closeCanteen();playSfx('menu');return;}
if(closeTopOverlay()){playSfx('menu');return;}
if(reportModalData){reportModalData=null;playSfx('menu');return;}
if(invOpen){invOpen=false;invGrab=-1;invInspect=false;invDrag=null;playSfx('menu');return;}
if(missionOpen){missionOpen=false;playSfx('menu');return;}
if(dlg){dlg=null;playSfx('menu');return;}
save();refreshMenuButtons();mainMenu.classList.remove('hidden');dropPendingPresses();
return;
}
if(canteenOpen)return;
if(readerOpen){
 if(e.repeat)return;
 if(k==='ArrowRight'||k==='d'){readerOpen.page=Math.min(readerOpen.pages.length-1,readerOpen.page+1);playSfx('menu');}
 else if(k==='ArrowLeft'||k==='a'){readerOpen.page=Math.max(0,readerOpen.page-1);playSfx('menu');}
 else if(k==='e'||e.key==='Enter'){readerOpen=null;playSfx('menu');}
 return;
}
if(storageOpen){if(!e.repeat)handleStorageKey(e,k);return;}
if(termOpen){if(!e.repeat)handleTerminalKey(e,k);return;}
if(statsOpen){if(!e.repeat&&(k==='k'||k==='e'||e.key==='Enter')){statsOpen=false;playSfx('menu');}return;}

if(dlg&&!e.repeat){
if(k==='ArrowDown'||k==='s'){dlg.sel=(dlg.sel+1)%dlg.options.length;playSfx('menu');return;}
if(k==='ArrowUp'||k==='w'){dlg.sel=(dlg.sel+dlg.options.length-1)%dlg.options.length;playSfx('menu');return;}
if(e.key==='Enter'){selectDialogOption(dlg.sel);return;}
}

if(k==='m'&&!e.repeat&&started&&!mapOpen&&!uiOpen()&&worldZone==='base'){
 msg.textContent='Das Kartenarchiv (M) zeigt Level 0, Level 37 und Level Fun. In der Basis gibt es nichts zu kartieren.';
 playSfx('menu');return;
}
if(k==='m'&&!e.repeat&&started&&(!uiOpen()||mapOpen)&&(mapOpen||worldZone!=='base')){
 mapOpen=!mapOpen;keys={};moving=false;walkT=0;playSfx('menu');return;
}
if(mapOpen)return;
if(k==='h'&&!e.repeat){if(kartMode&&worldZone==='level0')triggerKartHorn();else triggerShout();return;}
if((k==='1'||k==='2'||k==='3')&&started&&!e.repeat&&!sleepAnim&&!uiOpen()){
 hotbarSel=parseInt(k,10)-1;
 playSfx('menu');
 return;
}
if(k==='k'&&started&&!e.repeat&&!sleepAnim&&!dlg){
 invOpen=false;missionOpen=false;reportModalData=null;statsOpen=true;
 keys={};moving=false;walkT=0;playSfx('menu');return;
}
if((k==='v'||k==='n')&&started&&!e.repeat&&!sleepAnim&&!dlg&&!invOpen&&!missionOpen){openMessages();return;}

if(k==='i'&&started&&!e.repeat&&!sleepAnim){
missionOpen=false;reportModalData=null;
invOpen=!invOpen;invGrab=-1;invInspect=false;invDrag=null;playSfx('menu');
if(invOpen){keys={};moving=false;walkT=0;clampInvSel();}
return;
}
if(k==='j'&&started&&!e.repeat&&!sleepAnim){
invOpen=false;reportModalData=null;
missionOpen=!missionOpen;playSfx('menu');
if(missionOpen){
 missionSel=missionTab===0?activeMissionIdx:0;missionScroll=Math.max(0,missionSel-7);keepMissionVisible();
 keys={};moving=false;walkT=0;
}
return;
}
if(invOpen&&!e.repeat&&handleInventoryKey(e,k))return;
if(missionOpen&&!e.repeat){
if(e.key==='Tab'||k==='ArrowRight'||k==='d'||k==='ArrowLeft'||k==='a'){
 missionTab=1-missionTab;missionSel=missionTab===0?activeMissionIdx:0;missionScroll=0;
 keepMissionVisible();playSfx('menu');return;
}
const listLen=missionTab===0?MISSIONS.length:SIDE_QUESTS.length;
if(k==='ArrowDown'||k==='s'){missionSel=(missionSel+1)%listLen;keepMissionVisible();playSfx('menu');return;}
if(k==='ArrowUp'||k==='w'){missionSel=(missionSel+listLen-1)%listLen;keepMissionVisible();playSfx('menu');return;}
if(k==='e'||e.key==='Enter'){missionOpen=false;playSfx('menu');return;}
}
if((k==='e'||e.key==='Enter')&&started&&!e.repeat){
 if(invOpen){useInventoryItem(invSel);return;}
 if(dlg||missionOpen||reportModalData||sleepAnim){interact();return;}
 // Zuerst die Welt (Person, Tuer, Item, Moebel), sonst das Item im Schnellzugriff
 const t=target();
 // Im Boot funkt E mit dem gewaehlten Funkgeraet; sonst steigt Jonas aus.
 if(poolBoatMode&&boatRadioReady()){useHotbarItem();return;}
 if(poolBoatMode||nearPoolBoat()||kartMode&&worldZone==='level0'||t||playerHidden||nearVentHatch()||
  (worldZone==='poolrooms'&&nearPoolExit())||
  (worldZone==='fun'&&nearFunExit())||
  (worldZone==='level0'&&(nearPoolPortal()||nearFunPortal()||nearLevel0Return()||
   (parkedGolfKart&&!kartMode&&hyp(parkedGolfKart.x-player.x,parkedGolfKart.y-player.y)<1.65)))||
  (worldZone==='base'&&player.y<1.2&&player.x>9&&player.x<11)
 ){
  interact();
 }else{
  useHotbarItem();
 }
 return;
}
keys[k]=true;
}

/* BEFEHLE: MAUS (AUSWAHL, KLICK & DRAG-AND-DROP) */
function hitRect(r,p){return p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h}
function slotAt(p){
 if(invOpen){
  for(let i=0;i<invCapacity();i++)if(hitRect(invSlotRect(i),p))return {area:'inv',idx:i};
  for(let i=0;i<EQUIP_SLOTS.length;i++)if(hitRect(eqSlotRect(i),p))return {area:'eq',idx:i};
 }else if(storageOpen){
  for(let i=0;i<invCapacity();i++)if(hitRect(stSlotRect(0,i),p))return {area:'inv',idx:i};
  for(let i=0;i<storageDef(storageOpen.id).cap;i++)if(hitRect(stSlotRect(1,i),p))return {area:'store',idx:i};
 }
 return null;
}
function slotEntry(hit){
 if(hit.area==='inv')return invSlots[hit.idx];
 if(hit.area==='store')return storageSlots()[hit.idx];
 const id=equipment[EQUIP_SLOTS[hit.idx].id];return id?{id,n:1}:null;
}
function transferInto(from,fi,to,ti){
 const s=from[fi],t=to[ti];
 if(!s)return 0;
 if(!t){to[ti]={id:s.id,n:s.n};from[fi]=null;return to[ti].n;}
 if(t.id===s.id){const n=Math.min(stackLimit(s.id)-t.n,s.n);t.n+=n;s.n-=n;if(s.n<=0)from[fi]=null;return n;}
 return transferItem(from,fi,to,true);
}
function finishDrag(d,p){
 const hit=slotAt(p);
 const u=invOpen?INV_UI:ST_UI;
 const inside=p.x>=u.px&&p.x<=u.px+u.pw&&p.y>=u.py&&p.y<=u.py+u.ph;
 if(!hit){if(!inside&&invOpen&&d.area==='inv'&&invSlots[d.idx])dropFromSlot(d.idx,true);return;}
 if(d.area==='inv'&&hit.area==='inv'){
  moveSlot(invSlots,d.idx,hit.idx);invSel=hit.idx;
  if(storageOpen){storageOpen.side=0;storageOpen.sel=hit.idx;}
 }
 else if(d.area==='store'&&hit.area==='store'){
  moveSlot(storageSlots(),d.idx,hit.idx);storageOpen.side=1;storageOpen.sel=hit.idx;
 }
 else if(d.area==='inv'&&hit.area==='eq'){
  const s=invSlots[d.idx];
  if(s&&ITEM_DEFS[s.id].slot===EQUIP_SLOTS[hit.idx].id){toggleEquip(s.id,d.idx);clampInvSel();return;}
  msg.textContent='Das passt nicht in den Platz '+EQUIP_SLOTS[hit.idx].name+'.';playSfx('menu');return;
 }
 else if(d.area==='eq'&&hit.area==='inv'){unequipSlot(EQUIP_SLOTS[d.idx].id);clampInvSel();return;}
 else if(d.area==='inv'&&hit.area==='store'){
  const id=invSlots[d.idx]&&invSlots[d.idx].id;
  if(storageDef(storageOpen.id).lock===id){
   msg.textContent='Die '+ITEM_DEFS[id].name+' bleibt bei dir \u2013 sonst geht der Spind nicht mehr auf.';
   playSfx('menu');return;
  }
  if(!transferInto(invSlots,d.idx,storageSlots(),hit.idx)){
   msg.textContent=storageDef(storageOpen.id).name+' ist voll.';
   playSfx('menu');return;
  }
  if(id&&!hasItem(id))hotbar=hotbar.map(h=>h===id?null:h);
 }
 else if(d.area==='store'&&hit.area==='inv'){
  if(!transferInto(storageSlots(),d.idx,invSlots,hit.idx)){
   msg.textContent='Dein Inventar ist voll.';
   playSfx('menu');return;
  }
 }
 else return;
 rebuildInventory();checkMissionProgress();playSfx('menu');save();
}
let suppressClick=false;
// Ausschnitt und Massstab der Weltkarte (M), fuer das Zeichnen (drawWorldMap) und fuer Klicks (mapTileAt).
function worldMapGeom(g){
 const sw=590,sh=410,scale=Math.min(sw/g.w,sh/g.h);
 return {scale,ox:20+(sw-g.w*scale)/2,oy:54+(sh-g.h*scale)/2};
}
function mapTileAt(p){
 const g=getActiveGrid(worldZone),
  set=worldZone==='level0'?exploredTiles:(worldZone==='poolrooms'?exploredPoolTiles:exploredFunTiles),
  {scale,ox,oy}=worldMapGeom(g),
  tx=Math.floor((p.x-ox)/scale),ty=Math.floor((p.y-oy)/scale);
 return {tx,ty,ok:tx>=0&&ty>=0&&tx<g.w&&ty<g.h&&set.has(tx+','+ty)};
}
function handlePointerDown(ev){
 if(ev.button!==0||!(invOpen||storageOpen)||readerOpen||termOpen||statsOpen)return;
 const p=canvasPos(ev),hit=slotAt(p);
 const s=hit&&slotEntry(hit);
 if(!s)return;
 invDrag={area:hit.area,idx:hit.idx,id:s.id,sx:p.x,sy:p.y,mx:p.x,my:p.y,started:false};
}
function handlePointerMove(ev){
 if(!invDrag)return;
 const p=canvasPos(ev);invDrag.mx=p.x;invDrag.my=p.y;
 if(!invDrag.started&&hyp(p.x-invDrag.sx,p.y-invDrag.sy)>6)invDrag.started=true;
}
function handlePointerUp(ev){
 if(!invDrag)return;
 const d=invDrag;invDrag=null;
 if(!d.started||!(invOpen||storageOpen))return;
 suppressClick=true;
 finishDrag(d,canvasPos(ev));
}
function handleWheel(ev){
 if(!missionOpen)return;
 const n=missionTab===0?MISSIONS.length:SIDE_QUESTS.length;
 if(n>8){missionSel=Math.max(0,Math.min(n-1,missionSel+(ev.deltaY>0?1:-1)));keepMissionVisible();playSfx('menu');}
}
function handleCanvasClick(ev){
if(mapOpen){
 const {tx,ty,ok}=mapTileAt(canvasPos(ev));
 if(ok){
  if(ev.shiftKey){
   let best=-1,bd=Infinity;
   mapMarkers.forEach((m,i)=>{
    if(m.zone!==worldZone)return;
    const d=hyp(m.x-tx,m.y-ty);
    if(d<bd){bd=d;best=i;}
   });
   if(best>=0&&bd<3){mapMarkers.splice(best,1);msg.textContent='Kartenmarker entfernt.';}
  }
  else if(mapMarkers.length<80){
   const label=cmdText;
   if(label&&label.trim()){
    mapMarkers.push({zone:worldZone,x:tx,y:ty,label:label.trim().slice(0,28)});
    msg.textContent='Marker gesetzt: '+label.trim().slice(0,28);
   }
  }
  else msg.textContent='Maximal 80 Kartenmarker m\u00f6glich.';
  save();playSfx('menu');
 }else msg.textContent='Marker kannst du nur auf bereits kartierten Feldern setzen.';
 return;
}
if(suppressClick){suppressClick=false;return;}
if(readerOpen||termOpen||statsOpen)return;
const {x:sx,y:sy}=canvasPos(ev);
if(dlg){
const optBoxY=50+184,bx=32,bw=736;
for(let i=0;i<dlg.options.length;i++){
const oy=optBoxY+28+i*26;
if(sx>=bx+24&&sx<=bx+bw-24&&sy>=oy-14&&sy<=oy+9){
dlg.sel=i;selectDialogOption(i);break;
}
}
}else if(invOpen||storageOpen){
const hit=slotAt({x:sx,y:sy});
if(!hit)return;
if(storageOpen){
 const side=hit.area==='inv'?0:1;
 if(storageOpen.side===side&&storageOpen.sel===hit.idx)storageTransfer(false);
 else{storageOpen.side=side;storageOpen.sel=hit.idx;playSfx('menu');}
 return;
}
const idx=hit.area==='eq'?100+hit.idx:hit.idx;
if(invSel===idx){
 if(hit.area==='eq')unequipSlot(EQUIP_SLOTS[hit.idx].id);
 else if(invSlots[idx])useInventoryItem(idx);
 clampInvSel();
}else{invSel=idx;playSfx('menu');}
}else if(missionOpen){
const lx=64+14,ly=46+46,lw=248,n=missionTab===0?MISSIONS.length:SIDE_QUESTS.length;
if(sx>=lx&&sx<=lx+lw&&sy>=ly&&sy<=ly+362){
 const top=Math.max(0,Math.min(missionScroll,Math.max(0,n-8))),idx=Math.floor((sy-ly)/45)+top;
 if(idx<n){missionSel=idx;keepMissionVisible();playSfx('menu');}
}
}
}
