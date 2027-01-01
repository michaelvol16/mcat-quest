/* MCAT Quest service worker.
   Network first: when online you always get the newest files; offline it falls back to the saved copy. */
const V = "mcatquest-v30";
const FILES = ["./", "index.html", "styles.css", "app.js", "q-sci.js", "q-cars.js", "q-extra.js", "q-bio1.js", "q-chem1.js", "q-psy1.js", "q-cars2.js", "q-bio2.js", "q-psy2.js", "q-cars3.js","q-bio3.js","q-chem2.js","q-psy3.js","q-extra2.js","q-chem3.js","q-cars4.js","q-bio4.js","q-psy4.js","q-cars5.js","q-chem4.js","q-bio5.js","q-psy5.js","q-cars6.js","q-chem5.js","q-chem6.js","q-psy6.js","q-psy7.js","q-psy8.js","q-bio6.js","q-bio7.js", "diagrams.js","dg-map.js","ex-bio.js","ex-chem.js","ex-psy.js","explain.js","courses-core.js","crs-phys1.js","crs-phys2.js","crs-chem1.js","crs-chem2.js","crs-bio1.js","crs-bio2.js","crs-bio3.js","crs-bio4.js","crs-bio5.js","crs-psy1.js","crs-psy2.js","crs-psy3.js","crs-cars.js","sci-pass.js","gen.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil((async () => {
  const c = await caches.open(V);
  // Save each file on its own, so one missing file can't stop the rest from being saved for offline use.
  await Promise.allSettled(FILES.map(async f => { const r = await fetch(new Request(f, {cache: "reload"})); if (r.ok) await c.put(f, r); }));
  await self.skipWaiting();
})()); });
self.addEventListener("message", e => {
  if (e.data !== "offline-check") return;
  e.waitUntil((async () => {
    const c = await caches.open(V); let have = 0; const missing = [];
    for (const f of FILES) { if (await c.match(f)) have++; else missing.push(f); }
    e.source && e.source.postMessage({type: "offline-status", have, total: FILES.length, missing});
  })());
});
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(V);
    try {
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000);
      const res = await fetch(e.request, {cache: "no-cache", signal: ctl.signal}); clearTimeout(t);
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    } catch (_) {
      const hit = await cache.match(e.request, {ignoreSearch: true});
      if (hit) return hit;
      if (e.request.mode === "navigate") return (await cache.match("index.html")) || (await cache.match("./"));
      return new Response("", {status: 504, statusText: "Offline"});
    }
  })());
});
