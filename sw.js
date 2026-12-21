// Offline cache. Raise VERSION after every update so phones fetch the new files.
const VERSION='v9';
const CORE=['./','index.html','app.js','texts.js','config.js','manifest.webmanifest','icons/icon-192.png','audio/voices.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.includes('/audio/')&&u.pathname.endsWith('.mp3')){
    // voice files rarely change: take from cache first
    e.respondWith(caches.open(VERSION).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone());return n}))));
    return;
  }
  // everything else: try the network, fall back to cache when offline
  e.respondWith(fetch(e.request).then(n=>{const cp=n.clone();caches.open(VERSION).then(c=>c.put(e.request,cp));return n}).catch(()=>caches.match(e.request)));
});
