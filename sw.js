// Samajh Kar Namaz — offline cache (PWA) v7.2: network-first taake purani CSS/HTML mix na ho
const CACHE='skn-v7.2';
const ASSETS=['.','index.html','css/styles.css?v=7.2','js/data.js?v=7.2','js/urdu.js?v=7.2','js/app.js?v=7.2','manifest.json','icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(res=>{
    const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return res;
  }).catch(()=>caches.match(e.request).then(hit=>hit||caches.match('index.html'))));
});
