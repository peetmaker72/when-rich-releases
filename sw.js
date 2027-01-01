// When rich web app (iPhone Home Screen): offline cache.
// tool/web/build_web.sh replaces 1.63.0-401 with the build id, so each new
// release gets a new cache and the old one is dropped.
const CACHE = 'when-rich-1.63.0-401';
const CORE = [
  './',
  'index.html',
  'flutter_bootstrap.js',
  'manifest.json',
  'favicon.png',
  'icons/Icon-192.png',
  'icons/apple-touch-icon.png',
  'sqflite_sw.js',
  'sqlite3.wasm',
  'slip_ocr.js',
  'assets/AssetManifest.bin.json',
  'assets/FontManifest.json',
];
// The app itself comes as WebAssembly or JavaScript (flutter_bootstrap.js
// picks). Only the one this browser is expected to use is fetched ahead; if
// the page picks the other one, it is cached as it loads.
const usesWasm = /\b(Chrome|Edg)\//.test(navigator.userAgent) && (() => {
  try {
    return WebAssembly.validate(new Uint8Array(
      [0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 95, 1, 120, 0]));
  } catch (e) {
    return false;
  }
})();
CORE.push(...(usesWasm
  ? ['main.dart.mjs', 'main.dart.wasm', 'canvaskit/skwasm.js',
     'canvaskit/skwasm.wasm']
  : ['main.dart.js', 'canvaskit/canvaskit.js', 'canvaskit/canvaskit.wasm']));

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // One file missing must not block the rest.
    // cache: 'reload' skips the browser's HTTP cache (GitHub Pages
    // keeps files 10 min), so a new release never caches old files.
    await Promise.all(CORE.map((u) =>
      cache.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k.startsWith('when-rich-') && k !== CACHE) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

// The page sends what it loaded before this worker took over (first
// launch), so those files are offline too from the next launch.
self.addEventListener('message', (event) => {
  const urls = event.data && event.data.cache;
  if (!Array.isArray(urls)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const u of urls) {
      try {
        if (new URL(u).origin !== self.location.origin) continue;
        if (await cache.match(u, { ignoreSearch: true })) continue;
        const res = await fetch(u, { cache: 'no-cache' });
        if (res.ok && res.type === 'basic') await cache.put(u, res);
      } catch (e) {}
    }
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // APIs go to the network
  if (url.pathname.endsWith('/notice.json')) return; // always fresh
  const isPage = req.mode === 'navigate';
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (isPage) {
      const isApp = url.pathname === new URL('./', self.location).pathname ||
        url.pathname.endsWith('/index.html');
      // The app itself: the copy that belongs to this build, at once (it
      // used to wait for the network first, so a weak signal held the app
      // on its opening page). It always matches the cached code. A new
      // release still arrives: index.html checks for one on every open and
      // reloads when this worker's successor takes over.
      if (isApp) {
        const page = (await cache.match('index.html')) || (await cache.match('./'));
        if (page) return page;
      }
      // Other pages (install.html, privacy.html): the network, else a copy.
      try {
        const res = await fetch(req);
        if (res.ok) cache.put(isApp ? 'index.html' : url.pathname, res.clone());
        return res;
      } catch (e) {
        return (await cache.match(isApp ? 'index.html' : url.pathname)) ||
          (await cache.match('index.html')) || Response.error();
      }
    }
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    // no-cache: ask the server (304 when unchanged), never a file the
    // browser kept from an older release.
    const res = await fetch(req, { cache: 'no-cache' });
    if (res.ok && res.type === 'basic') cache.put(req, res.clone());
    return res;
  })());
});
