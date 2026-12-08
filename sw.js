/* Gestione Calore: copia locale per lavorare anche senza campo (centrali, scantinati).
   Online si usa sempre la rete e si aggiorna la copia; offline si usa l'ultima copia salvata.
   Alla disconnessione («Esci») la copia dei dati viene cancellata. */
const SHELL='gc-shell-v1',DATI='gc-dati-v1';
const DATI_HOST='orshrzyzcwnbvzukpbyx.supabase.co';
const ESCLUSE=/doc_testi_disegni|doc_simboli_disegni/;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()){if(k!==SHELL&&k!==DATI)await caches.delete(k)}
  await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data==='logout')e.waitUntil(caches.delete(DATI))});
function chiave(r,dati){return dati?new Request(r.url):r}
async function salva(cname,key,res){
  try{
    const buf=await res.arrayBuffer();
    if(buf.byteLength>4e6)return;
    const c=await caches.open(cname);
    await c.put(key,new Response(buf,{status:200,headers:new Headers(res.headers)}));
  }catch(err){}
}
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  const statico=u.origin===location.origin||/(^|\.)(jsdelivr\.net|sheetjs\.com)$/.test(u.hostname);
  const dati=u.hostname===DATI_HOST&&u.pathname.startsWith('/rest/v1/')&&!ESCLUSE.test(u.pathname);
  if(!statico&&!dati)return;
  e.respondWith((async()=>{
    const cname=dati?DATI:SHELL;
    try{
      const res=await fetch(r);
      if((res.status===200||res.status===206)&&!res.redirected&&res.type!=='opaqueredirect')e.waitUntil(salva(cname,chiave(r,dati),res.clone()));
      return res;
    }catch(err){
      const c=await caches.open(cname);
      const hit=await c.match(chiave(r,dati),{ignoreVary:true,ignoreSearch:!dati&&r.mode==='navigate'});
      if(hit)return hit;
      throw err;
    }
  })());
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
