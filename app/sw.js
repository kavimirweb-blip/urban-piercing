// network first, cached copy only when offline
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open("up1").then(k => k.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
