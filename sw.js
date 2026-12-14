/* Marosim service worker: ilova qobig'ini keshlaydi (offline ochilish). /api so'rovlariga tegmaydi. */
const V='marosim-shell-v1';
self.addEventListener('install',e=>{ e.waitUntil(caches.open(V).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon.svg']).catch(()=>{})).then(()=>self.skipWaiting())) });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())) });
self.addEventListener('fetch',e=>{ const r=e.request, u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/')) return;
  // stale-while-revalidate: tezkor + yangilanib turadi
  e.respondWith(caches.open(V).then(async c=>{ const hit=await c.match(r,{ignoreSearch:r.mode==='navigate'});
    const net=fetch(r).then(res=>{ if(res&&res.ok) c.put(r,res.clone()); return res }).catch(()=>hit||(r.mode==='navigate'?c.match('index.html'):undefined));
    return hit||net })) });
