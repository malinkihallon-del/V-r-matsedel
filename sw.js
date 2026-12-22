/* Sparar appens filer i telefonen så att den går att öppna utan täckning.
   Egna filer hämtas från nätet först (så att uppdateringar kommer fram) och tas ur sparningen om nätet inte svarar. */
const CACHE='matsedel-app-1';
const EXTERN=/^https:\/\/(www\.gstatic\.com\/firebasejs\/|fonts\.googleapis\.com\/|fonts\.gstatic\.com\/)/;
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  const res=await fetch('index.html',{cache:'reload'});
  const html=await res.clone().text();
  await c.put('index.html',res);
  const files=[...html.matchAll(/<(?:script[^>]*\ssrc|link[^>]*\shref)="([^"]+)"/g)].map(m=>m[1].replace(/&amp;/g,'&'));
  await Promise.all(files.map(f=>c.add(f).catch(()=>{})));
  self.skipWaiting();
})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);
  await self.clients.claim();
  // matfotona (bilder/ratter/) och högtidsikonerna (bilder/hogtid/ikon/) hämtas i bakgrunden så att de finns utan täckning; sökvägarna läses ur filerna som pekar på dem. Inte i waitUntil, så att appen inte väntar
  caches.open(CACHE).then(async c=>{let t='';for(const src of ['data/bilder.js','data/hogtidsbilder.js','js/hogtider/hogtider.js'])try{t+=await (await fetch(src)).text();}catch(e){}
    for(const f of new Set(t.match(/bilder\/(?:ratter|hogtid\/ikon)\/[a-z0-9-]+\.jpg/g)||[]))if(!await c.match(f))await c.add(f).catch(()=>{});}).catch(()=>{});
})());});
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;
  const own=new URL(req.url).origin===self.location.origin;
  if(!own&&!EXTERN.test(req.url))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=await c.match(req.mode==='navigate'?'index.html':req,{ignoreSearch:own});
    if(!own&&hit)return hit;
    const net=fetch(req).then(r=>{if(r.ok||r.type==='opaque')c.put(req.mode==='navigate'?'index.html':req,r.clone());return r;});
    if(!hit)return net;
    // dåligt nät: vänta högst tre sekunder
    return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),3000))]);
  })());
});
