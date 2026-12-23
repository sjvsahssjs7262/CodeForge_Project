/* CODEFORGE service worker: offline support without serving stale app code. */
const VERSION='codeforge-v1';
const STATIC=VERSION+'-static';
const PAGES=VERSION+'-pages';
const BASE=new URL('./',self.location).pathname;
const PRECACHE=['offline.html','icon.svg','icon-192.png'].map(p=>BASE+p);
const MAX_STATIC=200;
const MAX_PAGES=30;

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(PAGES).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(k=>k.startsWith('codeforge-')&&!k.startsWith(VERSION)).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

async function trim(name,max){
  const cache=await caches.open(name);
  const keys=await cache.keys();
  for(let i=0;i<keys.length-max;i++)await cache.delete(keys[i]);
}

self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||req.headers.has('range'))return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return;               // ads, StackBlitz, fonts: never touched
  if(url.searchParams.has('_rsc')||req.headers.get('rsc'))return; // Next.js RSC requests go to the network

  // Hashed build assets never change, so cache-first is safe.
  if(url.pathname.startsWith(BASE+'_next/static/')){
    event.respondWith(caches.open(STATIC).then(async cache=>{
      const hit=await cache.match(req);
      if(hit)return hit;
      const res=await fetch(req);
      if(res.ok){cache.put(req,res.clone());trim(STATIC,MAX_STATIC);}
      return res;
    }));
    return;
  }

  // Pages: network first (always fresh when online); cached copy or offline page only when the network fails.
  if(req.mode==='navigate'){
    event.respondWith((async()=>{
      try{
        const res=await fetch(req);
        if(res.ok&&res.type==='basic'){
          const cache=await caches.open(PAGES);
          await cache.put(req,res.clone());
          trim(PAGES,MAX_PAGES);
        }
        return res;
      }catch(_e){
        const cache=await caches.open(PAGES);
        return (await cache.match(req))||(await cache.match(BASE+'offline.html'));
      }
    })());
  }
});
