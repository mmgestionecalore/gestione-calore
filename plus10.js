/* Novità: esportazione CSV degli elenchi, ricerca unica in tutta l'app e scheda unica per stabile. */
(function(){
try{
var css=document.createElement('style');
css.textContent='.p10-fab{position:fixed;right:14px;bottom:80px;z-index:9000;width:46px;height:46px;border-radius:50%;border:1px solid #ffc247;background:#3a1c10;color:#ffc247;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;padding:0}.p10-ov{position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:99990;display:flex;align-items:flex-start;justify-content:center;padding:4vh 10px}.p10-pn{background:#2b1a10;color:#f4e9dd;border:1px solid #ffc247;border-radius:12px;width:100%;max-width:660px;max-height:90vh;overflow:auto;padding:.9rem 1rem}.p10-pn input[type=search]{width:100%;box-sizing:border-box;font-size:16px}.p10-g{margin:.7rem 0 .2rem;font-size:11px;letter-spacing:.06em;text-transform:uppercase;opacity:.7}.p10-r{padding:.45rem .2rem;border-bottom:1px solid rgba(160,120,90,.35);cursor:pointer}.p10-r b{display:block}.p10-r .muted{font-size:12px;opacity:.75}.p10-r pre{white-space:pre-wrap;font:inherit;font-size:12px;margin:.4rem 0 0;opacity:.9}.p10-top{display:flex;justify-content:space-between;gap:.5rem;margin-bottom:.5rem}.p10-top button{width:auto}.p10-kv{display:grid;grid-template-columns:9rem 1fr;gap:.2rem .6rem;font-size:13px}.p10-kv span:nth-child(odd){opacity:.7}@media print{body.p10-pm>*:not(.p10-ov){display:none!important}body.p10-pm .p10-ov{position:static!important;background:none!important;padding:0!important;display:block!important}body.p10-pm .p10-pn{max-height:none!important;overflow:visible!important;border:0!important;background:#fff!important;color:#000!important;max-width:none!important;padding:0!important}body.p10-pm .p10-pn button,body.p10-pm .p10-pn input{display:none!important}body.p10-pm .p10-pn *{color:#000!important}}.p10-top{flex-wrap:wrap}.p10-top input[type=search]{flex:1 1 100%}.p10-dt{margin-top:.4rem;padding-left:.4rem;border-left:2px solid rgba(255,194,71,.5)}@media print{.p10-fab,.p10-csv{display:none!important}}';
document.head.appendChild(css);
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var FD=function(s){if(!s)return '–';var p=String(s).slice(0,10).split('-');return p[2]+'/'+p[1]+'/'+p[0]};
var OGGI=function(){try{return typeof oggi==='function'?oggi():new Date().toISOString().slice(0,10)}catch(e){return new Date().toISOString().slice(0,10)}};
var NOMI={L1:'Lotto 1',L2:'Lotto 2',TLR:'TLR'};
var PREV=visita();
var fN=function(v){return Number(v).toLocaleString('it-IT',{maximumFractionDigits:2,useGrouping:'always'})};

/* ---------- esportazione CSV ---------- */
function nz(v){var t=String(v==null?'':v);return /^(=|@|[+\-]\s*[A-Za-z(])/.test(t)?"'"+t:t}
function scarica(nome,righe){
var t='﻿'+righe.map(function(r){return r.map(function(c){return '"'+nz(c).replace(/"/g,'""')+'"'}).join(';')}).join('\r\n');
var b=new Blob([t],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');
a.href=URL.createObjectURL(b);a.download=nome;document.body.appendChild(a);a.click();
setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},800);
}
function righeDa(c){
var out=[];
[].forEach.call(c.querySelectorAll('li'),function(li){
var det=li.closest('details'),sez=det?((det.querySelector('summary')||{}).textContent||'').replace(/\s+/g,' ').trim():'';
var cl=li.cloneNode(true);[].forEach.call(cl.querySelectorAll('button,input'),function(x){x.remove()});
[].forEach.call(cl.querySelectorAll('br'),function(x){x.replaceWith(' · ')});
var tx=function(e){return e.textContent.replace(/\s+/g,' ').trim()};
var testo=cl.children.length?[].map.call(cl.children,tx).filter(Boolean).join(' · '):tx(cl);
out.push([sez].concat(testo.split(' · ')));
});
return out;
}
function csvPasso(){
var sel=['#lcBody details.lc-an','#p9old','#p9nom','#p9f','#p8l','#p10c','#p10n','#p10s'];
sel.forEach(function(s){
[].forEach.call(document.querySelectorAll(s),function(c){
if(c.dataset.p10||!c.querySelector('li'))return;
c.dataset.p10='1';
var b=document.createElement('button');b.type='button';b.className='ghost mini p10-csv';b.textContent='Scarica CSV';b.style.margin='.4rem 0';
b.onclick=function(){var r=righeDa(c);scarica('gestione-calore-'+(c.id||'elenco')+'-'+OGGI()+'.csv',r.length?r:[['Nessun dato']])};
c.appendChild(b);
});
});
}

/* ---------- ricerca unica e scheda stabile ---------- */
var san=function(q){return q.replace(/[,()*%\\]/g,' ').replace(/\s+/g,' ').trim()};
var SKIP={id:1,creato_il:1,aggiornato_il:1,creato_da:1};
var corpo=function(r){return Object.keys(r).filter(function(k){return !SKIP[k]&&r[k]!=null&&r[k]!==''&&!(Array.isArray(r[k])&&!r[k].length)}).map(function(k){return k.replace(/_/g,' ')+': '+(Array.isArray(r[k])?r[k].join(', '):(typeof r[k]==='object'?JSON.stringify(r[k]):r[k]))}).join('\n').slice(0,1500)};
var TIPI=[
{t:'impianti',nome:'Impianti',cols:['indirizzo','sintesi','building_manager','vie_servite'],lab:function(r){return r.indirizzo},sub:function(r){return [r.lotto,r.fornitore,r.stato].filter(Boolean).join(' · ')},imp:1},
{t:'contratti',nome:'Contratti',cols:['nome','fornitore','note'],lab:function(r){return r.nome},sub:function(r){return [r.lotto,r.fornitore,r.stato].filter(Boolean).join(' · ')}},
{t:'scadenze',nome:'Scadenze',cols:['titolo','impianto','note'],lab:function(r){return r.titolo},sub:function(r){return FD(r.data)+(r.impianto?' · '+r.impianto:'')+(r.fatto?' · fatta':'')}},
{t:'attivita',nome:'Attività',cols:['titolo','note'],lab:function(r){return r.titolo},sub:function(r){return [r.stato,r.scadenza?'scade il '+FD(r.scadenza):''].filter(Boolean).join(' · ')}},
{t:'memoria',nome:'Memoria e appunti',cols:['titolo','testo','tag'],lab:function(r){return r.titolo},sub:function(r){return r.categoria||''}},
{t:'contatti',nome:'Contatti',cols:['nome','ente','ruolo','note'],lab:function(r){return r.nome},sub:function(r){return [r.ruolo,r.ente].filter(Boolean).join(' · ')}},
{t:'forniture',nome:'Forniture (PDR, POD, UL)',cols:['codice','ul','complesso','indirizzo','impianto','fornitore','oda'],lab:function(r){return r.codice+' · '+({gas:'gas PDR',luce:'luce POD',tlr:'teleriscaldamento',acqua:'acqua'}[r.tipo]||r.tipo)},sub:function(r){return [r.impianto,r.ul?'UL '+r.ul:'',r.fornitore].filter(Boolean).join(' · ')}},
{t:'hub_testi',nome:'Hub (Legionella e altri)',cols:['etichetta','testo'],lab:function(r){return r.etichetta||r.sezione},sub:function(r){return [r.hub,r.sezione].filter(Boolean).join(' · ')}}
];
function interroga(tab,cols,q,n){
var p='%'+q+'%';
return sb.from(tab).select('*').or(cols.map(function(c){return c+'.ilike.'+p}).join(',')).limit(n||6).then(function(r){return r.data||[]},function(){return []});
}
var OV=null,STATO={res:null};
function apriOv(){
if(OV){OV.querySelector('input')&&OV.querySelector('input').focus();return}
OV=document.createElement('div');OV.className='p10-ov';
OV.innerHTML='<div class="p10-pn"><div class="p10-top"><input type="search" id="p10q" placeholder="Cerca in impianti, contratti, scadenze, attività, appunti, contatti, PDR, POD…" autocomplete="off"><button type="button" class="ghost mini" id="p10r">Fornitori</button><button type="button" class="ghost mini" id="p10c2">Consumi anomali</button><button type="button" class="ghost mini" id="p10k">Controllo forniture</button><button type="button" class="ghost mini" id="p10f">CSV forniture</button><button type="button" class="ghost mini" id="p10h">Storico</button><button type="button" class="ghost mini" id="p10x">Chiudi</button></div><div id="p10b"><p class="muted">Scrivi almeno due lettere.</p></div></div>';
document.body.appendChild(OV);
OV.onclick=function(ev){if(ev.target===OV)chiudi()};
document.getElementById('p10x').onclick=chiudi;document.getElementById('p10h').onclick=storicoVista;document.getElementById('p10k').onclick=controlloForniture;document.getElementById('p10r').onclick=rubrica;document.getElementById('p10c2').onclick=consumiAnomali;document.getElementById('p10f').onclick=function(){fornitureCsv(this)};
var q=document.getElementById('p10q'),tm=0;q.focus();
q.oninput=function(){clearTimeout(tm);tm=setTimeout(function(){risultati(q.value)},300)};
}
function chiudi(){if(OV){OV.remove();OV=null}}
async function risultati(testo){
var b=document.getElementById('p10b');if(!b)return;
var q=san(testo);
if(q.length<2){b.innerHTML='<p class="muted">Scrivi almeno due lettere.</p>';return}
b.innerHTML='<p class="muted">Cerco…</p>';
var all=await Promise.all(TIPI.map(function(T){return interroga(T.t,T.cols,q)}));
if(!document.getElementById('p10b'))return;
STATO.res=all;
var h='',tot=0;
TIPI.forEach(function(T,i){var rs=all[i];if(!rs.length)return;tot+=rs.length;
h+='<div class="p10-g">'+T.nome+' ('+rs.length+')</div>'+rs.map(function(r,j){return '<div class="p10-r" data-t="'+i+'" data-j="'+j+'"><b>'+E(T.lab(r))+'</b><span class="muted">'+E(T.sub(r))+'</span>'+(T.imp?'<span class="muted"> · apri la scheda</span>':'')+'</div>'}).join('')});
b.innerHTML=tot?h:'<p class="muted">Nessun risultato per «'+E(q)+'».</p>';
b.onclick=function(ev){
var el=ev.target.closest('.p10-r');if(!el)return;
var T=TIPI[+el.dataset.t],r=STATO.res[+el.dataset.t][+el.dataset.j];
if(T.imp){scheda(r);return}
var pre=el.querySelector('pre');
if(pre){pre.remove();return}
el.insertAdjacentHTML('beforeend','<pre>'+E(corpo(r))+'</pre>');
};
}
async function scheda(imp){
var b=document.getElementById('p10b');if(!b)return;
b.innerHTML='<p class="muted">Carico la scheda…</p>';
var nomi=[imp.indirizzo].concat(imp.nomi_alternativi||[]),ind=san(imp.indirizzo);
var lr=sb.from('letture').select('lista,impianto,attivita,lettura,data').in('impianto',nomi).order('data',{ascending:false}).limit(600).then(function(r){return r.data||[]},function(){return []});
var rs=await Promise.all([lr,interroga('scadenze',['impianto','titolo'],ind,8),interroga('attivita',['titolo','note'],ind,8),interroga('memoria',['titolo','testo'],ind,6),interroga('hub_testi',['etichetta','testo'],ind,6),sb.from('storico_modifiche').select('*').eq('tabella','impianti').eq('riga_id',String(imp.id)).order('quando',{ascending:false}).limit(8).then(function(r){return r.data||[]},function(){return []}),sb.from('forniture').select('tipo,codice,ul,fornitore,inizio,fine,oda').eq('impianto_id',imp.id).order('tipo').then(function(r){return r.data||[]},function(){return []})]);
if(!document.getElementById('p10b'))return;
var ser={};
rs[0].forEach(function(r){var k=r.lista+'|'+r.impianto+'|'+r.attivita;(ser[k]=ser[k]||[]).push(r)});
var chiavi=Object.keys(ser).sort();
var campi=[['lotto','Lotto'],['fornitore','Fornitore'],['tipologia','Tipologia'],['stato','Stato'],['fermo_dal','Fermo dal'],['rimessa_prevista','Rimessa prevista'],['potenza_kw','Potenza (kW)'],['anni_caldaie','Anni caldaie'],['alloggi','Alloggi'],['building_manager','Building manager'],['pdr','PDR gas'],['pod','POD'],['vie_servite','Vie servite'],['accesso','Accesso'],['sintesi','Sintesi'],['note','Note']];
var kv=campi.filter(function(c){return imp[c[0]]!=null&&imp[c[0]]!==''}).map(function(c){var v=imp[c[0]];if(/dal$|prevista/.test(c[0]))v=FD(v);return '<span>'+c[1]+'</span><span>'+E(v)+'</span>'}).join('');
var sez=function(t,a,f){return a.length?'<div class="p10-g">'+t+' ('+a.length+')</div><ul class="p8-l">'+a.map(function(x){return '<li>'+f(x)+'</li>'}).join('')+'</ul>':''};
b.innerHTML='<p><button type="button" class="ghost mini" id="p10bk">← Risultati</button> <button type="button" class="ghost mini" id="p10pr">Stampa / salva PDF</button></p><h3 style="margin:.2rem 0">'+E(imp.indirizzo)+'</h3>'+
(imp.nomi_alternativi&&imp.nomi_alternativi.length?'<p class="muted" style="margin:.1rem 0">Nomi alternativi: '+E(imp.nomi_alternativi.join(', '))+'</p>':'')+
'<div class="p10-kv" style="margin-top:.6rem">'+kv+'</div>'+
(chiavi.length?'<div class="p10-g">Contatori e letture ('+chiavi.length+')</div><ul class="p8-l">'+chiavi.map(function(k){var a=ser[k],u=a[0],pr=a[1];var tipo=/CH4/i.test(u.attivita)?'gas':'calore',un=/\[(\w+)\]/.exec(u.attivita);un=un?un[1]:'';
var dv=pr&&u.lettura!=null&&pr.lettura!=null?' · '+(Number(u.lettura)>=Number(pr.lettura)?'+':'')+fN(Number(u.lettura)-Number(pr.lettura))+(un?' '+un:'')+' dal '+FD(pr.data):'';
return '<li><span class="p8-d">'+FD(u.data)+'</span><span><b>'+(NOMI[u.lista]||u.lista)+' · '+tipo+'</b> '+(u.impianto!==imp.indirizzo?'<span class="muted">('+E(u.impianto)+')</span> ':'')+fN(u.lettura)+(un?' '+un:'')+dv+'</span></li>'}).join('')+'</ul>':'<p class="muted">Nessuna lettura collegata a questo impianto.</p>')+
sez('Scadenze',rs[1],function(x){return '<span class="p8-d">'+FD(x.data)+'</span><span>'+E(x.titolo)+(x.fatto?' · fatta':'')+'</span>'})+
sez('Attività',rs[2],function(x){return '<span class="p8-d">'+FD(x.scadenza)+'</span><span>'+E(x.titolo)+' <span class="muted">'+E(x.stato||'')+'</span></span>'})+
sez('Appunti',rs[3],function(x){return '<span>'+E(x.titolo)+'</span>'})+
sez('Hub',rs[4],function(x){return '<span>'+E(x.etichetta||x.sezione||'')+' <span class="muted">'+E(x.hub||'')+'</span></span>'})+sez('Forniture e contratti',rs[6],function(x){var fi=x.fine?String(x.fine).slice(0,10):'';return '<span><b>'+E(x.codice)+'</b> <span class="muted">'+E([TF[x.tipo]||x.tipo,x.ul?'UL '+x.ul:'',x.fornitore,x.inizio?FD(x.inizio)+' → '+FD(x.fine):'',fi&&fi<OGGI()?'scaduto':''].filter(Boolean).join(' · '))+'</span></span>'})+sez('Modifiche',rs[5],function(x){var c=campiDiff(x);return '<span class="p8-d">'+FDT(x.quando)+'</span><span>'+E(chi(x.utente))+' · '+AZ[x.azione]+(c?' · '+E(c):'')+'</span>'});
document.getElementById('p10bk').onclick=function(){risultati(document.getElementById('p10q').value)};
}
var AZ={INSERT:'aggiunto',UPDATE:'modificato',DELETE:'eliminato'};
var NT={impianti:'Impianto',scadenze:'Scadenza',attivita:'Attività',memoria:'Appunto',contatti:'Contatto',contratti:'Contratto',hub_testi:'Testo hub'};
var FDT=function(s){try{return new Date(s).toLocaleString('it-IT',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}catch(e){return s}};
var chi=function(u){return String(u||'?').split('@')[0]};
var diffG=function(a,b){return Math.round((new Date(a+'T00:00:00Z')-new Date(b+'T00:00:00Z'))/864e5)};
var addD=function(d,n){var t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
function etich(x){var o=x.dopo||x.prima||{};return o.titolo||o.nome||o.indirizzo||o.etichetta||o.sezione||''}
function campiDiff(x){if(x.azione!=='UPDATE'||!x.prima||!x.dopo)return '';return Object.keys(x.dopo).filter(function(k){return k!=='aggiornato_il'&&JSON.stringify(x.dopo[k])!==JSON.stringify(x.prima[k])}).map(function(k){return k.replace(/_/g,' ')}).join(', ')}
function visita(){
try{var s=sessionStorage.getItem('p10_prev');if(s)return s;
var l=localStorage.getItem('p10_last'),prev=l||new Date(Date.now()-7*864e5).toISOString();
sessionStorage.setItem('p10_prev',prev);localStorage.setItem('p10_last',new Date().toISOString());return prev}
catch(e){return new Date(Date.now()-864e5).toISOString()}
}
async function contrattiCard(box){await contrattiCard0(box);await azioniContratti(box)}
async function contrattiCard0(box){
var og=OGGI(),lim=addD(og,90),min=addD(og,-180);
var rs=await sb.from('contratti').select('nome,lotto,fornitore,scadenza,stato');
var a=(rs.data||[]).filter(function(c){var s=c.scadenza?String(c.scadenza).slice(0,10):'';return s&&s<=lim&&s>=min&&!/^\s*(termin|chius|conclus|cessat)/i.test(c.stato||'')}).sort(function(x,y){return String(x.scadenza).localeCompare(String(y.scadenza))});
if(!a.length){box.remove();return}
box._a=a;box.innerHTML='<h3 class="ch">Contratti in scadenza <span class="muted">(entro 90 giorni: '+a.length+')</span></h3><ul class="p8-l">'+a.map(function(c){var s=String(c.scadenza).slice(0,10),g=diffG(s,og),tx=g<0?'scaduto da '+(-g)+' giorni':g===0?'scade oggi':'tra '+g+' giorni';
return '<li><span class="p8-d'+(g<0?' p8-late':'')+'">'+FD(s)+'</span><span><b>'+E(c.nome)+'</b> <span class="muted">'+E([c.lotto,c.fornitore].filter(Boolean).join(' · '))+'</span><br><span class="'+(g<=30?'p8-late':'muted')+'">'+tx+'</span></span></li>'}).join('')+'</ul>';
}
async function azioniContratti(box){
if(!box.isConnected||!box._a)return;
var og=OGGI(),ex={};
try{var q=await sb.from('attivita').select('titolo').eq('stato','Da fare').like('titolo','Rinnovo o proroga:%');(q.data||[]).forEach(function(x){ex[x.titolo]=1})}catch(e){}
[].forEach.call(box.querySelectorAll('li'),function(li,i){
var c=box._a[i];if(!c)return;
var t='Rinnovo o proroga: '+c.nome,tg=li.lastElementChild,s=String(c.scadenza).slice(0,10);
if(ex[t]){tg.insertAdjacentHTML('beforeend','<br><span class="muted">attività già creata in «Da fare»</span>');return}
var b=document.createElement('button');b.type='button';b.className='ghost mini';b.textContent='Crea attività';b.style.marginTop='4px';
b.onclick=async function(ev){ev.stopPropagation();b.disabled=true;
var sc=addD(s,-30);if(sc<og)sc=og;
var r=await sb.from('attivita').insert({titolo:t,priorita:diffG(s,og)<=30?'Alta':'Media',stato:'Da fare',scadenza:sc,note:'Creata dall’avviso contratti in scadenza (scadenza contratto '+FD(s)+').'});
if(r.error){b.disabled=false;toast('Non riuscito: '+r.error.message);return}
b.replaceWith(Object.assign(document.createElement('span'),{className:'muted',textContent:'attività creata (scadenza '+FD(sc)+')'}));
toast('Attività creata in «Da fare»');
};
tg.appendChild(document.createElement('br'));tg.appendChild(b);
});
}
async function scaduteCard(box){
var og=OGGI();
var a=await sb.from('scadenze').select('titolo,data,impianto').eq('fatto',false).lt('data',og).order('data');
var t=await sb.from('attivita').select('titolo,scadenza,priorita').eq('stato','Da fare').lt('scadenza',og).order('scadenza');
var L=(a.data||[]).map(function(x){return {d:String(x.data).slice(0,10),t:x.titolo,k:'Scadenza'+(x.impianto?' · '+x.impianto:'')}}).concat((t.data||[]).map(function(x){return {d:String(x.scadenza).slice(0,10),t:x.titolo,k:'Attività'}})).sort(function(x,y){return x.d.localeCompare(y.d)});
if(!L.length){box.remove();return}
box.innerHTML='<h3 class="ch">Scaduti e non completati <span class="muted">('+L.length+')</span></h3><ul class="p8-l">'+L.map(function(x){var g=diffG(og,x.d);return '<li><span class="p8-d p8-late">'+FD(x.d)+'</span><span><b>'+E(x.t)+'</b> <span class="muted">'+E(x.k)+'</span><br><span class="p8-late">in ritardo di '+g+(g===1?' giorno':' giorni')+'</span></span></li>'}).join('')+'</ul>';
}
async function ripristina(x,btn,msg){
var tb=x.tabella,r;
if(x.azione==='UPDATE'){var o={};Object.keys(x.dopo).forEach(function(k){if(k!=='aggiornato_il'&&k!=='id'&&JSON.stringify(x.dopo[k])!==JSON.stringify(x.prima[k]))o[k]=x.prima[k]});r=await sb.from(tb).update(o).eq('id',x.riga_id)}
else if(x.azione==='DELETE'){r=await sb.from(tb).insert(x.prima)}
else return;
if(r.error){msg.textContent='Non riuscito: '+r.error.message;btn.disabled=false;return}
btn.remove();msg.textContent='Ripristinato. Ricarica la sezione per vedere il valore aggiornato.';toast('Valore ripristinato');
}
async function novitaCard(box){
var me='';try{me=((await sb.auth.getUser()).data.user||{}).email||''}catch(e){}
var r=await sb.from('storico_modifiche').select('*').gt('quando',PREV).order('quando',{ascending:false}).limit(60);
var a=(r.data||[]).filter(function(x){return !me||x.utente!==me});
var n=await sb.from('letture').select('id',{count:'exact',head:true}).gt('creato',PREV);
var nl=n.count||0;
if(!a.length&&!nl){box.remove();return}
var row=function(x){var c=campiDiff(x);return '<li><span class="p8-d">'+FDT(x.quando)+'</span><span><b>'+E(etich(x)||'(senza nome)')+'</b> <span class="muted">'+(NT[x.tabella]||x.tabella)+' · '+AZ[x.azione]+' da '+E(chi(x.utente))+(c?' · '+E(c):'')+'</span></span></li>'};
box.innerHTML='<h3 class="ch">Novità dall’ultima apertura <span class="muted">('+FDT(PREV)+')</span></h3>'+
(a.length?'<ul class="p8-l">'+a.slice(0,6).map(row).join('')+'</ul>'+(a.length>6?'<details><summary>Mostra tutte ('+a.length+')</summary><ul class="p8-l">'+a.slice(6).map(row).join('')+'</ul></details>':''):'')+
(nl?'<p class="muted" style="margin:.3rem 0">Letture aggiunte nel database: '+nl+' (comprese quelle importate da te).</p>':'')+
'<p class="muted" style="margin:.3rem 0">Qui compaiono le modifiche fatte dall’altro utente, non le tue.</p>';
}
function oggiPasso10(){
var g=document.querySelector('#home > div.grid');
if(!g||document.getElementById('p10c'))return;
if(typeof modoOff!=='undefined'&&modoOff)return;
var n=document.createElement('div');n.className='card';n.id='p10n';n.innerHTML='<p class="muted">Controllo le novità…</p>';
var c=document.createElement('div');c.className='card';c.id='p10c';c.innerHTML='<p class="muted">Controllo i contratti…</p>';
var sd=document.createElement('div');sd.className='card';sd.id='p10s';sd.innerHTML='<p class="muted">Controllo le scadenze…</p>';
g.parentNode.insertBefore(n,g);g.parentNode.insertBefore(c,g);g.parentNode.insertBefore(sd,g);var pr=document.createElement('div');pr.className='card';pr.id='p10p';pr.innerHTML='<p class="muted">Controllo le priorità…</p>';g.parentNode.insertBefore(pr,n);prioritaCard(pr).catch(function(){pr.remove()});scaduteCard(sd).catch(function(){sd.remove()});
novitaCard(n).catch(function(){n.remove()});contrattiCard(c).catch(function(){c.remove()});
}
function schedaPasso(){
if(location.hash==='#impianti')[].forEach.call(document.querySelectorAll('#main table.stk tr.row[data-id]'),function(tr){
if(tr.dataset.p10s)return;tr.dataset.p10s='1';var td=tr.querySelector('td');if(!td)return;
var a=document.createElement('a');a.href='#';a.textContent=' · scheda';a.className='p10-sc';a.style.fontSize='11px';
a.onclick=function(ev){ev.preventDefault();ev.stopPropagation();schedaId(tr.dataset.id)};td.appendChild(a)});
[].forEach.call(document.querySelectorAll('#lcBody tr.lc-r'),function(tr){
if(tr.dataset.p10s)return;tr.dataset.p10s='1';
var b=tr.querySelector('td b');if(!b)return;
var a=document.createElement('a');a.href='#';a.textContent=' · scheda';a.className='p10-sc';a.style.fontSize='11px';
a.onclick=function(ev){ev.preventDefault();ev.stopPropagation();schedaNome(b.textContent)};
b.after(a);
});
}
async function schedaId(id){
apriOv();var b=document.getElementById('p10b');if(!b)return;
b.innerHTML='<p class="muted">Carico la scheda…</p>';
var r=await sb.from('impianti').select('*').eq('id',id).limit(1);var imp=(r.data||[])[0];
if(!imp){b.innerHTML='<p class="muted">Impianto non trovato.</p>';return}
scheda(imp);
}
async function schedaNome(nome){
apriOv();
var b=document.getElementById('p10b');if(!b)return;
b.innerHTML='<p class="muted">Carico la scheda…</p>';
var imp=null,r=await sb.from('impianti').select('*').eq('indirizzo',nome).limit(1);imp=(r.data||[])[0];
if(!imp){r=await sb.from('impianti').select('*').contains('nomi_alternativi',[nome]).limit(1);imp=(r.data||[])[0]}
if(!imp){r=await sb.from('impianti').select('*').ilike('indirizzo','%'+san(nome).replace(/\s*\(.*$/,'')+'%').limit(1);imp=(r.data||[])[0]}
if(!imp){b.innerHTML='<p class="muted">Nessun impianto trovato per «'+E(nome)+'».</p>';return}
scheda(imp);
}
async function storicoVista(){
var b=document.getElementById('p10b');if(!b)return;
b.innerHTML='<p class="muted">Carico lo storico…</p>';
var r=await sb.from('storico_modifiche').select('*').order('quando',{ascending:false}).limit(80);
if(r.error){b.innerHTML='<p class="muted">Storico non disponibile.</p>';return}
var a=r.data||[];
if(!a.length){b.innerHTML='<p class="muted">Nessuna modifica registrata finora. Da oggi vengono registrate le modifiche a impianti, scadenze, attività, appunti, contatti, contratti e testi dell’hub.</p>';return}
b.innerHTML='<div class="p10-g">Ultime '+a.length+' modifiche (tocca una riga per i dettagli)</div>'+a.map(function(x,i){var c=campiDiff(x);return '<div class="p10-r" data-i="'+i+'"><b>'+E(etich(x)||'(senza nome)')+'</b><span class="muted">'+FDT(x.quando)+' · '+E(chi(x.utente))+' · '+(NT[x.tabella]||x.tabella)+' '+AZ[x.azione]+(c?' · '+E(c):'')+'</span></div>'}).join('');
b.onclick=function(ev){
var el=ev.target.closest('.p10-r');if(!el)return;
if(ev.target.closest('.p10-rp'))return;
var x=a[+el.dataset.i],pre=el.querySelector('pre');if(pre){pre.remove();el.querySelectorAll('.p10-rp').forEach(function(e){e.remove()});return}
var t;
if(x.azione==='UPDATE'){t=Object.keys(x.dopo).filter(function(k){return k!=='aggiornato_il'&&JSON.stringify(x.dopo[k])!==JSON.stringify(x.prima[k])}).map(function(k){var f=function(v){return v==null?'(vuoto)':String(typeof v==='object'?JSON.stringify(v):v).slice(0,160)};return k.replace(/_/g,' ')+': '+f(x.prima[k])+' → '+f(x.dopo[k])}).join('\n')}
else t=corpo(x.dopo||x.prima||{});
el.insertAdjacentHTML('beforeend','<pre>'+E(t)+'</pre>');
if((x.azione==='UPDATE'||x.azione==='DELETE')&&NT[x.tabella]){var w=document.createElement('div');w.className='p10-rp';var bt=document.createElement('button');bt.type='button';bt.className='ghost mini';bt.textContent=x.azione==='DELETE'?'Ripristina la riga eliminata':'Ripristina i valori precedenti';var ms=document.createElement('span');ms.className='muted';ms.style.marginLeft='8px';var arm=0;bt.onclick=function(e2){e2.stopPropagation();if(!arm){arm=1;bt.textContent='Conferma il ripristino';ms.textContent='Sovrascrive i valori attuali.';return}bt.disabled=true;ripristina(x,bt,ms)};w.appendChild(bt);w.appendChild(ms);el.appendChild(w)}
};
}
/* ---------- forniture: esportazione e controllo ---------- */
var TF={gas:'gas PDR',luce:'luce POD',tlr:'teleriscaldamento',acqua:'acqua'};
async function tuttiF(){var out=[],i=0;for(;;){var r=await sb.from('forniture').select('*').order('id').range(i,i+999);if(r.error)throw r.error;out=out.concat(r.data||[]);if((r.data||[]).length<1000)break;i+=1000}return out}
async function fornitureCsv(btn){
btn.disabled=true;var t0=btn.textContent;btn.textContent='Preparo…';
try{var F=await tuttiF(),og=OGGI();
var h=['Tipo','Codice (PDR/POD/UL punto)','UL','Impianto','Complesso','Indirizzo','Fornitore','Inizio','Fine','Stato contratto','ODA','Attivo','Distributore','Uso','Classe contatore','REMI','Note'];
var righe=[h].concat(F.map(function(x){var d=x.dati||{},fi=x.fine?String(x.fine).slice(0,10):'';
return [TF[x.tipo]||x.tipo,x.codice,x.ul,x.impianto,x.complesso,x.indirizzo,x.fornitore,x.inizio?FD(x.inizio):'',fi?FD(fi):'',fi?(fi<og?'scaduto':'in corso'):'',x.oda,x.attivo,x.distributore,d.uso,d.classe,d.remi,d.note]}));
scarica('forniture-'+OGGI()+'.csv',righe);btn.textContent='Scaricato ('+F.length+')'}
catch(e){btn.textContent='Non riuscito'}
setTimeout(function(){btn.disabled=false;btn.textContent=t0},2500);
}
async function controlloForniture(){
var b=document.getElementById('p10b');if(!b)return;
b.innerHTML='<p class="muted">Controllo le forniture…</p>';
try{
var F=await tuttiF(),ri=await sb.from('impianti').select('id,indirizzo,lotto,pdr'),I=ri.data||[],og=OGGI();
if(!document.getElementById('p10b'))return;
var sez=function(t,a,f,m){return a.length?'<div class="p10-g">'+t+' ('+a.length+')</div><ul class="p8-l">'+a.slice(0,m||40).map(function(x){return '<li>'+f(x)+'</li>'}).join('')+'</ul>'+(a.length>(m||40)?'<p class="muted">… e altri '+(a.length-(m||40))+'</p>':''):''};
var cnt=function(t){return F.filter(function(x){return x.tipo===t}).length};
var senzaPdr=I.filter(function(i){return !i.pdr&&/^lotto\s*[12]$/i.test(String(i.lotto||'').trim())});
var nc=F.filter(function(x){return !x.impianto_id});
var ncT=function(t){return nc.filter(function(x){return x.tipo===t})};
var scad=F.filter(function(x){return (x.tipo==='gas'||x.tipo==='luce')&&x.fine&&String(x.fine).slice(0,10)<og&&!/^no$/i.test(String(x.attivo||'').trim())});
var gasI={};F.forEach(function(x){if(x.tipo==='gas'&&x.impianto_id)(gasI[x.impianto_id]=gasI[x.impianto_id]||[]).push(x.codice)});
var incoer=I.filter(function(i){var c=gasI[i.id];return c&&c.some(function(k){return String(i.pdr||'').indexOf(k)<0})});
b.innerHTML='<p><button type="button" class="ghost mini" id="p10bk">← Indietro</button></p><h3 style="margin:.2rem 0">Controllo forniture</h3><p class="muted" style="margin:.1rem 0">Forniture in archivio: gas '+cnt('gas')+', luce '+cnt('luce')+', teleriscaldamento '+cnt('tlr')+', acqua '+cnt('acqua')+'. Impianti: '+I.length+'.</p>'+
sez('Impianti centralizzati (Lotto 1 e 2) senza PDR',senzaPdr,function(i){return '<span><b>'+E(i.indirizzo)+'</b> <span class="muted">'+E(i.lotto||'')+'</span></span>'})+
sez('PDR dell’impianto diverso da quello nelle forniture gas',incoer,function(i){return '<span><b>'+E(i.indirizzo)+'</b> <span class="muted">scheda: '+E(i.pdr||'vuoto')+' · forniture: '+E(gasI[i.id].join(', '))+'</span></span>'})+
sez('Forniture gas senza impianto',ncT('gas'),function(x){return '<span><b>'+E(x.codice)+'</b> <span class="muted">'+E([x.impianto,x.ul].filter(Boolean).join(' · '))+'</span></span>'})+
sez('Teleriscaldamento senza impianto',ncT('tlr'),function(x){return '<span><b>'+E(x.codice)+'</b> <span class="muted">'+E([x.impianto,x.complesso,x.indirizzo].filter(Boolean).join(' · '))+'</span></span>'})+
(ncT('luce').length?'<div class="p10-g">Luce senza impianto</div><p class="muted">'+ncT('luce').length+' POD non collegati a un impianto (restano ricercabili e nel CSV).</p>':'')+
sez('Contratti gas e luce scaduti',scad,function(x){return '<span class="p8-d p8-late">'+FD(x.fine)+'</span><span><b>'+E(x.codice)+'</b> <span class="muted">'+E([TF[x.tipo],x.impianto||x.ul,x.fornitore].filter(Boolean).join(' · '))+'</span></span>'},25);
document.getElementById('p10bk').onclick=function(){risultati(document.getElementById('p10q').value)};
}catch(e){b.innerHTML='<p class="muted">Controllo non riuscito.</p>'}
}
/* ---------- priorità, rubrica fornitori, consumi anomali ---------- */
async function prioritaCard(box){
var og=OGGI(),lim=addD(og,7);
var a=await sb.from('scadenze').select('titolo,data,impianto').eq('fatto',false).gte('data',og).lte('data',lim).order('data');
var t=await sb.from('attivita').select('titolo,scadenza,priorita').eq('stato','Da fare').gte('scadenza',og).lte('scadenza',lim).order('scadenza');
var f=await sb.from('impianti').select('indirizzo,fermo_dal,rimessa_prevista,stato').not('fermo_dal','is',null).lte('fermo_dal',addD(og,-30)).order('fermo_dal');
var A=a.data||[],T=t.data||[],F=f.data||[];
if(!A.length&&!T.length&&!F.length){box.remove();return}
var tx=function(s){var g=diffG(String(s).slice(0,10),og);return g===0?'oggi':g===1?'domani':'tra '+g+' giorni'};
var sez=function(h,arr,fn){return arr.length?'<div class="p10-g">'+h+' ('+arr.length+')</div><ul class="p8-l">'+arr.slice(0,8).map(function(x){return '<li>'+fn(x)+'</li>'}).join('')+'</ul>'+(arr.length>8?'<p class="muted">… e altri '+(arr.length-8)+'</p>':''):''};
box.innerHTML='<h3 class="ch">Da tenere d’occhio <span class="muted">(prossimi 7 giorni)</span></h3>'+
sez('Scadenze',A,function(x){return '<span class="p8-d">'+FD(x.data)+'</span><span><b>'+E(x.titolo)+'</b> <span class="muted">'+E(x.impianto||'')+' · '+tx(x.data)+'</span></span>'})+
sez('Attività da fare',T,function(x){return '<span class="p8-d">'+FD(x.scadenza)+'</span><span><b>'+E(x.titolo)+'</b> <span class="muted">'+E(x.priorita||'')+' · '+tx(x.scadenza)+'</span></span>'})+
sez('Impianti fermi da più di 30 giorni',F,function(x){var g=diffG(og,String(x.fermo_dal).slice(0,10));return '<span class="p8-d p8-late">'+FD(x.fermo_dal)+'</span><span><b>'+E(x.indirizzo)+'</b> <span class="muted">fermo da '+g+' giorni'+(x.rimessa_prevista?' · rimessa prevista '+FD(x.rimessa_prevista):'')+'</span></span>'});
}
async function tuttiP(tab,cols,ord){var out=[],i=0;for(;;){var r=await sb.from(tab).select(cols).order(ord).range(i,i+999);if(r.error)throw r.error;out=out.concat(r.data||[]);if((r.data||[]).length<1000)break;i+=1000}return out}
async function rubrica(){
var b=document.getElementById('p10b');if(!b)return;
b.innerHTML='<p class="muted">Carico i fornitori…</p>';
try{
var rs=await Promise.all([sb.from('contratti').select('nome,lotto,fornitore,scadenza,stato'),sb.from('impianti').select('indirizzo,lotto,fornitore'),tuttiF()]);
if(!document.getElementById('p10b'))return;
var M={},K=function(s){return String(s||'').toUpperCase().replace(/&/g,' E ').replace(/(?<![A-Z0-9])(S\.?\s?R\.?\s?L\.?|S\.?\s?P\.?\s?A\.?|S\.?\s?C\.?\s?A\.?\s?R\.?\s?L\.?|S\.?\s?N\.?\s?C\.?|S\.?\s?A\.?\s?S\.?)(?![A-Z0-9])/g,' ').replace(/[^A-Z0-9 ]/g,' ').replace(/\s+/g,' ').trim()};
var get=function(n){var k=K(n);if(!k)return null;var m=M[k]||(M[k]={n:String(n).trim(),c:[],i:[],f:{}});if(String(n).trim().length>m.n.length)m.n=String(n).trim();return m};
(rs[0].data||[]).forEach(function(x){var m=get(x.fornitore);if(m)m.c.push(x)});
(rs[1].data||[]).forEach(function(x){var m=get(x.fornitore);if(m)m.i.push(x)});
rs[2].forEach(function(x){var m=get(x.fornitore);if(m)m.f[x.tipo]=(m.f[x.tipo]||0)+1});
var L=Object.keys(M).map(function(k){return M[k]}).sort(function(a,b){return (b.c.length+b.i.length)-(a.c.length+a.i.length)||a.n.localeCompare(b.n)});
b.innerHTML='<p><button type="button" class="ghost mini" id="p10bk">← Indietro</button></p><div class="p10-g">Fornitori e appaltatori ('+L.length+') — tocca un nome</div>'+L.map(function(m,j){var f=Object.keys(m.f).map(function(t){return m.f[t]+' '+(TF[t]||t)}).join(', ');return '<div class="p10-r" data-j="'+j+'"><b>'+E(m.n)+'</b><span class="muted">'+m.c.length+' contratti · '+m.i.length+' impianti'+(f?' · forniture: '+E(f):'')+'</span></div>'}).join('');
document.getElementById('p10bk').onclick=function(){risultati(document.getElementById('p10q').value)};
b.onclick=async function(ev){
var el=ev.target.closest('.p10-r');if(!el)return;
if(ev.target.closest('.p10-dt'))return;
var old=el.querySelector('.p10-dt');if(old){old.remove();return}
var m=L[+el.dataset.j],og=OGGI();
var d=document.createElement('div');d.className='p10-dt';d.style.fontSize='12px';d.innerHTML='<p class="muted">Carico…</p>';el.appendChild(d);
var ct=await sb.from('contatti').select('*').ilike('ente','%'+san(m.n).slice(0,40)+'%').limit(8).then(function(r){return r.data||[]},function(){return []});
if(!d.isConnected)return;
var h='';
if(m.c.length)h+='<div class="p10-g">Contratti</div>'+m.c.map(function(c){var s=c.scadenza?String(c.scadenza).slice(0,10):'';return '<div>• '+E(c.nome)+' <span class="muted">'+E([c.lotto,c.stato,s?'scade '+FD(s)+(s<og?' (scaduto)':''):''].filter(Boolean).join(' · '))+'</span></div>'}).join('');
if(m.i.length)h+='<div class="p10-g">Impianti ('+m.i.length+')</div><div class="muted">'+E(m.i.slice(0,25).map(function(x){return x.indirizzo}).join(', '))+(m.i.length>25?' …':'')+'</div>';
if(ct.length)h+='<div class="p10-g">Contatti</div>'+ct.map(function(c){return '<div>• '+E(c.nome)+' <span class="muted">'+E([c.ruolo,c.email,c.telefono||c.tel||c.cellulare].filter(Boolean).join(' · '))+'</span></div>'}).join('');
d.innerHTML=h||'<p class="muted">Nessun dettaglio collegato.</p>';
};
}catch(e){b.innerHTML='<p class="muted">Rubrica non disponibile.</p>'}
}
async function consumiAnomali(){
var b=document.getElementById('p10b');if(!b)return;
b.innerHTML='<p class="muted">Analizzo le letture rispetto ai gradi giorno…</p>';
try{
var rs=await Promise.all([tuttiP('letture','lista,impianto,attivita,lettura,data','data'),tuttiP('gradi_giorno_storico','giorno,gg','giorno'),tuttiP('gradi_giorno','giorno,t_media','giorno')]);
if(!document.getElementById('p10b'))return;
var GG={};rs[2].forEach(function(x){if(x.t_media!=null)GG[String(x.giorno).slice(0,10)]=Math.max(0,20-Number(x.t_media))});
rs[1].forEach(function(x){if(x.gg!=null)GG[String(x.giorno).slice(0,10)]=Number(x.gg)});
var og=OGGI(),S={};
rs[0].forEach(function(r){if(r.lettura==null||!r.data)return;var k=r.lista+'|'+r.impianto+'|'+r.attivita;(S[k]=S[k]||[]).push({d:String(r.data).slice(0,10),v:Number(r.lettura)})});
var sommaGG=function(a,b2){var s=0,t=addD(a,1),n=0;while(t<=b2&&n<800){s+=GG[t]||0;t=addD(t,1);n++}return s};
var med=function(a){var x=a.slice().sort(function(p,q){return p-q}),m=Math.floor(x.length/2);return x.length%2?x[m]:(x[m-1]+x[m])/2};
var out=[],neg=[];
Object.keys(S).forEach(function(k){
var a=S[k].sort(function(p,q){return p.d.localeCompare(q.d)});if(a.length<5)return;
var iv=[];
for(var i=1;i<a.length;i++){var gg=sommaGG(a[i-1].d,a[i].d),dl=a[i].v-a[i-1].v,gn=diffG(a[i].d,a[i-1].d);iv.push({d:a[i].d,da:a[i-1].d,dl:dl,gg:gg,gn:gn})}
var last=iv[iv.length-1];if(!last||last.gn<2||last.gn>75||diffG(og,last.d)>120)return;
var p=k.split('|'),nome=p[1],att=p[2];
if(last.dl<0){neg.push({n:nome,att:att,d:last.d,dl:last.dl});return}
var prev=iv.slice(0,-1).filter(function(x){return x.dl>=0&&x.gg>=15&&x.gn>=3&&x.gn<=75}).map(function(x){return x.dl/x.gg});
if(prev.length<3||last.gg<15)return;
var m=med(prev);if(!(m>0))return;
var rate=last.dl/last.gg,rt=rate/m;
if(rt>1.6||rt<0.4)out.push({n:nome,att:att,d:last.d,da:last.da,dl:last.dl,gg:last.gg,rt:rt,m:m});
});
out.sort(function(x,y){return Math.abs(Math.log(y.rt))-Math.abs(Math.log(x.rt))});
var un=function(att){var u=/\[(\w+)\]/.exec(att);return u?' '+u[1]:''};
var tipo=function(att){return /CH4/i.test(att)?'gas':'calore'};
b.innerHTML='<p><button type="button" class="ghost mini" id="p10bk">← Indietro</button></p><h3 style="margin:.2rem 0">Consumi anomali</h3><p class="muted" style="margin:.1rem 0">Confronto tra l’ultimo periodo di lettura e lo storico dello stesso contatore, in rapporto ai gradi giorno (base 20 °C). Segnala valori oltre +60% o sotto −60% della mediana. È solo un indizio da verificare, non una diagnosi.</p>'+
(out.length?'<div class="p10-g">Fuori dalla norma ('+out.length+')</div><ul class="p8-l">'+out.slice(0,40).map(function(x){var pct=Math.round((x.rt-1)*100);return '<li><span class="p8-d'+(x.rt>1?' p8-late':'')+'">'+FD(x.d)+'</span><span><b>'+E(x.n)+'</b> <span class="muted">'+tipo(x.att)+' · '+fN(x.dl)+un(x.att)+' dal '+FD(x.da)+' · '+fN(x.gg)+' GG</span><br><span class="'+(x.rt>1?'p8-late':'muted')+'">'+(pct>0?'+':'')+pct+'% rispetto al solito per grado giorno</span></span></li>'}).join('')+'</ul>':'<p class="muted">Nessun contatore fuori norma nell’ultimo periodo letto.</p>')+
(neg.length?'<div class="p10-g">Lettura inferiore alla precedente ('+neg.length+')</div><ul class="p8-l">'+neg.slice(0,20).map(function(x){return '<li><span class="p8-d p8-late">'+FD(x.d)+'</span><span><b>'+E(x.n)+'</b> <span class="muted">'+tipo(x.att)+' · '+fN(x.dl)+un(x.att)+' (possibile errore di lettura o sostituzione contatore)</span></span></li>'}).join('')+'</ul>':'');
document.getElementById('p10bk').onclick=function(){risultati(document.getElementById('p10q').value)};
}catch(e){b.innerHTML='<p class="muted">Analisi non riuscita.</p>'}
}
function stampaScheda(){
var pn=document.querySelector('.p10-pn');if(!pn)return;
var h=document.createElement('p');h.id='p10pd';h.style.cssText='font-size:11px;margin:0 0 .5rem';h.textContent='Gestione Calore · MM S.p.A. · scheda stampata il '+FD(OGGI());
pn.insertBefore(h,pn.firstChild);
document.body.classList.add('p10-pm');
var fine=function(){document.body.classList.remove('p10-pm');var x=document.getElementById('p10pd');if(x)x.remove();window.removeEventListener('afterprint',fine)};
window.addEventListener('afterprint',fine);
setTimeout(function(){try{window.print()}catch(e){fine()}},150);
setTimeout(fine,60000);
}
document.addEventListener('click',function(ev){if(ev.target&&ev.target.id==='p10pr')stampaScheda()});
function fab(){
if(document.querySelector('.p10-fab')||!document.body)return;
var f=document.createElement('button');f.type='button';f.className='p10-fab';f.title='Cerca in tutta l’app';f.setAttribute('aria-label','Cerca');
f.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
f.onclick=apriOv;document.body.appendChild(f);
}
document.addEventListener('keydown',function(ev){
if(ev.key==='Escape'&&OV){chiudi();return}
var t=ev.target,tag=t&&t.tagName;
if(ev.key==='/'&&!OV&&tag!=='INPUT'&&tag!=='TEXTAREA'&&tag!=='SELECT'&&!(t&&t.isContentEditable)){ev.preventDefault();apriOv()}
});

window.P10={TIPI:TIPI,san:san,interroga:interroga,corpo:corpo};
var main=document.getElementById('main'),pend=0;
function passo(){pend=0;try{oggiPasso10();schedaPasso();csvPasso();fab()}catch(e){}}
if(main)new MutationObserver(function(){if(!pend){pend=1;setTimeout(passo,300)}}).observe(main,{childList:true,subtree:true});
passo();
}catch(e){try{console.error('plus10',e)}catch(_){}}
})();
