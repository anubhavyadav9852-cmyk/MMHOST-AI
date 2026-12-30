const CACHE = "mmhost-ai-v3";
const FILES = ["./","index.html","style.css","kb.js","app.js","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
// network first (to get updates), cache when offline
self.addEventListener("fetch", e => {
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
