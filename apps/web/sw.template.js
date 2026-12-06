// Service worker (Z13): keeps the app itself on the phone so it opens in airplane mode. The bank and the worked
// solutions are saved separately by the app (src/modules/paper/store.ts); this file never touches /api/*.
// Built by vite.config.ts, which fills in the list of built files and a version made from them.
const VERSION = '__VERSION__';
const SHELL = `wz-shell-${VERSION}`;
const PRECACHE = __PRECACHE__;
// Pages the Worker renders itself (public question pages, sitemap): always from the network.
const SERVER_PAGES = [/^\/api\//, /^\/papers(\/|$)/, /^\/solution\//, /^\/sitemap\.xml$/, /^\/robots\.txt$/, /^\/concepts\//];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('wz-shell-') && k !== SHELL).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || SERVER_PAGES.some((r) => r.test(url.pathname))) return;
  if (req.mode === 'navigate') {
    // The app is one page: online, the fresh page; offline, the saved one, whatever the address.
    event.respondWith(fetch(req).catch(() => caches.match('/', { cacheName: SHELL }).then((r) => r || Response.error())));
    return;
  }
  // Built files have a hash in their name and never change: the saved copy first.
  event.respondWith(caches.match(req, { cacheName: SHELL }).then((hit) => hit || fetch(req)));
});
