'use strict';
// Compare by category, then by the relevant ranks and kickers.
function pokerValue(cards){
 const counts=new Map(),nums=cards.map(value).sort((a,b)=>b-a);
 nums.forEach(n=>counts.set(n,(counts.get(n)||0)+1));
 const ranks=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)||b-a);
 const flush=cards.every(c=>Math.floor(c/13)===Math.floor(cards[0]/13));
 const high=nums.join()==='14,5,4,3,2'?5:ranks.length===5&&nums[0]-nums[4]===4?nums[0]:0;
 const a=counts.get(ranks[0]),b=counts.get(ranks[1]);
 if(flush&&high)return [high===14?9:8,high];
 if(a===4)return [7,...ranks];
 if(a===3&&b===2)return [6,...ranks];
 if(flush)return [5,...ranks];
 if(high)return [4,high];
 return [a===3?3:a===2?(b===2?2:1):0,...ranks]
}
function comparePoker(a,b){
 const x=pokerValue(a),y=pokerValue(b);
 for(let k=0;k<x.length;k++)if(x[k]!==y[k])return Math.sign(x[k]-y[k]);
 return 0
}
const pokerName=a=>scoreRank[pokerValue(a)[0]];
function dealOpponent(s){
 const initial=s.deck.splice(0,5),rank=pokerValue(initial)[0];
 const keep=new Set();
 if(rank>=4)initial.forEach(c=>keep.add(c));
 else if(rank>0)initial.forEach(c=>{if(initial.some(a=>a!==c&&value(a)===value(c)))keep.add(c)});
 else{
  const flush=seq(4).map(j=>initial.filter(c=>Math.floor(c/13)===j)).find(a=>a.length===4);
  const run=seq(10).map(j=>initial.filter(c=>value(c)>=j+1&&value(c)<=j+5||!j&&value(c)===14)).find(a=>a.length===4);
  (flush||run||initial.slice().sort((a,b)=>value(b)-value(a)).slice(0,2)).forEach(c=>keep.add(c))
 }
 s.exchanged=5-keep.size;
 const after=initial.map(c=>keep.has(c)?c:s.deck.pop());
 s.bank=comparePoker(initial,after)>0?initial:after
}
function scorePoker(){
 const s=game;if(s.phase!=='play'||s.busy||!s.locked)return;
 s.cards=s.best.slice();s.held=[];
 const verdict=comparePoker(s.cards,s.bank);
 settle(verdict,['Bank gewinnt','Unentschieden','Sie gewinnen'][verdict+1])
}
function pokerTable(s){
 const open=s.phase==='done'&&s.bank.length===5,active=s.phase==='play',blank=Array(5).fill(null);
 const mine=s.phase==='bet'?blank:s.cards;
 return `<div class="duel">
  <div class="seat"><b>Bank</b><span>${open?pokerName(s.bank):'Verdeckt'}</span></div>
  <div class="rowcards poker rival ${open?'showdown':''}">${(open?s.bank:blank).map(card).join('')}</div>
  <div class="versus"><span>VS</span></div>
  <div class="rowcards poker mine">${mine.map((c,j)=>{const h=s.held.includes(j);return action(card(c)+(active?'<small>'+(h?'Gehalten':'Halten')+'</small>':''),'hold('+j+')',h?'kept':'',!active)}).join('')}</div>
  <div class="seat"><b>Ihre Hand</b><span>${s.cards.length?pokerName(s.cards):'Verdeckt'}</span></div>
  ${active&&s.tries?'<small>Beste Hand · '+pokerName(s.best)+'</small>':''}</div>`
}
function pokerSummary(s){
 const a=pokerValue(s.cards),b=pokerValue(s.bank),same=a[0]===b[0],j=a.findIndex((n,i)=>n!==b[i]);
 const label=n=>n<11?n:['Bube','Dame','König','Ass'][n-11];
 let note=(!same?'Die höhere Kombination gewinnt.':j===-1?'Beide Hände sind gleich stark. Die Kartenfarbe entscheidet nie.':'Entscheidend ist der Kartenwert '+label(Math.max(a[j],b[j]))+' gegenüber '+label(Math.min(a[j],b[j]))+'.');
 return `<div class="comparison"><div>Sie <b>${pokerName(s.cards)}</b></div><div>Bank <b>${pokerName(s.bank)}</b></div><small>${note}</small></div>`
}
const examples=[
 ['A♠ K♥ J♣ 7♦ 3♠','Keine Kombination'],
 ['A♦ A♠ 9♠ 7♣ 2♥','Zwei gleiche Werte'],
 ['K♦ K♥ 8♦ 8♣ 4♥','Zwei verschiedene Paare'],
 ['Q♦ Q♣ Q♥ 6♦ 3♠','Drei gleiche Werte'],
 ['9♣ 8♥ 7♦ 6♠ 5♥','Fünf aufeinanderfolgende Werte'],
 ['A♥ Q♥ 8♥ 6♥ 2♥','Fünf Karten einer Farbe'],
 ['J♠ J♥ J♦ 4♥ 4♣','Ein Drilling und ein Paar'],
 ['9♥ 9♣ 9♠ 9♦ 2♠','Vier gleiche Werte'],
 ['8♠ 7♠ 6♠ 5♠ 4♠','Eine Strasse in einer Farbe'],
 ['A♦ K♦ Q♦ J♦ 10♦','Von 10 bis Ass in einer Farbe']
];
function rankGuide(){
 const rank=game?.i===2&&game.cards.length?pokerValue(game.cards)[0]:null;
 return `<div class="rankGuide"><table><thead><tr><th>Rang</th><th>Hand</th><th>Beispiel</th></tr></thead><tbody>${examples.map(([cards,desc],k)=>`<tr class="${k===rank?'myRank':''}"><td>${10-k}</td><td><b>${scoreRank[k]}</b>${k===rank?'<em>Ihre Hand</em>':''}<small>${desc}</small></td><td><div>${cards.split(' ').map(c=>'<span class="'+(/[♥♦]/.test(c)?'redSuit':'')+'">'+c.slice(0,-1)+'<br>'+c.at(-1)+'</span>').join('')}</div></td></tr>`).reverse().join('')}</tbody></table><p>Bei gleichem Rang entscheiden zuerst die Werte der Kombination, dann die übrigen Karten von hoch nach tief. Das Ass zählt auch vor der 2 in einer Strasse. Alle vier Farben sind gleichwertig.</p></div>`
}
function rankButton(){return action('Rangfolge',"pop('Poker · Rangfolge',rankGuide());modal.scrollTop=0",'rankButton')}
function rankDetails(){return '<details class="ranks"><summary>Poker · Rangfolge ansehen</summary>'+rankGuide()+'</details>'}

// The same rules drive highlights and settlement.
const rouletteGroups={
 first:{name:'1 bis 12',wins:n=>n<=12},
 second:{name:'13 bis 24',wins:n=>n>=13&&n<=24},
 third:{name:'25 bis 36',wins:n=>n>=25},
 low:{name:'1 bis 18',wins:n=>n<=18},even:{name:'Gerade',wins:n=>n%2===0},
 r:{name:'Rot',wins:red},b:{name:'Schwarz',wins:n=>!red(n)},
 odd:{name:'Ungerade',wins:n=>n%2===1},high:{name:'19 bis 36',wins:n=>n>=19}
};
// The same lines are used for awarding chips and marking the ticket.
const bingoLines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const completeLines=s=>bingoLines.filter(line=>line.every(n=>s.hits.includes(n)));
function bingoForm(s){
 const label=n=>s.stake?fmt(n*s.stake)+' Chips':n===2?'Doppelter Einsatz':'Dreifacher Einsatz';
 return `<h2>Ein Einsatz pro Karte</h2>
 <p>Sie erhalten fünf Hinweise. Markieren Sie die passenden Begriffe und bilden Sie vollständige Linien.</p>
 ${stakes()}
 <div class="bingoPays"><b>Auszahlung nach fünf Hinweisen</b>
 <div>Eine Linie <strong>${label(2)}</strong></div>
 <div>Zwei Linien <strong>${label(3)}</strong></div>
 <small>Die Auszahlung enthält den Einsatz. Ohne Linie gibt es keine Auszahlung.</small></div>
 ${action(s.stake?'Karte für '+s.stake+' Chips spielen':'Ohne Einsatz üben','commitBet()')}`
}
function bingoFeedback(s){
 return knowledge(s,!s.ok)+`<h2>${s.lines?'Bingo! Eine Linie':'Hinweis '+(s.idx+1)+' von '+s.questions.length}</h2>
 <p>${s.ok?'Das Feld «'+esc(s.right)+'» ist markiert.':'Das Feld «'+esc(s.right)+'» bleibt frei.'}</p>
 ${action('Nächster Hinweis '+icon('next',18),'nextClue()','cta bingoNext')}`
}
function nextClue(){
 const s=game;
 if(s?.i!==1||s.phase!=='clue'||!s.locked||s.idx+1>=s.questions.length)return;
 s.idx++;s.phase='ask';s.result='';s.ok=null;s.given=s.right='';initTask(s);drawGame();focusBoard()
}
function bingoBoard(s){
 const q=s.questions[s.idx],lines=completeLines(s),feedback=s.phase==='clue'||s.phase==='done';
 const tiles=s.board.map((v,k)=>{
  const hit=s.hits.includes(k),last=feedback&&q.answers[0]===v,wrong=feedback&&!s.ok&&s.given===v,won=lines.some(line=>line.includes(k));
  const marker=hit?(won?'★':'✓'):last?'✓':wrong?'×':String(k+1).padStart(2,'0');
  return action('<i aria-hidden="true">'+marker+'</i><span>'+hyphen(v)+'</span>','markBingo('+k+')',
   (hit?'hit':last?'correct':wrong?'miss':'')+(won?' lineHit':'')+(last&&hit?' fresh':''),s.phase!=='ask'||hit)
 }).join('');
 return '<div class="bingo">'+tiles+'</div>'
}
function bingoTable(s){
 const letters=[...'BINGO'].map((c,j)=>'<b style="--ball:'+['#ff2178','#179bff','#ffac0d','#9756ff','#0ed0b4'][j]+'"><i>'+c+'</i></b>').join('');
 return `<div class="bingoShow" aria-hidden="true">${letters}</div>
 <div class="bingoSlip">${bingoBoard(s)}</div>
 <div class="bingoStats"><b>${s.hits.length} / 9 Felder</b><span>✦</span><b>${s.lines} ${s.lines===1?'Linie':'Linien'}</b></div>`
}
const themes=[['Royal','♛'],['Diamond','♦'],['Lucky','7']];
function ticketLabel(n){
 return `<div class="medal"><span>${themes[n][1]}</span></div><b class="themeName">${themes[n][0]}</b>`
}
function ticketTable(s){
 if(s.phase==='done'){
  return `<div class="ticketSummary"><span class="eyebrow">${themes[s.ticket][0]} · Los 0${s.ticket+1}</span>${reels(s)}<strong>${symbolScore(s.reels)>0?'Gewinn':'Kein Gewinn'}</strong></div>`
 }
 if(s.phase==='rub'){
  const n=s.ticket;
  return `<section class="scratchTicket skin${n}"><div class="ticketTop">${ticketLabel(n)}<button class="closeLot" aria-label="Los schliessen" title="Los schliessen" onclick="closeTicket()">${icon('x',23)}</button></div>
  <div class="scratchInner"><div aria-hidden="true">${reels(s)}</div><canvas aria-label="Los freirubbeln" id="scratch" width="600" height="230"></canvas></div>
  <div class="serial"><span>LAW VEGAS</span><i></i><span>LV 0${n+1} · ${String(s.idx+1).padStart(2,'0')}</span></div></section>`
 }
 const items=themes.map(([label],n)=>{
  let used=s.used.includes(n);
  return `<button class="lot skin${n}" onclick="ticket(${n})" aria-label="Los ${n+1} · ${label}${used?', geöffnet':''}" ${s.phase!=='play'||used?'disabled':''}><span class="ticketBrand">LAW VEGAS</span>${ticketLabel(n)}<i class="foilBand">✦ ✦ ✦</i><span class="stub">${used?'Geöffnet':'Los 0'+(n+1)}</span></button>`
 }).join('');
 return '<div class="lotTray">'+items+'</div>'
}
function paintFoil(ctx){
 const foil=ctx.createLinearGradient(20,0,580,230);
 ['#85839d','#eeeefa','#b7d9e4','#fbe6ff','#acaac4','#ebe1e4','#b8e6fb','#fbfcf2','#aaa7c1'].forEach((c,i)=>foil.addColorStop(i/8,c));
 ctx.fillStyle=foil;ctx.fillRect(0,0,600,230);
 ctx.font='26px Georgia';ctx.textAlign='center';
 for(let y=0;y<8;y++)for(let x=0;x<18;x++){
  ctx.fillStyle=(x+y)%2?'#40325d28':'#ffffff91';ctx.fillText('✦',x*38+(y%2?19:0),y*35+14)
 }
 ctx.strokeStyle='#48577b80';ctx.lineWidth=3;ctx.setLineDash([7,5]);ctx.strokeRect(10,10,580,210);ctx.setLineDash([]);
 ctx.fillStyle='#101333da';ctx.beginPath();ctx.roundRect(112,78,376,75,38);ctx.fill();
 ctx.font='bold 32px Arial';ctx.fillStyle='white';ctx.fillText('HIER RUBBELN',300,126)
}

// Net changes are shown separately from the return of the stake.
function receipt(s){
 const win=s.amount>0,loss=s.amount<0,practice=!s.stake,back=s.stake+s.amount;
 const type=practice?'practice':win?'gain':loss?'loss':'push';
 const title=practice?(s.won?'Gewonnen · Übung':'Übungsrunde'):win?'Gewonnen':loss?'Verloren':s.i===3?'Ausgeglichen':s.i===7?'Einsatz zurück':'Unentschieden';
 const change=practice?'Ohne Einsatz':(win?'+':loss?'−':'')+fmt(Math.abs(s.amount))+' Chips';
 const message=practice?'Das Guthaben bleibt gleich.':win?'Auszahlung inklusive Einsatz · '+fmt(back)+' Chips':loss?(back?'Auszahlung · '+fmt(back)+' von '+fmt(s.stake)+' Chips':'Der Einsatz von '+fmt(s.stake)+' Chips ist verloren.'):'Sie erhalten '+fmt(back)+' Chips zurück.';
 const emblem=win?'<div class="chipPile" aria-hidden="true">'+seq(3).map(j=>'<div>'+seq([3,6,2][j]).map(k=>'<i class="prizeChip" style="--level:'+k+'">★</i>').join('')+'</div>').join('')+'</div>':
  '<i aria-hidden="true" class="outcomeMark">'+(loss?'×':practice?'§':'=')+'</i>';
 return `<section class="receipt ${type}" role="status"><div class="prize"><div><span class="prizeTitle">${title}</span><strong>${change}</strong></div>${emblem}</div>
 <div class="receiptBottom"><b>${s.result}</b><small>${message}</small>
 <div class="credit"><span>Guthaben</span><b>${chip}<span id="paidBalance">${fmt(user().balance)}</span></b></div></div></section>`
}
function flyChips(s){
 const receipt=document.querySelector('.receipt');
 if(!receipt||reduced()||typeof receipt.animate!=='function')return;
 receipt.animate([{opacity:.45,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
 if(s.amount<=0)return;
 const from=receipt.querySelector('.chipPile'),paid=$('paidBalance');
 const end=user().balance,start=end-s.stake-s.amount;
 const layer=document.createElement('div');layer.className='chipFlight';layer.setAttribute('aria-hidden','true');
 document.querySelector('.gamePage').append(layer);
 const count=Math.min(14,5+Math.ceil(Math.sqrt(s.amount/10)));
 const local=receipt.querySelector('.credit b'),wallet=document.querySelector('.wallet');
 const inside=el=>{let b=el.getBoundingClientRect();return b.top>=0&&b.bottom<innerHeight};
 const target=inside(wallet)?wallet:local;
 const center=el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
 const chips=seq(count).map((_,j)=>{
  const c=document.createElement('i');c.className='prizeChip';c.textContent='★';layer.append(c);
  return {el:c,angle:(j%2?-1:1)*(40+Math.random()*68),h:55+Math.random()*60}
 });
 const started=performance.now();
 function frame(now){
  if(!paid.isConnected||game!==s||s.phase!=='done'){layer.remove();return}
  const time=now-started,progress=Math.max(0,Math.min(1,(time-480)/(350+count*43)));
  const [a,b]=center(from),[x,y]=center(target.querySelector('.coin')||target);
  for(let j=0;j<chips.length;j++){
   const {el,angle,h}=chips[j],t=(time-130-j*43)/690;
   if(t<=0||t>=1){el.style.opacity=0;continue}
   const arc=Math.sin(Math.PI*t);
   const px=a+(x-a)*t+angle*arc,py=b+(y-b)*t-h*arc;
   el.style.transform='translate3d('+px+'px,'+py+'px,0) translate(-50%,-50%) rotate('+(angle*t*5)+'deg) scale('+(1.02-.44*t)+')';
   el.style.opacity=Math.min(1,t*9,(1-t)*8)
  }
  paid.textContent=fmt(start+Math.round(progress*(end-start)));
  if(progress<1)requestAnimationFrame(frame);
  else{
   layer.remove();paid.textContent=fmt(end);
   target.animate([{filter:'brightness(1)'},{filter:'brightness(1.85)',transform:'scale(1.08)'},{filter:'brightness(1)'}],{duration:360})
  }
 }
 requestAnimationFrame(frame)
}

function exchangeMotion(s,incoming){
 const row=document.querySelector('.poker.mine'),root=document.querySelector('.duel');
 root.classList.add('exchanging');
 const backs=document.createElement('div');backs.className='shoe';backs.innerHTML=card(null);root.append(backs);
 const source=backs.getBoundingClientRect();
 let j=0,count=5-s.held.length;
 for(const [i,btn] of [...row.children].entries()){
  if(s.held.includes(i))continue;
  const old=btn.firstElementChild,rect=old.getBoundingClientRect();
  const x=source.left-rect.left,y=source.top-rect.top;
  const deal=400+count*62+j*107;
  old.animate([{transform:'none',opacity:1},{transform:'translateY(9px) rotate(-5deg)',offset:.22},{transform:'translate(-75px,-70px) rotate(-14deg) scale(.75)',opacity:.8,offset:.72},{transform:'translate(-140px,-85px) rotate(-23deg) scale(.6)',opacity:0}],{delay:j*62,duration:390,fill:'forwards',easing:'ease-in'});
  const face=document.createElement('div');face.className='tradeCard';face.innerHTML=card(null)+card(incoming[i]);btn.append(face);
  face.animate([{transform:'translate('+x+'px,'+y+'px) rotate(13deg) scale(.54)',opacity:0},{transform:'translate('+x+'px,'+y+'px) rotate(12deg) scale(.61)',opacity:1,offset:.08},{transform:'translate('+(x*.36)+'px,-58px) rotate(-7deg) scale(.96)',offset:.55},{transform:'translateY(4px) scale(1.01)',offset:.91},{transform:'none'}],{delay:deal,duration:515,fill:'both',easing:'ease-out'});
  face.firstChild.animate([{transform:'rotateY(0)'},{transform:'rotateY(180deg)'}],{duration:328,delay:deal+180,fill:'both'});
  face.lastChild.animate([{transform:'rotateY(-180deg)'},{transform:'rotateY(0)'}],{duration:328,delay:deal+180,fill:'both'});
  setTimeout(()=>{if(game===s&&s.busy)tone(455+i*50,.07)},deal+280);j++
 }
 return 400+count*62+(count-1)*107+930
}

// Positions use the 13 columns (including zero) and three rows of the felt.
const insideBets=new Map();
function inside(numbers,x,y,shape,kind){
 const key=numbers.join('/');
 const name=kind+' '+numbers.join(' / ');
 insideBets.set(key,{key,numbers,x,y,shape,kind,name,pay:36/numbers.length-1})
}
for(let n=1;n<=36;n++){
 const x=Math.ceil(n/3)+.5,y=2.5-(n-1)%3;
 if(n<=3)inside([0,n],1,y,'vertical','Split');
 if(n%3!==0)inside([n,n+1],x,y-.5,'horizontal','Split');
 if(n<=33)inside([n,n+3],x+.5,y,'vertical','Split');
 if(n<=33&&n%3!==0)inside([n,n+1,n+3,n+4],x+.5,y-.5,'corner','Carré');
 if(n%3===1){
  inside([n,n+1,n+2],x,3,'street','Dreierreihe');
  if(n<=31)inside(seq(6).map(k=>n+k),x+.5,3,'six','Sechserreihe')
 }
}
inside([0,1,2],1,2,'trio','Trio');
inside([0,2,3],1,1,'trio','Trio');
inside([0,1,2,3],1,3,'corner','Erste vier');
for(const col of [1,2,3]){
 rouletteGroups['col'+col]={name:'Kolonne '+col,wins:n=>(n-col)%3===0}
}
const isSplit=key=>insideBets.get(key)?.numbers.length===2;
function rouletteBet(key){
 if(Number.isInteger(key)&&key>=0&&key<=36)return {name:'Zahl '+key,pay:35};
 if(insideBets.has(key))return insideBets.get(key);
 if(typeof key!=='string'||!Object.hasOwn(rouletteGroups,key))return null;
 const dozen=['first','second','third'].includes(key);
 return {name:(dozen?'Dutzend ':'')+rouletteGroups[key].name,pay:dozen||key.startsWith('col')?2:1}
}
function winsBet(key,n){
 if(typeof key==='number')return key===n;
 if(insideBets.has(key))return insideBets.get(key).numbers.includes(n);
 return n!==0&&rouletteGroups[key].wins(n)
}
const betTotal=bets=>bets.reduce((sum,b)=>sum+b.amount,0);
const validBets=s=>s.bets.length>0&&s.bets.length<=rouletteLimit&&s.stake===betTotal(s.bets)&&s.stake<=user().balance&&new Set(s.bets.map(b=>b.key)).size===s.bets.length&&s.bets.every(b=>rouletteBet(b.key)&&rouletteChips.includes(b.amount)&&(!b.amount===!s.stake));
function rouletteNet(s,n,practice=false){
 return s.bets.reduce((sum,b)=>sum+(practice?1:b.amount)*(winsBet(b.key,n)?rouletteBet(b.key).pay:-1),0)
}
function denomination(amount){
 const s=game;if(!rouletteChips.includes(amount))return;
 if(!amount!==!s.denom){s.bets=[];s.stake=0;s.bet=null}
 s.denom=amount;tone(480);drawGame()
}
function changeMode(){
 if(game.phase!=='bet')return;
 game.split=!game.split;game.anchor=null;drawGame()
}
function putChip(key,remove=false){
 const s=game;if(s.phase!=='bet'||s.i!==3||!rouletteBet(key))return;
 if(!remove&&s.split&&typeof key==='number'){
  if(s.anchor==null||s.anchor===key){s.anchor=s.anchor===key?null:key;drawGame();return}
  key=[s.anchor,key].sort((a,b)=>a-b).join('/');
  if(!isSplit(key))return toast('Wählen Sie zwei Zahlen mit gemeinsamer Kante.')
 }
 let bets=s.bets.filter(b=>b.key!==key);
 const prev=s.bets.find(b=>b.key===key);
 if(!remove&&prev?.amount!==s.denom)bets.push({key,amount:s.denom});
 if(bets.length>rouletteLimit)return toast('Maximal fünf Tipps. Entfernen Sie zuerst einen Chip.');
 if(betTotal(bets)>user().balance)return toast('Zu wenig Chips für diesen Tipp.');
 s.bets=bets;s.bet=bets[0]?.key??null;s.stake=betTotal(bets);s.anchor=null;
 tone(remove||bets.length<1?390:670);drawGame()
}
function chipAt(s,key){
 const b=s.bets.find(x=>x.key===key);
 return b?'<span aria-hidden="true" class="betDisc '+jetClass(b.amount)+'">'+(b.amount||'Ü')+'</span>':''
}
function rouletteBoard(s){
 const entry=s.phase==='bet',disabled=entry?'':'disabled';
 const cells=[0,...[3,2,1].flatMap(d=>seq(12).map(i=>3*i+d))].map(n=>{
  const cls=(n===0?'zero':red(n)?'redNum':'darkNum')+(s.bets.some(b=>winsBet(b.key,n))?' inBet':'')+(s.ball===n?' landedNum':'')+(s.anchor===n?' selected':'');
  return `<button class="pocket ${cls}" data-n="${n}" onclick="bet(${n})" aria-label="Zahl ${n}" ${disabled}>${n}${chipAt(s,n)}</button>`
 }).join('');
 const junctions=[...insideBets.values()].map(({key,x,y,shape,name,numbers})=>{
  const token=chipAt(s,key),label=numbers.length===2?'Split '+numbers.join(' und '):name;
  if((!entry||s.split)&&!token)return '';
  return `<button class="borderBet ${shape}" title="${name}" aria-label="${label}" style="left:${100*x/13}%;top:${100*y/3}%" onclick="bet('${key}')" onpointerenter="previewNumbers('${key}')" onpointerleave="previewNumbers()" onfocus="previewNumbers('${key}')" onblur="previewNumbers()" ${disabled}>${token}</button>`
 }).join('');
 const groups=Object.entries(rouletteGroups).filter(([key])=>!key.startsWith('col')).map(([key,obj],j)=>{
  const label=j<3?'<small>'+(j+1)+'. Dutzend</small>':'';
  const cls=j<3?'dozen':key==='r'?'redNum':key==='b'?'darkNum':'';
  return `<button aria-pressed="${s.bets.some(b=>b.key===key)}" class="${cls}" onclick="bet('${key}')" ${disabled}>${label}${obj.name}${chipAt(s,key)}</button>`
 }).join('');
 const columns=[3,2,1].map(j=>{
  const key='col'+j,name='Kolonne '+j;
  return `<button aria-label="${name}" title="${name}" aria-pressed="${s.bets.some(b=>b.key===key)}" onclick="bet('${key}')" onpointerenter="previewNumbers('${key}')" onpointerleave="previewNumbers()" ${disabled}>K${j}${chipAt(s,key)}</button>`
 }).join('');
 return `${entry?rouletteTray(s):''}<div class="rouletteGrid"><div class="layout37">${cells}${junctions}</div><div class="columns">${columns}</div></div><div class="groupBets">${groups}</div>`
}
function previewNumbers(key){
 const hint=$('tipHint');if(!hint||game?.split)return;
 hint.textContent=key?rouletteBet(key).name:hint.dataset.hint;
 document.querySelectorAll('.layout37 .pocket').forEach(el=>el.classList.toggle('aim',key!==undefined&&winsBet(key,Number(el.dataset.n))))
}
function rouletteTray(s){
 const picker=stakes().replace('Einsatz</span>','Chip</span>');
 const hint=s.split?(s.anchor==null?'Erste Zahl des Paars antippen':'Jetzt eine Nachbarzahl von '+s.anchor+' wählen'):'Kante für zwei Zahlen, Kreuzung für vier.';
 return `<div class="chipTray">${picker}<div class="betModes"><button class="pairMode" aria-pressed="${s.split}" onclick="changeMode()">Zahlenpaar ${s.split?'✓':'+'}</button>
 <button class="pairMode pickInside" onclick="chooseCombination()">Kombinationen ${icon('down',15)}</button></div></div>
 <small class="splitTip" id="tipHint" data-hint="${hint}">${hint}</small>`
}
function chooseCombination(count=4){
 const s=game;if(s?.i!==3||s.phase!=='bet')return;
 const tabs=[[4,'Vierer'],[2,'Paare'],[3,'Dreier'],[6,'Sechser'],[12,'Kolonnen']];
 const list=count===12?[1,2,3].map(j=>({key:'col'+j,name:'Kolonne '+j,numbers:seq(12).map(n=>3*n+j)})):[...insideBets.values()].filter(b=>b.numbers.length===count).sort((a,b)=>a.numbers[0]-b.numbers[0]);
 const rows=list.map(({key,name,numbers})=>{
  const selected=s.bets.find(b=>b.key===key);
  let nums=numbers;
  if(count===4&&numbers[0]!==0)nums=[numbers[1],numbers[3],numbers[0],numbers[2]];
  if(count===6)nums=[numbers[2],numbers[5],numbers[1],numbers[4],numbers[0],numbers[3]];
  const content=nums.map(n=>'<span class="'+(n===0?'zero':red(n)?'redNum':'darkNum')+'">'+n+'</span>').join('');
  return `<button class="comboPick" aria-label="${name}" aria-pressed="${!!selected}" onclick="applyCombination('${key}')"><span class="comboNums">${content}</span>${selected?'<strong>✓ '+(selected.amount||'Üben')+'</strong>':''}</button>`
 }).join('');
 pop('Kombinationen',`<p>${s.denom?s.denom+' Chips':'Übungsmodus'} · ${s.bets.length} von ${rouletteLimit} Tipps gesetzt</p>
 <div class="comboTabs">${tabs.map(([k,t])=>'<button aria-pressed="'+(count===k)+'" onclick="chooseCombination('+k+')">'+t+'</button>').join('')}</div>
 <div class="comboList set${count}">${rows}</div>`);
 modal.scrollTop=0
}
function applyCombination(key){
 if(game?.phase!=='bet'||game.i!==3)return;
 game.split=false;game.anchor=null;modal.close();putChip(key)
}
function roulettePreview(s){
 const entry=s.phase==='bet',final=s.phase==='done';
 if(!s.bets.length)return '<div class="tipStats">Wählen Sie den Chipwert und tippen Sie auf das Spielfeld. Über «Kombinationen» können Sie sich alle Zahlenpaare, Dreier, Vierer, Sechser und Kolonnen anzeigen lassen.</div>';
 const lines=s.bets.map((b,i)=>{
  const opt=rouletteBet(b.key),hit=final&&winsBet(b.key,s.ball);
  return `<div class="placedRow"><b>${opt.name}</b><span>${b.amount?b.amount+' Chips':'Üben'}${final?' · '+(hit?'Treffer':'Daneben'):''}</span>${entry?action('×','putChip(game.bets['+i+'].key,true)','erase'):''}</div>`
 }).join('');
 return `<div class="tipStats">${lines}<div class="totalStake"><b>Gesamt</b><strong>${s.stake} Chips</strong></div></div>`
}
function rouletteForm(s){
 return `<h2>Ihre Tipps · ${s.bets.length} / ${rouletteLimit}</h2>${roulettePreview(s)}
 <small>5 bis 100 Chips pro Tipp. Erneutes Antippen mit demselben Chip entfernt den Tipp. Ein anderer Chip ersetzt ihn.</small>
 <div class="perk"><b>Bei richtiger Lösung</b><p>Sie dürfen zweimal drehen. Der bessere Dreh zählt, alle Tipps bleiben liegen.</p></div>
 ${action((s.stake?s.stake+' Chips setzen':'Ohne Chips üben'),'commitBet()','cta',!validBets(s))}`
}
