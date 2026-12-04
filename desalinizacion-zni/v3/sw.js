/* Retire only the legacy V3 service worker; keep other versions untouched. */
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith("aquaseven-v3-cache-")).map(k=>caches.delete(k)));
 await self.clients.claim();
 await self.registration.unregister();
 for(const client of await self.clients.matchAll({type:"window"})){
  const url=new URL(client.url);
  if(url.href.startsWith(self.registration.scope)){
   const target=new URL("../v4/",self.registration.scope);
   target.search=url.search;target.hash=url.hash;
   await client.navigate(target.href);
  }
 }
})()));
