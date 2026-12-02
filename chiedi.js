/* Chiedi all'app v1 - risposte immediate ai dati dell'app (impianti, UI, caldaie, scadenze...). Tutto nel browser: nessun dato esce. */
(function(){
'use strict';
var D=null,loading=null,T0=0;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fold(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
function toks(s){return fold(s).replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean)}
function nf(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
function fd(d){return d?String(d).slice(0,10).split('-').reverse().join('/'):'—'}
var LOTTI={'LOTTO 1':'Lotto 1','LOTTO 2':'Lotto 2','LOTTO TLR':'TLR','AUTONOMI':'Autonomi'};
var STRADE={via:1,viale:1,corso:1,largo:1,piazza:1,piazzale:1,vicolo:1,piazzetta:1,privata:1,ed:1,sc:1,scala:1,ex:1,e:1,di:1,del:1,della:1,dei:1,delle:1,degli:1,da:1,san:1,santa:1,sant:1,solo:1,negozi:1,civ:1};

function carica(){
  if(D&&Date.now()-T0<60000)return Promise.resolve(D);
  if(loading)return loading;
  loading=(async function(){
    var q=function(p){return p.then(function(r){return r&&r.data?r.data:[]}).catch(function(){return[]})};
    var r=await Promise.all([
      q(sb.from('impianti').select('*').limit(2000)),
      q(sb.from('scadenze').select('*').eq('fatto',false).order('data')),
      q(sb.from('attivita').select('*').neq('stato','Fatto')),
      q(sb.from('segnalazioni').select('*').neq('stato','Risolta')),
      q(sb.from('contratti').select('*'))
    ]);
    D={imp:r[0],sca:r[1],att:r[2],seg:r[3],con:r[4]};
    D.imp.forEach(function(x){x._t=toks(x.indirizzo).filter(function(t){return !STRADE[t]});x._f=fold(x.indirizzo)});
    T0=Date.now();loading=null;return D;
  })();
  return loading;
}
function anni(r){return String(r.anni_caldaie||'').split(/[;,]/).map(function(x){return parseInt(x,10)}).filter(function(x){return x>1900})}
function eta(r){var a=anni(r);return a.length?new Date().getFullYear()-Math.min.apply(null,a):null}
function ui(r){return +r.alloggi||0}
function sum(a){return a.reduce(function(q,x){return q+ui(x)},0)}

function scope(f){
  var s={lot:null,nome:''};
  if(/\blotto\s*(1|uno)\b|primo lotto/.test(f))s={lot:['LOTTO 1'],nome:'Lotto 1'};
  else if(/\blotto\s*(2|due)\b|secondo lotto/.test(f))s={lot:['LOTTO 2'],nome:'Lotto 2'};
  else if(/\btlr\b|teleriscald/.test(f))s={lot:['LOTTO TLR'],nome:'TLR'};
  else if(/autonom/.test(f))s={lot:['AUTONOMI'],nome:'Autonomi'};
  else if(/centraliz|centrali/.test(f))s={lot:['LOTTO 1','LOTTO 2','LOTTO TLR'],nome:'Centralizzati (Lotto 1, Lotto 2 e TLR)'};
  return s;
}
function inScope(S,r){return !S.lot||S.lot.indexOf(r.lotto)>=0}

function trova(f,qt){
  var best=[],bs=0;
  D.imp.forEach(function(r){
    var pt=r._t;if(!pt.length)return;
    var alpha=pt.filter(function(t){return !/^\d+$/.test(t)&&t.length>=3});
    if(!alpha.length)return;
    var hit=pt.filter(function(t){return qt.indexOf(t)>=0});
    if(hit.length<pt.length)return;
    var sc=pt.length;
    if(sc>bs){bs=sc;best=[r]}else if(sc===bs)best.push(r);
  });
  return best;
}

function card(titolo,corpo){return'<div class="chx-a"><div class="chx-t">'+titolo+'</div>'+corpo+'</div>'}
function big(n,lab){return'<div class="chx-big"><b>'+n+'</b><span>'+lab+'</span></div>'}
function lista(rows,fmt,max){
  max=max||15;
  var h='<ul class="chx-l">'+rows.slice(0,max).map(function(r,i){return'<li>'+fmt(r,i)+'</li>'}).join('')+'</ul>';
  if(rows.length>max)h+='<details class="chx-mo"><summary>Mostra gli altri '+(rows.length-max)+'</summary><ul class="chx-l">'+rows.slice(max).map(function(r,i){return'<li>'+fmt(r,i+max)+'</li>'}).join('')+'</ul></details>';
  return h;
}
function link(r){return'<a href="#" class="chx-lk" data-id="'+esc(r.id)+'">'+esc(r.indirizzo)+'</a>'}

function schedaImp(r){
  var e=eta(r),a=anni(r);
  var riga=function(k,v){return v==null||v===''?'':'<tr><th>'+k+'</th><td>'+v+'</td></tr>'};
  return card('Scheda · '+link(r),
    (r.alloggi!=null?big(nf(ui(r)),'alloggi (UI)'):'<div class="chx-n">Per questo impianto non ho il dato sugli alloggi.</div>')+
    '<table class="chx-tb">'+riga('Lotto',esc(LOTTI[r.lotto]||r.lotto))+riga('Fornitore',esc(r.fornitore))+riga('Building Manager',esc(r.building_manager))+
    riga('Potenza',r.potenza_kw?nf(r.potenza_kw)+' kW':'')+riga('Anni dei generatori',a.length?esc(a.join('; '))+(e!=null?' (il più vecchio ha '+e+' anni)':''):'')+riga('Tipologia',esc(r.tipologia))+'</table>');
}

function rispondi(q){
  var f=fold(q),qt=toks(q),S=scope(f);
  var wUI=/\b(alloggi|alloggio|ui|unita immobiliari|unita)\b/.test(f);
  var wCount=/\b(quanti|quante|numero|totale|totali|conta|somma)\b/.test(f);
  var inS=D.imp.filter(function(r){return inScope(S,r)});
  var mS=f.match(/(\d+(?:[.,]\d+)?)\s+([a-z]+)\s+(?:per|ad|a|in)\s+(?:ogni\s+)?alloggi?o?\b/);
  if(mS){
    var kS=parseFloat(mS[1].replace(',','.')),nS=mS[2],rS=inS.filter(function(r){return r.alloggi!=null}).sort(function(x,y){return ui(y)-ui(x)});
    var bS=big(nf(sum(rS)*kS),esc(nS)+' in totale')+'<div class="chx-n">Simulazione: '+kS+' '+esc(nS)+' per alloggio × '+nf(sum(rS))+' alloggi (UI) · '+rS.length+' impianti'+(S.nome?' · '+esc(S.nome):' · tutti i lotti, TLR e autonomi')+'</div>';
    if(!S.lot)bS+='<table class="chx-tb">'+['LOTTO 1','LOTTO 2','LOTTO TLR','AUTONOMI'].map(function(l){var x=rS.filter(function(r){return r.lotto===l});return'<tr><th>'+LOTTI[l]+'</th><td>'+nf(sum(x)*kS)+' '+esc(nS)+' · '+x.length+' impianti</td></tr>'}).join('')+'</table>';
    bS+='<div class="chx-n" style="margin-top:8px">Dettaglio per stabile (dal più grande):</div>'+lista(rS,function(r){return link(r)+' <span class="chx-s">'+nf(ui(r)*kS)+' '+esc(nS)+' ('+nf(ui(r))+' UI)</span>'},10);
    return card('Simulazione '+esc(nS),bS);
  }

  /* 1. impianto citato per nome */
  var pn=trova(f,qt);
  if(pn.length&&pn.length<=6&&!S.lot){
    return pn.map(schedaImp).join('');
  }
  if(!pn.length&&!S.lot){
    var par0=[];D.imp.forEach(function(r){var al=r._t.filter(function(t){return !/^\d+$/.test(t)&&t.length>=4});if(al.length&&al.some(function(t){return qt.indexOf(t)>=0}))par0.push(r)});
    if(par0.length&&par0.length<=60)return card('Impianti che corrispondono',(wUI?big(nf(sum(par0)),'alloggi (UI) in totale'):'')+lista(par0,function(r){return link(r)+(r.alloggi!=null?' <span class="chx-s">'+nf(ui(r))+' UI</span>':'')},14));
  }
  /* 2. caldaie vecchie */
  var m=f.match(/(?:oltre|piu di|maggiori? di|superior\w* a|sopra|almeno)\s*(\d{1,2})\s*anni/);
  if(/caldai|generator/.test(f)||m||/vecchi|anzian/.test(f)){
    var lim=m?+m[1]:15;
    var rows=inS.map(function(r){return{r:r,e:eta(r)}}).filter(function(x){return x.e!=null&&x.e>=lim}).sort(function(a,b){return b.e-a.e});
    return card('Impianti con generatori di almeno '+lim+' anni'+(S.nome?' · '+S.nome:''),big(rows.length,'impianti')+(rows.length?lista(rows,function(x){return link(x.r)+' <span class="chx-s">'+x.e+' anni</span>'}):'')+'<div class="chx-n">Età calcolata sul generatore più vecchio dell’impianto (anno di installazione nel dato).</div>');
  }
  /* 3. potenza */
  m=f.match(/(?:potenza|kw)[^0-9]{0,30}(?:oltre|piu di|maggiore di|superiore a|sopra)?\s*(\d{2,5})/);
  if(/potent|\bkw\b/.test(f)){
    var withP=inS.filter(function(r){return +r.potenza_kw>0});
    if(m&&/(oltre|piu di|maggior|superior|sopra)/.test(f)){
      var th=+m[1],rr=withP.filter(function(r){return +r.potenza_kw>th}).sort(function(a,b){return b.potenza_kw-a.potenza_kw});
      return card('Impianti con potenza sopra '+nf(th)+' kW'+(S.nome?' · '+S.nome:''),big(rr.length,'impianti')+lista(rr,function(r){return link(r)+' <span class="chx-s">'+nf(r.potenza_kw)+' kW</span>'}));
    }
    var top=withP.slice().sort(function(a,b){return b.potenza_kw-a.potenza_kw});
    return card('Impianti più potenti'+(S.nome?' · '+S.nome:''),lista(top,function(r){return link(r)+' <span class="chx-s">'+nf(r.potenza_kw)+' kW</span>'},10)+'<div class="chx-n">Potenza nota per '+withP.length+' impianti su '+inS.length+'.</div>');
  }
  /* 4. classifiche sugli alloggi */
  if(wUI&&/(piu|maggior|grand|top|classifica)/.test(f)){
    var tt=inS.filter(function(r){return r.alloggi!=null}).sort(function(a,b){return ui(b)-ui(a)});
    return card('Impianti con più alloggi (UI)'+(S.nome?' · '+S.nome:''),lista(tt,function(r){return link(r)+' <span class="chx-s">'+nf(ui(r))+' UI</span>'},10));
  }
  /* 5. conteggi alloggi / impianti per ambito */
  if(wUI||/\bimpianti\b/.test(f)&&wCount){
    var named=S.nome||'Tutti gli impianti';
    var senza=inS.filter(function(r){return r.alloggi==null});
    var body=big(nf(sum(inS)),'alloggi (UI)')+'<div class="chx-n">'+inS.length+' impianti'+(senza.length?' · '+senza.length+' senza dato ('+senza.map(function(r){return esc(r.indirizzo)}).join(', ')+')':'')+'</div>';
    if(!S.lot){
      body+='<table class="chx-tb">'+['LOTTO 1','LOTTO 2','LOTTO TLR','AUTONOMI'].map(function(l){var x=D.imp.filter(function(r){return r.lotto===l});return'<tr><th>'+LOTTI[l]+'</th><td>'+x.length+' impianti · '+nf(sum(x))+' UI</td></tr>'}).join('')+'</table>';
    }
    return card(esc(named),body);
  }
  /* 6. fornitore / building manager */
  var forn=f.match(/innova|renovit|a2a|carbotermo/);
  if(forn){var fr=inS.filter(function(r){return fold(r.fornitore).indexOf(forn[0])>=0});
    if(fr.length)return card('Impianti · fornitore '+esc(forn[0]),big(fr.length,'impianti')+'<div class="chx-n">'+nf(sum(fr))+' alloggi (UI)</div>'+lista(fr,function(r){return link(r)},12));}
  var bms={};D.imp.forEach(function(r){if(r.building_manager)bms[r.building_manager]=1});
  var bm=Object.keys(bms).filter(function(b){var t=toks(b).filter(function(x){return x.length>2});return t.length&&t.every(function(x){return qt.indexOf(x)>=0})});
  if(bm.length){var br=D.imp.filter(function(r){return bm.indexOf(r.building_manager)>=0});
    return card('Building Manager · '+esc(bm.join(', ')),big(br.length,'impianti')+'<div class="chx-n">'+nf(sum(br))+' alloggi (UI)</div>'+lista(br,function(r){return link(r)},12));}
  /* 7. scadenze, attività, segnalazioni */
  if(/scadenz/.test(f)){
    var fine=new Date();fine.setDate(fine.getDate()+30);var iso=function(d){return d.toISOString().slice(0,10)},oggi=iso(new Date());
    var late=D.sca.filter(function(r){return r.data&&r.data<oggi}),next=D.sca.filter(function(r){return r.data&&r.data>=oggi}).slice(0,12);
    return card('Scadenze aperte',big(D.sca.length,'aperte')+'<div class="chx-n">'+late.length+' già scadute · '+D.sca.filter(function(r){return r.data>=oggi&&r.data<=iso(fine)}).length+' entro 30 giorni</div>'+lista(late.slice(0,5).concat(next),function(r){return'<span class="chx-s'+(r.data<oggi?' chx-late':'')+'">'+fd(r.data)+'</span> '+esc(r.titolo)+(r.impianto?' · '+esc(r.impianto):'')},15));
  }
  if(/attivit/.test(f)){
    return card('Attività aperte',big(D.att.length,'da fare')+lista(D.att.slice().sort(function(a,b){return String(a.scadenza||'9').localeCompare(String(b.scadenza||'9'))}),function(r){return'<span class="chx-s">'+fd(r.scadenza)+'</span> '+esc(r.titolo)+' <span class="chx-s">'+esc(r.stato||'')+'</span>'},12));
  }
  if(/segnalaz/.test(f)){
    return card('Segnalazioni aperte',big(D.seg.length,'aperte')+(D.seg.length?lista(D.seg,function(r){return'<span class="chx-s">'+fd(r.data)+'</span> <b>'+esc(r.impianto||'')+'</b> – '+esc(r.oggetto||'')},12):''));
  }
  if(/contratt/.test(f)&&/\b(quali|quanti|elenco|lista|scadenza|scade|tutti)\b/.test(f)&&D.con.length){
    return card('Contratti',lista(D.con,function(r){return esc(r.nome||r.lotto||'')+(r.fornitore?' · '+esc(r.fornitore):'')+(r.scadenza?' <span class="chx-s">scade il '+fd(r.scadenza)+'</span>':'')},12));
  }
  if(/\bimpianti\b|\bcentrali\b/.test(f)||S.lot){
    return card(esc(S.nome||'Impianti'),big(inS.length,'impianti')+'<div class="chx-n">'+nf(sum(inS))+' alloggi (UI)</div>'+lista(inS,function(r){return link(r)+(r.alloggi!=null?' <span class="chx-s">'+nf(ui(r))+' UI</span>':'')},12));
  }
  return null;
}

var CSS='.chx-fab{position:fixed;right:18px;bottom:18px;z-index:900;background:#ff8a1f;color:#1b110b;border:0;border-radius:999px;padding:11px 18px;font:600 14px/1 inherit;box-shadow:0 4px 16px rgba(0,0,0,.35);cursor:pointer;display:flex;gap:8px;align-items:center}.chx-fab:hover{background:#ffa34d}'+
'.chx-p{position:fixed;right:18px;bottom:18px;z-index:901;width:min(460px,calc(100vw - 24px));max-height:min(78vh,720px);background:#1f130b;color:#fdebd3;border:1px solid #6b3d1c;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.5);display:none;flex-direction:column;overflow:hidden}.chx-p.on{display:flex}'+
'.chx-h{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:#2a190d;border-bottom:1px solid #4a2c18;font-weight:700}.chx-h button{background:none;border:0;color:#fdebd3;font-size:20px;cursor:pointer;line-height:1}'+
'.chx-b{padding:12px 14px;overflow:auto;flex:1}.chx-in{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #4a2c18;background:#2a190d}.chx-in input{flex:1;background:#140c06;color:#fdebd3;border:1px solid #6b3d1c;border-radius:10px;padding:10px 12px;font:inherit}.chx-in button{background:#ff8a1f;color:#1b110b;border:0;border-radius:10px;padding:0 16px;font-weight:700;cursor:pointer}'+
'.chx-ex{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.chx-ex button{background:#2a190d;color:#fdebd3;border:1px solid #6b3d1c;border-radius:999px;padding:5px 10px;font-size:12.5px;cursor:pointer}.chx-ex button:hover{border-color:#ff8a1f}'+
'.chx-q{background:#3a2412;border-radius:12px 12px 2px 12px;padding:8px 12px;margin:10px 0 6px auto;max-width:88%;width:fit-content;font-size:14px}.chx-a{background:#26160d;border:1px solid #4a2c18;border-radius:12px;padding:10px 12px;margin:6px 0 12px;font-size:14px}'+
'.chx-t{font-weight:700;margin-bottom:6px;color:#ffc247}.chx-big{display:flex;align-items:baseline;gap:8px;margin:2px 0 4px}.chx-big b{font-size:30px;color:#ff8a1f;line-height:1}.chx-big span{color:#fdebd3cc}'+
'.chx-l{margin:6px 0 0;padding-left:18px}.chx-mo summary{cursor:pointer;color:#ffb066;text-decoration:underline;margin-top:6px}.chx-l li{margin:3px 0}.chx-s{color:#ffc247;font-size:12.5px}.chx-late{color:#ff7a7a}.chx-n{color:#fdebd3aa;font-size:12.5px;margin-top:4px}.chx-lk{color:#ffb066;text-decoration:underline;cursor:pointer}'+
'.chx-tb{width:100%;border-collapse:collapse;margin-top:6px;font-size:13.5px}.chx-tb th{text-align:left;color:#fdebd3aa;font-weight:500;padding:3px 8px 3px 0;vertical-align:top;white-space:nowrap}.chx-tb td{padding:3px 0;color:#fdebd3}.chx-tb,.chx-tb tr,.chx-tb th,.chx-tb td{background:transparent!important;border:0!important}'+
'.chx-no{color:#fdebd3cc}.chx-no button{margin-top:6px;background:#2a190d;color:#ffb066;border:1px solid #6b3d1c;border-radius:8px;padding:6px 10px;cursor:pointer}'+
'@media print{.chx-fab,.chx-p{display:none!important}}';

var ES=['Quanti alloggi ci sono nel Lotto 1?','Alloggi di Maspero 51','Quanti impianti e quanti alloggi in totale?','Caldaie con più di 15 anni','Impianti con più alloggi','Scadenze aperte'];

function monta(){
  if(document.getElementById('chx-p'))return;
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  var fab=document.createElement('button');fab.type='button';fab.className='chx-fab';fab.id='chx-fab';fab.setAttribute('aria-label','Chiedi all’app');
  fab.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/></svg>Chiedi';
  var p=document.createElement('div');p.className='chx-p';p.id='chx-p';p.setAttribute('role','dialog');p.setAttribute('aria-label','Chiedi all’app');
  p.innerHTML='<div class="chx-h"><span>Chiedi all’app</span><button type="button" aria-label="Chiudi" id="chx-x">×</button></div><div class="chx-b" id="chx-b"></div><form class="chx-in" id="chx-f"><input id="chx-i" type="text" placeholder="Es. quanti alloggi ha il Lotto 2?" autocomplete="off" aria-label="Domanda"><button type="submit">Chiedi</button></form>';
  document.body.appendChild(fab);document.body.appendChild(p);
  var b=p.querySelector('#chx-b'),inp=p.querySelector('#chx-i');
  function intro(){b.innerHTML='<div class="chx-no">Scrivi una domanda sui dati dell’app: impianti, alloggi (UI), caldaie, potenze, scadenze, attività, segnalazioni. Rispondo subito, senza inviare nulla all’esterno.</div><div class="chx-ex">'+ES.map(function(x){return'<button type="button" data-q="'+esc(x)+'">'+esc(x)+'</button>'}).join('')+'</div>'}
  intro();
  function apri(){p.classList.add('on');fab.style.display='none';inp.focus();carica()}
  function chiudi(){p.classList.remove('on');fab.style.display=''}
  function gate(){var nav=document.getElementById('nav');var ok=!!(nav&&nav.offsetParent);if(!ok&&p.classList.contains('on'))chiudi();fab.style.visibility=ok?'':'hidden'}
  gate();setInterval(gate,1500);
  fab.onclick=apri;p.querySelector('#chx-x').onclick=chiudi;
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&p.classList.contains('on'))chiudi()});
  var H=[];
  async function ia(q,w){
    w.textContent='Chiedo all’IA…';
    try{
      var r=await sb.functions.invoke('chiedi-ia',{body:{q:q,h:H.slice(-3)}});
      var d=r&&r.data;
      if(r&&r.error&&!d){var m='';try{var j=await r.error.context.json();m=j&&j.error||''}catch(x){}throw new Error(m||r.error.message||'errore')}
      if(d&&d.error)throw new Error(d.error);
      var raw=d&&d.answer||'';
      w.outerHTML='<div class="chx-a">'+esc(raw).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')+'<div class="chx-no" style="margin-top:8px;font-size:11px">Risposta generata da IA (Google Gemini) sui dati dell’app: verifica sempre i numeri importanti.</div></div>';
      H.push({q:q,a:raw.slice(0,500)});if(H.length>4)H.shift();
    }catch(er){w.outerHTML='<div class="chx-a chx-no">IA non disponibile: '+esc(er&&er.message||er)+'. <button type="button" data-ai="'+esc(q)+'">Riprova</button> <button type="button" data-doc="'+esc(q)+'">Cerca nei documenti (Consulente normativo)</button></div>'}
    b.scrollTop=b.scrollHeight;
  }
  async function chiedi(q){
    q=(q||'').trim();if(!q)return;
    if(b.querySelector('.chx-ex'))b.innerHTML='';
    b.insertAdjacentHTML('beforeend','<div class="chx-q">'+esc(q)+'</div><div class="chx-a chx-w">Cerco…</div>');
    var w=b.lastElementChild;b.scrollTop=b.scrollHeight;
    try{
      await carica();
      var calc=/(considerando|se sono|per ogni|ad alloggio|per alloggio|a alloggio|radiator|moltiplic|calcol|stima|percentuale|media|rapporto|differenza|perche|come mai|confront|quanto costa|in totale per)/.test(fold(q));
      var fu=H.length&&/(non mi sembra|non ci sono|mancano|manca|sbagli|non torna|incomplet|continua|prosegui|gli altri|completa)/.test(fold(q));var sim=/\d\s+[a-z]+\s+(per|ad|a|in)\s+(ogni\s+)?alloggi?o?\b/.test(fold(q));var h=((calc&&!sim)||fu)?null:rispondi(q);
      if(h){w.outerHTML=h;H.push({q:q,a:h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,500)});if(H.length>4)H.shift();b.scrollTop=b.scrollHeight;return}
      await ia(q,w);return;
    }catch(e){w.outerHTML='<div class="chx-a chx-no">Errore: '+esc(e&&e.message||e)+'</div>'}
    b.scrollTop=b.scrollHeight;
  }
  p.querySelector('#chx-f').onsubmit=function(e){e.preventDefault();var q=inp.value;inp.value='';chiedi(q)};
  p.addEventListener('click',function(e){
    var t=e.target.closest('button,a');if(!t)return;
    if(t.dataset.q){e.preventDefault();chiedi(t.dataset.q);return}
    if(t.classList.contains('chx-lk')){e.preventDefault();var r=D&&D.imp.find(function(x){return String(x.id)===t.dataset.id});if(r&&typeof scheda==='function'){chiudi();scheda(r)}return}
    if(t.dataset.ai){var qq=t.dataset.ai;t.disabled=true;b.insertAdjacentHTML('beforeend','<div class="chx-a chx-w">…</div>');ia(qq,b.lastElementChild);return}
    if(t.dataset.doc){
      var q=t.dataset.doc,nav=[].slice.call(document.querySelectorAll('#nav button,#nav a')).find(function(x){return /normativa/i.test(x.textContent)});
      if(nav){chiudi();nav.click();setTimeout(function(){var c=document.getElementById('nrcons');if(c)c.click();setTimeout(function(){var i=document.querySelector('.cx-q'),g=document.querySelector('.cx-go');if(i&&g){i.value=q;g.click()}},500)},900)}
    }
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',monta);else monta();
window.chiediApp=function(q){return carica().then(function(){return rispondi(q)})};
})();
