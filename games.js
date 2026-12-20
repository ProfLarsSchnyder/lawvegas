'use strict';
const instructions=[
'Ziehen Sie Karten oder bleiben Sie stehen. Das Ass zählt 1 oder 11, Bildkarten zählen 10. Die Bank zieht bis mindestens 17. Schlagen Sie die Bank, ohne 21 zu überschreiten, zählt die richtige Antwort doppelt.',
'Lesen Sie den Hinweis und markieren Sie das passende Feld. Eine vollständige Reihe, Spalte oder Diagonale gibt einen Bonus. Für die nächste Reihe spielen Sie bis zur neunten Aufgabe weiter.',
'Halten Sie beliebige Karten und tauschen Sie die übrigen einmal. Ab einem Paar gibt es bei einer richtigen Lösung den doppelten Gewinn, ab einem Drilling den dreifachen. Sie können auch alle fünf Karten behalten.',
'Setzen Sie auf Rot, Schwarz oder auf eine einzelne Zahl von 0 bis 12. Trifft die Kugel Ihre Farbe, zählt die richtige Lösung doppelt. Bei einem Zahlentreffer zählt sie dreifach. Die Null ist grün.',
'Drehen Sie die drei Walzen. Halten Sie danach bis zu zwei Symbole und drehen Sie die anderen noch einmal oder übernehmen Sie das Ergebnis. Zwei gleiche Symbole verdoppeln, drei verdreifachen den Gewinn einer richtigen Antwort.',
'Wählen Sie ein Los und rubbeln Sie die Beschichtung mit Maus oder Finger frei. Zwei gleiche Symbole verdoppeln, drei verdreifachen den Gewinn einer richtigen Antwort. Alternativ können Sie das Feld per Knopfdruck aufdecken.',
'Tippen Sie auf die Summe zweier Würfel. Ein Treffer bei 2 bis 6 oder 8 bis 12 verdoppelt den Gewinn. Bei einer richtig vorhergesagten 7 zählt die richtige Antwort dreifach.',
'Drehen Sie das Rad. Der Zeiger bestimmt den Faktor für diesen Fall. Beurteilen Sie die Situation anschliessend mit dem ZGB. Bei der richtigen Lösung gewinnen Sie den Einsatz mal Faktor.'
];
const gameNames=['Karte ziehen oder stehen bleiben?','Finden Sie den passenden Begriff','Welche Karten möchten Sie halten?','Wo landet die Kugel?','Bringen Sie die Walzen in Bewegung','Welches Los möchten Sie öffnen?','Welche Summe erwarten Sie?','Drehen Sie das Glücksrad'];
const deck=()=>shuffle(seq(52));
const value=c=>c%13+2;
function sum(cards){let n=cards.reduce((s,c)=>s+Math.min(value(c),10)+(value(c)===14?1:0),0);for(let c of cards)if(n>21&&value(c)===14)n-=10;return n}
function hand(cards){
 let nums=cards.map(value).sort((a,b)=>a-b),counts=nums.map(n=>nums.filter(x=>x===n).length),mx=Math.max(...counts);
 let flush=cards.every(c=>Math.floor(c/13)===Math.floor(cards[0]/13)),straight=mx===1&&(nums[4]-nums[0]===4||nums.join()==='2,3,4,5,14');
 if(straight&&flush)return [3,nums[0]===10?'Royal Flush':'Straight Flush'];
 if(mx===4)return [3,'Vierling'];
 if(mx===3&&counts.includes(2))return [3,'Full House'];
 if(flush)return [3,'Flush'];
 if(straight)return [3,'Strasse'];
 if(mx===3)return [3,'Drilling'];
 if(mx===2)return [2,counts.filter(c=>c===2).length===4?'Zwei Paare':'Ein Paar'];
 return [1,'Hohe Karte']
}
function rule(i){pop(titles[i],`<p>${instructions[i]}</p><p>Pro Aufgabe wählen Sie einen Einsatz in virtuellen Chips. Bei einer richtigen Antwort gewinnen Sie mindestens den Einsatz. Ein Fehler kostet höchstens den Einsatz. Im Übungsmodus bleibt der Kontostand gleich.</p><button class="cta" onclick="modal.close()">Verstanden</button>`)}
function openGame(i){
 if(!cls().open[i])return toast('Ihre Klasse hat diesen Tisch noch nicht freigeschaltet.');
 let old=user().saved[i];go('lobby');
 if(old){game=old;game.busy=false;if(game.phase!=='done'&&game.stake>user().balance)game.stake=0;drawGame();return}
 newGame(i)
}
function newGame(i){
 let u=user(),selected=[],seen=u.log.filter(x=>x.g===i).map(x=>x.id);
 let choices=shuffle(pool(i)).sort((a,b)=>seen.lastIndexOf(a.id)-seen.lastIndexOf(b.id));
 if(i===1){let distinct=new Map();for(let q of choices)if(!distinct.has(q.answers[0]))distinct.set(q.answers[0],q);selected=shuffle([...distinct.values()].slice(0,9))}
 else {let set=new Set();for(let q of choices){let group=q.id.startsWith('lv')?q.id.slice(0,-2):q.id;if(set.has(group))continue;set.add(group);selected.push(q);if(selected.length>=10)break}}
 game={i,questions:selected,idx:0,score:0,net:0,stake:u.balance>=25?25:0,board:shuffle(selected.map(q=>q.answers[0])),hits:[],lines:0};
 prepare()
}
function prepare(){
 let s=game;
 s.phase='ready';s.result='';s.bet=null;s.factor=1;s.given=null;s.ok=null;s.bonus=0;s.held=[];s.attempt=0;s.ticket=null;
 s.order=shuffle(seq(3));s.claim=rand(2)?0:1+rand(2);s.hint=false;s.articleResult=null;s.deck=deck();s.cards=[];s.bank=[];s.roll=[3,4];s.spin=0;s.reels=[0,0,0];s.amount=0;
 if(s.stake>user().balance)s.stake=0;
 if(s.i===0){s.cards=s.deck.splice(0,2);s.bank=s.deck.splice(0,2)}
 if(s.i===2)s.cards=s.deck.splice(0,5);
 if(s.i===1)s.phase='ask';
 drawGame()
}
function persist(){if(!game)return;user().saved[game.i]=game;save()}
function stake(n){if(n>user().balance||!['ready','ask'].includes(game.phase)||game.phase==='ask'&&game.i!==1)return;game.stake=n;tone(470);drawGame()}
function stakes(){let s=game;return `<div class="stake row"><span class="small">Einsatz</span>${[0,10,25,50,100].map((n,i)=>`<button class="jet j${i} ${s.stake===n?'picked':''}" aria-label="${n? n+' Chips einsetzen':'Ohne Chips üben'}" aria-pressed="${n===s.stake}" onclick="stake(${n})" ${n>user().balance?'disabled':''}>${n||'Üben'}</button>`).join('')}</div>`}
const action=(label,fn,cls='cta',disabled=false)=>`<button class="${cls}" onclick="${fn}" ${disabled?'disabled':''}>${label}</button>`;
function drawGame(){
 const s=game,i=s.i,q=s.questions[s.idx],done=s.phase==='done',ask=s.phase==='ask',ready=s.phase==='ready',bingo=i===1;
 persist();
 app.innerHTML=`<div class="page wrap gamePage" style="--accent:${colors[i]}">
 <div class="between ghead"><div class="row">${action(icon('back'),'home()','round backBtn')}<div><h1 class="display">${titles[i]}</h1><small>${esc(topic(i))}</small></div></div>
 <div class="row"><b>${s.idx+1} / ${s.questions.length}</b>${action(icon('help'),'rule('+i+')','round helpBtn')}</div></div>
 <div class="meter"><i style="width:${100*(s.idx+Number(done))/s.questions.length}%"></i></div>
 <section class="gameSplit">
 <div class="felt g${i}"><div class="tableCaption">${bingo?'Bingo · 3 × 3':titles[i]+' &nbsp; ♦ &nbsp; Law Vegas'}</div>
 ${renderTable(s)}
 <div class="tableLabel">${s.result||(['Ihre Karten','Markieren Sie die passende Antwort','Fünf Karten · Ein Tausch','Setzen Sie vor dem Dreh','Drei Walzen · Zwei Versuche','Ein Los pro Aufgabe','Zwei Würfel','Der Pfeil bestimmt den Faktor'][i])}</div></div>
 <div class="panel challenge stack" aria-live="polite">
 ${(ready||bingo&&!done)?stakes():`<div class="between"><span class="row gold">${chip} ${s.stake||'Üben'}</span><span class="mult">${s.factor}×</span></div>`}
 ${(ask||done)?`<span class="eyebrow">${bingo?'Hinweis für Ihr Bingofeld':'Rechtsfrage'}</span><h3>${esc(q.q)}</h3>
 ${bingo?'':options(q,s)}
 ${done?feedback(q,s):bingo?'<p>Wählen Sie den Begriff direkt auf dem Spielbrett.</p>':''}`:
 `<h2>${s.phase==='hold'?'Welche Walzen bleiben?':s.phase==='rub'?'Rubbeln Sie das Los frei':gameNames[i]}</h2>
 <p>${instructions[i]}</p>${controls(s)}`}
 </div></section>
 <div class="between gameFoot"><small>${s.score} richtig · ${s.net>0?'+':''}${s.net} Chips in dieser Runde</small><button class="link" onclick="home()">Speichern und zur Lobby</button></div></div>`;
 document.querySelector('.backBtn').setAttribute('aria-label','Zur Lobby');document.querySelector('.helpBtn').setAttribute('aria-label','Spielregeln');
 if(s.phase==='rub')scratch();
}
function options(q,s){if(s.i===6&&s.phase==='done')return '<p>Vorschlag · '+esc(q.answers[s.claim])+'</p><b>Dieser Vorschlag ist '+(s.claim?'falsch.':'richtig.')+'</b>'+(s.claim&&s.ok?'<p>Lösung · '+esc(q.answers[0])+'</p>':'');if(s.phase!=='done'&&s.i===6)return claimView(q,s);if(s.phase!=='done'&&s.i===5&&!s.hint)return typingView(q);return '<div class="options">'+s.order.map((idx,j)=>`<button class="option ${s.phase==='done'?(idx===0?'right':s.given===idx?'wrong':''):''}" onclick="answer(${idx})" ${s.phase==='done'?'disabled':''}><span>${'ABC'[j]}</span>${esc(q.answers[idx])}${s.phase==='done'&&idx===0?icon('check',16):''}</button>`).join('')+'</div>'}
function feedback(q,s){if(s.i===7&&q.article&&!q.answers[0].startsWith('Art.')&&s.articleResult===null)return articleView();return `${s.articleResult===null?'':'<b class="'+(s.articleResult===true?'good':'bad')+'">'+(s.articleResult===true?'Artikel richtig · ':'Gesucht war ')+ 'Art. '+esc(q.article)+' ZGB</b>'}<div class="feedback ${s.ok?'yes':'no'}"><strong>${s.ok?'Richtig':'Leider falsch'} ${s.amount?' · '+(s.amount>0?'+':'')+s.amount+' Chips':''}</strong>${!s.ok?'<div>Lösung · '+esc(q.answers[0])+'</div>':''}<p>${esc(q.why)}</p></div>${action((s.idx+1===s.questions.length?'Auswertung':'Weiter')+icon('next',18),'nextTask()')}`}
const faces=['♠','♥','♦','♣'];
function card(c){if(c===null)return '<div class="playing reverse">§</div>';let suit=faces[Math.floor(c/13)],v=value(c),rank=v<=10?v:'JQKA'[v-11];return `<div class="playing ${[1,2].includes(Math.floor(c/13))?'red':''}"><span>${rank}<br>${suit}</span><b>${suit}</b><span>${rank}<br>${suit}</span></div>`}
const slotIcons=['7','♥','♠','★','♦','♣'];
const roul=[0,9,2,7,4,11,6,1,8,3,10,5,12],wheel=[1,2,1,3,1,2,1,2],wheelColors=['#ee287b','#108582','#9450d4','#cd8216','#e42f6e','#155cc4','#9043cd','#158b96'];
function disc(s){let roulette=s.i===3,nums=roulette?roul:wheel,k=360/nums.length;
 return `<div class="wheelBox ${roulette?'roulette':''}"><div class="disc" style="--turn:${s.spin}deg;transform:rotate(${s.spin}deg);background:conic-gradient(from ${-k/2}deg,${nums.map((n,j)=>(roulette?n===0?'#008e5e':n%2?'#bd1635':'#111125':wheelColors[j])+' '+k*j+'deg '+(k*j+k-.85)+'deg, #ffd889 '+(k*j+k-.85)+'deg '+(k*j+k)+'deg').join(',')})">${nums.map((n,j)=>`<b style="transform:rotate(${k*j}deg)">${n}${roulette?'':'×'}</b>`).join('')}<div class="hub">${roulette?'✥':'★'}</div></div><i></i></div>`}
function die(n){let pips=[[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]][n-1];return '<div class="die">'+seq(9).map(j=>'<i class="'+(pips.includes(j+1)?'pip':'')+'"></i>').join('')+'</div>'}
function reels(s){return '<div class="reels">'+s.reels.map((v,j)=>`<button ${s.phase!=='hold'?'disabled':''} onclick="hold(${j})" class="slot ${s.held.includes(j)?'keep':''}"><b>${slotIcons[v]}</b></button>`).join('')+'</div>'}
function renderTable(s){
 let ready=s.phase==='ready',finished=s.phase==='done',q=s.questions[s.idx];
 switch(s.i){
 case 0:return `<div class="hands"><div class="hand">Bank · ${ready?sum([s.bank[0]]):sum(s.bank)}<div class="rowcards">${s.bank.map((v,j)=>card(ready&&j===1?null:v)).join('')}</div></div><div class="hand">Ihre Hand · ${sum(s.cards)}<div class="rowcards">${s.cards.map(card).join('')}</div></div></div>`;
 case 1:return '<div class="bingo">'+s.board.map((val,j)=>`<button class="${s.hits.includes(j)?'hit':finished&&val===q.answers[0]?'correct':finished&&j===s.given?'miss':''}" ${finished||s.hits.includes(j)?'disabled':''} onclick="answer(${j})">${hyphen(val)}</button>`).join('')+'</div>';
 case 2:return `<div class="stack"><div class="rowcards poker">${s.cards.map((c,j)=>`<button onclick="hold(${j})" ${ready?'':'disabled'} class="${s.held.includes(j)?'kept':''}">${card(c)}<small>${ready?(s.held.includes(j)?'Hält':'Halten'):''}</small></button>`).join('')}</div><b>${hand(s.cards)[1]}</b></div>`;
 case 3:return disc(s)+`<div class="numGrid">${seq(13).map(n=>action(n,'bet('+n+')','num '+(n===0?'zero':n%2?'redNum':'darkNum')+(s.bet===n?' selected':''),!ready)).join('')}</div>`;
 case 4:return `<div class="machine"><div class="neon">Lucky 7</div>${reels(s)}<div class="tinyLights">● ◆ ● ◆ ● ◆ ● ◆ ●</div></div>`;
 case 5:return ready?'<div class="tickets">'+seq(3).map(n=>action('★<small>LOS '+(n+1)+'</small>','ticket('+n+')','ticket')).join('')+'</div>':`<div class="scratchTicket"><strong>LAW VEGAS · LOS ${s.ticket+1}</strong><div class="scratchInner">${reels(s)}${s.phase==='rub'?'<canvas aria-label="Los freirubbeln" id="scratch" width="600" height="230"></canvas>':''}</div></div>`;
 case 6:return '<div class="dice">'+s.roll.map(die).join('')+'</div>';
 case 7:return disc(s)
 }
}
function controls(s){
 switch(s.i){
 case 0:return `<div class="row">${action('Karte ziehen','hit()','btn grow',sum(s.cards)>=21)}${action('Stehen bleiben','stand()','cta grow')}</div>`;
 case 2:return action(s.held.length===5?'Hand behalten':(5-s.held.length)+' Karten tauschen','exchange()');
 case 3:return '<div class="row">'+action('Rot','bet(13)','btn redNum grow '+(s.bet===13?'selected':''))+action('Schwarz','bet(14)','btn darkNum grow '+(s.bet===14?'selected':''))+'</div><small>'+(s.bet===null?'Farbe oder Zahl wählen':'Ihr Tipp · '+(s.bet===13?'Rot':s.bet===14?'Schwarz':s.bet))+'</small>'+action('Kugel starten','turnWheel()','cta',s.bet===null);
 case 4:return s.phase==='hold'?'<p>Tippen Sie auf die Symbole, die Sie behalten möchten.</p>'+action('Nochmals drehen','slots()')+action('Ergebnis übernehmen','reelResult()','btn'):action('Walzen starten','slots()');
 case 5:return s.phase==='rub'?action('Ganz aufdecken','reelResult()','btn'):'<p>Tippen Sie auf eines der drei Lose.</p>';
 case 6:return '<div class="row">'+['2 bis 6','7','8 bis 12'].map((n,i)=>action(n,'bet('+i+')','btn grow '+(s.bet===i?'on':''))).join('')+'</div>'+action('Würfeln','rollDice()','cta',s.bet===null);
 case 7:return action('Rad drehen','turnWheel()')
 }
}
function animate(selector,clsName,fn){
 if(game.busy)return;
 const s=game;s.busy=true;tone(290);
 document.querySelectorAll('.gamePage button:not(.backBtn):not(.helpBtn)').forEach(e=>e.disabled=true);
 document.querySelectorAll(selector).forEach(el=>el.classList.add(clsName));
 animationID=setTimeout(()=>{if(s!==game)return;s.busy=false;fn();tone(660)},matchMedia('(prefers-reduced-motion: reduce)').matches?20:930)
}
function ask(factor,msg){game.phase='ask';game.factor=factor;game.result=msg+' · '+factor+'×';drawGame();focusQuestion()}
function focusQuestion(){if(innerWidth<801)document.querySelector('.challenge')?.scrollIntoView({block:'nearest',behavior:'smooth'})}
function hit(){let s=game;s.cards.push(s.deck.pop());tone(400);if(sum(s.cards)>=21)stand();else drawGame()}
function stand(){let s=game,a=sum(s.cards);while(sum(s.bank)<17&&a<=21)s.bank.push(s.deck.pop());let b=sum(s.bank),win=a<=21&&(b>21||a>b);ask(win?2:1,a>21?'Über 21':win?'Hand gewonnen':b===a?'Gleichstand':'Bank gewinnt')}
function hold(j){let h=game.held;if(h.includes(j))h.splice(h.indexOf(j),1);else if(game.i!==4||h.length<2)h.push(j);else return toast('Höchstens zwei Walzen halten.');tone(520);drawGame()}
function exchange(){let s=game;s.cards=s.cards.map((v,j)=>s.held.includes(j)?v:s.deck.pop());let [f,msg]=hand(s.cards);ask(f,msg)}
function bet(n){game.bet=n;tone(500);drawGame()}
function turnWheel(){let s=game,r=s.i===3,a=r?roul:wheel,j=rand(a.length),v=a[j],hit=r&&(s.bet===v||v>0&&s.bet===(v%2?13:14));
 let angle=1440-360*j/a.length;
 document.querySelector('.disc').style.transform='rotate('+angle+'deg)';
 animate('.wheelBox i','whirl',()=>{s.spin=angle;ask(r?(hit?s.bet<=12?3:2:1):v,r?v+' '+(!v?'Grün':v%2?'Rot':'Schwarz')+(hit?' · Treffer':''):'Fallbonus')})
}
function slots(){let s=game;animate('.slot:not(.keep) b','rolling',()=>{s.reels=s.reels.map((v,j)=>s.held.includes(j)?v:rand(6));if(s.phase==='hold')reelResult();else{s.phase='hold';drawGame()}})}
function reelResult(){let s=game;if(!s||!['rub','hold'].includes(s.phase))return;let n=new Set(s.reels).size;ask(4-n,['','Drei gleiche Symbole','Ein Paar','Drei verschiedene Symbole'][n])}
function ticket(n){game.ticket=n;game.reels=seq(3).map(()=>rand(5));game.phase='rub';drawGame()}
function scratch(){
 let c=$('scratch'),ctx=c.getContext('2d'),touched=new Set(),down=false,previous;
 let grd=ctx.createLinearGradient(0,0,450,220);['#8c90ad','#eef3ff','#979ab2','#e3e8ff','#979ab2'].forEach((col,i)=>grd.addColorStop(i/4,col));ctx.fillStyle=grd;ctx.fillRect(0,0,600,230);ctx.fillStyle='#383e65';ctx.font='bold 33px sans-serif';ctx.textAlign='center';ctx.fillText('HIER RUBBELN',300,130);ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.lineWidth=80;
 function paint(e){if(!down)return;let b=c.getBoundingClientRect(),x=(e.clientX-b.left)*600/b.width,y=(e.clientY-b.top)*230/b.height;ctx.beginPath();ctx.moveTo(...(previous||[x,y]));ctx.lineTo(x+.1,y);ctx.stroke();previous=[x,y];
 if(x>=0&&x<600&&y>=0&&y<230)touched.add(Math.floor(x/60)+10*Math.floor(y/58));if(touched.size>=12){down=false;reelResult()}}
 c.onpointerdown=e=>{down=true;previous=null;c.setPointerCapture(e.pointerId);paint(e)};c.onpointermove=paint;c.onpointerup=c.onpointercancel=()=>down=false
}
function rollDice(){let s=game;animate('.die','tumble',()=>{s.roll=[rand(6)+1,rand(6)+1];let n=s.roll[0]+s.roll[1],hit=s.bet===(n<7?0:n===7?1:2);ask(hit?n===7?3:2:1,'Summe '+n+(hit?' · Treffer':''))})}

function record(i,q,given,review=false){
 user().log.push({g:i,id:q.id,q:q.q,given,right:q.answers[0],ok:q.answers[0]===given,review,time:Date.now()})
}
function answer(j,custom){
 const s=game;if(!s||s.phase!=='ask')return;
 let q=s.questions[s.idx],bingo=s.i===1,val=custom??(bingo?s.board[j]:q.answers[j]);
 s.given=j;s.ok=val===q.answers[0];s.phase='done';
 if(!s.ok&&bingo)s.result='Keine Markierung';if(s.ok){s.score++;if(bingo){
 s.hits.push(j);let n=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].filter(line=>line.every(k=>s.hits.includes(k))).length;
 s.factor=1+(n-s.lines);s.lines=n;s.result=n?'Bingo! '+n+' '+(n===1?'Linie':'Linien'):'Treffer'
 }}
 s.amount=s.stake*(s.ok?s.factor:-1);user().balance+=s.amount;s.net+=s.amount;
 record(s.i,q,val);tone(s.ok?850:175,.21);header();drawGame();focusQuestion()
}
function nextTask(){
 const s=game;if(s.phase!=='done')return;
 if(s.idx+1<s.questions.length){s.idx++;prepare();window.scrollTo(0,0);return}
 const u=user();u.rounds[s.i]++;delete u.saved[s.i];save();game=null;
 app.innerHTML=`<div class="wrap page"><section class="panel stack summary"><img class="cover" src="${art(s.i)}" alt=""><h1>${titles[s.i]} abgeschlossen</h1><h2>${s.score} von ${s.questions.length} richtig</h2>
 <div class="meter"><i style="width:${100*s.score/s.questions.length}%"></i></div>
 <p>${s.net>0?'+':''}${s.net} Chips · Kontostand ${fmt(u.balance)}${s.i===1?' · '+s.lines+' Bingolinien':''}</p>
 ${action('Weitere Runde','openGame('+s.i+')')}${mistakes(u,s.i).length?action('Fehler üben','review('+s.i+')','btn'):''}${action('Zur Lobby','home()','btn')}</section></div>`;window.scrollTo(0,0)
}
let redo;
function review(i){redo={i,items:mistakes(user(),i).map(x=>pool(i).find(q=>q.id===x.id)),j:0};reviewQuestion()}
function reviewQuestion(){
 let r=redo,q=r.items[r.j];if(!q){modal.close();progress();toast('Übungsrunde beendet');return}
 pop('Fehler üben · '+(r.j+1)+' / '+r.items.length,`<small>Übung ohne Chips</small><h3>${esc(q.q)}</h3><div class="stack">${shuffle(seq(3)).map(j=>action(esc(q.answers[j]),'reviewAnswer('+j+')','option')).join('')}</div>`)
}
function reviewAnswer(j){let r=redo,q=r.items[r.j++];record(r.i,q,q.answers[j],true);save();pop(j?'Lösung':'Richtig',`<h3>${esc(q.answers[0])}</h3><p>${esc(q.why)}</p>${action('Weiter','reviewQuestion()')}`)}

function hyphen(val){return esc(val).replace('Gewohnheitsrecht','Gewohn&shy;heits&shy;recht').replace('Normenhierarchie','Normen&shy;hierar&shy;chie').replace('Gewaltenteilung','Gewal&shy;ten&shy;teilung').replace('Föderalismus','Föde&shy;ra&shy;lismus').replace('Verordnung','Ver&shy;ord&shy;nung').replace('Verfassung','Ver&shy;fas&shy;sung')}
function claimView(q,s){return `<p>Stimmt dieser Lösungsvorschlag?</p><div class="proposal">${esc(q.answers[s.claim])}</div><div class="row">${action('Richtig','checkClaim(true)','btn grow')}${action('Falsch','checkClaim(false)','btn grow')}</div>`}
function checkClaim(yes){
 let s=game,q=s.questions[s.idx],claim=q.answers[s.claim],ok=(s.claim===0)===yes;
 answer(ok?0:s.claim||-1,ok?q.answers[0]:(yes?'Bestätigt · ':'Abgelehnt · ')+claim);
 let entry=user().log.at(-1);entry.q+=' Vorgeschlagen wurde «'+claim+'».';entry.given=yes?'Richtig':'Falsch';entry.right=s.claim?'Falsch. '+q.answers[0]:'Richtig. '+q.answers[0];persist()
}
function typingView(q){
 let value=q.answers[0];
 if(!['Rechtsfähigkeit','Handlungsfähigkeit','Alle Menschen','Tod'].includes(value))return '<div class="options">'+game.order.map(j=>action(esc(q.answers[j]),'answer('+j+')','option')).join('')+'</div>';
 return `<form class="stack" onsubmit="event.preventDefault();checkWord(this.word.value)"><label>Lösungswort<input name="word" placeholder="${esc(value[0])} ${value.slice(1).replace(/[^ ]/g,'_ ')}" required maxlength="50" autocomplete="off"></label><button class="cta">Antwort prüfen</button>${action('Antwortmöglichkeiten anzeigen','showHint()','btn').replace('<button','<button type="button"')}</form>`
}
function checkWord(val){
 let norm=v=>v.trim().toLowerCase().replaceAll('ä','ae').replace(/[^a-z]/g,'');
 let answerKey=game.questions[game.idx].answers[0];
 if(norm(val)===norm(answerKey))answer(0);else if(val.trim())answer(-1,val.trim())
}
function showHint(){game.hint=true;drawGame()}
function articleView(){return `<form class="stack" onsubmit="event.preventDefault();checkArticle(this.art.value)">
<label>Welcher ZGB-Artikel passt zu diesem Fall?<input name="art" required autocomplete="off" placeholder="Artikelnummer, z. B. 14" maxlength="36"></label>
<small>Freiwillige Zusatzfrage ohne Einsatz. Der Absatz ist nicht nötig.</small><button class="cta">Artikel prüfen</button><button type="button" class="link" onclick="checkArticle('')">Lösung anzeigen</button></form>`}
function checkArticle(v){
 let s=game,q=s.questions[s.idx],n=v.toLowerCase().replace(/zgb|artikel|art\.?|\s/g,'').split(/abs|al\./)[0];
 s.articleResult=v.trim()?n===q.article:'skip';
 if(v.trim()){let entry=user().log.at(-1);if(entry?.id===q.id)entry.article={given:v.trim(),right:q.article,ok:s.articleResult}}
 drawGame();focusQuestion()
}
