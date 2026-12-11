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

/* BEWEGUNG: BOOT, GOLFKART & ZU FUSS */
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
