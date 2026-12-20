'use strict';
let selectedClass=0,adminPage='classes',station=0;
function teacher(page=adminPage,c=selectedClass){
 go('teacher');selectedClass=c;adminPage=page;
 let cl=db.classes[c],all=cl.people.flatMap(p=>p.log);
 app.innerHTML=`<section class="wrap page stack"><div class="between"><h1>Lehrpersonenbereich</h1>
 <div class="filters">${[['classes','Klassen'],['stats','Auswertung'],['creator','Creator']].map(([v,t])=>action(t,"teacher('"+v+"')",'tab '+(page===v?'on':''))).join('')}</div></div>
 <p>Lokale Demo ohne Zugriffsschutz. Bitte nur Testdaten verwenden. Änderungen bleiben in diesem Browser.</p>
 ${page==='creator'?creatorView():`<div class="row">
 <label class="grow">Klassencode<select onchange="teacher(adminPage,+this.value)">${db.classes.map((el,j)=>`<option value="${j}" ${c===j?'selected':''}>${esc(el.code)} · ${el.people.length} Profile</option>`).join('')}</select></label>
 ${action('+ Klasse erstellen','addClass()','btn')}</div>
 ${page==='classes'?`<div class="split"><div class="panel stack"><div class="between"><h2>Freischaltungen</h2>${action(cl.open.every(Boolean)?'Alle sperren':'Alle öffnen','toggleAll()','btn mini')}</div>
 ${titles.map((t,j)=>`<div class="between entry"><div><strong>${t}</strong><br><small>DL ${1+Math.floor(j/2)} · ${esc(topic(j))}</small></div><button aria-pressed="${cl.open[j]}" class="btn mini ${cl.open[j]?'on':''}" onclick="toggleGame(${j})">${cl.open[j]?icon('check',16)+'Offen':icon('lock',16)+'Gesperrt'}</button></div>`).join('')}
 <label class="row entry"><input type="checkbox" style="width:18px;height:18px" ${cl.rank?'checked':''} onchange="db.classes[selectedClass].rank=this.checked;save()">Rangliste im Fortschritt anzeigen</label></div>
 <div class="panel stack"><div class="between"><h2>Testprofile</h2>${action('+ Profil','addProfile()','btn mini')}</div>
 <small>Öffnen Sie ein Profil zum Testen. Der vierstellige Code ist in dieser Demo sichtbar.</small>
 ${cl.people.map((p,j)=>`<div class="entry stack"><div class="between"><b>${esc(p.name)}</b><span class="gold">Code ${p.pin}</span></div><div class="row">${action('Öffnen','switchUser(selectedClass,'+j+')','btn mini')}${action('Bearbeiten','addProfile('+j+')','btn mini')}${action('Zurücksetzen','resetPlayer('+j+')','subtle mini')}</div></div>`).join('')}</div></div>`:
 `<div class="between"><h2>Klassenstand</h2>${action('CSV exportieren','csv()','btn mini')}</div>${kpis(all)}
 <div class="panel stack"><h2>Spieltische</h2>${titles.map((t,i)=>{let a=all.filter(x=>x.g===i);return '<div class="entry between"><b>'+t+'</b><span>'+a.length+' Antworten · '+pct(a)+' richtig</span></div>'}).join('')}</div>
 <h2>Individuelle Ergebnisse</h2>${cl.people.map(p=>`<details class="panel"><summary>${esc(p.name)} · ${fmt(p.balance)} Chips · ${p.log.length} Antworten · ${pct(p.log)} richtig</summary><div class="stack">${titles.map((t,i)=>`<div class="between"><b>${t}</b><small>${p.rounds[i]} Runden · ${pct(p.log.filter(x=>x.g===i))} richtig</small></div>`).join('')}${historyPanel(p)}</div></details>`).join('')}
 <div class="panel stack"><h3>Häufigste Fehler</h3>${commonMistakes(all)}</div>`}`}</section>`
}
function commonMistakes(log){let fails=new Map();for(let l of log)if(!l.ok)fails.set(l.q,(fails.get(l.q)||0)+1);return [...fails].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([q,n])=>`<p class="entry"><b class="bad">${n}× </b> ${esc(q)}</p>`).join('')||'<p>Keine Fehler erfasst.</p>'}
function toggleAll(){let cl=db.classes[selectedClass];cl.open.fill(!cl.open.every(Boolean));save();teacher()}
function toggleGame(i){let cl=db.classes[selectedClass];cl.open[i]=!cl.open[i];let scroll=scrollY;save();teacher();scrollTo(0,scroll)}
function addClass(){
 pop('Neue Testklasse',`<form id="newClass" class="stack"><label>Klassencode<input name="code" required maxlength="18" pattern="[A-Za-z0-9]{2,18}" placeholder="z. B. BM27A"></label><label>Fiktive Spielernamen, ein Name pro Zeile<textarea required name="names" rows="5" placeholder="Kim"></textarea></label><small>Die ersten zwei Stationen sind offen. Pro Person wird ein vierstelliger Testcode erstellt.</small><p id="error" class="bad"></p><button class="cta">Klasse anlegen</button></form>`);
 $('newClass').onsubmit=e=>{e.preventDefault();let d=new FormData(e.target),code=d.get('code').toUpperCase(),names=d.get('names').split('\n').map(n=>n.trim()).filter(Boolean);
 if(db.classes.some(c=>c.code===code))return $('error').textContent='Dieser Klassencode existiert bereits.';
 if(names.length<1||names.length>60||names.some(n=>n.length>24)||new Set(names).size!==names.length)return $('error').textContent='Bitte 1 bis 60 verschiedene Namen mit höchstens 24 Zeichen angeben.';
 let cl=makeClass(code,[],2);for(let n of names)cl.people.push(makePlayer(n,freePin(cl)));db.classes.push(cl);save();teacher('classes',db.classes.length-1)}
}
function freePin(cl){let n;do{n=String(1000+rand(9000))}while(cl.people.some(p=>p.pin===n));return n}
function addProfile(j=-1){
 let cl=db.classes[selectedClass],p=cl.people[j]||makePlayer('',freePin(cl));
 if(j<0&&cl.people.length>=60)return toast('Maximal 60 Testprofile je Klasse.');
 pop(j<0?'Testprofil anlegen':'Testprofil bearbeiten',`<form id="setP" class="stack"><label>Fiktiver Name<input name="name" maxlength="24" required value="${esc(p.name)}"></label><label>Vierstelliger Testcode<input name="pin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" required value="${p.pin}"></label><p class="bad" id="error"></p><button class="cta">Speichern</button></form>`);
 $('setP').onsubmit=e=>{e.preventDefault();let d=new FormData(e.target),n=d.get('name').trim(),pin=d.get('pin');if(!n||cl.people.some((v,i)=>j!==i&&(n===v.name||pin===v.pin)))return $('error').textContent='Name und Code müssen in der Klasse eindeutig sein.';p.name=n;p.pin=pin;if(j===-1)cl.people.push(p);save();teacher()}
}
function resetPlayer(j){let cl=db.classes[selectedClass],p=cl.people[j];pop('Spielstand zurücksetzen?',`<p>Alle Antworten und Runden von ${esc(p.name)} werden gelöscht. Der persönliche Code bleibt erhalten.</p>${action('Spielstand löschen','doReset('+j+')')}${action('Abbrechen','modal.close()','btn')}`)}
function doReset(j){let a=db.classes[selectedClass].people;a[j]=makePlayer(a[j].name,a[j].pin);save();teacher()}
function download(name,body,type){let url=URL.createObjectURL(new Blob([body],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
function csv(){let cl=db.classes[selectedClass];let rows=[['Testprofil','Station','Runden','Antworten','Richtig','Chips gesamt'],...cl.people.flatMap(p=>titles.map((t,i)=>{let L=p.log.filter(x=>x.g===i);return [p.name,t,p.rounds[i],L.length,L.filter(x=>x.ok).length,p.balance]}))];download('LawVegas-'+cl.code+'.csv','\ufeff'+rows.map(row=>row.map(v=>'"'+(/^[=+@-]/.test(v)?"'":"")+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv;charset=utf-8')}
function creatorView(){
 return `<div class="panel stack"><div class="between"><h2>Aufgabenpaket</h2><div class="row">${action('JSON exportieren','exportPack()','btn mini')}${action('JSON importieren',"$('file').click()",'btn mini')}<input type="file" accept=".json" id="file" hidden onchange="importPack(this.files[0])"></div></div>
 <small>Ein gemeinsames Paket für alle lokalen Klassen. Ein Import ersetzt das ganze Paket. Frühere Antworten bleiben in der Statistik erhalten. Mit neuen Inhalten beginnen die betroffenen Spielrunden von vorn.</small>
 <div class="split"><label>Station<select onchange="station=+this.value;teacher()">${titles.map((t,i)=>`<option value="${i}" ${station===i?'selected':''}>${t} · ${pool(i).length} Aufgaben</option>`).join('')}</select></label><form class="row" onsubmit="event.preventDefault();renameTopic()"><label class="grow">Thema<input maxlength="40" id="topicName" required value="${esc(topic(station))}"></label><button class="btn mini">Umbenennen</button></form></div>
 <div class="between"><h3>${titles[station]}</h3>${action('+ Neue Aufgabe','editor()')}</div>
 ${station===1?'<small>Für das Bingofeld sind mindestens neun unterschiedliche Lösungsbegriffe nötig. Der Begriff darf höchstens 30 Zeichen lang sein.</small>':''}
 ${pool(station).map((q,i)=>`<div class="entry between"><div class="grow">${esc(q.q)}<br><small class="good">${esc(q.answers[0])}</small></div>${action('Bearbeiten','editor('+i+')','btn mini')}</div>`).join('')}
 ${action('Originalpaket wiederherstellen','resetPack()','btn')}</div>`
}
function renameTopic(){let v=$('topicName').value.trim();if(!v)return toast('Bitte einen Titel eingeben.');db.topics??=[...topics];db.topics[station]=v;save();teacher()}
function editor(j=-1){
 let q=pool(station)[j]||{q:'',answers:['','',''],why:''};
 pop(j<0?'Aufgabe erstellen':'Aufgabe bearbeiten',`<form class="stack" id="edit"><label>Aufgabe<textarea required maxlength="700" name="q">${esc(q.q)}</textarea></label>
 ${q.answers.map((a,i)=>`<label>${['Richtige Antwort','Falsche Antwort A','Falsche Antwort B'][i]}<input maxlength="${station===1&&i===0?30:180}" required name="a${i}" value="${esc(a)}"></label>`).join('')}
 ${station===7?'<label>ZGB-Artikel für die Zusatzfrage (optional)<input name="article" placeholder="z. B. 19a" pattern="[0-9]{1,4}[a-z]?" value="'+esc(q.article||'')+'"></label>':''}<label>Erklärung und Rechtsgrundlage<textarea required maxlength="900" name="why">${esc(q.why)}</textarea></label>
 <p class="bad" id="error"></p><button class="cta">Speichern</button>${j<0?'':`<button class="btn" type="button" onclick="removeQuestion(${j})">Aufgabe löschen</button>`}</form>`);
 $('edit').onsubmit=e=>{e.preventDefault();let d=new FormData(e.target),item={id:uid(),q:d.get('q').trim(),answers:seq(3).map(i=>d.get('a'+i).trim()),why:d.get('why').trim(),article:d.get('article')||''};let a=pool(station).slice();if(j<0)a.push(item);else a[j]=item;setQuestions(a)}
}
const uid=()=>Date.now().toString(36)+'_'+Math.random().toString(36).slice(2);
function valid(a,i){
 const str=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
 if(!Array.isArray(a)||!a.length||a.length>250||!a.every(x=>x&&(!x.article||typeof x.article==='string'&&/^[0-9]{1,4}[a-z]?$/.test(x.article))&&str(x.q,700)&&str(x.why,900)&&Array.isArray(x.answers)&&x.answers.length===3&&x.answers.every(v=>str(v,180))&&new Set(x.answers.map(v=>v.trim().toLowerCase())).size===3))throw Error('Pro Tisch sind 1 bis 250 vollständige Aufgaben mit je drei unterschiedlichen Antworten nötig.');
 if(i===1&&(new Set(a.map(x=>x.answers[0].trim().toLowerCase())).size<9||a.some(x=>x.answers[0].length>30)))throw Error('Bingo benötigt mindestens neun verschiedene Lösungsbegriffe mit je maximal 30 Zeichen.')
}
function clearGames(i){for(let cl of db.classes)for(let p of cl.people){if(i===undefined)p.saved={};else delete p.saved[i]}}
function setQuestions(a){try{valid(a,station)}catch(e){$('error').textContent=e.message;return}
 db.custom??=structuredClone(starter);db.custom[station]=a;clearGames(station);save();teacher();toast('Aufgabenpaket aktualisiert.')}
function removeQuestion(j){if(confirm('Diese Aufgabe aus dem lokalen Paket löschen?'))setQuestions(pool(station).filter((v,k)=>j!==k))}
function resetPack(){if(confirm('Alle lokalen Aufgabenänderungen und angefangenen Runden löschen?')){db.custom=null;db.topics=null;clearGames();save();teacher()}}
function exportPack(){download('LawVegas-Aufgaben.json',JSON.stringify({version:1,topics:seq(8).map(topic),games:seq(8).map(pool)},null,2),'application/json')}
async function importPack(file){
 if(!file)return;
 try{
 if(file.size>4000000)throw Error('Datei zu gross.');
 let obj=JSON.parse(await file.text());if(obj.version!==1||!Array.isArray(obj.topics)||obj.topics.length!==8||!obj.topics.every(t=>typeof t==='string'&&t.trim()&&t.length<=40)||!Array.isArray(obj.games)||obj.games.length!==8)throw Error('Bitte eine Law-Vegas-Datei mit acht Spielstationen wählen.');
 let pack=obj.games.map((a,i)=>{valid(a,i);return a.map(({q,answers,why,article})=>({id:uid(),article:article||'',q:q.trim(),answers:answers.map(x=>x.trim()),why:why.trim()}))});
 if(confirm('Lokales Paket durch '+pack.flat().length+' Aufgaben ersetzen? Angefangene Runden werden beendet.')){db.topics=obj.topics;db.custom=pack;clearGames();save();teacher();toast('Aufgaben importiert.')}
 }catch(e){toast(e instanceof SyntaxError?'Ungültige JSON-Datei.':e.message)}
 if($('file'))$('file').value=''
}
