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
function lottoStato(l,S,Q,appr,oggi){
  var tutti=S.filter(function(s){return s.lotto===l}),ok=tutti.filter(function(s){return s.stato!=='Annullato'}),P1='Primo triennio';
  var P2=null;Q.concat(ok).forEach(function(q){if(q.lotto===l&&/^Rinnovo/.test(q.periodo||''))P2=q.periodo});
  var per=function(p,t){return ok.filter(function(s){return(s.periodo||P1)===p&&s.tipo===t})};
  var c1=per(P1,'Canone').filter(function(s){return s.periodo_dal}).sort(function(a,b){return String(a.periodo_dal).localeCompare(String(b.periodo_dal))});
  if(!c1.length)return null;
  var ini=dt(c1[0].periodo_dal),ini2=mesi(ini,36),og=dt(oggi),v=[],o={lotto:l,inizio:iso(ini),inizioRinnovo:iso(ini2),periodoRinnovo:P2,voci:v};
  function add(liv,k,t,d,x){var y={liv:liv,k:k,t:t,d:d||'',conta:liv!=='ok'};if(x)Object.keys(x).forEach(function(z){y[z]=x[z]});v.push(y)}
  /* registrazioni doppie o incomplete */
  var nu={};ok.forEach(function(s){if(s.numero!=null)nu[s.numero]=(nu[s.numero]||0)+1});
  Object.keys(nu).forEach(function(n){if(nu[n]>1)add('ko','dn','SAL '+n+' registrato '+nu[n]+' volte','Stesso numero nello stesso lotto: tieni quello giusto e annulla l’altro.',{rif:n})});
  function posti(a,da){
    var m={};a.forEach(function(s){
      var i=bimestre(s,da);
      if(i==null){add('wa','dt','SAL '+sn(s)+': periodo mancante o fuori dal triennio','Senza date giuste non posso abbinarlo al suo bimestre.',{rif:sn(s)});return}
      (m[i]=m[i]||[]).push(s)});
    Object.keys(m).forEach(function(i){if(m[i].length>1)add('ko','db','Canone '+it(mesi(da,i*2))+' – '+it(giorni(mesi(da,i*2+2),-1))+' registrato '+m[i].length+' volte','SAL '+nomi(m[i].map(sn))+': stesso bimestre. Possibile doppio pagamento o doppio inserimento.',{rif:iso(mesi(da,i*2)),imp:m[i].map(sn).join('+')})});
    return m;
  }
  /* 1) canone del primo triennio */
  var t1=tetto(Q,l,P1,'Canone'),a1=per(P1,'Canone'),f1=somma(a1),df=r2(f1-(t1||0)),n1=Object.keys(posti(a1,ini)).length;
  o.canone1={tetto:t1,emesso:f1,sal:a1.length,differenza:df};
  if(!t1)add('wa','c1','Manca il canone del primo triennio nel quadro economico','');
  else if(og>=ini2&&n1>=N){
    if(Math.abs(df)<=20)add('ok','c1','Canone primo triennio chiuso',a1.length+' SAL per '+eu(f1)+', in linea con il quadro'+(df?' (differenza '+eu(Math.abs(df))+')':''));
    else add('ko','c1','Canone primo triennio: '+eu(Math.abs(df))+(df<0?' in meno':' in più')+' del quadro',a1.length+' SAL per '+eu(f1)+' contro '+eu(t1)+' previsti. Da chiarire: conguaglio, oppure quadro da correggere.',{imp:df});
  }else if(og>=ini2)add('ko','c1','Canone primo triennio: registrati '+n1+' bimestri su '+N,'Emessi '+eu(f1)+' su '+eu(t1)+'.',{imp:f1});
  else if(df>20)add('ko','c1','Canone oltre il quadro di '+eu(df),'',{imp:df});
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
      else if(seq.length===1)add('ko','c2','SAL '+sn(seq[0])+': '+eu(Math.abs(ul-t2/N))+(ul<t2/N?' in meno':' in più')+' dell’atteso',eu(ul)+' contro '+eu(t2/N)+'. Verifica il SAL oppure il quadro del rinnovo.',{rif:sn(seq[0]),imp:r2(ul-t2/N)});
      else add('ko','c2','Canone del rinnovo: così si chiude '+eu(Math.abs(chiude))+(chiude<0?' sotto':' sopra')+' il quadro','Emessi '+eu(e2)+', ultimo SAL '+eu(ul)+'.'+cm+' Verifica se c’è un atto di variazione o un SAL sbagliato.',{imp:chiude});
    }
    for(i=0;i<N;i++){
      var a=mesi(ini2,i*2),b=giorni(mesi(ini2,i*2+2),-1);if(b>=og)break;
      if(!m2[i])o.mancanti.push({dal:iso(a),al:iso(b),ritardo:Math.round((og-b)/864e5)});
    }
    o.mancanti.forEach(function(m){var r=m.ritardo>GRAZIA;add('wa','cm',(r?'SAL canone da registrare: ':'SAL canone in arrivo: ')+it(m.dal)+' – '+it(m.al),'Importo atteso '+eu(o.atteso)+' (oneri compresi, IVA esclusa).',{manca:m,conta:r,rif:m.dal,imp:o.atteso})});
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
        (ind?'La differenza è pari '+(ind.length>1?'ai SAL '+q+' insieme':'al SAL '+q)+(dp>0?': verifica in SAP se '+(ind.length>1?'sono stati annullati o esclusi':'è stato annullato o escluso')+' dal progressivo. ':', che qui '+(ind.length>1?'risultano annullati':'risulta annullato')+': verifica in SAP. '):salti(num)+' ')+'Progressivo '+eu(u.progressivo)+', somma '+eu(tot)+'.',{rif:String(u.numero),imp:dp});
    }
    ord.filter(function(s){return s.numero>u.numero}).forEach(function(s){add('wa','pv','SAL '+s.numero+': progressivo non inserito','Senza progressivo non posso verificarlo.',{rif:String(s.numero)})});
  }
  /* 4) extra-canone */
  var te1=tetto(Q,l,P1,'Extra-canone'),fe1=somma(per(P1,'Extra-canone')),te=P2?tetto(Q,l,P2,'Extra-canone'):null;
  if(te1){
    var rs=r2(te1-fe1);o.extra1={tetto:te1,emesso:fe1,residuo:rs};
    if(rs<0)add('ko','x1','Extra-canone primo triennio oltre il tetto di '+eu(-rs),'Emessi '+eu(fe1)+' su '+eu(te1)+'.',{imp:rs});
    else if(og>=ini2)add('ok','x1','Extra-canone primo triennio: restano '+eu(rs),'Solo per ordini fino al '+it(giorni(ini2,-1))+' non ancora andati a SAL.');
  }
  if(og>=ini2&&P2&&!te)add('wa','ex','Manca l’extra-canone del rinnovo nel quadro economico','');
  if(te&&fe1){
    var x2=per(P2,'Extra-canone'),ap=appr&&appr[l],e=prev(te,somma(x2),fe1/36,ini2,og,x2.length,ap?Math.max(0,r2(ap.imp-somma(x2.filter(function(s){return s.emissione&&s.emissione>ap.al})))):null);o.extra=e;if(ap){e.approvati=ap;e.vecchio=(og-dt(ap.al))/864e5>45}
    var ba=e.origine==='rinnovo'?'del rinnovo':'del primo triennio';
    var nota=e.dichiarato!=null?' Impegnati '+eu(e.impegnato)+', compresi gli ordini approvati in SAP al '+it(e.approvati.al)+'.':' Conto come già impegnati '+eu(e.impegnato)+' (stima): i SAL arrivano mesi dopo gli ordini.';
    if(e.esaurito)add('ko','ex','Extra-canone del rinnovo esaurito','Tetto '+eu(te)+', emessi '+eu(e.emesso)+'.',{imp:e.emesso});
    else if(e.ritmo>e.sostenibile*1.001)add('wa','ex','Extra-canone: al ritmo '+ba+' finisce verso '+mese(e.finisce)+', '+quanto(e.anticipo),'Ritmo '+eu(e.ritmo)+' al mese'+(e.origine==='rinnovo'?'':', e può salire con i SAL ancora in arrivo')+'. Da qui a '+mese(e.fine)+' il tetto regge spendendo al massimo '+eu(e.sostenibile)+' al mese.'+nota,{conta:false});
    else add('ok','ex','Extra-canone: il tetto regge fino a '+mese(e.fine),'Ritmo '+ba+' '+eu(e.ritmo)+' al mese, massimo sostenibile '+eu(e.sostenibile)+'.'+nota);
  }
  o.allarmi=v.filter(function(x){return x.conta}).length;
  return o;
}
function quanto(m){return m<1?'qualche settimana prima della scadenza':m+(m===1?' mese':' mesi')+' prima della scadenza'}
/* Previsione prudente. I SAL extra arrivano mesi dopo gli ordini: come già impegnato vale il maggiore tra emesso e ritmo × mesi trascorsi.
   Il ritmo del rinnovo entra solo dopo 12 mesi e 3 SAL, e solo se è più alto di quello storico. */
function prev(te,emesso,storico,ini2,og,nSal,dich){
  var da=og>ini2?og:ini2,fine=giorni(mesi(ini2,36),-1),pas=(da-ini2)/864e5/30.4375,mr=Math.max(.5,(fine-da)/864e5/30.4375);
  var rr=pas>=12&&nSal>=3?emesso/pas:0,rit=Math.max(storico,rr),imp=dich!=null?emesso+dich:Math.min(te,Math.max(emesso,rit*pas)),x=proietta(te-imp,rit,da,fine);
  return{mesi:mr,dichiarato:dich==null?null:dich,tetto:te,emesso:emesso,residuo:r2(te-emesso),impegnato:r2(imp),disponibile:r2(te-imp),ritmo:r2(rit),ritmoStorico:r2(storico),ritmoRinnovo:rr?r2(rr):null,origine:rr>storico?'rinnovo':'primo triennio',
    da:iso(da),fine:iso(fine),finisce:x.finisce,anticipo:x.anticipo,sostenibile:r2((te-imp)/mr),esaurito:emesso>=te||imp>=te&&dich!=null};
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
/* «Posso approvare?»: effetto di un ordine sul tetto. Verifica solo la spesa. */
function importi(t){
  t=String(t||'').replace(/[€\s]/g,'');if(!t)return null;var s=0,p=t.split('+');
  for(var i=0;i<p.length;i++){var x=p[i];if(!/^\d{1,3}(\.\d{3})+(,\d{1,2})?$|^\d+([.,]\d{1,2})?$/.test(x))return NaN;x=/^\d{1,3}(\.\d{3})+(,|$)/.test(x)?x.replace(/\./g,'').replace(',','.'):x.replace(',','.');s+=Number(x)}
  return s>0?r2(s):NaN;
}
function approva(o,X,primo){
  if(primo){var a=o.extra1.residuo;return{prima:a,dopo:r2(a-X)}}
  var e=o.extra;return{prima:e.disponibile,dopo:r2(e.disponibile-X),alMesePrima:e.sostenibile,alMese:r2((e.disponibile-X)/e.mesi),peso:e.sostenibile>0?X/e.sostenibile:null};
}
function calcola(S,Q,oggi,appr){return['LOTTO 1','LOTTO 2'].map(function(l){return lottoStato(l,S,Q,appr,oggi)}).filter(Boolean)}
var API={calcola:calcola,importi:importi,approva:approva,mese:mese,eu:eu,it:it};
if(typeof module!=='undefined'&&module.exports){module.exports=API;return}

/* ================= pagina ================= */
var W=root,D=document;if(W.GCConti)return;W.GCConti=API;
function $(i){return D.getElementById(i)}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function og(){try{return oggi()}catch(e){return new Date().toLocaleDateString('sv')}}
var ST=null,stT=0,stP=null,erT=0,AP={};
function leggiAp(r){AP={};((r&&r.data)||[]).forEach(function(x){try{var v=JSON.parse(x.valore);if(v&&v.imp>=0&&v.al)AP['LOTTO '+x.chiave.slice(-1)]=v}catch(e){}})}
function leggi(forza){
  if(stP)return stP;
  if(erT&&Date.now()-erT<60000&&!forza)return Promise.reject(new Error('lettura non riuscita'));
  if(!forza&&ST&&Date.now()-stT<20000)return Promise.resolve(ST);
  stP=Promise.all([sb.from('sal').select('*').like('lotto','LOTTO%').limit(5000),sb.from('quadro').select('*').like('lotto','LOTTO%').limit(1000),sb.from('impostazioni').select('chiave,valore').in('chiave',['extra_approvati_L1','extra_approvati_L2'])]).then(function(r){
    if(!r[2].error)leggiAp(r[2]);
    if(r[0].error||r[1].error)throw new Error('lettura non riuscita');ST=calcola(r[0].data||[],r[1].data||[],og(),AP);stT=Date.now();erT=0;return ST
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
'.cc-pa{font:700 21px/1.1 "Barlow Condensed",sans-serif;text-transform:uppercase;color:#fdebd3;margin-bottom:8px}.cc-pr{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}.cc-pr label{display:flex;flex-direction:column;gap:4px;font-weight:600;color:#fdebd3;flex:1 1 190px}.cc-pr label+label{flex:0 1 150px}',
'.cc-s input,.cc-s select{width:100%;box-sizing:border-box;min-height:44px;background:#140b06;color:#fdebd3;border:1px solid #6b3a1c;border-radius:10px;padding:8px 12px;font:400 16px Barlow,sans-serif}',
'.cc-s output{display:block;margin-top:10px;font-size:15px;color:#fdebd3}.cc-s output:empty{display:none}.cc-s output.ko b{color:#ff9aa6}.cc-s details{margin-top:8px}.cc-s summary{cursor:pointer;min-height:44px;display:flex;align-items:center;text-decoration:underline;text-underline-offset:3px}.cc-pr label>svg,.cc-pr label>.ic{display:none!important}',
'.cc-h{margin:0;padding:10px 12px;border-radius:10px;background:var(--bg2,#f0e5d6);color:var(--fg,#2b1d16);font-size:14px;line-height:1.4}.cc-h.ko{outline:2px solid var(--ko,#b42318)}',
'.nav-w{position:relative}#nav{scrollbar-width:none}#nav::-webkit-scrollbar{display:none}',
'@media (min-width:641px){.nav-w>button{position:absolute;top:0;bottom:1px;width:44px;border:0;border-radius:0;padding:0;font-size:24px;line-height:1;color:var(--ac,#c2410c);cursor:pointer;box-shadow:none}',
'.nav-w>.nx{right:0;background:linear-gradient(90deg,transparent,var(--card,#fff) 45%)}.nav-w>.pv{left:0;background:linear-gradient(270deg,transparent,var(--card,#fff) 45%)}}',
'@media (max-width:640px){.nav-w>button{display:none!important}.nav-w{display:contents}}.nav-w>button[hidden]{display:none!important}',
'@media print{.nav-w>button,.cc-v button}'
].join('\n');D.head.appendChild(css);

var SEG={ok:'✓',wa:'!',ko:'✕'};
function scheda(x,i){
  var h='<section class="cc-l"><div class="cc-t">'+E(x.lotto.replace('LOTTO','Lotto'))+'<span class="'+(x.allarmi?'':'ok')+'">'+(x.allarmi?x.allarmi+(x.allarmi===1?' punto da vedere':' punti da vedere'):'nessuna discordanza')+'</span></div>';
  var pr={ko:0,wa:1,ok:2};
  x.voci.slice().sort(function(a,b){return pr[a.liv]-pr[b.liv]}).forEach(function(v){
    h+='<div class="cc-v '+v.liv+'"><i aria-label="'+(v.liv==='ok'?'a posto':v.liv==='wa'?'attenzione':'da chiarire')+'">'+SEG[v.liv]+'</i><b>'+E(v.t)+'</b>'+(v.d?'<small>'+E(v.d)+'</small>':'')+(v.manca?'<button type="button" class="sc-b" data-ccm="'+i+'|'+v.manca.dal+'|'+v.manca.al+'">Registra questo SAL</button>':'')+'</div>';
  });
  if(x.extra){var e=x.extra,k=x.lotto.slice(-1),m=MEM[k]=MEM[k]||{t:'',p:false};
    h+='<div class="cc-s"><div class="cc-pa">Posso approvare?</div><div class="cc-pr"><label for="ccx'+i+'">Importo dell’ordine, oneri compresi<input id="ccx'+i+'" data-ccx="'+i+'" type="text" inputmode="text" autocomplete="off" placeholder="es. 12.500 + 4.300,50" value="'+E(m.t)+'"></label><label for="ccq'+i+'">Ordine del<select id="ccq'+i+'" data-ccx="'+i+'"><option value="r">rinnovo</option>'+(x.extra1?'<option value="p"'+(m.p?' selected':'')+'>primo triennio</option>':'')+'</select></label></div><output id="cco'+i+'" for="ccx'+i+'"></output>'+
      '<details><summary>Ordini approvati non ancora a SAL'+(e.approvati?': '+eu(e.approvati.imp)+' al '+it(e.approvati.al)+(e.vecchio?', da aggiornare':''):': non inseriti, uso una stima')+'</summary><div class="cc-pr"><label for="cca'+i+'">Totale del rinnovo, da SAP<input id="cca'+i+'" type="text" autocomplete="off" value="'+(e.approvati?Number(e.approvati.imp).toLocaleString('it-IT',{minimumFractionDigits:2,useGrouping:'always'}):'')+'"></label><button type="button" class="sc-b" data-cca="'+i+'">Salva</button></div></details></div>'}
  return h+'</section>';
}
var MEM={}; /* importi in prova: restano quando la pagina si ridisegna */
function prova(i){
  var x=ST&&ST[i],c=$('ccx'+i),q=$('ccq'+i),o=$('cco'+i);if(!x||!c)return;var pr=q.value==='p';MEM[x.lotto.slice(-1)]={t:c.value,p:pr};
  var X=importi(c.value);o.className='';
  if(X==null){o.textContent='';return}
  if(isNaN(X)){o.textContent='Importo non riconosciuto. Scrivi per esempio 12.500,50, oppure più importi separati da +.';return}
  var a=approva(x,X,pr),f=' Verifica solo il tetto di spesa, non la congruità del prezzo.';
  if(a.dopo<0){o.className='ko';o.innerHTML='<b>Non ci sta.</b> '+eu(X)+' supera di '+eu(-a.dopo)+' quanto resta '+(pr?'nel primo triennio':'nel rinnovo')+' ('+eu(a.prima)+').'+f;return}
  o.innerHTML='<b>Ci sta.</b> Dopo questo ordine restano '+eu(a.dopo)+(pr?' per il primo triennio.':'. Vale '+a.peso.toLocaleString('it-IT',{maximumFractionDigits:1})+' mesi di spesa: fino a '+mese(x.extra.fine)+' il massimo scende da '+eu(a.alMesePrima)+' a '+eu(a.alMese)+' al mese.'+(x.extra.dichiarato==null?' Il già impegnato è stimato.':''))+f;
}
async function salvaAp(i,b){
  var x=ST[i],t=$('cca'+i).value.trim(),v=/^0+([.,]0+)?$/.test(t)?0:importi(t);if(v==null||isNaN(v)){toast('Scrivi il totale, per esempio 120.000,00');return}
  b.disabled=true;var r=await sb.from('impostazioni').upsert({chiave:'extra_approvati_L'+x.lotto.slice(-1),valore:JSON.stringify({imp:v,al:og()})});b.disabled=false;
  if(r.error){toast('Non riesco a salvare: '+r.error.message);return}
  AP[x.lotto]={imp:v,al:og()};toast('Salvato');box();
}
function testo(){
  return'CONTROLLO CONTI – '+it(og())+'\nImporti netti, IVA esclusa, oneri della sicurezza compresi\n'+ST.map(function(x){return'\n'+x.lotto+'\n'+x.voci.map(function(v){return(v.liv==='ok'?'[OK] ':v.conta?'[DA VEDERE] ':'[PREVISIONE] ')+v.t+(v.d?'. '+v.d:'')}).join('\n')}).join('\n');
}
function box(){
  var sc=D.querySelector('#main .sc');if(!sc||typeof corrente==='undefined'||corrente!=='contabilita')return;
  var S=[],Q=[];try{S=ctSal;Q=ctQuadro}catch(e){}
  if(!S.length)return;ST=calcola(S,Q,og(),AP);stT=Date.now();erT=0;if(!ST.length)return;
  var b=$('ccBox');if(!b){b=D.createElement('div');b.id='ccBox';b.className='sc-box';var n=sc.querySelector('.sc-note');n?n.parentNode.insertBefore(b,n.nextSibling):sc.appendChild(b)}
  b.innerHTML=scH('Controllo conti')+'<p class="sc-note">SAL e quadro economico a confronto, ricalcolati a ogni apertura. L’importo atteso del canone è quanto resta nel quadro del rinnovo diviso per i bimestri non ancora registrati.</p><div class="cc">'+ST.map(scheda).join('')+'</div><div style="margin-top:14px"><button type="button" class="sc-b" id="ccCopia">Copia la verifica</button></div>';
  ST.forEach(function(_,i){prova(i)});
}
D.addEventListener('input',function(e){var i=e.target&&e.target.dataset&&e.target.dataset.ccx;if(i!=null)prova(+i)});
D.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-cca]');if(b)salvaAp(+b.dataset.cca,b)});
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
