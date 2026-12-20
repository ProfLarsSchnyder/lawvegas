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
// Compare candidate hands with a fixed sample of opponents playing one or two
// draws. This model never sees the current deck, task, stake or player's cards.
const bankStrategy=(()=>{
 const code=cards=>{
  const v=pokerValue(cards);
  let n=0;
  for(let i=0;i<6;i++)n=n*15+(v[i]||0);
  return n
 };
 function typicalHold(cards){
  const category=pokerValue(cards)[0];
  if(category>=4)return cards;
  if(category)return cards.filter(c=>cards.some(d=>c!==d&&value(c)===value(d)));
  for(let j=0;j<4;j++){
   const suit=cards.filter(c=>Math.floor(c/13)===j);
   if(suit.length===4)return suit
  }
  for(let lo=3;lo<=10;lo++){
   const run=cards.filter(c=>value(c)>=lo&&value(c)<lo+4);
   if(run.length===4)return run
  }
  return cards.filter(c=>value(c)>=12)
 }
 function referenceHands(){
  // Local generator keeps the benchmark identical across rounds and leaves
  // the actual shuffle alone. Both the original and the best draw count.
  let seed=239821;
  const scores=[],pack=Array.from({length:52},(_,i)=>i);
  for(let trial=0;trial<2048;trial++){
   let pos=0;
   function draw(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const j=pos+Math.floor((52-pos)*seed/4294967296);
    [pack[pos],pack[j]]=[pack[j],pack[pos]];
    return pack[pos++]
   }
   let hand=Array.from({length:5},draw),best=code(hand);
   for(let pass=0;pass<2;pass++){
    const kept=typicalHold(hand);
    hand=hand.map(c=>kept.includes(c)?c:draw());
    best=Math.max(best,code(hand));scores.push(best)
   }
  }
  return scores.sort((a,b)=>a-b)
 }
 let reference;
 function strength(cards){
  reference??=referenceHands();
  const score=code(cards);
  let lo=0,hi=reference.length;
  while(lo<hi){
   const mid=(lo+hi)>>1;
   if(reference[mid]<score)lo=mid+1;else hi=mid
  }
  let end=lo;
  while(reference[end]===score)end++;
  return (lo+end)/(2*reference.length)
 }
 // Cache by rank counts (base 8). The only suit-dependent case is a flush.
 const cache=new Map(),keys=Array.from({length:13},(_,r)=>8**r);
 function outcomes(key,ranks){
  let row=cache.get(key);
  if(!row){
   const normal=strength(ranks.map((r,i)=>r+13*(i%4)));
   const flush=new Set(ranks).size===5?strength(ranks):0;
   row={normal,flush};cache.set(key,row)
  }
  return row
 }
 const bits=[0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4];
 const choose=[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]];
 return function chooseHold(hand){
  if(pokerValue(hand)[0]>=4)return hand.slice();
  const floor=strength(hand),blocked=Array(13).fill(0);
  for(const c of hand)blocked[c%13]|=1<<Math.floor(c/13);
  const available=blocked.map(b=>4-bits[b]);
  let best=-1,keep=[];
  // Evaluate every hold. Group draws from the 47 unseen cards by rank
  // and count every legal suit combination, including straight flushes.
  for(let mask=31;mask>=0;mask--){
   const held=hand.filter((_,i)=>mask&(1<<i)),ranks=held.map(c=>c%13);
   const suits=held.reduce((s,c)=>s&(1<<Math.floor(c/13)),15);
   let weighted=0,total=0;
   function draws(min,key,ways,common){
    if(ranks.length===5){
     const row=outcomes(key,ranks),flushes=bits[common];
     weighted+=(ways-flushes)*Math.max(floor,row.normal)+flushes*Math.max(floor,row.flush);
     total+=ways;return
    }
    const len=ranks.length;
    for(let r=min;r<13;r++){
     const count=available[r];
     for(let k=1;k<=count&&len+k<=5;k++){
      ranks.push(r);
      draws(r+1,key+k*keys[r],ways*choose[count][k],k===1?common&~blocked[r]:0)
     }
     ranks.length=len
    }
   }
   draws(0,ranks.reduce((sum,r)=>sum+keys[r],0),1,suits);
   const equity=weighted/total;
   if(equity>best){best=equity;keep=held}
  }
  return keep
 }
})();
function dealOpponent(s){
 const initial=s.deck.splice(0,5);
 const held=bankStrategy(initial);
 const after=initial.map(c=>held.includes(c)?c:s.deck.pop());
 s.exchanged=5-held.length;
 s.bankDraw={initial,after};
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
function bankRecap(s){
 if(!s.bankDraw)return '';
 const {initial,after}=s.bankDraw;
 const kept=initial.filter((c,i)=>c===after[i]),start=pokerValue(initial)[0];
 const pair=kept.length===2&&value(kept[0])===value(kept[1]);
 const flush=kept.length===4&&kept.every(c=>Math.floor(c/13)===Math.floor(kept[0]/13));
 const line=kept.length===4&&new Set(kept.map(value)).size===4;
 const target=!s.exchanged?'Die Bank behielt ihre fertige Hand.':
  !kept.length?'Keine Karte bot allein einen ausreichenden Vorteil. Die Bank zog fünf neue Karten.':
  start===3?'Die Bank hielt den Drilling und spielte auf ein Full House oder einen Vierling.':
  start===2&&kept.length===4?'Die Bank hielt beide Paare und spielte auf ein Full House.':
  start===2?'Die Bank behielt ein Paar und versuchte, einen Drilling oder stärkere Paare zu bilden. Bleibt das Startblatt stärker, wird es gewertet.':
  pair?'Die Bank hielt ihr Paar und zog drei Karten für ein zweites Paar oder einen Drilling.':
  flush?'Die Bank hielt vier Karten derselben Farbe und spielte auf einen Flush.':
  line?'Die Bank hielt vier Karten und spielte auf eine Strasse.':
  kept.length===1?'Die Bank hielt eine hohe Karte und versuchte, ein hohes Paar zu bilden.':
  'Die Bank hielt die Karten mit den besten Aussichten auf eine stärkere Hand.';
 const row=cards=>cards.map((c,i)=>{
  const rank=value(c),suit=Math.floor(c/13);
  return '<span class="'+([1,2].includes(suit)?'redSuit ':'')+(initial[i]===after[i]?'retained':'')+'">'+(rank>10?'JQKA'[rank-11]:rank)+faces[suit]+'</span>'
 }).join('');
 const better=comparePoker(initial,after)>0;
 return `<details class="bankRecap"><summary>So spielte die Bank</summary>
 <small>${target}</small>
 <div>Startblatt ${better||!s.exchanged?'<b>Gewertet</b>':''}</div>
 <div class="bankCards">${row(initial)}</div>
 ${s.exchanged?`<div>Nach dem Tausch ${!better?'<b>Gewertet</b>':''}</div>
 <div class="bankCards">${row(after)}</div>
 ${kept.length?'<small class="keptKey">Gold umrandet · Gehaltene Karten</small>':''}`:''}
 </details>`
}
function pokerSummary(s){
 const a=pokerValue(s.cards),b=pokerValue(s.bank),same=a[0]===b[0],j=a.findIndex((n,i)=>n!==b[i]);
 const label=n=>n<11?n:['Bube','Dame','König','Ass'][n-11];
 let note=(!same?'Die höhere Kombination gewinnt.':j===-1?'Beide Hände sind gleich stark. Die Kartenfarbe entscheidet nie.':'Entscheidend ist der Kartenwert '+label(Math.max(a[j],b[j]))+' gegenüber '+label(Math.min(a[j],b[j]))+'.');
 return `<div class="comparison"><div>Sie <b>${pokerName(s.cards)}</b></div><div>Bank <b>${pokerName(s.bank)}</b></div><small>${note}</small>${bankRecap(s)}</div>`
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
 if(s.i===3)return tablePayout(s,receipt);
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

// Pay exact chip denominations. Large awards move in short stacks of at most five.
function payoutStacks(amount){
 const stacks=[];
 for(const value of [100,50,25,10,5]){
  while(amount>=value){
   const count=Math.min(5,Math.floor(amount/value));
   stacks.push({value,count});amount-=value*count
  }
 }
 return stacks
}
function tablePayout(s,receipt){
 const lines=rouletteLines(s,s.ball),paid=$('paidCount');
 if(!s.stake||!paid||s.paidAtClose==null)return;
 const layer=document.createElement('div');
 layer.className='chipFlight payFlight';layer.setAttribute('aria-hidden','true');
 document.querySelector('.gamePage').append(layer);
 const anchor=el=>{
  const rect=el.getBoundingClientRect();
  return {x:rect.left+rect.width/2,y:rect.top+rect.height/2}
 };
 const visible=el=>{
  const point=anchor(el);
  return point.y>Math.max(0,$('top').getBoundingClientRect().bottom)&&point.y<innerHeight-6
 };
 const payout=lines.reduce((sum,row)=>sum+row.back,0);
 const tasks=[];let count=0;
 for(const row of lines){
  const marker=document.querySelector('.g3 [data-jet="'+row.index+'"]');
  const line=receipt.querySelector('[data-line="'+row.index+'"]');
  if(!marker||!line)continue;
  const credit=line.querySelector('.paidOut'),start=visible(marker)?marker:line.querySelector('.payTip i');
  if(!row.hit){
   if(visible(marker))marker.animate([{opacity:1,translate:'0 0'},{opacity:1,offset:.3},{opacity:0,translate:'0 -36px'}],{duration:390,delay:row.index*43,easing:'ease-in'});
   continue
  }
  const stacks=payoutStacks(row.back),delay=280+count*300;
  count++;
  const fromBoard=start===marker;
  stacks.forEach(({value,count},j)=>{
   const pile=document.createElement('span');
   pile.className='movingStack '+jetClass(value);
   pile.innerHTML=seq(count).map(k=>'<i style="--z:'+k+'">'+value+'</i>').join('');
   layer.append(pile);
   tasks.push({pile,start,credit,delay:delay+j*58,amount:value*count,j})
  });
  if(fromBoard)marker.animate([{scale:'1'},{scale:'1.25'},{scale:'1'}],{duration:410,delay:delay-120});
  line.animate([{backgroundColor:'#ffd77300'},{backgroundColor:'#ffd77338',offset:.33},{backgroundColor:'#ffd77300'}],{duration:850,delay:delay+240});
 }
 if(!tasks.length){layer.remove();return}
 const wallet=document.querySelector('.wallet .coin'),local=receipt.querySelector('.payCredit .coin');
 paid.textContent='0';
 const began=performance.now();
 function tick(now){
  if(game!==s||s.phase!=='done'||!paid.isConnected){layer.remove();return}
  let remaining=0;
  const elapsed=now-began;
  const dest=anchor(visible(wallet)?wallet:visible(local)?local:paid);
  for(const task of tasks){
   const {pile,start,credit,delay,amount,j}=task;
   const t=(elapsed-delay)/1050;
   if(t>=1){pile.style.opacity=0;continue}
   remaining+=amount;
   if(t<0)continue;
   const first=t<.49;
   const from=anchor(first?start:credit),to=first?anchor(credit):dest;
   const u=first?t/.49:(t-.49)/.51,curve=Math.sin(Math.PI*u);
   const x=from.x+(to.x-from.x)*u+curve*(first?(j%2?18:-18):26+j*2);
   const y=from.y+(to.y-from.y)*u-curve*(first?49:28);
   pile.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) scale('+(1-.34*t+.12*curve)+')';
   pile.style.opacity=Math.min(1,t*8,(1-t)*9)
  }
  const current=fmt(payout-remaining);
  if(paid.textContent!==current){paid.textContent=current;tone(740+Math.min(200,elapsed/12),.045)}
  if(remaining)requestAnimationFrame(tick);
  else{
   layer.remove();
   const target=visible(wallet)?wallet:local;
   target.animate([{filter:'brightness(1)'},{filter:'brightness(1.8)',scale:'1.17'},{filter:'brightness(1)'}],{duration:310})
  }
 }
 requestAnimationFrame(tick)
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
// Use the same per-bet settlement for the table, score and chip animation.
function rouletteLines(s,n,practice=false){
 return s.bets.map(({key,amount},index)=>{
  const opt=rouletteBet(key),stake=practice?1:amount,hit=winsBet(key,n);
  const back=hit?stake*(1+opt.pay):0;
  return {key,index,stake,hit,back,net:back-stake,name:opt.name}
 })
}
function rouletteNet(s,n,practice=false){
 return rouletteLines(s,n,practice).reduce((total,row)=>total+row.net,0)
}
const signedChips=value=>(value<0?'−':value>0?'+':'')+fmt(Math.abs(value));
const wheelColor=n=>n===0?'Grün':red(n)?'Rot':'Schwarz';
function wheelBadge(n){
 return `<span class="payoutBall ${n===0?'greenBall':red(n)?'redBall':'blackBall'}" aria-label="${n} ${wheelColor(n)}">${n}</span>`
}
function betCaption(row){
 const opt=insideBets.get(row.key);
 if(!opt)return row.name;
 const numbers=opt.numbers;
 const label=numbers.length>=5?numbers[0]+' bis '+numbers.at(-1):numbers.join(' · ');
 return opt.kind+'<small>'+label+'</small>'
}
function betBreakdown(s,n,actual=false){
 const rows=rouletteLines(s,n),total=betTotal(s.bets),back=rows.reduce((sum,row)=>sum+row.back,0);
 return `<table class="payRows" aria-label="Tipps auf ${n} ${wheelColor(n)}">
 <thead><tr><th scope="col">Tipp</th>${total?'<th scope="col">Einsatz</th><th scope="col">Auszahlung</th><th scope="col">Netto</th>':'<th scope="col">Ergebnis</th>'}</tr></thead>
 <tbody>${rows.map(row=>`<tr class="${row.hit?'paidHit':'paidMiss'}" ${actual?'data-line="'+row.index+'"':''}>
 <th scope="row"><span class="payTip"><i aria-label="${row.hit?'Treffer':'Daneben'}">${row.hit?'✓':'×'}</i><span>${betCaption(row)}</span></span></th>
 ${total?`<td>${fmt(row.stake)}</td><td class="paidOut">${fmt(row.back)}</td><td>${signedChips(row.net)}</td>`:`<td>${row.hit?'Treffer':'Daneben'}</td>`}</tr>`).join('')}</tbody>
 ${total?`<tfoot><tr><th scope="row">Gesamt</th><td>${fmt(total)}</td><td>${fmt(back)}</td><td class="${back>total?'positive':back<total?'negative':''}">${signedChips(back-total)}</td></tr></tfoot>`:''}</table>`
}
function rouletteReceipt(s){
 const final=s.phase==='done',n=s.ball,two=s.spins?.length===2,other=two?1-s.countedSpin:null;
 const net=rouletteNet(s,n),back=s.stake+net,amount=signedChips(net);
 const state=!s.stake?'practice':net>0?'gain':net<0?'loss':'push';
 const hits=s.bets.filter(b=>winsBet(b.key,n)).length;
 const title=!s.stake?'Übungsrunde':net>0?'Gewinn':net<0?'Verlust':'Ausgeglichen';
 const spin=two?(s.countedSpin+1)+'. Dreh zählt':final?'Ergebnis':'Erster Dreh';
 const balance=s.paidAtClose??user().balance;
 return `<section class="receipt wheelPay ${state}" role="status">
 <div class="payBanner">${wheelBadge(n)}
 <div class="payHeadline"><span>${spin} · ${wheelColor(n)}</span>
 <strong>${s.stake?amount+' Chips':hits+' Treffer'}</strong></div>
 <div class="payOutcome"><b>${title}</b><small>${s.stake?hits+' von '+s.bets.length+' getroffen':'Ohne Einsatz'}</small></div>
 </div>
 ${betBreakdown(s,n,true)}
 ${s.stake?`<div class="payNote">Die Auszahlung enthält den Einsatz der getroffenen Tipps.</div>`:''}
 ${final?`<div class="payCredit">
 <div><small>${s.stake?'Gutgeschrieben':'Übungsmodus'}</small><b>${chip}<span id="paidCount">${fmt(back)}</span> Chips</b></div>
 <div><small>Guthaben</small><b>${s.stake&&s.paidAtClose!=null?'<span>'+fmt(balance-net)+' →</span> ':''}<span id="paidBalance">${fmt(balance)}</span></b></div></div>`:
 '<div class="pendingPay">Zwischenstand · Noch nicht abgerechnet</div>'}
 ${two?`<details class="otherSpin"><summary>${other+1}. Dreh · ${s.spins[other]} ${wheelColor(s.spins[other])} · Nicht gewertet</summary>${betBreakdown(s,s.spins[other])}</details>`:''}
 </section>`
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
 const index=s.bets.findIndex(b=>b.key===key);
 if(index<0)return '';
 const b=s.bets[index];
 const status=s.ball==null?'':winsBet(key,s.ball)?' jetHit':' jetMiss';
 return '<span aria-hidden="true" data-jet="'+index+'" class="betDisc '+jetClass(b.amount)+status+'">'+(b.amount||'Ü')+'</span>'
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
 const entry=s.phase==='bet';
 if(!s.bets.length)return '<div class="tipStats">Wählen Sie den Chipwert und tippen Sie auf das Spielfeld. Über «Kombinationen» können Sie sich alle Zahlenpaare, Dreier, Vierer, Sechser und Kolonnen anzeigen lassen.</div>';
 const lines=s.bets.map((b,i)=>{
  const opt=rouletteBet(b.key);
  return `<div class="placedRow"><b>${opt.name}</b><span>${b.amount?b.amount+' Chips':'Üben'}</span>${entry?action('×','putChip(game.bets['+i+'].key,true)','erase'):''}</div>`
 }).join('');
 return `<div class="tipStats">${lines}<div class="totalStake"><b>Gesamt</b><strong>${s.stake} Chips</strong></div></div>`
}
function rouletteForm(s){
 return `<h2>Ihre Tipps · ${s.bets.length} / ${rouletteLimit}</h2>${roulettePreview(s)}
 <small>5 bis 100 Chips pro Tipp. Erneutes Antippen mit demselben Chip entfernt den Tipp. Ein anderer Chip ersetzt ihn.</small>
 <div class="perk"><b>Bei richtiger Lösung</b><p>Sie dürfen zweimal drehen. Der bessere Dreh zählt, alle Tipps bleiben liegen.</p></div>
 ${action((s.stake?s.stake+' Chips setzen':'Ohne Chips üben'),'commitBet()','cta',!validBets(s))}`
}
