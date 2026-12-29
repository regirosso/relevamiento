const CACHE = "relevamiento-v1";
const BASE = ["./", "config.js"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const key = e.request.mode === "navigate" ? new URL("./", self.registration.scope).href : e.request;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const red = fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    red.catch(() => {});
    const lento = new Promise((_, no) => setTimeout(() => no(new Error("lento")), 4000));
    try { return await Promise.race([red, lento]); }
    catch (_) { return (await c.match(key, { ignoreSearch: true })) || red; }
  })());
});
