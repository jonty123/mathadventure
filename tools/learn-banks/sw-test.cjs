// node tools/learn-banks/sw-test.cjs   (no packages needed)
// Runs the main page's sw.js in a fake service-worker environment and checks:
// install saves every file, offline fetches come from the saved copy, files that
// belong to other pages (State Test, Highway Rush, classic page, Firebase) are left
// alone, a wifi login page cannot replace saved files, and only this page's old copies are removed.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const ROOT = path.join(__dirname, '..', '..');
const ORIGIN = 'https://jonty123.github.io', BASE = ORIGIN + '/mathadventure/';
let online = true, portal = false;
class Res { constructor(body, o = {}) { this.body = body; this.ok = o.ok !== false; this.redirected = !!o.redirected; this.type = o.type || 'basic'; this.url = o.url; } }
async function net(url) {
  url = typeof url === 'string' ? url : url.url;
  if (!online) throw new TypeError('Failed to fetch');
  if (portal) return new Res('<html>hotel login</html>', { redirected: true, url });
  if (!url.startsWith(BASE)) return new Res('remote', { type: 'cors', url });
  const f = path.join(ROOT, decodeURIComponent(new URL(url).pathname.slice(new URL(BASE).pathname.length)) || 'index.html');
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return new Res('nf', { ok: false, url });
  return new Res(fs.readFileSync(f), { url });
}
const store = new Map();
const caches = {
  async open(n) { if (!store.has(n)) store.set(n, new Map()); const m = store.get(n); return { async put(u, r) { m.set(typeof u === 'string' ? u : u.url, r); }, async match(u) { return m.get(typeof u === 'string' ? u : u.url); } }; },
  async keys() { return [...store.keys()]; }, async delete(n) { return store.delete(n); },
};
function loadSW(src) {
  const L = {}; const self = { location: new URL(BASE + 'sw.js'), addEventListener: (t, f) => (L[t] = f), skipWaiting: async () => {}, clients: { claim: async () => {} } };
  vm.runInNewContext(src, { self, caches, fetch: net, URL, Set, Promise, Error, console });
  const fire = async (t, extra) => { let p, responded = false; const ev = Object.assign({ waitUntil: (x) => (p = x), respondWith: (x) => { responded = true; p = x; } }, extra); L[t](ev); const v = await p; return t === 'fetch' ? { responded, res: v } : v; };
  return { fire };
}
const req = (u, mode = 'no-cors') => ({ request: { method: 'GET', url: u, mode } });
(async () => {
  const src = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const FILES = JSON.parse('[' + src.match(/const FILES = \[([\s\S]*?)\];/)[1].replace(/'/g, '"').replace(/,\s*$/, '') + ']');
  store.set('stp-offline-v-keepme', new Map([['x', new Res('state test copy')]]));   // another page's cache must survive
  store.set('la-offline-v-old', new Map());
  let sw = loadSW(src);
  await sw.fire('install'); await sw.fire('activate');
  const name = [...store.keys()].find((k) => k.startsWith('la-offline-') && k !== 'la-offline-v-old');
  assert.ok(name, 'new cache made'); assert.equal(store.get(name).size, FILES.length, 'every file saved');
  assert.ok(!store.has('la-offline-v-old'), 'old copy of this page removed'); assert.ok(store.has('stp-offline-v-keepme'), 'State Test copy left alone');
  console.log(`✓ install saves all ${FILES.length} files and removes only this page's old copy`);
  online = false;
  for (const u of [BASE, BASE + 'index.html', BASE + 'learn/banks/science-g4.js', BASE + 'state-test/g34-math-bank.js', BASE + 'learn/app.js?x=1']) {
    const { responded, res } = await sw.fire('fetch', req(u)); assert.ok(responded && res && res.ok, 'offline copy for ' + u);
  }
  console.log('✓ offline: the page, the app and every bank come from the saved copy');
  for (const u of [BASE + 'state-test/index.html', BASE + 'highway-rush/index.html', BASE + 'classic.html', 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js', BASE + 'questions.js']) {
    const { responded } = await sw.fire('fetch', req(u)); assert.ok(!responded, 'left alone: ' + u);
  }
  console.log('✓ other pages (State Test, Highway Rush, classic page) and Firebase are not touched by this worker');
  online = true; portal = true;
  const bad = loadSW(src.replace(/const VERSION = '[^']*'/, "const VERSION = 'v-next'"));
  await assert.rejects(bad.fire('install'), /Could not download/); assert.equal(store.get(name).size, FILES.length, 'saved copy kept');
  console.log('✓ an update through a wifi login page fails safely; the saved copy stays');
  portal = false;
  const msg = await new Promise((resolve) => sw.fire('message', { data: { type: 'offline-status' }, ports: [{ postMessage: resolve }] }));
  assert.ok(msg.ready, 'status says ready'); console.log(`✓ status reports ready (${msg.version})`);
  console.log('ALL SW TESTS PASSED');
})().catch((e) => { console.error('FAILED:', e); process.exit(1); });
