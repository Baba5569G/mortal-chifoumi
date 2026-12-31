// Garde le jeu dans l'appareil. Avec du réseau : toujours la dernière version. Sans réseau, ou s'il met plus de 4 s : la copie gardée.
const CACHE="mortal-chifoumi-1",PAGE=self.registration.scope,FICHIERS=[PAGE,"manifest.webmanifest","icone-180.png","icone-192.png","icone-512.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FICHIERS.map(f=>new Request(f,{cache:"reload"})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(L=>Promise.all(L.filter(k=>k.startsWith("mortal-chifoumi-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET"||!q.url.startsWith(PAGE)||q.mode!=="navigate"&&/^(no-store|reload)$/.test(q.cache))return; // « Nouvelle version » (MAJ) lit le réseau directement

 const page=q.mode==="navigate",cle=page?PAGE:q;
 const neuf=fetch(page?PAGE:q,{cache:"no-cache"}).then(async r=>{if(r.ok&&!r.redirected){const c=await caches.open(CACHE);await c.put(cle,r.clone())}return r});
 e.waitUntil(neuf.catch(()=>{}));
 e.respondWith((async()=>{const garde=await caches.match(cle);if(!garde)return neuf;
  const attente=new Promise(ok=>setTimeout(ok,page?4000:0));
  try{const r=await Promise.race([neuf,attente]);return r&&r.ok?r:garde}catch(x){return garde}})())});
