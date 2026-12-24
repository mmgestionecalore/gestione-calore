/* plus21.js — «Oggi» più corto
   1) striscia «Adesso» in cima: 5 numeri tappabili (scaduti, oggi, da fare, letture da verificare, Legionella); i conti sono in «Questioni aperte» (plus24)
   2) riquadri ripiegabili che ricordano come li lasci (per dispositivo)
   Usa solo dati già presenti nell'app. */
(function(){
'use strict';
var D=document,W=window;
if(W.__ad21)return;W.__ad21=1;

function $(i){return D.getElementById(i)}
function pad(n){return n<10?'0'+n:''+n}
function isoD(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function oggiISO(){try{if(typeof oggi==='function')return oggi()}catch(e){}return isoD(new Date())}
function piuG(n){try{if(typeof aggiungiGiorni==='function')return aggiungiGiorni(n)}catch(e){}var d=new Date();d.setDate(d.getDate()+n);return isoD(d)}
function gm(s){return s.slice(8,10)+'/'+s.slice(5,7)}
function lsGet(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function reLeg(){try{if(typeof RE_L!=='undefined')return RE_L}catch(e){}return /legionella|rentokil|bioh|108\/2025|campionament/i}
function offline(){try{return typeof modoOff!=='undefined'&&!!modoOff}catch(e){return false}}
function icona(k){try{return typeof ico==='function'?ico(k):''}catch(e){return ''}}

/* ---------- stile ---------- */
var css=[
'#home .ad-strip{margin:0 0 1rem}',
'#home .ad-strip .ad-hd{margin:0 0 .5rem}',
'#home .ad-strip .ad-up{margin-left:auto;font:500 12px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-transform:none;letter-spacing:0;white-space:nowrap}',
'.ad-tiles{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:.6rem}',
'.ad-tiles>.ad-t{grid-column:span 2}.ad-tiles>.ad-t:nth-child(n+4){grid-column:span 3}',
'@media (min-width:760px){.ad-tiles{grid-template-columns:repeat(5,minmax(0,1fr))}.ad-tiles>.ad-t,.ad-tiles>.ad-t:nth-child(n+4){grid-column:auto}}',
'#home .ad-strip .kpi.ad-t{position:relative;min-width:0;min-height:88px;padding:.55rem .7rem .6rem;gap:.1rem;justify-content:flex-start;animation:none;overflow-wrap:anywhere}',
'main.dk #home .ad-strip .kpi.ad-t{padding:9px 11px}',
'#home .ad-strip .kpi.ad-t b{font-size:32px;line-height:1.05}',
'#home .ad-strip .kpi.ad-t span{font-size:13px;font-weight:600}',
'#home .ad-strip .kpi.ad-t small{font-size:12px;line-height:1.25}',
'.ad-tg{flex:none;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;margin:-4px 2px -4px -6px;padding:0;border:0;border-radius:9px;background:transparent;color:inherit;opacity:.8;cursor:pointer;font:inherit;line-height:1}',
'.ad-tg:hover{background:rgba(150,120,95,.22);opacity:1}',
'.ad-tg svg{width:18px;height:18px;display:block;transition:transform .15s ease}',
'.card.ad-c .ad-tg svg{transform:rotate(-90deg)}',
'.ad-h{cursor:pointer;-webkit-user-select:none;user-select:none}',
'#home .card{scroll-margin-top:72px}',
'.card.ad-fl{outline:3px solid var(--ac);outline-offset:2px}',
'@media screen{',
'#home.ad-on>.kpis{display:none}',
'#home .card.ad-c>:not(h3):not(.p15-mv){display:none!important}',
'#home .card.ad-c>h3{margin-bottom:0}',
'#home .grid>.card.ad-c{align-self:start}',
'}',
'@media print{.ad-tg,.ad-strip{display:none!important}}',
'@media (prefers-reduced-motion:reduce){.ad-tg svg{transition:none}}'
].join('\n');
var st=D.createElement('style');st.id='ad21css';st.textContent=css;D.head.appendChild(st);

/* ---------- numeri della striscia ---------- */
var TILES=[['scad','Scaduti'],['oggi','Oggi'],['fare','Da fare'],['lett','Letture'],['leg','Legionella']];
var base=null,baseT=0,baseP=null,errore=false;

function calcola(sc,at){
  var og=oggiISO(),fra=piuG(30),R=reLeg();
  var o={scad:0,oggi:0,fare:0,leg:0,legSc:0,legAt:0,legLate:0,legNext:''};
  function leg(d){if(!d)return;if(d<og)o.legLate++;else if(!o.legNext||d<o.legNext)o.legNext=d}
  sc.forEach(function(x){
    var d=String(x.data||'').slice(0,10);if(!d)return;
    if(d<og)o.scad++;else if(d===og)o.oggi++;
    if(R.test((x.titolo||'')+' '+(x.impianto||'')+' '+(x.note||''))){o.leg++;o.legSc++;leg(d)}
  });
  at.forEach(function(x){
    var d=String(x.scadenza||'').slice(0,10);
    if(x.stato==='Da fare'&&d){if(d<og)o.scad++;else if(d===og)o.oggi++}
    if(d&&d<=fra)o.fare++;
    if(R.test((x.titolo||'')+' '+(x.note||''))){o.leg++;o.legAt++;leg(d)}
  });
  return o;
}
function carica(forza){
  if(baseP)return baseP;
  if(!forza&&base&&Date.now()-baseT<30000)return Promise.resolve(base);
  if(typeof sb==='undefined'||offline())return Promise.resolve(base);
  baseP=Promise.all([
    sb.from('scadenze').select('titolo,data,impianto,note').eq('fatto',false).limit(2000),
    sb.from('attivita').select('titolo,scadenza,stato,note').neq('stato','Fatto').limit(2000)
  ]).then(function(r){
    if(r[0].error||r[1].error)throw new Error('lettura');
    base=calcola(r[0].data||[],r[1].data||[]);baseT=Date.now();errore=false;return base;
  }).catch(function(){errore=true;return base}).then(function(b){baseP=null;return b});
  return baseP;
}
function promem(){
  var a=[];try{if(W.P13&&typeof W.P13.PM==='function')a=W.P13.PM()||[]}catch(e){}
  var og=oggiISO(),s=0,t=0;
  a.forEach(function(p){var d=String(p.data||'').slice(0,10);if(!d)return;if(d<og)s++;else if(d===og)t++});
  return{s:s,t:t};
}
/* null = riquadro assente · undefined = ancora in calcolo · numero = valore */
function letture(){
  var c=$('p8l');if(!c)return null;
  var m=c.querySelector('h3 .muted');if(!m)return undefined;
  var r=/\((\d+)\)/.exec(m.textContent||'');return r?+r[1]:undefined;
}
function stato(id){
  var b=base,P=promem(),n;
  if(id==='lett'){
    var L=letture();
    if(L===null)return{n:'–',t:'',s:'non disponibile'};
    if(L===undefined)return{n:'…',t:'',s:'in calcolo'};
    return{n:L,t:L?'wa':'ok',s:L?'da verificare':'tutto a posto',x:L+(L===1?' lettura':' letture')+' con possibili errori o con una nota (ultimi 45 giorni)'};
  }
  if(id==='conti'){
    var G=W.GCConti,k=G&&G.allarmi?G.allarmi():false;
    if(k===false)return{n:'–',t:'',s:'non disponibile'};
    if(k==null)return{n:'…',t:'',s:'in calcolo'};
    return{n:k,t:k?'wa':'ok',s:k?'da chiarire':'in ordine',x:'Controllo conti dei Lotti 1 e 2: SAL e quadro economico a confronto'};
  }
  if(!b)return{n:'–',t:'',s:errore?'non disponibile':'in calcolo…'};
  if(id==='scad'){
    n=b.scad+P.s;
    return{n:n,t:n?'ko':'ok',s:n?'da evadere'+(P.s?' · di cui '+P.s+' promemoria':''):'nessuno in ritardo',x:n?'Scadenze e attività con data già passata'+(P.s?', più promemoria':''):''};
  }
  if(id==='oggi'){
    n=b.oggi+P.t;
    return{n:n,t:n?'wa':'ok',s:n?'in scadenza oggi'+(P.t?' · di cui '+P.t+' promemoria':''):'niente per oggi',x:'Scadenze, attività e promemoria con data di oggi'};
  }
  if(id==='fare'){
    n=b.fare;
    return{n:n,t:n?'wa':'ok',s:n?'entro 30 giorni':'nulla in sospeso',x:'Attività non concluse con scadenza entro 30 giorni (scadute incluse)'};
  }
  if(id==='leg'){
    n=b.leg;
    var sub,tono='ok';
    if(!n)sub='nessun punto aperto';
    else if(b.legLate){sub=b.legLate+(b.legLate===1?' scaduta':' scadute')+(b.legNext?' · poi '+gm(b.legNext):'');tono='ko'}
    else if(b.legNext){sub='prossima '+gm(b.legNext);if(b.legNext<=piuG(30))tono='wa'}
    else sub='senza date';
    return{n:n,t:tono,s:sub,x:n+(n===1?' voce aperta':' voci aperte')+' ('+b.legSc+' scadenze, '+b.legAt+' attività)'};
  }
  return null;
}

/* ---------- striscia ---------- */
function creaStrip(){
  var s=D.createElement('section');s.id='adStrip';s.className='ad-strip';s.setAttribute('aria-label','Adesso');
  s.innerHTML='<h3 class="ch ad-hd">'+icona('oggi')+'Adesso<span class="muted ad-up" id="adUp"></span></h3><div class="ad-tiles">'+
    TILES.map(function(t){return '<a href="#" class="kpi ad-t" data-ad="'+t[0]+'"><b class="ad-n" data-gx="1">–</b><span>'+t[1]+'</span><small>in calcolo…</small></a>'}).join('')+'</div>';
  return s;
}
function posiziona(h){
  var s=$('adStrip'),nuova=false;
  if(!s||!h.contains(s)){s=creaStrip();nuova=true}
  var r=h.firstElementChild;
  while(r&&(r===s||(r.getAttribute&&r.getAttribute('role')==='alert')))r=r.nextElementSibling;
  if(nuova||s.parentNode!==h||s.nextElementSibling!==r)h.insertBefore(s,r);
  if(!h.classList.contains('ad-on'))h.classList.add('ad-on');
  return nuova;
}
function disegnaStrip(){
  var s=$('adStrip');if(!s)return;
  TILES.forEach(function(t){
    var a=s.querySelector('[data-ad="'+t[0]+'"]');if(!a)return;
    var v=stato(t[0])||{n:'–',t:'',s:'in calcolo…'};
    var h=v.n+'|'+v.t+'|'+v.s+'|'+(v.x||'');
    if(a.dataset.h===h)return;a.dataset.h=h;
    a.className='kpi ad-t'+(v.t?' '+v.t:'');
    var b=a.querySelector('b');if(b)b.textContent=v.n;
    var sm=a.querySelector('small');if(sm)sm.textContent=v.s;
    if(v.x)a.title=v.x;else a.removeAttribute('title');
  });
  var u=$('adUp');
  if(u&&baseT){var d=new Date(baseT),tx='aggiornato alle '+pad(d.getHours())+':'+pad(d.getMinutes());if(u.textContent!==tx)u.textContent=tx}
}

/* ---------- riquadri ripiegabili ---------- */
var CHEV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
var CHIUSI_TIT={'da fare':1,'scadenze entro 30 giorni':1,'budget dei contratti':1,'generatori a 15 anni':1,'contenuto':1,'backup e calendario':1,'cosa è cambiato di recente':1};
var CHIUSI_ID={p8s:1,p8l:1,p9b:1};
function chiave(c,t){
  if(c.id)return c.id;
  var s='';for(var n=t.firstChild;n;n=n.nextSibling)if(n.nodeType===3)s+=n.nodeValue;
  return s.toLowerCase().replace(/\([^)]*\)/g,' ').replace(/[^a-z0-9àèéìòùç]+/g,' ').trim().slice(0,48);
}
function predefChiuso(c,k){
  if(CHIUSI_ID[c.id])return true;
  if(c.classList.contains('gx-prev'))return true;
  return !!CHIUSI_TIT[k];
}
function titoloDi(t){return(t.textContent||'').replace(/\s+/g,' ').trim()}
function aria(b,c){
  var ch=c.classList.contains('ad-c'),t=c.querySelector(':scope > h3');
  b.setAttribute('aria-expanded',ch?'false':'true');
  b.setAttribute('aria-label',(ch?'Apri: ':'Chiudi: ')+(t?titoloDi(t):'riquadro'));
  b.title=ch?'Apri il riquadro':'Chiudi il riquadro';
}
function imposta(c,chiuso,salva){
  c.classList.toggle('ad-c',chiuso);
  var t=c.querySelector(':scope > h3'),b=t&&t.querySelector(':scope > .ad-tg');if(b)aria(b,c);
  if(salva&&c.dataset.adk){var m=lsGet('ad_c',{});m[c.dataset.adk]=chiuso?1:0;lsSet('ad_c',m)}
  aggTutti();
}
function carte(h){
  var cs=h.querySelectorAll(':scope > .card, :scope > .grid > .card, :scope > footer > .card'),m=null;
  for(var i=0;i<cs.length;i++){
    var c=cs[i],t=c.querySelector(':scope > h3');
    if(!t||c.id==='p13sal')continue;
    if(!c.dataset.adi){
      c.dataset.adi='1';
      var k=chiave(c,t)||('riquadro'+i);c.dataset.adk=k;
      m=m||lsGet('ad_c',{});
      c.classList.toggle('ad-c',(k in m)?!!m[k]:predefChiuso(c,k));
    }
    if(!t.classList.contains('ad-h'))t.classList.add('ad-h');
    var b=t.querySelector(':scope > .ad-tg');
    if(!b){b=D.createElement('button');b.type='button';b.className='ad-tg';b.innerHTML=CHEV;aria(b,c)}
    if(t.firstChild!==b)t.insertBefore(b,t.firstChild);
  }
}
function aggTutti(){
  var x=$('adAll');if(!x)return;
  var h=$('home'),n=h?h.querySelectorAll('.card[data-adi]:not(.ad-c)').length:0,tx=n?'Chiudi tutti':'Apri tutti';
  if(x.textContent!==tx)x.textContent=tx;
}
function bottoneTutti(){
  var s=$('p13sal');if(!s)return;
  var b=s.querySelector('.p13-b');if(!b)return;
  if(!$('adAll')){var x=D.createElement('button');x.id='adAll';x.type='button';x.className='ghost mini';b.appendChild(x)}
  aggTutti();
}

/* ---------- salti dalla striscia ---------- */
function mostra(c){
  if(!c||!c.isConnected)return false;
  if(c.classList.contains('ad-c'))imposta(c,false,false);
  var rid=false;try{rid=W.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  try{c.scrollIntoView({behavior:rid?'auto':'smooth',block:'start'})}catch(e){c.scrollIntoView()}
  c.classList.add('ad-fl');setTimeout(function(){c.classList.remove('ad-fl')},1700);
  return true;
}
function vai(id){
  try{
    if(id==='scad'){if(!mostra($('p10s'))&&!mostra($('p13pm'))&&typeof apri==='function')apri('scadenze');return}
    if(id==='oggi'){
      if(mostra($('p10p'))||mostra($('p13pm')))return;
      var cal=D.querySelector('#apOggi .gx7-cc');
      if(cal)cal.click();else if(typeof apri==='function')apri('scadenze');
      return;
    }
    if(id==='fare'){if(typeof apri==='function')apri('attivita');return}
    if(id==='lett'){if(!mostra($('p8l'))&&typeof apri==='function')apri('letture');return}
    if(id==='conti'){if(typeof apri==='function')Promise.resolve(apri('contabilita')).then(function(){mostra($('ccBox'))});return}
    if(id==='leg'){
      try{hubSel='leg'}catch(e){}
      try{localStorage.setItem('hub','leg')}catch(e){}
      if(typeof apri==='function')apri('hub');
    }
  }catch(e){}
}

/* ---------- eventi ---------- */
D.addEventListener('click',function(e){
  var t=e.target;if(!t||!t.closest)return;
  var a=t.closest('.ad-t');
  if(a){e.preventDefault();e.stopPropagation();vai(a.dataset.ad);return}
  var g=t.closest('.ad-tg');
  if(g){e.preventDefault();e.stopPropagation();var c=g.closest('.card');if(c)imposta(c,!c.classList.contains('ad-c'),true);return}
  if(t.closest('#adAll')){
    e.preventDefault();var h=$('home');if(!h)return;
    var cs=h.querySelectorAll('.card[data-adi]'),chiudi=!!h.querySelector('.card[data-adi]:not(.ad-c)');
    [].forEach.call(cs,function(x){imposta(x,chiudi,true)});
    return;
  }
  var hd=t.closest('#home .card > h3');
  if(hd&&!t.closest('a,button,input,select,textarea,summary,label,.p15-mv')){
    var c2=hd.parentNode;if(c2&&c2.dataset&&c2.dataset.adi)imposta(c2,!c2.classList.contains('ad-c'),true);
  }
},true);

/* ---------- aggancio alla pagina Oggi ---------- */
function conti(f){if(W.GCConti)W.GCConti.stato(f).then(disegnaStrip,disegnaStrip)}
W.__adConti=conti; /* plus23 si carica dopo: quando è pronto chiede di aggiornare la casella */
var busy=false,obs=null;
function passo(){
  if(busy)return;
  var h=$('home');if(!h||offline())return;
  busy=true;
  try{
    var nuova=posiziona(h);
    disegnaStrip();
    if(nuova){carica(false).then(disegnaStrip);conti(false)}
    carte(h);bottoneTutti();
  }catch(e){}
  busy=false;
  if(obs)obs.takeRecords();
}
try{
  if(typeof oggiVista==='function'){
    var _ov=oggiVista;
    oggiVista=function(){try{carica(true)}catch(e){}return _ov.apply(this,arguments)};
  }
}catch(e){}
obs=new MutationObserver(passo);
obs.observe(D.body,{childList:true,subtree:true});
D.addEventListener('visibilitychange',function(){
  if(D.visibilityState==='visible'&&$('adStrip')&&Date.now()-baseT>60000){carica(true).then(disegnaStrip);conti(true)}
});
setInterval(function(){
  if(D.visibilityState==='visible'&&$('adStrip')&&Date.now()-baseT>300000){carica(true).then(disegnaStrip);conti(true)}
},60000);
passo();
})();
