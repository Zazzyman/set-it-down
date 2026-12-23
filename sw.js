/* Lets the app open without internet. The newest page always wins when there is a connection. */
const NAME = "set-it-down-1";
const CORE = ["./", "icon.png", "icon-192.png", "manifest.webmanifest"];
self.addEventListener("install", e => { e.waitUntil(caches.open(NAME).then(c => c.addAll(CORE.map(u => new Request(u, {cache:"no-cache"})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith("set-it-down-") && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const keep = (key, r) => { const copy = r.clone(); caches.open(NAME).then(c => c.put(key, copy)).catch(() => {}); return r; };
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url); if (q.method !== "GET") return;
  if (q.mode === "navigate" && u.href.startsWith(self.registration.scope)){
    const fresh = fetch(u.href, {cache:"no-cache"}).then(r => r.ok ? keep("./", r) : r);
    const saved = caches.match("./");
    const slow = new Promise(ok => setTimeout(ok, 3500)).then(() => saved).then(r => r || fresh);
    e.respondWith(Promise.race([fresh, slow]).catch(() => saved.then(r => r || Response.error())));
  } else if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com"){
    e.respondWith(caches.match(q).then(r => r || fetch(q).then(n => n.ok || n.type === "opaque" ? keep(q, n) : n)));
  } else if (u.href.startsWith(self.registration.scope)){
    e.respondWith(caches.match(q).then(r => { const n = fetch(q).then(x => x.ok ? keep(q, x) : x); if (r){ n.catch(() => {}); return r; } return n; }));
  }
});
