/* FUNK-EINBLENDUNGEN */
let radioBanner=null;
const RADIO_BANNER_S=4.8;
function triggerRadioMessage(text){
  radioBanner={text,timer:RADIO_BANNER_S,maxTimer:RADIO_BANNER_S};
  playSfx('radio');
  msg.textContent='[Funk] '+radioBanner.text;
}
function updateRadioBanner(dt){
  if(!radioBanner)return;
  radioBanner.timer-=dt/1000;
  if(radioBanner.timer<=0)radioBanner=null;
}

/* RANGSYSTEM */
// Ein Rang verlangt Anerkennung (minRep), abgeschlossene Auftraege (needs) und eine Freigabe (flag in mState).
const RANKS=[
  {id:'Recruit',minRep:0},
  {id:'Junior Recruit',minRep:45,needs:['m1_vorraete','m2_training'],flag:'rankApprovedJR'},
  {id:'Junior Explorer',minRep:110,needs:['m3_versorgung','m4_ausruestung'],flag:'rankApprovedJE'},
  {id:'Explorer',minRep:200,needs:['m6_expedition'],flag:'expeditionDebriefed'},
  {id:'Senior Explorer',minRep:310,needs:['m7_tiefenerkundung'],flag:'rankApprovedSE'},
  {id:'Field Specialist',minRep:430,needs:['m8_poolrooms'],flag:'rankApprovedFS'}
];

// Befoerdert um hoechstens einen Rang.
function evaluateRankPromotion(){
  const next=RANKS[RANKS.findIndex(r=>r.id===rank)+1];
  if(!next||reputation<next.minRep||!next.needs.every(id=>completedMissions.has(id))||!mState[next.flag])return;
  rank=next.id;
  msg.textContent='M.E.G.-BEF\u00d6RDERUNG: Du wurdest in den Rang \u201e'+rank+'\u201c erhoben!';
  playSfx('pickup');
}

/* STORY-MISSIONEN: KAPITEL 1 BIS 5 */
// Bedingungen, die mehrere Auftraege und Dialoge pruefen.
const hasRations=()=>hasItem('wasserflasche')&&hasItem('muesliriegel');
const hasLightKit=()=>hasItem('taschenlampe')&&hasItem('ersatzbatterien');
const megDocFound=()=>mState.foundMegDoc||hasItem('meg_dokument');
const noteFound=()=>hasItem('alte_notiz')||collected.has('l0_note_1');
const relicFound=()=>hasItem('unbekanntes_relikt')||collected.has('l0_relic_1');
const tileSampleFound=()=>hasItem('pool_kachelprobe')||collected.has('pool_tile_1');
const MISSIONS=[
  {
    id:'m1_vorraete',
    title:'Mission 1 \u2014 Vorr\u00e4te kontrollieren',
    giver:'Elena',
    desc:'Begib dich zur Medizinstation, sichere eine Verbandrolle und erstatte in der Leitstelle Bericht. Die Medizinstation liegt im Mittelband \u00f6stlich der Werkstatt; Elena findest du morgens in der Leitstelle.',
    rewardText:'+1 Wasserflasche \u00b7 +20 Anerkennung',
    rewards:{items:['wasserflasche'],rep:20},
    steps:[
      {id:'visit_med',label:'Gehe zur Medizinstation (Ostfl\u00fcgel)',done:s=>s.visited.med},
      {id:'get_medkit',label:'Sammle eine Verbandrolle ein',done:s=>s.gotMedkit},
      {id:'report_elena',label:'Erstatte bei Elena Bericht',done:s=>s.visited.med&&s.gotMedkit&&s.reportedElenaM1}
    ]
  },
  {
    id:'m2_training',
    title:'Mission 2 \u2014 Training & Kondition',
    giver:'Thomas',
    desc:'Besuche die Trainingshalle, nimm dort eine Wasserflasche und sprich mit Thomas. Die Trainingshalle ist der gro\u00dfe Raum rechts im S\u00fcdfl\u00fcgel; Thomas ist tags\u00fcber meist im Aufenthaltsraum.',
    rewardText:'+1 M\u00fcsliriegel \u00b7 +25 Anerkennung',
    rewards:{items:['muesliriegel'],rep:25},
    steps:[
      {id:'visit_train',label:'Besuche die Trainingshalle (S\u00fcdfl\u00fcgel)',done:s=>s.visited.train},
      {id:'get_train_water',label:'Sammle eine Wasserflasche ein',done:s=>s.gotWater},
      {
        id:'talk_thomas',label:'Sprich mit Thomas \u00fcber deine Kondition',
        done:s=>s.visited.train&&s.gotWater&&s.talkedThomasM2
      }
    ]
  },
  {
    id:'m3_versorgung',
    title:'Mission 3 \u2014 Versorgung sichern',
    giver:'Dr. Weber',
    desc:'Hole einen M\u00fcsliriegel aus der Kantine und bringe ihn zu Dr. Weber. Die Kantine liegt im Nordband neben dem Lager; Dr. Weber arbeitet im Labor oder tags\u00fcber in der Medizinstation.',
    rewardText:'+1 Verbandrolle \u00b7 +30 Anerkennung',
    rewards:{items:['verbandspaeckchen'],rep:30},
    steps:[
      {id:'visit_kantine',label:'Besuche die Kantine (Ostfl\u00fcgel)',done:s=>s.visited.kantine},
      {id:'get_bar',label:'Sammle einen M\u00fcsliriegel ein',done:s=>s.gotBar},
      {
        id:'deliver_weber',label:'Bringe den M\u00fcsliriegel zu Dr. Weber',
        done:s=>s.visited.kantine&&s.gotBar&&s.deliveredWeberM3
      }
    ]
  },
  {
    id:'m4_ausruestung',
    title:'Mission 4 \u2014 Ausr\u00fcstung pr\u00fcfen',
    giver:'David',
    desc:'Besuche die Ausr\u00fcstungskammer, f\u00fchre Taschenlampe und Batterien mit und melde dich bei Elena. Batterien liegen im Lager und in der Ausr\u00fcstungskammer; die Taschenlampe tr\u00e4gst du bereits bei dir.',
    rewardText:'+1 Schl\u00fcsselkarte \u00b7 +35 Anerkennung',
    rewards:{items:['schluesselkarte'],rep:35},
    steps:[
      {id:'visit_armory',label:'Besuche die Ausr\u00fcstungskammer (S\u00fcdfl\u00fcgel)',done:s=>s.visited.armory},
      {
        id:'check_gear',label:'Besitze Taschenlampe und Batterien',
        done:hasLightKit
      },
      {
        id:'report_elena_m4',label:'Melde dich bei Elena',
        done:s=>s.visited.armory&&hasLightKit()&&s.reportedElenaM4
      }
    ]
  },
  {
    id:'m5_expedition_prep',
    title:'Mission 5 \u2014 Expeditionsvorbereitung',
    giver:'Elena',
    desc:'Bereite Vorr\u00e4te und Ausr\u00fcstung vor und hole das Expeditions-Briefing bei Elena ab. Vorr\u00e4te gibt es in der Kantine und im Gemeinschaftslager. Verbandrollen f\u00fcr Notf\u00e4lle schaden nie.',
    rewardText:'+1 Notizbuch \u00b7 +30 Anerkennung',
    rewards:{items:['notizbuch'],rep:30},
    steps:[
      {
        id:'prep_supplies',label:'Habe Wasserflasche und M\u00fcsliriegel dabei',
        done:hasRations
      },
      {
        id:'prep_gear',label:'Habe Taschenlampe und Batterien dabei',
        done:hasLightKit
      },
      {
        id:'briefing_elena',label:'Hole das Expeditions-Briefing bei Elena ab',
        done:s=>hasRations()&&hasLightKit()&&s.expeditionBriefed
      }
    ]
  },
  {
    id:'m6_expedition',
    title:'Mission 6 \u2014 Erste Expedition: Level 0',
    giver:'Elena & Leon',
    desc:'Betritt Level 0, sprich mit Markus, birg das M.E.G.-Dokument und kehre \u00fcber die Schleuse zur\u00fcck. Das Nordtor liegt \u00fcber der Schleuse im Nordband. Die R\u00fcckkehr-Schleuse in Level 0 liegt im S\u00fcdosten \u2013 der Kompass unten zeigt dir den Weg.',
    rewardText:'+80 Anerkennung \u00b7 Rang: Explorer (nach Bericht)',
    rewards:{items:['wasserflasche'],rep:80},
    steps:[
      {id:'exp_enter',label:'Betritt Level 0 \u00fcber das Nordtor',done:s=>s.expStarted},
      {id:'exp_markus',label:'Sprich in Level 0 mit Markus',done:s=>s.talkedMarkus},
      {id:'exp_doc',label:'Sichere das M.E.G.-Dokument in Level 0',done:megDocFound},
      {
        id:'exp_return',label:'Kehre \u00fcber die Schleuse zur Basis zur\u00fcck',
        done:s=>s.expStarted&&s.talkedMarkus&&megDocFound()&&s.expReturned
      },
      {id:'exp_debrief',label:'Gib den Abschlussbericht bei Elena ab',done:s=>s.expeditionDebriefed}
    ]
  },
  {
    id:'m7_tiefenerkundung',
    title:'Mission 7 \u2014 Anomalien & Archiv',
    giver:'Dr. Weber & Markus',
    desc:'Finde in Level 0 eine Alte Notiz und das Unbekannte Fundst\u00fcck und berichte Dr. Weber. Die Alte Notiz liegt im Westen der tiefen Korridore, das Fundst\u00fcck im \u00f6stlichen Zentral-Sektor. Achte auf Pitfalls.',
    rewardText:'+100 Anerkennung \u00b7 Senior-Explorer-Freigabe',
    rewards:{items:['verbandspaeckchen'],rep:100},
    steps:[
      {
        id:'find_old_note',label:'Finde eine Alte Notiz in Level 0',
        done:noteFound
      },
      {
        id:'find_relic',label:'Birg das Unbekannte Fundst\u00fcck in Level 0',
        done:relicFound
      },
      {
        id:'report_weber_m7',label:'Berichte Dr. Weber von den Fundst\u00fccken',
        done:s=>noteFound()&&relicFound()&&s.reportedWeberM7
      }
    ]
  },
  {
    id:'m8_poolrooms',
    title:'Mission 8 \u2014 Project: Poolrooms (Level 37)',
    giver:'Elena',
    desc:'Folge dem \u00dcbergang in Level 0 zu Level 37 (Poolrooms), sichere eine Fliesenprobe und melde dich bei Elena. Der \u00dcbergang \u201eLVL 37\u201c liegt im s\u00fcdlichen Labyrinth von Level 0. In tiefem Wasser verbrauchst du mehr Ausdauer.',
    rewardText:'+140 Anerkennung \u00b7 Field-Specialist-Freigabe',
    rewards:{items:['wasserflasche'],rep:140},
    steps:[
      {id:'enter_pool',label:'Betritt Level 37 (Poolrooms)',done:s=>s.visitedPoolrooms},
      {
        id:'get_tile_sample',label:'Sichere eine Fliesenprobe aus den Poolrooms',
        done:tileSampleFound
      },
      {
        id:'report_pool_elena',label:'Erstatte Elena Bericht \u00fcber Level 37',
        done:s=>s.visitedPoolrooms&&tileSampleFound()&&s.reportedPoolElena
      }
    ]
  },
  {
    id:'m9_beyond_garage',
    title:'Kapitel 2 \u00b7 Mission 1 \u2014 Die Fahrzeuggarage',
    giver:'Miller',
    desc:'Nach den Ereignissen in den Poolrooms beginnt Kapitel 2: Beyond the Outpost. \u00d6ffne das Rolltor der neuen Fahrzeuggarage und untersuche eines der M.E.G.-Golfkarts. Miller m\u00f6chte wissen, ob die Fahrzeuge f\u00fcr eine Expedition bereit sind.',
    rewardText:'Kapitel 2 freigeschaltet \u00b7 Fahrzeugbestand erfasst',
    rewards:{items:[],rep:0},
    steps:[
      {id:'garage_gate',label:'Fahre das Rolltor der Fahrzeuggarage hoch',done:s=>!!s.garageGateOpened},
      {id:'garage_cart',label:'Untersuche eines der beiden M.E.G.-Golfkarts',done:s=>!!s.garageKartInspected}
    ]
  },
  {
    id:'m10_beyond_preparation',
    title:'Kapitel 2 \u00b7 Mission 2 \u2014 Vorbereitung auf den Aufbruch',
    giver:'Miller',
    desc:'Die Golfkarts sind einsatzbereit. Stelle eine kleine Expeditionsausr\u00fcstung zusammen: Wasser, Nahrung, Taschenlampe und Ersatzbatterien. Die n\u00e4chste Besprechung f\u00fchrt Jonas \u00fcber die Grenzen von Outpost Alpha hinaus.',
    rewardText:'Expeditionsfreigabe vorbereitet',
    rewards:{items:[],rep:0},
    steps:[
      {
        id:'beyond_supplies',label:'Nimm Wasser und einen M\u00fcsliriegel mit',
        done:hasRations
      },
      {
        id:'beyond_gear',label:'F\u00fchre Taschenlampe und Ersatzbatterien mit',
        done:hasLightKit
      }
    ]
  }
  ,
  {
    id:'m11_beyond_cart_test',
    title:'Kapitel 2 \u00b7 Mission 3 \u2014 Probefahrt durch Level 0',
    giver:'Miller',
    desc:'Teste das offene M.E.G.-Golfkart unter realen Bedingungen. Fahre mindestens 120 Kart-Einheiten durch die bekannten Korridore und meistere enge Kurven.',
    rewardText:'+35 Anerkennung \u00b7 Fahrfreigabe',
    rewards:{items:[],rep:35},
    steps:[
      {
        id:'kart_distance',label:'Fahre 120 neue Kart-Einheiten seit Missionsbeginn',
        done:()=>chapter2KartStartDistance!==null&&kartDistance-chapter2KartStartDistance>=120
      },
      {
        id:'kart_return',label:'Kehre mit dem Golfkart zur Basisgarage zur\u00fcck',
        done:()=>worldZone==='base'&&!kartMode&&!!mState.chapter2KartReturned&&stepDone('kart_distance')
      }
    ]
  },
  {
    id:'m12_beyond_mapping',
    title:'Kapitel 2 \u00b7 Mission 4 \u2014 Kartierung der Au\u00dfenkorridore',
    giver:'Sara Khan',
    desc:'Sara ben\u00f6tigt eine verl\u00e4ssliche Karte der weiter entfernten Bereiche von Level 0. Erkunde mindestens 110 neue Felder in Level 0 und gleiche die Karte anschlie\u00dfend mit ihr ab.',
    rewardText:'+45 Anerkennung \u00b7 Kartierungsdaten',
    rewards:{items:[],rep:45},
    steps:[
      {
        id:'beyond_map_25',label:'Erkunde mindestens 110 neue Felder in Level 0',
        done:()=>chapter2SurveyMissionId==='m12_beyond_mapping'&&exploredTiles.size-chapter2SurveyStartCount>=110
      },
      {
        id:'beyond_map_sara',label:'Sprich nach der Erkundung mit Sara Khan',
        done:()=>stepDone('beyond_map_25')&&!!mState.chapter2SaraDebrief
      }
    ]
  },
  {
    id:'m13_beyond_pool_survey',
    title:'Kapitel 2 \u00b7 Mission 5 \u2014 Vermessung der Wasserhallen',
    giver:'Dr. Weber',
    desc:'Erfasse weitere Bereiche von Level 37. Die M.E.G. braucht eine Karte der Becken, trockenen Stege und \u00dcberg\u00e4nge. Bleibe in der N\u00e4he der markierten R\u00fcckwege.',
    rewardText:'+50 Anerkennung \u00b7 Poolrooms-Vermessung',
    rewards:{items:[],rep:50},
    steps:[
      {
        id:'pool_map_180',label:'Erkunde mindestens 180 Felder in den Poolrooms',
        done:()=>chapter2SurveyMissionId==='m13_beyond_pool_survey'&&exploredPoolTiles.size-chapter2SurveyStartCount>=180
      },
      {
        id:'pool_return_survey',label:'Kehre aus Level 37 zur Basis zur\u00fcck',
        done:()=>worldZone==='base'&&stepDone('pool_map_180')
      }
    ]
  },
  {
    id:'m14_beyond_deep_survey',
    title:'Kapitel 2 \u00b7 Mission 6 \u2014 Jenseits der bekannten Route',
    giver:'Markus & Leon',
    desc:'Die bisherigen Karten reichen nicht mehr aus. Erkunde mindestens 160 neue Felder in Level 0 und bringe die neuen Beobachtungen sicher zur Basis zur\u00fcck.',
    rewardText:'+65 Anerkennung \u00b7 Erweiterte Erkundungsfreigabe',
    rewards:{items:[],rep:65},
    steps:[
      {
        id:'beyond_map_45',label:'Erkunde mindestens 160 neue Felder in Level 0',
        done:()=>chapter2SurveyMissionId==='m14_beyond_deep_survey'&&exploredTiles.size-chapter2SurveyStartCount>=160
      },
      {
        id:'beyond_return_45',label:'Kehre mit den neuen Kartendaten zur Basis zur\u00fcck',
        done:()=>worldZone==='base'&&stepDone('beyond_map_45')
      }
    ]
  },
  {
    id:'m15_beyond_pool_deep',
    title:'Kapitel 2 \u00b7 Mission 7 \u2014 Die tieferen Becken',
    giver:'Elena',
    desc:'Erweitere die Vermessung von Level 37 und dokumentiere die entlegenen Wasserbereiche. Ein vollst\u00e4ndiger \u00dcberblick hilft der M.E.G., k\u00fcnftige Expeditionen besser zu planen.',
    rewardText:'+75 Anerkennung \u00b7 Level-37-Forschungsbericht',
    rewards:{items:[],rep:75},
    steps:[
      {
        id:'pool_map_350',label:'Erkunde mindestens 350 Felder in den Poolrooms',
        done:()=>chapter2SurveyMissionId==='m15_beyond_pool_deep'&&exploredPoolTiles.size-chapter2SurveyStartCount>=350
      },
      {
        id:'pool_report_350',label:'Bringe die Vermessungsdaten zur Basis und berichte Elena',
        done:()=>worldZone==='base'&&stepDone('pool_map_350')&&!!mState.chapter2ElenaDeepReport
      }
    ]
  }
  ,
  {
    id:'m16_fun_first_contact',
    title:'Kapitel 2 \u00b7 Mission 8 \u2014 Ein seltsamer Party-Korridor',
    giver:'Elena & Pip',
    desc:'Ein bislang unbekannter \u00dcbergang in Level 0 f\u00fchrt in ein buntes Labyrinth. Betritt Level Fun und stelle den Kontakt zu Scout Pip her.',
    rewardText:'+55 Anerkennung \u00b7 Erstkontakt Level Fun',
    rewards:{items:['wasserflasche'],rep:55},
    steps:[
      {id:'fun_enter',label:'Betritt Level Fun \u00fcber den neuen \u00dcbergang in Level 0',done:s=>!!s.visitedFun},
      {id:'fun_pip',label:'Finde Scout Pip und sprich mit ihm',done:()=>talked.has('Pip')}
    ]
  },
  {
    id:'m17_fun_mapping',
    title:'Kapitel 2 \u00b7 Mission 9 \u2014 Kartierung der Partyhallen',
    giver:'Pip',
    desc:'Pip kennt nur einen kleinen Teil des Labyrinths. Erkunde mindestens 120 Felder und kehre anschlie\u00dfend nach Level 0 zur\u00fcck.',
    rewardText:'+65 Anerkennung \u00b7 Partyhallen-Karte',
    rewards:{items:['muesliriegel'],rep:65},
    steps:[
      {id:'fun_map_120',label:'Erkunde mindestens 120 Felder in Level Fun',done:()=>exploredFunTiles.size>=120},
      {id:'fun_return_120',label:'Kehre nach Level 0 zur\u00fcck',done:()=>worldZone==='level0'&&stepDone('fun_map_120')}
    ]
  },
  {
    id:'m18_fun_report',
    title:'Kapitel 2 \u00b7 Mission 10 \u2014 Bericht aus dem Party-Labyrinth',
    giver:'Elena',
    desc:'Die M.E.G. ben\u00f6tigt einen vollst\u00e4ndigen ersten Lagebericht. Erkunde mindestens 220 Felder in Level Fun, kehre zur Basis zur\u00fcck und informiere Elena.',
    rewardText:'+85 Anerkennung \u00b7 Level-Fun-Forschungsfreigabe',
    rewards:{items:['verbandspaeckchen'],rep:85},
    steps:[
      {id:'fun_map_220',label:'Erkunde mindestens 220 Felder in Level Fun',done:()=>exploredFunTiles.size>=220},
      {
        id:'fun_report_elena',label:'Kehre zur Basis zur\u00fcck und berichte Elena',
        done:()=>worldZone==='base'&&!!mState.chapter2ElenaFunReport&&stepDone('fun_map_220')
      }
    ]
  },
  {
    id:'m19_ch3_signal',
    title:'Kapitel 3 \u00b7 Mission 1 \u2014 Das Signal unter Wasser',
    giver:'Darwin & Mia',
    desc:'Seit einigen N\u00e4chten empf\u00e4ngt die Basis ein dreiteiliges Signal aus Level 37. Lass dir von Darwin die Aufzeichnung geben und befrage Mia in Outpost Beta.',
    rewardText:'+70 Anerkennung \u00b7 Signalprotokoll',
    rewards:{items:['funkgeraet'],rep:70},
    steps:[
      {id:'ch3_briefing',label:'Lass dir von Darwin das Signalprotokoll geben',done:()=>!!mState.chapter3Briefed},
      {id:'ch3_mia',label:'Reise nach Level 37 und sprich mit Mia in Outpost Beta',done:()=>!!mState.chapter3MiaInterview}
    ]
  },
  {
    id:'m20_ch3_pool_scan',
    title:'Kapitel 3 \u00b7 Mission 2 \u2014 Echo unter der Oberfl\u00e4che',
    giver:'Dr. Weber',
    desc:'Mia hat das Signal in tieferen Wasserhallen erneut empfangen. Kartiere 260 neue Felder in Level 37, kehre zur Basis zur\u00fcck und lass Dr. Weber die Aufzeichnung auswerten.',
    rewardText:'+90 Anerkennung \u00b7 Resonanzdaten',
    rewards:{items:['isotonisches_getraenk'],rep:90},
    steps:[
      {
        id:'ch3_pool_scan',label:'Kartiere 260 neue Felder in den Poolrooms',
        done:()=>chapter3PoolStartCount!==null&&exploredPoolTiles.size-chapter3PoolStartCount>=260
      },
      {
        id:'ch3_weber_report',label:'Kehre zur Basis zur\u00fcck und sprich mit Dr. Weber',
        done:()=>worldZone==='base'&&!!mState.chapter3WeberReport&&stepDone('ch3_pool_scan')
      }
    ]
  },
  {
    id:'m21_ch3_fun_echo',
    title:'Kapitel 3 \u00b7 Mission 3 \u2014 Die Antwort aus dem Party-Labyrinth',
    giver:'Pip & Darwin',
    desc:'Das Muster des Signals taucht auch in Level Fun auf. Erkunde 160 neue Felder, finde Pip und bringe die letzte Aufzeichnung zu Darwin zur\u00fcck.',
    rewardText:'+120 Anerkennung \u00b7 Kapitel-3-Abschlussbericht',
    rewards:{items:['verbandspaeckchen','muesliriegel'],rep:120},
    steps:[
      {
        id:'ch3_fun_scan',label:'Erkunde 160 neue Felder in Level Fun',
        done:()=>chapter3FunStartCount!==null&&exploredFunTiles.size-chapter3FunStartCount>=160
      },
      {
        id:'ch3_pip',label:'Sprich nach der Erkundung mit Pip',
        done:()=>!!mState.chapter3PipDebrief&&stepDone('ch3_fun_scan')
      },
      {
        id:'ch3_final_report',label:'Kehre zur Basis zur\u00fcck und berichte Darwin',
        done:()=>worldZone==='base'&&!!mState.chapter3FinalReport&&stepDone('ch3_fun_scan')
      }
    ]
  },
  {
    id:'m22_ch3_archive',
    title:'Kapitel 3 \u00b7 Mission 4 \u2014 Stimmen im Archiv',
    giver:'David & Elena',
    desc:'Das Signal enth\u00e4lt alte M.E.G.-Rufzeichen. Sprich zuerst mit David im Funkraum und gleiche die Aufzeichnung danach mit Elena in der Leitstelle ab.',
    rewardText:'+95 Anerkennung \u00b7 Archivfreigabe',
    rewards:{items:['funkgeraet'],rep:95},
    steps:[
      {id:'ch3_david_archive',label:'Sprich mit David im Funkraum',done:()=>!!mState.chapter3DavidDebrief},
      {id:'ch3_elena_archive',label:'Besprich Davids Aufzeichnung mit Elena',done:()=>!!mState.chapter3ElenaDebrief}
    ]
  },
  {
    id:'m23_ch3_level0_trace',
    title:'Kapitel 3 \u00b7 Mission 5 \u2014 Spuren im gelben Labyrinth',
    giver:'Miller',
    desc:'Ein Teil des Signals scheint durch Level 0 reflektiert zu werden. Erkunde 180 neue Felder und bringe deine Beobachtungen zu Miller.',
    rewardText:'+110 Anerkennung \u00b7 Kapitel-3-Forschungsbericht',
    rewards:{items:['muesliriegel','isotonisches_getraenk'],rep:110},
    steps:[
      {
        id:'ch3_level0_scan',label:'Erkunde 180 neue Felder in Level 0',
        done:()=>chapter3Level0StartCount!==null&&exploredTiles.size-chapter3Level0StartCount>=180
      },
      {
        id:'ch3_miller_report',label:'Kehre zur Basis zur\u00fcck und berichte Miller',
        done:()=>worldZone==='base'&&!!mState.chapter3MillerReport&&stepDone('ch3_level0_scan')
      }
    ]
  },
  {
    id:'m24_ch4_briefing',
    title:'Kapitel 4 \u00b7 Mission 1 \u2014 Die stille Station',
    giver:'Hayes',
    desc:'Die kombinierten Signalspuren verweisen auf einen vergessenen M.E.G.-Au\u00dfenposten. Sprich mit Hayes in seinem B\u00fcro, um Kapitel 4 und die neue Einsatzakte freizuschalten.',
    rewardText:'+80 Anerkennung \u00b7 Einsatzakte 04',
    rewards:{items:['verbandspaeckchen'],rep:80},
    steps:[
      {id:'ch4_hayes_briefing',label:'Sprich mit Hayes in seinem B\u00fcro',done:()=>!!mState.chapter4HayesBriefing}
    ]
  },
  {
    id:'m25_ch4_pool_scan',
    title:'Kapitel 4 \u00b7 Mission 2 \u2014 Das verlassene Empfangsger\u00e4t',
    giver:'Mia',
    desc:'Ein schwaches Antwortsignal kommt aus den tieferen Poolrooms. Kartiere 300 neue Felder und kehre zu Mia nach Outpost Beta zur\u00fcck.',
    rewardText:'+125 Anerkennung \u00b7 Empfangsprotokoll',
    rewards:{items:['isotonisches_getraenk'],rep:125},
    steps:[
      {
        id:'ch4_pool_scan',label:'Kartiere 300 neue Felder in den Poolrooms',
        done:()=>chapter4PoolStartCount!==null&&exploredPoolTiles.size-chapter4PoolStartCount>=300
      },
      {
        id:'ch4_mia_report',label:'Berichte Mia in Outpost Beta',
        done:()=>worldZone==='poolrooms'&&!!mState.chapter4MiaReport&&stepDone('ch4_pool_scan')
      }
    ]
  },
  {
    id:'m26_ch4_fun_scan',
    title:'Kapitel 4 \u00b7 Mission 3 \u2014 Das Echo im Festsaal',
    giver:'Pip',
    desc:'Auch im Party-Labyrinth taucht die Kennung der Station auf. Erkunde 200 neue Felder und gleiche die Aufzeichnung mit Pip ab.',
    rewardText:'+140 Anerkennung \u00b7 Kapitel-4-Spurensammlung',
    rewards:{items:['verbandspaeckchen','muesliriegel'],rep:140},
    steps:[
      {
        id:'ch4_fun_scan',label:'Erkunde 200 neue Felder in Level Fun',
        done:()=>chapter4FunStartCount!==null&&exploredFunTiles.size-chapter4FunStartCount>=200
      },
      {
        id:'ch4_pip_report',label:'Sprich nach der Erkundung mit Pip',
        done:()=>!!mState.chapter4PipReport&&stepDone('ch4_fun_scan')
      }
    ]
  },
  {
    id:'m27_ch5_pool_signal',title:'Kapitel 5 \u00b7 Mission 1 \u2014 Kanal 37',giver:'Mia',
    desc:'Mia hat eine unregelm\u00e4\u00dfige Funkmeldung aus den tieferen Wasserhallen empfangen. Sprich mit ihr, teste das M.E.G.-Schlauchboot, sende vom Boot aus einen Funkbericht und gleiche die Aufzeichnung mit Mia ab. Kehre anschlie\u00dfend nach Level 0 zur\u00fcck.',
    rewardText:'+125 Anerkennung \u00b7 Funkprotokoll 37',rewards:{items:['isotonisches_getraenk'],rep:125},
    steps:[
      {id:'ch5_mia_contact',label:'Sprich mit Mia in Outpost Beta',done:()=>!!mState.chapter5MiaContact},
      {id:'ch5_boat_board',label:'Steige in das M.E.G.-Schlauchboot',done:()=>!!mState.chapter5BoatBoarded},
      {
        id:'ch5_boat_radio',label:'Sende mit dem Funkger\u00e4t vom Boot aus einen Bericht',
        done:()=>!!mState.chapter5BoatRadio
      },
      {id:'ch5_mia_report',label:'Gleiche die Funkmeldung mit Mia ab',done:()=>!!mState.chapter5MiaReport},
      {
        id:'ch5_pool_return',label:'Kehre aus den Poolrooms nach Level 0 zur\u00fcck',
        done:()=>!!mState.chapter5PoolReturned
      }
    ]
  },
  {
    id:'m28_ch5_fun_distraction',title:'Kapitel 5 \u00b7 Mission 2 \u2014 Ablenkung im Festsaal',giver:'Pip',
    desc:'Pip hat im Party-Labyrinth eine merkw\u00fcrdige Bewegung beobachtet. Sprich mit ihm, lenke den Partygoer mit einem lauten Ruf ab, hole dir Pips Auswertung und verlasse Level Fun wieder.',
    rewardText:'+150 Anerkennung \u00b7 Beobachtungsbericht',rewards:{items:['verbandspaeckchen','muesliriegel'],rep:150},
    steps:[
      {id:'ch5_pip_brief',label:'Hole dir Pips Lagebericht in Level Fun',done:()=>!!mState.chapter5PipBriefing},
      {
        id:'ch5_party_signal',label:'Lenke den Partygoer mit H ab (in seiner N\u00e4he)',
        done:()=>!!mState.chapter5PartySignal
      },
      {id:'ch5_pip_debrief',label:'Sprich erneut mit Pip \u00fcber die Beobachtung',done:()=>!!mState.chapter5PipDebrief},
      {id:'ch5_fun_return',label:'Kehre aus Level Fun nach Level 0 zur\u00fcck',done:()=>!!mState.chapter5FunReturned}
    ]
  }
];

/* MISSIONSZUSTAND & EXPEDITION */
let activeMissionIdx=0,completedMissions=new Set();
let chapter2SurveyMissionId=null,chapter2SurveyStartCount=0,chapter2KartStartDistance=null;
let chapter3PoolStartCount=null,chapter3FunStartCount=null,chapter3Level0StartCount=null,
  chapter4PoolStartCount=null,chapter4FunStartCount=null;

// Expeditions-Vorbereitung und -Planung
let expeditionConfig={
  targetLevel:'level0', // 'level0' | 'poolrooms'
  squad:'Markus (Feldbeobachter)',
  loadKit:'Standard-Kit'
};

function defaultMState(){return {
  visited:{med:false,train:false,kantine:false,armory:false},
  gotMedkit:false,gotWater:false,gotBar:false,
  reportedElenaM1:false,talkedThomasM2:false,deliveredWeberM3:false,reportedElenaM4:false,
  rankApprovedJR:false,rankApprovedJE:false,rankApprovedSE:false,rankApprovedFS:false,
  expeditionBriefed:false,expStarted:false,talkedMarkus:false,foundMegDoc:false,
  expReturned:false,expeditionDebriefed:false,
  reportedWeberM7:false,
  visitedPoolrooms:false,reportedPoolElena:false,
  chapter3Briefed:false,chapter3MiaInterview:false,chapter3WeberReport:false,
  chapter3PipDebrief:false,chapter3FinalReport:false,
  chapter3DavidDebrief:false,chapter3ElenaDebrief:false,chapter3MillerReport:false,
  chapter4HayesBriefing:false,chapter4MiaReport:false,chapter4PipReport:false,
  chapter5MiaContact:false,chapter5BoatBoarded:false,chapter5BoatRadio:false,
  chapter5MiaReport:false,chapter5PoolReturned:false,
  chapter5PipBriefing:false,chapter5PartySignal:false,chapter5PipDebrief:false,chapter5FunReturned:false
};}
let mState=defaultMState();

function defaultExpStats(){return {active:false,startMinutes:0,itemsFound:[],suppliesUsed:0};}
let expStats=defaultExpStats();
let lastExpeditionReport=null;
// Missionen, Nachrichten und Ereignisse eines neuen Laufs, nach dem Setzen der Spielzeit.
function resetStoryState(){
  activeMissionIdx=0;completedMissions.clear();
  chapter2SurveyMissionId=null;chapter2SurveyStartCount=0;chapter2KartStartDistance=null;
  chapter3PoolStartCount=null;chapter3FunStartCount=null;chapter3Level0StartCount=null;
  chapter4PoolStartCount=null;chapter4FunStartCount=null;
  mState=defaultMState();expStats=defaultExpStats();expeditionConfig.targetLevel='level0';lastExpeditionReport=null;
  resetMessages();megSurveyReports.clear();sideQuests={};
  radioBanner=null;dlg=null;
  eventCooldown=EVENT_MIN_GAP_S;baseEventCooldown=240;flickerBoost=0;robertOilChangeEventTimer=0;
}

/* M.E.G.-NACHRICHTEN */
let megMessages=[];
function unreadCount(){return megMessages.filter(m=>!m.read).length;}
function addMessage(from,subject,body,silent=false){
  megMessages.unshift({from,subject,body,day:dayNumber(),read:false});
  if(megMessages.length>40)megMessages.length=40;
  if(!silent)playSfx('radio');
}
// Wiederkehrende Funkereignisse legen ihre Nachricht nur einmal ab; den Ton spielt die Funkzeile.
function addFieldMessageOnce(from,subject,body){
  if(!megMessages.some(m=>m.from===from&&m.subject===subject))addMessage(from,subject,body,true);
}
function resetMessages(){
  megMessages=[];
  addMessage('Darwin','Terminals wieder online',
    'Die Terminals in Leitstelle, Funkraum, Labor, Hayes-B\u00fcro, Miller-B\u00fcro und Medizinstation sind am internen Netz. Meldet St\u00f6rungen bitte direkt bei mir.',
    true);
  addMessage('Miller','Willkommen im Einsatz',
    'Jonas, die Lager der Basis sind f\u00fcr dich freigegeben. Nimm, was du brauchst, und bring zur\u00fcck, was du nicht brauchst. Der gesicherte Spind in der Ausr\u00fcstungskammer \u00f6ffnet sich nur mit Schl\u00fcsselkarte.',
    true);
}
resetMessages();

/* FELDTEAM-BERICHTE */
let megSurveyReports=new Set();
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

/* NEBENAUFGABEN */
let sideQuests={};
const SIDE_QUESTS=[
  {
    id:'lena_bandages',rep:15,title:'Verbandsvorrat f\u00fcr Lena',giver:'Lena Vogt',
    desc:'Lena Vogt braucht Nachschub f\u00fcr die Medizinstation. Bringe ihr zwei Verbandrollen.',
    reward:'+15 Anerkennung \u00b7 1 Isotonisches Getr\u00e4nk',
    steps:[
      {label:'Habe 2 Verbandrollen dabei',done:()=>countItem('verbandspaeckchen')>=2},
      {label:'\u00dcbergib sie Lena Vogt',done:q=>!!q.done}
    ]
  },
  {
    id:'archive_pages',rep:25,title:'Die verlorenen Archivseiten',giver:'Hayes',
    desc:'Im ausgefallenen Archiv von Level 0 liegen lose Seiten \u00fcber Outpost 07. Sammle drei davon und bringe sie Hayes.',
    reward:'+25 Anerkennung',
    steps:[
      {label:'Sammle 3 Archivseiten in Level 0',done:()=>countItem('archivseite')>=3},
      {label:'Bringe sie zu Hayes',done:q=>!!q.done}
    ]
  },
  {
    id:'sara_map',rep:15,title:'Kartenabgleich mit Sara',giver:'Sara Khan',
    desc:'Sara braucht Erkundungsdaten. Erkunde mindestens 30 % von Level 0 und sprich dann mit ihr.',
    reward:'+15 Anerkennung \u00b7 Sektorkarte Level 0',
    steps:[
      {label:'Erkunde 30 % von Level 0',done:()=>level0ExploredPct()>=30},
      {label:'Sprich mit Sara Khan',done:q=>!!q.done}
    ]
  },
  {
    id:'repair_monitor',rep:15,title:'St\u00f6rung am Lagemonitor',giver:'Darwin',
    desc:'Der Lagemonitor in der Leitstelle flackert. Repariere ihn mit Werkzeugset und einem Ersatzteil.',
    reward:'+15 Anerkennung',
    steps:[
      {label:'Habe Werkzeugset und Ersatzteile dabei',done:()=>hasItem('werkzeugset')&&hasItem('ersatzteile')},
      {label:'Repariere den Lagemonitor (Leitstelle)',done:q=>!!q.done}
    ]
  },
  {
    id:'markus_dart',rep:10,title:'Nachschub f\u00fcr Markus',giver:'Markus',
    desc:'Markus hat nur einen kleinen Notvorrat an Bet\u00e4ubungspfeilen. Bringe ihm einen Pfeil nach Level 0.',
    reward:'+10 Anerkennung',
    steps:[
      {label:'Habe einen Bet\u00e4ubungspfeil dabei',done:()=>hasItem('betaeubungspfeil')},
      {label:'\u00dcbergib ihn Markus in Level 0',done:q=>!!q.done}
    ]
  }
];
function questState(id){if(!sideQuests[id])sideQuests[id]={started:false,done:false};return sideQuests[id]}
function startSideQuest(id){
  const q=questState(id),def=SIDE_QUESTS.find(s=>s.id===id);
  if(q.started||q.done)return;
  q.started=true;
  msg.textContent='NEBENAUFGABE: '+def.title+' \u2014 '+def.desc;
  addMessage(def.giver,'Nebenaufgabe: '+def.title,def.desc+' Belohnung: '+def.reward+'.');
}
function finishSideQuest(id){
  const q=questState(id),def=SIDE_QUESTS.find(s=>s.id===id);
  if(!def||q.done)return false;
  q.started=true;q.done=true;
  reputation+=def.rep;evaluateRankPromotion();
  addMessage(def.giver,'Erledigt: '+def.title,'Danke, Jonas. Belohnung: '+def.reward+'.');
  return true;
}

/* MISSIONSFORTSCHRITT & BELOHNUNGEN */
function grantMissionRewards(m){
  reputation+=m.rewards.rep;
  m.rewards.items.forEach(itemId=>{
    if(canAddItem(itemId)){
      addItem(itemId);
    }else{
      if(itemId==='wasserflasche')thirst=Math.min(100,thirst+35);
      if(itemId==='muesliriegel')hunger=Math.min(100,hunger+35);
      if(itemId==='verbandspaeckchen')health=Math.min(100,health+35);
      if(!['wasserflasche','muesliriegel','verbandspaeckchen'].includes(itemId)){
        dropItem(itemId,1,player.x,player.y,worldZone);
        msg.textContent='Inventar voll: '+ITEM_DEFS[itemId].name+' liegt vor dir auf dem Boden.';
      }
    }
  });
  evaluateRankPromotion();
  syncProfileUI();
}

// Ist der Schritt stepId erfuellt? Spaetere Schritte eines Auftrags bauen damit auf fruehere auf.
function stepDone(stepId){
  for(const m of MISSIONS)for(const st of m.steps)if(st.id===stepId)return st.done(mState);
}
function checkMissionProgress(){
  if(hasItem('verbandspaeckchen'))mState.gotMedkit=true;
  if(hasItem('wasserflasche'))mState.gotWater=true;
  if(hasItem('muesliriegel'))mState.gotBar=true;
  if(hasItem('meg_dokument'))mState.foundMegDoc=true;

  // Nach jedem Abschluss werden die Folgeauftraege sofort erneut geprueft.
  let completedNow=0;
  while(activeMissionIdx<MISSIONS.length){
    const m=MISSIONS[activeMissionIdx];
    if(completedMissions.has(m.id)){activeMissionIdx++;continue;}
    if(m.id==='m11_beyond_cart_test'&&chapter2KartStartDistance===null)chapter2KartStartDistance=kartDistance;
    if(m.id==='m20_ch3_pool_scan'&&chapter3PoolStartCount===null)chapter3PoolStartCount=exploredPoolTiles.size;
    if(m.id==='m21_ch3_fun_echo'&&chapter3FunStartCount===null)chapter3FunStartCount=exploredFunTiles.size;
    if(m.id==='m23_ch3_level0_trace'&&chapter3Level0StartCount===null)chapter3Level0StartCount=exploredTiles.size;
    if(m.id==='m25_ch4_pool_scan'&&chapter4PoolStartCount===null)chapter4PoolStartCount=exploredPoolTiles.size;
    if(m.id==='m26_ch4_fun_scan'&&chapter4FunStartCount===null)chapter4FunStartCount=exploredFunTiles.size;
    if(['m12_beyond_mapping','m13_beyond_pool_survey','m14_beyond_deep_survey','m15_beyond_pool_deep'].includes(m.id)&&
   chapter2SurveyMissionId!==m.id){
      chapter2SurveyMissionId=m.id;
      chapter2SurveyStartCount=(m.id==='m13_beyond_pool_survey'||m.id==='m15_beyond_pool_deep')?
        exploredPoolTiles.size:exploredTiles.size;
    }
    if(!m.steps.every(st=>st.done(mState)))break;
    completedMissions.add(m.id);
    grantMissionRewards(m);
    msg.textContent='MISSION ABGESCHLOSSEN: '+m.title+'! Belohnung: '+m.rewardText+'.';
    playSfx('pickup');
    completedNow++;
    if(m.id==='m18_fun_report'){
      addMessage('Darwin','Unbekanntes Signal aus Level 37',
        'Jonas, wir empfangen seit einigen N\u00e4chten ein dreiteiliges Signal aus den tieferen Wasserhallen. Bitte komm in die Leitstelle. Kapitel 3 beginnt mit einer neuen Funkaufzeichnung.',
        true);
      triggerRadioMessage('EINGEHENDES SIGNAL \u00b7 LEVEL 37');
    }
    activeMissionIdx++;
    chapter2SurveyMissionId=null;
    chapter2SurveyStartCount=0;
    chapter2KartStartDistance=null;
    if(m.id==='m23_ch3_level0_trace'){
      addMessage('Hayes','Kapitel 4 \u00b7 Die stille Station',
        'Jonas, die Daten aus Level 37 und Level Fun passen zu einem alten M.E.G.-Signal. Ein vergessener Au\u00dfenposten k\u00f6nnte noch aktiv sein. Komm in mein B\u00fcro \u2013 wir m\u00fcssen eine Expedition vorbereiten.',
        true);
      triggerRadioMessage('KAPITEL 4 \u00b7 DIE STILLE STATION');
    }
  }
  missionSel=activeMissionIdx;
  if(completedNow>0)save();
  updateObjectivePanel();
}
// Gespraeche, die im aktiven Auftrag zaehlen: Auftrag, Person, gesetztes Merkmal
// und der Schritt, der dafuer schon erfuellt sein muss.
const TALK_FLAGS=[
  ['m12_beyond_mapping','Sara Khan','chapter2SaraDebrief','beyond_map_25'],
  ['m15_beyond_pool_deep','Elena','chapter2ElenaDeepReport','pool_map_350'],
  ['m18_fun_report','Elena','chapter2ElenaFunReport','fun_map_220'],
  ['m19_ch3_signal','Darwin','chapter3Briefed'],
  ['m19_ch3_signal','Mia','chapter3MiaInterview'],
  ['m20_ch3_pool_scan','Dr. Weber','chapter3WeberReport','ch3_pool_scan'],
  ['m21_ch3_fun_echo','Pip','chapter3PipDebrief','ch3_fun_scan'],
  ['m21_ch3_fun_echo','Darwin','chapter3FinalReport','ch3_pip'],
  ['m22_ch3_archive','David','chapter3DavidDebrief'],
  ['m22_ch3_archive','Elena','chapter3ElenaDebrief','ch3_david_archive'],
  ['m23_ch3_level0_trace','Miller','chapter3MillerReport','ch3_level0_scan'],
  ['m24_ch4_briefing','Hayes','chapter4HayesBriefing'],
  ['m25_ch4_pool_scan','Mia','chapter4MiaReport','ch4_pool_scan'],
  ['m26_ch4_fun_scan','Pip','chapter4PipReport','ch4_fun_scan']
];
function markTalkProgress(p){
  const activeMissionId=MISSIONS[activeMissionIdx]?.id;
  for(const [mission,name,flag,step] of TALK_FLAGS)
    if(activeMissionId===mission&&p.name===name&&(!step||stepDone(step)))mState[flag]=true;
  // Kapitel 5: Das erste Gespraech eroeffnet, das zweite schliesst nach dem Zwischenschritt ab.
  if(activeMissionId==='m27_ch5_pool_signal'&&p.name==='Mia'){
    if(!mState.chapter5MiaContact)mState.chapter5MiaContact=true;
    else if(mState.chapter5BoatRadio)mState.chapter5MiaReport=true;
  }
  if(activeMissionId==='m28_ch5_fun_distraction'&&p.name==='Pip'){
    if(!mState.chapter5PipBriefing)mState.chapter5PipBriefing=true;
    else if(mState.chapter5PartySignal)mState.chapter5PipDebrief=true;
  }
}

/* RPG-DIALOGSYSTEM: OPTIONEN, AKTIONEN & ABLAUF */
let dlg=null;

// Laeuft der Auftrag id gerade?
const onMission=id=>MISSIONS[activeMissionIdx]?.id===id&&!completedMissions.has(id);
const DIALOGS={
  Markus:markusOptions,Leon:leonOptions,Miller:millerOptions,Darwin:darwinOptions,Elena:elenaOptions,
  Thomas:thomasOptions,'Dr. Weber':weberOptions,David:davidOptions
};
// Die Antworten einer Person. Manche Antworten setzen beim Aufbau schon Auftragsmerkmale.
function buildDialogOptions(npc){
  const opts=(DIALOGS[npc.name]||generalOptions)(npc);
  opts.push({label:'Verabschieden',reply:null,close:true});
  return opts;
}
function markusOptions(){
  const opts=[];
  mState.talkedMarkus=true;
  opts.push({
    label:'Was machst du hier?',
    reply:'Markus: Ich kartiere als Feldbeobachter Level 0 und halte Ausschau nach \u00dcberg\u00e4ngen \u2014 mir sind seltsame Str\u00f6mungen und R\u00e4ume aufgefallen.'
  });
  opts.push({
    label:'Notfall-Ausr\u00fcstung & Bacteria',
    reply:'Markus: Die Bacteria jagt mich ebenso wie dich. Im \u00e4u\u00dfersten Notfall habe ich noch '+
   markus.tranqAmmo+' Bet\u00e4ubungspfeil(e) dabei, um sie kurzzeitig zu stoppen und zu fliehen.'
  });
  opts.push({
    label:'Smiler & dunkle Zonen',
    reply:'Markus: In dunklen Zonen lauert der Smiler. Mit H kannst du ihn laut anschreien und vertreiben \u2014 Pitfalls liegen meist in Gruppen.'
  });
  if(onMission('m6_expedition')){
    opts.push({
      label:'[Mission 6] Dokument & Schleuse besprechen',
      reply:'Markus: Das M.E.G.-Dokument liegt im Archivraum. Kehre danach \u00fcber die S\u00fcdost-Schleuse (BASIS) zu Elena zur\u00fcck!'
    });
  }
  if(hasItem('betaeubungspfeil'))opts.push({label:'Bet\u00e4ubungspfeil \u00fcbergeben',action:'markusDart'});
  else if(!questState('markus_dart').started)opts.push({
    label:'Brauchst du Nachschub?',action:'sq_start:markus_dart',
    reply:'Markus: Ehrlich gesagt ja. Ich habe nur '+markus.tranqAmmo+
   ' Bet\u00e4ubungspfeil(e). In der Ausr\u00fcstungskammer liegt einer im gesicherten Spind.'
  });
  return opts;
}
function leonOptions(){
  const opts=[];
  opts.push({
    label:'\u00dcber unsere erste Begegnung sprechen',
    reply:'Leon: Ich erinnere mich noch genau. Vor Outpost Alpha fielen Sch\u00fcsse. Ich war v\u00f6llig ver\u00e4ngstigt und wusste nicht, wohin. Du hast mich gefunden, mir die Basis gezeigt und mir beim Kartenlesen geholfen. Dass wir sp\u00e4ter zusammen in ein Quartier gezogen sind, h\u00e4tte ich damals nicht gedacht.'
  });
  opts.push({
    label:'Gemeinsam Karten lesen',
    reply:'Leon: Klar. Wir k\u00f6nnen die alten Karten noch einmal durchgehen. Ich habe seit damals einiges gelernt \u2014 und mit dir macht die Vorbereitung mehr Spa\u00df.',
    action:'leonMapTraining'
  });
  opts.push({
    label:'Unsere Ausr\u00fcstung pr\u00fcfen',
    reply:'Leon: Taschenlampe, Funkger\u00e4t und Vorr\u00e4te sind bereit. Ich pr\u00fcfe sp\u00e4ter noch einmal die Batterien.'
  });
  opts.push({label:leonFollowing?'Nicht mehr begleiten':'Mitkommen und Level 0 kartografieren',action:'leonFollow'});
  opts.push({label:'Wie geht es dir?',action:'leonTalk'});
  opts.push({label:'Wei\u00dft du noch \u2026?',action:'leonMemory'});
  opts.push({
    label:getDayPhase().key==='evening'?'Zusammen zocken':
    (getDayPhase().key==='day'?'Zusammen trainieren':'Etwas zusammen unternehmen'),
    action:'leonActivity'
  });
  if(hasItem('muesliriegel')||hasItem('apfel'))opts.push({label:'Snack mit Leon teilen',action:'leonSnack'});
  return opts;
}
function millerOptions(){
  const opts=[];
  opts.push({
    label:'Aktuelle Einsatzlage',
    reply:'Miller: Ich bin dein Vorgesetzter und leite die Eins\u00e4tze. Elena k\u00fcmmert sich um Training und Kartografie. Ich will vor jedem Aufbruch einen klaren Plan und nach jeder R\u00fcckkehr einen vollst\u00e4ndigen Bericht.'
  });
  opts.push({
    label:'R\u00fcckmeldung zur Basis',
    reply:'Miller: Die Basis muss funktionieren, bevor wir weitere Teams losschicken. Melde technische Probleme direkt an David oder Darwin.'
  });
  return opts;
}
function darwinOptions(){
  const opts=[];
  opts.push({
    label:'CHAOS Watchdog',
    reply:'Darwin: Ich entwickle und betreue die technische Architektur des CHAOS Watchdog. Das System wird schrittweise erweitert \u2014 ich will erst zuverl\u00e4ssige Daten und stabile Verbindungen, bevor wir neue Funktionen freischalten.'
  });
  if(!questState('repair_monitor').started)opts.push({
    label:'Kann ich irgendwie helfen?',action:'sq_start:repair_monitor',
    reply:'Darwin: '+SIDE_QUESTS.find(q=>q.id==='repair_monitor').desc
  });
  opts.push({
    label:'Technischer Zustand der Basis',
    reply:'Darwin: Ich pr\u00fcfe die Terminals und Leitungen regelm\u00e4\u00dfig. Wenn dir ein Bildschirm oder ein Ger\u00e4t auff\u00e4llt, das spinnt, sag mir Bescheid.'
  });
  return opts;
}
function elenaOptions(npc){
  const phase=getDayPhase().label,opts=[];
  opts.push({
    label:'Aktuellen Auftrag & Rang besprechen',
    reply:(()=>{
      if(onMission('m1_vorraete')){
        if(mState.visited.med&&mState.gotMedkit){
          mState.reportedElenaM1=true;
          return 'Elena: Die Verbandrolle aus der Medizinstation ist erfasst. Als N\u00e4chstes wartet Thomas in Mission 2.';
        }
        return 'Elena: F\u00fcr Mission 1 gehe zur Medizinstation im Ostfl\u00fcgel, sichere eine Verbandrolle und melde dich zur\u00fcck.';
      }
      if(completedMissions.has('m1_vorraete')&&completedMissions.has('m2_training')&&!mState.rankApprovedJR){
        mState.rankApprovedJR=true;evaluateRankPromotion();
        return 'Elena: Deine ersten beiden Auftr\u00e4ge sind bewertet \u2014 ich gebe deine Bef\u00f6rderung zum Junior Recruit frei.';
      }
      if(onMission('m4_ausruestung')&&mState.visited.armory&&hasLightKit()){
        mState.reportedElenaM4=true;mState.rankApprovedJE=true;
        return 'Elena: Ausr\u00fcstungspr\u00fcfung in Ordnung. Nach Abschluss von Mission 3 und 4 ist der Weg zum Junior Explorer frei.';
      }
      if(completedMissions.has('m3_versorgung')&&completedMissions.has('m4_ausruestung')&&!mState.rankApprovedJE){
        mState.rankApprovedJE=true;evaluateRankPromotion();
      }
      if(onMission('m5_expedition_prep')){
        if(hasRations()&&hasLightKit()){
          mState.expeditionBriefed=true;
          return 'Elena: Expeditions-Briefing erteilt! Vorr\u00e4te und Ausr\u00fcstung sind bereit f\u00fcr den Einsatz in Level 0.';
        }
        return 'Elena: F\u00fcr das Briefing (Mission 5) ben\u00f6tigst du Wasser, M\u00fcsliriegel sowie Taschenlampe und Batterien.';
      }
      if(onMission('m6_expedition')){
        if(mState.expStarted&&mState.talkedMarkus&&megDocFound()&&mState.expReturned){
          mState.expeditionDebriefed=true;
          return 'Elena: Abschlussbericht best\u00e4tigt! Du hast die erste Expedition gemeistert und den Rang Explorer erreicht!';
        }
        return 'Elena: Betritt Level 0 \u00fcber das Nordtor, sprich mit Markus, sichere das M.E.G.-Dokument und kehre \u00fcber die Schleuse zur\u00fcck.';
      }
      if(onMission('m8_poolrooms')){
        if(mState.visitedPoolrooms&&tileSampleFound()){
          mState.reportedPoolElena=true;mState.rankApprovedFS=true;
          return 'Elena: Ein \u00dcbergang zu Level 37 \u2014 den Poolrooms! Ein kleines Erkundungsteam hat bereits eine weite geflieste Anlage gemeldet, in der sich R\u00e4ume mit der Zeit zu ver\u00e4ndern scheinen.';
        }
        return 'Elena: Bei einer Level-0-Expedition wurde ein \u00dcbergang nach Level 37 (Poolrooms) gesichtet. Sichere dort eine Fliesenprobe und berichte mir.';
      }
      if(completedMissions.has('m8_poolrooms')&&!mState.rankApprovedFS){
        mState.rankApprovedFS=true;evaluateRankPromotion();
      }
      return npc.text;
    })()
  });
  opts.push({
    label:'Expeditions-Planung & Lage ('+phase+')',
    reply:'Elena: Es ist '+phase+'. Ziel: '+(expeditionConfig.targetLevel==='poolrooms'?'Level 37 (Poolrooms)':'Level 0')+
   ' \u00b7 Team: '+expeditionConfig.squad+' \u00b7 Ausr\u00fcstung: '+expeditionConfig.loadKit+'.'
  });
  return opts;
}
function thomasOptions(npc){
  const phase=getDayPhase().label,opts=[];
  opts.push({
    label:'Training & Kondition ('+phase+')',
    reply:(()=>{
      if(onMission('m2_training')){
        if(mState.visited.train&&mState.gotWater){
          mState.talkedThomasM2=true;
          return 'Thomas: Stark, Jonas! Du hast in der Trainingshalle Wasser gesichert. Melde dich jetzt bei Elena f\u00fcr deine erste Rangbewertung.';
        }
        return 'Thomas: Besuche die Trainingshalle im S\u00fcdfl\u00fcgel, hole dort eine Wasserflasche und sprich dann wieder mit mir.';
      }
      return npc.text;
    })()
  });
  opts.push({
    label:'Tipps zu Schlaf & Wasser',
    reply:'Thomas: Auf einem Bett schl\u00e4fst du 6 Stunden und f\u00fcllst Ausdauer auf. In tiefem Poolrooms-Wasser kostet Bewegung zus\u00e4tzlich Ausdauer.'
  });
  return opts;
}
function weberOptions(npc){
  const phase=getDayPhase().label,opts=[];
  opts.push({
    label:'Forschung & Versorgung ('+phase+')',
    reply:(()=>{
      if(onMission('m3_versorgung')){
        if(mState.visited.kantine&&mState.gotBar){
          mState.deliveredWeberM3=true;
          return 'Dr. Weber: Danke f\u00fcr den M\u00fcsliriegel aus der Kantine! Das hilft mir bei den langen Messreihen im Labor sehr.';
        }
        return 'Dr. Weber: F\u00fcr Mission 3 hole mir bitte einen M\u00fcsliriegel aus der Kantine im Ostfl\u00fcgel.';
      }
      if(onMission('m7_tiefenerkundung')){
        if(noteFound()&&relicFound()){
          mState.reportedWeberM7=true;mState.rankApprovedSE=true;
          return 'Dr. Weber: Diese alte Notiz und das unbekannte Fundst\u00fcck sind Gold wert! Ich bef\u00fcrworte deine Bef\u00f6rderung zum Senior Explorer.';
        }
        return 'Dr. Weber: F\u00fcr Mission 7 suche in Level 0 nach einer alten Notiz und dem unbekannten Fundst\u00fcck und bringe die Erkenntnisse hierher.';
      }
      return npc.text;
    })()
  });
  opts.push({label:'Medizinische Untersuchung',action:'weberExam'});
  opts.push({
    label:'\u00dcber Verletzungen sprechen',
    reply:'Dr. Weber: Prellungen machen dich langsamer, Kratzwunden heilen nicht von selbst, und nach einer Schreckstarre erm\u00fcdest du schneller. Verbandrollen helfen bei leichten Verletzungen, das Erste-Hilfe-Set bei allem. Im Zweifel: komm zu mir.'
  });
  return opts;
}
function davidOptions(){
  const opts=[];
  opts.push({
    label:'Funknetz & Poolrooms-Signal',
    reply:onMission('m4_ausruestung')
      ?'David: F\u00fcr Mission 4 gehe in die Ausr\u00fcstungskammer im S\u00fcdfl\u00fcgel, pr\u00fcfe Taschenlampe & Batterien und melde dich danach bei Elena.'
      :'David: In den Poolrooms war der Funk zun\u00e4chst klar \u2014 doch ein Teammitglied meldete, dass R\u00e4ume nicht mehr so aussehen wie beim Betreten.'
  });
  return opts;
}
function generalOptions(npc){
  const opts=[];
  opts.push({
    label:'Gemeinsame Lage besprechen',
    reply:completedMissions.size===0
      ?npc.name+': Schau ins Missionslogbuch (J) und sprich mit Elena in der Leitstelle, um deine Auftr\u00e4ge zu starten.'
      :npc.text
  });
  opts.push({
    label:'\u00dcber Level 0 & Level 37 sprechen',
    reply:npc.name+
   ': Level 0 ist ein endloses Labyrinth, und in Level 37 warten weite Becken. Bleib wachsam und halte deine Vorr\u00e4te im Blick.'
  });
  const sq={'Lena Vogt':'lena_bandages','Hayes':'archive_pages','Sara Khan':'sara_map'}[npc.name];
  if(sq){
    const st=questState(sq),def=SIDE_QUESTS.find(q=>q.id===sq);
    if(!st.started)opts.push({label:'Kann ich irgendwie helfen?',action:'sq_start:'+sq,reply:npc.name+': '+def.desc});
    else if(!st.done)opts.push({label:'Nebenaufgabe: '+def.title,action:'sq_turnin:'+sq});
  }
  return opts;
}

function runDialogAction(a){
  if(a.startsWith('sq_start:')){startSideQuest(a.slice(9));return null;}
  if(a==='leonMapTraining'){
    leonMemoryFlags.mapTraining=true;
    leonBond=Math.min(100,leonBond+4);
    return 'Leon: Gute Idee. Das gemeinsame Kartenlesen erinnert mich daran, wie du mir damals geholfen hast. (Vertrauen +4)';
  }
  if(a==='leonFollow'){
    leonFollowing=!leonFollowing;
    const leon=leonNpc();
    if(leon){leon.path=[];leon.repathTimer=0;leon.moving=false;}
    return leonFollowing?
      'Leon: Klar, ich komme mit. Ich bleibe in deiner N\u00e4he und trage neue Bereiche in unsere Karte ein.':
      'Leon: Alles klar. Ich bleibe in der Basis. Pass auf dich auf.';
  }
  if(a==='leonTalk'){
    const bonus=takeDaily('leonTalk');
    if(bonus)leonBond=Math.min(100,leonBond+2);
    const t=leonBond>=90?
      'Leon: Ehrlich? Gut. Seit wir das Quartier teilen, denke ich kaum noch an die Sch\u00fcsse vor Outpost Alpha. Das liegt an dir.':
      (leonBond>=70?
        'Leon: Ganz okay. Manchmal tr\u00e4ume ich noch von Outpost Alpha. Dann sehe ich dich im anderen Bett und wei\u00df, dass alles gut ist.':
        'Leon: Geht so. Ich brauche gerade etwas Zeit f\u00fcr mich.');
    return t+(bonus?' (Vertrauen +2)':'');
  }
  if(a==='leonMemory'){
    const mem=[['first',
      'Leon: Wei\u00dft du noch, wie du mir die Leitstelle gezeigt hast? Ich hab mich am ersten Tag dreimal verlaufen.']];
    if(leonMemoryFlags.mapTraining)mem.push(['maps',
      'Leon: Unser Kartenabend \u2026 seitdem lese ich Karten schneller als du. Gib es zu.']);
    if(mState.expReturned)mem.push(['return',
      'Leon: Als du aus Level 0 zur\u00fcckkamst, hab ich so getan, als h\u00e4tte ich nicht gewartet. Hab ich aber.']);
    if(mState.visitedPoolrooms)mem.push(['pools',
      'Leon: Erz\u00e4hl mir nochmal von den Becken in Level 37. Ich glaube dir immer noch nur halb.']);
    if(leonMemoryFlags.bacteriaWin)mem.push(['bacteria',
      'Leon: Markus hat die Bacteria echt zur\u00fcckgeschlagen? Der Typ ist verr\u00fcckt. Gut f\u00fcr uns.']);
    if(leonMemoryFlags.playedTogether)mem.push(['games',
      'Leon: Unsere letzte Runde auf der Xbox \u2013 die n\u00e4chste gewinne ich, versprochen.']);
    if(leonMemoryFlags.photoSeen)mem.push(['photo',
      'Leon: Du hast das Foto auf dem Nachttisch gesehen, oder? Von dem Tag, an dem alles anfing.']);
    const fresh=mem.find(([k])=>!leonMemoryFlags['told_'+k]);
    const [key,text]=fresh||mem[Math.floor(simRand()*mem.length)];
    if(fresh){leonMemoryFlags['told_'+key]=true;leonBond=Math.min(100,leonBond+1);return text+' (Vertrauen +1)';}
    return text;
  }
  if(a==='leonActivity'){
    const ph=getDayPhase().key,leon=leonNpc();
    const inQuarters=player.x<8&&player.y<6&&leon.x<8&&leon.y<6;
    const inTraining=player.x>=32&&player.y>=18&&leon.x>=32&&leon.y>=18;
    if(ph==='evening'&&inQuarters)return playConsole();
    if(ph==='day'&&inTraining){
      if(dailyCount('leonTrain'))return 'Leon: F\u00fcr heute reicht es, ich sp\u00fcre meine Arme kaum noch.';
      if(stamina<25)return 'Leon: Du bist ja schon platt. Ruh dich erst aus.';
      takeDaily('leonTrain');
      leonBond=Math.min(100,leonBond+3);
      stamina=Math.max(0,stamina-15);
      fitness=Math.min(15,fitness+1);
      worldMinutes+=20;
      return 'Leon: Na los, eine Runde Zirkeltraining! \u2026 Geschafft. (Vertrauen +3, Kondition +1)';
    }
    return 'Leon: Abends zocken wir im Quartier, tags\u00fcber k\u00f6nnen wir in der Trainingshalle zusammen trainieren.';
  }
  if(a==='leonSnack'){
    if(!hasItem('muesliriegel')&&!hasItem('apfel'))return 'Leon: Du hast ja gar nichts mehr dabei.';
    const id=hasItem('muesliriegel')?'muesliriegel':'apfel';
    removeItem(id,1);
    const bonus=takeDaily('leonGift');
    if(bonus)leonBond=Math.min(100,leonBond+3);
    return 'Leon: '+(id==='muesliriegel'?'Mit Schokolade? Du kennst mich.':'Ein Apfel, wie gesund.')+
   ' Danke, J.'+(bonus?' (Vertrauen +3)':'');
  }
  if(a==='weberExam'){
    if(!takeDaily('exam'))
      return 'Dr. Weber: Ich habe dich heute schon untersucht. Schlaf dich aus und komm morgen wieder.';
    const names=injuries.map(j=>INJURY_TYPES[j.type].label);
    injuries=[];health=Math.min(100,health+(names.length?30:10));
    if(names.length){
      giveItem('schmerzmittel');
    }
    return names.length?
      'Dr. Weber: '+names.join(' und ')+
    ' \u2013 versorgt. Nimm die Schmerzmittel, falls es nachts wehtut. (Gesundheit +30)':
      'Dr. Weber: Puls, Blutdruck, Reflexe \u2013 alles in Ordnung. Trink genug und schlaf regelm\u00e4\u00dfig. (Gesundheit +10)';
  }
  if(a==='markusDart'){
    if(!removeItem('betaeubungspfeil',1))return 'Markus: Du hast gar keinen Pfeil mehr dabei.';
    markus.tranqAmmo=Math.min(5,markus.tranqAmmo+1);
    let t='Markus: Danke, Jonas. Damit habe ich wieder '+markus.tranqAmmo+' Pfeil(e) f\u00fcr den Notfall.';
    if(finishSideQuest('markus_dart'))t+=' (+10 Anerkennung)';
    return t;
  }
  if(a.startsWith('sq_turnin:')){
    const id=a.slice(10),def=SIDE_QUESTS.find(q=>q.id===id);
    if(id==='lena_bandages'){
      if(countItem('verbandspaeckchen')<2)
        return 'Lena Vogt: Ich brauche zwei Verbandrollen. Im Medizinischen Lagerraum liegen manchmal welche.';
      removeItem('verbandspaeckchen',2);
      giveItem('isotonisches_getraenk');
    }else if(id==='archive_pages'){
      if(countItem('archivseite')<3)
        return 'Hayes: Ich brauche alle drei Archivseiten. Sie liegen im ausgefallenen Archiv in Level 0.';
      removeItem('archivseite',3);
    }else if(id==='sara_map'){
      if(level0ExploredPct()<30)
        return 'Sara Khan: Du hast erst '+level0ExploredPct()+
     ' % von Level 0 erkundet. Ab 30 % kann ich die Karte abgleichen.';
      giveItem('karte_level0');
    }
    finishSideQuest(id);syncProfileUI();
    return def.giver+': Danke, Jonas! Belohnung: '+def.reward+'.';
  }
  return null;
}

function startDialog(p){
  const npc=worldZone==='level0'?markus:(p===poolOutpostNPC||p===funGuideNPC?p:people.find(q=>q.name===p.name));
  if(!npc)return;
  const options=buildDialogOptions(npc);
  const firstReply=options[0]&&options[0].reply?options[0].reply:npc.text;
  msg.textContent=firstReply;
  dlg={
    npc,
    options,
    sel:0,
    activeText:firstReply
  };
  stopPlayer();face=faceTo(player.x,player.y,npc.x,npc.y);
  playSfx('interact');
  checkMissionProgress();
}

function selectDialogOption(idx){
  if(!dlg)return;
  const opt=dlg.options[idx];
  if(!opt)return;
  if(opt.close){dlg=null;playSfx('menu');checkMissionProgress();save();return;}
  // Das Kartenlesen mit Leon ist nur beim ersten Mal eine Aktion, danach eine gewoehnliche Antwort.
  const action=opt.action==='leonMapTraining'&&leonMemoryFlags.mapTraining?null:opt.action;
  let text=opt.reply;
  if(action){
    text=runDialogAction(action)||opt.reply||dlg.npc.text;
    syncProfileUI();
    dlg.options=buildDialogOptions(dlg.npc);dlg.sel=Math.min(dlg.sel,dlg.options.length-1);
  }
  dlg.activeText=text;msg.textContent=text;
  playSfx('interact');checkMissionProgress();save();
}

/* ZUFAELLIGE EREIGNISSE & FUNK IN LEVEL 0, POOLROOMS UND LEVEL FUN */
// Hoechstens ein Zufallsereignis pro halber Spielstunde.
const EVENT_MIN_GAP_S=30/WORLD_MIN_PER_SEC;
let eventCooldown=EVENT_MIN_GAP_S;
let eventsEnabled=true;

let flickerBoost=0;
function updateRandomEvents(dt){
  if(!eventsEnabled||!fogZone()||!started||sleepAnim||uiOpen())return;
  const sec=dt/1000;
  flickerBoost=Math.max(0,flickerBoost-sec);
  eventCooldown-=sec;
  if(eventCooldown>0)return;
  eventCooldown=EVENT_MIN_GAP_S*(1+simRand()*0.5);

  if(worldZone==='fun'){
    const r=Math.floor(simRand()*4);
    if(r===0){
      triggerRadioMessage('M.E.G.-Trupp Fun: Wir haben frische Markierungen an einer Tischreihe entdeckt. Die Halle ist ruhig.');
      addFieldMessageOnce('M.E.G.-Trupp Fun','Markierungen entdeckt','Unser Team hat alte M.E.G.-Markierungen an einer Tischreihe gefunden. Sie zeigen einen sicheren R\u00fcckweg zum letzten Sammelpunkt.');
    }else if(r===1){
      triggerRadioMessage('M.E.G. Leitstelle: Level Fun bleibt un\u00fcbersichtlich. Haltet Abstand zwischen den Teammitgliedern.');
      addFieldMessageOnce('M.E.G. Leitstelle','Hinweis zu Level Fun','Dekoration und Musik sind keine verl\u00e4sslichen Orientierungspunkte. Nutzt Kartenmarker und best\u00e4tigt Kreuzungen.');
    }else if(r===2){
      triggerRadioMessage('M.E.G.-Trupp Fun: Funkkontakt kurz gest\u00f6rt. Wir sammeln uns am letzten markierten Raum.');
    }else{
      addFieldMessageOnce('M.E.G.-Trupp Fun','Kurzer Lagebericht','Keine neue Auff\u00e4lligkeit. Wir dokumentieren den Bereich weiter und lassen gro\u00dfe Hallen bewusst frei.');
      triggerRadioMessage('M.E.G.-Trupp Fun: Lage ruhig. Keine Ver\u00e4nderung am Einsatzplan.');
    }
    return;
  }

  if(worldZone==='poolrooms'){
    const r=Math.floor(simRand()*5);
    if(r===0){
      triggerRadioMessage(
        'M.E.G.-Trupp 37: Funk l\u00e4uft \u2014 Moment, dieser Beckengang sah beim Hinweg anders aus\u2026');
    }else if(r===1&&poolExpansions===0){
      poolShiftCount++;
      MAP_POOL=buildPoolroomsMap(worldSeed,poolShiftCount);
      freePoolBoat();
      msg.textContent='POOLROOMS-VERSCHIEBUNG: Leises Wasserrauschen \u2014 entfernte Beckenbereiche haben sich verlagert!';
      playSfx('splash');
    }else if(r===2){
      triggerRadioMessage('M.E.G. Leitstelle: Bleib in flachen Bereichen, wenn deine Ausdauer sinkt.');
    }else if(r===3&&canAddItem('wasserflasche')){
      addItem('wasserflasche');stats.itemsFound++;
      msg.textContent='EREIGNIS: An einer Fliesenstufe liegt eine frische Wasserflasche!';
      playSfx('pickup');save();
    }else if(r===4){
      triggerRadioMessage('M.E.G.-Trupp 37: Wir haben einen alten Versorgungspunkt markiert. Koordinaten stehen im Feldoperations-Terminal.');
      addFieldMessageOnce('M.E.G.-Trupp 37','Versorgungspunkt best\u00e4tigt','Ein alter Notrationspunkt wurde wiedergefunden. Der Standort ist im Feldoperations-Terminal unter Versorgungspunkte vermerkt.');
    }
    return;
  }

  const roll=Math.floor(simRand()*6);
  if(roll===0){
    flickerBoost=3.2;
    msg.textContent='EREIGNIS: Eine Deckenleuchte \u00fcber dem gelben Korridor beginnt unruhig zu flackern\u2026';
    playSfx('spook');
  }else if(roll===1){
    triggerRadioMessage('M.E.G. Leitstelle: Markus, bitte melden. Wie ist dein Status?');
  }else if(roll===2){
    triggerRadioMessage('M.E.G. Funk: Achte auf gruppenweise Pitfalls und dunkle Zonen.');
  }else if(roll===3){
    msg.textContent='EREIGNIS: Der Korridor hinter dir wirkt pl\u00f6tzlich stiller und enger als zuvor.';
    playSfx('spook');
  }else if(roll===4&&canAddItem('ersatzbatterien')){
    addItem('ersatzbatterien');stats.itemsFound++;
    msg.textContent='EREIGNIS: In einer Wandfuge entdeckst du eine noch funktionierende Batterie!';
    playSfx('pickup');save();
  }else if(roll===5){
    triggerRadioMessage('M.E.G.-Feldteam: Wir haben einen alten Notrationspunkt best\u00e4tigt. Details stehen im Feldoperations-Terminal.');
    addFieldMessageOnce('M.E.G.-Feldteam','Notrationspunkt best\u00e4tigt','Ein kleiner Versorgungspunkt aus einer fr\u00fcheren Expedition wurde wiedergefunden. Die bekannten Standorte sind im Feldoperations-Terminal verzeichnet.');
  }
}

/* SELTENE ZUFALLSEREIGNISSE IN DER BASIS */
let robertOilChangeEventTimer=0;
let baseEventCooldown=240;
function updateBaseEvents(dt){
  if(!eventsEnabled||worldZone!=='base'||!started||sleepAnim||uiOpen())return;
  baseEventCooldown-=dt/1000;
  if(baseEventCooldown>0)return;
  baseEventCooldown=300+simRand()*240;
  const events=['delivery','filter','noise','oil_change'];
  if(!questState('repair_monitor').started)events.push('repair');
  if(!questState('lena_bandages').started)events.push('lena');
  const ev=events[Math.floor(simRand()*events.length)];
  if(ev==='oil_change'){
    const robert=people.find(p=>p.id==='robert');
    if(robert){robert.x=52.5;robert.y=21.5;robert.path=[];robert.repathTimer=0;robert.moving=false;}
    robertOilChangeEventTimer=55;
    setBubble('Robert',
      '\u00d6lwechsel am M.E.G.-Golfkart \u00b7 Motor pr\u00fcfen und frisches \u00d6l einf\u00fcllen',55);
    addMessage('Robert','Wartung in der Fahrzeuggarage',
      'Ich wechsle gerade das Motor\u00f6l am Golfkart. Die Wartung dauert einen Moment. Danach ist das Fahrzeug wieder einsatzbereit.');
    msg.textContent=
      'ZUFALLSEREIGNIS \u00b7 ROBERT WECHSELT DAS MOTOR\u00d6L! In der Fahrzeuggarage l\u00e4uft gerade eine Wartung am M.E.G.-Golfkart.';
    playSfx('interact');
  }else if(ev==='delivery'){
    const id=['wasserflasche','muesliriegel','ersatzteile'][Math.floor(simRand()*3)];
    const n=2-addToSlots(storageContents.lager_gemein,id,2);
    addMessage('Elena','Lieferung im Lager',
      n?'Eine kleine Lieferung ist eingetroffen: '+n+'\u00d7 '+ITEM_DEFS[id].name+' liegen im Gemeinschaftslager.':
      'Eine Lieferung kam an, aber das Gemeinschaftslager ist voll. Bitte r\u00e4umt es auf.');
    triggerRadioMessage('M.E.G. Leitstelle: Kleine Lieferung im Gemeinschaftslager eingetroffen.');
  }else if(ev==='filter'){
    takeDaily('filterWarn',9);
    addMessage('System','WARNUNG: Luftfilter S\u00fcd',
      'Der Luftfilter im S\u00fcdfl\u00fcgel meldet erh\u00f6hten Widerstand. Wartung durch die Werkstatt empfohlen.');
    triggerRadioMessage('SYSTEM: Warnmeldung an den Terminals \u2013 Luftfilter S\u00fcd.');
  }else if(ev==='repair'){
    startSideQuest('repair_monitor');setBubble('Darwin','Der Lagemonitor spinnt!',6);
  }else if(ev==='lena'){
    startSideQuest('lena_bandages');setBubble('Lena Vogt','Ich brauche Verb\u00e4nde!',6);
  }else{
    const room=rooms[Math.floor(simRand()*rooms.length)];
    playSfx('spook');
    let txt='Ein dumpfes Ger\u00e4usch aus Richtung '+room.name+' \u2026';
    if(room.id==='lager'||room.id==='werkstatt'){
      const f=nearestFreeTile(room.x+room.w/2,room.y+room.h/2);
      dropItem('ersatzteile',1,f.x,f.y,'base');
      txt+=' Im Raum ist etwas aus dem Regal gefallen.';
    }
    msg.textContent=txt;
  }
  save();
}
