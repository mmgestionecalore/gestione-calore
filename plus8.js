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
function legaVai(box){
var b=box.querySelector('#p8gol');if(b)b.onclick=function(){if(typeof apri==='function')apri('letture')};
box.onclick=async function(ev){
var t=ev.target.closest('button[data-k]');if(!t)return;
var li=t.closest('li'),k=t.dataset.k,a=t.dataset.a;
if(a==='n'){var w=document.createElement('span');w.innerHTML='<input type="text" class="p8-nota" placeholder="Nota (facoltativa)" style="width:12rem"> <button type="button" class="ghost mini" data-a="s">Salva</button>';w.lastChild.dataset.k=k;t.replaceWith(w);w.firstChild.focus();return}
t.disabled=true;
var nota=null;
if(a==='s'){var inp=li.querySelector('.p8-nota');nota=(inp&&inp.value.trim())||null}
var r=a==='r'?await sb.from('letture_controllate').delete().eq('chiave',k):await sb.from('letture_controllate').upsert({chiave:k,stato:'controllata',nota:nota,aggiornato_il:new Date().toISOString()});
if(r.error){toastP('Non riesco a salvare');t.disabled=false;return}
delete C.l;riempi(box,'l',lettureCard);
};
}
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
var ctl={};try{(await PAG('letture_controllate','chiave,stato,nota')).forEach(function(r){ctl[r.chiave]={n:r.nota||''}})}catch(e){}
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
if(m.length)out.push({lab:(NOMI[r.lista]||r.lista)+' · '+r.impianto+' · '+(/CH4/i.test(r.attivita)?'gas':'calore'),d:dd,v:r.lettura,m:m,g:g?1:0,k:r.lista+':'+r.sp_id+':'+r.lettura});
});
});
out.sort(function(x,y){return (y.g-x.g)||y.d.localeCompare(x.d)});
var vis=out.filter(function(x){return !ctl[x.k]}),fatte=out.filter(function(x){return ctl[x.k]});
var gr=vis.filter(function(x){return x.g}).length;
var row=function(x,rip){return '<li><span class="p8-d">'+FD(x.d)+'</span><span style="flex:1"><b>'+E(x.lab)+'</b>'+(x.v!=null?' · '+fN(x.v):'')+'<br><span class="muted">'+E(x.m.join(' · '))+'</span>'+(rip&&ctl[x.k]&&ctl[x.k].n?'<br><span class="muted">Nota: '+E(ctl[x.k].n)+'</span>':'')+'</span><button type="button" class="ghost mini" data-k="'+E(x.k)+'"'+(rip?' data-a="r"':' data-a="n"')+'>'+(rip?'Ripristina':'Controllata')+'</button></li>'};
box.innerHTML='<h3 class="ch">Letture da verificare <span class="muted">('+vis.length+')</span></h3>'+
(vis.length?'<p class="muted" style="margin:.2rem 0">Letture degli ultimi 45 giorni o inserite da meno di 14 giorni: '+gr+' con possibili errori, '+(vis.length-gr)+' solo con una nota. Premi «Controllata» quando hai verificato o corretto la lettura.</p><ul class="p8-l">'+vis.slice(0,6).map(function(x){return row(x,0)}).join('')+'</ul>'+(vis.length>6?'<details><summary>Mostra tutte ('+vis.length+')</summary><ul class="p8-l">'+vis.slice(6).map(function(x){return row(x,0)}).join('')+'</ul></details>':''):'<p class="muted">Nessuna anomalia da verificare.</p>')+
(fatte.length?'<details><summary>Già controllate ('+fatte.length+')</summary><ul class="p8-l">'+fatte.map(function(x){return row(x,1)}).join('')+'</ul></details>':'')+
'<p class="muted"><button type="button" class="ghost mini" id="p8gol">Apri Letture e consumi</button></p>';
legaVai(box);
}
function oggiPasso(){
var g=document.querySelector('#home > div.grid');
if(!g||document.getElementById('p8l'))return;
if(typeof modoOff!=='undefined'&&modoOff)return;
var s=document.createElement('div');s.className='card';s.id='p8s';s.innerHTML='<p class="muted">Carico le scadenze…</p>';
var l=document.createElement('div');l.className='card';l.id='p8l';l.innerHTML='<p class="muted">Controllo le letture…</p>';
g.parentNode.insertBefore(l,g); /* le scadenze sono già in «Adesso» e «Da tenere d'occhio» */
riempi(l,'l',lettureCard);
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

/* ---------- Letture: importazione da file ---------- */
var p2=function(n){return ('0'+n).slice(-2)};
var nrm=function(s){return String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim()};
function xl(cb){if(window.XLSX)return cb();var s=document.createElement('script');s.src='https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';s.integrity='sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT';s.crossOrigin='anonymous';s.onload=function(){cb()};s.onerror=function(){cb('err')};document.head.appendChild(s)}
function csvRighe(t){
var l0=t.split('\n')[0],d=(l0.split(';').length>l0.split(',').length)?';':',';
var out=[],r=[],c='',q=false;
for(var i=0;i<t.length;i++){var ch=t[i];
if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}
else if(ch==='"')q=true;
else if(ch===d){r.push(c);c=''}
else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';out.push(r);r=[]}
else c+=ch}
if(c!==''||r.length){r.push(c);out.push(r)}
return out}
function nNum(v){if(v==null||v==='')return null;if(typeof v==='number')return v;var s=String(v).trim().replace(/\s/g,'');if(!s)return null;if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');var n=parseFloat(s);return isNaN(n)?null:n}
function nData(v){
if(v==null||v==='')return null;var d;
if(v instanceof Date){d=new Date(v.getTime()+12*36e5);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
if(typeof v==='number'){d=new Date(Date.UTC(1899,11,30)+Math.floor(v)*864e5);return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate())}
var s=String(v).trim(),m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
if(m)return m[3]+'-'+p2(m[2])+'-'+p2(m[1]);
m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[1]+'-'+m[2]+'-'+m[3]:null}
async function leggiFile(f){
var nome=f.name.toLowerCase(),aoa;
if(/\.(csv|txt)$/.test(nome)){aoa=csvRighe((await f.text()).replace(/^﻿/,''))}
else{
await new Promise(function(res,rej){xl(function(e){e?rej(new Error('Non riesco a caricare il lettore Excel')):res()})});
var wb=XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:true});
aoa=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:null});
}
var hi=-1;
for(var i=0;i<Math.min(aoa.length,15);i++){if(aoa[i]&&aoa[i].some(function(c){return /^lettura/.test(nrm(c))})){hi=i;break}}
if(hi<0)throw new Error('Non trovo la colonna «Lettura» nel file');
var H=aoa[hi].map(nrm),col=function(re){for(var j=0;j<H.length;j++)if(re.test(H[j]))return j;return -1};
var ix={imp:col(/^impianto/),att:col(/^attivit/),val:col(/^lettura/),dat:col(/^data/),chk:col(/^(check|controllo)/),note:col(/^note/),id:col(/^id$/)};
if(ix.imp<0||ix.att<0||ix.val<0||ix.dat<0)throw new Error('Servono le colonne Impianto, Attività, Lettura e Data');
var cel=function(x,j){return j>=0&&x[j]!=null&&x[j]!==''?String(x[j]).trim():null};
var out=[];
for(var r=hi+1;r<aoa.length;r++){var x=aoa[r];
if(!x||!x.some(function(c){return c!=null&&c!==''}))continue;
out.push({imp:cel(x,ix.imp)||'',att:cel(x,ix.att),val:nNum(x[ix.val]),dat:nData(x[ix.dat]),chk:cel(x,ix.chk),note:cel(x,ix.note),id:ix.id>=0?parseInt(x[ix.id],10):NaN});
}
return out}
var PR=null;
async function anteprima(f){
var res=document.getElementById('p8res');if(!f)return;
res.textContent='Leggo il file…';
try{
var lis=document.getElementById('p8lis').value,righe=await leggiFile(f);
var ex=await PAG('letture','lista,sp_id,impianto,attivita,lettura,data');
var chiave=function(i,a,d,v){return [String(i||'').trim().toUpperCase(),a||'',d||'',v==null?'x':Number(v).toFixed(3)].join('|')};
var gia={},usati={},maxS=899999;
ex.filter(function(r){return r.lista===lis}).forEach(function(r){gia[chiave(r.impianto,r.attivita,String(r.data||'').slice(0,10),r.lettura)]=1;usati[r.sp_id]=1;if(r.sp_id>maxS)maxS=r.sp_id});
var nuove=[],presenti=0,scartate=0;
righe.forEach(function(x){
if(!x.imp||!x.dat){scartate++;return}
var k=chiave(x.imp,x.att,x.dat,x.val);
if(gia[k]){presenti++;return}
gia[k]=1;
if(!isNaN(x.id)&&!usati[x.id]){x.sp=x.id;usati[x.id]=1}else{x.sp=++maxS}
nuove.push(x)});
PR={lis:lis,nuove:nuove};var ign=await nomiIgnoti(nuove,ex);
var ds=nuove.map(function(x){return x.dat}).sort();
res.innerHTML='<p>'+righe.length+' righe nel file: <b>'+nuove.length+' nuove</b>, '+presenti+' già presenti, '+scartate+' scartate (senza impianto o data).'+(nuove.length?' Date da '+FD(ds[0])+' a '+FD(ds[ds.length-1])+'.':'')+'</p>'+
(nuove.length?'<ul class="p8-l">'+nuove.slice(0,6).map(function(x){return '<li><span class="p8-d">'+FD(x.dat)+'</span><span>'+E(x.imp)+' · '+(x.val==null?'(vuota)':fN(x.val))+(x.note?' · '+E(x.note):'')+'</span></li>'}).join('')+'</ul><p><button type="button" class="ghost mini" id="p8go">Importa '+nuove.length+' righe</button></p>':'');
if(ign.length)res.insertAdjacentHTML('beforeend','<div><p class="p8-late">Attenzione: '+ign.length+' nomi di impianto non compaiono né nelle letture già salvate né nell’elenco impianti. Controlla che non siano errori di battitura prima di importare:</p><ul class="p8-l">'+ign.map(function(x){return '<li><span class="p8-d">'+x.n+' righe</span><span><b>'+E(x.k)+'</b>'+(x.sug?'<br><span class="muted">forse: '+E(x.sug)+'</span>':'')+'</span></li>'}).join('')+'</ul></div>');
var go=document.getElementById('p8go');
if(go)go.onclick=async function(){
go.disabled=true;
var now=new Date().toISOString(),rows=PR.nuove.map(function(x){return{lista:PR.lis,sp_id:x.sp,impianto:x.imp,attivita:x.att,lettura:x.val,data:x.dat,chk:x.chk,note:x.note,titolo:PR.lis,autore:'Importato da file',creato:now}});
for(var i=0;i<rows.length;i+=200){
var r=await sb.from('letture').insert(rows.slice(i,i+200));
if(r.error){res.textContent='Errore: '+r.error.message+' (righe già inserite prima dell’errore: '+i+')';return}
}
delete C.l;toastP(rows.length+' letture aggiunte');
res.textContent='Fatto: '+rows.length+' letture aggiunte.';
if(typeof apri==='function')setTimeout(function(){apri('letture')},900);
};
}catch(e){res.textContent='Non riesco a leggere il file: '+(e&&e.message||e)}
}
function nn8(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/\([^)]*\)/g,' ').replace(/\b(NEGOZI|ACS|ENERGIA|GAS|MISURATORE\s*\d*|CONTATORE|NUOVO|PROD|PORD)\b/g,' ').replace(/^\s*VIA\s+/,'').replace(/[^A-Z0-9\/]+/g,' ').replace(/\s+/g,' ').trim()}
function jac8(a,b){var x=a.split(' '),y=b.split(' '),i=0;x.forEach(function(t){if(y.indexOf(t)>=0)i++});return i/(x.length+y.length-i)}
async function nomiIgnoti(nuove,ex){
var imp=await PAG('impianti','indirizzo,nomi_alternativi'),known={},list=[];
var add=function(n){var u=String(n||'').trim().toUpperCase();if(u&&!known[u]){known[u]=n;list.push(n)}};
imp.forEach(function(r){add(r.indirizzo);(r.nomi_alternativi||[]).forEach(add)});
ex.forEach(function(r){add(r.impianto)});
var cnt={};nuove.forEach(function(x){var u=String(x.imp).trim().toUpperCase();if(!known[u])cnt[x.imp]=(cnt[x.imp]||0)+1});
return Object.keys(cnt).map(function(k){var q=nn8(k),best=null,bs=0;list.forEach(function(c){var j=jac8(q,nn8(c));if(j>bs){bs=j;best=c}});return {k:k,n:cnt[k],sug:bs>=0.34?best:null}})}
function lettPasso(){
var lb=document.getElementById('lcBody');
if(!lb||document.getElementById('p8imp'))return;
var c=document.createElement('div');c.className='card';c.id='p8imp';
c.innerHTML='<h3 class="ch">Importa letture da file</h3><p class="muted" style="margin:.2rem 0 .5rem">Da SharePoint apri la lista delle letture e scegli Esporta, poi Esporta in CSV; carica qui il file. Vengono aggiunte solo le righe che non ci sono già, dopo la tua conferma.</p><div class="p8-chips"><select id="p8lis"><option value="L1">Lotto 1</option><option value="L2">Lotto 2</option><option value="TLR">Teleriscaldamento</option></select><input type="file" id="p8file" aria-label="File delle letture da importare" accept=".csv,.txt,.xlsx,.xls"></div><div id="p8res"></div>';
lb.parentNode.insertBefore(c,lb);
document.getElementById('p8file').onchange=function(){anteprima(this.files[0])};
}

/* ---------- Hub: stabili filtrabili e ordinabili ---------- */
function stabPasso(){
var c=[].slice.call(document.querySelectorAll('#main > div.card')).filter(function(x){var h=x.querySelector('h3');return h&&/stabili e campionamenti/i.test(h.textContent)})[0];
if(!c||c.dataset.p8s)return;
var t=c.querySelector('table.stk');if(!t)return;
c.dataset.p8s='1';
var tb=t.querySelector('tbody');
var pos=function(tr){return parseInt((tr.children[2]||{}).textContent,10)||0};
var d=document.createElement('div');d.className='p8-chips';
d.innerHTML=[['t','Tutti'],['p','Con positivi'],['n','Senza positivi']].map(function(a,i){return '<button type="button" class="chip'+(i?'':' on')+'" data-f="'+a[0]+'">'+a[1]+'</button>'}).join('')+'<span class="muted" style="align-self:center">Clicca sull’intestazione di una colonna per ordinare</span>';
t.parentNode.insertBefore(d,t);
d.onclick=function(ev){
var b=ev.target.closest('button');if(!b)return;
[].forEach.call(d.querySelectorAll('button'),function(x){x.classList.toggle('on',x===b)});
[].forEach.call(tb.querySelectorAll('tr.row'),function(tr){tr.style.display=(b.dataset.f==='t'||(b.dataset.f==='p'?pos(tr)>0:pos(tr)===0))?'':'none'});
};
[].forEach.call(t.querySelectorAll('thead th'),function(th,i){
th.style.cursor='pointer';var dir=1;
th.onclick=function(){dir=-dir;
var rs=[].slice.call(tb.querySelectorAll('tr.row'));
rs.sort(function(a,b){var x=a.children[i].textContent.trim(),y=b.children[i].textContent.trim(),nx=parseFloat(x),ny=parseFloat(y);return (isNaN(nx)||isNaN(ny)?x.localeCompare(y,'it'):nx-ny)*dir});
rs.forEach(function(r){tb.appendChild(r)});
};
});
}

var main=document.getElementById('main'),pend=0;
function passo(){pend=0;try{oggiPasso();hubPasso();lettPasso();stabPasso()}catch(e){}}
if(main)new MutationObserver(function(){if(!pend){pend=1;setTimeout(passo,150)}}).observe(main,{childList:true,subtree:true});
passo();
}catch(e){try{console.error('plus8',e)}catch(_){}}
})();
