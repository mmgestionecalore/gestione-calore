/* plus24.js — Questioni aperte
   1) letture dei contatori: distingue le letture rilevate da quelle che risultano calcolate, trova quelle da ricontrollare e quelle mancanti
   2) questioni: riunisce conti e letture, prepara la richiesta, ricorda che si aspetta risposta, si accorge quando i dati la risolvono
   3) incontro: una pagina per lotto da stampare
   La memoria è una riga in «Da fare» con il riferimento nelle note. Nessun dato in questo file. */
(function(root){
'use strict';
var DAY=864e5,NOMI={L1:'Lotto 1',L2:'Lotto 2',TLR:'TLR'},ATTESA=10;
function T(s){var p=String(s||'').slice(0,10).split('-');return p.length<3?NaN:Date.UTC(+p[0],+p[1]-1,+p[2])}
function iso(t){return new Date(t).toISOString().slice(0,10)}
function piu(s,g){return iso(T(s)+g*DAY)}
function it(s){s=String(s||'').slice(0,10);return s?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'–'}
function num(v){return Number(v).toLocaleString('it-IT',{maximumFractionDigits:2,useGrouping:'always'})}
function eu(n){return Number(n).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:'always'})+' €'}
/* termine proposto: se cade di sabato, domenica, Capodanno, Epifania o Natale passa al primo giorno utile */
function feriale(s){while([0,6].indexOf(new Date(T(s)).getUTCDay())>=0||/-(01-01|01-06|12-25|12-26)$/.test(s))s=piu(s,1);return s}
function mediana(a){a=a.slice().sort(function(x,y){return x-y});var m=a.length>>1;return a.length?a.length%2?a[m]:(a[m-1]+a[m])/2:0}
function unita(a){var m=/\[(\w+)\]/.exec(a||'');return m?m[1]:''}
function pl(n,u,p){return n+' '+(n===1?u:p)}

/* ================= 1) LETTURE ================= */
/* gg(giornoISO) -> gradi giorno o null. stag(t) -> anno della stagione o null. */
function serie(rows){
  var m={},o=[];rows.forEach(function(r){
    if(!r.impianto||!r.attivita||r.lettura==null||!r.data||/^(test|prova)$/i.test(String(r.titolo||'').trim()))return;
    var k=r.lista+'|'+String(r.impianto).trim()+'|'+r.attivita;
    (m[k]=m[k]||[]).push({t:T(r.data),d:String(r.data).slice(0,10),v:Number(r.lettura),id:r.sp_id||0,n:r.note||'',c:String(r.creato||'').slice(0,10),g:r.chk==='GUASTO'});
  });
  Object.keys(m).forEach(function(k){var a=m[k].sort(function(x,y){return x.t-y.t||x.id-y.id}).filter(function(x,i,z){return !(z[i+1]&&z[i+1].t===x.t)}),p=k.split('|');o.push({k:k,l:p[0],imp:p[1],att:p[2],u:unita(p[2]),p:a})});
  return o;
}
/* Letture calcolate: due periodi diversi con lo stesso identico consumo. Per caso è praticamente impossibile:
   chiedo coincidenza entro 1 unità su almeno 1.000 (periodi vicini) o entro 0,02 con valori decimali (periodi lontani). */
function calcolate(s){
  var a=s.p,out=[],i,j;
  for(i=1;i<a.length;i++){
    var d=a[i].v-a[i-1].v;if(!(d>20))continue;
    if(a[i+1]&&a[i+1].v>a[i].v){
      var e=Math.abs(a[i+1].v-a[i].v-d),tot=d+a[i+1].v-a[i].v;
      if(e<=1.01&&(tot>=1000||e/tot<=.0002)){out.push({s:s,x:a[i],tipo:'media',prima:a[i-1],dopo:a[i+1]});continue}
    }
    if(d>100&&a[i].v%1!==0)for(j=1;j<i-1;j++){if(Math.abs(a[j].v-a[j-1].v-d)<=.02){out.push({s:s,x:a[i],tipo:'copia',prima:a[i-1],come:[a[j-1],a[j]],cons:d});break}}
  }
  return out;
}
function modello(a,gg,stag){
  var e=[],k=[];for(var i=1;i<a.length;i++){var d=(a[i].t-a[i-1].t)/DAY,dv=a[i].v-a[i-1].v,q=freddo(a[i-1].t,a[i].t,gg,stag);if(d<=0||dv<0||!q.ok)continue;if(d>=60&&q.G/d<1)e.push(dv/d);if(q.G>=300)k.push([dv,d,q.G])}
  if(k.length<2)return null;var b=mediana(e),m=mediana(k.map(function(x){return Math.max(0,(x[0]-b*x[1])/x[2])}));return m>0?{b:b,k:m}:null;
}
function freddo(a,b,gg,stag){var G=0,n=0,v=0;for(var t=a+DAY;t<=b;t+=DAY){if(stag(t)==null)continue;n++;var g=gg(iso(t));if(g==null)v++;else G+=g}return{G:G,ok:!n||v/n<=.1}}
/* Ultima lettura: solo errori grossolani. La previsione fine è stata provata sullo storico e scartata: sbagliava troppo. */
function ultima(s,gg,stag,oggi){
  var a=s.p,L=a[a.length-1],u=a[a.length-2];if(!u||T(oggi)-L.t>150*DAY||L.g||/sostitu|nuov|cambio|azzer/i.test(L.n))return null;
  function r(tipo,te){return{s:s,x:L,prima:u,tipo:tipo,testo:te}}
  if(L.v<u.v)return r('calo','più bassa della precedente ('+num(u.v)+' il '+it(u.d)+'): contatore sostituito o valore sbagliato');
  var q=freddo(u.t,L.t,gg,stag),m=q.ok&&q.G>=300?modello(a.slice(0,-1),gg,stag):null;if(!m)return null;
  var at=m.b*(L.t-u.t)/DAY+m.k*q.G,x=(L.v-u.v)/at;if(!(at>0))return null;
  if(L.v===u.v)return r('ferma','identica a quella del '+it(u.d)+', ma nel frattempo ha fatto freddo');
  if(x>4||x<.25){var c=[10,.1,100,.01].some(function(f){var y=(L.v*f-u.v)/at;return y>.5&&y<2});return r(c?'cifra':'enorme',c?'probabile virgola o cifra sbagliata (precedente '+num(u.v)+')':'consumo '+(x>4?'oltre 4 volte':'meno di un quarto di')+' quello abituale con lo stesso freddo')}
  return null;
}
function letture(rows,gg,stag,dis,oggi){
  var S=serie(rows).filter(function(s){return !(dis||{})[s.k]}),o={contatori:S.length,liste:{}};
  var y=+oggi.slice(0,4),fin=oggi.slice(5)<='02-15'?y-1:oggi.slice(5)>='12-15'?y:null;o.fineAnno=fin;
  ['L1','L2','TLR'].forEach(function(l){
    var A=S.filter(function(s){return s.l===l}),att=A.filter(function(s){return T(oggi)-s.p[s.p.length-1].t<=400*DAY}),c=[];
    A.forEach(function(s){c=c.concat(calcolate(s))});
    o.liste[l]={contatori:A.length,attivi:att.length,letture:A.reduce(function(n,s){return n+s.p.length},0),calcolate:c.sort(function(a,b){return b.x.t-a.x.t||a.s.imp.localeCompare(b.s.imp,'it')}),
      ricontrollare:att.map(function(s){return ultima(s,gg,stag,oggi)}).filter(Boolean),
      mancanti:fin==null?[]:att.filter(function(s){return s.p[s.p.length-1].d<fin+'-12-15'}).map(function(s){return{s:s,ult:s.p[s.p.length-1]}})};
  });
  return o;
}

/* ================= 2) QUESTIONI ================= */
function questioni(conti,lett,oggi){
  var Q=[];
  (conti||[]).forEach(function(x){var l=x.lotto.replace('LOTTO ','L');x.voci.forEach(function(v){if(!v.conta)return;
    Q.push({rif:'conti:'+l+':'+v.k+(v.rif?':'+v.rif:''),imp:String(v.imp==null?'':v.imp),l:l,t:v.t,d:v.d,liv:v.liv==='ko'?0:1,val:Math.abs(v.imp)||0,vai:'conti',int:true,reg:v.k==='cm',chiedi:v.d.replace(/^Da chiarire: /,'')})})});
  if(lett)Object.keys(lett.liste).forEach(function(l){var x=lett.liste[l],n=x.calcolate.length;
    if(n){var e=x.calcolate[0],mesi={};x.calcolate.forEach(function(c){var k=c.x.d.slice(5,7)+'/'+c.x.d.slice(0,4);mesi[k]=(mesi[k]||0)+1});
      var ms=Object.keys(mesi).sort(function(a,b){return mesi[b]-mesi[a]}).slice(0,4).map(function(k){return k+': '+mesi[k]}).join(', ');
      Q.push({rif:'lett:'+l+':calc',imp:String(n),l:l,t:pl(n,'lettura sembra calcolata','letture sembrano calcolate')+', non rilevate',d:'Lo stesso identico consumo si ripete in periodi diversi. Mesi più colpiti: '+ms+'.',liv:0,val:0,vai:'lett',m:'Letture da confermare ('+n+')',righe:x.calcolate.map(rigaCalc),
        chiedi:'Dalla verifica delle letture inserite, '+pl(n,'lettura risulta','letture risultano')+' con un consumo identico a quello di un altro periodo dello stesso contatore, come se il valore fosse stato calcolato. Chiediamo di confermare per ciascuna se è stata rilevata sul contatore o calcolata, e di trasmettere le letture effettive disponibili. Elenco in fondo.'})}
    if(x.ricontrollare.length)Q.push({rif:'lett:'+l+':ric',imp:String(x.ricontrollare.reduce(function(a,r){return(a*31+Math.round(r.x.v)+r.x.t/DAY)%1e9},7)),l:l,t:pl(x.ricontrollare.length,'lettura da ricontrollare','letture da ricontrollare'),d:x.ricontrollare.slice(0,3).map(function(r){return r.s.imp+': '+r.testo}).join('. ')+'.',liv:1,val:0,vai:'lett',righe:x.ricontrollare.map(function(r){return r.s.imp+' ('+r.s.u+'), '+it(r.x.d)+': '+num(r.x.v)+', '+r.testo}),m:'Letture da ricontrollare ('+x.ricontrollare.length+')',chiedi:'I valori elencati in fondo non sono coerenti con le letture precedenti. Per ciascuno chiediamo di indicare se il contatore è stato sostituito, con data e lettura finale del vecchio contatore, oppure di ripetere la lettura e correggere il valore errato.'});
    if(x.mancanti.length&&oggi>lett.fineAnno+'-12-31')Q.push({rif:'lett:'+l+':man:'+lett.fineAnno,imp:'',l:l,t:'Letture di fine anno: '+(x.mancanti.length===1?'manca 1 contatore':'mancano '+x.mancanti.length+' contatori')+' su '+x.attivi,d:'Contatori letti nell’ultimo anno, senza una lettura dal 15/12/'+lett.fineAnno+'.',liv:1,val:0,vai:'lett',avviso:'Prima di sollecitare aggiorna le letture dalla lista SharePoint: qualcuna può essere già arrivata.',righe:x.mancanti.map(function(m){return m.s.imp+' ('+m.s.u+'), ultima lettura '+it(m.ult.d)}),chiedi:'Non risultano ancora pervenute le letture di fine anno dei contatori elencati in fondo. Chiediamo di trasmetterle.'});
  });
  return Q;
}
function rigaCalc(c){return c.s.imp+' ('+c.s.u+'), '+it(c.x.d)+': '+num(c.x.v)+(c.tipo==='media'?', media esatta tra '+num(c.prima.v)+' del '+it(c.prima.d)+' e '+num(c.dopo.v)+' del '+it(c.dopo.d):', consumo '+num(c.cons)+' identico a quello dal '+it(c.come[0].d)+' al '+it(c.come[1].d))+(c.x.c?', inserita il '+it(c.x.c):'')}
/* stati: legge le attività con «rif.» nelle note. ok = fonti lette senza errori: senza conferma non dico mai «risolta» */
function stati(Q,att,oggi,ok){
  var m={},out=[];
  (att||[]).forEach(function(a){var r=/rif\. (\S+) #(\S*)/.exec(a.note||'');if(!r)return;a._rif=r[1];a._imp=r[2];var p=m[a._rif];if(!p||p.stato==='Fatto'&&a.stato!=='Fatto'||(p.stato==='Fatto')===(a.stato==='Fatto')&&String(a.aggiornato_il||'')>String(p.aggiornato_il||''))m[a._rif]=a});
  Q.forEach(function(q){var a=m[q.rif],x=Object.assign({},q,{att:a||null});
    if(!a)x.st='chiedere';
    else if(a.stato==='Fatto'){if(a._imp===q.imp)return;x.st='riaperta'}
    else x.st=a.scadenza&&a.scadenza<oggi?'sollecitare':'attesa';
    out.push(x)});
  Object.keys(m).forEach(function(k){var a=m[k];if(a.stato==='Fatto'||Q.some(function(q){return q.rif===k}))return;
    var f=k.split(':');if(!ok[f[0]])return;out.push({rif:k,imp:a._imp,l:f[1],t:String(a.titolo||'').replace(/^In attesa: /,''),d:'I dati ora tornano: la questione risulta risolta.',liv:2,val:0,st:'risolta',att:a,vai:f[0]==='lett'?'lett':'conti'})});
  var o={riaperta:0,chiedere:0,sollecitare:1,risolta:2,attesa:3};
  return out.sort(function(a,b){return o[a.st]-o[b.st]||a.liv-b.liv||b.val-a.val||a.rif.localeCompare(b.rif)});
}
function messaggio(L,Q,oggi,entro){
  var n=NOMI[L]||L,righe='',i=0,t='Oggetto: '+n+(Q[0]&&Q[0].int?' – verifica contabile':' – richiesta di riscontro')+'\n\nBuongiorno,\ndalla verifica dei dati al '+it(oggi)+(Q.length===1?' risulta il punto seguente.':' risultano i punti seguenti.')+'\n';
  Q.forEach(function(q){i++;t+='\n'+i+'. '+(q.m||q.t)+'.\n'+(q.chiedi?q.chiedi+'\n':'');if(q.righe&&q.righe.length)righe+='\nElenco punto '+i+' ('+q.righe.length+')\n'+q.righe.map(function(r){return'- '+r}).join('\n')+'\n'});
  return t+'\nChiediamo un riscontro entro il '+it(entro)+'.\n\nCordiali saluti\n'+righe;
}
var API={letture:letture,questioni:questioni,stati:stati,messaggio:messaggio,rigaCalc:rigaCalc,serie:serie};
if(typeof module!=='undefined'&&module.exports){module.exports=API;return}

/* ================= pagina ================= */
var W=root,D=document;if(W.GCQ)return;W.GCQ=API;
function $(i){return D.getElementById(i)}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function og(){return oggi()}
async function tutte(t,sel){var o=[],i=0;for(;;){var r=await sb.from(t).select(sel).order('id').range(i,i+999);if(r.error)throw r.error;o=o.concat(r.data||[]);if(!r.data||r.data.length<1000)return o;i+=1000}}
var LE=null,leT=0,leP=null;
API.leggiLetture=function(forza){
  if(leP)return leP;if(!forza&&LE&&Date.now()-leT<600000)return Promise.resolve(LE);
  leP=Promise.all([tutte('letture','id,lista,sp_id,impianto,attivita,lettura,data,chk,note,titolo,creato'),LCORE.caricaGG(),sb.from('contatori_dismessi').select('chiave')]).then(function(r){
    var dis={};((r[2]&&r[2].data)||[]).forEach(function(x){dis[x.chiave]=1});LE=letture(r[0],function(g){return r[1][g]==null?null:r[1][g]},LCORE.chiaveStag,dis,og());leT=Date.now();return LE}).finally(function(){leP=null});
  return leP;
};
var ST=null,CARICO=false,FONTI={};
async function carica(forza){
  if(CARICO)return;CARICO=true;
  try{
    var r=await Promise.all([GCConti.stato(forza).then(function(x){return x},function(){return null}),API.leggiLetture(false).then(function(x){return x},function(){return null}),sb.from('attivita').select('*').like('note','%rif. %').limit(1000)]);
    if(r[2].error)throw r[2].error;FONTI={conti:!!r[0],lett:!!r[1]};
    ST=stati(questioni(r[0],r[1],og()),r[2].data||[],og(),FONTI);ST.err=false;
  }catch(e){ST=ST||[];ST.err=true}
  CARICO=false;disegna();
}
API.aperte=function(){return ST?ST.filter(function(q){return q.st!=='attesa'}).length:null};
API.elenco=function(){return carica(true).then(function(){return(ST||[]).map(function(q){return{lotto:NOMI[q.l],titolo:q.t,dettaglio:q.d,stato:ETI[q.st],in_attesa_fino_al:q.att&&q.st!=='riaperta'?q.att.scadenza:null}})})};
var ETI={chiedere:'da chiedere',riaperta:'riaperta',sollecitare:'da sollecitare',attesa:'in attesa',risolta:'risolta dai dati'};

var css=D.createElement('style');css.textContent=[
'.qs{margin:0 0 1rem;color:#fdebd3}.qs h3{display:flex;align-items:center;gap:10px;margin:0 0 .5rem;flex-wrap:wrap}.qs h3 small{font:500 13px Barlow,sans-serif;text-transform:none;letter-spacing:0;color:#dcc1a4;margin-left:auto}',
'.qs-l{background:#26160d;border:1px solid #4a2c18;border-radius:16px;overflow:hidden}',
'.qs-r{display:grid;grid-template-columns:92px 1fr auto;gap:4px 14px;padding:14px 16px;border-top:1px solid #3b2415;align-items:start}.qs-r:first-child{border-top:0}',
'.qs-s{font:600 13px/1.3 Barlow,sans-serif;padding-top:2px;color:#ffb35c}.qs-s b{display:block;font:700 19px/1.1 "Barlow Condensed",sans-serif;text-transform:uppercase;color:#fdebd3}',
'.qs-r.sollecitare .qs-s,.qs-r.riaperta .qs-s{color:#ff9aa6}.qs-r.attesa .qs-s{color:#9fdcf5}.qs-r.risolta .qs-s{color:#a9e4ad}',
'.qs-t b{font-weight:600;font-size:16px;line-height:1.35}.qs-t p{margin:3px 0 0;font-size:14px;line-height:1.4;color:#dcc1a4;max-width:75ch}',
'.qs-b{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}.qs button,.qsd button{min-height:44px;padding:0 16px;border-radius:12px;border:2px solid #6b3a1c;background:transparent;color:#fdebd3;font:600 15px Barlow,sans-serif;cursor:pointer;box-shadow:none}.qs button.p,.qsd button.p{background:#ff8a1f;border-color:#ff8a1f;color:#1b110b}',
'.qs button:focus-visible,.qsd :focus-visible{outline:3px solid #ffc247;outline-offset:2px}',
'.qs-i{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px;font-size:14px;color:#dcc1a4}.qs-v{padding:16px;font-size:15px}',
'dialog.qsd[open]{display:block!important}dialog.qsd{width:min(760px,calc(100vw - 24px));max-height:calc(100dvh - 24px);border:1px solid #6b3a1c;border-radius:18px;background:#1f130c;color:#fdebd3;padding:0;overflow:auto}dialog.qsd::backdrop{background:rgba(10,4,0,.7)}',
'.qsd-c{padding:20px;display:flex;flex-direction:column;gap:14px;font:400 15px/1.5 Barlow,sans-serif}.qsd h2{margin:0;font:700 28px/1.1 "Barlow Condensed",sans-serif;text-transform:uppercase}.qsd h4{margin:6px 0 2px;font:700 19px/1.2 "Barlow Condensed",sans-serif;text-transform:uppercase;color:#ffb35c}',
'.qsd textarea,.qsd input{width:100%;box-sizing:border-box;background:#140b06;color:#fdebd3;border:1px solid #6b3a1c;border-radius:10px;padding:10px 12px;font:400 16px/1.45 Barlow,sans-serif}.qsd textarea{min-height:260px}.qsd input[type=date]{width:auto;min-height:44px;color-scheme:dark}',
'.qsd .av{background:#4a3a12;color:#ffd985;border-radius:10px;padding:10px 12px}.qsd ul,.qsd ol{margin:0;padding-left:20px}.qsd li{margin:5px 0}.qsd .az{display:flex;gap:10px;flex-wrap:wrap}.qsd label{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-weight:600}.qsd .rv{height:30px;border-bottom:1px solid #6b3a1c}',
'.ql{margin:.8rem 0 1.2rem;background:#26160d;border:1px solid #4a2c18;border-radius:16px;padding:16px 18px;color:#fdebd3}.ql h3{margin:0 0 4px;font:700 26px/1.1 "Barlow Condensed",sans-serif;text-transform:uppercase}.ql p{margin:4px 0;color:#dcc1a4;font-size:15px;max-width:80ch}.ql details{border-top:1px solid #3b2415;margin-top:10px;padding-top:4px}.ql summary{cursor:pointer;min-height:44px;display:flex;align-items:center;gap:10px;font-weight:600}.ql summary b{color:#ffc247;font:700 22px "Barlow Condensed",sans-serif}.ql ul{margin:0 0 6px;padding-left:20px;max-height:340px;overflow:auto;font-size:14px;line-height:1.5}',
'@media (max-width:700px){.qs-r{grid-template-columns:1fr}.qs-s{display:flex;gap:10px;align-items:baseline}.qs-b{justify-content:flex-start;margin-top:6px}.qs h3 small{margin-left:0;width:100%}}',
'@media print{body.qp>*:not(dialog){display:none!important}body.qp dialog.qsd{position:static;width:100%!important;max-width:none!important;margin:0;max-height:none;border:0;background:#fff;color:#000;overflow:visible}body.qp .qsd *{color:#000!important;background:#fff!important}body.qp .qsd .az{display:none!important}}'
].join('\n');D.head.appendChild(css);

var MAX=5,tutteR=false;
function riga(q,i){
  var a=q.att,g=a&&a.scadenza,b='';
  if(q.st==='risolta')b='<button class="p" data-q="chiudi" data-i="'+i+'">Chiudi</button>';
  else b=(q.reg||q.st==='attesa'?'':'<button class="p" data-q="prep" data-i="'+i+'">'+(q.st==='sollecitare'?'Prepara sollecito':q.int?'Chiedi verifica':'Prepara richiesta')+'</button>')+'<button data-q="chiar" data-i="'+i+'">Chiarita</button><button data-q="apri" data-i="'+i+'">'+(q.reg?'Registra':'Apri')+'</button>';
  return'<div class="qs-r '+q.st+'"><div class="qs-s"><b>'+E(NOMI[q.l]||q.l)+'</b>'+(q.st==='chiedere'&&q.reg?'da registrare':q.st==='chiedere'&&q.int?'da chiarire':ETI[q.st])+(q.st==='attesa'&&g?' fino al '+it(g):q.st==='sollecitare'?' dal '+it(g):'')+'</div><div class="qs-t"><b>'+E(q.t)+'</b>'+(q.d?'<p>'+E(q.d)+'</p>':'')+'</div><div class="qs-b">'+b+'</div></div>';
}
function disegna(){
  var b=$('qsBox');if(!b)return;var h='<h3 class="ch">'+(typeof ico==='function'?ico('attivita'):'')+'Questioni aperte';
  if(!ST){b.innerHTML=h+'</h3><div class="qs-l"><div class="qs-v">Controllo conti e letture…</div></div>';return}
  var n=ST.filter(function(q){return q.st!=='attesa'}).length,w=ST.length-n;
  h+='<small>'+(n?n+' da gestire':'niente da gestire')+(w?' · '+w+' in attesa di risposta':'')+'</small></h3><div class="qs-l">';
  if(ST.err)h+='<div class="qs-v">Non riesco a leggere i dati. <button data-q="ric">Riprova</button></div>';
  else{
    var v=tutteR?ST:ST.slice(0,MAX);h+=v.map(function(q){return riga(q,ST.indexOf(q))}).join('');
    if(!ST.length)h+='<div class="qs-v">Nessuna questione aperta.</div>';
    if(!FONTI.conti||!FONTI.lett)h+='<div class="qs-v">Controllo incompleto: '+(!FONTI.conti?'conti':'')+(!FONTI.conti&&!FONTI.lett?' e ':'')+(!FONTI.lett?'letture':'')+' non disponibili adesso. <button data-q="ric">Riprova</button></div>';
  }
  h+='</div><div class="qs-i">'+(ST.length>MAX?'<button data-q="tutte">'+(tutteR?'Mostra meno':'Mostra tutte ('+ST.length+')')+'</button>':'')+'Prepara incontro: '+['L1','L2','TLR'].map(function(l){return'<button data-q="inc" data-l="'+l+'">'+NOMI[l]+'</button>'}).join('')+'<button data-q="appr">Posso approvare un ordine?</button></div>';
  b.innerHTML=h;
}
/* ---------- finestre ---------- */
function finestra(h){var d=$('qdlg');if(!d){d=D.createElement('dialog');d.id='qdlg';d.className='qsd';D.body.appendChild(d)}d.innerHTML='<div class="qsd-c">'+h+'</div>';if(!d.open)d.showModal();d.scrollTop=0;var t=d.querySelector('h2');if(t){t.tabIndex=-1;t.style.outline='none';t.focus()}return d}
function chiudi(){var d=$('qdlg');if(d&&d.open)d.close()}
async function copia(t){try{await navigator.clipboard.writeText(t);return true}catch(e){return false}}
function note(q,extra){return(extra?extra+'\n':'')+(q.d||'')+'\nrif. '+q.rif+' #'+q.imp}
/* una sola riga per riferimento: rileggo prima di scrivere, così due persone o due tocchi non creano doppioni */
var SCR=false;
async function salva(L,campi){
  if(SCR)return false;SCR=true;
  try{for(var i=0;i<L.length;i++){var q=L[i],r=await sb.from('attivita').select('id,note,stato').like('note','%rif. '+q.rif+' #%').limit(20);if(r.error)throw r.error;
    var gia=(r.data||[]).filter(function(a){var m=/rif\. (\S+) #/.exec(a.note||'');return m&&m[1]===q.rif}).sort(function(a,b){return(a.stato==='Fatto')-(b.stato==='Fatto')})[0],o=campi(q);
    var w=gia?await sb.from('attivita').update(o).eq('id',gia.id):await sb.from('attivita').insert(o);if(w.error)throw w.error}
    return true}catch(e){toast('Non riesco a salvare: '+(e.message||'riprova'));return false}finally{SCR=false}
}
function attesa(entro){return function(q){return{titolo:'In attesa: '+(NOMI[q.l]||q.l)+' – '+q.t,priorita:'Media',stato:'In attesa',scadenza:entro,note:note(q,'Richiesta del '+it(og())+'.')}}}
function preparaRichiesta(L,Q){
  var entro=feriale(piu(og(),ATTESA)),av=Q.map(function(q){return q.avviso}).filter(Boolean)[0];
  var d=finestra('<h2>'+(Q[0].int?'Verifica interna · ':'Richiesta all’appaltatore · ')+E(NOMI[L]||L)+'</h2>'+(av?'<div class="av">'+E(av)+'</div>':'')+'<label>Risposta entro <input type="date" id="qdE" value="'+entro+'" min="'+og()+'"></label><textarea id="qdT" aria-label="Testo della richiesta"></textarea><div class="az"><button class="p" id="qdS">Copia e segna in attesa</button><button id="qdC">Copia soltanto</button><button id="qdX">Chiudi</button></div>');
  var t=$('qdT'),e=$('qdE'),mod=false;t.value=messaggio(L,Q,og(),entro);t.oninput=function(){mod=true};
  e.onchange=function(){if(!e.value)return;if(!mod)t.value=messaggio(L,Q,og(),e.value);else t.value=t.value.replace(/riscontro entro il \d\d\/\d\d\/\d{4}/,'riscontro entro il '+it(e.value))};
  $('qdX').onclick=chiudi;$('qdC').onclick=async function(){toast(await copia(t.value)?'Testo copiato':'Copia non riuscita: seleziona il testo a mano')};
  $('qdS').onclick=async function(){this.disabled=true;var c=await copia(t.value),ok=await salva(Q,attesa(e.value||entro));this.disabled=false;if(ok){chiudi();toast((c?'Testo copiato. ':'Copia non riuscita. ')+'Segnata in attesa fino al '+it(e.value||entro));carica(true)}};
}
function chiarisci(q){
  finestra('<h2>Segna come chiarita</h2><p style="margin:0">'+E(NOMI[q.l]+': '+q.t)+'</p><label style="display:block">Motivo<input id="qdM" placeholder="es. conguaglio concordato con il RUP" autocomplete="off"></label><p style="margin:0;color:#dcc1a4">Non ricompare finché il dato resta uguale. Se cambia, torna in elenco.</p><div class="az"><button class="p" id="qdS">Segna chiarita</button><button id="qdX">Annulla</button></div>');
  var m=$('qdM');m.focus();$('qdX').onclick=chiudi;
  $('qdS').onclick=async function(){if(!m.value.trim()){m.focus();toast('Scrivi il motivo: servirà a entrambi');return}this.disabled=true;var ok=await salva([q],function(x){return{titolo:'Chiarita: '+(NOMI[x.l]||x.l)+' – '+x.t,stato:'Fatto',note:note(x,'Chiarita il '+it(og())+': '+m.value.trim())}});this.disabled=false;if(ok){chiudi();toast('Segnata come chiarita');carica(true)}};
}
/* ---------- incontro ---------- */
async function incontro(l){
  finestra('<h2>Incontro · '+NOMI[l]+'</h2><p>Preparo la pagina…</p>');
  if(!ST||ST.err)await carica(true);
  var A=(ST||[]).filter(function(q){return q.l===l}),da=A.filter(function(q){return q.st==='chiedere'||q.st==='riaperta'||q.st==='sollecitare'}),ch=da.filter(function(q){return !q.int}),mm=da.filter(function(q){return q.int}),wa=A.filter(function(q){return q.st==='attesa'}),re=l==='L1'?/lotto 1(?!\d)|lotti 1 e 2|innova/i:l==='L2'?/lotto 2(?!\d)|lotti 1 e 2|renovit/i:/\bTLR\b|A2A|teleriscald/i,sc=[],es=false;
  try{var r=await Promise.all([sb.from('scadenze').select('titolo,data,note').eq('fatto',false).lte('data',piu(og(),60)).order('data'),sb.from('attivita').select('titolo,scadenza,note').in('stato',['Da fare','In corso']).lte('scadenza',piu(og(),60)).order('scadenza')]);
    if(r[0].error||r[1].error)throw 1;var vis={};sc=r[0].data.map(function(x){return{d:x.data,t:x.titolo,n:x.note}}).concat(r[1].data.map(function(x){return{d:x.scadenza,t:x.titolo,n:x.note}})).filter(function(x){var k=x.d+x.t;if(!x.d||vis[k]||!re.test(x.t+' '+(x.n||''))||/rif\. \S+ #/.test(x.n||''))return false;vis[k]=1;return true}).sort(function(a,b){return a.d<b.d?-1:1})}catch(e){es=true}
  var c=null;try{c=(await GCConti.stato()).find(function(x){return x.lotto.replace('LOTTO ','L')===l})}catch(e){}
  var le=LE&&LE.liste[l],n=[];
  if(c){if(c.canone2)n.push('Canone del rinnovo: emessi '+eu(c.canone2.emesso)+' su '+eu(c.canone2.tetto)+' ('+pl(c.canone2.bimestri,'bimestre','bimestri')+' su 18)');if(c.atteso)n.push('Canone atteso per il prossimo bimestre: '+eu(c.atteso));if(c.extra1)n.push('Extra-canone primo triennio: residuo '+eu(c.extra1.residuo));if(c.extra)n.push('Extra-canone rinnovo: emessi '+eu(c.extra.emesso)+' su '+eu(c.extra.tetto)+', massimo '+eu(c.extra.sostenibile)+' al mese da oggi alla scadenza')}
  else n.push(l==='TLR'?'Controllo conti non previsto per il TLR.':'Conti non disponibili adesso.');
  if(le)n.push('Contatori: '+le.contatori+', con '+num(le.letture)+' letture'+(le.calcolate.length?', di cui '+le.calcolate.length+' sembrano calcolate':'')+(LE.fineAnno!=null&&le.mancanti.length?'. Letture di fine anno ancora da ricevere: '+le.mancanti.length:''));else n.push('Letture non disponibili adesso.');
  var ul=function(a,v){return a.length?'<ul>'+a.map(function(x){return'<li>'+x+'</li>'}).join('')+'</ul>':'<p style="margin:0">'+v+'</p>'};
  finestra('<h2>Incontro · '+NOMI[l]+'</h2><p style="margin:0">Situazione al '+it(og())+'. Importi netti, IVA esclusa.</p><div class="az">'+(ch.length?'<button class="p" id="qdR">Prepara la richiesta ('+ch.length+')</button>':'')+'<button id="qdP">Stampa o PDF</button><button id="qdX">Chiudi</button></div>'+
    '<h4>Da chiedere all’appaltatore</h4>'+ul(ch.map(function(q){return'<b>'+E(q.t)+'</b>'+(q.st==='sollecitare'?' (già chiesto, risposta attesa entro il '+it(q.att.scadenza)+')':'')+'<br>'+E(q.d)}),'Niente da chiedere.')+
    (l==='TLR'?'':'<h4>Da chiarire in MM</h4>'+ul(mm.map(function(q){return'<b>'+E(q.t)+'</b><br>'+E(q.d)}),'Niente da chiarire.'))+'<h4>In attesa di risposta</h4>'+ul(wa.map(function(q){return E(q.t)+' (entro il '+it(q.att.scadenza)+')'}),'Niente in attesa.')+
    '<h4>Numeri</h4>'+ul(n.map(E),'')+'<h4>Scadenze entro 60 giorni</h4>'+(es?'<p>Non riesco a leggere le scadenze.</p>':ul(sc.slice(0,15).map(function(x){return it(x.d)+' · '+E(x.t)}),'Nessuna.'))+
    '<h4>Accordi presi</h4><div class="rv"></div><div class="rv"></div><div class="rv"></div>');
  $('qdX').onclick=chiudi;var R=$('qdR');if(R)R.onclick=function(){preparaRichiesta(l,ch)};
  $('qdP').onclick=function(){D.body.classList.add('qp');var f=function(){D.body.classList.remove('qp');W.removeEventListener('afterprint',f)};W.addEventListener('afterprint',f);W.print()};
}
D.addEventListener('click',async function(e){
  var t=e.target&&e.target.closest&&e.target.closest('[data-q]');if(!t)return;e.preventDefault();var q=ST&&ST[+t.dataset.i],k=t.dataset.q;
  if(k==='tutte'){tutteR=!tutteR;disegna()}
  else if(k==='ric')carica(true);
  else if(k==='appr'){await apri('contabilita');setTimeout(function(){var b=$('ccx0');if(b){b.scrollIntoView({block:'center'});b.focus()}},400)}
  else if(k==='inc')incontro(t.dataset.l);
  else if(k==='prep')preparaRichiesta(q.l,[q]);
  else if(k==='chiar')chiarisci(q);
  else if(k==='chiudi'){t.disabled=true;if(await salva([q],function(x){return{stato:'Fatto',note:String(x.att.note||'')+'\nRisolta dai dati il '+it(og())+'.'}})){toast('Questione chiusa');carica(true)}else t.disabled=false}
  else if(k==='apri'){if(q.vai==='lett'){await apri('letture')}else{await apri('contabilita');setTimeout(function(){var b=$('ccBox');if(b)b.scrollIntoView()},300)}}
});
/* ---------- riquadro in Letture ---------- */
async function boxLetture(){
  var m=$('main');if(!m||corrente!=='letture')return;var b=$('qlBox');if(b)return;b=D.createElement('section');b.id='qlBox';b.className='ql';b.innerHTML='<h3>Letture vere o calcolate</h3><p>Controllo le letture…</p>';
  var h=m.querySelector('.ho')||m.firstElementChild;h?h.parentNode.insertBefore(b,h.nextSibling):m.appendChild(b);
  var L;try{L=await API.leggiLetture(true)}catch(e){b.innerHTML='<h3>Letture vere o calcolate</h3><p>Non riesco a leggere le letture. Riapri la sezione per riprovare.</p>';return}
  if(!b.isConnected)return;
  var x='<h3>Letture vere o calcolate</h3><p>Un contatore vero quasi mai segna lo stesso identico consumo in due periodi diversi. Quando succede, il valore sembra calcolato e non letto: va chiesto a chi l’ha inserito.</p>';
  function blocco(l,n,t,r){return r.length?'<details><summary><b>'+n+'</b>'+NOMI[l]+': '+t+'</summary><ul>'+r.map(function(y){return'<li>'+E(y)+'</li>'}).join('')+'</ul></details>':''}
  ['L1','L2','TLR'].forEach(function(l){var o=L.liste[l],n=o.calcolate.length;
    x+=n?blocco(l,n,(n===1?'lettura sembra calcolata':'letture sembrano calcolate')+' su '+num(o.letture),o.calcolate.map(rigaCalc)):'<details open style="pointer-events:none"><summary>'+NOMI[l]+': nessuna lettura sospetta su '+num(o.letture)+'</summary></details>'});
  ['L1','L2','TLR'].forEach(function(l){var o=L.liste[l],r=o.ricontrollare;x+=blocco(l,r.length,(r.length===1?'ultima lettura':'ultime letture')+' da ricontrollare',r.map(function(y){return y.s.imp+' ('+y.s.u+'), '+it(y.x.d)+': '+num(y.x.v)+', '+y.testo}))});
  if(L.fineAnno!=null)['L1','L2','TLR'].forEach(function(l){var o=L.liste[l],r=o.mancanti;x+=blocco(l,r.length,'contatori senza lettura di fine anno '+L.fineAnno+' su '+o.attivi,r.map(function(y){return y.s.imp+' ('+y.s.u+'), ultima lettura '+it(y.ult.d)}))});
  b.innerHTML=x;
}
/* ---------- aggancio ---------- */
var occ=false,SPO=0;
function passo(){
  if(occ)return;occ=true;
  try{var s=$('adStrip');if(s&&!$('qsBox')){var b=D.createElement('section');b.id='qsBox';b.className='qs';b.setAttribute('aria-label','Questioni aperte');s.parentNode.insertBefore(b,s.nextSibling);disegna();carica(false)}
    else if(s&&s.nextElementSibling!==$('qsBox')&&SPO<20){SPO++;s.parentNode.insertBefore($('qsBox'),s.nextSibling)}
    if(typeof corrente!=='undefined'&&corrente==='letture'&&!$('qlBox')&&D.querySelector('#main .lc-ch'))boxLetture();
  }catch(e){}
  occ=false;
}
new MutationObserver(passo).observe(D.body,{childList:true,subtree:true});passo();
D.addEventListener('visibilitychange',function(){if(D.visibilityState==='visible'&&$('qsBox'))carica(true)});
})(typeof window!=='undefined'?window:globalThis);
