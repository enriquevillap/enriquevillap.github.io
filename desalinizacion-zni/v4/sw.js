const VERSION="aquaseven-v4-cache-20261206-UNAD";
const ASSETS=["./","./index.html","./style.css","./app.js","./model.js","./reports.js","./monitoring.js","./monitoring.css","./components.js","./plant3d.js","./experience.js","./experience.css","./home-guide.js","./home-guide.css","./icon.svg","./assets/panorama-01.webp","./assets/panorama-02.webp","./assets/panorama-03.webp","./assets/panorama-04.webp","./assets/panorama-05.webp","./assets/panorama-06.webp","./assets/panorama-07.webp","./assets/planta-general.webp","./assets/planta-aerea.webp","./assets/iot-mapa.webp","./assets/iot-realista.webp","./manifest.webmanifest"];
self.addEventListener("install",event=>event.waitUntil(caches.open(VERSION).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("aquaseven-v4-cache-")&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
const req=event.request, url=new URL(req.url);
if(req.method!=="GET")return;
const origin=self.location.origin;
if(url.origin!==origin&&!url.hostname.endsWith("esm.sh"))return;
if(req.mode==="navigate"){
event.respondWith(fetch(req).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(VERSION).then(c=>c.put(req,copy)))}return response}).catch(async()=>await caches.match(req)||await caches.match("./index.html")));
return;}
event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(response=>{if(response.ok||response.type==="opaque"){const copy=response.clone();event.waitUntil(caches.open(VERSION).then(c=>c.put(req,copy)))}return response})));
});