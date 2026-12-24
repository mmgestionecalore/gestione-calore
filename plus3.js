/* Gestione Calore – chicche (dicembre 2026):
   apertura con briefing, mappa viva, copertina della scheda impianto, «La tua settimana»,
   modalità riunione, numeri che scorrono e festeggiamenti, tema che segue il sole.
   Si appoggia a app.js, plus.js e plus2.js senza modificarli. */
(function(){
'use strict';
if(typeof MODULI==='undefined')return;
const W=window,D=document;
const LS={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const calmo=!!(W.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const isoRoma=d=>d.toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'});
const piu=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const lunedi=s=>{const d=new Date(s+'T12:00:00Z'),g=(d.getUTCDay()+6)%7;return piu(s,-g)};
const nome=()=>{const u=utente||{},m=u.user_metadata||{};if(m.nome)return String(m.nome).split(' ')[0];const e=String(u.email||'').toLowerCase();return /andrea|lampignani/.test(e)?'Andrea':/gianluca|sardo/.test(e)?'Gianluca':''};
const conta=async q=>{try{const r=await q;return r.count||0}catch(e){return 0}};
const FIAMMA='<svg class="gx-fl" viewBox="0 0 64 80" aria-hidden="true"><defs><radialGradient id="gxg1" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffc247"/><stop offset="1" stop-color="#ff5a1f"/></radialGradient><radialGradient id="gxg2" cx="50%" cy="75%" r="55%"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#ffb02e"/></radialGradient></defs><path class="gx-f1" fill="url(#gxg1)" d="M32 4C36 18 52 26 52 48a20 20 0 0 1-40 0c0-10 5-16 9-20 1 6 4 9 7 10-2-12 1-24 4-34z"/><path class="gx-f2" fill="url(#gxg2)" d="M32 36c3 7 10 10 10 19a10 10 0 0 1-20 0c0-5 3-8 5-10 1 3 2 4 4 5-1-5 0-10 1-14z"/></svg>';

/* ======================================================================
   1) APERTURA CON BRIEFING
   ====================================================================== */
function haSessione(){try{for(let i=0;i<localStorage.length;i++)if(/^sb-.*-auth-token$/.test(localStorage.key(i)))return true}catch(e){}return false}
async function briefing(){
  const t=oggi();
  const[pass,oggiN,att,apn]=await Promise.all([
    conta(sb.from('scadenze').select('id',{count:'exact',head:true}).eq('fatto',false).lt('data',t)),
    conta(sb.from('scadenze').select('id',{count:'exact',head:true}).eq('fatto',false).eq('data',t)),
    conta(sb.from('attivita').select('id',{count:'exact',head:true}).neq('stato','Fatto').lte('scadenza',t)),
    conta(sb.from('appunti').select('id',{count:'exact',head:true}).neq('stato','Visto'))]);
  LS.set('gc_scad_pass',pass);
  const p=[];
  if(oggiN)p.push(oggiN+(oggiN===1?' scadenza oggi':' scadenze oggi'));
  if(pass)p.push(pass+(pass===1?' scadenza passata':' scadenze passate'));
  if(att)p.push(att+(att===1?' attività da chiudere':' attività da chiudere'));
  if(apn)p.push(apn+(apn===1?' appunto da vedere':' appunti da vedere'));
  return p.length?p.join(' · '):'Niente di urgente oggi: tutto in ordine';
}
function splash(){
  if(!LS.get('gc_splash',true)||!haSessione()||/\//.test(location.hash)){const iv=setInterval(()=>{if(utente&&$('#main')&&$('#main').innerText.length>50){clearInterval(iv);dopoSplash()}},500);setTimeout(()=>clearInterval(iv),30000);return}
  const h=new Date().toLocaleString('it-IT',{timeZone:'Europe/Rome',hour:'numeric',hour12:false})|0;
  const sal=h<5?'Buonanotte':h<13?'Buongiorno':h<18?'Buon pomeriggio':'Buonasera';
  const t=LS.get('gc_t_ora',null);
  const o=D.createElement('div');o.className='gx-sp'+(calmo?' calmo':'');o.setAttribute('role','status');
  o.innerHTML='<div class="gx-sp-in">'+FIAMMA+'<div class="gx-sp-t" id="gxSal">'+sal+'</div>'+
    '<div class="gx-sp-s">'+new Date().toLocaleDateString('it-IT',{timeZone:'Europe/Rome',weekday:'long',day:'numeric',month:'long'})+(t?' · Milano '+t.v.toLocaleString('it-IT',{maximumFractionDigits:1})+' °C':'')+'</div>'+
    '<div class="gx-sp-b" id="gxBrief">&nbsp;</div><div class="gx-sp-x">Tocca per entrare</div></div>';
  D.body.appendChild(o);
  const t0=Date.now();let via=false;
  const chiudi=()=>{if(via)return;via=true;o.classList.add('esci');setTimeout(()=>{o.remove();dopoSplash()},calmo?0:450)};
  o.onclick=chiudi;
  const iv=setInterval(()=>{
    const pronto=utente&&$('#main')&&$('#main').innerText.length>50,dt=Date.now()-t0;
    if(utente&&!o.dataset.n){o.dataset.n=1;const n=nome();if(n)$('#gxSal').textContent=sal+' '+n;briefing().then(b=>{const e=$('#gxBrief');if(e){e.textContent=b;e.classList.add('ok')}o.dataset.b=1}).catch(()=>{o.dataset.b=1})}
    if(!haSessione()&&dt>800){clearInterval(iv);o.remove();return}
    if((pronto&&o.dataset.b&&dt>1000)||dt>3000){clearInterval(iv);chiudi()}
  },120);
}
function dopoSplash(){
  /* il lunedì, una volta: «La tua settimana» */
  const t=isoRoma(new Date()),w=lunedi(t);
  if(t===w&&LS.get('gc_sett_vista','')!==w&&corrente==='oggi'&&!location.hash.includes('/')){LS.set('gc_sett_vista',w);setTimeout(settimana,300)}
}

/* ======================================================================
   2) MAPPA VIVA: aloni di stato e giro animato
   ====================================================================== */
let statoCache=null;
async function statiImpianti(){
  if(statoCache&&Date.now()-statoCache.t<120e3)return statoCache.m;
  const t=oggi(),m={};
  const[s,a]=await Promise.all([
    sb.from('scadenze').select('impianto').eq('fatto',false).lt('data',t),
    sb.from('appunti').select('impianto').neq('stato','Visto')]);
  (a.data||[]).forEach(r=>{if(r.impianto)m[r.impianto]='wa'});
  (s.data||[]).forEach(r=>String(r.impianto||'').split(/[;+]/).map(x=>x.trim()).filter(Boolean).forEach(x=>{m[x]='ko'}));
  statoCache={t:Date.now(),m};return m;
}
async function decoraMappa(){
  if(typeof mapMk==='undefined'||modoOff)return;
  let m;try{m=await statiImpianti()}catch(e){return}
  const nk=norm;const per={};Object.keys(m).forEach(k=>{per[nk(k)]=m[k]});
  let nko=0,nwa=0;
  Object.keys(mapMk).forEach(a=>{const mk=mapMk[a],el=mk&&mk.getElement&&mk.getElement();if(!el)return;const s=per[nk(a)];el.classList.remove('gx-ko','gx-wa');if(s){el.classList.add('gx-'+s);s==='ko'?nko++:nwa++}});
  const info=$('#mapbox');if(info&&!$('#gxLeg')){const p=D.createElement('p');p.id='gxLeg';p.className='muted gx-leg';info.after(p)}
  const lg=$('#gxLeg');if(lg)lg.innerHTML='<span class="gx-dot ko"></span> scadenze passate ('+nko+') · <span class="gx-dot wa"></span> appunti da vedere ('+nwa+') · le altre centrali sono in ordine';
}
if(typeof mapDisegna==='function'){const _md=mapDisegna;mapDisegna=function(){const r=_md.apply(this,arguments);setTimeout(decoraMappa,50);return r}}
if(typeof mapGiroDisegna==='function'){const _mg=mapGiroDisegna;mapGiroDisegna=function(){const r=_mg.apply(this,arguments);
  if(!calmo)setTimeout(()=>{try{mapGiroLay.eachLayer(l=>{const ps=[];if(l.eachLayer)l.eachLayer(x=>ps.push(x));else ps.push(l);ps.forEach(x=>{const el=x.getElement&&x.getElement();if(el&&el.getTotalLength){const L0=el.getTotalLength();el.style.strokeDasharray=L0;el.style.strokeDashoffset=L0;el.getBoundingClientRect();el.style.transition='stroke-dashoffset 2.2s ease-in-out';el.style.strokeDashoffset=0;setTimeout(()=>{el.style.strokeDasharray='';el.style.transition=''},2400)}})})}catch(e){}},60);
  return r}}

/* ======================================================================
   3) COPERTINA NELLA SCHEDA IMPIANTO
   ====================================================================== */
const fotoCov={};
async function copertina(){
  const f=$('#dform');if(!f||f.querySelector('.gx-cov')||!f.querySelector('#stampaSch'))return;
  const h=f.querySelector('h3.gc-sec');if(!h)return;
  const a=h.textContent.trim();if(!a)return;
  const c=D.createElement('div');c.className='gx-cov';
  c.innerHTML='<div class="gx-cov-bg">'+FIAMMA+'</div><div class="gx-cov-tx"><div class="gx-cov-k">Centrale termica</div><div class="gx-cov-t">'+esc(a)+'</div><div class="gx-cov-s" id="gxCovS"></div></div>';
  h.before(c);h.classList.add('gx-hid');
  const[ir,ap]=await Promise.all([sb.from('impianti').select('lotto,fornitore,tipologia,potenza_kw').eq('indirizzo',a).maybeSingle(),
    modoOff?{data:[]}:sb.from('appunti').select('foto,creato_il').eq('impianto',a).neq('foto','{}').order('creato_il',{ascending:false}).limit(1)]);
  const r=ir.data||{},s=$('#gxCovS');
  if(s)s.textContent=[r.lotto,r.fornitore,r.tipologia,r.potenza_kw?String(r.potenza_kw).replace('.',',')+' kW':''].filter(Boolean).join(' · ');
  const fp=ap.data&&ap.data[0]&&ap.data[0].foto&&ap.data[0].foto[0];
  if(fp){try{if(!fotoCov[fp]){const{data}=await sb.storage.from('appunti').download(fp);if(data)fotoCov[fp]=URL.createObjectURL(data)}
    if(fotoCov[fp]&&c.isConnected){const bg=c.querySelector('.gx-cov-bg');bg.innerHTML='';bg.style.backgroundImage='url("'+fotoCov[fp]+'")';c.classList.add('foto');
      c.querySelector('.gx-cov-k').textContent='Ultima foto · '+new Date(ap.data[0].creato_il).toLocaleDateString('it-IT',{timeZone:'Europe/Rome'})}}catch(e){}}
}

/* ======================================================================
   4) LA TUA SETTIMANA
   ====================================================================== */
async function settimana(){
  if(modoOff){toast('Serve la rete');return}
  const t=oggi(),lu=lunedi(t),do_=piu(lu,6),lp=piu(lu,-7);
  const o=D.createElement('div');o.className='gx-wk';o.innerHTML='<div class="gx-wk-c"><div class="gx-wk-load">'+FIAMMA+'<p>Preparo la tua settimana…</p></div></div>';D.body.appendChild(o);
  const chiudi=()=>{o.classList.add('esci');setTimeout(()=>o.remove(),calmo?0:300)};
  const[sc,pa,at,ap,af,sf,ggR]=await Promise.all([
    sb.from('scadenze').select('data,titolo,impianto').eq('fatto',false).gte('data',t).lte('data',do_).order('data'),
    conta(sb.from('scadenze').select('id',{count:'exact',head:true}).eq('fatto',false).lt('data',t)),
    sb.from('attivita').select('titolo,scadenza,priorita').neq('stato','Fatto').lte('scadenza',do_).order('scadenza'),
    sb.from('appunti').select('impianto,testo,creato_il').neq('stato','Visto').order('creato_il',{ascending:false}),
    conta(sb.from('attivita').select('id',{count:'exact',head:true}).eq('stato','Fatto').gte('aggiornato_il',lp)),
    conta(sb.from('scadenze').select('id',{count:'exact',head:true}).eq('fatto',true).gte('aggiornato_il',lp)),
    sb.from('gradi_giorno').select('giorno,t_media,misure').gte('giorno',piu(lp,0)).order('giorno')]);
  const S=sc.data||[],A=at.data||[],P=ap.data||[],G=ggR.data||[];
  const ggDi=(a,b)=>G.filter(x=>x.giorno>=a&&x.giorno<=b&&x.misure>=100).reduce((s,x)=>s+Math.max(0,20-x.t_media),0);
  const ggQ=ggDi(lu,t),ggP=ggDi(lp,piu(lp,(new Date(t)-new Date(lu))/864e5)),tm=G.filter(x=>x.giorno>=lu).map(x=>+x.t_media);
  const li=(d,tx)=>'<li><span class="gx-wk-d">'+d+'</span><span>'+tx+'</span></li>';
  const gg=d=>new Date(d+'T12:00:00Z').toLocaleDateString('it-IT',{weekday:'short',day:'numeric'});
  const card=(cls,ic,tit,big,lab,corpo)=>'<section class="gx-wk-k '+cls+'"><div class="gx-wk-h">'+ico(ic)+' '+tit+'</div><div class="gx-wk-n">'+big+'</div><div class="gx-wk-l">'+lab+'</div>'+(corpo||'')+'</section>';
  const k=[
    card('k1','fiamma','La tua settimana','<span class="gx-wk-sal">'+(nome()?'Ciao '+esc(nome()):'Ciao')+'</span>','dal '+fmtD(lu)+' al '+fmtD(do_),'<p class="gx-wk-p">Scorri per vedere scadenze, attività, appunti e clima della settimana.</p>'),
    card('k2','calendario','Scadenze',S.length,S.length===1?'in scadenza questa settimana':'in scadenza questa settimana'+(pa?' · '+pa+' già passate':''),S.length?'<ul class="gx-wk-ul">'+S.slice(0,7).map(x=>li(gg(x.data),esc(x.titolo||'')+(x.impianto?' <i>'+esc(x.impianto)+'</i>':''))).join('')+'</ul>':'<p class="gx-wk-p">Settimana libera da scadenze.</p>'),
    card('k3','attivita','Da fare',A.length,'attività da chiudere entro domenica',A.length?'<ul class="gx-wk-ul">'+A.slice(0,7).map(x=>li(x.scadenza<t?'<b class="late">'+gg(x.scadenza)+'</b>':gg(x.scadenza),esc(x.titolo||''))).join('')+'</ul>':'<p class="gx-wk-p">Niente in sospeso.</p>'),
    card('k4','appunti','Appunti',P.length,P.length===1?'appunto da vedere':'appunti da vedere',P.length?'<ul class="gx-wk-ul">'+P.slice(0,5).map(x=>li(gg(isoRoma(new Date(x.creato_il))),esc((x.impianto?x.impianto+' · ':'')+String(x.testo||'').slice(0,70)))).join('')+'</ul>':''),
    card('k5','gradi','Clima',Math.round(ggQ).toLocaleString('it-IT'),'gradi giorno da lunedì'+(ggP?' · '+(ggQ>=ggP?'+':'')+Math.round(100*(ggQ-ggP)/ggP)+'% sulla settimana scorsa':''),tm.length?'<p class="gx-wk-p">Media '+(tm.reduce((a,b)=>a+b,0)/tm.length).toLocaleString('it-IT',{maximumFractionDigits:1})+' °C · minima giornaliera '+Math.min(...tm).toLocaleString('it-IT',{maximumFractionDigits:1})+' °C</p>':''),
    card('k6','check','Settimana scorsa',af+sf,'cose chiuse ('+af+' attività, '+sf+' scadenze)','<p class="gx-wk-p">'+(af+sf?'Bel lavoro.':'Si riparte.')+'</p><button type="button" class="gx-wk-go">Andiamo</button>')];
  o.innerHTML='<div class="gx-wk-c"><button type="button" class="gx-wk-x" aria-label="Chiudi">✕</button><div class="gx-wk-s">'+k.join('')+'</div><div class="gx-wk-dots">'+k.map((_,i)=>'<i'+(i?'':' class="on"')+'></i>').join('')+'</div></div>';
  const sc_=o.querySelector('.gx-wk-s'),dots=[...o.querySelectorAll('.gx-wk-dots i')];
  sc_.addEventListener('scroll',()=>{const i=Math.round(sc_.scrollLeft/sc_.clientWidth);dots.forEach((d,j)=>d.classList.toggle('on',i===j))},{passive:true});
  dots.forEach((d,i)=>d.onclick=()=>sc_.scrollTo({left:i*sc_.clientWidth,behavior:calmo?'auto':'smooth'}));
  o.querySelector('.gx-wk-x').onclick=chiudi;o.querySelector('.gx-wk-go').onclick=chiudi;
  o.addEventListener('click',e=>{if(e.target===o)chiudi()});
  D.addEventListener('keydown',function k(e){if(e.key==='Escape'){chiudi();D.removeEventListener('keydown',k)}});
}
IC.check='<path d="M20 6 9 17l-5-5"/>';
if(!IC.calendario)IC.calendario='<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>';
if(!IC.attivita)IC.attivita='<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>';

/* ======================================================================
   5) MODALITÀ RIUNIONE (Hub contratti e Contabilità a tutto schermo)
   ====================================================================== */
function riunione(on){
  D.body.classList.toggle('gx-riu',on);
  try{if(on&&D.documentElement.requestFullscreen&&!D.fullscreenElement)D.documentElement.requestFullscreen().catch(()=>{});if(!on&&D.fullscreenElement)D.exitFullscreen()}catch(e){}
  let x=$('#gxRiuX');
  if(on&&!x){x=D.createElement('button');x.id='gxRiuX';x.type='button';x.textContent='Esci dalla modalità riunione';x.onclick=()=>riunione(false);D.body.appendChild(x)}
  if(!on&&x)x.remove();
}
D.addEventListener('keydown',e=>{if(e.key==='Escape'&&D.body.classList.contains('gx-riu'))riunione(false)});
function pulsanteRiunione(){
  if(!(corrente==='hub'||corrente==='contabilita')||$('#gxRiuB')||D.body.classList.contains('gx-riu'))return;
  const ho=$('#main .ho');if(!ho)return;
  const b=D.createElement('button');b.id='gxRiuB';b.type='button';b.className='gx-riu-b';b.innerHTML=ico('schermo')+' Modalità riunione';b.onclick=()=>riunione(true);
  ho.appendChild(b);
}
IC.schermo='<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>';

/* ======================================================================
   6) NUMERI CHE SCORRONO E PICCOLE SODDISFAZIONI
   ====================================================================== */
function scorriNumeri(){
  if(calmo)return;
  D.querySelectorAll('.ho-n > b:not([data-gx]), .kpi > b:not([data-gx])').forEach(b=>{
    b.dataset.gx=1;const tx=b.textContent.trim();if(!/^\d{1,3}(\.\d{3})*$|^\d+$/.test(tx))return;
    const fin=parseInt(tx.replace(/\./g,''),10);if(!(fin>1))return;
    const t0=performance.now(),dur=Math.min(900,400+fin*4);
    const step=now=>{const p=Math.max(0,Math.min(1,(now-t0)/dur)),e=1-Math.pow(1-p,3);b.textContent=Math.round(fin*e).toLocaleString('it-IT');if(p<1)requestAnimationFrame(step);else b.textContent=tx};
    b.textContent='0';requestAnimationFrame(step);
  });
}
function segnaIniziali(){
  const f=$('#dform');if(!f)return;
  const s=f.querySelector('select[name="stato"]'),c=f.querySelector('input[name="fatto"]');
  if(s&&s.dataset.gxIni==null)s.dataset.gxIni=s.value;
  if(c&&c.dataset.gxIni==null)c.dataset.gxIni=c.checked?'1':'0';
}
D.addEventListener('submit',e=>{
  const f=e.target;if(!f||f.id!=='dform')return;
  const s=f.querySelector('select[name="stato"]'),c=f.querySelector('input[name="fatto"]');
  const fatto=(s&&s.value==='Fatto'&&s.dataset.gxIni!=='Fatto')||(c&&c.checked&&c.dataset.gxIni==='0');
  if(fatto)setTimeout(festeggia,450);
},true);
async function festeggia(){
  if(!calmo){const o=D.createElement('div');o.className='gx-ok';o.innerHTML='<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M14 27l8 8 16-17"/></svg><span>Fatto</span>';D.body.appendChild(o);setTimeout(()=>o.remove(),1500)}
  else toast('Fatto ✓');
  const prima=LS.get('gc_scad_pass',0);
  const ora=await conta(sb.from('scadenze').select('id',{count:'exact',head:true}).eq('fatto',false).lt('data',oggi()));
  LS.set('gc_scad_pass',ora);
  if(prima>0&&ora===0){coriandoli();toast('Nessuna scadenza passata: complimenti!')}
}
function coriandoli(){
  if(calmo)return;
  const c=D.createElement('canvas');c.className='gx-conf';D.body.appendChild(c);
  const x=c.getContext('2d'),dpr=W.devicePixelRatio||1;c.width=innerWidth*dpr;c.height=innerHeight*dpr;x.scale(dpr,dpr);
  const col=['#ff8a1f','#ffc247','#ff5a1f','#fff3b0','#5cc3e6','#7bdc8a'];
  const P=Array.from({length:140},()=>({x:innerWidth/2,y:innerHeight*.35,vx:(Math.random()-.5)*14,vy:-Math.random()*13-4,r:Math.random()*6+3,c:col[Math.random()*col.length|0],a:Math.random()*6,va:(Math.random()-.5)*.3}));
  const t0=performance.now();
  (function f(now){const dt=now-t0;x.clearRect(0,0,innerWidth,innerHeight);
    P.forEach(p=>{p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.globalAlpha=Math.max(0,1-dt/2600);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()});
    if(dt<2600)requestAnimationFrame(f);else c.remove()})(t0);
}

/* ======================================================================
   7) TEMA CHE SEGUE IL SOLE (di notte scuro anche se il telefono è chiaro)
   ====================================================================== */
function sole(d){ /* alba e tramonto a Milano, in minuti UTC (formula NOAA semplificata) */
  const lat=45.4642*Math.PI/180,lng=9.19,rad=Math.PI/180;
  const n=Math.floor((Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5);
  const g=2*Math.PI/365*(n-1);
  const eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
  const dec=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
  const ha=Math.acos(Math.cos(90.833*rad)/(Math.cos(lat)*Math.cos(dec))-Math.tan(lat)*Math.tan(dec))/rad;
  return[720-4*(lng+ha)-eq,720-4*(lng-ha)-eq];
}
let cssNotte=null;
function preparaNotte(){
  if(cssNotte)return;let t='';
  for(const ss of D.styleSheets){let rr;try{rr=ss.cssRules}catch(e){continue}
    for(const r of rr){if(r.media&&/prefers-color-scheme:\s*dark/.test(r.media.mediaText||r.conditionText||'')){for(const x of r.cssRules){if(!x.selectorText)continue;
      const sel=x.selectorText.split(',').map(s=>s.trim()===':root'?'html.gx-notte':'html.gx-notte '+s.trim()).join(',');t+=sel+'{'+x.style.cssText+'}'}}}}
  cssNotte=D.createElement('style');cssNotte.id='gxNotte';cssNotte.textContent=t;D.head.appendChild(cssNotte);
}
function tema(){
  const modo=LS.get('gc_tema','sole');const meta=D.querySelector('meta[name="theme-color"]');
  if(modo!=='sole'){D.documentElement.classList.remove('gx-notte');return}
  const n=new Date(),[al,tr]=sole(n),m=n.getUTCHours()*60+n.getUTCMinutes(),notte=m<al||m>tr;
  if(notte)preparaNotte();
  D.documentElement.classList.toggle('gx-notte',notte);
  if(meta)meta.setAttribute('content','#3a1c10');
}
tema();setInterval(tema,5*60e3);

/* ======================================================================
   aggancio
   ====================================================================== */
const _apri=apri;
apri=async function(k){
  if(D.body.classList.contains('gx-riu')&&k!=='hub'&&k!=='contabilita')riunione(false);
  const r=await _apri(k);
  try{
    if(k==='mappa')setTimeout(decoraMappa,300);
    if(k==='altro'&&corrente==='altro'){const ch=D.querySelector('#main .chips');if(ch&&!ch.querySelector('.gx-opt')){
      const sp=LS.get('gc_splash',true),tm=LS.get('gc_tema','sole');
      ch.insertAdjacentHTML('beforeend','<button type="button" class="chip gx-opt gx-o1'+(sp?' on':'')+'">'+(sp?'✓ ':'')+'Animazione d’apertura</button><button type="button" class="chip gx-opt gx-o2'+(tm==='sole'?' on':'')+'">'+(tm==='sole'?'✓ ':'')+'Tema che segue il sole</button><button type="button" class="chip gx-opt gx-o3">'+ico('fiamma')+' La tua settimana</button>');
      ch.querySelector('.gx-o1').onclick=()=>{LS.set('gc_splash',!sp);apri('altro')};
      ch.querySelector('.gx-o2').onclick=()=>{LS.set('gc_tema',tm==='sole'?'telefono':'sole');tema();apri('altro')};
      ch.querySelector('.gx-o3').onclick=settimana}}
  }catch(e){}
  return r;
};
let tOss=null;
new MutationObserver(()=>{clearTimeout(tOss);tOss=setTimeout(()=>{
  try{
    scorriNumeri();segnaIniziali();copertina();pulsanteRiunione();
    if(corrente==='oggi'){const row=$('#apOggi');if(row&&!row.querySelector('.gx-wkb')){const b=D.createElement('button');b.type='button';b.className='chip gx-wkb';b.innerHTML=ico('fiamma')+' La tua settimana';b.onclick=settimana;row.appendChild(b)}}
  }catch(e){}
},50)}).observe(D.body,{childList:true,subtree:true});
splash();

const st=D.createElement('style');
st.textContent=
/* fiamma */
'.gx-fl{width:72px;height:90px;filter:drop-shadow(0 0 18px rgba(255,138,31,.75))}.gx-fl .gx-f1{transform-origin:50% 90%;animation:gxFl 1.6s ease-in-out infinite}.gx-fl .gx-f2{transform-origin:50% 90%;animation:gxFl 1.1s ease-in-out infinite reverse}'+
'@keyframes gxFl{0%,100%{transform:scale(1,1) skewX(0)}30%{transform:scale(.96,1.05) skewX(2deg)}60%{transform:scale(1.03,.97) skewX(-2deg)}}'+
/* apertura */
'.gx-sp{position:fixed;inset:0;z-index:5000;display:flex;align-items:center;justify-content:center;background:radial-gradient(120% 80% at 50% 60%,#4a2010 0%,#1b110b 55%,#0d0806 100%);color:#fdebd3;cursor:pointer;padding:env(safe-area-inset-top) 24px env(safe-area-inset-bottom)}'+
'.gx-sp-in{text-align:center;max-width:520px;animation:gxUp .6s ease-out both}.gx-sp .gx-fl{width:96px;height:120px;animation:gxAcc .9s cubic-bezier(.2,.9,.3,1.2) both}'+
'@keyframes gxAcc{from{transform:scale(.2);opacity:0;filter:drop-shadow(0 0 0 rgba(255,138,31,0))}to{transform:none;opacity:1}}@keyframes gxUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}'+
'.gx-sp-t{font:700 30px/1.2 system-ui,sans-serif;margin-top:14px;letter-spacing:.01em;animation:gxUp .6s .25s ease-out both}.gx-sp-s{color:#c9a98a;margin-top:6px;font-size:15px;text-transform:capitalize;animation:gxUp .6s .4s ease-out both}'+
'.gx-sp-b{margin-top:18px;font-size:16px;color:#ffc247;min-height:1.4em;opacity:0;transition:opacity .4s}.gx-sp-b.ok{opacity:1}.gx-sp-x{margin-top:26px;font-size:12px;color:#8a6b55;letter-spacing:.08em;text-transform:uppercase}'+
'.gx-sp.esci{animation:gxOut .45s ease-in forwards}@keyframes gxOut{to{opacity:0;transform:scale(1.06)}}.gx-sp.calmo *{animation:none!important}'+
/* mappa */
'.mp-pin.gx-ko,.mp-pin.gx-wa{z-index:600!important}.mp-pin.gx-ko::after,.mp-pin.gx-wa::after{content:"";position:absolute;left:50%;top:40%;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:3px solid #ff4d5e;animation:gxPu 1.8s ease-out infinite;pointer-events:none}'+
'.mp-pin.gx-wa::after{border-color:#ffc247;animation-duration:2.4s}@keyframes gxPu{0%{transform:scale(.6);opacity:.95}100%{transform:scale(1.9);opacity:0}}'+
'.gx-leg{font-size:12px;margin:.3rem 0}.gx-dot{display:inline-block;width:10px;height:10px;border-radius:50%;border:2px solid #ff4d5e;vertical-align:-1px}.gx-dot.wa{border-color:#ffc247}'+
/* copertina */
'.gx-cov{position:relative;height:170px;margin:-.2rem 0 .8rem;border-radius:16px;overflow:hidden;background:radial-gradient(120% 120% at 80% 30%,#7a3410 0%,#3a1c10 45%,#1b110b 100%);box-shadow:0 10px 30px rgba(0,0,0,.35)}'+
'.gx-cov-bg{position:absolute;inset:0;background-size:cover;background-position:center;display:flex;align-items:center;justify-content:flex-end;padding-right:24px;opacity:.9}.gx-cov.foto .gx-cov-bg{opacity:1;animation:gxKb 14s ease-in-out infinite alternate}@keyframes gxKb{from{transform:scale(1)}to{transform:scale(1.08)}}'+
'.gx-cov::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(13,8,6,.88) 0%,rgba(13,8,6,.35) 55%,rgba(13,8,6,0) 100%)}'+
'.gx-cov-tx{position:absolute;left:18px;right:18px;bottom:14px;z-index:1;color:#fdebd3}.gx-cov-k{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#ffc247}.gx-cov-t{font:700 24px/1.15 system-ui,sans-serif;margin:2px 0}.gx-cov-s{font-size:13px;color:#e3c7aa}'+
'h3.gx-hid{position:absolute!important;left:-9999px!important}'+
/* settimana */
'.gx-wk{position:fixed;inset:0;z-index:4500;background:rgba(13,8,6,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;animation:gxUp .3s ease-out}.gx-wk.esci{animation:gxOut .3s ease-in forwards}'+
'.gx-wk-c{position:relative;width:min(440px,100%);height:min(640px,92vh);border-radius:24px;overflow:hidden;background:#1b110b;color:#fdebd3;box-shadow:0 30px 80px rgba(0,0,0,.6)}'+
'.gx-wk-load{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#c9a98a}'+
'.gx-wk-s{display:flex;height:100%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.gx-wk-s::-webkit-scrollbar{display:none}'+
'.gx-wk-k{flex:0 0 100%;scroll-snap-align:start;padding:56px 28px 60px;overflow:auto;background:radial-gradient(120% 70% at 85% 0%,var(--gk,#7a3410) 0%,#1b110b 60%)}'+
'.gx-wk-k.k2{--gk:#7a1d2a}.gx-wk-k.k3{--gk:#6b4a0e}.gx-wk-k.k4{--gk:#0e4a5a}.gx-wk-k.k5{--gk:#16486e}.gx-wk-k.k6{--gk:#1d5a2c}'+
'.gx-wk-h{font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:#ffc247;display:flex;gap:.4rem;align-items:center}.gx-wk-n{font:800 64px/1 system-ui,sans-serif;margin:18px 0 6px}.gx-wk-sal{font-size:44px}.gx-wk-l{color:#e3c7aa;font-size:15px}'+
'.gx-wk-p{color:#c9a98a;margin-top:16px}.gx-wk-ul{list-style:none;padding:0;margin:18px 0 0}.gx-wk-ul li{display:flex;gap:.7rem;padding:.45rem 0;border-top:1px solid rgba(255,255,255,.08);font-size:14px}.gx-wk-ul i{color:#c9a98a;font-style:normal}'+
'.gx-wk-d{flex:0 0 4.6em;color:#ffc247;text-transform:capitalize}.gx-wk-d .late{color:#ff8a98}'+
'.gx-wk-x{position:absolute;top:12px;right:12px;z-index:2;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fdebd3;font-size:16px;cursor:pointer}'+
'.gx-wk-dots{position:absolute;left:0;right:0;bottom:18px;display:flex;gap:7px;justify-content:center}.gx-wk-dots i{width:7px;height:7px;border-radius:4px;background:rgba(255,255,255,.3);cursor:pointer;transition:all .25s}.gx-wk-dots i.on{width:22px;background:#ff8a1f}'+
'.gx-wk-go{margin-top:24px;padding:.7rem 1.6rem;border:0;border-radius:999px;background:linear-gradient(135deg,#ff8a1f,#ff5a1f);color:#2a1204;font-weight:700;font-size:15px;cursor:pointer}'+
/* riunione */
'.gx-riu-b{position:absolute;top:12px;right:12px;z-index:3;display:inline-flex;gap:.35rem;align-items:center;padding:.35rem .7rem;border-radius:999px;border:1px solid rgba(255,194,71,.5);background:rgba(27,17,11,.55);color:#ffc247;font-size:12px;cursor:pointer}.ho{position:relative}'+
'body.gx-riu header,body.gx-riu #nav,body.gx-riu .topbar,body.gx-riu nav,body.gx-riu #apb,body.gx-riu .gx-riu-b{display:none!important}body.gx-riu #main{max-width:none!important;padding:24px 3vw!important;font-size:1.22em}'+
'body.gx-riu .kpi b{font-size:2.4em}body.gx-riu table{font-size:1.05em}'+
'#gxRiuX{position:fixed;right:16px;bottom:16px;z-index:4000;padding:.6rem 1rem;border-radius:999px;border:0;background:#ff8a1f;color:#2a1204;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.4);cursor:pointer;opacity:.85}'+
/* soddisfazioni */
'.gx-ok{position:fixed;left:50%;top:42%;z-index:4800;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:8px;padding:22px 28px;border-radius:22px;background:rgba(27,17,11,.92);color:#7bdc8a;font-weight:700;box-shadow:0 20px 50px rgba(0,0,0,.45);animation:gxPop 1.5s ease forwards;pointer-events:none}'+
'.gx-ok svg{width:64px;height:64px;fill:none;stroke:#7bdc8a;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}.gx-ok circle{stroke-dasharray:151;stroke-dashoffset:151;animation:gxDr .5s ease-out forwards}.gx-ok path{stroke-dasharray:40;stroke-dashoffset:40;animation:gxDr .35s .4s ease-out forwards}'+
'@keyframes gxDr{to{stroke-dashoffset:0}}@keyframes gxPop{0%{opacity:0;transform:translate(-50%,-50%) scale(.7)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.04)}25%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0}}'+
'.gx-conf{position:fixed;inset:0;width:100vw;height:100vh;z-index:4900;pointer-events:none}'+
'@media(prefers-reduced-motion:reduce){.gx-cov.foto .gx-cov-bg,.mp-pin.gx-ko::after,.mp-pin.gx-wa::after,.gx-fl *{animation:none!important}}';
D.head.appendChild(st);
})();
