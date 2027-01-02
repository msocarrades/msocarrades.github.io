const V='focus-5b6ee2c421',F=['./','manifest.webmanifest','180.png','192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
/* solo borra lo suyo: en este dominio viven otras webs */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('focus-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const k=u.origin+u.pathname;
 e.respondWith(caches.open(V).then(c=>c.match(k).then(r=>r||fetch(e.request).then(n=>{if(n.ok)e.waitUntil(c.put(k,n.clone()));return n}))))});
