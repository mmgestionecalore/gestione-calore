/* Gestione Calore – funzioni aggiuntive (dicembre 2026):
   1) Appunti di sopralluogo anche senza rete (coda sul telefono, invio automatico)
   2) Qualità dei dati
   3) Link diretti e tasto Indietro
   4) Ricerca anche senza rete
   5) Scadenze nel calendario del telefono (collegamento che si aggiorna da solo)
   6) Gradi giorno (ARPA Lombardia, Milano Lambrate)
   Si appoggia alle funzioni di app.js, che restano invariate. */
(function(){
'use strict';
if(typeof MODULI==='undefined')return;
const W=window;

/* ---------- icone e sezioni nuove ---------- */
IC.appunti='<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>';
IC.qualita='<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>';
IC.tc_mobile='<rect x="6.5" y="2" width="11" height="20" rx="2.5"/><path d="M9 12h1.5l1.2-3 1.6 6 1.2-3H15M11 19h2"/>';
IC.tc_cloud='<path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5 4 4 0 0 1 17.5 18z"/><path d="M12 15v-4M10 13l2-2 2 2"/>';
IC.tc_monitor='<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4M6 11h2.5l1.5-3 2 5 1.5-2H18"/>';
IC.tc_bolt='<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>';
IC.tc_gauge='<path d="M4.5 17a8.5 8.5 0 1 1 15 0"/><path d="M12 14l4-5M12 14h.01M7 17h10"/>';
IC.telecontrollo='<circle cx="12" cy="11" r="2"/><path d="M12 13v8M8 21h8M7.8 6.8a6 6 0 0 0 0 8.4M16.2 6.8a6 6 0 0 1 0 8.4M4.9 3.9a10 10 0 0 0 0 14.2M19.1 3.9a10 10 0 0 1 0 14.2"/>';
IC.gradi='<path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>';
IC.foto='<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>';
IC.cal='<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>';

MODULI.appunti={nome:'Appunti',tab:'appunti',ord:['creato_il',false],
  glob:r=>(r.impianto?r.impianto+' · ':'')+String(r.testo||'').replace(/\s+/g,' ').slice(0,90),
  campi:[{k:'testo',l:'Appunto',t:'long',list:1,rows:6},{k:'impianto',l:'Impianto (indirizzo)',t:'text',list:1},{k:'stato',l:'Stato',t:'sel',o:['Da vedere','Visto'],list:1}]};
/* «Appunti» subito dopo «Da fare» nel menu */
(function(){const ks=Object.keys(MODULI),i=ks.indexOf('attivita');if(i<0)return;const dopo=ks.slice(i+1).filter(k=>k!=='appunti'),tmp={};dopo.forEach(k=>{tmp[k]=MODULI[k];delete MODULI[k]});const a=MODULI.appunti;delete MODULI.appunti;MODULI.appunti=a;dopo.forEach(k=>{MODULI[k]=tmp[k]})})();
if(TABELLE.indexOf('appunti')<0)TABELLE.push('appunti');

const VISTE={appunti:vistaAppunti,qualita:vistaQualita,gradi:vistaGradi,telecontrollo:()=>vistaTelecontrollo()};
window.GCV=VISTE;
const NOTE_K=['oggi','hub','mappa','contabilita','altro','riferimenti'];
/* Memoria operativa e Registro modifiche passano sotto «Altro»; Telecontrollo ha un suo pulsante nella barra */
if(MODULI.memoria)MODULI.memoria.altro=1;
if(MODULI.registro)MODULI.registro.altro=1;
(function(){const nav=document.getElementById('nav');if(!nav)return;
  const metti=()=>{const alt=nav.querySelector('button[data-k=altro]');if(!alt||nav.querySelector('button[data-k=telecontrollo]'))return;
    const b=document.createElement('button');b.innerHTML=ico('telecontrollo')+'<span>Telecontrollo</span>';b.dataset.k='telecontrollo';b.onclick=()=>apri('telecontrollo');nav.insertBefore(b,alt)};
  new MutationObserver(metti).observe(nav,{childList:true});metti()})();

function preparaVista(k){
  try{schedaCt=null}catch(e){}
  corrente=k;sort=null;limite=LIM;$('#search').value='';$('#main').removeAttribute('data-hub');glFont();
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.k===(k==='appunti'||k==='telecontrollo'||k==='letture'?k:'altro')));
}

/* ======================================================================
   3) LINK DIRETTI E TASTO INDIETRO
   ====================================================================== */
let daStoria=false,hashDlg=null,chiudiTimer=null,chiusoDaStoria=false,ignoraPop=0;
const rottaValida=k=>!!(MODULI[k]&&!MODULI[k].nascosto)||VISTE[k]||NOTE_K.indexOf(k)>=0;
function vaiHash(h){
  if(daStoria)return;
  if(location.hash===h)return;
  const d=$('#dlg');
  if(d&&d.open&&history.state&&history.state.dlg){history.replaceState({gc:1},'',h);return}
  history.pushState({gc:1},'',h);
}
const _apri=apri;
apri=async function(k){
  vaiHash('#'+k);
  if(VISTE[k]){preparaVista(k);return VISTE[k]()}
  docProgressivo=k==='documenti';
  try{return await _apri(k)}finally{docProgressivo=false}
};
const _scheda=scheda;
scheda=async function(r){if(r&&r.indirizzo)hashDlg='#impianti/'+encodeURIComponent(r.indirizzo);const x=await _scheda(r);try{await appuntiInScheda(r)}catch(e){}return x};
const _apriSchedaCt=apriSchedaCt;
apriSchedaCt=function(r){if(r&&r.id!=null)vaiHash('#contratti/'+encodeURIComponent(r.id));return _apriSchedaCt(r)};
const _modulo=modulo;
modulo=function(r,tab,dopo){const k=tab||corrente;if(r&&r.id&&MODULI[k]&&!$('#dlg').open)hashDlg='#'+k+'/'+encodeURIComponent(r.id);return _modulo(r,tab,dopo)};

/* la finestra (scheda impianto, modifica…) conta come un passo: Indietro la chiude */
function osservaDialogo(){
  const d=$('#dlg');if(!d||d.__gcOss)return;d.__gcOss=1;
  new MutationObserver(()=>{
    if(d.open){
      if(chiudiTimer){clearTimeout(chiudiTimer);chiudiTimer=null}
      const h=hashDlg||location.hash||'#'+corrente;hashDlg=null;
      if(history.state&&history.state.dlg)history.replaceState({dlg:1},'',h);
      else history.pushState({dlg:1},'',h);
    }else{
      if(chiusoDaStoria){chiusoDaStoria=false;return}
      if(!(history.state&&history.state.dlg))return;
      chiudiTimer=setTimeout(()=>{chiudiTimer=null;if(!d.open&&history.state&&history.state.dlg){ignoraPop++;history.back()}},250);
    }
  }).observe(d,{attributes:true,attributeFilter:['open']});
}
function leggiHash(){
  const h=decodeURIComponent((location.hash||'').slice(1));
  if(!h||/access_token|refresh_token|error_description|type=/.test(h))return null;
  const i=h.indexOf('/');return i<0?{k:h,x:null}:{k:h.slice(0,i),x:h.slice(i+1)};
}
async function vaiARotta(rt){
  if(!rt||!rottaValida(rt.k))return;
  daStoria=true;
  try{
    if(rt.k==='impianti'&&rt.x){
      if(corrente!=='impianti')await apri('impianti');
      const row=(dati||[]).find(r=>r.indirizzo===rt.x);if(row){corrente='impianti';await scheda(row)}
    }else if(rt.k==='contratti'&&rt.x){
      if(corrente!=='contratti')await apri('contratti');
      const row=(dati||[]).find(r=>String(r.id)===rt.x);if(row)apriSchedaCt(row);
    }else if(rt.x&&MODULI[rt.k]&&MODULI[rt.k].tab){
      if(corrente!==rt.k)await apri(rt.k);
      let row=(dati||[]).find(r=>String(r.id)===rt.x);
      if(!row){const q=await sb.from(MODULI[rt.k].tab).select('*').eq('id',rt.x).maybeSingle();row=q.data}
      if(row)modulo(row,rt.k);
    }else{
      if(corrente==='contratti'&&schedaCt!=null&&rt.k==='contratti'){schedaCt=null;disegna()}
      else await apri(rt.k);
    }
  }finally{daStoria=false}
}
W.addEventListener('popstate',async()=>{
  if(ignoraPop>0){ignoraPop--;return}
  const d=$('#dlg');
  if(d&&d.open){chiusoDaStoria=true;d.close();return}
  if(!utente)return;
  const rt=leggiHash();if(rt)vaiARotta(rt);
});

/* ======================================================================
   1) APPUNTI DI SOPRALLUOGO (anche senza rete)
   ====================================================================== */
const DB_NOME='gc-appunti';
function idb(){return new Promise((ok,ko)=>{const r=indexedDB.open(DB_NOME,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('coda'))r.result.createObjectStore('coda',{keyPath:'id'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)})}
async function idbOp(modo,fn){const d=await idb();return new Promise((ok,ko)=>{const t=d.transaction('coda',modo),s=t.objectStore('coda'),q=fn(s);t.oncomplete=()=>{ok(q&&q.result);d.close()};t.onerror=()=>{ko(t.error);d.close()}})}
const codaTutti=()=>idbOp('readonly',s=>s.getAll()).then(x=>x||[]).catch(()=>[]);
const codaMetti=it=>idbOp('readwrite',s=>s.put(it));
const codaTogli=id=>idbOp('readwrite',s=>s.delete(id));
const nuovoId=()=>(crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=crypto.getRandomValues(new Uint8Array(1))[0]&15;return(c==='x'?r:(r&3|8)).toString(16)}));

/* foto ridotte a 1600 px, JPEG ~0,72: 200-400 KB l'una */
async function riduciFoto(file){
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=url});
    const M=1600,s=Math.min(1,M/Math.max(img.naturalWidth,img.naturalHeight));
    const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*s);c.height=Math.round(img.naturalHeight*s);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    const b=await new Promise(ok=>c.toBlob(ok,'image/jpeg',0.72));
    return await b.arrayBuffer();
  }finally{URL.revokeObjectURL(url)}
}

let inviando=false;
async function inviaCoda(silenzioso){
  if(inviando||!utente||navigator.onLine===false)return 0;
  inviando=true;let n=0,err=null;
  try{
    for(const it of await codaTutti()){
      try{
        const paths=[];
        for(let i=0;i<(it.foto||[]).length;i++){
          const p=it.id+'/'+(i+1)+'.jpg';
          const{error}=await sb.storage.from('appunti').upload(p,new Blob([it.foto[i]],{type:'image/jpeg'}),{upsert:true,contentType:'image/jpeg'});
          if(error)throw error;paths.push(p);
        }
        const{error}=await sb.from('appunti').upsert({id:it.id,creato_il:it.creato_il,impianto:it.impianto||null,testo:it.testo,foto:paths},{onConflict:'id',ignoreDuplicates:true});
        if(error)throw error;
        await codaTogli(it.id);n++;
      }catch(e){err=e;break}
    }
  }finally{inviando=false}
  await badgeCoda();
  if(n&&!silenzioso)toast(n===1?'Appunto inviato':n+' appunti inviati');
  if(n&&corrente==='appunti')vistaAppunti();
  if(err&&!silenzioso&&navigator.onLine!==false)toast('Invio non riuscito: riprovo più tardi');
  return n;
}
async function badgeCoda(){
  const b=$('#apb');if(!b)return;const n=(await codaTutti()).length;
  let s=b.querySelector('.apn');if(!s){s=document.createElement('span');s.className='apn';b.appendChild(s)}
  s.textContent=n?String(n):'';s.style.display=n?'':'none';b.title=n?n+' appunti sul telefono in attesa di invio':'Nuovo appunto di sopralluogo';
}
W.addEventListener('online',()=>{if(!modoOff)setTimeout(()=>inviaCoda(),1500)});
setInterval(()=>{if(utente&&!modoOff&&navigator.onLine!==false)inviaCoda(true)},90000);

function nuovoAppunto(imp){
  const f=$('#dform'),d=$('#dlg');hashDlg=location.hash||'#'+corrente;
  f.innerHTML='<h3>Nuovo appunto di sopralluogo</h3>'+
    '<label>Impianto (indirizzo)<input name="impianto" list="ind" autocomplete="off" value="'+esc(imp||'')+'" placeholder="Scrivi o scegli l’indirizzo"></label>'+
    '<label>Appunto<textarea name="testo" rows="6" required placeholder="Cosa hai visto, cosa manca, cosa chiedere alla ditta…"></textarea></label>'+
    '<label class="apf">'+ico('foto')+' Foto (facoltative, fino a 6)<input name="foto" type="file" accept="image/*" multiple></label><div id="apprev" class="apth"></div>'+
    '<p class="muted" style="font-size:13px">Senza campo l’appunto resta sul telefono e parte da solo appena torna la rete.</p>'+
    '<p class="msg" id="apMsg"></p>'+
    '<div class="acts"><button type="button" class="ghost" id="ann">Annulla</button><button type="submit" id="apSalva">Salva appunto</button></div>';
  if(!d.open)d.showModal();
  $('#ann').onclick=()=>d.close();
  d.addEventListener('close',()=>{f.onsubmit=null},{once:true});
  const fi=f.elements.foto;
  fi.onchange=()=>{const p=$('#apprev');p.innerHTML='';[...fi.files].slice(0,6).forEach(x=>{const u=URL.createObjectURL(x);const im=document.createElement('img');im.src=u;im.onload=()=>URL.revokeObjectURL(u);p.appendChild(im)});if(fi.files.length>6)$('#apMsg').textContent='Tengo solo le prime 6 foto.'};
  f.onsubmit=async ev=>{
    ev.preventDefault();
    const testo=f.elements.testo.value.trim();if(!testo){$('#apMsg').textContent='Scrivi l’appunto.';return}
    const b=$('#apSalva');b.disabled=true;b.textContent='Salvo…';
    try{
      const foto=[];for(const x of [...fi.files].slice(0,6))foto.push(await riduciFoto(x));
      await codaMetti({id:nuovoId(),creato_il:new Date().toISOString(),impianto:f.elements.impianto.value.trim(),testo,foto});
    }catch(e){b.disabled=false;b.textContent='Salva appunto';$('#apMsg').textContent='Non sono riuscito a salvare sul telefono: '+(e&&e.message||e);return}
    d.close();await badgeCoda();
    if(modoOff||navigator.onLine===false){toast('Appunto salvato sul telefono: parte appena c’è campo');if(corrente==='appunti')vistaAppunti();return}
    const n=await inviaCoda(true);
    toast(n?'Appunto salvato':'Appunto salvato sul telefono: lo invio appena possibile');
    if(corrente==='appunti')vistaAppunti();
  };
}

const fotoCache={};
async function fotoUrl(p){
  if(fotoCache[p])return fotoCache[p];
  const{data,error}=await sb.storage.from('appunti').download(p);
  if(error||!data)return null;
  return fotoCache[p]=URL.createObjectURL(data);
}
function caricaMiniature(radice){
  radice.querySelectorAll('img[data-fp]').forEach(async im=>{const u=await fotoUrl(im.dataset.fp);if(u)im.src=u;else im.alt='foto non disponibile senza rete'});
  radice.querySelectorAll('img[data-fp],img[data-fl]').forEach(im=>im.onclick=()=>mostraFoto(im.src));
}
function mostraFoto(src){
  if(!src)return;
  const o=document.createElement('div');o.className='aplb';o.innerHTML='<img alt="Foto dell’appunto"><button type="button" class="ghost">Chiudi</button>';
  o.querySelector('img').src=src;o.onclick=()=>o.remove();document.body.appendChild(o);
}
function cardAppunto(r,inCoda){
  const foto=inCoda?(r.foto||[]).map((b,i)=>'<img data-fl="1" data-i="'+i+'" alt="Foto">').join(''):(r.foto||[]).map(p=>'<img data-fp="'+esc(p)+'" alt="Foto">').join('');
  return '<div class="card apc'+(inCoda?' apq':'')+(r.stato==='Visto'?' apv':'')+'" data-id="'+esc(r.id)+'">'+
    '<div class="aph"><span>'+fmtDT(r.creato_il)+'</span>'+(r.impianto?'<a href="#" data-imp="'+esc(r.impianto)+'">'+esc(r.impianto)+'</a>':'<span class="muted">senza impianto</span>')+
    (inCoda?'<span class="apst q">Sul telefono, da inviare</span>':'<span class="apst '+(r.stato==='Visto'?'ok':'da')+'">'+esc(r.stato||'Da vedere')+'</span>')+'</div>'+
    '<div class="apt">'+esc(r.testo||'').replace(/\n/g,'<br>')+'</div>'+(foto?'<div class="apth">'+foto+'</div>':'')+
    '<div class="apa">'+(inCoda?'<button type="button" class="ghost mini" data-qdel>Elimina dal telefono</button>':
      '<span class="muted" style="font-size:12px;margin-right:auto">'+esc(r.creato_da||'')+'</span><button type="button" class="ghost mini" data-vis>'+(r.stato==='Visto'?'Rimetti da vedere':'Segna come visto')+'</button><button type="button" class="ghost mini" data-mod>Modifica</button><button type="button" class="ghost mini" data-del>Elimina</button>')+'</div></div>';
}
function legaCard(radice,righe,coda,rientro){
  radice.querySelectorAll('[data-imp]').forEach(a=>a.onclick=async e=>{e.preventDefault();await apri('impianti');const row=(dati||[]).find(x=>x.indirizzo===a.dataset.imp);if(row){corrente='impianti';scheda(row)}else toast('Indirizzo non trovato nel Parco impianti')});
  radice.querySelectorAll('.apc').forEach(c=>{
    const id=c.dataset.id,r=righe.find(x=>x.id===id),q=coda.find(x=>x.id===id);
    if(q)c.querySelectorAll('img[data-fl]').forEach(im=>{const u=URL.createObjectURL(new Blob([q.foto[+im.dataset.i]],{type:'image/jpeg'}));im.src=u});
    const bq=c.querySelector('[data-qdel]');if(bq)bq.onclick=async()=>{if(!confirm('Eliminare questo appunto dal telefono? Non è ancora stato inviato.'))return;await codaTogli(id);await badgeCoda();rientro()};
    if(!r)return;
    c.querySelector('[data-vis]').onclick=async()=>{if(modoOff){toast('Senza rete non si può modificare');return}const{error}=await sb.from('appunti').update({stato:r.stato==='Visto'?'Da vedere':'Visto'}).eq('id',id);if(error)alert(error.message);rientro()};
    c.querySelector('[data-mod]').onclick=()=>{if(modoOff){toast('Senza rete non si può modificare');return}modulo(r,'appunti',rientro)};
    c.querySelector('[data-del]').onclick=async()=>{if(modoOff){toast('Senza rete non si può eliminare');return}if(!confirm('Eliminare definitivamente questo appunto e le sue foto?'))return;if((r.foto||[]).length)await sb.storage.from('appunti').remove(r.foto);const{error}=await sb.from('appunti').delete().eq('id',id);if(error)alert(error.message);rientro()};
  });
  caricaMiniature(radice);
}
let filtroAp='da';
async function vistaAppunti(){
  if(corrente!=='appunti')return;
  const[q,coda]=await Promise.all([sb.from('appunti').select('*').order('creato_il',{ascending:false}),codaTutti()]);
  if(corrente!=='appunti')return;
  const tutti=q.data||[],qs=$('#search').value.trim().toLowerCase();
  const filtra=r=>!qs||(String(r.testo||'')+' '+String(r.impianto||'')).toLowerCase().includes(qs);
  const daV=tutti.filter(r=>r.stato!=='Visto').length;
  const righe=tutti.filter(r=>filtroAp==='tutti'||(filtroAp==='da'?r.stato!=='Visto':r.stato==='Visto')).filter(filtra);
  glSkin(true);
  let h=glHero({ic:'appunti',bl:'Appunti',kick:'Sopralluoghi',title:'Appunti di sopralluogo',sub:'Note e foto prese in centrale, anche senza campo',num:daV,lab:daV===1?'da vedere':'da vedere'});
  h+='<div class="chips fb"><button type="button" id="apNew">'+ico('appunti')+' Nuovo appunto</button><span class="sep"></span>'+
    [['da','Da vedere',daV],['visti','Visti',tutti.length-daV],['tutti','Tutti',tutti.length]].map(x=>'<button type="button" class="chip'+(filtroAp===x[0]?' on':'')+'" data-fa="'+x[0]+'">'+x[1]+' <span>'+x[2]+'</span></button>').join('')+
    (coda.length&&!modoOff?'<button type="button" class="chip" id="apInv">Invia ora i '+coda.length+' sul telefono</button>':'')+'</div>';
  if(q.error&&!modoOff)h+='<p class="late">Non riesco a leggere gli appunti: '+esc(q.error.message)+'</p>';
  if(coda.length)h+='<h3 class="gc-sec">Sul telefono, in attesa di invio <span class="muted">('+coda.length+')</span></h3>'+coda.filter(filtra).map(r=>cardAppunto(r,true)).join('');
  h+=righe.length?righe.map(r=>cardAppunto(r,false)).join(''):'<p class="muted">'+(tutti.length?'Nessun appunto in questo elenco.':'Ancora nessun appunto. Usa «Nuovo appunto» (anche dal pulsante in alto, sempre disponibile).')+'</p>';
  $('#main').innerHTML=h;
  $('#apNew').onclick=()=>nuovoAppunto('');
  const bi=$('#apInv');if(bi)bi.onclick=async()=>{bi.disabled=true;const n=await inviaCoda();if(!n)bi.disabled=false};
  document.querySelectorAll('[data-fa]').forEach(b=>b.onclick=()=>{filtroAp=b.dataset.fa;vistaAppunti()});
  legaCard($('#main'),tutti,coda,vistaAppunti);
}
async function appuntiInScheda(r){
  const a=r&&r.indirizzo,f=$('#dform');if(!a||!f||!$('#dlg').open)return;
  const[q,coda]=await Promise.all([sb.from('appunti').select('*').eq('impianto',a).order('creato_il',{ascending:false}),codaTutti()]);
  const cq=coda.filter(x=>x.impianto===a),rr=q.data||[];
  const acts=f.querySelector(':scope > .acts');if(!acts||f.querySelector('.ap-sch'))return;
  const box=document.createElement('div');box.className='ap-sch';
  box.innerHTML='<h4>Appunti di sopralluogo <span class="muted">('+(rr.length+cq.length)+')</span> <button type="button" class="ghost mini" id="apNewS">'+ico('appunti')+' Nuovo appunto</button></h4>'+
    (rr.length||cq.length?cq.map(x=>cardAppunto(x,true)).join('')+rr.slice(0,10).map(x=>cardAppunto(x,false)).join('')+(rr.length>10?'<p class="muted">Gli altri nella sezione Appunti.</p>':''):'<p class="muted">Nessuno.</p>');
  acts.before(box);
  box.querySelector('#apNewS').onclick=()=>nuovoAppunto(a);
  legaCard(box,rr,cq,()=>scheda(r));
}

/* ======================================================================
   2) QUALITÀ DEI DATI
   ====================================================================== */
const vuoto=v=>v==null||String(v).trim()==='';
async function tutto(tab,sel){let out=[],da=0;for(;;){const{data,error}=await sb.from(tab).select(sel||'*').range(da,da+999);if(error)return{error};out=out.concat(data||[]);if(!data||data.length<1000)break;da+=1000}return{data:out}}
async function contaSenzaIndirizzo(tab){
  const[t,v]=await Promise.all([sb.from(tab).select('*',{count:'exact',head:true}),sb.from(tab).select('*',{count:'exact',head:true}).or('indirizzo.is.null,indirizzo.eq.')]);
  if(t.error||v.error)return null;return{tot:t.count||0,senza:v.count||0};
}
async function vistaQualita(){
  glSkin(true);
  $('#main').innerHTML=glHero({ic:'qualita',bl:'Qualità',kick:'Controllo dei dati',title:'Qualità dei dati',sub:'Controllo in corso…',num:'…',lab:'da sistemare'});
  if(modoOff){$('#main').insertAdjacentHTML('beforeend','<p class="muted">Il controllo ha bisogno della rete.</p>');return}
  const[imp,sca,att,con,ctr,cen,apu]=await Promise.all([tutto('impianti'),tutto('scadenze'),tutto('attivita'),tutto('contatti'),tutto('contratti'),tutto('censimento','id,titolo,impianto'),tutto('appunti','id,creato_il,impianto,testo,stato')]);
  if(corrente!=='qualita')return;
  const I=imp.data||[],nI=new Set(I.map(r=>norm(r.indirizzo)));
  const fuoriAnagrafica=s=>{const p=String(s||'').split(/[;+]/).map(x=>x.trim()).filter(Boolean);return p.length&&p.some(x=>!nI.has(norm(x)))};
  const t=oggi(),C=[];
  const add=(gr,tit,k,rows,lab,peso)=>C.push({gr,tit,k,rows,lab,peso:peso||1});
  const dup=(rows,f)=>{const m={};rows.forEach(r=>{const x=norm(f(r));if(!x)return;(m[x]=m[x]||[]).push(r)});return Object.values(m).filter(a=>a.length>1).flat()};
  add('Parco impianti','Senza lotto','impianti',I.filter(r=>vuoto(r.lotto)),r=>r.indirizzo,3);
  add('Parco impianti','Senza tipologia','impianti',I.filter(r=>vuoto(r.tipologia)),r=>r.indirizzo);
  add('Parco impianti','Senza potenza (kW)','impianti',I.filter(r=>vuoto(r.potenza_kw)),r=>r.indirizzo);
  add('Parco impianti','Senza fornitore','impianti',I.filter(r=>vuoto(r.fornitore)),r=>r.indirizzo);
  add('Parco impianti','Senza Building Manager','impianti',I.filter(r=>vuoto(r.building_manager)),r=>r.indirizzo);
  add('Parco impianti','Indirizzi doppi (scritti in modo quasi uguale)','impianti',dup(I,r=>r.indirizzo),r=>r.indirizzo,3);
  const S=sca.data||[];
  add('Scadenze','Senza data','scadenze',S.filter(r=>vuoto(r.data)),r=>r.titolo,3);
  add('Scadenze','Passate e non segnate come fatte','scadenze',S.filter(r=>!r.fatto&&r.data&&r.data<t),r=>fmtD(r.data)+' · '+(r.titolo||''),3);
  add('Scadenze','Impianto non presente nel Parco impianti','scadenze',S.filter(r=>fuoriAnagrafica(r.impianto)),r=>(r.titolo||'')+' · '+r.impianto,2);
  const A=(att.data||[]).filter(r=>r.stato!=='Fatto');
  add('Da fare','Aperte senza scadenza','attivita',A.filter(r=>vuoto(r.scadenza)),r=>r.titolo);
  add('Da fare','Scadute e ancora aperte','attivita',A.filter(r=>r.scadenza&&r.scadenza<t),r=>fmtD(r.scadenza)+' · '+(r.titolo||''),2);
  const K=con.data||[];
  add('Contatti','Senza telefono né email','contatti',K.filter(r=>vuoto(r.telefono)&&vuoto(r.email)),r=>[r.nome,r.ente].filter(Boolean).join(' · '),2);
  add('Contatti','Nomi doppi','contatti',dup(K,r=>r.nome),r=>[r.nome,r.ente].filter(Boolean).join(' · '));
  const T=ctr.data||[];
  add('Contratti','Senza scadenza','contratti',T.filter(r=>vuoto(r.scadenza)),r=>r.nome,2);
  add('Contratti','Senza importo attuale','contratti',T.filter(r=>vuoto(r.importo_attuale)),r=>r.nome,2);
  add('Schede tecniche','Impianto non presente nel Parco impianti','censimento',(cen.data||[]).filter(r=>fuoriAnagrafica(r.impianto)),r=>(r.titolo||'')+' · '+(r.impianto||'—'),2);
  const lim30=new Date(Date.now()-30*864e5).toISOString();
  add('Appunti','Da vedere da più di 30 giorni','appunti',(apu.data||[]).filter(r=>r.stato!=='Visto'&&r.creato_il<lim30),r=>fmtD(String(r.creato_il).slice(0,10))+' · '+(r.impianto||'')+' · '+String(r.testo||'').slice(0,60));
  /* completezza dell'anagrafica impianti */
  const campiImp=['lotto','tipologia','potenza_kw','fornitore','building_manager'];
  const pieni=I.reduce((s,r)=>s+campiImp.filter(c=>!vuoto(r[c])).length,0),compl=I.length?Math.round(100*pieni/(I.length*campiImp.length)):0;
  const tot=C.reduce((s,c)=>s+c.rows.length,0);
  let h=glHero({ic:'qualita',bl:'Qualità',kick:'Controllo dei dati',title:'Qualità dei dati',sub:'Cosa manca o non torna, in ordine di importanza',sub2:'Anagrafica impianti compilata al '+compl+'%',num:tot,lab:tot===1?'cosa da sistemare':'cose da sistemare',bars:[{pct:compl,l:'Anagrafica impianti',r:'completa'}]});
  const gruppi=[...new Set(C.map(c=>c.gr))];
  C.sort((a,b)=>(b.rows.length?1:0)-(a.rows.length?1:0)||b.peso-a.peso||b.rows.length-a.rows.length);
  h+='<div class="qd">';
  for(const g of gruppi){
    const cs=C.filter(c=>c.gr===g);
    h+='<div class="card qd-g"><h3 class="ch">'+esc(g)+'</h3>'+cs.map((c,i)=>{const n=c.rows.length,id=C.indexOf(c);
      return n?'<details class="qd-i"><summary><span class="qd-n '+(c.peso>=3?'ko':c.peso>=2?'wa':'in')+'">'+n+'</span>'+esc(c.tit)+'</summary><ul class="lst">'+c.rows.slice(0,150).map((r,j)=>'<li><a href="#" data-q="'+id+'" data-j="'+j+'">'+esc(c.lab(r)||'(senza titolo)')+'</a></li>').join('')+(n>150?'<li class="muted">… e altri '+(n-150)+'</li>':'')+'</ul></details>':'<div class="qd-i ok"><span class="qd-n ok">✓</span>'+esc(c.tit)+'</div>'}).join('')+'</div>';
  }
  h+='<div class="card qd-g"><h3 class="ch">Schemi e disegni tecnici</h3><div id="qdDoc"><p class="muted">Conteggio in corso…</p></div></div></div>';
  h+='<p class="muted" style="font-size:13px">Clic su una voce per aprirla e correggerla. Il controllo si rifà ogni volta che apri questa pagina.</p>';
  $('#main').innerHTML=h;
  document.querySelectorAll('a[data-q]').forEach(a=>a.onclick=async e=>{e.preventDefault();const c=C[+a.dataset.q],r=c.rows[+a.dataset.j];
    if(c.k==='impianti'){corrente='impianti';await caricaDocTxtSicuro();scheda(r)}
    else if(c.k==='censimento'){const q=await sb.from('censimento').select('*').eq('id',r.id).maybeSingle();if(q.data)schedaCens(q.data,()=>apri('qualita'))}
    else if(c.k==='appunti'){const q=await sb.from('appunti').select('*').eq('id',r.id).maybeSingle();if(q.data)modulo(q.data,'appunti',()=>apri('qualita'))}
    else modulo(r,c.k,()=>apri('qualita'))});
  /* tabelle dei disegni: righe senza indirizzo */
  const DOC=[['doc_testi_disegni','Testi dei disegni'],['doc_simboli_disegni','Simboli dei disegni'],['doc_componenti','Componenti'],['doc_note_disegni','Note dei disegni'],['doc_documenti','Schemi (file)'],['doc_anomalie','Anomalie'],['doc_descrizione_centrale','Descrizioni di centrale']];
  const res=await Promise.all(DOC.map(d=>contaSenzaIndirizzo(d[0]).catch(()=>null)));
  const box=$('#qdDoc');if(!box)return;
  box.innerHTML=DOC.map((d,i)=>{const r=res[i];if(!r)return'';const p=r.tot?Math.round(100*r.senza/r.tot):0;return'<div class="qd-i'+(r.senza?'':' ok')+'"><span class="qd-n '+(r.senza?(p>20?'wa':'in'):'ok')+'">'+(r.senza?r.senza.toLocaleString('it-IT'):'✓')+'</span>'+esc(d[1])+' senza indirizzo <span class="muted">(su '+r.tot.toLocaleString('it-IT')+(r.senza?', '+p+'%':'')+')</span></div>'}).join('')+
    '<p class="muted" style="font-size:12px;margin:.4rem 0 0">Queste righe non compaiono nella scheda di nessun impianto finché non hanno l’indirizzo.</p>';
}
async function caricaDocTxtSicuro(){try{if(typeof caricaDocTxt==='function')await caricaDocTxt()}catch(e){}}

/* ======================================================================
   4) RICERCA ANCHE SENZA RETE (nei dati già salvati sul telefono)
   ====================================================================== */
const _ricercaGlobale=ricercaGlobale;
ricercaGlobale=async function(){
  if(!(modoOff||navigator.onLine===false))return _ricercaGlobale();
  const q=$('#search').value.trim().toLowerCase(),ris=$('#ris'),home=$('#home');if(!ris)return;
  if(q.length<2){ris.innerHTML='';home&&home.classList.remove('hidden');return}
  home&&home.classList.add('hidden');
  const perTab={};
  try{
    const c=await caches.open('gc-dati-v1');
    for(const rq of await c.keys()){
      const tab=new URL(rq.url).pathname.replace('/rest/v1/','');
      const k=Object.keys(MODULI).find(x=>MODULI[x].tab===tab);if(!k)continue;
      let arr;try{arr=await (await c.match(rq)).json()}catch(e){continue}
      if(!Array.isArray(arr))continue;
      const m=perTab[k]||(perTab[k]=new Map());arr.forEach(r=>{if(r&&r.id!=null)m.set(String(r.id),r)});
    }
  }catch(e){}
  const coda=(await codaTutti()).filter(r=>(r.testo+' '+r.impianto).toLowerCase().includes(q));
  let h='<p class="muted">Senza rete: cerco nei dati salvati sul telefono all’ultimo collegamento.</p>',n=0;const trovati={};
  for(const k of Object.keys(perTab)){
    const m=MODULI[k],righe=[...perTab[k].values()].filter(r=>m.campi.some(c=>(c.t==='text'||c.t==='long'||c.t==='sel')&&String(r[c.k]||'').toLowerCase().includes(q))).slice(0,30);
    if(!righe.length)continue;n+=righe.length;trovati[k]=righe;const cs=m.campi.filter(c=>c.list).slice(0,3);
    h+='<div class="card" style="margin-bottom:.8rem"><h3 style="margin-top:0">'+esc(m.nome)+' <span class="muted">('+righe.length+')</span></h3><ul class="lst">'+righe.map(r=>'<li><a href="#" data-ok="'+k+'" data-id="'+esc(r.id)+'">'+esc((m.glob?m.glob(r):cs.map(c=>r[c.k]).filter(Boolean).join(' · '))||'(senza titolo)')+'</a></li>').join('')+'</ul></div>';
  }
  if(coda.length){n+=coda.length;h+='<div class="card" style="margin-bottom:.8rem"><h3 style="margin-top:0">Appunti sul telefono <span class="muted">('+coda.length+')</span></h3><ul class="lst">'+coda.map(r=>'<li>'+esc((r.impianto?r.impianto+' · ':'')+r.testo.slice(0,90))+'</li>').join('')+'</ul></div>'}
  ris.innerHTML=n?h:h+'<p class="muted">Nessun risultato nei dati salvati.</p>';
  ris.querySelectorAll('a[data-ok]').forEach(a=>a.onclick=e=>{e.preventDefault();const k=a.dataset.ok,r=trovati[k].find(x=>String(x.id)===a.dataset.id);if(!r)return;corrente=k;if(MODULI[k].dossier)scheda(r);else if(MODULI[k].vista)schedaCens(r,()=>apri('oggi'));else modulo(r,k,()=>apri('oggi'))});
};

/* ======================================================================
   5) SCADENZE NEL CALENDARIO DEL TELEFONO (collegamento che si aggiorna)
   ====================================================================== */
const CAL_FN='https://orshrzyzcwnbvzukpbyx.supabase.co/functions/v1/calendario';
async function calendarioLive(){
  if(modoOff){toast('Serve la rete');return}
  const f=$('#dform'),d=$('#dlg');
  const q=await sb.from('impostazioni').select('valore').eq('chiave','calendario_chiave').maybeSingle();
  let k=q.data&&q.data.valore;
  const disegnaCal=()=>{
    const url=CAL_FN+'?k='+encodeURIComponent(k||'');
    f.innerHTML='<h3>Scadenze nel calendario del telefono</h3>'+
      (k?'<p>Aggiungi questo collegamento al calendario <b>una sola volta</b>: scadenze e «Da fare» si aggiornano da soli (di solito entro qualche ora).</p>'+
        '<p><a class="btn" href="'+esc(url.replace(/^https:/,'webcal:'))+'">'+ico('cal')+' Aggiungi al calendario (iPhone)</a></p>'+
        '<label>Collegamento da copiare (Google Calendar, Outlook…)<input readonly id="calUrl" value="'+esc(url)+'"></label>'+
        '<div class="chips"><button type="button" class="chip" id="calCopia">Copia</button></div>'+
        '<p class="muted" style="font-size:13px">Il collegamento contiene una chiave segreta: non condividerlo. Se finisce in mano ad altri, premi «Cambia chiave»: il vecchio smette subito di funzionare (poi va aggiunto di nuovo sui vostri telefoni).</p>'
       :'<p>Crea il collegamento: poi lo aggiungi una volta al calendario e le scadenze si aggiornano da sole.</p>')+
      '<p class="msg" id="calMsg"></p><div class="acts">'+(k?'<button type="button" class="danger" id="calNew">Cambia chiave</button>':'')+'<button type="button" class="ghost" id="ann">Chiudi</button>'+(k?'':'<button type="button" id="calNew">Crea collegamento</button>')+'</div>';
    $('#ann').onclick=()=>d.close();
    const cp=$('#calCopia');if(cp)cp.onclick=async()=>{try{await navigator.clipboard.writeText(url);toast('Collegamento copiato')}catch(e){$('#calUrl').select()}};
    $('#calNew').onclick=async()=>{
      if(k&&!confirm('Cambiare la chiave? Il collegamento attuale smetterà di funzionare su tutti i calendari.'))return;
      const nk=[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join('');
      const{error}=await sb.from('impostazioni').upsert({chiave:'calendario_chiave',valore:nk});
      if(error){$('#calMsg').textContent='Non riuscito: '+error.message;return}
      k=nk;disegnaCal();
    };
  };
  disegnaCal();if(!d.open)d.showModal();
}

/* ======================================================================
   6) GRADI GIORNO – ARPA Lombardia, stazione Milano Lambrate (sensore 2001, la stessa del file di storico)
   ====================================================================== */
const GG_URL='https://www.dati.lombardia.it/resource/647i-nhxk.json',GG_SENS='2001',GG_BASE=20,GG_CONV=2404,GG_KEY='gc_gg_v2';
const ggStag=d=>{const y=+d.slice(0,4),md=d.slice(5);return md>='10-15'?y:md<='04-15'?y-1:null};
async function ggDati(){
  let c={};try{c=JSON.parse(localStorage.getItem(GG_KEY)||'{}')}catch(e){}
  c.d=c.d||{};
  if(c.agg&&c.s&&Date.now()-c.agg<6*3600e3)return c;
  /* storico salvato nel database (il servizio regionale tiene solo gli ultimi mesi) */
  /* storico ARPA (file CONFRONTO, 4 stagioni): GG giornalieri già calcolati, caricati una volta nel database */
  if(!c.s||!Object.keys(c.s).length||Date.now()-(c.sAgg||0)>24*3600e3){try{const st=await tutto('gradi_giorno_storico','giorno,gg');if(st&&st.data&&st.data.length){c.s={};st.data.forEach(x=>{c.s[x.giorno]=Number(x.gg)});c.sAgg=Date.now()}}catch(e){}}
  const db=await tutto('gradi_giorno','giorno,t_media,misure'),inDb={};
  (db.data||[]).forEach(x=>{const v=[Number(x.t_media),x.misure];c.d[x.giorno]=v;inDb[x.giorno]=v});
  const giorni=Object.keys(inDb).sort(),ultimo=giorni.length?giorni[giorni.length-1]:null;
  const da=ultimo?(()=>{const x=new Date(ultimo+'T12:00:00Z');x.setUTCDate(x.getUTCDate()-2);return x.toISOString().slice(0,10)})():'2023-06-01';
  const p=new URLSearchParams({'$select':'date_trunc_ymd(data) as g,avg(valore) as t,count(*) as n','$where':"idsensore='"+GG_SENS+"' AND idoperatore='1' AND valore>-99 AND data>='"+da+"'",'$group':'g','$order':'g','$limit':'5000'});
  const r=await fetch(GG_URL+'?'+p.toString(),{headers:{Accept:'application/json'}});
  if(!r.ok)throw new Error('ARPA risponde '+r.status);
  const nuovi=[];
  (await r.json()).forEach(x=>{const g=String(x.g).slice(0,10),v=[Math.round(Number(x.t)*100)/100,Number(x.n)];if(!inDb[g]||inDb[g][0]!==v[0]||inDb[g][1]!==v[1])nuovi.push({giorno:g,t_media:v[0],misure:v[1]});c.d[g]=v});
  if(nuovi.length&&!modoOff)try{await sb.from('gradi_giorno').upsert(nuovi,{onConflict:'giorno'})}catch(e){}
  c.agg=Date.now();try{localStorage.setItem(GG_KEY,JSON.stringify(c))}catch(e){}
  return c;
}
function ggStagioni(d,st){
  const S={},mm={};
  Object.keys(st||{}).forEach(g=>{mm[g]=[null,999,st[g]]});
  Object.keys(d).forEach(g=>{mm[g]=d[g]});
  Object.keys(mm).sort().forEach(g=>{const s=ggStag(g);if(s==null)return;const x=mm[g],n=x[1];const o=S[s]||(S[s]={anno:s,gg:0,giorni:0,poveri:0,mesi:{},cum:[],arpa:0});
    const v=x.length>2?x[2]:(n>=100?Math.max(0,GG_BASE-x[0]):null);if(x.length>2)o.arpa++;if(v==null){o.poveri++;return}
    o.gg+=v;o.giorni++;const m=g.slice(5,7);o.mesi[m]=(o.mesi[m]||0)+v;
    const i0=Date.UTC(s,9,15),idx=Math.round((Date.UTC(+g.slice(0,4),+g.slice(5,7)-1,+g.slice(8,10))-i0)/864e5);o.cum[idx]=o.gg});
  Object.values(S).forEach(o=>{let last=0;for(let i=0;i<o.cum.length;i++){if(o.cum[i]==null)o.cum[i]=last;else last=o.cum[i]}});
  return S;
}
async function vistaTelecontrollo(modifica){
  glSkin(true);
  if(!document.getElementById('tcStyle')){const s=document.createElement('style');s.id='tcStyle';s.textContent=
    '.tc-ban{position:relative;overflow:hidden;display:flex;align-items:center;gap:1.2rem;padding:1.1rem 1.3rem;border-radius:16px;margin-top:1rem;border:1px solid rgba(255,170,70,.28);background:radial-gradient(120% 140% at 0% 0%,rgba(255,170,70,.22),rgba(255,120,40,.05) 55%,transparent),linear-gradient(135deg,rgba(255,255,255,.05),rgba(255,255,255,0))}'+
    '.tc-rad{position:relative;flex:0 0 86px;height:86px;display:grid;place-items:center}'+
    '.tc-rad i{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(255,170,70,.55);opacity:0;animation:tcOnda 3.6s ease-out infinite}'+
    '.tc-rad i:nth-child(2){animation-delay:1.2s}.tc-rad i:nth-child(3){animation-delay:2.4s}'+
    '.tc-rad b{position:relative;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,var(--btn1),var(--btn2));color:var(--onbtn,#2b1204);box-shadow:0 6px 18px rgba(255,140,40,.35)}'+
    '.tc-rad b svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'+
    '@keyframes tcOnda{0%{transform:scale(.45);opacity:.9}100%{transform:scale(1.15);opacity:0}}'+
    '.tc-ban h3{margin:0 0 .2rem;font-size:1.15rem}.tc-ban p{margin:0;opacity:.8;font-size:.92rem}'+
    '.tc-ban .tc-md{margin-left:auto;flex:0 0 auto}'+
    '.tc-gr{display:grid;gap:.9rem;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));margin-top:1rem}'+
    '.tc-t{position:relative;display:flex;align-items:center;gap:.95rem;padding:1.05rem 1.15rem;border-radius:16px;text-decoration:none;color:inherit;border:1px solid rgba(255,170,70,.25);background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.02));transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease;animation:tcEntra .5s ease both;animation-delay:var(--d,0ms)}'+
    '.tc-t:hover,.tc-t:focus-visible{transform:translateY(-3px);border-color:rgba(255,170,70,.75);box-shadow:0 10px 26px rgba(255,140,40,.22);outline:0}'+
    '.tc-ic{flex:0 0 52px;height:52px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(135deg,var(--btn1),var(--btn2));color:var(--onbtn,#2b1204)}'+
    '.tc-ic svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}'+
    '.tc-tx{display:flex;flex-direction:column;min-width:0;gap:.1rem}.tc-tx b{font-size:1.08rem}.tc-tx small{opacity:.85;font-size:.86rem}.tc-tx em{font-style:normal;opacity:.55;font-size:.76rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
    '.tc-go{margin-left:auto;font-size:1.3rem;opacity:.6;transition:transform .18s ease,opacity .18s ease}.tc-t:hover .tc-go{transform:translate(3px,-3px);opacity:1}'+
    '@keyframes tcEntra{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}'+
    '.tc-row{border:1px solid rgba(255,170,70,.25);border-radius:14px;padding:.9rem 1rem;margin-top:.8rem;display:grid;gap:.5rem}'+
    '.tc-row input{width:100%;box-sizing:border-box}.tc-row label{font-size:.78rem;opacity:.7;display:block;margin-bottom:.15rem}'+
    '.tc-bt{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.2rem}'+
    '.tc-w{display:flex;flex-direction:column;gap:.45rem}.tc-cr{display:flex;flex-wrap:wrap;gap:.45rem}'+
    '.tc-cp{display:inline-flex;align-items:center;gap:.5rem;padding:.4rem .7rem;border-radius:10px;border:1px solid rgba(255,170,70,.3);background:rgba(255,255,255,.04);color:inherit;font:inherit;cursor:pointer}'+
    '.tc-cp small{opacity:.65;font-size:.72rem}.tc-cp b{font-size:.9rem;font-weight:600}.tc-cp i{font-style:normal;font-size:.72rem;opacity:.6}.tc-cp:hover{border-color:rgba(255,170,70,.75)}'+
    '.tc-row select{width:100%;box-sizing:border-box}'+
    '@media (prefers-reduced-motion:reduce){.tc-rad i,.tc-t{animation:none}.tc-t:hover{transform:none}}';
    document.head.appendChild(s)}
  const hero=n=>glHero({ic:'telecontrollo',bl:'Telecontrollo',kick:'Collegamenti rapidi',title:'Telecontrollo',sub:'Apri i sistemi di telecontrollo delle centrali',num:n,lab:'collegamenti'});
  $('#main').innerHTML=hero('…');
  if(modoOff){$('#main').insertAdjacentHTML('beforeend','<p class="muted">Per vedere i collegamenti serve la rete.</p>');return}
  const r=await sb.from('link_telecontrollo').select('id,nome,descrizione,url,ordine,icona,utente,password').order('ordine');
  if(corrente!=='telecontrollo')return;
  if(r.error){$('#main').insertAdjacentHTML('beforeend','<p class="late">Non riesco a leggere i collegamenti ('+esc(r.error.message)+').</p>');return}
  const ICONE={telecontrollo:'Antenna',mobile:'Telefono',cloud:'Nuvola',monitor:'Monitor',bolt:'Fulmine',gauge:'Manometro'},ic=k=>ico(ICONE[k]?(k==='telecontrollo'?k:'tc_'+k):'telecontrollo');
  const L=r.data||[],host=u=>{try{return new URL(u).hostname}catch(e){return ''}};
  const ban='<div class="tc-ban"><div class="tc-rad"><i></i><i></i><i></i><b>'+ico('telecontrollo')+'</b></div><div><h3>'+(modifica?'Modifica i collegamenti':'Sistemi di telecontrollo')+'</h3><p>'+(modifica?'Cambia nomi, indirizzi e ordine; ricordati di premere Salva su ogni riga.':'Tocca un pulsante per aprire il sistema in una nuova scheda.')+'</p></div><button type="button" class="chip tc-md'+(modifica?' on':'')+'" id="tcMod">'+(modifica?'Fine':'Modifica')+'</button></div>';
  if(!modifica){
    const ok=L.filter(x=>/^https:\/\//i.test(x.url||''));
    $('#main').innerHTML=hero(String(ok.length))+ban+(ok.length?'<div class="tc-gr">'+ok.map((x,i)=>'<div class="tc-w" style="--d:'+(i*70)+'ms"><a class="tc-t" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer"><span class="tc-ic">'+ic(x.icona)+'</span><span class="tc-tx"><b>'+esc(x.nome)+'</b>'+(x.descrizione?'<small>'+esc(x.descrizione)+'</small>':'')+'<em>'+esc(host(x.url))+'</em></span><span class="tc-go" aria-hidden="true">↗</span></a>'+(x.utente||x.password?'<div class="tc-cr" data-i="'+i+'">'+(x.utente?'<button type="button" class="tc-cp" data-cp="utente"><small>Utente</small><b>'+esc(x.utente)+'</b><i>copia</i></button>':'')+(x.password?'<button type="button" class="tc-cp" data-cp="password"><small>Password</small><b data-pw>••••••••</b><i>copia</i></button><button type="button" class="tc-cp" data-eye>Mostra</button>':'')+'</div>':'')+'</div>').join('')+'</div>':'<p class="muted" style="margin-top:1rem">Nessun collegamento: premi Modifica per aggiungerne.</p>');
    $('#tcMod').onclick=()=>vistaTelecontrollo(true);
    document.querySelectorAll('.tc-cr').forEach(c=>{const x=ok[+c.dataset.i];
      c.querySelectorAll('[data-cp]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(x[b.dataset.cp]);toast(b.dataset.cp==='password'?'Password copiata':'Utente copiato')}catch(e){toast('Copia non riuscita')}});
      const eye=c.querySelector('[data-eye]');
      if(eye)eye.onclick=()=>{const pw=c.querySelector('[data-pw]'),vis=pw.dataset.v==='1';pw.dataset.v=vis?'0':'1';pw.textContent=vis?'••••••••':x.password;eye.textContent=vis?'Mostra':'Nascondi'}});
    return}
  const riga=(x,i)=>'<div class="tc-row" data-id="'+(x?esc(x.id):'')+'"><div><label>Nome</label><input data-f="nome" maxlength="80" value="'+esc(x?x.nome:'')+'"></div><div><label>Descrizione (facoltativa)</label><input data-f="descrizione" maxlength="140" value="'+esc(x&&x.descrizione?x.descrizione:'')+'"></div><div><label>Indirizzo (deve iniziare con https://)</label><input data-f="url" inputmode="url" autocapitalize="off" autocomplete="off" value="'+esc(x?x.url:'')+'"></div><div><label>Icona</label><select data-f="icona">'+Object.keys(ICONE).map(k=>'<option value="'+k+'"'+((x&&x.icona||'telecontrollo')===k?' selected':'')+'>'+ICONE[k]+'</option>').join('')+'</select></div><div><label>Utente (facoltativo)</label><input data-f="utente" maxlength="80" autocapitalize="off" autocomplete="off" value="'+esc(x&&x.utente?x.utente:'')+'"></div><div><label>Password (facoltativa, salvata nel database riservato)</label><input data-f="password" maxlength="120" autocapitalize="off" autocomplete="off" value="'+esc(x&&x.password?x.password:'')+'"></div><div class="tc-bt">'+(x?'<button type="button" class="chip" data-su'+(i===0?' disabled':'')+'>▲ Su</button><button type="button" class="chip" data-giu'+(i===L.length-1?' disabled':'')+'>▼ Giù</button>':'')+'<button type="button" class="chip on" data-sv>'+(x?'Salva':'Aggiungi')+'</button>'+(x?'<button type="button" class="chip" data-del>Elimina</button>':'')+'</div></div>';
  $('#main').innerHTML=hero(String(L.length))+ban+L.map(riga).join('')+'<h3 class="ch" style="margin-top:1.2rem">Nuovo collegamento</h3>'+riga(null,0);
  $('#tcMod').onclick=()=>vistaTelecontrollo(false);
  const leggi=row=>{const g=f=>row.querySelector('[data-f='+f+']').value.trim();return{nome:g('nome'),descrizione:g('descrizione')||null,url:g('url'),icona:g('icona'),utente:g('utente')||null,password:g('password')||null}};
  const rinfresca=()=>vistaTelecontrollo(true);
  document.querySelectorAll('#main .tc-row').forEach((row,i)=>{
    const id=row.dataset.id,x=L[i];
    row.querySelector('[data-sv]').onclick=async()=>{
      const v=leggi(row);
      if(!v.nome){toast('Scrivi un nome');return}
      if(!/^https:\/\/[^\s]+$/i.test(v.url)){toast('L’indirizzo deve iniziare con https://');return}
      const q=id?await sb.from('link_telecontrollo').update(v).eq('id',id):await sb.from('link_telecontrollo').insert(Object.assign(v,{ordine:L.reduce((m,y)=>Math.max(m,y.ordine||0),0)+1}));
      if(q.error){toast('Non salvato: '+q.error.message);return}
      toast(id?'Salvato':'Collegamento aggiunto');rinfresca()};
    if(!id)return;
    const sposta=async d=>{const j=i+d;if(j<0||j>=L.length)return;const a=L[i],b=L[j];
      const q1=await sb.from('link_telecontrollo').update({ordine:j+1}).eq('id',a.id),q2=await sb.from('link_telecontrollo').update({ordine:i+1}).eq('id',b.id);
      if(q1.error||q2.error){toast('Non spostato');return}rinfresca()};
    row.querySelector('[data-su]').onclick=()=>sposta(-1);
    row.querySelector('[data-giu]').onclick=()=>sposta(1);
    const del=row.querySelector('[data-del]');let t=null;
    del.onclick=async()=>{
      if(!del.dataset.ok){del.dataset.ok='1';del.textContent='Sicuro? Tocca ancora';t=setTimeout(()=>{delete del.dataset.ok;del.textContent='Elimina'},4000);return}
      clearTimeout(t);const q=await sb.from('link_telecontrollo').delete().eq('id',id);
      if(q.error){toast('Non eliminato: '+q.error.message);return}toast('Collegamento eliminato');rinfresca()};
  });
}
async function vistaGradi(){
  glSkin(true);
  $('#main').innerHTML=glHero({ic:'gradi',bl:'Gradi giorno',kick:'Clima della stagione',title:'Gradi giorno',sub:'Lettura dei dati ARPA…',num:'…',lab:'GG'});
  let c;try{c=await ggDati()}catch(e){
    let old={};try{old=JSON.parse(localStorage.getItem(GG_KEY)||'{}')}catch(_){}
    if(old.d&&Object.keys(old.d).length)c=old;else{$('#main').insertAdjacentHTML('beforeend','<p class="late">Non riesco a leggere i dati ARPA ('+esc(e.message)+'). Riprova più tardi.</p>');return}}
  if(corrente!=='gradi')return;
  const S=ggStagioni(c.d,c.s),anni=Object.keys(S).map(Number).sort();
  const oggiS=iso(new Date()),sAtt=ggStag(oggiS),idxOggi=sAtt!=null?Math.round((Date.UTC(+oggiS.slice(0,4),+oggiS.slice(5,7)-1,+oggiS.slice(8,10))-Date.UTC(sAtt,9,15))/864e5)-1:null;
  const cur=sAtt!=null?S[sAtt]:null;
  const prec=anni.filter(a=>a!==sAtt&&S[a].cum.length>150);
  const allaData=a=>idxOggi!=null&&S[a].cum.length?S[a].cum[Math.min(idxOggi,S[a].cum.length-1)]:null;
  const mediaPrec=prec.length&&idxOggi!=null?prec.reduce((s,a)=>s+allaData(a),0)/prec.length:null;
  const f0=n=>n==null?'—':Math.round(n).toLocaleString('it-IT');
  /* base di riferimento: media delle stagioni precedenti (stessa finestra 15/10-15/04, stessi giorni) */
  const NI=183,serie=a=>{const cu=S[a].cum,u=cu.length?cu[cu.length-1]:0,o=[];for(let i=0;i<NI;i++)o.push(i<cu.length?cu[i]:u);return o};
  const refCum=prec.length?Array.from({length:NI},(_,i)=>prec.reduce((t,a)=>t+serie(a)[i],0)/prec.length):null;
  const tot=prec.map(a=>S[a].gg),refMin=tot.length?Math.min(...tot):null,refMax=tot.length?Math.max(...tot):null,refMed=tot.length?tot.reduce((x,y)=>x+y,0)/tot.length:null;
  const attesi=a=>Math.round((Date.UTC(a+1,3,15)-Date.UTC(a,9,15))/864e5)+1;
  const sl=a=>a+'/'+String((a+1)%100).padStart(2,'0');
  let sub,sub2='',num,lab='GG da inizio stagione';
  if(cur){num=f0(cur.gg);const dlt=mediaPrec?Math.round(100*(cur.gg-mediaPrec)/mediaPrec):null;
    sub='Stagione '+sl(sAtt)+' (15 ottobre – 15 aprile), base '+GG_BASE+' °C';
    sub2=dlt==null?'':(dlt>0?'Finora più fredda del '+dlt+'% rispetto alla media delle stagioni precedenti alla stessa data':dlt<0?'Finora più mite del '+(-dlt)+'% rispetto alla media delle stagioni precedenti alla stessa data':'Finora in linea con le stagioni precedenti alla stessa data');}
  else{const u=anni[anni.length-1];num=u!=null?f0(S[u].gg):'—';sub='Fuori stagione: ultima stagione '+(u!=null?sl(u):'—');lab='GG ultima stagione'}
  let h=glHero({ic:'gradi',bl:'Gradi giorno',kick:'Clima della stagione',title:'Gradi giorno',sub,sub2,num,lab,bars:cur?[{pct:100*cur.gg/GG_CONV,l:'0',m:Math.round(100*cur.gg/GG_CONV)+'% dei '+GG_CONV.toLocaleString('it-IT')+' GG convenzionali',r:GG_CONV.toLocaleString('it-IT')}]:[]});
  /* grafico cumulato */
  const Wd=720,Hd=340,maxI=183,maxV=Math.max(GG_CONV,...anni.map(a=>S[a].gg))*1.05,col=['#56b4e9','#f0e442','#2fd08f','#e07bb8','#b9a6ff'];
  const X=i=>40+(Wd-60)*i/maxI,Y=v=>Hd-28-(Hd-48)*v/maxV;
  let svg='<svg viewBox="0 0 '+Wd+' '+Hd+'" class="gg-svg" role="img" aria-label="Gradi giorno cumulati per stagione">';
  [0,1000,2000].forEach(v=>{svg+='<line x1="40" x2="'+(Wd-20)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" class="gg-gr"/><text x="34" y="'+(Y(v)+4)+'" text-anchor="end" class="gg-tx">'+v.toLocaleString('it-IT')+'</text>'});
  svg+='<line x1="40" x2="'+(Wd-20)+'" y1="'+Y(GG_CONV)+'" y2="'+Y(GG_CONV)+'" class="gg-cv"/><text x="'+(Wd-22)+'" y="'+(Y(GG_CONV)-5)+'" text-anchor="end" class="gg-tx">convenzionali '+GG_CONV+'</text>';
  [['15/10',0],['1/11',17],['1/12',47],['1/1',78],['1/2',109],['1/3',137],['1/4',168],['15/4',182]].forEach(m=>{svg+='<text x="'+X(m[1])+'" y="'+(Hd-8)+'" text-anchor="middle" class="gg-tx">'+m[0]+'</text>'});
  const SH=['c','s','d','t','r'];
  const mkr=(k,x,y,c,r)=>k==='s'?'<rect x="'+(x-r)+'" y="'+(y-r)+'" width="'+2*r+'" height="'+2*r+'" fill="'+c+'"/>':k==='d'?'<polygon points="'+x+','+(y-r-1)+' '+(x+r+1)+','+y+' '+x+','+(y+r+1)+' '+(x-r-1)+','+y+'" fill="'+c+'"/>':k==='t'?'<polygon points="'+x+','+(y-r-1)+' '+(x+r+1)+','+(y+r)+' '+(x-r-1)+','+(y+r)+'" fill="'+c+'"/>':k==='r'?'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="2"/>':'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  let leg='';
  anni.forEach((a,i)=>{const cu=S[a].cum;if(!cu.length)return;const cu2=a===sAtt,cc=cu2?'#ff5a1f':col[i%col.length],k=cu2?'c':SH[i%SH.length],ex=X(cu.length-1),ey=Y(cu[cu.length-1]);
    svg+='<g data-a="'+a+'"><polyline fill="none" stroke="'+cc+'" stroke-width="'+(cu2?3.2:2)+'" points="'+cu.map((v,j)=>X(j).toFixed(1)+','+Y(v).toFixed(1)).join(' ')+'"/>'+mkr(k,ex.toFixed(1),ey.toFixed(1),cc,cu2?5:4)+(cu2?'<line x1="'+ex.toFixed(1)+'" y1="'+(ey-6).toFixed(1)+'" x2="'+ex.toFixed(1)+'" y2="'+(ey-62).toFixed(1)+'" stroke="'+cc+'" stroke-width="1.5"/><text x="'+ex.toFixed(1)+'" y="'+(ey-68).toFixed(1)+'" text-anchor="middle" class="gg-tx gg-now" fill="'+cc+'">'+sl(a)+' · oggi</text>':'')+'<title>'+sl(a)+'</title></g>';
    leg+='<button type="button" class="gg-lb" data-ga="'+a+'" aria-pressed="false"><svg width="32" height="14" viewBox="0 0 32 14" aria-hidden="true"><line x1="0" x2="32" y1="7" y2="7" stroke="'+cc+'" stroke-width="'+(cu2?3.2:2)+'"/>'+mkr(k,24,7,cc,4)+'</svg><span><b>'+sl(a)+(cu2?' (in corso)':'')+'</b><small>'+(cu2?'finora '+f0(S[a].gg):'totale '+f0(S[a].gg)+' · alla stessa data '+f0(allaData(a)))+'</small></span></button>'});
  if(refCum){svg+='<g data-a="media"><polyline fill="none" stroke="#e8cfb2" stroke-width="2.4" stroke-dasharray="6 5" points="'+refCum.map((v,j)=>X(j).toFixed(1)+','+Y(v).toFixed(1)).join(' ')+'"/></g>';
    leg+='<button type="button" class="gg-lb" data-ga="media" aria-pressed="false"><svg width="32" height="14" viewBox="0 0 32 14" aria-hidden="true"><line x1="0" x2="32" y1="7" y2="7" stroke="#e8cfb2" stroke-width="2.4" stroke-dasharray="6 5"/></svg><span><b>Media</b><small>delle '+prec.length+' stagioni precedenti</small></span></button>'}
  leg+='<span class="gg-lb gg-lc"><svg width="32" height="14" viewBox="0 0 32 14" aria-hidden="true"><line x1="0" x2="32" y1="7" y2="7" stroke="#ffc247" stroke-width="1.6" stroke-dasharray="3 4"/></svg><span><b>Convenzionali</b><small>'+GG_CONV.toLocaleString('it-IT')+' GG</small></span></span>';
  if(!window.__ggl){window.__ggl=1;document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.gg-lb[data-ga]');if(!b)return;const bx=b.closest('.card'),sv=bx&&bx.querySelector('.gg-svg');if(!sv)return;const on=b.getAttribute('aria-pressed')==='true';bx.querySelectorAll('.gg-lb[data-ga]').forEach(x=>x.setAttribute('aria-pressed',(!on&&x===b)?'true':'false'));sv.querySelectorAll('[data-a]').forEach(g=>g.classList.toggle('gg-off',!on&&g.dataset.a!==b.dataset.ga))})}
  svg+='</svg>';
  h+='<div class="card" style="margin-top:1rem"><h3 class="ch">'+ico('gradi')+'Gradi giorno accumulati, stagione per stagione</h3>'+svg+'<div class="gg-lg">'+leg+'</div><p class="muted" style="font-size:12px;margin:.4rem 0 0">Ogni linea è una stagione termica (15 ottobre – 15 aprile). Tocca una voce della legenda per evidenziarla.</p></div>';
  /* tabella */
  const MESI=[['10','Ott'],['11','Nov'],['12','Dic'],['01','Gen'],['02','Feb'],['03','Mar'],['04','Apr']];
  h+='<div class="card" style="margin-top:1rem"><h3 class="ch">Per mese</h3><div class="tw"><table class="gg-t"><thead><tr><th>Stagione</th>'+MESI.map(m=>'<th class="n">'+m[1]+'</th>').join('')+'<th class="n">Totale</th><th class="n">Alla data di oggi</th><th class="n">Giorni senza dato</th></tr></thead><tbody>'+
    anni.slice().reverse().map(a=>{const o=S[a];return'<tr'+(a===sAtt?' class="gg-cur"':'')+'><td>'+sl(a)+(a===sAtt?' <span class="muted">(in corso)</span>':'')+(o.arpa&&a!==sAtt?' <span class="muted" title="Gradi giorno giornalieri ARPA Lombardia (sensore 2001), dal file di storico">· ARPA</span>':'')+'</td>'+MESI.map(m=>'<td class="n">'+(o.mesi[m[0]]!=null?f0(o.mesi[m[0]]):'')+'</td>').join('')+'<td class="n"><b>'+f0(o.gg)+'</b></td><td class="n">'+f0(allaData(a))+'</td><td class="n">'+((a===sAtt?o.poveri:o.poveri+Math.max(0,attesi(a)-o.giorni-o.poveri))||'')+'</td></tr>'}).join('')+
    (prec.length?'<tr class="gg-ref"><td><b>Media storica</b> <span class="muted">('+prec.length+' stagioni)</span></td>'+MESI.map(m=>'<td class="n">'+f0(prec.reduce((t,a)=>t+(S[a].mesi[m[0]]||0),0)/prec.length)+'</td>').join('')+'<td class="n"><b>'+f0(refMed)+'</b></td><td class="n">'+f0(mediaPrec)+'</td><td class="n"></td></tr>'+
      '<tr class="gg-ref"><td>Più mite · più fredda</td><td class="n" colspan="'+MESI.length+'"></td><td class="n">'+f0(refMin)+' · '+f0(refMax)+'</td><td class="n"></td><td class="n"></td></tr>':'')+'</tbody></table></div>'+
    '<p class="muted" style="font-size:12px;margin:.6rem 0 0">GG = somma, per ogni giorno della stagione (zona E: 15 ottobre – 15 aprile), di '+GG_BASE+' °C meno la temperatura media del giorno, quando è più bassa. Milano ha '+GG_CONV.toLocaleString('it-IT')+' GG convenzionali (DPR 412/1993). I giorni con meno di 100 misure su 144 non sono conteggiati. Il servizio regionale conserva solo gli ultimi mesi: l’app salva ogni giorno nel database, così lo storico cresce stagione dopo stagione (dati propri da maggio 2026). Le stagioni 2022/23–2025/26 vengono dal file di storico ARPA (gradi giorno giornalieri già calcolati per la stessa stazione di Milano Lambrate, caricati il 09/12/2026) e fanno da base di riferimento: i totali sono sommati sulla stessa finestra 15 ottobre – 15 aprile, perciò possono differire dai totali del file, che copriva periodi diversi da stagione a stagione. Le prime tre stagioni si fermano al 14 aprile.</p>'+
    '<p class="muted" style="font-size:12px;margin:.3rem 0 0">Fonte: ARPA Lombardia, stazione Milano Lambrate (sensore 2001), tramite Open Data Regione Lombardia (licenza CC BY 4.0). Aggiornato '+fmtDT(new Date(c.agg||Date.now()).toISOString())+'.</p></div>';
  $('#main').innerHTML=h;
}

/* ======================================================================
   7) DOCUMENTI PIÙ VELOCI: prima pagina subito, il resto subito dopo
   ====================================================================== */
let docProgressivo=false;
const _leggiTutto=leggiTutto;
leggiTutto=async function(m){
  if(!(docProgressivo&&m===MODULI.documenti))return _leggiTutto(m);
  docProgressivo=false;
  const pg=(da,c)=>sb.from(m.tab).select(m.sel||'*',c?{count:'exact'}:{}).order(m.ord[0],{ascending:m.ord[1],nullsFirst:false}).order('id').range(da,da+999);
  const r0=await pg(0,true);
  if(r0.error)return{data:null,error:r0.error};
  if(r0.data.length<1000||!((r0.count||0)>1000))return{data:r0.data,error:null};
  const n=Math.ceil(r0.count/1000);
  Promise.all(Array.from({length:n-1},(_,i)=>pg((i+1)*1000))).then(rs=>{
    if(rs.some(r=>r.error)||corrente!=='documenti')return;
    dati=r0.data.concat(...rs.map(r=>r.data));disegna();
  });
  return{data:r0.data,error:null};
};

/* ======================================================================
   aggancio all'app
   ====================================================================== */
async function dopoEntra(rt){
  if(!utente)return;
  osservaDialogo();
  if(!$('#apb')){const b=document.createElement('button');b.id='apb';b.className='ghost';b.innerHTML=ico('appunti')+'<span class="tx">Appunto</span>';b.setAttribute('aria-label','Nuovo appunto di sopralluogo');b.onclick=()=>nuovoAppunto('');const lo=$('#bk')||$('#logout');lo.before(b)}
  badgeCoda();
  dopoFatto=true;
  if(rt&&rottaValida(rt.k)&&(VISTE[rt.k]||rt.x||corrente!==rt.k)){history.replaceState({gc:1},'','#'+rt.k+(rt.x?'/'+encodeURIComponent(rt.x):''));await vaiARotta(rt)}
  else if(!location.hash||!leggiHash())history.replaceState({gc:1},'','#'+corrente);
  if(!modoOff)setTimeout(()=>inviaCoda(),1200);
}
const _entra=entra;
entra=async function(session){
  dopoFatto=true;
  const rt=leggiHash();
  if(rt&&rottaValida(rt.k)&&!VISTE[rt.k]&&!rt.x)corrente=rt.k;
  daStoria=true;
  try{await _entra(session)}finally{daStoria=false}
  await dopoEntra(rt);
};
/* se l'accesso era già partito prima che questo file fosse caricato */
let dopoFatto=false;const rtIniziale=leggiHash();
const attendi=setInterval(()=>{if(dopoFatto){clearInterval(attendi);return}if(utente&&document.querySelector('#nav button')){clearInterval(attendi);dopoEntra(rtIniziale)}},400);
setTimeout(()=>clearInterval(attendi),120000);
const _altroVista=altroVista;
altroVista=async function(){
  await _altroVista();
  if(corrente!=='altro')return;
  const ch=document.querySelector('#main .chips');if(!ch)return;
  ch.insertAdjacentHTML('beforeend','<button type="button" class="chip" data-pv="memoria">'+ico('memoria')+' Memoria operativa</button><button type="button" class="chip" data-pv="registro">'+ico('registro')+' Registro modifiche</button><span class="sep"></span><button type="button" class="chip" data-pv="qualita">'+ico('qualita')+' Qualità dei dati</button><button type="button" class="chip" data-pv="gradi">'+ico('gradi')+' Gradi giorno</button><button type="button" class="chip" data-pv="cal">'+ico('cal')+' Scadenze nel calendario</button>');
  ch.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>b.dataset.pv==='cal'?calendarioLive():apri(b.dataset.pv));
};
const _oggiVista=oggiVista;
oggiVista=async function(){
  const r=await _oggiVista();
  if(corrente!=='oggi')return r;
  try{
    const[q,coda]=await Promise.all([modoOff?{count:0}:sb.from('appunti').select('id',{count:'exact',head:true}).neq('stato','Visto'),codaTutti()]);
    const n=q.count||0,home=$('#home')||$('#main');if(!home||$('#apOggi'))return r;
    const d=document.createElement('div');d.id='apOggi';d.className='chips';d.style.margin='.6rem 0';
    d.innerHTML=(n||coda.length?'<button type="button" class="chip on" data-pv="appunti">'+ico('appunti')+' Appunti da vedere <span>'+n+'</span>'+(coda.length?' · sul telefono <span>'+coda.length+'</span>':'')+'</button>':'')+
      '<button type="button" class="chip" data-pv="qualita">'+ico('qualita')+' Qualità dei dati</button><button type="button" class="chip" data-pv="gradi">'+ico('gradi')+' Gradi giorno</button><button type="button" class="chip" data-pv="cal">'+ico('cal')+' Scadenze nel calendario</button>';
    home.insertBefore(d,home.firstChild);
    d.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>b.dataset.pv==='cal'?calendarioLive():apri(b.dataset.pv));
  }catch(e){}
  if(!modoOff)setTimeout(()=>{ggDati().catch(()=>{})},6000);
  return r;
};
const _disegna=disegna;
disegna=function(){
  if(corrente==='appunti')return vistaAppunti();
  if(corrente==='qualita'||corrente==='gradi'||corrente==='telecontrollo'||corrente==='letture')return;
  return _disegna.apply(this,arguments);
};

/* stile */
const st=document.createElement('style');
st.textContent=
'#apb{position:relative}#apb .apn{position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ffc247;color:#2b1204;font:700 11px/18px system-ui;text-align:center}'+
'.apc{margin:.6rem 0;padding:.8rem 1rem}.apc.apq{border-style:dashed;border-color:#ffc247}.apc.apv{opacity:.75}'+
'.aph{display:flex;flex-wrap:wrap;gap:.3rem .8rem;align-items:center;font-size:13px;margin-bottom:.35rem}.aph a{font-weight:600}'+
'.apst{margin-left:auto;font-size:11px;padding:.05rem .55rem;border-radius:9px;border:1px solid var(--bd)}.apst.da{background:#ffc247;color:#2b1204;border-color:#ffc247}.apst.ok{color:var(--ok)}.apst.q{background:#4a3a12;color:#ffd985;border-color:#ffc247}'+
'.apt{white-space:normal;overflow-wrap:anywhere}.apth{display:flex;gap:.4rem;flex-wrap:wrap;margin:.5rem 0 .2rem}.apth img{width:84px;height:84px;object-fit:cover;border-radius:8px;border:1px solid var(--bd);cursor:zoom-in;background:var(--bg2)}'+
'.apa{display:flex;gap:.4rem;flex-wrap:wrap;align-items:center;margin-top:.4rem}.apf{display:block}.apf .ic{vertical-align:-3px}'+
'.aplb{position:fixed;inset:0;z-index:2000;background:rgba(10,5,2,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px}.aplb img{max-width:100%;max-height:85vh;border-radius:8px}'+
'.ap-sch .apc{box-shadow:none}'+
'.qd{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:1rem;margin-top:1rem}.qd-g{margin:0}.qd-i{display:block;padding:.35rem 0;border-top:1px solid var(--bd);font-size:14px}.qd-i:first-of-type{border-top:0}'+
'.qd-i summary{cursor:pointer;list-style:none}.qd-i summary::-webkit-details-marker{display:none}.qd-i .lst{margin:.4rem 0 .2rem;max-height:260px;overflow:auto}'+
'.qd-n{display:inline-block;min-width:2.4em;margin-right:.6rem;padding:0 .45rem;border-radius:9px;text-align:center;font-weight:700;font-size:12px}.qd-n.ko{background:var(--ko);color:#fff}.qd-n.wa{background:#ffc247;color:#2b1204}.qd-n.in{background:var(--bg2);color:var(--fg)}.qd-n.ok{color:var(--ok)}.qd-i.ok{color:var(--mut)}'+
'.gg-svg{width:100%;height:auto}.gg-svg .gg-gr{stroke:var(--bd);stroke-width:1}.gg-svg .gg-cv{stroke:#ffc247;stroke-dasharray:5 5}.gg-svg .gg-tx{font:11px system-ui;fill:var(--mut)}.gg-svg .gg-now{font-weight:700;font-size:13px;stroke:var(--bg,#1b1008);stroke-width:4px;paint-order:stroke}.gg-svg .gg-off{opacity:.12}.gg-lg{display:flex;flex-wrap:wrap;gap:.45rem;margin:.6rem 0 0}.gg-lb{display:inline-flex;align-items:center;gap:.5rem;padding:.35rem .6rem;border:1px solid var(--bd);border-radius:10px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:default}button.gg-lb{cursor:pointer}.gg-lb[aria-pressed=true]{background:rgba(255,138,31,.2);border-color:#ff8a1f}.gg-lb b{display:block;font-size:13px}.gg-lb small{display:block;font-size:11.5px;opacity:.8}'+
'.gg-t td.n,.gg-t th.n{text-align:right;font-variant-numeric:tabular-nums}.gg-t tr.gg-cur td{font-weight:600}'+
'a.btn{display:inline-flex;gap:.4rem;align-items:center;background:linear-gradient(135deg,var(--btn1),var(--btn2));color:var(--onbtn);border-radius:9px;padding:.55rem 1rem;text-decoration:none;font-weight:500}';
document.head.appendChild(st);
})();
