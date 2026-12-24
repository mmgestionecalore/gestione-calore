/* plus23.js — Controllo conti (Lotti 1 e 2)
   Confronta SAL e quadro economico: canone emesso, bimestri mancanti, importo atteso, progressivi, tenuta dell'extra-canone nel rinnovo.
   Legge soltanto; scrive solo se si salva un SAL dal modulo. Nessun dato in questo file. */
(function(root){
'use strict';
var N=18; /* bimestri in un triennio */
function r2(x){return Math.round((Number(x)||0)*100)/100}
function dt(s){var p=String(s||'').slice(0,10).split('-');return p.length<3?null:new Date(Date.UTC(+p[0],+p[1]-1,+p[2]))}
function iso(d){return d.toISOString().slice(0,10)}
function mesi(d,n){return new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+n,d.getUTCDate()))}
function giorni(d,n){return new Date(d.getTime()+n*864e5)}
function it(s){s=typeof s==='string'?s:iso(s);return s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4)}
function eu(n){return Number(n).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:'always'})+' €'}
function tetto(Q,l,p,v){var t=null;Q.forEach(function(q){if(q.lotto===l&&q.periodo===p&&q.voce===v)t=(t||0)+(Number(q.importo_attuale)||0)});return t}
function somma(a){return r2(a.reduce(function(s,x){return s+(Number(x.netto)||0)},0))}

/* motore: solo calcolo, nessun accesso alla pagina */
function lottoStato(l,S,Q,contr,oggi){
  var ok=S.filter(function(s){return s.lotto===l&&s.stato!=='Annullato'}),P1='Primo triennio';
  var P2=null;Q.forEach(function(q){if(q.lotto===l&&/^Rinnovo/.test(q.periodo||''))P2=q.periodo});
  var per=function(p,t){return ok.filter(function(s){return(s.periodo||P1)===p&&s.tipo===t})};
  var c1=per(P1,'Canone').filter(function(s){return s.periodo_dal}).sort(function(a,b){return String(a.periodo_dal).localeCompare(String(b.periodo_dal))});
  if(!c1.length)return null;
  var ini=dt(c1[0].periodo_dal),ini2=mesi(ini,36),og=dt(oggi),v=[],o={lotto:l,inizio:iso(ini),inizioRinnovo:iso(ini2),periodoRinnovo:P2,voci:v};
  function add(liv,k,t,d,x){var y={liv:liv,k:k,t:t,d:d||''};if(x)Object.keys(x).forEach(function(z){y[z]=x[z]});v.push(y)}
  /* 1) canone del primo triennio */
  var t1=tetto(Q,l,P1,'Canone'),f1=somma(per(P1,'Canone')),n1=per(P1,'Canone').length,df=r2(f1-(t1||0));
  o.canone1={tetto:t1,emesso:f1,sal:n1,differenza:df};
  if(t1){
    if(og>=ini2&&n1>=N){
      if(Math.abs(df)<=20)add('ok','c1','Canone primo triennio chiuso',n1+' SAL per '+eu(f1)+', in linea con il quadro'+(df?' (differenza '+eu(Math.abs(df))+')':''));
      else add('ko','c1','Canone primo triennio: '+eu(Math.abs(df))+(df<0?' in meno':' in più')+' del quadro',n1+' SAL per '+eu(f1)+' contro '+eu(t1)+' previsti. Da chiarire: conguaglio, oppure quadro da correggere.');
    }else if(og>=ini2)add('ko','c1','Canone primo triennio: '+n1+' SAL su '+N,'Emessi '+eu(f1)+' su '+eu(t1)+'.');
    else if(df>20)add('ko','c1','Canone oltre il quadro di '+eu(df),'');
  }
  /* 2) canone del rinnovo: importo atteso e bimestri mancanti */
  var t2=P2?tetto(Q,l,P2,'Canone'):null;
  if(t2){
    var att=r2(t2/N),c2=per(P2,'Canone');o.atteso=att;o.mancanti=[];
    c2.forEach(function(s){var d=r2((Number(s.netto)||0)-att);if(Math.abs(d)>1)add('ko','c2','SAL '+(s.numero==null?'':s.numero)+': canone diverso dall’atteso di '+eu(Math.abs(d)),eu(s.netto)+' contro '+eu(att)+' ('+(d<0?'in meno':'in più')+').')});
    for(var i=0;i<N;i++){
      var a=mesi(ini2,i*2),b=giorni(mesi(ini2,i*2+2),-1);if(b>=og)break;
      var mid=iso(giorni(a,30)),hit=c2.some(function(s){return s.periodo_dal&&s.periodo_al&&s.periodo_dal<=mid&&s.periodo_al>=mid});
      if(!hit)o.mancanti.push({dal:iso(a),al:iso(b)});
    }
    o.mancanti.forEach(function(m){add('wa','cm','SAL canone da registrare: '+it(m.dal)+' – '+it(m.al),'Importo atteso '+eu(att)+' (oneri compresi, IVA esclusa).',{manca:m,netto:att})});
    if(c2.length&&!o.mancanti.length&&!v.some(function(x){return x.k==='c2'}))add('ok','c2','Canone del rinnovo in regola',c2.length+' SAL, tutti da '+eu(att));
  }
  /* 3) progressivo dell'ultimo SAL contro somma dei SAL */
  var num=ok.filter(function(s){return s.numero!=null&&s.progressivo!=null}).sort(function(a,b){return a.numero-b.numero});
  if(num.length){
    var u=num[num.length-1],tot=somma(ok),dp=r2(tot-Number(u.progressivo));o.progressivo={sal:u.numero,progressivo:Number(u.progressivo),somma:tot,differenza:dp};
    if(Math.abs(dp)<=0.05)add('ok','pr','Progressivi quadrati','Il SAL '+u.numero+' riporta '+eu(u.progressivo)+', uguale alla somma dei SAL');
    else add('ko','pr','Progressivo del SAL '+u.numero+' diverso dalla somma dei SAL: '+eu(Math.abs(dp)),'Progressivo '+eu(u.progressivo)+', somma dei SAL emessi '+eu(tot)+'. '+salti(num));
  }
  /* 4) extra-canone: tiene fino alla fine del rinnovo? */
  var te=P2?tetto(Q,l,P2,'Extra-canone'):null,fe1=somma(per(P1,'Extra-canone'));
  var te1=tetto(Q,l,P1,'Extra-canone');if(te1)o.extra1={tetto:te1,emesso:fe1,residuo:r2(te1-fe1)};
  if(te&&fe1){
    var fe2=somma(per(P2,'Extra-canone')),fine=giorni(mesi(ini2,36),-1),pas=Math.max(0,(og-ini2)/864e5/30.4375);
    var vero=pas>=6&&fe2>0,rit=vero?fe2/pas:fe1/36,da=og>ini2?og:ini2;
    o.extra=prev(te,fe2,rit,da,fine,ini2);o.extra.origine=vero?'rinnovo':'primo triennio';
    var e=o.extra;
    if(e.esaurito)add('ko','ex','Extra-canone del rinnovo esaurito','Tetto '+eu(te)+', emessi '+eu(fe2)+'.');
    else if(e.anticipo>=1)add('wa','ex','Extra-canone: al ritmo del '+e.origine+' finisce verso '+mese(e.finisce)+', '+e.anticipo+(e.anticipo===1?' mese':' mesi')+' prima della scadenza','Ritmo '+eu(e.ritmo)+' al mese. Per arrivare a '+mese(e.fine)+' bisogna stare entro '+eu(e.sostenibile)+' al mese.');
    else add('ok','ex','Extra-canone: il tetto regge fino a '+mese(e.fine),'Ritmo '+eu(e.ritmo)+' al mese, sostenibile fino a '+eu(e.sostenibile)+'.');
  }
  o.allarmi=v.filter(function(x){return x.liv!=='ok'}).length;
  return o;
}
/* dal: giorno da cui decorre il consumo del residuo. Prima dei 6 mesi l'emesso reale è poco indicativo: si parte dall'inizio del rinnovo. */
function prev(te,emesso,rit,da,fine,ini2){
  var res=r2(te-emesso),d0=emesso>0?da:ini2,m=res/rit,f=giorni(d0,Math.round(m*30.4375)),mr=Math.max(.5,(fine-d0)/864e5/30.4375);
  return{tetto:te,emesso:emesso,residuo:res,ritmo:r2(rit),da:iso(d0),finisce:iso(f),fine:iso(fine),anticipo:f<fine?Math.round((fine-f)/864e5/30.4375):0,sostenibile:r2(res/mr),esaurito:res<=0};
}
var MESI=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
function mese(s){return MESI[+s.slice(5,7)-1]+' '+s.slice(0,4)}
/* dove il progressivo smette di tornare */
function salti(num){
  var out=[],i,d;
  for(i=1;i<num.length;i++){d=r2(Number(num[i].progressivo)-Number(num[i-1].progressivo)-(Number(num[i].netto)||0));if(Math.abs(d)>0.05)out.push(num[i].numero)}
  return out.length?'La sequenza non torna '+(out.length===1?'al SAL ':'ai SAL ')+out.join(', ')+'.':'';
}
function calcola(S,Q,oggi){return['LOTTO 1','LOTTO 2'].map(function(l){return lottoStato(l,S,Q,null,oggi)}).filter(Boolean)}
var API={calcola:calcola,prev:prev,mese:mese,eu:eu,it:it};
if(typeof module!=='undefined'&&module.exports){module.exports=API;return}

/* ================= pagina ================= */
var W=root,D=document;if(W.GCConti)return;W.GCConti=API;
function $(i){return D.getElementById(i)}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function og(){try{return oggi()}catch(e){return new Date().toLocaleDateString('sv')}}
var ST=null,stT=0,stP=null;
function leggi(forza){
  if(stP)return stP;if(!forza&&ST&&Date.now()-stT<60000)return Promise.resolve(ST);
  stP=Promise.all([sb.from('sal').select('*').like('lotto','LOTTO%').limit(5000),sb.from('quadro').select('*').like('lotto','LOTTO%').limit(1000)]).then(function(r){
    if(r[0].error||r[1].error)throw new Error('lettura non riuscita');ST=calcola(r[0].data||[],r[1].data||[],og());stT=Date.now();return ST
  }).finally(function(){stP=null});
  return stP;
}
API.stato=leggi;
API.allarmi=function(){if(!ST){leggi().catch(function(){});return null}return ST.reduce(function(a,x){return a+x.allarmi},0)};

var css=D.createElement('style');css.textContent=[
'.cc{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:16px;margin-top:6px}',
'#ccBox{scroll-margin-top:72px}',
'.cc-l{background:#1f130c;border:1px solid #4a2c18;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px;min-width:0}',
'.cc-t{display:flex;justify-content:space-between;align-items:center;gap:10px;font:700 24px/1.1 "Barlow Condensed",sans-serif;text-transform:uppercase;color:#fdebd3}',
'.cc-t span{font:600 13px Barlow,sans-serif;text-transform:none;padding:4px 11px;border-radius:12px;background:#4a3a12;color:#ffd985}.cc-t span.ok{background:#1f3a22;color:#a9e4ad}',
'.cc-v{display:grid;grid-template-columns:26px 1fr;gap:2px 10px;padding:10px 0;border-top:1px dashed #4a2c18;color:#fdebd3;font-size:15px;line-height:1.4}',
'.cc-v>i{grid-row:span 3;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 14px Barlow,sans-serif;font-style:normal}',
'.cc-v.ok>i{background:#1f3a22;color:#a9e4ad}.cc-v.wa>i{background:#4a3a12;color:#ffd985}.cc-v.ko>i{background:#4a1d20;color:#ff9aa6}',
'.cc-v b{font-weight:600}.cc-v small{font-size:14px;color:#dcc1a4;grid-column:2}.cc-v button{grid-column:2;justify-self:start;margin-top:6px}',
'.cc-s{border-top:1px dashed #4a2c18;padding-top:12px;color:#e8cfb2;font-size:14px;line-height:1.45}',
'.cc-s label{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-weight:600;color:#fdebd3}.cc-s input{width:100%;min-height:32px;margin:6px 0;accent-color:#ff8a1f;padding:0;background:transparent;border:0}',
'.cc-s output{display:block;min-height:42px}.cc-s output b{color:#ffc247}.cc-s output.ok b{color:#a9e4ad}',
'.cc-h{margin:0;padding:10px 12px;border-radius:10px;background:var(--bg2,#f0e5d6);color:var(--fg,#2b1d16);font-size:14px;line-height:1.4}.cc-h.ko{outline:2px solid var(--ko,#b42318)}',
'.nav-w{position:relative}#nav{scrollbar-width:none}#nav::-webkit-scrollbar{display:none}',
'@media (min-width:641px){.nav-w>button{position:absolute;top:0;bottom:1px;width:44px;border:0;border-radius:0;padding:0;font-size:24px;line-height:1;color:var(--ac,#c2410c);cursor:pointer;box-shadow:none}',
'.nav-w>.nx{right:0;background:linear-gradient(90deg,transparent,var(--card,#fff) 45%)}.nav-w>.pv{left:0;background:linear-gradient(270deg,transparent,var(--card,#fff) 45%)}}',
'@media (max-width:640px){.nav-w>button{display:none!important}.nav-w{display:contents}}.nav-w>button[hidden]{display:none!important}',
'@media print{.nav-w>button,.cc-v button,.cc-s input{display:none!important}}'
].join('\n');D.head.appendChild(css);

var SEG={ok:'✓',wa:'!',ko:'✕'};
function scheda(x,i){
  var h='<section class="cc-l"><div class="cc-t">'+E(x.lotto.replace('LOTTO','Lotto'))+'<span class="'+(x.allarmi?'':'ok')+'">'+(x.allarmi?x.allarmi+(x.allarmi===1?' punto da vedere':' punti da vedere'):'tutto torna')+'</span></div>';
  var pr={ko:0,wa:1,ok:2};
  x.voci.slice().sort(function(a,b){return pr[a.liv]-pr[b.liv]}).forEach(function(v){
    h+='<div class="cc-v '+v.liv+'"><i aria-label="'+(v.liv==='ok'?'a posto':v.liv==='wa'?'attenzione':'da chiarire')+'">'+SEG[v.liv]+'</i><b>'+E(v.t)+'</b>'+(v.d?'<small>'+E(v.d)+'</small>':'')+(v.manca?'<button type="button" class="sc-b" data-ccm="'+i+'|'+v.manca.dal+'|'+v.manca.al+'">Registra questo SAL</button>':'')+'</div>';
  });
  if(x.extra&&!x.extra.esaurito){var e=x.extra,mx=Math.max(e.ritmo,e.sostenibile)*1.6;
    h+='<div class="cc-s"><label for="ccr'+i+'">Simula l’extra-canone del rinnovo<span id="ccv'+i+'"></span></label><input type="range" id="ccr'+i+'" data-ccr="'+i+'" min="'+Math.round(e.sostenibile*.4/500)*500+'" max="'+Math.ceil(mx/500)*500+'" step="500" value="'+Math.round(e.ritmo/500)*500+'"><output id="cco'+i+'" for="ccr'+i+'"></output></div>'}
  return h+'</section>';
}
function simula(i){
  var x=ST&&ST[i],r=$('ccr'+i);if(!x||!r)return;var e=x.extra,q=+r.value,p=prev(e.tetto,e.emesso,q,dt(e.da),dt(e.fine),dt(e.da)),o=$('cco'+i);
  $('ccv'+i).textContent=eu(q).replace(',00','')+' al mese';
  o.className=p.anticipo?'':'ok';
  o.innerHTML=p.anticipo?'Il tetto di '+eu(e.tetto)+' finisce a <b>'+mese(p.finisce)+'</b>, '+p.anticipo+(p.anticipo===1?' mese':' mesi')+' prima della scadenza.':'<b>Il tetto regge</b> fino a '+mese(e.fine)+', con circa '+eu(Math.max(0,r2(e.residuo-q*((dt(e.fine)-dt(e.da))/864e5/30.4375)))).replace(/,\d\d €/,' €')+' di margine.';
}
function testo(){
  return'CONTROLLO CONTI – '+it(og())+'\nImporti netti, IVA esclusa, oneri della sicurezza compresi\n'+ST.map(function(x){return'\n'+x.lotto+'\n'+x.voci.map(function(v){return(v.liv==='ok'?'[OK] ':'[DA VEDERE] ')+v.t+(v.d?'. '+v.d:'')}).join('\n')}).join('\n');
}
function box(){
  var sc=D.querySelector('#main .sc');if(!sc||typeof corrente==='undefined'||corrente!=='contabilita')return;
  var S=[],Q=[];try{S=ctSal;Q=ctQuadro}catch(e){}
  if(!S.length)return;ST=calcola(S,Q,og());stT=Date.now();if(!ST.length)return;
  var b=$('ccBox');if(!b){b=D.createElement('div');b.id='ccBox';b.className='sc-box';var n=sc.querySelector('.sc-note');n?n.parentNode.insertBefore(b,n.nextSibling):sc.appendChild(b)}
  b.innerHTML=scH('Controllo conti')+'<p class="sc-note">SAL e quadro economico a confronto, ricalcolati a ogni apertura. L’importo atteso del canone è il canone del rinnovo diviso per 18 bimestri.</p><div class="cc">'+ST.map(scheda).join('')+'</div><div style="margin-top:14px"><button type="button" class="sc-b" id="ccCopia">Copia la verifica</button></div>';
  ST.forEach(function(_,i){simula(i)});
}
D.addEventListener('input',function(e){var i=e.target&&e.target.dataset&&e.target.dataset.ccr;if(i!=null)simula(+i)});
D.addEventListener('click',function(e){
  var t=e.target&&e.target.closest&&e.target.closest('[data-ccm],#ccCopia');if(!t)return;
  if(t.id==='ccCopia'){navigator.clipboard.writeText(testo()).then(function(){toast('Verifica copiata')},function(){toast('Copia non riuscita')});return}
  var p=t.dataset.ccm.split('|'),x=ST[+p[0]];
  modulo({periodo:x.periodoRinnovo,lotto:x.lotto,tipo:'Canone',stato:'Emesso',periodo_dal:p[1],periodo_al:p[2],anno:+p[2].slice(0,4)},'sal',contabVista);
});
/* nel modulo SAL: importo atteso accanto a quello scritto */
function aiuto(){
  var f=$('dform');if(!f||!f.elements.netto||!f.elements.lotto||!f.elements.tipo||f.dataset.cc)return;
  var h=D.createElement('p');h.className='cc-h';h.setAttribute('role','status');var nt=f.elements.netto,lab=nt.closest('label')||nt;lab.parentNode.insertBefore(h,lab.nextSibling);
  function agg(){
    var x=(ST||[]).find(function(y){return y.lotto===f.elements.lotto.value}),v=f.elements,ri=x&&v.periodo&&v.periodo.value===x.periodoRinnovo;
    if(!ri||!x.atteso||v.tipo.value!=='Canone'){h.hidden=true;return}
    h.hidden=false;var d=nt.value===''?null:r2(+nt.value-x.atteso);
    h.classList.toggle('ko',d!=null&&Math.abs(d)>1);
    h.textContent=d==null?'Canone atteso per un bimestre: '+eu(x.atteso)+'. Scrivi il netto che leggi sul SAL: lo confronto io.':Math.abs(d)<=1?'Corrisponde al canone atteso per un bimestre ('+eu(x.atteso)+').':'Attenzione: '+eu(Math.abs(d))+(d<0?' in meno':' in più')+' del canone atteso ('+eu(x.atteso)+').';
  }
  f.addEventListener('input',agg);f.addEventListener('change',agg);agg();
}
try{
  var _m=modulo;modulo=function(r,tab){var x=_m.apply(this,arguments);try{if((tab||corrente)==='sal')leggi().then(aiuto,function(){})}catch(e){}return x};
  var _c=contabDisegna;contabDisegna=function(){var x=_c.apply(this,arguments);try{box()}catch(e){console.warn('controllo conti',e)}return x};
}catch(e){}

/* barra delle sezioni: frecce al posto della barra di scorrimento */
function barra(){
  var n=$('nav');if(!n||n.parentNode.className==='nav-w')return;
  var w=D.createElement('div');w.className='nav-w';n.parentNode.insertBefore(w,n);w.appendChild(n);
  function f(c,t,l,s){var b=D.createElement('button');b.type='button';b.className=c;b.textContent=t;b.setAttribute('aria-label',l);b.hidden=true;b.onclick=function(){n.scrollBy({left:s*n.clientWidth*.7,behavior:'smooth'})};w.appendChild(b);return b}
  var p=f('pv','‹','Sezioni precedenti',-1),x=f('nx','›','Altre sezioni',1);
  function agg(){p.hidden=n.scrollLeft<8;x.hidden=n.scrollLeft+n.clientWidth>n.scrollWidth-8}
  n.addEventListener('scroll',agg,{passive:true});W.addEventListener('resize',agg);
  var ult='';new MutationObserver(function(){var a=n.querySelector('.on'),k=a?a.textContent:'';if(a&&k!==ult){ult=k;var l=a.offsetLeft-n.offsetLeft,m=(n.clientWidth-a.offsetWidth)/2;n.scrollTo({left:Math.max(0,l-m),behavior:'smooth'})}agg()}).observe(n,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  agg();
}
barra();
})(typeof window!=='undefined'?window:globalThis);
