/* Gestione Calore – plus4: notifica del mattino, fiamma dei gradi giorno, caricamento elegante, animazioni al tocco. */
(function(){
'use strict';
const D=document;
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ======================================================================
   1) NOTIFICA DEL MATTINO (Web Push)
   ====================================================================== */
const pushOk=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const b64u=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
async function fn(body){const r=await sb.functions.invoke('notifiche',{body});if(r.error){let m=r.error.message;try{const j=await r.error.context.json();m=j.errore||m}catch(e){}throw new Error(m)}return r.data}
async function iscrizione(){if(!pushOk())return null;const reg=await navigator.serviceWorker.ready;return reg.pushManager.getSubscription()}
async function attiva(){
  if(!pushOk()){toast(/iPhone|iPad/.test(navigator.userAgent)?'Per le notifiche aggiungi l’app alla schermata Home (Condividi → Aggiungi a Home) e aprila da lì. Serve iOS 16.4 o successivo.':'Questo browser non supporta le notifiche.');return false}
  const perm=await Notification.requestPermission();
  if(perm!=='granted'){toast('Notifiche non consentite. Puoi abilitarle dalle impostazioni del telefono.');return false}
  const reg=await navigator.serviceWorker.ready;
  let s=await reg.pushManager.getSubscription();
  if(!s){const {chiave}=await fn({azione:'chiave'});s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(chiave)})}
  await fn({azione:'iscrivi',iscrizione:s.toJSON()});
  LS.set('gc_push',true);toast('Fatto: dal lunedì al venerdì verso le 7:45 ricevi il riepilogo della giornata.');return true;
}
async function disattiva(){
  try{const s=await iscrizione();if(s){await fn({azione:'disiscrivi',endpoint:s.endpoint}).catch(()=>{});await s.unsubscribe()}}catch(e){}
  LS.set('gc_push',false);toast('Notifica del mattino disattivata.');
}
async function prova(b){
  b.disabled=true;
  try{const r=await fn({azione:'prova'});toast(r.ok?'Notifica inviata: arriva tra qualche secondo.':r.iscritti?'Invio non riuscito: riattiva la notifica.':'Nessun dispositivo iscritto.')}
  catch(e){toast('Errore: '+e.message)}
  b.disabled=false;
}
async function chipNotifica(){
  if(corrente!=='altro')return;const ch=D.querySelector('#main .chips');if(!ch||ch.querySelector('.gx-pu'))return;
  let on=false;try{on=!!(await iscrizione())&&Notification.permission==='granted'}catch(e){}
  if(corrente!=='altro'||ch.querySelector('.gx-pu'))return;
  ch.insertAdjacentHTML('beforeend','<button type="button" class="chip gx-pu'+(on?' on':'')+'">'+(on?'✓ ':'')+'Notifica del mattino</button>'+(on?'<button type="button" class="chip gx-pv">Prova ora</button>':''));
  ch.querySelector('.gx-pu').onclick=async e=>{e.currentTarget.disabled=true;try{on?await disattiva():await attiva()}catch(x){toast('Errore: '+x.message)}apri('altro')};
  const pv=ch.querySelector('.gx-pv');if(pv)pv.onclick=()=>prova(pv);
}
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.vai)try{apri(e.data.vai)}catch(x){}});

/* ======================================================================
   8) LA FIAMMA RACCONTA IL FREDDO
   ====================================================================== */
const FL='<svg class="gx-gf" viewBox="0 0 64 80" aria-hidden="true"><defs><radialGradient id="gxq1" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffc247"/><stop offset="1" stop-color="#ff5a1f"/></radialGradient><radialGradient id="gxq2" cx="50%" cy="75%" r="55%"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#ffb02e"/></radialGradient></defs><path class="gx-q1" fill="url(#gxq1)" d="M32 4C36 18 52 26 52 48a20 20 0 0 1-40 0c0-10 5-16 9-20 1 6 4 9 7 10-2-12 1-24 4-34z"/><path class="gx-q2" fill="url(#gxq2)" d="M32 36c3 7 10 10 10 19a10 10 0 0 1-20 0c0-5 3-8 5-10 1 3 2 4 4 5-1-5 0-10 1-14z"/></svg>';
function ggIeri(){
  const c=LS.get('gc_gg_v1',null);if(!c||!c.d)return null;
  const g=Object.keys(c.d).filter(k=>k<iso(new Date())&&c.d[k][1]>=100).sort().pop();if(!g)return null;
  return{g,v:Math.max(0,20-c.d[g][0])};
}
function fiammaFreddo(){
  if(corrente!=='oggi')return;const k=D.querySelector('#main .ho .ho-k');if(!k||k.querySelector('.gx-gf'))return;
  const md=iso(new Date()).slice(5),dentro=md>='10-15'||md<='04-15',x=ggIeri();
  const old=k.querySelector('svg,.gci');
  const w=D.createElement('span');w.className='gx-gw';w.innerHTML=FL;
  if(!dentro){w.classList.add('spenta');w.title='Fuori stagione: fiamma spenta'}
  else{const i=x?Math.min(1,x.v/16):.5;w.style.setProperty('--i',i.toFixed(2));
    w.title=x?'Ieri '+x.v.toLocaleString('it-IT',{maximumFractionDigits:1})+' gradi giorno a Milano':'Stagione in corso';
    if(x){const tn=[...k.childNodes].reverse().find(n=>n.nodeType===3&&n.nodeValue.trim());if(tn)tn.nodeValue=tn.nodeValue.replace(/\s+$/,'')+' · ieri '+Math.round(x.v)+' GG'}}
  if(old)old.replaceWith(w);else k.prepend(w);
}

/* ======================================================================
   9) CARICAMENTO ELEGANTE
   ====================================================================== */
function scheletro(){
  D.querySelectorAll('#main p.gc-load:not(.gx-sk)').forEach(p=>{
    const t=p.textContent.trim()||'Carico…';p.classList.add('gx-sk');p.setAttribute('role','status');
    p.innerHTML='<span class="gx-sr">'+esc(t)+'</span><span class="gx-s gx-sh"></span><span class="gx-sr2"><span class="gx-s gx-sk1"></span><span class="gx-s gx-sk1"></span><span class="gx-s gx-sk1"></span></span><span class="gx-s gx-sl"></span><span class="gx-s gx-sl" style="width:82%"></span><span class="gx-s gx-sl" style="width:64%"></span>';
  });
}

/* ======================================================================
   aggancio
   ====================================================================== */
let tO=null;
/* l'ingresso a cascata vale solo all'apertura di una sezione, non agli aggiornamenti successivi */
const mainEl=D.getElementById('main');let tIn=null;
if(mainEl)new MutationObserver(()=>{if(mainEl.classList.contains('gx-in')){clearTimeout(tIn);tIn=setTimeout(()=>mainEl.classList.remove('gx-in'),1100)}}).observe(mainEl,{attributes:true,attributeFilter:['class']});
new MutationObserver(()=>{scheletro();clearTimeout(tO);tO=setTimeout(()=>{try{fiammaFreddo();chipNotifica()}catch(e){}},60)}).observe(D.body,{childList:true,subtree:true});

const st=D.createElement('style');
st.textContent=
/* fiamma */
'.gx-gw{display:inline-flex;align-items:flex-end;flex:none;--i:.5}.ho-k .gx-gw svg.gx-gf{width:calc(1.3em + 1em*var(--i))!important;height:calc(1.6em + 1.3em*var(--i))!important;overflow:visible;filter:drop-shadow(0 0 calc(4px + 10px*var(--i)) rgba(255,138,31,calc(.25 + .5*var(--i))));transform-origin:50% 100%;animation:gxQ calc(1.9s - .9s*var(--i)) ease-in-out infinite}'+
'.gx-q2{transform-origin:50% 100%;animation:gxQ2 calc(1.3s - .5s*var(--i)) ease-in-out infinite}'+
'@keyframes gxQ{0%,100%{transform:scale(1,1) rotate(0)}30%{transform:scale(1.04,.96) rotate(-2deg)}60%{transform:scale(.97,1.05) rotate(2deg)}}@keyframes gxQ2{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.12)}}'+
'.ho-k .gx-gw.spenta svg.gx-gf{animation:none;filter:grayscale(1) opacity(.45);width:1.3em!important;height:1.6em!important}.gx-gw.spenta .gx-q2{animation:none}.gx-gt{opacity:.8;font-weight:500}'+
/* scheletro */
'p.gc-load.gx-sk{display:block;margin:0}.gx-sr{position:absolute;left:-9999px}.gx-s{display:block;border-radius:14px;background:linear-gradient(100deg,rgba(150,120,95,.14) 30%,rgba(255,190,120,.22) 50%,rgba(150,120,95,.14) 70%);background-size:300% 100%;animation:gxSh 1.3s linear infinite}'+
'.gx-sh{height:190px;border-radius:22px;margin-bottom:18px}.gx-sr2{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:18px}.gx-sk1{height:86px}.gx-sl{height:16px;margin:12px 0;border-radius:8px}'+
'@keyframes gxSh{from{background-position:100% 0}to{background-position:-50% 0}}'+
/* barre */
'.prog i,.bar i{animation:gxBar 1.1s cubic-bezier(.2,.8,.2,1) both}@keyframes gxBar{from{width:0}}.ho-mk{animation:gxMk 1.3s ease-out both,scfl 2.6s ease-in-out 1.3s infinite}@keyframes gxMk{from{left:0}}'+
/* tocco */
'.kpi,.chip,.ho-d,.gc-btn.ghost,#nav button,.mp-nb,.mp-b{transition:transform .12s ease,filter .12s ease}'+
'.kpi:active,.chip:active,.ho-d:active,.gc-btn.ghost:active,#nav button:active,.mp-nb:active,.mp-b:active{transform:scale(.96);filter:brightness(1.1)}'+
/* ingresso a cascata */
'#main.gx-in>*{animation:gxUp .45s cubic-bezier(.2,.8,.2,1) both}'+
[1,2,3,4,5,6,7,8,9,10,11,12].map(n=>'#main.gx-in>*:nth-child('+n+'){animation-delay:'+(n-1)*45+'ms}').join('')+
'#main.gx-in .kpis>.kpi{animation:gxUp .45s cubic-bezier(.2,.8,.2,1) both}'+[1,2,3,4,5,6,7,8].map(n=>'#main.gx-in .kpis>.kpi:nth-child('+n+'){animation-delay:'+(120+n*50)+'ms}').join('')+
'@keyframes gxUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}'+
'@media (prefers-reduced-motion:reduce){.gx-gf,.gx-q2,.gx-s,.prog i,.bar i,.ho-mk,#main.gx-in>*,#main.gx-in .kpis>.kpi{animation:none!important}}';
D.head.appendChild(st);
})();
