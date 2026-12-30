/* ITEM-DEFINITIONEN */
const ITEM_DEFS={
  wasserflasche:{
    id:'wasserflasche',name:'Wasserflasche',
    desc:'Klare Feldflasche mit Trinkwasser. Stellt +35 Durst und +10 Ausdauer wieder her.',
    icon:'water',usable:true,use:{thirst:35,stamina:10},cat:'drink',stack:5,
    info:'Standard-Feldflasche der M.E.G. F\u00fcllstand: voll. Wer genug trinkt, erm\u00fcdet langsamer.'
  },
  muesliriegel:{
    id:'muesliriegel',name:'M\u00fcsliriegel',
    desc:'Verpackter Energieriegel mit Hafer und N\u00fcssen. Stellt +35 Hunger und +10 Ausdauer wieder her.',
    icon:'bar',usable:true,use:{hunger:35,stamina:10},cat:'food',stack:5,
    info:'Haltbar, leicht und nahrhaft. Leon mag die mit Schokolade am liebsten.'
  },
  konservenmahlzeit:{
    id:'konservenmahlzeit',name:'Konservenmahlzeit',
    desc:'Eine vollst\u00e4ndige M.E.G.-Feldration. Stellt +48 Hunger und +6 Ausdauer wieder her.',
    icon:'bar',usable:true,use:{hunger:48,stamina:6},cat:'food',stack:4,
    info:'Eintopf aus der Feldk\u00fcche, in der Dose haltbar gemacht.'
  },
  apfel:{
    id:'apfel',name:'Apfel',
    desc:'Frisches Obst aus der heutigen Lieferung. Stellt +22 Hunger und +4 Durst wieder her.',
    icon:'bar',usable:true,use:{hunger:22,thirst:4},cat:'food',stack:5,
    info:'Frisch aus der Tageslieferung der Kantine.'
  },
  isotonisches_getraenk:{
    id:'isotonisches_getraenk',name:'Isotonisches Getr\u00e4nk',
    desc:'Eine Flasche Elektrolytgetr\u00e4nk. Stellt +38 Durst und +14 Ausdauer wieder her und senkt die M\u00fcdigkeit leicht.',
    icon:'water',usable:true,use:{thirst:38,stamina:14,fatigue:-8},cat:'drink',stack:5,
    info:'Elektrolyte f\u00fcr lange M\u00e4rsche. Vertreibt leichte M\u00fcdigkeit (-8).'
  },
  verbandspaeckchen:{
    id:'verbandspaeckchen',name:'Verbandrolle',
    desc:'Aufgerolltes Verbandsmaterial der Sanit\u00e4t. Stellt +35 Gesundheit wieder her und versorgt eine leichte Verletzung.',
    icon:'medkit',usable:true,use:{health:35},cat:'med',stack:5,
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
    icon:'pills',usable:true,use:{health:15,fatigue:-10},cat:'med',stack:5,
    info:'Nicht mehr als zwei am Tag, sagt Dr. Weber.'
  },
  erste_hilfe_set:{
    id:'erste_hilfe_set',name:'Erste-Hilfe-Set',
    desc:'Vollst\u00e4ndiges Sanit\u00e4tsset. Stellt +60 Gesundheit wieder her und versorgt alle Verletzungen.',
    icon:'firstaid',usable:true,use:{health:60},cat:'med',stack:3,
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

/* FUNDORTE IN DER WELT */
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
  // Level 37: Poolrooms
  {uid:'pool_diary_1',itemId:'feldtagebuch',x:46.5,y:8.5,zone:'poolrooms'},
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

WORLD_PICKUPS.filter(p=>p.zone==='base').forEach(p=>snapPoint(p));

/* LAGER-DEFINITIONEN */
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

/* ZUSTAND: INVENTAR, HOTBAR, LAGER, AUSRUESTUNG & KANTINE */
let canteenDay=1;
let canteenStock={};
let roomRationDay=1,roomRationPending=0,roomWaterPending=0;
let collected=new Set();
let hotbar=['taschenlampe','wasserflasche',null]; // Schnellzugriff: Plaetze 1-3
let hotbarSel=0;
let invSlots=[];
function defaultEquipment(){return {head:null,body:null,back:null,hands:null,accessory:null};}
let equipment=defaultEquipment();
let droppedItems=[];
let storageContents={};
let torchCharge=100;
let dailyFlags={};
// Gegenstaende eines neuen Laufs, nach dem Setzen von worldSeed.
function resetItemState(){
  restockCanteen(1);roomRationDay=1;roomRationPending=0;roomWaterPending=0;
  collected.clear();droppedItems=[];
  equipment=defaultEquipment();invSlots=slotsFromList(['taschenlampe','funkgeraet'],MAX_INV);
  hotbar=['taschenlampe','wasserflasche',null];hotbarSel=0;
  storageContents=defaultStorageContents();
  torchCharge=100;dailyFlags={};markusPing=0;
  seat=null;eatT=0;mealTray='';
}

/* INVENTARPLAETZE & STAPEL */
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
    const [id,n]=Array.isArray(e)?e:[e,1];
    addToSlots(out,id,n);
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
  return n-left;
}
function removeItem(id,n=1){
  let left=n;
  for(let i=invSlots.length-1;i>=0&&left>0;i--){
    const s=invSlots[i];
    if(s&&s.id===id){const t=Math.min(s.n,left);s.n-=t;left-=t;if(s.n<=0)invSlots[i]=null;}
  }
  return n-left;
}
// Legt einen Gegenstand ins Inventar oder, wenn es voll ist, vor Jonas auf den Boden.
function giveItem(id){
  if(canAddItem(id))addItem(id);
  else dropItem(id,1,player.x,player.y,worldZone);
}
function usedSlots(){return invSlots.filter(Boolean).length}
function hasItem(id){return invSlots.some(s=>s&&s.id===id)||isEquipped(id)}
function clearHotbarIfGone(id){if(!hasItem(id))hotbar=hotbar.map(h=>h===id?null:h);}
function countItem(id){return invSlots.reduce((n,s)=>n+(s&&s.id===id?s.n:0),0)}
invSlots=slotsFromList(['taschenlampe','funkgeraet'],MAX_INV);

function defaultStorageContents(){
  const out={};
  STORAGE_DEFS.forEach(d=>{out[d.id]=slotsFromList(d.start,d.cap);});
  return out;
}
storageContents=defaultStorageContents();

/* TAGESZAEHLER */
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
  const rng=createRng((worldSeed+day*7919+0x4d4547)>>>0);
  // Keine Wasserflaschen an der Essensausgabe: die gibt es am Wasserautomaten und in den Lagern.
  canteenStock={};
  ['muesliriegel','konservenmahlzeit','apfel','isotonisches_getraenk'].forEach(id=>{
    canteenStock[id]=2+Math.floor(rng()*3);
  });
  canteenDay=day;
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
  const day=dayNumber();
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
function takeCanteenItem(id){
  if(!canteenStock[id])return;
  if(!canAddItem(id)){msg.textContent='Dein Inventar ist voll. Lege erst etwas ab.';return;}
  canteenStock[id]--;addItem(id);
  msg.textContent='Kantine: '+ITEM_DEFS[id].name+' eingepackt. Guten Appetit!';
  playSfx('pickup');checkMissionProgress();renderCanteen();save();
}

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
  // Kein neues Essen: Die Kantine oeffnet mit einem Hinweis.
  let hint='';
  if(mealTray)hint='Dein Tablett steht bereit: Setz dich an einen Tisch (E), um zu essen. Das Kantinenangebot ist offen.';
  else if(!m||dailyCount('meal_'+m.key)||hunger>=90)hint='Essensausgabe: '+(!m?
    'Warmes Essen gibt es 6-10 Uhr (Fr\u00fchst\u00fcck), 11-14 Uhr (Mittagessen) und 17-21 Uhr (Abendessen).':
    (hunger>=90?'Du bist noch satt.':'Dein '+m.name+' hattest du heute schon.'))+' Das Kantinenangebot ist offen.';
  if(hint){
    const restocked=ensureCanteenRestock();
    openCanteen();
    if(!restocked)msg.textContent=hint;
    return;
  }
  takeDaily('meal_'+m.key);mealTray=m.key;
  msg.textContent='Du nimmst dein '+m.name+' auf einem Tablett. Setz dich an einen Tisch (E), um zu essen.';
  playSfx('pickup');save();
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
  seat={x:best.x,y:best.y,dir:best.dir};player={x:best.x,y:best.y};face=best.dir;stopPlayer();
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

/* AUFSAMMELN: GEGENSTAENDE IN DER WELT */
// Feste Fundorte in erzeugten Karten koennen je Seed in einer Wand liegen: dann auf das naechste freie Feld.
// Eine Tuer zaehlt dabei immer als zu: der Platz haengt nur von der Karte ab, nicht davon, wann er zuerst gefragt wird.
let pickupSpotCache={rows:null,spots:{}};
function pickupBlocked(tx,ty,zone){
  const g=getActiveGrid(zone);
  if(zone==='level0'&&tx>=0&&ty>=0&&tx<g.w&&ty<g.h&&g.rows[ty][tx]==='D')return true;
  return isTileBlocked(tx,ty,zone,g);
}
function placedPickup(p){
  if(p.zone==='base')return p;
  const g=getActiveGrid(p.zone);
  if(pickupSpotCache.rows!==g.rows)pickupSpotCache={rows:g.rows,spots:{}};
  let q=pickupSpotCache.spots[p.uid];
  if(!q){
    q=p;
    if(pickupBlocked(Math.floor(p.x),Math.floor(p.y),p.zone)){
      const f=freeSpotNear(p.x,p.y,p.zone,pickupBlocked);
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
  if(expStats.active)expStats.itemsFound.push(ITEM_DEFS[p.itemId].name);
  const def=ITEM_DEFS[p.itemId];
  msg.textContent=(p.crate?
    'M.E.G.-Ern\u00e4hrungsbox gepl\u00fcndert: ':
    'Eingesammelt: ')+def.name+(take>1?' \u00d7'+take:'')+' ('+usedSlots()+'/'+invCapacity()+' Pl\u00e4tze).';
  if(worldZone==='level0'||worldZone==='poolrooms')updateFov();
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
      invSlots[slotIdx].n--;if(invSlots[slotIdx].n<=0)invSlots[slotIdx]=null;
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
// Wirkung eines Verbrauchsguts (use in ITEM_DEFS) auf die Werte. Muedigkeit sinkt mit negativem Wert.
function applyEffects(e){
  health=Math.min(100,health+(e.health||0));hunger=Math.min(100,hunger+(e.hunger||0));
  thirst=Math.min(100,thirst+(e.thirst||0));stamina=Math.min(100,stamina+(e.stamina||0));
  fatigue=Math.max(0,fatigue+(e.fatigue||0));
}
function applyItemUse(id){
  const def=ITEM_DEFS[id];
  const used='Verwendet: '+def.name+'.';
  switch(id){
    case 'verbandspaeckchen':applyEffects(def.use);return {consume:true,text:used+healInjury(false)};
    case 'erste_hilfe_set':applyEffects(def.use);return {consume:true,text:used+healInjury(true)};
    case 'schmerzmittel':
      if(!takeDaily('pills',2))
        return {consume:false,text:'Dr. Weber war deutlich: nicht mehr als zwei Schmerzmittel am Tag.',sfx:'menu'};
      applyEffects(def.use);return {consume:true,text:used};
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
      const fresh=[];
      for(let y=0;y<H0;y++)for(let x=0;x<W0;x++)if(MAP0[y][x]!=='#')markExplored(exploredTiles,x+','+y,'level0',fresh);
      const n=fresh.length;fillWallPockets('level0',fresh);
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
      if(def.use){applyEffects(def.use);return {consume:true,text:used};}
      if(def.cat==='doc'){
        openReader(def.name.toUpperCase(),[def.info||def.desc]);
        return {consume:false,text:'Du liest: '+def.name+'.',sfx:'menu'};
      }
      return null;
  }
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
  const unread=unreadCount();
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
  if(megDocFound())L.push('M.E.G.-Dokument gesichert: Sektorenbericht 0-B von Trupp 4.');
  if(noteFound())
    L.push('Alte Notiz gefunden: Gegen den Smiler hilft nur lautes Schreien.');
  if(collected.has('l0_relic_1'))L.push('Ein summender W\u00fcrfel aus Level 0. Dr. Weber will ihn untersuchen.');
  SIDE_QUESTS.forEach(q=>{const s=sideQuests[q.id];if(s&&s.done)L.push('Erledigt: '+q.title+'.');});
  if(injuries.length)L.push('Verletzungen: '+injuries.map(j=>INJURY_TYPES[j.type].label).join(', ')+
  '. Dr. Weber sollte sich das ansehen.');
  return L;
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
  const id=invSlots[invIdx]?invSlots[invIdx].id:null;
  hotbar[slot]=id;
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
  sortSlots(invSlots);invSel=0;invGrab=-1;
  msg.textContent='Inventar sortiert und Stapel zusammengefasst.';playSfx('menu');save();
}
function dropFromSlot(idx,all){
  const s=invSlots[idx];
  if(!s)return;
  const n=all?s.n:1,id=s.id;
  s.n-=n;if(s.n<=0)invSlots[idx]=null;
  const spot=dropSpot();
  const near=droppedItems.find(d=>d.zone===worldZone&&d.itemId===id&&hyp(d.x-spot.x,d.y-spot.y)<0.45&&
  d.n+n<=stackLimit(id));
  if(near)near.n+=n;
  else dropItem(id,n,spot.x,spot.y,worldZone);
  clearHotbarIfGone(id);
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
  msg.textContent=def.name+' ausger\u00fcstet ('+slotName+').'+(prev?
    ' '+ITEM_DEFS[prev].name+' zur\u00fcck ins Inventar.':'');
  playSfx('interact');save();
}
function canDropBackpackSlots(){return usedSlots()<MAX_INV;}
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
  addToSlots(invSlots,id,1);
  msg.textContent=ITEM_DEFS[id].name+' abgelegt und ins Inventar gepackt.';
  playSfx('menu');save();return true;
}

/* LAGERSYSTEM */
function storageDef(id){return STORAGE_DEFS.find(d=>d.id===id)}
function openStorage(p){
  const def=storageDef(p.store);
  if(!def)return;
  if(def.lock&&!hasItem(def.lock)){
    msg.textContent=def.name+': gesichert. Du brauchst eine '+ITEM_DEFS[def.lock].name+'.';
    playSfx('menu');return;
  }
  if(def.trash&&!dailyCount('trash_'+def.id))storageContents[def.id]=slotsFromList([],def.cap);
  storageOpen={id:def.id,side:0,sel:0};
  invOpen=false;missionOpen=false;stopPlayer();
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
// Der Schluessel eines Lagers bleibt im Inventar.
function lockItemStays(def,id){
  if(def.lock!==id)return false;
  msg.textContent='Die '+ITEM_DEFS[id].name+' bleibt bei dir \u2013 sonst geht der Spind nicht mehr auf.';
  playSfx('menu');return true;
}
function storageTransfer(all){
  if(!storageOpen)return;
  const st=storageSlots(),def=storageDef(storageOpen.id);
  const fromInv=storageOpen.side===0;
  const src=fromInv?invSlots:st,dst=fromInv?st:invSlots;
  const s=src[storageOpen.sel];
  if(!s){playSfx('menu');return;}
  const id=s.id;
  if(fromInv&&lockItemStays(def,id))return;
  const n=transferItem(src,storageOpen.sel,dst,all);
  if(!n){msg.textContent=(fromInv?def.name:'Dein Inventar')+' ist voll.';playSfx('menu');return;}
  if(fromInv)clearHotbarIfGone(id);
  msg.textContent=ITEM_DEFS[id].name+(n>1?' \u00d7'+n:'')+(fromInv?
    ' eingelagert in: '+def.name:' aus '+def.name+' genommen')+'.';
  playSfx('pickup');checkMissionProgress();save();
}
