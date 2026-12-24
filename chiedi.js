/* Chiedi all'app v13 - assistente: domande libere elaborate da Google Gemini con strumenti sui dati dell'app (motore agente.js); regole locali per Excel, simulazioni e nome impianto. */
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

var LASTSIM=null;
function xlsx(sheets){
  var enc=new TextEncoder();
  function col(n){var s='';n++;while(n>0){var m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s}
  function X(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function sh(s){
    var cols=(s.w||[]).map(function(w,i){return'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>'}).join('');
    var rows=s.rows.map(function(r,i){return'<row r="'+(i+1)+'">'+r.map(function(c,j){
      if(c==null||c==='')return'';
      var o=(typeof c==='object')?c:{v:c},ref=col(j)+(i+1),st=o.s?' s="'+o.s+'"':'';
      if(o.f!=null)return'<c r="'+ref+'"'+st+'><f>'+X(o.f)+'</f><v>'+(+o.v||0)+'</v></c>';
      if(typeof o.v==='number')return'<c r="'+ref+'"'+st+'><v>'+o.v+'</v></c>';
      return'<c r="'+ref+'"'+st+' t="inlineStr"><is><t xml:space="preserve">'+X(o.v)+'</t></is></c>'}).join('')+'</row>'}).join('');
    return'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+(cols?'<cols>'+cols+'</cols>':'')+'<sheetData>'+rows+'</sheetData></worksheet>'}
  var H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',NS='http://schemas.openxmlformats.org/',files=[];
  files.push({n:'[Content_Types].xml',d:H+'<Types xmlns="'+NS+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map(function(s,i){return'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'}).join('')+'</Types>'});
  files.push({n:'_rels/.rels',d:H+'<Relationships xmlns="'+NS+'package/2006/relationships"><Relationship Id="rId1" Type="'+NS+'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'});
  files.push({n:'xl/workbook.xml',d:H+'<workbook xmlns="'+NS+'spreadsheetml/2006/main" xmlns:r="'+NS+'officeDocument/2006/relationships"><sheets>'+sheets.map(function(s,i){return'<sheet name="'+X(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>'}).join('')+'</sheets><calcPr fullCalcOnLoad="1"/></workbook>'});
  files.push({n:'xl/_rels/workbook.xml.rels',d:H+'<Relationships xmlns="'+NS+'package/2006/relationships">'+sheets.map(function(s,i){return'<Relationship Id="rId'+(i+1)+'" Type="'+NS+'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>'}).join('')+'<Relationship Id="rId99" Type="'+NS+'officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'});
  files.push({n:'xl/styles.xml',d:H+'<styleSheet xmlns="'+NS+'spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="3" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'});
  sheets.forEach(function(s,i){files.push({n:'xl/worksheets/sheet'+(i+1)+'.xml',d:sh(s)})});
  var T=[],c0,n0,k0;for(n0=0;n0<256;n0++){c0=n0;for(k0=0;k0<8;k0++)c0=c0&1?0xEDB88320^(c0>>>1):c0>>>1;T[n0]=c0>>>0}
  function crc(b){var c=0xFFFFFFFF;for(var i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
  var parts=[],cd=[],off=0,cdl=0;
  files.forEach(function(f){
    var nb=enc.encode(f.n),d=enc.encode(f.d),cr=crc(d);
    var lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(12,0x21,true);lh.setUint32(14,cr,true);lh.setUint32(18,d.length,true);lh.setUint32(22,d.length,true);lh.setUint16(26,nb.length,true);
    parts.push(new Uint8Array(lh.buffer),nb,d);
    var ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(14,0x21,true);ch.setUint32(16,cr,true);ch.setUint32(20,d.length,true);ch.setUint32(24,d.length,true);ch.setUint16(28,nb.length,true);ch.setUint32(42,off,true);
    cd.push(new Uint8Array(ch.buffer),nb);cdl+=46+nb.length;off+=30+nb.length+d.length});
  var e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdl,true);e.setUint32(16,off,true);
  return new Blob(parts.concat(cd,[new Uint8Array(e.buffer)]),{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function scaricaXL(tipo){
  var sheets,fn,gg=new Date().toISOString().slice(0,10);
  if(tipo==='sim'&&LASTSIM){
    var k=LASTSIM.k,nm=LASTSIM.n,rows=LASTSIM.rows,L=['LOTTO 1','LOTTO 2','LOTTO TLR','AUTONOMI'];
    var det=[[{v:'Impianto',s:1},{v:'Lotto',s:1},{v:'Alloggi (UI)',s:1},{v:'Totale '+nm,s:1}]];
    rows.forEach(function(r,i){det.push([r.indirizzo,LOTTI[r.lotto]||r.lotto,{v:ui(r),s:2},{f:'C'+(i+2)+'*Riepilogo!$B$3',v:ui(r)*k,s:2}])});
    var tot=rows.length+1,rie=[[{v:'Simulazione '+nm+' per alloggio'+(LASTSIM.nome?' · '+LASTSIM.nome:''),s:1}],[],[{v:'Quantità per alloggio (modificabile)',s:1},{v:k,s:3}],[]];
    rie.push([{v:'Ambito',s:1},{v:'Impianti',s:1},{v:'Alloggi (UI)',s:1},{v:'Totale '+nm,s:1}]);
    L.forEach(function(l,i){var x=rows.filter(function(r){return r.lotto===l}),u=x.reduce(function(a,r){return a+ui(r)},0),rr=6+i;
      rie.push([LOTTI[l],{f:'COUNTIF(Dettaglio!$B$2:$B$'+tot+',A'+rr+')',v:x.length,s:2},{f:'SUMIF(Dettaglio!$B$2:$B$'+tot+',A'+rr+',Dettaglio!$C$2:$C$'+tot+')',v:u,s:2},{f:'C'+rr+'*$B$3',v:u*k,s:2}])});
    var gu=rows.reduce(function(a,r){return a+ui(r)},0);
    rie.push([{v:'Totale',s:1},{f:'SUM(B6:B9)',v:rows.length,s:4},{f:'SUM(C6:C9)',v:gu,s:4},{f:'SUM(D6:D9)',v:gu*k,s:4}]);
    sheets=[{name:'Riepilogo',rows:rie,w:[38,12,14,18]},{name:'Dettaglio',rows:det,w:[34,12,14,18]}];
    fn='Simulazione_'+nm+'_'+gg+'.xlsx';
  }else{
    tipo='imp';
    var hd=['Impianto','Lotto','Fornitore','Building Manager','Anni caldaie','Potenza (kW)','Alloggi (UI)'].map(function(t){return{v:t,s:1}}),rw=[hd];
    D.imp.slice().sort(function(a,b){return String(a.indirizzo).localeCompare(String(b.indirizzo))}).forEach(function(r){rw.push([r.indirizzo,LOTTI[r.lotto]||r.lotto,r.fornitore||'',r.building_manager||'',r.anni_caldaie||'',r.potenza_kw!=null&&r.potenza_kw!==''?{v:+r.potenza_kw,s:2}:'',r.alloggi!=null?{v:+r.alloggi,s:2}:''])});
    sheets=[{name:'Impianti',rows:rw,w:[34,12,18,22,16,14,14]}];fn='Elenco_impianti_'+gg+'.xlsx';
  }
  var a=document.createElement('a');a.href=URL.createObjectURL(xlsx(sheets));a.download=fn;document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},2000);
  return card('Excel generato','<div class="chx-n">File scaricato: <b>'+esc(fn)+'</b> (cartella Download del browser).'+(tipo==='sim'?' Nel foglio «Riepilogo» puoi cambiare la quantità per alloggio: i totali si ricalcolano.':'')+'</div><div style="margin-top:6px"><button type="button" data-xl="'+tipo+'">Scarica di nuovo</button></div>');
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
    LASTSIM={k:kS,n:nS,nome:S.nome||'',rows:rS};bS+='<div style="margin-top:8px"><button type="button" data-xl="sim">⬇ Scarica Excel</button></div>';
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

function soloNome(q){var qt=toks(q);if(qt.length>4||!D)return false;var f=fold(q);if(/(consum|lettur|contator|quant|perch|quando|confront|differenz|media|storic|stagion|come )/.test(f))return false;var p=trova(f,qt);return p.length>0&&p.length<=6}
function autolink(t){
  if(!D||!D.imp||!D.imp.length)return t;
  var f=fold(t);if(f.length!==t.length)return t;
  var hits=[];
  D.imp.forEach(function(r){
    var n=fold(r.indirizzo);if(n.length<5)return;
    var i=f.indexOf(n);
    while(i>=0){
      var b=i+n.length,pre=i>0?f.charAt(i-1):' ',post=b<f.length?f.charAt(b):' ';
      if(!/[a-z0-9]/.test(pre)&&!/[a-z0-9\/]/.test(post))hits.push({a:i,b:b,id:r.id});
      i=f.indexOf(n,b);
    }
  });
  if(!hits.length)return t;
  hits.sort(function(x,y){return x.a-y.a||(y.b-y.a)-(x.b-x.a)});
  var out='',pos=0;
  hits.forEach(function(h){if(h.a<pos)return;out+=t.slice(pos,h.a)+'\u0001'+String(h.id).replace(/[^A-Za-z0-9_-]/g,'')+'\u0002'+t.slice(h.a,h.b)+'\u0003';pos=h.b});
  return out+t.slice(pos);
}
function fmt(s){
  var L=[];
  var hold=function(u,l){L.push([u,l]);return'\u0004'+(L.length-1)+'\u0005'};
  s=String(s==null?'':s);
  s=s.replace(/\[([^\]\n]{1,200})\]\((https:\/\/(?:[^\s()]|\([^\s()]*\)){4,600})\)/g,function(m,l,u){return hold(u,l)});
  s=s.replace(/(^|[\s(])(https:\/\/[^\s)<>"']{4,600})/g,function(m,p,u){var t=u.replace(/[.,;:!?]+$/,'');return p+hold(t,t.length>50?t.slice(0,47)+'…':t)+u.slice(t.length)});
  s=autolink(s);
  var h=esc(s).split('\n').map(function(l){l=l.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');if(/^\s*#{1,6}\s+/.test(l))return'<div class="chx-t" style="margin-top:8px">'+l.replace(/^\s*#{1,6}\s+/,'')+'</div>';if(/^\s*[-*]\s+/.test(l))return'<div style="padding-left:14px;text-indent:-10px">• '+l.replace(/^\s*[-*]\s+/,'')+'</div>';if(/^\s*-{3,}\s*$/.test(l))return'<hr style="border:0;border-top:1px solid #4a2c18;margin:6px 0">';return l===''?'<div style="height:6px"></div>':'<div>'+l+'</div>'}).join('');
  h=h.replace(/\u0001([A-Za-z0-9_-]*)\u0002([^\u0003]*)\u0003/g,function(m,id,tx){return id?'<a href="#" class="chx-lk" data-id="'+id+'">'+tx+'</a>':tx});
  h=h.replace(/\u0004(\d+)\u0005/g,function(m,i){var x=L[+i];return x?'<a class="chx-lk" href="'+esc(x[0])+'" target="_blank" rel="noopener noreferrer">'+esc(x[1])+'</a>':''});
  return h;
}
var ES2=['Quanto ha consumato Bottoni 15/17 quest’anno?','Quali sono i POD di Amoretti 14?','Cosa scade entro fine anno?','Chi sono i contatti di A2A per il teleriscaldamento?','Quali impianti non hanno il building manager?','Qual è l’orario massimo di accensione degli impianti a Milano?'];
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
'.chx-st{color:#fdebd3cc;display:flex;gap:8px;align-items:center}.chx-st::before{content:"";width:11px;height:11px;border-radius:50%;border:2px solid #ff8a1f;border-right-color:transparent;animation:chxsp .8s linear infinite;flex:none}@keyframes chxsp{to{transform:rotate(360deg)}}'+
'.chx-how{margin-top:8px;font-size:11.5px;color:#fdebd3aa}.chx-how summary{cursor:pointer}.chx-how div{margin-top:4px}.chx-h span:last-child{display:flex;gap:6px;align-items:center}.chx-h button{padding:4px 8px}.chx-h #chx-n{font-size:18px}.chx-a a.chx-lk{word-break:break-word}'+
'@media (prefers-reduced-motion:reduce){.chx-st::before{animation:none}}'+
'@media (max-width:700px){.chx-p{top:0;left:0;right:0;bottom:auto;width:100%;max-height:none;border-radius:0;border-width:0}.chx-in input{font-size:16px}.chx-b{-webkit-overflow-scrolling:touch}}'+
'@media print{.chx-fab,.chx-p{display:none!important}}';

var ES=['Quanti alloggi ci sono nel Lotto 1?','Alloggi di Maspero 51','Quanti impianti e quanti alloggi in totale?','Scadenze aperte'];

function monta(){
  if(document.getElementById('chx-p'))return;
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  var fab=document.createElement('button');fab.type='button';fab.className='chx-fab';fab.id='chx-fab';fab.setAttribute('aria-label','Chiedi all’app');
  fab.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/></svg>Chiedi';
  var p=document.createElement('div');p.className='chx-p';p.id='chx-p';p.setAttribute('role','dialog');p.setAttribute('aria-label','Chiedi all’app');
  p.innerHTML='<div class="chx-h"><span>Chiedi all’app</span><span><button type="button" aria-label="Nuova conversazione" title="Nuova conversazione" id="chx-n">↺</button><button type="button" aria-label="Chiudi" id="chx-x">×</button></span></div><div class="chx-b" id="chx-b"></div><form class="chx-in" id="chx-f"><input id="chx-i" type="text" placeholder="Scrivi la tua domanda…" autocomplete="off" aria-label="Domanda"><button type="submit">Chiedi</button></form>';
  document.body.appendChild(fab);document.body.appendChild(p);
  var b=p.querySelector('#chx-b'),inp=p.querySelector('#chx-i');
  function intro(){b.innerHTML='<div class="chx-no">Chiedimi quello che vuoi sull’app: impianti e alloggi (UI), POD e PDR, contatti, contratti e scadenze, consumi dalle letture, documenti e normativa. Scrivi come parleresti a una persona: scelgo io dove cercare. Le risposte sono elaborate dall’IA Google Gemini con i dati dell’app (servono alcuni secondi); Excel, simulazioni e il solo nome di un impianto restano nel browser.</div><div class="chx-ex">'+ES.map(function(x){return'<button type="button" data-q="'+esc(x)+'">'+esc(x)+'</button>'}).join('')+ES2.map(function(x){return'<button type="button" data-q="'+esc(x)+'" data-ia="1">'+esc(x)+'</button>'}).join('')+'</div>'}
  intro();
  function vv(){
    if(window.innerWidth>700){p.style.height='';p.style.top='';return}
    var v=window.visualViewport;p.style.height=(v?v.height:window.innerHeight)+'px';p.style.top=(v?v.offsetTop:0)+'px';
  }
  if(window.visualViewport){window.visualViewport.addEventListener('resize',function(){if(p.classList.contains('on'))vv()});window.visualViewport.addEventListener('scroll',function(){if(p.classList.contains('on'))vv()})}
  function apri(){p.classList.add('on');fab.style.display='none';vv();inp.focus();carica();agente().catch(function(){})}
  function chiudi(){p.classList.remove('on');fab.style.display=''}
  function gate(){if(document.hidden)return;var nav=document.getElementById('nav');var pw=document.querySelector('input[type=password]');var lg=!!(pw&&pw.offsetParent&&!pw.closest('.modal,dialog,[role=dialog]'));var ok=!!(nav&&(nav.offsetParent||nav.getClientRects().length||!lg));if(!ok&&p.classList.contains('on'))chiudi();fab.style.visibility=ok?'':'hidden'}
  gate();setInterval(gate,2500);document.addEventListener('visibilitychange',gate);
  fab.onclick=apri;p.querySelector('#chx-x').onclick=chiudi;
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&p.classList.contains('on'))chiudi()});
  var H=[];
  var AGP=null;
  function agente(){
    if(window.CHXA)return Promise.resolve(window.CHXA);
    if(AGP)return AGP;
    AGP=new Promise(function(ok,no){var sc=document.createElement('script');sc.src='agente.js?v=7';sc.onload=function(){window.CHXA?ok(window.CHXA):(AGP=null,no(new Error('motore delle domande non disponibile')))};sc.onerror=function(){AGP=null;no(new Error('non riesco a caricare il motore delle domande'))};document.head.appendChild(sc)});
    return AGP;
  }
  var ETI={cerca:'ricerca nei dati',scheda_impianto:'scheda impianto',elenca_impianti:'elenco impianti',interroga:'tabelle',consumi:'consumi e letture',normativa:'normativa'};
  async function ia(q,w){
    w.innerHTML='<div class="chx-st" id="chx-st">Penso alla domanda…</div>';
    var st=w.querySelector('#chx-st'),t0=Date.now(),msg='Penso alla domanda…';
    var tk=setInterval(function(){var n=Math.round((Date.now()-t0)/1000);if(st)st.textContent=msg+(n>=6?' ('+n+' s)':'')},1000);
    try{
      var A=await agente();
      var r=await A.chiedi(q,H.slice(-3),function(x){msg=x;if(st)st.textContent=x});
      var raw=r.answer||'',us={};
      (r.trace||[]).forEach(function(x){var n=ETI[x.tool]||x.tool;if(x.tool==='interroga'&&x.args&&x.args.tabella)n+=' ('+x.args.tabella+')';us[n]=1});
      var md=r.model||'',sec=Math.round((Date.now()-t0)/1000);
      w.outerHTML='<div class="chx-a">'+fmt(raw)+'<div class="chx-no" style="margin-top:8px;font-size:11px">Risposta generata da IA (Google Gemini) sui dati dell’app: verifica sempre i numeri importanti.</div><details class="chx-how"><summary>Come ho risposto</summary><div>Strumenti: '+esc(Object.keys(us).join(', ')||'nessuno')+' · '+(r.usage&&r.usage.calls||0)+' passaggi · '+sec+' s · modello '+esc(md)+(/lite/.test(md)?' (di riserva: quello principale non era disponibile)':'')+'</div></details></div>';
      H.push({q:q,a:raw.slice(0,500)});if(H.length>4)H.shift();
    }catch(er){
      var m=er&&er.message||er,cod=er&&er.codice;
      w.outerHTML='<div class="chx-a chx-no">IA non disponibile: '+esc(m)+'. '+(cod==='quota'?'':'<button type="button" data-ai="'+esc(q)+'">Riprova</button> ')+'<button type="button" data-rule="'+esc(q)+'">Rispondi dai dati (senza IA)</button> <button type="button" data-doc="'+esc(q)+'">Cerca nei documenti (Consulente normativo)</button></div>';
    }finally{clearInterval(tk)}
    b.scrollTop=b.scrollHeight;
  }
  async function chiedi(q,forza){
    q=(q||'').trim();if(!q)return;
    if(b.querySelector('.chx-ex'))b.innerHTML='';
    b.insertAdjacentHTML('beforeend','<div class="chx-q">'+esc(q)+'</div><div class="chx-a chx-w">Cerco…</div>');
    var w=b.lastElementChild;b.scrollTop=b.scrollHeight;
    try{
      await carica();
      if(/\b(excel|xlsx|foglio di calcolo)\b/.test(fold(q))){w.outerHTML=scaricaXL(LASTSIM?'sim':'imp');b.scrollTop=b.scrollHeight;return}
      var calc=/(considerando|se sono|per ogni|ad alloggio|per alloggio|a alloggio|radiator|moltiplic|calcol|stima|percentuale|media|rapporto|differenza|perche|come mai|confront|quanto costa|in totale per)/.test(fold(q));
      var fu=H.length&&/(non mi sembra|non ci sono|mancano|manca|sbagli|non torna|incomplet|continua|prosegui|gli altri|completa)/.test(fold(q));var sim=/\d\s+[a-z]+\s+(per|ad|a|in)\s+(ogni\s+)?alloggi?o?\b/.test(fold(q));var h=(forza||sim||soloNome(q))?rispondi(q):null;
      if(h){w.outerHTML=h;H.push({q:q,a:h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,500)});if(H.length>4)H.shift();b.scrollTop=b.scrollHeight;return}
      await ia(q,w);return;
    }catch(e){w.outerHTML='<div class="chx-a chx-no">Errore: '+esc(e&&e.message||e)+'</div>'}
    b.scrollTop=b.scrollHeight;
  }
  p.querySelector('#chx-f').onsubmit=function(e){e.preventDefault();var q=inp.value;inp.value='';chiedi(q)};
  p.querySelector('#chx-n').onclick=function(){H=[];intro();b.scrollTop=0;inp.focus()};
  p.addEventListener('click',function(e){
    var t=e.target.closest('button,a');if(!t)return;
    if(t.dataset.q){e.preventDefault();chiedi(t.dataset.q,!t.dataset.ia);return}
    if(t.classList.contains('chx-lk')){e.preventDefault();var r=D&&D.imp.find(function(x){return String(x.id)===t.dataset.id});if(r&&typeof scheda==='function'){chiudi();scheda(r)}return}
    if(t.dataset.xl){e.preventDefault();var xh=scaricaXL(t.dataset.xl);b.insertAdjacentHTML('beforeend',xh);b.scrollTop=b.scrollHeight;return}
    if(t.dataset.ai){var qq=t.dataset.ai;t.disabled=true;b.insertAdjacentHTML('beforeend','<div class="chx-a chx-w">…</div>');ia(qq,b.lastElementChild);return}
    if(t.dataset.rule){var rh=rispondi(t.dataset.rule);b.insertAdjacentHTML('beforeend',rh||'<div class="chx-a chx-no">Dai dati non riesco a rispondere a questa domanda.</div>');b.scrollTop=b.scrollHeight;return}
if(t.dataset.doc){
      var q=t.dataset.doc,nav=[].slice.call(document.querySelectorAll('#nav button,#nav a')).find(function(x){return /normativa/i.test(x.textContent)});
      if(nav){chiudi();nav.click();setTimeout(function(){var c=document.getElementById('nrcons');if(c)c.click();setTimeout(function(){var i=document.querySelector('.cx-q'),g=document.querySelector('.cx-go');if(i&&g){i.value=q;g.click()}},500)},900)}
    }
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',monta);else monta();
window.chiediApp=function(q){return carica().then(function(){return rispondi(q)})};
})();
