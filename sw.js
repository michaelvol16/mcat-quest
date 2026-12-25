/* MCAT Quest service worker.
   Network first: when online you always get the newest files; offline it falls back to the saved copy. */
const V = "mcatquest-v14";
const FILES = ["./", "index.html", "styles.css", "app.js", "q-sci.js", "q-cars.js", "q-extra.js", "q-bio1.js", "q-chem1.js", "q-psy1.js", "q-cars2.js", "q-bio2.js", "q-psy2.js", "q-cars3.js","q-bio3.js","q-chem2.js","q-psy3.js","q-extra2.js","q-chem3.js","q-cars4.js","q-bio4.js","q-psy4.js","q-cars5.js","q-chem4.js","q-bio5.js","q-psy5.js","q-cars6.js","q-chem5.js","q-chem6.js","q-psy6.js","q-psy7.js","q-psy8.js","q-bio6.js","q-bio7.js", "gen.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting())); });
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
      return (await cache.match(e.request, {ignoreSearch: true})) || (await cache.match("index.html"));
    }
  })());
});
