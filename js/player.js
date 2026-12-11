/* SPIELERZUSTAND: POSITION, WERTE, FENSTER & STATISTIK */
let player={x:SPAWN.x,y:SPAWN.y},keys={},talked=new Set(),started=false;
let face='down',moving=false,walkT=0;
let health=100,stamina=100,hunger=85,thirst=85;
let fatigue=0,fatigueLvl=0; // Muedigkeit 0-100
let reputation=0,rank='Recruit',worldMinutes=8*60;
const WORLD_MIN_PER_SEC=0.45;
let leonBond=85;
let leonMemoryFlags={firstMeeting:true,mapTraining:false};
let invOpen=false,invSel=0,missionOpen=false,missionSel=0,missionScroll=0,reportModalData=null;
let injuries=[];
let fitness=0;
let stats={
 distance:0,playSeconds:0,itemsFound:0,enemiesDefeated:0,
 roomsVisited:[],levelsVisited:['base'],gamesPlayed:0,repairs:0
};
let storageOpen=null,termOpen=null,statsOpen=false,readerOpen=null;
let invDrag=null,invGrab=-1,invInspect=false,npcBubbles={},missionTab=0;
const INJURY_TYPES={
 prellung:{label:'Prellung',speed:0.94},
 kratzwunde:{label:'Kratzwunde',speed:0.97},
 schock:{label:'Schreckstarre',speed:0.97}
};
function uiOpen(){
 return !!(dlg||invOpen||missionOpen||reportModalData||canteenOpen||storageOpen||termOpen||statsOpen||
  readerOpen||mapOpen)
}

/* SCHREIEN, HUPE & SCHLAF IM BETT (+6 STUNDEN SPIELZEIT, JONAS LIEGT SICHTBAR IM BETT) */
let shoutCooldown=0;
let shoutEffectTimer=0;
let sleepAnim=null;
function startSleepAtBed(spot){
if(sleepAnim)return;
sleepAnim={
 timer:2.4,
 duration:2.4,
 minutes:360,
 targetMinutes:worldMinutes+360,
 bedName:spot.name,
 bedX:spot.x,
 bedY:spot.y
};
keys={};moving=false;walkT=0;
playSfx('interact');
msg.textContent='Jonas legt sich auf \u201e'+spot.name+'\u201c und schl\u00e4ft (+6 Stunden)\u2026';
}
function startNap(spot,minutes){
if(sleepAnim)return;
sleepAnim={
 timer:1.4,duration:1.4,minutes,nap:true,targetMinutes:worldMinutes+minutes,
 bedName:spot.name,bedX:spot.x,bedY:spot.y
};
keys={};moving=false;walkT=0;
playSfx('interact');
msg.textContent='Jonas macht auf \u201e'+spot.name+'\u201c einen Power-Nap (+'+minutes+' Minuten)\u2026';
}

function updateSleepAnim(dt){
if(!sleepAnim)return;
sleepAnim.timer-=dt/1000;
const progress=1-Math.max(0,sleepAnim.timer/sleepAnim.duration);
worldMinutes=sleepAnim.targetMinutes-(1-progress)*sleepAnim.minutes;
if(sleepAnim.timer<=0&&sleepAnim.nap){
worldMinutes=sleepAnim.targetMinutes;
ensureCanteenRestock();
stamina=Math.min(100,stamina+40);fatigue=Math.max(0,fatigue-25);
const napSec=sleepAnim.minutes/WORLD_MIN_PER_SEC;
hunger=Math.max(0,hunger-napSec*0.05);thirst=Math.max(0,thirst-napSec*0.0725);
const finishedName=sleepAnim.bedName;
sleepAnim=null;
syncProfileUI();updateObjectivePanel();playSfx('pickup');
msg.textContent='Jonas steht von \u201e'+finishedName+'\u201c auf. Ausdauer +40, M\u00fcdigkeit -25.';
save();
return;
}
if(sleepAnim.timer<=0){
worldMinutes=sleepAnim.targetMinutes;
ensureCanteenRestock();
stamina=100;fatigue=0;fatigueLvl=0;
hunger=Math.max(0,hunger-5.25);
thirst=Math.max(0,thirst-6.75);
ensureCanteenRestock();
if(hunger>=40&&thirst>=40)health=Math.min(100,health+20);
const finishedName=sleepAnim.bedName;
sleepAnim=null;
syncProfileUI();
updateObjectivePanel();
playSfx('pickup');
msg.textContent='Jonas steht nach 6 Stunden Schlaf von \u201e'+finishedName+
 '\u201c auf. Ausdauer und M\u00fcdigkeit erholt.';
save();
}
}
// Nach der Bergung liegt Jonas erst MED_WAKE_S Sekunden am Tropf im Krankenbett und kann sich nicht bewegen.
const MED_WAKE_S=10,MED_WAKE_BED={x:36,y:10.5};
let medWakeT=0;
function updateMedicalWake(dt){
if(medWakeT<=0)return;
medWakeT=Math.max(0,medWakeT-dt/1000);
if(medWakeT===0)msg.textContent='Dr. Weber nimmt dir die Infusion ab. Du kannst wieder aufstehen.';
}
function faceTo(fx,fy,tx,ty){
 const dx=tx-fx,dy=ty-fy;
 return Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')
}

/* INTERAKTION: ZIEL IN DER NAEHE, TUEREN, HUPE & SCHREI */
function nearest(){
// Namen sind seit Start und Laden bereinigt; die Suche schreibt nichts, weil auch die Darstellung sie aufruft.
if(worldZone==='level0'){const m=nearestMarkus();return m?m.npc:null;}
if(worldZone==='poolrooms')return hyp(poolOutpostNPC.x-player.x,poolOutpostNPC.y-player.y)<1.55?poolOutpostNPC:null;
if(worldZone==='fun')return hyp(funGuideNPC.x-player.x,funGuideNPC.y-player.y)<1.55?funGuideNPC:null;
if(worldZone!=='base')return null;
let best=null,bd=1.55;
for(const p of people){const d=hyp(p.x-player.x,p.y-player.y);if(d<bd){bd=d;best=p;}}
return best?{...best,type:'person',dist:bd}:null;
}
function nearestDoor(){
if(worldZone==='level0'){
 let best=null,bd=1.35;
 for(const {x,y} of level0DoorTiles()){
  const dist=hyp(x+.5-player.x,y+.5-player.y);
  if(dist<bd){
   bd=dist;
   const s=level0DoorState(x,y);
   best=s.l0?s:{x,y,name:'T\u00fcr',l0:true,open:false,t:0};
  }
 }
 return best?{door:best,dist:bd}:null;
}
if(worldZone!=='base')return null;
let best=null,bd=1.35;
doors.forEach(d=>{
 const dist=hyp(doorCX(d)-player.x,d.y+.5-player.y);
 if(dist<bd){bd=dist;best=d}
});
return best?{door:best,dist:bd}:null
}
function nearestSurveyTeam(){
 const team=surveyTeams[worldZone];if(!team)return null;
 const dist=hyp(team.x-player.x,team.y-player.y);
 return dist<2.15?{team,dist}:null;
}
function target(){
const p=nearest(),d=nearestDoor(),pk=nearestPickup(),rs=nearestBed(),pr=nearestProp(),sv=nearestSurveyTeam();
const fx=face==='left'?-1:(face==='right'?1:0),fy=face==='up'?-1:(face==='down'?1:0);
const facing=(x,y)=>{const dx=x-player.x,dy=y-player.y,l=hyp(dx,dy)||1;return (dx*fx+dy*fy)/l>0.5?0.35:0;};
const cands=[];
if(d)cands.push({kind:'door',obj:d.door,dist:d.dist-facing(d.door.x+(d.door.w||1)/2,d.door.y+.5)});
if(pr)cands.push({kind:'prop',obj:pr.prop,dist:pr.dist+.1-facing(pr.prop.x,pr.prop.y)});
if(p)cands.push({kind:'person',obj:p,dist:hyp(p.x-player.x,p.y-player.y)-facing(p.x,p.y)});
if(sv)cands.push({kind:'survey',obj:sv.team,dist:sv.dist-facing(sv.team.x,sv.team.y)});
if(pk)cands.push({kind:'pickup',obj:pk.pickup,dist:pk.dist-facing(pk.pickup.x,pk.pickup.y)});
if(rs)cands.push({kind:'rest',obj:rs.rest,dist:rs.dist+.15-facing(rs.rest.x,rs.rest.y)});
if(!cands.length)return null;
cands.sort((a,b)=>a.dist-b.dist);
return {kind:cands[0].kind,obj:cands[0].obj,dist:cands[0].dist};
}
// Eine Lueftungsklappe geht nur vor, wenn sie naeher liegt als das naechste andere Ziel.
function ventToHide(t){
 const v=nearVentHatch();if(!v)return null;
 return t&&t.dist<=hyp(v.x-player.x,v.y-player.y)?null:v;
}
function nearestBed(){
if(worldZone!=='base')return null;
let best=null,bd=1.45;
for(const r of BASE_PROPS.filter(x=>x.rest)){
const dist=hyp(r.x-player.x,r.y-player.y);
if(dist<bd){bd=dist;best=r;}
}
return best?{rest:best,dist:bd}:null;
}
function nearestMarkus(){
if(worldZone!=='level0'||markusAtBase)return null;
const dist=hyp(markus.x-player.x,markus.y-player.y);
return dist<1.7?{npc:markus,dist}:null;
}

function toggleDoor(d){
if(d.l0)d=level0DoorFor(d.x,d.y);
d.autoOpen=false;d.idle=0;
if(d.kind==='rolltor'&&!d.open){mState.garageGateOpened=true;}
if(d.open){
 const inFrame=e=>e.x>d.x-.15&&e.x<d.x+(d.w||1)+.15&&e.y>d.y-.15&&e.y<d.y+1.15;
 if(inFrame(player)){
  msg.textContent='Die '+d.name+' kann nicht geschlossen werden, solange du im T\u00fcrrahmen stehst.';
  return
 }
 if(d.l0?
  ((!markusAtBase&&inFrame(markus))||(bacteria.active&&inFrame(bacteria))||
   people.some(p=>p.id==='leon'&&leonFollowing&&inFrame(p))):
  people.some(inFrame)
 ){
  msg.textContent='Jemand steht im T\u00fcrrahmen.';
  return
 }
 d.open=false;msg.textContent=d.name+' geschlossen.';
}else{d.open=true;msg.textContent=d.name+' ge\u00f6ffnet.';}
if(!d.l0)people.forEach(p=>{p.path=[];p.repathTimer=0;});
playSfx(d.kind==='level0Gate'?'gate':'door');
save();
}

// Reichweite der Hupe zu einem Punkt: nach vorn (Fahrtrichtung) 8,5 Felder, seitlich etwa 3,6, nach hinten 2.
// dot ist der Kosinus zwischen Kartnase und Richtung zum Punkt.
function hornReach(x,y){
 const [s,c]=simSinCos(kartHeading),vx=x-player.x,vy=y-player.y,d=hyp(vx,vy);
 const dot=d>1e-6?(vx*s-vy*c)/d:1,f=(dot+1)/2;
 return {d,dot,reach:2+6.5*f*f};
}
function triggerKartHorn(){
if(!started||worldZone!=='level0'||!kartMode||sleepAnim||uiOpen())return;
if(hornCooldown>0){msg.textContent='Die Hupe braucht noch einen Moment.';return;}
hornCooldown=6;hornEffectTimer=0.85;
playTone(520,0.22,'square',0.075,-90);playTone(390,0.28,'triangle',0.055,-70);
if(smiler.active&&hyp(smiler.x-player.x,smiler.y-player.y)<=9){
 smiler.active=false;smiler.scareTimer=9;smiler.spawnCooldown=18;
 msg.textContent='HUUUP! Der Smiler schreckt vor dem lauten Hupen zur\u00fcck und verschwindet in den Schatten!';
}
else if(bacteria.active&&bacteria.state!=='defeated'){
 const h=hornReach(bacteria.x,bacteria.y),d=h.d;
 if(d>h.reach)msg.textContent='HUUUP! Die Bacteria ist '+(h.dot<-0.3?'hinter dir':'zu weit weg')+
  ' ('+Math.round(d)+' Felder). Die Hupe wirkt nach vorn bis 8,5 Felder, nach hinten nur 2.';
 else{
  // Nah und frontal ist der Stoss voll, am Rand der Reichweite schwach.
  const strong=d<=h.reach*0.5;
  bacteria.hp=Math.max(0,bacteria.hp-(strong?45:25));bacteria.hurtT=0.45;
  bacteria.state='stunned';bacteria.stunTimer=strong?3.0:1.5;
  bacteria.dartStun=false;bacteria.despawnTimer=Math.max(bacteria.despawnTimer,12);
  pushBacteria(player.x,player.y,strong?1.8:1.0);
  if(bacteria.hp<=0){
   defeatBacteria();
   msg.textContent='HUUUP! Die Bacteria wird durch die Druckwelle des Golfkarts besiegt!';
  }
  else msg.textContent='HUUUP! Die Bacteria wird '+(strong?'voll getroffen und weit zur\u00fcckgeschleudert':
   'nur gestreift und kurz zur\u00fcckgedr\u00e4ngt')+' ('+Math.round(bacteria.hp)+' / '+bacteria.maxHp+' HP).';
 }
}
else msg.textContent='HUUUP! Die Hupe des M.E.G.-Golfkarts hallt durch Level 0.';
playSfx('interact');save();
}
function triggerShout(){
if(kartMode&&worldZone==='level0'){triggerKartHorn();return;}
if(!started||sleepAnim||uiOpen())return;
if(shoutCooldown>0){
msg.textContent='Du musst kurz Luft holen, bevor du wieder schreien kannst ('+shoutCooldown.toFixed(1)+'s).';
return;
}
shoutCooldown=4.5;
shoutEffectTimer=1.1;
playSfx('shout');
if(worldZone==='fun'&&MISSIONS[activeMissionIdx]?.id==='m28_ch5_fun_distraction'&&
 hyp(funPartygoer.x-player.x,funPartygoer.y-player.y)<=7
){
 mState.chapter5PartySignal=true;funPartygoer.scaredT=4.5;funPartygoer.alertT=4.5;
 checkMissionProgress();
 msg.textContent='Dein Ruf lenkt den Partygoer ab. Er weicht zur\u00fcck und verschwindet zwischen den Festsaal-Tischen.';
 return;
}
if(worldZone==='level0'&&smiler.active&&smiler.scareTimer<=0){
const dist=hyp(smiler.x-player.x,smiler.y-player.y);
if(dist<=6.5){
smiler.scareTimer=8.0;
smiler.active=false;
smiler.spawnCooldown=16;
msg.textContent='Dein Schrei hallt durch die Dunkelheit \u2014 der Smiler flieht zur\u00fcck in die Schatten!';
return;
}
}
msg.textContent='Jonas st\u00f6\u00dft einen lauten Schrei aus (!!!).';
}

/* M.E.G.-TERMINAL: OEFFNEN & REPARATUR */
function openTerminal(p){
 const unread=megMessages.filter(m=>!m.read).length;
 termOpen={name:p.name,tab:0,sel:0,detail:false,repair:p.name==='Lagemonitor'};
 keys={};moving=false;walkT=0;
 msg.textContent=p.name+': angemeldet als Jonas. '+unread+' ungelesene Nachricht(en).';
 playSfx('menu');
}
function terminalRepair(){
 const rq=sideQuests.repair_monitor;
 if(!termOpen||!termOpen.repair||!rq||!rq.started||rq.done)return false;
 if(!hasItem('werkzeugset')||!hasItem('ersatzteile')){
  msg.textContent='F\u00fcr die Reparatur brauchst du ein Werkzeugset und ein Ersatzteil (Materiallager, Werkstatt).';
  playSfx('menu');return true;
 }
 removeItem('ersatzteile',1);worldMinutes+=20;stats.repairs++;
 finishSideQuest('repair_monitor');syncProfileUI();
 msg.textContent='Lagemonitor repariert (+20 Min.): Die Anzeige ist wieder stabil. +15 Anerkennung.';
 playSfx('pickup');save();return true;
}

/* MEDIZINSTATION, FALLGRUBEN & INTERAKTION (E) */
function recoverAtMedicalStation(pitDamage){
worldZone='base';level0=false;player={x:35.75,y:11.5};camSnap=true;moving=false;keys={};
// Das Golfkart wird von der Bergung in die Garage zurueckgebracht.
kartMode=false;parkedGolfKart=null;garageReturnPending=false;garageBlinkStarted=0;
if(leonFollowing){
 const leonHome=people.find(q=>q.id==='leon');
 if(leonHome){leonHome.x=4.5;leonHome.y=3.5;leonHome.path=[];leonHome.repathTimer=0;leonHome.moving=false;}
 leonFollowing=false;
}
health=45;stamina=40;medWakeT=MED_WAKE_S;deathBlinkStarted=simNow();
bacteria.active=false;bacteria.state='patrol';bacteria.spawnCooldown=18;smiler.active=false;poolEntity.active=false;
if(expStats.active)expStats.active=false;
area.textContent='M.E.G. BASIS \u00b7 MEDIZINSTATION';
startMusicForZone('base');syncProfileUI();
msg.textContent='MEDIZINSTATION: Du bist nach dem Pitfall-Sturz am Tropf wieder zu dir gekommen. Dr. Weber hat dich versorgt.';
triggerRadioMessage('M.E.G. Medizinstation: Jonas ist nach einem schweren Pitfall-Sturz stabil.');
save();
}

function triggerPitfall(pit){
playSfx('pitfall');
const ef=equipEffect(),pitDmg=Math.round(14*ef.dmg*ef.pit),pitSta=Math.round(18*ef.pit);
health=Math.max(0,health-pitDmg);
stamina=Math.min(stamina,Math.max(10,stamina-pitSta));
const pitInj=simRand()<(ef.pit<1?0.2:0.5)?injure('prellung'):'';
hunger=Math.max(0,hunger-4);
thirst=Math.max(0,thirst-5);
if(health<=0){recoverAtMedicalStation(pitDmg);return;}
let safePos=null;
const candidates=[[2,0],[-2,0],[0,2],[0,-2],[3,0],[-3,0],[0,3],[0,-3],[1,1],[-1,-1]];
for(const [ox,oy] of candidates){
const tx=pit.x+ox,ty=pit.y+oy;
if(!isTileBlocked(tx,ty,'level0')&&!pitfalls.some(p=>p.x===tx&&p.y===ty)){
 safePos={x:tx+0.5,y:ty+0.5};
 break;
}
}
if(!safePos)safePos={x:9.5,y:6.2};
player=safePos;
camSnap=true;
revealFogAroundPlayer();
syncProfileUI();
msg.textContent='PITFALL-STURZ! Du bist abgerutscht und auf die n\u00e4chste Gangfl\u00e4che geklettert (-'+pitDmg+
 ' Gesundheit, -'+pitSta+' Ausdauer).'+pitInj;
save();
}

function interact(){
if(sleepAnim||medWakeT>0)return;
if(reportModalData){reportModalData=null;playSfx('menu');return;}
if(missionOpen){missionOpen=false;playSfx('menu');return;}
if(invOpen){useInventoryItem(invSel);return;}
if(dlg){selectDialogOption(dlg.sel);return;}
if(playerHidden){
 playerHidden=false;hiddenVent=null;
 msg.textContent='Du kletterst aus der L\u00fcftungsklappe. Der Weg ist wieder frei.';
 playSfx('interact');save();return;
}
if(interactBoat())return;
if(seat){standUp();return;}
if(interactKartOrPassage())return;
const t=target(),vent=ventToHide(t);
if(vent){
 playerHidden=true;hiddenVent={zone:vent.zone,x:vent.x,y:vent.y,id:vent.id};
 player.x=vent.x;player.y=vent.y;moving=false;walkT=0;keys={};
 msg.textContent='Du versteckst dich in der L\u00fcftungsklappe. Dr\u00fccke E, um wieder herauszukommen.';
 playSfx('interact');save();return;
}
if(t&&t.kind==='survey'){giveSurveyReport();playSfx('interact');save();return;}
if(t&&t.kind==='pickup'){collectPickup(t.obj);return;}
if(t&&t.kind==='door'){toggleDoor(t.obj);return;}
if(t&&t.kind==='rest'){if(t.obj.kind==='sofa')startNap(t.obj,60);else startSleepAtBed(t.obj);return;}
if(t&&t.kind==='prop'){usePropAction(t.obj);return;}
let p=t&&t.kind==='person'?(worldZone==='poolrooms'?t.obj:nearest()):null;
if(p){
sanitizeNpcIdentity(p);
talked.add(p.name);
markTalkProgress(p);
startDialog(p);
checkMissionProgress();
save();
return;
}
if(worldZone==='base'&&player.x>=35&&player.x<=42&&player.y>=1&&player.y<=5.7){
openCanteen();
}else if(player.y<1.2&&player.x>9&&player.x<11&&worldZone==='base'){
startLevel0Expedition();
}else{
msg.textContent='Hier gibt es gerade nichts zu benutzen. Suche nach Personen, T\u00fcren, Vorr\u00e4ten, Betten oder \u00dcberg\u00e4ngen.';
}
}
// Teile von interact. Liefern interactBoat oder interactKartOrPassage true, ist die Aktion erledigt.
function interactBoat(){
if(poolBoatMode&&worldZone==='poolrooms'){
 poolBoat={x:player.x,y:player.y,heading:poolBoat.heading};poolBoatMode=false;boatV=0;boatMX=0;boatMY=0;
 const exits=[[.72,0],[-.72,0],[0,.72],[0,-.72]];
 for(const [ox,oy] of exits){
  const x=player.x+ox,y=player.y+oy;
  if(!isTileBlocked(Math.floor(x),Math.floor(y),'poolrooms')){player.x=x;player.y=y;break;}
 }
 msg.textContent='Du steigst aus dem M.E.G.-Schlauchboot. Dr\u00fccke E am Boot, um wieder einzusteigen.';
 playSfx('interact');save();return true;
}
// Ein Gegenstand oder eine Person in Reichweite geht vor dem Einsteigen.
if(nearPoolBoat()&&!target()){
 player={x:poolBoat.x,y:poolBoat.y};poolBoatMode=true;boatV=0;boatMX=0;boatMY=0;face='up';
 if(MISSIONS[activeMissionIdx]?.id==='m27_ch5_pool_signal')mState.chapter5BoatBoarded=true;
 msg.textContent='Du steigst ins M.E.G.-Schlauchboot. WASD / Pfeiltasten zum Steuern, Shift: schneller, E: aussteigen.';
 playSfx('interact');checkMissionProgress();save();return true;
}
return false;
}
function interactKartOrPassage(){
if(worldZone==='poolrooms'&&nearPoolExit()){exitPoolroomsToLevel0();return true;}
if(worldZone==='fun'&&nearFunExit()){exitFunToLevel0();return true;}
if(worldZone==='level0'&&parkedGolfKart&&!kartMode&&hyp(parkedGolfKart.x-player.x,parkedGolfKart.y-player.y)<1.65){
 player={x:parkedGolfKart.x,y:parkedGolfKart.y};face=parkedGolfKart.dir;
 kartHeading=typeof parkedGolfKart.heading==='number'?
  parkedGolfKart.heading:(({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[face]||0);
 parkedGolfKart=null;kartMode=true;
 msg.textContent='Du steigst wieder in den Golfkart. '+(leonFollowing?
  'Leon nimmt erneut auf dem Beifahrersitz Platz.':
  'Der Beifahrersitz bleibt frei.');
 playSfx('interact');save();return true;
}
// Das Golfkart passt nicht durch die Uebergaenge und bleibt davor geparkt.
if(worldZone==='level0'&&(nearPoolPortal()||nearFunPortal())&&kartMode){
 parkedGolfKart={x:player.x,y:player.y,dir:face,heading:kartHeading};kartMode=false;
}
if(worldZone==='level0'&&nearPoolPortal()){enterPoolroomsFromLevel0();return true;}
if(worldZone==='level0'&&nearFunPortal()){enterFunFromLevel0();return true;}
if(worldZone==='level0'&&nearLevel0Return()){
 if(kartMode){beginGarageParking();return true;}
 returnToBaseFromLevel0(false);return true;
}
if(kartMode&&worldZone==='level0'){
 parkedGolfKart={x:player.x,y:player.y,dir:face,heading:kartHeading};
 // Aussteigen hinter, links, rechts oder vor dem Kart: wo die Fussbox frei ist und keine Wand dazwischen liegt.
 const [s,c]=simSinCos(kartHeading),feet=(x,y)=>feetBlocked(x,y,walkBlocked);
 for(const [lx,ly] of [[0,0.9],[-0.75,0],[0.75,0],[0,-0.95]]){
  const ex=player.x+lx*c-ly*s,ey=player.y+lx*s+ly*c;
  if(!feet(ex,ey)&&!walkBlocked((player.x+ex)/2,(player.y+ey)/2)){player.x=ex;player.y=ey;break;}
 }
 kartMode=false;
 msg.textContent='Du steigst aus. Das Golfkart bleibt hier geparkt. Dr\u00fccke E am Fahrzeug, um wieder einzusteigen.';
 playSfx('interact');save();return true;
}
return false;
}
function giveSurveyReport(){
 const zone=worldZone;
 if(!megSurveyReports.has(zone)){
  const reports={
   level0:'Die Teppich- und Tapetenmuster wiederholen sich in mehreren Korridoren. Verlasst euch nicht allein auf die Wandfarbe zur Orientierung. Markiert Kreuzungen auf eurer Karte.',
   poolrooms:'Die Becken unterscheiden sich deutlich in ihrer Tiefe. Haltet flache Ufer als Orientierungspunkte fest und lasst das Boot nicht unbeaufsichtigt in engen Durchg\u00e4ngen treiben.',
   fun:'Dekoration und Musik sagen wenig dar\u00fcber aus, ob ein Raum sicher ist. Haltet Sichtkontakt zueinander und dokumentiert auff\u00e4llige Ver\u00e4nderungen aus sicherer Entfernung.'
  };
  const names={level0:'Level 0',poolrooms:'Poolrooms',fun:'Level Fun'};
  megSurveyReports.add(zone);
  addMessage('M.E.G.-Feldteam','Feldbericht \u00b7 '+names[zone],reports[zone],true);
  msg.textContent='Das Feldteam \u00fcbergibt dir einen Bericht. Du findest ihn jetzt im Funkger\u00e4t unter Nachrichten.';
 }else msg.textContent='Das Feldteam hat seinen Bericht f\u00fcr diesen Bereich bereits \u00fcbermittelt. Im Funkger\u00e4t kannst du ihn erneut lesen.';
}
// Missionsfortschritt, der beim Ansprechen einer Person zaehlt.
function markTalkProgress(p){
const activeMissionId=MISSIONS[activeMissionIdx]?.id;
if(activeMissionId==='m12_beyond_mapping'&&p.name==='Sara Khan'&&
  exploredTiles.size-chapter2SurveyStartCount>=110)
 mState.chapter2SaraDebrief=true;
if(activeMissionId==='m15_beyond_pool_deep'&&p.name==='Elena'&&
  exploredPoolTiles.size-chapter2SurveyStartCount>=350)
 mState.chapter2ElenaDeepReport=true;
if(activeMissionId==='m18_fun_report'&&p.name==='Elena'&&exploredFunTiles.size>=220)mState.chapter2ElenaFunReport=true;
if(activeMissionId==='m19_ch3_signal'&&p.name==='Darwin')mState.chapter3Briefed=true;
if(activeMissionId==='m19_ch3_signal'&&p.name==='Mia')mState.chapter3MiaInterview=true;
if(activeMissionId==='m20_ch3_pool_scan'&&p.name==='Dr. Weber'&&chapter3PoolStartCount!==null&&
  exploredPoolTiles.size-chapter3PoolStartCount>=260)
 mState.chapter3WeberReport=true;
if(activeMissionId==='m21_ch3_fun_echo'&&p.name==='Pip'&&chapter3FunStartCount!==null&&
  exploredFunTiles.size-chapter3FunStartCount>=160)
 mState.chapter3PipDebrief=true;
if(activeMissionId==='m21_ch3_fun_echo'&&p.name==='Darwin'&&mState.chapter3PipDebrief&&chapter3FunStartCount!==null&&
  exploredFunTiles.size-chapter3FunStartCount>=160)
 mState.chapter3FinalReport=true;
if(activeMissionId==='m22_ch3_archive'&&p.name==='David')mState.chapter3DavidDebrief=true;
if(activeMissionId==='m22_ch3_archive'&&p.name==='Elena'&&mState.chapter3DavidDebrief)mState.chapter3ElenaDebrief=true;
if(activeMissionId==='m23_ch3_level0_trace'&&p.name==='Miller'&&chapter3Level0StartCount!==null&&
  exploredTiles.size-chapter3Level0StartCount>=180)
 mState.chapter3MillerReport=true;
if(activeMissionId==='m24_ch4_briefing'&&p.name==='Hayes')mState.chapter4HayesBriefing=true;
if(activeMissionId==='m25_ch4_pool_scan'&&p.name==='Mia'&&chapter4PoolStartCount!==null&&
  exploredPoolTiles.size-chapter4PoolStartCount>=300)
 mState.chapter4MiaReport=true;
if(activeMissionId==='m26_ch4_fun_scan'&&p.name==='Pip'&&chapter4FunStartCount!==null&&
  exploredFunTiles.size-chapter4FunStartCount>=200)
 mState.chapter4PipReport=true;
if(activeMissionId==='m27_ch5_pool_signal'&&p.name==='Mia'){
 if(!mState.chapter5MiaContact)mState.chapter5MiaContact=true;
 else if(mState.chapter5BoatRadio)mState.chapter5MiaReport=true;
}
if(activeMissionId==='m28_ch5_fun_distraction'&&p.name==='Pip'){
 if(!mState.chapter5PipBriefing)mState.chapter5PipBriefing=true;
 else if(mState.chapter5PartySignal)mState.chapter5PipDebrief=true;
}
}

function updateDoors(dt){
 const step=d=>{
  const g=d.open?1:0;
  if(d.t<g)d.t=Math.min(g,d.t+dt/DOOR_MS);
  else if(d.t>g)d.t=Math.max(g,d.t-dt/DOOR_MS)
 };
 doors.forEach(step);
 for(const k in level0DoorStates)step(level0DoorStates[k]);
}

/* SURVIVAL, COOLDOWNS & SCHRITTSOUND */
let warnCooldown=0,drinkCooldown=0,saveTimer=0,uiTimer=0,stepSoundTimer=0;
function updateSurvival(dt){
if(!started||sleepAnim||uiOpen())return;
const sec=dt/1000;
shoutCooldown=Math.max(0,shoutCooldown-sec);
shoutEffectTimer=Math.max(0,shoutEffectTimer-sec);
hornCooldown=Math.max(0,hornCooldown-sec);hornEffectTimer=Math.max(0,hornEffectTimer-sec);
worldMinutes+=sec*WORLD_MIN_PER_SEC;
hunger=Math.max(0,hunger-sec*0.05);
thirst=Math.max(0,thirst-sec*0.0725);
stats.playSeconds+=sec;
const shock=injuries.some(j=>j.type==='schock');
fatigue=Math.min(100,fatigue+sec*(moving?0.05:0.03)*(thirst<25?1.3:1)*(shock?1.3:1));
const fm=(fatigue>85?0.5:(fatigue>60?0.75:1))*(hunger<25||thirst<25?0.7:1),fd=(fatigue>85?1.2:1)*(1-fitness/100);
if((worldZone==='level0'||worldZone==='poolrooms')&&hasItem('taschenlampe')&&torchCharge>0){
 const before=torchCharge;torchCharge=Math.max(0,torchCharge-sec/6);
 if(before>20&&torchCharge<=20)
  msg.textContent='Die Taschenlampe wird schw\u00e4cher (20 %). Batterien im Inventar benutzen!';
 if(torchCharge===0){
  msg.textContent='Die Taschenlampe ist leer. Deine Sicht schrumpft \u2013 benutze Batterien.';
  revealFogAroundPlayer();
 }
}
const fl=fatigue>85?2:(fatigue>60?1:0);
if(fl!==fatigueLvl){
 if(fl>fatigueLvl)msg.textContent=fl===2?
  'Jonas ist ersch\u00f6pft: Ausdauer erholt sich nur langsam. Zeit f\u00fcr ein Bett!':
  'Jonas wird m\u00fcde. Bald solltest du dich in einem Quartier ausruhen.';
 fatigueLvl=fl;
}
ensureCanteenRestock();

const pDepth=getPoolDepthAt(player.x,player.y);
const sprinting=Boolean(keys.Shift)&&moving&&stamina>1;
if(kartMode||poolBoatMode){stamina=Math.min(100,stamina+sec*1.5*fm);}
else if(sprinting){
stamina=Math.max(0,stamina-sec*fd*(pDepth===2?10:7));
}else if(pDepth===2&&moving){
stamina=Math.max(0,stamina-sec*5.5);
}else if(!moving){
stamina=Math.min(100,stamina+sec*6.5*fm);
}else{
stamina=Math.min(100,stamina+sec*2.2*fm);
}

if(hunger<=0||thirst<=0){
health=Math.min(health,Math.max(5,health-sec*1.1));
}else if(hunger>65&&thirst>65&&health<100&&!injuries.some(j=>j.type==='kratzwunde')){
health=Math.min(100,health+sec*0.35);
}

if(moving&&!poolBoatMode){
stepSoundTimer-=sec*(sprinting?1.45:1);
if(stepSoundTimer<=0){
 playSfx(pDepth>0?'splash':'step');
 stepSoundTimer=pDepth===2?0.44:0.34;
}
}else stepSoundTimer=0;

warnCooldown=Math.max(0,warnCooldown-sec);
drinkCooldown=Math.max(0,drinkCooldown-sec);
if(warnCooldown<=0){
if(thirst<20){
msg.textContent='WARNUNG: '+(thirst<10?'Kritischer':'Starker')+
 ' Durst! Trink bald etwas: Wasserflasche (Inventar: I), Waschbecken oder Wasserspender.';
warnCooldown=20;
}else if(hunger<20){
msg.textContent='WARNUNG: '+(hunger<10?'Kritischer':'Starker')+
 ' Hunger! Iss bald etwas: M\u00fcsliriegel (Inventar: I) oder warmes Essen in der Kantine.';
warnCooldown=20;
}
}

uiTimer+=sec;
if(uiTimer>=0.25){uiTimer=0;syncProfileUI();}
saveTimer+=sec;
if(saveTimer>=10){saveTimer=0;save();}
}

function boatRadioReady(){return hotbar[hotbarSel]==='funkgeraet'&&hasItem('funkgeraet');}
function boatHint(){
 return 'M.E.G.-Schlauchboot: WASD / Pfeiltasten steuern \u00b7 Shift: schneller \u00b7 E: '+(boatRadioReady()?
  'funken (anderer Slot: aussteigen).':'aussteigen.');
}
// Lenkwinkel der acht Eingaberichtungen als feste Werte (Math.atan2 ist nicht in jedem Browser gleich gerundet).
function kartInputAngle(dx,dy){
 const P=Math.PI;
 if(!dx)return dy<0?0:P;
 if(!dy)return dx>0?P/2:-P/2;
 return dx>0?(dy<0?P/4:3*P/4):(dy<0?-P/4:-3*P/4);
}
const WALK_MPS=2,RUN_MPS=4,KART_MPS=5,KART_FAST_MPS=8,KART_REV_MPS=2;
// Golfkart in m/s pro Sekunde: auf 5 m/s in 0,6 s, von 5 m/s ausrollen in 0,4 s.
const KART_ACCEL=8.5,KART_BRAKE=12.5;
// Lenkung des Golfkarts: Zeitkonstante in ms, groesser = traeger.
const KART_TURN_MS=175;
function bodyBlocked(x,y){return kartMode?kartBlocked(x,y,kartHeading):feetBlocked(x,y,walkBlocked)}
// An Ecken (Tueren, Moebelkanten) quer zur Laufrichtung um bis zu 0.3 Felder ausweichen.
function cornerNudge(px,py,ux,uy,st,blk){
 for(const n of [.1,.2,.3])for(const s of [-1,1]){
  if(blk(px+ux*st+(uy?s*n:0),py+uy*st+(ux?s*n:0)))continue;
  const k=Math.min(st,n),qx=px+(uy?s*k:0),qy=py+(ux?s*k:0);
  if(!blk(qx,qy))return [qx,qy];
 }
 return null;
}
function move(){
if(!started||sleepAnim||medWakeT>0||garageReturnPending||uiOpen()){moving=false;walkT=0;return}
if(playerHidden){
 moving=false;walkT=0;
 setObj('Du bist in der L\u00fcftungsklappe versteckt. Dr\u00fccke E zum Herauskommen.');
 return;
}
if(seat){
 if(keys.w||keys.ArrowUp||keys.s||keys.ArrowDown||keys.a||keys.ArrowLeft||keys.d||keys.ArrowRight)standUp();
 else{moving=false;walkT=0;return}
}
let dx=0,dy=0;
if(keys.w||keys.ArrowUp)dy--;
if(keys.s||keys.ArrowDown)dy++;
if(keys.a||keys.ArrowLeft)dx--;
if(keys.d||keys.ArrowRight)dx++;
if(dx&&dy){dx*=.707;dy*=.707}
if(dx||dy){fovDirX=dx;fovDirY=dy;}
if(poolBoatMode&&worldZone==='poolrooms'){moveBoat(dx,dy);return;}
movePlayerBody(dx,dy);
faceFromInput(dx,dy);
if(exploreAfterMove())return;
showMoveHint();
updatePositionHud();
}
// Teile von move, in Aufrufreihenfolge.
function moveBoat(dx,dy){
 const dt=dtNow/1000,ox=player.x,oy=player.y;
 let turn=0;
 if(dx||dy){const desired=kartInputAngle(dx,dy)-Math.PI/2;turn=wrapAngle(desired-poolBoat.heading);}
 if(!(dx||dy)||(boatV>0&&dx*boatMX+dy*boatMY<-0.3))boatV=Math.max(0,boatV-KART_BRAKE*dt);
 else{
  const target=Math.abs(turn)>=2.7?1.4:(keys.Shift?5.8:3.8);
  boatMX=dx;boatMY=dy;boatV=boatV<target?Math.min(target,boatV+KART_ACCEL*dt):Math.max(target,boatV-KART_BRAKE*dt);
 }
 if(dx||dy)poolBoat.heading=wrapAngle(poolBoat.heading+turn*Math.min(1,dtNow/(KART_TURN_MS*1.35)));
 const speed=boatV/M_PER_TILE*dt,steps=Math.max(1,Math.ceil(dtNow/17)),st=speed/steps;
 for(let i=0;i<steps;i++){
  const nx=player.x+boatMX*st,ny=player.y+boatMY*st;
  if(boatMX&&!boatMY){if(poolBoatCanMove(nx,player.y))player.x=nx;}
  else if(boatMY&&!boatMX){if(poolBoatCanMove(player.x,ny))player.y=ny;}
  else if(boatMX&&boatMY){if(poolBoatCanMove(nx,player.y))player.x=nx;if(poolBoatCanMove(player.x,ny))player.y=ny;}
 }
 if(boatV>0&&dt>0)boatV=Math.min(boatV,hyp(player.x-ox,player.y-oy)*M_PER_TILE/dt);
 const moved=hyp(player.x-ox,player.y-oy);poolBoat.x=player.x;poolBoat.y=player.y;moving=moved>0.0001;
 if(dx||dy){
  const a=((poolBoat.heading%(Math.PI*2))+Math.PI*2)%(Math.PI*2),card=Math.round(a/(Math.PI/2))%4;
  face=['right','down','left','up'][card];
 }
 if(moving){stats.distance+=moved;ensurePoolroomsExpansion();revealFogAroundPlayer();checkMissionProgress();}
 walkT+=moving?dtNow:0;if(!moving)walkT=0;
 setObj(boatHint());
 updatePositionHud();
}
function movePlayerBody(dx,dy){
const pDepth=getPoolDepthAt(player.x,player.y);
const depthFactor=kartMode?1:(pDepth===2?0.68:(pDepth===1?0.86:1.0));
const sprinting=!kartMode&&Boolean(keys.Shift)&&(dx||dy)&&stamina>1;
// Tempo in m/s (Shift: rennen bzw. Vollgas), umgerechnet in Felder pro Schritt
const mps=kartMode?(keys.Shift?KART_FAST_MPS:KART_MPS):(sprinting?RUN_MPS:WALK_MPS);
const dt=dtNow/1000,step=mps/M_PER_TILE*dt*depthFactor*injurySpeed();
// Golfkart: Tempo kartV (m/s) steigt und faellt allmaehlich;
// ohne Taste rollt es in der letzten Richtung (kartMX/kartMY) aus.
// Gegen die Fahrtrichtung wird erst gebremst. Rueckwaerts (Taste gegen die Kartnase) faehrt es langsam.
let mx=dx,my=dy,kDelta=0;
if(!kartMode)kartV=0;
else{
 if(dx||dy)kDelta=wrapAngle(kartInputAngle(dx,dy)-kartHeading);
 if(!(dx||dy)||(kartV>0&&dx*kartMX+dy*kartMY<-0.3))kartV=Math.max(0,kartV-KART_BRAKE*dt);
 else{
  const tgt=(Math.abs(kDelta)>=2.7?KART_REV_MPS:mps)*injurySpeed();
  kartMX=dx;kartMY=dy;kartV=kartV<tgt?Math.min(tgt,kartV+KART_ACCEL*dt):Math.max(tgt,kartV-KART_BRAKE*dt);
 }
 mx=kartMX;my=kartMY;
}
const speed=kartMode?kartV/M_PER_TILE*dt:step;
// Steht Jonas oder das Kart nach Laden, Teleport oder Ein- und Aussteigen in einem Hindernis,
// wird er zuerst herausgeschoben.
if(bodyBlocked(player.x,player.y)){
 const q=freeSpotFor(player.x,player.y,bodyBlocked);
 if(q){player.x=q[0];player.y=q[1];}
}
const ox=player.x,oy=player.y,steps=Math.max(1,Math.ceil(dtNow/17)),st=speed/steps;
if(kartMode&&(dx||dy)){const nh=wrapAngle(kartHeading+kDelta*Math.min(1,dtNow/KART_TURN_MS));
 // Das Kart dreht nur, wo seine gedrehte Box frei ist; dafuer darf es um bis zu einen Schritt weiterrutschen.
 if(Math.abs(kDelta)<2.7){
  const q=kartTurnSpot(player.x,player.y,nh,dx,dy,step);
  if(q){
   player.x=q[0];player.y=q[1];kartHeading=nh;
   const card=Math.round((((kartHeading%(Math.PI*2))+Math.PI*2)%(Math.PI*2))/(Math.PI/2))%4;
   face=['up','right','down','left'][card];
  }
 }
}
const tx=player.x,ty=player.y;
for(let i=0;i<steps;i++){const nx=player.x+mx*st;
 if(!bodyBlocked(nx,player.y))player.x=nx;
 else if(!my){
  const q=cornerNudge(player.x,player.y,Math.sign(mx),0,st,bodyBlocked);
  if(q){player.x=q[0];player.y=q[1];}
 }
 const ny=player.y+my*st;
 if(!bodyBlocked(player.x,ny))player.y=ny;
 else if(!mx){
  const q=cornerNudge(player.x,player.y,0,Math.sign(my),st,bodyBlocked);
  if(q){player.x=q[0];player.y=q[1];}
 }
}
// An der Wand verliert das Kart das Tempo, das es nicht fahren konnte.
if(kartMode&&kartV>0&&dt>0)kartV=Math.min(kartV,hyp(player.x-tx,player.y-ty)*M_PER_TILE/dt);
moving=player.x!==ox||player.y!==oy;
if(moving){
 walkT+=dtNow*(sprinting?1.45:1);
 const travelled=hyp(player.x-ox,player.y-oy);
 stats.distance+=travelled;
 if(kartMode&&worldZone==='level0')kartDistance+=travelled;
}else walkT=0;
}
function faceFromInput(dx,dy){
if(!(dx||dy))return;
const reversing=kartMode&&(
 (face==='up'&&dy>0&&!dx)||(face==='down'&&dy<0&&!dx)||
 (face==='left'&&dx>0&&!dy)||(face==='right'&&dx<0&&!dy)
);
if(reversing)return;
if(dx&&!dy)face=dx>0?'right':'left';
else if(dy&&!dx)face=dy>0?'down':'up';
else if(face==='up'||face==='down')face=dx>0?'right':'left'
}
// Erweitert die Karte, deckt Nebel auf und prueft Fallgruben. true: Jonas ist in eine Grube gefallen.
function exploreAfterMove(){
if(worldZone==='level0'&&moving){
ensureLevel0Expansion();
revealFogAroundPlayer();checkMissionProgress();
if(kartMode&&leonFollowing)revealFogAt(player.x,player.y,2,'level0');
const hitPit=pitfalls.find(p=>hyp(p.x+.5-player.x,p.y+.5-player.y)<0.52);
if(hitPit){triggerPitfall(hitPit);return true;}
}else if(worldZone==='poolrooms'&&moving){
ensurePoolroomsExpansion();
revealFogAroundPlayer();checkMissionProgress();
}
else if(worldZone==='fun'&&moving){ensureFunExpansion();revealFogAroundPlayer();checkMissionProgress();}
return false;
}
function showMoveHint(){
if(nearPoolBoat()&&!target()){setObj('M.E.G.-Schlauchboot: Dr\u00fccke E zum Einsteigen.');}
else if(worldZone==='poolrooms'&&nearPoolExit()){
 setObj('\u00dcbergang nach Level 0: Dr\u00fccke E, um zur\u00fcckzukehren.');
}
else if(worldZone==='level0'&&parkedGolfKart&&!kartMode&&hyp(parkedGolfKart.x-player.x,parkedGolfKart.y-player.y)<1.65){
 setObj('Geparktes Golfkart: Dr\u00fccke E zum Einsteigen.');
}
else if(worldZone==='level0'&&nearPoolPortal()){
 setObj('\u00dcbergang zu Level 37 (Poolrooms): Dr\u00fccke E zum Betreten.');
}
else if(worldZone==='level0'&&nearLevel0Return()){
 setObj('R\u00fcckweg zur M.E.G.-Basis: Dr\u00fccke E, um die Schleuse zu nutzen.');
}
else if(ventToHide(target())){setObj('L\u00fcftungsklappe: Dr\u00fccke E, um dich vor den Entities zu verstecken.');}
else if(worldZone==='base'&&player.y<1.2&&player.x>9&&player.x<11){
 setObj('Nordtor nach Level 0: Dr\u00fccke E, um die Expedition zu starten.');
}
else updateObjectivePanel();
}
function updatePositionHud(){
updateArea();
const sector='SEKTOR '+String.fromCharCode(65+Math.min(17,Math.floor(player.x/4)))+'-'+(Math.floor(player.y/4)+1);
if(sector!==positionEl.textContent)positionEl.textContent=sector;
}
function injure(type){
 if(!INJURY_TYPES[type])return '';
 if(injuries.some(j=>j.type===type)||injuries.length>=3)return '';
 injuries.push({type});
 return ' Verletzung: '+INJURY_TYPES[type].label+'.';
}
function injurySpeed(){return injuries.reduce((f,j)=>f*INJURY_TYPES[j.type].speed,1)}

/* INTERAKTIVE MOEBEL: TV, KONSOLE, WERKBANK, FUNK, MESSUNG & LESEN */
function usePropAction(p){
 if(p.store){openStorage(p);return;}
 const a=p.act;
 if(a==='seat'){sitDown(p);return;}
 if(a==='terminal'){openTerminal(p);return;}
if(a==='library_desk'){
 const text=cmdText;
 if(text!==null&&text.trim()){
  libraryBookEntries.push({day:dayNumber(),text:text.trim().slice(0,400)});
  libraryBookEntries=libraryBookEntries.slice(-40);
  save();
  msg.textContent='Dein Eintrag wurde im Bibliotheksbuch gespeichert.';
  playSfx('pickup');
 }else if(text!==null){
  msg.textContent='Leere Eintr\u00e4ge werden nicht gespeichert.';
 }
 const lines=[
  'Dieses Buch liegt am Empfangspult. Hier k\u00f6nnen Besucher Hinweise, Gedanken und Entdeckungen f\u00fcr andere M.E.G.-Mitglieder hinterlassen.',
  ''
 ];
 if(!libraryBookEntries.length)lines.push('Noch keine Eintr\u00e4ge. Schreibe den ersten Eintrag am Pult!');
 else libraryBookEntries.slice(-12).forEach((e,i)=>
  lines.push('TAG '+e.day+' \u00b7 EINTRAG '+(libraryBookEntries.length-Math.min(12,libraryBookEntries.length)+i+1)+
   ': '+e.text));
 openReader('M.E.G. \u00b7 DAS GROSSE BIBLIOTHEKSBUCH',lines);return;
}
 if(a==='radio'){
  radioPlaying=!radioPlaying;radioNoteIndex=0;radioTimer=0;
  msg.textContent=radioPlaying?
   'Das Quartier-Radio spielt jetzt fr\u00f6hliche Country-Musik.':
   'Das Quartier-Radio ist ausgeschaltet.';
  playSfx('interact');save();return;
 }
if(a==='inspect_golfcart'){
 kartMode=!kartMode;
 if(kartMode)kartHeading=({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2})[face]||0;
 const recovered=kartMode&&!!parkedGolfKart;
 if(recovered)parkedGolfKart=null;
 msg.textContent=kartMode?
  p.name+': Du nimmst am Steuer Platz. '+(leonFollowing?'Leon steigt auf den Beifahrersitz.':
   'Der Beifahrersitz bleibt frei.')+(recovered?' Robert holt das in Level 0 geparkte Kart zur\u00fcck.':'')+
   ' Am Level-0-Rolltor kannst du jederzeit hinausfahren.':
  'Du steigst aus dem Golfkart aus.';
 if(!mState.garageKartInspected){mState.garageKartInspected=true;checkMissionProgress();}
 playSfx('interact');save();return;
}
 if(a==='nap'){startNap(p,60);return;}
 if(a==='nightstand'){
  openReader('NACHTTISCH \u00b7 ERINNERUNGSST\u00dcCKE',[
   'Ein gerahmtes Foto: Jonas und Leon vor dem Tor von Outpost Alpha. Leon sieht darauf j\u00fcnger aus \u2013 und erschrocken.',
   'Daneben eine zerknitterte Karte, auf der Leon in Jonas\u2019 Handschrift \u201eBasis \u2192 Leitstelle \u2192 Quartier\u201c nachgezeichnet hat. Seine erste Karte.',
   'Ein abgegriffenes Kartenspiel. Wer verliert, macht Fr\u00fchst\u00fcck.'
  ]);
  leonMemoryFlags.photoSeen=true;
  return;
 }
 if(a==='desk_jonas'){
  statsOpen=true;keys={};moving=false;
  msg.textContent='Auf deinem Schreibtisch liegt dein Einsatzprotokoll.';
  playSfx('menu');return;
 }
 if(a==='desk_leon'){
  const lines=[
   'Leons Schreibtisch: Kartenskizzen von Level 0, sauber beschriftet. In der Ecke steht klein: \u201eDanke, J.\u201c'
  ];
  if(leonMemoryFlags.mapTraining)
   lines.push('Eine neue Skizze: die Route, die ihr beim gemeinsamen Kartenlesen besprochen habt.');
  if(mState.visitedPoolrooms)
   lines.push('Ein Zettel mit t\u00fcrkisen Fliesen-Zeichnungen: \u201eLevel 37 \u2013 nicht allein hin!\u201c');
  lines.push('Auf dem Monitor l\u00e4uft ein Rennspiel im Pausenmen\u00fc. Bestzeit: L. vor J.');
  openReader('LEONS SCHREIBTISCH',lines);return;
 }
 if(a==='shelf_quarters'){
  openReader('B\u00dcCHERREGAL',[
   '\u201eHandbuch f\u00fcr Feldbeobachter, 3. Auflage\u201c \u2013 mit Markus\u2019 Randnotizen.',
   '\u201eKartografie f\u00fcr Einsteiger\u201c \u2013 Leons Exemplar, voller Lesezeichen.',
   'Ein Comic-Stapel. Die Ecken sind abgegriffen.'
  ]);
  return;
 }
 if(a==='tv_quarters'||a==='tv_common'){watchTv(p);return;}
 if(a==='xbox'){playConsole();return;}
 if(a==='workbench'){useWorkbench();return;}
 if(a==='tap'||a==='cooler'){drinkWater(a);return;}
 if(a==='meal'){serveMeal();return;}
 if(a==='bottle_machine'){pullDailyBottle();return;}
 if(a==='kitchen'){
  if(!takeDaily('tea',2)){
   msg.textContent='Der Wasserkocher ist noch hei\u00df. Sp\u00e4ter wieder.';
   playSfx('menu');return;
  }
  thirst=Math.min(100,thirst+15);fatigue=Math.max(0,fatigue-5);worldMinutes+=10;
  syncProfileUI();
  msg.textContent='Du kochst dir einen Tee an der K\u00fcchenzeile. Durst +15, M\u00fcdigkeit -5.';
  playSfx('interact');save();return;
 }
 if(a==='training'){
  if(dailyCount('training')){
   msg.textContent='F\u00fcr heute hast du genug trainiert. Morgen wieder.';
   playSfx('menu');return;
  }
  if(stamina<30){msg.textContent='Zu ersch\u00f6pft zum Trainieren. Ruh dich erst aus.';playSfx('menu');return;}
  takeDaily('training');stamina=Math.max(0,stamina-25);fatigue=Math.min(100,fatigue+6);
  hunger=Math.max(0,hunger-4);thirst=Math.max(0,thirst-5);worldMinutes+=30;
  fitness=Math.min(15,fitness+3);syncProfileUI();
  msg.textContent='Training an der Hantelbank (+30 Min.). Kondition '+fitness+
   '/15: Sprinten kostet dauerhaft weniger Ausdauer.';
  playSfx('interact');save();return;
 }
 msg.textContent=(p.name||'M\u00f6bel')+'.';
}
function watchTv(p){
 const news=[
  'M.E.G.-Nachrichten: Die Kantine meldet eine p\u00fcnktliche Tageslieferung.',
  'Wiederholung: \u201eKartografie im Labyrinth\u201c, eine Lehrsendung von Elena.',
  'M.E.G.-Nachrichten: Darwin bittet, defekte Terminals sofort zu melden.',
  'Ein alter Spielfilm. Niemand wei\u00df mehr, wer ihn ins Archiv gelegt hat.',
  'M.E.G.-Nachrichten: Trupp 37 meldet erneut verschobene Becken in Level 37.'
 ];
 const pick=news[(dayNumber()+Math.floor(worldMinutes/60))%news.length];
 worldMinutes+=20;
 const rested=takeDaily('tv');
 if(rested)fatigue=Math.max(0,fatigue-6);
 syncProfileUI();
 msg.textContent=(p.name||'Fernseher')+' (+20 Min.): '+pick+(rested?' M\u00fcdigkeit -6.':'');
 playSfx('menu');save();
}
function playConsole(){
 const leon=people.find(q=>q.id==='leon');
 const leonHere=leon&&hyp(leon.x-player.x,leon.y-player.y)<4.5;
 worldMinutes+=30;stats.gamesPlayed++;fatigue=Math.min(100,fatigue+2);
 let txt='Du spielst eine Runde auf der Xbox (+30 Min.).';
 if(leonHere){
  if(takeDaily('leonGame')){
   leonBond=Math.min(100,leonBond+3);
   txt+=' Leon greift zum zweiten Controller: \u201eRevanche!\u201c (Vertrauen +3)';
  }
  else txt+=' Leon: \u201eNoch eine? Okay, aber dann wirklich Schluss.\u201c';
  leonMemoryFlags.playedTogether=true;
  setBubble('Leon','Revanche!',4);
 }else txt+=' Allein macht es nur halb so viel Spa\u00df \u2013 abends zockt Leon meistens hier.';
 syncProfileUI();msg.textContent=txt;playSfx('pickup');save();
 return txt;
}
function useWorkbench(){
 if(!hasItem('werkzeugset')){
  msg.textContent='Werkbank: Ohne Werkzeugset kannst du hier nichts bauen. Darwin lagert eins im Materiallager.';
  playSfx('menu');return;
 }
 if(countItem('ersatzteile')<2){
  msg.textContent='Werkbank: F\u00fcr eine Batterie brauchst du 2 Ersatzteile (du hast '+countItem('ersatzteile')+').';
  playSfx('menu');return;
 }
 if(!canAddItem('ersatzbatterien')){
  msg.textContent='Werkbank: Kein Platz im Inventar f\u00fcr die neue Batterie.';
  playSfx('menu');return;
 }
 removeItem('ersatzteile',2);addItem('ersatzbatterien',1);worldMinutes+=15;stats.repairs++;
 msg.textContent='Werkbank (+15 Min.): Aus 2 Ersatzteilen hast du eine funktionierende Batterie gebaut.';
 playSfx('pickup');save();
}
function radioCall(){
 if(worldZone==='level0'){
  markusPing=20;
  const dx=markus.x-player.x,dy=markus.y-player.y,dist=Math.round(hyp(dx,dy));
  const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'Osten':'Westen'):(dy>0?'S\u00fcden':'Norden');
  const b=bacteria.active&&bacteria.state!=='defeated'?
   ' Achtung: Ich h\u00f6re die Bacteria irgendwo in der N\u00e4he.':'';
  return 'Funk an Markus: \u201eIch bin etwa '+dist+' Felder Richtung '+dir+
   ' von dir. Ich markiere mich auf deiner Karte.\u201c'+b;
 }
 if(worldZone==='poolrooms'){
  if(MISSIONS[activeMissionIdx]?.id==='m27_ch5_pool_signal'&&poolBoatMode)mState.chapter5BoatRadio=true;
  checkMissionProgress();
  return 'Funk an die Leitstelle: \u201eSignal schwach \u2026 Becken haben sich bisher '+poolShiftCount+
   '\u00d7 verschoben. Bleib in flachem Wasser, wenn deine Ausdauer sinkt.\u201c';
 }
 const unread=megMessages.filter(m=>!m.read).length;
 termOpen={name:'Funkger\u00e4t \u00b7 Nachrichten',tab:0,sel:0,detail:false};keys={};moving=false;
 return 'Du rufst die Nachrichten \u00fcber das Funkger\u00e4t ab ('+unread+' ungelesen).';
}
function waterMeasurement(){
 if(worldZone!=='poolrooms')
  return 'Wasser-Messger\u00e4t: Kein Wasser in der N\u00e4he. Die Messung funktioniert nur in den Poolrooms.';
 let deep=0,shallow=0;
 for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
  const d=getPoolDepthAt(player.x+dx,player.y+dy);
  if(d===2)deep++;else if(d===1)shallow++;
 }
 const here=getPoolDepthAt(player.x,player.y);
 const ent=poolEntity.active?Math.round(hyp(poolEntity.x-player.x,poolEntity.y-player.y)):null;
 const chlor=(0.4+((Math.floor(player.x)*7+Math.floor(player.y)*13)%9)/10).toFixed(1);
 return 'Messung: Hier '+(here===2?'tiefes':(here===1?'flaches':'kein'))+' Wasser \u00b7 Umgebung '+deep+
  ' tiefe / '+shallow+' flache Felder \u00b7 Chlor '+chlor+' mg/l \u00b7 '+(ent!==null?
  'Str\u00f6mung! Etwas bewegt sich '+ent+' Felder entfernt.':
  'keine ungew\u00f6hnliche Str\u00f6mung.');
}
let markusPing=0;
function updateMarkusPing(dt){markusPing=Math.max(0,markusPing-dt/1000);}
// Leseansicht: Umbruch nach Zeichenzahl statt Schriftbreite. So hat jeder Rechner dieselben Seiten,
// und das Blaettern bleibt Spielzustand ohne Zugriff auf die Zeichenflaeche.
const READER_CHARS=80,READER_LINES=17;
function wrapChars(text,max){
 const out=[];let line='';
 for(let word of String(text).split(' ')){
  while(word.length>max){if(line){out.push(line);line='';}out.push(word.slice(0,max));word=word.slice(max);}
  if(!line)line=word;else if(line.length+1+word.length<=max)line+=' '+word;else{out.push(line);line=word;}
 }
 out.push(line);
 return out;
}
function readerPagesFor(lines){
 const all=[];
 lines.forEach(t=>{wrapChars(t,READER_CHARS).forEach(l=>all.push(l));all.push('');});
 const pages=[];for(let i=0;i<all.length;i+=READER_LINES)pages.push(all.slice(i,i+READER_LINES));
 return pages.length?pages:[['']];
}
function openReader(title,lines){
 readerOpen={title,lines,page:0,pages:readerPagesFor(lines)};
 keys={};moving=false;walkT=0;playSfx('menu');
}
function journalLines(){
 const L=['Tag '+dayNumber()+' \u00b7 Rang '+rank+' \u00b7 Vertrauen Leon '+Math.round(leonBond)+'/100.'];
 L.push('Leon: Kennengelernt nach den Sch\u00fcssen vor Outpost Alpha. Ich habe ihm die Basis gezeigt und mit ihm Karten gelesen. Seitdem teilen wir das Quartier.');
 if(leonMemoryFlags.mapTraining)L.push('Kartenlesen mit Leon wiederholt. Er ist inzwischen schneller als ich.');
 if(leonMemoryFlags.playedTogether)
  L.push('Abends mit Leon auf der Xbox gezockt. Er gewinnt \u00f6fter, als ich zugebe.');
 if(mState.expStarted)L.push('Level 0 betreten: gelbe Tapeten, summendes Licht, Markus als Feldbeobachter.');
 if(mState.expReturned)L.push('Von der ersten Expedition zur\u00fcck. Leon hat am Nordtor gewartet.');
 if(mState.visitedPoolrooms)
  L.push('Level 37 \u2013 die Poolrooms. Die Becken verschieben sich, wenn man nicht hinsieht.');
 if(stats.enemiesDefeated>0)L.push('Markus hat die Bacteria '+stats.enemiesDefeated+
  '\u00d7 zur\u00fcckgeschlagen. Sie kommt trotzdem immer wieder.');
 if(hasItem('meg_dokument')||mState.foundMegDoc)L.push('M.E.G.-Dokument gesichert: Sektorenbericht 0-B von Trupp 4.');
 if(hasItem('alte_notiz')||collected.has('l0_note_1'))
  L.push('Alte Notiz gefunden: Gegen den Smiler hilft nur lautes Schreien.');
 if(collected.has('l0_relic_1'))L.push('Ein summender W\u00fcrfel aus Level 0. Dr. Weber will ihn untersuchen.');
 SIDE_QUESTS.forEach(q=>{const s=sideQuests[q.id];if(s&&s.done)L.push('Erledigt: '+q.title+'.');});
 if(injuries.length)L.push('Verletzungen: '+injuries.map(j=>INJURY_TYPES[j.type].label).join(', ')+
  '. Dr. Weber sollte sich das ansehen.');
 return L;
}

/* ITEM-DEFINITIONEN */
const ITEM_DEFS={
wasserflasche:{
 id:'wasserflasche',name:'Wasserflasche',
 desc:'Klare Feldflasche mit Trinkwasser. Stellt +35 Durst und +10 Ausdauer wieder her.',
 icon:'water',usable:true,cat:'drink',stack:5,
 info:'Standard-Feldflasche der M.E.G. F\u00fcllstand: voll. Wer genug trinkt, erm\u00fcdet langsamer.'
},
muesliriegel:{
 id:'muesliriegel',name:'M\u00fcsliriegel',
 desc:'Verpackter Energieriegel mit Hafer und N\u00fcssen. Stellt +35 Hunger und +10 Ausdauer wieder her.',
 icon:'bar',usable:true,cat:'food',stack:5,
 info:'Haltbar, leicht und nahrhaft. Leon mag die mit Schokolade am liebsten.'
},
konservenmahlzeit:{
 id:'konservenmahlzeit',name:'Konservenmahlzeit',
 desc:'Eine vollst\u00e4ndige M.E.G.-Feldration. Stellt +48 Hunger und +6 Ausdauer wieder her.',
 icon:'bar',usable:true,cat:'food',stack:4,
 info:'Eintopf aus der Feldk\u00fcche, in der Dose haltbar gemacht.'
},
apfel:{
 id:'apfel',name:'Apfel',
 desc:'Frisches Obst aus der heutigen Lieferung. Stellt +22 Hunger und +4 Durst wieder her.',
 icon:'bar',usable:true,cat:'food',stack:5,
 info:'Frisch aus der Tageslieferung der Kantine.'
},
isotonisches_getraenk:{
 id:'isotonisches_getraenk',name:'Isotonisches Getr\u00e4nk',
 desc:'Eine Flasche Elektrolytgetr\u00e4nk. Stellt +38 Durst und +14 Ausdauer wieder her und senkt die M\u00fcdigkeit leicht.',
 icon:'water',usable:true,cat:'drink',stack:5,
 info:'Elektrolyte f\u00fcr lange M\u00e4rsche. Vertreibt leichte M\u00fcdigkeit (-8).'
},
verbandspaeckchen:{
 id:'verbandspaeckchen',name:'Verbandrolle',
 desc:'Aufgerolltes Verbandsmaterial der Sanit\u00e4t. Stellt +35 Gesundheit wieder her und versorgt eine leichte Verletzung.',
 icon:'medkit',usable:true,cat:'med',stack:5,
 info:'Steril verpackt. Versorgt Prellungen und Kratzwunden.'
},
taschenlampe:{
 id:'taschenlampe',name:'Taschenlampe',
 desc:'Dunkle Einsatzlampe mit hellem Lichtkegel. Erweitert Fog-of-War und Sicht in Level 0. Verbraucht in Level 0 und den Poolrooms langsam Batterie.',
 icon:'torch',usable:true,cat:'gear',slot:'accessory',
 info:'Benutzen zeigt den Ladestand. Am Gurt (Zubeh\u00f6r) befestigt leuchtet sie weiter (+2 Sicht).'
},
ersatzbatterien:{
 id:'ersatzbatterien',name:'Batterien',
 desc:'Zwei einzelne Rundzellen-Batterien f\u00fcr Funk- und Lampenger\u00e4te. Benutzen l\u00e4dt die Taschenlampe voll auf.',
 icon:'battery',usable:true,cat:'material',stack:6,
 info:'Rundzellen f\u00fcr Lampe und Funk. Werden nur verbraucht, wenn die Lampe Strom braucht.'
},
schluesselkarte:{
 id:'schluesselkarte',name:'Schl\u00fcsselkarte',
 desc:'Blau-goldene Zutrittskarte f\u00fcr gesicherte M.E.G.-Bereiche. \u00d6ffnet den gesicherten Ausr\u00fcstungsspind.',
 icon:'keycard',usable:false,cat:'tool',
 info:'Freigabe Stufe 2. Gilt f\u00fcr den gesicherten Spind in der Ausr\u00fcstungskammer.'
},
notizbuch:{
 id:'notizbuch',name:'Notizbuch',
 desc:'Gebundenes Feldnotizbuch f\u00fcr Protokolle, Karten und Skizzen. Benutzen \u00f6ffnet deine Feldnotizen.',
 icon:'notebook',usable:true,cat:'doc',
 info:'Hier h\u00e4lt Jonas Entdeckungen, Erinnerungen und Funde fest.'
},
funkgeraet:{
 id:'funkgeraet',name:'Funkger\u00e4t',
 desc:'Tragbares M.E.G.-Handfunkger\u00e4t mit Antenne f\u00fcr Kurzstreckenkan\u00e4le. Benutzen sendet einen Funkspruch an die Leitstelle.',
 icon:'radio',usable:true,cat:'gear',slot:'accessory',
 info:'Kanal 3. In Level 0 meldet Markus seine Position. Am Gurt (Zubeh\u00f6r) warnt es automatisch vor Bewegungen.'
},
betaeubungspfeil:{
 id:'betaeubungspfeil',name:'Bet\u00e4ubungspfeil',
 desc:'Spezialpfeil mit Beruhigungsmittel \u2014 auch Markus f\u00fchrt einen Notvorrat mit. Kann Markus \u00fcbergeben werden.',
 icon:'dart',usable:false,cat:'tool',stack:5,
 info:'Nur f\u00fcr die Notfallpistole von Markus geeignet. Sprich in Level 0 mit ihm, um den Pfeil zu \u00fcbergeben.'
},
meg_dokument:{
 id:'meg_dokument',name:'M.E.G.-Dokument',
 desc:'Aktenmappe mit Sektorenbericht eines fr\u00fcheren Erkundungstrupps.',
 icon:'doc',usable:true,cat:'doc',
 info:'SEKTORENBERICHT 0-B: \u201eTrupp 4 meldet wechselnde Korridorl\u00e4ngen. Leuchtstoffr\u00f6hren summen im selben Takt. R\u00fcckweg \u00fcber die S\u00fcdost-Schleuse markiert.\u201c'
},
alte_notiz:{
 id:'alte_notiz',name:'Alte Notiz',
 desc:'Vergilbte Notiz: \u201eSchreie mit H in dunklen Zonen gegen den Smiler.\u201c',
 icon:'note',usable:true,cat:'doc',
 info:'Die Handschrift ist zittrig: \u201eEr grinst nur, solange du schweigst. Schrei. Schrei laut.\u201c'
},
unbekanntes_relikt:{
 id:'unbekanntes_relikt',name:'Unbekanntes Fundst\u00fcck',
 desc:'Ein r\u00e4tselhafter W\u00fcrfel aus den tieferen Korridoren von Level 0.',
 icon:'relic',usable:false,cat:'find',
 info:'Der W\u00fcrfel ist warm und summt leise, wenn man ihn ans Ohr h\u00e4lt.'
},
pool_kachelprobe:{
 id:'pool_kachelprobe',name:'Fliesenprobe (Level 37)',
 desc:'Glatte t\u00fcrkis-wei\u00dfe Keramikprobe aus den Poolrooms mit seltsamer Feuchtigkeit.',
 icon:'tile_sample',usable:false,cat:'find',
 info:'Die Fliese bleibt feucht, egal wie lange sie trocknet.'
},
chlormesser:{
 id:'chlormesser',name:'Wasser-Messger\u00e4t',
 desc:'Kompaktes Messger\u00e4t zur Analyse der Wasserqualit\u00e4t in den Poolrooms. Benutzen startet eine Messung.',
 icon:'meter',usable:true,cat:'tool',
 info:'Misst Wassertiefe, Chlorwert und Str\u00f6mungen in der N\u00e4he.'
},
karte_level0:{
 id:'karte_level0',name:'Sektorkarte Level 0',
 desc:'Von Sara gezeichnete Karte. Benutzen tr\u00e4gt die kartierten Korridore von Level 0 in deine Erkundungskarte ein.',
 icon:'map',usable:true,cat:'doc',
 info:'Saras Handschrift, sauber und genau. Am Rand: \u201eF\u00fcr Jonas \u2013 nicht verlieren!\u201c'
},
werkzeugset:{
 id:'werkzeugset',name:'Werkzeugset',
 desc:'Schraubendreher, Zange und Messger\u00e4t in einer Tasche. Wird f\u00fcr Reparaturen an der Werkbank und an Terminals gebraucht.',
 icon:'tools',usable:false,cat:'tool',
 info:'Darwins Ersatz-Werkzeug. Wird bei Reparaturen nicht verbraucht.'
},
ersatzteile:{
 id:'ersatzteile',name:'Ersatzteile',
 desc:'Kabel, Sicherungen und Kleinteile. Werden bei Reparaturen und an der Werkbank verbraucht.',
 icon:'parts',usable:false,cat:'material',stack:8,
 info:'An der Werkbank werden aus 2 Ersatzteilen neue Batterien.'
},
schmerzmittel:{
 id:'schmerzmittel',name:'Schmerzmittel',
 desc:'Tabletten aus der Medizinstation. Stellt +15 Gesundheit wieder her und senkt die M\u00fcdigkeit um 10.',
 icon:'pills',usable:true,cat:'med',stack:5,
 info:'Nicht mehr als zwei am Tag, sagt Dr. Weber.'
},
erste_hilfe_set:{
 id:'erste_hilfe_set',name:'Erste-Hilfe-Set',
 desc:'Vollst\u00e4ndiges Sanit\u00e4tsset. Stellt +60 Gesundheit wieder her und versorgt alle Verletzungen.',
 icon:'firstaid',usable:true,cat:'med',stack:3,
 info:'Enth\u00e4lt Kompressen, Schienen und Desinfektion.'
},
uniform:{
 id:'uniform',name:'M.E.G.-Uniform',
 desc:'Robuste Einsatzuniform. Ausger\u00fcstet (K\u00f6rper): -20 % Schaden durch Angriffe und St\u00fcrze.',
 icon:'uniform',usable:false,cat:'gear',slot:'body',
 info:'Verst\u00e4rkte N\u00e4hte an Knien und Ellbogen. Das M.E.G.-Abzeichen sitzt auf der Brust.'
},
schutzmaske:{
 id:'schutzmaske',name:'Schutzmaske',
 desc:'Filtermaske. Ausger\u00fcstet (Kopf): halbiert den Schaden durch den Smiler und den Ausdauerverlust durch den Str\u00f6mungsschatten.',
 icon:'mask',usable:false,cat:'gear',slot:'head',
 info:'Wer nicht sieht, was er einatmet, sollte sie tragen.'
},
schutzbrille:{
 id:'schutzbrille',name:'Schutzbrille',
 desc:'Get\u00f6nte Schutzbrille. Ausger\u00fcstet (Kopf): +1 Sicht und Pitfalls werden schon aus der N\u00e4he sichtbar markiert.',
 icon:'goggles',usable:false,cat:'gear',slot:'head',
 info:'Filtert das Flackern der Leuchtstoffr\u00f6hren.'
},
rucksack:{
 id:'rucksack',name:'Rucksack',
 desc:'Einsatzrucksack. Ausger\u00fcstet (R\u00fccken): +4 Inventarpl\u00e4tze.',
 icon:'backpack',usable:false,cat:'gear',slot:'back',
 info:'Leon hat innen einen Zettel festgen\u00e4ht: \u201eWasser zuerst.\u201c'
},
handschuhe:{
 id:'handschuhe',name:'Handschuhe',
 desc:'Griffige Einsatzhandschuhe. Ausger\u00fcstet (H\u00e4nde): halbiert den Schaden bei Pitfall-St\u00fcrzen.',
 icon:'gloves',usable:false,cat:'gear',slot:'hands',
 info:'Abgegriffen, aber sie halten.'
},
archivseite:{
 id:'archivseite',name:'Archivseite',
 desc:'Lose Seite aus dem ausgefallenen Archiv in Level 0. Hayes sammelt diese Seiten.',
 icon:'doc',usable:true,cat:'doc',stack:3,
 info:'\u201e... Outpost 07 meldete zuletzt ein Summen, das aus den W\u00e4nden kam ...\u201c'
},
feldtagebuch:{
 id:'feldtagebuch',name:'Feldtagebuch (Trupp 37)',
 desc:'Durchn\u00e4sstes Tagebuch eines Poolrooms-Trupps.',
 icon:'notebook',usable:true,cat:'doc',
 info:'\u201eTag 3. Das Becken, an dem wir geschlafen haben, ist weg. Nicht leer \u2013 weg. Die Fliesen sind trocken, wo gestern Wasser war.\u201c'
}
};
const MAX_INV=16;
const ITEM_CATS={
 med:'Medizin',drink:'Getr\u00e4nk',food:'Nahrung',gear:'Ausr\u00fcstung',
 tool:'Werkzeug',material:'Material',doc:'Dokument',find:'Fundst\u00fcck'
};
const CAT_ORDER=Object.keys(ITEM_CATS);
const EQUIP_SLOTS=[
 {id:'head',name:'Kopf'},
 {id:'body',name:'K\u00f6rper'},
 {id:'back',name:'R\u00fccken'},
 {id:'hands',name:'H\u00e4nde'},
 {id:'accessory',name:'Zubeh\u00f6r'}
];

const WORLD_PICKUPS=[
// Basis
{uid:'med_kit_1',itemId:'verbandspaeckchen',x:32.5,y:11.5,zone:'base'},
{uid:'med_kit_2',itemId:'verbandspaeckchen',x:37.5,y:11.5,zone:'base'},
{uid:'med_water_1',itemId:'wasserflasche',x:34.5,y:12.5,zone:'base'},
{uid:'kan_bar_1',itemId:'muesliriegel',x:35.5,y:2.5,zone:'base'},
{uid:'kan_bar_2',itemId:'muesliriegel',x:41.5,y:2.5,zone:'base'},
{uid:'kan_water_1',itemId:'wasserflasche',x:37.5,y:2.5,zone:'base'},
{uid:'trn_water_1',itemId:'wasserflasche',x:33.5,y:18.5,zone:'base'},
{uid:'trn_water_2',itemId:'wasserflasche',x:45.5,y:20.5,zone:'base'},
{uid:'trn_bar_1',itemId:'muesliriegel',x:42.5,y:18.5,zone:'base'},
{uid:'lag_bat_1',itemId:'ersatzbatterien',x:44.5,y:3.5,zone:'base'},
{uid:'lag_bat_2',itemId:'ersatzbatterien',x:45.5,y:2.5,zone:'base'},
{uid:'lag_water_1',itemId:'wasserflasche',x:45.5,y:4.5,zone:'base'},
{uid:'aus_torch_1',itemId:'taschenlampe',x:27.5,y:19.5,zone:'base'},
{uid:'aus_bat_1',itemId:'ersatzbatterien',x:29.5,y:19.5,zone:'base'},
{uid:'aus_key_1',itemId:'schluesselkarte',x:28.5,y:22.5,zone:'base'},
{uid:'aus_dart_1',itemId:'betaeubungspfeil',x:27.5,y:22.5,zone:'base'},
{uid:'fnk_note_1',itemId:'notizbuch',x:4.5,y:11.5,zone:'base'},
{uid:'fnk_radio_1',itemId:'funkgeraet',x:8.5,y:11.5,zone:'base'},
// Level 0
{uid:'l0_doc_1',itemId:'meg_dokument',x:32.0,y:9.0,zone:'level0'},
{uid:'l0_note_1',itemId:'alte_notiz',x:6.5,y:30.5,zone:'level0'},
{uid:'l0_bat_1',itemId:'ersatzbatterien',x:28.5,y:4.5,zone:'level0'},
{uid:'l0_sup_1',itemId:'wasserflasche',x:43.0,y:15.5,zone:'level0'},
{uid:'l0_relic_1',itemId:'unbekanntes_relikt',x:53.5,y:23.0,zone:'level0'},
{uid:'l0_archiv_1',itemId:'archivseite',x:42.5,y:28.5,zone:'level0'},
{uid:'l0_archiv_2',itemId:'archivseite',x:46.5,y:31.5,zone:'level0'},
{uid:'l0_archiv_3',itemId:'archivseite',x:55.5,y:24.5,zone:'level0'},
{uid:'pool_diary_1',itemId:'feldtagebuch',x:46.5,y:8.5,zone:'poolrooms'},
// Level 37: Poolrooms
{uid:'pool_tile_1',itemId:'pool_kachelprobe',x:17.5,y:7.5,zone:'poolrooms'},
{uid:'pool_meter_1',itemId:'chlormesser',x:47.5,y:6.5,zone:'poolrooms'},
{uid:'pool_water_1',itemId:'wasserflasche',x:33.5,y:8.5,zone:'poolrooms'},
{uid:'pool_bar_1',itemId:'muesliriegel',x:24.5,y:31.0,zone:'poolrooms'},
// Seltene M.E.G.-Notrationen in tieferen Bereichen
{uid:'ration_l0_a',itemId:'konservenmahlzeit',count:2,crate:true,x:37.5,y:20.5,zone:'level0'},
{uid:'ration_l0_b',itemId:'muesliriegel',count:2,crate:true,x:47.5,y:27.5,zone:'level0'},
{uid:'ration_pool_a',itemId:'konservenmahlzeit',count:2,crate:true,x:18.5,y:16.5,zone:'poolrooms'},
{uid:'ration_fun_a',itemId:'muesliriegel',count:2,crate:true,x:25.5,y:20.5,zone:'fun'}
];

WORLD_PICKUPS.filter(p=>p.zone==='base').forEach(p=>snapPoint(p,p.uid));

/* ZUSTAND: INVENTAR, HOTBAR, LAGER, AUSRUESTUNG & KANTINE */
let canteenDay=1;
let canteenStock={};
let roomRationDay=1,roomRationPending=0,roomWaterPending=0;
let inventory=['taschenlampe','funkgeraet'],collected=new Set();
let hotbar=['taschenlampe','wasserflasche',null]; // Schnellzugriff: Plaetze 1-3
let hotbarSel=0;
let invSlots=[];
let equipment={head:null,body:null,back:null,hands:null,accessory:null};
let droppedItems=[];
let storageContents={};
let torchCharge=100;
let dailyFlags={};
let libraryBookEntries=[];
let robertOilChangeEventTimer=0;

const STORAGE_DEFS=[
 {
  id:'spind_quartier',name:'Pers\u00f6nlicher Spind',room:'Quartier Jonas & Leon',cap:10,
  start:[['uniform',1],['rucksack',1],['muesliriegel',2]]
 },
 {
  id:'lager_gemein',name:'Gemeinschaftslager',room:'Lager',cap:16,
  start:[['wasserflasche',2],['isotonisches_getraenk',1],['ersatzbatterien',1]]
 },
 {
  id:'kantine_vorrat',name:'Vorratslager der Kantine',room:'Kantine',cap:12,
  start:[['konservenmahlzeit',2],['apfel',2]]
 },
 {
  id:'med_lager',name:'Medizinischer Lagerraum',room:'Medizinstation',cap:12,
  start:[['verbandspaeckchen',2],['schmerzmittel',2],['erste_hilfe_set',1]]
 },
 {id:'material_lager',name:'Materiallager',room:'Werkstatt',cap:12,start:[['werkzeugset',1],['ersatzteile',3]]},
 {
  id:'ausr_spind',name:'Gesicherter Ausr\u00fcstungsspind',room:'Ausr\u00fcstungskammer',cap:10,lock:'schluesselkarte',
  start:[['schutzmaske',1],['schutzbrille',1],['handschuhe',1],['betaeubungspfeil',1]]
 },
 {
  id:'kiste_schleuse',name:'Kleine Lagerkiste',room:'Nordtor-Schleuse',cap:6,
  start:[['wasserflasche',1],['ersatzbatterien',1]]
 },
 {id:'kiste_funk',name:'Kleine Lagerkiste',room:'Funkraum',cap:6,start:[['ersatzteile',1]]},
 // Muelleimer (trash): was am Vortag hineinkam, ist beim naechsten Oeffnen geleert.
 {id:'muell_c4',name:'M\u00fclleimer',room:'S\u00fcdkorridor',cap:6,start:[],trash:true},
 {id:'muell_kantine',name:'M\u00fclleimer',room:'Flur vor der Kantine',cap:6,start:[],trash:true}
];

function dropItem(itemId,n,x,y,zone){droppedItems.push({itemId,n,x,y,zone});}
function stackLimit(id){const d=ITEM_DEFS[id];return d&&d.stack?d.stack:1}
function invCapacity(){return MAX_INV+(equipment.back==='rucksack'?4:0)}
function isEquipped(id){return Object.values(equipment).includes(id)}
function equipEffect(){
 return {
  dmg:equipment.body==='uniform'?0.8:1,
  smiler:equipment.head==='schutzmaske'?0.5:1,
  current:equipment.head==='schutzmaske'?0.5:1,
  pit:equipment.hands==='handschuhe'?0.5:1,
  sight:(equipment.head==='schutzbrille'?1:0)+(equipment.accessory==='taschenlampe'?2:0),
  radioWarn:equipment.accessory==='funkgeraet'
 };
}
function rebuildInventory(){
 const flat=[];
 invSlots.forEach(s=>{if(s)for(let i=0;i<s.n;i++)flat.push(s.id)});
 inventory=flat;
}
function addToSlots(slots,id,n){
 let left=n;const lim=stackLimit(id);
 for(const s of slots){if(left<=0)break;if(s&&s.id===id&&s.n<lim){const t=Math.min(lim-s.n,left);s.n+=t;left-=t;}}
 for(let i=0;i<slots.length&&left>0;i++){if(!slots[i]){const t=Math.min(lim,left);slots[i]={id,n:t};left-=t;}}
 return left;
}
function roomForItem(slots,id){
 const lim=stackLimit(id);let room=0;
 for(const s of slots){if(!s)room+=lim;else if(s.id===id)room+=lim-s.n;}
 return room;
}
function slotsFromList(list,cap){
 const out=Array(cap).fill(null);
 for(const e of list){
  const id=Array.isArray(e)?e[0]:(e&&typeof e==='object'?e.id:e);
  const n=Array.isArray(e)?e[1]:(e&&typeof e==='object'?e.n:1);
  if(ITEM_DEFS[id]&&Number.isFinite(n)&&n>0)addToSlots(out,id,Math.floor(n));
 }
 return out;
}
function sanitizeSlots(arr,cap){
 const out=Array(cap).fill(null),extra=[];
 (Array.isArray(arr)?arr:[]).forEach((s,i)=>{
  if(!s||!ITEM_DEFS[s.id]||!Number.isFinite(s.n)||s.n<1)return;
  const n=Math.min(Math.floor(s.n),stackLimit(s.id));
  if(i<cap&&!out[i])out[i]={id:s.id,n};else extra.push([s.id,n]);
  if(Math.floor(s.n)>n)extra.push([s.id,Math.floor(s.n)-n]);
 });
 const lost=[];
 extra.forEach(([id,n])=>{const left=addToSlots(out,id,n);if(left>0)lost.push([id,left]);});
 return {slots:out,lost};
}
function canAddItem(id,n=1){return !!ITEM_DEFS[id]&&roomForItem(invSlots,id)>=n}
function addItem(id,n=1){
 if(!ITEM_DEFS[id])return 0;
 const left=addToSlots(invSlots,id,n);
 rebuildInventory();
 return n-left;
}
function removeItem(id,n=1){
 let left=n;
 for(let i=invSlots.length-1;i>=0&&left>0;i--){
  const s=invSlots[i];
  if(s&&s.id===id){const t=Math.min(s.n,left);s.n-=t;left-=t;if(s.n<=0)invSlots[i]=null;}
 }
 rebuildInventory();
 return n-left;
}
function usedSlots(){return invSlots.filter(Boolean).length}
function hasItem(id){return inventory.includes(id)||isEquipped(id)}
function countItem(id){return inventory.filter(x=>x===id).length}
invSlots=slotsFromList(inventory,MAX_INV);
rebuildInventory();

function defaultStorageContents(){
 const out={};
 STORAGE_DEFS.forEach(d=>{out[d.id]=slotsFromList(d.start,d.cap);});
 return out;
}
storageContents=defaultStorageContents();
function dayNumber(){return Math.floor(worldMinutes/1440)+1}
function dailyCount(key){const v=dailyFlags[key]||0;return Math.floor(v/10)===dayNumber()?v%10:0}
function takeDaily(key,max=1){
 const c=dailyCount(key);
 if(c>=max)return false;
 dailyFlags[key]=dayNumber()*10+c+1;return true;
}

/* KANTINE & ZIMMERRATIONEN */
let canteenOpen=false;
function restockCanteen(day){
 const d=Math.max(1,Math.floor(day||1));
 const rng=createRng((worldSeed+d*7919+0x4d4547)>>>0);
 // Keine Wasserflaschen an der Essensausgabe: die gibt es am Wasserautomaten und in den Lagern.
 canteenStock={};
 ['muesliriegel','konservenmahlzeit','apfel','isotonisches_getraenk'].forEach(id=>{
  canteenStock[id]=2+Math.floor(rng()*3);
 });
 canteenDay=d;
}
function ensureRoomRations(){
 const day=dayNumber();
 const oldDay=roomRationDay,oldPending=roomRationPending,oldWaterPending=roomWaterPending;
 if(day>roomRationDay){
  const elapsedDays=day-roomRationDay;
  // Nicht abgeholte Lieferungen verfallen; offen bleibt hoechstens eine Tagesration.
  roomRationPending=Math.min(3,roomRationPending+elapsedDays*3);
  roomWaterPending=Math.min(2,roomWaterPending+elapsedDays*2);
  roomRationDay=day;
 }
 if(storageContents.spind_quartier){
  let deliveredBars=0,deliveredWater=0;
  if(roomRationPending>0){
   const before=roomRationPending;
   roomRationPending=addToSlots(storageContents.spind_quartier,'muesliriegel',roomRationPending);
   deliveredBars=before-roomRationPending;
  }
  if(roomWaterPending>0){
   const before=roomWaterPending;
   roomWaterPending=addToSlots(storageContents.spind_quartier,'wasserflasche',roomWaterPending);
   deliveredWater=before-roomWaterPending;
  }
  if(deliveredBars>0||deliveredWater>0){
   const parts=[];
   if(deliveredBars>0)parts.push(deliveredBars+' M\u00fcsliriegel');
   if(deliveredWater>0)parts.push(deliveredWater+' Wasserflaschen');
   msg.textContent='QUARTIER: '+parts.join(' und ')+
    ' wurden in euren gemeinsamen Spind gelegt.'+((roomRationPending>0||roomWaterPending>0)?
    ' Im Spind ist gerade nicht genug Platz; der Rest wird nachgeliefert.':'');
  }
 }
 if(day!==oldDay||roomRationPending!==oldPending||roomWaterPending!==oldWaterPending)save();
}
function ensureCanteenRestock(){
 ensureRoomRations();
 const day=Math.floor(worldMinutes/1440)+1;
 if(day>canteenDay){
  restockCanteen(day);
  msg.textContent='KANTINE: Die Tageslieferung f\u00fcr Tag '+String(day).padStart(2,'0')+
   ' ist eingetroffen. Das Angebot wurde erneuert.';
  save();return true;
 }
 return false;
}
function openCanteen(){
 ensureCanteenRestock();renderCanteen();
 canteenOpen=true;canteenModal.classList.remove('hidden');
 keys={};moving=false;
}
function closeCanteen(){canteenOpen=false;canteenModal.classList.add('hidden');}

/* WARME MAHLZEITEN & TRINKWASSER IN DER BASIS */
const MEALS=[
 {key:'breakfast',name:'Fr\u00fchst\u00fcck',from:6,to:10},
 {key:'lunch',name:'Mittagessen',from:11,to:14},
 {key:'dinner',name:'Abendessen',from:17,to:21}
];
function currentMeal(){const h=Math.floor(worldMinutes%1440/60);return MEALS.find(m=>h>=m.from&&h<m.to)||null}
function mealReady(){const m=currentMeal();return m&&!dailyCount('meal_'+m.key)?m:null}
function serveMeal(){
 const m=currentMeal();
 if(mealTray){
  const restocked=ensureCanteenRestock();
  openCanteen();
  if(!restocked)
   msg.textContent='Dein Tablett steht bereit: Setz dich an einen Tisch (E), um zu essen. Das Kantinenangebot ist offen.';
  return;
 }
 if(!m||dailyCount('meal_'+m.key)||hunger>=90){
  const restocked=ensureCanteenRestock();
  openCanteen();
  if(!restocked)msg.textContent='Essensausgabe: '+(!m?
   'Warmes Essen gibt es 6-10 Uhr (Fr\u00fchst\u00fcck), 11-14 Uhr (Mittagessen) und 17-21 Uhr (Abendessen).':
   (hunger>=90?'Du bist noch satt.':'Dein '+m.name+' hattest du heute schon.'))+' Das Kantinenangebot ist offen.';
  return;
 }
 takeDaily('meal_'+m.key);mealTray=m.key;
 msg.textContent='Du nimmst dein '+m.name+' auf einem Tablett. Setz dich an einen Tisch (E), um zu essen.';
 playSfx('pickup');save();
}

/* SITZEN & ESSEN IN DER KANTINE */
// Das warme Essen wirkt erst, wenn Jonas sich damit hinsetzt und aufgegessen hat.
let seat=null,eatT=0,mealTray='';
const EAT_MS=4000;
function sitDown(p){
 let best=null,bd=99;
 for(const s of SEATS){
  if(s.prop!==p||people.some(q=>hyp(q.x-s.x,q.y-s.y)<0.5))continue;
  const d=hyp(s.x-player.x,s.y-player.y);
  if(d<bd){bd=d;best=s;}
 }
 if(!best){msg.textContent='Hier ist gerade kein Platz frei.';playSfx('menu');return;}
 seat={x:best.x,y:best.y,dir:best.dir};player={x:best.x,y:best.y};face=best.dir;keys={};moving=false;walkT=0;
 const m=MEALS.find(q=>q.key===mealTray);
 if(m){eatT=EAT_MS;msg.textContent='Jonas setzt sich und isst sein '+m.name+'\u2026';}
 else msg.textContent='Jonas setzt sich. E oder eine Laufrichtung: aufstehen.';
 playSfx('interact');
}
function standUp(){
 if(!seat)return;
 seat=null;
 if(eatT>0){eatT=0;msg.textContent='Jonas steht auf. Das Essen bleibt auf dem Tablett.';}
}
function updateEating(dt){
 if(!seat||eatT<=0)return;
 eatT-=dt;if(eatT>0)return;
 eatT=0;const m=MEALS.find(q=>q.key===mealTray);mealTray='';
 hunger=Math.min(100,hunger+45);thirst=Math.min(100,thirst+5);stamina=Math.min(100,stamina+8);worldMinutes+=15;
 syncProfileUI();
 msg.textContent='Du hast dein warmes '+(m?m.name:'Essen')+' gegessen. Hunger +45, Durst +5, Ausdauer +8.';
 playSfx('interact');save();
}
function drinkWater(a){
 // Waschbecken und Wasserspender kosten nichts: sie fuellen immer bis 100 auf, nur Flaschen sparen wir.
 if(thirst>=100){msg.textContent='Du hast gerade keinen Durst.';playSfx('menu');return;}
 if(drinkCooldown>0){
  msg.textContent='Langsam trinken! Der n\u00e4chste Schluck geht in '+Math.ceil(drinkCooldown)+' s.';
  playSfx('menu');return;
 }
 const gain=Math.min(a==='tap'?10:5,100-thirst);
 thirst=Math.min(100,thirst+gain);drinkCooldown=5;worldMinutes+=2;
 syncProfileUI();
 msg.textContent=(a==='tap'?
  'Du trinkst kaltes Leitungswasser am Waschbecken.':
  'Du f\u00fcllst einen Becher am Wasserspender und trinkst.')+' Durst +'+Math.max(1,Math.round(gain))+'.';
 playSfx('interact');save();
}
function pullDailyBottle(){
 if(dailyCount('bottle_machine')){
  msg.textContent='Wasserautomat: Deine Gratisflasche f\u00fcr heute hast du schon. Morgen gibt es die n\u00e4chste.';
  playSfx('menu');return;
 }
 if(!canAddItem('wasserflasche')){msg.textContent='Dein Inventar ist voll. Lege erst etwas ab.';playSfx('menu');return;}
 takeDaily('bottle_machine');addItem('wasserflasche');mState.gotWater=true;
 msg.textContent='Wasserautomat: Klack! Eine Wasserflasche f\u00e4llt ins Ausgabefach. Eine Gratisflasche pro Tag.';
 playSfx('pickup');save();
}
function takeCanteenItem(id){
 if(!canteenStock[id])return;
 if(!canAddItem(id)){msg.textContent='Dein Inventar ist voll. Lege erst etwas ab.';return;}
 canteenStock[id]--;addItem(id);
 if(id==='muesliriegel')mState.gotBar=true;
 if(id==='wasserflasche')mState.gotWater=true;
 msg.textContent='Kantine: '+ITEM_DEFS[id].name+' eingepackt. Guten Appetit!';
 playSfx('pickup');checkMissionProgress();renderCanteen();save();
}

/* AUFSAMMELN: GEGENSTAENDE IN DER WELT */
// Feste Fundorte in erzeugten Karten koennen je Seed in einer Wand liegen: dann auf das naechste freie Feld.
let pickupSpotCache={rows:null,spots:{}};
function placedPickup(p){
if(p.zone==='base')return p;
const g=getActiveGrid(p.zone);
if(pickupSpotCache.rows!==g.rows)pickupSpotCache={rows:g.rows,spots:{}};
let q=pickupSpotCache.spots[p.uid];
if(!q){
 q=p;
 if(isTileBlocked(Math.floor(p.x),Math.floor(p.y),p.zone)){
  const f=freeSpotNear(p.x,p.y,p.zone);
  if(f)q={...p,x:f.x,y:f.y};
 }
 pickupSpotCache.spots[p.uid]=q;
}
return q;
}
function activePickups(){
return WORLD_PICKUPS.filter(p=>p.zone===worldZone&&!collected.has(p.uid)).map(placedPickup)
 .concat(droppedItems.filter(d=>d.zone===worldZone));
}
function nearestPickup(){
const list=activePickups();
let best=null,bd=1.35;
for(const p of list){
const dist=hyp(p.x-player.x,p.y-player.y);
if(dist<bd){bd=dist;best=p;}
}
return best?{pickup:best,dist:bd}:null;
}

function collectPickup(p){
if(droppedItems.includes(p)){
 const d=p;
 const room=roomForItem(invSlots,d.itemId);
 if(room<=0){
  msg.textContent='Inventar voll ('+usedSlots()+'/'+invCapacity()+
   ' Pl\u00e4tze). Lege zuerst etwas ab oder nutze ein Lager.';
  return;
 }
 const take=Math.min(room,d.n);
 addItem(d.itemId,take);d.n-=take;
 if(d.n<=0)droppedItems=droppedItems.filter(q=>q!==d);
 msg.textContent='Aufgehoben: '+ITEM_DEFS[d.itemId].name+(take>1?' \u00d7'+take:'')+(d.n>0?
  ' ('+d.n+' bleiben liegen, kein Platz)':'')+'.';
 playSfx('pickup');checkMissionProgress();save();
 return;
}
if(collected.has(p.uid))return;
const take=Math.max(1,Math.floor(p.count||1));
if(roomForItem(invSlots,p.itemId)<take){
msg.textContent='Inventar voll ('+usedSlots()+'/'+invCapacity()+
 ' Pl\u00e4tze). Lege zuerst etwas ab oder nutze ein Lager.';
return;
}
collected.add(p.uid);
addItem(p.itemId,take);
stats.itemsFound+=take;
if(p.itemId==='verbandspaeckchen')mState.gotMedkit=true;
if(p.itemId==='wasserflasche')mState.gotWater=true;
if(p.itemId==='muesliriegel')mState.gotBar=true;
if(p.itemId==='meg_dokument')mState.foundMegDoc=true;
if(expStats.active)expStats.itemsFound.push(ITEM_DEFS[p.itemId].name);
const def=ITEM_DEFS[p.itemId];
msg.textContent=(p.crate?
 'M.E.G.-Ern\u00e4hrungsbox gepl\u00fcndert: ':
 'Eingesammelt: ')+def.name+(take>1?' \u00d7'+take:'')+' ('+usedSlots()+'/'+invCapacity()+' Pl\u00e4tze).';
if(worldZone==='level0'||worldZone==='poolrooms')revealFogAroundPlayer();
playSfx('pickup');
checkMissionProgress();
save();
}

/* GEGENSTAENDE BENUTZEN */
function useInventoryItem(idx){
const s=invSlots[idx];
if(!s)return;
useItem(s.id,idx);
}
function useItem(id,slotIdx=-1){
const def=ITEM_DEFS[id];
if(!def)return;
if(!def.usable&&def.slot){toggleEquip(id,slotIdx);return;}
const res=def.usable?applyItemUse(id):null;
if(!res){
msg.textContent=def.name+': '+def.desc;
playSfx('menu');
return;
}
if(res.consume){
 if(slotIdx>=0&&invSlots[slotIdx]&&invSlots[slotIdx].id===id){
  invSlots[slotIdx].n--;if(invSlots[slotIdx].n<=0)invSlots[slotIdx]=null;rebuildInventory();
 }else removeItem(id,1);
 if(expStats.active)expStats.suppliesUsed++;
}
syncProfileUI();
if(res.text)msg.textContent=res.text;
playSfx(res.sfx||'interact');
checkMissionProgress();
save();
}
function healInjury(all){
 if(!injuries.length)return '';
 if(all){injuries=[];return ' Alle Verletzungen versorgt.';}
 const j=injuries.shift();return ' '+INJURY_TYPES[j.type].label+' versorgt.';
}
function applyItemUse(id){
 const def=ITEM_DEFS[id];
 const used='Verwendet: '+def.name+'.';
 switch(id){
  case 'wasserflasche':thirst=Math.min(100,thirst+35);stamina=Math.min(100,stamina+10);return {consume:true,text:used};
  case 'muesliriegel':hunger=Math.min(100,hunger+35);stamina=Math.min(100,stamina+10);return {consume:true,text:used};
  case 'konservenmahlzeit':
   hunger=Math.min(100,hunger+48);stamina=Math.min(100,stamina+6);return {consume:true,text:used};
  case 'apfel':hunger=Math.min(100,hunger+22);thirst=Math.min(100,thirst+4);return {consume:true,text:used};
  case 'isotonisches_getraenk':
   thirst=Math.min(100,thirst+38);stamina=Math.min(100,stamina+14);fatigue=Math.max(0,fatigue-8);
   return {consume:true,text:used};
  case 'verbandspaeckchen':health=Math.min(100,health+35);return {consume:true,text:used+healInjury(false)};
  case 'erste_hilfe_set':health=Math.min(100,health+60);return {consume:true,text:used+healInjury(true)};
  case 'schmerzmittel':
   if(!takeDaily('pills',2))
    return {consume:false,text:'Dr. Weber war deutlich: nicht mehr als zwei Schmerzmittel am Tag.',sfx:'menu'};
   health=Math.min(100,health+15);fatigue=Math.max(0,fatigue-10);return {consume:true,text:used};
  case 'taschenlampe':
   return {
    consume:false,
    text:'Taschenlampe: Ladestand '+Math.round(torchCharge)+' %'+(isEquipped('taschenlampe')?
     ' \u00b7 am Gurt befestigt (+2 Sicht).':'.')+(torchCharge<25?' Zeit f\u00fcr neue Batterien!':''),
    sfx:'menu'
   };
  case 'ersatzbatterien':
   if(!hasItem('taschenlampe'))
    return {consume:false,text:'Du hast keine Taschenlampe dabei, die Batterien brauchen k\u00f6nnte.',sfx:'menu'};
   if(torchCharge>=90)return {
    consume:false,
    text:'Die Taschenlampe ist noch fast voll ('+Math.round(torchCharge)+' %). Die Batterien hebst du besser auf.',
    sfx:'menu'
   };
   torchCharge=100;
   return {consume:true,text:'Neue Batterien eingesetzt. Die Taschenlampe leuchtet wieder mit voller Kraft (100 %).'};
  case 'funkgeraet':return {consume:false,text:radioCall(),sfx:'radio'};
  case 'notizbuch':
   openReader('FELDNOTIZEN \u00b7 JONAS',journalLines());
   return {consume:false,text:'Du bl\u00e4tterst durch deine Feldnotizen.',sfx:'menu'};
  case 'karte_level0':{
   let n=0;
   for(let y=0;y<H0;y++)for(let x=0;x<W0;x++)if(MAP0[y][x]!=='#'&&!exploredTiles.has(x+','+y)){
    exploredTiles.add(x+','+y);n++;
   }
   return {
    consume:false,
    text:n?
     'Saras Sektorkarte \u00fcbertragen: '+n+' Felder von Level 0 sind jetzt auf deiner Karte.':
     'Deine Karte von Level 0 ist bereits vollst\u00e4ndig.',
    sfx:'menu'
   };
  }
  case 'chlormesser':return {consume:false,text:waterMeasurement(),sfx:'radio'};
  default:
   if(def.cat==='doc'){
    openReader(def.name.toUpperCase(),[def.info||def.desc]);
    return {consume:false,text:'Du liest: '+def.name+'.',sfx:'menu'};
   }
   return null;
 }
}

/* SCHNELLZUGRIFF: BENUTZEN & BELEGEN */
function useHotbarItem(){
const id=hotbar[hotbarSel];
if(!id||!ITEM_DEFS[id]){
 msg.textContent='Hotbar-Slot '+(hotbarSel+1)+' ist leer.';
 playSfx('menu');
 return;
}
const def=ITEM_DEFS[id];
if(!def.usable){
 msg.textContent=def.name+': '+def.desc+' (nicht benutzbar \u00fcber Hotbar)';
 playSfx('menu');
 return;
}
// erstes passendes Item im Inventar benutzen
const idx=invSlots.findIndex(s=>s&&s.id===id);
if(idx<0&&!isEquipped(id)){
 // Item ist nicht mehr im Inventar, steht aber noch im Schnellzugriff
 hotbar[hotbarSel]=null;
 msg.textContent=def.name+' ist nicht mehr im Inventar.';
 playSfx('menu');
 save();
 return;
}
useItem(id,idx);
// Eintrag im Schnellzugriff behalten, solange das Item noch da ist
if(!hasItem(id))hotbar[hotbarSel]=null;
save();
}
function setHotbarFromInv(slot,invIdx){
if(slot<0||slot>2)return;
const id=invSlots[invIdx]?invSlots[invIdx].id:null;
if(!id){hotbar[slot]=null;}
else hotbar[slot]=id;
playSfx('menu');
save();
}

/* INVENTAR: VERSCHIEBEN, STAPELN, SORTIEREN, ABLEGEN & AUSRUESTUNG */
function moveSlot(slots,from,to){
 if(from===to||from<0||to<0||from>=slots.length||to>=slots.length)return false;
 const a=slots[from],b=slots[to];
 if(!a)return false;
 if(b&&b.id===a.id&&stackLimit(a.id)>1){
  const t=Math.min(stackLimit(a.id)-b.n,a.n);
  if(t<=0){slots[from]=b;slots[to]=a;return true;}
  b.n+=t;a.n-=t;if(a.n<=0)slots[from]=null;return true;
 }
 slots[from]=b;slots[to]=a;return true;
}
function sortSlots(slots){
 const totals={};
 slots.forEach(s=>{if(s)totals[s.id]=(totals[s.id]||0)+s.n;});
 const ids=Object.keys(totals).sort((a,b)=>{
  const ca=CAT_ORDER.indexOf(ITEM_DEFS[a].cat||'find'),cb=CAT_ORDER.indexOf(ITEM_DEFS[b].cat||'find');
  // Einfacher Textvergleich statt localeCompare: die Sortierregeln haengen sonst vom Browser ab.
  const na=ITEM_DEFS[a].name,nb=ITEM_DEFS[b].name;
  return ca-cb||(na<nb?-1:(na>nb?1:0));
 });
 slots.fill(null);
 ids.forEach(id=>addToSlots(slots,id,totals[id]));
}
function sortInventory(){
 sortSlots(invSlots);rebuildInventory();invSel=0;invGrab=-1;
 msg.textContent='Inventar sortiert und Stapel zusammengefasst.';playSfx('menu');save();
}
function dropFromSlot(idx,all){
 const s=invSlots[idx];
 if(!s)return;
 const n=all?s.n:1,id=s.id;
 s.n-=n;if(s.n<=0)invSlots[idx]=null;
 rebuildInventory();
 const spot=dropSpot();
 const near=droppedItems.find(d=>d.zone===worldZone&&d.itemId===id&&hyp(d.x-spot.x,d.y-spot.y)<0.45&&
  d.n+n<=stackLimit(id));
 if(near)near.n+=n;
 else dropItem(id,n,spot.x,spot.y,worldZone);
 if(!hasItem(id))hotbar=hotbar.map(h=>h===id?null:h);
 msg.textContent=ITEM_DEFS[id].name+(n>1?' \u00d7'+n:'')+' auf den Boden gelegt. Mit E kannst du es wieder aufheben.';
 playSfx('door');save();
}
function dropSpot(){
 const offs=[[0,.32],[.3,.2],[-.3,.2],[.3,-.2],[-.3,-.2],[0,-.3]];
 for(const [ox,oy] of offs){
  const x=player.x+ox,y=player.y+oy;
  if(!isTileBlocked(Math.floor(x),Math.floor(y),worldZone)&&
    !droppedItems.some(d=>d.zone===worldZone&&hyp(d.x-x,d.y-y)<0.2))
   return {x,y};
 }
 return {x:player.x,y:player.y};
}
function toggleEquip(id,slotIdx=-1){
 const def=ITEM_DEFS[id];
 if(!def||!def.slot)return;
 const slotName=EQUIP_SLOTS.find(s=>s.id===def.slot).name;
 if(equipment[def.slot]===id&&slotIdx<0){unequipSlot(def.slot);return;}
 const from=slotIdx>=0&&invSlots[slotIdx]&&invSlots[slotIdx].id===id?slotIdx:invSlots.findIndex(s=>s&&s.id===id);
 if(from<0)return;
 const prev=equipment[def.slot];
 if(prev==='rucksack'&&!canDropBackpackSlots()){
  msg.textContent='Der Rucksack ist zu voll, um ihn abzulegen. R\u00e4ume erst Pl\u00e4tze frei.';
  playSfx('menu');return;
 }
 invSlots[from].n--;if(invSlots[from].n<=0)invSlots[from]=null;
 equipment[def.slot]=id;
 if(prev){if(prev==='rucksack')shrinkBackpack();addToSlots(invSlots,prev,1);}
 if(id==='rucksack')while(invSlots.length<invCapacity())invSlots.push(null);
 rebuildInventory();
 msg.textContent=def.name+' ausger\u00fcstet ('+slotName+').'+(prev?
  ' '+ITEM_DEFS[prev].name+' zur\u00fcck ins Inventar.':'');
 playSfx('interact');save();
}
function canDropBackpackSlots(){
 const used=invSlots.filter(Boolean).length;
 return used<MAX_INV;
}
function shrinkBackpack(){
 const items=invSlots.filter(Boolean);
 invSlots=Array(MAX_INV).fill(null);
 items.forEach((s,i)=>{if(i<MAX_INV)invSlots[i]=s;});
}
function unequipSlot(slot){
 const id=equipment[slot];
 if(!id)return false;
 if(id==='rucksack'){
  if(!canDropBackpackSlots()){
   msg.textContent='Der Rucksack ist zu voll, um ihn abzulegen. R\u00e4ume erst Pl\u00e4tze frei.';
   playSfx('menu');return false;
  }
  equipment.back=null;shrinkBackpack();
 }else{
  if(roomForItem(invSlots,id)<1){
   msg.textContent='Kein freier Inventarplatz f\u00fcr '+ITEM_DEFS[id].name+'.';
   playSfx('menu');return false;
  }
  equipment[slot]=null;
 }
 addToSlots(invSlots,id,1);rebuildInventory();
 msg.textContent=ITEM_DEFS[id].name+' abgelegt und ins Inventar gepackt.';
 playSfx('menu');save();return true;
}

/* LAGERSYSTEM */
function storageDef(id){return STORAGE_DEFS.find(d=>d.id===id)}
function nearestProp(){
 if(worldZone!=='base')return null;
 let best=null,bd=99;
 for(const p of BASE_PROPS){
  if(!p.store&&!p.act)continue;
  const reach=0.95+Math.max(p.tw,p.th)/2;
  const dx=Math.max(0,Math.abs(player.x-p.x)-p.tw/2),dy=Math.max(0,Math.abs(player.y-p.y)-p.th/2);
  const edge=hyp(dx,dy);
  const dist=hyp(p.x-player.x,p.y-player.y);
  if(edge<0.75&&dist<reach&&dist<bd){bd=dist;best=p;}
 }
 return best?{prop:best,dist:bd}:null;
}
function openStorage(p){
 const def=storageDef(p.store);
 if(!def)return;
 if(def.lock&&!hasItem(def.lock)){
  msg.textContent=def.name+': gesichert. Du brauchst eine '+ITEM_DEFS[def.lock].name+'.';
  playSfx('menu');return;
 }
 if(def.trash&&!dailyCount('trash_'+def.id))storageContents[def.id]=slotsFromList([],def.cap);
 storageOpen={id:def.id,side:0,sel:0};
 invOpen=false;missionOpen=false;keys={};moving=false;walkT=0;
 msg.textContent=def.name+' ge\u00f6ffnet ('+def.room+
  '). Enter: \u00fcbertragen \u00b7 Tab: Seite wechseln \u00b7 Esc: schlie\u00dfen.';
 playSfx('door');
}
function storageSlots(){return storageOpen?storageContents[storageOpen.id]:null}
function transferItem(fromSlots,idx,toSlots,all){
 const s=fromSlots[idx];
 if(!s)return 0;
 const want=all?s.n:1;
 const room=roomForItem(toSlots,s.id);
 const n=Math.min(want,room);
 if(n<=0)return 0;
 addToSlots(toSlots,s.id,n);
 s.n-=n;if(s.n<=0)fromSlots[idx]=null;
 return n;
}
function storageTransfer(all){
 if(!storageOpen)return;
 const st=storageSlots(),def=storageDef(storageOpen.id);
 const fromInv=storageOpen.side===0;
 const src=fromInv?invSlots:st,dst=fromInv?st:invSlots;
 const s=src[storageOpen.sel];
 if(!s){playSfx('menu');return;}
 const id=s.id;
 if(fromInv&&def.lock===id){
  msg.textContent='Die '+ITEM_DEFS[id].name+' bleibt bei dir \u2013 sonst geht der Spind nicht mehr auf.';
  playSfx('menu');return;
 }
 const n=transferItem(src,storageOpen.sel,dst,all);
 rebuildInventory();
 if(!n){msg.textContent=(fromInv?def.name:'Dein Inventar')+' ist voll.';playSfx('menu');return;}
 if(fromInv&&!hasItem(id))hotbar=hotbar.map(h=>h===id?null:h);
 msg.textContent=ITEM_DEFS[id].name+(n>1?' \u00d7'+n:'')+(fromInv?
  ' eingelagert in: '+def.name:' aus '+def.name+' genommen')+'.';
 playSfx('pickup');checkMissionProgress();save();
}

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
