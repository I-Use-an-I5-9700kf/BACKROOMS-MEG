/* SICHTFELD-LICHT: LICHTKARTE, SCHATTEN UND UEBERBLENDUNG (NUR ANZEIGE) */
// Die Formen des Blicks kommen aus fovShape() und fovLitShape() (world.js). 720 Strahlen rundum liefern gerade,
// weiche Schattenkanten. Eine Lichtkarte mit 8 x 8 Zellen pro Feld blendet schnell ein und langsam aus.
// Wandfelder leuchten als Ganzes. Jede Zelle hat eine Dunkelheit 0..1, am Rand der Dunkelzonen weich.
// Die Dunkelheit am Standort von Jonas mischt die beiden Blickformen und die Farbe des Nebels.
// Alles hier ist reiner Anzeigezustand: Zeit aus performance.now(), nicht im Spielstand.
// Personen, Wesen und Gegenstaende verschwinden schneller als Waende und Boden (FOV_TAU_SEEN_OUT, fovSeenLvl je Feld):
// wer nicht mehr im Blick ist, bleibt nur noch hoerbar (Geraeuschspuren).
const FOV_CELL=8,FOV_CPX=tile/FOV_CELL,FOV_TAU_IN=25,FOV_TAU_OUT=750,FOV_TAU_SEEN_OUT=150,FOV_TURN_MS=70;
const FOV_RAYS=720,FOV_SOFT=[1,2,3,4,3,2,1],FOV_SOFT_SUM=16;
const fovRayHit=new Float32Array(FOV_RAYS);
let fovLight=null,fovLightT=null,fovTileLit=null,fovWallLvl=null,fovSeenLvl=null,
  fovLightRows=null,fovLightW=0,fovLightH=0;
let fovDark=null,fovDarkKey=null;
// fovViewDark: Dunkelheit am Standort von Jonas, langsam nachgefuehrt,
// damit sich die Stimmung beim Wechsel allmaehlich aendert.
let fovViewAng=null,fovViewX=0,fovViewY=1,fovLastNow=null,fovViewDark=null;
const FOV_ADAPT_MS=450,FOV_ADAPT_HARD_MS=90;
const fovShadeC=document.createElement('canvas'),fovShadeX=fovShadeC.getContext('2d');
const fovFogC=document.createElement('canvas'),fovFogX=fovFogC.getContext('2d');
fovFogC.width=VIEW_W;fovFogC.height=VIEW_H;
let fovShadeImg=null,fovShadePx=null,fovRayWall=-1;

// Rautenwinkel 0..4: steigt mit dem Winkel wie atan2, kostet aber nur eine Division.
function fovDiamond(x,y){
  if(y>=0)return x>=0?y/(x+y):1-x/(y-x);
  return x<0?2-y/(-x-y):3+x/(x-y);
}
// Weg eines Strahls durch das Raster: Abstand bis zur ersten Wandflaeche; fovRayWall = Index dieser Wand (-1 = keine).
function fovCastRay(g,px,py,dx,dy,maxD){
  let mx=Math.floor(px),my=Math.floor(py);
  const sx=dx>0?1:-1,sy=dy>0?1:-1;
  const tdx=dx!==0?Math.abs(1/dx):Infinity,tdy=dy!==0?Math.abs(1/dy):Infinity;
  let tmx=dx>0?(mx+1-px)*tdx:(px-mx)*tdx,tmy=dy>0?(my+1-py)*tdy:(py-my)*tdy,t=0;
  for(;;){
    if(tmx<tmy){t=tmx;tmx+=tdx;mx+=sx;}else{t=tmy;tmy+=tdy;my+=sy;}
    if(t>maxD){fovRayWall=-1;return maxD;}
    if(mx<0||my<0||mx>=g.w||my>=g.h){fovRayWall=-1;return t;}
    if(blocksSight(g,mx,my)){fovRayWall=my*g.w+mx;return t;}
  }
}
// Dunkelheit je Zelle: 1 im Dunkeln, 0 im Hellen. Am Rand einer Dunkelzone ein Saum von einem Feld,
// am Rand eines dunklen Raums eine harte Kante.
function fovDarkSource(){return worldZone==='level0'?level0DarkMap():null;}
function buildFovDark(g){
  const m=fovDarkSource();
  fovDarkKey=m;fovDark=new Float32Array(fovLightW*fovLightH);
  if(!m||m.length!==g.w*g.h)return;
  const w=g.w,h=g.h,inv=1/FOV_CELL;
  const soft=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&m[y*w+x]===1?1:0;
  for(let ty=0;ty<h;ty++)for(let tx=0;tx<w;tx++){
    const k=m[ty*w+tx];
    if(k===2){
      for(let j=0;j<FOV_CELL;j++)
        fovDark.fill(1,(ty*FOV_CELL+j)*fovLightW+tx*FOV_CELL,(ty*FOV_CELL+j)*fovLightW+tx*FOV_CELL+FOV_CELL);
      continue;
    }
    let near=k===1;
    for(let dy=-1;dy<=1&&!near;dy++)for(let dx=-1;dx<=1;dx++)if(soft(tx+dx,ty+dy)){near=true;break;}
    if(!near)continue;
    for(let cj=0;cj<FOV_CELL;cj++){
      const uy=ty+(cj+.5)*inv-.5,iy=Math.floor(uy),fy=uy-iy,row=(ty*FOV_CELL+cj)*fovLightW+tx*FOV_CELL;
      for(let ci=0;ci<FOV_CELL;ci++){
        const ux=tx+(ci+.5)*inv-.5,ix=Math.floor(ux),fx=ux-ix;
        const a=soft(ix,iy)+(soft(ix+1,iy)-soft(ix,iy))*fx,b=soft(ix,iy+1)+(soft(ix+1,iy+1)-soft(ix,iy+1))*fx;
        fovDark[row+ci]=fovSmooth(a+(b-a)*fy);
      }
    }
  }
}
// Ohne Sichtfeld-Nebel: nur die weiche Dunkelkarte, fuer den Lichtschein der Taschenlampe.
// fovLight bleibt leer; schaltet der Nebel ein, legt updateFovLight alles neu an.
function ensureFovDark(){
  const g=getActiveGrid(worldZone);
  if(fovLightW!==g.w*FOV_CELL||fovLightH!==g.h*FOV_CELL||!fovDark){
    fovLightW=g.w*FOV_CELL;fovLightH=g.h*FOV_CELL;fovLightRows=null;buildFovDark(g);
  }
  else if(fovDarkKey!==fovDarkSource())buildFovDark(g);
}
// Helligkeit eines Punkts, wenn Jonas in der Dunkelheit k steht.
function fovMixShape(cs,d,R,k){
  if(k<=0)return fovLitShape(cs,d);
  if(k>=1)return fovShape(cs,d,R);
  const a=fovLitShape(cs,d);
  return a+(fovShape(cs,d,R)-a)*k;
}
// Wert von fovDark unter Jonas.
function darkAtPlayer(){
  const pci=Math.min(fovLightW-1,Math.max(0,Math.floor(player.x*FOV_CELL))),
    pcj=Math.min(fovLightH-1,Math.max(0,Math.floor(player.y*FOV_CELL)));
  return fovDark[pcj*fovLightW+pci];
}
// Dunkelheit am Standort (cur) folgt kv langsam. An Tueren und in dunklen Raeumen wechselt die Stimmung
// fast sofort: harter Hell-Dunkel-Kontrast.
function adaptViewDark(cur,kv,dt){
  const ptx=Math.floor(player.x),pty=Math.floor(player.y),
    hard=worldZone==='level0'&&(darkKindAt(ptx,pty)===2||(MAP0[pty]&&MAP0[pty][ptx]==='D'));
  return cur===null||Math.abs(kv-cur)<0.002?kv:cur+(kv-cur)*(1-Math.exp(-dt/(hard?FOV_ADAPT_HARD_MS:FOV_ADAPT_MS)));
}
function updateFovLight(now){
  const g=getActiveGrid(worldZone);
  if(g.rows!==fovLightRows||!fovLight){
    fovLightRows=g.rows;fovLightW=g.w*FOV_CELL;fovLightH=g.h*FOV_CELL;
    fovLight=new Float32Array(fovLightW*fovLightH);fovLightT=new Float64Array(g.w*g.h).fill(now);
    fovTileLit=new Uint8Array(g.w*g.h);fovWallLvl=new Float32Array(g.w*g.h);fovSeenLvl=new Float32Array(g.w*g.h);
    fovViewAng=null;fovLastNow=null;fovViewDark=null;
    buildFovDark(g);
  }else if(fovDarkKey!==fovDarkSource())buildFovDark(g);
  const dt=fovLastNow===null?16.7:clamp(now-fovLastNow,0,100);fovLastNow=now;
  const target=Math.atan2(fovDirY,fovDirX);
  if(fovViewAng===null)fovViewAng=target;
  let diff=target-fovViewAng;while(diff>Math.PI)diff-=2*Math.PI;while(diff<-Math.PI)diff+=2*Math.PI;
  fovViewAng+=diff*(1-Math.exp(-dt/FOV_TURN_MS));
  const dx=Math.cos(fovViewAng),dy=Math.sin(fovViewAng);fovViewX=dx;fovViewY=dy;
  fovViewDark=adaptViewDark(fovViewDark,darkAtPlayer(),dt);
  const vd=fovViewDark,R=getFogRadius(),RD=R*FOV_FWD,RM=vd>=1?RD:Math.max(RD,FOV_LIT_REACH),
    SC=vd>=1?FOV_DARK_COS:FOV_LIT_COS;
  const px=player.x,py=player.y,gw=g.w;
  const solid=(x,y)=>x<0||y<0||x>=g.w||y>=g.h||blocksSight(g,x,y);
  fovWallLvl.fill(0);
  for(let b=0;b<FOV_RAYS;b++){
    const p=(b+.5)*4/FOV_RAYS,q=Math.floor(p),r=p-q;
    let rx=q===0?1-r:(q===1?-r:(q===2?r-1:r)),ry=q===0?r:(q===1?1-r:(q===2?-r:r-1));
    const n=hyp(rx,ry);rx/=n;ry/=n;
    const cs=rx*dx+ry*dy,h=fovCastRay(g,px,py,rx,ry,cs>SC?RM+1:FOV_NEAR+1);
    fovRayHit[b]=h;
    if(fovRayWall>=0){const v=fovMixShape(cs,h,R,vd);if(v>fovWallLvl[fovRayWall])fovWallLvl[fovRayWall]=v;}
  }
  const tx0=Math.max(0,Math.floor(camX/tile)-1),tx1=Math.min(g.w,Math.ceil((camX+VIEW_W)/tile)+1);
  const ty0=Math.max(0,Math.floor(camY/tile)-1),ty1=Math.min(g.h,Math.ceil((camY+VIEW_H)/tile)+1);
  // Wand in der Innenecke: so hell wie die schwaecher beleuchtete ihrer beiden Nachbarwaende.
  for(let ty=ty0;ty<ty1;ty++)for(let tx=tx0;tx<tx1;tx++){
    const wi=ty*gw+tx;
    if(!solid(tx,ty)||fovWallLvl[wi]>=FOV_SEEN)continue;
    for(let c=0;c<4;c++){
      const sx=c&1?-1:1,sy=c&2?-1:1;
      if(!solid(tx+sx,ty)||!solid(tx,ty+sy)||solid(tx+sx,ty+sy))continue;
      const v=Math.min(fovWallLvl[wi+sx],fovWallLvl[wi+sy*gw]);
      if(v>fovWallLvl[wi])fovWallLvl[wi]=v;
    }
  }
  const inv=1/FOV_CELL,binK=FOV_RAYS/4;
  for(let ty=ty0;ty<ty1;ty++)for(let tx=tx0;tx<tx1;tx++){
    const wi=ty*gw+tx,wall=solid(tx,ty);
    const cvx=tx+.5-px,cvy=ty+.5-py,dc=hyp(cvx,cvy);
    // Feld sicher ausserhalb des Blicks (zu weit, oder hinter Jonas ausserhalb des kleinen Kreises): Licht ist 0.
    const out=wall?fovWallLvl[wi]<FOV_SEEN:(dc>RM+0.75||(dc>FOV_NEAR+1.65&&cvx*dx+cvy*dy+0.8<SC*dc));
    if(out&&!fovTileLit[wi]){fovLightT[wi]=now;fovSeenLvl[wi]=0;continue;}
    const tdt=Math.max(0,now-fovLightT[wi]);fovLightT[wi]=now;
    const kin=1-Math.exp(-tdt/FOV_TAU_IN),kout=1-Math.exp(-tdt/FOV_TAU_OUT);
    let maxL=0,maxV=0;
    for(let cj=0;cj<FOV_CELL;cj++){
      const row=(ty*FOV_CELL+cj)*fovLightW+tx*FOV_CELL,vy=ty+(cj+.5)*inv-py;
      for(let ci=0;ci<FOV_CELL;ci++){
        let V=wall&&!out?1:0;
        if(!wall&&!out){
          const vx=tx+(ci+.5)*inv-px,d=hyp(vx,vy);
          if(d<=RM){
            V=fovMixShape(d>1e-6?(vx*dx+vy*dy)/d:1,d,R,vd);
            if(V>0.003){
              let bc=Math.floor(fovDiamond(vx,vy)*binK);if(bc>=FOV_RAYS)bc=FOV_RAYS-1;
              let w=0;
              for(let s=0;s<7;s++){
                let bb=bc+s-3;
                if(bb<0)bb+=FOV_RAYS;else if(bb>=FOV_RAYS)bb-=FOV_RAYS;
                if(d<=fovRayHit[bb])w+=FOV_SOFT[s];
              }
              V*=w/FOV_SOFT_SUM;
            }
          }
        }
        const l=fovLight[row+ci],nl=V>l?l+(V-l)*kin:l+(V-l)*kout;
        fovLight[row+ci]=nl;if(nl>maxL)maxL=nl;if(V>maxV)maxV=V;
      }
    }
    fovTileLit[wi]=maxL>0.002?1:0;
    const sl=fovSeenLvl[wi];
    fovSeenLvl[wi]=maxV>sl?sl+(maxV-sl)*kin:sl+(maxV-sl)*(1-Math.exp(-tdt/FOV_TAU_SEEN_OUT));
  }
}
function fovLightAtTile(tx,ty){
  if(!fovLight||tx<0||ty<0||tx*FOV_CELL>=fovLightW||ty*FOV_CELL>=fovLightH)return 0;
  if(!fovTileLit[ty*(fovLightW/FOV_CELL)+tx])return 0;
  let m=0;
  for(let j=0;j<FOV_CELL;j++){
    const row=(ty*FOV_CELL+j)*fovLightW+tx*FOV_CELL;
    for(let i=0;i<FOV_CELL;i++)if(fovLight[row+i]>m)m=fovLight[row+i];
  }
  return m;
}
// Deckkraft fuer Personen, Wesen und Gegenstaende:
// sichtbar, sobald ihr Feld beruehrt wird, schnell ein- und ausgeblendet.
function seenAlpha(x,y){
  const tx=Math.floor(x),ty=Math.floor(y);
  if(fovActive()){
    const w=fovLightW/FOV_CELL;
    return fovSeenLvl&&tx>=0&&ty>=0&&tx<w&&ty*FOV_CELL<fovLightH?fovSmooth(fovSeenLvl[ty*w+tx]/0.45):0;
  }
  if(!fogZone())return 1;
  return simpleSeen&&tx>=0&&ty>=0&&tx<simpleW&&ty*simpleW<simpleSeen.length?simpleSeen[ty*simpleW+tx]:0;
}
function seenNow(x,y){return seenAlpha(x,y)>0.01;}
function drawAlpha(al,fn){
  if(al<=0.01)return;
  if(al>=1){fn();return;}
  ctx.save();ctx.globalAlpha*=al;fn();ctx.restore();
}
// Zeichnet fn mit der Deckkraft des Felds bei (x,y); unsichtbar bleibt es ungezeichnet.
function drawSeen(x,y,fn){drawAlpha(seenAlpha(x,y),fn);}

/* SICHTBARKEIT DER BACTERIA (NUR ANZEIGE) */
// Die Bacteria ist gross: sichtbar, sobald irgendein Teil ihres Koerpers im Blick ist, nicht nur das Feld unter ihr.
// Jagt sie Jonas, bleibt sie nach dem letzten Blick CHASER_HOLD_MS voll sichtbar und blendet dann aus;
// bis CHASER_FEEL Felder hinter ihm spuert er sie bei freier Linie. Sonst flackert sie, wenn er vor ihr wegrennt.
// Reiner Anzeigezustand, Zeit aus performance.now().
const CHASER_HOLD_MS=1500,CHASER_FADE_MS=700,CHASER_FEEL=4;
const BACTERIA_BODY=[[0,0],[-.6,0],[.6,0],[0,-.8],[-.5,-.8],[.5,-.8]];
const bacteriaVis={a:0,seen:-1e9,t:0};
function bacteriaAlpha(now){
  let a=0;
  for(const [ox,oy] of BACTERIA_BODY)a=Math.max(a,seenAlpha(bacteria.x+ox,bacteria.y+oy));
  const hunting=(bacteria.state==='chase'||bacteria.state==='detected'||bacteria.state==='search')&&
  bacteria.targetKind!=='markus';
  if(hunting&&hyp(bacteria.x-player.x,bacteria.y-player.y)<CHASER_FEEL&&
  fovLineOpen(getActiveGrid(worldZone),player.x,player.y,bacteria.x,bacteria.y))a=1;
  const v=bacteriaVis,dt=clamp(now-v.t,0,250);v.t=now;
  if(a>=0.5)v.seen=now;
  if(a>=v.a||!hunting)v.a=a;
  else if(now-v.seen>CHASER_HOLD_MS)v.a=Math.max(a,v.a-dt/CHASER_FADE_MS);
  return v.a;
}

/* SICHTFELD-NEBEL: SCHLEIER UND UMRISSE DES ERINNERTEN (NUR ANZEIGE) */
// Sichtfeld-Nebel: nie Gesehenes fast deckend, Erinnertes weniger, Gesehenes frei.
// Steht Jonas im Hellen, liegt ueber allem ausserhalb des Blicks grauer Nebel: ungleich dicht, langsam treibend,
// nahe bei Jonas duenner als in der Ferne. Erinnertes behaelt zarte Umrisse.
// Steht er im Dunkeln, ist alles schwarz verhangen, auch der Lichtkegel etwas. Abseits der Blickachse ist es
// dichter, damit es geradeaus am hellsten wirkt. Erinnerte helle Bereiche bleiben etwas heller als Dunkelzonen.
// Beim Wechsel blendet fovViewDark zwischen beiden.
// Eine kleine Ebene mit einem Bildpunkt je Lichtzelle, bilinear hochskaliert.
const FOV_LIT_MEM_NEAR=0.62,FOV_LIT_MEM_FAR=0.86,FOV_LIT_NEW=0.96,
  FOV_LIT_RGB_LO=[124,126,121],FOV_LIT_RGB_HI=[198,200,195];
// Schleier im Lichtkegel: auf dunklem Boden FOV_DARK_VEIL, auf hellem FOV_LIT_VEIL
// (dort scheint die eigene Beleuchtung).
const FOV_DARK_MEM=0.885,FOV_DARK_MEM_LIT=0.91,FOV_DARK_NEW=0.98,FOV_DARK_VEIL=0.04,FOV_LIT_VEIL=0.05,
  FOV_DARK_RGB=[6,7,5];
// Nebelschwaden: Rauschgitter mit einem Wert je FOV_NOISE_TILES Feldern, wiederholt sich alle FOV_NOISE_N Punkte.
// Zwei Lagen treiben gegeneinander und schwingen leicht hin und her: der Nebel wabert.
const FOV_NOISE_N=32,FOV_NOISE_TILES=2.5,FOV_NOISE_DRIFT=0.00025;
const fovNoise=Float32Array.from({length:FOV_NOISE_N*FOV_NOISE_N},()=>Math.random());
function fovNoiseAt(x,y){
  const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,N=FOV_NOISE_N;
  const x0=(ix%N+N)%N,y0=(iy%N+N)%N,x1=(x0+1)%N,y1=(y0+1)%N;
  const sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
  const a=fovNoise[y0*N+x0]+(fovNoise[y0*N+x1]-fovNoise[y0*N+x0])*sx;
  const b=fovNoise[y1*N+x0]+(fovNoise[y1*N+x1]-fovNoise[y1*N+x0])*sx;
  return a+(b-a)*sy;
}
const fovFillCache=new Map();
function fovFill(p){
  let s=fovFillCache.get(p);
  if(!s){
    if(fovFillCache.size>4096)fovFillCache.clear();
    s='rgba('+(p&255)+','+(p>>>8&255)+','+(p>>>16&255)+','+((p>>>24)/255)+')';
    fovFillCache.set(p,s);
  }
  return s;
}
function drawFovShade(){
  if(!fovActive()||!fovLight)return;
  const g=getActiveGrid(worldZone),
    set=exploredSetOf(worldZone);
  const RM=getFogRadius()*FOV_FWD,px=player.x,py=player.y,inv=1/FOV_CELL;
  const cx0=Math.max(0,Math.floor(camX/FOV_CPX)-1),cy0=Math.max(0,Math.floor(camY/FOV_CPX)-1);
  const cw=Math.min(fovLightW-cx0,Math.ceil(VIEW_W/FOV_CPX)+3),ch=Math.min(fovLightH-cy0,Math.ceil(VIEW_H/FOV_CPX)+3);
  if(cw<=0||ch<=0)return;
  if(!fovShadeImg||fovShadeImg.width!==cw||fovShadeImg.height!==ch){
    fovShadeC.width=cw;fovShadeC.height=ch;fovShadeImg=fovShadeX.createImageData(cw,ch);
    fovShadePx=new Uint32Array(fovShadeImg.data.buffer);
  }
  // Erkundet oder nicht, einmal je Feld (mit einem Feld Rand). Der Uebergang zu nie Gesehenem liegt weich
  // in der aeusseren Haelfte der erkundeten Felder.
  const kx0=Math.floor(cx0*inv)-1,ky0=Math.floor(cy0*inv)-1,
    kw=Math.floor((cx0+cw-1)*inv)-kx0+3,kh=Math.floor((cy0+ch-1)*inv)-ky0+3;
  const known=new Uint8Array(kw*kh);
  for(let y=0;y<kh;y++)for(let x=0;x<kw;x++)known[y*kw+x]=set.has((kx0+x)+','+(ky0+y))?1:0;
  const vd=fovViewDark,lv=1-vd,drift=fovLastNow*FOV_NOISE_DRIFT,nk=1/FOV_NOISE_TILES,R2=FOV_LIT_REACH*FOV_LIT_REACH;
  // Der Nebel selbst (Dichte vor dem Licht und Farbe) aendert sich nur ueber halbe Felder: er wird auf einem Gitter
  // je 2 x 2 Zellen berechnet, je Zelle nur gemischt. Die Verwirbelung ist je eine Sinuswelle ueber Zeilen und Spalten.
  const nw=(cw>>1)+2,nh=(ch>>1)+2,fogA=new Float32Array(nw*nh),fogC=new Uint32Array(nw*nh);
  const t=drift*4,sx=new Float32Array(nw);
  for(let h=0;h<nw;h++)sx[h]=0.35*Math.sin((cx0+h*2)*inv*0.9-t);
  for(let v=0;v<nh;v++){
    const cj=cy0+v*2,y=(cj+.5)*inv,vy=y-py,sy=0.35*Math.sin(y*0.8+t*0.7),ay=y*nk;
    const ty=Math.floor(y),uy=y-.5,iy=Math.floor(uy),fy=uy-iy,ry0=(iy-ky0)*kw,ry1=ry0+kw,
      lrow=Math.min(cj,fovLightH-1)*fovLightW;
    for(let h=0;h<nw;h++){
      const ci=cx0+h*2,x=(ci+.5)*inv,vx=x-px;
      let kn=0;
      if(known[(ty-ky0)*kw+Math.floor(x)-kx0]){
        const ux=x-.5,ix=Math.floor(ux),fx=ux-ix,c0=ix-kx0;
        const a=known[ry0+c0]+(known[ry0+c0+1]-known[ry0+c0])*fx,b=known[ry1+c0]+(known[ry1+c0+1]-known[ry1+c0])*fx;
        kn=fovSmooth((a+(b-a)*fy)*2-1);
      }
      let al=0,r=FOV_DARK_RGB[0],gg=FOV_DARK_RGB[1],bb=FOV_DARK_RGB[2];
      if(lv>0){
        const ax=x*nk+sy,by=ay+sx[h];
        const n=0.62*fovNoiseAt(ax+drift,by-drift*0.6)+0.38*fovNoiseAt(ax*2.3-drift*1.7,by*2.3+drift);
        const mem=(FOV_LIT_MEM_NEAR+(FOV_LIT_MEM_FAR-FOV_LIT_MEM_NEAR)*fovSmooth((vx*vx+vy*vy)/R2))*(0.78+0.44*n);
        al=Math.min(1,mem+(FOV_LIT_NEW+0.08*n-mem)*(1-kn))*lv;
        r=r*vd+(FOV_LIT_RGB_LO[0]+(FOV_LIT_RGB_HI[0]-FOV_LIT_RGB_LO[0])*n)*lv;
        gg=gg*vd+(FOV_LIT_RGB_LO[1]+(FOV_LIT_RGB_HI[1]-FOV_LIT_RGB_LO[1])*n)*lv;
        bb=bb*vd+(FOV_LIT_RGB_LO[2]+(FOV_LIT_RGB_HI[2]-FOV_LIT_RGB_LO[2])*n)*lv;
      }
      if(vd>0){
        const dm=(FOV_DARK_MEM_LIT+(FOV_DARK_MEM-FOV_DARK_MEM_LIT)*fovDark[lrow+Math.min(ci,fovLightW-1)])*vd;
        al+=dm+(FOV_DARK_NEW*vd-dm)*(1-kn);
      }
      fogA[v*nw+h]=al>1?1:al;
      fogC[v*nw+h]=(bb+.5|0)<<16|(gg+.5|0)<<8|(r+.5|0);
    }
  }
  for(let j=0;j<ch;j++){
    const cj=cy0+j,vy=(cj+.5)*inv-py,lrow=cj*fovLightW,fy=(j&1)*.5,qr=(j>>1)*nw,krow=((cj>>3)-ky0)*kw-kx0;
    for(let i=0;i<cw;i++){
      // Licht nimmt den Nebel nur von erkundeten Feldern. Was die Spiellogik noch nicht entdeckt hat, bleibt verhangen,
      // sonst schiene dort die schwarze Kachel fuer Unerkundetes durch.
      const ci=cx0+i,l=known[krow+(ci>>3)]?fovLight[lrow+ci]:0;
      // Ganz Gesehenes im Hellen bleibt leer: glatte Flaeche, die nicht hochskaliert werden muss.
      if(l>0.995&&vd<=0){fovShadePx[j*cw+i]=0;continue;}
      const q=qr+(i>>1),fx=(i&1)*.5;
      const na=fogA[q]+(fogA[q+1]-fogA[q])*fx,nb=fogA[q+nw]+(fogA[q+nw+1]-fogA[q+nw])*fx;
      let al=(na+(nb-na)*fy)*(1-l);
      if(vd>0&&l>0.01){
        const vx=(ci+.5)*inv-px,d=hyp(vx,vy);
        al+=(FOV_LIT_VEIL+(FOV_DARK_VEIL-FOV_LIT_VEIL)*fovDark[lrow+ci])*vd*l;
        if(d>1e-6)al+=0.14*vd*l*(1-fovSmooth(((vx*fovViewX+vy*fovViewY)/d-0.75)/0.25)*fovSmooth(1-d/RM));
        if(al>1)al=1;
      }
      fovShadePx[j*cw+i]=((al*255+.5|0)<<24|fogC[q])>>>0;
    }
  }
  fovShadeX.putImageData(fovShadeImg,0,0);
  // Hochskalieren mit Glaettung ist teuer. Es geschieht darum in Spielaufloesung auf fovFogC, das danach ohne
  // Glaettung verdoppelt ins Bild kommt. Felder, deren Zellen samt Rand alle gleich sind, werden als einfache
  // Flaeche gefuellt (gleiches Ergebnis); nur weiche Felder kommen aus der skalierten Ebene.
  const ft0=Math.floor(cx0*inv),ft1=Math.floor((cx0+cw-1)*inv),fr0=Math.floor(cy0*inv),fr1=Math.floor((cy0+ch-1)*inv);
  const flatPx=(tx,ty)=>{
    const i0=Math.max(0,tx*FOV_CELL-1-cx0),i1=Math.min(cw-1,tx*FOV_CELL+FOV_CELL-cx0);
    const j0=Math.max(0,ty*FOV_CELL-1-cy0),j1=Math.min(ch-1,ty*FOV_CELL+FOV_CELL-cy0);
    const a=fovShadePx[j0*cw+i0];
    for(let j=j0;j<=j1;j++){const r=j*cw;for(let i=i0;i<=i1;i++)if(fovShadePx[r+i]!==a)return -1;}
    return a;
  };
  const bx0=cx0*FOV_CPX,by0=cy0*FOV_CPX,bx1=(cx0+cw)*FOV_CPX,by1=(cy0+ch)*FOV_CPX;
  const flush=(t0,t1,ty,a)=>{
    const x0=Math.max(bx0,t0*tile),x1=Math.min(bx1,t1*tile),y0=Math.max(by0,ty*tile),y1=Math.min(by1,(ty+1)*tile);
    if(x1<=x0||y1<=y0||(a>=0&&a>>>24===0))return;
    if(a>=0){k.fillStyle=fovFill(a);k.fillRect(x0,y0,x1-x0,y1-y0);return;}
    const si0=Math.max(0,t0*FOV_CELL-1-cx0),si1=Math.min(cw,t1*FOV_CELL+1-cx0);
    const sj0=Math.max(0,ty*FOV_CELL-1-cy0),sj1=Math.min(ch,ty*FOV_CELL+FOV_CELL+1-cy0);
    k.save();k.beginPath();k.rect(x0,y0,x1-x0,y1-y0);k.clip();
    k.drawImage(fovShadeC,si0,sj0,si1-si0,sj1-sj0,(cx0+si0)*FOV_CPX,(cy0+sj0)*FOV_CPX,(si1-si0)*FOV_CPX,(sj1-sj0)*FOV_CPX);
    k.restore();
  };
  const cxr=Math.round(camX),cyr=Math.round(camY),k=fovFogX;
  k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,VIEW_W,VIEW_H);k.setTransform(1,0,0,1,-cxr,-cyr);
  k.imageSmoothingEnabled=true;k.imageSmoothingQuality='low';
  for(let ty=fr0;ty<=fr1;ty++){
    let start=ft0,runA=flatPx(ft0,ty);
    for(let tx=ft0+1;tx<=ft1+1;tx++){
      const a=tx<=ft1?flatPx(tx,ty):-2;
      if(a!==runA||a===-2){flush(start,tx,ty,runA);start=tx;runA=a;}
    }
  }
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(fovFogC,cxr,cyr,VIEW_W,VIEW_H);
  if(fovViewDark<1)drawFovOutlines(g,set,Math.max(0,ft0),Math.min(g.w-1,ft1),Math.max(0,fr0),Math.min(g.h-1,fr1));
  ctx.restore();
}
// Zarte Umrisse des Erinnerten, wenn Jonas im Hellen steht: Wandkanten zum Boden,
// besondere Felder, Fallgruben, Gegenstaende,
// Moebel und das geparkte Kart. Nur erkundete Felder ausserhalb der Dunkelzonen. Jeder Umriss blendet mit dem
// Licht seines Felds und mit der Dunkelheit am Standort aus; dafuer gibt es acht Pfade mit gestufter Deckkraft.
const FOV_OUTLINE_STEPS=8,FOV_OUTLINE_ALPHA=0.4;
function drawFovOutlines(g,set,x0,x1,y0,y1){
  const paths=[],wall=(x,y)=>x<0||y<0||x>=g.w||y>=g.h||g.rows[y][x]==='#';
  const pathAt=(x,y)=>{
    if(x<x0||x>x1||y<y0||y>y1||!set.has(x+','+y)||fovDarkAt(x,y))return null;
    const s=Math.floor((1-fovLightAtTile(x,y))*FOV_OUTLINE_STEPS);
    if(s<=0)return null;
    return paths[s]||(paths[s]=new Path2D());
  };
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
    const ch=g.rows[ty][tx];
    if(ch==='.')continue;
    const p=pathAt(tx,ty);
    if(!p)continue;
    const X=tx*tile,Y=ty*tile;
    if(ch==='#'){
      if(!wall(tx,ty-1)){p.moveTo(X,Y+1);p.lineTo(X+tile,Y+1);}
      if(!wall(tx,ty+1)){p.moveTo(X,Y+tile-1);p.lineTo(X+tile,Y+tile-1);}
      if(!wall(tx-1,ty)){p.moveTo(X+1,Y);p.lineTo(X+1,Y+tile);}
      if(!wall(tx+1,ty)){p.moveTo(X+tile-1,Y);p.lineTo(X+tile-1,Y+tile);}
    }else p.rect(X+4,Y+4,tile-8,tile-8);
  }
  if(worldZone==='level0'){
    for(const f of pitfalls){const p=pathAt(f.x,f.y);if(p)p.rect(f.x*tile+4,f.y*tile+4,32,32);}
    const k=parkedGolfKart,p=k&&!kartMode?pathAt(Math.floor(k.x),Math.floor(k.y)):null;
    if(p){
      const a=k.heading,cs=Math.cos(a),sn=Math.sin(a),cx=k.x*tile,cy=k.y*tile;
      [[-17,-32],[17,-32],[17,26],[-17,26]].forEach(([u,v],i)=>{
        const x=cx+u*cs-v*sn,y=cy+u*sn+v*cs;
        if(i)p.lineTo(x,y);else p.moveTo(x,y);
      });
      p.closePath();
    }
  }else if(worldZone==='fun'){
    for(const t of FUN_TABLES){const p=pathAt(t.x,t.y);if(p)p.rect(t.x*tile+2,t.y*tile+8,42,20);}
  }else if(worldZone==='poolrooms'){
    const p=pathAt(48,6),x=46*tile,y=5*tile;
    if(p){p.rect(x+5,y+2,4*tile-10,15);p.rect(x+tile+4,y+2*tile+3,2*tile-8,20);p.rect(x+2*tile+5,y+2*tile+2,25,24);}
  }
  for(const it of activePickups()){
    const p=pathAt(Math.floor(it.x),Math.floor(it.y));
    if(p){p.moveTo(it.x*tile+9,it.y*tile);p.arc(it.x*tile,it.y*tile,9,0,Math.PI*2);}
  }
  ctx.strokeStyle='#cfcfc6';ctx.lineWidth=1.5;
  for(let s=1;s<=FOV_OUTLINE_STEPS;s++){
    if(!paths[s])continue;
    ctx.globalAlpha=FOV_OUTLINE_ALPHA*(1-fovViewDark)*s/FOV_OUTLINE_STEPS;ctx.stroke(paths[s]);
  }
  ctx.globalAlpha=1;ctx.lineWidth=1;
}
/* EINFACHE SICHT OHNE SICHTFELD-NEBEL: WEICHER NEBELRAND UND ERINNERUNG (NUR ANZEIGE) */
// Je Feld blenden "erkundet" und "gerade gesehen" (fovVisible) kurz ueber; Personen, Wesen und Gegenstaende
// folgen dem Gesehen. Eine Ebene mit einem Bildpunkt je Feldecke deckt Unerkundetes ab und verhaengt Erinnertes
// ausserhalb des Blicks leicht. Bilinear hochskaliert ergibt das weiche Raender.
// Wie beim Sichtfeld-Nebel haengt die Farbe vom Standort von Jonas ab: im Hellen grauer Nebel mit ruhenden
// Schwaden (fovNoiseAt), im Dunkeln die Farbe der unerkundeten Kachel. simpleViewDark blendet zwischen beiden.
const SIMPLE_MEM_LIT=0.55,SIMPLE_MEM_DARK=0.4,SIMPLE_TAU_IN=60,SIMPLE_TAU_OUT=200,SIMPLE_STALE_MS=250;
const SIMPLE_FOG_RGB={level0:[22,23,16],poolrooms:[12,26,30],fun:[23,16,27]};
let simpleRows=null,simpleW=0,simpleH=0,simpleExp=null,simpleSeen=null,simpleT=null,
  simpleViewDark=null,simpleLastNow=null;
const simpleFogC=document.createElement('canvas'),simpleFogX=simpleFogC.getContext('2d');
const simpleFogBC=document.createElement('canvas'),simpleFogBX=simpleFogBC.getContext('2d');
simpleFogBC.width=VIEW_W/2;simpleFogBC.height=VIEW_H/2;
let simpleFogImg=null,simpleFogPx=null;
function updateSimpleSight(now){
  const g=getActiveGrid(worldZone),set=exploredSetOf(worldZone);
  if(g.rows!==simpleRows||g.w!==simpleW||g.h!==simpleH){
    simpleRows=g.rows;simpleW=g.w;simpleH=g.h;
    simpleExp=new Float32Array(g.w*g.h);simpleSeen=new Float32Array(g.w*g.h);simpleT=new Float64Array(g.w*g.h).fill(-1e9);
  }
  // Rand wie beim Zeichnen der Moebel: lange Stuecke ragen bis 6 Felder links und 2 oben ins Bild.
  const x0=Math.max(0,Math.floor(camX/tile)-7),x1=Math.min(g.w-1,Math.floor((camX+VIEW_W)/tile)+2);
  const y0=Math.max(0,Math.floor(camY/tile)-3),y1=Math.min(g.h-1,Math.floor((camY+VIEW_H)/tile)+2);
  // Fast alle Felder haben dasselbe dt: die Faktoren werden nur fuer ein anderes dt neu berechnet.
  let kdt=NaN,kin=0,kout=0;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const i=y*g.w+x,k=x+','+y,e=set.has(k)?1:0,s=fovVisible.has(k)?1:0,dt=now-simpleT[i];
    simpleT[i]=now;
    // Zu lange nicht im Bild: ohne Ueberblendung uebernehmen.
    if(dt>SIMPLE_STALE_MS||dt<0){simpleExp[i]=e;simpleSeen[i]=s;continue;}
    if(dt!==kdt){kdt=dt;kin=1-Math.exp(-dt/SIMPLE_TAU_IN);kout=1-Math.exp(-dt/SIMPLE_TAU_OUT);}
    const sv=simpleSeen[i];
    simpleExp[i]+=(e-simpleExp[i])*kin;
    simpleSeen[i]=sv+(s-sv)*(s>sv?kin:kout);
  }
  // Dunkelheit am Standort, wie in updateFovLight nachgefuehrt.
  ensureFovDark();
  const dt=simpleLastNow===null?16.7:clamp(now-simpleLastNow,0,100);
  simpleLastNow=now;
  simpleViewDark=adaptViewDark(simpleViewDark,darkAtPlayer(),dt);
}
function drawSimpleFog(){
  if(fovActive()||!fogZone()||!simpleSeen)return;
  // Auch ueber den Kartenrand hinaus: dort gilt alles als unerkundet.
  const w=simpleW,h=simpleH,x0=Math.floor(camX/tile)-1,y0=Math.floor(camY/tile)-1;
  const nw=Math.floor((camX+VIEW_W)/tile)+1-x0,nh=Math.floor((camY+VIEW_H)/tile)+1-y0;
  if(!simpleFogImg||simpleFogImg.width!==nw||simpleFogImg.height!==nh){
    simpleFogC.width=nw;simpleFogC.height=nh;simpleFogImg=simpleFogX.createImageData(nw,nh);
    simpleFogPx=new Uint32Array(simpleFogImg.data.buffer);
  }
  const vd=simpleViewDark,lv=1-vd,mem=SIMPLE_MEM_DARK*vd+SIMPLE_MEM_LIT*lv,nk=1/FOV_NOISE_TILES;
  const fogAt=(x,y)=>{
    if(x<0||y<0||x>=w||y>=h)return 1;
    const i=y*w+x,e=simpleExp[i];
    return 1-e+e*(1-simpleSeen[i])*mem;
  };
  const D=SIMPLE_FOG_RGB[worldZone],L0=FOV_LIT_RGB_LO,L1=FOV_LIT_RGB_HI;
  // Bildpunkt (i,j) ist die Feldecke (x0+1+i, y0+1+j): so dicht wie das dichteste ihrer vier Felder.
  for(let j=0;j<nh;j++)for(let i=0;i<nw;i++){
    const x=x0+1+i,y=y0+1+j;
    const a=Math.max(fogAt(x-1,y-1),fogAt(x,y-1),fogAt(x-1,y),fogAt(x,y));
    let r=D[0],gg=D[1],b=D[2];
    if(lv>0){
      const n=0.62*fovNoiseAt(x*nk,y*nk)+0.38*fovNoiseAt(x*nk*2.3,y*nk*2.3);
      r=r*vd+(L0[0]+(L1[0]-L0[0])*n)*lv;gg=gg*vd+(L0[1]+(L1[1]-L0[1])*n)*lv;b=b*vd+(L0[2]+(L1[2]-L0[2])*n)*lv;
    }
    simpleFogPx[j*nw+i]=((a*255+.5|0)<<24|(b+.5|0)<<16|(gg+.5|0)<<8|(r+.5|0))>>>0;
  }
  simpleFogX.putImageData(simpleFogImg,0,0);
  // Glaettendes Hochskalieren ist teuer: es geschieht in Viertelaufloesung (400 x 260) auf simpleFogBC,
  // das danach ohne Glaettung vergroessert ins Bild kommt. Der Nebel ist so weich, dass die Stufen nicht auffallen.
  const cxr=Math.round(camX),cyr=Math.round(camY),k=simpleFogBX;
  k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,VIEW_W/2,VIEW_H/2);k.setTransform(.5,0,0,.5,-cxr/2,-cyr/2);
  k.imageSmoothingEnabled=true;
  k.drawImage(simpleFogC,0,0,nw,nh,(x0+.5)*tile,(y0+.5)*tile,nw*tile,nh*tile);
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(simpleFogBC,cxr,cyr,VIEW_W,VIEW_H);ctx.restore();
}

/* GERAEUSCHSPUREN: HOERBARES AUSSERHALB DES BLICKS (NUR ANZEIGE) */
// Wer sich im Bild, aber ausserhalb des Blickfelds bewegt,
// hinterlaesst verblassende Schritte und kurze Geraeuschwoerter.
// Hinter Waenden oder geschlossenen Tueren bleibt nur das Wort, ungenau verortet.
// Reiner Anzeigezustand aus den Positionen je Bild, nicht im Spielstand.
const SOUND_PRINT_MS=2600,SOUND_WORD_MS=1300,SOUND_STEP=0.5,SOUND_VAGUE=1.5;
const SOUND_COL={danger:'224,82,60',person:'232,220,160'};
let soundZone='',soundTracks={},soundPrints=[],soundWords=[];
function soundSources(){
  const s=[];
  if(worldZone==='level0'){
    if(bacteria.active&&bacteria.state!=='defeated')s.push({
      id:'bacteria',x:bacteria.x,y:bacteria.y,kind:'danger',big:true,words:['schlurf','kratz']
    });
    if(!markusAtBase)s.push({id:'markus',x:markus.x,y:markus.y,kind:'person',words:['tapp','tapp tapp']});
    if(leonFollowing&&!kartMode){
      const l=leonNpc();
      if(l)s.push({id:'leon',x:l.x,y:l.y,kind:'person',words:['tapp','tapp tapp']});
    }
  }else if(worldZone==='poolrooms'){
    if(poolEntity.active)s.push({
      id:'pool',x:poolEntity.x,y:poolEntity.y,kind:'danger',big:true,words:['platsch','blubb']
    });
  }else if(worldZone==='fun')s.push({
    id:'party',x:funPartygoer.x,y:funPartygoer.y,kind:'person',words:['kicher','hihi']
  });
  return s;
}
function drawSoundMarks(now){
  if(soundZone!==worldZone||!fogZone()){soundZone=worldZone;soundTracks={};soundPrints=[];soundWords=[];}
  if(!fogZone())return;
  const onScreen=(x,y)=>x*tile>camX&&x*tile<camX+VIEW_W&&y*tile>camY&&y*tile<camY+VIEW_H;
  for(const s of soundSources()){
    const t=soundTracks[s.id];
    if(!t){soundTracks[s.id]={x:s.x,y:s.y,side:1,word:0};continue;}
    const dx=s.x-t.x,dy=s.y-t.y,d=hyp(dx,dy);
    if(d>3){t.x=s.x;t.y=s.y;continue;}
    if(d<SOUND_STEP)continue;
    t.x=s.x;t.y=s.y;t.side=-t.side;
    if(!onScreen(s.x,s.y)||(s.id==='bacteria'?bacteriaVis.a:seenAlpha(s.x,s.y))>0.05)continue;
    const muffled=!fovLineOpen(getActiveGrid(worldZone),player.x,player.y,s.x,s.y),j=muffled?SOUND_VAGUE:0;
    if(!muffled)soundPrints.push({x:s.x,y:s.y,ux:dx/d,uy:dy/d,side:t.side,t:now,kind:s.kind,big:s.big});
    if(now>=t.word){
      t.word=now+1100;
      soundWords.push({
        x:s.x+(Math.random()*2-1)*j,y:s.y+(Math.random()*2-1)*j,t:now,kind:s.kind,big:s.big,
        text:s.words[Math.floor(Math.random()*s.words.length)]
      });
    }
  }
  soundPrints=soundPrints.filter(p=>now-p.t<SOUND_PRINT_MS);
  soundWords=soundWords.filter(w=>now-w.t<SOUND_WORD_MS);
  ctx.save();
  for(const p of soundPrints){
    const a=(1-(now-p.t)/SOUND_PRINT_MS)*0.85*(1-Math.min(1,seenAlpha(p.x,p.y)*3));
    if(a<=0.01)continue;
    const px=p.x*tile-p.uy*p.side*4,py=p.y*tile+p.ux*p.side*4;
    ctx.fillStyle='rgba('+SOUND_COL[p.kind]+','+a+')';
    ctx.beginPath();ctx.ellipse(px,py,p.big?5:4,p.big?3.5:2.5,Math.atan2(p.uy,p.ux),0,Math.PI*2);ctx.fill();
  }
  ctx.textAlign='center';ctx.lineWidth=3;ctx.lineJoin='round';
  for(const w of soundWords){
    const k=(now-w.t)/SOUND_WORD_MS,a=k<0.15?k/0.15:1-(k-0.15)/0.85;
    ctx.font=(w.big?'bold italic 15px':'bold italic 13px')+' system-ui';
    const x=w.x*tile,y=w.y*tile-14-k*10;
    ctx.strokeStyle='rgba(20,22,20,'+(a*0.75)+')';ctx.strokeText(w.text,x,y);
    ctx.fillStyle='rgba('+SOUND_COL[w.kind]+','+a+')';ctx.fillText(w.text,x,y);
  }
  ctx.textAlign='left';ctx.lineWidth=1;ctx.lineJoin='miter';
  ctx.restore();
}
