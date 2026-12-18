/* Novità: nella scheda impianto, riquadro «Forniture e contratti» (gas PDR, luce POD, TLR, acqua) con fornitore, contratto, UL e dati tecnici. */
(function(){
try{
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var FD=function(s){if(!s)return '';var p=String(s).slice(0,10).split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:String(s)};
var fN=function(v){return Number(v).toLocaleString('it-IT',{maximumFractionDigits:2})};
var TIT={gas:'Gas (PDR)',luce:'Energia elettrica (POD)',tlr:'Teleriscaldamento (POD)',acqua:'Acqua (stacco)'};
var ORD=['gas','tlr','luce','acqua'];
var css=document.createElement('style');
css.textContent='.p11 .f{padding:.45rem 0;border-bottom:1px solid rgba(160,120,90,.35);font-size:13px}.p11 .f b{font-size:14px}.p11 .f .m{opacity:.75;font-size:12px;margin-top:2px}.p11 .t{margin:.7rem 0 .2rem;font-size:11px;letter-spacing:.06em;text-transform:uppercase;opacity:.7}.p11 .bad{color:#ff8a6b;font-weight:600}.p11 details summary{cursor:pointer;font-size:12px;opacity:.8}@media print{.p11h{display:none!important}.p11k{position:static!important;overflow:visible!important;max-height:none!important;height:auto!important;transform:none!important;background:#fff!important;color:#000!important;border:0!important;box-shadow:none!important;width:auto!important;max-width:none!important;padding:0!important;margin:0!important;display:block!important}.p11k *{color:#000!important}body.p11-pm .p11k button,body.p11-pm .p11k input{display:none!important}}';
document.head.appendChild(css);
function oggi(){return new Date().toISOString().slice(0,10)}
function riga(f){
var d=f.dati||{},m=[],a=[];
var cod=f.codice+(f.ul?' · UL '+f.ul:'');
if(f.tipo==='gas'){
if(d.classe)m.push('contatore '+d.classe);if(d.remi)m.push('REMI '+d.remi);if(d.uso)m.push(d.uso);
if(d.dest)m.push(d.dest);
if(d.wa&&d.wa.cons!=null)m.push('consumo 1° sem. 2025: '+fN(d.wa.cons)+' Smc');
else if(d.cons_ult!=null)m.push('consumo (file PDR): '+fN(d.cons_ult)+' Smc');
}
if(f.tipo==='luce'){
if(d.uso)m.push(d.uso);
if(d.pc!=null||d.pd!=null)m.push('potenza '+(d.pc!=null?fN(d.pc):'?')+' kW contrattuale'+(d.pd!=null?' / '+fN(d.pd)+' disponibile':''));
if(d.tens)m.push(d.tens);if(d.mis)m.push(d.mis);
if(d.pod_nuovo)m.push('nuovo POD '+d.pod_nuovo);
if(d.da_disattivare_sap)m.push('da disattivare su SAP');
}
if(f.distributore)m.push('distributore '+f.distributore);
if(f.attivo&&f.attivo!=='SI')a.push('non attivo');
var fine=f.fine,sc=fine&&fine<oggi();
var contr=f.fornitore?(f.fornitore+(f.inizio||f.fine?' · '+FD(f.inizio)+' → '+FD(f.fine):'')+(f.oda?' · ODA '+E(f.oda):'')):'';
var h='<div class="f"><b>'+E(cod)+'</b>'+(f.impianto&&f.tipo!=='acqua'?' <span class="muted">'+E(f.impianto)+'</span>':'')+(a.length?' <span class="bad">'+a.join(' · ')+'</span>':'');
if(contr)h+='<div class="m'+(sc?' bad':'')+'">'+E(contr)+(sc?' · contratto scaduto':'')+'</div>';
if(m.length)h+='<div class="m">'+E(m.join(' · '))+'</div>';
if(d.note)h+='<div class="m">'+E(d.note)+'</div>';
if(d.stor&&d.stor.length>1)h+='<details><summary>Storico contratti ('+d.stor.length+')</summary><div class="m">'+d.stor.map(function(s){return E(s[0])+': '+FD(s[1])+' → '+FD(s[2])+(s[3]?' · ODA '+E(s[3]):'')}).join('<br>')+'</div></details>';
return h+'</div>';
}
var busy=0,last='';
async function passo(){
if(busy)return;
var h=location.hash||'';
if(h.indexOf('#impianti/')!==0)return;
var kv=document.querySelector('dl.kv');if(!kv)return;
if(document.getElementById('p11f')&&last===h)return;
busy=1;
try{
var nome=decodeURIComponent(h.slice(10));
var q=await sb.from('impianti').select('id,indirizzo').eq('indirizzo',nome).limit(1);
var imp=(q.data||[])[0];
if(!imp){q=await sb.from('impianti').select('id,indirizzo').contains('nomi_alternativi',[nome]).limit(1);imp=(q.data||[])[0]}
var old=document.getElementById('p11f');if(old)old.remove();
last=h;if(!imp)return;
var r=await sb.from('forniture').select('*').eq('impianto_id',imp.id).order('tipo').order('codice');
var L=r.data||[];if(!L.length)return;
var by={};L.forEach(function(f){(by[f.tipo]=by[f.tipo]||[]).push(f)});
var c=document.createElement('div');c.id='p11f';c.className='p11';c.style.cssText='margin:.8rem 0;padding:.6rem 0;border-top:1px solid rgba(160,120,90,.5)';
c.innerHTML='<p><button type="button" class="ghost mini" id="p11pr">Stampa / salva PDF</button></p><h3 class="ch">Forniture e contratti <span class="muted">('+L.length+')</span></h3>'+ORD.filter(function(t){return by[t]}).map(function(t){return '<div class="t">'+TIT[t]+' ('+by[t].length+')</div>'+by[t].map(riga).join('')}).join('')+'<p class="muted" style="font-size:11px;margin-top:.5rem">Fonte: file Elenco PDR/POD e liste UL (dicembre 2026). Per la modifica dei dati usa la ricerca generale.</p>';
kv.parentNode.insertBefore(c,kv.nextSibling);
}catch(e){}finally{busy=0}
}
function stampa11(){var kv=document.querySelector('dl.kv');if(!kv)return;var mk=[],hd=[];
for(var n=kv;n&&n!==document.body;n=n.parentNode){[].forEach.call(n.parentNode.children,function(s){if(s!==n&&s.tagName!=='STYLE'&&s.tagName!=='SCRIPT'&&!s.classList.contains('p11h')){s.classList.add('p11h');hd.push(s)}});n.classList.add('p11k');mk.push(n)}
var h=document.createElement('p');h.id='p11pd';h.style.cssText='font-size:11px;margin:0 0 .5rem';h.textContent='Gestione Calore · MM S.p.A. · scheda stampata il '+FD(oggi());kv.parentNode.insertBefore(h,kv.parentNode.firstChild);
document.body.classList.add('p11-pm');
var fine=function(){document.body.classList.remove('p11-pm');hd.forEach(function(s){s.classList.remove('p11h')});mk.forEach(function(s){s.classList.remove('p11k')});var x=document.getElementById('p11pd');if(x)x.remove();window.removeEventListener('afterprint',fine)};
window.addEventListener('afterprint',fine);setTimeout(function(){try{window.print()}catch(e){fine()}},150);setTimeout(fine,60000)}
document.addEventListener('click',function(ev){if(ev.target&&ev.target.id==='p11pr')stampa11()});
var main=document.getElementById('main'),pend=0;
new MutationObserver(function(){if(!pend){pend=1;setTimeout(function(){pend=0;passo()},400)}}).observe(document.body,{childList:true,subtree:true});
window.addEventListener('hashchange',function(){last='';var o=document.getElementById('p11f');if(o)o.remove()});
passo();
}catch(e){try{console.error('plus11',e)}catch(_){}}
})();
