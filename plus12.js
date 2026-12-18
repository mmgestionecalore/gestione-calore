/* Novità: tema chiaro/scuro, barra della ricerca con icone, etichette colorate per le forniture, Excel dei risultati e cronologia dell'impianto. */
(function(){
try{
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var FD=function(s){if(!s)return '';var p=String(s).slice(0,10).split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:String(s)};
var D10=function(s){return s?String(s).slice(0,10):''};
var oggi=function(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
var fN=function(v){return Number(v).toLocaleString('it-IT',{maximumFractionDigits:2})};
var NOMI={L1:'Lotto 1',L2:'Lotto 2',TLR:'TLR'};
var TF={gas:'gas PDR',luce:'luce POD',tlr:'teleriscaldamento',acqua:'acqua'};
var AZ={INSERT:'aggiunto',UPDATE:'modificato',DELETE:'eliminato'};
var LIGHT='--bg:#f7f0e7;--bg2:#f0e5d6;--fg:#2b1d16;--mut:#75665a;--card:#fffcf8;--bd:#e7dbca;--ac:#c2410c;--ok:#15803d;--ko:#b42318;--wa:#a8530a;--in:#0e7490;--btn1:#b93a0a;--btn2:#d4470d;--onbtn:#fff;--hov:rgba(194,65,12,.07);--sh:0 1px 2px rgba(70,35,12,.06),0 6px 18px rgba(70,35,12,.07);color-scheme:light';
var DARK='--bg:#14100d;--bg2:#1d1511;--fg:#f2e9e0;--mut:#b5a597;--card:#211813;--bd:#36281f;--ac:#ff8a3d;--ok:#4ade80;--ko:#f87171;--wa:#fbbf24;--in:#38bdf8;--btn1:#ff7a26;--btn2:#ff9a4d;--onbtn:#2a1204;--hov:rgba(255,138,61,.09);--sh:0 1px 2px rgba(0,0,0,.45),0 6px 18px rgba(0,0,0,.35);color-scheme:dark';
var STL={ok:['#e6f5ea','#14672f','#bfe3c9'],ko:['#fdeceb','#a3190f','#f5c6c2'],wa:['#fff0d9','#8f4707','#f3d6a3'],'in':['#e1f3f8','#0b5c72','#b6dde8'],off:['#eee8e1','#6a5e53','#dcd1c5']};
var STD={ok:['rgba(74,222,128,.13)','#86efac','rgba(74,222,128,.3)'],ko:['rgba(248,113,113,.13)','#fca5a5','rgba(248,113,113,.3)'],wa:['rgba(251,191,36,.13)','#fcd34d','rgba(251,191,36,.3)'],'in':['rgba(56,189,248,.13)','#7dd3fc','rgba(56,189,248,.3)'],off:['rgba(255,255,255,.07)','#b5a597','rgba(255,255,255,.14)']};
var css='html[data-tema=chiaro]{'+LIGHT+'}html[data-tema=scuro]{'+DARK+'}';
Object.keys(STL).forEach(function(k){css+='html[data-tema=chiaro] .st.'+k+'{background:'+STL[k][0]+';color:'+STL[k][1]+';border-color:'+STL[k][2]+'}html[data-tema=scuro] .st.'+k+'{background:'+STD[k][0]+';color:'+STD[k][1]+';border-color:'+STD[k][2]+'}'});
css+='.p10-pn{background:var(--card)!important;color:var(--fg)!important;border-color:var(--ac)!important}.p10-pn input[type=search]{background:var(--bg);color:var(--fg)}';
css+='.p12-bar{display:flex;gap:.35rem;flex:1 1 100%;overflow-x:auto;padding-bottom:3px;scrollbar-width:none}.p12-bar::-webkit-scrollbar{display:none}.p12-bar button{display:inline-flex;align-items:center;gap:.35rem;flex:none;margin:0!important;white-space:nowrap}.p12-bar button.p12-fine{margin-left:auto!important;position:sticky;right:0;background:var(--card)}';
css+='.p12-row{border-left:3px solid var(--p12c);padding-left:.55rem}.p12-gas{--p12c:#d97706}.p12-tlr{--p12c:#dc2626}.p12-luce{--p12c:#2563eb}.p12-acqua{--p12c:#0891b2}.p11 .t.p12-tag,.p12-tag{display:inline-block;background:var(--p12c);color:#fff;padding:.1rem .65rem;border-radius:999px;font-weight:700;opacity:1;margin-top:.8rem}.p12-sc{background:rgba(220,38,38,.1);border-radius:6px}';
css+='.p12-ov{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:100000;display:flex;align-items:flex-start;justify-content:center;padding:4vh 10px}.p12-pn{background:var(--card);color:var(--fg);border:1px solid var(--ac);border-radius:12px;width:100%;max-width:640px;max-height:90vh;overflow:auto;padding:.9rem 1rem}.p12-hd{display:flex;justify-content:space-between;align-items:center;gap:.5rem;margin-bottom:.4rem}.p12-ch{display:flex;gap:.35rem;flex-wrap:wrap;margin:.4rem 0}.p12-r{display:grid;grid-template-columns:5.2rem auto 1fr;gap:.5rem;padding:.4rem .2rem;border-top:1px solid var(--bd);font-size:13px;align-items:baseline}.p12-r.fut{background:var(--hov)}.p12-d{font-variant-numeric:tabular-nums;font-weight:600}.p12-k{font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;border:1px solid var(--bd);border-radius:999px;padding:.05rem .45rem;color:var(--mut);white-space:nowrap}.p12-g{margin:.7rem 0 .1rem;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}@media print{.p12-ov,#p12t{display:none!important}}';
css+='#p12t{white-space:nowrap}.nv-b{background:var(--card)!important;color:var(--fg)!important;border-color:var(--bd)!important}.nv-h{border-color:var(--bd)!important;color:var(--ac)!important}.nv-f{border-color:var(--bd)!important}.nv-f button{background:linear-gradient(135deg,var(--btn1),var(--btn2))!important;color:var(--onbtn)!important}.p12-on{border-color:var(--ac)!important;color:var(--ac)!important}.p12-on svg{fill:currentColor}.p12pr{padding:.55rem .2rem;border-bottom:1px solid var(--bd);cursor:pointer;font-weight:600}.p12pr:hover{background:var(--hov)}#p12pf a.chip{text-decoration:none;color:var(--fg);display:inline-block}@media(max-width:480px){.p12-r{grid-template-columns:4.6rem 1fr}.p12-k{grid-column:2;justify-self:start}.p12-r>span:last-child{grid-column:2}.p12-ov,.p10-ov{padding:2vh 6px}.p12-pn,.p10-pn{max-height:88vh}.p12-bar button,.p10-top button{min-height:38px}}';var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ---------- tema ---------- */
var TL={auto:'Tema: auto',chiaro:'Tema: chiaro',scuro:'Tema: scuro'};
function leggiT(){try{return localStorage.getItem('p12_tema')||'auto'}catch(e){return 'auto'}}
function applT(t){var h=document.documentElement;if(t==='chiaro'||t==='scuro')h.setAttribute('data-tema',t);else h.removeAttribute('data-tema');var b=document.getElementById('p12t');if(b){var s=b.querySelector('.tx');if(s)s.textContent=t==='auto'?'Auto':t==='chiaro'?'Chiaro':'Scuro';b.title=TL[t]+' (tocca per cambiare)'}}
function setT(t){try{localStorage.setItem('p12_tema',t)}catch(e){}applT(t)}
applT(leggiT());
function toggle(){
var lg=document.getElementById('logout');if(!lg||document.getElementById('p12t'))return;
var b=document.createElement('button');b.type='button';b.id='p12t';b.className='ghost';b.setAttribute('aria-label','Tema');
b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><span class="tx"></span>';
b.onclick=function(){var c=leggiT();setT(c==='auto'?'chiaro':c==='chiaro'?'scuro':'auto')};
lg.parentNode.insertBefore(b,lg);applT(leggiT());
}

/* ---------- barra della ricerca ---------- */
var IC={p10r:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.3c1.8.8 3 2.5 3 4.7"/>',p10c2:'<path d="M3 3v18h18M7 15l4-4 3 3 6-7"/>',p10k:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',p10f:'<path d="M12 3v12M7 11l5 5 5-5M4 20h16"/>',p10h:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',p12x:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>'};
function ico(id,txt){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+IC[id]+'</svg><span class="p12-t">'+E(txt)+'</span>'}
function barra(){
var top=document.querySelector('.p10-top');if(!top||top.dataset.p12)return;top.dataset.p12='1';
var w=document.createElement('div');w.className='p12-bar';
['p10r','p10c2','p10k','p10f','p10h'].forEach(function(id){var b=document.getElementById(id);if(!b)return;var t=b.textContent;b.innerHTML=ico(id,t);b.title=t;w.appendChild(b)});
var x=document.createElement('button');x.type='button';x.id='p12x';x.className='ghost mini';x.title='Esporta in Excel i risultati della ricerca';x.innerHTML=ico('p12x','Excel');w.appendChild(x);
var c=document.getElementById('p10x');if(c){c.classList.add('p12-fine');w.appendChild(c)}
top.appendChild(w);
}

/* ---------- etichette forniture ---------- */
function etichette(){
var c=document.getElementById('p11f');
if(c&&!c.dataset.p12){c.dataset.p12='1';var cur='';
[].forEach.call(c.children,function(el){
if(el.classList.contains('t')){var tx=el.textContent.toLowerCase();cur=/teleriscaldamento/.test(tx)?'tlr':/gas/.test(tx)?'gas':/elettrica|luce/.test(tx)?'luce':'acqua';el.classList.add('p12-tag','p12-'+cur)}
else if(el.classList.contains('f')&&cur){el.classList.add('p12-row','p12-'+cur);if(/contratto scaduto/.test(el.textContent))el.classList.add('p12-sc')}
})}
[].forEach.call(document.querySelectorAll('.p10-pn .p10-g'),function(g){
if(g.dataset.p12||!/^Forniture e contratti/.test(g.textContent))return;g.dataset.p12='1';
var ul=g.nextElementSibling;if(!ul)return;
[].forEach.call(ul.querySelectorAll('li'),function(li){var tx=li.textContent;var k=/teleriscaldamento/.test(tx)?'tlr':/gas PDR/.test(tx)?'gas':/luce POD/.test(tx)?'luce':/acqua/.test(tx)?'acqua':'';if(k)li.classList.add('p12-row','p12-'+k);if(/scaduto/.test(tx))li.classList.add('p12-sc')});
});
}

/* ---------- Excel dei risultati ---------- */
function caricaX(){return new Promise(function(res,rej){if(window.XLSX)return res();var s=document.createElement('script');s.src='https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';s.integrity='sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT';s.crossOrigin='anonymous';s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
async function excel(btn){
var P=window.P10,inp=document.getElementById('p10q');if(!P||!inp)return;
var lab=btn.querySelector('.p12-t'),t0=lab?lab.textContent:'Excel';
var dire=function(m){if(lab)lab.textContent=m};
var q=P.san(inp.value||'');
if(q.length<2){dire('Scrivi almeno 2 lettere');setTimeout(function(){dire(t0)},2200);return}
btn.disabled=true;dire('Preparo…');
try{
await caricaX();
var wb=XLSX.utils.book_new(),n=0;
for(var i=0;i<P.TIPI.length;i++){
var T=P.TIPI[i],rows=await P.interroga(T.t,T.cols,q,500);
if(!rows.length)continue;
var keys=[];rows.forEach(function(r){Object.keys(r).forEach(function(k){if(k!=='id'&&keys.indexOf(k)<0)keys.push(k)})});
var aoa=[keys].concat(rows.map(function(r){return keys.map(function(k){var v=r[k];if(v==null)return '';if(Array.isArray(v))v=v.join(', ');else if(typeof v==='object')v=JSON.stringify(v);return typeof v==='string'?v.slice(0,32000):v})}));
XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),T.nome.replace(/[\\\/?*\[\]:()]/g,' ').slice(0,31));
n+=rows.length;
}
if(!n){dire('Nessun risultato')}
else{XLSX.writeFile(wb,'ricerca-'+q.replace(/[^A-Za-z0-9]+/g,'-').slice(0,30)+'-'+oggi()+'.xlsx');dire('Scaricato ('+n+')')}
}catch(e){dire('Non riuscito')}
setTimeout(function(){btn.disabled=false;dire(t0)},2800);
}

/* ---------- cronologia impianto ---------- */
function chiudiC(){var o=document.getElementById('p12ov');if(o)o.remove()}
function campiDiff(x){if(x.azione!=='UPDATE'||!x.prima||!x.dopo)return '';return Object.keys(x.dopo).filter(function(k){return k!=='aggiornato_il'&&JSON.stringify(x.dopo[k])!==JSON.stringify(x.prima[k])}).map(function(k){return k.replace(/_/g,' ')}).join(', ')}
async function cronologia(nome){
chiudiC();
var ov=document.createElement('div');ov.className='p12-ov';ov.id='p12ov';
ov.innerHTML='<div class="p12-pn"><div class="p12-hd"><b>Cronologia · '+E(nome)+'</b><button type="button" class="ghost mini" id="p12cx">Chiudi</button></div><div id="p12cb"><p class="muted">Carico la cronologia…</p></div></div>';
document.body.appendChild(ov);
ov.onclick=function(ev){if(ev.target===ov)chiudiC()};
document.getElementById('p12cx').onclick=chiudiC;
var body=document.getElementById('p12cb');
try{
var r=await sb.from('impianti').select('*').eq('indirizzo',nome).limit(1);var imp=(r.data||[])[0];
if(!imp){r=await sb.from('impianti').select('*').contains('nomi_alternativi',[nome]).limit(1);imp=(r.data||[])[0]}
if(!imp){body.innerHTML='<p class="muted">Impianto non trovato.</p>';return}
var nomi=[imp.indirizzo].concat(imp.nomi_alternativi||[]),ind=imp.indirizzo.replace(/[,()*%\\]/g,' ').replace(/\s+/g,' ').trim();
var ok=function(p){return p.then(function(x){return x.data||[]},function(){return []})};
var rs=await Promise.all([
ok(sb.from('letture').select('lista,attivita,lettura,data').in('impianto',nomi).order('data',{ascending:false}).limit(150)),
ok(sb.from('storico_modifiche').select('*').eq('tabella','impianti').eq('riga_id',String(imp.id)).order('quando',{ascending:false}).limit(40)),
ok(sb.from('scadenze').select('titolo,data,fatto').in('impianto',nomi).order('data',{ascending:false}).limit(60)),
ok(sb.from('attivita').select('*').or('titolo.ilike.%'+ind+'%,note.ilike.%'+ind+'%').limit(40)),
ok(sb.from('forniture').select('tipo,codice,fornitore,inizio,fine').eq('impianto_id',imp.id)),
ok(sb.from('memoria').select('*').or('titolo.ilike.%'+ind+'%,testo.ilike.%'+ind+'%').limit(30))
]);
if(!document.getElementById('p12cb'))return;
var it=[],add=function(d,k,t){d=D10(d);if(d)it.push({d:d,k:k,t:t})};
rs[0].forEach(function(x){add(x.data,'Letture',(/CH4/i.test(x.attivita||'')?'gas':'calore')+' · lettura '+fN(x.lettura)+' ('+(NOMI[x.lista]||x.lista)+')')});
rs[1].forEach(function(x){var c=campiDiff(x);add(x.quando,'Modifiche',(AZ[x.azione]||x.azione)+(c?': '+c:''))});
rs[2].forEach(function(x){add(x.data,'Scadenze',x.titolo+(x.fatto?' · fatta':' · da fare'))});
rs[3].forEach(function(x){add(x.scadenza||x.creato_il||x.aggiornato_il,'Attività',x.titolo+(x.stato?' · '+x.stato:''))});
rs[4].forEach(function(x){var n=(TF[x.tipo]||x.tipo)+' '+x.codice+(x.fornitore?' · '+x.fornitore:'');add(x.inizio,'Contratti','Inizio contratto '+n);add(x.fine,'Contratti','Fine contratto '+n)});
rs[5].forEach(function(x){add(x.aggiornato_il||x.creato_il,'Appunti',x.titolo||'')});
add(imp.fermo_dal,'Impianto','Impianto fermo da questa data');
add(imp.rimessa_prevista,'Impianto','Rimessa in funzione prevista');
it.sort(function(a,b){return b.d.localeCompare(a.d)});
if(!it.length){body.innerHTML='<p class="muted">Nessun evento registrato per questo impianto.</p>';return}
var og=oggi(),kinds=[],cnt={};it.forEach(function(x){if(!cnt[x.k]){cnt[x.k]=0;kinds.push(x.k)}cnt[x.k]++});
var lim=60,fil='';
body.innerHTML='<div class="p12-ch" id="p12ch"><button type="button" class="chip on" data-k="">Tutto <span>('+it.length+')</span></button>'+kinds.map(function(k){return '<button type="button" class="chip" data-k="'+E(k)+'">'+E(k)+' <span>('+cnt[k]+')</span></button>'}).join('')+'</div><div id="p12li"></div>';
var disegna=function(){
var L=it.filter(function(x){return !fil||x.k===fil}),h='',prec='';
L.slice(0,lim).forEach(function(x){var g=x.d>og?'In arrivo':'Passato';if(g!==prec){h+='<div class="p12-g">'+g+'</div>';prec=g}h+='<div class="p12-r'+(x.d>og?' fut':'')+'"><span class="p12-d">'+FD(x.d)+'</span><span class="p12-k">'+E(x.k)+'</span><span>'+E(x.t)+'</span></div>'});
if(L.length>lim)h+='<p><button type="button" class="ghost mini" id="p12mo">Mostra tutto ('+L.length+')</button></p>';
document.getElementById('p12li').innerHTML=h;
var mo=document.getElementById('p12mo');if(mo)mo.onclick=function(){lim=9999;disegna()};
};
document.getElementById('p12ch').onclick=function(ev){var b=ev.target.closest('.chip');if(!b)return;fil=b.dataset.k;lim=60;[].forEach.call(this.querySelectorAll('.chip'),function(c){c.classList.toggle('on',c===b)});disegna()};
disegna();
}catch(e){if(body)body.innerHTML='<p class="muted">Cronologia non disponibile.</p>'}
}
function mkBtn(nome){
var b=document.createElement('button');b.type='button';b.className='ghost mini p12c';b.dataset.n=nome;
b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg> Cronologia';
return b;
}
function bottoni(){
var bk=document.getElementById('p10bk');
if(bk&&!bk.parentNode.querySelector('.p12c')){var h=bk.parentNode.nextElementSibling;if(h&&h.tagName==='H3'){bk.parentNode.appendChild(document.createTextNode(' '));bk.parentNode.appendChild(mkBtn(h.textContent));bk.parentNode.appendChild(document.createTextNode(' '));bk.parentNode.appendChild(mkStar(h.textContent))}}
var pr=document.getElementById('p11pr');
if(pr&&!pr.parentNode.querySelector('.p12c')){var nome='';try{nome=decodeURIComponent((location.hash||'').slice(10))}catch(e){}if(nome){pr.parentNode.appendChild(document.createTextNode(' '));pr.parentNode.appendChild(mkBtn(nome));pr.parentNode.appendChild(document.createTextNode(' '));pr.parentNode.appendChild(mkStar(nome))}}
}
document.addEventListener('click',function(ev){
var t=ev.target;if(!t||!t.closest)return;
var c=t.closest('.p12c');if(c){ev.preventDefault();cronologia(c.dataset.n);return}
var s=t.closest('.p12s');if(s){togglePref(s);return}var pf=t.closest('.p12pr');if(pf){apriP(pf.dataset.n);return}var x=t.closest('#p12x');if(x)excel(x);
});
document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&document.getElementById('p12ov')){chiudiC();ev.stopImmediatePropagation()}},true);

/* ---------- preferiti ---------- */
var PREF=null,PL=0,CAN={};
async function canon(n){if(CAN[n])return CAN[n];var r=await sb.from('impianti').select('indirizzo').eq('indirizzo',n).limit(1);var x=(r.data||[])[0];if(!x){r=await sb.from('impianti').select('indirizzo').contains('nomi_alternativi',[n]).limit(1);x=(r.data||[])[0]}CAN[n]=x?x.indirizzo:n;return CAN[n]}
async function caricaP(){if(PL)return;PL=1;var ko=true;try{var r=await sb.from('preferiti').select('impianto').order('creato');if(!r.error){PREF=(r.data||[]).map(function(x){return x.impianto});ko=false}}catch(e){}
if(ko)setTimeout(function(){PL=0},4000);else{PL=0;passo()}}
function avviaP(){var a=document.getElementById('app');if(PREF===null&&a&&!a.classList.contains('hidden'))caricaP()}
var STAR='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>';
function statoStella(b){var n=b.dataset.c||b.dataset.n,on=!!(PREF&&PREF.indexOf(n)>=0),k=on?'1':'0';if(b.dataset.s===k)return;b.dataset.s=k;b.classList.toggle('p12-on',on);b.innerHTML=STAR+' '+(on?'Preferito':'Aggiungi ai preferiti');b.title=on?'Tocca per togliere dai preferiti':'Tocca per aggiungere ai preferiti'}
function mkStar(nome){var b=document.createElement('button');b.type='button';b.className='ghost mini p12s';b.dataset.n=nome;statoStella(b);canon(nome).then(function(c){b.dataset.c=c;delete b.dataset.s;statoStella(b)},function(){});return b}
async function togglePref(b){var n=b.dataset.c||await canon(b.dataset.n);if(PREF===null){PL=0;await caricaP()}if(PREF===null)return;b.disabled=true;
try{if(PREF.indexOf(n)>=0){var r=await sb.from('preferiti').delete().eq('impianto',n);if(!r.error)PREF=PREF.filter(function(x){return x!==n})}else{var r2=await sb.from('preferiti').insert({impianto:n});if(!r2.error)PREF.push(n)}}catch(e){}
b.disabled=false;passo()}
function prefOv(){var b=document.getElementById('p10b');if(!b||!PREF||!PREF.length||b.querySelector('.p12pf')||b.children.length!==1||!/Scrivi almeno due lettere/.test(b.textContent))return;
b.insertAdjacentHTML('beforeend','<div class="p10-g p12pf">Preferiti ('+PREF.length+')</div>'+PREF.map(function(n){return '<div class="p12pr" data-n="'+E(n)+'">'+E(n)+'</div>'}).join(''))}
async function apriP(n){var q=document.getElementById('p10q');if(!q)return;q.value=n;q.dispatchEvent(new Event('input'));
for(var i=0;i<20;i++){await new Promise(function(r){setTimeout(r,300)});var rs=[].filter.call(document.querySelectorAll('#p10b .p10-r[data-t="0"]'),function(e){var bb=e.querySelector('b');return bb&&bb.textContent===n});if(rs[0]){rs[0].click();return}}}
function cardP(){var g=document.querySelector('#home > div.grid'),ex=document.getElementById('p12pf');if(!g||!PREF)return;
if(!PREF.length){if(ex)ex.remove();return}
var k=PREF.join('|');if(!ex){ex=document.createElement('div');ex.className='card';ex.id='p12pf';g.parentNode.insertBefore(ex,g)}
if(ex.dataset.k!==k){ex.dataset.k=k;ex.innerHTML='<h3 class="ch">Preferiti <span class="muted">('+PREF.length+')</span></h3><div class="chips">'+PREF.map(function(n){return '<a class="chip" href="#impianti/'+encodeURIComponent(n)+'">'+E(n)+'</a>'}).join('')+'</div>'}}

var pend=0;
function passo(){pend=0;try{toggle();barra();etichette();bottoni();avviaP();prefOv();cardP();[].forEach.call(document.querySelectorAll('.p12s'),statoStella)}catch(e){}}
new MutationObserver(function(){if(!pend){pend=1;setTimeout(passo,250)}}).observe(document.body,{childList:true,subtree:true});
passo();
}catch(e){try{console.error('plus12',e)}catch(_){}}
})();
