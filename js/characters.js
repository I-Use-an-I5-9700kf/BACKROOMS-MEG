/* NPC-DATEN MIT VERBINDLICHEN NAMEN & TAGESABLAUF */
const people=[
  {id:'leon',name:"Leon",x:4.5,y:3.5,color:"#4b7892",role:"Dein Partner und Mitbewohner.",
    text:"Leon: Da bist du ja. Ich habe unsere Ausr\u00fcstung \u00fcberpr\u00fcft. Wenn du m\u00fcde bist, kannst du dich jederzeit auf unser Bett im Quartier legen.",
    schedule:{
      morning:{x:4.5,y:3.5,loc:"Quartier",act:"Aufstehen & Ausr\u00fcstung pr\u00fcfen"},
      day:{x:36.5,y:20.5,loc:"Trainingshalle",act:"Training"},
      evening:{x:6.5,y:3.5,loc:"Gaming-Ecke",act:"Zocken"},
      night:{x:5.5,y:2.5,loc:"Quartier",act:"Schlafen"}
    }},
  {id:'elena',name:"Elena",x:24.5,y:2.5,color:"#6e8c68",role:"Explorerin \u00b7 Kartografin und Trainerin.",
    text:"Elena: Jonas. Gut, dass du da bist. Ich k\u00fcmmere mich um Kartografie, Training und die Vorbereitung der Expeditionen.",
    schedule:{
      morning:{x:24.5,y:2.5,loc:"Leitstelle",act:"Lagebesprechung"},
      day:{x:25.5,y:4.5,loc:"Leitstelle",act:"Expeditionen koordinieren"},
      evening:{x:38.5,y:2.5,loc:"Kantine",act:"Abendessen"},
      night:{x:16.5,y:4.5,loc:"Aufenthaltsraum",act:"Berichte lesen"}
    }},
  {id:'miller',name:"Miller",x:31.5,y:4.5,color:"#8a765e",role:"Captain \u00b7 Vorgesetzter und Missionsleiter.",
    text:"Miller: Jonas. Ich bin f\u00fcr die Einsatzplanung und die Sicherheit unserer Teams verantwortlich. Keine Expedition ohne Vorbereitung und R\u00fcckmeldung.",
    schedule:{
      morning:{x:31.5,y:4.5,loc:"Miller-B\u00fcro",act:"Einsatzberichte pr\u00fcfen"},
      day:{x:31.5,y:3.5,loc:"Miller-B\u00fcro",act:"Missionsplanung"},
      evening:{x:38.5,y:2.5,loc:"Kantine",act:"Abendessen"},
      night:{x:31.5,y:4.5,loc:"Miller-B\u00fcro",act:"Schicht\u00fcbergabe"}
    }},
  {id:'darwin',name:"Darwin",x:27.5,y:12.5,color:"#587f83",role:"Technischer Architekt \u00b7 CHAOS Watchdog.",
    text:"Darwin: Ich halte die technischen Systeme der Basis im Blick. Am CHAOS Watchdog arbeite ich weiter, sobald die n\u00e4chste Wartungsrunde abgeschlossen ist.",
    schedule:{
      morning:{x:27.5,y:12.5,loc:"Werkstatt",act:"Systemdiagnose"},
      day:{x:26.5,y:12.5,loc:"Werkstatt",act:"CHAOS Watchdog warten"},
      evening:{x:16.5,y:4.5,loc:"Aufenthaltsraum",act:"Pause"},
      night:{x:27.5,y:12.5,loc:"Werkstatt",act:"System\u00fcberwachung"}
    }},
  {id:'david',name:"David",x:5.5,y:11.5,color:"#568a91",role:"Technik und Kommunikation.",
    text:"David: Funkger\u00e4te sind geladen. Das interne M.E.G.-Netz l\u00e4uft stabil. Falls du drau\u00dfen ein Signal verlierst, melde dich \u00fcber Kanal 3.",
    schedule:{
      morning:{x:5.5,y:11.5,loc:"Funkraum",act:"Funkger\u00e4te checken"},
      day:{x:26.5,y:11.5,loc:"Werkstatt",act:"Technik warten"},
      evening:{x:5.5,y:11.5,loc:"Funkraum",act:"Frequenzen \u00fcberwachen"},
      night:{x:5.5,y:11.5,loc:"Funkraum",act:"Nachtfunk / Bereitschaft"}
    }},
  {id:'weber',name:"Dr. Weber",x:13.5,y:11.5,color:"#9a85a6",role:"Forschungsleitung.",
    text:"Dr. Weber: Ich werte gerade die letzten Messdaten aus. In der Medizinstation lagern frische Verbandsp\u00e4ckchen \u2014 halte deinen Zustand immer im Blick.",
    schedule:{
      morning:{x:13.5,y:11.5,loc:"Labor",act:"Proben analysieren"},
      day:{x:33.5,y:11.5,loc:"Medizinstation",act:"Medizinische Versorgung"},
      evening:{x:13.5,y:11.5,loc:"Labor",act:"Forschungsnotizen"},
      night:{x:13.5,y:11.5,loc:"Labor",act:"Sp\u00e4te Auswertung"}
    }},
  {id:'thomas',name:"Thomas",x:36.5,y:2.5,color:"#a87955",role:"Zur\u00fcckgekehrtes Teammitglied.",
    text:"Thomas: Sch\u00f6n, dich zu sehen, Jonas. Nach allem, was im Au\u00dfenlager 07 passiert ist, tut eine Pause im Aufenthaltsraum richtig gut.",
    schedule:{
      morning:{x:36.5,y:2.5,loc:"Kantine",act:"Fr\u00fchst\u00fcck"},
      day:{x:16.5,y:4.5,loc:"Aufenthaltsraum",act:"Lesen / Erholen"},
      evening:{x:16.5,y:4.5,loc:"Aufenthaltsraum",act:"Gespr\u00e4che"},
      night:{x:17.5,y:2.5,loc:"Aufenthaltsraum",act:"Schlafen"}
    }},
  {id:'sara',name:"Sara Khan",x:3.5,y:21.5,color:"#7a8c6e",role:"Kartografin \u00b7 Wohnquartier A",
    text:"Sara Khan: Ich zeichne die Korridore von Level 0 nach. Wenn du etwas Ungew\u00f6hnliches siehst, sag Bescheid.",
    schedule:{
      morning:{x:3.5,y:21.5,loc:"Wohnquartier A",act:"Aufstehen"},
      day:{x:26.5,y:4.5,loc:"Leitstelle",act:"Karten abgleichen"},
      evening:{x:22.5,y:20.5,loc:"Gemeinschaftsraum",act:"Skizzen zeichnen"},
      night:{x:2.5,y:20.5,loc:"Wohnquartier A",act:"Schlafen"}
    }},
  {id:'noah',name:"Noah Berger",x:9.5,y:20.5,color:"#6b7d8c",role:"Sicherheit \u00b7 Wohnquartier B",
    text:"Noah Berger: Nachtschichten in Level 0 sind kein Spa\u00df. Hier im Quartier kann man wenigstens durchatmen.",
    schedule:{
      morning:{x:9.5,y:20.5,loc:"Wohnquartier B",act:"Ausr\u00fcstung checken"},
      day:{x:34.5,y:19.5,loc:"Trainingshalle",act:"Patrouille / Training"},
      evening:{x:40.5,y:2.5,loc:"Kantine",act:"Abendessen"},
      night:{x:9.5,y:19.5,loc:"Wohnquartier B",act:"Schlafen"}
    }},
  {id:'lena',name:"Lena Vogt",x:35.5,y:11.5,color:"#9a7a6a",role:"Medizinische Assistenz",
    text:"Lena Vogt: Dr. Weber braucht immer frische Verb\u00e4nde. Falls du welche findest, bring sie zur Medizinstation.",
    schedule:{
      morning:{x:35.5,y:11.5,loc:"Medizinstation",act:"Visite vorbereiten"},
      day:{x:36.5,y:11.5,loc:"Medizinstation",act:"Patienten betreuen"},
      evening:{x:20.5,y:20.5,loc:"Gemeinschaftsraum",act:"Lesen"},
      night:{x:14.5,y:20.5,loc:"Wohnquartier C",act:"Schlafen"}
    }},
  {id:'hayes',name:"Hayes",x:21.5,y:11.5,color:"#7a6b8c",role:"Analyse & Berichte",
    text:"Hayes: Ich werte die Feldberichte aus. Outpost 07 taucht in den alten Protokollen \u00f6fter auf, als mir lieb ist.",
    schedule:{
      morning:{x:21.5,y:11.5,loc:"Hayes-B\u00fcro",act:"Berichte lesen"},
      day:{x:21.5,y:11.5,loc:"Hayes-B\u00fcro",act:"Analysieren"},
      evening:{x:41.5,y:3.5,loc:"Kantine",act:"Abendessen"},
      night:{x:21.5,y:11.5,loc:"Hayes-B\u00fcro",act:"Sp\u00e4te Auswertung"}
    }},
  {id:'robert',name:"Robert",x:52.5,y:20.5,color:"#b8794e",role:"M.E.G.-Fahrzeugtechniker \u00b7 Garagenmeister",
    text:"Robert: Hey, Jonas! Ich k\u00fcmmere mich um unsere Fahrzeuge. Das Golfkart ist einsatzbereit \u2013 ich pr\u00fcfe regelm\u00e4\u00dfig Akku, Reifen und Lenkung. Wenn du Sch\u00e4den bemerkst, komm direkt zu mir.",
    schedule:{
      morning:{x:52.5,y:20.5,loc:"Fahrzeuggarage",act:"Golfkart und Fahrzeuge pr\u00fcfen"},
      day:{x:50.5,y:20.5,loc:"Fahrzeuggarage",act:"Wartung und Reparaturen"},
      evening:{x:53.5,y:21.5,loc:"Fahrzeuggarage",act:"Werkzeug sortieren"},
      night:{x:52.5,y:20.5,loc:"Fahrzeuggarage",act:"Bereitschaft"}
    }},
  {id:'maartje',name:'Maartje',x:52.5,y:14.5,color:'#9b83a8',role:'Bibliothekarin \u00b7 Archiv und Lesesaal',
    text:'Maartje: Hallo! Willkommen in der M.E.G.-Bibliothek. Hier findest du Karten, Expeditionsberichte und Hintergrundwissen zu den Levels. Wenn du etwas suchst, helfe ich dir gern weiter.',
    schedule:{
      morning:{x:54.5,y:12.5,loc:'Bibliothek',act:'Am Empfangspult arbeiten'},
      day:{x:54.5,y:12.5,loc:'Bibliothek',act:'B\u00fccher ausgeben und Archiv verwalten'},
      evening:{x:54.5,y:12.5,loc:'Bibliothek',act:'R\u00fcckgaben sortieren'},
      night:{x:55.5,y:12.5,loc:'Bibliothek',act:'Lesen und Archiv abschlie\u00dfen'}
    }}
];
people.forEach(p=>Object.assign(p,{path:[],repathTimer:0,lastDir:'down',walkT:0,moving:false}));

function snapPoint(o){const tx=Math.floor(o.x),ty=Math.floor(o.y);
  if(tx>=0&&ty>=0&&tx<W&&ty<H&&map[ty][tx]==='.'&&!PROP_GRID[ty][tx])return;
  const f=nearestFreeTile(o.x,o.y);o.x=f.x;o.y=f.y}
people.forEach(p=>{snapPoint(p);Object.keys(p.schedule).forEach(k=>snapPoint(p.schedule[k]))});

/* NPC-TAGESAKTIVITAETEN */
// Pro Phase rotiert jede Person zwischen ihrem Tagesablauf (schedule) und bis zu zwei Zusatzaktivitaeten.
// Alle wechseln gemeinsam alle 100 Spielminuten, so treffen sich Gespraechspartner.
const RING=[
  {x:3.5,y:7.5},{x:23.5,y:8.5},{x:44.5,y:7.5},{x:45.5,y:12.5},
  {x:44.5,y:15.5},{x:23.5,y:16.5},{x:3.5,y:15.5},{x:1.5,y:11.5}
];
const NPC_ROUTINES={
  leon:{
    morning:[{x:37.5,y:3.5,loc:'Kantine',act:'Fr\u00fchst\u00fcck'}],
    day:[
      {x:21.5,y:20.5,loc:'Gemeinschaftsraum',act:'Mit Noah reden',kind:'talk'},
      {x:28.5,y:20.5,loc:'Ausr\u00fcstungskammer',act:'Ausr\u00fcstung sortieren'}
    ],
    evening:[{x:39.5,y:3.5,loc:'Kantine',act:'Abendessen'}]
  },
  elena:{
    morning:[{x:26.5,y:3.5,loc:'Leitstelle',act:'Karten pr\u00fcfen'}],
    day:[{x:35.5,y:20.5,loc:'Trainingshalle',act:'Training leiten'}],
    evening:[{x:16.5,y:3.5,loc:'Aufenthaltsraum',act:'Gespr\u00e4ch mit Thomas',kind:'talk'}]
  },
  miller:{
    morning:[{x:23.5,y:4.5,loc:'Leitstelle',act:'Lagebesprechung',kind:'talk'}],
    day:[{walk:true,loc:'Basis',act:'Inspektionsrundgang'}],
    evening:[{x:31.5,y:3.5,loc:'Miller-B\u00fcro',act:'Berichte unterschreiben'}]
  },
  darwin:{
    morning:[{x:7.5,y:12.5,loc:'Funkraum',act:'Leitungen pr\u00fcfen'}],
    day:[{x:15.5,y:12.5,loc:'Labor',act:'Messger\u00e4te kalibrieren'}],
    evening:[{x:40.5,y:3.5,loc:'Kantine',act:'Abendessen'}]
  },
  david:{
    morning:[{x:38.5,y:3.5,loc:'Kantine',act:'Fr\u00fchst\u00fcck'}],
    day:[{x:6.5,y:11.5,loc:'Funkraum',act:'Funkprotokolle am Computer'}],
    evening:[{x:15.5,y:3.5,loc:'Aufenthaltsraum',act:'Pause'}]
  },
  weber:{
    morning:[{x:36.5,y:11.5,loc:'Medizinstation',act:'Visite'}],
    day:[{x:14.5,y:11.5,loc:'Labor',act:'Auswertung am Laborrechner'}],
    evening:[{x:41.5,y:2.5,loc:'Kantine',act:'Abendessen'}]
  },
  thomas:{
    morning:[{x:17.5,y:3.5,loc:'Aufenthaltsraum',act:'Zeitung lesen'}],
    day:[
      {walk:true,loc:'Basis',act:'Spaziergang'},
      {x:22.5,y:19.5,loc:'Gemeinschaftsraum',act:'Kochen'}
    ],
    evening:[{x:17.5,y:3.5,loc:'Aufenthaltsraum',act:'Gespr\u00e4ch mit Elena',kind:'talk'}]
  },
  sara:{
    morning:[
      {x:37.5,y:2.5,loc:'Kantine',act:'Fr\u00fchst\u00fcck'},
      {x:4.5,y:22.5,loc:'Wohnquartier A',act:'Karten zeichnen'}
    ],
    day:[{x:26.5,y:4.5,loc:'Leitstelle',act:'Karten digitalisieren'}],
    evening:[{x:21.5,y:22.5,loc:'Gemeinschaftsraum',act:'Mit Lena quatschen',kind:'talk'}]
  },
  noah:{
    morning:[{x:8.5,y:21.5,loc:'Wohnquartier B',act:'Hanteltraining'}],
    day:[
      {x:22.5,y:20.5,loc:'Gemeinschaftsraum',act:'Mit Leon reden',kind:'talk'},
      {walk:true,loc:'Basis',act:'Patrouille'}
    ],
    evening:[{walk:true,loc:'Basis',act:'Abendrunde'}]
  },
  lena:{
    morning:[{x:36.5,y:12.5,loc:'Medizinstation',act:'Verb\u00e4nde sortieren'}],
    day:[{x:37.5,y:2.5,loc:'Kantine',act:'Mittagspause'}],
    evening:[{x:22.5,y:22.5,loc:'Gemeinschaftsraum',act:'Mit Sara quatschen',kind:'talk'}]
  },
  hayes:{
    morning:[{x:24.5,y:4.5,loc:'Leitstelle',act:'Lagebericht',kind:'talk'}],
    day:[{x:13.5,y:12.5,loc:'Labor',act:'Daten abgleichen'}],
    evening:[{x:21.5,y:11.5,loc:'Hayes-B\u00fcro',act:'Sp\u00e4te Analyse am Computer'}]
  },
  robert:{
    morning:[{x:52.5,y:20.5,loc:'Fahrzeuggarage',act:'Golfkart-Check'}],
    day:[{x:50.5,y:20.5,loc:'Fahrzeuggarage',act:'Fahrzeug warten'}],
    evening:[{x:53.5,y:21.5,loc:'Fahrzeuggarage',act:'Werkzeug sortieren'}]
  },
  maartje:{
    morning:[{x:54.5,y:12.5,loc:'Bibliothek',act:'Am Empfangspult arbeiten'}],
    day:[{x:54.5,y:12.5,loc:'Bibliothek',act:'B\u00fccher ausgeben'}],
    evening:[{x:54.5,y:12.5,loc:'Bibliothek',act:'R\u00fcckgaben sortieren'}]
  }
};
function actKindOf(act){
  if(/Schlaf/.test(act))return 'sleep';
  return /Gespr\u00e4ch|Lagebesprechung/.test(act)?'talk':'';
}
Object.values(NPC_ROUTINES).forEach(r=>Object.values(r).forEach(list=>list.forEach(a=>{
  if(!a.walk)snapPoint(a);
})));
RING.forEach(pt=>snapPoint(pt));
// Jede Person bekommt ein eigenes Zielfeld. Ist das Feld schon vergeben, nimmt sie das naechste freie
// Bodenfeld daneben (keine Tuer, keine Moebel). claimed wird je Schritt neu in fester Reihenfolge gefuellt.
function claimNpcGoal(goal,claimed){
  const tx=Math.floor(goal.x),ty=Math.floor(goal.y);
  if(!claimed.has(tx+','+ty)){claimed.add(tx+','+ty);return goal;}
  const f=ringFind(tx,ty,1,3,(x,y)=>!claimed.has(x+','+y)&&!isTileBlocked(x,y,'base')&&!doorAt(x,y));
  if(!f)return goal;
  claimed.add(f.x+','+f.y);return {...goal,x:f.x+.5,y:f.y+.5};
}
function npcGoal(p,ph){
  const main=p.schedule[ph],extra=NPC_ROUTINES[p.id][ph]||[];
  const list=[main,extra[0]||main,extra[1]||main];
  const mins=((worldMinutes%1440)+1440-360)%1440;
  const a=ph==='night'?main:list[Math.floor(mins/100)%3];
  if(a.walk){
    const pt=RING[(Math.floor(worldMinutes/12)+p.name.length)%RING.length];
    return {x:pt.x,y:pt.y,loc:a.loc,act:a.act,kind:''};
  }
  return {x:a.x,y:a.y,loc:a.loc,act:a.act,kind:a.kind||actKindOf(a.act)};
}

// Kantine: Wer zum Essen kommt, holt sein Essen kurz an der Ausgabe und setzt sich dann auf einen freien Platz.
// Ein Platz, auf dem die Person schon sitzt, bleibt ihrer; besetzte Plaetze und Jonas' Platz sind tabu.
const MEAL_ACT=/Fr\u00fchst\u00fcck|Mittagspause|Abendessen/;
const CANTEEN_COUNTER={x:36.5,y:2.5},COUNTER_WAIT=3;
function canteenGoal(p,g,claimed,sec){
  if(g.loc!=='Kantine'||!MEAL_ACT.test(g.act)){p.mealGot=false;p.mealT=0;return claimNpcGoal(g,claimed);}
  if(!p.mealGot){
    const c=claimNpcGoal({...g,x:CANTEEN_COUNTER.x,y:CANTEEN_COUNTER.y},claimed);
    if(hyp(p.x-c.x,p.y-c.y)<0.3){p.mealT=(p.mealT||0)+sec;if(p.mealT>=COUNTER_WAIT){p.mealGot=true;p.mealT=0;}}
    return c;
  }
  const free=s=>s&&!claimed.has(Math.floor(s.x)+','+Math.floor(s.y))&&!(seat&&seat.x===s.x&&seat.y===s.y)
  &&!people.some(q=>q!==p&&q.mealGot&&hyp(q.x-s.x,q.y-s.y)<0.3);
  const s=[seatAt(p.x,p.y),...SEATS].find(free);
  if(!s)return claimNpcGoal(g,claimed);
  claimed.add(Math.floor(s.x)+','+Math.floor(s.y));
  return {...g,x:s.x,y:s.y};
}

/* NPCS IN LEVEL FUN UND IM POOLROOMS-AUSSENPOSTEN */
const funGuideNPC={
  id:'pip_fun',name:'Pip',x:35.5,y:7.5,color:'#e6b45f',
  role:'M.E.G.-Scout \u00b7 Level-Fun-Kontakt',
  text:'Pip: Willkommen in Level Fun. Ich habe hier einen kleinen Au\u00dfenposten eingerichtet. Die Partydekoration war schon da, als ich ankam.'
};
const poolOutpostNPC={
  id:'mia_beta',name:'Mia',x:48.5,y:7.5,color:'#6d8d91',
  role:'Leiterin von Outpost Beta \u00b7 Poolrooms-Forschung',
  text:'Mia: Willkommen in Outpost Beta. Wir sichern diesen trockenen Raum als Zwischenstation. Hier kannst du dich orientieren, Funkkontakt halten und deine n\u00e4chste Erkundung vorbereiten.',
  path:[],repathTimer:0,lastDir:'down',walkT:0,moving:false
};

/* BEWEGUNG ENTLANG EINES PFADS (NPCS & ENTITIES) */
function stepEntityAlongPath(ent,targetX,targetY,speed,dt,zone,avoidEntities=[]){
  const sec=dt/1000;
  ent.repathTimer=(ent.repathTimer||0)-sec;
  // Ein unerreichbares Ziel wird erst nach Ablauf von repathTimer erneut gesucht, nicht in jedem Schritt
  if(ent.repathTimer<=0||(!ent.noPath&&(!ent.path||ent.path.length===0))){
    ent.path=findPathAStar(ent.x,ent.y,targetX,targetY,zone);
    ent.repathTimer=0.55;
    ent.noPath=!ent.path.length;
  }
  if(!ent.path||ent.path.length===0){
    ent.moving=false;ent.blockedT=0;
    return false;
  }
  const wp=ent.path[0];
  const dx=wp.x-ent.x,dy=wp.y-ent.y;
  const dist=hyp(dx,dy);
  if(dist<0.16){
    ent.path.shift();ent.blockedT=0;
    if(ent.path.length===0){ent.moving=false;return true;}
    return false;
  }
  const moveStep=Math.min(dist,speed*sec);
  let nx=ent.x+(dx/dist)*moveStep;
  let ny=ent.y+(dy/dist)*moveStep;

  // Nur wer naeher an jemanden heranlaeuft, wird gebremst; wegdrehen und auseinandergehen ist immer frei.
  const closer=(x,y,o)=>{const d=hyp(x-o.x,y-o.y);return d<0.65&&d<hyp(ent.x-o.x,ent.y-o.y);};
  const blockedByOther=avoidEntities.some(o=>o!==ent&&closer(nx,ny,o));
  // Steht jemand im Weg, erst seitlich ausweichen.
  // Nach einer Sekunde Blockade auf dem Weg zum selben Wegpunkt geht man vorbei,
  // sonst pendelt man in engen Gaengen zwischen den Moebeln endlos hin und her.
  if(blockedByOther){
    ent.blockedT=(ent.blockedT||0)+sec;
    if(ent.blockedT<1){
      const free=(x,y)=>!feetBlockedIn(x,y,zone)&&!avoidEntities.some(o=>o!==ent&&closer(x,y,o));
      let side=false;
      for(const sgn of [1,-1]){
        const sx=ent.x-(dy/dist)*moveStep*sgn,sy=ent.y+(dx/dist)*moveStep*sgn;
        if(free(sx,sy)){nx=sx;ny=sy;side=true;break;}
      }
      if(!side){ent.moving=false;return false;}
    }
  }

  const moved=moveBody(ent,nx,ny,zone);

  if(moved){
    ent.moving=true;
    ent.walkT=(ent.walkT||0)+dt;
    ent.dir=faceDir(dx,dy);
    ent.lastDir=ent.dir;
  }else{
    ent.moving=false;
    ent.path=[];
    ent.repathTimer=0.25;
  }
  return false;
}
/* TUEREN FUER NPCS (BASIS & LEVEL 0) */
let npcDoorScanTimer=0,npcDoorScanElapsed=0;
// Eine von selbst geoeffnete Tuer faellt DOOR_AUTO_CLOSE_S nach dem Letzten wieder zu.
const DOOR_AUTO_CLOSE_S=2.5;
function autoCloseDoor(d,busy,sec){
  if(busy){d.idle=0;return;}
  d.idle=(d.idle||0)+sec;
  if(d.idle>DOOR_AUTO_CLOSE_S){d.open=false;d.autoOpen=false;d.idle=0;}
}
function updateNpcDoors(dt){
  if(worldZone!=='base')return;
  // Schliessen jeden Tick, damit es genau an der Tuer passiert; Oeffnen reicht alle 0,25 s.
  for(const d of doors)if(!d.kind)closeDoorBehind(d,doorCX(d),d.y+.5);
  npcDoorScanElapsed+=dt/1000;npcDoorScanTimer-=dt/1000;if(npcDoorScanTimer>0)return;npcDoorScanTimer=0.25;
  const sec=npcDoorScanElapsed;npcDoorScanElapsed=0;
  for(const d of doors){
    const cx=doorCX(d),cy=d.y+.5,through=throughDoor(d,cx,cy);
    const pl=hyp(player.x-cx,player.y-cy)<1.7;
    if(through&&!d.open){d.open=true;d.autoOpen=true;d.idle=0;if(pl)playSfx(d.kind==='level0Gate'?'gate':'door')}
    // Nordtor und Garagentor sind Automatiktore.
    else if(d.kind&&d.open&&d.autoOpen)autoCloseDoor(d,through||pl||people.some(p=>hyp(p.x-cx,p.y-cy)<1.5),sec);
  }
}
// Wer (ausser skip) gleich durch die Tuer geht: nah dran und das Tuerfeld unter den naechsten Wegpunkten.
function throughDoor(d,cx,cy,skip){
  return people.find(p=>p!==skip&&hyp(p.x-cx,p.y-cy)<1.35&&p.path&&p.path.slice(0,3).some(w=>
    Math.floor(w.y)===d.y&&Math.floor(w.x)>=d.x&&Math.floor(w.x)<d.x+(d.w||1)))||null;
}
// Tueren schliesst immer eine Person selbst, an der Tuer, kurz stehend und zur Tuer gewandt:
// - wer gerade hindurchgegangen ist (rein oder raus), noch in Reichweite: am eigenen Raum immer,
//   sonst nur, wenn niemand sonst (auch Jonas) in der Naehe ist;
// - wer zu Hause bleibt, geht zur offenen eigenen Tuer und schliesst sie, solange Jonas nicht im Raum
//   oder direkt davor steht (doorChore).
// Nie, solange jemand in der Tuer steht oder hindurch will. d.passer merkt sich, wer zuletzt in der Tuer stand.
const ROOM_OWNERS={quartier:['leon'],miller:['miller'],hayes:['hayes'],wq_a:['sara'],wq_b:['noah'],wq_c:['lena']};
const DOOR_REACH=1.15;
function roomHas(r,x,y){return x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h}
// near: so nah darf Jonas der Tuer nicht sein. Wer schon unterwegs zur Tuer ist, bricht erst unter 1,5 Feldern ab,
// sonst pendelt die Person, wenn Jonas am Rand der 2,5 Felder vorbeigeht.
function ownerHome(d,r,p,g,near=2.5){
  const cx=doorCX(d),cy=d.y+.5;
  return roomHas(r,p.x,p.y)&&roomHas(r,g.x,g.y)&&!roomHas(r,player.x,player.y)&&hyp(player.x-cx,player.y-cy)>near;
}
// In der Tuer steht, wessen Fussbox das Tuerfeld beruehrt.
function inDoorway(d,e){return e.y+BODY_DN>d.y&&e.y-BODY_UP<d.y+1&&e.x+BODY_HW>d.x&&e.x-BODY_HW<d.x+(d.w||1)}
function closeDoorBehind(d,cx,cy){
  const r=rooms.find(q=>q.id===d.id);if(!r)return;
  const dist=e=>hyp(e.x-cx,e.y-cy),isOwner=q=>(ROOM_OWNERS[r.id]||[]).includes(q.id);
  const inDoor=people.find(q=>inDoorway(d,q));
  if(inDoor){d.passer=inDoor.id;return;}
  const pass=d.passer&&people.find(q=>q.id===d.passer);
  if(!pass||dist(pass)>DOOR_REACH)d.passer='';
  if(!d.open||inDoorway(d,player))return;
  let closer=null;
  if(d.passer&&!throughDoor(d,cx,cy,pass)&&
   (isOwner(pass)||(dist(player)>=3&&!people.some(q=>q!==pass&&dist(q)<3))))
    closer=pass;
  else if(!throughDoor(d,cx,cy)){const ix=d.x+.5,iy=d.y+.5+(d.sw===-1?-1:1);
    closer=people.find(q=>isOwner(q)&&(dist(q)<DOOR_REACH||hyp(q.x-ix,q.y-iy)<0.4)&&
   ownerHome(d,r,q,npcGoal(q,getDayPhase().key),1.5))||null;
  }
  if(!closer)return;
  d.open=false;d.autoOpen=false;d.idle=0;d.passer='';
  closer.dir=closer.lastDir=faceTo(closer.x,closer.y,cx,cy);
  closer.moving=false;closer.socialHold=Math.max(closer.socialHold||0,0.6);
  if(dist(player)<6)playSfx('door');
}
// Steht die eigene Tuer offen und Jonas ist nicht da, geht die Person zuerst innen an die Tuer.
// Wer gerade selbst hindurchgekommen ist, schliesst sie im Weitergehen (closeDoorBehind).
function doorChore(p,g){
  for(const id in ROOM_OWNERS){
    if(!ROOM_OWNERS[id].includes(p.id))continue;
    const d=doors.find(q=>q.id===id),r=rooms.find(q=>q.id===id);
    if(!d||!r||!d.open||d.passer===p.id||!ownerHome(d,r,p,g,hyp(p.x-g.x,p.y-g.y)>0.25?1.5:2.5))return g;
    return {...g,x:d.x+.5,y:d.y+.5+(d.sw===-1?-1:1),kind:''};
  }
  return g;
}
// Level 0: Markus, die Bacteria und Leon oeffnen eine Tuer, wenn ihr Weg hindurchfuehrt.
// Von selbst geoeffnete Tueren fallen danach wieder zu (autoCloseDoor). Jonas hoert das Knarren bis 6 Felder weit.
const LEVEL0_DOOR_SLAM_S=180,LEVEL0_DOOR_BEHIND_P=0.1;
function updateLevel0Doors(dt){
  if(worldZone!=='level0')return;
  const sec=dt/1000,walkers=[];
  if(!markusAtBase)walkers.push(markus);
  if(bacteria.active)walkers.push(bacteria);
  if(leonFollowing){const l=leonNpc();if(l)walkers.push(l);}
  for(const {x,y} of level0DoorTiles()){
    const cx=x+.5,cy=y+.5,cur=level0DoorState(x,y);
    let passing=false,near=false;
    for(const e of walkers){
      const dd=hyp(e.x-cx,e.y-cy);if(dd<1.5)near=true;
      if(dd<1.35&&e.path&&e.path.slice(0,2).some(w=>Math.floor(w.x)===x&&Math.floor(w.y)===y))passing=true;
    }
    const pl=hyp(player.x-cx,player.y-cy);
    if(passing&&!cur.open){const d=level0DoorFor(x,y);d.open=true;d.autoOpen=true;d.idle=0;if(pl<6)playSfx('door');}
    else if(cur.open&&cur.autoOpen)autoCloseDoor(cur,passing||near||pl<1.7,sec);
    // Eine offen gelassene Tuer knallt selten von selbst zu,
    // im Schnitt nach LEVEL0_DOOR_SLAM_S Sekunden, nie auf jemanden.
    // Ist Jonas gerade hindurchgegangen, knallt sie mit LEVEL0_DOOR_BEHIND_P 0,6 bis 2,5 s spaeter hinter ihm zu.
    else if(cur.open){
      const inFrame=e=>e.x>x-.15&&e.x<x+1.15&&e.y>y-.15&&e.y<y+1.15,pIn=inFrame(player);
      const ns=MAP0[y][x-1]==='#'&&MAP0[y][x+1]==='#',side=ns?Math.sign(player.y-cy):Math.sign(player.x-cx);
      if(pIn&&!cur.pIn)cur.pSide=side;
      if(!pIn&&cur.pIn&&side!==cur.pSide&&!(cur.slamIn>0)&&simRand()<LEVEL0_DOOR_BEHIND_P)cur.slamIn=0.6+simRand()*1.9;
      cur.pIn=pIn;
      let slam=false;
      if(cur.slamIn>0){cur.slamIn-=sec;if(cur.slamIn<=0){cur.slamIn=0;slam=true;}}
      else if(cur.t>=1&&simRand()<sec/LEVEL0_DOOR_SLAM_S)slam=true;
      if(slam&&!pIn&&!walkers.some(inFrame)){
        cur.open=false;
        if(pl<10){
          playSfx('doorSlam');
          msg.textContent=pl<2.5?'Hinter dir knallt die T\u00fcr zu.':'Eine T\u00fcr knallt von selbst zu.';
        }
      }
    }
  }
}
/* NPC-TAKT: ERST DIE BASIS-NPCS, DANN DIE BEWOHNER JEDES BACKROOMS-LEVELS */
// Die Reihenfolge der Aufrufe bestimmt die Reihenfolge der simRand()-Zuege und muss gleich bleiben.
function updateNpcs(dt){
  const sec=dt/1000;
  updateRobertOilChange(sec);
  const ph=getDayPhase().key;
  updateMarkusShift(ph);
  updateNpcDoors(dt);
  updateLevel0Doors(dt);
  tickNpcBubbles(sec);
  updateBaseNpcs(dt,ph);
  updateMarkusField(dt);
  updateBacteria(dt);
  updateSmiler(dt);
  updatePoolEntity(dt);
  updatePartygoer(dt);
}
function levelEntitiesActive(zone){
  return worldZone===zone&&started&&!sleepAnim&&!uiOpen();
}

// Ortsanzeigen der NPCs (loc_...): der zuletzt geschriebene Text je Element. Geschrieben wird nur eine
// Aenderung, ohne das DOM zu lesen.
const locShown=new Map();
function setLocText(el,t){if(el&&locShown.get(el)!==t){locShown.set(el,t);el.textContent=t;}}
let markusLocEl=null;
function markusLoc(){return markusLocEl||(markusLocEl=document.getElementById('loc_Markus'));}
function updateMarkusShift(ph){
  if(ph==='night'&&!markusAtBase){
    markusAtBase=true;markus.moving=false;markus.path=[];
    if(worldZone==='level0')
      msg.textContent='Markus meldet sich ab: Er kehrt f\u00fcr die Nachtruhe zur M.E.G.-Basis zur\u00fcck.';
    save();
  }else if(ph==='morning'&&markusAtBase){
    markusAtBase=false;markus.x=MARKUS_START.x;markus.y=MARKUS_START.y;markus.wpIdx=0;markus.path=[];markus.moving=false;
    setLocText(markusLoc(),'Level 0 (Feld)');
    msg.textContent='Markus ist ausgeruht und wieder in Level 0 im Einsatz.';
    save();
  }
  if(markusAtBase&&ph!=='morning')setLocText(markusLoc(),'Basis \u00b7 Quartier C (schl\u00e4ft)');
}
function tickNpcBubbles(sec){
  for(const k in npcBubbles){
    npcBubbles[k].t-=sec;
    if(npcBubbles[k].t<=0)delete npcBubbles[k];
  }
}

/* BASIS-NPCS: TAGESABLAUF, WEGE, LEON ALS BEGLEITER */
function updateRobertOilChange(sec){
  if(robertOilChangeEventTimer>0){
    robertOilChangeEventTimer=Math.max(0,robertOilChangeEventTimer-sec);
    if(robertOilChangeEventTimer===0){
      const r=people.find(p=>p.id==='robert');
      if(r){r.path=[];r.repathTimer=0;}
      setBubble('Robert',
        '\u00d6lwechsel abgeschlossen. Das Golfkart ist wieder bereit f\u00fcr den n\u00e4chsten Einsatz.',7);
      msg.textContent='Robert hat den \u00d6lwechsel abgeschlossen und r\u00e4umt sein Werkzeug weg.';
    }
  }
}
function updateBaseNpcs(dt,ph){
  const claimed=new Set(),avoid=[...people,player];
  for(const p of people)updateBaseNpc(p,ph,claimed,avoid,dt);
  updateNpcSocial(dt);
  updateLeonGreeting(dt/1000);
}
function updateBaseNpc(p,ph,claimed,avoid,dt){
  const sec=dt/1000;
  if(worldZone!=='base'&&!(p.id==='leon'&&leonFollowing&&fogZone())){
    p.moving=false;
    return;
  }
  if(!p.locEl)p.locEl=document.getElementById('loc_'+p.name.replace(/[^A-Za-z0-9]+/g,'_'));
  if(p.id==='robert'&&robertOilChangeEventTimer>0){
    p.actKind='work';p.moving=false;p.path=[];
    setLocText(p.locEl,'\u00d6lwechsel am Golfkart \u00b7 Fahrzeuggarage');
    return;
  }
  const goal=doorChore(p,canteenGoal(p,npcGoal(p,ph),claimed,sec));
  p.actKind=goal.kind;p.currentAct=goal.act;p.currentLoc=goal.loc;
  setLocText(p.locEl,goal.act+' \u00b7 '+goal.loc);
  if(dlg&&dlg.npc.name===p.name){p.moving=false;return;}
  if(p.id==='leon'&&leonFollowing)p.socialHold=0;
  if(p.socialHold>0){
    p.socialHold=Math.max(0,p.socialHold-sec);
    if(p.socialHold>0){p.moving=false;p.path=[];return;}
  }
  if(p.id==='leon'&&leonFollowing&&fogZone()){
    leonFollowStep(p,dt);
    return;
  }
  walkBaseNpc(p,goal,dt,avoid);
}
function leonNpc(){return people.find(q=>q.id==='leon');}
// Beendet die Begleitung; Leon steht wieder in seinem Quartier.
function sendLeonHome(){
  if(!leonFollowing)return;
  const l=leonNpc();
  if(l){l.x=4.5;l.y=3.5;l.path=[];l.repathTimer=0;l.moving=false;}
  leonFollowing=false;
}
function leonFollowStep(p,dt){
  if(playerHidden){p.moving=false;p.path=[];return;}
  if((kartMode&&worldZone==='level0')||(poolBoatMode&&worldZone==='poolrooms')){
    p.x=player.x;p.y=player.y;p.moving=false;p.path=[];
    return;
  }
  const fx=face==='left'?1:(face==='right'?-1:0),fy=face==='up'?1:(face==='down'?-1:0);
  const gx=player.x+fx*0.9,gy=player.y+fy*0.9,zone=worldZone;
  let gap=hyp(gx-p.x,gy-p.y);
  if(gap>8){
    const f=freeSpotNear(gx,gy,zone,pathBlocked);
    if(f){p.x=f.x;p.y=f.y;p.path=[];gap=hyp(gx-p.x,gy-p.y);}
  }
  if(gap>1.05)stepEntityAlongPath(p,gx,gy,gap>2.5?4.8:1.7,dt,zone);
  else{p.moving=false;p.path=[];}
  if(zone==='level0')revealFogAt(p.x,p.y,2,'level0');
}
function walkBaseNpc(p,goal,dt,avoid){
  const sec=dt/1000;
  // Entfernte Basis-NPCs werden abstrakt simuliert statt pro Schritt A*-Pfade zu berechnen.
  const playerDist=hyp(p.x-player.x,p.y-player.y);
  // Sichtbereich aus dem Kameraziel des Spielers, nicht aus der geglaetteten Kamera: die gehoert nur zur Darstellung.
  const vx=clamp(player.x*tile-400,0,W*tile-800)/tile;
  const vy=clamp(player.y*tile-260,0,H*tile-520)/tile;
  const offView=(x,y)=>x<vx-2||y<vy-2||x>vx+22||y>vy+15;
  if(playerDist>13&&offView(p.x,p.y)&&offView(goal.x,goal.y)){
    p.farSimTimer=(p.farSimTimer||0)-sec;
    if(p.farSimTimer<=0){
      p.farSimTimer=3.5;
      p.path=[];p.repathTimer=0;p.moving=false;
      p.x=goal.x;p.y=goal.y;p.stuckT=0;
    }
    return;
  }
  p.farSimTimer=0;
  const distToGoal=hyp(goal.x-p.x,goal.y-p.y);
  if(distToGoal>0.22){
    stepEntityAlongPath(p,goal.x,goal.y,1.45,dt,'base',avoid);
    p.stuckT=p.moving?0:(p.stuckT||0)+sec;
    if(p.stuckT>4){
      p.path=[];p.repathTimer=0;
      if(isTileBlocked(Math.floor(p.x),Math.floor(p.y),'base')){const f=nearestFreeTile(p.x,p.y);p.x=f.x;p.y=f.y;}
      if(p.stuckT>10&&hyp(p.x-player.x,p.y-player.y)>9){p.x=goal.x;p.y=goal.y;p.stuckT=0;}
    }
  }else{
    p.moving=false;
    p.path=[];
    p.stuckT=0;
  }
}
let leonReactT=20;
function leonGreeting(){
  const ph=getDayPhase().key;
  if(injuries.length)return 'Du bist verletzt! Geh zu Dr. Weber.';
  if(hunger<30||thirst<30)return 'Iss und trink was, J. Ernsthaft.';
  if(mState.expReturned&&!leonMemoryFlags.welcomedBack){
    leonMemoryFlags.welcomedBack=true;
    return 'Du bist zur\u00fcck! Ich hab am Tor gewartet.';
  }
  if(ph==='evening'&&player.x<8&&player.y<6)return 'Lust auf eine Runde Xbox?';
  if(ph==='night')return 'Schlaf gut, Jonas \u2026';
  const pool=[
    'Hey, J!','Alles klar bei dir?','Ich hab die Karten nochmal angeschaut.','Pass auf dich auf da drau\u00dfen.'
  ];
  if(leonBond>=90)pool.push('Gut, dass du da bist.');
  if(leonMemoryFlags.playedTogether)pool.push('Revanche heute Abend?');
  return pool[Math.floor(simRand()*pool.length)];
}
function updateLeonGreeting(sec){
  if(!(worldZone==='base'&&started&&!dlg))return;
  leonReactT-=sec;
  const leon=leonNpc();
  if(leon&&leonReactT<=0&&!leon.moving&&leon.actKind!=='sleep'&&hyp(leon.x-player.x,leon.y-player.y)<2.4){
    leonReactT=70+simRand()*40;
    setBubble('Leon',leonGreeting(),4.5);
  }
}

/* NPC-GESPRAECHE ZWISCHEN DEN SCHICHTEN */
function setBubble(name,text,sec){npcBubbles[name]={text,t:sec};}
let npcSocialScan=0;
const npcSocialCooldowns={};
const NPC_SOCIAL_LINES={
  'leon|noah':[
    ['Leon','Hast du die neue Karte vom Nordkorridor gesehen?'],
    ['Noah Berger','Ja. Ich habe die Engstelle f\u00fcr die n\u00e4chste Patrouille markiert.']
  ],
  'elena|thomas':[
    ['Elena','Die letzte Expedition war anstrengend. Wie geht es deinem Team?'],
    ['Thomas','Besser. Ein ruhiger Abend im Aufenthaltsraum hilft schon.']
  ],
  'lena|sara':[
    ['Lena Vogt','Ich habe dir ein paar freie Seiten f\u00fcr deine Karten hingelegt.'],
    ['Sara Khan','Perfekt. Ich wollte die neuen Poolrooms-Sektoren einzeichnen.']
  ],
  'darwin|weber':[
    ['Darwin','Die Messger\u00e4te laufen wieder stabil.'],
    ['Dr. Weber','Gut. Ich vergleiche die Werte morgen mit den Proben aus Level 37.']
  ],
  'david|miller':[
    ['David','Kanal 3 ist sauber. Keine St\u00f6rungen im Basisnetz.'],
    ['Miller','Gut. Halte die Verbindung f\u00fcr die n\u00e4chste Expedition bereit.']
  ],
  'maartje|sara':[
    ['Maartje','Ich habe die neuesten Karten ins Archiv einsortiert.'],
    ['Sara Khan','Dann schaue ich sp\u00e4ter vorbei. Danke!']
  ],
  'robert|thomas':[
    ['Robert','Das Golfkart l\u00e4uft wieder rund.'],
    ['Thomas','Dann hoffe ich, dass du es nicht gleich wieder auseinanderbaust.']
  ]
};
function updateNpcSocial(dt){
  if(worldZone!=='base'||!started||dlg||sleepAnim||uiOpen())return;
  const sec=dt/1000;
  for(const k in npcSocialCooldowns)npcSocialCooldowns[k]=Math.max(0,npcSocialCooldowns[k]-sec);
  npcSocialScan-=sec;
  if(npcSocialScan>0)return;
  npcSocialScan=2.8;
  for(let i=0;i<people.length;i++){
    const a=people[i];
    if(a.moving||a.socialHold>0||(a.id==='robert'&&robertOilChangeEventTimer>0))continue;
    for(let j=i+1;j<people.length;j++){
      const b=people[j];
      if(b.moving||b.socialHold>0||(b.id==='robert'&&robertOilChangeEventTimer>0))continue;
      if(hyp(a.x-b.x,a.y-b.y)>1.55)continue;
      const pair=[a.id,b.id].sort().join('|');
      if(npcSocialCooldowns[pair]>0)continue;
      const talkReady=a.actKind==='talk'||b.actKind==='talk'
    ||(MEAL_ACT.test(a.currentAct||'')&&MEAL_ACT.test(b.currentAct||''));
      if(!talkReady)continue;
      const lines=NPC_SOCIAL_LINES[pair]||[[a.name,'Alles ruhig heute?'],[b.name,'Ja. Hoffentlich bleibt es so.']];
      a.socialHold=3.8;b.socialHold=3.8;
      a.moving=false;b.moving=false;a.path=[];b.path=[];
      a.lastDir=faceTo(a.x,a.y,b.x,b.y);b.lastDir=faceTo(b.x,b.y,a.x,a.y);
      setBubble(lines[0][0],lines[0][1],4.1);
      setBubble(lines[1][0],lines[1][1],4.1);
      npcSocialCooldowns[pair]=58+simRand()*22;
      break;
    }
  }
}

/* LEVEL 0: MARKUS IM FELD */
let markusAtBase=false;
// Figuren eines neuen Laufs: Laufzeitfelder setzt restoreEntityBase(), hier Timer und Morgenplaetze.
function resetNpcState(){
  markusAtBase=false;leonReactT=20;npcSocialScan=0;
  npcDoorScanTimer=0;npcDoorScanElapsed=0;
  for(const k in npcSocialCooldowns)delete npcSocialCooldowns[k];
  people.forEach(p=>{const g=p.schedule.morning;p.x=g.x;p.y=g.y;p.path=[];});
}
// Einsatzbeginn am Morgen und bei jeder Expedition; unter MARKUS_WEAK_HP weicht Markus zurueck.
const MARKUS_START={x:11.5,y:6.5},MARKUS_WEAK_HP=25;
const markus={
  id:'markus',
  name:"Markus",
  role:"M.E.G.-Feldbeobachter (Level 0)",
  color:"#5d8776",
  ...MARKUS_START,
  dir:"down",
  walkT:0,
  writing:false,
  writeTimer:2.5,
  alertedTimer:0,
  fleeingBacteria:false,
  tranqAmmo:2, // Begrenzter Vorrat an Betaeubungspfeilen fuer Notfaelle
  tranqCooldown:0,
  hp:100,          // erholt sich langsam, solange kein Kampf laeuft
  attackCd:0,
  swingT:0,
  retreatT:0,
  wpIdx:0,
  path:[],
  repathTimer:0,
  waypoints:[
    {x:11.5,y:6.5},
    {x:19.5,y:6.5},
    {x:28.5,y:4.5},
    {x:32.5,y:9.5},
    {x:35.5,y:18.5},
    {x:25.5,y:15.5},
    {x:16.5,y:22.5},
    {x:9.5,y:19.5}
  ]
};
// Kampf gegen die Bacteria, Rueckzug unter 25 HP + Notfall-Betaeubungspfeil
function updateMarkusField(dt){
  if(markusAtBase||!levelEntitiesActive('level0'))return;
  const sec=dt/1000;
  markus.alertedTimer=Math.max(0,markus.alertedTimer-sec);
  markus.tranqCooldown=Math.max(0,markus.tranqCooldown-sec);
  markus.attackCd=Math.max(0,markus.attackCd-sec);
  markus.swingT=Math.max(0,markus.swingT-sec);
  markus.retreatT=Math.max(0,markus.retreatT-sec);
  const bAlive=bacteria.active&&bacteria.state!=='defeated';
  const distB=bAlive?hyp(bacteria.x-markus.x,bacteria.y-markus.y):999;
  const seesB=bAlive&&bacteria.state!=='stunned'&&distB<7.5&&
  hasLineOfSight(markus.x,markus.y,bacteria.x,bacteria.y,'level0');
  const engage=bAlive&&(seesB||(bacteria.state==='stunned'&&distB<6)||(bacteria.targetKind==='markus'&&distB<8.5));
  if(!engage)markus.hp=Math.min(100,markus.hp+sec*1.5);
  if(engage)markusFight(distB,dt);
  else markusPatrol(dt);
}
function markusFight(distB,dt){
  markus.alertedTimer=4.2;
  markus.writing=false;
  const weak=markus.hp<MARKUS_WEAK_HP;
  if(weak||markus.retreatT>0){
    markus.fleeingBacteria=true;
    // Notfall-Betaeubungspfeil nur in akuter Bedraengnis (<2.2 Kacheln), mit begrenztem Vorrat
    if(weak&&distB<2.2&&markus.tranqAmmo>0&&markus.tranqCooldown<=0&&bacteria.state!=='stunned'){
      markus.tranqAmmo--;
      markus.tranqCooldown=14;
      bacteria.state='stunned';
      bacteria.stunTimer=5.5;
      bacteria.dartStun=true;
      bacteria.targetKind=null;
      bacteria.path=[];
      playSfx('dart');
      msg.textContent='MARKUS SCHIESST EINEN BET\u00c4UBUNGSPFEIL! Bacteria sackt bet\u00e4ubt zusammen \u2014 Markus flieht in Sicherheit (Rest: '+
    markus.tranqAmmo+').';
    }else{
      const awayX=clamp(markus.x+(markus.x-bacteria.x)*2.4,2,W0-3);
      const awayY=clamp(markus.y+(markus.y-bacteria.y)*2.4,2,H0-3);
      stepEntityAlongPath(markus,awayX,awayY,2.1,dt,'level0');
    }
  }else{
    markus.fleeingBacteria=false;
    if(distB<=1.35){
      markus.moving=false;
      markus.dir=faceTo(markus.x,markus.y,bacteria.x,bacteria.y);
      if(markus.attackCd<=0)markusAttack();
    }else{
      stepEntityAlongPath(markus,bacteria.x,bacteria.y,2.0,dt,'level0');
    }
  }
}
function markusPatrol(dt){
  markus.fleeingBacteria=false;
  if(markus.writing){
    markus.moving=false;
    markus.writeTimer-=dt/1000;
    if(markus.writeTimer<=0){
      markus.writing=false;
      markus.wpIdx=(markus.wpIdx+1)%markus.waypoints.length;
      markus.path=[];
    }
  }else{
    const wp=markus.waypoints[markus.wpIdx];
    const reached=stepEntityAlongPath(markus,wp.x,wp.y,1.65,dt,'level0');
    if(reached||hyp(wp.x-markus.x,wp.y-markus.y)<0.22){
      markus.writing=true;
      markus.writeTimer=3.0+simRand()*2.0;
      markus.path=[];
    }
  }
}
function markusAttack(){
  markus.attackCd=1.3;markus.swingT=0.35;markus.retreatT=0.5;
  const dmg=bacteria.state==='stunned'?40:26;
  bacteria.hp=Math.max(0,bacteria.hp-dmg);bacteria.hurtT=0.3;
  if(bacteria.state!=='stunned'){bacteria.state='stunned';bacteria.stunTimer=0.6;}
  bacteria.despawnTimer=Math.max(bacteria.despawnTimer,10);
  pushBacteria(markus.x,markus.y,0.5);
  playSfx('zap');
  if(bacteria.hp<=0){defeatBacteria();return;}
  if(hyp(markus.x-player.x,markus.y-player.y)<10)
    msg.textContent='Markus trifft die Bacteria mit seinem Schockstab! ('+
   Math.round(bacteria.hp)+' / '+bacteria.maxHp+')';
}

/* LEVEL 0: BACTERIA MIT PATROUILLE, ENTDECKUNG (!), VERFOLGUNG, SUCHE & BETAEUBUNG */
// Hoechsttempo der Verfolgung in m/s (Spieler rennt 4 m/s).
const BACTERIA_CHASE_MPS=3,BACTERIA_LASH_REACH=1.3;
// Sichtweite in Feldern, Suchdauer nach verlorenem Sichtkontakt und Pause zwischen zwei Lauten in Sekunden.
const BACTERIA_SIGHT=8,BACTERIA_SEARCH_S=6.5,BACTERIA_SOUND_S=5.5;
// So nah muss eine Entity Jonas kommen, um ihn zu erwischen.
const ENTITY_HIT_REACH=0.75;
const bacteria={
  active:false,
  lashCd:0,
  lashT:0,
  spawnCooldown:12,
  despawnTimer:0,
  soundCooldown:0,
  state:'patrol', // 'patrol' | 'detected' | 'chase' | 'search' | 'stunned' | 'defeated'
  targetKind:null, // 'markus' | 'player'
  hp:100,
  maxHp:100,
  hurtT:0,
  defeatT:0,
  detectTimer:0,
  searchTimer:0,
  stunTimer:0,
  lastKnownX:28.5,
  lastKnownY:12.5,
  x:28.5,
  y:12.5,
  dir:'down',
  walkT:0,
  path:[],
  repathTimer:0,
  wpIdx:0,
  waypoints:[
    {x:28.5,y:12.5},
    {x:35.5,y:18.5},
    {x:25.5,y:15.5},
    {x:43.5,y:15.5},
    {x:35.5,y:32.5},
    {x:24.5,y:29.5}
  ]
};
function updateBacteria(dt){
  if(!levelEntitiesActive('level0'))return;
  const sec=dt/1000;
  bacteria.hurtT=Math.max(0,bacteria.hurtT-sec);
  bacteria.lashCd=Math.max(0,bacteria.lashCd-sec);
  bacteria.lashT=Math.max(0,bacteria.lashT-sec);
  bacteria.soundCooldown=Math.max(0,bacteria.soundCooldown-sec);
  if(!bacteria.active){
    bacteria.spawnCooldown-=sec;
    if(bacteria.spawnCooldown<=0)spawnBacteria();
    return;
  }
  if(bacteria.state==='defeated'){
    bacteria.defeatT-=sec;
    bacteria.moving=false;
    if(bacteria.defeatT<=0){
      bacteria.active=false;bacteria.state='patrol';bacteria.hp=bacteria.maxHp;
    }
    return;
  }
  bacteria.despawnTimer-=sec;
  if(bacteria.state==='stunned'){
    bacteria.stunTimer-=sec;
    bacteria.moving=false;
    if(bacteria.stunTimer<=0){
      bacteria.state='patrol';
      bacteria.path=[];
      if(bacteria.dartStun)msg.textContent='Die bet\u00e4ubende Wirkung l\u00e4sst nach \u2014 Bacteria regt sich wieder.';
      bacteria.dartStun=false;
    }
  }else{
    bacteriaHunt(dt);
  }
  if(bacteria.active&&bacteria.despawnTimer<=0&&bacteria.state==='patrol'){
    bacteria.active=false;
    bacteria.spawnCooldown=24+simRand()*14;
  }
}
function bacteriaHunt(dt){
  const sec=dt/1000;
  const dPlayer=playerHidden?999:hyp(player.x-bacteria.x,player.y-bacteria.y);
  // Die Tentakel reichen gut ein Feld weit: wer hineingeraet, bekommt einen Hieb, hoechstens einen pro Sekunde.
  if(dPlayer<BACTERIA_LASH_REACH&&dPlayer>=ENTITY_HIT_REACH&&bacteria.lashCd<=0&&
  hasLineOfSight(bacteria.x,bacteria.y,player.x,player.y,'level0')){
    const lDmg=Math.max(1,Math.round(3*equipEffect().dmg));
    health=Math.min(health,Math.max(10,health-lDmg));bacteria.lashCd=1;bacteria.lashT=0.35;
    playSfx('bacteriaAttack');syncProfileUI();
    msg.textContent='Ein Tentakel der Bacteria trifft dich! (-'+lDmg+' Gesundheit)';
  }
  const canSeePlayer=dPlayer<BACTERIA_SIGHT&&hasLineOfSight(bacteria.x,bacteria.y,player.x,player.y,'level0');
  const dMarkus=hyp(markus.x-bacteria.x,markus.y-bacteria.y);
  const canSeeMarkus=!markusAtBase&&dMarkus<BACTERIA_SIGHT&&hasLineOfSight(bacteria.x,bacteria.y,markus.x,markus.y,'level0');
  // Einmal umschalten: die Suche laeuft dann ab, und die Bacteria zieht weiter, statt vor der Klappe zu warten.
  if(playerHidden&&bacteria.targetKind==='player'&&(bacteria.state==='chase'||bacteria.state==='detected')){
    bacteria.state='search';bacteria.searchTimer=4.5;bacteria.targetKind=null;bacteria.path=[];
  }
  let spottedKind=null;
  if(canSeeMarkus&&(!canSeePlayer||dMarkus<=dPlayer))spottedKind='markus';
  else if(canSeePlayer)spottedKind='player';
  bacteriaSight(spottedKind);
  if(bacteria.state==='detected'){
    bacteria.detectTimer-=sec;
    bacteria.moving=false;
    if(bacteria.detectTimer<=0){
      bacteria.state='chase';
      bacteria.searchTimer=BACTERIA_SEARCH_S;
      bacteria.path=[];
    }
  }else if(bacteria.state==='chase'){
    bacteriaChase(dt,dPlayer,dMarkus);
  }else if(bacteria.state==='search'){
    bacteria.searchTimer-=sec;
    stepEntityAlongPath(bacteria,bacteria.lastKnownX,bacteria.lastKnownY,1.75,dt,'level0');
    if(bacteria.searchTimer<=0){
      bacteria.state='patrol';bacteria.targetKind=null;bacteria.path=[];
    }
  }else{
    const wp=bacteria.waypoints[bacteria.wpIdx];
    const reached=stepEntityAlongPath(bacteria,wp.x,wp.y,1.55,dt,'level0');
    if(reached||hyp(wp.x-bacteria.x,wp.y-bacteria.y)<0.25){
      bacteria.wpIdx=(bacteria.wpIdx+1)%bacteria.waypoints.length;
    }
  }
}
function bacteriaTarget(){return bacteria.targetKind==='markus'?markus:player;}
function bacteriaSight(spottedKind){
  if(spottedKind){
    if(bacteria.state==='patrol'||bacteria.state==='search'){
      bacteria.state='detected';
      bacteria.detectTimer=0.55;
      bacteria.targetKind=spottedKind;
      playSfx('bacteriaAlert');
      bacteria.soundCooldown=BACTERIA_SOUND_S;
      if(spottedKind==='markus'){
        markus.alertedTimer=4.5;
        msg.textContent='BACTERIA ENTDECKT MARKUS! Ein rotes \u201e!\u201c erscheint \u2014 Bacteria sprintet auf Markus zu!';
      }else{
        msg.textContent='BACTERIA ENTDECKT DICH! Ein rotes \u201e!\u201c erscheint \u2014 lauf in Deckung!';
      }
    }else{
      bacteria.state='chase';
      bacteria.targetKind=spottedKind;
      bacteria.searchTimer=BACTERIA_SEARCH_S;
      const t=bacteriaTarget();bacteria.lastKnownX=t.x;bacteria.lastKnownY=t.y;
    }
  }else if(bacteria.state==='chase'){
    bacteria.state='search';
    bacteria.searchTimer=BACTERIA_SEARCH_S;
    bacteria.path=[];
    msg.textContent='Bacteria hat den Sichtkontakt verloren und sucht den Bereich ab\u2026';
  }
}
function bacteriaChase(dt,dPlayer,dMarkus){
  if(bacteria.soundCooldown<=0){playSfx('bacteria');bacteria.soundCooldown=BACTERIA_SOUND_S+simRand()*2.5;}
  if(markusAtBase&&bacteria.targetKind==='markus')bacteria.targetKind='player';
  const t=bacteriaTarget();
  bacteria.lastKnownX=t.x;bacteria.lastKnownY=t.y;
  stepEntityAlongPath(bacteria,t.x,t.y,BACTERIA_CHASE_MPS/M_PER_TILE,dt,'level0');
  if(bacteria.targetKind==='markus'&&dMarkus<0.85){
    markus.alertedTimer=4.5;
    if(markus.attackCd<=0&&markus.hp>=MARKUS_WEAK_HP){
      markusAttack();
    }else{
      if(simRand()<0.5){
        msg.textContent='Markus weicht der Bacteria im letzten Moment aus!';
      }else{
        markus.hp=Math.max(10,markus.hp-10);markus.retreatT=1.2;
        msg.textContent='Die Bacteria erwischt Markus! Er weicht zur\u00fcck (Zustand '+Math.round(markus.hp)+' %).';
        playSfx('bacteria');
      }
      pushBacteria(markus.x,markus.y,0.6);bacteria.state='stunned';bacteria.stunTimer=1.0;
    }
  }else if(bacteria.targetKind==='player'&&dPlayer<ENTITY_HIT_REACH){
    const ef=equipEffect();
    const bDmg=Math.round(18*ef.dmg);
    health=Math.min(health,Math.max(10,health-bDmg));
    stamina=Math.min(stamina,Math.max(10,stamina-20));
    const inj=injure('kratzwunde');
    playSfx('bacteriaAttack');
    bacteria.active=false;bacteria.state='patrol';bacteria.targetKind=null;bacteria.spawnCooldown=25;
    player={...LEVEL0_SAFE};camSnap=true;updateFov();
    syncProfileUI();playSfx('bacteria');
    msg.textContent='ANGRIFF DER BACTERIA! Du wurdest zum sicheren Startbereich von Level 0 zur\u00fcckgedr\u00e4ngt (-'+
   bDmg+' Gesundheit).'+inj;
    save();
  }
}
function spawnBacteria(){
  const cands=[{x:28.5,y:12.5},{x:35.5,y:18.5},{x:43.5,y:15.5},{x:35.5,y:32.5},{x:24.5,y:29.5}];
  const ok=cands.filter(pt=>{
    const tx=Math.floor(pt.x),ty=Math.floor(pt.y);
    return !pathBlocked(tx,ty,'level0')
   &&hyp(pt.x-player.x,pt.y-player.y)>12&&(markusAtBase||hyp(pt.x-markus.x,pt.y-markus.y)>6);
  });
  if(!ok.length){bacteria.spawnCooldown=9;return;}
  const chosen=ok[Math.floor(simRand()*ok.length)];
  bacteria.x=chosen.x;bacteria.y=chosen.y;
  bacteria.active=true;bacteria.state='patrol';bacteria.targetKind=null;
  bacteria.hp=bacteria.maxHp;bacteria.hurtT=0;bacteria.despawnTimer=42;bacteria.path=[];bacteria.soundCooldown=4;
  playSfx('bacteriaSpawn');
  triggerRadioMessage('M.E.G.-Sensor: Unbekannte Bewegung in Level 0 gemeldet.');
  if(equipEffect().radioWarn)
    msg.textContent='Funkger\u00e4t am Gurt: Bewegung etwa '+
   Math.round(hyp(chosen.x-player.x,chosen.y-player.y))+' Felder entfernt!';
}
function pushBacteria(fromX,fromY,d){
  const dx=bacteria.x-fromX,dy=bacteria.y-fromY,len=Math.max(0.01,hyp(dx,dy));
  const nx=bacteria.x+dx/len*d,ny=bacteria.y+dy/len*d;
  moveBody(bacteria,nx,ny,'level0');
  bacteria.path=[];
}
function defeatBacteria(){
  bacteria.state='defeated';bacteria.defeatT=1.4;bacteria.targetKind=null;bacteria.path=[];bacteria.moving=false;
  bacteria.spawnCooldown=60+simRand()*30;
  stats.enemiesDefeated++;
  leonMemoryFlags.bacteriaWin=true;
  msg.textContent='Markus hat die Bacteria zur\u00fcckgeschlagen! Sie zerf\u00e4llt in den Schatten \u2013 f\u00fcr eine Weile ist es ruhig.';
  playSfx('bacteriaDefeat');
  addMessage('Markus','Bacteria zur\u00fcckgeschlagen',
    'Feldbericht: Die Bacteria wurde zur\u00fcckgeschlagen. Erfahrungsgem\u00e4\u00df taucht sie nach ein bis zwei Minuten wieder auf. Bleib wachsam.',
    true);
  save();
}

/* LEVEL 0: SMILER IN DUNKLEN ZONEN */
const smiler={
  active:false,
  spawnCooldown:10,
  scareTimer:0,
  x:32.5,
  y:18.5
};
function updateSmiler(dt){
  if(!levelEntitiesActive('level0'))return;
  const sec=dt/1000;
  if(smiler.scareTimer>0)smiler.scareTimer=Math.max(0,smiler.scareTimer-sec);
  if(!smiler.active){
    smiler.spawnCooldown-=sec;
    if(smiler.spawnCooldown<=0&&smiler.scareTimer<=0){
      const okSpots=SMILER_DARK_SPOTS.filter(pt=>isDarkTile(Math.floor(pt.x),Math.floor(pt.y))&&
    hyp(pt.x-player.x,pt.y-player.y)>4.5);
      if(okSpots.length>0){
        const chosen=okSpots[Math.floor(simRand()*okSpots.length)];
        smiler.x=chosen.x;smiler.y=chosen.y;smiler.active=true;
        msg.textContent='In einer dunklen Zone gl\u00fchen zwei Augen und ein breites Grinsen\u2026 (Dr\u00fccke H zum Schreien!)';
        playSfx('spook');
      }else{
        smiler.spawnCooldown=7;
      }
    }
    return;
  }
  const dSm=playerHidden?999:hyp(player.x-smiler.x,player.y-smiler.y);
  if(dSm>=7.5)return;
  const dx=player.x-smiler.x,dy=player.y-smiler.y,len=Math.max(0.01,hyp(dx,dy));
  const nx=smiler.x+(dx/len)*1.35*sec,ny=smiler.y+(dy/len)*1.35*sec;
  moveBody(smiler,nx,ny,'level0');
  if(dSm<ENTITY_HIT_REACH){
    const ef=equipEffect(),smDmg=Math.round(15*ef.dmg*ef.smiler),smInj=injure('schock');
    health=Math.min(health,Math.max(12,health-smDmg));
    smiler.active=false;smiler.spawnCooldown=18;
    syncProfileUI();playSfx('spook');
    msg.textContent='Der Smiler hat dich im Dunkeln erwischt (-'+smDmg+
   ' Gesundheit)! Mit H kannst du ihn rechtzeitig verscheuchen.'+smInj;
  }
}

/* POOLROOMS: STROEMUNGSSCHATTEN (LEVEL 37) */
const poolEntity={
  active:false,
  spawnCooldown:11,
  x:28.5,
  y:20.5,
  walkT:0,
  waypoints:[
    {x:17.5,y:7.5},
    {x:33.5,y:8.5},
    {x:28.5,y:20.5},
    {x:47.5,y:18.5},
    {x:23.5,y:31.5}
  ]
};
function updatePoolEntity(dt){
  if(!levelEntitiesActive('poolrooms'))return;
  const sec=dt/1000;
  if(!poolEntity.active){
    poolEntity.spawnCooldown-=sec;
    if(poolEntity.spawnCooldown<=0){
      const wp=poolEntity.waypoints[Math.floor(simRand()*poolEntity.waypoints.length)];
      if(hyp(wp.x-player.x,wp.y-player.y)>8){
        poolEntity.x=wp.x;poolEntity.y=wp.y;poolEntity.active=true;
        msg.textContent='Unter der Wasseroberfl\u00e4che zieht ein dunkler Str\u00f6mungsschatten vorbei\u2026';
        playSfx('spook');
      }else{
        poolEntity.spawnCooldown=7;
      }
    }
    return;
  }
  const dPe=playerHidden?999:hyp(player.x-poolEntity.x,player.y-poolEntity.y);
  if(dPe>=8.0)return;
  const dx=player.x-poolEntity.x,dy=player.y-poolEntity.y,len=Math.max(0.01,hyp(dx,dy));
  const nx=poolEntity.x+(dx/len)*1.4*sec,ny=poolEntity.y+(dy/len)*1.4*sec;
  moveBody(poolEntity,nx,ny,'poolrooms');
  if(dPe<ENTITY_HIT_REACH){
    const ef=equipEffect(),cuSta=Math.round(24*ef.current),cuDmg=Math.round(10*ef.dmg);
    stamina=Math.min(stamina,Math.max(10,stamina-cuSta));
    health=Math.min(health,Math.max(15,health-cuDmg));
    poolEntity.active=false;poolEntity.spawnCooldown=20;
    syncProfileUI();playSfx('splash');
    msg.textContent='Der Str\u00f6mungsschatten zieht dich kurz unter Wasser (-'+cuSta+
   ' Ausdauer, -'+cuDmg+' Gesundheit)!';
  }
}

/* LEVEL FUN: PARTYGOER */
const FUN_PARTYGOER_START={x:25.5,y:8.5,dir:'down',walkT:0,targetX:25.5,targetY:8.5,alertT:0,scaredT:0,wanderT:0};
const funPartygoer={...FUN_PARTYGOER_START};
function updatePartygoer(dt){
  if(!levelEntitiesActive('fun'))return;
  const sec=dt/1000,dist=playerHidden?999:hyp(player.x-funPartygoer.x,player.y-funPartygoer.y);
  funPartygoer.alertT=Math.max(0,funPartygoer.alertT-sec);
  funPartygoer.scaredT=Math.max(0,(funPartygoer.scaredT||0)-sec);
  if(funPartygoer.scaredT>0){
    const ax=funPartygoer.x-player.x,ay=funPartygoer.y-player.y,len=Math.max(.1,hyp(ax,ay));
    funPartygoer.targetX=funPartygoer.x+ax/len*5;
    funPartygoer.targetY=funPartygoer.y+ay/len*4;
  }else if(dist<7.5){
    funPartygoer.targetX=player.x;
    funPartygoer.targetY=player.y;
  }else if(hyp(funPartygoer.targetX-funPartygoer.x,funPartygoer.targetY-funPartygoer.y)<.45||
   (funPartygoer.wanderT=(funPartygoer.wanderT||0)-sec)<=0){
    for(let i=0;i<8;i++){
      funPartygoer.targetX=18.5+simRand()*9;
      funPartygoer.targetY=5+simRand()*5;
      if(!isTileBlocked(Math.floor(funPartygoer.targetX),Math.floor(funPartygoer.targetY),'fun'))break;
    }
    funPartygoer.wanderT=6;
  }
  const dx=funPartygoer.targetX-funPartygoer.x,dy=funPartygoer.targetY-funPartygoer.y,len=hyp(dx,dy);
  if(len>.18){
    const nx=funPartygoer.x+dx/len*.32*sec,ny=funPartygoer.y+dy/len*.32*sec;
    moveBody(funPartygoer,nx,ny,'fun');
    funPartygoer.dir=faceDir(dx,dy);
    funPartygoer.walkT+=dt;
  }
  if(dist<1.15&&funPartygoer.alertT<=0){
    funPartygoer.alertT=2.8;
    msg.textContent='Ein Partygoer hat dich bemerkt. Sein Grinsen wirkt irgendwie falsch\u2026';
    playSfx('alert');
  }
}
