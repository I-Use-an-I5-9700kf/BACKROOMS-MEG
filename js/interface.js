/* DOM-ELEMENTE DER ANZEIGE */
const msg=document.getElementById('message'),obj=document.getElementById('objective'),
 area=document.getElementById('area'),clockEl=document.getElementById('clock'),
 positionEl=document.getElementById('position');
const healthVal=document.getElementById('healthVal'),healthBar=document.getElementById('healthBar');
const staminaVal=document.getElementById('staminaVal'),staminaBar=document.getElementById('staminaBar');
const hungerVal=document.getElementById('hungerVal'),hungerBar=document.getElementById('hungerBar');
const thirstVal=document.getElementById('thirstVal'),thirstBar=document.getElementById('thirstBar');
const hudRefs={
 health:[document.getElementById('hudHealthVal'),document.getElementById('hudHealthBar')],
 stamina:[document.getElementById('hudStaminaVal'),document.getElementById('hudStaminaBar')],
 hunger:[document.getElementById('hudHungerVal'),document.getElementById('hudHungerBar')],
 thirst:[document.getElementById('hudThirstVal'),document.getElementById('hudThirstBar')]
};
const leonBondVal=document.getElementById('leonBondVal');
const sideDay=document.getElementById('sideDay'),sideZone=document.getElementById('sideZone'),
 sideExplored=document.getElementById('sideExplored');
const sideLeonBond=document.getElementById('sideLeonBond'),sideLeonTrustBar=document.getElementById('sideLeonTrustBar'),
 sideLeonStatus=document.getElementById('sideLeonStatus'),sideLeonNote=document.getElementById('sideLeonNote');
const canteenModal=document.getElementById('canteenModal');
const repVal=document.getElementById('repVal'),rankVal=document.getElementById('rankVal'),
 rankHint=document.getElementById('rankHint');

/* FUNK-BANNER ZEICHNEN */
// Schmale Leiste am oberen Rand, so breit wie der Text, links von der Minikarte.
// Zu lange Texte werden gekuerzt; der volle Text steht in der Meldung und im Funklog.
const RADIO_BANNER_FONT='bold 10px system-ui',RADIO_BANNER_MAX_TEXT=380;
let radioBannerFit={src:null,text:''};
function radioBannerText(src){
 if(radioBannerFit.src===src)return radioBannerFit.text;
 let text=src;
 if(ctx.measureText(text).width>RADIO_BANNER_MAX_TEXT){
  while(text.length>1&&ctx.measureText(text+'\u2026').width>RADIO_BANNER_MAX_TEXT)text=text.slice(0,-1);
  text=text.trimEnd()+'\u2026';
 }
 radioBannerFit={src,text};
 return text;
}
function drawRadioBanner(){
if(!radioBanner)return;
const alpha=Math.min(1,radioBanner.timer*2.2,Math.min(1,(radioBanner.maxTimer-radioBanner.timer+0.25)*3));
ctx.save();
ctx.globalAlpha=Math.max(0,alpha);
ctx.font=RADIO_BANNER_FONT;
const text=radioBannerText(radioBanner.text);
const bw=Math.ceil(ctx.measureText(text).width)+30,bh=20,bx=Math.round((800-bw)/2),by=8;
ctx.fillStyle='#ebe7d2';
ctx.fillRect(bx,by,bw,bh);
ctx.strokeStyle='#232a22';
ctx.lineWidth=1.5;
ctx.strokeRect(bx,by,bw,bh);
// 16-Bit Pixel-Funkgeraete-Symbol
ctx.fillStyle='#2a3329';
ctx.fillRect(bx+7,by+5,6,11);
ctx.fillRect(bx+11,by+2,1.5,4);
ctx.fillStyle='#a8c68d';
ctx.fillRect(bx+8.5,by+7,3,3);
ctx.fillStyle='#111511';
ctx.textBaseline='middle';
ctx.fillText(text,bx+20,by+bh/2+0.5);
ctx.restore();
}

/* KANTINE: FENSTER */
function renderCanteen(){
 const list=document.getElementById('canteenList');
 const day=Math.floor(worldMinutes/1440)+1;
 document.getElementById('canteenDayLabel').textContent='Lieferung \u00b7 Tag '+String(day).padStart(2,'0');
 list.innerHTML='';
 const entries=Object.entries(canteenStock).filter(([,qty])=>qty>0);
 if(!entries.length){list.innerHTML='<p>Die heutige Lieferung ist bereits vollst\u00e4ndig ausgegeben.</p>';return;}
 entries.forEach(([id,qty])=>{
  const def=ITEM_DEFS[id];if(!def)return;
  const row=document.createElement('div');row.className='canteen-item';
  const info=document.createElement('div');
  const name=document.createElement('b');name.textContent=def.name+' \u00b7 '+qty+' \u00fcbrig';
  const desc=document.createElement('small');desc.textContent=def.desc;
  info.append(name,desc);
  const btn=document.createElement('button');btn.textContent='Nehmen';
  btn.disabled=!canAddItem(id);
  btn.addEventListener('click',()=>queueCommand({t:'canteen',id}));
  row.append(info,btn);list.append(row);
 });
}

/* HUD-ABGLEICH: WERTE, RANG, UHRZEIT & ZIEL */
// Nur schreiben, was sich geaendert hat: jede Schreibung loest im Browser Layout und Neuzeichnen aus.
function setText(el,v){if(el&&el.textContent!==v)el.textContent=v;}
function setStyle(el,prop,v){
 if(!el)return;
 const w=el.hudWritten||(el.hudWritten={});
 if(w[prop]!==v){w[prop]=v;el.style[prop]=v;}
}
const hudFatigueValEl=document.getElementById('hudFatigueVal'),hudFatigueBarEl=document.getElementById('hudFatigueBar');
function syncProfileUI(){
setText(hudFatigueValEl,fatigue>85?'Ersch\u00f6pft':(fatigue>60?'M\u00fcde':'Wach'));
setStyle(hudFatigueBarEl,'width',Math.round(100-fatigue)+'%');
const h=Math.round(health),st=Math.round(stamina),hu=Math.round(hunger),th=Math.round(thirst);
setText(healthVal,h+' / 100');
setStyle(healthBar,'width',h+'%');
setStyle(healthBar,'background',h<30?'#d96868':'#a8c68d');
setText(staminaVal,st+' / 100');setStyle(staminaBar,'width',st+'%');
setText(hungerVal,hu+' / 100');
setStyle(hungerBar,'width',hu+'%');
setStyle(hungerBar,'background',hu<25?'#d97854':'#d6a868');
setText(thirstVal,th+' / 100');
setStyle(thirstBar,'width',th+'%');
setStyle(thirstBar,'background',th<25?'#d96868':'#6ba8d6');
 const hudData={
  health:[h,hudRefs.health,'#d97878'],
  stamina:[st,hudRefs.stamina,'#8db8c4'],
  hunger:[hu,hudRefs.hunger,hu<25?'#d97854':'#d6a868'],
  thirst:[th,hudRefs.thirst,th<25?'#d96868':'#6ba8d6']
 };
 Object.values(hudData).forEach(([v,refs,col])=>{
  setText(refs[0],String(v));
  setStyle(refs[1],'width',v+'%');
  setStyle(refs[1],'background',col);
 });
 setText(leonBondVal,Math.round(leonBond)+' / 100');
 setText(sideDay,'TAG '+String(Math.floor(worldMinutes/1440)+1).padStart(2,'0'));
 const zoneNames={base:'M.E.G. BASIS',level0:'LEVEL 0',poolrooms:'LEVEL 37 \u00b7 POOLROOMS',fun:'LEVEL FUN'};
 setText(sideZone,zoneNames[worldZone]||'UNBEKANNT');
 const mapped=worldZone==='level0'?exploredTiles.size:
  (worldZone==='poolrooms'?exploredPoolTiles.size:
  (worldZone==='fun'?exploredFunTiles.size:0));
 setText(sideExplored,mapped.toLocaleString('de-DE')+' FELDER');
 const bond=Math.max(0,Math.min(100,Math.round(leonBond)));
 setText(sideLeonBond,bond+'%');
 setStyle(sideLeonTrustBar,'width',bond+'%');
 const leon=people.find(p=>p.id==='leon');
 setText(sideLeonStatus,
  worldZone==='base'?(leon&&leon.locEl?leon.locEl.textContent:'IN DER BASIS'):
  (leonFollowing?'BEGLEITET JONAS':'AN DER BASIS'));
 const memories=[];
 if(leonMemoryFlags.firstMeeting)memories.push('Gemeinsamer Start');
 if(leonMemoryFlags.mapTraining)memories.push('Kartenlesen');
 if(leonMemoryFlags.playedTogether)memories.push('Gaming-Abend');
 if(leonMemoryFlags.photoSeen)memories.push('Erinnerungsfoto');
 setText(sideLeonNote,memories.length?memories.join(' \u00b7 '):'Noch keine Eintr\u00e4ge');
 setText(repVal,reputation+' Pkt.');
setText(rankVal,rank);
const curIdx=RANKS.findIndex(r=>r.id===rank);
const nextR=RANKS[curIdx+1];
setText(rankHint,nextR?(nextR.id+' ('+nextR.minRep+' Pkt.)'):'H\u00f6chster Rang erreicht');

const day=Math.floor(worldMinutes/1440)+1;
const hh=String(Math.floor((worldMinutes%1440)/60)).padStart(2,'0');
const mm=String(Math.floor(worldMinutes%60)).padStart(2,'0');
setText(clockEl,'TAG '+String(day).padStart(2,'0')+' \u00b7 '+hh+':'+mm+' ('+getDayPhase().label+')');
}

let lastObj='';
function setObj(html){if(html!==lastObj){lastObj=html;obj.innerHTML=html;}}
function updateObjectivePanel(){
if(sleepAnim){
 setObj('<b>Schlafphase l\u00e4uft\u2026</b><br>Jonas ruht ('+
  (sleepAnim.nap?'Power-Nap, +1 Stunde':'+6 Stunden')+' Spielzeit).');
 return;
}
const m=MISSIONS[activeMissionIdx];
if(!m){setObj('Alle verf\u00fcgbaren M.E.G.-Auftr\u00e4ge abgeschlossen.');return;}
if(completedMissions.has(m.id)&&completedMissions.size>=MISSIONS.length){
setObj('<b>Kapitel 1 abgeschlossen!</b><br>Rang: '+rank+' \u00b7 Du kannst weiter forschen.');
return;
}
const nextStep=m.steps.find(st=>!st.done(mState));
setObj('<b>'+m.title+'</b><br>'+(nextStep?nextStep.label:'Bereit zum Abschluss'));
}

/* UEBERBLENDUNGEN, WELTKARTE & UI-ZEICHNUNG */
function drawGarageBlinkOverlay(){
if(!garageReturnPending)return;
const t=(simNow()-garageBlinkStarted)/1000;if(t>=0.72)return;
let alpha=0;
if(t<0.18)alpha=0.9;
else if(t<0.34)alpha=0.9*(1-(t-0.18)/0.16);
else if(t<0.46)alpha=0.78;
else if(t<0.60)alpha=0.78*(1-(t-0.46)/0.14);
if(alpha>0){ctx.save();ctx.fillStyle='rgba(0,0,0,'+alpha+')';ctx.fillRect(0,0,800,520);ctx.restore();}
}
function drawMedicalWakeOverlay(){
if(!deathBlinkStarted)return;
const t=(simNow()-deathBlinkStarted)/1000;
if(t>=3.1)return;
let alpha=0;
if(t<0.42)alpha=0.98;
else if(t<1.02)alpha=0.98*(1-(t-0.42)/0.60);
else if(t<1.18)alpha=0.82*(1-(t-1.02)/0.16);
else if(t<1.34)alpha=0.82*(1-(t-1.18)/0.16);
else if(t<1.52)alpha=0.72*(1-(t-1.34)/0.18);
else if(t<1.70)alpha=0.72*(1-(t-1.52)/0.18);
else if(t<2.0)alpha=0.12*(1-(t-1.70)/0.30);
if(alpha>0){ctx.save();ctx.fillStyle='rgba(0,0,0,'+Math.max(0,alpha)+')';ctx.fillRect(0,0,800,520);ctx.restore();}
}

const worldMapCache={key:'',cv:document.createElement('canvas')};
function worldMapLayer(g,set){
 const key=worldZone+'|'+g.w+'x'+g.h+'|'+set.size+'|'+poolShiftCount+'|'+worldSeed;
 if(worldMapCache.key!==key){
  const cv=worldMapCache.cv;cv.width=g.w;cv.height=g.h;
  const gg=cv.getContext('2d'),img=gg.createImageData(g.w,g.h),d=img.data;
  for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++){
   const c=!set.has(x+','+y)?0x101512:(g.rows[y][x]==='#'?0x77704b:0xc9be7d),i=(y*g.w+x)*4;
   d[i]=c>>16&255;d[i+1]=c>>8&255;d[i+2]=c&255;d[i+3]=255;
  }
  gg.putImageData(img,0,0);worldMapCache.key=key;
 }
 return worldMapCache.cv;
}
function drawWorldMap(){
 const g=getActiveGrid(worldZone),
  set=worldZone==='level0'?exploredTiles:(worldZone==='poolrooms'?exploredPoolTiles:exploredFunTiles);
 const sw=590,sh=410,scale=Math.min(sw/g.w,sh/g.h),ox=20+(sw-g.w*scale)/2,oy=54+(sh-g.h*scale)/2;
 ctx.save();ctx.fillStyle='rgba(4,8,7,.98)';ctx.fillRect(0,0,800,520);
 ctx.fillStyle='#d9e7d5';ctx.font='bold 17px system-ui';
 ctx.fillText('M.E.G. KARTENARCHIV \u00b7 '+(worldZone==='level0'?'LEVEL 0':
  worldZone==='poolrooms'?'LEVEL 37 \u00b7 POOLROOMS':
  'LEVEL FUN'),24,30);
 ctx.fillStyle='#9eafa1';ctx.font='11px system-ui';
 ctx.fillText('Klick: Marker setzen \u00b7 Shift + Klick: Marker entfernen \u00b7 M / Esc: schlie\u00dfen',24,46);
 ctx.fillStyle='#101710';ctx.fillRect(ox-2,oy-2,g.w*scale+4,g.h*scale+4);
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(worldMapLayer(g,set),ox,oy,g.w*scale,g.h*scale);
 ctx.imageSmoothingEnabled=true;
 const visibleMarkers=mapMarkers.filter(m=>m.zone===worldZone);
 visibleMarkers.forEach((m,i)=>{
  const px=ox+(m.x+.5)*scale,py=oy+(m.y+.5)*scale;
  ctx.fillStyle='#ffb85c';
  ctx.beginPath();ctx.arc(px,py,Math.max(3,Math.min(7,scale*.65)),0,Math.PI*2);ctx.fill();
  if(scale>7){
   ctx.fillStyle='#21180d';
   ctx.font='bold '+Math.max(8,Math.min(11,scale))+'px system-ui';
   ctx.textAlign='center';ctx.fillText(String(i+1),px,py+3);ctx.textAlign='left';
  }
  if(scale>9){
   ctx.fillStyle='#fff0c8';ctx.font='10px system-ui';ctx.fillText(m.label,px+5,py-5);
  }
 });
 ctx.fillStyle='rgba(16,25,20,.96)';ctx.fillRect(625,54,155,410);
 ctx.strokeStyle='#526452';ctx.strokeRect(625,54,155,410);
 ctx.fillStyle='#e2e8d7';ctx.font='bold 12px system-ui';ctx.fillText('DEINE MARKER',638,76);
 ctx.font='10px system-ui';
 if(!visibleMarkers.length){
  ctx.fillStyle='#9eafa1';ctx.fillText('Noch keine Marker',638,100);
 }else visibleMarkers.slice(0,18).forEach((m,i)=>{
  const yy=99+i*19;
  ctx.fillStyle='#ffb85c';ctx.fillText(String(i+1)+'.',638,yy);
  ctx.fillStyle='#e8e4d3';ctx.fillText(m.label.slice(0,19),654,yy);
 });
 const px=ox+(player.x+.5)*scale,py=oy+(player.y+.5)*scale;
 ctx.fillStyle='#6be0b4';
 ctx.beginPath();ctx.arc(px,py,Math.max(3,Math.min(7,scale*.8)),0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#dce8dc';ctx.font='11px system-ui';
 ctx.fillText('Orange = eigene Marker \u00b7 T\u00fcrkis = du \u00b7 Dunkel = unerforscht',24,490);
 ctx.restore();
}
function drawUI(now){
drawLevel0Compass();
drawMini();drawRadioBanner();drawDialog();drawInventory();drawMissionLog();drawExpeditionReport();drawHotbar();
drawHudExtras();drawStorage();drawTerminal();drawStatsPage();drawReader();
drawMedicalWakeOverlay();drawGarageBlinkOverlay();drawFpsCounter();
if(hornEffectTimer>0&&kartMode){
 const p=1-hornEffectTimer/0.85;
 ctx.save();
 ctx.strokeStyle='rgba(245,220,115,'+(1-p)*0.85+')';ctx.lineWidth=3;
 ctx.beginPath();ctx.arc(400,260,28+p*170,0,Math.PI*2);ctx.stroke();
 ctx.restore();
}
}

/* DIALOGFENSTER & PORTRAET */
function wrapText(t,maxW){
const w=String(t||'').split(' '),lines=[];let l='';
w.forEach(x=>{const n=l?l+' '+x:x;if(l&&ctx.measureText(n).width>maxW){lines.push(l);l=x}else l=n});
if(l)lines.push(l);return lines;
}

function drawNpcPortrait(n,px,py,pw,ph){
const pal=PAL[n.name]||PAL.Leon;
ctx.fillStyle='#141f18';ctx.fillRect(px,py,pw,ph);
ctx.strokeStyle='#6d8a64';ctx.lineWidth=2;ctx.strokeRect(px,py,pw,ph);
ctx.fillStyle=n.color||'#4b7892';ctx.fillRect(px+22,py+ph-38,pw-44,36);
ctx.fillStyle=shade(n.color||'#4b7892',24);ctx.fillRect(px+30,py+ph-34,pw-60,10);
ctx.fillStyle=pal.skin;ctx.fillRect(px+44,py+ph-48,pw-88,12);
ctx.fillRect(px+32,py+26,pw-64,46);
ctx.fillStyle=shade(pal.skin,-14);ctx.fillRect(px+32,py+64,pw-64,8);
ctx.fillStyle=pal.hair;
ctx.fillRect(px+30,py+18,pw-60,14);
ctx.fillRect(px+28,py+24,8,28);
ctx.fillRect(px+pw-36,py+24,8,28);
if(pal.long){ctx.fillRect(px+26,py+24,10,56);ctx.fillRect(px+pw-36,py+24,10,56);}
ctx.fillStyle='#181c18';
ctx.fillRect(px+40,py+45,7,7);ctx.fillRect(px+pw-47,py+45,7,7);
ctx.fillStyle='#ffffff';
ctx.fillRect(px+42,py+46,2,2);ctx.fillRect(px+pw-45,py+46,2,2);
if(pal.glasses){
 ctx.strokeStyle='#232825';ctx.lineWidth=2;
 ctx.strokeRect(px+37,py+43,13,11);ctx.strokeRect(px+pw-50,py+43,13,11);
 ctx.fillRect(px+50,py+47,pw-100,2);
}
if(pal.beard){
 const m=px+pw/2;ctx.fillStyle=pal.beard;ctx.fillRect(m-14,py+56,28,4);
 if(pal.goatee){ctx.fillRect(m-8,py+65,16,7);ctx.fillStyle=shade(pal.skin,-35);ctx.fillRect(m-5,py+61,10,2);}
 else{ctx.fillRect(px+36,py+59,12,13);ctx.fillRect(px+pw-48,py+59,12,13);ctx.fillRect(px+36,py+66,pw-72,6);}
}
}

function drawDialog(){
if(!dlg)return;
const n=dlg.npc;
const bx=32,by=50,bw=736,bh=420;
ctx.fillStyle='rgba(10,16,12,.97)';ctx.fillRect(bx,by,bw,bh);
ctx.strokeStyle='#b8d49b';ctx.lineWidth=2;ctx.strokeRect(bx,by,bw,bh);

ctx.fillStyle=n.color||'#4b7892';ctx.fillRect(bx+2,by+2,bw-4,34);
ctx.fillStyle='#fff';ctx.font='bold 15px system-ui';
ctx.fillText(n.name.toUpperCase()+'  \u00b7  '+n.role,bx+14,by+24);

const portX=bx+16,portY=by+48,portW=116,portH=126;
drawNpcPortrait(n,portX,portY,portW,portH);

const txtX=portX+portW+14,txtY=portY,txtW=bw-(txtX-bx)-16,txtH=portH;
ctx.fillStyle='#141d17';ctx.fillRect(txtX,txtY,txtW,txtH);
ctx.strokeStyle='#3b5242';ctx.strokeRect(txtX,txtY,txtW,txtH);
ctx.fillStyle='#f1f4e8';ctx.font='14px system-ui';
const visibleTxt=dlg.activeText.slice(0,Math.floor(dlg.shown));
wrapText(visibleTxt,txtW-24).slice(0,5).forEach((l,i)=>ctx.fillText(l,txtX+12,txtY+24+i*21));

const optBoxY=by+184,optBoxH=222;
ctx.fillStyle='#131c16';ctx.fillRect(bx+16,optBoxY,bw-32,optBoxH);
ctx.strokeStyle='#445c4b';ctx.strokeRect(bx+16,optBoxY,bw-32,optBoxH);
ctx.fillStyle='#b8d49b';ctx.font='bold 11px system-ui';
ctx.fillText('ANTWORT W\u00c4HLEN (W/S oder \u2191/\u2193 \u00b7 ENTER best\u00e4tigen \u00b7 ESC beenden)',
 bx+28,optBoxY+17);

dlg.options.forEach((opt,idx)=>{
const oy=optBoxY+38+idx*25;
const isSel=idx===dlg.sel;
if(isSel){
ctx.fillStyle='#2a4030';ctx.fillRect(bx+24,oy-14,bw-48,23);
ctx.strokeStyle='#f0e9b2';ctx.lineWidth=1.5;ctx.strokeRect(bx+24,oy-14,bw-48,23);
}
ctx.fillStyle=isSel?'#f0e9b2':'#dce7dc';
ctx.font=(isSel?'bold ':'')+'13px system-ui';
ctx.fillText((isSel?'\u25ba ':'  ')+opt.label,bx+32,oy+2);
});
ctx.lineWidth=1;
}
/* SCHNELLZUGRIFF (HOTBAR) */
function drawHotbar(){
if(!started||!mainMenu.classList.contains('hidden')||uiOpen())return;
const slot=48,gap=8,total=3*slot+2*gap;
const bx=(800-total)/2,by=520-slot-14;
ctx.save();
ctx.fillStyle='rgba(10,16,12,0.82)';
ctx.fillRect(bx-10,by-10,total+20,slot+20);
ctx.strokeStyle='#3b5242';ctx.lineWidth=1.5;
ctx.strokeRect(bx-10,by-10,total+20,slot+20);
for(let i=0;i<3;i++){
 const sx=bx+i*(slot+gap),sy=by;
 const sel=i===hotbarSel;
 ctx.fillStyle=sel?'#2d4232':'#17221b';
 ctx.fillRect(sx,sy,slot,slot);
 ctx.strokeStyle=sel?'#f0e9b2':'#3b5242';
 ctx.lineWidth=sel?2.5:1.5;
 ctx.strokeRect(sx,sy,slot,slot);
 // Platznummer
 ctx.fillStyle=sel?'#f0e9b2':'#9eafa1';
 ctx.font='bold 11px system-ui';ctx.textAlign='left';
 ctx.fillText(String(i+1),sx+4,sy+13);
 const id=hotbar[i];
 if(id&&ITEM_DEFS[id]){
  drawItemIcon(ITEM_DEFS[id].icon,sx+slot/2,sy+slot/2+2,1.35);
  const cnt=countItem(id);
  if(cnt>1){
   ctx.fillStyle='#0f1712';ctx.fillRect(sx+slot-18,sy+slot-14,15,11);
   ctx.fillStyle='#f0e9b2';ctx.font='bold 10px system-ui';ctx.textAlign='right';
   ctx.fillText('x'+cnt,sx+slot-4,sy+slot-5);
  }
 }else{
  ctx.fillStyle='rgba(158,175,161,0.25)';
  ctx.font='11px system-ui';ctx.textAlign='center';
  ctx.fillText('\u2014',sx+slot/2,sy+slot/2+4);
 }
}
ctx.textAlign='left';ctx.lineWidth=1;
ctx.restore();
}

/* INVENTARFENSTER: STAPEL, AUSRUESTUNG, UNTERSUCHEN & DRAG-AND-DROP */
const INV_UI={px:40,py:18,pw:720,ph:484,slot:56,gap:10,cols:4,eqSlot:44,eqGap:8};
function invSlotRect(i){
 const u=INV_UI,col=i%u.cols,row=Math.floor(i/u.cols);
 return {x:u.px+20+col*(u.slot+u.gap),y:u.py+48+row*(u.slot+u.gap),w:u.slot,h:u.slot};
}
function eqSlotRect(i){
 const u=INV_UI,rows=Math.ceil(invCapacity()/u.cols);
 return {x:u.px+20+i*(u.eqSlot+u.eqGap),y:u.py+48+rows*(u.slot+u.gap)+20,w:u.eqSlot,h:u.eqSlot};
}
function drawPanel(px,py,pw,ph,title,hint,hintColor='#9eafa1'){
 ctx.fillStyle='rgba(10,16,12,.74)';ctx.fillRect(px,py,pw,ph);
 ctx.strokeStyle='#58704f';ctx.lineWidth=2;ctx.strokeRect(px,py,pw,ph);
 ctx.fillStyle='#243529';ctx.fillRect(px+2,py+2,pw-4,34);
 ctx.fillStyle='#b8d49b';ctx.font='bold 14px system-ui';ctx.fillText(title,px+16,py+24);
 ctx.fillStyle=hintColor;ctx.font='12px system-ui';
 ctx.textAlign='right';ctx.fillText(hint,px+pw-16,py+24);ctx.textAlign='left';
}
function drawSlotBox(r,s,sel,label,dim){
 ctx.fillStyle=sel?'#2d4232':'#17221b';ctx.fillRect(r.x,r.y,r.w,r.h);
 ctx.strokeStyle=sel?'#f0e9b2':'#3b5242';ctx.lineWidth=sel?2:1.5;ctx.strokeRect(r.x,r.y,r.w,r.h);
 if(s&&ITEM_DEFS[s.id]){
  ctx.globalAlpha=dim?0.35:1;
  drawItemIcon(ITEM_DEFS[s.id].icon,r.x+r.w/2,r.y+r.h/2,r.w/36);
  ctx.globalAlpha=1;
  if(s.n>1){
   ctx.fillStyle='#0f1712';ctx.fillRect(r.x+r.w-20,r.y+r.h-15,17,12);
   ctx.fillStyle='#f0e9b2';ctx.font='bold 10px system-ui';ctx.textAlign='right';
   ctx.fillText('x'+s.n,r.x+r.w-4,r.y+r.h-5);ctx.textAlign='left';
  }
 }else if(label){
  ctx.fillStyle='rgba(158,175,161,.3)';ctx.font='10px system-ui';ctx.textAlign='center';
  ctx.fillText(label,r.x+r.w/2,r.y+r.h/2+4);ctx.textAlign='left';
 }
}
function invSelectedEntry(){
 if(invSel>=100){
  const sl=EQUIP_SLOTS[invSel-100];
  return sl&&equipment[sl.id]?{id:equipment[sl.id],n:1,equipped:sl}:null;
 }
 return invSlots[invSel]||null;
}
function drawItemDetails(s,x,y,w,showInfo){
 const it=ITEM_DEFS[s.id];
 drawItemIcon(it.icon,x+26,y+32,1.9);
 ctx.fillStyle='#e8eee7';ctx.font='bold 15px system-ui';
 ctx.fillText(it.name+(s.n>1?' (\u00d7'+s.n+')':''),x+54,y+30);
 ctx.fillStyle='#9eafa1';ctx.font='11px system-ui';
 const slotTxt=it.slot?' \u00b7 Slot: '+EQUIP_SLOTS.find(e=>e.id===it.slot).name:'';
 ctx.fillText(
  (ITEM_CATS[it.cat]||'Gegenstand')+' \u00b7 Stapel bis '+stackLimit(s.id)+slotTxt+
   (s.equipped?' \u00b7 AUSGER\u00dcSTET':''),
  x+54,y+46);
 ctx.fillStyle='#c5d3c6';ctx.font='13px system-ui';
 let ly=y+76;
 wrapText(it.desc,w-28).slice(0,5).forEach(l=>{ctx.fillText(l,x+14,ly);ly+=19;});
 if(showInfo&&it.info){
  ly+=6;ctx.fillStyle='#f0e9b2';ctx.font='bold 11px system-ui';ctx.fillText('UNTERSUCHT:',x+14,ly);ly+=17;
  ctx.fillStyle='#dfe7d6';ctx.font='italic 12.5px system-ui';
  wrapText(it.info,w-28).slice(0,6).forEach(l=>{ctx.fillText(l,x+14,ly);ly+=18;});
 }
}
function drawInventory(){
if(!invOpen)return;
const u=INV_UI,grab=invGrab>=0&&invSlots[invGrab];
drawPanel(u.px,u.py,u.pw,u.ph,
 'INVENTAR \u00b7 '+usedSlots()+'/'+invCapacity()+' PL\u00c4TZE'+(equipment.back==='rucksack'?' (RUCKSACK)':''),
 grab?'Verschiebe '+ITEM_DEFS[grab.id].name+': Ziel w\u00e4hlen, M dr\u00fccken':'I / Esc: Schlie\u00dfen',
 grab?'#f0e9b2':'#9eafa1');

const cap=invCapacity();
for(let i=0;i<cap;i++){
 const dragging=invDrag&&invDrag.started&&invDrag.area==='inv'&&invDrag.idx===i;
 drawSlotBox(invSlotRect(i),invSlots[i],i===invSel||i===invGrab,String(i+1),dragging||i===invGrab);
}
const eq0=eqSlotRect(0);
ctx.fillStyle='#b8d49b';ctx.font='bold 11px system-ui';ctx.fillText('AUSR\u00dcSTUNG (F)',eq0.x,eq0.y-7);
EQUIP_SLOTS.forEach((sl,i)=>{
 const r=eqSlotRect(i);
 drawSlotBox(r,equipment[sl.id]?{id:equipment[sl.id],n:1}:null,invSel===100+i,'',
  invDrag&&invDrag.started&&invDrag.area==='eq'&&invDrag.idx===i);
 ctx.fillStyle='#9eafa1';ctx.font='9.5px system-ui';
 ctx.textAlign='center';ctx.fillText(sl.name,r.x+r.w/2,r.y+r.h+11);ctx.textAlign='left';
});

const infoX=u.px+20+u.cols*(u.slot+u.gap)+16,infoY=u.py+48,infoW=u.px+u.pw-20-infoX,infoH=300;
ctx.fillStyle='rgba(20,29,23,.88)';ctx.fillRect(infoX,infoY,infoW,infoH);
ctx.strokeStyle='#3b5242';ctx.lineWidth=1.5;ctx.strokeRect(infoX,infoY,infoW,infoH);
const cur=invSelectedEntry();
if(cur&&ITEM_DEFS[cur.id]){
 drawItemDetails(cur,infoX,infoY,infoW,invInspect);
}else{
 ctx.fillStyle='#9eafa1';ctx.font='14px system-ui';
 ctx.fillText(invSel>=100?'Ausr\u00fcstungsplatz: '+EQUIP_SLOTS[invSel-100].name+' (leer)':'Leerer Inventarplatz',
  infoX+14,infoY+30);
 ctx.font='12px system-ui';ctx.fillText('Sammle Vorr\u00e4te & Fundst\u00fccke mit E ein.',infoX+14,infoY+56);
}
const hy=infoY+infoH+12;
ctx.fillStyle='#141d17';ctx.fillRect(infoX,hy,infoW,96);
ctx.strokeStyle='#3b5242';ctx.strokeRect(infoX,hy,infoW,96);
ctx.fillStyle='#c5d3c6';ctx.font='11.5px system-ui';
['E / Enter: Benutzen \u00b7 F: Ausr\u00fcsten / Ablegen \u00b7 X: Untersuchen',
 'Q: 1 St\u00fcck ablegen \u00b7 Shift+Q: ganzen Stapel ablegen \u00b7 R: Sortieren',
 'M: Verschieben (aufnehmen / absetzen) \u00b7 1-3: In Hotbar legen',
 'Maus: Ziehen & Ablegen zwischen Pl\u00e4tzen \u00b7 aus dem Fenster ziehen = ablegen'
].forEach((l,i)=>ctx.fillText(l,infoX+12,hy+20+i*21));
drawDragGhost();
ctx.lineWidth=1;
}
function drawDragGhost(){
 if(!invDrag||!invDrag.started)return;
 drawItemIcon(ITEM_DEFS[invDrag.id].icon,invDrag.mx,invDrag.my,1.5);
}

/* LAGERFENSTER: INVENTAR LINKS, LAGER RECHTS */
const ST_UI={px:30,py:24,pw:740,ph:472,slot:52,gap:8,cols:5};
function stSlotRect(side,i){
 const u=ST_UI,col=i%u.cols,row=Math.floor(i/u.cols);
 const x0=side===0?u.px+20:u.px+u.pw/2+10;
 return {x:x0+col*(u.slot+u.gap),y:u.py+70+row*(u.slot+u.gap),w:u.slot,h:u.slot};
}
function drawStorage(){
 if(!storageOpen)return;
 const u=ST_UI,def=storageDef(storageOpen.id),st=storageSlots();
 drawPanel(u.px,u.py,u.pw,u.ph,'LAGER \u00b7 '+def.name.toUpperCase()+' \u00b7 '+def.room,'Esc: Schlie\u00dfen');
 ctx.fillStyle=storageOpen.side===0?'#f0e9b2':'#9eafa1';ctx.font='bold 12px system-ui';
 ctx.fillText('INVENTAR ('+usedSlots()+'/'+invCapacity()+')',u.px+20,u.py+58);
 ctx.fillStyle=storageOpen.side===1?'#f0e9b2':'#9eafa1';
 ctx.fillText(def.name.toUpperCase()+' ('+st.filter(Boolean).length+'/'+def.cap+')',u.px+u.pw/2+10,u.py+58);
 for(let i=0;i<invCapacity();i++){
  const dragging=invDrag&&invDrag.started&&invDrag.area==='inv'&&invDrag.idx===i;
  drawSlotBox(stSlotRect(0,i),invSlots[i],storageOpen.side===0&&storageOpen.sel===i,'',dragging);
 }
 for(let i=0;i<def.cap;i++){
  const dragging=invDrag&&invDrag.started&&invDrag.area==='store'&&invDrag.idx===i;
  drawSlotBox(stSlotRect(1,i),st[i],storageOpen.side===1&&storageOpen.sel===i,'',dragging);
 }
 const iy=u.py+u.ph-128;
 ctx.fillStyle='#141d17';ctx.fillRect(u.px+20,iy,u.pw-40,108);
 ctx.strokeStyle='#3b5242';ctx.lineWidth=1.5;ctx.strokeRect(u.px+20,iy,u.pw-40,108);
 const cur=(storageOpen.side===0?invSlots:st)[storageOpen.sel];
 if(cur&&ITEM_DEFS[cur.id]){
  const it=ITEM_DEFS[cur.id];
  drawItemIcon(it.icon,u.px+44,iy+30,1.6);
  ctx.fillStyle='#e8eee7';ctx.font='bold 14px system-ui';
  ctx.fillText(it.name+(cur.n>1?' (\u00d7'+cur.n+')':''),u.px+70,iy+28);
  ctx.fillStyle='#c5d3c6';ctx.font='12px system-ui';
  wrapText(it.desc,u.pw-110).slice(0,2).forEach((l,i)=>ctx.fillText(l,u.px+70,iy+48+i*17));
 }else{ctx.fillStyle='#9eafa1';ctx.font='13px system-ui';ctx.fillText('Leerer Platz',u.px+40,iy+30);}
 ctx.fillStyle='#b8d49b';ctx.font='11.5px system-ui';
 ctx.fillText(
  'Enter / E: 1 St\u00fcck \u00fcbertragen \u00b7 Shift+Enter: ganzen Stapel \u00b7 Tab: Seite wechseln \u00b7 Pfeile / WASD: Auswahl \u00b7 Maus: ziehen & ablegen',
  u.px+34,iy+96);
 drawDragGhost();
 ctx.lineWidth=1;
}

/* M.E.G.-TERMINAL: NACHRICHTEN, MISSIONEN, BASIS, PERSONAL, TECHNIK */
const TERM_TABS=['NACHRICHTEN','MISSIONEN','BASIS','PERSONAL','TECHNIK','FELD OPS'];
function termLines(tab){
 const L=[];
 if(tab===1){
  const m=MISSIONS[activeMissionIdx];
  if(m){
   L.push('AKTUELLE MISSION: '+m.title,'Auftraggeber: '+m.giver,m.desc);
   m.steps.forEach(st=>L.push((st.done(mState)||completedMissions.has(m.id)?'[x] ':'[ ] ')+st.label));
  }
  L.push('','NEBENAUFGABEN:');
  const act=SIDE_QUESTS.filter(q=>sideQuests[q.id]&&sideQuests[q.id].started);
  if(!act.length)L.push('Keine. Sprich mit dem Team \u2013 manche brauchen deine Hilfe.');
  act.forEach(q=>L.push((sideQuests[q.id].done?'[x] ':'[ ] ')+q.title+' ('+q.giver+')'));
  L.push('','Abgeschlossen: '+completedMissions.size+'/'+MISSIONS.length+' Hauptmissionen.');
 }else if(tab===2){
  const day=dayNumber();
  L.push('BASISSTATUS \u00b7 TAG '+String(day).padStart(2,'0')+' \u00b7 '+getDayPhase().label,
   'Energieversorgung: stabil \u00b7 Luftfilter: '+(dailyCount('filterWarn')?'Wartung empfohlen':'in Ordnung'));
  L.push('Kantine: '+Object.values(canteenStock).reduce((a,b)=>a+b,0)+' Rationen in der heutigen Lieferung.');
  L.push('','LAGERBEST\u00c4NDE:');
  STORAGE_DEFS.forEach(d=>{
   if(d.trash)return;
   const n=storageContents[d.id].reduce((a,s)=>a+(s?s.n:0),0);
   L.push(d.name+' ('+d.room+'): '+n+' Gegenst\u00e4nde'+(d.lock?' \u00b7 gesichert':''));
  });
 }else if(tab===3){
  L.push('PERSONAL & AUFENTHALT:');
  people.forEach(p=>{
   const g=npcGoal(p,getDayPhase().key);
   L.push(p.name+' \u2013 '+p.role+' \u00b7 '+(g.act||'')+' ('+(g.loc||'')+')');
  });
  L.push(markus.name+' \u2013 '+markus.role+' \u00b7 Feldbeobachtung (Level 0) \u00b7 Zustand '+
   Math.round(markus.hp)+' %');
 }else if(tab===4){
  L.push('TECHNISCHE BERICHTE:');
  L.push('CHAOS Watchdog: Datenstrom stabil, Ausbaustufe 2 in Arbeit (Darwin).');
  L.push('Level 0 kartiert: '+level0ExploredPct()+' % \u00b7 Pitfall-Gruppen bekannt: '+pitfalls.length+'.');
  L.push('Level 37: '+poolShiftCount+' Becken-Verschiebung(en) seit Erstkontakt.');
  L.push('Bacteria-Sichtungen zur\u00fcckgeschlagen: '+stats.enemiesDefeated+' \u00b7 Markus: '+markus.tranqAmmo+
   ' Bet\u00e4ubungspfeil(e).');
  L.push('Reparaturen & Werkbank-Arbeiten: '+stats.repairs+'.');
  const rq=sideQuests.repair_monitor;
  if(rq&&rq.started&&!rq.done)L.push('',
   'ST\u00d6RUNG: Lagemonitor in der Leitstelle flackert.'+(termOpen&&termOpen.repair?
    ' Dr\u00fccke R zum Reparieren (Werkzeugset + 1 Ersatzteil).':
    ' Reparatur direkt am Lagemonitor.'));
 }else if(tab===5){
  L.push('M.E.G. FELDOPERATIONSZENTRUM','',
   'FELDTEAM-BERICHTE:');
  const reports=megMessages.filter(m=>/Feldteam|Trupp 37|Trupp Fun/.test(m.from));
  if(!reports.length)L.push('Noch keine zusaetzlichen Feldberichte eingegangen.');
  reports.slice(0,8).forEach(m=>L.push('T'+String(m.day).padStart(2,'0')+' · '+m.from+': '+m.subject));
  L.push('','BEKANNTE NOTRATIONS-PUNKTE:');
  WORLD_PICKUPS.filter(p=>p.crate).forEach(p=>{
   const zone=p.zone==='level0'?'Level 0':p.zone==='poolrooms'?'Level 37':'Level Fun';
   L.push(zone+' · '+Math.floor(p.x)+', '+Math.floor(p.y));
  });
  L.push('','Hinweis: Versorgungspunkte sind begrenzt. Bereits gepluenderte Kisten bleiben leer.');
 }
 return L;
}
function drawTerminal(){
 if(!termOpen)return;
 const px=60,py=30,pw=680,ph=460;
 ctx.fillStyle='rgba(7,17,11,.78)';ctx.fillRect(px,py,pw,ph);
 ctx.strokeStyle='#5fd068';ctx.lineWidth=2;ctx.strokeRect(px,py,pw,ph);
 ctx.fillStyle='#0f2416';ctx.fillRect(px+2,py+2,pw-4,30);
 ctx.fillStyle='#7ff08a';ctx.font='bold 13px monospace';
 ctx.fillText('M.E.G. TERMINAL \u00b7 '+termOpen.name.toUpperCase(),px+14,py+22);
 ctx.textAlign='right';ctx.font='11px monospace';
 ctx.fillText('\u2190/\u2192 Bereich \u00b7 \u2191/\u2193 Auswahl \u00b7 Enter \u00d6ffnen \u00b7 Esc Abmelden',
  px+pw-14,py+22);
 ctx.textAlign='left';
 const unread=megMessages.filter(m=>!m.read).length;
 TERM_TABS.forEach((t,i)=>{
  const tabW=102,tabGap=5,tx=px+14+i*(tabW+tabGap),ty=py+42,sel=i===termOpen.tab;
  ctx.fillStyle=sel?'#1f5a2c':'#0f2416';ctx.fillRect(tx,ty,tabW,24);
  ctx.strokeStyle=sel?'#7ff08a':'#2f6b3a';ctx.lineWidth=1;ctx.strokeRect(tx,ty,tabW,24);
  ctx.fillStyle=sel?'#c8ffd0':'#6fbf7a';ctx.font='bold 10px monospace';ctx.textAlign='center';
  ctx.fillText(t+(i===0&&unread?' ('+unread+')':''),tx+tabW/2,ty+16);ctx.textAlign='left';
 });
 const cx=px+16,cy=py+84,cw=pw-32;
 ctx.font='12.5px monospace';
 if(termOpen.tab===0){
  if(!megMessages.length){ctx.fillStyle='#6fbf7a';ctx.fillText('Keine Nachrichten.',cx,cy+10);return;}
  if(termOpen.detail){
   const m=megMessages[termOpen.sel];
   ctx.fillStyle='#c8ffd0';ctx.font='bold 13px monospace';
   ctx.fillText('VON: '+m.from+' \u00b7 TAG '+String(m.day).padStart(2,'0'),cx,cy+10);
   ctx.fillText('BETREFF: '+m.subject,cx,cy+30);
   ctx.fillStyle='#9ee6a6';ctx.font='12.5px monospace';
   wrapText(m.body,cw).slice(0,16).forEach((l,i)=>ctx.fillText(l,cx,cy+60+i*19));
   ctx.fillStyle='#6fbf7a';ctx.fillText('[Enter / R\u00fccktaste] zur\u00fcck zur Liste',cx,py+ph-16);
   return;
  }
  const first=Math.max(0,Math.min(termOpen.sel-8,megMessages.length-16));
  megMessages.slice(first,first+16).forEach((m,k)=>{
   const i=first+k,y=cy+4+k*21,sel=i===termOpen.sel;
   if(sel){ctx.fillStyle='#1f5a2c';ctx.fillRect(cx-4,y-14,cw+8,20);}
   ctx.fillStyle=m.read?'#6fbf7a':'#e6ffe9';ctx.font=(m.read?'':'bold ')+'12.5px monospace';
   ctx.fillText(
    (m.read?'  ':'\u25cf ')+'T'+String(m.day).padStart(2,'0')+'  '+m.from.padEnd(10,' ').slice(0,10)+'  '+m.subject,
    cx,y);
  });
  return;
 }
 const lines=[];
 termLines(termOpen.tab).forEach(l=>{
  if(!l){lines.push('');return;}
  wrapText(l,cw).forEach(w=>lines.push(w));
 });
 lines.slice(0,19).forEach((l,i)=>{
  ctx.fillStyle=/^[A-Z\u00c4\u00d6\u00dc .&:]+:/.test(l)?'#c8ffd0':'#9ee6a6';
  ctx.fillText(l,cx,cy+10+i*19);
 });
}

/* STATISTIKSEITE (K) & LESEANSICHT */
function fmtTime(sec){
 const s=Math.floor(sec),h=Math.floor(s/3600),m=Math.floor(s%3600/60);
 return h+' h '+String(m).padStart(2,'0')+' min'
}
function drawStatsPage(){
 if(!statsOpen)return;
 const px=110,py=40,pw=580,ph=440;
 drawPanel(px,py,pw,ph,'EINSATZPROTOKOLL \u00b7 STATISTIK','K / Esc: Schlie\u00dfen');
 const lvl=stats.levelsVisited.map(z=>({
  base:'M.E.G.-Basis',level0:'Level 0',poolrooms:'Level 37',fun:'Level Fun'
 }[z])).join(', ');
 const sqDone=SIDE_QUESTS.filter(q=>sideQuests[q.id]&&sideQuests[q.id].done).length;
 const rows=[
  ['Spielzeit',fmtTime(stats.playSeconds)],
  ['Spieltag',String(dayNumber())],
  ['Zur\u00fcckgelegte Distanz',Math.round(stats.distance*M_PER_TILE)+' m'],
  ['Erkundete Level',lvl],
  ['Level 0 kartiert',level0ExploredPct()+' %'],
  ['Abgeschlossene Missionen',completedMissions.size+' / '+MISSIONS.length],
  ['Nebenaufgaben erledigt',sqDone+' / '+SIDE_QUESTS.length],
  ['Gefundene Items',String(stats.itemsFound)],
  ['Besiegte Gegner (Bacteria)',String(stats.enemiesDefeated)],
  ['Besuchte R\u00e4ume',stats.roomsVisited.length+' / '+rooms.length],
  ['Rang \u00b7 Anerkennung',rank+' \u00b7 '+reputation+' Pkt.'],
  ['Vertrauen Leon',Math.round(leonBond)+' / 100'],
  ['Kondition',fitness+' / 15'],
  ['Werkbank & Reparaturen',String(stats.repairs)],
  ['Gemeinsame Spielrunden',String(stats.gamesPlayed)]
 ];
 rows.forEach(([k,v],i)=>{
  const y=py+62+i*24;
  if(i%2===0){ctx.fillStyle='#141d17';ctx.fillRect(px+16,y-16,pw-32,23);}
  ctx.fillStyle='#9eafa1';ctx.font='13px system-ui';ctx.fillText(k,px+26,y);
  ctx.fillStyle='#e8eee7';ctx.font='bold 13px system-ui';
  ctx.textAlign='right';ctx.fillText(v,px+pw-26,y);ctx.textAlign='left';
 });
}
function drawReader(){
 if(!readerOpen)return;
 const px=90,py=40,pw=620,ph=440;
 ctx.fillStyle='#ece4cc';ctx.fillRect(px,py,pw,ph);
 ctx.strokeStyle='#6b5a3a';ctx.lineWidth=3;ctx.strokeRect(px,py,pw,ph);
 ctx.fillStyle='#3a2f1e';ctx.font='bold 15px system-ui';ctx.fillText(readerOpen.title,px+28,py+34);
 ctx.fillStyle='#b9a77f';ctx.fillRect(px+28,py+44,pw-56,2);
 const pages=readerOpen.pages;
 ctx.fillStyle='#2e2618';ctx.font='13.5px system-ui';
 (pages[readerOpen.page]||pages[0]).forEach((l,i)=>ctx.fillText(l,px+30,py+72+i*20,pw-60));
 ctx.fillStyle='#6b5a3a';ctx.font='11.5px system-ui';
 ctx.fillText('Seite '+(readerOpen.page+1)+' / '+pages.length+
  ' \u00b7 \u2190/\u2192 bl\u00e4ttern \u00b7 E / Esc schlie\u00dfen',px+28,py+ph-16);
}

/* HUD-ERGAENZUNGEN & KOMPASS */
function hudPill(x,y,text,bg,fg){
 ctx.font='bold 11px system-ui';
 const w=ctx.measureText(text).width+16;
 ctx.fillStyle=bg;ctx.fillRect(x,y,w,20);
 ctx.fillStyle=fg;ctx.fillText(text,x+8,y+14);
}
function drawHudExtras(){
 if(!started||!mainMenu.classList.contains('hidden')||uiOpen())return;
 let y=402;
 const unread=megMessages.filter(m=>!m.read).length;
 if(unread){
  hudPill(12,y,'\u2709 '+unread+' neue Nachricht'+(unread>1?'en':'')+(hasItem('funkgeraet')?' (N)':''),
   'rgba(20,50,28,.88)','#bff5c4');
  y-=24;
 }
 if(injuries.length){
  hudPill(12,y,'\u271a '+injuries.map(j=>INJURY_TYPES[j.type].label).join(', '),'rgba(80,24,24,.88)','#ffd6d0');
  y-=24;
 }
 if((worldZone==='level0'||worldZone==='poolrooms')&&hasItem('taschenlampe')){
  hudPill(12,y,'Lampe '+Math.round(torchCharge)+' %',torchCharge<20?'rgba(90,60,10,.9)':'rgba(30,30,20,.85)',
   torchCharge<20?'#ffd27a':'#f0e9b2');
 }
}
function drawLevel0Compass(){
 if(worldZone!=='level0'||!started||uiOpen())return;
 const ex=level0Exit();
 if(!ex)return;
 const dx=ex.x+.5-player.x,dy=ex.y+.5-player.y,ang=Math.atan2(dy,dx),dist=Math.round(hyp(dx,dy)*2);
 const cx=560,cy=488;
 ctx.fillStyle='rgba(14,16,10,.82)';ctx.beginPath();ctx.arc(cx,cy,17,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#b8d49b';ctx.lineWidth=1.5;ctx.stroke();
 ctx.save();ctx.translate(cx,cy);ctx.rotate(ang);
 ctx.fillStyle='#b8d49b';
 ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-6,-6);ctx.lineTo(-3,0);ctx.lineTo(-6,6);ctx.closePath();ctx.fill();
 ctx.restore();
 ctx.fillStyle='#d8e6c4';ctx.font='bold 10px system-ui';ctx.fillText('GARAGE '+dist+' m',cx+22,cy+4);
 ctx.lineWidth=1;
}

/* MISSIONSLOGBUCH (J) MIT REITER FUER NEBENAUFGABEN */
function drawSideQuestLog(){
const px=64,py=46,pw=672,ph=428;
const done=SIDE_QUESTS.filter(q=>sideQuests[q.id]&&sideQuests[q.id].done).length;
drawPanel(px,py,pw,ph,'NEBENAUFGABEN \u00b7 '+done+'/'+SIDE_QUESTS.length+' ERLEDIGT',
 'Tab / A/D: Hauptmissionen \u00b7 W/S: w\u00e4hlen \u00b7 J: Schlie\u00dfen');
const lx=px+14,ly=py+46,lw=248,listH=362,qStart=Math.max(0,Math.min(missionScroll,Math.max(0,SIDE_QUESTS.length-8)));
ctx.save();ctx.beginPath();ctx.rect(lx,ly,lw,listH);ctx.clip();
SIDE_QUESTS.forEach((q,i)=>{
 if(i<qStart||i>=qStart+8)return;
 const st=sideQuests[q.id]||{},sy=ly+(i-qStart)*45,sel=i===missionSel;
 ctx.fillStyle=sel?'#2a3e2f':'#162019';ctx.fillRect(lx,sy,lw,40);
 ctx.strokeStyle=sel?'#f0e9b2':(st.done?'#6e9e75':'#364a3c');ctx.lineWidth=sel?2:1.2;ctx.strokeRect(lx,sy,lw,40);
 ctx.fillStyle=st.done?'#8fd178':(st.started?'#f0e9b2':'#9eafa1');ctx.font='bold 9.5px system-ui';
 ctx.fillText(st.done?'[ERLEDIGT]':(st.started?'[AKTIV]':'[NOCH NICHT ANGENOMMEN]'),lx+8,sy+13);
 ctx.fillStyle='#e8eee7';ctx.font='bold 11px system-ui';ctx.fillText(q.title,lx+8,sy+28);
});ctx.restore();
if(SIDE_QUESTS.length>8){
 const sh=listH*8/SIDE_QUESTS.length;
 ctx.fillStyle='#26392b';ctx.fillRect(lx+lw-4,ly,3,listH);
 ctx.fillStyle='#a8c68d';ctx.fillRect(lx+lw-4,ly+qStart/(SIDE_QUESTS.length-8)*(listH-sh),3,sh);
}
const rx=lx+lw+14,ry=ly,rw=pw-(rx-px)-14,rh=362;
ctx.fillStyle='#141d17';ctx.fillRect(rx,ry,rw,rh);
ctx.strokeStyle='#3b5242';ctx.lineWidth=1.5;ctx.strokeRect(rx,ry,rw,rh);
const q=SIDE_QUESTS[missionSel]||SIDE_QUESTS[0],st=sideQuests[q.id]||{};
ctx.fillStyle='#b8d49b';ctx.font='bold 15px system-ui';ctx.fillText(q.title,rx+14,ry+24);
ctx.fillStyle='#9eafa1';ctx.font='12px system-ui';
ctx.fillText('Auftraggeber: '+q.giver+' \u00b7 Status: '+
 (st.done?'Erledigt':(st.started?'Aktiv':'Sprich mit '+q.giver)),rx+14,ry+42);
ctx.fillStyle='#d5e0d4';ctx.font='12.5px system-ui';
let cy=ry+66;
wrapText(q.desc,rw-28).slice(0,5).forEach(l=>{ctx.fillText(l,rx+14,cy);cy+=18;});
cy+=8;ctx.fillStyle='#b8d49b';ctx.font='bold 12px system-ui';ctx.fillText('ZIELE:',rx+14,cy);cy+=18;
q.steps.forEach(s=>{
 const ok=st.done||(st.started&&s.done(st));
 ctx.fillStyle=ok?'#8fd178':'#c5d3c6';ctx.font='11.5px system-ui';
 ctx.fillText((ok?'[\u2713] ':'[ ] ')+s.label,rx+14,cy);cy+=17;
});
ctx.fillStyle='#213025';ctx.fillRect(rx+12,ry+rh-52,rw-24,40);
ctx.fillStyle='#f0e9b2';ctx.font='bold 11.5px system-ui';ctx.fillText('BELOHNUNG:',rx+18,ry+rh-35);
ctx.fillStyle='#e8eee7';ctx.font='11.5px system-ui';ctx.fillText(q.reward,rx+18,ry+rh-19);
ctx.lineWidth=1;
}
function drawMissionLog(){
if(!missionOpen)return;
if(missionTab===1){drawSideQuestLog();return;}
const px=64,py=46,pw=672,ph=428;
ctx.fillStyle='rgba(10,16,12,.96)';ctx.fillRect(px,py,pw,ph);
ctx.strokeStyle='#58704f';ctx.lineWidth=2;ctx.strokeRect(px,py,pw,ph);
ctx.fillStyle='#243529';ctx.fillRect(px+2,py+2,pw-4,34);
ctx.fillStyle='#b8d49b';ctx.font='bold 14px system-ui';
ctx.fillText('M.E.G. MISSIONSLOGBUCH \u00b7 '+completedMissions.size+'/'+MISSIONS.length+' ABGESCHLOSSEN',px+16,py+24);
ctx.fillStyle='#9eafa1';ctx.font='12px system-ui';ctx.textAlign='right';
ctx.fillText('Tab / A/D: Nebenaufgaben \u00b7 W/S: w\u00e4hlen \u00b7 J: Schlie\u00dfen',px+pw-16,py+24);
ctx.textAlign='left';

const lx=px+14,ly=py+46,lw=248,listH=362,mStart=Math.max(0,Math.min(missionScroll,Math.max(0,MISSIONS.length-8)));
ctx.save();ctx.beginPath();ctx.rect(lx,ly,lw,listH);ctx.clip();
MISSIONS.forEach((m,i)=>{
if(i<mStart||i>=mStart+8)return;
const sy=ly+(i-mStart)*45;
const isDone=completedMissions.has(m.id);
const isAct=i===activeMissionIdx&&!isDone;
const isSel=i===missionSel;
ctx.fillStyle=isSel?'#2a3e2f':'#162019';
ctx.fillRect(lx,sy,lw,40);
ctx.strokeStyle=isSel?'#f0e9b2':(isDone?'#6e9e75':'#364a3c');
ctx.lineWidth=isSel?2:1.2;
ctx.strokeRect(lx,sy,lw,40);
ctx.fillStyle=isDone?'#8fd178':(isAct?'#f0e9b2':'#9eafa1');
ctx.font='bold 9.5px system-ui';
ctx.fillText(isDone?'[ABGESCHLOSSEN]':(isAct?'[AKTIV]':'[OFFEN]'),lx+8,sy+13);
ctx.fillStyle='#e8eee7';ctx.font='bold 11px system-ui';
ctx.fillText(m.title.replace(/^(?:Kapitel \d+ \u00b7 )?Mission \d+ \u2014 /,'M'+(i+1)+': '),lx+8,sy+28);
});ctx.restore();
if(MISSIONS.length>8){
 const sh=listH*8/MISSIONS.length;
 ctx.fillStyle='#26392b';ctx.fillRect(lx+lw-4,ly,3,listH);
 ctx.fillStyle='#a8c68d';ctx.fillRect(lx+lw-4,ly+mStart/(MISSIONS.length-8)*(listH-sh),3,sh);
}

const rx=lx+lw+14,ry=ly,rw=pw-(rx-px)-14,rh=362;
ctx.fillStyle='#141d17';ctx.fillRect(rx,ry,rw,rh);
ctx.strokeStyle='#3b5242';ctx.lineWidth=1.5;ctx.strokeRect(rx,ry,rw,rh);

const m=MISSIONS[missionSel]||MISSIONS[0];
const mDone=completedMissions.has(m.id);
ctx.fillStyle='#b8d49b';
let titlePx=15;ctx.font='bold 15px system-ui';
while(titlePx>10&&ctx.measureText(m.title).width>rw-28){titlePx--;ctx.font='bold '+titlePx+'px system-ui';}
ctx.fillText(m.title,rx+14,ry+24);
ctx.fillStyle='#9eafa1';ctx.font='12px system-ui';
ctx.fillText('Auftraggeber: '+m.giver+' \u00b7 Status: '+(mDone?'Abgeschlossen':'Aktiv'),rx+14,ry+42);

ctx.fillStyle='#d5e0d4';ctx.font='12.5px system-ui';
let cy=ry+66;
wrapText(m.desc,rw-28).slice(0,6).forEach(l=>{ctx.fillText(l,rx+14,cy);cy+=18;});

cy+=8;
ctx.fillStyle='#b8d49b';ctx.font='bold 12px system-ui';
ctx.fillText('ZIELE & FORTSCHRITT:',rx+14,cy);cy+=18;
m.steps.forEach(st=>{
const ok=mDone||st.done(mState);
ctx.fillStyle=ok?'#8fd178':'#c5d3c6';
ctx.font='11.5px system-ui';
wrapText((ok?'[\u2713] ':'[ ] ')+st.label,rw-28).forEach(l=>{ctx.fillText(l,rx+14,cy);cy+=16;});
});

ctx.fillStyle='#213025';ctx.fillRect(rx+12,ry+rh-52,rw-24,40);
ctx.fillStyle='#f0e9b2';ctx.font='bold 11.5px system-ui';
ctx.fillText('BELOHNUNG:',rx+18,ry+rh-35);
ctx.fillStyle='#e8eee7';ctx.font='11.5px system-ui';
ctx.fillText(m.rewardText,rx+18,ry+rh-19);
ctx.lineWidth=1;
}
/* EXPEDITIONS-AUSWERTUNGSBERICHT */
function drawExpeditionReport(){
if(!reportModalData)return;
const r=reportModalData;
const px=130,py=74,pw=540,ph=368;
ctx.fillStyle='rgba(10,16,12,.97)';ctx.fillRect(px,py,pw,ph);
ctx.strokeStyle='#b8d49b';ctx.lineWidth=2;ctx.strokeRect(px,py,pw,ph);
ctx.fillStyle='#243529';ctx.fillRect(px+2,py+2,pw-4,36);
ctx.fillStyle='#b8d49b';ctx.font='bold 15px system-ui';
ctx.fillText('M.E.G. EXPEDITIONS-AUSWERTUNG',px+18,py+25);

ctx.fillStyle='#e8eee7';ctx.font='13px system-ui';
let y=py+62;
const rows=[
['Erf\u00fcllte Missionsziele:',r.goalsSummary],
['Gefundene Gegenst\u00e4nde:',r.itemsSummary],
['Verbrauchte Vorr\u00e4te:',r.suppliesUsed+' Einheit(en)'],
['Dauer der Expedition:',r.durationMin+' Spielminuten'],
['Teamstatus:',r.teamStatus],
['Erhaltene Anerkennung:', '+'+r.repAwarded+' Pkt. (Gesamt: '+reputation+' Pkt.)']
];
rows.forEach(([k,v])=>{
ctx.fillStyle='#9eafa1';ctx.font='bold 13px system-ui';ctx.fillText(k,px+22,y);
ctx.fillStyle='#e8eee7';ctx.font='13px system-ui';ctx.fillText(v,px+215,y);
y+=34;
});

ctx.fillStyle='#213025';ctx.fillRect(px+20,py+ph-68,pw-40,46);
ctx.fillStyle='#f0e9b2';ctx.font='bold 12px system-ui';
ctx.fillText('HINWEIS:',px+30,py+ph-48);
ctx.fillStyle='#d5e0d4';ctx.font='12px system-ui';
ctx.fillText('Melde dich bei Elena in der Leitstelle f\u00fcr den offiziellen Abschluss.',px+30,py+ph-31);
ctx.fillStyle='#9eafa1';ctx.font='11.5px system-ui';ctx.textAlign='right';
ctx.fillText('[E / Enter / Esc: Bericht schlie\u00dfen]',px+pw-20,py+ph-10);
ctx.textAlign='left';ctx.lineWidth=1;
}

/* MINIKARTE / ERKUNDUNGSKARTE (BACTERIA BLEIBT VERBORGEN) */
// Neue Erkundung wird gesammelt in die Minimap uebernommen, statt sie pro Tile neu zu rendern.
let miniMapDirty=true,miniMapLastBuild=0;
const miniCache={key:'',cv:document.createElement('canvas')};
function miniLayer(w,h,key,colorAt){
 // Sichtbare Spielwelt bleibt fluessig; Karten-Updates werden auf 2x pro Sekunde begrenzt.
 const now=performance.now(),keyChanged=miniCache.key!==key;
 if(keyChanged||(miniMapDirty&&now-miniMapLastBuild>500)){
  const cv=miniCache.cv;cv.width=w;cv.height=h;
  const g=cv.getContext('2d'),img=g.createImageData(w,h),d=img.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const c=colorAt(x,y),i=(y*w+x)*4;
   d[i]=c>>16&255;d[i+1]=c>>8&255;d[i+2]=c&255;d[i+3]=255;
  }
  g.putImageData(img,0,0);miniCache.key=key;miniMapDirty=false;miniMapLastBuild=now;
 }
 return miniCache.cv;
}
function blitMini(cv,mx,my,m){
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(cv,mx,my,cv.width*m,cv.height*m);
 ctx.imageSmoothingEnabled=true;
}
// Mit den endlosen Sektoren waechst die Karte;
// die Minikarte zeigt hoechstens die Startgroesse als Fenster um den Spieler.
function miniView(w,h,vw,vh){
 const cw=Math.min(w,vw),ch=Math.min(h,vh);
 return {
  ox:Math.max(0,Math.min(w-cw,Math.floor(player.x-cw/2))),
  oy:Math.max(0,Math.min(h-ch,Math.floor(player.y-ch/2))),
  cw,ch
 };
}
function blitMiniView(cv,v,mx,my,m){
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(cv,v.ox,v.oy,v.cw,v.ch,mx,my,v.cw*m,v.ch*m);
 ctx.imageSmoothingEnabled=true;
}
function inMiniView(v,x,y){return x>=v.ox&&y>=v.oy&&x<v.ox+v.cw&&y<v.oy+v.ch;}
function drawMini(){
if(worldZone==='fun'){
const m=3,v=miniView(WF,HF,44,30),mx=800-v.cw*m-10,my=10;
ctx.fillStyle='rgba(25,12,28,.88)';ctx.fillRect(mx-4,my-4,v.cw*m+8,v.ch*m+8);
blitMiniView(miniLayer(WF,HF,'fun|'+WF+'x'+HF+'|'+funExpansions,(x,y)=>!exploredFunTiles.has(x+','+y)?0x1a111c:
 (MAP_FUN[y][x]==='#'?0x49354e:0xd9a5d5)),v,mx,my,m);
ctx.fillStyle='#fff';ctx.fillRect(mx+(Math.floor(player.x)-v.ox)*m-1,my+(Math.floor(player.y)-v.oy)*m-1,m+2,m+2);
return;
}
if(worldZone==='poolrooms'){
const m=2.8,v=miniView(WP,HP,56,36),mx=800-v.cw*m-10,my=10;
ctx.fillStyle='rgba(10,24,28,.86)';ctx.fillRect(mx-4,my-4,v.cw*m+8,v.ch*m+8);
blitMiniView(miniLayer(WP,HP,'pool|'+WP+'x'+HP+'|'+poolExpansions+'|'+poolShiftCount+'|'+worldSeed,(x,y)=>{
 if(!exploredPoolTiles.has(x+','+y))return 0x102226;
 const ch=MAP_POOL[y][x],d=poolDepth[y]?poolDepth[y][x]:0;
 return ch==='#'?0x668990:(ch==='L'?0xf0e9b2:(d===2?0x1d8ca6:(d===1?0x4ac2d6:0xcde8eb)));
}),v,mx,my,m);
ctx.fillStyle='#fff';ctx.fillRect(mx+(Math.floor(player.x)-v.ox)*m-1,my+(Math.floor(player.y)-v.oy)*m-1,m+2,m+2);
ctx.strokeStyle='#9cf6ff';ctx.lineWidth=1;
ctx.strokeRect(mx+(camX/tile-v.ox)*m,my+(camY/tile-v.oy)*m,Math.min(WP,20)*m,Math.min(HP,13)*m);
return;
}
if(worldZone==='level0'){
const m=2.3,v=miniView(W0,H0,72,46),mx=800-v.cw*m-10,my=10;
ctx.fillStyle='rgba(14,16,10,.86)';ctx.fillRect(mx-4,my-4,v.cw*m+8,v.ch*m+8);
blitMiniView(miniLayer(W0,H0,'l0|'+W0+'x'+H0+'|'+level0Expansions+'|'+worldSeed,(x,y)=>{
 if(!exploredTiles.has(x+','+y))return 0x1b1d14;
 const ch=MAP0[y][x];
 return ch==='#'?0x6b6236:
  (ch==='R'?0x7ec487:
  (ch==='P'?0x58d5e5:
  (ch==='D'?0x9a8250:
  (isDarkTile(x,y)?0x736c44:0xc9be7d))));
}),v,mx,my,m);
const ox=mx-v.ox*m,oy=my-v.oy*m;
pitfalls.forEach(p=>{
if(inMiniView(v,p.x,p.y)&&exploredTiles.has(p.x+','+p.y)){ctx.fillStyle='#d96848';ctx.fillRect(ox+p.x*m,oy+p.y*m,m,m);}
});
activePickups().forEach(p=>{
const px=Math.floor(p.x),py=Math.floor(p.y);
if(inMiniView(v,px,py)&&exploredTiles.has(px+','+py)){ctx.fillStyle='#fff3a8';ctx.fillRect(ox+px*m,oy+py*m,m,m);}
});
if(!markusAtBase&&inMiniView(v,Math.floor(markus.x),Math.floor(markus.y))&&
 (markusPing>0||exploredTiles.has(Math.floor(markus.x)+','+Math.floor(markus.y)))){
const big=markusPing>0&&Math.floor(performance.now()/300)%2===0;
ctx.fillStyle='#6be0b4';
ctx.fillRect(ox+Math.floor(markus.x)*m-(big?2:0),oy+Math.floor(markus.y)*m-(big?2:0),m+1+(big?4:0),m+1+(big?4:0));
}
// Bacteria wird bewusst NICHT auf der Minimap/Erkundungskarte eingezeichnet
ctx.fillStyle='#fff';ctx.fillRect(ox+Math.floor(player.x)*m-1,oy+Math.floor(player.y)*m-1,m+2,m+2);
ctx.strokeStyle='#f0e9b2';ctx.lineWidth=1;
ctx.strokeRect(ox+camX/tile*m,oy+camY/tile*m,Math.min(W0,20)*m,Math.min(H0,13)*m);
return;
}
const m=3,mx=800-W*m-10,my=10;
ctx.fillStyle='rgba(10,16,12,.78)';ctx.fillRect(mx-4,my-4,W*m+8,H*m+8);
blitMini(miniLayer(W,H,'base',(x,y)=>map[y][x]==='#'?(doorAt(x,y)?0x9a6a35:0x4a5143):0x8d9279),mx,my,m);
activePickups().forEach(p=>{ctx.fillStyle='#f0e9b2';ctx.fillRect(mx+Math.floor(p.x)*m,my+Math.floor(p.y)*m,m,m)});
people.forEach(p=>{ctx.fillStyle=p.color;ctx.fillRect(mx+Math.floor(p.x)*m,my+Math.floor(p.y)*m,m,m)});
ctx.fillStyle='#fff';ctx.fillRect(mx+Math.floor(player.x)*m-1,my+Math.floor(player.y)*m-1,m+2,m+2);
ctx.strokeStyle='#f0e9b2';ctx.lineWidth=1;ctx.strokeRect(mx+camX/tile*m,my+camY/tile*m,20*m,13*m);
}

/* SEITENLEISTEN-LAYOUT */
// Die Seitenkonsolen passen nur in die freien Raender neben dem Bild; sonst bleiben sie aus.
function layoutSidePanels(){
 const r=c.getBoundingClientRect(),s=Math.min(r.width/800,r.height/520),room=(r.width-800*s)/2-16;
 c.parentElement.classList.toggle('no-sidepanels',room<160);
 document.querySelectorAll('.meg-sidepanel').forEach(el=>{el.style.width=Math.min(270,Math.max(0,room))+'px';});
}

/* WEB-AUDIO SOUND- & ATMOSPHAEREN-SYSTEM */
let soundEnabled=true,musicEnabled=true,musicVol=0.7,audioCtx=null,ambTimer=0;
let radioPlaying=false,radioTimer=0,radioNoteIndex=0;
let musicNodes=null,musicZone=null,musicGain=null;

function ensureAudio(){
if(!soundEnabled&&!musicEnabled)return null;
if(!audioCtx){
const AC=window.AudioContext||window.webkitAudioContext;
if(AC)audioCtx=new AC();
}
if(audioCtx&&audioCtx.state!=='running')audioCtx.resume().catch(()=>{});
return audioCtx;
}

/* PROZEDURALE ATMOSPHAERISCHE MUSIK */
function stopMusic(){
if(!musicNodes)return;
try{
 musicNodes.forEach(n=>{try{n.stop();}catch(e){} try{n.disconnect();}catch(e){}});
}catch(e){}
musicNodes=null;
if(musicGain){try{musicGain.disconnect();}catch(e){} musicGain=null;}
musicZone=null;
}
function startMusicForZone(zone){
if(!musicEnabled){stopMusic();return;}
const ac=ensureAudio();if(!ac)return;
if(musicZone===zone&&musicNodes)return; // das passende Klangbett laeuft bereits
stopMusic();
musicZone=zone;
musicGain=ac.createGain();
musicGain.gain.setValueAtTime(0.0001,ac.currentTime);
musicGain.connect(ac.destination);
const targetVol=0.028*musicVol;
musicGain.gain.linearRampToValueAtTime(targetVol,ac.currentTime+2.2);

const nodes=[];
const now=ac.currentTime;

if(zone==='base'){
 // Warme, ruhige Basis-Ambient: langsame Pad-Toene
 const freqs=[110,164.81,196,246.94]; // A2 E3 G3 B3
 freqs.forEach((f,i)=>{
  const o=ac.createOscillator();
  const g=ac.createGain();
  const ftr=ac.createBiquadFilter();
  o.type=i%2===0?'sine':'triangle';
  o.frequency.value=f;
  ftr.type='lowpass';ftr.frequency.value=600+i*80;
  g.gain.value=0.22-i*0.03;
  o.connect(ftr);ftr.connect(g);g.connect(musicGain);
  o.start(now);
  // sanftes Tremolo
  const lfo=ac.createOscillator();
  const lfoG=ac.createGain();
  lfo.frequency.value=0.05+i*0.02;
  lfoG.gain.value=0.04;
  lfo.connect(lfoG);lfoG.connect(g.gain);
  lfo.start(now);
  nodes.push(o,lfo);
 });
}else if(zone==='level0'){
 // Liminal / Dreamcore: duenne, melancholische Intervalle
 const freqs=[98,146.83,174.61,220]; // G2 D3 F3 A3
 freqs.forEach((f,i)=>{
  const o=ac.createOscillator();
  const g=ac.createGain();
  const ftr=ac.createBiquadFilter();
  o.type='sine';
  o.frequency.value=f;
  ftr.type='lowpass';ftr.frequency.value=420;
  g.gain.value=0.18-i*0.025;
  o.connect(ftr);ftr.connect(g);g.connect(musicGain);
  o.start(now);
  const lfo=ac.createOscillator();
  const lfoG=ac.createGain();
  lfo.frequency.value=0.03+i*0.015;
  lfoG.gain.value=0.05;
  lfo.connect(lfoG);lfoG.connect(g.gain);
  lfo.start(now);
  nodes.push(o,lfo);
 });
 // leiser hoher Gloeckchen-Hauch
 const bell=ac.createOscillator();
 const bg=ac.createGain();
 bell.type='sine';bell.frequency.value=523.25;
 bg.gain.value=0.04;
 bell.connect(bg);bg.connect(musicGain);
 bell.start(now);
 nodes.push(bell);
}else if(zone==='poolrooms'){
 // Tuerkises Wasser-Ambient: weiche, schwebende Toene
 const freqs=[130.81,164.81,196,261.63];
 freqs.forEach((f,i)=>{
  const o=ac.createOscillator();
  const g=ac.createGain();
  const ftr=ac.createBiquadFilter();
  o.type='sine';
  o.frequency.value=f;
  ftr.type='lowpass';ftr.frequency.value=700;
  g.gain.value=0.16-i*0.02;
  o.connect(ftr);ftr.connect(g);g.connect(musicGain);
  o.start(now);
  const lfo=ac.createOscillator();
  const lfoG=ac.createGain();
  lfo.frequency.value=0.04+i*0.01;
  lfoG.gain.value=0.035;
  lfo.connect(lfoG);lfoG.connect(g.gain);
  lfo.start(now);
  nodes.push(o,lfo);
 });
}
musicNodes=nodes;
}
// Die Musik laeuft auch hinter dem Menue weiter; sie endet erst, wenn kein Spiel laeuft.
function updateMusicProcedural(){
if(!started){
 if(musicNodes)stopMusic();
 return;
}
const z=worldZone||'base';
if(musicEnabled){
 if(musicZone!==z||!musicNodes)startMusicForZone(z);
}else if(musicNodes){
 stopMusic();
}
}

/* COMFORT CHAIN (Level 0) - assets/comfort-chain.mp3, sauberes Ein-/Ausblenden, nie doppelt */
let comfortEl=null,comfortAudio=null,comfortVol=0,comfortT=performance.now(),comfortFailed=false;
function comfortUrl(){
return 'assets/comfort-chain.mp3';
}
function updateComfortChain(want){
const now=performance.now(),dt=Math.min(.1,(now-comfortT)/1000);comfortT=now;
const on=want&&musicEnabled&&musicVol>0;
const target=on?Math.min(1,musicVol*0.85):0;
if(on&&!comfortEl){
 if(comfortFailed)return false;
 if(!comfortAudio){
  comfortAudio=new Audio(comfortUrl());
  comfortAudio.onerror=()=>{comfortFailed=true;comfortEl=null;};
  comfortAudio.loop=true;comfortAudio.preload='auto';
 }
 comfortEl=comfortAudio;comfortEl.currentTime=0;comfortVol=0;comfortEl.volume=0;
 comfortEl.play().then(()=>{try{msg.textContent='\u266a Comfort Chain'}catch(e){}}).catch(()=>{});
}
if(comfortEl){
// iOS ignoriert volume-Schreibzugriffe und liefert immer 1 zurueck; die Blende laeuft daher ueber comfortVol
comfortVol+=Math.sign(target-comfortVol)*Math.min(Math.abs(target-comfortVol),dt*0.6);
comfortVol=Math.max(0,Math.min(1,comfortVol));
comfortEl.volume=comfortVol;
const v=comfortVol;
if(comfortEl.paused&&target>0&&document.visibilityState==='visible')comfortEl.play().catch(()=>{});
if(target===0&&v<=0.002){comfortEl.pause();comfortEl=null;}
}
return on&&!!comfortEl;
}
['pointerdown','pointerup','keydown'].forEach(ev=>document.addEventListener(ev,()=>{
 if(comfortEl&&comfortEl.paused&&musicEnabled&&document.visibilityState==='visible')comfortEl.play().catch(()=>{});
},{passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&comfortEl)comfortEl.pause();});
function updateMusic(){
const active=started&&worldZone==='level0';
if(updateComfortChain(active)){if(musicNodes)stopMusic();return;}
updateMusicProcedural();
}
function setMusicVolume(v){
musicVol=Math.max(0,Math.min(1,v));
if(musicGain&&audioCtx)musicGain.gain.setTargetAtTime(0.028*musicVol,audioCtx.currentTime,0.3);
}

function playTone(freq,dur,type='sine',vol=0.04,slide=0){
if(!soundEnabled)return;
const ac=ensureAudio();if(!ac)return;
const now=ac.currentTime;
const osc=ac.createOscillator(),gain=ac.createGain();
osc.type=type;
osc.frequency.setValueAtTime(freq,now);
if(slide)osc.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),now+dur);
gain.gain.setValueAtTime(vol,now);
gain.gain.exponentialRampToValueAtTime(0.0008,now+dur);
osc.connect(gain);gain.connect(ac.destination);
osc.start(now);osc.stop(now+dur);
}
/* BACTERIA: EIGENE, PROZEDURALE MONSTER-SOUNDS -- KEINE EXTERNEN AUDIO-DATEIEN */
function playBacteriaSound(kind='growl'){
 if(!soundEnabled)return;
 const ac=ensureAudio();if(!ac)return;
 const now=ac.currentTime;
 const duration=kind==='spawn'?0.82:(kind==='defeat'?0.9:(kind==='alert'?0.52:(kind==='attack'?0.34:0.72)));
 const peak=kind==='alert'?0.052:(kind==='attack'?0.06:0.045);
 const master=ac.createGain();
 master.gain.setValueAtTime(0.0001,now);
 master.gain.linearRampToValueAtTime(peak,now+0.035);
 master.gain.exponentialRampToValueAtTime(0.0001,now+duration);
 master.connect(ac.destination);
 const osc=ac.createOscillator(),og=ac.createGain(),filter=ac.createBiquadFilter();
 osc.type=kind==='alert'?'triangle':'sawtooth';
 const startFreq=kind==='alert'?142:(kind==='attack'?92:(kind==='spawn'?48:kind==='defeat'?108:58));
 const endFreq=kind==='alert'?72:(kind==='attack'?38:(kind==='spawn'?31:kind==='defeat'?29:34));
 osc.frequency.setValueAtTime(startFreq,now);
 osc.frequency.exponentialRampToValueAtTime(endFreq,now+duration);
 filter.type='lowpass';filter.frequency.setValueAtTime(kind==='alert'?900:kind==='attack'?520:230,now);
 filter.frequency.exponentialRampToValueAtTime(95,now+duration);
 og.gain.value=0.72;
 osc.connect(filter);filter.connect(og);og.connect(master);
 osc.start(now);osc.stop(now+duration);
 // Kurzer, gefilterter Luft-/Faserschaber -- nur ein kleiner Arbeitsspeicher-Puffer
 const frames=Math.max(1,Math.floor(ac.sampleRate*Math.min(0.24,duration)));
 const buffer=ac.createBuffer(1,frames,ac.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<frames;i++)data[i]=(Math.random()*2-1)*(1-i/frames);
 const noise=ac.createBufferSource(),ng=ac.createGain(),nf=ac.createBiquadFilter();
 noise.buffer=buffer;nf.type='bandpass';nf.frequency.value=kind==='alert'?680:kind==='attack'?420:310;nf.Q.value=0.7;
 ng.gain.setValueAtTime(kind==='attack'?0.62:0.38,now);
 ng.gain.exponentialRampToValueAtTime(0.0001,now+Math.min(duration,0.28));
 noise.connect(nf);nf.connect(ng);ng.connect(master);noise.start(now);noise.stop(now+Math.min(duration,0.24));
}

/* TUERGERAEUSCHE: LABORTUER IN DER BASIS, KNARRENDE TUER IN DEN BACKROOMS */
function playDoorSound(spooky){
 const ac=ensureAudio();if(!ac)return;
 const t=ac.currentTime+0.01,out=ac.destination;
 const env=(g,at,vol,attack,dur)=>{
  g.gain.setValueAtTime(0.0001,at);
  g.gain.linearRampToValueAtTime(vol,at+attack);
  g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
 };
 const noise=(at,dur,type,freq,q,vol)=>{
  const n=Math.max(1,Math.floor(ac.sampleRate*dur)),buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
  src.buffer=buf;f.type=type;f.frequency.value=freq;f.Q.value=q;env(g,at,vol,Math.min(0.02,dur/4),dur);
  src.connect(f);f.connect(g);g.connect(out);src.start(at);src.stop(at+dur);
 };
 const tone=(at,dur,type,f0,f1,vol)=>{
  const o=ac.createOscillator(),g=ac.createGain();o.type=type;
  o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+dur);env(g,at,vol,0.008,dur);
  o.connect(g);g.connect(out);o.start(at);o.stop(at+dur);
 };
 // Klinke und Schloss: zwei kurze Klicks
 noise(t,0.025,'bandpass',2600,4,0.16);
 noise(t+0.07,0.04,'bandpass',1500,3,0.13);
 if(!spooky){
  // Labortuer: Luftzug beim Aufschwingen, dann ein weicher Anschlag
  noise(t+0.1,0.32,'bandpass',650,0.8,0.05);
  tone(t+0.4,0.14,'sine',120,70,0.06);
  return;
 }
 // Scharnier im Haftgleiten: ein ruckelnder Impulszug durch zwei enge Resonanzfilter
 const dur=1.05,o=ac.createOscillator(),g=ac.createGain(),f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter();
 o.type='sawtooth';
 let hz=48;
 for(let k=0;k*0.035<dur;k++){
  hz=Math.max(26,Math.min(85,hz+(Math.random()-0.5)*22));
  o.frequency.setValueAtTime(hz,t+0.12+k*0.035);
 }
 f1.type='bandpass';f1.frequency.value=780;f1.Q.value=9;f2.type='bandpass';f2.frequency.value=1620;f2.Q.value=12;
 g.gain.setValueAtTime(0.0001,t+0.12);g.gain.linearRampToValueAtTime(0.2,t+0.3);
 g.gain.linearRampToValueAtTime(0.13,t+0.7);g.gain.exponentialRampToValueAtTime(0.0001,t+0.12+dur);
 o.connect(f1);o.connect(f2);f1.connect(g);f2.connect(g);g.connect(out);o.start(t+0.12);o.stop(t+0.12+dur);
 // Fernes, dumpfes Nachhallen
 tone(t+0.25,1.1,'sine',58,44,0.04);
 noise(t+0.15,0.9,'lowpass',380,0.7,0.03);
}
// Zuknallende Tuer in den Backrooms: kurzer Luftzug, dumpfer Holzschlag mit Schlossklick, hohler Nachhall im Gang.
function playDoorSlam(){
 const ac=ensureAudio();if(!ac)return;
 const t=ac.currentTime+0.01,out=ac.destination;
 const env=(g,at,vol,attack,dur)=>{
  g.gain.setValueAtTime(0.0001,at);
  g.gain.linearRampToValueAtTime(vol,at+attack);
  g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
 };
 const noise=(at,dur,type,freq,q,vol,f1)=>{
  const n=Math.max(1,Math.floor(ac.sampleRate*dur)),buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
  src.buffer=buf;f.type=type;f.frequency.setValueAtTime(freq,at);
  if(f1)f.frequency.exponentialRampToValueAtTime(f1,at+dur);
  f.Q.value=q;env(g,at,vol,Math.min(0.01,dur/4),dur);
  src.connect(f);f.connect(g);g.connect(out);src.start(at);src.stop(at+dur);
 };
 const tone=(at,dur,type,f0,f1,vol)=>{
  const o=ac.createOscillator(),g=ac.createGain();o.type=type;
  o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+dur);env(g,at,vol,0.004,dur);
  o.connect(g);g.connect(out);o.start(at);o.stop(at+dur);
 };
 noise(t,0.28,'bandpass',300,0.9,0.05,1100);
 const hit=t+0.28;
 noise(hit,0.09,'lowpass',900,0.7,0.25);
 tone(hit,0.4,'sine',95,38,0.19);
 noise(hit,0.14,'bandpass',420,2.5,0.12);
 noise(hit+0.012,0.03,'bandpass',2800,5,0.09);
 noise(hit+0.05,1.1,'lowpass',520,0.8,0.045);
 tone(hit+0.06,1.2,'sine',58,47,0.05);
}
// Nordtor: Riegel schnappt, die Stahlhaelften rollen schleifend auf Fuehrungsschienen, dann ein metallischer Anschlag.
function playGateSound(){
 const ac=ensureAudio();if(!ac)return;
 const t=ac.currentTime+0.01,out=ac.destination;
 const env=(g,at,vol,attack,dur)=>{
  g.gain.setValueAtTime(0.0001,at);
  g.gain.linearRampToValueAtTime(vol,at+attack);
  g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
 };
 const noise=(at,dur,type,freq,q,vol,f1)=>{
  const n=Math.max(1,Math.floor(ac.sampleRate*dur)),buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
  src.buffer=buf;f.type=type;f.frequency.setValueAtTime(freq,at);
  if(f1)f.frequency.linearRampToValueAtTime(f1,at+dur);
  f.Q.value=q;env(g,at,vol,Math.min(0.04,dur/4),dur);
  src.connect(f);f.connect(g);g.connect(out);src.start(at);src.stop(at+dur);
 };
 const tone=(at,dur,type,f0,f1,vol)=>{
  const o=ac.createOscillator(),g=ac.createGain();o.type=type;
  o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+dur);env(g,at,vol,0.005,dur);
  o.connect(g);g.connect(out);o.start(at);o.stop(at+dur);
 };
 noise(t,0.05,'bandpass',900,2,0.2);tone(t,0.12,'sine',95,55,0.12);
 noise(t+0.06,0.42,'bandpass',1700,3,0.07,2300);noise(t+0.06,0.42,'lowpass',220,0.8,0.08);
 tone(t+0.08,0.38,'sine',1320,1290,0.012);tone(t+0.08,0.38,'sine',2170,2120,0.008);
 noise(t+0.47,0.06,'bandpass',1200,2,0.18);tone(t+0.47,0.18,'sine',150,90,0.1);
 tone(t+0.48,0.6,'sine',980,975,0.03);tone(t+0.48,0.45,'sine',2460,2450,0.012);
}
function playSfx(kind){
if(!soundEnabled)return;
if(kind==='step')playTone(worldZone==='poolrooms'?210:(worldZone==='level0'?135:115),0.045,'triangle',0.018,-25);
else if(kind==='splash')playTone(280,0.12,'sine',0.025,-90);
else if(kind==='door')playDoorSound(worldZone!=='base');
else if(kind==='gate')playGateSound();
else if(kind==='doorSlam')playDoorSlam();
else if(kind==='interact')playTone(440,0.08,'sine',0.03,90);
else if(kind==='pickup'){
 playTone(520,0.08,'triangle',0.035,140);
 setTimeout(()=>playTone(680,0.1,'triangle',0.03,80),60);
}
else if(kind==='menu')playTone(340,0.06,'sine',0.025,40);
else if(kind==='spook')playTone(92,0.45,'sawtooth',0.035,-35);
else if(kind==='neon')playTone(120,0.35,'square',0.008,0);
else if(kind==='bacteria')playBacteriaSound('growl');
else if(kind==='bacteriaSpawn')playBacteriaSound('spawn');
else if(kind==='bacteriaAlert')playBacteriaSound('alert');
else if(kind==='bacteriaAttack')playBacteriaSound('attack');
else if(kind==='bacteriaDefeat')playBacteriaSound('defeat');
else if(kind==='pitfall')playTone(150,0.55,'triangle',0.05,-110);
else if(kind==='shout'){
 playTone(320,0.14,'sawtooth',0.05,140);
 setTimeout(()=>playTone(210,0.22,'triangle',0.04,-60),90);
}
else if(kind==='radio'){playTone(760,0.05,'square',0.02,-80);setTimeout(()=>playTone(620,0.07,'sine',0.025,40),55);}
else if(kind==='dart'){playTone(640,0.06,'triangle',0.04,-240);setTimeout(()=>playTone(120,0.22,'sine',0.04,-40),50);}
else if(kind==='zap'){playTone(880,0.07,'square',0.03,-420);setTimeout(()=>playTone(260,0.12,'sawtooth',0.03,-80),40);}
else if(kind==='hum')playTone(118,0.9,'sawtooth',0.006,2);
else if(kind==='drip')playTone(1250+Math.random()*500,0.09,'sine',0.018,-600);
}
function updateAmbient(dt){
if(!started)return;
// Das Radio laeuft unabhaengig von den Ton-Einstellungen weiter; nur das Abspielen haengt an ihnen.
if(radioPlaying&&worldZone==='base'&&hyp(player.x-4.5,player.y-4.5)<9){
 radioTimer-=dt/1000;
 if(radioTimer<=0){
  const melody=[392,440,523.25,587.33,523.25,440,392,329.63,349.23,392,440,392,329.63,293.66,329.63,392];
  const note=melody[radioNoteIndex%melody.length];
  if(soundEnabled&&musicEnabled){
   playTone(note,0.22,'triangle',0.018,0);
   if(radioNoteIndex%4===0)playTone(note/2,0.42,'sine',0.022,0);
   if(radioNoteIndex%8===0)playTone(196,0.55,'triangle',0.012,0);
  }
  radioNoteIndex++;radioTimer=0.31;
 }
}
if(!soundEnabled)return;
ambTimer-=dt/1000;
if(ambTimer<=0){
if(worldZone==='poolrooms'){
playTone(165+Math.random()*25,1.4,'sine',0.015,-12);
ambTimer=5.0+Math.random()*3.5;
}else if(worldZone==='level0'){
playTone(64+Math.random()*18,1.2,'sine',0.016,-8);
ambTimer=5.5+Math.random()*4;
}else{
playTone(110+Math.random()*10,0.9,'sine',0.008,4);
ambTimer=7.5+Math.random()*4;
}
ambientExtras();
}
}
function ambientExtras(){
 if(worldZone==='level0'&&Math.random()<0.45)playSfx('hum');
 else if(worldZone==='poolrooms'){playSfx('drip');if(Math.random()<0.5)setTimeout(()=>playSfx('drip'),260);}
}

/* SPIELSTART: SPIELSTAND LADEN, NPC-POSITIONEN, NEBEL & ANZEIGEN */
const hasExistingSave=loadSave();
if(!Object.keys(canteenStock).length)restockCanteen(Math.floor(worldMinutes/1440)+1);
if(!npcStateLoaded)people.forEach(p=>{const g=npcGoal(p,getDayPhase().key);p.x=g.x;p.y=g.y;p.path=[];});
if(worldZone==='level0'||worldZone==='poolrooms'||worldZone==='fun')revealFogAroundPlayer();
syncProfileUI();
updateObjectivePanel();
if(walkBlocked(player.x,player.y))player=worldZone==='base'?nearestFreeTile(player.x,player.y):{x:9.5,y:6.2};

/* HAUPTMENUE, EINFUEHRUNG & EINSTELLUNGEN */
const mainMenu=document.getElementById('mainMenu'),introModal=document.getElementById('intro');
const btnContinue=document.getElementById('btnContinue'),continueSub=document.getElementById('continueSub');
// Gewaehlter Wert fuer Zufallsereignisse, bis der Befehl im naechsten Schritt greift.
let eventsChoice=null;
// Gewaehlter Wert fuer den Sichtfeld-Nebel, bis der Befehl greift. Danach zeigt fovFogPending die Vormerkung.
let fovChoice=null;
function fovShown(){return fovChoice!==null?fovChoice:(fovFogPending!==null?fovFogPending:fovFog);}
function refreshMenuButtons(){
const restoreBtn=document.getElementById('btnRestoreBackup');
if(restoreBtn)restoreBtn.classList.toggle('hidden',!safeGetItem(SAVE_KEY+'_last_run_backup'));
const raw=safeGetItem(SAVE_KEY);
// Ein beim Start geladener Spielstand kann auch unter einem alten Schluessel (LEGACY_KEYS) liegen.
if(raw||(hasExistingSave&&!started)){
btnContinue.disabled=false;
continueSub.textContent='Rang: '+rank+' \u00b7 '+reputation+' Pkt. \u00b7 Seed '+worldSeed;
}else if(hasExistingSave&&started){
btnContinue.disabled=false;
continueSub.textContent='Aktuelle Sitzung fortsetzen';
}else{
btnContinue.disabled=true;
continueSub.textContent='Kein Spielstand vorhanden';
}
document.getElementById('btnToggleSound').textContent=soundEnabled?'AN':'AUS';
document.getElementById('btnToggleEvents').textContent=(eventsChoice===null?eventsEnabled:eventsChoice)?'AN':'AUS';
const fv=fovShown(),bfov=document.getElementById('btnToggleFov'),nfov=document.getElementById('fovNote');
if(bfov)bfov.textContent=fv?'AN':'AUS';
if(nfov)nfov.textContent=fv!==fovFog?'(ab der n\u00e4chsten Mission, in der Basis)':'';
const bm=document.getElementById('btnToggleMusic');if(bm)bm.textContent=musicEnabled?'AN':'AUS';
const bv=document.getElementById('btnMusicVol');if(bv)bv.textContent=Math.round(musicVol*100)+'%';
const bh=document.getElementById('btnToggleHD');if(bh)bh.textContent=hdGraphicsEnabled?'AN':'AUS';
const bf=document.getElementById('btnToggleFps');if(bf)bf.textContent=fpsVisible?'AN':'AUS';
}
refreshMenuButtons();

document.getElementById('btnCloseCanteen').onclick=()=>queueCommand({t:'canteenClose'});
btnContinue.onclick=()=>{
ensureAudio();playSfx('menu');
mainMenu.classList.add('hidden');
camSnap=true;
queueCommand({t:'start',resume:true});
startMusicForZone(worldZone||'base');
msg.textContent='Einsatz fortgesetzt. Willkommen zur\u00fcck, '+rank+' Jonas.';
};
// Wiederherstellen tauscht aktuellen Lauf und Sicherung:
// beide bleiben erhalten, der Knopf holt den anderen jeweils zurueck.
// Es geht nur mit dauerhaftem Browser-Speicher, weil die Seite danach neu laedt.
document.getElementById('btnRestoreBackup').onclick=()=>{
 const backupKey=SAVE_KEY+'_last_run_backup',preKey=SAVE_KEY+'_pre_restore_backup',
  status=document.getElementById('menuStatus');
 const backup=safeGetItem(backupKey);
 if(!backup){status.textContent='Keine Sicherheitskopie gefunden.';refreshMenuButtons();return;}
 if(persistedItem(backupKey)===null){
  status.textContent='Wiederherstellen geht nur mit dauerhaftem Browser-Speicher.';
  return;
 }
 if(!confirm(
  'Letzten Spielstand wiederherstellen? Dein aktueller Spielstand wird daf\u00fcr zur Sicherheitskopie und l\u00e4sst sich genauso zur\u00fcckholen.'
 ))return;
 const current=safeGetItem(SAVE_KEY),swap=!!current&&current!==backup;
 const fail=key=>{
  delete memoryStore[key];
  status.textContent='Sicherung fehlgeschlagen (Speicher voll). Wiederherstellung abgebrochen.';
 };
 if(swap){safeSetItem(preKey,current);if(preKey in memoryStore){fail(preKey);return;}}
 safeSetItem(SAVE_KEY,backup);
 if(SAVE_KEY in memoryStore){fail(SAVE_KEY);return;}
 if(swap){
  safeSetItem(backupKey,current);
  if(backupKey in memoryStore)delete memoryStore[backupKey];else safeRemoveItem(preKey);
 }
 expansionSaveQueued=false;started=false;
 status.textContent='Sicherheitskopie wird wiederhergestellt \u2026';
 window.location.reload();
};
document.getElementById('btnNewGame').onclick=()=>{
ensureAudio();playSfx('menu');
document.getElementById('newGameConfirm').classList.remove('hidden');
};
document.getElementById('confirmNewGameNo').onclick=()=>{
 document.getElementById('newGameConfirm').classList.add('hidden');playSfx('menu');
};
document.getElementById('confirmNewGameYes').onclick=()=>{
ensureAudio();playSfx('interact');
document.getElementById('newGameConfirm').classList.add('hidden');
if(!backupBeforeReset()){
 document.getElementById('menuStatus').textContent=
  'Sicherung fehlgeschlagen (Speicher voll). Neues Spiel abgebrochen, dein Spielstand bleibt erhalten.';
 return;
}
queueCommand({t:'reset',seed:20261124,rng:Math.floor(Math.random()*0x7fffffff)});
mainMenu.classList.add('hidden');
introModal.classList.remove('hidden');
};
document.getElementById('startIntro').onclick=()=>{
ensureAudio();playSfx('interact');
introModal.classList.add('hidden');
queueCommand({t:'start'});
startMusicForZone('base');
msg.textContent='Leon wartet im Quartier. \u00d6ffne dein Missionslogbuch mit J.';
};
document.getElementById('skipIntro').onclick=()=>{
ensureAudio();playSfx('menu');
introModal.classList.add('hidden');
queueCommand({t:'start'});
startMusicForZone('base');
msg.textContent='Einf\u00fchrung \u00fcbersprungen. \u00d6ffne deine Aufgaben mit J.';
};
document.getElementById('btnSettings').onclick=()=>{
ensureAudio();playSfx('menu');
document.getElementById('menuMainBtns').classList.add('hidden');
document.getElementById('menuSettingsBox').classList.remove('hidden');
};
document.getElementById('btnBackMenu').onclick=()=>{
playSfx('menu');
document.getElementById('menuSettingsBox').classList.add('hidden');
document.getElementById('menuMainBtns').classList.remove('hidden');
};
document.getElementById('btnToggleSound').onclick=()=>{
soundEnabled=!soundEnabled;
if(soundEnabled){ensureAudio();playSfx('menu');}
refreshMenuButtons();if(started)save();
};
document.getElementById('btnToggleMusic').onclick=()=>{
musicEnabled=!musicEnabled;
if(musicEnabled)ensureAudio();else stopMusic();
playSfx('menu');refreshMenuButtons();if(started)save();
};
document.getElementById('btnMusicVol').onclick=()=>{
const steps=[0.3,0.5,0.7,1.0,0];
let i=steps.findIndex(v=>Math.abs(v-musicVol)<0.05);
i=(i+1)%steps.length;
setMusicVolume(steps[i]);
playSfx('menu');refreshMenuButtons();if(started)save();
};
document.getElementById('btnToggleEvents').onclick=()=>{
// Zufallsereignisse gehoeren zur Simulation: die Aenderung wirkt erst als Befehl im naechsten Schritt.
// Bis dahin zeigt der Knopf den gewaehlten Wert.
eventsChoice=!(eventsChoice===null?eventsEnabled:eventsChoice);queueCommand({t:'events',v:eventsChoice});
playSfx('menu');refreshMenuButtons();
};
document.getElementById('btnToggleFov').onclick=()=>{
fovChoice=!fovShown();queueCommand({t:'fov',v:fovChoice});
playSfx('menu');refreshMenuButtons();
};
document.getElementById('btnToggleHD').onclick=()=>{
hdGraphicsEnabled=!hdGraphicsEnabled;
playSfx('menu');refreshMenuButtons();if(started)save();
};
function toggleFpsCounter(){fpsVisible=!fpsVisible;refreshMenuButtons();if(started)save();}
document.getElementById('btnToggleFps').onclick=()=>{toggleFpsCounter();playSfx('menu');};
document.getElementById('btnQuit').onclick=()=>{
playSfx('menu');
if(started)save();
document.getElementById('menuStatus').textContent=
 'Sitzung pausiert und gespeichert. Du kannst das Tab jetzt sicher schlie\u00dfen oder \u201eFortsetzen\u201c w\u00e4hlen.';
queueCommand({t:'pause'});
};
document.getElementById('btnFullscreen').onclick=async()=>{
 try{
  if(!document.fullscreenElement){
   await document.documentElement.requestFullscreen();
   document.getElementById('btnFullscreen').textContent='Vollbild verlassen';
  }else{
   await document.exitFullscreen();
   document.getElementById('btnFullscreen').textContent='Vollbild';
  }
 }catch(e){
  document.getElementById('menuStatus').textContent='Vollbild wird von diesem Browser nicht unterst\u00fctzt.';
 }
};
// Basis-Info unter dem Spiel: standardmaessig eingeklappt, damit die Seite ohne Scrollen ins Fenster passt.
document.getElementById('btnInfo').onclick=e=>{
 const p=document.getElementById('infoPanel'),open=p.classList.toggle('hidden')===false;
 e.currentTarget.setAttribute('aria-expanded',String(open));
 e.currentTarget.innerHTML='Basis-Info '+(open?'&#x25B4;':'&#x25BE;');
 e.currentTarget.blur();
 if(open)p.scrollIntoView({behavior:'smooth',block:'start'});
};
document.addEventListener('fullscreenchange',()=>{
 const b=document.getElementById('btnFullscreen');
 if(b)b.textContent=document.fullscreenElement?'Vollbild verlassen':'Vollbild';
});
document.getElementById('btnMenuTop').onclick=()=>{
dropPendingPresses();
if(canteenOpen)queueCommand({t:'canteenClose'});
playSfx('menu');
if(started)save();
refreshMenuButtons();
document.getElementById('menuSettingsBox').classList.add('hidden');
document.getElementById('menuMainBtns').classList.remove('hidden');
mainMenu.classList.remove('hidden');
};

/* TASTATUR: TASTEN WERDEN ZU BEFEHLEN */
function willOpenGuestbook(){
 if(!started||worldZone!=='base'||invOpen||dlg||missionOpen||reportModalData||sleepAnim||readerOpen||storageOpen||
  termOpen||statsOpen||mapOpen||canteenOpen)return false;
 const t=target();return !!(t&&t.kind==='prop'&&t.obj.act==='library_desk');
}
window.addEventListener('keydown',e=>{
 // F3 schaltet nur die lokale FPS-Anzeige um und ist deshalb kein Spielbefehl.
 if(e.key==='F3'){e.preventDefault();if(!e.repeat)toggleFpsCounter();return;}
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
 if(!mainMenu.classList.contains('hidden')||!introModal.classList.contains('hidden'))return;
 if(!canteenOpen&&(e.key==='Tab'||e.key==='Enter'))e.preventDefault();
 const cmd={t:'kd',key:e.key,repeat:e.repeat,shift:e.shiftKey};
 if((e.key==='e'||e.key==='E'||e.key==='Enter')&&!e.repeat&&willOpenGuestbook()){
  const text=window.prompt(
   'M.E.G.-Bibliotheksbuch\nSchreibe einen Eintrag f\u00fcr andere Besucher (max. 400 Zeichen):',''
  );
  if(text!==null)cmd.text=text;
 }
 queueCommand(cmd);
});
window.addEventListener('keyup',e=>queueCommand({t:'ku',key:e.key}));
window.addEventListener('blur',()=>queueCommand({t:'blur'}));

/* SEITENLEISTEN & MELDUNGS-EINBLENDUNG */
window.addEventListener('resize',layoutSidePanels);
document.addEventListener('fullscreenchange',layoutSidePanels);
layoutSidePanels();
// Funk-/Logbuchzeilen erscheinen kurz als Einblendung ueber dem Spielbild.
const msgToast=document.getElementById('msgToast');let msgToastTimer=0;
new MutationObserver(()=>{
 if(!msgToast||!started||dlg)return;
 msgToast.textContent=msg.textContent;msgToast.classList.add('show');
 clearTimeout(msgToastTimer);msgToastTimer=setTimeout(()=>msgToast.classList.remove('show'),5000);
}).observe(msg,{childList:true,characterData:true,subtree:true});

/* MAUS: KLICKS UND ZIEHEN WERDEN ZU BEFEHLEN */
// Das Bild wird per object-fit:contain eingepasst; Klicks rechnen auf die sichtbare Bildflaeche um.
function canvasPos(ev){
 if(ev.canvasX!==undefined)return {x:ev.canvasX,y:ev.canvasY};
 const r=c.getBoundingClientRect(),s=Math.min(r.width/800,r.height/520);
 return {x:(ev.clientX-r.left-(r.width-800*s)/2)/s,y:(ev.clientY-r.top-(r.height-520*s)/2)/s};
}
c.addEventListener('pointerdown',ev=>{const p=canvasPos(ev);queueCommand({t:'pd',x:p.x,y:p.y,button:ev.button});});
window.addEventListener('pointermove',ev=>{
 if(!invDrag)return;
 const p=canvasPos(ev);queueCommand({t:'pm',x:p.x,y:p.y});
});
window.addEventListener('pointerup',ev=>{const p=canvasPos(ev);queueCommand({t:'pu',x:p.x,y:p.y});});
c.addEventListener('wheel',ev=>{
 if(!missionOpen)return;
 ev.preventDefault();queueCommand({t:'wheel',dy:ev.deltaY>0?1:-1});
},{passive:false});
c.addEventListener('click',ev=>{
 const p=canvasPos(ev),cmd={t:'click',x:p.x,y:p.y,shift:ev.shiftKey};
 if(mapOpen&&!ev.shiftKey){
  const m=mapTileAt(p);
  if(m.ok&&mapMarkers.length<80){
   const label=window.prompt('Name f\u00fcr diesen Kartenmarker:',
    'Marker '+(mapMarkers.filter(mk=>mk.zone===worldZone).length+1));
   if(label!==null)cmd.text=label;
  }
 }
 queueCommand(cmd);
});

/* TOUCH: DIE BILDSCHIRMTASTEN SENDEN DIESELBEN TASTEN WIE DIE TASTATUR */
const touchControls=document.getElementById('touchControls'),touchHeld={};
touchControls.addEventListener('pointerdown',ev=>{
 const b=ev.target.closest('button[data-key]');
 if(!b)return;
 ev.preventDefault();
 touchHeld[ev.pointerId]=b.dataset.key;
 window.dispatchEvent(new KeyboardEvent('keydown',{key:b.dataset.key}));
});
const releaseTouchKey=ev=>{
 const key=touchHeld[ev.pointerId];
 if(!key)return;
 delete touchHeld[ev.pointerId];
 window.dispatchEvent(new KeyboardEvent('keyup',{key}));
};
['pointerup','pointercancel','pointerleave'].forEach(t=>touchControls.addEventListener(t,releaseTouchKey));

document.getElementById('reset').onclick=()=>{
if(!confirm('Spielstand wirklich l\u00f6schen? Das kann nicht r\u00fcckg\u00e4ngig gemacht werden.'))return;
if(!backupBeforeReset()){
 document.getElementById('menuStatus').textContent=
  'Sicherung fehlgeschlagen (Speicher voll). Zur\u00fccksetzen abgebrochen, dein Spielstand bleibt erhalten.';
 return;
}
queueCommand({
 t:'reset',
 seed:Math.floor(100000+Math.random()*900000),
 rng:Math.floor(Math.random()*0x7fffffff),
 note:'Spielstand vollst\u00e4ndig zur\u00fcckgesetzt.'
});
queueCommand({t:'start'});
mainMenu.classList.add('hidden');
introModal.classList.add('hidden');
};

/* START: ERSTES BILD ANFORDERN */
requestAnimationFrame(loop);
