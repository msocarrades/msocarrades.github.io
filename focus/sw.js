const V='focus-47711d0e8c',F=['./','manifest.webmanifest','180.png','192.png'],A='focus-s-fe865e47',T='focus-t-ae80e25a',M=["s/agua.mp3","s/bosque.mp3","s/campana.mp3","s/fuego.mp3","s/lluvia.mp3","s/mar.mp3","s/viento.mp3"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
/* los sonidos van en su propia caché: se bajan una vez y no con cada versión */
const text=()=>caches.open(T).then(c=>c.match('s/l.txt').then(r=>r||c.add(new Request('s/l.txt',{cache:'reload'})).catch(()=>{})));
const songs=()=>caches.open(A).then(c=>Promise.all(M.map(u=>c.match(u).then(r=>r||c.add(new Request(u,{cache:'reload'})).catch(()=>{})))));
/* solo borra lo suyo: en este dominio viven otras webs */
let K=[];
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>{K=k.filter(x=>/^focus-[0-9a-f]{10}$/.test(x)&&x!==V);return Promise.all(k.filter(x=>x.startsWith('focus-')&&x!==V&&x!==A&&x!==T&&x!=='focus-u').map(x=>caches.delete(x)))}).then(()=>clients.claim()).then(async()=>{const old=!await caches.has('focus-u');await caches.open('focus-u');for(const c of await clients.matchAll({type:'window'})){c.postMessage({v:'47711d0e8c'});/* las versiones de antes no saben recargarse: una sola vez, se hace desde aquí */if(old&&K.length)c.navigate(c.url).catch(()=>{})}})));
self.addEventListener('message',e=>{if(e.data==='s')e.waitUntil(text().then(songs))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const k=u.origin+u.pathname;
 /* la página, primero de la red; si tarda o no hay conexión, la guardada */
 if(e.request.mode==='navigate'&&k===new URL('./',location).href){const net=fetch(k,{cache:'no-store'}).then(async n=>{if(!n.ok)throw 0;await(await caches.open(V)).put(k,n.clone());return n});e.waitUntil(net.catch(()=>{}));return e.respondWith((async()=>{const old=await(await caches.open(V)).match(k);return old?Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),2500))]):net})())}
 e.respondWith(caches.open(k.endsWith('.mp3')?A:k.endsWith('/s/l.txt')?T:V).then(c=>c.match(k).then(r=>r||fetch(e.request).then(n=>{if(n.ok)e.waitUntil(c.put(k,n.clone()));return n}))))});
