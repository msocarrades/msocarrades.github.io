const V='focus-fba9775bf6',F=['./','manifest.webmanifest','180.png','192.png'],A='focus-s-fe865e47',T='focus-t-ae80e25a',M=["s/agua.mp3","s/bosque.mp3","s/campana.mp3","s/fuego.mp3","s/lluvia.mp3","s/mar.mp3","s/viento.mp3"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
/* los sonidos van en su propia caché: se bajan una vez y no con cada versión */
const text=()=>caches.open(T).then(c=>c.match('s/l.txt').then(r=>r||c.add(new Request('s/l.txt',{cache:'reload'})).catch(()=>{})));
const songs=()=>caches.open(A).then(c=>Promise.all(M.map(u=>c.match(u).then(r=>r||c.add(new Request(u,{cache:'reload'})).catch(()=>{})))));
/* solo borra lo suyo: en este dominio viven otras webs */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('focus-')&&x!==V&&x!==A&&x!==T).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('message',e=>{if(e.data==='s')e.waitUntil(text().then(songs))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const k=u.origin+u.pathname;
 e.respondWith(caches.open(k.endsWith('.mp3')?A:k.endsWith('/s/l.txt')?T:V).then(c=>c.match(k).then(r=>r||fetch(e.request).then(n=>{if(n.ok)e.waitUntil(c.put(k,n.clone()));return n}))))});
