'use strict';
// "After Class", an original 16-bar lounge theme for Law Vegas.
// Synthesize the short samples once per pitch. The Web Audio clock handles timing.
const house=(()=>{
 const bpm=86,beat=60/bpm,rate=24000;
 // Root, passing bass note, chord voicing, optional melodic replies (beat, pitch)
 const chart=[
  [38,45,[53,60,64,69],[[1.55,76],[2.55,74],[3,72]]],
  [43,38,[53,59,64,69],[[.55,71],[2,69]]],
  [36,43,[52,59,62,67],[[1,67],[1.55,71],[2.55,74]]],
  [41,36,[52,57,60,67],[[0,72]]],
  [35,41,[50,57,62,65],[[1.55,69],[2,71],[3,74]]],
  [40,35,[50,56,60,65],[[.55,72],[1.55,68],[3.55,71]]],
  [33,40,[55,59,60,64],[[0,69],[2.55,72],[3,76]]],
  [45,40,[55,61,64,70],[[.55,79],[2,76],[3.55,73]]],
  [38,45,[53,60,64,69],[[0,74],[1.55,72],[2.55,69]]],
  [43,38,[53,59,64,69],[[2,71],[2.55,74],[3,76]]],
  [40,47,[55,62,66,71],[[0,79],[1.55,78],[3,74]]],
  [33,40,[55,61,64,70],[[1.55,73],[2,70]]],
  [38,45,[53,60,64,69],[[0,69],[1.55,72],[2,76]]],
  [43,38,[53,59,63,68],[[.55,75],[1,74],[2.55,71]]],
  [36,43,[52,57,62,67],[[0,72],[2,69],[2.55,67]]],
  [33,40,[55,61,64,69],[[1.55,64],[2.55,67],[3.55,73]]]
 ];
 let ac,output,master,loop,next=0,bar=0,enabled=false;
 const cache=new Map();
 function sample(type,midi=0){
  const key=type+midi;
  if(cache.has(key))return cache.get(key);
  const duration={keys:2.6,bass:1.55,bell:2.45,brush:.37,hat:.16,kick:.34}[type];
  const buf=ac.createBuffer(1,Math.ceil(rate*duration),rate),data=buf.getChannelData(0);
  const angular=2*Math.PI*440*2**((midi-69)/12);
  let last=0,soft=0;
  for(let j=0;j<data.length;j++){
   const t=j/rate,x=t*angular,{sin,exp}=Math;
   let v;
   if(type==='keys'){
    const modulation=.62*exp(-5*t)*sin(2.005*x);
    v=(.73*sin(x+modulation)+.19*sin(1.003*x)+.08*sin(2*x)*exp(-3*t))*exp(-1.95*t)
   }else if(type==='bass'){
    v=(.64*sin(x)+.32*sin(2*x)*exp(-1.7*t)+.09*sin(3*x)*exp(-3*t))*exp(-2.1*t)
   }else if(type==='bell'){
    v=(.78*sin(x)+.15*sin(2.001*x)+.06*sin(3.987*x)*exp(-5*t))*exp(-2.2*t)*(.92+.08*sin(30*t))
   }else if(type==='kick'){
    v=sin(2*Math.PI*(52*t+2.6*(1-exp(-29*t))))*exp(-15*t)
   }else{
    const n=Math.random()*2-1;
    soft+=.36*(n-soft);
    v=type==='brush'?soft*exp(-12*t):(n-last)*.45*exp(-34*t);
    last=n
   }
   data[j]=v*Math.min(1,t/(type==='kick'?.002:.009),Math.max(0,(duration-t)/.07))
  }
  cache.set(key,buf);return buf
 }
 function note(kind,pitch,time,amp){
  const source=ac.createBufferSource(),gain=ac.createGain();
  source.buffer=sample(kind,pitch);gain.gain.value=amp;
  source.connect(gain);gain.connect(output);source.start(time)
 }
 function arrange(n,start){
  const [root,fifth,chord,phrase]=chart[n%chart.length],variant=Math.floor(n/16)%2;
  const at=b=>start+b*beat;
  const comp=(b,a)=>chord.forEach((p,i)=>note('keys',p,at(b)+i*.011,a));
  comp(0,.109);comp(n%2?2.55:1.55,.066);
  if(n%4===2)comp(3.55,.05);
  note('bass',root,at(0),.235);note('bass',fifth,at(2),.166);
  if(n%2)note('bass',chart[(n+1)%16][0]-1,at(3.55),.111);
  if(!variant||n%4>=2)phrase.forEach(([b,p])=>note('bell',p,at(b)+.01,.083));
  else if(n%2)note('keys',chord[1]+12,at(2.55),.09);
  for(let b=0;b<4;b++){
   note('hat',0,at(b),.026);
   if(b%2){note('hat',0,at(b+.58),.017);note('brush',0,at(b)+.015,.083)}
   else note('kick',0,at(b),b?.066:.112)
  }
 }
 function pump(){
  if(!enabled||document.hidden||ac.state!=='running')return;
  if(next<ac.currentTime)next=ac.currentTime+.11;
  while(next<ac.currentTime+.6){arrange(bar++,next);next+=4*beat}
 }
 function volume(){return db.musicLevel??34}
 function adjust(v){
  db.musicLevel=Number(v);
  if(master)master.gain.setTargetAtTime(volume()*.004,ac.currentTime,.035);
  save()
 }
 function stop(){
  enabled=false;clearInterval(loop);
  if(ac){master.gain.setTargetAtTime(0,ac.currentTime,.025);const old=ac;ac=master=output=null;setTimeout(()=>old.close().catch(()=>{}),170)}
 }
 function paint(){}
 async function toggle(){
  if(enabled){stop();paint();return}
  try{
   ac=new AudioContext();const current=ac;
   master=ac.createGain();master.gain.value=volume()*.004;master.connect(ac.destination);
   output=ac.createGain();output.connect(master);
   const delay=ac.createDelay(.5),echo=ac.createGain();
   delay.delayTime.value=beat*.5;echo.gain.value=.105;output.connect(delay);delay.connect(echo);echo.connect(master);
   next=0;bar=0;enabled=true;paint();
   await current.resume();
   if(current!==ac)return;
   pump();loop=setInterval(pump,160)
  }catch{stop();paint();toast('Musik konnte in diesem Browser nicht gestartet werden.')}
 }
 document.addEventListener('visibilitychange',()=>{
  if(!enabled)return;
  (document.hidden?ac.suspend():ac.resume()).then(pump).catch(()=>{})
 });
 window.addEventListener('pagehide',()=>{stop();paint()});
 return {toggle,adjust,stop}
})();

// On demand only. One shared selection, streamed directly from Wikimedia Commons.
const lounge=(()=>{
 const tracks=[
  ["Backbay Lounge", "e/e2/Backbay_Lounge_%28ISRC_USUAN1700068%29.mp3"],
  ["Cool Vibes", "6/68/Cool_Vibes_%28ISRC_USUAN1100863%29.mp3"],
  ["George Street Shuffle", "d/df/George_Street_Shuffle_%28ISRC_USUAN1300035%29.mp3"],
  ["Jazz Brunch", "9/9b/Jazz_Brunch_%28ISRC_USUAN1700074%29.mp3"],
  ["Bossa Antigua", "6/60/Bossa_Antigua_%28ISRC_USUAN1700069%29.mp3"],
  ["Apero Hour", "9/94/Apero_Hour_%28ISRC_USUAN1700070%29.mp3"],
  ["Airport Lounge", "0/05/Airport_Lounge_%28ISRC_USUAN1100806%29.mp3"],
  ["Lobby Time", "e/e9/Lobby_Time_%28ISRC_USUAN1600054%29.mp3"],
  ["Ultralounge", "8/8d/Ultralounge_%28ISRC_USUAN1500017%29.mp3"],
  ["Covert Affair", "3/32/Covert_Affair_%28ISRC_USUAN1100795%29.mp3"],
  ["Samba Isobel", "1/13/Samba_Isobel_%28ISRC_USUAN1700071%29.mp3"],
  ["Deuces", "7/77/Deuces_%28ISRC_USUAN1700075%29.mp3"],
  ["Hep Cats", "7/7b/Hep_Cats_%28ISRC_USUAN1500022%29.mp3"],
  ["Long Stroll", "9/9f/Long_Stroll_%28ISRC_USUAN1100174%29.mp3"],
  ["Smooth Lovin", "9/99/Smooth_Lovin_%28ISRC_USUAN1700077%29.mp3"],
  ["Deadly Roulette", "e/ef/Deadly_Roulette_%28ISRC_USUAN1600033%29.mp3"],
  ["Dances and Dames", "0/07/Dances_and_Dames_%28ISRC_USUAN1100595%29.mp3"]
 ];
 const url=()=> 'https://upload.wikimedia.org/wikipedia/commons/'+tracks[index][1];
 const player=new Audio();player.preload='none';
 let index=0,on=false,local=false,loading=false,failures=0,timeout,bridge,token=0;
 const volume=()=>db.musicLevel??34;
 function adjust(v){house.adjust(v);player.volume=volume()/100}
 function display(){return local?'After Class':loading?'Lädt …':tracks[index][0]}
 function update(){
  const b=$('musicButton');if(!b)return;
  b.setAttribute('aria-pressed',String(on));b.title=on?'Musik ausschalten':'Musik einschalten';
  b.setAttribute('aria-label',b.title);$('nowPlaying').textContent=display()
 }
 function stop(){
  on=false;token++;clearTimeout(timeout);clearTimeout(bridge);bridge=null;
  house.stop();player.pause();loading=local=false;update()
 }
 function startHouse(){
  if(!on||local)return;
  local=true;house.toggle();update()
 }
 function waitForTrack(){
  if(!local&&!bridge)bridge=setTimeout(()=>{bridge=null;startHouse()},900)
 }
 function play(){
  const id=++token;clearTimeout(timeout);on=true;loading=true;update();
  function fail(){
   if(id!==token||!on)return;
   if(++failures>=tracks.length){
    token++;player.pause();clearTimeout(timeout);clearTimeout(bridge);bridge=null;
    loading=false;startHouse();toast('Mix nicht erreichbar. Ersatzmusik läuft.');return
   }
   index=(index+1)%tracks.length;play()
  }
  player.onerror=fail;
  player.onplaying=()=>{
   if(id!==token)return;
   clearTimeout(timeout);clearTimeout(bridge);bridge=null;
   if(local)house.stop();
   failures=0;local=loading=false;update()
  };
  player.onended=()=>{if(id===token)next()};
  player.onwaiting=()=>{
   if(id===token&&!loading){
    loading=true;update();waitForTrack();clearTimeout(timeout);timeout=setTimeout(fail,15000)
   }
  };
  if(player.src!==url()||player.error)player.src=url();
  player.volume=volume()/100;
  waitForTrack();timeout=setTimeout(fail,15000);
  player.play().catch(e=>{if(id!==token)return;if(e.name==='NotAllowedError'){stop();toast('Musik bitte nochmals starten.')}else fail()})
 }
 function toggle(){if(on){stop();return}failures=0;play()}
 function next(){index=(index+1)%tracks.length;play()}
 window.addEventListener('pagehide',stop);
 const credits=()=>`<br>Musik · Kevin MacLeod (<a href="https://incompetech.com" target="_blank" rel="noopener">incompetech.com</a>), <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>. Die unveränderten MP3s werden erst beim Einschalten von Wikimedia Commons geladen.<br>${tracks.map(([name,path])=>'<a href="https://commons.wikimedia.org/wiki/File:'+path.split('/').pop()+'" target="_blank" rel="noopener">'+name+'</a>').join(' · ')}<br>Ersatzmusik «After Class» für Law Vegas. `;
 const controls=()=>`<div class="player"><button id="musicButton" class="round" title="Musik ${on?'aus':'ein'}schalten" aria-label="Musik ${on?'aus':'ein'}schalten" aria-pressed="${on}" onclick="this.focus();lounge.toggle()">${icon('music')}</button>
 <div class="volumeBox"><b id="nowPlaying">${display()}</b><label>Musiklautstärke<input type="range" min="0" max="100" value="${volume()}" oninput="lounge.adjust(this.value)"></label>
 <button class="link" onclick="this.focus();lounge.next()">Nächster Titel ${icon('next',16)}</button></div></div>`;
 return {toggle,adjust,next,controls,credits}
})();
