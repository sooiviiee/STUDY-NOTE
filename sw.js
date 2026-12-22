/* archiviiee offline cache. The page is fetched from the network first so updates show at once;
   when there is no connection the last saved copy opens instead. Supabase and Google calls are not cached. */
const C="archiviiee-v4";
const CORE=["./","./index.html","./apple-touch-icon.png","./icon-192.png","./icon-512.png","./manifest.webmanifest"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE).catch(()=>{})).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(r,res)=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res};
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  if(u.origin===self.location.origin){
    e.respondWith(Promise.race([fetch(r).then(res=>put(r,res)),new Promise((_,rej)=>setTimeout(()=>rej(new Error("slow")),4000))])
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("./index.html")).then(m=>m||fetch(r))));
    return}
  if(["fonts.googleapis.com","fonts.gstatic.com","books.google.com","books.googleusercontent.com","image.tmdb.org","upload.wikimedia.org","search1.kakaocdn.net","covers.openlibrary.org"].includes(u.host)){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>put(r,res))))}
});
