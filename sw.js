/* Offline support for the Learning Adventure main page.
 *
 * Once the main page has been opened with internet, this keeps the page and every
 * stored question bank (grades 3, 4 and 5, all six subjects) on the device, so a
 * tablet can practice with no connection. Results made offline are saved on the
 * device and sent once it is back on wifi.
 *
 * This worker only answers for the files listed below. Everything else (the
 * State Test page, Highway Rush, the classic page, Firebase) goes to the network
 * or to that page's own offline worker, unchanged.
 *
 * VERSION is a hash of the files below. After changing any of them, run
 *   node tools/learn-banks/stamp-sw.cjs     (build.cjs runs it for you)
 * `--check` fails if VERSION is out of date.
 */
const VERSION = 'v-fd7e84ef12';
const CACHE = 'la-offline-' + VERSION;
const FILES = [
  'index.html',
  'manifest.webmanifest',
  'learn/app.js',
  'learn/app.css',
  'learn/icon-192.png',
  'learn/icon-512.png',
  'learn/banks/catalog.js',
  'learn/banks/math-g5.js',
  'learn/banks/science-g3.js',
  'learn/banks/science-g4.js',
  'learn/banks/science-g5.js',
  'learn/banks/english-g3.js',
  'learn/banks/english-g4.js',
  'learn/banks/english-g5.js',
  'learn/banks/history-g3.js',
  'learn/banks/history-g4.js',
  'learn/banks/history-g5.js',
  'learn/banks/geography-g3.js',
  'learn/banks/geography-g4.js',
  'learn/banks/geography-g5.js',
  'learn/banks/reading-g3.js',
  'learn/banks/reading-g4.js',
  'learn/banks/reading-g5.js',
  'state-test/g34-math-bank.js',
  'state-test/g34-math-exam.js'
];
const BASE = new URL('./', self.location).href;
const urlOf = (f) => new URL(f, BASE).href;
const OWN = new Set(FILES.map(urlOf));

// Download everything fresh. If any file fails (no internet, hotel login page, …)
// the install fails and the copies already on the device stay in use.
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
    await Promise.all(keys.filter((k) => k.startsWith('la-offline-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Saved copy first (fast, and works offline) — but only for this page's own files.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  url.search = ''; url.hash = '';
  let href = url.href;
  if (href === BASE) href = urlOf('index.html');
  if (!OWN.has(href)) return;          // not ours: browser default (network, or another page's worker)
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(href);
    if (hit) return hit;
    return fetch(req);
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
