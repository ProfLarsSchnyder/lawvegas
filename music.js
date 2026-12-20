'use strict';
// "After Class", an original 16-bar lounge theme for Law Vegas.
// Synthesize the short samples once per pitch. The Web Audio clock handles timing.
const lounge=(()=>{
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
 function paint(){
  const b=$('musicButton');if(!b)return;
  const title='Musik '+(enabled?'ausschalten':'einschalten');
  b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',title);b.title=title
 }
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
 const controls=()=>`<div class="player"><button id="musicButton" class="round" aria-label="Musik ${enabled?'ausschalten':'einschalten'}" title="Musik ${enabled?'ausschalten':'einschalten'}" aria-pressed="${enabled}" onclick="this.focus();lounge.toggle()">${icon('music')}</button>
 <div class="volumeBox"><b>After Class</b><label>Musiklautstärke<input type="range" min="0" max="100" value="${volume()}" oninput="lounge.adjust(this.value)"></label></div></div>`;
 return {toggle,adjust,controls}
})();
