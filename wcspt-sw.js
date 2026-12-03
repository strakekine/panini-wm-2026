/* Service Worker nur für wcspt.html: Seite offline verfügbar (Kongress-WLAN ist oft schlecht).
   Erst das Netz, bei Fehler der letzte gespeicherte Stand. Kein Eingriff in andere Apps. */
const C = "wcspt-v1";
self.addEventListener("install", e => { self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(C).then(k => k.put(r, c)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }))
  );
});
