/* Gestione Calore – seconda tornata di funzioni (dicembre 2026):
   verbale di sopralluogo in PDF, da appunto a «Da fare», impianto più vicino (GPS),
   unione dei contatti doppi, numero sull'icona, temperatura di Milano in «Oggi»,
   «Condividi» nella scheda impianto, trascina giù per aggiornare, transizioni morbide.
   Si appoggia a app.js e plus.js senza modificarli. */
(function(){
'use strict';
if(typeof MODULI==='undefined'||!MODULI.appunti)return;
const W=window,LS={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const dataIt=s=>{const d=new Date(s);return isNaN(d)?'':d.toLocaleDateString('it-IT',{timeZone:'Europe/Rome',day:'2-digit',month:'2-digit',year:'numeric'})};
const oraIt=s=>{const d=new Date(s);return isNaN(d)?'':d.toLocaleTimeString('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit'})};
const giornoIso=s=>{const d=new Date(s);return isNaN(d)?'':d.toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'})};
IC.verbale='<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>';
IC.gps='<circle cx="12" cy="10" r="3"/><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/>';
IC.share='<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4M12 2v14"/>';
IC.unisci='<path d="M8 3v5a4 4 0 0 0 4 4h0a4 4 0 0 1 4 4v5M16 3v5M12 12V3"/>';

/* ======================================================================
   1) VERBALE DI SOPRALLUOGO (si stampa o si salva in PDF)
   ====================================================================== */
async function apriVerbale(impPre){
  if(modoOff){toast('Per il verbale serve la rete (le foto sono sul server)');return}
  const{data,error}=await sb.from('appunti').select('*').order('creato_il',{ascending:false});
  if(error){alert(error.message);return}
  const tutti=data||[];
  if(!tutti.length){toast('Non ci sono ancora appunti');return}
  const imps=[...new Set(tutti.map(r=>r.impianto||''))];
  let imp=impPre!=null&&imps.indexOf(impPre)>=0?impPre:(tutti[0].impianto||'');
  const f=$('#dform'),d=$('#dlg');
  const giorniDi=a=>[...new Set(tutti.filter(r=>(r.impianto||'')===a).map(r=>giornoIso(r.creato_il)))];
  const disegnaV=()=>{
    const gs=giorniDi(imp),g0=gs[0]||'';
    f.innerHTML='<h3>'+ico('verbale')+' Verbale di sopralluogo</h3>'+
      '<label>Impianto<select name="imp">'+imps.map(a=>'<option value="'+esc(a)+'"'+(a===imp?' selected':'')+'>'+esc(a||'(senza impianto)')+'</option>').join('')+'</select></label>'+
      '<label>Giorno del sopralluogo<select name="g">'+gs.map(g=>'<option value="'+g+'">'+fmtD(g)+'</option>').join('')+'<option value="">Tutti i giorni</option></select></label>'+
      '<div id="vbList"></div>'+
      '<label>Oggetto<input name="ogg" value="'+esc('Sopralluogo presso la centrale termica di '+(imp||'—'))+'"></label>'+
      '<label>Presenti<input name="pres" placeholder="Es. per MM S.p.A. …; per l’appaltatore …"></label>'+
      '<label>Conclusioni e richieste<textarea name="concl" rows="4" placeholder="Es. si chiede all’appaltatore di provvedere entro …"></textarea></label>'+
      '<p class="muted" style="font-size:13px">Si apre l’anteprima di stampa: scegli «Salva come PDF» (su iPhone: Condividi → Salva su File).</p>'+
      '<div class="acts"><button type="button" class="ghost" id="ann">Annulla</button><button type="button" id="vbGo">'+ico('verbale')+' Crea il verbale</button></div>';
    const lista=()=>{const g=f.elements.g.value;const rr=tutti.filter(r=>(r.impianto||'')===imp&&(!g||giornoIso(r.creato_il)===g)).reverse();
      $('#vbList').innerHTML='<p class="muted" style="margin:.2rem 0">Osservazioni da includere ('+rr.length+')</p>'+rr.map(r=>'<label class="vb-it"><input type="checkbox" checked value="'+esc(r.id)+'"> <span><b>'+oraIt(r.creato_il)+'</b> '+esc(String(r.testo||'').slice(0,140))+((r.foto||[]).length?' <span class="muted">· '+r.foto.length+' foto</span>':'')+'</span></label>').join('')};
    f.elements.g.value=g0;lista();
    f.elements.g.onchange=lista;
    f.elements.imp.onchange=()=>{imp=f.elements.imp.value;disegnaV()};
    $('#ann').onclick=()=>d.close();
    $('#vbGo').onclick=async()=>{
      const ids=[...f.querySelectorAll('#vbList input:checked')].map(x=>x.value);
      if(!ids.length){toast('Scegli almeno un’osservazione');return}
      const rr=tutti.filter(r=>ids.indexOf(r.id)>=0).sort((a,b)=>a.creato_il<b.creato_il?-1:1);
      const b=$('#vbGo');b.disabled=true;b.textContent='Preparo le foto…';
      try{await stampaVerbale({imp,rr,ogg:f.elements.ogg.value.trim(),pres:f.elements.pres.value.trim(),concl:f.elements.concl.value.trim()})}
      finally{b.disabled=false;b.innerHTML=ico('verbale')+' Crea il verbale'}
    };
  };
  disegnaV();if(!d.open)d.showModal();
}
async function fotoDataUrl(p){
  const{data}=await sb.storage.from('appunti').download(p);if(!data)return null;
  return await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ok(null);r.readAsDataURL(data)});
}
async function stampaVerbale(o){
  const ir=await sb.from('impianti').select('*').eq('indirizzo',o.imp).maybeSingle(),im=ir.data||{};
  const giorni=[...new Set(o.rr.map(r=>dataIt(r.creato_il)))];
  const foto={};await Promise.all(o.rr.flatMap(r=>(r.foto||[]).map(async p=>{foto[p]=await fotoDataUrl(p)})));
  const E=s=>esc(s==null?'':String(s)).replace(/\n/g,'<br>');
  let h='<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Verbale di sopralluogo – '+E(o.imp)+' – '+E(giorni.join(', '))+'</title><style>'+
   '@page{size:A4;margin:18mm 16mm}body{font:11pt/1.45 "Helvetica Neue",Arial,sans-serif;color:#111;margin:0}'+
   'h1{font-size:16pt;margin:0 0 2mm;letter-spacing:.02em}.sub{color:#555;font-size:10pt;margin-bottom:6mm}'+
   'table.t{width:100%;border-collapse:collapse;margin:0 0 6mm}table.t td{border:1px solid #999;padding:2mm 3mm;vertical-align:top;font-size:10pt}table.t td:first-child{width:32%;background:#f3f3f3;font-weight:600}'+
   'h2{font-size:12pt;margin:6mm 0 2mm;border-bottom:1.5px solid #111;padding-bottom:1mm}'+
   '.oss{page-break-inside:avoid;margin:0 0 5mm}.oss .n{font-weight:700}.oss .h{color:#555;font-size:9.5pt}'+
   '.ft{display:grid;grid-template-columns:1fr 1fr;gap:3mm;margin-top:2mm}.ft figure{margin:0;page-break-inside:avoid}.ft img{width:100%;max-height:85mm;object-fit:contain;border:1px solid #ccc}.ft figcaption{font-size:8.5pt;color:#555}'+
   '.firme{display:grid;grid-template-columns:1fr 1fr;gap:14mm;margin-top:14mm;page-break-inside:avoid}.firme div{border-top:1px solid #111;padding-top:1.5mm;font-size:10pt;text-align:center}'+
   '.nota{font-size:8.5pt;color:#666;margin-top:8mm}</style></head><body>'+
   '<h1>VERBALE DI SOPRALLUOGO</h1><div class="sub">'+E(o.ogg||'Sopralluogo')+'</div>'+
   '<table class="t"><tr><td>Impianto</td><td>'+E(o.imp||'—')+'</td></tr>'+
   (im.lotto?'<tr><td>Lotto</td><td>'+E(im.lotto)+'</td></tr>':'')+
   (im.fornitore?'<tr><td>Appaltatore</td><td>'+E(im.fornitore)+'</td></tr>':'')+
   (im.tipologia?'<tr><td>Tipologia</td><td>'+E(im.tipologia)+'</td></tr>':'')+
   '<tr><td>Data</td><td>'+E(giorni.join(', '))+'</td></tr>'+
   '<tr><td>Orario</td><td>'+E(oraIt(o.rr[0].creato_il))+(o.rr.length>1?' – '+E(oraIt(o.rr[o.rr.length-1].creato_il)):'')+'</td></tr>'+
   (o.pres?'<tr><td>Presenti</td><td>'+E(o.pres)+'</td></tr>':'')+'</table>'+
   '<h2>Osservazioni</h2>';
  o.rr.forEach((r,i)=>{
    const ff=(r.foto||[]).filter(p=>foto[p]);
    h+='<div class="oss"><div><span class="n">'+(i+1)+'.</span> '+E(r.testo)+'</div><div class="h">'+E(dataIt(r.creato_il)+' ore '+oraIt(r.creato_il))+'</div>'+
      (ff.length?'<div class="ft">'+ff.map((p,j)=>'<figure><img src="'+foto[p]+'"><figcaption>Foto '+(i+1)+'.'+(j+1)+'</figcaption></figure>').join('')+'</div>':'')+'</div>';
  });
  if(o.concl)h+='<h2>Conclusioni e richieste</h2><div>'+E(o.concl)+'</div>';
  h+='<div class="firme"><div>Il Direttore dell’Esecuzione del Contratto</div><div>Per l’Appaltatore</div></div>'+
     '<div class="nota">Verbale redatto il '+E(dataIt(new Date().toISOString()))+'.</div></body></html>';
  const fr=document.createElement('iframe');fr.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(fr);
  const dd=fr.contentDocument;dd.open();dd.write(h);dd.close();
  await Promise.all([...dd.images].map(im=>im.complete?0:new Promise(ok=>{im.onload=im.onerror=ok})));
  setTimeout(()=>{try{fr.contentWindow.focus();fr.contentWindow.print()}catch(e){toast('Stampa non disponibile su questo dispositivo')}setTimeout(()=>fr.remove(),60000)},300);
}

/* ======================================================================
   2) DA APPUNTO A «DA FARE» + pulsanti aggiunti alle schede degli appunti
   ====================================================================== */
async function aDaFare(id){
  if(modoOff){toast('Serve la rete');return}
  const q=await sb.from('appunti').select('*').eq('id',id).maybeSingle();const a=q.data;if(!a)return;
  const tit=(a.impianto?a.impianto+' – ':'')+String(a.testo||'').replace(/\s+/g,' ').slice(0,90);
  const prima=corrente;
  modulo({titolo:tit,priorita:'Media',stato:'Da fare',note:String(a.testo||'')+'\n\n(Dall’appunto di sopralluogo del '+dataIt(a.creato_il)+(a.impianto?', '+a.impianto:'')+')'},'attivita',async()=>{
    await sb.from('appunti').update({stato:'Visto'}).eq('id',id);
    toast('Aggiunta a «Da fare» e appunto segnato come visto');
    corrente=prima;apri(prima==='impianti'?'appunti':prima);
  });
}
function arricchisciCard(c){
  if(c.dataset.gx||c.classList.contains('apq'))return;c.dataset.gx='1';
  const bar=c.querySelector('.apa');if(!bar)return;
  const b=document.createElement('button');b.type='button';b.className='ghost mini';b.textContent='→ Da fare';b.title='Crea un’attività da questo appunto';
  b.onclick=()=>aDaFare(c.dataset.id);
  const mod=bar.querySelector('[data-mod]');mod?mod.before(b):bar.appendChild(b);
}
function arricchisciAppunti(radice){
  radice.querySelectorAll('.apc[data-id]').forEach(arricchisciCard);
  /* pulsante «Verbale» nella sezione Appunti */
  if(corrente==='appunti'&&!$('#vbBtn')){const n=$('#apNew');if(n){const b=document.createElement('button');b.type='button';b.id='vbBtn';b.className='ghost';b.innerHTML=ico('verbale')+' Verbale di sopralluogo';b.onclick=()=>apriVerbale(null);n.after(b)}}
  /* nella scheda impianto */
  const s=radice.querySelector?radice.querySelector('.ap-sch h4'):null;
  if(s&&!s.querySelector('.vbS')&&radice.querySelector('.ap-sch .apc:not(.apq)')){const b=document.createElement('button');b.type='button';b.className='ghost mini vbS';b.innerHTML=ico('verbale')+' Verbale';b.onclick=()=>{const t=$('#dform h3.gc-sec');apriVerbale(t?t.textContent.trim():null)};s.appendChild(b)}
}

/* ======================================================================
   3) IMPIANTO PIÙ VICINO (posizione del telefono)
   ====================================================================== */
async function posizioniImpianti(){
  let p=LS.get('gc_pos_imp',null);
  if(!modoOff){try{const{data}=await sb.from('impostazioni').select('valore').eq('chiave','posizioni_impianti').maybeSingle();if(data&&data.valore){p=JSON.parse(data.valore);LS.set('gc_pos_imp',p)}}catch(e){}}
  return p||{};
}
function dist(a,b,c,d){const R=6371000,t=x=>x*Math.PI/180,dl=t(c-a),dg=t(d-b),h=Math.sin(dl/2)**2+Math.cos(t(a))*Math.cos(t(c))*Math.sin(dg/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
async function vicinoAMe(inp,box){
  if(!navigator.geolocation){toast('Posizione non disponibile su questo dispositivo');return}
  box.innerHTML='<span class="muted">Cerco la tua posizione…</span>';
  const pos=await new Promise(ok=>navigator.geolocation.getCurrentPosition(p=>ok(p),()=>ok(null),{enableHighAccuracy:true,timeout:15000,maximumAge:60000}));
  if(!pos){box.innerHTML='<span class="muted">Posizione non concessa o non trovata.</span>';return}
  const P=await posizioniImpianti(),la=pos.coords.latitude,lo=pos.coords.longitude;
  const v=Object.keys(P).filter(a=>P[a]&&isFinite(P[a][0])).map(a=>({a,d:dist(la,lo,P[a][0],P[a][1])})).sort((x,y)=>x.d-y.d).slice(0,4);
  if(!v.length){box.innerHTML='<span class="muted">Nessun impianto ha ancora una posizione sulla mappa.</span>';return}
  const fd=m=>m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(1).replace('.',',')+' km';
  if(!inp.value.trim())inp.value=v[0].a;
  box.innerHTML=v.map((x,i)=>'<button type="button" class="chip'+(inp.value===x.a?' on':'')+'" data-a="'+esc(x.a)+'">'+esc(x.a)+' <span>'+fd(x.d)+'</span></button>').join('');
  box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{inp.value=b.dataset.a;box.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===b))});
}
function arricchisciModulo(){
  const f=$('#dform');if(!f)return;
  const h=f.querySelector('h3');if(!h||!/Nuovo appunto/.test(h.textContent))return;
  const inp=f.querySelector('input[name="impianto"]');if(!inp||inp.dataset.gx)return;
  inp.dataset.gx='1';
  const w=document.createElement('div');w.className='chips gx-near';
  const b=document.createElement('button');b.type='button';b.className='chip';b.innerHTML=ico('gps')+' Impianto più vicino a me';
  const box=document.createElement('span');box.className='gx-nb';
  w.appendChild(b);w.appendChild(box);inp.closest('label').after(w);
  b.onclick=()=>vicinoAMe(inp,box);
}

/* ======================================================================
   4) UNIONE DEI CONTATTI DOPPI (dalla pagina Qualità dei dati)
   ====================================================================== */
const CK=['nome','ruolo','ente','email','telefono','note'];
const pieni=r=>CK.filter(k=>r[k]!=null&&String(r[k]).trim()!=='').length;
async function unisci(gr){
  const tieni=gr.slice().sort((a,b)=>pieni(b)-pieni(a))[0],altri=gr.filter(r=>r!==tieni),o={},extra=[];
  for(const k of ['ruolo','ente','email','telefono']){
    const vals=[...new Set(gr.map(r=>String(r[k]||'').trim()).filter(Boolean))];
    if(!String(tieni[k]||'').trim()&&vals.length)o[k]=vals[0];
    const princ=String(o[k]||tieni[k]||'').trim();vals.filter(v=>v!==princ).forEach(v=>extra.push(({ruolo:'Altro ruolo',ente:'Altro ente',email:'Altra email',telefono:'Altro telefono'})[k]+': '+v));
  }
  const note=[...new Set(gr.map(r=>String(r.note||'').trim()).filter(Boolean))];
  const nn=note.concat(extra).join('\n');if(nn!==String(tieni.note||''))o.note=nn||null;
  if(Object.keys(o).length){const{error}=await sb.from('contatti').update(o).eq('id',tieni.id);if(error)throw error}
  const{error}=await sb.from('contatti').delete().in('id',altri.map(r=>r.id));if(error)throw error;
}
async function boxDoppi(){
  if(corrente!=='qualita'||$('#gxDoppi'))return;
  const{data}=await sb.from('contatti').select('*');if(!data)return;
  const g={};data.forEach(r=>{const k=norm(r.nome);if(k)(g[k]=g[k]||[]).push(r)});
  const gruppi=Object.values(g).filter(x=>x.length>1);
  const qd=$('#main .qd');if(!qd||!gruppi.length)return;
  const c=document.createElement('div');c.className='card qd-g';c.id='gxDoppi';
  c.innerHTML='<h3 class="ch">'+ico('unisci')+' Contatti doppi da unire</h3>'+gruppi.map((gr,i)=>'<div class="gx-dp"><div>'+gr.map(r=>'<div><b>'+esc(r.nome)+'</b> <span class="muted">'+esc([r.ruolo,r.ente,r.email,r.telefono].filter(Boolean).join(' · ')||'—')+'</span></div>').join('')+'</div><button type="button" class="ghost mini" data-u="'+i+'">Unisci</button></div>').join('')+
    '<p class="muted" style="font-size:12px;margin:.4rem 0 0">Resta la scheda più completa; i dati mancanti vengono presi dalle altre, quelli diversi finiscono nelle note. Ogni passaggio resta nel Registro e si può ripristinare.</p>';
  qd.prepend(c);
  c.querySelectorAll('[data-u]').forEach(b=>b.onclick=async()=>{const gr=gruppi[+b.dataset.u];if(!confirm('Unire le '+gr.length+' schede di «'+gr[0].nome+'» in una sola?'))return;b.disabled=true;
    try{await unisci(gr);toast('Contatti uniti');apri('qualita')}catch(e){b.disabled=false;alert('Unione non riuscita: '+(e.message||e))}});
}

/* ======================================================================
   5) TEMPERATURA DI MILANO IN «OGGI» (ARPA, Brera) + Condividi nella scheda
   ====================================================================== */
async function chipMeteo(){
  if(corrente!=='oggi'||modoOff)return;
  const row=$('#apOggi');if(!row||row.querySelector('.gx-t'))return;
  let t=LS.get('gc_t_ora',null);
  if(!t||Date.now()-t.agg>15*60e3){
    try{const p=new URLSearchParams({'$select':'data,valore','$where':"idsensore='5897' AND idoperatore='1' AND valore>-99",'$order':'data DESC','$limit':'1'});
      const j=await (await fetch('https://www.dati.lombardia.it/resource/647i-nhxk.json?'+p)).json();if(j&&j[0]){t={v:+j[0].valore,d:j[0].data,agg:Date.now()};LS.set('gc_t_ora',t)}}catch(e){}
  }
  if(!t||corrente!=='oggi'||row.querySelector('.gx-t'))return;
  const gg=LS.get('gc_gg_v1',null);let tot=null;
  if(gg&&gg.d){const y=new Date().getFullYear(),md=new Date().toISOString().slice(5,10),s=md>='10-15'?y:md<='04-15'?y-1:null;
    if(s!=null){tot=0;Object.keys(gg.d).forEach(g=>{const v=gg.d[g];if(g>=s+'-10-15'&&g<=(s+1)+'-04-15'&&v[1]>=100)tot+=Math.max(0,20-v[0])})}}
  const b=document.createElement('button');b.type='button';b.className='chip gx-t';b.title='Temperatura a Milano Brera (ARPA Lombardia)';
  b.innerHTML=ico('gradi')+' Milano '+t.v.toLocaleString('it-IT',{maximumFractionDigits:1})+' °C'+(tot!=null?' <span>· '+Math.round(tot).toLocaleString('it-IT')+' GG</span>':'');
  b.onclick=()=>apri('gradi');row.prepend(b);
}
function condividiScheda(){
  const f=$('#dform');if(!f||f.querySelector('#gxSh'))return;
  const st=f.querySelector('#stampaSch');if(!st)return;
  const a=document.createElement('a');a.href='#';a.className='ch';a.id='gxSh';a.style.textDecoration='none';a.innerHTML=ico('share')+' Condividi';
  a.onclick=async e=>{e.preventDefault();const url=location.href,tit=(f.querySelector('h3.gc-sec')||{}).textContent||'Impianto';
    try{if(navigator.share){await navigator.share({title:tit.trim(),url});return}}catch(err){if(err&&err.name==='AbortError')return}
    try{await navigator.clipboard.writeText(url);toast('Link copiato: chi ha accesso all’app lo apre direttamente sulla scheda')}catch(err){prompt('Copia il link',url)}};
  st.after(a);
}

/* ======================================================================
   6) NUMERO SULL'ICONA (scadenze e attività scadute + appunti da vedere)
   ====================================================================== */
const BADGE_K='gc_badge';
async function aggiornaBadge(){
  if(!('setAppBadge' in navigator)||!LS.get(BADGE_K,false)||!utente||modoOff)return;
  try{
    const t=oggi();
    const[s,a,p]=await Promise.all([
      sb.from('scadenze').select('id',{count:'exact',head:true}).eq('fatto',false).lte('data',t),
      sb.from('attivita').select('id',{count:'exact',head:true}).neq('stato','Fatto').lte('scadenza',t),
      sb.from('appunti').select('id',{count:'exact',head:true}).neq('stato','Visto')]);
    const n=(s.count||0)+(a.count||0)+(p.count||0);
    n?navigator.setAppBadge(n):navigator.clearAppBadge();
  }catch(e){}
}
async function attivaBadge(){
  if(!('setAppBadge' in navigator)){alert('Questo dispositivo non mostra numeri sull’icona delle app web. Su iPhone serve iOS 16.4 o successivo e l’app aggiunta alla schermata Home.');return}
  const on=!LS.get(BADGE_K,false);
  if(on&&W.Notification&&Notification.permission!=='granted'){const r=await Notification.requestPermission();if(r!=='granted'){alert('Senza il permesso alle notifiche l’iPhone non mostra il numero sull’icona.');return}}
  LS.set(BADGE_K,on);
  if(on){await aggiornaBadge();toast('Sull’icona compare il numero di scadenze e attività scadute e di appunti da vedere')}else{try{navigator.clearAppBadge()}catch(e){}toast('Numero sull’icona disattivato')}
  if(corrente==='altro')apri('altro');
}
setInterval(aggiornaBadge,10*60e3);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)aggiornaBadge()});

/* ======================================================================
   7) TRASCINA GIÙ PER AGGIORNARE (comodo nell'app sulla schermata Home)
   ====================================================================== */
(function(){
  let y0=null,dy=0,ind=null;const SOGLIA=80;
  const ok=()=>window.scrollY<=0&&!($('#dlg')&&$('#dlg').open)&&utente&&!document.querySelector('.aplb');
  document.addEventListener('touchstart',e=>{if(!ok()||e.touches.length!==1){y0=null;return}y0=e.touches[0].clientY;dy=0},{passive:true});
  document.addEventListener('touchmove',e=>{if(y0==null)return;dy=e.touches[0].clientY-y0;if(dy<=0){if(ind)ind.style.opacity=0;return}
    if(!ind){ind=document.createElement('div');ind.className='gx-ptr';ind.innerHTML=ico('fiamma')+'<span></span>';document.body.appendChild(ind)}
    const p=Math.min(1,dy/SOGLIA);ind.style.opacity=p;ind.style.transform='translate(-50%,'+(Math.min(dy,SOGLIA)*.6)+'px) rotate('+(p*270)+'deg)';ind.querySelector('span').textContent=p>=1?'Rilascia per aggiornare':'';},{passive:true});
  document.addEventListener('touchend',()=>{if(y0==null)return;const via=dy>=SOGLIA;y0=null;
    if(ind){if(via){ind.classList.add('gx-spin');setTimeout(()=>{ind&&ind.remove();ind=null},900)}else{ind.remove();ind=null}}
    if(via&&ok()){if(navigator.onLine===false){toast('Senza rete: restano i dati salvati');return}apri(corrente)}},{passive:true});
})();

/* ======================================================================
   aggancio
   ====================================================================== */
const _apri=apri;
apri=async function(k){
  const r=await _apri(k);
  try{
    if(k==='qualita')await boxDoppi();
    if(k==='altro'&&corrente==='altro'){const ch=document.querySelector('#main .chips');if(ch&&!ch.querySelector('.gx-bd')){const on=LS.get(BADGE_K,false);ch.insertAdjacentHTML('beforeend','<button type="button" class="chip gx-bd'+(on?' on':'')+'">'+(on?'✓ ':'')+'Numero sull’icona</button><button type="button" class="chip gx-vb">'+ico('verbale')+' Verbale di sopralluogo</button>');ch.querySelector('.gx-bd').onclick=attivaBadge;ch.querySelector('.gx-vb').onclick=()=>apriVerbale(null)}}
  }catch(e){}
  return r;
};
/* osserva la pagina: aggiunge i pulsanti dove servono */
let tOss=null;
new MutationObserver(()=>{clearTimeout(tOss);tOss=setTimeout(()=>{
  try{arricchisciAppunti(document);arricchisciModulo();condividiScheda();if(corrente==='oggi')chipMeteo();if(corrente==='qualita'&&$('#main .qd'))boxDoppi()}catch(e){}
},60)}).observe(document.body,{childList:true,subtree:true});
/* entrata morbida delle pagine */
const main=$('#main');
if(main&&!(W.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){
  let ultimo='';new MutationObserver(()=>{const k=corrente+'|'+location.hash;if(k===ultimo)return;ultimo=k;main.classList.remove('gx-in');void main.offsetWidth;main.classList.add('gx-in')}).observe(main,{childList:true});
}
setTimeout(aggiornaBadge,4000);

const st=document.createElement('style');
st.textContent=
'#main.gx-in{animation:gxIn .28s ease-out}@keyframes gxIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'+
'.vb-it{display:flex!important;gap:.5rem;align-items:flex-start;font-weight:400;padding:.3rem 0;border-top:1px solid var(--bd)}.vb-it input{width:auto;margin-top:.25rem}'+
'#vbList{max-height:38vh;overflow:auto;margin:.3rem 0 .6rem}'+
'.gx-near{margin:-.2rem 0 .6rem;align-items:center}.gx-nb{display:contents}'+
'.gx-dp{display:flex;gap:.6rem;align-items:center;justify-content:space-between;padding:.45rem 0;border-top:1px solid var(--bd);font-size:14px}.gx-dp:first-of-type{border-top:0}'+
'.gx-t{border-color:#5cc3e6}.gx-t .ic{color:#5cc3e6}'+
'.gx-ptr{position:fixed;top:calc(10px + env(safe-area-inset-top));left:50%;z-index:3000;display:flex;align-items:center;gap:.4rem;padding:.4rem .6rem;border-radius:999px;background:#2b1d16;color:#ffc247;box-shadow:0 6px 18px rgba(0,0,0,.35);opacity:0;pointer-events:none;font-size:12px}.gx-ptr .ic{width:20px;height:20px}'+
'.gx-ptr.gx-spin{animation:gxSp .8s linear infinite}@keyframes gxSp{to{transform:translate(-50%,48px) rotate(360deg)}}'+
'#vbBtn .ic,.vbS .ic{vertical-align:-3px}';
document.head.appendChild(st);
})();
