// Garde le jeu dans l'appareil. Avec du réseau : toujours la dernière version. Sans réseau, ou s'il met plus de 4 s : la copie gardée.
// Le jeu est en morceaux nommés d'après leur contenu (decoupe.py). Une page n'est gardée qu'une fois TOUS ses morceaux arrivés : jamais de code neuf sans ses images.
const CACHE="mortal-chifoumi-1",PAGE=self.registration.scope,FIXES=["manifest.webmanifest","icone-180.png","icone-192.png","icone-512.png"],MORCEAU=/\/[a-z0-9_]+-[0-9a-f]{10}\.js$/,url=f=>new URL(f,PAGE).href;
const debut=t=>[...t.matchAll(/<script src="([a-z0-9_]+-[0-9a-f]{10}\.js)"/g)].map(m=>url(m[1])),boss=t=>[...t.matchAll(/"\w+":\["(perso_\w+-[0-9a-f]{10}\.js)",(\d+)\]/g)].map(m=>[url(m[1]),+m[2]]),famille=u=>u.replace(/-[0-9a-f]{10}\.js$/,"");
async function prends(c,u){if(await c.match(u))return;const r=await fetch(u);if(!r.ok)throw Error("morceau "+u);await c.put(u,r)}
let apres=Promise.resolve();
async function page(){const r=await fetch(PAGE,{cache:"no-cache"});if(!r.ok||r.redirected)return r;const c=await caches.open(CACHE),t=await r.clone().text(),v=await c.match(PAGE),vt=v?await v.text():"";
 await Promise.all(debut(t).map(u=>prends(c,u)));await c.put(PAGE,r.clone());apres=suite(c,t,vt).catch(()=>{});return r}
// Sans faire attendre le joueur : les boss déjà arrivés, celui du mois prochain et ceux qu'il avait déjà. Puis le ménage.
async function suite(c,t,vt){const eus=new Set((await c.keys()).map(k=>famille(k.url))),B=boss(t),d=new Date;
 for(const[u,m]of B)if(d>=new Date(2027,m-2,1)||eus.has(famille(u)))await prends(c,u);
 const ok=new Set([...debut(t+vt),...boss(t+vt).map(b=>b[0])]);for(const k of await c.keys())if(MORCEAU.test(k.url)&&!ok.has(k.url))await c.delete(k)}
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil((async()=>{await(await caches.open(CACHE)).addAll(FIXES);await page();await apres})())});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(L=>Promise.all(L.filter(k=>k.startsWith("mortal-chifoumi-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET"||!q.url.startsWith(PAGE)||q.mode!=="navigate"&&/^(no-store|reload)$/.test(q.cache))return; // « Nouvelle version » (MAJ) lit le réseau directement
 if(MORCEAU.test(q.url))return e.respondWith((async()=>{const c=await caches.open(CACHE),g=await c.match(q.url);if(g)return g;const r=await fetch(q);if(r.ok)await c.put(q.url,r.clone());return r})());
 const nav=q.mode==="navigate",cle=nav?PAGE:q;
 const neuf=nav?page():fetch(q,{cache:"no-cache"}).then(async r=>{if(r.ok&&!r.redirected)await(await caches.open(CACHE)).put(cle,r.clone());return r});
 e.waitUntil(neuf.then(()=>nav&&apres).catch(()=>{}));
 e.respondWith((async()=>{const garde=await caches.match(cle);if(!garde)return neuf.catch(()=>fetch(q));
  const attente=new Promise(ok=>setTimeout(ok,nav?4000:0));
  try{const r=await Promise.race([neuf,attente]);return r&&r.ok?r:garde}catch(x){return garde}})())});
