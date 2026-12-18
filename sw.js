/* Gestione Calore: avvio rapido e copia locale per lavorare anche senza campo (centrali, scantinati).
   File con versione nell'indirizzo («?v=») e librerie a versione fissa: si leggono dalla copia locale, la rete si usa solo la prima volta.
   Pagina: rete per prima (sempre aggiornata); se tarda più di 2,5 secondi o manca il campo, ultima copia salvata.
   Dati: online si usa la rete e si aggiorna la copia; offline si usa l'ultima copia salvata.
   Alla disconnessione («Esci») la copia dei dati viene cancellata. */
const SHELL='gc-shell-v1',DATI='gc-dati-v1';
const DATI_HOST='orshrzyzcwnbvzukpbyx.supabase.co';
const ESCLUSE=/doc_testi_disegni|doc_simboli_disegni/;
const CDN=/(^|\.)(jsdelivr\.net|sheetjs\.com)$/;
const ATTESA_PAGINA=2500;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()){if(k!==SHELL&&k!==DATI)await caches.delete(k)}
  await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data==='logout')e.waitUntil(caches.delete(DATI))});
function chiave(r,dati){return dati?new Request(r.url):r}
function buona(res){return(res.status===200||res.status===206)&&!res.redirected&&res.type!=='opaqueredirect'}
/* un file che non cambia mai a parità di indirizzo: versione nel «?v=» oppure nel nome della libreria */
function fisso(u){
  if(u.origin===location.origin)return u.searchParams.has('v');
  return CDN.test(u.hostname)&&/@\d|xlsx-\d/.test(u.pathname);
}
async function salva(cname,key,res,pota){
  try{
    const buf=await res.arrayBuffer();
    if(buf.byteLength>4e6)return;
    const h=new Headers(res.headers);h.delete('content-encoding');h.delete('content-length');
    const c=await caches.open(cname);
    await c.put(key,new Response(buf,{status:200,headers:h}));
    if(pota)await potaVecchie(c,key.url||key);
  }catch(err){}
}
/* di ogni file versionato tengo le due versioni più recenti */
async function potaVecchie(c,url){
  const u=new URL(url),v=x=>parseInt(new URL(x).searchParams.get('v'),10)||0;
  const ks=(await c.keys()).map(k=>k.url).filter(k=>{const x=new URL(k);return x.origin===u.origin&&x.pathname===u.pathname&&x.searchParams.has('v')});
  ks.sort((a,b)=>v(b)-v(a));
  for(const k of ks.slice(2))await c.delete(k,{ignoreVary:true});
}
/* rete per prima, copia locale se la rete manca */
async function retePrima(e,r,dati,pota){
  const cname=dati?DATI:SHELL;
  try{
    const res=await fetch(r);
    if(buona(res))e.waitUntil(salva(cname,chiave(r,dati),res.clone(),pota));
    return res;
  }catch(err){
    const c=await caches.open(cname);
    const hit=await c.match(chiave(r,dati),{ignoreVary:true,ignoreSearch:!dati&&r.mode==='navigate'});
    if(hit)return hit;
    throw err;
  }
}
/* file versionati: copia locale per prima (istantanea), rete solo se manca */
async function copiaPrima(e,r){
  try{
    const c=await caches.open(SHELL);
    const hit=await c.match(r,{ignoreVary:true});
    if(hit)return hit;
  }catch(err){}
  return retePrima(e,r,false,true);
}
/* pagina: sempre la versione più recente, ma senza restare ad aspettare se la rete è lenta */
function pagina(e,r){
  const rete=fetch(r,{cache:'no-cache'}).catch(()=>fetch(r));
  const salvata=rete.then(res=>buona(res)?salva(SHELL,r,res.clone()):0).catch(()=>{});
  e.waitUntil(salvata);
  return (async()=>{
    let hit=null;
    try{hit=await(await caches.open(SHELL)).match(r,{ignoreVary:true,ignoreSearch:true})}catch(err){}
    if(!hit)return rete;
    return Promise.race([
      rete.then(res=>(res.ok||res.type==='opaqueredirect')?res:hit,()=>hit),
      new Promise(ok=>setTimeout(()=>ok(hit),ATTESA_PAGINA))
    ]);
  })();
}
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  const statico=u.origin===location.origin||CDN.test(u.hostname);
  const dati=u.hostname===DATI_HOST&&u.pathname.startsWith('/rest/v1/')&&!ESCLUSE.test(u.pathname);
  if(!statico&&!dati)return;
  if(statico&&r.mode==='navigate'){e.respondWith(pagina(e,r));return}
  if(statico&&fisso(u)){e.respondWith(copiaPrima(e,r));return}
  e.respondWith(retePrima(e,r,dati,false));
});
/* Notifica del mattino */
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(err){d={body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'Gestione Calore',{body:d.body||'',tag:d.tag||'gc',renotify:true,icon:'icon-192.png?v=2',badge:'icon-192.png?v=2',data:{url:d.url||'./#oggi'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
  e.waitUntil((async()=>{
    const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const c of cs){if(c.url.startsWith(self.registration.scope)){try{await c.focus()}catch(err){}c.postMessage({vai:'oggi'});return}}
    await self.clients.openWindow(url);
  })());
});
