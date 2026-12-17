// Offline support: network-first for navigations (so deploys land on next
// online visit), cache-first for the hashed static assets, and a cached app
// shell as the offline fallback. The whole app is client-side, so once the
// shell + bundle are cached the tool works with zero connectivity.
//
// The first visit's own files load before this worker controls the page, so
// the fetch handler never sees them: the page sends their URLs (and the fonts')
// in a 'cache' message once the worker is ready (see +html.tsx). Without that,
// a single visit cached only '/', and the app worked offline only after a
// second online load.
const CACHE = 'coptic-translit-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.add('/')));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Same-origin files only, never the worker itself, and a bounded list.
const STATIC = '/_expo/static/';

function sameOrigin(u) {
  try {
    const url = new URL(u, location.origin);
    return url.origin === location.origin && url.pathname !== '/sw.js' ? url.href : null;
  } catch {
    return null; // one malformed entry must not drop the rest
  }
}

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'cache' || !Array.isArray(data.urls)) return;
  const urls = data.urls
    .filter((u) => typeof u === 'string')
    .map(sameOrigin)
    .filter(Boolean)
    .slice(0, 100);
  // A page load lists the release's own entry bundle; once the new files are in,
  // the hashed bundles of earlier releases are dropped, so the cache doesn't grow
  // by a bundle at every deploy (iOS keeps a tight storage budget).
  const isRelease = urls.some((u) => new URL(u).pathname.startsWith(STATIC + 'js/web/entry-'));
  event.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.all(
        urls.map((u) =>
          c.match(u).then(
            (hit) =>
              hit ||
              fetch(u)
                .then((res) => (res.ok ? c.put(u, res) : undefined))
                .catch(() => undefined)
          )
        )
      ).then(() =>
        isRelease
          ? c.keys().then((keys) =>
              Promise.all(
                keys
                  .filter((r) => {
                    const p = new URL(r.url).pathname;
                    // keep this release's files, and lazy chunks (index-*) loaded on demand
                    return p.startsWith(STATIC + 'js/web/entry-') || p.startsWith(STATIC + 'js/web/__common-')
                      ? !urls.includes(r.url)
                      : false;
                  })
                  .map((r) => c.delete(r))
              )
            )
          : undefined
      )
    )
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          // Only real pages: a 404 (an address with no page) isn't kept as one.
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        // Offline: this route if we have it, else the app shell (the router
        // re-renders the right tab from location.pathname).
        .catch(() => caches.match(req).then((hit) => hit ?? caches.match('/')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ??
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
    )
  );
});
