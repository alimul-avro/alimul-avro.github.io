// Keeps the portfolio working without internet. It leaves the web tools alone.
const CACHE = "home-{{VERSION}}";
const FILES = {{FILES}};
const mine = p => p === "/" || /^\/(home|projects|cv)\//.test(p) || p === "/manifest.webmanifest";
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("home-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !mine(u.pathname)) return;
  const page = e.request.mode === "navigate", key = page ? u.pathname : u.pathname + u.search;
  const save = r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); } return r; };
  // Pages: newest first. Pictures, fonts and versioned files: saved copy first.
  const fixed = !page && (u.search || /\.(webp|png|woff2|svg)$/.test(u.pathname));
  e.respondWith(fixed ? caches.match(key).then(r => r || fetch(e.request).then(save))
    : fetch(e.request).then(save).catch(() => caches.match(key).then(r => r || (page ? caches.match("/projects/") : Response.error()))));
});
