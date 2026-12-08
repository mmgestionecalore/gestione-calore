/* Gestione Calore – plus7 (dicembre 2026):
   1) Promemoria a orario con notifica    2) Calendario del mese (trascina per spostare)
   3) Come si entra (accesso alle centrali) 4) Comandi più furbi (usate di recente, errori di battitura)
   5) Il polso del lavoro */
(function(){
'use strict';
const D=document,W=window;
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const calmo=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
async function pagine(tab,sel,f){let out=[],da=0;for(;;){let q=sb.from(tab).select(sel).range(da,da+999);if(f)q=f(q);const{data,error}=await q;if(error)throw error;out=out.concat(data||[]);if(!data||data.length<1000)break;da+=1000}return out}
const GG=['dom','lun','mar','mer','gio','ven','sab'],MM=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'],MESI=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const pad=n=>String(n).padStart(2,'0');
const dIso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
function overlay(cls){const o=D.createElement('div');o.className='gx7-ov '+(cls||'');D.body.appendChild(o);D.documentElement.classList.add('gx-noscroll');const chiudi=()=>{o.remove();if(!D.querySelector('.gx7-ov,.gx6-ov,.gx-pdo,.gx-an'))D.documentElement.classList.remove('gx-noscroll')};o.addEventListener('click',e=>{if(e.target===o)chiudi()});return{o,chiudi}}

/* ======================================================================
   1) PROMEMORIA A ORARIO
   ====================================================================== */
const GIORNI_N={domenica:0,lunedi:1,martedi:2,mercoledi:3,giovedi:4,venerdi:5,sabato:6};
function quandoDa(s){
  const t=new Date();let m;s=String(s||'').trim();
  const sx=s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  if((m=sx.match(/^tra\s+(un'?ora|mezz'?ora|(\d+)\s*(minuti?|min|ore|ora|giorni?))\s*(?:di|che|per|a)?\s*(.*)$/))){
    let ms;if(m[1].startsWith('un'))ms=36e5;else if(m[1].startsWith('mezz'))ms=18e5;else{const n=+m[2],u=m[3];ms=n*(u.startsWith('min')?6e4:u.startsWith('gior')?864e5:36e5)}
    return{d:new Date(t.getTime()+ms),resto:s.slice(s.length-m[4].length).trim()}}
  m=sx.match(/^(?:(oggi|domani|dopodomani|lunedi|martedi|mercoledi|giovedi|venerdi|sabato|domenica)\s*)?(?:(?:alle|all'|a)\s*(\d{1,2})(?:[:.,](\d{2}))?\s*)?(?:di|che|per)?\s*(.*)$/);
  if(!m||(!m[1]&&!m[2]))return null;
  const d=new Date(t);d.setSeconds(0,0);
  const h=m[2]!=null?+m[2]:9,mi=m[3]!=null?+m[3]:0;if(h>23||mi>59)return null;
  if(m[1]==='domani')d.setDate(d.getDate()+1);
  else if(m[1]==='dopodomani')d.setDate(d.getDate()+2);
  else if(m[1]&&m[1]!=='oggi'){const w=GIORNI_N[m[1]];let k=(w-d.getDay()+7)%7;if(k===0)k=7;d.setDate(d.getDate()+k)}
  d.setHours(h,mi,0,0);
  if(!m[1]&&d<=t)d.setDate(d.getDate()+1);
  if(m[1]==='oggi'&&d<=t)return null;
  return{d,resto:s.slice(s.length-m[4].length).trim()};
}
function fmtQuando(d){const t=new Date(),o=dIso(t),dd=dIso(d),dom=dIso(new Date(t.getFullYear(),t.getMonth(),t.getDate()+1));const h=pad(d.getHours())+':'+pad(d.getMinutes());
  return (dd===o?'oggi':dd===dom?'domani':GG[d.getDay()]+' '+d.getDate()+' '+MM[d.getMonth()])+' alle '+h}
async function iscritto(){try{if(!('serviceWorker' in navigator)||!('PushManager' in W))return false;const r=await navigator.serviceWorker.ready;return !!(await r.pushManager.getSubscription())}catch(e){return false}}
async function salvaPromemoria(d,testo){
  if(modoOff){toast('Serve la rete');return}
  const{error}=await sb.from('promemoria').insert({quando:d.toISOString(),testo});
  if(error){toast('Non salvato: '+error.message);return}
  toast((await iscritto())?'Ti avviso '+fmtQuando(d):'Salvato per '+fmtQuando(d)+'. Per ricevere la notifica attiva «Notifica del mattino» in Altro');
  chipPromemoria(true);
}
async function listaPromemoria(){const{data}=await sb.from('promemoria').select('id,quando,testo').eq('inviato',false).order('quando');return data||[]}
async function eliminaPromemoria(id){const{error}=await sb.from('promemoria').delete().eq('id',id);toast(error?'Non eliminato':'Promemoria eliminato');chipPromemoria(true)}
async function vistaPromemoria(){
  const{o,chiudi}=overlay();
  const disegnaL=async()=>{
    const L=await listaPromemoria();
    o.innerHTML='<div class="gx7-box"><div class="gx7-h"><b>Promemoria</b><button type="button" class="ghost" data-c>Chiudi</button></div>'+
      (L.length?'<ul class="gx7-pl">'+L.map(p=>'<li><time>'+esc(fmtQuando(new Date(p.quando)))+'</time><span>'+esc(p.testo)+'</span><button type="button" class="ghost mini" data-del="'+esc(p.id)+'">Elimina</button></li>').join('')+'</ul>':'<p class="muted">Nessun promemoria in attesa.</p>')+
      '<p class="muted gx7-nota">Per crearne uno scrivi nella barra Comandi, per esempio: «ricordami alle 15 di chiamare Innova», «ricordami domani alle 9 di mandare la PEC», «ricordami tra 2 ore di richiamare». La notifica arriva entro un paio di minuti dall’orario.</p></div>';
    o.querySelector('[data-c]').onclick=chiudi;
    o.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{await eliminaPromemoria(b.dataset.del);disegnaL()});
  };
  disegnaL();
}
let chipT=0;
async function chipPromemoria(forza){
  if(corrente!=='oggi'||modoOff)return;const row=$('#apOggi');if(!row)return;
  if(!forza&&row.querySelector('.gx7-pc'))return;if(!forza&&Date.now()-chipT<20000)return;chipT=Date.now();
  let b=row.querySelector('.gx7-pc');const L=await listaPromemoria().catch(()=>[]);
  if(!L.length){if(b)b.remove();return}
  if(!b){b=D.createElement('button');b.type='button';b.className='chip gx7-pc';b.onclick=vistaPromemoria;row.appendChild(b)}
  b.innerHTML=ico('calendario')+' '+(L.length===1?'1 promemoria':L.length+' promemoria')+' <span>'+esc(fmtQuando(new Date(L[0].quando)))+'</span>';
}

/* ======================================================================
   2) CALENDARIO DEL MESE
   ====================================================================== */
let cal=null;
async function calendario(){
  const{o,chiudi}=overlay('gx7-cal');cal={o,chiudi,m:new Date(new Date().getFullYear(),new Date().getMonth(),1),sel:dIso(new Date()),it:[]};
  await caricaCal();
}
async function caricaCal(){
  if(!cal)return;const{o}=cal,m=cal.m;
  const da=new Date(m.getFullYear(),m.getMonth(),1),off=(da.getDay()+6)%7;const ini=new Date(da);ini.setDate(1-off);const fin=new Date(ini);fin.setDate(ini.getDate()+41);
  o.innerHTML='<div class="gx7-box gx7-cb"><p class="muted">Carico…</p></div>';
  let sc=[],at=[],pr=[];
  try{[sc,at,pr]=await Promise.all([
    pagine('scadenze','id,titolo,data,fatto,impianto,ricorrenza,note',q=>q.eq('fatto',false).gte('data',dIso(ini)).lte('data',dIso(fin))),
    pagine('attivita','id,titolo,scadenza,stato,priorita,note',q=>q.neq('stato','Fatto').gte('scadenza',dIso(ini)).lte('scadenza',dIso(fin))),
    sb.from('promemoria').select('id,quando,testo').eq('inviato',false).gte('quando',ini.toISOString()).lte('quando',new Date(fin.getTime()+864e5).toISOString()).then(r=>r.data||[])])}
  catch(e){o.innerHTML='<div class="gx7-box"><p>Non riesco a leggere il calendario.</p></div>';return}
  cal.it=[...sc.map(r=>({k:'sca',d:r.data,t:r.titolo||'Scadenza',s:r.impianto||'',r})),...at.map(r=>({k:'att',d:r.scadenza,t:r.titolo||'Attività',s:r.priorita?'priorità '+r.priorita.toLowerCase():'',r})),...pr.map(p=>({k:'pro',d:dIso(new Date(p.quando)),t:p.testo,s:'promemoria '+pad(new Date(p.quando).getHours())+':'+pad(new Date(p.quando).getMinutes()),r:p}))];
  disegnaCal(ini);
}
function disegnaCal(ini){
  const{o}=cal,m=cal.m,oggiS=dIso(new Date());
  const per={};cal.it.forEach((x,i)=>{x.i=i;(per[x.d]=per[x.d]||[]).push(x)});
  let g='';for(let i=0;i<42;i++){const d=new Date(ini);d.setDate(ini.getDate()+i);const s=dIso(d),L=per[s]||[],fuori=d.getMonth()!==m.getMonth();
    g+='<div class="gx7-d'+(fuori?' fuori':'')+(s===oggiS?' oggi':'')+(s===cal.sel?' sel':'')+(d.getDay()===0||d.getDay()===6?' fe':'')+(s<oggiS&&L.some(x=>x.k!=='pro')?' late':'')+'" data-d="'+s+'"><span class="gx7-n">'+d.getDate()+'</span>'+
      L.slice(0,3).map(x=>'<i class="gx7-p '+x.k+'" data-i="'+x.i+'">'+esc(x.t)+'</i>').join('')+(L.length>3?'<em>+'+(L.length-3)+'</em>':'')+'</div>'}
  const tot=cal.it.filter(x=>x.d.slice(0,7)===dIso(m).slice(0,7)).length;
  o.innerHTML='<div class="gx7-box gx7-cb"><div class="gx7-h"><button type="button" class="ghost" data-p aria-label="Mese precedente">‹</button><b>'+MESI[m.getMonth()]+' '+m.getFullYear()+' <small>'+tot+(tot===1?' voce':' voci')+'</small></b><button type="button" class="ghost" data-n aria-label="Mese successivo">›</button><button type="button" class="ghost" data-o>Oggi</button><button type="button" class="ghost" data-c>Chiudi</button></div>'+
    '<div class="gx7-leg"><span><i class="sca"></i>scadenze</span><span><i class="att"></i>attività</span><span><i class="pro"></i>promemoria</span><span class="muted">tieni premuto una voce e trascinala su un altro giorno</span></div>'+
    '<div class="gx7-w">'+['lun','mar','mer','gio','ven','sab','dom'].map(x=>'<span>'+x+'</span>').join('')+'</div><div class="gx7-g">'+g+'</div><div class="gx7-day"></div></div>';
  o.querySelector('[data-c]').onclick=()=>{cal.chiudi();cal=null};
  o.querySelector('[data-p]').onclick=()=>{cal.m=new Date(m.getFullYear(),m.getMonth()-1,1);caricaCal()};
  o.querySelector('[data-n]').onclick=()=>{cal.m=new Date(m.getFullYear(),m.getMonth()+1,1);caricaCal()};
  o.querySelector('[data-o]').onclick=()=>{cal.m=new Date(new Date().getFullYear(),new Date().getMonth(),1);cal.sel=dIso(new Date());caricaCal()};
  o.querySelectorAll('.gx7-d').forEach(c=>c.addEventListener('click',e=>{if(trascina.fatto)return;cal.sel=c.dataset.d;o.querySelectorAll('.gx7-d.sel').forEach(x=>x.classList.remove('sel'));c.classList.add('sel');giorno()}));
  o.querySelectorAll('.gx7-p').forEach(p=>agganciaTrascina(p));
  giorno();
}
function giorno(){
  if(!cal)return;const box=cal.o.querySelector('.gx7-day');if(!box)return;const L=cal.it.filter(x=>x.d===cal.sel);
  const d=new Date(cal.sel+'T12:00:00');
  box.innerHTML='<h4>'+GG[d.getDay()]+' '+d.getDate()+' '+MESI[d.getMonth()]+'</h4>'+(L.length?'<ul>'+L.map(x=>'<li class="'+x.k+'" data-i="'+x.i+'"><i></i><div><b>'+esc(x.t)+'</b>'+(x.s?'<small>'+esc(x.s)+'</small>':'')+'</div></li>').join('')+'</ul>':'<p class="muted">Niente in questo giorno.</p>');
  box.querySelectorAll('li[data-i]').forEach(li=>agganciaTrascina(li));
}
function apriVoce(x){
  if(!x)return;
  if(x.k==='pro'){if(confirm('Eliminare il promemoria «'+x.t+'»?'))eliminaPromemoria(x.r.id).then(caricaCal);return}
  modulo(x.r,x.k==='sca'?'scadenze':'attivita',()=>caricaCal());
}
async function sposta(x,nd){
  if(!x||x.d===nd)return;
  if(x.k==='pro'){const q=new Date(x.r.quando),n=new Date(nd+'T12:00:00');n.setHours(q.getHours(),q.getMinutes(),0,0);await sb.from('promemoria').update({quando:n.toISOString()}).eq('id',x.r.id);toast('Promemoria spostato');caricaCal();return}
  const tab=x.k==='sca'?'scadenze':'attivita',campo=x.k==='sca'?'data':'scadenza';
  const{error}=await sb.from(tab).update({[campo]:nd}).eq('id',x.r.id);
  if(error){toast('Non spostato: '+error.message);return}
  cal.sel=nd;caricaCal();
}
const trascina={on:false,fatto:false};
function agganciaTrascina(p){
  let tm=0,x0=0,y0=0,gh=null,sopra=null,attivo=false;
  const inizia=(cx,cy)=>{attivo=true;trascina.on=true;const x=cal.it[+p.dataset.i]||{};gh=D.createElement('i');gh.className='gx7-p '+(x.k||'')+' gx7-gh';gh.textContent=x.t||'';D.body.appendChild(gh);muovi(cx,cy);p.classList.add('gx7-src');if(navigator.vibrate)try{navigator.vibrate(15)}catch(e){}};
  const muovi=(cx,cy)=>{if(!gh)return;gh.style.left=cx+'px';gh.style.top=cy+'px';const el=D.elementFromPoint(cx,cy),c=el&&el.closest&&el.closest('.gx7-d');if(sopra&&sopra!==c)sopra.classList.remove('drop');sopra=c;if(c)c.classList.add('drop')};
  const fine=()=>{clearTimeout(tm);if(!attivo)return;attivo=false;trascina.on=false;trascina.fatto=true;setTimeout(()=>{trascina.fatto=false},350);if(gh)gh.remove();gh=null;p.classList.remove('gx7-src');const c=sopra;if(c)c.classList.remove('drop');sopra=null;if(c)sposta(cal.it[+p.dataset.i],c.dataset.d)};
  p.addEventListener('touchstart',e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY;tm=setTimeout(()=>inizia(x0,y0),330)},{passive:true});
  p.addEventListener('touchmove',e=>{const t=e.touches[0];if(!attivo){if(Math.hypot(t.clientX-x0,t.clientY-y0)>8)clearTimeout(tm);return}e.preventDefault();muovi(t.clientX,t.clientY)},{passive:false});
  p.addEventListener('touchend',fine);p.addEventListener('touchcancel',fine);
  p.addEventListener('mousedown',e=>{if(e.button)return;x0=e.clientX;y0=e.clientY;const mv=ev=>{if(!attivo&&Math.hypot(ev.clientX-x0,ev.clientY-y0)>5)inizia(ev.clientX,ev.clientY);if(attivo)muovi(ev.clientX,ev.clientY)};const up=()=>{D.removeEventListener('mousemove',mv);D.removeEventListener('mouseup',up);fine()};D.addEventListener('mousemove',mv);D.addEventListener('mouseup',up)});
  p.addEventListener('click',e=>{e.stopPropagation();if(trascina.fatto)return;apriVoce(cal.it[+p.dataset.i])});
}

/* ======================================================================
   3) COME SI ENTRA
   ====================================================================== */
if(MODULI.impianti&&!MODULI.impianti.campi.some(c=>c.k==='accesso'))MODULI.impianti.campi.splice(1,0,{k:'accesso',l:'Come si entra (chiavi, codici, referente sul posto, orari)',t:'long'});
function evidenziaAccesso(){
  const f=$('#dform');if(!f)return;f.querySelectorAll('dl.kv dt:not([data-gx7])').forEach(dt=>{dt.dataset.gx7='1';if(/^Come si entra/.test(dt.textContent)){dt.classList.add('gx7-acdt');const dd=dt.nextElementSibling;if(dd)dd.classList.add('gx7-acdd')}});
}
async function accessoBanner(){
  const b=$('#gxDove');if(!b||b.dataset.gx7)return;b.dataset.gx7='1';
  const a=(b.querySelector('.gx-dt b')||{}).textContent;if(!a||modoOff)return;
  const{data}=await sb.from('impianti').select('accesso').eq('indirizzo',a).maybeSingle();
  if(!data||!data.accesso||!b.isConnected)return;
  const el=D.createElement('div');el.className='gx7-acc';el.innerHTML='<small>Come si entra</small><span>'+esc(data.accesso).replace(/\n/g,'<br>')+'</span>';
  const da=b.querySelector('.gx-qui')||b.querySelector('.gx-da');if(da)da.before(el);b.classList.add('gx-haqui');
}

/* ======================================================================
   4) COMANDI PIÙ FURBI: centrali usate di recente
   ====================================================================== */
function usa(a){if(!a)return;const U=LS.get('gc_usati',{});const u=U[a]||{n:0,t:0};u.n++;u.t=Date.now();U[a]=u;const k=Object.keys(U);if(k.length>60){k.sort((x,y)=>U[x].t-U[y].t).slice(0,k.length-60).forEach(x=>delete U[x])}LS.set('gc_usati',U)}
function usati(mappa){const U=LS.get('gc_usati',{}),now=Date.now(),S={};Object.keys(U).forEach(a=>{const g=(now-U[a].t)/864e5;S[a]=U[a].n/(1+g/7)});if(mappa)return S;return Object.keys(S).sort((x,y)=>S[y]-S[x]).slice(0,4)}

/* ======================================================================
   5) IL POLSO DEL LAVORO
   ====================================================================== */
function lunedi(d){const x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return dIso(x)}
async function polso(){
  const{o,chiudi}=overlay();o.innerHTML='<div class="gx7-box"><p class="muted">Calcolo…</p></div>';
  const N=12,ini=new Date();ini.setDate(ini.getDate()-7*(N-1));const l0=lunedi(ini);
  let rg,aperte,scad;
  try{[rg,aperte,scad]=await Promise.all([
    pagine('registro','quando,tabella,azione,record_id,modifiche',q=>q.in('tabella',['attivita','scadenze']).gte('quando',l0)),
    pagine('attivita','id,scadenza,stato',q=>q.neq('stato','Fatto')),
    pagine('scadenze','id,data,fatto')])}
  catch(e){o.innerHTML='<div class="gx7-box"><p>Non riesco a calcolare.</p></div>';return}
  const sett=[];for(let i=0;i<N;i++){const d=new Date(l0+'T12:00:00');d.setDate(d.getDate()+7*i);sett.push({k:dIso(d),cr:0,ch:0,sc:0,st:0})}
  const idx={};sett.forEach((s,i)=>{idx[s.k]=i});const dataSc={};scad.forEach(s=>{dataSc[s.id]=s.data});
  rg.forEach(r=>{const w=idx[lunedi(new Date(r.quando))];if(w==null)return;const m=r.modifiche||{};
    if(r.tabella==='attivita'){if(r.azione==='INSERT')sett[w].cr++;else if(r.azione==='UPDATE'&&m.stato&&m.stato.a==='Fatto')sett[w].ch++}
    else if(r.tabella==='scadenze'&&r.azione==='UPDATE'&&m.fatto&&m.fatto.a===true){sett[w].sc++;const ds=(m.data&&m.data.a)||dataSc[r.record_id];const q=new Date(r.quando).toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'});if(ds&&q<=ds)sett[w].st++}});
  const t=oggi(),scadute=aperte.filter(a=>a.scadenza&&a.scadenza<t).length;
  const ult4=sett.slice(-4).reduce((s,x)=>s+x.ch,0),prec4=sett.slice(-8,-4).reduce((s,x)=>s+x.ch,0);
  const scT=sett.reduce((s,x)=>s+x.sc,0),stT=sett.reduce((s,x)=>s+x.st,0);
  const mx=Math.max(3,...sett.map(x=>Math.max(x.cr,x.ch)));
  const Wd=640,H=220,bw=(Wd-50)/N;
  let svg='<svg viewBox="0 0 '+Wd+' '+H+'" class="gx7-svg" role="img" aria-label="Attività aperte e chiuse per settimana">';
  [0,.5,1].forEach(f=>{const y=H-30-(H-50)*f;svg+='<line x1="34" x2="'+Wd+'" y1="'+y+'" y2="'+y+'" class="gx7-gr"/><text x="28" y="'+(y+4)+'" text-anchor="end" class="gx7-tx">'+Math.round(mx*f)+'</text>'});
  sett.forEach((s,i)=>{const x=40+i*bw,h1=(H-50)*s.cr/mx,h2=(H-50)*s.ch/mx,d=new Date(s.k+'T12:00:00');
    svg+='<rect class="gx7-b1" x="'+(x+bw*.12)+'" width="'+(bw*.36)+'" y="'+(H-30-h1)+'" height="'+h1+'" rx="3" style="--d:'+(i*40)+'ms"><title>'+s.cr+' create</title></rect>'+
      '<rect class="gx7-b2" x="'+(x+bw*.52)+'" width="'+(bw*.36)+'" y="'+(H-30-h2)+'" height="'+h2+'" rx="3" style="--d:'+(i*40+20)+'ms"><title>'+s.ch+' chiuse</title></rect>'+
      (i%2===N%2?'':'<text x="'+(x+bw/2)+'" y="'+(H-12)+'" text-anchor="middle" class="gx7-tx">'+d.getDate()+' '+MM[d.getMonth()]+'</text>')});
  svg+='</svg>';
  const kp=(n,l,s,c)=>'<div class="gx7-k'+(c?' '+c:'')+'"><b>'+n+'</b><span>'+l+'</span>'+(s?'<small>'+s+'</small>':'')+'</div>';
  o.innerHTML='<div class="gx7-box"><div class="gx7-h"><b>Il polso del lavoro</b><button type="button" class="ghost" data-c>Chiudi</button></div>'+
    '<div class="gx7-ks">'+kp(aperte.length,'attività aperte',scadute?scadute+' già scadute':'nessuna scaduta',scadute?'ko':'ok')+kp(ult4,'chiuse nelle ultime 4 settimane',prec4||ult4?(ult4>=prec4?'+':'')+(ult4-prec4)+' rispetto alle 4 prima':'')+kp(scT?Math.round(100*stT/scT)+'%':'—','scadenze chiuse in tempo',scT?stT+' su '+scT+' nelle ultime 12 settimane':'nessuna chiusa nelle ultime 12 settimane')+'</div>'+
    '<div class="gx7-leg"><span><i class="cr"></i>attività create</span><span><i class="ch"></i>attività chiuse</span><span class="muted">ultime 12 settimane</span></div>'+svg+
    '<p class="muted gx7-nota">Dati presi dal Registro modifiche: contano le attività create e quelle segnate «Fatto», e le scadenze segnate fatte entro la loro data.</p></div>';
  o.querySelector('[data-c]').onclick=chiudi;
}

/* ======================================================================
   aggancio
   ====================================================================== */
W.gx7={quandoDa,fmtQuando,salvaPromemoria,listaPromemoria,eliminaPromemoria,vistaPromemoria,calendario,polso,usa,usati};
function opzioniAltro(){
  if(corrente!=='altro')return;const ch=D.querySelector('#main .chips');if(!ch||ch.querySelector('.gx7-o'))return;
  ch.insertAdjacentHTML('beforeend','<button type="button" class="chip gx7-o gx7-c">'+ico('calendario')+' Calendario del mese</button><button type="button" class="chip gx7-o gx7-p">'+ico('calendario')+' Promemoria</button><button type="button" class="chip gx7-o gx7-l">'+ico('attivita')+' Il polso del lavoro</button>');
  ch.querySelector('.gx7-c').onclick=calendario;ch.querySelector('.gx7-p').onclick=vistaPromemoria;ch.querySelector('.gx7-l').onclick=polso;
}
function chipOggi(){
  if(corrente!=='oggi')return;const row=$('#apOggi');if(!row||row.querySelector('.gx7-cc'))return;
  const b=D.createElement('button');b.type='button';b.className='chip gx7-cc';b.innerHTML=ico('calendario')+' Calendario';b.onclick=calendario;row.appendChild(b);chipPromemoria(false);
}
let tO=null;
new MutationObserver(()=>{clearTimeout(tO);tO=setTimeout(()=>{try{
  opzioniAltro();chipOggi();evidenziaAccesso();accessoBanner();
  if(cal&&[...D.querySelectorAll('.toast')].some(t=>t.textContent==='Annullato'&&!t.dataset.gx7)){D.querySelectorAll('.toast').forEach(t=>t.dataset.gx7='1');caricaCal()}
}catch(e){}},90)}).observe(D.body,{childList:true,subtree:true});

const st=D.createElement('style');
st.textContent=
'.gx7-ov{position:fixed;inset:0;z-index:2800;background:rgba(10,5,2,.6);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;justify-content:center;align-items:flex-start;padding:max(4vh,env(safe-area-inset-top)) 8px 8px;overflow:auto;animation:gx7in .2s ease-out}@keyframes gx7in{from{opacity:0}}'+
'.gx7-box{width:min(760px,100%);border-radius:20px;background:#26160d;color:#fdebd3;border:1px solid #6b3a1c;box-shadow:0 30px 60px rgba(0,0,0,.5);padding:14px 14px 18px}.gx7-h{display:flex;align-items:center;gap:8px;margin-bottom:8px}.gx7-h b{flex:1;font:600 20px Barlow,system-ui,sans-serif;text-transform:capitalize}.gx7-h b small{font-size:13px;opacity:.7;text-transform:none;margin-left:6px}.gx7-h button{padding:6px 12px!important}'+
'.gx7-nota{font-size:12px;margin-top:10px}'+
/* promemoria */
'.gx7-pl{list-style:none;margin:0;padding:0}.gx7-pl li{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:10px 4px;border-bottom:1px solid rgba(150,120,95,.2)}.gx7-pl time{font-size:13px;color:#ffb35c;white-space:nowrap}'+
/* calendario */
'.gx7-leg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;margin:0 0 8px}.gx7-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}.gx7-leg i.sca,.gx7-p.sca,.gx7-day li.sca i{background:#ffc247}.gx7-leg i.att,.gx7-p.att,.gx7-day li.att i{background:#ff8a1f}.gx7-leg i.pro,.gx7-p.pro,.gx7-day li.pro i{background:#b48cff}'+
'.gx7-w,.gx7-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.gx7-w span{font-size:11px;text-transform:uppercase;letter-spacing:.1em;text-align:center;opacity:.7;padding-bottom:4px}'+
'.gx7-d{min-height:78px;border-radius:10px;background:rgba(150,120,95,.09);padding:4px;display:flex;flex-direction:column;gap:2px;overflow:hidden;cursor:pointer;transition:background .15s,box-shadow .15s;animation:gx7c .35s cubic-bezier(.2,.8,.2,1) both}@keyframes gx7c{from{opacity:0;transform:scale(.96)}}'+
'.gx7-d.fe{background:rgba(150,120,95,.05)}.gx7-d.fuori{opacity:.4}.gx7-d.oggi{box-shadow:inset 0 0 0 2px #ff8a1f}.gx7-d.sel{background:rgba(255,138,31,.18)}.gx7-d.late .gx7-n{color:#ff6b6b}.gx7-d.drop{background:rgba(255,194,71,.35);box-shadow:inset 0 0 0 2px #ffc247}'+
'.gx7-n{font-size:12px;font-weight:700;opacity:.9}.gx7-p{display:block;font-style:normal;font-size:10.5px;line-height:1.25;color:#1b110b;border-radius:5px;padding:2px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab}.gx7-d em{font-size:10px;opacity:.75;font-style:normal}'+
'.gx7-p.gx7-src{opacity:.35}.gx7-gh{position:fixed;z-index:3000;pointer-events:none;transform:translate(-50%,-120%) rotate(-3deg) scale(1.15);box-shadow:0 10px 24px rgba(0,0,0,.5);max-width:160px;font-size:12px!important;padding:5px 8px!important}'+
'.gx7-day li{touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.gx7-day li.gx7-src{opacity:.4}'+
'.gx7-day{margin-top:12px}.gx7-day h4{margin:.2rem 0 .4rem;text-transform:capitalize}.gx7-day ul{list-style:none;margin:0;padding:0}.gx7-day li{display:flex;gap:10px;align-items:flex-start;padding:8px;border-radius:10px;cursor:pointer}.gx7-day li:active,.gx7-day li:hover{background:rgba(255,138,31,.1)}.gx7-day li i{flex:none;width:10px;height:10px;border-radius:3px;margin-top:5px}.gx7-day li b{display:block;font-weight:600}.gx7-day li small{display:block;font-size:12px;opacity:.75}'+
'@media(max-width:560px){.gx7-d{min-height:58px;padding:3px}.gx7-p{font-size:0;height:8px;padding:0;border-radius:3px}.gx7-gh{font-size:12px!important;height:auto}.gx7-n{font-size:11px}}'+
/* come si entra */
'dt.gx7-acdt{color:#ffc247!important}dd.gx7-acdd{white-space:pre-wrap;background:rgba(255,194,71,.1);border-left:3px solid #ffc247;padding:6px 10px!important;border-radius:6px}'+
'.gx7-acc{grid-column:1/-1;display:flex;flex-direction:column;gap:3px;padding:8px 10px;border-radius:12px;background:rgba(255,194,71,.14);border-left:3px solid #ffc247;font-size:14px}.gx7-acc small{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:#ffc247}'+
/* polso */
'.gx7-ks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:12px}.gx7-k{padding:10px;border-radius:14px;background:rgba(150,120,95,.1);display:flex;flex-direction:column;gap:2px}.gx7-k b{font:700 30px "Barlow Condensed",Barlow,sans-serif;color:#ffc247}.gx7-k.ko b{color:#ff6b6b}.gx7-k.ok b{color:#7fd69c}.gx7-k span{font-size:13px}.gx7-k small{font-size:11px;opacity:.7}'+
'@media(max-width:560px){.gx7-ks{grid-template-columns:1fr}}'+
'.gx7-leg i.cr{background:#5cc3e6}.gx7-leg i.ch{background:#ff8a1f}.gx7-svg{width:100%;height:auto}.gx7-gr{stroke:rgba(150,120,95,.25)}.gx7-tx{fill:#c9a98a;font-size:11px}'+
'.gx7-b1{fill:#5cc3e6}.gx7-b2{fill:#ff8a1f}.gx7-b1,.gx7-b2{transform-box:fill-box;transform-origin:50% 100%;animation:gx7b .8s cubic-bezier(.2,.8,.2,1) var(--d) both}@keyframes gx7b{from{transform:scaleY(0)}}'+
'@media (prefers-reduced-motion:reduce){.gx7-d,.gx7-b1,.gx7-b2{animation:none!important}}';
D.head.appendChild(st);
})();
