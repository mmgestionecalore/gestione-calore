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

var GRAZIA=15; /* giorni dopo la fine del bimestre prima di considerare il SAL in ritardo */
function nomi(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1]}
function sn(s){return s.numero==null?'senza numero':String(s.numero)}
/* bimestre a cui appartiene un SAL: quello con più giorni in comune (i periodi possono partire dal 01/01) */
function bimestre(s,ini){
  var a=dt(s.periodo_dal),b=dt(s.periodo_al);if(!a||!b||b<a)return null;var best=-1,gi=0;
  for(var i=0;i<N;i++){var x=mesi(ini,i*2),y=giorni(mesi(ini,i*2+2),-1),g=(Math.min(b,y)-Math.max(a,x))/864e5+1;if(g>gi){gi=g;best=i}}
  return best<0?null:best;
}
/* uno o due SAL il cui netto spiega una differenza: solo se la combinazione è unica */
function indizio(a,diff){
  var t=[],i,j,v=Math.round(Math.abs(diff)*100),c=a.map(function(s){return Math.round((Number(s.netto)||0)*100)});
  for(i=0;i<a.length;i++)if(c[i]===v)t.push([a[i]]);
  if(!t.length)for(i=0;i<a.length;i++)for(j=i+1;j<a.length;j++)if(c[i]&&c[j]&&c[i]+c[j]===v)t.push([a[i],a[j]]);
  return t.length===1?t[0]:null;
}
/* motore: solo calcolo, nessun accesso alla pagina */
function lottoStato(l,S,Q,contr,oggi){
  var tutti=S.filter(function(s){return s.lotto===l}),ok=tutti.filter(function(s){return s.stato!=='Annullato'}),P1='Primo triennio';
  var P2=null;Q.concat(ok).forEach(function(q){if(q.lotto===l&&/^Rinnovo/.test(q.periodo||''))P2=q.periodo});
  var per=function(p,t){return ok.filter(function(s){return(s.periodo||P1)===p&&s.tipo===t})};
  var c1=per(P1,'Canone').filter(function(s){return s.periodo_dal}).sort(function(a,b){return String(a.periodo_dal).localeCompare(String(b.periodo_dal))});
  if(!c1.length)return null;
  var ini=dt(c1[0].periodo_dal),ini2=mesi(ini,36),og=dt(oggi),v=[],o={lotto:l,inizio:iso(ini),inizioRinnovo:iso(ini2),periodoRinnovo:P2,voci:v};
  function add(liv,k,t,d,x){var y={liv:liv,k:k,t:t,d:d||'',conta:liv!=='ok'};if(x)Object.keys(x).forEach(function(z){y[z]=x[z]});v.push(y)}
  /* registrazioni doppie o incomplete */
  var nu={};ok.forEach(function(s){if(s.numero!=null)nu[s.numero]=(nu[s.numero]||0)+1});
  Object.keys(nu).forEach(function(n){if(nu[n]>1)add('ko','dn','SAL '+n+' registrato '+nu[n]+' volte','Stesso numero nello stesso lotto: tieni quello giusto e annulla l’altro.')});
  function posti(a,da){
    var m={};a.forEach(function(s){
      var i=bimestre(s,da);
      if(i==null){add('wa','dt','SAL '+sn(s)+': periodo mancante o fuori dal triennio','Senza date giuste non posso abbinarlo al suo bimestre.');return}
      (m[i]=m[i]||[]).push(s)});
    Object.keys(m).forEach(function(i){if(m[i].length>1)add('ko','db','Canone '+it(mesi(da,i*2))+' – '+it(giorni(mesi(da,i*2+2),-1))+' registrato '+m[i].length+' volte','SAL '+nomi(m[i].map(sn))+': stesso bimestre. Possibile doppio pagamento o doppio inserimento.')});
    return m;
  }
  /* 1) canone del primo triennio */
  var t1=tetto(Q,l,P1,'Canone'),a1=per(P1,'Canone'),f1=somma(a1),df=r2(f1-(t1||0)),n1=Object.keys(posti(a1,ini)).length;
  o.canone1={tetto:t1,emesso:f1,sal:a1.length,differenza:df};
  if(!t1)add('wa','c1','Manca il canone del primo triennio nel quadro economico','');
  else if(og>=ini2&&n1>=N){
    if(Math.abs(df)<=20)add('ok','c1','Canone primo triennio chiuso',a1.length+' SAL per '+eu(f1)+', in linea con il quadro'+(df?' (differenza '+eu(Math.abs(df))+')':''));
    else add('ko','c1','Canone primo triennio: '+eu(Math.abs(df))+(df<0?' in meno':' in più')+' del quadro',a1.length+' SAL per '+eu(f1)+' contro '+eu(t1)+' previsti. Da chiarire: conguaglio, oppure quadro da correggere.');
  }else if(og>=ini2)add('ko','c1','Canone primo triennio: registrati '+n1+' bimestri su '+N,'Emessi '+eu(f1)+' su '+eu(t1)+'.');
  else if(df>20)add('ko','c1','Canone oltre il quadro di '+eu(df),'');
  /* 2) canone del rinnovo: conta il totale contro il quadro, così un cambio di consistenze non accende tutti i SAL */
  var t2=P2?tetto(Q,l,P2,'Canone'):null;o.mancanti=[];
  if(og>=ini2&&!t2)add('wa','c2','Manca il canone del rinnovo nel quadro economico','Senza quella voce non posso calcolare l’importo atteso.');
  if(t2){
    var c2=per(P2,'Canone'),m2=posti(c2,ini2),k2=Object.keys(m2).length,e2=somma(c2);
    o.canone2={tetto:t2,emesso:e2,bimestri:k2};
    o.atteso=k2<N?r2((t2-e2)/(N-k2)):null;
    var seq=Object.keys(m2).map(Number).sort(function(a,b){return a-b}).map(function(i){return m2[i][m2[i].length-1]}),cambi=[],i;
    for(i=1;i<seq.length;i++)if(Math.abs(Number(seq[i].netto)-Number(seq[i-1].netto))>1)cambi.push('dal SAL '+sn(seq[i])+' passa da '+eu(seq[i-1].netto)+' a '+eu(seq[i].netto));
    if(seq.length){
      var ul=Number(seq[seq.length-1].netto)||0,chiude=r2(e2+ul*(N-k2)-t2),cm=cambi.length?' Il canone '+cambi.join('; ')+'.':'';o.ultimoCanone=ul;
      if(Math.abs(chiude)<=20)add('ok','c2','Canone del rinnovo in regola',c2.length+' SAL per '+eu(e2)+': con lo stesso importo si chiude in linea con il quadro.'+cm);
      else if(seq.length===1)add('ko','c2','SAL '+sn(seq[0])+': '+eu(Math.abs(ul-t2/N))+(ul<t2/N?' in meno':' in più')+' dell’atteso',eu(ul)+' contro '+eu(t2/N)+'. Verifica il SAL oppure il quadro del rinnovo.');
      else add('ko','c2','Canone del rinnovo: così si chiude '+eu(Math.abs(chiude))+(chiude<0?' sotto':' sopra')+' il quadro','Emessi '+eu(e2)+', ultimo SAL '+eu(ul)+'.'+cm+' Verifica se c’è un atto di variazione o un SAL sbagliato.');
    }
    for(i=0;i<N;i++){
      var a=mesi(ini2,i*2),b=giorni(mesi(ini2,i*2+2),-1);if(b>=og)break;
      if(!m2[i])o.mancanti.push({dal:iso(a),al:iso(b),ritardo:Math.round((og-b)/864e5)});
    }
    o.mancanti.forEach(function(m){var r=m.ritardo>GRAZIA;add('wa','cm',(r?'SAL canone da registrare: ':'SAL canone in arrivo: ')+it(m.dal)+' – '+it(m.al),'Importo atteso '+eu(o.atteso)+' (oneri compresi, IVA esclusa).',{manca:m,conta:r})});
  }
  /* 3) progressivo contro somma dei SAL, fino all'ultimo SAL che ha il progressivo */
  var ord=ok.filter(function(s){return s.numero!=null}).sort(function(a,b){return a.numero-b.numero}),num=ord.filter(function(s){return s.progressivo!=null&&s.progressivo!==''});
  if(num.length){
    var u=num[num.length-1],fino=ok.filter(function(s){return s.numero==null||s.numero<=u.numero}),tot=somma(fino),dp=r2(tot-Number(u.progressivo));
    o.progressivo={sal:u.numero,progressivo:Number(u.progressivo),somma:tot,differenza:dp};
    if(Math.abs(dp)<=0.05)add('ok','pr','Progressivi quadrati','Il SAL '+u.numero+' riporta '+eu(u.progressivo)+', uguale alla somma dei SAL');
    else{
      var ind=indizio(dp>0?fino:tutti.filter(function(s){return s.stato==='Annullato'&&s.numero<=u.numero}),dp),q=ind&&nomi(ind.map(sn));
      add('ko','pr','Progressivo del SAL '+u.numero+': '+eu(Math.abs(dp))+(dp>0?' in meno':' in più')+' della somma dei SAL',
        (ind?'La differenza è pari '+(ind.length>1?'ai SAL '+q+' insieme':'al SAL '+q)+(dp>0?': verifica in SAP se '+(ind.length>1?'sono stati annullati o esclusi':'è stato annullato o escluso')+' dal progressivo. ':', che qui '+(ind.length>1?'risultano annullati':'risulta annullato')+': verifica in SAP. '):salti(num)+' ')+'Progressivo '+eu(u.progressivo)+', somma '+eu(tot)+'.');
    }
    ord.filter(function(s){return s.numero>u.numero}).forEach(function(s){add('wa','pv','SAL '+s.numero+': progressivo non inserito','Senza progressivo non posso verificarlo.')});
  }
  /* 4) extra-canone */
  var te1=tetto(Q,l,P1,'Extra-canone'),fe1=somma(per(P1,'Extra-canone')),te=P2?tetto(Q,l,P2,'Extra-canone'):null;
  if(te1){
    var rs=r2(te1-fe1);o.extra1={tetto:te1,emesso:fe1,residuo:rs};
    if(rs<0)add('ko','x1','Extra-canone primo triennio oltre il tetto di '+eu(-rs),'Emessi '+eu(fe1)+' su '+eu(te1)+'.');
    else if(og>=ini2)add('ok','x1','Extra-canone primo triennio: restano '+eu(rs),'Solo per ordini fino al '+it(giorni(ini2,-1))+' non ancora andati a SAL.');
  }
  if(og>=ini2&&P2&&!te)add('wa','ex','Manca l’extra-canone del rinnovo nel quadro economico','');
  if(te&&fe1){
    var x2=per(P2,'Extra-canone'),e=prev(te,somma(x2),fe1/36,ini2,og,x2.length);o.extra=e;
    var ba=e.origine==='rinnovo'?'del rinnovo':'del primo triennio';
    var nota=' Conto come già impegnati '+eu(e.impegnato)+': i SAL arrivano mesi dopo gli ordini.';
    if(e.esaurito)add('ko','ex','Extra-canone del rinnovo esaurito','Tetto '+eu(te)+', emessi '+eu(e.emesso)+'.');
    else if(e.ritmo>e.sostenibile*1.001)add('wa','ex','Extra-canone: al ritmo '+ba+' finisce verso '+mese(e.finisce)+', '+quanto(e.anticipo),'Ritmo '+eu(e.ritmo)+' al mese'+(e.origine==='rinnovo'?'':', e può salire con i SAL ancora in arrivo')+'. Da qui a '+mese(e.fine)+' il tetto regge spendendo al massimo '+eu(e.sostenibile)+' al mese.'+nota,{conta:false});
    else add('ok','ex','Extra-canone: il tetto regge fino a '+mese(e.fine),'Ritmo '+ba+' '+eu(e.ritmo)+' al mese, massimo sostenibile '+eu(e.sostenibile)+'.'+nota);
  }
  o.allarmi=v.filter(function(x){return x.conta}).length;
  return o;
}
function quanto(m){return m<1?'qualche settimana prima della scadenza':m+(m===1?' mese':' mesi')+' prima della scadenza'}
/* Previsione prudente. I SAL extra arrivano mesi dopo gli ordini: come già impegnato vale il maggiore tra emesso e ritmo × mesi trascorsi.
   Il ritmo del rinnovo entra solo dopo 12 mesi e 3 SAL, e solo se è più alto di quello storico. */
function prev(te,emesso,storico,ini2,og,nSal){
  var da=og>ini2?og:ini2,fine=giorni(mesi(ini2,36),-1),pas=(da-ini2)/864e5/30.4375,mr=Math.max(.5,(fine-da)/864e5/30.4375);
  var rr=pas>=12&&nSal>=3?emesso/pas:0,rit=Math.max(storico,rr),imp=Math.min(te,Math.max(emesso,rit*pas)),x=proietta(te-imp,rit,da,fine);
  return{tetto:te,emesso:emesso,residuo:r2(te-emesso),impegnato:r2(imp),disponibile:r2(te-imp),ritmo:r2(rit),ritmoStorico:r2(storico),ritmoRinnovo:rr?r2(rr):null,origine:rr>storico?'rinnovo':'primo triennio',
    da:iso(da),fine:iso(fine),finisce:x.finisce,anticipo:x.anticipo,sostenibile:r2((te-imp)/mr),esaurito:emesso>=te};
}
function proietta(res,rit,da,fine){var f=giorni(da,Math.round(res/rit*30.4375));return{finisce:iso(f),anticipo:f<fine?Math.floor((fine-f)/864e5/30.4375):0,prima:f<fine}}
var MESI=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
function mese(s){return MESI[+s.slice(5,7)-1]+' '+s.slice(0,4)}
/* dove il progressivo smette di tornare */
function salti(num){
  var out=[],i,d;
  for(i=1;i<num.length;i++){d=r2(Number(num[i].progressivo)-Number(num[i-1].progressivo)-(Number(num[i].netto)||0));if(Math.abs(d)>0.05)out.push(num[i].numero)}
  return out.length?'La sequenza non torna '+(out.length===1?'al SAL ':'ai SAL ')+out.join(', ')+'.':'';
}
function calcola(S,Q,oggi){return['LOTTO 1','LOTTO 2'].map(function(l){return lottoStato(l,S,Q,null,oggi)}).filter(Boolean)}
var API={calcola:calcola,mese:mese,eu:eu,it:it};
if(typeof module!=='undefined'&&module.exports){module.exports=API;return}

/* ================= pagina ================= */
var W=root,D=document;if(W.GCConti)return;W.GCConti=API;
function $(i){return D.getElementById(i)}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function og(){try{return oggi()}catch(e){return new Date().toLocaleDateString('sv')}}
var ST=null,stT=0,stP=null,erT=0;
function leggi(forza){
  if(stP)return stP;
  if(erT&&Date.now()-erT<60000&&!forza)return Promise.reject(new Error('lettura non riuscita'));
  if(!forza&&ST&&Date.now()-stT<20000)return Promise.resolve(ST);
  stP=Promise.all([sb.from('sal').select('*').like('lotto','LOTTO%').limit(5000),sb.from('quadro').select('*').like('lotto','LOTTO%').limit(1000)]).then(function(r){
    if(r[0].error||r[1].error)throw new Error('lettura non riuscita');ST=calcola(r[0].data||[],r[1].data||[],og());stT=Date.now();erT=0;return ST
  }).catch(function(e){erT=Date.now();throw e}).finally(function(){stP=null});
  return stP;
}
API.stato=leggi;
/* per la casella di Oggi: non avvia letture. numero = valore, null = in calcolo, false = non disponibile */
API.allarmi=function(){return erT?false:ST?ST.reduce(function(a,x){return a+x.allarmi},0):null};

var css=D.createElement('style');css.textContent=[
'.cc{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:16px;margin-top:6px}',
'#ccBox{scroll-margin-top:72px}',
'.cc-l{background:#1f130c;border:1px solid #4a2c18;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px;min-width:0}',
'.cc-t{display:flex;justify-content:space-between;align-items:center;gap:10px;font:700 24px/1.1 "Barlow Condensed",sans-serif;text-transform:uppercase;color:#fdebd3}',
'.cc-t{white-space:nowrap}.cc-t span{font:600 13px Barlow,sans-serif;text-transform:none;padding:4px 11px;border-radius:12px;background:#4a3a12;color:#ffd985}.cc-t span.ok{background:#1f3a22;color:#a9e4ad}',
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
  var h='<section class="cc-l"><div class="cc-t">'+E(x.lotto.replace('LOTTO','Lotto'))+'<span class="'+(x.allarmi?'':'ok')+'">'+(x.allarmi?x.allarmi+(x.allarmi===1?' punto da vedere':' punti da vedere'):'nessuna discordanza')+'</span></div>';
  var pr={ko:0,wa:1,ok:2};
  x.voci.slice().sort(function(a,b){return pr[a.liv]-pr[b.liv]}).forEach(function(v){
    h+='<div class="cc-v '+v.liv+'"><i aria-label="'+(v.liv==='ok'?'a posto':v.liv==='wa'?'attenzione':'da chiarire')+'">'+SEG[v.liv]+'</i><b>'+E(v.t)+'</b>'+(v.d?'<small>'+E(v.d)+'</small>':'')+(v.manca?'<button type="button" class="sc-b" data-ccm="'+i+'|'+v.manca.dal+'|'+v.manca.al+'">Registra questo SAL</button>':'')+'</div>';
  });
  if(x.extra&&!x.extra.esaurito){var e=x.extra,mx=Math.max(e.ritmo,e.sostenibile)*1.6;
    h+='<div class="cc-s"><label for="ccr'+i+'">Simula: da oggi spendo<span id="ccv'+i+'"></span></label><input type="range" id="ccr'+i+'" data-ccr="'+i+'" min="'+Math.round(e.sostenibile*.4/500)*500+'" max="'+Math.ceil(mx/500)*500+'" step="500" value="'+Math.round((SIM[x.lotto]||e.ritmo)/500)*500+'"><output id="cco'+i+'" for="ccr'+i+'"></output></div>'}
  return h+'</section>';
}
var SIM={}; /* valori scelti con il cursore: restano quando la pagina si ridisegna */
function simula(i,tocco){
  var x=ST&&ST[i],r=$('ccr'+i);if(!x||!r)return;if(tocco)SIM[x.lotto]=+r.value;
  var e=x.extra,q=SIM[x.lotto]||e.ritmo,da=dt(e.da),fine=dt(e.fine),p=proietta(e.disponibile,q,da,fine),o=$('cco'+i),tx=Math.round(q).toLocaleString('it-IT',{useGrouping:'always'})+' € al mese';
  $('ccv'+i).textContent=tx;r.setAttribute('aria-valuetext',tx);
  o.className=p.prima?'':'ok';
  o.innerHTML=p.prima?'Il tetto di '+eu(e.tetto)+' finisce verso <b>'+mese(p.finisce)+'</b>, '+quanto(p.anticipo)+'.':'<b>Il tetto regge</b> fino a '+mese(e.fine)+', con circa '+(Math.round(Math.max(0,e.disponibile-q*((fine-da)/864e5/30.4375))/100)*100).toLocaleString('it-IT',{useGrouping:'always'})+' € di margine.';
}
function testo(){
  return'CONTROLLO CONTI – '+it(og())+'\nImporti netti, IVA esclusa, oneri della sicurezza compresi\n'+ST.map(function(x){return'\n'+x.lotto+'\n'+x.voci.map(function(v){return(v.liv==='ok'?'[OK] ':v.conta?'[DA VEDERE] ':'[PREVISIONE] ')+v.t+(v.d?'. '+v.d:'')}).join('\n')}).join('\n');
}
function box(){
  var sc=D.querySelector('#main .sc');if(!sc||typeof corrente==='undefined'||corrente!=='contabilita')return;
  var S=[],Q=[];try{S=ctSal;Q=ctQuadro}catch(e){}
  if(!S.length)return;ST=calcola(S,Q,og());stT=Date.now();erT=0;if(!ST.length)return;
  var b=$('ccBox');if(!b){b=D.createElement('div');b.id='ccBox';b.className='sc-box';var n=sc.querySelector('.sc-note');n?n.parentNode.insertBefore(b,n.nextSibling):sc.appendChild(b)}
  b.innerHTML=scH('Controllo conti')+'<p class="sc-note">SAL e quadro economico a confronto, ricalcolati a ogni apertura. L’importo atteso del canone è quanto resta nel quadro del rinnovo diviso per i bimestri non ancora registrati.</p><div class="cc">'+ST.map(scheda).join('')+'</div><div style="margin-top:14px"><button type="button" class="sc-b" id="ccCopia">Copia la verifica</button></div>';
  ST.forEach(function(_,i){simula(i)});
}
D.addEventListener('input',function(e){var i=e.target&&e.target.dataset&&e.target.dataset.ccr;if(i!=null)simula(+i,true)});
D.addEventListener('click',function(e){
  var t=e.target&&e.target.closest&&e.target.closest('[data-ccm],#ccCopia');if(!t)return;
  if(t.id==='ccCopia'){navigator.clipboard.writeText(testo()).then(function(){toast('Verifica copiata')},function(){toast('Copia non riuscita')});return}
  var p=t.dataset.ccm.split('|'),x=ST[+p[0]];
  modulo({periodo:x.periodoRinnovo,lotto:x.lotto,tipo:'Canone',stato:'Emesso',periodo_dal:p[1],periodo_al:p[2],anno:+p[2].slice(0,4)},'sal',contabVista);
});
/* nel modulo SAL: un solo avviso, aggiornato da un solo ascoltatore */
var NUOVO=false;
function aiuto(){
  var f=$('dform'),v=f&&f.elements,h=f&&f.querySelector('.cc-h');
  if(!v||!v.netto||!v.lotto||!v.tipo||!v.periodo){if(h)h.remove();return}
  if(!h){h=D.createElement('p');h.className='cc-h';h.setAttribute('role','status');var lab=v.netto.closest('label')||v.netto;lab.parentNode.insertBefore(h,lab.nextSibling)}
  var x=(ST||[]).find(function(y){return y.lotto===v.lotto.value}),ri=x&&v.periodo.value===x.periodoRinnovo,t='',ko=false;
  if(ri&&v.tipo.value==='Extra-canone')t='Per ordini fino al '+it(giorni(dt(x.inizioRinnovo),-1))+' il periodo giusto è «Primo triennio»: ha un tetto separato.';
  else if(ri&&v.tipo.value==='Canone'&&NUOVO&&x.atteso){
    var d=v.netto.value===''?null:r2(+v.netto.value-x.atteso),u=x.ultimoCanone&&Math.abs(x.ultimoCanone-x.atteso)>1?' L’ultimo SAL era di '+eu(x.ultimoCanone)+'.':'';
    ko=d!=null&&Math.abs(d)>1;
    t=d==null?'Canone atteso: '+eu(x.atteso)+'.'+u+' Scrivi il netto che leggi sul SAL: lo confronto io.':!ko?'Corrisponde al canone atteso ('+eu(x.atteso)+').':'Attenzione: '+eu(Math.abs(d))+(d<0?' in meno':' in più')+' del canone atteso ('+eu(x.atteso)+').'+u;
  }
  h.hidden=!t;h.textContent=t;h.classList.toggle('ko',ko);
}
D.addEventListener('input',function(e){if(e.target&&e.target.form&&e.target.form.id==='dform')aiuto()});
D.addEventListener('change',function(e){if(e.target&&e.target.form&&e.target.form.id==='dform')aiuto()});
/* chiuso un modulo SAL o quadro, i conti vanno riletti */
var TAB='';D.addEventListener('close',function(e){if(e.target&&e.target.id==='dlg'&&(TAB==='sal'||TAB==='quadro')){stT=0;erT=0;TAB=''}},true);
try{
  var _m=modulo;modulo=function(r,tab){var x=_m.apply(this,arguments);try{TAB=tab||corrente;NUOVO=!(r&&r.id);if(TAB==='sal'){aiuto();leggi().then(aiuto,function(){})}}catch(e){}return x};
  var _c=contabDisegna;contabDisegna=function(){var x=_c.apply(this,arguments);try{box()}catch(e){console.warn('controllo conti',e)}return x};
}catch(e){}

if(W.__adConti&&$('adStrip'))W.__adConti(false);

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
