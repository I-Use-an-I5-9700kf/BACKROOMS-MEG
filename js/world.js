/* WELT-DIMENSIONEN UND WELTZUSTAND */
// Basis 58x25; Level 0 72x46, Poolrooms 56x36 und Level Fun 44x30 wachsen nach Osten.
// Ein Anbau ist SECTOR_W Felder breit und entsteht, sobald Jonas dem Ostrand auf SECTOR_TRIGGER Felder nahe kommt.
const W0_START=72,SECTOR_W=32,SECTOR_TRIGGER=12;
const tile=40,W=58,H=25;let WF=44,HF=30,W0=W0_START,H0=46,WP=56,HP=36;
// Massstab: ein Feld ist 1 m (Statistik und Lauftempo), passend zu Betten und Tueren.
const M_PER_TILE=1;
let worldSeed=20261124;
let worldZone='base'; // 'base' | 'level0' | 'poolrooms' | 'fun'
const FIELD_ZONES=['level0','poolrooms','fun'];
// Die vier Nachbarrichtungen eines Felds
const DIRS4=[[1,0],[-1,0],[0,1],[0,-1]];
// L-foermiger Gang von (x0,y0) nach (x1,y1): erst waagerecht, dann senkrecht, w Felder breiter als eines.
// put(x,y) setzt ein Feld.
function carveL(x0,y0,x1,y1,w,put){
  let x=x0,y=y0;
  const block=(bw,bh)=>{for(let j=0;j<=bh;j++)for(let i=0;i<=bw;i++)put(x+i,y+j);};
  while(x!==x1){block(0,w);x+=x<x1?1:-1;}
  while(y!==y1){block(w,0);y+=y<y1?1:-1;}
  block(w,w);
}
// Erstes Feld um (tx,ty), fuer das test gilt: Ringe im Abstand r0 bis r1, von innen nach aussen. Sonst null.
function ringFind(tx,ty,r0,r1,test){
  for(let r=r0;r<=r1;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)
    if(Math.max(Math.abs(dx),Math.abs(dy))===r&&test(tx+dx,ty+dy))return {x:tx+dx,y:ty+dy};
  return null;
}
let generatedChunks=new Set();
let level0Expansions=0,poolExpansions=0,funExpansions=0,mapOpen=false,mapMarkers=[];
let exploredTiles=new Set();
let exploredPoolTiles=new Set();
let exploredFunTiles=new Set();
let discoveredLandmarks=new Set(['spawn_0']);
let pitfalls=[];
let poolShiftCount=0;

/* FAHRZEUGE, BEGLEITER UND BLENDEN */
let leonFollowing=false,kartMode=false;
let parkedGolfKart=null;
function defaultPoolBoat(){return {x:18.5,y:7.5,heading:-Math.PI/2};}
let poolBoat=defaultPoolBoat();
let poolBoatMode=false,boatV=0,boatMX=0,boatMY=0;
let kartHeading=0,kartDistance=0,kartV=0,kartMX=0,kartMY=0;
let deathBlinkStarted=0;
let garageBlinkStarted=0,garageReturnPending=false,hornCooldown=0,hornEffectTimer=0;
// Weltzustand eines neuen Laufs, nach dem Setzen von worldSeed.
function resetWorldState(){
  worldZone='base';
  leonFollowing=false;kartMode=false;parkedGolfKart=null;
  kartHeading=0;kartDistance=0;kartV=0;kartMX=0;kartMY=0;
  poolBoat=defaultPoolBoat();poolBoatMode=false;boatV=0;boatMX=0;boatMY=0;
  garageReturnPending=false;garageBlinkStarted=0;deathBlinkStarted=0;hornCooldown=0;hornEffectTimer=0;
  playerHidden=false;hiddenVent=null;ventHatches={};surveyTeams={};level0DoorStates={};
  if(fovFogPending!==null){fovFog=fovFogPending;fovFogPending=null;}
  fovFogMissions=0;fovDirX=0;fovDirY=1;fovKey='';fovVisible=new Set();
  resetMapSizes();poolShiftCount=0;
  MAP0=buildLevel0Map(worldSeed);
  MAP_POOL=buildPoolroomsMap(worldSeed,poolShiftCount);
  exploredTiles=new Set();exploredPoolTiles=new Set();exploredFunTiles=new Set();
  generatedChunks=new Set();discoveredLandmarks=new Set(['spawn_0']);
}
// Winkel in (-PI, PI].
function wrapAngle(a){
  a%=Math.PI*2;
  if(a>Math.PI)a-=Math.PI*2;else if(a<=-Math.PI)a+=Math.PI*2;
  return a;
}

/* DUNKELHEIT IN LEVEL 0: ZONEN ENTLANG DER GAENGE, DUNKLE RAEUME HINTER TUEREN */
// Jedes Feld hat eine Dunkelheit: 0 hell, 1 Dunkelzone (weicher Rand), 2 dunkler Raum hinter einer Tuer (harter Rand).
// Sie folgt allein aus MAP0, worldSeed und level0Expansions und wird neu berechnet, sobald MAP0 ersetzt wird.
// Darum steht sie nicht im Spielstand.
// Dunkelzonen wachsen von ihrem Kern aus Schritt fuer Schritt durch Gaenge und Raeume, bis sie DARK_ZONE_TILES
// Felder umfassen. Ein dunkler Raum ist ein abgeschlossener Raum hinter genau einer Tuer ('D').
const DARK_ZONE_CORES=[
  {x:32,y:18,name:'DUNKLE HALLE WEST'},
  {x:51,y:28,name:'AUSGEFALLENES ARCHIV'},
  {x:16,y:30,name:'TIEFEN-DUNKELZONE'}
];
const DARK_ZONE_TILES=210,DARK_POCKET_MAX=6,DARK_ROOM_MAX=60,DARK_ROOMS_BASE=5,DARK_ROOMS_SECTOR=2;
let darkMap=new Uint8Array(0),darkMapRows=null,darkAreas=[];
// Der Zwischenspeicher haengt allein an MAP0: worldSeed und level0Expansions wechseln nur zusammen mit MAP0.
function level0DarkMap(){if(darkMapRows!==MAP0)buildDarkMap();return darkMap;}
function darkKindAt(tx,ty){
  const m=level0DarkMap(),h=MAP0.length,w=h?MAP0[0].length:0;
  return tx<0||ty<0||tx>=w||ty>=h?0:m[ty*w+tx];
}
function isDarkTile(tx,ty){return darkKindAt(tx,ty)>0;}
// darkAreas: je Zone oder Raum {kind, tiles (Feldindizes samt dunkler Waende), x0, y0, x1, y1} fuer die Anzeige.
// Die Schritte teilen sich d={rows,w,h,m,areas,open}: m ist die entstehende darkMap, open(x,y) ein begehbares Feld.
function buildDarkMap(){
  const rows=MAP0,h=rows.length,w=h?rows[0].length:0,m=new Uint8Array(w*h),areas=[];
  darkMapRows=rows;darkMap=m;darkAreas=areas;
  if(!w)return;
  const d={rows,w,h,m,areas,open:(x,y)=>x>=0&&y>=0&&x<w&&y<h&&rows[y][x]!=='#'};
  addDarkRooms(d);addDarkZones(d);addDarkPockets(d);addDarkWalls(d);
  buildLevel0Furniture(rows,w,h,areas);
}
// Nimmt die Felder list in den Bereich a auf und weitet sein Rechteck.
function darkAreaAdd(a,list,w){
  for(const i of list){
    const x=i%w,y=(i-x)/w;
    a.tiles.push(i);
    if(x<a.x0)a.x0=x;if(y<a.y0)a.y0=y;if(x>a.x1)a.x1=x;if(y>a.y1)a.y1=y;
  }
}
function darkArea(d,kind,list){
  const a={kind,tiles:[],x0:d.w,y0:d.h,x1:0,y1:0};
  darkAreaAdd(a,list,d.w);d.areas.push(a);return a;
}
// Raeume: von jeder Tuer aus die Seite fuellen, die nach hoechstens DARK_ROOM_MAX Feldern abgeschlossen ist.
function addDarkRooms(d){
  const {rows,w,h,m,open}=d;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(rows[y][x]!=='D')continue;
    for(const [dx,dy] of DIRS4){
      const sx=x+dx,sy=y+dy;
      if(!open(sx,sy)||rows[sy][sx]==='D'||m[sy*w+sx])continue;
      const seen=new Set([sy*w+sx]),q=[sy*w+sx];let ok=true;
      for(let k=0;k<q.length&&ok;k++){
        const cx=q[k]%w,cy=(q[k]-cx)/w;
        for(const [ex,ey] of DIRS4){
          const nx=cx+ex,ny=cy+ey,ni=ny*w+nx;
          if(!open(nx,ny)||rows[ny][nx]==='D'||seen.has(ni))continue;
          seen.add(ni);q.push(ni);if(q.length>DARK_ROOM_MAX){ok=false;break;}
        }
      }
      if(ok){for(const i of q)m[i]=2;const a=darkArea(d,2,q);a.door={x,y};a.entry=sy*w+sx;}
    }
  }
}
// Zonen: Kerne der Grundkarte, dazu ein Kern je angebautem Sektor. Mit halber Chance fehlt einer der drei
// Grundkerne, ein Sektor hat seinen Kern mit Chance 3/4: etwas weniger dunkle Flecken, jeder in voller Groesse.
function addDarkZones(d){
  const {rows,w,h,m,open}=d;
  const cores=DARK_ZONE_CORES.slice(),coreRng=createRng((worldSeed^0x3c6ef372)>>>0);
  if(coreRng()<0.5)cores.splice(Math.floor(coreRng()*cores.length),1);
  for(let k=1;k<=level0Expansions;k++){
    const rng=createRng((worldSeed^Math.imul(0x6d2b79f5,k))>>>0),xa=W0_START+SECTOR_W*(k-1);
    const c={x:xa+4+Math.floor(rng()*14),y:4+Math.floor(rng()*(h-8))};
    if(rng()<0.75)cores.push(c);
  }
  for(const c of cores){
    const s=ringFind(c.x,c.y,0,8,(x,y)=>open(x,y)&&rows[y][x]!=='D'&&!m[y*w+x]);
    if(!s)continue;
    const start=s.y*w+s.x,list=[start];let ring=[start];m[start]=1;
    while(ring.length&&list.length<DARK_ZONE_TILES){
      const next=[];
      for(const i of ring){
        const cx=i%w,cy=(i-cx)/w;
        for(const [ex,ey] of DIRS4){
          const nx=cx+ex,ny=cy+ey,ni=ny*w+nx;
          if(!open(nx,ny)||rows[ny][nx]==='D'||m[ni])continue;
          m[ni]=1;next.push(ni);list.push(ni);
        }
      }
      ring=next;
    }
    // Spitzen am Rand (Felder mit hoechstens einem dunklen Nachbarn) ragen sonst einzeln in helle Hallen.
    let kept=list;
    for(let pass=0;pass<2;pass++){
      const drop=kept.filter(i=>{
        if(i===start)return false;
        const cx=i%w,cy=(i-cx)/w;let n=0;
        for(const [ex,ey] of DIRS4){const nx=cx+ex,ny=cy+ey;if(nx>=0&&ny>=0&&nx<w&&ny<h&&m[ny*w+nx]===1)n++;}
        return n<2;
      });
      if(!drop.length)break;
      for(const i of drop)m[i]=0;
      kept=kept.filter(i=>m[i]===1);
    }
    darkArea(d,1,kept);
  }
}
// Kleine helle Inseln, ringsum nur Dunkelheit und Wand: die Tuer zwischen Dunkelzone und dunklem Raum, kurze
// Durchgaenge, nicht erreichte Felder am Zonenrand. Sie werden Teil des angrenzenden Bereichs, lieber einer Zone.
function addDarkPockets(d){
  const {w,h,m,areas,open}=d;
  const owner=new Int16Array(w*h).fill(-1);
  areas.forEach((a,ai)=>{for(const i of a.tiles)owner[i]=ai;});
  const pocketSeen=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const s0=y*w+x;
    if(pocketSeen[s0]||!open(x,y)||m[s0])continue;
    const comp=[s0];pocketSeen[s0]=1;let into=-1;
    for(let k=0;k<comp.length;k++){
      const cx=comp[k]%w,cy=(comp[k]-cx)/w;
      for(const [ex,ey] of DIRS4){
        const nx=cx+ex,ny=cy+ey,ni=ny*w+nx;
        if(!open(nx,ny))continue;
        if(m[ni]){if(owner[ni]>=0&&(into<0||(areas[into].kind===2&&m[ni]===1)))into=owner[ni];continue;}
        if(!pocketSeen[ni]){pocketSeen[ni]=1;comp.push(ni);}
      }
    }
    if(into<0||comp.length>DARK_POCKET_MAX)continue;
    const a=areas[into];
    for(const i of comp){m[i]=a.kind;owner[i]=into;}
    darkAreaAdd(a,comp,w);
  }
}
// Waende gehoeren zur Dunkelheit, wenn sie nur an dunklen Boden grenzen.
function addDarkWalls(d){
  const {rows,w,h,m,areas,open}=d;
  for(const a of areas){
    const walls=[];
    for(const i of a.tiles){
      const cx=i%w,cy=(i-cx)/w;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        const x=cx+dx,y=cy+dy;
        if(x<0||y<0||x>=w||y>=h||rows[y][x]!=='#'||m[y*w+x])continue;
        let lit=false;
        for(let ey=-1;ey<=1&&!lit;ey++)for(let ex=-1;ex<=1;ex++){
          const nx=x+ex,ny=y+ey;
          if(open(nx,ny)&&!m[ny*w+nx]){lit=true;break;}
        }
        if(!lit){m[y*w+x]=a.kind;walls.push(y*w+x);}
      }
    }
    darkAreaAdd(a,walls,w);
  }
}

/* VERZERRTE MOEBEL IN DUNKLEN RAEUMEN */
// Etwa jeder fuenfte dunkle Raum birgt einen Moebelhaufen: 'A' aufgetuermt (gestapelt, umgekippt) oder 'B' verzogen
// (ueberlanges Sofa, schiefer Tisch, versunkene Stuehle, geneigtes Regal). Wie die Dunkelheit folgt er allein aus
// MAP0 und worldSeed. Die Moebel belegen die Felder am weitesten von der Tuer; der Rest des Raums bleibt von der
// Tuer aus erreichbar, das Feld hinter der Tuer und seine Nachbarn bleiben frei.
let level0Furniture=[],level0FurnSolid=new Uint8Array(0);
// Hier erscheint der Smiler (characters.js); dort steht nie ein Moebelhaufen.
const SMILER_DARK_SPOTS=[{x:31.5,y:17.5},{x:35.5,y:18.5},{x:48.5,y:27.5},{x:14.5,y:30.5}];
function level0FurnitureAt(tx,ty){
  level0DarkMap();
  const h=MAP0.length,w=h?MAP0[0].length:0;
  return tx>=0&&ty>=0&&tx<w&&ty<h&&level0FurnSolid[ty*w+tx]===1;
}
// Der Eingangssektor bleibt frei von Moebelhaufen und dunklen Raeumen.
function level0StartArea(x,y){return x<22&&y<15;}
// Mischt arr an Ort und Stelle (Fisher-Yates) mit dem Zufallsgenerator rng.
function shuffleRng(arr,rng){
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(rng()*(i+1)),t=arr[i];arr[i]=arr[j];arr[j]=t;}
  return arr;
}
function buildLevel0Furniture(rows,w,h,areas){
  const solid=new Uint8Array(w*h),list=[];
  level0Furniture=list;level0FurnSolid=solid;
  const isWall=(x,y)=>x<0||y<0||x>=w||y>=h||rows[y][x]==='#';
  for(const a of areas){
    if(a.kind!==2||!a.door)continue;
    // Schluessel mit der Breite der ersten Karte: er bleibt beim Erweitern gleich, die Moebel auch.
    const rng=createRng((worldSeed^Math.imul(0x5bd1e995,a.door.y*W0_START+a.door.x+1))>>>0);
    if(rng()>=0.2)continue;
    const style=rng()<0.5?'A':'B';
    const floor=a.tiles.filter(i=>{const x=i%w,y=(i-x)/w;return rows[y][x]==='.';});
    const inRoom=new Set(floor),dist=new Map([[a.entry,0]]),q=[a.entry];
    for(let k=0;k<q.length;k++){
      const cx=q[k]%w,cy=(q[k]-cx)/w;
      for(const [ex,ey] of DIRS4){
        const ni=(cy+ey)*w+cx+ex;
        if(inRoom.has(ni)&&!dist.has(ni)){dist.set(ni,dist.get(q[k])+1);q.push(ni);}
      }
    }
    const order=floor.filter(i=>dist.get(i)>1).map(i=>[i,dist.get(i)+rng()*0.9]).sort((p,r)=>r[1]-p[1]).map(p=>p[0]);
    const want=clamp(Math.round(floor.length*0.4),3,8),used=new Set();
    const allReachable=()=>{const seen=new Set([a.entry]),s=[a.entry];
      for(let k=0;k<s.length;k++){
        const cx=s[k]%w,cy=(s[k]-cx)/w;
        for(const [ex,ey] of DIRS4){
          const ni=(cy+ey)*w+cx+ex;
          if(inRoom.has(ni)&&!used.has(ni)&&!seen.has(ni)){seen.add(ni);s.push(ni);}
        }
      }
      return seen.size===floor.length-used.size;};
    for(const i of order){if(used.size>=want)break;used.add(i);if(!allReachable())used.delete(i);}
    furnishLevel0Tiles(list,solid,[...used].sort((p,r)=>p-r).map(i=>({x:i%w,y:(i-i%w)/w})),used,style,rng,w,isWall,false);
  }
  // Offene Flaechen: selten ein Haufen mitten in einer Halle. Jedes belegte Feld hat ringsum (auch diagonal) freien
  // Boden, also bleibt um den Haufen ein Gang, und kein Weg wird versperrt. Grundkarte 1 bis 2 Haufen, jeder angebaute
  // Sektor mit halber Chance einer. Fallgruben, Smiler-Plaetze und Wegpunkte von Markus und Leon bleiben frei.
  const keep=new Set();
  const keepAt=(x,y)=>{
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)keep.add((Math.floor(y)+dy)*w+Math.floor(x)+dx);
  };
  for(const p of pitfalls)keepAt(p.x,p.y);
  for(const s of SMILER_DARK_SPOTS)keepAt(s.x,s.y);
  for(const e of [markus,...people.filter(p=>p.id==='leon')])for(const wp of e.waypoints||[])keepAt(wp.x,wp.y);
  const free=(x,y)=>x>=1&&y>=1&&x<w-1&&y<h-1&&rows[y][x]==='.'&&darkMap[y*w+x]!==2&&!solid[y*w+x]&&!keep.has(y*w+x);
  const interior=(x,y)=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(!free(x+dx,y+dy))return false;return true;};
  const centers=[];
  for(let k=0;k<=level0Expansions;k++){
    const xa=k?W0_START+SECTOR_W*(k-1):1,xb=Math.min(w-1,W0_START+SECTOR_W*k-1);
    const rng=createRng((worldSeed^Math.imul(0x27d4eb2d,k+1))>>>0);
    let count=k===0?1+(rng()<0.5?1:0):(rng()<0.5?1:0);
    const cand=[];
    for(let y=2;y<h-2;y++)for(let x=xa+2;x<xb-2;x++)if(!level0StartArea(x,y)&&interior(x,y))cand.push({x,y});
    shuffleRng(cand,rng);
    for(const c of cand){
      if(count<=0)break;
      if(!interior(c.x,c.y)||centers.some(o=>Math.abs(o.x-c.x)+Math.abs(o.y-c.y)<12))continue;
      const tiles=[c],used=new Set([c.y*w+c.x]),size=2+Math.floor(rng()*3);
      for(let g=0;g<12&&tiles.length<size;g++){
        const b=tiles[Math.floor(rng()*tiles.length)],[dx,dy]=DIRS4[Math.floor(rng()*4)],nx=b.x+dx,ny=b.y+dy;
        if(!used.has(ny*w+nx)&&interior(nx,ny)){used.add(ny*w+nx);tiles.push({x:nx,y:ny});}
      }
      centers.push(c);count--;
      furnishLevel0Tiles(list,solid,tiles.sort((p,q)=>p.y-q.y||p.x-q.x),used,rng()<0.5?'A':'B',rng,w,isWall,true);
    }
  }
  list.sort((p,q)=>p.y-q.y||p.x-q.x);
}
// Moebel fuer die belegten Felder eines Haufens. open: mitten in einer Halle, das lange Sofa braucht dann keine Wand.
function furnishLevel0Tiles(list,solid,tiles,used,style,rng,w,isWall,open){
  const r=(lo,hi)=>lo+rng()*(hi-lo),pick=arr=>arr[Math.floor(rng()*arr.length)];
  const piece=(t,kind,extra)=>({style,x:t.x,y:t.y,kind,rot:0,ox:r(-5,5),oy:r(-5,5),...extra});
  const rest=[];
  if(style==='B'){
  // Laengste gerade Reihe belegter Felder an einer Wand (in offenen Hallen auch frei stehend)
  // traegt das ueberlange Sofa.
    let best=null;
    for(const t of tiles)for(const [dx,dy,dir] of [[1,0,'h'],[0,1,'v']]){
      const run=[t];
      while(used.has((run[run.length-1].y+dy)*w+run[run.length-1].x+dx))
        run.push({x:run[run.length-1].x+dx,y:run[run.length-1].y+dy});
      const wallSide=dir==='h'?
        (run.every(p=>isWall(p.x,p.y-1))?-1:(run.every(p=>isWall(p.x,p.y+1))?1:0)):
        (run.every(p=>isWall(p.x-1,p.y))?-1:(run.every(p=>isWall(p.x+1,p.y))?1:0));
      if(run.length>=2&&(wallSide||open)&&(!best||run.length>best.run.length))best={run,dir,wallSide};
    }
    if(best){
      const t0=best.run[0];
      list.push({
        style,x:t0.x,y:t0.y,kind:'sofaLong',
        len:best.run.length,dir:best.dir,side:best.wallSide,rot:0,ox:0,oy:0
      });
    }
    for(const t of tiles)if(!best||!best.run.some(p=>p.x===t.x&&p.y===t.y))rest.push(t);
    for(const t of rest){
      const wall=isWall(t.x-1,t.y)?-1:(isWall(t.x+1,t.y)?1:0);
      const kind=wall&&rng()<0.45?'shelfLean':pick(['tableSkew','chairSunk','chairSunk']);
      list.push(piece(t,kind,{rot:r(-0.6,0.6),skew:pick([-0.35,0.35]),wall,depth:Math.round(r(15,19))/20}));
    }
  }else{
  // Aufgetuermt: jedes Stueck rueckt Richtung Haufenmitte, damit sich die Moebel ueberlappen.
    const mx=tiles.reduce((s,t)=>s+t.x,0)/tiles.length,my=tiles.reduce((s,t)=>s+t.y,0)/tiles.length;
    for(const t of tiles){
      const kind=pick(['table','table','chairUp','officeUp','cabinetSide','lampDown','chair']);
      const p=piece(t,kind,{rot:kind==='cabinetSide'?r(1.2,1.8):r(-0.7,0.7)});
      p.ox+=clamp((mx-t.x)*tile*0.4,-14,14);p.oy+=clamp((my-t.y)*tile*0.4,-14,14);
      if(kind==='table'||rng()<0.5){
        p.top=pick(['chair','chair','officeUp','chairUp']);
        p.topRot=r(-0.9,0.9);p.tox=r(-7,7);p.toy=r(-7,7);
      }
      list.push(p);
    }
  }
  for(const t of tiles)solid[t.y*w+t.x]=1;
}

/* TUEREN ZU DUNKLEN RAEUMEN IN LEVEL 0 */
// Tueren zu dunklen Raeumen ('D' in MAP0): zu, bis jemand sie mit E oeffnet oder eine Figur hindurchgeht.
// Zustand je Tuer {x,y,name,open,t,autoOpen,idle,pIn,pSide,slamIn}, angelegt erst beim ersten Oeffnen;
// fehlt er, ist die Tuer zu.
// pIn/pSide: Jonas steht im Rahmen, und von welcher Seite er kam; slamIn: Sekunden bis zum Zuknallen hinter ihm.
let level0DoorStates={};
const LEVEL0_DOOR_CLOSED={open:false,t:0};
function level0DoorState(tx,ty){return level0DoorStates[tx+','+ty]||LEVEL0_DOOR_CLOSED;}
function level0DoorFor(tx,ty){
  const k=tx+','+ty;
  return level0DoorStates[k]||(level0DoorStates[k]={
    x:tx,y:ty,name:'T\u00fcr',l0:true,open:false,t:0,autoOpen:false,idle:0,pIn:false,pSide:0,slamIn:0
  });
}
// Durch eine Tuer kommt man, sobald sie weit genug offen ist.
function doorPassable(d){return d.open&&d.t>.4;}
function level0DoorPassable(tx,ty){return doorPassable(level0DoorState(tx,ty));}
// Welche Level-0-Tueren gerade die Sicht freigeben: Teil des Schluessels von updateFov, damit der Blick
// sich auch dann erneuert, wenn eine Tuer vor dem stehenden Jonas auf- oder zugeht.
function openDoorSig(){
  if(worldZone!=='level0')return '';
  let s='';
  for(const k in level0DoorStates){if(doorPassable(level0DoorStates[k]))s+=k+';';}
  return s;
}
let level0DoorList=[],level0DoorRows=null;
function level0DoorTiles(){
  if(level0DoorRows!==MAP0){
    level0DoorRows=MAP0;level0DoorList=[];
    MAP0.forEach((row,y)=>{
      for(let x=row.indexOf('D');x>=0;x=row.indexOf('D',x+1))level0DoorList.push({x,y});
    });
  }
  return level0DoorList;
}
function blocksSight(g,x,y){const ch=g.rows[y][x];return ch==='#'||(ch==='D'&&!level0DoorPassable(x,y));}

/* LEVEL-0-GENERIERUNG (72x46) MIT UEBERGANG ZU LEVEL 37 ('P') */
let MAP0=[];
const poolPortal={x:54,y:34},funPortal={x:66,y:6};
const MAP0_BASE=[
  "#########..#########",
  "#..................#",
  "#..####....####....#",
  "#..#..#....#..#....#",
  "#..#..#....#..#....#",
  "#..####....####....#",
  "#..................#",
  "#....###......###..#",
  "#....#........#....#",
  "#....#........#....#",
  "#....####..####....#",
  "#..................#",
  "####################"
];
function buildLevel0Map(seed){
  const rng=createRng(seed);
  const rows=Array.from({length:H0},(_,y)=>y<13?MAP0_BASE[y]+'#'.repeat(W0-20):'#'.repeat(W0));
  const set=(x,y,ch)=>{if(y>0&&y<H0-1&&x>0&&x<W0-1)rows[y]=rows[y].slice(0,x)+ch+rows[y].slice(x+1)};
  const fillRect=(x0,y0,x1,y1,ch)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)set(x,y,ch)};
  const carveCorridor=(x0,y0,x1,y1,w=1)=>carveL(x0,y0,x1,y1,w,(x,y)=>set(x,y,'.'));

  set(19,1,'.');set(19,6,'.');set(19,11,'.');
  set(9,12,'.');set(10,12,'.');

  const hubs=[
    {x:19,y:6},{x:28,y:4},{x:37,y:8},{x:46,y:5},{x:56,y:9},{x:64,y:14},
    {x:25,y:15},{x:35,y:18},{x:47,y:16},{x:56,y:21},{x:16,y:22},{x:9,y:19},
    {x:12,y:30},{x:24,y:29},{x:36,y:32},{x:48,y:29},{x:58,y:34},{x:32,y:40},{x:49,y:40}
  ];
  carveCorridor(9,12,9,19,1);
  carveCorridor(9,19,16,22,1);
  carveCorridor(9,30,12,30,1);
  carveCorridor(19,6,28,4,1);
  for(let i=0;i<hubs.length-1;i++){
    carveCorridor(hubs[i].x,hubs[i].y,hubs[i+1].x,hubs[i+1].y,1);
    if(rng()<0.65){
      const j=(i+3)%hubs.length;
      carveCorridor(hubs[i].x,hubs[i].y,hubs[j].x,hubs[j].y,1);
    }
  }

  const namedRooms=[
    {x0:21,y0:2,x1:25,y1:4},
    {x0:29,y0:7,x1:35,y1:11},
    {x0:40,y0:13,x1:46,y1:18},
    {x0:50,y0:14,x1:55,y1:18},
    {x0:4,y0:28,x1:9,y1:33},
    {x0:21,y0:27,x1:27,y1:31},
    {x0:41,y0:27,x1:47,y1:32},
    {x0:51,y0:21,x1:56,y1:25}
  ];
  for(const rm of namedRooms){
    fillRect(rm.x0,rm.y0,rm.x1,rm.y1,'.');
    set(Math.floor((rm.x0+rm.x1)/2),rm.y0-1,'.');
    set(Math.floor((rm.x0+rm.x1)/2),rm.y1+1,'.');
    set(rm.x0-1,Math.floor((rm.y0+rm.y1)/2),'.');
  }

  for(let i=0;i<24;i++){
    const rx=20+Math.floor(rng()*46);
    const ry=2+Math.floor(rng()*38);
    const rw=2+Math.floor(rng()*4);
    const rh=2+Math.floor(rng()*3);
    fillRect(rx,ry,rx+rw,ry+rh,'.');
    carveCorridor(rx,ry,hubs[i%hubs.length].x,hubs[i%hubs.length].y,1);
    if(rng()<0.4){
      const deadLen=3+Math.floor(rng()*3);
      fillRect(rx+rw,ry+1,Math.min(W0-2,rx+rw+deadLen),ry+1,'.');
    }
  }

  for(let y=14;y<H0-4;y+=4){
    for(let x=22;x<W0-5;x+=4){
      if(rows[y][x]==='.'&&rng()<0.18){
        const openN=(rows[y-1][x]==='.'?1:0)+(rows[y+1][x]==='.'?1:0)+(rows[y][x-1]==='.'?1:0)+(rows[y][x+1]==='.'?1:0);
        if(openN===4)set(x,y,'#');
      }
    }
  }

  // Halle unten rechts; der Ausgang ('R') zur Basis liegt im Eingangssektor.
  fillRect(61,38,67,42,'.');
  carveCorridor(58,34,63,38,1);
  set(9,8,'R');

  // Ungewoehnlicher Uebergang ('P') zu Level 37 (Poolrooms) im suedlichen Labyrinth
  fillRect(51,32,57,36,'.');
  carveCorridor(48,29,51,34,1);
  set(poolPortal.x,poolPortal.y,'P');
  // Seitenkorridor zum Uebergang nach Level Fun
  carveCorridor(64,14,66,6,1);
  set(funPortal.x,funPortal.y,'F');

  pitfalls=[];
  const pitClusters=[
    [[31,18],[32,18],[31,19],[33,18]],
    [[48,27],[49,27],[48,28]],
    [[15,28],[16,28],[15,29]],
    [[35,35],[36,35],[36,36]]
  ];
  for(const grp of pitClusters){
    if(rng()<0.85||pitfalls.length<3){
      for(const [px,py] of grp){
        if(rows[py][px]==='.')pitfalls.push({x:px,y:py});
      }
    }
  }

  return sealLevel0(placeDarkRooms(rows,level0SectorRoomRng(0,seed),1,W0-1,DARK_ROOMS_BASE));
}
// Dunkle Raeume in festen Fels zwischen xa und xb setzen: Innenraum samt Wandring ist bisher ganz Fels, die Tuer
// sitzt in einer Seite des Rings (nicht an der Ecke) und fuehrt auf einen Gang. Raeume liegen mindestens 10 Felder
// auseinander. Aendert nur Fels, Wege bleiben also erhalten.
function placeDarkRooms(rows,rng,xa,xb,count){
  const h=rows.length,w=rows[0].length,r=rows.map(s=>s.split(''));
  const rock=(x0,y0,x1,y1)=>{
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(y<1||x<1||y>=h-1||x>=w-1||r[y][x]!=='#')return false;
    return true;
  };
  const doorsOf=(x0,y0,rw,rh)=>{
    const d=[],at=(dx,dy,ox,oy)=>{const x=dx+ox,y=dy+oy;if(x>0&&y>0&&x<w-1&&y<h-1&&r[y][x]==='.')d.push([dx,dy]);};
    for(let x=x0+1;x<x0+rw-1;x++){at(x,y0-1,0,-1);at(x,y0+rh,0,1);}
    for(let y=y0+1;y<y0+rh-1;y++){at(x0-1,y,-1,0);at(x0+rw,y,1,0);}
    return d;
  };
  // Alle passenden Stellen sammeln, dann in Zufallsreihenfolge besetzen, mit Abstand zwischen den Raeumen.
  const cand=[];
  for(let rh=3;rh<=5;rh++)for(let rw=4;rw<=6;rw++)for(let y0=2;y0+rh<h-1;y0++)for(
    let x0=Math.max(2,xa);x0+rw<=Math.min(w-2,xb);x0++
  ){
    if(level0StartArea(x0,y0))continue;
    if(rock(x0-1,y0-1,x0+rw,y0+rh)&&doorsOf(x0,y0,rw,rh).length)cand.push([x0,y0,rw,rh]);
  }
  shuffleRng(cand,rng);
  const placed=[];
  for(const [x0,y0,rw,rh] of cand){
    if(placed.length>=count)break;
    const cx=x0+rw/2,cy=y0+rh/2;
    if(placed.some(p=>Math.abs(p[0]-cx)+Math.abs(p[1]-cy)<10))continue;
    if(!rock(x0-1,y0-1,x0+rw,y0+rh))continue;
    const doors=doorsOf(x0,y0,rw,rh);
    if(!doors.length)continue;
    const [dx,dy]=doors[Math.floor(rng()*doors.length)];
    for(let y=y0;y<y0+rh;y++)for(let x=x0;x<x0+rw;x++)r[y][x]='.';
    r[dy][dx]='D';placed.push([cx,cy]);
  }
  return r.map(a=>a.join(''));
}
function level0SectorRoomRng(k,seed=worldSeed){return createRng((seed^Math.imul(0x2545f491,k+1))>>>0);}
// Abgeschlossene Bodenflaechen ohne Zugang (das Innere hohler Pfeiler) werden Wand: nur die groesste
// zusammenhaengende Flaeche bleibt begehbar.
function sealLevel0(rows){
  const h=rows.length,w=rows[0].length,comp=new Int32Array(w*h).fill(-1),sizes=[];
  for(let i=0;i<w*h;i++){
    if(comp[i]>=0||rows[(i/w)|0][i%w]==='#')continue;
    const id=sizes.length,st=[i];comp[i]=id;let n=0;
    while(st.length){
      const j=st.pop(),x=j%w,y=(j/w)|0;n++;
      for(const [dx,dy] of DIRS4){
        const a=x+dx,b=y+dy,k=b*w+a;
        if(a<0||b<0||a>=w||b>=h||comp[k]>=0||rows[b][a]==='#')continue;
        comp[k]=id;st.push(k);
      }
    }
    sizes.push(n);
  }
  if(sizes.length<2)return rows;
  let main=0;for(let k=1;k<sizes.length;k++)if(sizes[k]>sizes[main])main=k;
  return rows.map((r,y)=>{let s='';for(let x=0;x<w;x++){const c=comp[y*w+x];s+=c>=0&&c!==main?'#':r[x];}return s;});
}
MAP0=buildLevel0Map(worldSeed);
const level0Zones=[
  {name:"LEVEL 0 \u00b7 EINGANGSSEKTOR",x0:1,y0:1,x1:19,y1:12,tone:"#c8be82",carpet:"#b2a662"},
  {name:"LEVEL 0 \u00b7 NORD-LABYRINTH",x0:20,y0:1,x1:69,y1:12,tone:"#cfc484",carpet:"#b8aa64"},
  {name:"LEVEL 0 \u00b7 ZENTRAL-SEKTOR",x0:20,y0:13,x1:58,y1:25,tone:"#c2b674",carpet:"#a89b55"},
  {name:"LEVEL 0 \u00b7 TIEFE KORRIDORE",x0:1,y0:26,x1:46,y1:44,tone:"#b8ab68",carpet:"#9e904d"},
  {name:"LEVEL 0 \u00b7 SCHLEUSEN-SEKTOR",x0:47,y0:26,x1:70,y1:44,tone:"#c7bc7c",carpet:"#aeb065"}
];

/* LEVEL 37 -- POOLROOMS (56x36) MIT TUERKISFARBENEM WASSER, TIEFE & TREPPEN */
let MAP_POOL=[];
let poolDepth=[]; // 0 = Trockene Fliesen/Deck, 1 = Flaches Wasser, 2 = Tiefes Wasser
const poolExit={x:4,y:5};
// Mauerring von Outpost Beta, dem trockenen M.E.G.-Aussenposten im Nordosten.
const OUTPOST_BETA={x0:45,y0:4,x1:51,y1:9};
function buildPoolroomsMap(seed,shift=0){
  const rng=createRng((seed+shift*977)>>>0);
  const rows=Array.from({length:HP},()=>'#'.repeat(WP));
  const depth=Array.from({length:HP},()=>new Uint8Array(WP));
  const set=(x,y,ch,d=0)=>{
    if(y>0&&y<HP-1&&x>0&&x<WP-1){
      rows[y]=rows[y].slice(0,x)+ch+rows[y].slice(x+1);
      depth[y][x]=ch==='.'?d:0;
    }
  };
  const fillArea=(x0,y0,x1,y1,d=1)=>{
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)set(x,y,'.',d);
  };
  const carveTilePath=(x0,y0,x1,y1,w=1,d=1)=>carveL(x0,y0,x1,y1,w,(x,y)=>set(x,y,'.',d));

  // Eingangs-Deck mit Rueckweg nach Level 0 ('L')
  fillArea(2,3,8,8,0);
  set(poolExit.x,poolExit.y,'L',0);

  // Grosse offene Schwimmhallen, Becken mit flachem/tiefem Wasser & geflieste Korridore
  const pools=[
    {x0:11,y0:3,x1:23,y1:11,d:2},
    {x0:27,y0:4,x1:40,y1:12,d:1},
    {x0:43,y0:14,x1:52,y1:23,d:2},
    {x0:24,y0:16,x1:38,y1:25,d:2},
    {x0:9,y0:18,x1:19,y1:27,d:1},
    {x0:14,y0:29,x1:32,y1:33,d:2},
    {x0:36,y0:28,x1:49,y1:33,d:1}
  ];
  for(const p of pools){
    // Trockener Fliesenrand um jedes Becken (Stufe 0), innen flaches/tiefes Wasser
    fillArea(p.x0-1,p.y0-1,p.x1+1,p.y1+1,0);
    fillArea(p.x0,p.y0,p.x1,p.y1,p.d);
    if(p.d===2){
      // Flacherer Randbereich in grossen Becken
      for(let x=p.x0;x<=p.x1;x++){set(x,p.y0,'.',1);set(x,p.y1,'.',1);}
      for(let y=p.y0;y<=p.y1;y++){set(p.x0,y,'.',1);set(p.x1,y,'.',1);}
    }
    // Trennwaende / Pfeiler mit Durchgaengen
    if(rng()<0.65){
      const midX=Math.floor((p.x0+p.x1)/2);
      for(let y=p.y0+1;y<p.y1;y++)set(midX,y,'#',0);
      set(midX,Math.floor((p.y0+p.y1)/2),'.',1);
    }
  }

  // Lange geflieste Korridore & verwinkelte Verbindungen
  carveTilePath(8,5,11,6,1,0);
  carveTilePath(23,7,27,7,1,0);
  carveTilePath(17,11,17,18,1,1);
  carveTilePath(33,12,33,16,1,0);
  carveTilePath(40,9,46,14,1,0);
  carveTilePath(19,22,24,22,1,1);
  carveTilePath(14,27,14,29,1,0);
  carveTilePath(32,31,36,31,1,0);

  // Treppen-Plattformen ('S') zwischen Bereichen
  const stairs=[[10,6],[25,7],[31,15],[15,28],[34,31]];
  stairs.forEach(([sx,sy])=>{if(rows[sy]&&rows[sy][sx]==='.')set(sx,sy,'S',0);});

  // Kleiner Nebenraum oben rechts
  fillArea(44,4,51,9,0);
  carveTilePath(40,6,44,6,0,0);
  // OUTPOST BETA: befestigter, trockener M.E.G.-Aussenposten im Nordosten.
  const o=OUTPOST_BETA;
  for(let x=o.x0;x<=o.x1;x++){set(x,o.y0,'#',0);set(x,o.y1,'#',0);}
  for(let y=o.y0;y<=o.y1;y++){set(o.x0,y,'#',0);set(o.x1,y,'#',0);}
  fillArea(o.x0+1,o.y0+1,o.x1-1,o.y1-1,0);set(45,6,'.',0);set(48,6,'.',0);

  poolDepth=depth;
  return rows;
}
MAP_POOL=buildPoolroomsMap(worldSeed,poolShiftCount);

/* LEVEL FUN (KAPITEL 2) */
// Eigener, kompakter Grundriss.
let MAP_FUN=[];
// Die vier Party-Tische blockieren Spieler und NPCs wie feste Objekte.
const FUN_SOLID_TILES=new Set(['18,5','22,7','21,20','7,23']);
function buildFunMap(){
  const rows=Array.from({length:HF},() => "#".repeat(WF));
  const room=(x1,y1,x2,y2)=>{
    for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++){
      if(x>0&&x<WF-1&&y>0&&y<HF-1)
        rows[y]=rows[y].slice(0,x)+"."+rows[y].slice(x+1);
    }
  };
  room(2,2,9,8);room(8,4,17,7);room(15,2,29,12);
  room(24,11,28,18);room(17,17,33,26);room(5,15,18,19);
  room(2,18,11,26);room(30,5,40,10);
  return rows;
}
MAP_FUN=buildFunMap();

/* ENDLOSE SEKTORGENERATION */
// Neue, begehbare Bereiche werden am Ostrand angefuegt.
function expandLevel0World(){
  const oldW=W0,newW=oldW+SECTOR_W,gy=clamp(Math.floor(player.y),3,H0-4);
  const rng=createRng((worldSeed+0x9e3779b9*(level0Expansions+1))>>>0);
  // Jede Zeile nur einmal in ein Arbeitsarray umwandeln: vermeidet hunderte String-Neuaufbauten pro Sektor.
  const rows=MAP0.map(row=>(row+'#'.repeat(SECTOR_W)).split(''));W0=newW;
  const floor=(x,y)=>{if(y>0&&y<H0-1&&x>0&&x<W0-1)rows[y][x]='.';};
  // Gaenge brechen nur Wand auf; Tueren, Portale und Ausgaenge im alten Teil bleiben.
  const dig=(x,y)=>{if(rows[y]&&rows[y][x]==='#')floor(x,y);};
  carveL(oldW-SECTOR_TRIGGER,gy,oldW+29,gy,0,dig);
  for(let i=0;i<8;i++){
    const rw=4+Math.floor(rng()*5),rh=4+Math.floor(rng()*5),
      rx=oldW+2+Math.floor(rng()*19),ry=2+Math.floor(rng()*(H0-rh-4));
    for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++)floor(x,y);
    carveL(oldW+2,gy,rx+Math.floor(rw/2),ry+Math.floor(rh/2),0,dig);
  }
  MAP0=sealLevel0(placeDarkRooms(
    rows.map(row=>{row[W0-1]='#';return row.join('');}),
    level0SectorRoomRng(level0Expansions+1),oldW+1,newW-1,DARK_ROOMS_SECTOR
  ));
  level0Expansions++;generatedChunks.add('level0-east-'+level0Expansions);miniMapDirty=true;
  msg.textContent='Neuer Level-0-Sektor generiert. Die Erkundung geht weiter.';
  scheduleExpansionSave();
}
function ensureLevel0Expansion(){if(worldZone==='level0'&&player.x>W0-SECTOR_TRIGGER)expandLevel0World();}
function expandPoolroomsWorld(){
  const oldW=WP,newW=oldW+SECTOR_W,gy=clamp(Math.floor(player.y),3,HP-4),
    rng=createRng((worldSeed^0x51ed270b^((poolExpansions+1)*0x45d9f3b))>>>0);
  const rows=MAP_POOL.map(row=>(row+'#'.repeat(SECTOR_W)).split(''));
  poolDepth=poolDepth.map(row=>{const next=new Uint8Array(newW);next.set(row);return next;});WP=newW;
  // Outpost Beta bleibt beim Anbau unangetastet.
  const floor=(x,y,d)=>{
    if(x>=OUTPOST_BETA.x0&&x<=OUTPOST_BETA.x1&&y>=OUTPOST_BETA.y0&&y<=OUTPOST_BETA.y1)return;
    if(y>0&&y<HP-1&&x>0&&x<WP-1){rows[y][x]='.';poolDepth[y][x]=d;}
  };
  const dry=(x,y)=>floor(x,y,0);
  carveL(oldW-SECTOR_TRIGGER,gy,oldW+29,gy,0,dry);
  for(let i=0;i<7;i++){
    const rw=5+Math.floor(rng()*5),rh=5+Math.floor(rng()*5),
      rx=oldW+2+Math.floor(rng()*17),ry=2+Math.floor(rng()*(HP-rh-4));
    for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++)dry(x,y);
    const depth=1+Math.floor(rng()*2);
    for(let y=ry+1;y<ry+rh-1;y++)for(let x=rx+1;x<rx+rw-1;x++)floor(x,y,depth);
    carveL(oldW+2,gy,rx+Math.floor(rw/2),ry+Math.floor(rh/2),0,dry);
  }
  MAP_POOL=rows.map(row=>{row[WP-1]='#';return row.join('');});
  poolExpansions++;generatedChunks.add('pool-east-'+poolExpansions);miniMapDirty=true;
  msg.textContent='Neuer Poolrooms-Abschnitt generiert. Die Becken setzen sich endlos fort.';
  scheduleExpansionSave();
}
// Auf Hoehe von Outpost Beta wuerde der Verbindungsgang durch den Aussenposten fuehren.
function ensurePoolroomsExpansion(){
  if(worldZone==='poolrooms'&&player.x>WP-SECTOR_TRIGGER&&!(player.x<53&&player.y>=3&&player.y<11))expandPoolroomsWorld();
}
function expandFunWorld(){
  const oldW=WF,newW=oldW+SECTOR_W,gy=clamp(Math.floor(player.y),3,HF-4),
    rng=createRng((worldSeed^0x2c1b3c6d^((funExpansions+1)*0x27d4eb2d))>>>0);
  const rows=MAP_FUN.map(row=>(row+'#'.repeat(SECTOR_W)).split(''));WF=newW;
  const floor=(x,y)=>{if(y>0&&y<HF-1&&x>0&&x<WF-1)rows[y][x]='.';};
  carveL(oldW-SECTOR_TRIGGER,gy,newW-2,gy,0,floor);
  for(let i=0;i<8;i++){
    const rw=4+Math.floor(rng()*6),rh=4+Math.floor(rng()*6),
      rx=oldW+2+Math.floor(rng()*18),ry=2+Math.floor(rng()*(HF-rh-4));
    for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++)floor(x,y);
    carveL(oldW+2,gy,rx+Math.floor(rw/2),ry+Math.floor(rh/2),0,floor);
  }
  MAP_FUN=rows.map(row=>{row[WF-1]='#';return row.join('');});
  funExpansions++;generatedChunks.add('fun-east-'+funExpansions);miniMapDirty=true;
  msg.textContent='Ein neuer Party-Sektor von Level Fun wurde generiert.';
  scheduleExpansionSave();
}
function ensureFunExpansion(){if(worldZone==='fun'&&player.x>WF-SECTOR_TRIGGER)expandFunWorld();}
// Startgroesse aller Karten, ohne Anbauten und Marker
function resetMapSizes(){
  W0=W0_START;H0=46;WP=56;HP=36;WF=44;HF=30;
  level0Expansions=0;poolExpansions=0;funExpansions=0;mapMarkers=[];mapOpen=false;MAP_FUN=buildFunMap();
}

/* M.E.G.-BASIS (58x25) */
// Ringkorridor (Nord, Sued, West, Ost) und drei Raumbaender.
// Jeder Raum hat genau eine Tuer; nur die Bibliothek hat einen offenen Eingang.
const MAP_V=5;                 // Kartenversion im Spielstand
const SPAWN={x:4.5,y:7.5};     // Standard-Startpunkt (Flur vor dem Quartier)
const FLOORS=Array.from({length:H},()=>Array(W).fill('corr'));
const rooms=[];
const DOOR_DEFS=[];
const map=(()=>{
  const g=Array.from({length:H},()=>Array(W).fill('#'));
  const carve=(x0,y0,x1,y1,fl)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){g[y][x]='.';if(fl)FLOORS[y][x]=fl}};
  carve(1,7,46,8);carve(1,7,2,16);carve(45,7,46,16);carve(1,15,46,16);   // Ringkorridor
  carve(46,15,52,15);carve(52,15,52,16);
  const R=(id,name,x0,x1,y0,y1,dx,side,fl,col,dname)=>{
    carve(x0,y0,x1,y1,fl);
    rooms.push({id,name,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,color:col,label:1});
    DOOR_DEFS.push({id,name:dname,x:dx,y:side==='S'?y1+1:y0-1,orient:'h',sw:side==='S'?-1:1,open:false,t:0});
  };
  // Nordband (Tueren unten, oeffnen zum Hauptkorridor)
  R('quartier','Quartier Jonas & Leon',1,7,1,5,4,'S','wood','#b5aa83','Quartier-T\u00fcr');
  R('schleuse','Nordtor-Schleuse',9,12,1,5,10,'S','metal','#8b9da1','Level-0-Rolltor');
  DOOR_DEFS[DOOR_DEFS.length-1].kind='level0Gate';
  R('aufenthalt','Aufenthaltsraum',14,20,1,5,17,'S','carpet','#b59a75','Aufenthaltsraum-T\u00fcr');
  R('leitstelle','Leitstelle',22,27,1,5,24,'S','carpet','#879b82','Leitstellen-T\u00fcr');
  R('miller','Miller-B\u00fcro',29,33,1,5,31,'S','carpet','#8fa37a','Miller-B\u00fcro-T\u00fcr');
  R('kantine','Kantine',35,41,1,5,38,'S','check','#c2a77a','Kantinen-T\u00fcr');
  R('lager','Lager',43,46,1,5,44,'S','conc','#9aa08a','Lager-T\u00fcr');
  // Mittelband (Tueren oben)
  R('funkraum','Funkraum',4,9,10,13,6,'N','metal','#8b9da1','Funkraum-T\u00fcr');
  R('labor','Labor',11,16,10,13,13,'N','tile','#9c8ca4','Labor-T\u00fcr');
  R('hayes','Hayes-B\u00fcro',18,22,10,13,20,'N','carpet','#9a8ca4','Hayes-B\u00fcro-T\u00fcr');
  R('werkstatt','Werkstatt',24,30,10,13,27,'N','conc','#b0a08a','Werkstatt-T\u00fcr');
  R('medizin','Medizinstation',32,37,10,13,34,'N','tile','#a9c4b8','Medizinstations-T\u00fcr');
  R('sanitaer','Umkleide & Sanit\u00e4r',39,43,10,13,41,'N','tile','#9fb5c4','Umkleide-T\u00fcr');
  // Suedband (Tueren oben, oeffnen zum Suedkorridor)
  R('wq_a','Wohnquartier A',1,5,18,23,3,'N','wood','#a8b09a','Wohnquartier-A-T\u00fcr');
  R('wq_b','Wohnquartier B',7,11,18,23,9,'N','wood','#a8b09a','Wohnquartier-B-T\u00fcr');
  R('wq_c','Wohnquartier C',13,17,18,23,15,'N','wood','#a8b09a','Wohnquartier-C-T\u00fcr');
  R('wq_g','Gemeinschaftsraum',19,24,18,23,21,'N','carpet','#b5a88a','Gemeinschaftsraum-T\u00fcr');
  R('ausruestung','Ausr\u00fcstungskammer',26,30,18,23,28,'N','conc','#a2a8b0','Ausr\u00fcstungskammer-T\u00fcr');
  R('training','Trainingshalle',32,46,18,23,38,'N','conc','#b89a8a','Trainingshallen-T\u00fcr');
  R('garage','Fahrzeuggarage',49,56,18,23,52,'N','conc','#87959a','Garagen-Rolltor');
  DOOR_DEFS[DOOR_DEFS.length-1].kind='rolltor';
  // Doppelt breites Rolltor (Felder 52 und 53), davor ein zwei Felder breiter Zugang bis in den Korridor.
  DOOR_DEFS[DOOR_DEFS.length-1].w=2;g[15][53]='.';g[16][53]='.';
  // Bibliothek im Ostfluegel, direkt ueber der Fahrzeuggarage.
  R('bibliothek','Bibliothek',48,56,9,14,52,'S','wood','#a58b68','Bibliotheks-T\u00fcr');
  // Drei Felder breiter, offener Eingang zum Hauptkorridor statt einer normalen Zimmertuer.
  DOOR_DEFS.pop();
  for(let ly=9;ly<=14;ly++)for(let lx=48;lx<=56;lx++)FLOORS[ly][lx]='library_red';
  g[0][9]='.';g[0][10]='.';FLOORS[0][9]='metal';FLOORS[0][10]='metal';   // Nordtor
  return g.map(r=>r.join(''));
})();
const doors=DOOR_DEFS;
const DOOR_MS=380;

/* MOEBEL DER BASIS */
// Solide Moebel sperren ihre Felder fuer Spieler UND NPCs (PROP_GRID: 1 = Moebel, 2 = Pflanze).
// buildProps() verwirft Moebel, die Waende/Tueren/Tuervorraeume belegen oder Wege abschneiden.
const PROP_GRID=Array.from({length:H},()=>new Uint8Array(W));
const P=(kind,x,y,w,h,o={})=>({
  kind,tx:x,ty:y,tw:w,th:h,x:x+w/2,y:y+h/2,w:w-.08,h:h-.08,
  solid:!['rug','mat','chair','gamingchair','clutter'].includes(kind),...o
});
const RAW_BASE_PROPS=[
// Korridor-Deko
  P('plant',1,7,1,1),P('plant',46,7,1,1),P('plant',1,16,1,1),P('plant',46,16,1,1),P('plant',24,15,1,1),
  P('bench',20,7,2,1,{back:'n'}),P('bench',33,7,2,1,{back:'n'}),
  P('bench',10,15,2,1,{back:'n'}),P('bench',30,15,2,1,{back:'n'}),
  P('watercooler',1,8,1,1,{name:'Wasserspender',act:'cooler'}),
  P('vending',40,7,1,1,{name:'Wasserautomat',act:'bottle_machine'}),
  P('trashbin',12,15,1,1,{name:'M\u00fclleimer',store:'muell_c4'}),
  P('trashbin',41,7,1,1,{name:'M\u00fclleimer',store:'muell_kantine'}),
  // Quartier Jonas & Leon
  P('rug',2,3,3,2),P('bed',1,1,2,1,{rest:true,name:'Jonas Bett'}),P('shelf',3,1,1,1,{name:'Nachttisch',act:'nightstand'}),
  P('bed',5,1,2,1,{rest:true,name:'Leon Bett',chest:true}),
  P('locker',4,1,1,1,{name:'Pers\u00f6nlicher Spind',store:'spind_quartier'}),P('plant',7,1,1,1),
  P('radio',1,5,1,1,{name:'Quartier-Radio',act:'radio'}),
  P('desk',1,2,1,1,{name:'Jonas Schreibtisch',act:'desk_jonas'}),P('chair',2,2,1,1),
  P('desk_pc',7,2,1,1,{name:'Leons Schreibtisch mit Gaming-PC',act:'desk_leon'}),
  P('gamingchair',6,3,1,1,{name:'Gaming-Stuhl'}),P('tv',7,3,1,1,{name:'Fernseher',act:'tv_quarters'}),
  P('console',7,4,1,1,{name:'Xbox',act:'xbox'}),
  P('shelf',1,3,1,2,{name:'B\u00fccherregal',act:'shelf_quarters'}),P('sofa',6,5,2,1,{name:'Gaming-Sofa',act:'nap'}),
  // Nordtor-Schleuse
  P('rug',9,2,2,2),P('crate',12,1,1,1,{name:'Kleine Lagerkiste',store:'kiste_schleuse'}),P('crate',12,2,1,1),
  P('locker',9,5,1,1),P('bench',12,4,1,2,{back:'e'}),
  // Aufenthaltsraum
  P('rug',14,2,4,3),P('sofa',14,1,3,1,{rest:true,name:'Aufenthalts-Sofa'}),
  P('sofa',18,1,2,1,{name:'Zweiersofa',act:'nap'}),P('table',15,3,2,1),P('shelf',20,1,1,2),
  P('plant',20,5,1,1),P('plant',14,5,1,1),
  // Leitstelle
  P('desk_pc',22,1,2,1,{name:'Funkkonsole',act:'terminal'}),P('desk_pc',25,1,2,1,{name:'Lagemonitor',act:'terminal'}),
  P('shelf',27,1,1,2),P('table',23,3,3,1,{name:'Lagetisch'}),P('plant',27,5,1,1),P('shelf',22,5,1,1),
  // Miller-Buero
  P('rug',30,2,3,2),P('desk_pc',30,1,2,1,{name:'Miller Schreibtisch',act:'terminal'}),P('chair',31,2,1,1),
  P('shelf',29,1,1,2),P('shelf',33,1,1,2),P('sofa',29,4,2,1,{name:'Besuchersofa',act:'nap'}),
  P('table',33,3,1,1),P('plant',33,5,1,1),
  // Kantine
  P('counter',35,1,3,1,{name:'Essensausgabe',act:'meal'}),
  P('fridge',38,1,1,1,{name:'Vorratslager der Kantine',store:'kantine_vorrat'}),P('counter',39,1,2,1),P('plant',41,1,1,1),
  P('table',36,3,2,1),P('table',39,3,2,1),
  P('bench',36,4,2,1,{style:'cushion',back:'s',solid:false,act:'seat',seat:'up',name:'Sitzbank'}),
  P('bench',39,4,2,1,{style:'cushion',back:'s',solid:false,act:'seat',seat:'up',name:'Sitzbank'}),
  P('chair',35,3,1,1,{act:'seat',seat:'right',name:'Stuhl'}),
  P('chair',41,3,1,1,{act:'seat',seat:'left',name:'Stuhl'}),P('plant',41,5,1,1),
  // Lager
  P('shelf',43,1,1,3,{name:'Gemeinschaftslager',store:'lager_gemein'}),P('shelf',46,1,1,3),P('crate',44,1,1,1),
  P('crate',45,1,1,1),P('crate',45,3,1,1),P('locker',43,5,1,1),P('crate',46,5,1,1),
  // Funkraum
  P('desk_pc',4,10,2,1,{name:'Funkkonsole A',act:'terminal'}),P('desk_pc',7,10,2,1,{name:'Funkkonsole B'}),
  P('shelf',9,10,1,2),P('table',5,12,3,1),
  P('crate',9,13,1,1,{name:'Kleine Lagerkiste',store:'kiste_funk'}),P('locker',4,13,1,1),
  // Labor
  P('table',11,10,2,1,{name:'Labortisch'}),P('desk_pc',14,10,2,1,{name:'Laborrechner',act:'terminal'}),
  P('shelf',16,10,1,2),P('table',12,12,3,1,{name:'Analysetisch'}),P('locker',11,13,1,1),P('fridge',16,13,1,1),
  // Hayes-Buero
  P('rug',19,11,3,2),P('desk_pc',21,10,2,1,{name:'Hayes Schreibtisch',act:'terminal'}),P('chair',21,11,1,1),
  P('shelf',18,10,1,2),P('shelf',18,12,1,2),P('plant',22,13,1,1),P('table',20,13,1,1),
  // Werkstatt
  P('counter',24,10,3,1,{name:'Werkbank 1',act:'workbench'}),P('counter',28,10,3,1,{name:'Werkbank 2'}),
  P('table',25,12,3,1),P('shelf',24,12,1,2,{name:'Materiallager',store:'material_lager'}),
  P('crate',30,12,1,1),P('crate',30,13,1,1),
  // Medizinstation
  P('bed',32,10,2,1,{rest:true,name:'Krankenbett 1'}),P('bed',35,10,2,1,{rest:true,name:'Krankenbett 2',chest:true}),
  P('desk_pc',37,10,1,1,{name:'Medizin-Terminal',act:'terminal'}),P('table',32,12,1,1),
  P('bed',35,12,2,1,{rest:true,name:'OP-Liege',chest:true}),
  P('shelf',37,12,1,2,{name:'Medizinischer Lagerraum',store:'med_lager'}),P('shelf',32,13,2,1),
  // Umkleide & Sanitaer
  P('locker',39,10,2,1),P('locker',42,10,2,1),P('bench',40,12,3,1),P('sink',43,13,1,1,{name:'Waschbecken',act:'tap'}),
  // Wohnquartier A (Sara)
  P('rug',2,20,3,3),P('bed',1,19,2,1,{rest:true,name:'Bett Sara'}),P('shelf',3,19,1,1,{name:'Nachttisch'}),
  P('shelf',1,21,1,3),P('desk_pc',4,21,2,1,{name:'Saras Zeichentisch'}),P('chair',4,22,1,1),
  P('table',2,23,2,1,{name:'Kartentisch'}),P('plant',5,19,1,1),
  // Wohnquartier B (Noah): unaufgeraeumt, ungemachtes Bett, Kram auf dem Boden
  P('rug',8,20,3,2),P('bed',10,19,2,1,{rest:true,name:'Bett Noah',messy:true,chest:true}),P('locker',7,19,1,2),
  P('crate',7,22,1,1),P('crate',7,23,1,1),P('bench',9,22,2,1,{name:'Hantelbank'}),P('plant',11,23,1,1),
  P('clutter',8,20,3,2),P('clutter',9,23,2,1),
  // Wohnquartier C (Lena): gruen, viele Pflanzen, moosgruener Teppich
  P('rug',14,21,2,2,{tone:'moss'}),P('bed',13,19,2,1,{rest:true,name:'Bett Lena',blanket:'#86a36b',chest:true}),
  P('bed',13,21,2,1,{rest:true,name:'Markus Bett',blanket:'#86a36b'}),P('shelf',17,19,1,2),P('plant',13,23,1,1),
  P('plant',16,23,1,1),P('table',16,21,2,1),P('chair',16,22,1,1),P('shelf',17,23,1,1),
  P('plant',17,18,1,1),P('plant',14,23,1,1),P('plant',17,22,1,1),
  // Gemeinschaftsraum
  P('rug',20,22,3,1),P('counter',22,18,3,1,{name:'K\u00fcchenzeile',act:'kitchen'}),P('fridge',24,19,1,1),
  P('shelf',19,18,1,2),P('sofa',20,21,3,1,{rest:true,name:'Gemeinschafts-Sofa'}),
  P('tv',20,23,3,1,{name:'Gemeinschafts-Fernseher',act:'tv_common'}),
  P('table',23,20,2,2,{name:'Gemeinschaftstisch'}),P('plant',19,23,1,1),
  // Ausruestungskammer
  P('shelf',26,19,1,3),P('shelf',30,19,1,3),
  P('locker',26,18,1,1,{name:'Gesicherter Ausr\u00fcstungsspind',store:'ausr_spind'}),P('locker',30,18,1,1),
  P('crate',26,23,1,1),P('crate',30,23,1,1),P('table',28,21,1,1,{name:'Packtisch'}),
  // Trainingshalle
  P('mat',33,19,4,3),P('mat',41,20,4,2),P('bench',41,19,3,1,{name:'Hantelbank',act:'training'}),
  P('bench',32,23,3,1,{back:'s'}),P('bench',43,23,3,1,{back:'s'}),
  P('crate',45,18,1,1),P('crate',46,18,1,1),P('locker',32,18,1,1),
  P('crate',36,21,1,1),P('crate',42,22,1,1),P('shelf',46,20,1,2),
  // Kapitel 2: Fahrzeuggarage mit zwei M.E.G.-Golfkarts
  P('golfcart',49,20,2,1,{name:'M.E.G.-Golfkart 01',act:'inspect_golfcart'}),
  P('golfcart',53,20,2,1,{name:'M.E.G.-Golfkart 02',act:'inspect_golfcart',drivable:true}),
  P('shelf',49,22,1,1,{name:'Ersatzteile-Regal'}),P('crate',55,22,1,1,{name:'Werkzeugkiste'}),
  // Bibliothek: Lesesaal mit Regalwaenden, langem Lesetisch auf Teppich, Empfangspult und Zettelkatalog am Eingang.
  P('bookcase',48,9,3,1,{name:'Bibliotheksregal A'}),P('bookcase',51,9,3,1,{name:'Expeditionsarchive'}),
  P('bookcase',54,9,3,1,{name:'Bibliotheksregal B'}),
  P('bookcase',48,10,1,3,{face:'e',name:'Fachliteratur'}),P('bookcase',56,10,1,2,{face:'w',name:'Kartenregal'}),
  P('rug',49,10,6,3,{tone:'lib'}),P('rug',49,14,3,1,{tone:'lib'}),P('readtable',50,11,4,1,{name:'Lesetisch'}),
  P('chair',50,10,1,1),P('chair',51,10,1,1),P('chair',52,10,1,1),P('chair',53,10,1,1),
  P('chair',50,12,1,1),P('chair',51,12,1,1),P('chair',52,12,1,1),P('chair',53,12,1,1),
  P('libdesk',54,13,2,1,{name:'Bibliotheks-Pult',act:'library_desk'}),P('catalog',56,13,1,1,{name:'Zettelkatalog'}),
  P('plant',48,13,1,1,{name:'Bibliothekspflanze'})
];

function buildProps(list){
  const out=[],grid=PROP_GRID;grid.forEach(r=>r.fill(0));
  const noGo=new Set();doors.forEach(d=>{noGo.add(d.x+','+d.y);noGo.add(d.x+','+(d.y-1));noGo.add(d.x+','+(d.y+1))});
  const isDoorTile=(x,y)=>doors.some(d=>d.x===x&&d.y===y);
  const passable=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&(map[y][x]==='.'||isDoorTile(x,y));
  const connected=()=>{
    let free=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(passable(x,y)&&!grid[y][x])free++;
    const seen=new Uint8Array(W*H),st=[[Math.floor(SPAWN.x),Math.floor(SPAWN.y)]];let n=0;
    seen[st[0][1]*W+st[0][0]]=1;
    while(st.length){const [x,y]=st.pop();n++;
      for(const [dx,dy] of DIRS4){const nx=x+dx,ny=y+dy;
        if(passable(nx,ny)&&!grid[ny][nx]&&!seen[ny*W+nx]){seen[ny*W+nx]=1;st.push([nx,ny])}}}
    return n===free};
  for(const p of list){
    let reason=null;const tiles=[];
    for(let ty=p.ty;ty<p.ty+p.th&&!reason;ty++)for(let tx=p.tx;tx<p.tx+p.tw;tx++){
      if(tx<1||ty<1||tx>=W-1||ty>=H-1||map[ty][tx]==='#'){reason='Wand';break}
      if(p.solid&&noGo.has(tx+','+ty)){reason='T\u00fcr';break}
      tiles.push([tx,ty])}
    if(!reason&&p.solid){
      tiles.forEach(([x,y])=>grid[y][x]=p.kind==='plant'?2:1);
      if(!connected()){reason='schneidet Weg ab';tiles.forEach(([x,y])=>grid[y][x]=0)}
      else if(p.kind==='bed'&&!p.chest)grid[p.ty][p.tx]=3;}
    if(reason){
      console.warn('M\u00f6bel verworfen:',p.kind,p.tx,p.ty,reason)
    }else out.push(p);
  }
  return out}
function nearestFreeTile(x,y){
  const free=(tx,ty)=>tx>=0&&ty>=0&&tx<W&&ty<H&&map[ty][tx]==='.'&&!PROP_GRID[ty][tx];
  const f=ringFind(Math.floor(x),Math.floor(y),0,10,free);
  return f?{x:f.x+.5,y:f.y+.5}:{x:SPAWN.x,y:SPAWN.y};
}
const BASE_PROPS=buildProps(RAW_BASE_PROPS);
// Sitzplaetze: jedes Feld einer Sitzbank oder eines Stuhls mit act 'seat', Blick zum Tisch (seat).
const SEATS=BASE_PROPS.filter(p=>p.seat).flatMap(p=>{
  const out=[];
  for(let y=p.ty;y<p.ty+p.th;y++)for(let x=p.tx;x<p.tx+p.tw;x++)out.push({x:x+.5,y:y+.5,dir:p.seat,prop:p});
  return out;
});
function seatAt(x,y){return SEATS.find(s=>hyp(s.x-x,s.y-y)<0.3)||null}
/* FOG OF WAR (LEVEL 0, POOLROOMS & LEVEL FUN) */
// Die Scheinwerfer des Golfkarts leuchten doppelt so weit wie die Taschenlampe.
function getFogRadius(){
  return (kartMode?16:(hasItem('taschenlampe')&&torchCharge>0?8:4))+equipEffect().sight;
}
function revealFogAt(worldX,worldY,rad,zone){
  if(!fogZone(zone))return;
  rad=Math.ceil(rad);
  const g=getActiveGrid(zone),px=Math.floor(worldX),py=Math.floor(worldY),set=exploredSetOf(zone),fresh=[];
  for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){
    const tx=px+dx,ty=py+dy;
    if(dx*dx+dy*dy<=rad*rad+1&&tx>=0&&ty>=0&&tx<g.w&&ty<g.h)markExplored(set,tx+','+ty,zone,fresh);
  }
  fillWallPockets(zone,fresh);
}
// Geschlossene Wandtaschen: unentdeckte Wandfelder, die ringsum nur an Entdecktes grenzen (das Innere eines
// Pfeilers), gelten als entdeckt. Jonas sieht sie nie, sie verraten aber nichts Neues.
// Gesucht wird von neu entdeckten Feldern aus; einmal je Spielstand und Kartengroesse auch ueber alle.
const POCKET_MAX=120;
let pocketScanned={};
// Feld k ("x,y") gilt als entdeckt; in Level 0 zaehlt sein 8x8-Abschnitt (generatedChunks) immer mit.
function markExplored(set,k,zone,fresh){
  if(!set.has(k)){set.add(k);miniMapDirty=true;if(fresh)fresh.push(k);}
  if(zone==='level0'){const i=k.indexOf(',');generatedChunks.add(Math.floor(+k.slice(0,i)/8)+','+Math.floor(+k.slice(i+1)/8));}
}
function exploredSetOf(zone){return zone==='poolrooms'?exploredPoolTiles:(zone==='fun'?exploredFunTiles:exploredTiles);}
// Erkundete Felder der Weltkarte (M). In der Basis ist die Karte zu; dort gilt die Level-Fun-Menge.
function mapExploredSet(){return worldZone==='base'?exploredFunTiles:exploredSetOf(worldZone);}
function fillWallPockets(zone,keys){
  const g=getActiveGrid(zone),set=exploredSetOf(zone),m=pocketScanned[zone];
  if(!m||m.set!==set||m.rows!==g.rows||m.w!==g.w||m.h!==g.h){
    pocketScanned[zone]={set,rows:g.rows,w:g.w,h:g.h};keys=[...set];
  }
  // Eine Tasche ist ein ganzer zusammenhaengender Block unentdeckter Wandfelder. Ob er gefuellt wird, haengt nur
  // von der Karte und der Erkundung ab, nicht von der Suchreihenfolge: so ergibt ein geladener Spielstand dieselbe Menge.
  // Felder eines Blocks, der keine Tasche ist, merkt sich failed; eine Suche, die eines erreicht, scheitert ebenso.
  const failed=new Set();
  for(const k of keys){
    const i=k.indexOf(','),x=+k.slice(0,i),y=+k.slice(i+1);
    for(const [dx,dy] of DIRS4){
      const sk=(x+dx)+','+(y+dy);
      if(set.has(sk)||failed.has(sk))continue;
      const pocket=[],seen=new Set([sk]),stack=[[x+dx,y+dy]];let ok=true;
      while(stack.length){
        const [a,b]=stack.pop();
        if(a<0||b<0||a>=g.w||b>=g.h||g.rows[b][a]!=='#'||pocket.length>=POCKET_MAX||failed.has(a+','+b)){ok=false;break;}
        pocket.push(a+','+b);
        for(const [ex,ey] of DIRS4){
          const nk=(a+ex)+','+(b+ey);
          if(!set.has(nk)&&!seen.has(nk)){seen.add(nk);stack.push([a+ex,b+ey]);}
        }
      }
      if(!ok){for(const sk2 of seen)failed.add(sk2);continue;}
      for(const pk of pocket)markExplored(set,pk,zone,null);
    }
  }
}

/* SICHTFELD-NEBEL: ENTDECKT WIRD NUR, WAS IM BLICK LIEGT; WAENDE VERDECKEN */
// Zwei Blickformen in Laufrichtung, dazu ein kleiner Kreis um Jonas. Welche gilt, haengt vom Standort von Jonas ab:
// - Dunkel (Dunkelzonen): Taschenlampe, 60 Grad breit (halbe Helligkeit),
//   geradeaus am weitesten (FOV_FWD x getFogRadius()).
// - Hell (alles andere): die mittleren 120 Grad voll sichtbar, bis 200 Grad auslaufend, Reichweite FOV_LIT_REACH.
// graphics-render.js zeichnet mit denselben Formen. Ein Feld gilt als entdeckt, sobald ein Teil davon im Blick liegt.
// Nur Grundrechenarten und hyp(): das Ergebnis ist auf jedem Rechner gleich (Spielzustand).
// Die Einstellung wechselt nur nach einer abgeschlossenen Mission und nur in der Basis.
// Ohne Sichtfeld-Nebel sieht Jonas rundum bis getFogRadius(), Waende verdecken auch dort (fovVisible, computeFov).
let fovFog=true,fovFogPending=null,fovFogMissions=0;
let fovDirX=0,fovDirY=1;
let fovVisible=new Set(),fovKey='';
// Kosinus-Grenzen je Seite: Taschenlampe voll hell bis 20 Grad (DARK_FULL), halb hell bei 30 Grad (DARK_HALF),
// dunkel ab 45 Grad (DARK_COS); heller Blick voll sichtbar bis 60 Grad (LIT_FULL), dunkel ab 100 Grad (LIT_COS).
const FOV_FWD=1.65,FOV_NEAR=1.1,FOV_SEEN=0.1;
const FOV_DARK_COS=0.7071,FOV_DARK_HALF=0.866,FOV_DARK_FULL=0.9397,FOV_LIT_COS=-0.174,FOV_LIT_FULL=0.5,FOV_LIT_REACH=14;
const FOV_SAMPLES=[[.5,.5],[.1,.1],[.9,.1],[.1,.9],[.9,.9]];
function fogZone(zone=worldZone){return FIELD_ZONES.includes(zone);}
function fovActive(zone=worldZone){return fovFog&&fogZone(zone);}
function fovSmooth(t){return t<=0?0:(t>=1?1:t*t*(3-2*t));}
function fovNear(d){return d<FOV_NEAR?1:fovSmooth(1-(d-FOV_NEAR)/0.9);}
// Helligkeit 0..1 eines Punkts im Dunkeln: cs = Kosinus seines Winkels zur Blickrichtung,
// d = Abstand, R = getFogRadius().
function fovShape(cs,d,R){
  const side=fovSmooth(
    cs<FOV_DARK_HALF?0.5*(cs-FOV_DARK_COS)/(FOV_DARK_HALF-FOV_DARK_COS):
    0.5+0.5*(cs-FOV_DARK_HALF)/(FOV_DARK_FULL-FOV_DARK_HALF)
  );
  const reach=R*(1+(FOV_FWD-1)*fovSmooth((cs-0.5)/0.5));
  const fade=d<=0.35*reach?1:fovSmooth(1-(d-0.35*reach)/(0.65*reach));
  return Math.max(side*fade,fovNear(d));
}
// Dasselbe fuer einen Punkt im Hellen.
function fovLitShape(cs,d){
  const side=fovSmooth((cs-FOV_LIT_COS)/(FOV_LIT_FULL-FOV_LIT_COS));
  return Math.max(side*fovSmooth((FOV_LIT_REACH-d)/1.5),fovNear(d));
}
function fovDarkAt(tx,ty){return worldZone==='level0'&&isDarkTile(tx,ty);}
// Freie Sichtlinie von (px,py) bis zum Feld von (qx,qy): Feld fuer Feld entlang der Strecke, ohne Wand dazwischen.
function fovLineOpen(g,px,py,qx,qy){
  let mx=Math.floor(px),my=Math.floor(py);
  const tx=Math.floor(qx),ty=Math.floor(qy),dx=qx-px,dy=qy-py,sx=dx>0?1:-1,sy=dy>0?1:-1;
  const tdx=dx!==0?Math.abs(1/dx):Infinity,tdy=dy!==0?Math.abs(1/dy):Infinity;
  let tmx=dx>0?(mx+1-px)*tdx:(px-mx)*tdx,tmy=dy>0?(my+1-py)*tdy:(py-my)*tdy;
  while((mx!==tx||my!==ty)&&(tmx<=1||tmy<=1)){
    if(tmx<tmy){tmx+=tdx;mx+=sx;}else{tmy+=tdy;my+=sy;}
    if(mx===tx&&my===ty)return true;
    if(mx<0||my<0||mx>=g.w||my>=g.h||blocksSight(g,mx,my))return false;
  }
  return true;
}
function computeFov(){
  const g=getActiveGrid(worldZone),R=getFogRadius(),px=player.x,py=player.y,vis=new Set(),round=!fovActive();
  const dark=fovDarkAt(Math.floor(px),Math.floor(py)),RM=round?R:(dark?R*FOV_FWD:FOV_LIT_REACH),
    ct=round?-1:(dark?FOV_DARK_COS:FOV_LIT_COS);
  const solid=(x,y)=>x<0||y<0||x>=g.w||y>=g.h||blocksSight(g,x,y);
  const dl=hyp(fovDirX,fovDirY)||1;
  const x0=Math.max(0,Math.floor(px-RM-1)),x1=Math.min(g.w-1,Math.floor(px+RM+1));
  const y0=Math.max(0,Math.floor(py-RM-1)),y1=Math.min(g.h-1,Math.floor(py+RM+1));
  const bw=x1-x0+1,seen=new Uint8Array(bw*(y1-y0+1));
  const seenAt=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1&&seen[(y-y0)*bw+x-x0]===1;
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
    // Ganzes Feld sicher ausserhalb (zu weit, oder hinter Jonas ausserhalb des kleinen Kreises):
    // kein Messpunkt kann es sehen.
    const cvx=tx+.5-px,cvy=ty+.5-py,dc=hyp(cvx,cvy);
    if(dc>RM+0.6||(dc>FOV_NEAR+1.5&&(cvx*fovDirX+cvy*fovDirY)/dl+0.7<ct*dc))continue;
    for(const [ox,oy] of FOV_SAMPLES){
      const vx=tx+ox-px,vy=ty+oy-py,d=hyp(vx,vy);
      if(d>RM)continue;
      const cs=d>0?(vx*fovDirX+vy*fovDirY)/(dl*d):1;
      if(!round&&(dark?fovShape(cs,d,R):fovLitShape(cs,d))<FOV_SEEN)continue;
      if(fovLineOpen(g,px,py,tx+ox,ty+oy)){vis.add(tx+','+ty);seen[(ty-y0)*bw+tx-x0]=1;break;}
    }
  }
  // Eine Wand in der Innenecke beruehrt den Gang nur an einem Punkt;
  // sie gilt als gesehen, wenn ihre beiden Nachbarwaende es sind.
  const corners=[];
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
    if(!solid(tx,ty)||seenAt(tx,ty))continue;
    for(const [sx,sy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
      if(seenAt(tx+sx,ty)&&seenAt(tx,ty+sy)&&seenAt(tx+sx,ty+sy)&&
   solid(tx+sx,ty)&&solid(tx,ty+sy)&&!solid(tx+sx,ty+sy)){
        corners.push(tx+','+ty);break;
      }
    }
  }
  for(const k of corners)vis.add(k);
  return vis;
}
function updateFov(){
  if(!fogZone()){if(fovVisible.size)fovVisible=new Set();fovKey='';return;}
  const g=getActiveGrid(worldZone);
  const key=worldZone+'|'+fovFog+'|'+player.x+'|'+player.y+'|'+fovDirX+'|'+fovDirY+'|'+getFogRadius()+'|'+
 g.w+'|'+g.h+'|'+poolShiftCount+'|'+openDoorSig();
  if(key===fovKey)return;
  fovKey=key;fovVisible=computeFov();
  const set=exploredSetOf(worldZone),fresh=[];
  for(const k of fovVisible){
    if(!set.has(k))markExplored(set,k,worldZone,fresh);
  }
  fillWallPockets(worldZone,fresh);
}
// Befehl 'fov': die Wahl wird vorgemerkt und greift spaeter (updateFovSetting).
function chooseFovFog(v){
  if(v===fovFog)fovFogPending=null;else{fovFogPending=v;fovFogMissions=completedMissions.size;}
  if(started)save();
}
function updateFovSetting(){
  if(fovFogPending===null||worldZone!=='base'||completedMissions.size<=fovFogMissions)return;
  fovFog=fovFogPending;fovFogPending=null;fovKey='';
  msg.textContent='Sichtfeld-Nebel ist jetzt '+(fovFog?'an':'aus')+'.';
  save();
}
function level0FloorCount(){
  let n=0;for(let y=0;y<H0;y++)for(let x=0;x<W0;x++)if(MAP0[y]&&MAP0[y][x]!=='#')n++;
  return Math.max(1,n);
}
function level0ExploredPct(){
  let n=0;
  exploredTiles.forEach(k=>{const [x,y]=k.split(',').map(Number);if(MAP0[y]&&MAP0[y][x]&&MAP0[y][x]!=='#')n++;});
  return Math.min(100,Math.round(n*100/level0FloorCount()));
}

/* TAGESZEIT */
function getDayPhase(){
  const mins=Math.floor(worldMinutes%1440);
  const h=Math.floor(mins/60);
  if(h>=6&&h<12)return{key:'morning',label:'MORGEN'};
  if(h>=12&&h<18)return{key:'day',label:'TAG'};
  if(h>=18&&h<23)return{key:'evening',label:'ABEND'};
  return{key:'night',label:'NACHT'};
}

/* KOLLISION: TUEREN, WAENDE & FREIE PLAETZE */
// Eine Tuer belegt w Felder nebeneinander (Standard 1); doorCX ist ihre Mitte.
function doorAt(tx,ty){return doors.find(d=>d.y===ty&&tx>=d.x&&tx<d.x+(d.w||1))}
function doorCX(d){return d.x+(d.w||1)/2}
function getActiveGrid(zone=worldZone){
  if(zone==='poolrooms')return{rows:MAP_POOL,w:WP,h:HP};
  if(zone==='fun')return{rows:MAP_FUN,w:WF,h:HF};
  if(zone==='level0')return{rows:MAP0,w:W0,h:H0};
  return{rows:map,w:W,h:H};
}
let npcIgnoreDoors=false;
function isTileBlocked(tx,ty,zone=worldZone,g=getActiveGrid(zone)){
  if(tx<0||ty<0||tx>=g.w||ty>=g.h)return true;
  if(zone==='fun'&&FUN_SOLID_TILES.has(tx+','+ty))return true;
  if(zone==='level0'){
    const ch=g.rows[ty][tx];
    return ch==='#'||(ch==='D'&&!npcIgnoreDoors&&!level0DoorPassable(tx,ty))||level0FurnitureAt(tx,ty);
  }
  if(zone==='poolrooms'||zone==='fun')return g.rows[ty][tx]==='#';
  if(g.rows[ty][tx]!=='#')return PROP_GRID[ty][tx]!==0;
  const d=doorAt(tx,ty);
  return !(d&&(doorPassable(d)||npcIgnoreDoors));
}
// Fuer den Spieler blockiert eine Pflanze nur um den Topf, Rand und Ecken ihres Feldes sind begehbar.
// Ein Bett ohne Truhe (PROP_GRID 3) laesst am Fussende BED_GAP Felder frei, dort kommt der Spieler vorbei.
// NPCs und Wegsuche sperren das ganze Feld.
const PLANT_BOX={x0:.25,x1:.75,y0:.55,y1:.95},BED_GAP=0.5;
function walkBlocked(x,y){
  const tx=Math.floor(x),ty=Math.floor(y);
  if(worldZone==='base'&&tx>=0&&ty>=0&&tx<W&&ty<H&&map[ty][tx]!=='#'){
    const pg=PROP_GRID[ty][tx],fx=x-tx,fy=y-ty;
    if(pg===2)return fx>PLANT_BOX.x0&&fx<PLANT_BOX.x1&&fy>PLANT_BOX.y0&&fy<PLANT_BOX.y1;
    if(pg===3)return fx>BED_GAP;
  }
  return isTileBlocked(tx,ty,worldZone);
}
// Kollisionsbox um die Fuesse, gleich fuer Jonas und alle Figuren:
// x/y ist die Koerpermitte, die Fuesse sind tiefer gezeichnet.
const BODY_HW=0.175,BODY_UP=0.05,BODY_DN=0.3;
function feetBlocked(x,y,test){
  return test(x-BODY_HW,y-BODY_UP)||test(x+BODY_HW,y-BODY_UP)||test(x-BODY_HW,y+BODY_DN)||test(x+BODY_HW,y+BODY_DN)
}
function feetBlockedIn(x,y,zone){return feetBlocked(x,y,(px,py)=>isTileBlocked(Math.floor(px),Math.floor(py),zone))}
// Naechste Stelle bis 1,5 Felder entfernt, an der test frei ist (feste Suchreihenfolge), sonst null.
// Wer nach Laden, Teleport oder Ein- und Aussteigen in einem Hindernis steht, wird damit einmal herausgeschoben.
const DIRS8=[[0,-1],[1,0],[0,1],[-1,0],[.7071,-.7071],[.7071,.7071],[-.7071,.7071],[-.7071,-.7071]];
function freeSpotFor(x,y,test){
  if(!test(x,y))return [x,y];
  for(let k=1;k<=30;k++){const r=k*0.05;for(const [ux,uy] of DIRS8)if(!test(x+ux*r,y+uy*r))return [x+ux*r,y+uy*r];}
  return null;
}
// Bewegt eine Figur achsenweise mit ihrer Fussbox.
function moveBody(ent,nx,ny,zone){
  const blk=(x,y)=>feetBlockedIn(x,y,zone),ddx=nx-ent.x,ddy=ny-ent.y;
  if(blk(ent.x,ent.y)){const q=freeSpotFor(ent.x,ent.y,blk);if(q){ent.x=q[0];ent.y=q[1];}}
  let moved=false;
  if(!blk(ent.x+ddx,ent.y)){ent.x+=ddx;moved=true;}
  if(!blk(ent.x,ent.y+ddy)){ent.y+=ddy;moved=true;}
  return moved;
}
// Golfkart: Box knapp innerhalb der Zeichnung (0,7 x 1,25 m), dreht mit dem Kart. Front zeigt bei Kurs 0 nach -y.
// Punkte im Abstand unter einem halben Feld entlang der Raender, damit keine Wandecke zwischen zwei Punkten eindringt.
const KART_BOX_X=[-0.35,0,0.35],KART_BOX_Y=[-0.7,-0.28,0.13,0.55];
function kartBlocked(x,y,heading){
  const [s,c]=simSinCos(heading);
  for(const lx of KART_BOX_X)for(const ly of KART_BOX_Y)if(walkBlocked(x+lx*c-ly*s,y+lx*s+ly*c))return true;
  return false;
}
// Stelle, an der das Kart mit dem neuen Kurs frei steht. Stoesst die Box beim Drehen an, rutscht das Kart
// hoechstens um max Felder: zuerst in Lenkrichtung (ux,uy), dann schraeg und seitlich, nie zurueck. Sonst null.
function kartTurnSpot(x,y,heading,ux,uy,max){
  if(!kartBlocked(x,y,heading))return [x,y];
  const dirs=[[ux,uy],[(ux-uy)*.7071,(uy+ux)*.7071],[(ux+uy)*.7071,(uy-ux)*.7071],[-uy,ux],[uy,-ux]];
  for(let k=1;k<=4;k++){
    const r=max*k/4;
    for(const [a,b] of dirs)if(!kartBlocked(x+a*r,y+b*r,heading))return [x+a*r,y+b*r];
  }
  return null;
}
function freeSpotNear(x,y,zone=worldZone,blocked=isTileBlocked){
  const f=ringFind(Math.floor(x),Math.floor(y),0,12,(tx,ty)=>!blocked(tx,ty,zone));
  return f&&{x:f.x+.5,y:f.y+.5};
}

/* A*-PATHFINDING */
// Wege von NPCs und Entities (A*) fuehren um Fallgruben herum; Jonas faellt hinein.
function isPitTile(x,y,zone){return zone==='level0'&&pitfalls.some(p=>p.x===x&&p.y===y);}
function pathBlocked(x,y,zone){return isTileBlocked(x,y,zone)||isPitTile(x,y,zone);}
function findPathAStar(sx,sy,gx,gy,zone){
  const prev=npcIgnoreDoors;npcIgnoreDoors=(zone==='base'||zone==='level0');
  try{return findPathAStarCore(sx,sy,gx,gy,zone)}finally{npcIgnoreDoors=prev}
}
function findPathAStarCore(sx,sy,gx,gy,zone){
  const g=getActiveGrid(zone);
  const startX=clamp(Math.floor(sx),0,g.w-1);
  const startY=clamp(Math.floor(sy),0,g.h-1);
  let goalX=clamp(Math.floor(gx),0,g.w-1);
  let goalY=clamp(Math.floor(gy),0,g.h-1);
  if(pathBlocked(goalX,goalY,zone)){
    const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
    // Liegt das Ziel auf einer Grube, gilt das freie Nachbarfeld, das dem Ziel am naechsten liegt.
    if(isPitTile(goalX,goalY,zone)){
      const d=([dx,dy])=>hyp(goalX+dx+.5-gx,goalY+dy+.5-gy);
      dirs.sort((a,b)=>d(a)-d(b));
    }
    let found=false;
    for(const [dx,dy] of dirs){
      if(!pathBlocked(goalX+dx,goalY+dy,zone)){goalX+=dx;goalY+=dy;found=true;break;}
    }
    if(!found)return [];
  }
  if(startX===goalX&&startY===goalY)return [{x:goalX+0.5,y:goalY+0.5}];

  const gw=g.w,n=gw*g.h,key=(x,y)=>y*gw+x;
  const pits=zone==='level0'?new Set(pitfalls.map(p=>key(p.x,p.y))):null;
  const blocked=(x,y)=>isTileBlocked(x,y,zone,g)||(pits!==null&&pits.has(key(x,y)));
  const cameFrom=new Int32Array(n).fill(-1),gScore=new Int32Array(n).fill(-1),closed=new Uint8Array(n);
  // Offene Liste als binaerer Heap aus Zahlen f*65536+i; i zaehlt die Eintraege (Feld ks[i], Weglaenge gs[i]).
  // So kommt das kleinste f zuerst, bei gleichem f der fruehere Eintrag. i bleibt unter 65536:
  // hoechstens 4 Eintraege je Runde.
  const heap=[],ks=[],gs=[];
  const push=(k,gv,f)=>{
    const v=f*65536+ks.length;ks.push(k);gs.push(gv);
    let i=heap.length;heap.push(v);
    while(i>0){const p=(i-1)>>1;if(heap[p]<v)break;heap[i]=heap[p];i=p;}
    heap[i]=v;
  };
  const pop=()=>{
    const top=heap[0],v=heap.pop(),len=heap.length;
    if(len){
      let i=0;
      for(;;){
        let c=2*i+1;if(c>=len)break;
        if(c+1<len&&heap[c+1]<heap[c])c++;
        if(v<heap[c])break;
        heap[i]=heap[c];i=c;
      }
      heap[i]=v;
    }
    return top%65536;
  };
  gScore[key(startX,startY)]=0;
  push(key(startX,startY),0,Math.abs(goalX-startX)+Math.abs(goalY-startY));
  let iterations=0;

  while(heap.length>0&&iterations<1100){
    iterations++;
    const e=pop(),ck=ks[e],curG=gs[e],curX=ck%gw,curY=(ck-curX)/gw;
    if(closed[ck])continue;
    closed[ck]=1;

    if(curX===goalX&&curY===goalY){
      const pts=[];
      let cx=curX,cy=curY;
      while(!(cx===startX&&cy===startY)){
        pts.push({x:cx+0.5,y:cy+0.5});
        const prev=cameFrom[key(cx,cy)];
        if(prev<0)break;
        cx=prev%gw;cy=(prev-cx)/gw;
      }
      pts.reverse();
      return pts;
    }

    for(const [dx,dy] of DIRS4){
      const nx=curX+dx,ny=curY+dy;
      if(blocked(nx,ny))continue;
      const nk=key(nx,ny);
      if(closed[nk])continue;
      const ng=curG+1;
      if(gScore[nk]<0||ng<gScore[nk]){
        cameFrom[nk]=ck;
        gScore[nk]=ng;
        push(nk,ng,ng+Math.abs(goalX-nx)+Math.abs(goalY-ny));
      }
    }
  }
  return [];
}

function hasLineOfSight(ax,ay,bx,by,zone){
  const steps=Math.max(1,Math.ceil(hyp(bx-ax,by-ay)*3.5));
  for(let i=1;i<steps;i++){
    const t=i/steps;
    const sx=ax+(bx-ax)*t;
    const sy=ay+(by-ay)*t;
    if(isTileBlocked(Math.floor(sx),Math.floor(sy),zone))return false;
  }
  return true;
}

/* POOLROOMS: WASSERTIEFE UND SCHLAUCHBOOT */
function getPoolDepthAt(x,y){
  if(worldZone!=='poolrooms')return 0;
  const tx=Math.floor(x),ty=Math.floor(y);
  if(ty<0||ty>=HP||tx<0||tx>=WP)return 0;
  return poolDepth[ty][tx]||0;
}
function poolBoatCanMove(x,y){
  const r=0.22;
  for(const [ox,oy] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]]){
    const px=x+ox,py=y+oy;
    if(getPoolDepthAt(px,py)<1||isTileBlocked(Math.floor(px),Math.floor(py),'poolrooms'))return false;
  }
  return true;
}
// Steckt das Boot nach einer Poolrooms-Verschiebung oder beim Laden in einer Wand,
// rueckt es zum naechsten freien Wasserfeld.
function freePoolBoat(){
  if(worldZone!=='poolrooms'||!poolBoat||poolBoatCanMove(poolBoat.x,poolBoat.y))return;
  const f=ringFind(Math.floor(poolBoat.x),Math.floor(poolBoat.y),1,8,(x,y)=>poolBoatCanMove(x+.5,y+.5));
  if(!f)return;
  poolBoat.x=f.x+.5;poolBoat.y=f.y+.5;
  if(poolBoatMode){player.x=poolBoat.x;player.y=poolBoat.y;boatV=0;}
}
// Einsteigen nur in Reichweite und mit freier Sicht, nicht durch eine Trennwand.
function nearPoolBoat(){
  return worldZone==='poolrooms'&&!poolBoatMode&&!!poolBoat&&hyp(poolBoat.x-player.x,poolBoat.y-player.y)<1.55&&
  fovLineOpen(getActiveGrid('poolrooms'),player.x,player.y,poolBoat.x,poolBoat.y);
}

/* LUEFTUNGSKLAPPEN ALS VERSTECKE */
// Feste Stellen, an denen weder Klappe noch Feldteam stehen: Ein- und Ausgaenge, Ankunft, NPCs, Boot.
function zoneKeepAway(zone){
  return zone==='level0'?[
    LEVEL0_START,{x:poolPortal.x+.5,y:poolPortal.y+.5},{x:funPortal.x+.5,y:funPortal.y+.5},
    {x:35.5,y:18.5},{x:48.5,y:27.5}
  ]:
    zone==='poolrooms'?[{x:poolExit.x+.5,y:poolExit.y+.5},defaultPoolBoat(),poolOutpostNPC]:
    [FUN_ENTRY,funGuideNPC,FUN_PARTYGOER_START];
}
function spotClear(zone,x,y){
  return !zoneKeepAway(zone).some(p=>hyp(x-p.x,y-p.y)<3.2)&&!WORLD_PICKUPS.some(p=>p.zone===zone&&hyp(x-p.x,y-p.y)<2);
}
// Freier trockener Boden ohne Moebel.
function plainFloor(zone,x,y){
  const g=getActiveGrid(zone);
  if(!g.rows[y]||g.rows[y][x]!=='.'||isTileBlocked(x,y,zone))return false;
  return zone!=='poolrooms'||poolDepth[y][x]===0;
}
// Kleine Wartungsklappen als Verstecke. Sie werden je Welt einmal deterministisch aus freien
// Bodenfeldern gewaehlt und liegen im Spielstand: der Anbau eines Sektors verschiebt sie nicht.
let playerHidden=false,hiddenVent=null,ventHatches={};
function getVentHatches(zone=worldZone){
  if(!fogZone(zone))return [];
  if(!ventHatches[zone])ventHatches[zone]=pickVentHatches(zone);
  return ventHatches[zone];
}
function pickVentHatches(zone){
  const g=getActiveGrid(zone);
  const rng=createRng((worldSeed^(zone==='level0'?0x71a4:zone==='poolrooms'?0x29b7:0x5c31))>>>0),candidates=[];
  const team=megSurveyTeam(zone);
  for(let y=2;y<g.h-2;y++)for(let x=2;x<g.w-2;x++){
    if(!plainFloor(zone,x,y)||!spotClear(zone,x+.5,y+.5))continue;
    if(team&&hyp(x+.5-team.x,y+.5-team.y)<3.2)continue;
    if(!DIRS4.some(([dx,dy])=>!isTileBlocked(x+dx,y+dy,zone)))continue;
    candidates.push({zone,x:x+.5,y:y+.5,id:zone+'_'+x+'_'+y});
  }
  shuffleRng(candidates,rng);
  const items=[];
  for(const p of candidates){if(items.length>=3)break;if(items.every(q=>hyp(q.x-p.x,q.y-p.y)>=9))items.push(p);}
  return items;
}
function nearVentHatch(){
  if(!fogZone()||kartMode||poolBoatMode)return null;
  let best=null,bd=1.35;
  const g=getActiveGrid(worldZone);
  for(const h of ventHatches[worldZone]||[]){
    const d=hyp(h.x-player.x,h.y-player.y);
    if(d<bd&&fovLineOpen(g,player.x,player.y,h.x,h.y)){bd=d;best=h;}
  }
  return best;
}
// Klappen und Feldteam einer Zone werden im ersten Schritt dort gewaehlt, auf allen Rechnern zur selben Zeit.
// Liegt eine Klappe oder ein Feldteam inzwischen auf einem belegten Feld (neue Karte), wird neu gewaehlt,
// wie beim Laden (loadSaveHideouts): laufendes und geladenes Spiel kommen so auf dieselben Stellen.
function pickZoneSpots(zone){
  const l=ventHatches[zone],t=surveyTeams[zone];
  if(Array.isArray(l)&&l.some(h=>isTileBlocked(Math.floor(h.x),Math.floor(h.y),zone)))delete ventHatches[zone];
  if(t&&isTileBlocked(Math.floor(t.x),Math.floor(t.y),zone))delete surveyTeams[zone];
  megSurveyTeam(zone);
  const hs=getVentHatches(zone);
  if(playerHidden&&hiddenVent&&hiddenVent.zone===zone&&!hs.some(h=>h.id===hiddenVent.id)){
    playerHidden=false;hiddenVent=null;
    if(isTileBlocked(Math.floor(player.x),Math.floor(player.y),zone)){
      const f=freeSpotNear(player.x,player.y,zone);
      if(f)player=f;
    }
  }
}

/* SELTENE M.E.G.-FELDTEAMS: EIN STANDORT JE LEVEL, OHNE NPC-PFADLAST */
// Der Standort wird je Welt einmal gewaehlt (auch "kein Team") und liegt im Spielstand.
let surveyTeams={};
function megSurveyTeam(zone=worldZone){
  if(!fogZone(zone))return null;
  if(surveyTeams[zone]===undefined)surveyTeams[zone]=pickSurveyTeam(zone);
  return surveyTeams[zone];
}
function pickSurveyTeam(zone){
  const g=getActiveGrid(zone);
  const salt=zone==='level0'?0x183a:zone==='poolrooms'?0x29b4:0x5c71;
  const seed=(worldSeed^salt)>>>0;
  if(seed%5>=2)return null;
  // Das Team steht ueber drei mal drei Felder verteilt: alle muessen freier, trockener Boden sein.
  const fits=(x,y)=>{
    if(!spotClear(zone,x+.5,y+.5))return false;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(!plainFloor(zone,x+dx,y+dy))return false;
    return true;
  };
  const candidates=zone==='level0'?[[34,18],[45,16],[24,29],[52,24]]:
    zone==='poolrooms'?[[18,12],[32,14],[12,20],[38,27]]:[[20,20],[26,8],[9,20],[32,8]];
  let spot=null;
  for(let n=0;n<candidates.length&&!spot;n++){
    const [x,y]=candidates[(seed+n)%candidates.length];
    if(fits(x,y))spot={x:x+.5,y:y+.5};
  }
  // Sonst die Karte ab einer Seed-Stelle absuchen; die Poolrooms haben wenig trockene Flaechen.
  const cw=g.w-4,n0=cw*(g.h-4);
  for(let n=0;n<n0&&!spot;n++){
    const i=(seed+n)%n0,x=2+i%cw,y=2+Math.floor(i/cw);
    if(fits(x,y))spot={x:x+.5,y:y+.5};
  }
  return spot?{...spot,count:seed%3===0?4:3,seed}:null;
}

/* LEVELWECHSEL: LEVEL 0, POOLROOMS, LEVEL FUN, BASIS & GARAGE */
// Ankunftspunkte in Level 0 (hinter dem Nordtor) und in Level Fun; PORTAL_REACH: so nah wirkt ein Uebergang.
// LEVEL0_SAFE: sicherer Platz, wenn Jonas zurueckgedraengt wird oder feststeckt.
const LEVEL0_START={x:9.5,y:11.5},LEVEL0_SAFE={x:9.5,y:6.2},FUN_ENTRY={x:3.5,y:3.5},PORTAL_REACH=1.45;
function nearLevel0Return(){
  if(worldZone!=='level0')return false;
  const r=level0Exit();
  return !!r&&hyp(r.x+.5-player.x,r.y+.5-player.y)<PORTAL_REACH;
}
function nearPoolPortal(){
  if(worldZone!=='level0')return false;
  return hyp(poolPortal.x+.5-player.x,poolPortal.y+.5-player.y)<PORTAL_REACH;
}
function nearPoolExit(){
  if(worldZone!=='poolrooms')return false;
  return hyp(poolExit.x+.5-player.x,poolExit.y+.5-player.y)<PORTAL_REACH;
}
function nearFunPortal(){return worldZone==='level0'&&hyp(funPortal.x+.5-player.x,funPortal.y+.5-player.y)<PORTAL_REACH;}
function nearFunExit(){return worldZone==='fun'&&hyp(FUN_ENTRY.x-player.x,FUN_ENTRY.y-player.y)<2.2;}
function nearParkedKart(){
  return worldZone==='level0'&&!!parkedGolfKart&&!kartMode&&
  hyp(parkedGolfKart.x-player.x,parkedGolfKart.y-player.y)<1.65;
}
function nearNorthGate(){return worldZone==='base'&&player.y<1.2&&player.x>9&&player.x<11;}
// Ankunft in einer Zone: Standort, Kamera, Blick, Bereichstext und Musik.
function arriveIn(zone,pos,areaText,music=zone){
  worldZone=zone;camSnap=true;player=pos;
  updateFov();
  setAreaText(areaText);
  startMusicForZone(music);
}
function enterFunFromLevel0(){
  arriveIn('fun',{...FUN_ENTRY},'LEVEL FUN \u00b7 EINGANG','poolrooms');
  mState.visitedFun=true;
  triggerRadioMessage(
    'M.E.G.-Leitstelle: Unbekannter \u00dcbergang betreten. Funksignal aus Level Fun wird \u00fcberwacht.'
  );
  msg.textContent='Du betrittst Level Fun. Suche nach einem M.E.G.-Scout.';
  playSfx('door');
  checkMissionProgress();
  save();
}
function exitFunToLevel0(){
  if(MISSIONS[activeMissionIdx]?.id==='m28_ch5_fun_distraction'&&mState.chapter5PipDebrief)
    mState.chapter5FunReturned=true;
  const back=freeSpotNear(funPortal.x+.5,funPortal.y+1.5,'level0')||{x:funPortal.x+.5,y:funPortal.y+.5};
  arriveIn('level0',back,'LEVEL 0 \u00b7 FUN-\u00dcBERGANG');
  msg.textContent='Du bist zur\u00fcck in Level 0.';
  playSfx('door');
  checkMissionProgress();
  save();
}

function startLevel0Expedition(){
  arriveIn('level0',{...LEVEL0_START},'LEVEL 0 \u00b7 EINGANGSSEKTOR');
  if(leonFollowing){
    const leon=leonNpc();
    if(leon){leon.x=10.5;leon.y=12.5;leon.path=[];leon.repathTimer=0;}
  }
  markus.x=MARKUS_START.x;markus.y=MARKUS_START.y;markus.alertedTimer=0;markus.fleeingBacteria=false;
  bacteria.active=false;bacteria.state='patrol';bacteria.spawnCooldown=10;
  smiler.active=false;smiler.spawnCooldown=8;
  mState.expStarted=true;
  expeditionConfig.targetLevel='level0';
  expStats={active:true,startMinutes:worldMinutes,itemsFound:[],suppliesUsed:0};
  triggerRadioMessage('M.E.G. Leitstelle: Jonas hat Level 0 betreten. Vorsicht vor Pitfalls & dunklen Zonen.');
  playSfx('door');
  checkMissionProgress();
  save();
}

function enterPoolroomsFromLevel0(){
  worldZone='poolrooms';camSnap=true;
  player={x:poolExit.x+1.5,y:poolExit.y+0.5};
  poolEntity.active=false;poolEntity.spawnCooldown=9;
  freePoolBoat();
  mState.visitedPoolrooms=true;
  expeditionConfig.targetLevel='poolrooms';
  if(!expStats.active)expStats={active:true,startMinutes:worldMinutes,itemsFound:[],suppliesUsed:0};
  updateFov();
  setAreaText('LEVEL 37 \u00b7 POOLROOMS \u00b7 EINGANGSDECK');
  startMusicForZone('poolrooms');
  triggerRadioMessage(
    'M.E.G. Funk: Signal in Level 37 stabil. Weite Becken, geflieste G\u00e4nge und ein M.E.G.-Schlauchboot am ersten Becken gemeldet.'
  );
  playSfx('door');
  checkMissionProgress();
  save();
}

function exitPoolroomsToLevel0(){
  if(MISSIONS[activeMissionIdx]?.id==='m27_ch5_pool_signal'&&mState.chapter5MiaReport)mState.chapter5PoolReturned=true;
  arriveIn('level0',{x:poolPortal.x-1.2,y:poolPortal.y+0.5},'LEVEL 0 \u00b7 SCHLEUSEN-SEKTOR');
  triggerRadioMessage('M.E.G. Funk: \u00dcbergang aus den Poolrooms zur\u00fcck nach Level 0.');
  playSfx('door');
  checkMissionProgress();
  save();
}

function returnToBaseFromLevel0(parkedInGarage=false){
  const prevZone=worldZone;
  if(parkedInGarage){
    parkedGolfKart=null;
    if(MISSIONS[activeMissionIdx]?.id==='m11_beyond_cart_test'&&
   chapter2KartStartDistance!==null&&kartDistance-chapter2KartStartDistance>=120)
      mState.chapter2KartReturned=true;
  }
  kartMode=false;
  sendLeonHome();
  worldZone='base';
  bacteria.active=false;bacteria.state='patrol';smiler.active=false;poolEntity.active=false;
  camSnap=true;player=parkedInGarage?{x:51.5,y:21.5}:{x:10.0,y:1.5};
  setAreaText(parkedInGarage?'M.E.G. BASIS \u00b7 FAHRZEUGGARAGE':'M.E.G. BASIS \u00b7 WOHNBEREICH');
  startMusicForZone('base');
  playSfx('door');
  if(expStats.active){
    if(prevZone==='level0')mState.expReturned=true;
    const dur=Math.max(1,Math.round(worldMinutes-expStats.startMinutes));
    const goalsOk=(mState.talkedMarkus?1:0)+((mState.foundMegDoc||hasItem('meg_dokument'))?1:0)+
 (mState.visitedPoolrooms?1:0);
    const bonusRep=10+goalsOk*10+Math.min(15,expStats.itemsFound.length*5);
    reputation+=bonusRep;
    reportModalData={
      goalsSummary:goalsOk+' Expeditions-Meilensteine erreicht',
      itemsSummary:expStats.itemsFound.length?expStats.itemsFound.join(', '):'Keine neuen Fundst\u00fccke',
      suppliesUsed:expStats.suppliesUsed,
      durationMin:dur,
      teamStatus:'Jonas & Team erfasst \u00b7 Basis-Funk aktiv',
      repAwarded:bonusRep
    };
    lastExpeditionReport=reportModalData;
    expStats.active=false;
    syncProfileUI();
    triggerRadioMessage('M.E.G. Leitstelle: R\u00fcckkehr best\u00e4tigt. Auswertungsbericht liegt vor.');
  }else{
    msg.textContent='Funkzentrale: Willkommen zur\u00fcck in der Basis, Jonas.';
  }
  checkMissionProgress();
  save();
}

function beginGarageParking(){
  if(garageReturnPending||worldZone!=='level0'||!kartMode)return;
  garageReturnPending=true;garageBlinkStarted=simNow();keys={};moving=false;hornEffectTimer=0;
  msg.textContent='Du parkst den Golfkart an der Level-0-Schleuse. R\u00fccktransport zur M.E.G.-Garage wird vorbereitet...';
  playSfx('door');
}
function updateGarageParking(){
  if(!garageReturnPending)return;
  const elapsed=(simNow()-garageBlinkStarted)/1000;
  if(elapsed>=0.72){
    garageReturnPending=false;garageBlinkStarted=0;
    returnToBaseFromLevel0(true);
    msg.textContent='Golfkart sicher geparkt. Du bist in der Fahrzeuggarage der M.E.G.-Basis angekommen.';
    save();
  }
}
// Ausgang 'R' in Level 0, zwischengespeichert, solange die Kachel noch passt.
let exitTile=null;
function level0Exit(){
  if(!exitTile||!MAP0[exitTile.y]||MAP0[exitTile.y][exitTile.x]!=='R'){
    exitTile=null;
    for(let y=0;y<H0&&!exitTile;y++)for(let x=0;x<W0;x++)if(MAP0[y][x]==='R'){exitTile={x,y};break;}
  }
  return exitTile;
}

/* BEREICHSNAMEN & BESUCHTE RAEUME */
// Raeume, deren erster Besuch fuer Missionen zaehlt: Raum-id und Schluessel in mState.visited.
const VISIT_FLAGS={medizin:'med',training:'train',kantine:'kantine',ausruestung:'armory'};
function corridorName(){
  const x=player.x,y=player.y;
  if(y>=15&&y<17)return 'S\u00dcD-KORRIDOR';
  if(x<3&&y>=9)return 'WEST-KORRIDOR';
  if(x>=45&&y>=9)return 'OST-KORRIDOR';
  return 'HAUPTKORRIDOR'
}
let lastArea='';
function setAreaText(txt){if(txt!==lastArea){lastArea=txt;area.textContent=txt;}}
function updateArea(){
  if(!stats.levelsVisited.includes(worldZone))stats.levelsVisited.push(worldZone);
  if(worldZone==='fun'){
    setAreaText('LEVEL FUN \u00b7 PARTY-KORRIDOR');return;
  }
  if(worldZone==='poolrooms'){
    const d=getPoolDepthAt(player.x,player.y);
    const depthLbl=d===2?' \u00b7 TIEFES WASSER':(d===1?' \u00b7 FLACHES WASSER':' \u00b7 DECK');
    setAreaText('LEVEL 37 \u00b7 POOLROOMS'+depthLbl);
    return;
  }
  if(worldZone==='level0'){
    let zName='LABYRINTH';
    for(const z of level0Zones){
      if(player.x>=z.x0&&player.x<=z.x1+.99&&player.y>=z.y0&&player.y<=z.y1+.99){
        zName=z.name.replace('LEVEL 0 \u00b7 ','');break
      }
    }
    const dk=darkKindAt(Math.floor(player.x),Math.floor(player.y)),
      darkSuffix=dk===2?' \u00b7 DUNKLER RAUM':(dk?' \u00b7 DUNKELZONE':'');
    setAreaText('LEVEL 0 \u00b7 '+zName+darkSuffix);
    return;
  }
  const r=rooms.find(q=>roomHas(q,player.x,player.y)),n=r?r.name.toUpperCase():null;
  if(n&&!stats.roomsVisited.includes(n))stats.roomsVisited.push(n);
  setAreaText('M.E.G. BASIS \u00b7 '+(n||corridorName()));
  const flag=r&&VISIT_FLAGS[r.id];
  if(flag&&!mState.visited[flag]){mState.visited[flag]=true;checkMissionProgress();save();}
}
