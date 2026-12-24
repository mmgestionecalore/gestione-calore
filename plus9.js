/* Novità: stato delle copie di sicurezza, promemoria letture di fine anno, stampa, contatori senza lettura recente, controllo dei nomi degli impianti. */
(function(){
try{
var css=document.createElement('style');
css.textContent='@media print{header,#nav,.p9-pr,.p8-ban,.gc-foot,footer.recente,button,input,select{display:none!important}*{color:#000!important;background:transparent!important;box-shadow:none!important}.card{break-inside:avoid;border:1px solid #999!important}}.p9-pr{text-align:right;margin:.3rem 0}.p9-bad{color:#ff8a6b;font-weight:600}.p9-ok{color:#7fdc8a}.p9-w{max-height:300px;overflow:auto}';
document.head.appendChild(css);
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var FD=function(s){if(!s)return '–';var p=String(s).slice(0,10).split('-');return p[2]+'/'+p[1]+'/'+p[0]};
var FDT=function(s){try{return new Date(s).toLocaleString('it-IT',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}catch(e){return s}};
var OGGI=function(){if(window.P9_OGGI)return window.P9_OGGI;try{return typeof oggi==='function'?oggi():new Date().toISOString().slice(0,10)}catch(e){return new Date().toISOString().slice(0,10)}};
var diffG=function(a,b){return Math.round((new Date(a+'T00:00:00Z')-new Date(b+'T00:00:00Z'))/864e5)};
var toastP=function(m){try{if(typeof toast==='function')toast(m)}catch(e){}};
var PAG=async function(tab,sel){var out=[],da=0;for(;;){var r=await sb.from(tab).select(sel).range(da,da+999);if(r.error)throw r.error;out=out.concat(r.data||[]);if(!r.data||r.data.length<1000)break;da+=1000}return out};
var NOMI={L1:'Lotto 1',L2:'Lotto 2',TLR:'Teleriscaldamento'};
var FORN={L1:'Consorzio Innova',L2:'Renovit Public Solutions',TLR:'A2A Calore & Servizi'};
var CACHE={};
async function dism(){try{var o={};(await PAG('contatori_dismessi','chiave')).forEach(function(r){o[r.chiave]=1});return o}catch(e){return {}}}
async function dati(){var c=CACHE.d;if(c&&Date.now()-c.t<60000)return c.v;var v={rows:await PAG('letture','lista,sp_id,impianto,attivita,lettura,data'),imp:await PAG('impianti','indirizzo,nomi_alternativi'),dis:await dism()};CACHE.d={t:Date.now(),v:v};return v}
function serie(rows){var s={};rows.forEach(function(r){if(!r.data||!r.impianto)return;var k=r.lista+'|'+r.impianto+'|'+r.attivita;var o=s[k]=s[k]||{k:k,lista:r.lista,imp:r.impianto,att:r.attivita,ult:''};var d=String(r.data).slice(0,10);if(d>o.ult)o.ult=d});return Object.keys(s).map(function(k){return s[k]})}
var tipo=function(a){return /CH4/i.test(a||'')?'gas':'calore'};

async function backupCard(box){
var rs=await PAG('stato_sistema','chiave,valore,aggiornato_il'),m={};
rs.forEach(function(r){m[r.chiave]=r});
var ore=function(r){return r?Math.round((Date.now()-new Date(r.aggiornato_il).getTime())/36e5):null};
var val=function(r){try{return typeof r.valore==='string'?JSON.parse(r.valore):r.valore}catch(e){return {}}};
var gh=m.backup_github,db=m.backup_interno,er=m.backup_github_errore,vf=m.backup_verifica,hg=ore(gh),hd=ore(db);
var badG=!!er||hg==null||hg>30,badD=hd==null||hd>30,ev=er?val(er):null;
var rg=gh?'ultima copia '+FDT(gh.aggiornato_il)+' ('+hg+' ore fa)':'nessuna copia registrata';
if(er)rg+=' · ERRORE: '+((ev&&ev.errore)||'ultima esecuzione non riuscita')+(ev&&ev.quando?' ('+FDT(ev.quando)+')':'');
else if(hg!=null&&hg>30)rg+=' · più di 30 ore: controllare';
var vv=vf?val(vf):null,vh=ore(vf),vbad=!!vf&&((vv&&vv.esito!=='success')||vh>216);
var vl=vf?'<li><span class="p8-d">Verifica</span><span class="'+(vbad?'p9-bad':'')+'">'+(vv&&vv.esito==='success'?'ultimo controllo settimanale ':'ESITO NON POSITIVO · ultimo controllo ')+FDT(vf.aggiornato_il)+(vh>216?' · più di 9 giorni: controllare':'')+'</span></li>':'';
var rd=db?'ultima copia '+FDT(db.aggiornato_il)+' ('+hd+' ore fa)':'nessuna copia registrata';
if(hd!=null&&hd>30)rd+=' · più di 30 ore: controllare';
box.innerHTML='<h3 class="ch">Copie di sicurezza <span class="'+((badG||badD||vbad)?'p9-bad':'p9-ok')+'">· '+((badG||badD||vbad)?'da controllare':'in regola')+'</span></h3><ul class="p8-l"><li><span class="p8-d">GitHub</span><span class="'+(badG?'p9-bad':'')+'">'+E(rg)+'</span></li><li><span class="p8-d">Database</span><span class="'+(badD?'p9-bad':'')+'">'+E(rd)+'</span></li>'+vl+'</ul>';
}

async function fineAnnoCard(box){
var d=await dati(),S=serie(d.rows).filter(function(s){return s.ult>='2026-10-01'&&!d.dis[s.k]});
var og=OGGI(),per={},tot={};
S.forEach(function(s){tot[s.lista]=(tot[s.lista]||0)+1;if(s.ult<'2026-12-15')(per[s.lista]=per[s.lista]||[]).push(s)});
var all=Object.keys(per).reduce(function(n,l){return n+per[l].length},0);
var testo=['Letture di fine anno mancanti al '+FD(og)+':'];
var h='<h3 class="ch">Letture di fine anno <span class="muted">(mancano '+all+' su '+S.length+' contatori)</span></h3><p class="muted" style="margin:.2rem 0">Contatori letti in questa stagione che non hanno ancora una lettura dal 15/12/2026. Risposta degli appaltatori attesa entro il 31/12/2026.</p>';
['L1','L2','TLR'].forEach(function(l){
var a=(per[l]||[]).sort(function(x,y){return x.imp.localeCompare(y.imp,'it')});
testo.push('','Lotto '+(l==='TLR'?'TLR':l.slice(1))+' ('+FORN[l]+'): mancano '+a.length+' su '+(tot[l]||0));
a.forEach(function(s){testo.push('- '+s.imp+' ('+tipo(s.att)+'), ultima lettura '+FD(s.ult))});
h+='<details><summary><b>'+NOMI[l]+'</b> · '+E(FORN[l])+': mancano '+a.length+' su '+(tot[l]||0)+'</summary>'+(a.length?'<ul class="p8-l p9-w">'+a.map(function(s){return '<li><span class="p8-d">'+FD(s.ult)+'</span><span>'+E(s.imp)+' · '+tipo(s.att)+'</span></li>'}).join('')+'</ul>':'<p class="muted">Tutti letti.</p>')+'</details>';
});
h+='<p class="muted"><button type="button" class="ghost mini" id="p9cp">Copia elenco per il sollecito</button></p>';
box.innerHTML=h;
box.querySelector('#p9cp').onclick=function(){var t=testo.join('\n');try{navigator.clipboard.writeText(t).then(function(){toastP('Elenco copiato')},function(){toastP('Non riesco a copiare')})}catch(e){toastP('Non riesco a copiare')}};
}
function riempi(box,fn){fn(box).catch(function(){box.innerHTML='<p class="muted">Non riesco a leggere i dati.</p>'})}
function oggiPasso9(){
var g=document.querySelector('#home > div.grid');
if(!g)return;
if(!document.getElementById('p9b')){var b=document.createElement('div');b.className='card';b.id='p9b';b.innerHTML='<p class="muted">Controllo le copie di sicurezza…</p>';g.parentNode.insertBefore(b,g);riempi(b,backupCard)}
var og=OGGI();
if(!window.GCQ&&og>='2026-12-21'&&og<='2027-01-31'&&!document.getElementById('p9f')){var f=document.createElement('div');f.className='card';f.id='p9f';f.innerHTML='<p class="muted">Controllo le letture di fine anno…</p>';g.parentNode.insertBefore(f,g);riempi(f,fineAnnoCard)}
}

function stampaPasso(){
var m=document.getElementById('main');if(!m||document.getElementById('p9pr'))return;
var oggiP=document.querySelector('#home'),hubP=[].slice.call(m.querySelectorAll('h3')).some(function(h){return /da verificare/i.test(h.textContent)});
if(!oggiP&&!hubP)return;
var d=document.createElement('div');d.className='p9-pr';d.id='p9pr';d.innerHTML='<button type="button" class="ghost mini">Stampa / salva PDF</button>';
d.querySelector('button').onclick=function(){window.print()};
m.insertBefore(d,m.children[1]||null);
}

function nn(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/\([^)]*\)/g,' ').replace(/\b(NEGOZI|ACS|ENERGIA|GAS|MISURATORE\s*\d*|CONTATORE|NUOVO|PROD|PORD)\b/g,' ').replace(/^\s*VIA\s+/,'').replace(/[^A-Z0-9\/]+/g,' ').replace(/\s+/g,' ').trim()}
function jac(a,b){var x=a.split(' '),y=b.split(' '),i=0;x.forEach(function(t){if(y.indexOf(t)>=0)i++});return i/(x.length+y.length-i)}
async function fermiCard(box){
var d=await dati(),S0=serie(d.rows),S=S0.filter(function(s){return !d.dis[s.k]}),og=OGGI();
box.innerHTML='<h3 class="ch">Contatori senza lettura recente</h3><p class="muted" style="margin:.2rem 0 .5rem">Nessuna lettura da più di <input type="number" id="p9n" aria-label="Giorni senza lettura" value="60" min="1" style="width:5rem"> giorni <label style="margin-left:.8rem"><input type="checkbox" id="p9y" checked style="width:auto"> escludi quelli fermi da più di un anno (probabilmente dismessi)</label></p><div id="p9r"></div>';
var calc=function(){
var n=parseInt(box.querySelector('#p9n').value,10)||60,y=box.querySelector('#p9y').checked;
var a=S.map(function(s){return {s:s,g:diffG(og,s.ult)}}).filter(function(x){return x.g>n&&(!y||x.g<=365)}).sort(function(p,q){return q.g-p.g});
box.querySelector('#p9r').innerHTML='<p><b>'+a.length+'</b> contatori su '+S.length+'.</p>'+(a.length?'<ul class="p8-l p9-w">'+a.slice(0,60).map(function(x){return '<li><span class="p8-d">'+FD(x.s.ult)+'</span><span><b>'+E(x.s.imp)+'</b> · '+(NOMI[x.s.lista]||x.s.lista)+' · '+tipo(x.s.att)+' <span class="muted">('+x.g+' giorni fa)</span></span><button type="button" class="ghost mini p9dis" data-k="'+E(x.s.k)+'">Dismesso</button></li>'}).join('')+'</ul>'+(a.length>60?'<p class="muted">Mostrati i primi 60.</p>':''):'');
};
box.querySelector('#p9n').oninput=calc;box.querySelector('#p9y').onchange=calc;calc();
var dm=S0.filter(function(s){return d.dis[s.k]});
box.insertAdjacentHTML('beforeend',dm.length?'<details><summary>Segnati come dismessi ('+dm.length+')</summary><ul class="p8-l p9-w">'+dm.map(function(s){return '<li><span class="p8-d">'+FD(s.ult)+'</span><span>'+E(s.imp)+' · '+(NOMI[s.lista]||s.lista)+' · '+tipo(s.att)+'</span><button type="button" class="ghost mini p9dis" data-a="r" data-k="'+E(s.k)+'">Ripristina</button></li>'}).join('')+'</ul></details>':'');
box.onclick=async function(ev){var t=ev.target.closest('button.p9dis');if(!t)return;t.disabled=true;var k=t.dataset.k;var r=t.dataset.a==='r'?await sb.from('contatori_dismessi').delete().eq('chiave',k):await sb.from('contatori_dismessi').upsert({chiave:k,aggiornato_il:new Date().toISOString()});if(r.error){toastP('Non riesco a salvare');t.disabled=false;return}delete CACHE.d;fermiCard(box)};
}
async function nomiCard(box){
var d=await dati(),set={},nomi={};
d.imp.forEach(function(r){var k=nn(r.indirizzo);if(k)set[k]=r.indirizzo});
d.rows.forEach(function(r){if(!r.impianto)return;var o=nomi[r.impianto]=nomi[r.impianto]||{n:0,l:{}};o.n++;o.l[r.lista]=1});
var esatti={};d.imp.forEach(function(r){esatti[String(r.indirizzo||'').trim().toUpperCase()]=1;(r.nomi_alternativi||[]).forEach(function(a){esatti[String(a).trim().toUpperCase()]=1})});
var diversi=[],ignoti=[];
Object.keys(nomi).forEach(function(k){
if(esatti[k.trim().toUpperCase()])return;
var q=nn(k);
if(set[q]){diversi.push({k:k,n:nomi[k].n,to:set[q]});return}
var best=null,bs=0;Object.keys(set).forEach(function(c){var j=jac(q,c);if(j>bs){bs=j;best=set[c]}});
ignoti.push({k:k,n:nomi[k].n,l:Object.keys(nomi[k].l).join('/'),sug:bs>=0.34?best:null})});
ignoti.sort(function(a,b){return b.n-a.n});
box.innerHTML='<h3 class="ch">Nomi degli impianti da controllare <span class="muted">('+ignoti.length+' senza corrispondenza)</span></h3><p class="muted" style="margin:.2rem 0 .5rem">Nomi usati nelle liste delle letture che non coincidono con l’elenco impianti. Finché non coincidono, quelle letture non si collegano all’impianto nei confronti.</p>'+
(ignoti.length?'<ul class="p8-l p9-w">'+ignoti.map(function(x){return '<li><span class="p8-d">'+x.n+' letture</span><span><b>'+E(x.k)+'</b> <span class="muted">('+x.l+')</span>'+(x.sug?'<br><span class="muted">forse: '+E(x.sug)+'</span>':'<br><span class="muted">nessun nome simile</span>')+'</span></li>'}).join('')+'</ul>':'<p class="muted">Tutti i nomi corrispondono.</p>')+
(diversi.length?'<details><summary>Scritti in modo diverso ma riconosciuti ('+diversi.length+')</summary><ul class="p8-l p9-w">'+diversi.map(function(x){return '<li><span class="p8-d">'+x.n+' letture</span><span>'+E(x.k)+' <span class="muted">→ '+E(x.to)+'</span></span></li>'}).join('')+'</ul></details>':'');
}
function lettPasso9(){
var lb=document.getElementById('lcBody');
if(!lb||document.getElementById('p9old'))return;
var a=document.createElement('div');a.className='card';a.id='p9old';a.innerHTML='<p class="muted">Carico…</p>';
var b=document.createElement('div');b.className='card';b.id='p9nom';b.innerHTML='<p class="muted">Carico…</p>';
lb.parentNode.insertBefore(a,lb);lb.parentNode.insertBefore(b,lb);
riempi(a,fermiCard);riempi(b,nomiCard);
}

var main=document.getElementById('main'),pend=0;
function passo(){pend=0;try{oggiPasso9();stampaPasso();lettPasso9()}catch(e){}}
if(main)new MutationObserver(function(){if(!pend){pend=1;setTimeout(passo,200)}}).observe(main,{childList:true,subtree:true});
passo();
}catch(e){try{console.error('plus9',e)}catch(_){}}
})();
