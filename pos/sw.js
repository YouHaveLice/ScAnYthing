const CACHE="scanything-pos-shell-v3";
const FILES=["./","./index.html","./style.css","./app.js","./manifest.webmanifest"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)));});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("scanything-pos-shell-")&&key!==CACHE).map(key=>caches.delete(key)))));});
self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET"||new URL(request.url).origin!==self.location.origin)return;
 event.respondWith(caches.open(CACHE).then(async cache=>{
  const cached=await cache.match(request);
  if(cached)return cached;
  try{return await fetch(request);}catch(error){if(request.mode==="navigate")return await cache.match("./index.html");throw error;}
 }));
});
