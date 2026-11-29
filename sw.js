const CACHE_NAME = "algoritma-katili-v2";
const ASSETS = [
  "./",
  "./index.html",
  "./editor.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./js/engine.js",
  "./js/ai.js",
  "./js/main.js",
  "./js/editor.js",
  "./js/features.js",
  "./js/storage.js",
  "./js/stats.js",
  "./js/export.js",
  "./js/i18n.js",
  "./data/cases.json",
  "./data/case1.json",
  "./data/case2.json",
  "./data/case3.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).then((resp) => {
      const copy = resp.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
      return resp;
    }).catch(() => cached))
  );
});
