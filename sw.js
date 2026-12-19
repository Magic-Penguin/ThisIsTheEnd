// DUFF service worker: opens instantly and works offline. Bump VERSION when you want everyone to refresh the saved files.
const VERSION='duff-v16';
const FILES=['./','./index.html','./privacy.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./src/main.js','./src/ui.js','./src/state.js','./src/data.js','./src/engine.js','./src/coach.js','./src/cloud.js','./src/views.js','./src/html.js','./src/device.js','./src/settings.js','./src/friends.js','./src/streak.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  // only handle this site's own files; sign-in and saved data always go straight to the network
  if(r.method!=='GET'||u.origin!==location.origin)return;
  // network first, so updates arrive as soon as you're online; saved copy is the offline fallback
  e.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();caches.open(VERSION).then(c=>c.put(r,copy))}return res})
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
