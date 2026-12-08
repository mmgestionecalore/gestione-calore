/* Gestione Calore – plus6 (dicembre 2026):
   1) «Annulla» per 3 secondi dopo ogni modifica   2) Gesti rapidi in Scadenze e Da fare
   3) Pagella delle centrali                        4) Il racconto della stagione
   5) Siri: «segna un appunto» (istruzioni e chiave) */
(function(){
'use strict';
const D=document,W=window;
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const calmo=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const tocco=()=>matchMedia('(pointer:coarse)').matches;
const FLP='M32 4C36 18 52 26 52 48a20 20 0 0 1-40 0c0-10 5-16 9-20 1 6 4 9 7 10-2-12 1-24 4-34z';
const FIAMMA='<svg viewBox="0 0 64 80" class="gx6-fl" aria-hidden="true"><defs><radialGradient id="gx6a" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffc247"/><stop offset="1" stop-color="#ff5a1f"/></radialGradient></defs><path fill="url(#gx6a)" d="'+FLP+'"/></svg>';
async function pagine(tab,sel,f){let out=[],da=0;for(;;){let q=sb.from(tab).select(sel).range(da,da+999);if(f)q=f(q);const{data,error}=await q;if(error)throw error;out=out.concat(data||[]);if(!data||data.length<1000)break;da+=1000}return out}
const impDi=s=>String(s||'').split(/[;+]/).map(x=>x.trim()).filter(Boolean);
const num=n=>Math.round(n).toLocaleString('it-IT');

/* ======================================================================
   1) ANNULLA (3 secondi)
   ====================================================================== */
let silenzio=0,gruppo=null;
const _from=sb.from.bind(sb);
sb.from=function(t){
  const qb=_from(t);
  if(typeof TABELLE==='undefined'||!TABELLE.includes(t)||t==='appunti')return qb;
  ['insert','update','delete'].forEach(m=>{
    const o=qb[m];if(typeof o!=='function')return;
    qb[m]=function(){
      const fb=o.apply(qb,arguments);
      if(silenzio||(m==='insert'&&Array.isArray(arguments[0])&&arguments[0].length!==1))return fb;
      const th=fb.then;
      fb.then=function(ok,ko){return th.call(fb,r=>{try{if(r&&!r.error)offriAnnulla(t,m)}catch(e){}return r}).then(ok,ko)};
      return fb;
    };
  });
  return qb;
};
const AZ={insert:'Aggiunto',update:'Salvato',delete:'Eliminato'};
function offriAnnulla(t,m){
  const ora=Date.now();
  if(!gruppo||ora-gruppo.t>4000)gruppo={n:0,t:ora,m};
  gruppo.n++;gruppo.t=ora;const g=gruppo;
  let b=$('#gxUndo');if(b)b.remove();
  b=D.createElement('div');b.id='gxUndo';b.setAttribute('role','status');
  b.innerHTML='<span>'+AZ[g.m]+'</span><button type="button">Annulla</button><i></i>';
  D.body.appendChild(b);requestAnimationFrame(()=>b.classList.add('su'));
  const via=()=>{b.classList.remove('su');setTimeout(()=>b.remove(),250)};
  const tm=setTimeout(()=>{via();if(gruppo===g)gruppo=null},3000);
  b.querySelector('button').onclick=async()=>{clearTimeout(tm);b.querySelector('button').disabled=true;b.querySelector('span').textContent='Annullo…';await annulla(g.n);via();gruppo=null};
}
async function annulla(n){
  if(!utente||!utente.email){toast('Non riesco ad annullare');return}
  silenzio++;
  try{
    const{data,error}=await _from('registro').select('id,tabella,azione,record_id,modifiche,quando').eq('utente',utente.email).order('quando',{ascending:false}).limit(n);
    if(error||!data||!data.length)throw error||new Error('niente da annullare');
    for(const r of data){
      if(Date.now()-new Date(r.quando).getTime()>120000)continue;
      const mod=r.modifiche||{};let e=null;
      if(r.azione==='UPDATE'&&r.record_id){const pay={};for(const k in mod){if(k!=='id'&&k!=='aggiornato_il')pay[k]=mod[k]?mod[k].da:null}if(Object.keys(pay).length)({error:e}=await _from(r.tabella).update(pay).eq('id',r.record_id))}
      else if(r.azione==='DELETE')({error:e}=await _from(r.tabella).insert(mod));
      else if(r.azione==='INSERT'&&r.record_id)({error:e}=await _from(r.tabella).delete().eq('id',r.record_id));
      if(e)throw e;
    }
    toast('Annullato');
    const d=$('#dlg');if(d&&d.open)d.close();
    if(corrente==='oggi')apri('oggi');else if(MODULI[corrente]&&MODULI[corrente].tab){const x=await leggiTutto(MODULI[corrente]);if(x.data){dati=x.data;disegna()}}
  }catch(e){toast('Non riesco ad annullare: '+(e&&e.message||e))}
  finally{silenzio--}
}

/* ======================================================================
   2) GESTI RAPIDI (Scadenze e Da fare)
   ====================================================================== */
function piuGiorni(s,n){const b=s&&/^\d{4}-\d{2}-\d{2}/.test(s)?new Date(s.slice(0,10)+'T12:00:00'):new Date();b.setDate(b.getDate()+n);return iso(b)}
async function ricarica(){const x=await leggiTutto(MODULI[corrente]);if(x.data){dati=x.data;disegna()}}
async function azioneGesto(r,dir){
  if(modoOff){toast('Senza rete non si può modificare');return}
  let e=null;
  if(corrente==='attivita'){
    if(dir>0)({error:e}=await sb.from('attivita').update({stato:r.stato==='Fatto'?'Da fare':'Fatto'}).eq('id',r.id));
    else ({error:e}=await sb.from('attivita').update({scadenza:piuGiorni(r.scadenza,7)}).eq('id',r.id));
  }else if(corrente==='scadenze'){
    if(dir>0){({error:e}=await sb.from('scadenze').update({fatto:!r.fatto}).eq('id',r.id));
      if(!e&&!r.fatto&&r.ricorrenza&&typeof prossimaRicorrenza==='function')await prossimaRicorrenza({titolo:r.titolo,data:r.data,ricorrenza:r.ricorrenza,impianto:r.impianto,note:r.note});}
    else ({error:e}=await sb.from('scadenze').update({data:piuGiorni(r.data,7)}).eq('id',r.id));
  }
  if(e){toast('Non salvato: '+e.message);return}
  await ricarica();
}
function agganciaGesti(){
  if(corrente!=='attivita'&&corrente!=='scadenze')return;
  const righe=D.querySelectorAll('#main tr.row:not([data-gx6])');if(!righe.length)return;
  if(tocco()&&!$('#gxGh')&&!LS.get('gc_gesti_visto',false)){const tw=D.querySelector('#main .tw');if(tw){const p=D.createElement('p');p.id='gxGh';p.className='muted gx-gh6';p.innerHTML='Suggerimento: scorri una riga verso destra per segnarla <b>fatta</b>, verso sinistra per <b>rimandarla di 7 giorni</b>. <button type="button" class="ghost mini">Ho capito</button>';tw.before(p);p.querySelector('button').onclick=()=>{LS.set('gc_gesti_visto',true);p.remove()}}}
  righe.forEach(tr=>{
    tr.dataset.gx6='1';let x0=0,y0=0,dx=0,att=false,blocco=false;
    tr.addEventListener('touchstart',e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY;dx=0;att=false;blocco=false;tr.style.transition='none'},{passive:true});
    tr.addEventListener('touchmove',e=>{if(blocco)return;const t=e.touches[0],ddx=t.clientX-x0,ddy=t.clientY-y0;
      if(!att){if(Math.abs(ddy)>12&&Math.abs(ddy)>Math.abs(ddx)){blocco=true;return}if(Math.abs(ddx)>12)att=true;else return}
      dx=Math.max(-140,Math.min(140,ddx));tr.style.transform='translateX('+dx+'px)';
      tr.classList.toggle('gx-swr',dx>40);tr.classList.toggle('gx-swl',dx<-40);tr.classList.toggle('gx-swok',Math.abs(dx)>90)},{passive:true});
    tr.addEventListener('touchend',()=>{
      tr.style.transition='transform .25s ease';
      if(att&&Math.abs(dx)>90){tr.dataset.sw='1';const r=dati.find(x=>String(x.id)===tr.dataset.id);tr.style.transform='translateX('+(dx>0?'110%':'-110%')+')';tr.style.opacity='.4';if(r)azioneGesto(r,dx>0);setTimeout(()=>{delete tr.dataset.sw},600)}
      else{tr.style.transform='';if(att){tr.dataset.sw='1';setTimeout(()=>{delete tr.dataset.sw},300)}}
      tr.classList.remove('gx-swr','gx-swl','gx-swok');att=false;
    });
    tr.addEventListener('click',e=>{if(tr.dataset.sw){e.stopImmediatePropagation();e.preventDefault()}},true);
  });
}

/* ======================================================================
   3) PAGELLA DELLE CENTRALI
   ====================================================================== */
let pagCache=null;
const PAROLE_GRAVI=/perdit|rott|fuori servizio|guast|urgen|amiant|\bcpi\b|fum|odore di gas|allag|corros/i;
async function pagella(){
  if(pagCache&&Date.now()-pagCache.t<10*60e3)return pagCache.v;
  const[imp,cen,ap,at,sc]=await Promise.all([pagine('impianti','indirizzo,lotto,anni_caldaie'),pagine('censimento','impianto,criticita'),pagine('appunti','impianto,stato'),pagine('attivita','titolo,note,stato'),pagine('scadenze','impianto,data,fatto')]);
  const Y=new Date().getFullYear(),t=oggi(),V={};
  imp.forEach(r=>{
    const a=r.indirizzo;if(!a||r.lotto==='AUTONOMI')return;const na=norm(a);let pen=0;const mot=[];
    const anni=String(r.anni_caldaie||'').split(/[;,]/).map(x=>parseInt(x,10)).filter(x=>x>1900&&x<=Y);
    if(anni.length){const m=Math.min(...anni),eta=Y-m,p=Math.min(35,Math.round(eta*1.6));pen+=p;if(p>=8)mot.push('generatore del '+m+' ('+eta+' anni)')}
    else{pen+=5;mot.push('anno dei generatori non indicato')}
    const cr=cen.filter(c=>c.criticita&&String(c.criticita).trim()&&impDi(c.impianto).some(x=>norm(x)===na));
    if(cr.length){const g=cr.some(c=>PAROLE_GRAVI.test(c.criticita));pen+=15+(g?10:0);mot.push('criticità'+(g?' seria':'')+': «'+String(cr[0].criticita).trim().slice(0,90)+'»')}
    const na1=ap.filter(x=>x.impianto===a&&x.stato!=='Visto').length;if(na1){pen+=Math.min(15,5*na1);mot.push(na1+(na1===1?' appunto da vedere':' appunti da vedere'))}
    const nat=at.filter(x=>x.stato!=='Fatto'&&norm((x.titolo||'')+' '+(x.note||'')).includes(na)).length;if(nat){pen+=Math.min(15,5*nat);mot.push(nat+(nat===1?' attività aperta':' attività aperte'))}
    const nsc=sc.filter(x=>!x.fatto&&x.data&&x.data<t&&impDi(x.impianto).some(y=>norm(y)===na)).length;if(nsc){pen+=Math.min(20,10*nsc);mot.push(nsc+(nsc===1?' scadenza passata':' scadenze passate'))}
    V[a]={a,lotto:r.lotto||'',v:Math.max(0,100-pen),mot};
  });
  pagCache={t:Date.now(),v:V};return V;
}
const colVoto=v=>v>=80?'#2e9e5b':v>=60?'#d9b52c':v>=40?'#ff8a1f':'#ff4d5e';
const fasciaVoto=v=>v>=80?'buona':v>=60?'discreta':v>=40?'da seguire':'a rischio';
function anello(v,sz){const r=(sz||44)/2-4,L=2*Math.PI*r,c=colVoto(v),s=sz||44;return'<svg class="gx-ring" viewBox="0 0 '+s+' '+s+'" width="'+s+'" height="'+s+'" aria-hidden="true"><circle cx="'+s/2+'" cy="'+s/2+'" r="'+r+'" fill="none" stroke="rgba(150,120,95,.25)" stroke-width="5"/><circle cx="'+s/2+'" cy="'+s/2+'" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="5" stroke-linecap="round" stroke-dasharray="'+(L*v/100).toFixed(1)+' '+L.toFixed(1)+'" transform="rotate(-90 '+s/2+' '+s/2+')" class="gx-ringa" style="--L:'+L.toFixed(1)+'"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" fill="currentColor" font-size="'+Math.round(s*.3)+'" font-weight="700">'+v+'</text></svg>'}
async function apriPagella(){
  if(modoOff){toast('Serve la rete');return}
  const o=D.createElement('div');o.className='gx6-ov';o.innerHTML='<div class="gx6-box"><div class="gx6-h"><b>Pagella delle centrali</b><button type="button" class="ghost" data-c>Chiudi</button></div><p class="muted">Calcolo…</p></div>';
  D.body.appendChild(o);D.documentElement.classList.add('gx-noscroll');
  const chiudi=()=>{o.remove();D.documentElement.classList.remove('gx-noscroll')};o.querySelector('[data-c]').onclick=chiudi;o.onclick=e=>{if(e.target===o)chiudi()};
  let V;try{V=await pagella()}catch(e){o.querySelector('p').textContent='Non riesco a calcolare: '+e.message;return}
  const L=Object.values(V).sort((a,b)=>a.v-b.v),f=[0,0,0,0];L.forEach(x=>{f[x.v>=80?0:x.v>=60?1:x.v>=40?2:3]++});
  const media=L.length?Math.round(L.reduce((s,x)=>s+x.v,0)/L.length):0;let tutte=false;
  const box=o.querySelector('.gx6-box');
  function disegnaP(){
    const righe=(tutte?L:L.slice(0,10));
    box.innerHTML='<div class="gx6-h"><b>Pagella delle centrali</b><button type="button" class="ghost" data-c>Chiudi</button></div>'+
      '<div class="gx6-sum">'+anello(media,64)+'<div><b>Media del parco: '+media+'/100</b><span>'+L.length+' centrali valutate</span></div></div>'+
      '<div class="gx6-dist">'+[['buona',f[0],'#2e9e5b'],['discreta',f[1],'#d9b52c'],['da seguire',f[2],'#ff8a1f'],['a rischio',f[3],'#ff4d5e']].map(x=>'<span style="--c:'+x[2]+';flex:'+Math.max(x[1],.001)+'" title="'+x[0]+'"><i></i></span>').join('')+'</div>'+
      '<div class="gx6-leg">'+[['buona',f[0],'#2e9e5b'],['discreta',f[1],'#d9b52c'],['da seguire',f[2],'#ff8a1f'],['a rischio',f[3],'#ff4d5e']].map(x=>'<span><i style="background:'+x[2]+'"></i>'+x[0]+' '+x[1]+'</span>').join('')+'</div>'+
      '<h4>'+(tutte?'Tutte le centrali, dalla più a rischio':'Le 10 più a rischio')+'</h4><ol class="gx6-lst">'+righe.map((x,i)=>'<li data-a="'+esc(x.a)+'" style="--i:'+i+'">'+anello(x.v)+'<div><b>'+esc(x.a)+'</b><small>'+esc(x.lotto)+' · '+fasciaVoto(x.v)+'</small><span>'+esc(x.mot.join(' · ')||'nessun problema registrato')+'</span></div></li>').join('')+'</ol>'+
      '<p><button type="button" class="ghost" data-t>'+(tutte?'Mostra solo le 10 più a rischio':'Mostra tutte le '+L.length)+'</button></p>'+
      '<p class="muted gx6-nota">Il voto parte da 100 e scende per età dei generatori, criticità nelle schede tecniche, appunti da vedere, attività aperte e scadenze passate. È un aiuto a scegliere dove guardare, non un giudizio tecnico.</p>';
    box.querySelector('[data-c]').onclick=chiudi;box.querySelector('[data-t]').onclick=()=>{tutte=!tutte;disegnaP();box.scrollTop=0};
    box.querySelectorAll('li[data-a]').forEach(li=>li.onclick=async()=>{chiudi();const{data}=await sb.from('impianti').select('*').eq('indirizzo',li.dataset.a).maybeSingle();if(data){if(corrente!=='impianti'&&corrente!=='mappa')await apri('impianti');scheda(data)}});
  }
  disegnaP();
}
async function pagellaInScheda(){
  const d=$('#dlg'),f=$('#dform');if(!d||!d.open||!f)return;const h=f.querySelector('h3.gc-sec');if(!h||f.querySelector('.gx6-ps')||!f.querySelector('.gx-st'))return;
  const a=h.textContent.trim();const el=D.createElement('div');el.className='gx6-ps';h.after(el);
  let V;try{V=await pagella()}catch(e){el.remove();return}const x=V[a];if(!x){el.remove();return}
  el.innerHTML=anello(x.v,48)+'<div><b>Salute '+x.v+'/100 · '+fasciaVoto(x.v)+'</b><span>'+esc(x.mot.join(' · ')||'nessun problema registrato')+'</span></div>';
}
/* colori della pagella sulla mappa */
async function coloraMappa(){
  if(typeof mapMk==='undefined'||!mapMk)return;const on=LS.get('gc_mpag',false);
  let V=null;if(on){try{V=await pagella()}catch(e){return}}
  Object.keys(mapMk).forEach(a=>{const mk=mapMk[a],el=mk&&mk.getElement&&mk.getElement();if(!el)return;const p=el.querySelector('svg path');if(!p)return;
    if(!p.dataset.f0)p.dataset.f0=p.getAttribute('fill')||'';
    const c=on&&V&&V[a]?colVoto(V[a].v):p.dataset.f0;p.setAttribute('fill',c);el.style.setProperty('--c',c)});
  const b=$('#gxPagM');if(b)b.textContent=on?'Colori: pagella':'Colori: lotti';
  let lg=$('#gxPagL');if(on&&!lg){const mb=$('#mapbox');if(mb){lg=D.createElement('p');lg.id='gxPagL';lg.className='muted gx6-leg';lg.innerHTML=[['buona','#2e9e5b'],['discreta','#d9b52c'],['da seguire','#ff8a1f'],['a rischio','#ff4d5e']].map(x=>'<span><i style="background:'+x[1]+'"></i>'+x[0]+'</span>').join('');mb.after(lg)}}else if(!on&&lg)lg.remove();
}
function pulsanteMappa(){const h=D.querySelector('#gxMov .gx-mvh');if(!h||$('#gxPagM'))return;const b=D.createElement('button');b.type='button';b.id='gxPagM';b.className='gc-no mp-g2';b.textContent=LS.get('gc_mpag',false)?'Colori: pagella':'Colori: lotti';b.onclick=()=>{LS.set('gc_mpag',!LS.get('gc_mpag',false));coloraMappa()};h.appendChild(b)}
if(typeof mapDisegna==='function'){const _md=mapDisegna;mapDisegna=function(){const r=_md.apply(this,arguments);setTimeout(coloraMappa,20);return r}}

/* ======================================================================
   4) IL RACCONTO DELLA STAGIONE
   ====================================================================== */
function stagioneRacconto(){const n=new Date(),y=n.getFullYear(),md=iso(n).slice(5);const a=md>='10-15'?y:y-1;const i=iso(new Date(a,9,15)),f=iso(new Date(a+1,3,15));return{a,i,f,fine:oggi()>f,al:oggi()<f?oggi():f}}
async function racconto(){
  if(modoOff){toast('Serve la rete');return}
  const S=stagioneRacconto();
  const o=D.createElement('div');o.className='gx6-st';o.innerHTML='<div class="gx6-stc"><div class="gx6-sl gx6-load">'+FIAMMA+'<p>Preparo il racconto…</p></div></div>';
  D.body.appendChild(o);D.documentElement.classList.add('gx-noscroll');
  const chiudi=()=>{o.remove();D.documentElement.classList.remove('gx-noscroll')};
  let gg,sc,at,ap,rg;
  try{[gg,sc,at,ap,rg]=await Promise.all([
    pagine('gradi_giorno','giorno,t_media,misure',q=>q.gte('giorno',S.i).lte('giorno',S.al)),
    pagine('scadenze','id,data,fatto',q=>q.eq('fatto',true).gte('data',S.i).lte('data',S.al)),
    pagine('attivita','id,stato,aggiornato_il',q=>q.eq('stato','Fatto').gte('aggiornato_il',S.i).lte('aggiornato_il',S.al+'T23:59:59')),
    pagine('appunti','id,impianto,foto,creato_il',q=>q.gte('creato_il',S.i).lte('creato_il',S.al+'T23:59:59')),
    utente&&utente.email?sb.from('registro').select('id',{count:'exact',head:true}).eq('utente',utente.email).gte('quando',S.i).lte('quando',S.al+'T23:59:59'):Promise.resolve({count:0})])}
  catch(e){chiudi();toast('Non riesco a preparare il racconto');return}
  const vg=gg.filter(r=>r.t_media!=null&&(r.misure==null||r.misure>=100));
  const tot=vg.reduce((s,r)=>s+Math.max(0,20-r.t_media),0),fr=vg.reduce((m,r)=>!m||r.t_media<m.t_media?r:m,null),sotto=vg.filter(r=>r.t_media<=0).length;
  const nImp=new Set(ap.map(x=>x.impianto).filter(Boolean)).size,nFoto=ap.reduce((s,x)=>s+((x.foto||[]).length),0),nMod=rg.count||0;
  const dF=s=>new Date(s+'T12:00:00').toLocaleDateString('it-IT',{day:'numeric',month:'long'});
  const tC=v=>String(v.toFixed(1)).replace('.',',').replace('-','−')+' °C';
  const restano=Math.max(0,Math.round((new Date(S.f+'T12:00:00')-new Date(oggi()+'T12:00:00'))/864e5));
  const C=[];
  C.push('<div class="gx6-sl gx6-s0">'+FIAMMA+'<small>Il racconto della stagione</small><h2>'+S.a+'/'+String(S.a+1).slice(2)+'</h2><p>dal 15 ottobre '+(S.fine?'al 15 aprile':'a oggi')+'</p><em>scorri ↓</em></div>');
  C.push('<div class="gx6-sl"><small>Il freddo, in un numero</small><h2><b data-n="'+Math.round(tot)+'">0</b></h2><p>gradi giorno a Milano</p><div class="gx6-bar"><i style="--w:'+Math.min(100,Math.round(100*tot/2404))+'%"></i></div><p class="muted">'+Math.round(100*tot/2404)+'% dei 2.404 convenzionali della zona E</p></div>');
  if(fr)C.push('<div class="gx6-sl gx6-cold"><small>Il giorno più freddo</small><h2>'+dF(fr.giorno)+'</h2><p>media di '+tC(fr.t_media)+'</p>'+(sotto?'<p class="muted"><b data-n="'+sotto+'">0</b> '+(sotto===1?'giorno':'giorni')+' con la media sotto zero</p>':'')+'</div>');
  if(sc.length||at.length)C.push('<div class="gx6-sl"><small>Il lavoro fatto</small><div class="gx6-due"><div><h2><b data-n="'+sc.length+'">0</b></h2><p>'+(sc.length===1?'scadenza chiusa':'scadenze chiuse')+'</p></div><div><h2><b data-n="'+at.length+'">0</b></h2><p>'+(at.length===1?'attività fatta':'attività fatte')+'</p></div></div></div>');
  if(ap.length)C.push('<div class="gx6-sl"><small>In centrale</small><h2><b data-n="'+ap.length+'">0</b></h2><p>'+(ap.length===1?'appunto di sopralluogo':'appunti di sopralluogo')+'</p><p class="muted">'+nImp+(nImp===1?' centrale':' centrali')+' · '+nFoto+' foto</p></div>');
  if(nMod)C.push('<div class="gx6-sl"><small>Dietro le quinte</small><h2><b data-n="'+nMod+'">0</b></h2><p>modifiche ai dati fatte da te</p></div>');
  C.push('<div class="gx6-sl gx6-end">'+FIAMMA+(S.fine?'<h2>Buona estate</h2><p>Gli impianti riposano: ci vediamo il 15 ottobre.</p>':'<h2>La stagione continua</h2><p>'+(restano===1?'manca 1 giorno':'mancano '+restano+' giorni')+' al 15 aprile.</p>')+'<button type="button" data-c>Chiudi</button></div>');
  const c=o.querySelector('.gx6-stc');c.innerHTML=C.join('')+'<button type="button" class="gx6-x ghost" data-c aria-label="Chiudi">✕</button><div class="gx6-dots">'+C.map((_,i)=>'<i'+(i?'':' class="on"')+'></i>').join('')+'</div>';
  o.querySelectorAll('[data-c]').forEach(b=>b.onclick=chiudi);
  const sl=[...c.querySelectorAll('.gx6-sl')],dots=[...c.querySelectorAll('.gx6-dots i')];
  const conta=el=>{if(el.dataset.ok)return;el.dataset.ok=1;el.querySelectorAll('b[data-n]').forEach(b=>{const n=+b.dataset.n;if(calmo()||!n){b.textContent=num(n);return}const t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/1400),e=1-Math.pow(1-k,3);b.textContent=num(n*e);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})};
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting&&en.intersectionRatio>.5){en.target.classList.add('vis');conta(en.target);const i=sl.indexOf(en.target);dots.forEach((d,j)=>d.classList.toggle('on',j===i))}}),{root:c,threshold:[.5,.6]});
  sl.forEach(s=>io.observe(s));setTimeout(()=>{if(!sl[0].classList.contains('vis')){sl.forEach(s=>{s.classList.add('vis');conta(s)})}},900);
}
function raccontoAutomatico(){
  const md=iso(new Date()).slice(5);if(md<'04-15'||md>'05-31')return;
  const k='gc_racconto_'+(new Date().getFullYear()-1);if(LS.get(k,false))return;LS.set(k,true);setTimeout(racconto,2500);
}

/* ======================================================================
   5) SIRI: «SEGNA UN APPUNTO»
   ====================================================================== */
async function siriIstruzioni(nuova){
  if(modoOff){toast('Serve la rete');return}
  const r=await sb.functions.invoke('notifiche',{body:{azione:'siri_chiave',nuova:!!nuova}});
  if(r.error||!r.data||!r.data.chiave){toast('Chiave non disponibile');return}
  const URL_F=SUPABASE_URL+'/functions/v1/notifiche',k=r.data.chiave;
  let o=$('#gxSiri');if(o)o.remove();
  o=D.createElement('div');o.id='gxSiri';o.className='gx6-ov';
  o.innerHTML='<div class="gx6-box"><div class="gx6-h"><b>«Ehi Siri, segna un appunto»</b><button type="button" class="ghost" data-c>Chiudi</button></div>'+
   '<p>Detti l’appunto a voce e arriva tra gli <b>Appunti da vedere</b>, con l’impianto riconosciuto se dici l’indirizzo (es. «Agilulfo 18, perdita al bruciatore»). Si prepara una volta sola nell’app <b>Comandi</b> dell’iPhone:</p>'+
   '<ol class="gx6-pass"><li>Apri <b>Comandi</b>, tocca <b>+</b> e chiama il comando <b>Segna un appunto</b>.</li>'+
   '<li>Aggiungi l’azione <b>Detta testo</b> (lingua: italiano).</li>'+
   '<li>Aggiungi <b>Ottieni contenuti dell’URL</b> e incolla questo indirizzo: <button type="button" class="chip" data-cp="u">Copia indirizzo</button><br>Tocca la freccia per le opzioni: <b>Metodo</b> POST · <b>Intestazioni</b>: aggiungi la chiave <code>x-chiave</code> con questo valore <button type="button" class="chip" data-cp="k">Copia chiave</button> · <b>Corpo richiesta</b>: JSON con due campi di testo: <code>azione</code> = <code>siri</code> e <code>testo</code> = <i>Testo dettato</i> (scegli la variabile).</li>'+
   '<li>Aggiungi <b>Pronuncia testo</b> con <i>Contenuti dell’URL</i>: Siri ti conferma dove l’ha salvato.</li>'+
   '<li>Prova: «Ehi Siri, segna un appunto».</li></ol>'+
   '<p class="muted">La chiave vale come una password: non condividerla. Se cambi telefono o temi che qualcuno l’abbia vista, rigenerala (quella vecchia smette di funzionare). <button type="button" class="ghost mini" data-n>Rigenera la chiave</button></p></div>';
  D.body.appendChild(o);D.documentElement.classList.add('gx-noscroll');
  const chiudi=()=>{o.remove();D.documentElement.classList.remove('gx-noscroll')};o.querySelector('[data-c]').onclick=chiudi;o.onclick=e=>{if(e.target===o)chiudi()};
  o.querySelectorAll('[data-cp]').forEach(b=>b.onclick=async()=>{const v=b.dataset.cp==='u'?URL_F:k;try{await navigator.clipboard.writeText(v);toast('Copiato')}catch(e){prompt('Copia da qui:',v)}});
  o.querySelector('[data-n]').onclick=()=>{if(confirm('Rigenero la chiave? Il comando di Siri andrà aggiornato con quella nuova.')){chiudi();siriIstruzioni(true)}};
}

/* ======================================================================
   aggancio
   ====================================================================== */
function opzioniAltro(){
  if(corrente!=='altro')return;const ch=D.querySelector('#main .chips');if(!ch||ch.querySelector('.gx6-o'))return;
  ch.insertAdjacentHTML('beforeend','<button type="button" class="chip gx6-o gx6-r">'+ico('fiamma')+' Il racconto della stagione</button><button type="button" class="chip gx6-o gx6-s">'+ico('appunti')+' Siri: segna un appunto</button><button type="button" class="chip gx6-o gx6-p">'+ico('impianti')+' Pagella delle centrali</button>');
  ch.querySelector('.gx6-r').onclick=racconto;ch.querySelector('.gx6-s').onclick=()=>siriIstruzioni(false);ch.querySelector('.gx6-p').onclick=apriPagella;
}
function chipImpianti(){
  if(corrente!=='impianti')return;const ch=D.querySelector('#main .chips.fb');if(!ch||ch.querySelector('.gx6-pi'))return;
  const b=D.createElement('button');b.type='button';b.className='chip gx6-pi';b.innerHTML=ico('impianti')+' Pagella delle centrali';b.onclick=apriPagella;ch.appendChild(b);
}
const _dis=disegna;
disegna=function(){const r=_dis.apply(this,arguments);try{agganciaGesti()}catch(e){}return r};
let tO=null,primo=true;
new MutationObserver(()=>{clearTimeout(tO);tO=setTimeout(()=>{try{
  opzioniAltro();chipImpianti();pagellaInScheda();pulsanteMappa();agganciaGesti();
  if(primo&&utente&&corrente==='oggi'&&$('#home')){primo=false;raccontoAutomatico()}
}catch(e){}},90)}).observe(D.body,{childList:true,subtree:true});

const st=D.createElement('style');
st.textContent=
/* annulla */
'#gxUndo{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));z-index:2700;transform:translate(-50%,160%);transition:transform .3s cubic-bezier(.2,.9,.25,1.15);display:flex;align-items:center;gap:14px;padding:10px 10px 10px 16px;border-radius:14px;background:#26160d;color:#fdebd3;border:1px solid #6b3a1c;box-shadow:0 12px 30px rgba(0,0,0,.45);overflow:hidden}#gxUndo.su{transform:translate(-50%,0)}'+
'#gxUndo button{padding:6px 14px!important}#gxUndo i{position:absolute;left:0;bottom:0;height:3px;background:#ff8a1f;width:100%;animation:gx6u 3s linear forwards}@keyframes gx6u{to{width:0}}'+
/* gesti */
'tr.row.gx-swr{box-shadow:inset 6px 0 0 #2e9e5b;background:rgba(46,158,91,.12)!important}tr.row.gx-swl{box-shadow:inset -6px 0 0 #5cc3e6;background:rgba(92,195,230,.12)!important}tr.row.gx-swok{filter:brightness(1.15)}.gx-gh6{font-size:13px;margin:.2rem 0 .6rem}.gx-gh6 button{margin-left:6px}'+
/* overlay comune */
'.gx6-ov{position:fixed;inset:0;z-index:2800;background:rgba(10,5,2,.6);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;justify-content:center;align-items:flex-start;padding:max(6vh,env(safe-area-inset-top)) 10px 10px;overflow:auto;animation:gx6in .2s ease-out}@keyframes gx6in{from{opacity:0}}'+
'.gx6-box{width:min(680px,100%);border-radius:20px;background:#26160d;color:#fdebd3;border:1px solid #6b3a1c;box-shadow:0 30px 60px rgba(0,0,0,.5);padding:16px 18px;max-height:none}.gx6-h{display:flex;align-items:center;gap:10px;margin-bottom:8px}.gx6-h b{flex:1;font:600 20px Barlow,system-ui,sans-serif}'+
'.gx6-sum{display:flex;gap:14px;align-items:center;margin:6px 0 12px}.gx6-sum b{display:block;font-size:18px}.gx6-sum span{font-size:13px;opacity:.8}'+
'.gx6-dist{display:flex;height:12px;border-radius:6px;overflow:hidden;gap:2px;margin-bottom:6px}.gx6-dist span{background:var(--c);transform-origin:left;animation:gx6d .9s cubic-bezier(.2,.8,.2,1) both}@keyframes gx6d{from{transform:scaleX(0)}}'+
'.gx6-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;margin:4px 0 10px}.gx6-leg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px}'+
'.gx6-lst{list-style:none;margin:0;padding:0}.gx6-lst li{display:flex;gap:12px;align-items:flex-start;padding:10px;border-radius:12px;cursor:pointer;animation:gx6up .4s cubic-bezier(.2,.8,.2,1) calc(var(--i)*40ms) both}.gx6-lst li:hover,.gx6-lst li:active{background:rgba(255,138,31,.1)}@keyframes gx6up{from{opacity:0;transform:translateY(8px)}}'+
'.gx6-lst b{display:block}.gx6-lst small{display:block;font-size:12px;color:#ffb35c}.gx6-lst span{display:block;font-size:13px;opacity:.85}.gx-ring{flex:none}.gx-ringa{animation:gx6r 1s cubic-bezier(.2,.8,.2,1) both}@keyframes gx6r{from{stroke-dasharray:0 var(--L)}}.gx6-nota{font-size:12px}'+
'.gx6-ps{display:flex;gap:12px;align-items:center;margin:.3rem 0 .6rem;padding:8px 12px;border-radius:14px;background:rgba(150,120,95,.1)}.gx6-ps b{display:block}.gx6-ps span{display:block;font-size:13px;opacity:.85}'+
'.gx6-pass{padding-left:20px}.gx6-pass li{margin:8px 0;line-height:1.5}.gx6-pass code{background:rgba(255,255,255,.08);padding:1px 6px;border-radius:6px}'+
/* racconto */
'.gx6-st{position:fixed;inset:0;z-index:2900;background:#0d0705;color:#fdebd3;animation:gx6in .3s ease-out}'+
'.gx6-stc{position:absolute;inset:0;overflow-y:auto;scroll-snap-type:y mandatory;-webkit-overflow-scrolling:touch}'+
'.gx6-sl{min-height:100%;height:100%;scroll-snap-align:start;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:40px 28px;text-align:center;position:relative;background:radial-gradient(circle at 50% 40%,rgba(255,138,31,.22),transparent 60%)}'+
'.gx6-sl>*{opacity:0;transform:translateY(16px);transition:opacity .7s,transform .7s cubic-bezier(.2,.8,.2,1)}.gx6-sl.vis>*{opacity:1;transform:none}.gx6-sl.vis>*:nth-child(2){transition-delay:.12s}.gx6-sl.vis>*:nth-child(3){transition-delay:.24s}.gx6-sl.vis>*:nth-child(4){transition-delay:.36s}.gx6-sl.vis>*:nth-child(5){transition-delay:.48s}'+
'.gx6-sl small{font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:#ffb35c}.gx6-sl h2{margin:0;font:700 clamp(44px,13vw,96px)/1 "Barlow Condensed",Barlow,sans-serif;color:#ffc247}.gx6-sl p{margin:0;font-size:19px}.gx6-sl em{font-style:normal;opacity:.6;margin-top:24px;animation:gx6b 1.6s ease-in-out infinite}@keyframes gx6b{50%{transform:translateY(6px)}}'+
'.gx6-cold{background:radial-gradient(circle at 50% 40%,rgba(92,195,230,.25),transparent 60%)}.gx6-cold h2{color:#9adcf2}'+
'.gx6-due{display:flex;gap:40px;flex-wrap:wrap;justify-content:center}'+
'.gx6-bar{width:min(420px,80%);height:14px;border-radius:7px;background:rgba(255,255,255,.08);overflow:hidden}.gx6-bar i{display:block;height:100%;width:0;border-radius:7px;background:linear-gradient(90deg,#ff5a1f,#ffc247);transition:width 1.6s cubic-bezier(.2,.8,.2,1) .3s}.gx6-sl.vis .gx6-bar i{width:var(--w)}'+
'.gx6-fl{width:70px;height:88px;filter:drop-shadow(0 0 24px rgba(255,138,31,.7));transform-origin:50% 100%;animation:gx6f 2.2s ease-in-out infinite}@keyframes gx6f{50%{transform:scale(1.05,1.1)}}.gx6-load{opacity:1}.gx6-load>*{opacity:1!important;transform:none!important}'+
'.gx6-x{position:fixed;top:calc(10px + env(safe-area-inset-top));right:10px;z-index:2;padding:6px 12px!important}.gx6-dots{position:fixed;right:10px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:6px}.gx6-dots i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.25);transition:all .3s}.gx6-dots i.on{background:#ff8a1f;height:18px;border-radius:3px}'+
'@media (prefers-reduced-motion:reduce){#gxUndo i,.gx6-dist span,.gx6-lst li,.gx-ringa,.gx6-fl,.gx6-sl em{animation:none!important}.gx6-sl>*{opacity:1;transform:none;transition:none}}';
D.head.appendChild(st);
})();
