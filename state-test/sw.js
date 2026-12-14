/* Offline support for the State Test Practice page (Learning Adventure).
 *
 * Once this page has been opened with internet, every file the tests need is
 * kept on the device, so the math exam and the SAS reading and writing tests
 * work with no connection (for example on a tablet on vacation).
 *
 * VERSION is a hash of the files below. After changing any of them, run
 *   node tools/offline/stamp-sw.cjs
 * so devices download the new copies the next time they are online.
 * `node tools/offline/stamp-sw.cjs --check` fails if VERSION is out of date.
 */
const VERSION = 'v-03a9458ac4';
const CACHE = 'stp-offline-' + VERSION;
const FILES = [
  'index.html',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'g3-math-items.js',
  'g3-ela-reading-lit.js',
  'g3-ela-reading-info.js',
  'g3-ela-reading-edit.js',
  'g3-ela-reading-items.js',
  'g3-ela-writing-topics.js',
  'g3-ela-writing-items.js',
  'g34-math-bank.js',
  'g34-math-exam.js'
];
const BASE = new URL('./', self.location).href;
const urlOf = (f) => new URL(f, BASE).href;

// Download everything fresh. If any file fails (no internet, hotel login page,
// …) the install fails and the copies already on the device stay in use.
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const got = await Promise.all(FILES.map(async (f) => {
      const res = await fetch(urlOf(f), { cache: 'reload' });
      if (!res.ok || res.redirected || res.type !== 'basic') throw new Error('Could not download ' + f);
      return [f, res];
    }));
    await Promise.all(got.map(([f, res]) => cache.put(urlOf(f), res)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('stp-offline-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Saved copy first (fast, and works offline); the internet only for anything else.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(BASE)) return; // Firebase etc. go straight to the network
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let path = url.pathname.slice(new URL(BASE).pathname.length);
    if (path === '') path = 'index.html';
    const hit = await cache.match(urlOf(path), { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(req); } catch (e) {
      if (req.mode === 'navigate') { const page = await cache.match(urlOf('index.html')); if (page) return page; }
      throw e;
    }
  })());
});

// The page asks whether every file is saved, to show "Ready to use without internet".
self.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'offline-status') return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const missing = [];
    for (const f of FILES) if (!(await cache.match(urlOf(f)))) missing.push(f);
    const port = event.ports && event.ports[0];
    const msg = { type: 'offline-status', version: VERSION, ready: missing.length === 0, missing };
    if (port) port.postMessage(msg); else if (event.source) event.source.postMessage(msg);
  })());
});
