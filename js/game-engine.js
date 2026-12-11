/* LOCKSTEP-GRUNDLAGEN: FESTER TAKT, EIGENER ZUFALL, BROWSERGLEICHE MATHEMATIK */
// Die Simulation laeuft in festen 60-Hz-Schritten und liest Eingaben nur als Befehle pro Schritt.
// Gleicher Spielstand plus gleiche Befehle ergibt so auf jedem Rechner denselben Ablauf (Mehrspieler-Lockstep).
// In Simulationscode daher nur simRand() statt Math.random(), simNow() statt Uhrzeit und hyp() statt Math.hypot().
const TICK_MS=1000/60;
let simTick=0,simRngState=1;
function simRand(){
 simRngState=(simRngState+0x6D2B79F5)|0;
 let t=simRngState;
 t=Math.imul(t^(t>>>15),t|1);
 t^=t+Math.imul(t^(t>>>7),t|61);
 return ((t^(t>>>14))>>>0)/4294967296;
}
function simNow(){return simTick*TICK_MS;}
function seedSimRng(seed){simRngState=(seed^0x9E3779B9)|0;}
// Math.hypot ist je nach Browser minimal anders gerundet, Math.sqrt ist ueberall exakt.
function hyp(x,y){return Math.sqrt(x*x+y*y);}
// [sin, cos] nur aus Grundrechenarten (Taylorreihe auf -pi..pi), weil Math.sin/cos je nach Browser anders runden.
function simSinCos(a){
const P=Math.PI*2;a-=Math.floor(a/P+0.5)*P;
const q=a*a;
const s=a*(1-q/6*(1-q/20*(1-q/42*(1-q/72*(1-q/110*(1-q/156*(1-q/210)))))));
const c=1-q/2*(1-q/12*(1-q/30*(1-q/56*(1-q/90*(1-q/132*(1-q/182*(1-q/240)))))));
return [s,c];
}

function createRng(seed){
let a=seed>>>0;
return function(){
 a|=0;a=a+0x6D2B79F5|0;
 let t=Math.imul(a^a>>>15,1|a);
 t=t+Math.imul(t^t>>>7,61|t)^t;
 return((t^t>>>14)>>>0)/4294967296;
};
}
let dtNow=16;

/* SIMULATIONSSCHRITT: FESTER 60-HZ-TAKT, NACHHOLEN DER BILDZEIT */
// Hinter Hauptmenue und Einfuehrung steht die Simulation still; die Schrittzahl laeuft dann nicht weiter.
function simPaused(){return !mainMenu.classList.contains('hidden')||!introModal.classList.contains('hidden');}
// Ein Spielstand zeigt immer das Ende eines Schritts ohne offenes Fenster und ohne Garagenfahrt:
// save() im Schritt merkt nur vor, geschrieben wird am Ende des ersten passenden Schritts.
let simInTick=false,saveWanted=false;
function simStep(){
simInTick=true;
try{
 applyCommands();
 pickZoneSpots(worldZone);
 const dt=TICK_MS;dtNow=dt;
 updateMarkusPing(dt);updateDoors(dt);updateDialog(dt);updateRadioBanner(dt);
 updateSleepAnim(dt);updateMedicalWake(dt);updateEating(dt);
 if(!mapOpen){
  updateNpcs(dt);updateRandomEvents(dt);updateBaseEvents(dt);updateSurvival(dt);
  updateAmbient(dt);move();updateFov();
 }
 updateGarageParking();updateFovSetting();
 simTick++;
}finally{simInTick=false;}
if(saveWanted&&!uiOpen()&&!garageReturnPending)save();
}
let simAcc=0,prevPX=0,prevPY=0,prevZone='';
// Holt die vergangene Bildzeit in festen Schritten nach.
// Rueckgabe: Anteil bis zum naechsten Schritt (0..1), fuer die Zwischenposition beim Zeichnen.
function advanceSim(frame){
if(simPaused()){simAcc=0;return 1;}
simAcc+=frame;
while(simAcc>=TICK_MS&&!simPaused()){prevPX=player.x;prevPY=player.y;prevZone=worldZone;simStep();simAcc-=TICK_MS;}
return simPaused()?1:Math.min(1,simAcc/TICK_MS);
}

/* EINGABE ALS BEFEHLE: TASTEN, MAUS UND TOUCH WIRKEN ERST IM NAECHSTEN SIMULATIONSSCHRITT */
// DOM-Ereignisse aendern den Spielzustand nie direkt, sie legen nur Befehle mit Schrittnummer ab.
// Ein Mehrspieler-Modus tauscht genau diese Befehle aus und setzt dafuer INPUT_DELAY_TICKS hoch.
// Texteingaben (Kartenmarker, Bibliotheksbuch) werden vorher abgefragt und reisen im Befehl mit.
const INPUT_DELAY_TICKS=0;
const commandQueue=[];let cmdText=null;
function queueCommand(cmd){
 const tick=simTick+INPUT_DELAY_TICKS,last=commandQueue[commandQueue.length-1];
 if(cmd.t==='pm'&&last&&last.cmd.t==='pm'&&last.tick===tick){last.cmd=cmd;return;}
 commandQueue.push({tick,cmd});
}
// Oeffnet sich das Hauptmenue, verfallen noch wartende Druecke; Loslassen bleibt, damit keine Taste haengt.
function dropPendingPresses(){
 for(let i=commandQueue.length-1;i>=0;i--)
  if(!['ku','blur','pu'].includes(commandQueue[i].cmd.t))commandQueue.splice(i,1);
}
function applyCommands(){
 while(commandQueue.length&&commandQueue[0].tick<=simTick)runCommand(commandQueue.shift().cmd);
}

/* SPEICHERSYSTEM (KOMPATIBEL MIT 1.5 / 1.6 / 1.2 / 0.9 / 0.7 / 0.1)
   Sicherer Wrapper: funktioniert auch in Sandbox / file:// ohne localStorage */
const SAVE_KEY='meg_proto_20';
const LEGACY_KEYS=['meg_proto_16','meg_proto_15','meg_proto_12','meg_proto_09','meg_proto_07','meg_proto_01'];
const memoryStore={};
let storageWarned=false;
function safeGetItem(key){
if(key in memoryStore)return memoryStore[key];
try{return localStorage.getItem(key);}catch(e){return null;}
}
function safeSetItem(key,val){
try{localStorage.setItem(key,val);delete memoryStore[key];}catch(e){memoryStore[key]=val;}
}
function safeRemoveItem(key){
delete memoryStore[key];
try{localStorage.removeItem(key);}catch(e){}
}
// Nur was wirklich im Browser-Speicher liegt, ueberlebt ein Neuladen; der Arbeitsspeicher-Ersatz nicht.
function persistedItem(key){try{return localStorage.getItem(key);}catch(e){return null;}}
// Erkundete Felder: nur ganzzahlige Schluessel "x,y". Andere brechen die Wandtaschen-Suche (fillWallPockets).
function isTileKey(k){return typeof k==='string'&&/^-?\d+,-?\d+$/.test(k);}

function loadSave(){
const raw=storedSave();
if(!raw)return false;
try{
const s=JSON.parse(raw);
loadSaveWorldBasics(s);
loadSaveMaps(s);
loadSavePlayer(s);
loadSaveProgress(s);
if(s.mapV!==MAP_V){ // Karten-Migration: alte Layouts -> neuer Grundriss, Fortschritt bleibt erhalten
 doors.forEach(d=>{d.open=false;d.t=0});
 if(worldZone==='base')player={x:SPAWN.x,y:SPAWN.y};
 msg.textContent='Die M.E.G.-Basis wurde umgebaut. Dein Fortschritt, Inventar und Missionen sind erhalten geblieben \u2013 du stehst im Hauptkorridor.';
}
loadUpdate1State(s);
loadSimState(s);
loadFovSetting(s);
freePoolBoat();
loadSaveHideouts(s);
if(worldZone!=='base'&&isTileBlocked(Math.floor(player.x),Math.floor(player.y),worldZone)){
 const f=freeSpotNear(player.x,player.y,worldZone);
 if(f)player=f;
}
if(kartMode&&worldZone!=='base'&&worldZone!=='level0')kartMode=false;
people.forEach(sanitizeNpcIdentity);
sanitizeNpcIdentity(markus);
return true;
}catch(err){
 try{safeSetItem(SAVE_KEY+'_load_error_backup',raw);}catch(e){}
 console.warn('Spielstand konnte nicht geladen werden, Rohdaten gesichert:',err);
 return false;
}
}
// Teile von loadSave, in Aufrufreihenfolge: spaetere Teile bauen auf den Werten der frueheren auf.
// Sie lesen s und setzen globale Zustaende. Fehler ausserhalb von loadPart erreichen das catch in loadSave.
function loadSaveWorldBasics(s){
if(typeof s.worldSeed==='number')worldSeed=s.worldSeed;
simTick=Number.isFinite(s.simTick)?Math.max(0,Math.floor(s.simTick)):0;
if(Number.isInteger(s.simRngState))simRngState=s.simRngState|0;else seedSimRng(worldSeed);
mealTray=typeof s.mealTray==='string'&&MEALS.some(m=>m.key===s.mealTray)?s.mealTray:'';
libraryBookEntries=Array.isArray(s.libraryBookEntries)?
 s.libraryBookEntries.filter(v=>v&&typeof v.text==='string').slice(-40):[];
if(typeof s.poolShiftCount==='number')poolShiftCount=s.poolShiftCount;
leonFollowing=Boolean(s.leonFollowing);
kartMode=Boolean(s.kartMode);
kartHeading=Number.isFinite(s.kartHeading)?s.kartHeading:0;
kartDistance=Number.isFinite(s.kartDistance)?s.kartDistance:0;
poolBoat=s.poolBoat&&Number.isFinite(s.poolBoat.x)&&Number.isFinite(s.poolBoat.y)?
 {x:s.poolBoat.x,y:s.poolBoat.y,heading:Number.isFinite(s.poolBoat.heading)?s.poolBoat.heading:-Math.PI/2}:
 {x:18.5,y:7.5,heading:-Math.PI/2};
poolBoatMode=Boolean(s.poolBoatMode&&s.worldZone==='poolrooms');
boatV=Number.isFinite(s.boatV)?Math.max(0,Math.min(5.8,s.boatV)):0;
boatMX=Number.isFinite(s.boatMX)?s.boatMX:0;
boatMY=Number.isFinite(s.boatMY)?s.boatMY:0;
radioPlaying=Boolean(s.radioPlaying);
radioNoteIndex=Number.isFinite(s.radioNoteIndex)?s.radioNoteIndex:0;
parkedGolfKart=s.parkedGolfKart&&Number.isFinite(s.parkedGolfKart.x)&&Number.isFinite(s.parkedGolfKart.y)?{
 x:s.parkedGolfKart.x,y:s.parkedGolfKart.y,
 dir:['up','down','left','right'].includes(s.parkedGolfKart.dir)?s.parkedGolfKart.dir:'up',
 ...(Number.isFinite(s.parkedGolfKart.heading)?{heading:s.parkedGolfKart.heading}:{})
}:null;
}
function loadSaveMaps(s){
MAP0=buildLevel0Map(worldSeed);
MAP_POOL=buildPoolroomsMap(worldSeed,poolShiftCount);
resetMapSizes();
if(s.mapV===MAP_V&&Array.isArray(s.level0Map)&&s.level0Map.length>=46&&s.level0Map.length<=5000&&
  s.level0Map.every(r=>typeof r==='string'&&r.length===s.level0Map[0].length&&/^[A-Z.#]+$/.test(r))){
 MAP0=s.level0Map.slice();H0=MAP0.length;W0=MAP0[0].length;
}
level0Expansions=Number.isFinite(s.level0Expansions)?Math.max(0,Math.floor(s.level0Expansions)):0;
addDarkRoomsToOldLevel0();MAP0=sealLevel0(MAP0);
if(s.mapV===MAP_V&&Array.isArray(s.poolMap)&&s.poolMap.length===HP&&
  s.poolMap.every(r=>typeof r==='string'&&r.length===s.poolMap[0].length&&/^[A-Z.#]+$/.test(r))){
 MAP_POOL=s.poolMap.slice();WP=MAP_POOL[0].length;
 if(Array.isArray(s.poolDepthMap)&&s.poolDepthMap.length===HP&&
   s.poolDepthMap.every(r=>Array.isArray(r)&&r.length===WP)){
  poolDepth=s.poolDepthMap.map(r=>new Uint8Array(r.map(v=>Math.max(0,Math.min(2,Number(v)||0)))));
 }
}
poolExpansions=Number.isFinite(s.poolExpansions)?Math.max(0,Math.floor(s.poolExpansions)):0;
if(s.mapV===MAP_V&&Array.isArray(s.funMap)&&s.funMap.length===HF&&
  s.funMap.every(r=>typeof r==='string'&&r.length===s.funMap[0].length&&/^[.#]+$/.test(r))){
 MAP_FUN=s.funMap.slice();WF=MAP_FUN[0].length;
}
funExpansions=Number.isFinite(s.funExpansions)?Math.max(0,Math.floor(s.funExpansions)):0;
mapMarkers=Array.isArray(s.mapMarkers)?
 s.mapMarkers.filter(m=>m&&Number.isFinite(m.x)&&Number.isFinite(m.y)&&
  FIELD_ZONES.includes(m.zone)&&typeof m.label==='string').slice(0,80):[];
}
function loadSavePlayer(s){
if(s.player&&typeof s.player.x==='number'&&typeof s.player.y==='number')player={x:s.player.x,y:s.player.y};
talked=new Set(s.talked||[]);
(s.doors||[]).forEach(id=>{const d=doors.find(q=>q.id===id);if(d){d.open=true;d.t=1}});
loadPart(()=>{
 if(s.equipment&&typeof s.equipment==='object'){
  EQUIP_SLOTS.forEach(sl=>{
   const id=s.equipment[sl.id];
   equipment[sl.id]=id&&ITEM_DEFS[id]&&ITEM_DEFS[id].slot===sl.id?id:null;
  });
 }
});
if(Array.isArray(s.invSlots)){
 const r=sanitizeSlots(s.invSlots,invCapacity());
 invSlots=r.slots;
 r.lost.forEach(([id,n])=>dropItem(id,n,SPAWN.x,SPAWN.y,'base'));
}else if(Array.isArray(s.inventory)){
 invSlots=slotsFromList(s.inventory.filter(id=>ITEM_DEFS[id]),invCapacity());
}
rebuildInventory();
if(Array.isArray(s.hotbar))hotbar=s.hotbar.map(id=>id&&ITEM_DEFS[id]?id:null).slice(0,3);
while(hotbar.length<3)hotbar.push(null);
if(typeof s.hotbarSel==='number')hotbarSel=Math.max(0,Math.min(2,s.hotbarSel));
if(Array.isArray(s.collected))collected=new Set(s.collected);
if(Array.isArray(s.exploredTiles))exploredTiles=new Set(s.exploredTiles.filter(isTileKey));
if(Array.isArray(s.exploredPoolTiles))exploredPoolTiles=new Set(s.exploredPoolTiles.filter(isTileKey));
if(Array.isArray(s.exploredFunTiles))exploredFunTiles=new Set(s.exploredFunTiles.filter(isTileKey));
if(Array.isArray(s.generatedChunks))generatedChunks=new Set(s.generatedChunks);
if(Array.isArray(s.discoveredLandmarks))discoveredLandmarks=new Set(s.discoveredLandmarks);
if(typeof s.health==='number')health=Math.max(0,Math.min(100,s.health));
if(typeof s.stamina==='number')stamina=Math.max(0,Math.min(100,s.stamina));
if(typeof s.hunger==='number')hunger=Math.max(0,Math.min(100,s.hunger));
if(typeof s.thirst==='number')thirst=Math.max(0,Math.min(100,s.thirst));
if(typeof s.leonBond==='number')leonBond=Math.max(0,Math.min(100,s.leonBond));
if(s.leonMemoryFlags&&typeof s.leonMemoryFlags==='object')leonMemoryFlags={...leonMemoryFlags,...s.leonMemoryFlags};
if(s.canteenStock&&typeof s.canteenStock==='object')
 canteenStock=Object.fromEntries(Object.entries(s.canteenStock).filter(([id,q])=>
  ITEM_DEFS[id]&&id!=='wasserflasche'&&Number.isFinite(q)&&q>=0));
if(typeof s.canteenDay==='number')canteenDay=s.canteenDay;
}
function loadSaveProgress(s){
if(typeof s.worldZone==='string'&&['base','level0','poolrooms','fun'].includes(s.worldZone)){
worldZone=s.worldZone;
}else if(typeof s.level0==='boolean'){
worldZone=s.level0?'level0':'base';
}
level0=worldZone==='level0';
if(typeof s.reputation==='number')reputation=s.reputation;
if(typeof s.rank==='string'&&RANKS.some(r=>r.id===s.rank))rank=s.rank;
if(typeof s.worldMinutes==='number')worldMinutes=s.worldMinutes;
roomRationDay=typeof s.roomRationDay==='number'?Math.max(1,Math.floor(s.roomRationDay)):dayNumber();
roomRationPending=typeof s.roomRationPending==='number'?Math.max(0,Math.floor(s.roomRationPending)):0;
roomWaterPending=typeof s.roomWaterPending==='number'?Math.max(0,Math.floor(s.roomWaterPending)):0;
if(typeof s.soundEnabled==='boolean')soundEnabled=s.soundEnabled;
if(typeof s.hdGraphicsEnabled==='boolean')hdGraphicsEnabled=s.hdGraphicsEnabled;
if(typeof s.fpsVisible==='boolean')fpsVisible=s.fpsVisible;
if(typeof s.eventsEnabled==='boolean')eventsEnabled=s.eventsEnabled;
if(typeof s.musicEnabled==='boolean')musicEnabled=s.musicEnabled;
if(typeof s.fatigue==='number')fatigue=Math.max(0,Math.min(100,s.fatigue));
if(typeof s.musicVol==='number')musicVol=Math.max(0,Math.min(1,s.musicVol));
if(s.expeditionConfig)expeditionConfig={...expeditionConfig,...s.expeditionConfig};
if(Array.isArray(s.completedMissions)){
completedMissions=new Set(s.completedMissions.map(id=>id==='m5_expedition'?'m5_expedition_prep':id));
}
chapter2SurveyMissionId=typeof s.chapter2SurveyMissionId==='string'?s.chapter2SurveyMissionId:null;
chapter2SurveyStartCount=Number.isFinite(s.chapter2SurveyStartCount)?s.chapter2SurveyStartCount:0;
chapter2KartStartDistance=Number.isFinite(s.chapter2KartStartDistance)?s.chapter2KartStartDistance:null;
chapter3PoolStartCount=Number.isFinite(s.chapter3PoolStartCount)?s.chapter3PoolStartCount:null;
chapter3FunStartCount=Number.isFinite(s.chapter3FunStartCount)?s.chapter3FunStartCount:null;
chapter3Level0StartCount=Number.isFinite(s.chapter3Level0StartCount)?s.chapter3Level0StartCount:null;
chapter4PoolStartCount=Number.isFinite(s.chapter4PoolStartCount)?s.chapter4PoolStartCount:null;
chapter4FunStartCount=Number.isFinite(s.chapter4FunStartCount)?s.chapter4FunStartCount:null;
if(typeof s.activeMissionIdx==='number')activeMissionIdx=Math.max(0,Math.min(MISSIONS.length,s.activeMissionIdx));
if(s.mState&&typeof s.mState==='object'){
mState={...mState,...s.mState,visited:{...mState.visited,...(s.mState.visited||{})}};
if(s.mState.enteredLevel0M5){mState.expeditionBriefed=true;mState.expStarted=true;}
}
if(s.expStats)expStats={...expStats,...s.expStats};
if(s.lastExpeditionReport)lastExpeditionReport=s.lastExpeditionReport;
if(s.markusState){
markusAtBase=Boolean(s.markusState.atBase);
if(typeof s.markusState.tranqAmmo==='number')markus.tranqAmmo=Math.max(0,Math.min(5,s.markusState.tranqAmmo));
}
if(s.bacteriaState){
bacteria.active=Boolean(s.bacteriaState.active);
bacteria.state=['patrol','detected','chase','search','stunned'].includes(s.bacteriaState.state)?
 s.bacteriaState.state:'patrol';
if(typeof s.bacteriaState.x==='number')bacteria.x=s.bacteriaState.x;
if(typeof s.bacteriaState.y==='number')bacteria.y=s.bacteriaState.y;
if(typeof s.bacteriaState.stunTimer==='number')bacteria.stunTimer=s.bacteriaState.stunTimer;
}
}
function loadSaveHideouts(s){
ventHatches={};surveyTeams={};
// Gespeicherte Stellen gelten nur, solange ihr Feld noch frei ist; sonst wird neu gewaehlt.
loadPart(()=>{
 if(!s.ventHatches||typeof s.ventHatches!=='object')return;
 for(const z of FIELD_ZONES){
  const l=s.ventHatches[z];
  if(Array.isArray(l)&&l.length<=8&&l.every(h=>h&&Number.isFinite(h.x)&&Number.isFinite(h.y)&&typeof h.id==='string'&&
    !isTileBlocked(Math.floor(h.x),Math.floor(h.y),z)))
   ventHatches[z]=l.map(h=>({zone:z,x:h.x,y:h.y,id:h.id}));
 }
});
loadPart(()=>{
 if(!s.surveyTeams||typeof s.surveyTeams!=='object')return;
 for(const z of FIELD_ZONES){
  const t=s.surveyTeams[z];
  if(t===null)surveyTeams[z]=null;
  else if(t&&Number.isFinite(t.x)&&Number.isFinite(t.y)&&Number.isFinite(t.seed)&&(t.count===3||t.count===4)&&
    !isTileBlocked(Math.floor(t.x),Math.floor(t.y),z))
   surveyTeams[z]={x:t.x,y:t.y,count:t.count,seed:t.seed};
 }
});
playerHidden=Boolean(s.playerHidden&&s.worldZone===worldZone);
hiddenVent=playerHidden&&s.hiddenVent&&s.hiddenVent.zone===worldZone&&
 Number.isFinite(s.hiddenVent.x)&&Number.isFinite(s.hiddenVent.y)?
 {zone:worldZone,x:s.hiddenVent.x,y:s.hiddenVent.y,id:s.hiddenVent.id}:null;
if(playerHidden&&(!hiddenVent||!getVentHatches(worldZone).some(h=>h.id===hiddenVent.id))){
 playerHidden=false;hiddenVent=null;
}
}
function loadPart(fn){try{fn();}catch(e){console.warn('Teil des Spielstands \u00fcbersprungen:',e);}}

/* LAUFZUSTAND: FIGUREN, TUEREN, TIMER UND TASTEN */
// Der Spielstand traegt den ganzen Simulationszustand: gleicher Stand plus gleiche Befehle ergibt
// nach dem Laden denselben Ablauf. Gespeichert werden nur Laufzeitfelder, keine Stammdaten
// (Name, Rolle, Tagesablauf, Wegpunkte), damit spaetere Aenderungen daran wirken.
// Spielstaende aus der Simulation entstehen darum nur am Ende eines Schritts ohne offenes Fenster,
// Dialog oder Garagenfahrt (simStep). Nur Verlassen oder Verbergen der Seite und das Hauptmenue speichern sofort.
const ENTITY_FIELDS=['x','y','dir','lastDir','frame','walkT','moving','path','repathTimer','noPath','blockedT','stuckT',
 'farSimTimer','socialHold','actKind','currentAct','currentLoc','writing','writeTimer','alertedTimer','fleeingBacteria',
 'tranqAmmo','tranqCooldown','hp','attackCd','swingT','retreatT','wpIdx','active','spawnCooldown','despawnTimer',
 'soundCooldown','state','targetKind','hurtT','defeatT','lashCd','lashT','detectTimer','searchTimer','stunTimer',
 'dartStun','lastKnownX','lastKnownY','scareTimer','pulseT','alertT','targetX','targetY','wanderT','open','t',
 'autoOpen','idle','mealGot','mealT','passer','scaredT'];
let npcStateLoaded=false;
function entityState(e){const o={};for(const k of ENTITY_FIELDS)if(k in e)o[k]=e[k];return o;}
// Laufzeitfelder aller Figuren und Tueren beim Seitenstart, vor dem Laden: ein neuer Lauf beginnt von dort,
// nicht von dem, was der vorige Lauf hinterlassen hat.
let entityBase=null;
function allEntities(){return [...people,markus,bacteria,smiler,poolEntity,funPartygoer,...doors];}
function captureEntityBase(){
 entityBase=allEntities().map(e=>{
  const o=entityState(e);
  for(const k in o)if(Array.isArray(o[k]))o[k]=o[k].map(p=>({x:p.x,y:p.y}));
  return o;
 });
}
function restoreEntityBase(){
 if(!entityBase)return;
 allEntities().forEach((e,i)=>{
  const b=entityBase[i];
  for(const k of ENTITY_FIELDS){
   if(k in b)e[k]=Array.isArray(b[k])?b[k].map(p=>({x:p.x,y:p.y})):b[k];
   else delete e[k];
  }
 });
}
function validEntityField(v){
 if(v===null||typeof v==='boolean')return true;
 if(typeof v==='number')return Number.isFinite(v);
 if(typeof v==='string')return v.length<=120;
 return Array.isArray(v)&&v.length<=2000&&v.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y));
}
function restoreEntity(e,s){
 if(!e||!s||typeof s!=='object')return;
 for(const k of ENTITY_FIELDS)if(k in s&&validEntityField(s[k]))
  e[k]=Array.isArray(s[k])?s[k].map(p=>({x:p.x,y:p.y})):s[k];
}
function simStateForSave(){
 const timers={npcDoorScanTimer,npcDoorScanElapsed,leonReactT,npcSocialScan,eventCooldown,baseEventCooldown,
  warnCooldown,drinkCooldown,markusPing,robertOilChangeEventTimer,shoutCooldown,shoutEffectTimer,hornCooldown,
  hornEffectTimer,medWakeT,
  flickerBoost,fatigueLvl,walkT,radioTimer};
 return {
  people:people.map(p=>({id:p.id,...entityState(p)})),
  markus:entityState(markus),bacteria:entityState(bacteria),smiler:entityState(smiler),
  poolEntity:entityState(poolEntity),funPartygoer:entityState(funPartygoer),
  doors:doors.map(d=>({id:d.id,...entityState(d)})),
  level0Doors:Object.values(level0DoorStates).map(d=>({
   x:d.x,y:d.y,open:d.open,t:d.t,autoOpen:d.autoOpen,idle:d.idle,pIn:d.pIn,pSide:d.pSide,slamIn:d.slamIn
  })),
  timers,npcSocialCooldowns:{...npcSocialCooldowns},npcBubbles,
  keys:{...keys},face,moving,suppressClick,radioBanner,fovDir:[fovDirX,fovDirY],
  seat:seat&&{x:seat.x,y:seat.y},eatT,kart:[kartV,kartMX,kartMY],invSel,sleepAnim
 };
}
// Spielstaende von vor dem Sichtfeld-Nebel: aus, er schaltet sich nach der naechsten Mission in der Basis ein.
function loadFovSetting(s){
 loadPart(()=>{
  if(typeof s.fovFog==='boolean'){
   fovFog=s.fovFog;
   fovFogPending=typeof s.fovFogPending==='boolean'?s.fovFogPending:null;
   fovFogMissions=Number.isFinite(s.fovFogMissions)?s.fovFogMissions:completedMissions.size;
  }else{fovFog=false;fovFogPending=true;fovFogMissions=completedMissions.size;}
  fovKey='';fovVisible=new Set();
 });
}
function loadSimState(s){
 const st=s.simState;
 if(!st||typeof st!=='object'||s.mapV!==MAP_V)return;
 loadPart(()=>{
  if(!Array.isArray(st.people))return;
  for(const ps of st.people)restoreEntity(people.find(p=>p.id===ps.id),ps);
  npcStateLoaded=true;
 });
 loadPart(()=>{
  restoreEntity(markus,st.markus);restoreEntity(bacteria,st.bacteria);restoreEntity(smiler,st.smiler);
  restoreEntity(poolEntity,st.poolEntity);restoreEntity(funPartygoer,st.funPartygoer);
 });
 loadPart(()=>{
  const s0=st.seat&&seatAt(st.seat.x,st.seat.y);
  seat=s0?{x:s0.x,y:s0.y,dir:s0.dir}:null;
  eatT=seat&&Number.isFinite(st.eatT)?Math.max(0,Math.min(EAT_MS,st.eatT)):0;
 });
 loadPart(()=>{
  const k=st.kart;
  if(kartMode&&Array.isArray(k)&&k.length===3&&k.every(Number.isFinite)){
   kartV=Math.max(0,Math.min(KART_FAST_MPS,k[0]));kartMX=k[1];kartMY=k[2];
  }
  else{kartV=0;kartMX=0;kartMY=0;}
 });
 loadPart(()=>{if(Array.isArray(st.doors))for(const ds of st.doors)restoreEntity(doors.find(d=>d.id===ds.id),ds);});
 loadPart(()=>{
  if(!Array.isArray(st.level0Doors))return;
  const out={};
  for(const s of st.level0Doors){
   if(!s||!Number.isInteger(s.x)||!Number.isInteger(s.y)||typeof s.open!=='boolean')continue;
   out[s.x+','+s.y]={x:s.x,y:s.y,name:'T\u00fcr',l0:true,open:s.open,
    t:Number.isFinite(s.t)?Math.max(0,Math.min(1,s.t)):(s.open?1:0),
    autoOpen:s.autoOpen===true,idle:Number.isFinite(s.idle)?s.idle:0,
    pIn:s.pIn===true,pSide:Number.isFinite(s.pSide)?s.pSide:0,slamIn:Number.isFinite(s.slamIn)?Math.max(0,s.slamIn):0};
  }
  level0DoorStates=out;
 });
 loadPart(()=>{
  const t=st.timers&&typeof st.timers==='object'?st.timers:{};
  const num=(n,cur)=>Number.isFinite(t[n])?t[n]:cur;
  npcDoorScanTimer=num('npcDoorScanTimer',npcDoorScanTimer);
  npcDoorScanElapsed=num('npcDoorScanElapsed',npcDoorScanElapsed);
  leonReactT=num('leonReactT',leonReactT);npcSocialScan=num('npcSocialScan',npcSocialScan);
  eventCooldown=num('eventCooldown',eventCooldown);baseEventCooldown=num('baseEventCooldown',baseEventCooldown);
  warnCooldown=num('warnCooldown',warnCooldown);drinkCooldown=num('drinkCooldown',drinkCooldown);
  markusPing=num('markusPing',markusPing);
  robertOilChangeEventTimer=num('robertOilChangeEventTimer',robertOilChangeEventTimer);
  shoutCooldown=num('shoutCooldown',shoutCooldown);shoutEffectTimer=num('shoutEffectTimer',shoutEffectTimer);
  hornCooldown=num('hornCooldown',hornCooldown);hornEffectTimer=num('hornEffectTimer',hornEffectTimer);
  medWakeT=Math.max(0,Math.min(MED_WAKE_S,num('medWakeT',0)));
  flickerBoost=num('flickerBoost',flickerBoost);fatigueLvl=num('fatigueLvl',fatigueLvl);walkT=num('walkT',walkT);
  radioTimer=num('radioTimer',radioTimer);
 });
 loadPart(()=>{
  const v=st.invSel;
  if(Number.isInteger(v)&&(v>=0&&v<invCapacity()||v>=100&&v<100+EQUIP_SLOTS.length))invSel=v;
 });
 loadPart(()=>{
  const a=st.sleepAnim;
  if(!a||typeof a!=='object')return;
  if(![a.timer,a.duration,a.minutes,a.targetMinutes,a.bedX,a.bedY].every(Number.isFinite)||a.duration<=0)return;
  sleepAnim={timer:Math.max(0,Math.min(a.duration,a.timer)),duration:a.duration,minutes:a.minutes,
   targetMinutes:a.targetMinutes,bedName:String(a.bedName||'').slice(0,60),bedX:a.bedX,bedY:a.bedY};
  if(a.nap===true)sleepAnim.nap=true;
 });
 loadPart(()=>{
  const c=st.npcSocialCooldowns;
  if(c&&typeof c==='object')for(const k in c)if(Number.isFinite(c[k]))npcSocialCooldowns[k]=c[k];
 });
 loadPart(()=>{
  const b=st.npcBubbles;
  if(!b||typeof b!=='object')return;
  const out={};
  for(const k in b)if(b[k]&&typeof b[k].text==='string'&&Number.isFinite(b[k].t))out[k]={...b[k]};
  npcBubbles=out;
 });
 loadPart(()=>{
  if(st.keys&&typeof st.keys==='object'){
   const k={};
   for(const n in st.keys)if(typeof st.keys[n]==='boolean')k[n]=st.keys[n];
   keys=k;
  }
  if(['up','down','left','right'].includes(st.face))face=st.face;
  if(typeof st.moving==='boolean')moving=st.moving;
  if(typeof st.suppressClick==='boolean')suppressClick=st.suppressClick;
  if(Array.isArray(st.fovDir)&&st.fovDir.length===2&&st.fovDir.every(Number.isFinite)){
   fovDirX=st.fovDir[0];fovDirY=st.fovDir[1];
  }
  const r=st.radioBanner;
  if(r&&typeof r.text==='string'&&Number.isFinite(r.timer)&&Number.isFinite(r.maxTimer))
   radioBanner={text:r.text,timer:r.timer,maxTimer:r.maxTimer};
 });
}
function loadUpdate1State(s){
 loadPart(()=>{
  if(Array.isArray(s.droppedItems))
   droppedItems=droppedItems.concat(s.droppedItems.filter(d=>
    d&&ITEM_DEFS[d.itemId]&&['base','level0','poolrooms','fun'].includes(d.zone)&&
    Number.isFinite(d.x)&&Number.isFinite(d.y)
   ).map(d=>({
    itemId:d.itemId,
    n:Math.max(1,Math.min(stackLimit(d.itemId),Math.floor(d.n)||1)),
    x:d.x,y:d.y,zone:d.zone
   })));
 });
 loadPart(()=>{
  if(s.storageContents&&typeof s.storageContents==='object'){
   STORAGE_DEFS.forEach(d=>{
    if(Array.isArray(s.storageContents[d.id]))storageContents[d.id]=sanitizeSlots(s.storageContents[d.id],d.cap).slots;
   });
  }
 });
 loadPart(()=>{if(typeof s.torchCharge==='number')torchCharge=Math.max(0,Math.min(100,s.torchCharge));});
 loadPart(()=>{
  if(Array.isArray(s.injuries))
   injuries=s.injuries.filter(j=>j&&INJURY_TYPES[j.type]).slice(0,4).map(j=>({type:j.type}));
 });
 loadPart(()=>{if(typeof s.fitness==='number')fitness=Math.max(0,Math.min(15,s.fitness));});
 loadPart(()=>{
  if(s.dailyFlags&&typeof s.dailyFlags==='object')
   dailyFlags=Object.fromEntries(Object.entries(s.dailyFlags).filter(([,v])=>Number.isFinite(v)));
 });
 loadPart(()=>{
  if(s.sideQuests&&typeof s.sideQuests==='object'){
   SIDE_QUESTS.forEach(q=>{
    const v=s.sideQuests[q.id];
    if(v&&typeof v==='object')sideQuests[q.id]={started:!!v.started,done:!!v.done};
   });
  }
 });
 loadPart(()=>{
  if(Array.isArray(s.megMessages)){
   megMessages=s.megMessages.filter(m=>m&&typeof m.subject==='string'&&typeof m.body==='string').slice(0,40).map(m=>({
    from:String(m.from||'M.E.G.'),subject:m.subject,body:m.body,day:Number(m.day)||1,read:!!m.read
   }));
  }
  megSurveyReports=new Set(Array.isArray(s.megSurveyReports)?
   s.megSurveyReports.filter(z=>FIELD_ZONES.includes(z)):[]);
 });
 loadPart(()=>{
  if(s.stats&&typeof s.stats==='object'){
   const o=s.stats;
   ['distance','playSeconds','itemsFound','enemiesDefeated','gamesPlayed','repairs'].forEach(k=>{
    if(Number.isFinite(o[k])&&o[k]>=0)stats[k]=o[k];
   });
   if(Array.isArray(o.roomsVisited))stats.roomsVisited=o.roomsVisited.filter(x=>typeof x==='string').slice(0,80);
   if(Array.isArray(o.levelsVisited))
    stats.levelsVisited=o.levelsVisited.filter(x=>['base','level0','poolrooms','fun'].includes(x));
  }else{
   if(mState.expStarted&&!stats.levelsVisited.includes('level0'))stats.levelsVisited.push('level0');
   if(mState.visitedPoolrooms&&!stats.levelsVisited.includes('poolrooms'))stats.levelsVisited.push('poolrooms');
   stats.itemsFound=collected.size;
  }
 });
 loadPart(()=>{
  if(s.markusState){
   if(typeof s.markusState.hp==='number')markus.hp=Math.max(10,Math.min(100,s.markusState.hp));
  }
  if(s.bacteriaState){
   if(typeof s.bacteriaState.hp==='number')bacteria.hp=Math.max(1,Math.min(bacteria.maxHp,s.bacteriaState.hp));
   if(typeof s.bacteriaState.spawnCooldown==='number')
    bacteria.spawnCooldown=Math.max(0,Math.min(180,s.bacteriaState.spawnCooldown));
  }
 });
}

function save(){
if(simInTick){saveWanted=true;return;}
saveWanted=false;
try{
 const prev=safeGetItem(SAVE_KEY);
 if(prev&&prev.indexOf('"v":"2.6"')<0)safeSetItem(SAVE_KEY+'_v25_backup',prev);
}catch(e){}
safeSetItem(SAVE_KEY,JSON.stringify({
v:'2.6',
simTick,simRngState,
mapV:MAP_V,
worldSeed,
poolShiftCount,
level0Map:MAP0,level0Width:W0,level0Height:H0,level0Expansions,
poolMap:MAP_POOL,poolDepthMap:poolDepth.map(r=>Array.from(r)),poolWidth:WP,poolHeight:HP,poolExpansions,
funMap:MAP_FUN,funWidth:WF,funHeight:HF,funExpansions,
mapMarkers,
worldZone,
level0:worldZone==='level0',
player,
health,stamina,hunger,thirst,
leonBond,leonMemoryFlags,fatigue,canteenDay,canteenStock,roomRationDay,roomRationPending,roomWaterPending,
reputation,rank,worldMinutes,
soundEnabled,eventsEnabled,musicEnabled,musicVol,hdGraphicsEnabled,fpsVisible,
expeditionConfig,
talked:[...talked],
leonFollowing,kartMode,kartHeading,kartDistance,parkedGolfKart,poolBoat,poolBoatMode,boatV,boatMX,boatMY,
radioPlaying,radioNoteIndex,
 playerHidden,hiddenVent,ventHatches,surveyTeams,
libraryBookEntries:libraryBookEntries.slice(-40),
mealTray,
doors:doors.filter(d=>d.open).map(d=>d.id),
inventory:[...inventory,...Object.values(equipment).filter(Boolean)],
invSlots:invSlots.map(s=>s?{id:s.id,n:s.n}:null),
equipment:{...equipment},
droppedItems,storageContents,torchCharge,injuries,fitness,dailyFlags,sideQuests,megMessages,
megSurveyReports:[...megSurveyReports],stats,
hotbar:[...hotbar],
hotbarSel,
collected:[...collected],
// Sortiert: Wandtaschen kommen je nach Ladezeitpunkt in anderer Reihenfolge dazu, der Inhalt ist derselbe.
exploredTiles:[...exploredTiles].sort(),
exploredPoolTiles:[...exploredPoolTiles].sort(),
exploredFunTiles:[...exploredFunTiles].sort(),
generatedChunks:[...generatedChunks].sort(),
discoveredLandmarks:[...discoveredLandmarks],
activeMissionIdx,
completedMissions:[...completedMissions],
chapter2SurveyMissionId,chapter2SurveyStartCount,chapter2KartStartDistance,
chapter3PoolStartCount,chapter3FunStartCount,chapter3Level0StartCount,chapter4PoolStartCount,chapter4FunStartCount,
mState,expStats,lastExpeditionReport,
fovFog,fovFogPending,fovFogMissions,
markusState:{tranqAmmo:markus.tranqAmmo,hp:markus.hp,atBase:markusAtBase},
bacteriaState:{
 active:bacteria.active&&bacteria.state!=='defeated',state:bacteria.state==='defeated'?'patrol':bacteria.state,
 x:bacteria.x,y:bacteria.y,
 stunTimer:bacteria.stunTimer,
 hp:bacteria.hp,spawnCooldown:bacteria.spawnCooldown
},
simState:simStateForSave()
}));
if(SAVE_KEY in memoryStore&&!storageWarned){
 storageWarned=true;
 msg.textContent='Achtung: Der Spielstand l\u00e4sst sich nicht dauerhaft speichern (Browser-Speicher voll oder gesperrt). Fortschritt geht beim Schlie\u00dfen verloren.';
}
refreshMenuButtons();
}

// Weltsektoren werden ausserhalb des kritischen Bewegungsframes gespeichert.
let expansionSaveQueued=false;
function scheduleExpansionSave(){
 if(expansionSaveQueued)return;
 expansionSaveQueued=true;
 const flush=()=>{
  if(!expansionSaveQueued)return;
  expansionSaveQueued=false;
  if(uiOpen()||garageReturnPending)saveWanted=true;else save();
 };
 if(typeof requestIdleCallback==='function')requestIdleCallback(flush,{timeout:1800});
 else setTimeout(flush,500);
}
function flushPendingSave(){if(expansionSaveQueued||saveWanted){expansionSaveQueued=false;save();}}
window.addEventListener('pagehide',flushPendingSave);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushPendingSave();});

/* NEUES SPIEL: ZURUECKSETZEN MIT SICHERUNG */
function saveHasProgress(raw){
try{
 const s=JSON.parse(raw);
 return (Array.isArray(s.completedMissions)&&s.completedMissions.length>0)||!!(s.stats&&s.stats.playSeconds>=120);
}catch(e){
 return true;
}
}
function storedSave(){return safeGetItem(SAVE_KEY)||LEGACY_KEYS.map(k=>safeGetItem(k)).find(Boolean);}
// Vor jedem absichtlichen Neustart den letzten Spielstand sichern. Ein Lauf ohne Fortschritt
// ersetzt keine vorhandene Sicherung. Scheitert die Sicherung, Rueckgabe false: dann kein Neustart.
function backupBeforeReset(){
if(started)flushPendingSave();
const backupKey=SAVE_KEY+'_last_run_backup';
const previous=storedSave();
if(previous&&(saveHasProgress(previous)||!safeGetItem(backupKey))){
 safeSetItem(backupKey,previous);
 if((backupKey in memoryStore)&&(persistedItem(SAVE_KEY)!==null||LEGACY_KEYS.some(k=>persistedItem(k)!==null))){
  delete memoryStore[backupKey];
  return false;
 }
}
return true;
}
// Neuer Lauf, als Befehl im Simulationsschritt. Weltseed und Zufallsstart kommen aus dem Befehl.
// Noch wartende Befehle behalten ihren Abstand zum neuen Schritt 0.
function resetGameState(keepMenu=false,newSeed=null,rngSeed=null){
safeRemoveItem(SAVE_KEY);LEGACY_KEYS.forEach(k=>safeRemoveItem(k));
restoreEntityBase();face='down';moving=false;walkT=0;
kartMode=false;parkedGolfKart=null;kartHeading=0;kartDistance=0;kartV=0;kartMX=0;kartMY=0;
poolBoat=defaultPoolBoat();poolBoatMode=false;boatV=0;boatMX=0;boatMY=0;
Object.assign(funPartygoer,FUN_PARTYGOER_START);
playerHidden=false;hiddenVent=null;ventHatches={};
leonFollowing=false;radioPlaying=false;radioNoteIndex=0;garageReturnPending=false;garageBlinkStarted=0;
// Die Seeds kommen mit dem reset-Befehl; ohne sie bleibt der Lauf deterministisch (alter Weltseed, Zufallsseed 0).
worldSeed=typeof newSeed==='number'?newSeed:worldSeed;
// Jeder neue Lauf bekommt eigene Zufallsfolgen; der Zustand liegt im Spielstand, Mitspieler laden ihn von dort.
for(const e of commandQueue)e.tick=Math.max(0,e.tick-simTick);
simTick=0;seedSimRng(worldSeed^(typeof rngSeed==='number'?rngSeed:0));
eventCooldown=EVENT_MIN_GAP_S;baseEventCooldown=240;leonReactT=20;saveTimer=0;warnCooldown=0;drinkCooldown=0;
for(const k in npcSocialCooldowns)delete npcSocialCooldowns[k];
npcDoorScanTimer=0;npcDoorScanElapsed=0;
npcSocialScan=0;markusPing=0;suppressClick=false;
shoutCooldown=0;shoutEffectTimer=0;hornCooldown=0;hornEffectTimer=0;flickerBoost=0;keys={};
if(fovFogPending!==null){fovFog=fovFogPending;fovFogPending=null;}
fovFogMissions=0;fovDirX=0;fovDirY=1;fovKey='';fovVisible=new Set();
resetMapSizes();
poolShiftCount=0;fatigue=0;fatigueLvl=0;
MAP0=buildLevel0Map(worldSeed);
MAP_POOL=buildPoolroomsMap(worldSeed,poolShiftCount);
exploredTiles=new Set();exploredPoolTiles=new Set();exploredFunTiles=new Set();
generatedChunks=new Set();discoveredLandmarks=new Set(['spawn_0']);
player={x:SPAWN.x,y:SPAWN.y};talked.clear();megSurveyReports.clear();surveyTeams={};
health=100;stamina=100;hunger=85;thirst=85;reputation=0;rank='Recruit';worldMinutes=8*60;
 roomRationDay=1;roomRationPending=0;roomWaterPending=0;
 leonBond=85;leonMemoryFlags={firstMeeting:true,mapTraining:false};restockCanteen(1);
equipment=defaultEquipment();
invSlots=slotsFromList(['taschenlampe','funkgeraet'],MAX_INV);rebuildInventory();
droppedItems=[];storageContents=defaultStorageContents();torchCharge=100;
injuries=[];fitness=0;dailyFlags={};sideQuests={};defaultMessages();
stats=defaultStats();
markus.hp=100;markus.attackCd=0;markus.swingT=0;markus.retreatT=0;markusAtBase=false;
medWakeT=0;deathBlinkStarted=0;
bacteria.hp=bacteria.maxHp;bacteria.hurtT=0;bacteria.defeatT=0;
miniMapDirty=true;
storageOpen=null;termOpen=null;statsOpen=false;readerOpen=null;
libraryBookEntries=[];seat=null;eatT=0;mealTray='';robertOilChangeEventTimer=0;
invDrag=null;invGrab=-1;invInspect=false;npcBubbles={};
collected.clear();invOpen=false;invSel=0;missionOpen=false;missionSel=0;missionScroll=0;
reportModalData=null;radioBanner=null;sleepAnim=null;
activeMissionIdx=0;completedMissions.clear();
chapter2SurveyMissionId=null;chapter2SurveyStartCount=0;chapter2KartStartDistance=null;
chapter3PoolStartCount=null;chapter3FunStartCount=null;chapter3Level0StartCount=null;
chapter4PoolStartCount=null;chapter4FunStartCount=null;
hotbar=['taschenlampe','wasserflasche',null];hotbarSel=0;
mState=defaultMState();
expStats=defaultExpStats();expeditionConfig.targetLevel='level0';
lastExpeditionReport=null;
markus.tranqAmmo=2;markus.tranqCooldown=0;markus.alertedTimer=0;markus.fleeingBacteria=false;
bacteria.active=false;bacteria.state='patrol';bacteria.targetKind=null;bacteria.spawnCooldown=12;
smiler.active=false;smiler.scareTimer=0;smiler.spawnCooldown=10;
poolEntity.active=false;poolEntity.spawnCooldown=11;
doors.forEach(d=>{d.open=false;d.t=0});level0DoorStates={};dlg=null;worldZone='base';level0=false;camSnap=true;
people.forEach(sanitizeNpcIdentity);sanitizeNpcIdentity(markus);
syncProfileUI();updateObjectivePanel();
people.forEach(p=>{const g=p.schedule.morning;p.x=g.x;p.y=g.y;p.path=[];});
area.textContent='M.E.G. BASIS \u00b7 HAUPTKORRIDOR';
msg.textContent='Neuer Einsatz gestartet (Seed '+worldSeed+
 '). Leon erwartet dich im Quartier. Die Kantine hat eine frische Tagesration.';
if(!keepMenu)save();
}
// Spielbeginn oder Fortsetzen, als Befehl im Simulationsschritt.
// Gehaltene Tasten aus dem Spielstand oder von vor der Pause gelten nicht mehr:
// sonst laeuft Jonas nach dem Laden weiter.
function startSession(resume){
started=true;keys={};moving=false;walkT=0;
if(resume){checkMissionProgress();if(worldZone==='level0'||worldZone==='poolrooms')revealFogAroundPlayer();}
save();
}
