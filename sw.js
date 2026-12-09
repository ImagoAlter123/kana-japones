// Guarda o site no aparelho para funcionar sem internet. Mude a versão a cada atualização.
const CACHE='kana-v9';
const FILES=['./','index.html','style.css?v=9','kanji-levels-v3.js','kanji-readings.js?v=9','vocab.js?v=9','app-v8.js?v=9','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// Busca primeiro na internet (para pegar atualizações) e usa a cópia guardada se estiver offline.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:false}).then(m=>m||caches.match('index.html'))));});
