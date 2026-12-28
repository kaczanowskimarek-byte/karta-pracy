"use strict";
const C="karta-pracy-a86d6c146b",D="karta-odczyt-a2baeec2d0",F=["./","manifest.webmanifest","ikona-180.png","ikona-192.png","ikona-512.png"],O=["odczyt.js", "deu.traineddata", "tesseract-core-simd-lstm.js", "tesseract-core-simd-lstm.wasm", "tesseract-core-lstm.js", "tesseract-core-lstm.wasm"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("karta-")&&x!==C&&x!==D).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* pliki do czytania zdjęć pobiera w tle, tylko brakujące; brak internetu niczego nie psuje */
const take=async u=>{const c=await caches.open(D);let r=await c.match(u);if(r)return r;r=await fetch(new Request(u,{cache:"no-cache"}));if(r.ok)await c.put(u,r.clone());return r};
self.addEventListener("message",e=>{const k=e.data;if(k!=="tesseract-core-simd-lstm"&&k!=="tesseract-core-lstm")return;e.waitUntil((async()=>{for(const u of["odczyt.js","deu.traineddata",k+".js",k+".wasm"])try{await take(u)}catch(x){}})())});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(u.origin!==location.origin){e.respondWith(Response.error());return}if(e.request.method!=="GET")return;
 const n=u.pathname.split("/").pop();
 if(O.includes(n)){e.respondWith(take(n).then(async r=>{if(n!=="odczyt.js"||!r.ok)return r;const h=new Headers(r.headers);h.set("Content-Security-Policy","default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'");return new Response(await r.blob(),{headers:h})}));return}
 e.respondWith(caches.open(C).then(c=>c.match(e.request.mode==="navigate"?"./":e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
