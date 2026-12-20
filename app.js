'use strict';
const $=id=>document.getElementById(id),app=$('app'),modal=$('modal');
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const symbols={
trophy:'M6 3h12v5a6 6 0 0 1-12 0V3Zm0 2H2v1a6 6 0 0 0 6 6m10-7h4v1a6 6 0 0 1-6 6m-4 2v4m-5 3h10m-8 0 1-3h4l1 3',
music:'M9 18V5l12-3v13M9 5v4l12-3M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M21 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
pad:'M6 6h12c3 0 4 8 4 11 0 2-2 3-4 1l-3-3H9l-3 3c-2 2-4 1-4-1 0-3 1-11 4-11Z M6 11h4m-2-2v4m8-2h.1m2-2h.1',
stats:'M3 3v18h18M8 16v-5m5 5V6m5 10V9',
teach:'m2 9 10-5 10 5-10 5L2 9Zm4 3v5q6 5 12 0v-5m4-3v7',
sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8m3-11q7 7 0 14',
mute:'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',
help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 1.5V14m0 3h.01',
play:'M7 4.5v15L20 12Z',down:'m6 9 6 6 6-6',x:'m6 6 12 12M18 6 6 18',back:'m10 5-7 7 7 7M3 12h18',
lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',check:'m4 12 5 5L20 6',
next:'M3 12h18m-7-7 7 7-7 7',shuffle:'M3 6h3c5 0 6 12 12 12h3m-4-4 4 4-4 4M3 18h3q2 0 4-3m4-7q2-2 4-2h3m-4-4 4 4-4 4'
};
const icon=(name,n=20)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="'+(name==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="'+symbols[name]+'"/></svg>';
const colors=['#3eeec0','#cd92ff','#ff627d','#ffc052','#ff60bd','#53beff','#ff9451','#37ecf2'];
const mark=`<svg class="mark" role="img" aria-label="Law Vegas" viewBox="0 0 470 132">
<defs><linearGradient id="silver" x2="0" y2="1"><stop stop-color="white"/><stop offset=".6" stop-color="#fffbff"/><stop offset="1" stop-color="#b9abef"/></linearGradient>
<filter id="glow" x="-40%" y="-90%" width="180%" height="280%"><feGaussianBlur stdDeviation="5"/></filter>
<path id="writing" d="M190 39 Q203 8 215 18 Q220 22 217 42 L211 97 Q232 50 271 16 Q288 2 283 20 Q280 31 261 48 M233 82 Q263 76 266 60 Q264 50 251 60 Q228 81 241 91 Q253 97 274 74 M311 53 Q306 43 292 54 Q265 78 277 86 Q287 91 311 56 L292 103 Q272 145 264 121 Q262 109 299 91 Q314 83 327 65 M358 48 Q352 38 338 48 Q314 69 320 79 Q327 89 359 47 Q340 86 359 75 Q372 67 385 51 M404 43 Q412 30 393 38 Q371 48 388 57 Q410 68 375 76 Q362 78 375 69 M238 111 Q340 81 429 85 Q399 87 358 98"/>
</defs>
<g transform="translate(19 21) skewX(-10)" fill="url(#silver)"><path fill-rule="evenodd" d="M3 0H23V66H49V84H3Z M44 84L64 0H92L110 84H89L86 68H67L64 84ZM70 52H83L77 17Z M97 0H117L122 55L134 0H150L156 55L166 0H187L166 84H143L139 41L129 84H107Z"/></g>
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><use href="#writing" stroke="#fe0a80" stroke-width="14" filter="url(#glow)"/><use href="#writing" stroke="#f62385" stroke-width="8.5"/><use href="#writing" stroke="#ffb5db" stroke-width="3.7"/></g><path fill="#fff8dd" d="m425 8 2 13 12 3-12 2-2 14-3-14-12-2 12-3Z"/></svg>`;
const chip='<span class="coin" aria-hidden="true">★</span>';
const fmt=n=>n.toLocaleString('de-CH');
const rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)],seq=n=>Array.from({length:n},(_,i)=>i);
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const makePlayer=(name,pin)=>({name,pin,balance:1000,log:[],saved:{},rounds:Array(8).fill(0)});
const makeClass=(code,names,n)=>({code,open:seq(8).map(i=>i<n),people:names.map((a,i)=>makePlayer(a,['4821','7293','1658'][i])),rank:false});
const key='lawvegas_demo_1';
let db,local=true;
try{db=JSON.parse(localStorage.getItem(key))}catch{local=false}
if(!db)db={classes:[makeClass('DEMO',['Alex','Jo','Sam'],8),makeClass('BM26',['Noa','Lou'],2)],c:0,p:0,sound:false,custom:null};
const cls=()=>db.classes[db.c],user=()=>cls().people[db.p],pool=g=>(db.custom||starter)[g];
let view='lobby',filter=-1,game=null,toastID,ctx,animationID;
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{local=false;toast('Browserspeicher nicht verfügbar. Änderungen bleiben nur bis zum Neuladen.')}}
function tone(freq=600,duration=.1){if(!db.sound)return;try{ctx??=new AudioContext();ctx.resume();let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=freq;o.connect(g);g.connect(ctx.destination);g.gain.setValueAtTime(.045,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);o.start();o.stop(ctx.currentTime+duration)}catch{}}
function toast(msg){clearTimeout(toastID);$('note').textContent=msg;toastID=setTimeout(()=>$('note').textContent='',3300)}
function pop(title,html){
 modal.innerHTML='<div class="sheet"><div class="between"><h2>'+esc(title)+'</h2><div class="dialogTools"><button class="round cup" title="Chiprangliste" aria-label="Chiprangliste" onclick="showChipBoard()">'+icon('trophy',18)+'</button><button class="round" aria-label="Schliessen"  onclick="modal.close()">'+icon('x')+'</button></div></div>'+html+'</div>';
 if(!modal.open)modal.showModal()
}
function go(page){clearTimeout(animationID);if(game){game.busy=false;game=null;}modal.close();game=null;view=page;window.scrollTo(0,0);header()}
function header(){
 let u=user();
 if($('chipBoard').open)renderChipBoard();
 $('top').innerHTML=`<div class="bar"><button class="brand" onclick="home(-1)" aria-label="Law Vegas Lobby"><svg width="32" height="36" viewBox="0 0 38 42"><path fill="#ff398d" d="M19 0C14 9 1 14 1 23c0 9 10 13 16 6q0 6-6 11h16q-6-5-6-11c6 7 16 3 16-6C37 14 24 9 19 0Z"/><text x="19" y="28" font-family="Georgia,serif" font-size="23" text-anchor="middle" fill="#fff">§</text></svg>Law<i>Vegas</i></button>
 <nav>${[['lobby','pad','Lobby','home(-1)'],['progress','stats','Fortschritt','progress()'],['teacher','teach','Lehrperson','teacher()']].map(([v,i,t,f])=>`<button onclick="${f}" class="${view===v?'sel':''}">${icon(i)}${t}</button>`).join('')}<button type="button" class="cup openRanking" aria-haspopup="dialog" onclick="showChipBoard()">${icon('trophy')}Rangliste</button></nav>
 <div class="userArea"><button class="wallet" title="Chiprangliste öffnen" onclick="showChipBoard()">${chip}<span id="balance">${fmt(u.balance)}</span></button>
 ${lounge.controls()}
 <button class="round fxButton" aria-label="Spieltöne ${db.sound?'ausschalten':'einschalten'}" title="Spieltöne ${db.sound?'aus':'ein'}schalten" onclick="db.sound=!db.sound;save();tone();header()">${icon(db.sound?'sound':'mute')}</button>
 <button class="profile" onclick="profile()" aria-label="Profil und Klassenzugang"><span class="avatar">${esc(u.name.slice(0,1).toUpperCase())}</span><span>${esc(u.name)}</span>${icon('down',16)}</button></div></div>`
}
function showChipBoard(){
 const board=$('chipBoard');
 renderChipBoard();
 if(!board.open)board.showModal();
 board.scrollTop=0
}
function renderChipBoard(){
 const group=view==='teacher'&&adminPage!=='creator'?db.classes[selectedClass]:cls();
 const players=group.people.slice().sort((a,b)=>b.balance-a.balance||a.name.localeCompare(b.name,'de-CH'));
 let rank=0,own=0;
 const lines=players.map((p,i)=>{
  if(!i||p.balance!==players[i-1].balance)rank=i+1;
  const me=p===user();
  if(me)own=rank;
  return `<li class="chipScore ${me?'self':''}"${me?' aria-current="true"':''}>
   <b class="place medal${Math.min(rank,4)}" aria-label="Rang ${rank}">${rank}</b>
   <span class="scoreName">${esc(p.name)}${me?' <small>Sie</small>':''}</span>
   <strong>${chip}${fmt(p.balance)}</strong></li>`
 }).join('');
 const board=$('chipBoard');
 const content=`<div class="rankCover"><span class="cupArt">${icon('trophy',36)}</span><div>
  <span class="rankClass">Klasse ${esc(group.code)}</span><h2 id="chipBoardTitle">Chiprangliste</h2>
  <span class="rankInfo">${own?'Ihr Rang · '+own+' von '+players.length:players.length+' Profile'}</span></div>
  <button class="round" aria-label="Rangliste schliessen" onclick="$('chipBoard').close()">${icon('x')}</button></div>
  <div class="rankColumns"><span>Rang</span><span>Name</span><span>Chips</span></div>
  <ol class="chipScores" aria-live="polite">${lines}</ol>
  <small class="rankNote">Lokale Demo · Spielstände aus diesem Browser</small>`;
 if(board.open){
  const next=document.createElement('template');next.innerHTML=content;
  for(const sel of ['.rankInfo','.chipScores'])board.querySelector(sel).innerHTML=next.content.querySelector(sel).innerHTML
 }else board.innerHTML=content
}
function home(f=filter){
 filter=f;go('lobby');
 app.innerHTML=`<section class="hero"><div class="wrap">${mark}<p>Grundlagen des Rechts &amp; Personenrecht</p><div class="heroButtons"><button class="cta" id="quick" onclick="quick()">${icon('play',18)} Jetzt spielen</button><button class="btn" onclick="help()">${icon('help',19)} Spielregeln</button></div></div></section>
 <section class="wrap lobby"><div class="between"><h2>Spieltische</h2><div class="filters" id="filters"></div></div><div id="tables" class="tiles"></div></section>`;
 drawTiles(filter)
}
const visible=()=>seq(8).filter(i=>filter<0||Math.floor(i/2)===filter);
function drawTiles(f){
 filter=f;
 $('filters').innerHTML=['Alle Spiele','DL 1','DL 2','DL 3','DL 4'].map((t,i)=>`<button class="tab ${filter===i-1?'on':''}" aria-pressed="${filter===i-1}" onclick="drawTiles(${i-1})" title="${units[i-1]||t}">${t}</button>`).join('');
 $('tables').innerHTML=visible().map(i=>`<button style="--accent:${colors[i]}" class="tile ${cls().open[i]?'':'locked'}" onclick="openGame(${i})"><img src="${art(i)}" alt=""><span class="dl">${cls().open[i]?(user().saved[i]?'Fortsetzen':'DL '+(1+Math.floor(i/2))):'Gesperrt'}</span><span class="tileCopy"><span><b>${titles[i]}</b><small>${esc(topic(i))}</small></span><span class="play">${icon(cls().open[i]?'play':'lock',17)}</span></span></button>`).join('');
 $('quick').disabled=!visible().some(i=>cls().open[i])
}
function art(i){return 'assets/game'+i+'.webp'}
function topic(i){return db.topics?.[i]||topics[i]}
function quick(){const open=visible().filter(i=>cls().open[i]);if(open.length)openGame(open.find(i=>user().saved[i])??open.find(i=>!user().rounds[i])??pick(open))}
function help(){if(game)return rule(game.i);pop('So spielt man Law Vegas',`<p>Jeder Spieltisch beginnt mit einer kurzen Anleitung. Wählen und bestätigen Sie Ihren Einsatz, bevor Karten oder Aufgaben erscheinen. Im Modus «Üben» bleiben Ihre Chips unverändert.</p>
<div class="row">${chip}<strong>1’000 virtuelle Startchips</strong></div><p>Richtige Lösungen bringen einen Vorteil im Spiel. Beim Bingo gilt ein Einsatz für die ganze Karte. Entscheidend für den Lernfortschritt ist Ihre Antwort, unabhängig vom Spielausgang.</p>
<p>Die Doppellektionen (DL) enthalten jeweils zwei Spieltische. Im Bereich «Fortschritt» können Sie Fehler erneut üben.</p>
${units.map((v,i)=>`<button class="btn" onclick="home(${i})">DL ${i+1} · ${v}${icon('next',17)}</button>`).join('')}`)}
function info(){pop('Über die Demo',`<p>Law Vegas für den Rechtsunterricht von Lars Schnyder. Alle Zugänge und die Lehrpersonenansicht sind im Prototyp offen. Bitte nur fiktive Daten verwenden.</p><p>${local?'Spielstände, Freigaben und Inhalte werden ausschliesslich in diesem Browser gespeichert.':'Lokale Speicherung ist hier deaktiviert.'} Es gibt keine Verbindung zu anderen Geräten.</p><p>Die Fälle sind didaktisch vereinfacht. Rechtsgrundlagen bei Fedlex</p><div class="row"><a target="_blank" rel="noopener" href="https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de">ZGB</a><a target="_blank" rel="noopener" href="https://www.fedlex.admin.ch/eli/cc/1999/404/de">Bundesverfassung</a><a target="_blank" rel="noopener" href="https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de">OR</a></div><small>${lounge.credits()} Schriften DM Sans und Barlow Condensed · SIL Open Font License</small>`)}
function profile(){pop('Klassenzugang',`<p>Aktiv als <strong>${esc(user().name)}</strong> in ${esc(cls().code)}. Die Demo speichert Daten nur in diesem Browser. Verwenden Sie keine echten Zugangsdaten.</p>
<form id="signin" class="stack"><label>Klassencode<input name="code" required maxlength="18" placeholder="DEMO"></label><label>Persönlicher Code<input type="password" name="pin" inputmode="numeric" required pattern="[0-9]{4}" maxlength="4" placeholder="••••" autocomplete="off"></label><p class="bad" id="signinErr"></p><button class="cta">Profil öffnen</button></form>
<small>Direkt zu einem der beiden Beispielprofile</small><div class="row"><button class="btn grow" onclick="switchUser(0,0)">DEMO · ${esc(db.classes[0].people[0].name)}</button><button class="btn grow" onclick="switchUser(1,0)">BM26 · ${esc(db.classes[1].people[0].name)}</button></div><button class="link" onclick="info()">Infos zur Demo</button>`);
 $('signin').onsubmit=e=>{e.preventDefault();let data=new FormData(e.target),c=db.classes.findIndex(x=>x.code===data.get('code').trim().toUpperCase()),p=db.classes[c]?.people.findIndex(x=>x.pin===data.get('pin'));if(c<0||p<0){$('signinErr').textContent='Klassencode oder persönlicher Code stimmt nicht.';return}switchUser(c,p)}
}
function switchUser(c,p){db.c=c;db.p=p;save();home(-1);toast('Profil aktiv · '+user().name+' · '+cls().code)}
const pct=a=>a.length?Math.round(a.filter(q=>q.ok).length*100/a.length)+' %':'–';
function kpis(a){return '<div class="kpis">'+[[a.length,'Antworten'],[a.filter(x=>x.ok).length,'Richtig'],[pct(a),'Trefferquote']].map(([n,t])=>`<div class="panel"><strong>${n}</strong><small>${t}</small></div>`).join('')+'</div>'}
function mistakes(u,g){return [...new Map(u.log.filter(a=>a.g===g).map(a=>[a.id,a])).values()].filter(a=>!a.ok&&pool(g).some(q=>a.id===q.id))}
function progress(){
 go('progress');let u=user();
 app.innerHTML=`<div class="wrap page stack"><div class="between"><h1>Mein Fortschritt</h1><span>${esc(u.name)} · ${esc(cls().code)}</span></div>${kpis(u.log)}
 <div class="split">${titles.map((t,i)=>{let a=u.log.filter(x=>x.g===i),b=new Set(a.filter(x=>x.ok&&pool(i).some(q=>q.id===x.id)).map(x=>x.id)).size,m=mistakes(u,i).length;return `<div class="panel stack"><div class="between"><h3>${t}</h3><span>${pct(a)} richtig</span></div><div class="meter"><i style="width:${100*b/pool(i).length}%"></i></div><small>${b} von ${pool(i).length} Aufgaben mindestens einmal richtig · ${u.rounds[i]} Runden</small><div class="row"><button class="btn mini" ${cls().open[i]?'':'disabled'} onclick="openGame(${i})">${cls().open[i]?'Spielen':'Gesperrt'}</button>${m&&cls().open[i]?`<button class="link" onclick="review(${i})">Fehler üben (${m})</button>`:''}</div></div>`}).join('')}</div>
 ${cls().rank?'<div class="panel stack"><h2>Klassenrangliste nach richtigen Antworten</h2>'+cls().people.map(p=>[p.name,p.log.filter(q=>q.ok&&!q.review).length]).sort((a,b)=>b[1]-a[1]).map(([n,v],i)=>'<div class="between">'+(i+1)+'. '+esc(n)+'<b>'+v+'</b></div>').join('')+'</div>':''}
 ${historyPanel(u)}</div>`
}
function historyPanel(u){return '<details class="panel"><summary>Letzte Antworten ('+Math.min(50,u.log.length)+')</summary><div class="stack">'+(u.log.slice(-50).reverse().map(x=>`<div class="entry"><small>${titles[x.g]} · ${x.review?'Übung':new Date(x.time).toLocaleDateString('de-CH')}</small><div>${esc(x.q)}</div><b class="${x.ok?'good':'bad'}">${esc(x.given)}</b>${x.ok?'':'<p>Lösung · '+esc(x.right)+'</p>'}${x.article?'<small>ZGB · '+esc(x.article.given)+' · '+(x.article.ok?'Richtig':'Lösung Art. '+esc(x.article.right))+'</small>':''}</div>`).join('')||'<p>Noch keine Antworten</p>')+'</div></details>'}

