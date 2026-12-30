/* WEB-AUDIO SOUND- & ATMOSPHAEREN-SYSTEM */
let soundEnabled=true,musicEnabled=true,musicVol=0.7,audioCtx=null,ambTimer=0;
let radioPlaying=false,radioTimer=0,radioNoteIndex=0;
let musicNodes=null,musicZone=null,musicGain=null;

function ensureAudio(){
if(!soundEnabled&&!musicEnabled)return null;
if(!audioCtx){
if(window.AudioContext)audioCtx=new AudioContext();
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
else if(kind==='alert'){ // Verstimmte Partytroete: kurzer Anstoss, dann sackt der Ton ab
 playTone(392,0.16,'sawtooth',0.022,30);playTone(415,0.16,'sawtooth',0.018,30);
 setTimeout(()=>{playTone(420,0.7,'sawtooth',0.024,-230);playTone(447,0.7,'sawtooth',0.018,-250);},170);
}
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
