'use strict';
const deck=()=>shuffle(seq(52));
const value=c=>c%13+2;
function sum(cards){let n=cards.reduce((s,c)=>s+Math.min(value(c),10)+(value(c)===14?1:0),0);for(let c of cards)if(n>21&&value(c)===14)n-=10;return n}
const standardChips=[0,10,25,50,100];
const rouletteChips=[0,5,...standardChips.slice(1)];
const rouletteLimit=5;
const jetClass=n=>n===5?'j5':'j'+standardChips.indexOf(n);
function stakes(){const s=game,values=s.i===3?rouletteChips:standardChips;return `<div class="stake row"><span class="small">Einsatz</span>${values.map(n=>`<button class="jet ${jetClass(n)} ${(s.i===3?s.denom:s.stake)===n?'picked':''}" aria-label="${n? n+' Chips einsetzen':'Ohne Chips üben'}" aria-pressed="${n===(s.i===3?s.denom:s.stake)}" onclick="stake(${n})" ${n>user().balance?'disabled':''}>${n||'Üben'}</button>`).join('')}</div>`}
const action=(label,fn,cls='cta',disabled=false)=>`<button class="${cls}" onclick="${fn}" ${disabled?'disabled':''}>${label}</button>`;
const faces=['♠','♥','♦','♣'];
function card(c){if(c===null)return '<div class="playing reverse">§</div>';let suit=faces[Math.floor(c/13)],v=value(c),rank=v<=10?v:'JQKA'[v-11];return `<div class="playing ${[1,2].includes(Math.floor(c/13))?'red':''}"><span>${rank}<br>${suit}</span><b>${suit}</b><span>${rank}<br>${suit}</span></div>`}
const slotIcons=['7','♥','♠','★','♦','♣'];
function die(n){let pips=[[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]][n-1];return '<div class="die">'+seq(9).map(j=>'<i class="'+(pips.includes(j+1)?'pip':'')+'"></i>').join('')+'</div>'}
function reels(s){return '<div class="reels">'+s.reels.map((v,j)=>`<button ${s.phase!=='hold'?'disabled':''} onclick="hold(${j})" class="slot ${s.held.includes(j)?'keep':''}"><b>${slotIcons[v]}</b></button>`).join('')+'</div>'}
function scratch(){
 const s=game,c=$('scratch'),ctx=c.getContext('2d');
 paintFoil(ctx);
 // Store only the erased area, never the symbols. Resume even after leaving the table.
 if(s.foil){
  const erased=atob(s.foil),image=ctx.getImageData(0,0,c.width,c.height);
  for(let i=0;i<erased.length;i++){
   const flags=erased.charCodeAt(i);
   for(let bit=0;bit<8;bit++)if(flags&(1<<bit))image.data[(i*8+bit)*4+3]=0
  }
  ctx.putImageData(image,0,0)
 }
 ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.lineWidth=60;
 let pointer=null,previous;
 function paint(e){
  if(pointer!==e.pointerId)return;
  const b=c.getBoundingClientRect(),x=(e.clientX-b.left)*c.width/b.width,y=(e.clientY-b.top)*c.height/b.height;
  ctx.beginPath();ctx.moveTo(...(previous||[x,y]));ctx.lineTo(x+.1,y);ctx.stroke();previous=[x,y]
 }
 c.onpointerdown=e=>{
  if(pointer!==null||e.button!==0)return;
  pointer=e.pointerId;previous=null;c.setPointerCapture(pointer);paint(e)
 };
 c.onpointermove=paint;
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{
  if(pointer!==e.pointerId||s!==game||s.phase!=='rub')return;
  pointer=null;
  const data=ctx.getImageData(0,0,c.width,c.height).data,mask=new Uint8Array(c.width*c.height/8);
  for(let i=0;i<mask.length*8;i++)if(data[i*4+3]<128)mask[i>>3]|=1<<(i%8);
  s.foil=btoa(String.fromCharCode(...mask));persist()
 }
}
function hyphen(val){return esc(val).replace('Gewohnheitsrecht','Gewohn&shy;heits&shy;recht').replace('Normenhierarchie','Normen&shy;hierar&shy;chie').replace('Gewaltenteilung','Gewal&shy;ten&shy;teilung').replace('Föderalismus','Föde&shy;ra&shy;lismus').replace('Verordnung','Ver&shy;ord&shy;nung').replace('Verfassung','Ver&shy;fas&shy;sung')}

const guides=[
 ['Ziel sind 21 Punkte oder mehr Punkte als die Bank, ohne 21 zu überschreiten. Bildkarten zählen 10, ein Ass 1 oder 11. Die Bank zieht bis mindestens 17.',
 'Nach dem Einsatz erhalten Sie zwei Karten. Beantworten Sie die Frage, bevor Sie ziehen oder stehen bleiben.',
 'Sie sehen vor Ihrem ersten Zug die nächste Karte. Ziehen Sie, bekommen Sie genau diese Karte.',
 'Ohne Vorschau spielen Sie normal weiter. Sieg bringt +1 Einsatz, Gleichstand 0.'],
 ['Bilden Sie auf der Karte eine waagrechte, senkrechte oder diagonale Linie aus drei markierten Feldern.',
 'Setzen Sie einmal für die ganze Karte. Sie erhalten nacheinander fünf zufällige Hinweise zu den neun Begriffen. Tippen Sie jeweils auf den passenden Begriff.',
 'Das Feld wird markiert. Nach fünf Hinweisen erhalten Sie für eine Linie den doppelten, für zwei Linien den dreifachen Einsatz ausbezahlt.',
 'Das gesuchte Feld bleibt frei. Sie spielen ohne weiteren Einsatz weiter. Ohne vollständige Linie geht der Karteneinsatz verloren.'],
 ['Schlagen Sie die Bank mit der stärkeren Fünferhand. Beide Seiten ziehen verdeckt aus demselben Kartenspiel. Die Bank entscheidet anhand ihrer eigenen fünf Karten, welche sie behält. Sie darf einmal tauschen.',
 'Ordnen Sie drei Fälle zu. Tippen Sie danach auf die Karten, die Sie behalten möchten. Tauschen Sie die übrigen oder decken Sie direkt auf. Für beide Seiten zählt jeweils die beste Hand.',
 'Alle drei Fälle richtig zugeordnet? Sie dürfen zweimal statt einmal tauschen.',
 'Sie dürfen einmal tauschen. Ein Sieg bringt einen Einsatz Gewinn. Bei Gleichstand erhalten Sie Ihren Einsatz zurück.'],
 ['Setzen Sie auf eine Zahl, eine Gruppe oder mehrere benachbarte Zahlen. Platzieren Sie bis zu fünf verschiedene Tipps mit je 5 bis 100 Chips.',
 'Tippen Sie für zwei Zahlen auf eine gemeinsame Kante, für vier auf den Schnittpunkt. Am unteren Rand liegen die Reihen. Über «Kombinationen» wählen Sie die Zahlen auch aus einer Liste. Bestätigen Sie Ihre Tipps, lösen Sie das Satzpuzzle und starten Sie die Kugel.',
 'Sie dürfen kostenlos ein zweites Mal drehen. Ihre Tipps bleiben liegen. Der bessere Dreh zählt.',
 'Sie haben einen Dreh. Jeder Treffer bringt Chips. Die Chips auf den übrigen Feldern gehen verloren.'],
 ['Bringen Sie auf drei Walzen mindestens zwei gleiche Symbole zusammen.',
 'Markieren Sie im Falltext das gesuchte Wort. Starten Sie dann die Walzen.',
 'Sie können nach dem ersten Dreh bis zu zwei Symbole festhalten und die übrigen kostenlos neu drehen. Das bessere Ergebnis zählt.',
 'Es bleibt beim ersten Dreh. Ein Paar bringt +1 Einsatz, drei gleiche Symbole +3. Ohne Paar verlieren Sie den Einsatz.'],
 ['Zwei oder drei gleiche Symbole auf einem Los bringen einen Gewinn.',
 'Ergänzen Sie das fehlende Wort. Wählen Sie ein Los und rubbeln Sie so lange, wie Sie möchten. Schliessen Sie das Los oben rechts mit dem X, um das Ergebnis zu sehen.',
 'Sie dürfen ein zweites Los öffnen. Das bessere Los zählt, beide zusammen kosten nur einen Einsatz.',
 'Sie erhalten ein Los. Ein Paar bringt +1 Einsatz, drei gleiche Symbole +3. Ohne Paar verlieren Sie den Einsatz.'],
 ['Tippen Sie vorab auf die Summe zweier Würfel. Die 7 ist ein eigener Tipp.',
 'Beurteilen Sie den Lösungsvorschlag als richtig oder falsch. Würfeln Sie anschliessend.',
 'Bei einem Fehlwurf dürfen Sie einen der zwei Würfel wählen und einmal neu werfen.',
 'Der erste Wurf zählt. Ein richtiger Bereich bringt +1 Einsatz, die richtige 7 bringt +3. Ein Fehlwurf kostet den Einsatz.'],
 ['Das Glücksrad zeigt den Gewinn oder Verlust in Vielfachen Ihres Einsatzes.',
 'Schlagen Sie im ZGB den Artikel zum Fall nach und geben Sie die Artikelnummer samt Absatz ein. Drehen Sie danach das Rad.',
 'Sie erhalten einen zusätzlichen Dreh. Das bessere Feld zählt, selbst wenn der zweite Dreh schlechter ist.',
 'Sie drehen einmal. Das Feld zeigt die Nettoänderung, beispielsweise +2 für zwei Einsätze Gewinn oder −1 für den Verlust des Einsatzes.']
];
const advantage=['Vorschau auf die nächste Karte','Der passende Begriff wird markiert.','Zweiter Kartentausch','Zwei Drehungen, der bessere Dreh zählt','Freidreh mit Haltefunktion','Zweites Rubbellos','Einen Würfel neu werfen','Zweiter Dreh'];
const actionNames=['Karten geben','Bingokarte starten','Karten geben','Tipps bestätigen','Text aufdecken','Lücke aufdecken','Tipp bestätigen','Fall aufdecken'];
const wheel=[1,-1,2,0,1,-1,3,0],wheelColors=['#087684','#b7184a','#9450d4','#354576','#158367','#c51c51','#b76b0e','#155190'];
const rouletteNumbers=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const red=n=>rouletteNumbers.indexOf(n)%2===1;
const netText=n=>(n>0?'+':'')+n;
const scoreRank=['Hohe Karte','Ein Paar','Zwei Paare','Drilling','Strasse','Flush','Full House','Vierling','Straight Flush','Royal Flush'];


function instructions(i){
 const g=guides[i];
 return `<div class="introHero"><img src="${art(i)}" alt=""><div><span class="eyebrow">${formats[i]}</span><h3>${esc(topic(i))}</h3></div></div><div class="guide"><b>Spielziel</b><p>${g[0]}</p><b>Ablauf</b><p>${g[1]}</p><section class="goodBox"><b>Richtig gelöst</b><p>${g[2]}</p></section><b>Bei einem Fehler</b><p>${g[3]}</p><small>Der Einsatz wird vorab abgebucht. Im Übungsmodus spielen Sie ohne Chips.</small></div>${i===2?rankDetails():''}`
}
function rule(i){pop(titles[i],instructions(i)+action('Zurück zum Tisch','modal.close()'))}
function openGame(i){
 if(!cls().open[i])return toast('Dieser Tisch ist noch gesperrt.');
 pop(titles[i],instructions(i)+action(user().saved[i]?'Partie fortsetzen':'An den Tisch','startTable('+i+')'));
 modal.scrollTop=0
}
function startTable(i){
 if(!cls().open[i])return;
 let old=user().saved[i];go('lobby');
 if(old&&(!old.version||old.version<4)){
   if(i===3){old.bets=old.bet==null?[]:[{key:old.bet,amount:old.stake}];old.denom=old.stake;old.split=false;old.anchor=null}
   if(i===0&&old.bonus?.startsWith('21 erreicht'))old.bonus='21 erreicht';
   old.version=4
 }
 if(old&&old.version<5){
  if(i===1){
   // One old wager covered one clue. Cancel only a pending debit, keep completed answers.
   if(old.locked)user().balance+=old.stake;
   delete user().saved[i];old=null;save();header();
   toast('Neue Bingokarte mit einem Einsatz für alle fünf Hinweise. Bisherige Antworten bleiben gespeichert.')
  }else{
   if(i===5&&old.phase==='revealed'){old.phase='rub';old.result='';old.foil=btoa('\xff'.repeat(600*230/8))}
   if(i===3){old.split=false;old.anchor=null}
   old.version=5
  }
 }
 if(old){
  game=old;game.busy=false;
  if(i===2&&game.phase!=='bet'&&game.phase!=='done'&&!game.bank.length)dealOpponent(game);
  if(i===3&&game.ok){
   game.bonus=advantage[3];
   if(game.phase==='play'&&game.tries===1){
    game.spins=[game.ball];game.result=spinText(game,game.ball)
   }
  }
  drawGame();return
 }
 let seen=user().log.filter(x=>x.g===i).map(x=>x.id);
 const choices=shuffle(pool(i)).sort((a,b)=>seen.lastIndexOf(a.id)-seen.lastIndexOf(b.id));
 let used=new Set(),questions=[];
 for(let q of choices){
 let group=i===1?q.answers[0].toLowerCase():/^lv\d_\d+_\d$/.test(q.id)?q.id.slice(0,-2):q.id;
 if(used.has(group))continue;
 used.add(group);questions.push(q);if(questions.length===(i===1?9:10))break
 }
 game={version:5,i,questions:i===1?shuffle(questions.slice(0,5)):shuffle(questions),idx:0,score:0,net:0,stake:user().balance>=25?25:0,board:shuffle(questions.map(q=>q.answers[0])),hits:[],lines:0};
 prepare()
}
function prepare(){
 let s=game;
 Object.assign(s,{phase:'bet',bet:null,locked:false,result:'',ok:null,held:[],tries:0,cards:[],bank:[],bankDraw:null,roll:[3,4],spin:0,reels:[0,1,2],amount:0,best:null,delta:0,ticket:null,foil:null,used:[],bestTicket:null,ball:null,bonus:'',won:false,comment:'',busy:false});
 if(s.i===3){
  s.bets=[];s.anchor=null;s.split=false;s.spins=[];s.countedSpin=null;s.paidAtClose=null;
  const preferred=s.denom??25;
  s.denom=preferred<=user().balance?preferred:user().balance>=10?10:user().balance>=5?5:0;
  s.stake=0
 }
 if(s.stake>user().balance)s.stake=0;
 drawGame()
}
function persist(){if(!game||game.review)return;user().saved[game.i]=game;save()}
function stake(n){if(!game||game.phase!=='bet'||n>user().balance)return;if(game.i===3)return denomination(n);if(!standardChips.includes(n))return;game.stake=n;tone(460);drawGame()}
function bet(n){if(game.phase!=='bet')return;if(game.i===3)return putChip(n);game.bet=n;tone(550);drawGame()}
function initTask(s){
 const q=s.questions[s.idx];s.order=shuffle(seq(3));s.claim=rand(2)?0:rand(2)+1;
 s.pieces=[];s.mark=null;
 if(s.i===2){
  const cases=[q],names=new Set([q.answers[0]]);
  for(let p of shuffle(pool(2))){
   if(names.has(p.answers[0]))continue;
   names.add(p.answers[0]);cases.push(p);if(cases.length===3)break
  }
  s.cases=shuffle(cases);s.mapping=[];s.activeCase=0;
  s.labels=shuffle(s.cases.map(x=>x.answers[0]));
 }
 if(s.i===3){s.order=shuffle(seq(q.parts.length));if(s.order.every((el,i)=>i===el))s.order.push(s.order.shift())}
}
function commitBet(){
 const s=game;
 if(s.phase!=='bet'||s.stake>user().balance||([3,6].includes(s.i)&&s.bet===null))return;
 if(s.i===3){
  if(!validBets(s))return;
  s.split=false;s.anchor=null
 }
 user().balance-=s.stake;s.locked=true;
 s.deck=deck();if(s.i===0){s.cards=s.deck.splice(0,2);s.bank=s.deck.splice(0,2)}
 if(s.i===2){s.cards=s.deck.splice(0,5);s.best=s.cards.slice();dealOpponent(s)}
 initTask(s);s.phase='ask';tone(630);header();drawGame();focusTask()
}
function focusTask(){
 if(game.i===1)return focusBoard();
 if(innerWidth<=880)document.querySelector('.challenge')?.scrollIntoView({block:'nearest'})
}
function focusBoard(){if(innerWidth<=880)document.querySelector('.gameSplit')?.scrollIntoView({block:'start'})}
function drawGame(){
 const s=game,i=s.i,done=s.phase==='done',ready=s.phase==='bet',q=s.questions[s.idx];
 persist();
 app.innerHTML=`<div class="page wrap gamePage" style="--accent:${colors[i]}">
 <div class="between ghead"><div class="row"><button class="round backBtn" aria-label="Zur Lobby" onclick="home()">${icon('back')}</button><div><h1 class="display">${titles[i]}</h1><small>${esc(topic(i))}</small></div></div>
 <div class="row">${i===2?rankButton():''}<b>${s.idx+1} / ${s.questions.length}</b><button class="round helpBtn" aria-label="Spielregeln" onclick="rule(${i})">${icon('help')}</button></div></div>
 <div class="meter"><i style="width:${100*(s.idx+Number(done||s.phase==='clue'))/s.questions.length}%"></i></div>
 <section class="gameSplit"><div class="felt g${i}"><div class="tableCaption">${i===1?'Law Vegas':titles[i]+' &nbsp; ♦ &nbsp; Law Vegas'}</div>
 ${renderTable(s)}
 <div class="tableLabel">${s.result||boardLabel(s)}</div></div>
 <div class="panel challenge stack${i===3&&s.ball!=null?' showPay':''}" aria-live="polite">
 <div class="steps">${(i===1?['Karte','Hinweis','Auflösung','Resultat']:['Einsatz','Aufgabe','Spiel','Resultat']).map((t,j)=>'<span class="'+((ready?0:s.phase==='ask'?1:done?3:2)===j?'active':'')+'">'+t+'</span>').join('')}</div>
 ${ready?betForm(s):`<div class="between wagerLine"><span class="row gold">${chip} ${s.stake?'Einsatz '+s.stake:'Ohne Einsatz'}</span><small>${done?'Abgerechnet':i===1?'Für die ganze Karte':'Festgelegt'}</small></div>
 ${s.phase==='ask'?taskView(s,q):s.phase==='clue'?bingoFeedback(s):done?results(s):playView(s)}`}
 </div></section>
 <div class="between gameFoot"><button class="link" onclick="home()">Speichern und zur Lobby</button></div></div>`;
 if(i===3)drawRoulette(s);
 if(s.phase==='rub')scratch()
}
function boardLabel(s){
 if(s.phase==='bet')return ['Verdeckte Karten','Ein Einsatz für fünf Hinweise','Fünf verdeckte Karten',s.bet===null?'Tipp auf dem Tableau wählen':betName(s),'Drei Walzen','Drei verdeckte Lose','Tipp vor dem Wurf','Gewinn in Einsätzen'][s.i];
 return ['Die Bank zieht bis 17','Zum Lösen auf ein Feld tippen',s.phase==='play'?'Zum Halten auf Karten tippen':'Die Bank spielt verdeckt',betName(s),'Drei gleiche Symbole gewinnen am meisten','Ein Paar oder drei gleiche Symbole',betName(s),'Nettoergebnis in Einsätzen'][s.i]
}
function betName(s){return s.i===6?'Ihr Tipp · '+['2 bis 6','7','8 bis 12'][s.bet]:s.i===3?s.bets.length+' '+(s.bets.length===1?'Tipp':'Tipps')+' · '+s.stake+' Chips':''}
function betForm(s){
 const i=s.i,needs=i===6;if(i===3)return rouletteForm(s);
 if(i===1)return bingoForm(s);
 return `<h2>Einsatz festlegen</h2>${stakes()}
 
 ${i===6?'<div class="row">'+['2 bis 6','7','8 bis 12'].map((t,j)=>action(t,'bet('+j+')','btn grow '+(s.bet===j?'on':''))).join('')+'</div>':''}
 ${i===6?'<b>'+(s.bet===null?'Würfelsumme wählen':betName(s))+'</b>':''}
 <div class="perk"><span class="eyebrow">${formats[i]}</span><p>${guides[i][2]}</p></div>
 <small>${s.stake?'Die '+s.stake+' Chips werden beim Start abgebucht.':'Sie üben ohne Einsatz.'}</small>
 ${action((s.stake?s.stake+' setzen':'Üben')+' · '+actionNames[i],'commitBet()','cta',needs&&s.bet===null)}`
}
function solution(q,i){
 if(i===3)return q.parts.join(' ');
 if(i===4||i===5)return q.word;
 if(i===7)return 'Art. '+q.article+(q.paragraph?' Abs. '+q.paragraph:'')+' ZGB';
 return q.answers[0]
}
function taskView(s,q){
 let i=s.i,content='',title=q.q;
 switch(i){
 case 0:content='<div class="options">'+s.order.map((n,j)=>action('<span>'+'ABC'[j]+'</span>'+esc(q.answers[n]),'choice('+n+')','option')).join('')+'</div>';break;
 case 1:content=s.review?bingoBoard(s):'<p>Markieren Sie den gesuchten Begriff direkt im Bingofeld.</p>';break;
 case 2:title='Ordnen Sie jedem Fall den passenden Begriff zu.';content=matchUI(s);break;
 case 3:content=puzzleUI(s,q);break;
 case 4:content=highlightUI(q);break;
 case 5:title='Welches Wort fehlt?';content=gapUI(q);break;
 case 6:content=`<div class="proposal">${esc(q.answers[s.claim])}</div><p>Stimmt dieser Lösungsvorschlag?</p><div class="row">${action('Richtig','checkClaim(true)','btn grow')}${action('Falsch','checkClaim(false)','btn grow')}</div>`;break;
 case 7:content=`<form onsubmit="event.preventDefault();cite(this)" class="stack"><p>Welche Bestimmung im ZGB passt zu diesem Fall?</p><div class="row"><label class="grow">Artikel<input name="art" placeholder="z. B. 14" maxlength="30" autocomplete="off" required></label>${q.paragraph?'<label class="grow">Absatz<input name="para" inputmode="numeric" placeholder="Nr." maxlength="3" required></label>':''}</div><button class="cta">Fundstelle prüfen</button><a href="https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de" target="_blank" rel="noopener">ZGB bei Fedlex öffnen ↗</a></form>`;break
 }
 return `<span class="eyebrow">${formats[i]}</span><h3>${esc(title)}</h3>${content}${s.review?'':'<div class="perk"><b>Bei richtiger Lösung</b><p>'+advantage[i]+'</p></div>'}`
}
function matchUI(s){return `<small>Fall antippen, danach einen Begriff zuweisen. Ein bereits verwendeter Begriff wechselt zum neuen Fall.</small>
<div class="stack pairs">${s.cases.map((q,i)=>action('<i>'+(i+1)+'</i><span>'+esc(q.q)+'<b>'+esc(s.labels[s.mapping[i]]||'Begriff zuweisen')+'</b></span>','selectCase('+i+')','pair '+(s.activeCase===i?'selectedCase':''))).join('')}</div>
<div class="row">${s.labels.map((l,j)=>action(esc(l),'pairWith('+j+')','btn mini '+(s.mapping.includes(j)?'on':''))).join('')}</div>
${action('Zuordnung prüfen','checkPairs()','cta',!s.cases.every((q,j)=>s.mapping[j]!=null))}`}
function refresh(){if(game.review)reviewQuestion();else drawGame()}
function selectCase(j){game.activeCase=j;refresh()}
function pairWith(j){
 let s=game,k=s.mapping.indexOf(j),a=s.activeCase;
 if(k!==-1)s.mapping[k]=s.mapping[a]??null;
 s.mapping[a]=j;let next=s.cases.findIndex((q,i)=>s.mapping[i]==null);
 s.activeCase=next<0?(a+1)%s.cases.length:next;refresh()
}
function checkPairs(){
 let s=game;
 if(!s.cases.every((q,j)=>s.mapping[j]!=null))return;
 let results=s.cases.map((q,i)=>{let given=s.labels[s.mapping[i]];return {q,given,ok:given===q.answers[0]}});
 s.pairs=results;let hits=results.filter(x=>x.ok).length;
 solve(hits===results.length,hits+' von '+results.length+' richtig')
}
function puzzleUI(s,q){return `<p>Tippen Sie die Satzteile in der richtigen Reihenfolge an. Erneutes Antippen nimmt einen Teil zurück.</p>
<div class="phrase">${s.pieces.map((k,j)=>action((j+1)+'. '+esc(q.parts[k]),'piece('+k+')','frag placed')).join('')||'<small>Hier entsteht der Satz.</small>'}</div>
<div class="words">${s.order.filter(k=>!s.pieces.includes(k)).map(k=>action(esc(q.parts[k]),'piece('+k+')','frag')).join('')}</div>
${action('Satz prüfen','checkPieces()','cta',s.pieces.length!==s.order.length)}`}
function piece(k){let a=game.pieces;if(a.includes(k))a.splice(a.indexOf(k),1);else a.push(k);refresh()}
function checkPieces(){let s=game,q=s.questions[s.idx],given=s.pieces.map(n=>q.parts[n]).join(' ');solve(given===solution(q,3),given)}
function markTokens(q){return q.text.replace('___',()=>q.word).split(/([\p{L}\p{N}]+)/u)}
function highlightUI(q){return '<div class="markText">'+markTokens(q).map((t,j)=>j%2?action(esc(t),'selectWord('+j+')','word '+(game.mark===j?'marked':'')):esc(t)).join('')+'</div><small>Tippen Sie auf das gesuchte Wort im Text.</small>'+action('Markierung prüfen','checkMark()','cta',game.mark===null)}
function selectWord(j){game.mark=j;refresh()}
function checkMark(){let q=game.questions[game.idx],w=markTokens(q)[game.mark];solve(w===q.word,w)}
function gapUI(q){let [pre,post]=q.text.split('___');return `<form class="stack" onsubmit="event.preventDefault();gapCheck(this.word.value)"><label class="cloze"><span>${esc(pre)}<input name="word" maxlength="80" required autocomplete="off" placeholder="${esc(q.word[0])}…" aria-label="Fehlendes Wort">${esc(post)}</span></label><button class="cta">Wort prüfen</button></form>`}
const normalize=v=>v.toLowerCase().trim().replaceAll('ä','ae').replaceAll('ö','oe').replaceAll('ü','ue').replaceAll('ß','ss').replace(/[.?!]$/,'').trim();
function gapCheck(v){if(v.trim())solve(normalize(v)===normalize(game.questions[game.idx].word),v.trim())}
function choice(j){solve(j===0,game.questions[game.idx].answers[j])}
function checkClaim(yes){solve(yes===(game.claim===0),yes?'Richtig':'Falsch')}
function cite(f){
 let q=game.questions[game.idx],a=f.art.value.toLowerCase().replace(/zgb|artikel|art\.?|\s/g,''),p=f.para?.value.trim()||'';
 solve(a===q.article&&(!q.paragraph||p===q.paragraph),'Art. '+a+(p?' Abs. '+p:'')+' ZGB')
}
function markBingo(n){const s=game;if(s.i!==1||s.phase!=='ask'||s.hits.includes(n)||!s.board[n])return;
 if(s.board[n]===s.questions[s.idx].answers[0])s.hits.push(n);
 solve(s.board[n]===s.questions[s.idx].answers[0],s.board[n])
}

function logTask(i,q,given,right,ok,review=false,prompt=q.q){
 user().log.push({g:i,id:q.id,q:prompt,given,right,ok,review,time:Date.now()})
}
function solve(ok,given){
 let s=game;if(!s||s.phase!=='ask')return;
 const q=s.questions[s.idx],i=s.i;
 s.ok=ok;s.given=given;s.phase='play';s.score+=Number(ok);
 s.right=solution(q,i);let prompt=q.q;
 if(i===6){prompt+=' Vorschlag «'+q.answers[s.claim]+'»';s.right=(s.claim?'Falsch. ':'Richtig. ')+q.answers[0]}
 if(i===4)prompt+=' '+q.text.replace('___',()=>q.word);
 if(i===2)s.pairs.forEach(x=>logTask(i,x.q,x.given,x.q.answers[0],x.ok,s.review));
 else logTask(i,q,given,s.right,ok,s.review,prompt);
 tone(ok?830:175,.18);
 if(s.review){save();return reviewResult()}
 if(i===1){
  s.lines=completeLines(s).length;
  if(s.idx+1===s.questions.length){
   return settle(s.lines||-1,s.lines?'Bingo! '+(s.lines===1?'Eine Linie':'Zwei Linien'):'Keine vollständige Linie')
  }
  s.phase='clue';
  s.result=ok?'Feld markiert':'Feld bleibt frei';
  drawGame();if(innerWidth<=880)document.querySelector('.bingoNext')?.scrollIntoView({block:'nearest'});
  return
 }
 s.limit=ok?2:1;
 s.bonus=ok?advantage[i]:['Keine Vorschau','','Ein Kartentausch','Ein Dreh','Ein Dreh','Ein Los','Ein Wurf','Ein Dreh'][i];
 if(i===0&&sum(s.cards)===21)s.bonus='21 erreicht';
 drawGame();focusBoard()
}
function explanation(s){
 if(s.i===2)return s.pairs.map((x,i)=>`<div class="entry"><small>${esc(x.q.q)}</small><p class="${x.ok?'good':'bad'}">${x.ok?'✓':'✗'} ${esc(x.given)}${x.ok?'':' → '+esc(x.q.answers[0])}</p><p>${esc(x.q.why)}</p></div>`).join('');
 const q=s.questions[s.idx];return `<p>${esc(q.q)}${s.i===6?' · '+esc(q.answers[s.claim]):''}</p>${s.ok?'':'<p>Ihre Antwort · '+esc(s.given)+'</p>'}<b>Lösung · ${esc(s.right)}</b><p>${esc(q.why)}</p>`
}
function knowledge(s,open=false){
 return `<div class="feedback ${s.ok?'yes':'no'}"><strong>${s.ok?'Richtig gelöst':s.i===2?s.given:'Leider falsch'}${s.bonus?' · '+esc(s.bonus):''}</strong>
 <details ${open?'open':''}><summary>Lösung und Begründung</summary>${explanation(s)}</details></div>`
}
function settle(mult,result,net=mult*game.stake){
 const s=game;if(!s.locked)return;
 s.locked=false;s.phase='done';s.won=mult>0;s.result=result;
 s.amount=net;s.net+=s.amount;
 user().balance+=s.stake+s.amount;
 if(s.i===3)s.paidAtClose=user().balance;
 header();tone(s.amount>0?910:370,.16);drawGame();
 const receiptEl=document.querySelector('.receipt');
 if(receiptEl)receiptEl.scrollIntoView({block:'nearest',behavior:'instant'});
 flyChips(s)
}
function results(s){
 return `${s.i===3?rouletteReceipt(s):receipt(s)}
 ${s.i===2&&s.bank.length?pokerSummary(s):''}${knowledge(s,!s.ok||s.i===1)}${action((s.idx+1===s.questions.length?'Auswertung':'Nächster Einsatz')+icon('next',18),'nextTask()')}`
}
function playView(s){
 const i=s.i;
 let buttons='',text='',header='';
 switch(i){
 case 0:{
 const peek=s.ok&&s.cards.length===2&&sum(s.cards)<21;
 header='Ziehen oder stehen bleiben?';text='Ihre Hand zählt '+sum(s.cards)+'. Die Bank zeigt '+sum(s.bank.slice(0,1))+'.';
 if(peek){let total=sum([...s.cards,s.deck.at(-1)]);text+=' Die nächste Karte bringt Sie auf '+total+' Punkte.'}
 if(sum(s.cards)===21)header='21 Punkte erreicht';
 buttons='<div class="row">'+action('Karte ziehen','hit()','btn grow',sum(s.cards)>=21)+action('Stehen bleiben','stand()','cta grow')+'</div>';break}
 case 2:{
 let left=s.limit-s.tries,n=5-s.held.length;
 header=left===2?'Noch zwei Tauschrunden':'Noch eine Tauschrunde';
 text='Halten Sie die Karten, die Sie behalten möchten. Die Bank hat '+(s.exchanged===0?'keine Karten getauscht':s.exchanged===1?'eine Karte getauscht':s.exchanged+' Karten getauscht')+'. Die beste Hand zählt.';
 buttons=action(n===1?'Eine Karte tauschen':n+' Karten tauschen','exchange()','cta',!n)+action('Gegen die Bank aufdecken','scorePoker()','btn');break}
 case 3:
  if(s.tries)return rouletteReceipt(s)+'<p>Sie können nochmals drehen. Nur der bessere Dreh zählt.</p>'+
   action('Kostenlos nochmals drehen','spinRoulette()')+action('Ersten Dreh werten','finishRoulette()','btn')+knowledge(s);
  header=betName(s);
  text=s.ok?'Sie dürfen zweimal drehen. Der bessere Dreh zählt.':'Sie haben einen Dreh.';
  buttons=roulettePreview(s)+action('Kugel starten','spinRoulette()');break;
 case 4:header=s.tries?'Freidreh':'Walzen starten';text=s.tries?'Halten Sie durch Antippen bis zu zwei Walzen. Das bessere Ergebnis zählt.':'Zwei gleiche Symbole bringen einen Einsatz Gewinn, drei gleiche drei Einsätze.';
 buttons=action(s.tries?'Freidreh nutzen':'Drehen','slots()')+(s.tries?action('Ergebnis behalten','payReels()','btn'):'');break;
 case 5:
  if(s.phase==='rub'){
   header='Los freirubbeln';text='Rubbeln Sie mit dem Finger oder der Maus. Schliessen Sie das Los mit dem X, um das Ergebnis zu sehen.';
  }else if(s.tries){
   header=symbolScore(s.best)>0?'Erstes Los gewonnen':'Erstes Los ohne Gewinn';
   text='Sie können ein zweites Los öffnen. Das bessere der beiden Lose zählt.';
   buttons=action('Erstes Los werten','payReels()','btn')
  }else{
   header='Wählen Sie ein Los';text='Tippen Sie auf eines der drei Lose.'
  }
  break;
 case 6:header=betName(s);text=s.tries?'Wählen Sie einen Würfel zum erneuten Werfen. Der andere bleibt liegen.':'Treffen Sie Ihren Tipp mit der Summe aus beiden Würfeln.';
 buttons=s.tries?'<div class="row">'+action('Links neu werfen','rollDice(0)','btn grow')+action('Rechts neu werfen','rollDice(1)','btn grow')+'</div>':action('Würfeln','rollDice()');break;
 case 7:header=s.tries?'Bonusrunde':'Glücksrad drehen';text=s.tries?'Erster Dreh · '+netText(s.best)+' Einsätze. Das bessere Feld bleibt.':'Das Feld unter dem goldenen Zeiger bestimmt die Änderung Ihres Einsatzes.';
 buttons=action(s.tries?'Zweiter Dreh':'Rad drehen','turnWheel()');break;
 }
 return knowledge(s,!s.ok&&s.tries===0&&s.phase!=='rub')+`<h2>${header}</h2><p>${text}</p>${buttons}`
}
function renderTable(s){
 let betting=s.phase==='bet',active=s.phase==='play',done=s.phase==='done';
 switch(s.i){
 case 0:{
 let hidden=!done,peek=active&&s.ok&&s.cards.length===2&&sum(s.cards)<21;
 return `<div class="hands"><div class="hand"><span>Bank${betting?'':' · '+sum(hidden?s.bank.slice(0,1):s.bank)}</span><div class="rowcards">${betting?card(null).repeat(2):s.bank.map((n,k)=>card(hidden&&k===1?null:n)).join('')}</div></div>
 <div class="hand"><span>Ihre Hand${betting?'':' · '+sum(s.cards)}</span><div class="rowcards">${betting?card(null).repeat(2):s.cards.map(card).join('')}</div></div></div>
 ${peek?'<aside class="peek">'+card(s.deck.at(-1))+'Vorschau</aside>':''}`
 }
 case 1:return bingoTable(s);
 case 2:return pokerTable(s);
 case 3:return rouletteUI(s);
 case 4:return '<div class="cabinet"><div class="slotWindow">'+reels(s)+'</div></div>';
 case 5:return ticketTable(s);
 case 6:return '<div class="dice">'+s.roll.map((v,j)=>cube(v,j)).join('')+'</div>';
 case 7:return fortuneUI(s)
 }
}
function hit(){
 const s=game;if(s.phase!=='play'||sum(s.cards)>=21)return;s.cards.push(s.deck.pop());tone(380);
 if(sum(s.cards)>=21)stand();else drawGame()
}
function stand(){
 const s=game,a=sum(s.cards);if(s.phase!=='play')return;
 while(sum(s.bank)<17&&a<=21)s.bank.push(s.deck.pop());
 let b=sum(s.bank),win=a<=21&&(b>21||a>b);settle(win?1:a===b?0:-1,a>21?'Über 21':win?'Hand gewonnen':a===b?'Gleichstand':'Bank gewinnt')
}
function hold(j){
 if(!['play','hold'].includes(game.phase)||game.busy)return;
 let h=game.held;if(h.includes(j))h.splice(h.indexOf(j),1);else if(game.i!==4||h.length<2)h.push(j);else return toast('Höchstens zwei Walzen halten.');tone(520);drawGame()
}
function exchange(){
 const s=game;if(s.phase!=='play'||s.busy||s.tries>=s.limit||s.held.length===5)return;
 const deckCopy=s.deck.slice(),incoming=s.cards.map((v,j)=>s.held.includes(j)?v:deckCopy.pop());
 const finish=()=>{
  s.cards=incoming;s.deck=deckCopy;s.tries++;
  if(comparePoker(s.cards,s.best)>0)s.best=s.cards.slice();
  s.held=[];tone(410);if(s.tries>=s.limit)scorePoker();else drawGame()
 };
 if(reduced())return finish();
 const ms=exchangeMotion(s,incoming);
 animate(ms,finish)
}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function animate(ms,fn){
 const s=game;if(s.busy)return;
 s.busy=true;focusBoard();tone(330);
 document.querySelectorAll('.gamePage button:not(.backBtn):not(.helpBtn)').forEach(e=>e.disabled=true);
 animationID=setTimeout(()=>{if(s!==game)return;s.busy=false;fn();tone(660)},reduced()?25:ms)
}
function slots(){
 let s=game;if(s.busy)return;
 let next=s.reels.map((v,j)=>s.held.includes(j)?v:rand(6));
 document.querySelectorAll('.slot').forEach((el,i)=>{
 if(s.held.includes(i))return;
 const col=document.createElement('div');col.className='reelStrip';let n=12+i*4;
 col.innerHTML=[s.reels[i],...seq(n-1).map(()=>rand(6)),next[i]].map(k=>'<b>'+slotIcons[k]+'</b>').join('');
 el.replaceChildren(col);
 if(!reduced())col.animate([{transform:'translateY(0)'},{transform:'translateY(-'+(n*100+9)+'%)',offset:.93},{transform:'translateY(-'+n*100+'%)'}],{duration:1020+360*i,easing:'cubic-bezier(.28,.03,.16,1)',fill:'forwards'})
 });
 animate(1780,()=>{s.reels=next;evalReels()})
}
const symbolScore=r=>[0,3,1,-1][new Set(r).size];
const symbolName=r=>['','Drilling','Ein Paar','Kein Paar'][new Set(r).size];
function evalReels(){
 let s=game;s.tries++;s.held=[];
 if(!s.best||symbolScore(s.reels)>symbolScore(s.best)){s.best=s.reels.slice();s.bestTicket=s.ticket}
 if(s.tries===s.limit||symbolScore(s.best)===3)return payReels();
 s.phase=s.i===4?'hold':'play';s.result=(s.i===4?'Erster Dreh · ':'Erstes Los · ')+symbolName(s.reels);
 drawGame();focusBoard()
}
function payReels(){if(game.i===5)game.ticket=game.bestTicket;game.reels=game.best.slice();settle(symbolScore(game.reels),symbolName(game.reels))}
function ticket(n){const s=game;if(s.i!==5||s.phase!=='play'||s.used.includes(n)||!themes[n])return;s.ticket=n;s.result='';s.foil=null;s.used.push(n);s.phase='rub';s.reels=seq(3).map(()=>rand(5));drawGame();focusBoard()}
function closeTicket(){
 if(game?.i!==5||game.phase!=='rub')return;
 game.result='';game.foil=null;evalReels()
}
function nextTask(){
 const s=game;if(s.phase!=='done')return;
 if(s.idx+1<s.questions.length){s.idx++;prepare();window.scrollTo(0,0);return}
 const u=user();u.rounds[s.i]++;delete u.saved[s.i];save();game=null;
 app.innerHTML=`<div class="wrap page"><section class="panel stack summary"><img class="cover" src="${art(s.i)}" alt=""><h1>${titles[s.i]} abgeschlossen</h1><h2>${s.score} von ${s.questions.length} ${s.i===2?'Zuordnungen vollständig ':''}richtig</h2>
 <div class="meter"><i style="width:${100*s.score/s.questions.length}%"></i></div>
 <p>${netText(s.net)} Chips · Kontostand ${fmt(u.balance)}${s.i===1?' · '+s.lines+(s.lines===1?' Bingolinie':' Bingolinien'):''}</p>
 ${action('Weitere Runde','openGame('+s.i+')')}${mistakes(u,s.i).length?action('Fehler üben','review('+s.i+')','btn'):''}${action('Zur Lobby','home()','btn')}</section></div>`;window.scrollTo(0,0)
}
function review(i){
 if(!cls().open[i])return;
 let questions=mistakes(user(),i).map(x=>pool(i).find(q=>q.id===x.id));
 game={review:true,i,questions,idx:0,hits:[],score:0};nextReview()
}
function nextReview(){
 let s=game;if(s.idx>=s.questions.length){progress();toast('Übungsrunde beendet');return}
 s.phase='ask';s.hits=[];initTask(s);
 if(s.i===1){let a=new Set([s.questions[s.idx].answers[0]]);for(let p of shuffle(pool(1))){a.add(p.answers[0]);if(a.size===9)break}s.board=shuffle([...a])}
 reviewQuestion()
}
function reviewQuestion(){pop('Fehler üben · '+(game.idx+1)+' / '+game.questions.length,taskView(game,game.questions[game.idx]))}
function reviewResult(){pop(game.ok?'Richtig':'Lösung prüfen',explanation(game)+action('Weiter','game.idx++;nextReview()'))}


function rouletteUI(s){
 const history=(s.spins||[]).map((n,i)=>{
  const counts=s.countedSpin===i;
  return `<div class="spinMark spin${i} ${counts?'counted':''}">${i+1}. Dreh${wheelBadge(n)}${counts?'<b>Gewertet</b>':''}</div>`
 }).join('');
 return `${history}<div class="wheelMount"><canvas id="rouletteWheel" width="1080" height="1080" aria-label="Roulettekessel mit 37 Zahlen" style="transform:rotate(${s.spin}deg)"></canvas><div class="metal"><i></i><i></i><b></b></div>
 <div id="orbit" class="${s.ball!==null?'landed':''}"><span></span></div></div>
 ${rouletteBoard(s)}`
}
const tau=Math.PI*2;
function drawRoulette(s){
 let ctx=$('rouletteWheel').getContext('2d');ctx.translate(540,540);
 function ring(r,stops){
  let grad=ctx.createRadialGradient(0,0,0,0,0,r);
  stops.forEach(([p,c])=>grad.addColorStop(p,c));ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fill()
 }
 ring(538,[[0,'#3b140c'],[.87,'#421508'],[.895,'#1d0c08'],[.906,'#cb8331'],[.91,'#ffe1a1'],[.93,'#8c4423'],[.95,'#31140e'],[.956,'#d0894f'],[.98,'#77311b'],[.992,'#351007'],[1,'#f9bd6a']]);
 for(let j=0;j<12;j++){
  ctx.rotate(tau/12);ctx.fillStyle='#dfa260';ctx.beginPath();ctx.moveTo(0,-480);ctx.lineTo(7,-460);ctx.lineTo(0,-450);ctx.lineTo(-7,-460);ctx.fill()
 }
 const step=tau/37;
 rouletteNumbers.forEach((v,j)=>{
  ctx.save();ctx.rotate(j*step);
  ctx.beginPath();ctx.arc(0,0,440,-Math.PI/2-step/2,-Math.PI/2+step/2);ctx.lineTo(0,0);ctx.closePath();
  const grad=ctx.createLinearGradient(0,-438,0,-300),c=!v?'#039959':red(v)?'#c51622':'#16121b';
  grad.addColorStop(0,c);grad.addColorStop(.53,c);grad.addColorStop(.54,'#ffc777');grad.addColorStop(.57,'#3b110a');grad.addColorStop(.76,c);grad.addColorStop(1,'#100908');
  ctx.fillStyle=grad;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#f5d096';ctx.stroke();
  ctx.fillStyle='white';ctx.font='bold 39px Arial';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(v,0,-402);
  ctx.rotate(step/2);ctx.fillStyle='#ffe3a4';ctx.fillRect(-3.5,-366,7,76);
  ctx.restore()
 });
 ring(299,[[0,'#4c1809'],[.44,'#8b3c1a'],[.69,'#4c2011'],[.71,'#cf9257'],[.72,'#622713'],[.88,'#9c4d24'],[.91,'#4b1e0e'],[.95,'#d78a40'],[.97,'#ffe493'],[1,'#532408']]);
 for(let i=0;i<70;i++){ctx.strokeStyle='rgba(235,172,116,'+(i%5)*.035+')';ctx.lineWidth=.9;ctx.beginPath();ctx.arc(0,0,95+i*2.5,0,tau);ctx.stroke()}
}
function spinText(s,n){
 const score=rouletteNet(s,n,!s.stake);
 const value=s.stake?netText(score)+' Chips':score>0?'Gewinn':score<0?'Verlust':'Ausgeglichen';
 return n+' '+(!n?'Grün':red(n)?'Rot':'Schwarz')+' · '+value
}
function finishRoulette(){
 const s=game;
 if(s?.i!==3||!s.locked||s.busy||s.phase!=='play'||!s.spins?.length)return;
 const scores=s.spins.map(n=>rouletteNet(s,n,!s.stake));
 const best=scores.length===2&&scores[1]>=scores[0]?1:0;
 s.countedSpin=best;
 s.ball=s.spins[best];
 // Keep the physical wheel at its last stop. Only the bets and receipt
 // refer to the best spin when the free second spin was worth less.
 s.spin=360*Math.ceil(s.spin/360)-rouletteNumbers.indexOf(s.spins.at(-1))*360/37;
 const label=s.spins.length===1?'':'Gewertet · '+(best+1)+'. Dreh · ';
 settle(scores[best],label+spinText(s,s.ball),rouletteNet(s,s.ball))
}
function spinRoulette(){
 const s=game;if(s?.i!==3||s.busy||!s.locked||s.phase!=='play'||s.tries>=s.limit)return;
 const j=rand(37),n=rouletteNumbers[j],stop=360*(Math.ceil(s.spin/360)+4)-j*360/37,ms=5300;
 const disk=$('rouletteWheel'),orbit=$('orbit'),ball=orbit.firstElementChild;
 if(!reduced()){
  disk.animate([{transform:'rotate('+s.spin+'deg)'},{transform:'rotate('+stop+'deg)'}],{duration:ms,easing:'cubic-bezier(.12,.42,.25,1)',fill:'forwards'});
  orbit.animate([{transform:'rotate(0deg)'},{transform:'rotate(-2888deg)',offset:.89},{transform:'rotate(-2878deg)',offset:.965},{transform:'rotate(-2880deg)'}],{duration:ms,easing:'cubic-bezier(.23,.54,.36,1)',fill:'forwards'});
  ball.animate([{top:s.tries?'19.2%':'6%'},{top:'6%',offset:.07},{top:'7%',offset:.58},{top:'12%',offset:.72},{top:'10.5%',offset:.75},{top:'18%',offset:.82},{top:'16.5%',offset:.85},{top:'19.2%',offset:.92},{top:'19.2%'}],{duration:ms,fill:'forwards'});
 }
 animate(ms+30,()=>{
  s.spin=stop;s.ball=n;
  s.spins??=[];s.spins.push(n);s.tries=s.spins.length;
  if(s.tries>=s.limit)return finishRoulette();
  s.result=spinText(s,n);drawGame();
  document.querySelector('.wheelPay')?.scrollIntoView({block:'nearest',behavior:'instant'})
 })
}
function fortuneUI(s){
 const slices=wheel.map((n,j)=>wheelColors[j]+' '+(j*45)+'deg '+((j+1)*45-.9)+'deg,#ffe992 '+((j+1)*45-.9)+'deg '+((j+1)*45)+'deg').join(',');
 return `<div class="fortune"><div class="marquee">${seq(32).map(j=>'<i style="--p:'+j+'"></i>').join('')}</div><div id="fortuneRotor" style="transform:rotate(${s.spin}deg);background:conic-gradient(from -22.5deg,${slices})">
 ${wheel.map((v,j)=>'<div class="sect" style="transform:rotate('+j*45+'deg)"><b>'+netText(v)+'</b><span>♦</span></div>').join('')}</div><div class="sunHub">★</div><div class="needle"></div></div>`
}
function turnWheel(){
 const s=game;if(s.busy||s.phase!=='play')return;
 let j=rand(8),end=360*(Math.ceil(s.spin/360)+5)-j*45,v=wheel[j];
 if(!reduced())$('fortuneRotor').animate([{transform:'rotate('+s.spin+'deg)'},{transform:'rotate('+end+'deg)'}],{duration:3350,easing:'cubic-bezier(.12,.5,.14,1)',fill:'forwards'});
 animate(3380,()=>{s.spin=end;s.tries++;s.best=s.best===null?v:Math.max(s.best,v);
 if(s.tries===s.limit)return settle(s.best,'Feld '+netText(v)+(s.tries===2?' · Gewertet '+netText(s.best):''));
 s.result='Erster Dreh · '+netText(v);drawGame();focusBoard()})
}
const faceRot=['','rotateY(0deg)','rotateY(90deg)','rotateX(90deg)','rotateX(-90deg)','rotateY(-90deg)','rotateY(180deg)'];
const tilt=[[0,0],[0,0],[0,-90],[-90,0],[90,0],[0,90],[0,180]];
function diceAngle(v,j,k=0){let [a,b]=tilt[v];return 'rotateZ('+(j?14:-13)+'deg) rotateX('+(-17+a+360*k)+'deg) rotateY('+(b+360*k*(j?-1:1))+'deg)'}
function cube(v,j){
 return `<div class="bounce"><div class="solid" role="img" aria-label="Würfel ${v}" style="transform:${diceAngle(v,j)}">${seq(6).map(k=>'<div class="diceSide" style="transform:'+faceRot[k+1]+' translateZ(calc(var(--d) * .49))">'+die(k+1)+'</div>').join('')}</div></div>`
}
function rollDice(k){
 const s=game;if(s.busy||s.phase!=='play')return;
 const r=[...s.roll];
 document.querySelectorAll('.bounce').forEach((el,j)=>{
  if(k!==undefined&&k!==j)return;
  r[j]=rand(6)+1;let spin=el.firstElementChild,d=j?1:-1;
  if(!reduced()){
   el.animate([{transform:'translate(0,0)'},{transform:'translate('+(d*6)+'%,-86%) scale(1.19)',offset:.28},{transform:'translate('+(d*32)+'%,18%)',offset:.53},{transform:'translate('+(d*20)+'%,-24%)',offset:.67},{transform:'translate('+(d*10)+'%,5%)',offset:.8},{transform:'translate('+(d*5)+'%,-7%)',offset:.9},{transform:'translate(0,0)'}],{duration:1410,easing:'ease-in-out'});
   spin.animate([{transform:diceAngle(s.roll[j],j)},{transform:diceAngle(r[j],j,3)}],{duration:1410,easing:'cubic-bezier(.23,.06,.2,1)',fill:'forwards'})
  }
 });
 animate(1450,()=>{s.roll=r;s.tries++;let n=r[0]+r[1],ok=s.bet===(n<7?0:n===7?1:2);
 if(ok||s.tries===s.limit)return settle(ok?n===7?3:1:-1,r.join(' + ')+' = '+n+(ok?' · Treffer':' · Daneben'));
 s.result=r.join(' + ')+' = '+n+' · Zweite Chance';drawGame();focusBoard()})
}

