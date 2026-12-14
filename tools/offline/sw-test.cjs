// node tools/offline/sw-test.cjs   (no packages needed)
// Runs state-test/sw.js in a fake service-worker environment: a real-ish Cache API,
// a network that can be switched off, and checks install / offline fetch / updates.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const DIR = process.argv[2] || path.join(__dirname, '..', '..', 'state-test');
const ORIGIN = 'https://jonty123.github.io', BASE = ORIGIN + '/mathadventure/state-test/';
let online = true, portal = false, fetchLog = [];
class Res { constructor(body, o = {}) { this.body = body; this.ok = o.ok !== false; this.status = this.ok ? 200 : 404; this.redirected = !!o.redirected; this.type = o.type || 'basic'; this.url = o.url; } clone() { return this; } }
async function net(url) {
  url = typeof url === 'string' ? url : url.url; fetchLog.push(url);
  if (!online) throw new TypeError('Failed to fetch');
  if (portal) return new Res('<html>hotel login</html>', { redirected: true, url });
  if (!url.startsWith(BASE)) return new Res('remote', { type: 'cors', url });
  const f = path.join(DIR, decodeURIComponent(new URL(url).pathname.slice(new URL(BASE).pathname.length)) || 'index.html');
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return new Res('nf', { ok: false, url });
  return new Res(fs.readFileSync(f), { url });
}
const store = new Map(); // cacheName -> Map(url -> Res)
const caches = {
  async open(n) { if (!store.has(n)) store.set(n, new Map()); const m = store.get(n); return {
    async put(u, r) { m.set(typeof u === 'string' ? u : u.url, r); },
    async match(u, o = {}) { let k = typeof u === 'string' ? u : u.url; if (o.ignoreSearch) k = k.split('?')[0]; return m.get(k); } }; },
  async keys() { return [...store.keys()]; }, async delete(n) { return store.delete(n); }
};
function loadSW(src) {
  const L = {}; const self = { location: new URL(BASE + 'sw.js'), addEventListener: (t, f) => (L[t] = f), skipWaiting: async () => {}, clients: { claim: async () => {} } };
  vm.runInNewContext(src, { self, caches, fetch: net, URL, Promise, Error, console });
  const fire = async (t, extra) => { let p; const ev = Object.assign({ waitUntil: (x) => (p = x), respondWith: (x) => (p = x) }, extra); L[t](ev); return p; };
  return { fire };
}
const req = (u, mode = 'no-cors') => ({ method: 'GET', url: u, mode });
(async () => {
  const src = fs.readFileSync(path.join(DIR, 'sw.js'), 'utf8');
  const FILES = JSON.parse('[' + src.match(/const FILES = \[([\s\S]*?)\];/)[1].replace(/'/g, '"').replace(/,\s*$/, '') + ']');
  let sw = loadSW(src);
  // 1. install while online saves every file
  await sw.fire('install'); await sw.fire('activate');
  const name = [...store.keys()][0]; assert.equal(store.size, 1);
  assert.equal(store.get(name).size, FILES.length, 'every file cached');
  let bytes = 0; for (const r of store.get(name).values()) bytes += r.body.length;
  console.log(`✓ install cached ${FILES.length} files, ${(bytes / 1024).toFixed(0)} KB, cache ${name}`);
  // 2. offline: every page file comes from the cache, with no network call
  online = false; fetchLog = [];
  for (const f of FILES) { const r = await sw.fire('fetch', { request: req(BASE + f) }); assert.ok(r && r.ok, f); }
  const nav1 = await sw.fire('fetch', { request: req(BASE, 'navigate') }); assert.ok(nav1.ok);
  const nav2 = await sw.fire('fetch', { request: req(BASE + 'index.html?source=homescreen', 'navigate') }); assert.ok(nav2.ok);
  assert.equal(fetchLog.length, 0, 'no network used for saved files');
  console.log('✓ offline: all files + page (with and without query) served from the device');
  // 3. offline: unknown page in scope falls back to the test page; outside scope / Firebase is not touched
  const nav3 = await sw.fire('fetch', { request: req(BASE + 'other.html', 'navigate') }); assert.ok(nav3.ok);
  const fb = await sw.fire('fetch', { request: req('https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js') }); assert.equal(fb, undefined);
  const main = await sw.fire('fetch', { request: req(ORIGIN + '/mathadventure/index.html', 'navigate') }); assert.equal(main, undefined);
  console.log('✓ offline: unknown pages show the test page; Firebase and the main site are left to the network');
  // 4. status message
  let reply; await sw.fire('message', { data: { type: 'offline-status' }, ports: [{ postMessage: (m) => (reply = m) }] });
  assert.ok(reply.ready && reply.missing.length === 0); console.log('✓ status reports ready, version ' + reply.version);
  // 5. an update while on a hotel login page must fail and keep the saved copies
  online = true; portal = true;
  sw = loadSW(src.replace(/const VERSION = '[^']*'/, "const VERSION = 'v-new'"));
  await assert.rejects(sw.fire('install')); portal = false;
  assert.ok(store.has(name) && store.get(name).size === FILES.length);
  console.log('✓ update through a wifi login page fails safely; saved copies kept');
  // 6. a real update replaces the old copy and deletes the old cache
  await sw.fire('install'); await sw.fire('activate');
  assert.deepEqual([...store.keys()], ['stp-offline-v-new']); assert.equal(store.get('stp-offline-v-new').size, FILES.length);
  console.log('✓ update with real internet swaps in the new files and removes the old copy');
  // 7. a missing file fails the install
  const bad = loadSW(src.replace("'index.html',", "'index.html', 'nope.js',").replace(/const VERSION = '[^']*'/, "const VERSION = 'v-bad'"));
  await assert.rejects(bad.fire('install')); console.log('✓ install with a missing file fails (old copy stays)');
  console.log('ALL SW TESTS PASSED');
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
