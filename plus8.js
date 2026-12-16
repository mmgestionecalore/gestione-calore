/* Novità: avviso di versione nuova, riquadri su «Oggi» (prossimi 30 giorni e letture da verificare), spunte e filtro nell'hub Legionella, modifica dei testi dell'hub. */
(function(){
try{
var css=document.createElement('style');
css.textContent='.p8-ban{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:99999;background:#3a1c10;color:#fff;border:1px solid #ffc247;border-radius:10px;padding:.6rem .9rem;display:flex;gap:.7rem;align-items:center;box-shadow:0 4px 18px rgba(0,0,0,.4);font-size:14px}.p8-ban button{background:#ffc247;color:#2b1204;border:0;border-radius:8px;padding:.35rem .8rem;font-weight:600;cursor:pointer}'+
'.p8-l{list-style:none;padding:0;margin:.4rem 0}.p8-l li{display:flex;gap:.6rem;padding:.3rem 0;border-bottom:1px solid rgba(160,120,90,.35);font-size:13px;align-items:baseline}.p8-d{white-space:nowrap;font-variant-numeric:tabular-nums;min-width:5rem}.p8-late{color:#ff8a6b;font-weight:600}.p8-t{font-size:10px;text-transform:uppercase;letter-spacing:.05em;border:1px solid rgba(160,120,90,.6);border-radius:8px;padding:0 .35rem;opacity:.85;white-space:nowrap}'+
'.p8ck{width:auto!important;margin:0 .45rem 0 0;vertical-align:middle;cursor:pointer}li.p8-ok{opacity:.55}li.p8-ok>*:not(.p8ck){text-decoration:line-through}.p8-ed{background:none;border:0;cursor:pointer;opacity:.6;margin-left:.4rem;font-size:13px;width:auto}.p8-ed:hover{opacity:1}.p8-edit textarea{width:100%;box-sizing:border-box;min-height:70px}.p8-edit .row{display:flex;gap:.5rem;margin-top:.3rem}.p8-chips{display:flex;flex-wrap:wrap;gap:.35rem;margin:.5rem 0}.p8-chips .chip.on{background:#ffc247;color:#2b1204;border-color:#ffc247}';
document.head.appendChild(css);
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var FD=function(s){if(!s)return '–';var p=String(s).slice(0,10).split('-');return p[2]+'/'+p[1]+'/'+p[0]};
var OGGI=function(){try{return typeof oggi==='function'?oggi():new Date().toISOString().slice(0,10)}catch(e){return new Date().toISOString().slice(0,10)}};
var addG=function(d,n){var t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
var fN=function(v){return Number(v).toLocaleString('it-IT',{maximumFractionDigits:3})};
var toastP=function(m){try{if(typeof toast==='function')toast(m)}catch(e){}};
var PAG=async function(tab,sel){var out=[],da=0;for(;;){var r=await sb.from(tab).select(sel).range(da,da+999);if(r.error)throw r.error;out=out.concat(r.data||[]);if(!r.data||r.data.length<1000)break;da+=1000}return out};
var hs=function(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)};
var NOMI={L1:'Lotto 1',L2:'Lotto 2',TLR:'TLR'};

/* ---------- avviso di versione nuova ---------- */
var BAN=0;
async function ver(){
if(BAN)return;
try{
var r=await fetch(location.pathname,{cache:'no-store'});if(!r.ok)return;
var t=await r.text(),re=/<script[^>]+src="([^"]+)"/g,m,n=[];
while((m=re.exec(t)))if(!/^https?:/.test(m[1]))n.push(m[1]);
var a=[].slice.call(document.scripts).map(function(s){return s.getAttribute('src')||''}).filter(function(s){return s&&!/^https?:/.test(s)});
if(n.length&&a.length&&n.sort().join('|')!==a.sort().join('|')){
BAN=1;var d=document.createElement('div');d.className='p8-ban';
d.innerHTML='<span>C’è una versione nuova dell’app.</span><button type="button">Aggiorna</button>';
d.querySelector('button').onclick=function(){location.reload()};
document.body.appendChild(d);
}
}catch(e){}
}
setTimeout(ver,8000);setInterval(ver,600000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)ver()});

/* ---------- Oggi: prossimi 30 giorni e letture da verificare ---------- */
var C={};
function riempi(box,key,fn){
var c=C[key];
if(c&&Date.now()-c.t<60000){box.innerHTML=c.h;legaVai(box);return}
fn(box).then(function(){C[key]={t:Date.now(),h:box.innerHTML}}).catch(function(){box.innerHTML='<p class="muted">Non riesco a leggere i dati.</p>'});
}
function legaVai(box){var b=box.querySelector('#p8gol');if(b)b.onclick=function(){if(typeof apri==='function')apri('letture')}}
async function scadCard(box){
var og=OGGI(),lim=addG(og,30);
var s=await PAG('scadenze','id,titolo,data,fatto'),a=await PAG('attivita','id,titolo,stato,scadenza'),it=[];
s.forEach(function(x){if(x.fatto!==true&&x.data&&String(x.data).slice(0,10)<=lim)it.push({d:String(x.data).slice(0,10),t:x.titolo,k:'Scadenza'})});
a.forEach(function(x){if(!/fatt|chius|complet|annull/i.test(x.stato||'')&&x.scadenza&&String(x.scadenza).slice(0,10)<=lim)it.push({d:String(x.scadenza).slice(0,10),t:x.titolo,k:'Attività'})});
it.sort(function(x,y){return x.d.localeCompare(y.d)});
var row=function(x){return '<li><span class="p8-d'+(x.d<og?' p8-late':'')+'">'+FD(x.d)+'</span><span class="p8-t">'+x.k+'</span><span>'+E(x.t)+'</span></li>'};
var late=it.filter(function(x){return x.d<og}).length;
box.innerHTML='<h3 class="ch">Da non perdere · prossimi 30 giorni <span class="muted">('+it.length+(late?', di cui '+late+' scadut'+(late===1?'a':'e'):'')+')</span></h3>'+
(it.length?'<ul class="p8-l">'+it.slice(0,8).map(row).join('')+'</ul>'+(it.length>8?'<details><summary>Mostra tutte ('+it.length+')</summary><ul class="p8-l">'+it.slice(8).map(row).join('')+'</ul></details>':''):'<p class="muted">Niente in scadenza nei prossimi 30 giorni.</p>');
}
async function lettureCard(box){
var rows=await PAG('letture','id,lista,sp_id,impianto,attivita,lettura,data,chk,note,creato');
var og=OGGI(),dal=addG(og,-45),dalC=addG(og,-14),ser={},out=[];
rows.forEach(function(r){var k=r.lista+'|'+r.impianto+'|'+r.attivita;(ser[k]=ser[k]||[]).push(r)});
Object.keys(ser).forEach(function(k){
var a=ser[k].filter(function(r){return r.data}).sort(function(x,y){return String(x.data).localeCompare(String(y.data))||x.sp_id-y.sp_id});
a.forEach(function(r,i){
var dd=String(r.data).slice(0,10);
if(!(dd>=dal||String(r.creato||'').slice(0,10)>=dalC))return;
var p=null;for(var j=i-1;j>=0;j--){if(a[j].lettura!=null&&String(a[j].data).slice(0,10)!==dd){p=a[j];break}}
var m=[];
if(r.chk&&r.chk!=='OK')m.push('controllo «'+r.chk+'»');
if(r.lettura==null)m.push('valore mancante');
else if(Number(r.lettura)===0)m.push('valore zero');
else if(p&&Number(r.lettura)<Number(p.lettura))m.push('più bassa della precedente ('+fN(p.lettura)+' del '+FD(p.data)+')');
else if(p&&Number(r.lettura)===Number(p.lettura))m.push('uguale alla lettura del '+FD(p.data));
if(a.some(function(o,x){return x!==i&&String(o.data).slice(0,10)===dd}))m.push('doppione nello stesso giorno');
var g=m.length;
if(r.note)m.push('nota: '+r.note);
if(m.length)out.push({lab:(NOMI[r.lista]||r.lista)+' · '+r.impianto+' · '+(/CH4/i.test(r.attivita)?'gas':'calore'),d:dd,v:r.lettura,m:m,g:g?1:0});
});
});
out.sort(function(x,y){return (y.g-x.g)||y.d.localeCompare(x.d)});
var gr=out.filter(function(x){return x.g}).length;
var row=function(x){return '<li><span class="p8-d">'+FD(x.d)+'</span><span><b>'+E(x.lab)+'</b>'+(x.v!=null?' · '+fN(x.v):'')+'<br><span class="muted">'+E(x.m.join(' · '))+'</span></span></li>'};
box.innerHTML='<h3 class="ch">Letture da verificare <span class="muted">('+out.length+')</span></h3>'+
(out.length?'<p class="muted" style="margin:.2rem 0">Letture degli ultimi 45 giorni o inserite da meno di 14 giorni: '+gr+' con possibili errori, '+(out.length-gr)+' solo con una nota.</p><ul class="p8-l">'+out.slice(0,6).map(row).join('')+'</ul>'+(out.length>6?'<details><summary>Mostra tutte ('+out.length+')</summary><ul class="p8-l">'+out.slice(6).map(row).join('')+'</ul></details>':''):'<p class="muted">Nessuna anomalia nelle letture recenti.</p>')+
'<p class="muted"><button type="button" class="ghost mini" id="p8gol">Apri Letture e consumi</button></p>';
legaVai(box);
}
function oggiPasso(){
var g=document.querySelector('#home > div.grid');
if(!g||document.getElementById('p8l'))return;
if(typeof modoOff!=='undefined'&&modoOff)return;
var s=document.createElement('div');s.className='card';s.id='p8s';s.innerHTML='<p class="muted">Carico le scadenze…</p>';
var l=document.createElement('div');l.className='card';l.id='p8l';l.innerHTML='<p class="muted">Controllo le letture…</p>';
g.parentNode.insertBefore(s,g);g.parentNode.insertBefore(l,g);
riempi(s,'s',scadCard);riempi(l,'l',lettureCard);
}

/* ---------- Hub: spunte, filtro, modifica testi ---------- */
async function spunte(dv){
var lis=[].slice.call(dv.querySelectorAll('ul.lst > li'));if(!lis.length)return;
var mp={};
try{(await PAG('hub_spunte','chiave,fatto')).forEach(function(r){mp[r.chiave]=r.fatto})}catch(e){return}
var h3=dv.querySelector('h3'),cnt=document.createElement('span');cnt.className='muted';cnt.style.marginLeft='.5rem';h3.appendChild(cnt);
function conta(){cnt.textContent='· '+dv.querySelectorAll('.p8ck:checked').length+' su '+lis.length+' verificati'}
lis.forEach(function(li){
var k='dv:'+hs(li.textContent.trim());
var cb=document.createElement('input');cb.type='checkbox';cb.className='p8ck';cb.title='Segna come verificato';cb.checked=!!mp[k];
li.classList.toggle('p8-ok',cb.checked);li.insertBefore(cb,li.firstChild);
cb.onchange=async function(){
li.classList.toggle('p8-ok',cb.checked);
var r=await sb.from('hub_spunte').upsert({chiave:k,fatto:cb.checked,aggiornato_il:new Date().toISOString()});
if(r.error){cb.checked=!cb.checked;li.classList.toggle('p8-ok',cb.checked);toastP('Non riesco a salvare la spunta')}
conta();
};
});
conta();
}
function filtro(kh){
var h3=kh.querySelector('h3');if(!h3)return;
var TG=[['Tutti',[]],['CSA',['csa']],['Penali',['penal']],['DVR',['dvr']],['Formazione',['formazione','webinar']],['Contratto',['contratto']],['Campionamenti',['campion']]];
var d=document.createElement('div');d.className='p8-chips';
d.innerHTML=TG.map(function(t,i){return '<button type="button" class="chip'+(i?'':' on')+'" data-i="'+i+'">'+t[0]+'</button>'}).join('');
h3.parentNode.insertBefore(d,h3.nextSibling);
d.onclick=function(ev){
var b=ev.target.closest('button');if(!b)return;
var kw=TG[+b.dataset.i][1];
[].forEach.call(d.children,function(x){x.classList.toggle('on',x===b)});
kh.querySelectorAll('ul.lst > li').forEach(function(li){var t=li.textContent.toLowerCase();li.style.display=(!kw.length||kw.some(function(w){return t.indexOf(w)>=0}))?'':'none'});
};
}
var M={busy:0,rows:null,t:0};
function apriEdit(li,row,rest){
var fr=document.createDocumentFragment();
while(li.firstChild)fr.appendChild(li.firstChild);
var w=document.createElement('div');w.className='p8-edit';
w.innerHTML='<b>'+E(row.etichetta)+'</b><textarea></textarea><div class="row"><button type="button" class="ghost mini" data-s="1">Salva</button><button type="button" class="ghost mini" data-a="1">Annulla</button></div>';
var ta=w.querySelector('textarea');ta.value=rest;li.appendChild(w);ta.focus();
w.querySelector('[data-a]').onclick=function(){li.removeChild(w);li.appendChild(fr)};
w.querySelector('[data-s]').onclick=async function(){
var nv=ta.value.trim();if(!nv||nv===rest){li.removeChild(w);li.appendChild(fr);return}
var r=await sb.from('hub_testi').update({testo:nv,aggiornato_il:new Date().toISOString()}).eq('id',row.id).select('id');
if(r.error||!r.data||!r.data.length){toastP('Non riesco a salvare il testo');return}
toastP('Testo salvato');M.rows=null;setTimeout(function(){location.reload()},700);
};
}
async function modifica(cards){
if(M.busy)return;M.busy=1;
try{
var rows=(M.rows&&Date.now()-M.t<30000)?M.rows:await PAG('hub_testi','id,etichetta,testo');
M.rows=rows;M.t=Date.now();
cards.forEach(function(c){c.querySelectorAll('li').forEach(function(li){
if(li.dataset.p8e)return;
var b=li.querySelector(':scope > b');if(!b)return;
var bt0=b.textContent,lab=bt0.replace(/:\s*$/,'').trim();
var full=li.textContent,rest=full.slice(full.indexOf(bt0)+bt0.length).replace(/^[:\s]+/,'').trim();
var row=rows.filter(function(r){return r.etichetta===lab&&String(r.testo||'').trim()===rest})[0];
if(!row)return;
li.dataset.p8e='1';
var bt=document.createElement('button');bt.type='button';bt.className='p8-ed';bt.title='Modifica il testo';bt.textContent='✎';
bt.onclick=function(){apriEdit(li,row,rest)};li.appendChild(bt);
})});
}catch(e){}finally{M.busy=0}
}
function hubPasso(){
var cards=[].slice.call(document.querySelectorAll('#main > div.card'));
var T=function(c){var h=c.querySelector('h3');return h?h.textContent:''};
var dv=cards.filter(function(c){return /da verificare/i.test(T(c))})[0];
var kh=cards.filter(function(c){return /know-how/i.test(T(c))})[0];
if(dv&&!dv.dataset.p8){dv.dataset.p8='1';spunte(dv)}
if(kh&&!kh.dataset.p8){kh.dataset.p8='1';filtro(kh)}
var altri=cards.filter(function(c){return c!==dv&&c!==kh&&/ruoli e contatti|scheda contratto/i.test(T(c))});
if(altri.length)modifica(altri);
}

var main=document.getElementById('main'),pend=0;
function passo(){pend=0;try{oggiPasso();hubPasso()}catch(e){}}
if(main)new MutationObserver(function(){if(!pend){pend=1;setTimeout(passo,150)}}).observe(main,{childList:true,subtree:true});
passo();
}catch(e){try{console.error('plus8',e)}catch(_){}}
})();
