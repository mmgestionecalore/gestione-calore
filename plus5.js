/* Gestione Calore – plus5 (dicembre 2026):
   1) Sblocco con Face ID          2) Il cielo di Milano in «Oggi»   3) Allerta gelo (7 giorni)
   4) Moviola della stagione        5) La storia della centrale       6) Prima e dopo
   7) Cerchia il difetto            8) «Sei in centrale»              9) Una riga per tutto
   10) Mappa notturna */
(function(){
'use strict';
const D=document,W=window;
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const calmo=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const giorno=s=>String(s||'').slice(0,10);
const impDi=s=>String(s||'').split(/[;+]/).map(x=>x.trim()).filter(Boolean);
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const FLP='M32 4C36 18 52 26 52 48a20 20 0 0 1-40 0c0-10 5-16 9-20 1 6 4 9 7 10-2-12 1-24 4-34z',FLP2='M32 36c3 7 10 10 10 19a10 10 0 0 1-20 0c0-5 3-8 5-10 1 3 2 4 4 5-1-5 0-10 1-14z';
const FIAMMA='<svg viewBox="0 0 64 80" class="gx5-fl" aria-hidden="true"><defs><radialGradient id="gx5a" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffc247"/><stop offset="1" stop-color="#ff5a1f"/></radialGradient></defs><path fill="url(#gx5a)" d="'+FLP+'"/><path fill="#fffbe6" opacity=".85" d="'+FLP2+'"/></svg>';
async function pagine(tab,sel,f){let out=[],da=0;for(;;){let q=sb.from(tab).select(sel).range(da,da+999);if(f)q=f(q);const{data,error}=await q;if(error)throw error;out=out.concat(data||[]);if(!data||data.length<1000)break;da+=1000}return out}
async function posImp(){
  if(typeof mapPos!=='undefined'&&mapPos&&Object.keys(mapPos).length)return mapPos;
  let p=LS.get('gc_pos_imp',null);
  if(!p&&!modoOff){try{const{data}=await sb.from('impostazioni').select('valore').eq('chiave','posizioni_impianti').maybeSingle();if(data&&data.valore){p=JSON.parse(data.valore);LS.set('gc_pos_imp',p)}}catch(e){}}
  return p||{};
}
function distanza(a,b,c,d){const R=6371000,t=x=>x*Math.PI/180,dl=t(c-a),dg=t(d-b),h=Math.sin(dl/2)**2+Math.cos(t(a))*Math.cos(t(c))*Math.sin(dg/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
async function apriImpianto(a){
  const{data}=await sb.from('impianti').select('*').eq('indirizzo',a).maybeSingle();
  if(!data){toast('Impianto non trovato nel Parco impianti');return}
  if(corrente!=='impianti'&&corrente!=='mappa')await apri('impianti');
  scheda(data);
}
function nuovoAppuntoPer(imp,testo){
  const b=$('#apb');if(!b){toast('Funzione appunti non disponibile');return}
  b.click();
  setTimeout(()=>{const f=$('#dform');if(!f)return;const i=f.querySelector('input[name="impianto"]'),t=f.querySelector('textarea[name="testo"]');if(i&&imp)i.value=imp;if(t&&testo){t.value=testo}if(t)t.focus()},80);
}

/* ======================================================================
   1) SBLOCCO CON FACE ID (lucchetto sul telefono)
   ====================================================================== */
const FK='gc_faceid';
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
async function fidOk(){try{return !!(W.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch(e){return false}}
function haSessione(){try{return [localStorage,sessionStorage].some(s=>Object.keys(s).some(k=>/^sb-.*-auth-token$/.test(k)&&s.getItem(k)))}catch(e){return false}}
async function attivaFid(){
  if(!await fidOk()){toast('Face ID non disponibile su questo dispositivo');return false}
  try{
    const c=await navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:'Gestione Calore',id:location.hostname},
      user:{id:rnd(16),name:(utente&&utente.email)||'utente',displayName:(utente&&utente.email)||'Gestione Calore'},
      pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],
      authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},timeout:60000,attestation:'none'}});
    LS.set(FK,{id:b64(c.rawId),t:Date.now()});toast('Fatto: da ora l’app si apre col tuo volto');return true;
  }catch(e){toast(e&&e.name==='NotAllowedError'?'Face ID non attivato':'Face ID non attivato: '+(e.message||e));return false}
}
let bloccata=false,nascostaDa=0;
function mostraBlocco(auto){
  if(bloccata||!LS.get(FK,null)||!haSessione())return;bloccata=true;
  let o=$('#gxLock');
  if(!o){o=D.createElement('div');o.id='gxLock';o.setAttribute('role','dialog');o.setAttribute('aria-label','App bloccata');
    o.innerHTML='<div class="gxl-in">'+FIAMMA+'<b>Gestione Calore</b><button type="button" id="gxLockB">Sblocca con Face ID</button><button type="button" class="ghost" id="gxLockP">Entra con la password</button><p id="gxLockM"></p></div>';
    D.body.appendChild(o);
    o.querySelector('#gxLockB').onclick=()=>sblocca(false);
    o.querySelector('#gxLockP').onclick=async()=>{try{await sb.auth.signOut({scope:'local'})}catch(e){}togliBlocco()};}
  o.hidden=false;D.documentElement.classList.add('gx-locked');$('#gxLockM').textContent='';
  if(auto)setTimeout(()=>sblocca(true),350);
}
function togliBlocco(){bloccata=false;const o=$('#gxLock');if(o){o.classList.add('via');setTimeout(()=>{o.hidden=true;o.classList.remove('via')},420)}D.documentElement.classList.remove('gx-locked')}
let sbloccando=false;
async function sblocca(auto){
  const k=LS.get(FK,null);if(!k){togliBlocco();return}
  if(sbloccando)return;sbloccando=true;const m=$('#gxLockM');if(m)m.textContent='';
  try{
    const a=await navigator.credentials.get({publicKey:{challenge:rnd(32),rpId:location.hostname,allowCredentials:[{type:'public-key',id:unb64(k.id)}],userVerification:'required',timeout:60000}});
    const ad=new Uint8Array(a.response.authenticatorData);
    if(!(ad[32]&4))throw new Error('verifica del volto non riuscita');
    togliBlocco();
  }catch(e){if(!auto&&m)m.textContent=e&&e.name==='NotAllowedError'?'Annullato. Riprova, oppure entra con la password.':'Non riuscito: '+(e.message||e)}
  finally{sbloccando=false}
}
if(LS.get(FK,null)&&haSessione())mostraBlocco(true);
D.addEventListener('visibilitychange',()=>{
  if(!LS.get(FK,null))return;
  if(D.hidden){nascostaDa=Date.now();D.documentElement.classList.add('gx-velo')}
  else{D.documentElement.classList.remove('gx-velo');if(nascostaDa&&Date.now()-nascostaDa>3*60e3)mostraBlocco(true);nascostaDa=0}
});
W.addEventListener('pagehide',()=>{if(LS.get(FK,null))D.documentElement.classList.add('gx-velo')});
W.addEventListener('pageshow',()=>D.documentElement.classList.remove('gx-velo'));

/* ======================================================================
   2) IL CIELO DI MILANO  +  3) ALLERTA GELO  (Open-Meteo, gratuito)
   ====================================================================== */
const OM='https://api.open-meteo.com/v1/forecast?latitude=45.4642&longitude=9.19&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Europe%2FRome&forecast_days=8';
let omProm=null;
function meteo(){
  const m=LS.get('gc_om',null);if(m&&Date.now()-m.agg<30*60e3)return Promise.resolve(m);
  if(omProm)return omProm;
  omProm=fetch(OM).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.current&&j.daily){const v={agg:Date.now(),c:j.current,d:j.daily};LS.set('gc_om',v);return v}return m}).catch(()=>m).finally(()=>{omProm=null});
  return omProm;
}
function tipoCielo(c){
  const w=+c.weather_code,g=+c.is_day;
  if([71,73,75,77,85,86].includes(w))return'neve';
  if(w>=95)return'temporale';
  if((w>=51&&w<=67)||(w>=80&&w<=82))return'pioggia';
  if(w===45||w===48)return'nebbia';
  if(w===3)return g?'coperto':'notte-coperta';
  if(w===1||w===2)return g?'velato':'notte-velata';
  return g?'sole':'stelle';
}
const NOMI_CIELO={neve:'neve',temporale:'temporale',pioggia:'pioggia',nebbia:'nebbia',coperto:'cielo coperto','notte-coperta':'notte, cielo coperto',velato:'poco nuvoloso','notte-velata':'notte, poco nuvoloso',sole:'sereno',stelle:'notte serena'};
function nomeTempo(w){w=+w;if([71,73,75,77,85,86].includes(w))return'neve';if(w>=95)return'temporale';if((w>=51&&w<=67)||(w>=80&&w<=82))return'pioggia';if(w===45||w===48)return'nebbia';if(w===3)return'coperto';if(w===1||w===2)return'variabile';return'sereno'}
function cielo(sec,tipo){
  if(sec.querySelector('.gx-sky'))return;
  const cv=D.createElement('canvas');cv.className='gx-sky';cv.setAttribute('aria-hidden','true');sec.prepend(cv);sec.classList.add('gx-skyon');sec.dataset.cielo=tipo;
  const x=cv.getContext('2d'),dpr=Math.min(2,W.devicePixelRatio||1);let w=1,h=1;
  const fit=()=>{const r=sec.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);x.setTransform(dpr,0,0,dpr,0,0)};fit();
  const notte=/stelle|notte/.test(tipo),nuv=/coperto|velato|velata|nebbia|pioggia|temporale|neve/.test(tipo);
  const N={neve:110,pioggia:140,temporale:160,stelle:80,'notte-velata':45,'notte-coperta':0}[tipo]||0;
  const P=[];for(let i=0;i<N;i++)P.push({x:Math.random()*w,y:Math.random()*h,r:Math.random(),s:Math.random()});
  const NB=tipo==='nebbia'?7:/coperto|pioggia|temporale|neve/.test(tipo)?6:/velat/.test(tipo)?3:0;
  const C=[];for(let i=0;i<NB;i++)C.push({x:Math.random()*w,y:(tipo==='nebbia'?.25+Math.random()*.7:Math.random()*.55)*h,s:.6+Math.random()*.8,k:.7+Math.random()*.8});
  let t0=performance.now(),lamp=0,raf=0;
  function luna(t){const cx=w*.86,cy=h*.2,r=Math.min(18,h*.09);const g=x.createRadialGradient(cx,cy,r*.5,cx,cy,r*4);g.addColorStop(0,'rgba(255,240,200,.28)');g.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=g;x.fillRect(cx-r*4,cy-r*4,r*8,r*8);
    x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle='#fff3d6';x.fill();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(cx+r*.45,cy-r*.25,r*.92,0,7);x.fill();x.restore()}
  function sole(t){const cx=w*.88,cy=h*.12,r=Math.min(46,h*.22),p=1+.06*Math.sin(t/900);
    const g=x.createRadialGradient(cx,cy,0,cx,cy,r*3.2*p);g.addColorStop(0,'rgba(255,214,120,.55)');g.addColorStop(.35,'rgba(255,170,60,.18)');g.addColorStop(1,'rgba(255,170,60,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
    x.save();x.translate(cx,cy);x.rotate(t/9000);x.fillStyle='rgba(255,220,150,.07)';for(let i=0;i<12;i++){x.rotate(Math.PI/6);x.beginPath();x.moveTo(0,0);x.lineTo(r*5,-r*.35);x.lineTo(r*5,r*.35);x.closePath();x.fill()}x.restore()}
  function nuvola(c,t,a){const cx=((c.x+t*.008*c.s)%(w+300))-150,cy=c.y,R=60*c.k;x.fillStyle='rgba(255,236,220,'+a+')';
    [[0,0,1],[.8,.15,.8],[-.8,.2,.75],[.35,-.35,.7],[-.35,-.3,.65]].forEach(q=>{const g=x.createRadialGradient(cx+q[0]*R,cy+q[1]*R,0,cx+q[0]*R,cy+q[1]*R,R*q[2]);g.addColorStop(0,'rgba(255,236,220,'+a+')');g.addColorStop(1,'rgba(255,236,220,0)');x.fillStyle=g;x.beginPath();x.arc(cx+q[0]*R,cy+q[1]*R,R*q[2],0,7);x.fill()})}
  function frame(t){
    if(!cv.isConnected){cancelAnimationFrame(raf);return}
    const dt=Math.min(3,(t-t0)/16.7);t0=t;
    const r=sec.getBoundingClientRect();if(Math.abs(r.width-w)>2||Math.abs(r.height-h)>2)fit();
    x.clearRect(0,0,w,h);
    if(tipo==='sole')sole(t);
    if(notte){if(tipo!=='notte-coperta')luna(t)}
    if(tipo==='stelle'||tipo==='notte-velata'){P.forEach(p=>{const a=.25+.75*Math.abs(Math.sin(t/(600+p.s*900)+p.r*20));x.fillStyle='rgba(255,246,225,'+a.toFixed(3)+')';x.beginPath();x.arc(p.x,p.y*.8,.5+p.s*1.2,0,7);x.fill()})}
    if(NB)C.forEach(c=>nuvola(c,t,tipo==='nebbia'?.12:notte?.05:.08));
    if(tipo==='neve')P.forEach(p=>{p.y+=(.35+p.s*.9)*dt;p.x+=Math.sin(t/1100+p.r*6)*.35*dt;if(p.y>h+4){p.y=-4;p.x=Math.random()*w}x.fillStyle='rgba(255,255,255,'+(.55+p.s*.4).toFixed(2)+')';x.beginPath();x.arc(p.x,p.y,1+p.s*2.2,0,7);x.fill()});
    if(tipo==='pioggia'||tipo==='temporale'){x.strokeStyle='rgba(190,215,255,.42)';x.lineWidth=1.2;x.beginPath();P.forEach(p=>{p.y+=(7+p.s*6)*dt;p.x+=1.6*dt;if(p.y>h+20){p.y=-20;p.x=Math.random()*(w+60)-60}x.moveTo(p.x,p.y);x.lineTo(p.x+2.4,p.y+10+p.s*8)});x.stroke();
      if(tipo==='temporale'){if(Math.random()<.004*dt)lamp=1;if(lamp>0){x.fillStyle='rgba(235,240,255,'+(lamp*.38).toFixed(3)+')';x.fillRect(0,0,w,h);lamp-=.06*dt}}}
    if(!calmo())raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
}
const GIORNI=['dom','lun','mar','mer','gio','ven','sab'],GIORNI_L=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
const gTemp=v=>(Math.round(v)===0?'0':String(Math.round(v)).replace('-','−'))+' °C';
async function decoraOggi(){
  if(corrente!=='oggi')return;const sec=D.querySelector('#main section.ho');if(!sec||sec.dataset.gx5)return;sec.dataset.gx5='1';
  const m=await meteo();if(!m||corrente!=='oggi'||!sec.isConnected)return;
  const tipo=tipoCielo(m.c);cielo(sec,tipo);sec.setAttribute('title','Adesso a Milano: '+NOMI_CIELO[tipo]+', '+gTemp(m.c.temperature_2m));
  const chip=D.querySelector('#apOggi .gx-t');if(chip&&!chip.querySelector('.gx-cn')){const s=D.createElement('span');s.className='gx-cn';s.textContent=' · '+NOMI_CIELO[tipo];chip.appendChild(s)}
  previsioni(m);
}
async function previsioni(m){
  const home=$('#home');if(!home||home.querySelector('.gx-prev'))return;
  const d=m.d,t=oggi(),idx=d.time.map((x,i)=>i).filter(i=>d.time[i]>=t).slice(0,7);if(!idx.length)return;
  const gg=i=>Math.max(0,20-(d.temperature_2m_max[i]+d.temperature_2m_min[i])/2),mx=Math.max(8,...idx.map(gg)),tot=idx.reduce((s,i)=>s+gg(i),0);
  const gelo=idx.filter(i=>d.temperature_2m_min[i]<=-2);
  const card=D.createElement('div');card.className='card gx-prev';
  card.innerHTML='<h3 class="ch">'+ico('neve')+'Prossimi 7 giorni a Milano <span class="muted" style="margin-left:auto;font-weight:500">'+Math.round(tot)+' GG previsti</span></h3>'+
    '<div class="gx-pd">'+idx.map((i,n)=>{const g=gg(i),dd=new Date(d.time[i]+'T12:00:00'),gl=d.temperature_2m_min[i]<=-2;
      return '<div class="gx-pc'+(gl?' gelo':'')+'" style="--h:'+Math.round(100*g/mx)+'%;--n:'+n+'"><span class="gx-pg">'+(n?GIORNI[dd.getDay()]:'oggi')+'</span><span class="gx-pb"><i></i></span><b>'+Math.round(g)+'</b><small>'+gTemp(d.temperature_2m_min[i])+' / '+gTemp(d.temperature_2m_max[i])+'</small><em>'+nomeTempo(d.weather_code[i])+'</em></div>'}).join('')+'</div>'+
    '<p class="muted gx-pn">Gradi giorno previsti (base 20 °C) · dati Open-Meteo</p>';
  home.prepend(card);
  const vicino=gelo.filter(i=>idx.indexOf(i)<=3);
  if(vicino.length&&!modoOff){
    const i0=vicino.reduce((a,b)=>d.temperature_2m_min[b]<d.temperature_2m_min[a]?b:a),dd=new Date(d.time[i0]+'T12:00:00');
    const al=D.createElement('div');al.className='card gx-gelo';
    al.innerHTML='<div class="gx-gh">'+ico('neve')+'<div><b>Gelo in arrivo: '+(d.time[i0]===t?'oggi':GIORNI_L[dd.getDay()]+' '+dd.getDate())+' fino a '+gTemp(d.temperature_2m_min[i0])+'</b><span class="gx-gs">Centrali da tenere d’occhio:</span></div></div><div class="chips gx-gl"><span class="muted">Cerco…</span></div>';
    card.before(al);
    try{
      const da=new Date();da.setDate(da.getDate()-60);
      const rows=await pagine('segnalazioni','impianto',q=>q.gte('data',iso(da)));
      const c={};rows.forEach(r=>impDi(r.impianto).forEach(a=>{c[a]=(c[a]||0)+1}));
      let top=Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,6).map(a=>[a,c[a]]);const bx=al.querySelector('.gx-gl'),gs=al.querySelector('.gx-gs');
      if(top.length)gs.textContent='Centrali da tenere d’occhio (più segnalazioni negli ultimi 60 giorni):';
      else{const{data:imp}=await sb.from('impianti').select('indirizzo,anni_caldaie').not('anni_caldaie','is',null);
        top=(imp||[]).map(r=>[r.indirizzo,Math.min(...String(r.anni_caldaie).split(/[;,]/).map(x=>parseInt(x,10)).filter(x=>x>1900))]).filter(x=>isFinite(x[1])).sort((u,v)=>u[1]-v[1]).slice(0,6);
        gs.textContent='Centrali da tenere d’occhio (generatori più vecchi):'}
      bx.innerHTML=top.length?top.map(x=>'<button type="button" class="chip" data-a="'+esc(x[0])+'">'+esc(x[0])+' <span>'+x[1]+'</span></button>').join(''):'<span class="muted">Nessun dato.</span>';
      bx.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>apriImpianto(b.dataset.a));
    }catch(e){al.querySelector('.gx-gl').innerHTML='<span class="muted">Elenco non disponibile.</span>'}
  }
}

/* ======================================================================
   4) MOVIOLA DELLA STAGIONE (mappa)
   ====================================================================== */
let mov=null;
function inizioStagione(){const n=new Date(),y=n.getFullYear(),md=iso(n).slice(5);const a=md>='10-15'?y:y-1;const i=new Date(a,9,15),f=new Date(a+1,3,15);return{i,f:n<f?n:f,anno:a}}
function moviolaUI(){
  const mb=$('#mapbox');if(!mb||$('#gxMov'))return;
  const S=inizioStagione(),nm=LS.get('gc_mnotte','auto');
  const c=D.createElement('div');c.className='card gx-mov';c.id='gxMov';
  c.innerHTML='<div class="gx-mvh"><button type="button" id="gxMovP" class="gc-no">▶ Moviola della stagione '+S.anno+'/'+String(S.anno+1).slice(2)+'</button><button type="button" id="gxMovX" class="gc-no mp-g2" hidden>Esci</button><button type="button" id="gxMn" class="gc-no mp-g2" title="Mappa notturna">'+({auto:'Notte: automatica',sempre:'Notte: sempre',mai:'Notte: mai'}[nm])+'</button></div>'+
    '<div class="gx-mvb" hidden><input type="range" id="gxMovR" min="0" max="1" value="0" aria-label="Giorno della stagione"><div class="gx-mvl"><b id="gxMovD"></b><span id="gxMovN"></span></div></div>';
  mb.before(c);
  $('#gxMovP').onclick=()=>mov&&mov.on?(mov.play?pausa():avvia()):apriMoviola();
  $('#gxMovX').onclick=chiudiMoviola;
  $('#gxMn').onclick=()=>{const o=['auto','sempre','mai'],v=o[(o.indexOf(LS.get('gc_mnotte','auto'))+1)%3];LS.set('gc_mnotte',v);$('#gxMn').textContent={auto:'Notte: automatica',sempre:'Notte: sempre',mai:'Notte: mai'}[v];notteMappa()};
}
async function apriMoviola(){
  if(typeof mapObj==='undefined'||!mapObj||!W.L)return;
  const b=$('#gxMovP');b.disabled=true;b.textContent='Preparo la moviola…';
  const S=inizioStagione();let rows;
  try{rows=await pagine('segnalazioni','data,impianto',q=>q.gte('data',iso(S.i)).lte('data',iso(S.f)).order('data'))}catch(e){b.disabled=false;b.textContent='▶ Moviola della stagione';toast('Segnalazioni non disponibili');return}
  const P=await posImp(),pn={};Object.keys(P).forEach(k=>{pn[norm(k)]=P[k]});
  const nG=Math.round((S.f-S.i)/864e5)+1,giorni=Array.from({length:nG},()=>[]);let tot=0;
  rows.forEach(r=>{const g=giorno(r.data);if(!g)return;const k=Math.round((new Date(g+'T12:00:00')-new Date(iso(S.i)+'T12:00:00'))/864e5);if(k<0||k>=nG)return;
    impDi(r.impianto).forEach(a=>{const p=pn[norm(a)];if(p&&isFinite(p[0])){giorni[k].push({a,p});tot++}})});
  if(mov&&mov.lay)mov.lay.remove();
  mov={on:true,play:false,d:-1,S,giorni,nG,tot,lay:L.layerGroup().addTo(mapObj),cer:{},cnt:{},timer:0,modo:tot?'eventi':'freddo'};
  if(!tot){
    toast('Nessuna segnalazione in archivio: ti mostro il freddo della stagione, giorno per giorno');
    let gg=[];try{gg=await pagine('gradi_giorno','giorno,t_media',q=>q.gte('giorno',iso(S.i)).lte('giorno',iso(S.f)))}catch(e){}
    mov.t=Array.from({length:nG},()=>null);gg.forEach(r=>{const k=Math.round((new Date(r.giorno+'T12:00:00')-new Date(iso(S.i)+'T12:00:00'))/864e5);if(k>=0&&k<nG&&r.t_media!=null)mov.t[k]=+r.t_media});
    mov.pti=Object.keys(P).filter(a=>P[a]&&isFinite(P[a][0])).map(a=>L.circleMarker([P[a][0],P[a][1]],{radius:5,color:'#ff5a1f',weight:1,fillColor:'#5cc3e6',fillOpacity:.3,className:'gx-mvc'}).bindTooltip(a).addTo(mov.lay));
  }
  $('#mapbox').classList.add('gx-movon');
  const R=$('#gxMovR');R.max=nG-1;R.value=0;R.oninput=()=>{pausa();vaiA(+R.value,false)};
  c$('.gx-mvb').hidden=false;$('#gxMovX').hidden=false;b.disabled=false;
  try{mapObj.setView([45.4642,9.19],12)}catch(e){}
  vaiA(0,false);avvia();
}
function c$(s){return D.querySelector('#gxMov '+s)}
function cerchio(a,p,n){
  const r=4+3.2*Math.sqrt(n);
  if(mov.cer[a]){mov.cer[a].setRadius(r);return}
  mov.cer[a]=L.circleMarker([p[0],p[1]],{radius:r,color:'#ff5a1f',weight:1,fillColor:'#ffb02e',fillOpacity:.5,className:'gx-mvc'}).bindTooltip(a).addTo(mov.lay);
}
function lampo(p){
  if(calmo())return;
  const m=L.marker([p[0],p[1]],{interactive:false,icon:L.divIcon({className:'gx-flash',html:'<i></i>',iconSize:[0,0]})}).addTo(mov.lay);
  setTimeout(()=>{try{mov&&mov.lay.removeLayer(m)}catch(e){}},1300);
}
function colFreddo(k){const A=[[92,195,230],[255,194,71],[255,138,31],[255,61,46]],x=Math.max(0,Math.min(.999,k))*3,i=Math.floor(x),f=x-i,c=A[i].map((v,j)=>Math.round(v+(A[i+1][j]-v)*f));return'rgb('+c.join(',')+')'}
function vaiA(d,anima){
  if(!mov||!$('#gxMovD'))return;
  if(mov.modo==='freddo'){
    let t=mov.t[d];if(t==null){for(let k=d;k>=0;k--)if(mov.t[k]!=null){t=mov.t[k];break}}
    const g=t==null?0:Math.max(0,20-t),k=Math.min(1,g/18),col=colFreddo(k);let cum=0;for(let j=0;j<=d;j++)if(mov.t[j]!=null)cum+=Math.max(0,20-mov.t[j]);
    mov.pti.forEach((m,i)=>{const w=.85+.3*Math.sin(i*1.7+d*.9);m.setStyle({fillColor:col,color:col,fillOpacity:.2+.6*k*w,radius:4+7*k*w})});
    mov.d=d;const dt=new Date(mov.S.i);dt.setDate(dt.getDate()+d);
    $('#gxMovD').textContent=dt.toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'long',year:'numeric'});
    $('#gxMovN').textContent=(t==null?'temperatura non disponibile':'media '+String(t.toFixed(1)).replace('.',',').replace('-','\u2212')+' °C · '+Math.round(g)+' GG')+' · da inizio stagione '+Math.round(cum).toLocaleString('it-IT')+' GG';
    $('#gxMovR').value=d;return;
  }
  if(d<mov.d||!anima){mov.lay.clearLayers();mov.cer={};mov.cnt={};for(let k=0;k<=d;k++)mov.giorni[k].forEach(e=>{mov.cnt[e.a]=(mov.cnt[e.a]||0)+1});const pp={};for(let k=0;k<=d;k++)mov.giorni[k].forEach(e=>{pp[e.a]=e.p});Object.keys(mov.cnt).forEach(a=>cerchio(a,pp[a],mov.cnt[a]))}
  else for(let k=mov.d+1;k<=d;k++)mov.giorni[k].forEach(e=>{mov.cnt[e.a]=(mov.cnt[e.a]||0)+1;cerchio(e.a,e.p,mov.cnt[e.a]);lampo(e.p)});
  mov.d=d;const dt=new Date(mov.S.i);dt.setDate(dt.getDate()+d);
  const fatte=Object.values(mov.cnt).reduce((s,n)=>s+n,0);
  $('#gxMovD').textContent=dt.toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'long',year:'numeric'});
  $('#gxMovN').textContent=fatte+' segnalazioni · '+Object.keys(mov.cnt).length+' centrali';
  $('#gxMovR').value=d;
}
function avvia(){if(!mov)return;if(mov.d>=mov.nG-1)vaiA(0,false);mov.play=true;$('#gxMovP').textContent='❚❚ Pausa';clearInterval(mov.timer);mov.timer=setInterval(()=>{if(!mov||!$('#gxMov')){clearInterval(mov&&mov.timer);return}if(mov.d>=mov.nG-1){pausa();return}vaiA(mov.d+1,true)},calmo()?60:140)}
function pausa(){if(!mov)return;mov.play=false;clearInterval(mov.timer);const b=$('#gxMovP');if(b)b.textContent='▶ Riprendi'}
function chiudiMoviola(){if(!mov)return;pausa();try{mov.lay.remove()}catch(e){}mov=null;const mb=$('#mapbox');if(mb)mb.classList.remove('gx-movon');const b=$('#gxMovP');if(b){const S=inizioStagione();b.textContent='▶ Moviola della stagione '+S.anno+'/'+String(S.anno+1).slice(2)}const x=$('#gxMovX');if(x)x.hidden=true;const bb=c$('.gx-mvb');if(bb)bb.hidden=true}

/* ======================================================================
   10) MAPPA NOTTURNA
   ====================================================================== */
function notteMappa(){
  const mb=$('#mapbox');if(!mb)return;
  const m=LS.get('gc_mnotte','auto'),on=m==='sempre'||(m==='auto'&&D.documentElement.classList.contains('gx-notte'));
  mb.classList.toggle('gx-mn',on);if(!on||typeof mapMk==='undefined')return;
  Object.values(mapMk).forEach(mk=>{const el=mk&&mk.getElement&&mk.getElement();if(!el||el.querySelector('.gx-nf'))return;const p=el.querySelector('svg path');
    el.style.setProperty('--c',(p&&p.getAttribute('fill'))||'#ff8a1f');el.style.setProperty('--d',(Math.random()*2.4).toFixed(2)+'s');
    el.insertAdjacentHTML('beforeend','<i class="gx-ng"></i><i class="gx-nf"></i>')});
}
new MutationObserver(()=>notteMappa()).observe(D.documentElement,{attributes:true,attributeFilter:['class']});

/* ======================================================================
   5) LA STORIA DELLA CENTRALE  +  6) PRIMA E DOPO
   ====================================================================== */
const fotoBlob={};
async function fotoSrc(p){if(fotoBlob[p])return fotoBlob[p];const{data,error}=await sb.storage.from('appunti').download(p);if(error||!data)return null;return fotoBlob[p]=URL.createObjectURL(data)}
async function storiaInScheda(r){
  const a=r&&r.indirizzo,f=$('#dform');if(!a||!f||f.querySelector('.gx-st'))return;
  const kv=f.querySelector('dl.kv');if(!kv)return;
  const box=D.createElement('div');box.className='gx-st';box.innerHTML='<div class="gx-stbar"><button type="button" class="gx-stb">'+ico('registro')+'<span>La storia della centrale</span><small class="muted">…</small></button></div><div class="gx-stl" hidden></div>';
  kv.after(box);
  {const pl=D.createElement('button');pl.type='button';pl.className='gx-stb gx-plb';pl.innerHTML=ico('gps')+'<span>Ricordamelo quando sono qui</span>';box.querySelector('.gx-stbar').appendChild(pl);pl.onclick=()=>{const t=prompt('Cosa vuoi che ti ricordi quando sarai in '+a+'?');if(t&&t.trim())promemoriaLuogo(a,t.trim())}}
  const[o,s,sc,pr,ap,rg]=await Promise.all([
    sb.from('ordini').select('data,numero,codice_stato,descrizione,fornitore').eq('impianto',a),
    sb.from('segnalazioni').select('data,oggetto,stato,esito').eq('impianto',a),
    sb.from('scadenze').select('data,titolo,fatto').eq('impianto',a),
    sb.from('programmazione').select('anno,titolo,importo,stato').eq('impianto',a),
    sb.from('appunti').select('id,creato_il,testo,foto,stato').eq('impianto',a),
    sb.from('registro').select('quando,utente,azione,tabella').eq('etichetta',a).neq('tabella','appunti').order('quando',{ascending:false}).limit(400)]);
  const E=[];
  (o.data||[]).forEach(x=>x.data&&E.push({d:giorno(x.data),k:'ord',t:'Ordine '+(x.numero||''),s:x.codice_stato||'',x:x.descrizione||''}));
  (s.data||[]).forEach(x=>x.data&&E.push({d:giorno(x.data),k:'seg',t:'Segnalazione'+(x.oggetto?': '+x.oggetto:''),s:x.stato||'',x:x.esito||''}));
  (sc.data||[]).forEach(x=>x.data&&E.push({d:giorno(x.data),k:'sca',t:x.titolo||'Scadenza',s:x.fatto?'Fatto':(x.data<oggi()?'Scaduta':'Da fare'),x:''}));
  (pr.data||[]).forEach(x=>x.anno&&E.push({d:x.anno+'-06-30',an:1,k:'pro',t:'Programmato: '+(x.titolo||''),s:x.stato||'',x:x.importo?fmtN(x.importo)+' €':''}));
  const foto=[];
  (ap.data||[]).forEach(x=>{E.push({d:giorno(x.creato_il),k:'app',t:'Appunto di sopralluogo',s:x.stato||'',x:x.testo||'',f:x.foto||[]});(x.foto||[]).forEach(p=>foto.push({p,d:giorno(x.creato_il),t:x.testo||''}))});
  String(r.anni_caldaie||'').split(/[;,]/).map(x=>parseInt(x,10)).filter(x=>x>1900&&x<=new Date().getFullYear()).forEach(y=>E.push({d:y+'-01-01',an:1,k:'gen',t:'Generatore installato',s:'',x:''}));
  const AZ={INSERT:'Inserito',UPDATE:'Aggiornato',DELETE:'Eliminato'},rgG={};
  (rg.data||[]).forEach(x=>{const d=giorno(new Date(x.quando).toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'})),k=d+'|'+x.tabella+'|'+x.azione;const g=rgG[k]||(rgG[k]={d,n:0,tab:x.tabella,az:x.azione,u:new Set()});g.n++;g.u.add(x.utente==='sistema'?'importazione':String(x.utente||'').split('@')[0])});
  Object.values(rgG).forEach(g=>E.push({d:g.d,k:'reg',t:(AZ[g.az]||g.az)+' · '+((MODULI[g.tab]&&MODULI[g.tab].nome)||g.tab)+(g.n>1?' ('+g.n+' volte)':''),s:[...g.u].join(', '),x:''}));
  E.sort((u,v)=>u.d<v.d?1:u.d>v.d?-1:0);
  const sm=box.querySelector('.gx-stb small');
  if(!E.length){sm.textContent='nessun evento registrato';box.querySelector('.gx-stb').disabled=true}
  else{const anni=[...new Set(E.map(e=>e.d.slice(0,4)))];sm.textContent=E.length+' eventi'+(anni.length>1?' dal '+anni[anni.length-1]:'')}
  if(foto.length>=2){const pb=D.createElement('button');pb.type='button';pb.className='gx-stb gx-pdb';pb.innerHTML=ico('foto')+'<span>Prima e dopo</span><small class="muted">'+foto.length+' foto</small>';box.querySelector('.gx-stbar').appendChild(pb);pb.onclick=()=>primaDopo(a,foto.sort((u,v)=>u.d<v.d?-1:1))}
  const lst=box.querySelector('.gx-stl');let fatto=false;
  box.querySelector('.gx-stb').onclick=()=>{lst.hidden=!lst.hidden;box.classList.toggle('aperta',!lst.hidden);if(!lst.hidden&&!fatto){fatto=true;disegnaStoria(lst,E)}};
}
const TIPI={ord:['Ordine','#ff8a1f'],seg:['Segnalazione','#ff4d5e'],sca:['Scadenza','#ffc247'],pro:['Programmazione','#5cc3e6'],app:['Appunto','#b48cff'],gen:['Generatore','#2e9e5b'],reg:['Modifica ai dati','#9a8f85']};
function disegnaStoria(lst,E){
  const perAnno={};E.forEach(e=>{(perAnno[e.d.slice(0,4)]=perAnno[e.d.slice(0,4)]||[]).push(e)});
  const anni=Object.keys(perAnno).sort().reverse(),mx=Math.max(...anni.map(y=>perAnno[y].length));
  const cont={};E.forEach(e=>{cont[e.k]=(cont[e.k]||0)+1});
  let h='<div class="gx-stleg">'+Object.keys(TIPI).filter(k=>cont[k]).map(k=>'<span><i style="background:'+TIPI[k][1]+'"></i>'+TIPI[k][0]+' '+cont[k]+'</span>').join('')+'</div>';
  h+='<div class="gx-anni">'+anni.map(y=>'<button type="button" data-y="'+y+'"><b>'+y+'</b><span style="--w:'+Math.round(100*perAnno[y].length/mx)+'%"></span><small>'+perAnno[y].length+'</small></button>').join('')+'</div><ol class="gx-tl">';
  anni.forEach(y=>{h+='<li class="gx-ty" id="gxy'+y+'">'+y+'</li>'+perAnno[y].map(e=>'<li class="gx-ev" style="--c:'+TIPI[e.k][1]+'"><time>'+(e.an?'anno '+y:fmtD(e.d))+'</time><b>'+esc(e.t)+'</b>'+(e.s?' <span class="gx-es">'+esc(e.s)+'</span>':'')+(e.x?'<p>'+esc(String(e.x).slice(0,280))+(String(e.x).length>280?'…':'')+'</p>':'')+(e.f&&e.f.length?'<div class="gx-th">'+e.f.map(p=>'<img data-gp="'+esc(p)+'" alt="Foto">').join('')+'</div>':'')+'</li>').join('')});
  lst.innerHTML=h+'</ol>';
  lst.querySelectorAll('.gx-anni [data-y]').forEach(b=>b.onclick=()=>{const t=lst.querySelector('#gxy'+b.dataset.y);if(t)t.scrollIntoView({behavior:calmo()?'auto':'smooth',block:'start'})});
  let visto=false;const io='IntersectionObserver' in W?new IntersectionObserver(es=>es.forEach(en=>{visto=true;if(en.isIntersecting){en.target.classList.add('vis');io.unobserve(en.target);en.target.querySelectorAll('img[data-gp]').forEach(async im=>{if(im.src)return;const u=await fotoSrc(im.dataset.gp);if(u){im.src=u;im.onclick=()=>zoomFoto(u,im.dataset.gp)}})}}),{threshold:.05}):null;
  lst.querySelectorAll('.gx-ev').forEach(li=>{if(io)io.observe(li);else li.classList.add('vis')});
  setTimeout(()=>{if(!visto)lst.querySelectorAll('.gx-ev').forEach(li=>li.classList.add('vis'))},900);
}
function zoomFoto(u,p){
  const o=D.createElement('div');o.className='aplb gx-zoom';o.innerHTML='<img alt="Foto"><div class="gx-zb"><button type="button" class="ghost" data-c>Chiudi</button>'+(p?'<button type="button" data-a>'+ico('foto')+' Cerchia il difetto</button>':'')+'</div>';
  o.querySelector('img').src=u;D.body.appendChild(o);
  o.onclick=e=>{if(e.target===o||e.target.closest('[data-c]'))o.remove()};
  const b=o.querySelector('[data-a]');if(b)b.onclick=async e=>{e.stopPropagation();o.remove();await annotaSalvata(p,u)};
}
async function primaDopo(a,foto){
  const o=D.createElement('div');o.className='gx-pdo';
  o.innerHTML='<div class="gx-pdt"><b>Prima e dopo</b><span class="muted">'+esc(a)+'</span><button type="button" class="ghost" data-c>Chiudi</button></div>'+
    '<div class="gx-pds"><img class="gx-pdB" alt="Dopo"><img class="gx-pdA" alt="Prima"><div class="gx-pdh"><span></span></div><em class="gx-la">Prima</em><em class="gx-lb">Dopo</em></div>'+
    '<p class="muted gx-pdi">Trascina sulla foto per confrontare. Scegli qui sotto: tocco = «prima», doppio tocco = «dopo».</p><div class="gx-pdg">'+foto.map((f,i)=>'<button type="button" data-i="'+i+'"><img data-gp="'+esc(f.p)+'" alt="Foto del '+fmtD(f.d)+'"><small>'+fmtD(f.d)+'</small></button>').join('')+'</div>';
  D.body.appendChild(o);D.documentElement.classList.add('gx-noscroll');
  const chiudi=()=>{o.remove();D.documentElement.classList.remove('gx-noscroll')};o.querySelector('[data-c]').onclick=chiudi;
  let iA=0,iB=foto.length-1;const st=o.querySelector('.gx-pds'),A=o.querySelector('.gx-pdA'),B=o.querySelector('.gx-pdB');
  const setX=v=>{st.style.setProperty('--x',Math.max(0,Math.min(100,v))+'%')};
  async function carica(){
    const[ua,ub]=await Promise.all([fotoSrc(foto[iA].p),fotoSrc(foto[iB].p)]);if(ua)A.src=ua;if(ub)B.src=ub;
    o.querySelector('.gx-la').textContent='Prima · '+fmtD(foto[iA].d);o.querySelector('.gx-lb').textContent='Dopo · '+fmtD(foto[iB].d);
    o.querySelectorAll('.gx-pdg button').forEach(b=>{b.classList.toggle('a',+b.dataset.i===iA);b.classList.toggle('b',+b.dataset.i===iB)});
  }
  await carica();
  if(!calmo()){setX(100);st.classList.add('gx-sweep');requestAnimationFrame(()=>requestAnimationFrame(()=>setX(50)));setTimeout(()=>st.classList.remove('gx-sweep'),1300)}else setX(50);
  const muovi=e=>{const r=st.getBoundingClientRect();setX(100*(e.clientX-r.left)/r.width)};
  st.addEventListener('pointerdown',e=>{try{st.setPointerCapture(e.pointerId)}catch(_){}muovi(e);st.onpointermove=muovi});
  st.addEventListener('pointerup',()=>{st.onpointermove=null});
  o.querySelectorAll('.gx-pdg img[data-gp]').forEach(async im=>{const u=await fotoSrc(im.dataset.gp);if(u)im.src=u});
  o.querySelectorAll('.gx-pdg button').forEach(b=>{let tm=0;b.onclick=()=>{const i=+b.dataset.i;if(tm){clearTimeout(tm);tm=0;iB=i;carica();return}tm=setTimeout(()=>{tm=0;iA=i;carica()},260)}});
}

/* ======================================================================
   7) CERCHIA IL DIFETTO (disegno sulle foto)
   ====================================================================== */
function annota(src){
  return new Promise(async fine=>{
    const img=new Image();
    try{await new Promise((ok,ko)=>{img.onload=ok;img.onerror=ko;img.src=src})}catch(e){toast('Foto non leggibile');fine(null);return}
    const M=1600,s=Math.min(1,M/Math.max(img.naturalWidth,img.naturalHeight)),Wd=Math.round(img.naturalWidth*s),Hd=Math.round(img.naturalHeight*s);
    const o=D.createElement('div');o.className='gx-an';
    o.innerHTML='<div class="gx-ant"><button type="button" data-s="cerchio" class="on">◯ Cerchio</button><button type="button" data-s="freccia">➜ Freccia</button><button type="button" data-s="penna">✎ Penna</button><span class="gx-col"><button type="button" data-c="#ff2d3d" class="on" style="--c:#ff2d3d" aria-label="Rosso"></button><button type="button" data-c="#ffd23f" style="--c:#ffd23f" aria-label="Giallo"></button><button type="button" data-c="#ffffff" style="--c:#ffffff" aria-label="Bianco"></button></span></div>'+
      '<div class="gx-anc"><canvas></canvas></div><div class="gx-anb"><button type="button" class="ghost" data-x>Annulla</button><button type="button" class="ghost" data-u>↶ Indietro</button><button type="button" data-ok>Fatto</button></div>';
    D.body.appendChild(o);D.documentElement.classList.add('gx-noscroll');
    const cv=o.querySelector('canvas'),x=cv.getContext('2d');cv.width=Wd;cv.height=Hd;
    let str='cerchio',col='#ff2d3d';const forme=[];let cur=null;const lw=Math.max(4,Math.round(Math.max(Wd,Hd)/170));
    function freccia(a,b){const ang=Math.atan2(b.y-a.y,b.x-a.x),L=lw*5;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke();x.beginPath();x.moveTo(b.x,b.y);x.lineTo(b.x-L*Math.cos(ang-.45),b.y-L*Math.sin(ang-.45));x.lineTo(b.x-L*Math.cos(ang+.45),b.y-L*Math.sin(ang+.45));x.closePath();x.fill()}
    function forma(f){x.strokeStyle=f.c;x.fillStyle=f.c;x.lineWidth=lw;x.lineCap='round';x.lineJoin='round';x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=lw*1.2;
      const p=f.p,a=p[0],b=p[p.length-1];
      if(f.s==='penna'){x.beginPath();p.forEach((q,i)=>i?x.lineTo(q.x,q.y):x.moveTo(q.x,q.y));x.stroke()}
      else if(f.s==='cerchio'){x.beginPath();x.ellipse((a.x+b.x)/2,(a.y+b.y)/2,Math.max(4,Math.abs(b.x-a.x)/2),Math.max(4,Math.abs(b.y-a.y)/2),0,0,7);x.stroke()}
      else if(f.s==='freccia'&&p.length>1)freccia(a,b);
      x.shadowBlur=0}
    function ridisegna(){x.clearRect(0,0,Wd,Hd);x.drawImage(img,0,0,Wd,Hd);forme.forEach(forma);if(cur)forma(cur)}
    ridisegna();
    const pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*Wd/r.width,y:(e.clientY-r.top)*Hd/r.height}};
    cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}cur={s:str,c:col,p:[pt(e)]}});
    cv.addEventListener('pointermove',e=>{if(!cur)return;const q=pt(e);if(cur.s==='penna')cur.p.push(q);else cur.p[1]=q;ridisegna()});
    const su=()=>{if(cur&&cur.p.length>1)forme.push(cur);cur=null;ridisegna()};cv.addEventListener('pointerup',su);cv.addEventListener('pointercancel',su);
    o.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{str=b.dataset.s;o.querySelectorAll('[data-s]').forEach(z=>z.classList.toggle('on',z===b))});
    o.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{col=b.dataset.c;o.querySelectorAll('[data-c]').forEach(z=>z.classList.toggle('on',z===b))});
    const chiudi=v=>{o.remove();D.documentElement.classList.remove('gx-noscroll');fine(v)};
    o.querySelector('[data-u]').onclick=()=>{forme.pop();ridisegna()};
    o.querySelector('[data-x]').onclick=()=>chiudi(null);
    o.querySelector('[data-ok]').onclick=()=>{if(!forme.length){chiudi(null);return}cv.toBlob(b=>chiudi(b),'image/jpeg',.82)};
  });
}
/* nel modulo «Nuovo appunto»: tocca la foto per disegnarci sopra */
function agganciaNuovoAppunto(){
  const f=$('#dform');if(!f)return;const h=f.querySelector('h3');if(!h||!/Nuovo appunto/.test(h.textContent))return;
  const fi=f.querySelector('input[name="foto"]');if(!fi||fi.dataset.gx5)return;fi.dataset.gx5='1';
  fi.addEventListener('change',()=>setTimeout(()=>{
    const pv=$('#apprev');if(!pv)return;
    let n=f.querySelector('.gx-anh');if(fi.files.length&&!n){n=D.createElement('p');n.className='muted gx-anh';n.textContent='Tocca una foto per cerchiare il difetto.';pv.after(n)}
    [...pv.querySelectorAll('img')].forEach((im,i)=>{im.classList.add('gx-ant1');im.onclick=async()=>{
      const file=fi.files[i];if(!file)return;const u=URL.createObjectURL(file);const b=await annota(u);URL.revokeObjectURL(u);if(!b)return;
      const dt=new DataTransfer();[...fi.files].forEach((x,j)=>dt.items.add(j===i?new File([b],'foto-'+(i+1)+'.jpg',{type:'image/jpeg'}):x));
      fi.files=dt.files;fi.dispatchEvent(new Event('change',{bubbles:true}));toast('Foto segnata')}});
  },60));
}
/* sulle foto già inviate: «Cerchia il difetto» nell'ingrandimento */
let ultimaFoto=null;
D.addEventListener('click',e=>{const im=e.target&&e.target.closest&&e.target.closest('img[data-fp]');if(im)ultimaFoto=im.dataset.fp},true);
function agganciaLightbox(){
  D.querySelectorAll('.aplb:not(.gx-zoom):not([data-gx5])').forEach(o=>{
    o.dataset.gx5='1';const p=ultimaFoto,im=o.querySelector('img');if(!p||!im||modoOff)return;
    const b=D.createElement('button');b.type='button';b.innerHTML=ico('foto')+' Cerchia il difetto';
    b.onclick=async e=>{e.stopPropagation();o.remove();await annotaSalvata(p,im.src)};
    const c=o.querySelector('button');if(c)c.before(b);else o.appendChild(b);
  });
}
async function annotaSalvata(p,src){
  const b=await annota(src);if(!b)return;
  const id=p.split('/')[0],np=id+'/'+Date.now().toString(36)+'.jpg';
  try{
    const{data:row,error:e0}=await sb.from('appunti').select('foto').eq('id',id).maybeSingle();if(e0||!row)throw e0||new Error('appunto non trovato');
    const up=await sb.storage.from('appunti').upload(np,b,{contentType:'image/jpeg',upsert:false});if(up.error)throw up.error;
    const nf=(row.foto||[]).map(x=>x===p?np:x);
    const{error}=await sb.from('appunti').update({foto:nf}).eq('id',id);if(error){await sb.storage.from('appunti').remove([np]);throw error}
    await sb.storage.from('appunti').remove([p]);
    const u=URL.createObjectURL(b);fotoBlob[np]=u;
    D.querySelectorAll('img[data-fp="'+CSS.escape(p)+'"]').forEach(im=>{im.dataset.fp=np;im.src=u});
    D.querySelectorAll('img[data-gp="'+CSS.escape(p)+'"]').forEach(im=>{im.dataset.gp=np;im.src=u});
    toast('Foto segnata e salvata');
  }catch(e){toast('Non salvata: '+(e&&e.message||e))}
}

/* ======================================================================
   8) «SEI IN CENTRALE»
   ====================================================================== */
let ultimoDove=0;
async function doveSono(forza){
  if(!forza&&(!LS.get('gc_dove',false)||Date.now()-ultimoDove<10*60e3))return;
  if(!utente||!navigator.geolocation||bloccata)return;ultimoDove=Date.now();
  const pos=await new Promise(ok=>navigator.geolocation.getCurrentPosition(ok,()=>ok(null),{enableHighAccuracy:true,timeout:15000,maximumAge:120000}));
  if(!pos){if(forza)toast('Posizione non concessa o non trovata');return}
  const P=await posImp(),la=pos.coords.latitude,lo=pos.coords.longitude,acc=pos.coords.accuracy||50;
  const v=Object.keys(P).filter(a=>P[a]&&isFinite(P[a][0])).map(a=>({a,d:distanza(la,lo,P[a][0],P[a][1])})).sort((x,y)=>x.d-y.d)[0];
  const lim=Math.max(120,Math.min(250,acc*1.5));
  if(!v||v.d>lim){if(forza)toast(v?'La centrale più vicina è a '+(v.d<1000?Math.round(v.d/10)*10+' m':(v.d/1000).toFixed(1).replace('.',',')+' km')+': '+v.a:'Nessuna centrale con posizione sulla mappa');return}
  const vis=LS.get('gc_dove_v',{});if(!forza&&vis[v.a]&&Date.now()-vis[v.a]<3*3600e3)return;vis[v.a]=Date.now();LS.set('gc_dove_v',vis);
  bannerCentrale(v.a,v.d);
}
function bannerCentrale(a,d){
  let b=$('#gxDove');if(b)b.remove();
  b=D.createElement('div');b.id='gxDove';b.setAttribute('role','status');
  b.innerHTML='<span class="gx-radar"><i></i><i></i>'+ico('gps')+'</span><div class="gx-dt"><small>Sei in centrale</small><b>'+esc(a)+'</b><span class="muted">a circa '+Math.max(10,Math.round(d/10)*10)+' m</span></div><div class="gx-da"><button type="button" data-s>Apri la scheda</button><button type="button" class="ghost" data-n>'+ico('appunti')+' Appunto</button></div><button type="button" class="gx-dx" aria-label="Chiudi">✕</button>';
  D.body.appendChild(b);requestAnimationFrame(()=>b.classList.add('su'));cosaQui(a,b);
  const via=()=>{b.classList.remove('su');setTimeout(()=>b.remove(),400)};
  b.querySelector('.gx-dx').onclick=via;b.querySelector('[data-s]').onclick=()=>{via();apriImpianto(a)};b.querySelector('[data-n]').onclick=()=>{via();nuovoAppuntoPer(a,'')};
  setTimeout(()=>{if(b.isConnected&&!b.classList.contains('gx-haqui'))via()},45000);
}
async function cosaQui(a,b){
  if(modoOff)return;const q=a.replace(/[,()%*]/g,' ').trim();
  const[at,ap]=await Promise.all([sb.from('attivita').select('id,titolo,note').neq('stato','Fatto').or('note.ilike.%'+q+'%,titolo.ilike.%'+q+'%').limit(6),sb.from('appunti').select('id,testo').eq('impianto',a).neq('stato','Visto').limit(3)]);
  const L=[...(at.data||[]).map(x=>({t:x.titolo,id:x.id})),...(ap.data||[]).map(x=>({t:x.testo}))];
  if(!L.length||!b.isConnected)return;
  const box=D.createElement('div');box.className='gx-qui';box.innerHTML='<small>Da fare qui</small>'+L.map(x=>'<div class="gx-qr">'+(x.id?'<button type="button" class="gx-qf" data-id="'+esc(x.id)+'" aria-label="Segna come fatto">✓</button>':'<span class="gx-qd">•</span>')+'<span>'+esc(String(x.t||'').slice(0,140))+'</span></div>').join('');
  b.querySelector('.gx-da').before(box);b.classList.add('gx-haqui');
  box.querySelectorAll('[data-id]').forEach(btn=>btn.onclick=async()=>{btn.disabled=true;const{error}=await sb.from('attivita').update({stato:'Fatto'}).eq('id',btn.dataset.id);if(error){btn.disabled=false;toast('Non salvato')}else btn.closest('.gx-qr').classList.add('fatto')});
}
async function promemoriaLuogo(a,t){
  if(modoOff){toast('Serve la rete');return}
  const{error}=await sb.from('attivita').insert({titolo:t,stato:'Da fare',priorita:'Media',note:'Promemoria sul posto: '+a});
  if(error){toast('Non salvato: '+error.message);return}
  const era=LS.get('gc_dove',false);LS.set('gc_dove',true);
  toast('Fatto: te lo ricordo quando sarai in '+a+(era?'':' (ho attivato «Riconosci la centrale in cui sei»)'));
}
D.addEventListener('visibilitychange',()=>{if(!D.hidden)setTimeout(()=>doveSono(false),1500)});

/* ======================================================================
   9) UNA RIGA PER TUTTO
   ====================================================================== */
IC.riga='<path d="M4 17l6-5-6-5"/><path d="M12 19h8"/>';
let impCache=null,impT=0;
async function impianti(){if(impCache&&Date.now()-impT<5*60e3)return impCache;try{const{data}=await sb.from('impianti').select('id,indirizzo,lotto');if(data){impCache=data;impT=Date.now()}}catch(e){}return impCache||[]}
const MESI=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const SEZ=[['oggi','Oggi'],['hub','Hub contratti'],['mappa','Mappa'],['appunti','Appunti'],['attivita','Da fare'],['scadenze','Scadenze'],['impianti','Parco impianti'],['contratti','Contratti'],['contabilita','Contabilità'],['gradi','Gradi giorno'],['qualita','Qualità dei dati'],['segnalazioni','Segnalazioni'],['ordini','Ordini e manutenzione'],['programmazione','Programmazione'],['contatti','Contatti'],['memoria','Memoria operativa'],['riferimenti','Normativa e riferimenti'],['documenti','Documenti'],['registro','Registro modifiche'],['altro','Altro']];
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return m||n;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function trovaImp(lista,parole){
  const U=W.gx7?W.gx7.usati(true):{},ord=(a,b)=>((U[b.indirizzo]||0)-(U[a.indirizzo]||0))||(a.indirizzo.length-b.indirizzo.length);
  for(let k=Math.min(5,parole.length);k>=1;k--){const q=norm(parole.slice(0,k).join(' '));if(q.length<3)continue;
    const c=lista.filter(x=>norm(x.indirizzo).includes(q));if(c.length)return{c:c.sort(ord).slice(0,4),resto:parole.slice(k).join(' ')}}
  /* tolleranza agli errori di battitura */
  for(let k=Math.min(2,parole.length);k>=1;k--){const q=norm(parole.slice(0,k).join(''));if(q.length<4)continue;const lim=q.length>=8?2:1;
    const c=lista.filter(x=>{const t=String(x.indirizzo||'').split(/[\s.,'\/()-]+/).map(norm).filter(z=>z.length>=3);t.push(norm(String(x.indirizzo||'').replace(/\d.*$/,'')));return t.some(z=>Math.abs(z.length-q.length)<=lim&&lev(z,q)<=lim)});
    if(c.length){let resto=parole.slice(k),cc=c;if(resto[0]&&/^\d/.test(resto[0])){const f=c.filter(x=>norm(x.indirizzo).includes(norm(resto[0])));if(f.length){cc=f;resto=resto.slice(1)}}return{c:cc.sort(ord).slice(0,4),resto:resto.join(' ')}}}
  return{c:[],resto:parole.join(' ')};
}
function periodo(s){
  const t=new Date(),y=t.getFullYear(),q=norm(s);
  if(!q||q==='prossime')return[oggi(),iso(new Date(y,t.getMonth(),t.getDate()+30)),'nei prossimi 30 giorni'];
  if(q==='oggi')return[oggi(),oggi(),'oggi'];
  if(q==='domani'){const d=iso(new Date(y,t.getMonth(),t.getDate()+1));return[d,d,'domani']}
  if(/settimana/.test(q))return[oggi(),iso(new Date(y,t.getMonth(),t.getDate()+7)),'nei prossimi 7 giorni'];
  if(/mese/.test(q))return[oggi(),iso(new Date(y,t.getMonth()+1,0)),'entro fine mese'];
  if(/scadut|passat/.test(q))return['2000-01-01',iso(new Date(y,t.getMonth(),t.getDate()-1)),'già passate'];
  const m=MESI.findIndex(x=>q.startsWith(x.slice(0,3)));
  if(m>=0){const a=m<t.getMonth()?y+1:y;return[iso(new Date(a,m,1)),iso(new Date(a,m+1,0)),'a '+MESI[m]+' '+a]}
  return null;
}
let cmdSel=0,cmdRis=[],cmdTok=0;
function apriRiga(){
  let o=$('#gxCmd');
  if(!o){o=D.createElement('div');o.id='gxCmd';o.innerHTML='<div class="gx-cb"><div class="gx-ci">'+ico('riga')+'<input id="gxCmdI" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Scrivi cosa vuoi fare…" enterkeyhint="go"><button type="button" class="ghost" id="gxCmdX" aria-label="Chiudi">Esc</button></div><ul id="gxCmdR" role="listbox"></ul></div>';
    D.body.appendChild(o);o.onclick=e=>{if(e.target===o)chiudiRiga()};$('#gxCmdX').onclick=chiudiRiga;
    const i=$('#gxCmdI');i.oninput=()=>calcolaRiga(i.value);
    i.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();cmdSel=Math.min(cmdRis.length-1,cmdSel+1);evid()}else if(e.key==='ArrowUp'){e.preventDefault();cmdSel=Math.max(0,cmdSel-1);evid()}else if(e.key==='Enter'){e.preventDefault();const r=cmdRis[cmdSel];if(r&&r.f){if(r.keep){r.f();return}chiudiRiga();r.f()}}else if(e.key==='Escape')chiudiRiga()};}
  clearTimeout(tChiudi);o.hidden=false;D.documentElement.classList.add('gx-noscroll');requestAnimationFrame(()=>o.classList.add('su'));const i=$('#gxCmdI');i.value='';calcolaRiga('');setTimeout(()=>i.focus(),30);
}
let tChiudi=0;
function chiudiRiga(){const o=$('#gxCmd');if(!o)return;o.classList.remove('su');D.documentElement.classList.remove('gx-noscroll');clearTimeout(tChiudi);tChiudi=setTimeout(()=>{o.hidden=true},180)}
function evid(){D.querySelectorAll('#gxCmdR li').forEach((li,i)=>li.classList.toggle('on',i===cmdSel));const s=D.querySelector('#gxCmdR li.on');if(s)s.scrollIntoView({block:'nearest'})}
function mostraRis(R,vuoto){
  cmdRis=R;cmdSel=0;const u=$('#gxCmdR');
  u.innerHTML=R.length?R.map((r,i)=>'<li role="option" data-i="'+i+'"'+(r.dis?' class="dis"':'')+'>'+ico(r.ic||'riga')+'<span><b>'+r.t+'</b>'+(r.s?'<small>'+r.s+'</small>':'')+'</span>'+(r.k?'<kbd>'+r.k+'</kbd>':'')+'</li>').join(''):'<li class="dis"><span><small>'+(vuoto||'Nessun risultato')+'</small></span></li>';
  u.querySelectorAll('li[data-i]').forEach(li=>li.onclick=()=>{const r=cmdRis[+li.dataset.i];if(r&&r.f){if(r.keep){r.f();return}chiudiRiga();r.f()}});evid();
}
async function calcolaRiga(v){
  const tok=++cmdTok,q=v.trim(),qn=norm(q),parole=q.split(/\s+/).filter(Boolean);
  if(!q){const pre=v=>()=>{const i=$('#gxCmdI');i.value=v;i.focus();calcolaRiga(v)};const rec=W.gx7?W.gx7.usati().map(a=>({ic:'impianti',t:esc(a),s:'aperta di recente',f:()=>apriImpianto(a)})):[];mostraRis([...rec,
    {keep:1,ic:'calendario',t:'ricordami alle <i>ora</i> di <i>cosa</i>',s:'ti arriva una notifica · anche «domani alle 9», «tra 2 ore»',f:pre('ricordami alle ')},
    {keep:1,ic:'appunti',t:'appunto <i>via</i> <i>testo</i>',s:'es. «appunto agilulfo perdita al bruciatore»',f:pre('appunto ')},
    {keep:1,ic:'scadenze',t:'scadenze <i>quando</i>',s:'oggi · domani · settimana · mese · gennaio · scadute',f:pre('scadenze ')},
    {keep:1,ic:'attivita',t:'fai <i>cosa</i>',s:'crea un’attività da fare',f:pre('fai ')},
    {keep:1,ic:'gps',t:'ricordami in <i>via</i> di <i>cosa</i>',s:'te lo ricordo quando sei in centrale',f:pre('ricordami in ')},
    {keep:1,ic:'contatti',t:'chiama <i>nome</i>',s:'telefono ed email dai Contatti',f:pre('chiama ')},
    {keep:1,ic:'impianti',t:'<i>via</i>',s:'apre la scheda dell’impianto',f:pre('')}]);return}
  const lista=await impianti();if(tok!==cmdTok)return;
  const R=[];let m;
  if((m=q.match(/^(appunto|nota)\b\s*(.*)$/i))){
    const p=m[2].split(/\s+/).filter(Boolean),x=trovaImp(lista,p);
    if(x.c.length)x.c.forEach(c=>R.push({ic:'appunti',t:'Nuovo appunto · '+esc(c.indirizzo),s:x.resto?'«'+esc(x.resto)+'»':'scrivi il testo dopo l’indirizzo',f:()=>nuovoAppuntoPer(c.indirizzo,x.resto)}));
    else R.push({ic:'appunti',t:'Nuovo appunto',s:m[2]?'«'+esc(m[2])+'» (nessun impianto riconosciuto)':'scrivi l’indirizzo e il testo',f:()=>nuovoAppuntoPer('',m[2])});
  }else if(W.gx7&&(m=q.match(/^ricordami\s+(.+)$/i))&&W.gx7.quandoDa(m[1])){
    const z=W.gx7.quandoDa(m[1]);R.push({ic:'calendario',t:'Promemoria '+esc(W.gx7.fmtQuando(z.d)),s:z.resto?'«'+esc(z.resto)+'» · ti arriva una notifica':'scrivi cosa ricordarti',f:()=>{if(z.resto)W.gx7.salvaPromemoria(z.d,z.resto);else toast('Scrivi anche cosa ricordarti')}});
  }else if(W.gx7&&/^promemori/i.test(q)){
    const L=await W.gx7.listaPromemoria();if(tok!==cmdTok)return;
    L.forEach(p=>R.push({ic:'calendario',t:esc(W.gx7.fmtQuando(new Date(p.quando)))+' · '+esc(p.testo),s:'tocca per eliminarlo',f:()=>{if(confirm('Eliminare il promemoria «'+p.testo+'»?'))W.gx7.eliminaPromemoria(p.id)}}));
    R.push({ic:'calendario',t:'Apri i promemoria',f:()=>W.gx7.vistaPromemoria()});
  }else if((m=q.match(/^ricordami\s+(?:in|a|al|alla|allo|da|presso)\s+(.+?)\s+(?:di|che|per)\s+(.+)$/i))&&trovaImp(lista,m[1].split(/\s+/)).c.length){
    const x=trovaImp(lista,m[1].split(/\s+/)),t=m[2].trim();
    x.c.forEach(c=>R.push({ic:'gps',t:'Ricordamelo in '+esc(c.indirizzo),s:'«'+esc(t)+'» · te lo ricordo quando sei lì',f:()=>promemoriaLuogo(c.indirizzo,t)}));
  }else if((m=q.match(/^(fai|da fare|ricorda(?:mi)?|todo)\b\s*(.*)$/i))){
    const t=m[2].trim();R.push({ic:'attivita',t:'Nuova attività da fare',s:t?'«'+esc(t)+'»':'scrivi cosa fare',f:()=>{corrente='attivita';modulo({titolo:t,stato:'Da fare',priorita:'Media'},'attivita',()=>apri('attivita'))}});
  }else if((m=q.match(/^scadenz[ae]\b\s*(.*)$/i))){
    const per=periodo(m[1]);
    if(per&&!modoOff){
      const{data}=await sb.from('scadenze').select('*').eq('fatto',false).gte('data',per[0]).lte('data',per[1]).order('data').limit(40);if(tok!==cmdTok)return;
      (data||[]).forEach(r=>R.push({ic:'scadenze',t:fmtD(r.data)+' · '+esc(r.titolo||''),s:esc(r.impianto||''),f:()=>{corrente='scadenze';modulo(r,'scadenze',()=>apri('scadenze'))}}));
      mostraRis(R,'Nessuna scadenza aperta '+per[2]+'.');return;
    }
    const x=trovaImp(lista,m[1].split(/\s+/).filter(Boolean));
    if(x.c.length&&!modoOff){const{data}=await sb.from('scadenze').select('*').eq('fatto',false).ilike('impianto','%'+x.c[0].indirizzo+'%').order('data').limit(30);if(tok!==cmdTok)return;(data||[]).forEach(r=>R.push({ic:'scadenze',t:fmtD(r.data)+' · '+esc(r.titolo||''),s:esc(r.impianto||''),f:()=>{corrente='scadenze';modulo(r,'scadenze',()=>apri('scadenze'))}}))}
    R.push({ic:'scadenze',t:'Apri le Scadenze',f:()=>apri('scadenze')});
  }else if((m=q.match(/^(chiama|telefona|scrivi a|contatto)\b\s*(.*)$/i))){
    const n=m[2].trim().replace(/[,()%*]/g,' ');
    if(n.length>=2&&!modoOff){const{data}=await sb.from('contatti').select('*').or('nome.ilike.%'+n+'%,ente.ilike.%'+n+'%,ruolo.ilike.%'+n+'%').limit(8);if(tok!==cmdTok)return;
      (data||[]).forEach(c=>{const tel=String(c.telefono||'').split(/[;\/,]/)[0].replace(/[^\d+]/g,'');
        if(tel)R.push({ic:'contatti',t:'Chiama '+esc(c.nome||''),s:esc([c.ruolo,c.ente,c.telefono].filter(Boolean).join(' · ')),f:()=>{location.href='tel:'+tel}});
        if(c.email)R.push({ic:'contatti',t:'Scrivi a '+esc(c.nome||''),s:esc(c.email),f:()=>{location.href='mailto:'+String(c.email).split(/[;,\s]/)[0]}})})}
    if(!R.length){mostraRis([],n.length<2?'Scrivi almeno due lettere del nome.':'Nessun contatto trovato.');return}
  }else{
    const x=trovaImp(lista,parole);
    SEZ.filter(s=>norm(s[1]).includes(qn)||norm(s[0]).startsWith(qn)).slice(0,4).forEach(s=>R.push({ic:IC[s[0]]?s[0]:'riga',t:esc(s[1]),s:'sezione',f:()=>apri(s[0])}));
    if(W.gx7&&/calend/.test(qn))R.push({ic:'calendario',t:'Calendario del mese',s:'scadenze, attività e promemoria',f:()=>W.gx7.calendario()});
    if(W.gx7&&/polso|ritmo|andamento|grafic/.test(qn))R.push({ic:'attivita',t:'Il polso del lavoro',s:'attività create e chiuse, scadenze in tempo',f:()=>W.gx7.polso()});
    if(/moviol/.test(qn))R.push({ic:'mappa',t:'Moviola della stagione',s:'sulla mappa',f:async()=>{await apri('mappa');setTimeout(()=>{const b=$('#gxMovP');if(b)b.click()},500)}});
    if(/settiman/.test(qn)){const b=D.querySelector('.gx-wkb');R.push({ic:'calendario',t:'La tua settimana',f:async()=>{if(corrente!=='oggi')await apri('oggi');setTimeout(()=>{const z=D.querySelector('.gx-wkb');if(z)z.click()},400)}})}
    x.c.forEach(c=>R.push({ic:'impianti',t:esc(c.indirizzo),s:esc(c.lotto||'')+' · apri la scheda',f:()=>apriImpianto(c.indirizzo)}));
    if(x.c.length===1)R.push({ic:'appunti',t:'Nuovo appunto · '+esc(x.c[0].indirizzo),s:x.resto?'«'+esc(x.resto)+'»':'',f:()=>nuovoAppuntoPer(x.c[0].indirizzo,x.resto)});
    if(q.length>=2)R.push({ic:'documenti',t:'Cerca «'+esc(q)+'» ovunque',s:'impianti, contratti, normativa, appunti…',f:()=>{$('#search').value=q;if(!ovunque)$('#ovunque').click();else vaiRicerca()}});
  }
  if(tok===cmdTok)mostraRis(R);
}
function bottoneRiga(){
  if($('#gxRigaB'))return;const ap=$('#apb');if(!ap)return;
  const b=D.createElement('button');b.id='gxRigaB';b.type='button';b.className='ghost';b.innerHTML=ico('riga')+'<span class="tx">Comandi</span>';b.title='Una riga per tutto (tasto /)';b.setAttribute('aria-label','Una riga per tutto');b.onclick=apriRiga;ap.before(b);
}
D.addEventListener('keydown',e=>{
  const t=e.target,scr=t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  if(!utente)return;
  if((e.key==='/'&&!scr&&!e.ctrlKey&&!e.metaKey)||((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==='j')){e.preventDefault();apriRiga()}
});

/* ======================================================================
   opzioni in «Altro»
   ====================================================================== */
async function opzioniAltro(){
  if(corrente!=='altro')return;const ch=D.querySelector('#main .chips');if(!ch||ch.querySelector('.gx5-o'))return;
  const fid=!!LS.get(FK,null),dv=!!LS.get('gc_dove',false);
  ch.insertAdjacentHTML('beforeend','<button type="button" class="chip gx5-o gx5-f'+(fid?' on':'')+'">'+(fid?'✓ ':'')+'Sblocco con Face ID</button><button type="button" class="chip gx5-o gx5-d'+(dv?' on':'')+'">'+(dv?'✓ ':'')+'Riconosci la centrale in cui sei</button><button type="button" class="chip gx5-o gx5-r">'+ico('riga')+' Una riga per tutto</button>');
  ch.querySelector('.gx5-f').onclick=async()=>{if(fid){LS.set(FK,null);toast('Sblocco con Face ID disattivato')}else await attivaFid();apri('altro')};
  ch.querySelector('.gx5-d').onclick=()=>{LS.set('gc_dove',!dv);if(!dv)doveSono(true);else toast('Riconoscimento della centrale disattivato');apri('altro')};
  ch.querySelector('.gx5-r').onclick=apriRiga;
}

/* ======================================================================
   aggancio
   ====================================================================== */
const _sch=scheda;
scheda=async function(r){if(W.gx7&&r&&r.indirizzo)W.gx7.usa(r.indirizzo);const x=await _sch.apply(this,arguments);try{await storiaInScheda(r)}catch(e){}return x};
const _mv=mappaVista;
mappaVista=async function(){if(mov)chiudiMoviola();const x=await _mv.apply(this,arguments);try{if(corrente==='mappa'){moviolaUI();notteMappa()}}catch(e){}return x};
if(typeof mapDisegna==='function'){const _md=mapDisegna;mapDisegna=function(){const r=_md.apply(this,arguments);setTimeout(notteMappa,60);return r}}
let tO=null,primaVolta=true;
new MutationObserver(()=>{clearTimeout(tO);tO=setTimeout(()=>{try{
  bottoneRiga();agganciaNuovoAppunto();agganciaLightbox();opzioniAltro();decoraOggi();
  if(primaVolta&&utente&&corrente==='oggi'&&$('#home')){primaVolta=false;setTimeout(()=>doveSono(false),2500)}
}catch(e){}},80)}).observe(D.body,{childList:true,subtree:true});

const st=D.createElement('style');
st.textContent=
/* blocco */
'#gxLock{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 42%,#4a2414,#1b110b 70%);color:#fdebd3;transition:opacity .4s}#gxLock[hidden]{display:none}#gxLock.via{opacity:0}'+
'.gxl-in{display:flex;flex-direction:column;align-items:center;gap:14px;padding:24px;text-align:center}.gxl-in .gx5-fl{width:74px;height:92px;filter:drop-shadow(0 0 22px rgba(255,138,31,.7));animation:gx5f 2.2s ease-in-out infinite;transform-origin:50% 100%}.gxl-in b{font:600 22px Barlow,system-ui,sans-serif;letter-spacing:.02em}.gxl-in button{min-width:240px}.gxl-in p{min-height:1.3em;color:#ffc9a0;font-size:14px;max-width:300px}'+
'@keyframes gx5f{0%,100%{transform:scale(1)}50%{transform:scale(1.05,1.09)}}'+
'html.gx-locked body>*:not(#gxLock){visibility:hidden}html.gx-velo #app,html.gx-velo #dlg{filter:blur(22px)}'+
/* cielo */
'section.ho.gx-skyon{isolation:isolate}main.dk .ho>.gx-sky,.gx-sky{position:absolute!important;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;grid-area:auto}.gx-cn{opacity:.85}'+
 '.ho>.ho-art{position:absolute;right:0;top:0;bottom:0;height:100%;width:auto;max-width:62%;opacity:.12;color:#ffcf8a;pointer-events:none;z-index:0}.ho.fuori>.ho-art{color:#bfe9f7;opacity:.2}.ho>.gx-riu-b{position:absolute!important;top:12px;right:12px;grid-area:auto;width:auto}'+
/* previsioni e gelo */
'.gx-prev .gx-pd{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;align-items:end}.gx-pc{display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;padding:6px 2px;border-radius:12px}'+
'.gx-pc.gelo{background:rgba(92,195,230,.14);box-shadow:inset 0 0 0 1px rgba(92,195,230,.45)}.gx-pg{font-size:12px;text-transform:uppercase;letter-spacing:.08em;opacity:.8}'+
'.gx-pb{display:flex;align-items:flex-end;height:64px;width:16px;border-radius:8px;background:rgba(150,120,95,.16);overflow:hidden}.gx-pb i{display:block;width:100%;height:var(--h);border-radius:8px;background:linear-gradient(0deg,#ff5a1f,#ffc247);animation:gx5b .9s cubic-bezier(.2,.8,.2,1) calc(var(--n)*70ms) both}.gx-pc.gelo .gx-pb i{background:linear-gradient(0deg,#2a8fb5,#9adcf2)}'+
'@keyframes gx5b{from{height:0}}.gx-pc b{font:700 18px "Barlow Condensed",Barlow,sans-serif}.gx-pc small{font-size:11px;opacity:.85;white-space:nowrap}.gx-pc em{font-style:normal;font-size:11px;opacity:.7}.gx-pn{font-size:12px;margin:.5rem 0 0}'+
'@media(max-width:520px){.gx-pc small{font-size:10px;white-space:normal}.gx-pb{height:50px}}'+
'.gx-gelo{border:1px solid rgba(92,195,230,.6)!important;background:linear-gradient(120deg,rgba(42,143,181,.22),rgba(42,143,181,.05))!important}.gx-gh{display:flex;gap:12px;align-items:flex-start}.gx-gh .ic{width:28px;height:28px;color:#9adcf2;flex:none;animation:gx5n 3s ease-in-out infinite}.gx-gh b{display:block;font-size:17px}.gx-gh span{font-size:13px;opacity:.85}.gx-gl{margin-top:10px}@keyframes gx5n{50%{transform:rotate(30deg)}}'+
/* moviola */
'.gx-mov{display:flex;flex-direction:column;gap:10px}.gx-mvh{display:flex;gap:8px;flex-wrap:wrap}.gx-mvb{display:flex;flex-direction:column;gap:6px}.gx-mvb input{width:100%;accent-color:#ff8a1f}.gx-mvl{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.gx-mvl b{font:600 18px "Barlow Condensed",Barlow,sans-serif;text-transform:capitalize}'+
'#mapbox.gx-movon .leaflet-marker-pane .mp-pin{opacity:.22}.gx-mvc{filter:drop-shadow(0 0 6px rgba(255,138,31,.8))}'+
'.gx-flash i{position:absolute;left:-30px;top:-30px;width:60px;height:60px;border-radius:50%;border:3px solid #ffd27a;box-shadow:0 0 18px #ff8a1f;animation:gx5fl 1.2s ease-out forwards}@keyframes gx5fl{from{transform:scale(.1);opacity:1}to{transform:scale(1.4);opacity:0}}'+
/* mappa notturna */
'#mapbox.gx-mn{background:#120a06}#mapbox.gx-mn .leaflet-tile-pane{filter:invert(1) hue-rotate(185deg) brightness(.72) contrast(1.2) saturate(.3) sepia(.35)}'+
'#mapbox.gx-mn .mp-pin svg{opacity:0}#mapbox .gx-ng,#mapbox .gx-nf{display:none}#mapbox.gx-mn .gx-ng,#mapbox.gx-mn .gx-nf{display:block;position:absolute;pointer-events:none}'+
'#mapbox.gx-mn .gx-ng{left:-6px;top:4px;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle,var(--c) 0,transparent 68%);opacity:.55;animation:gx5g 2.4s ease-in-out var(--d) infinite}'+
'#mapbox.gx-mn .gx-nf{left:6px;top:4px;width:22px;height:30px;background:radial-gradient(circle at 50% 78%,#fff7d6 0,var(--c) 62%);-webkit-mask:url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 64 80\'><path d=\''+FLP+'\'/></svg>") center/contain no-repeat;mask:url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 64 80\'><path d=\''+FLP+'\'/></svg>") center/contain no-repeat;transform-origin:50% 100%;animation:gx5p 2.4s ease-in-out var(--d) infinite}'+
'@keyframes gx5p{0%,100%{transform:scale(1)}50%{transform:scale(1.1,1.18)}}@keyframes gx5g{0%,100%{opacity:.35;transform:scale(.9)}50%{opacity:.7;transform:scale(1.15)}}'+
'#mapbox.gx-mn .leaflet-popup-content-wrapper,#mapbox.gx-mn .leaflet-popup-tip{background:#26160d;color:#fdebd3}#mapbox.gx-mn .mp-pop{color:#fdebd3}#mapbox.gx-mn .leaflet-bar a{background:#26160d;color:#fdebd3;border-color:#4a2c18}#mapbox.gx-mn .leaflet-control-attribution{background:rgba(20,10,5,.7);color:#c9a98a}#mapbox.gx-mn .leaflet-control-attribution a{color:#ffb35c}'+
/* storia */
'.gx-st{margin:.6rem 0 1rem}.gx-stbar{display:flex;gap:8px;flex-wrap:wrap}.gx-stb{display:flex!important;align-items:center;gap:10px;flex:1 1 220px;justify-content:flex-start!important;text-align:left;padding:12px 14px!important;border-radius:14px!important;background:linear-gradient(120deg,rgba(255,138,31,.18),rgba(255,138,31,.04))!important;border:1px solid rgba(255,138,31,.45)!important;color:inherit!important;box-shadow:none!important}'+
'.gx-stb span{font-weight:600}.gx-stb small{margin-left:auto}.gx-stb .ic{width:20px;height:20px;color:#ff8a1f}.gx-st.aperta .gx-stb:first-child{border-color:#ff8a1f!important}'+
'.gx-stl{margin-top:12px}.gx-stleg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;margin-bottom:10px}.gx-stleg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px}'+
'.gx-anni{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px}.gx-anni button{flex:none;display:grid;grid-template-columns:auto 60px auto;align-items:center;gap:6px;padding:6px 10px!important;border-radius:10px!important;background:rgba(150,120,95,.12)!important;color:inherit!important;border:1px solid rgba(150,120,95,.3)!important;box-shadow:none!important}.gx-anni span{height:6px;border-radius:3px;background:rgba(150,120,95,.25);position:relative;overflow:hidden}.gx-anni span:after{content:"";position:absolute;inset:0 auto 0 0;width:var(--w);background:#ff8a1f;border-radius:3px}'+
'.gx-tl{list-style:none;margin:0;padding:0 0 0 22px;position:relative}.gx-tl:before{content:"";position:absolute;left:7px;top:4px;bottom:4px;width:2px;background:linear-gradient(#ff8a1f,rgba(255,138,31,.1))}'+
'.gx-ty{font:700 22px "Barlow Condensed",Barlow,sans-serif;color:#ff8a1f;margin:14px 0 6px -22px;padding-left:2px;scroll-margin-top:12px}'+
'.gx-ev{position:relative;margin:0 0 12px;padding:8px 12px;border-radius:12px;background:rgba(150,120,95,.08);border-left:3px solid var(--c);opacity:0;transform:translateX(14px);transition:opacity .5s,transform .5s cubic-bezier(.2,.8,.2,1)}.gx-ev.vis{opacity:1;transform:none}'+
'.gx-ev:before{content:"";position:absolute;left:-21px;top:13px;width:12px;height:12px;border-radius:50%;background:var(--c);box-shadow:0 0 0 3px rgba(0,0,0,.25),0 0 10px var(--c)}.gx-ev time{display:block;font-size:12px;opacity:.75}.gx-ev p{margin:4px 0 0;font-size:14px;opacity:.9}.gx-es{font-size:12px;padding:1px 7px;border-radius:8px;background:rgba(150,120,95,.2);margin-left:4px}'+
'.gx-th{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.gx-th img{width:72px;height:72px;object-fit:cover;border-radius:8px;cursor:zoom-in;background:rgba(150,120,95,.2)}'+
'.gx-zb{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}'+
/* prima e dopo */
'.gx-pdo{position:fixed;inset:0;z-index:3000;background:#120a06;color:#fdebd3;display:flex;flex-direction:column;gap:10px;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));overflow:auto;animation:gx5in .3s ease-out}@keyframes gx5in{from{opacity:0}}'+
'.gx-pdt{display:flex;align-items:center;gap:10px}.gx-pdt b{font:600 20px Barlow,system-ui,sans-serif}.gx-pdt span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'.gx-pds{--x:50%;position:relative;width:100%;height:min(62vh,640px);border-radius:14px;overflow:hidden;background:#000;touch-action:none;user-select:none;cursor:ew-resize;flex:none}.gx-pds img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}.gx-pdA{clip-path:inset(0 calc(100% - var(--x)) 0 0)}'+
'.gx-pds.gx-sweep .gx-pdA{transition:clip-path 1.2s cubic-bezier(.6,0,.2,1)}.gx-pds.gx-sweep .gx-pdh{transition:left 1.2s cubic-bezier(.6,0,.2,1)}'+
'.gx-pdh{position:absolute;top:0;bottom:0;left:var(--x);width:3px;margin-left:-1.5px;background:#fff;box-shadow:0 0 12px rgba(0,0,0,.6)}.gx-pdh span{position:absolute;top:50%;left:50%;width:42px;height:42px;margin:-21px 0 0 -21px;border-radius:50%;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.5)}.gx-pdh span:before{content:"◀ ▶";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#26160d;font-size:12px;letter-spacing:2px}'+
'.gx-pds em{position:absolute;top:10px;font-style:normal;font-size:13px;padding:4px 10px;border-radius:10px;background:rgba(0,0,0,.6)}.gx-la{left:10px}.gx-lb{right:10px}.gx-pdi{margin:0;font-size:13px}'+
'.gx-pdg{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}.gx-pdg button{flex:none;display:flex;flex-direction:column;gap:3px;align-items:center;padding:4px!important;border-radius:10px!important;background:transparent!important;border:2px solid transparent!important;box-shadow:none!important;color:inherit!important}.gx-pdg button.a{border-color:#ffc247!important}.gx-pdg button.b{border-color:#5cc3e6!important}.gx-pdg img{width:76px;height:76px;object-fit:cover;border-radius:8px;background:#26160d}.gx-pdg small{font-size:11px}'+
'html.gx-noscroll,html.gx-noscroll body{overflow:hidden}'+
/* annotazioni */
'.gx-an{position:fixed;inset:0;z-index:3100;background:#0d0705;display:flex;flex-direction:column;padding:max(10px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom));gap:10px}'+
'.gx-ant,.gx-anb{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center}.gx-ant button{padding:8px 12px!important;border-radius:10px!important;background:rgba(255,255,255,.08)!important;color:#fdebd3!important;border:1px solid rgba(255,255,255,.15)!important;box-shadow:none!important}.gx-ant button.on{background:#ff8a1f!important;color:#1b110b!important}'+
'.gx-col{display:flex;gap:8px;margin-left:6px}.gx-col button{width:30px;height:30px;padding:0!important;border-radius:50%!important;background:var(--c)!important;border:2px solid rgba(255,255,255,.25)!important}.gx-col button.on{outline:3px solid #fff;outline-offset:2px}'+
'.gx-anc{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}.gx-anc canvas{max-width:100%;max-height:100%;touch-action:none;border-radius:8px;box-shadow:0 0 0 1px rgba(255,255,255,.1)}.gx-anb button{min-width:110px}'+
'#apprev img.gx-ant1{cursor:crosshair;outline:2px dashed rgba(255,138,31,.6);outline-offset:2px}.gx-anh{font-size:13px;margin:.3rem 0}'+
/* sei in centrale */
'#gxDove{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2500;width:min(560px,calc(100% - 20px));transform:translate(-50%,140%);transition:transform .45s cubic-bezier(.2,.9,.25,1.15);display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding:14px 16px;border-radius:20px;background:linear-gradient(120deg,#5a2a10,#26160d);color:#fdebd3;border:1px solid #ff8a1f;box-shadow:0 18px 40px rgba(0,0,0,.45),0 0 24px rgba(255,138,31,.25)}#gxDove.su{transform:translate(-50%,0)}'+
'.gx-radar{position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center}.gx-radar .ic{width:24px;height:24px;color:#ffc247;position:relative}.gx-radar i{position:absolute;inset:0;border-radius:50%;border:2px solid #ff8a1f;animation:gx5r 2s ease-out infinite}.gx-radar i+i{animation-delay:1s}@keyframes gx5r{from{transform:scale(.3);opacity:1}to{transform:scale(1.5);opacity:0}}'+
'.gx-dt{display:flex;flex-direction:column;min-width:0}.gx-dt small{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:#ffb35c}.gx-dt b{font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gx-dt .muted{font-size:12px}'+
'.gx-qui{grid-column:1/-1;display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-radius:12px;background:rgba(255,138,31,.12)}.gx-qui small{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:#ffb35c}.gx-qr{display:flex;gap:8px;align-items:flex-start;font-size:14px}.gx-qr.fatto span{text-decoration:line-through;opacity:.55}.gx-qf{flex:none;width:26px;height:26px;padding:0!important;border-radius:50%!important;font-size:13px}.gx-qd{width:26px;text-align:center;color:#ffb35c}'+
'.gx-da{display:flex;gap:6px;grid-column:1/-1}.gx-da button{flex:1}.gx-dx{position:absolute;top:6px;right:8px;background:none!important;border:0!important;box-shadow:none!important;color:#c9a98a!important;padding:4px 8px!important;font-size:16px}'+
/* una riga per tutto */
'#gxCmd{position:fixed;inset:0;z-index:2600;background:rgba(10,5,2,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;justify-content:center;align-items:flex-start;padding:max(10vh,env(safe-area-inset-top)) 10px 10px;opacity:0;transition:opacity .18s}#gxCmd.su{opacity:1}#gxCmd[hidden]{display:none}'+
'.gx-cb{width:min(640px,100%);border-radius:18px;background:#26160d;color:#fdebd3;border:1px solid #6b3a1c;box-shadow:0 30px 60px rgba(0,0,0,.5);overflow:hidden;transform:translateY(-10px) scale(.98);transition:transform .22s cubic-bezier(.2,.9,.25,1.1)}#gxCmd.su .gx-cb{transform:none}'+
'.gx-ci{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #4a2c18}.gx-ci .ic{width:22px;height:22px;color:#ff8a1f;flex:none}.gx-ci input{flex:1;min-width:0;background:transparent!important;border:0!important;outline:0;color:inherit;font:500 18px Barlow,system-ui,sans-serif;padding:6px 0!important;box-shadow:none!important}.gx-ci button{flex:none;padding:4px 10px!important;font-size:12px}'+
'#gxCmdR{list-style:none;margin:0;padding:6px;max-height:min(60vh,480px);overflow:auto}#gxCmdR li{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;cursor:pointer}#gxCmdR li.on{background:rgba(255,138,31,.16)}#gxCmdR li.dis{cursor:default;opacity:.75}#gxCmdR li .ic{width:20px;height:20px;color:#ffb35c;flex:none}#gxCmdR li span{display:flex;flex-direction:column;min-width:0}#gxCmdR li b{font-weight:600}#gxCmdR li b i{font-style:normal;color:#ffb35c}#gxCmdR li small{font-size:12px;color:#c9a98a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'@media (prefers-reduced-motion:reduce){.gxl-in .gx5-fl,.gx-pb i,.gx-gh .ic,.gx-flash i,#mapbox.gx-mn .gx-nf,#mapbox.gx-mn .gx-ng,.gx-radar i{animation:none!important}.gx-ev{opacity:1;transform:none;transition:none}}';
D.head.appendChild(st);
})();
