// Needs jsdom:  npm i --no-save jsdom   then   node tools/offline/page-test.cjs
// Loads state-test/index.html in jsdom with NO internet (Firebase import fails, navigator.onLine=false),
// takes the math exam, the reading test and the writing test, and checks saving + "Send my results".
const fs = require('fs'), path = require('path'), assert = require('assert');
const { JSDOM, VirtualConsole } = require('jsdom');
const DIR = process.argv[2] || path.join(__dirname, '..', '..', 'state-test');
function build() {
  let html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, f) => `<script>${fs.readFileSync(path.join(DIR, f), 'utf8').replace(/<\/script/g, '<\\/script')}</script>`);
  return html.replace('<script type="module">', '<script>');
}
const errors = [];
function open(storage, { online = false, swReady = true } = {}) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => { if (!/navigation|Not implemented: (HTMLCanvasElement|window.scrollTo)/.test(e.message)) errors.push(e.message); });
  vc.on('error', (e) => errors.push(String(e)));
  const dom = new JSDOM(build(), { url: 'https://jonty123.github.io/mathadventure/state-test/index.html', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      Object.defineProperty(w.navigator, 'onLine', { get: () => online, configurable: true });
      for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
      w.MessageChannel = class { constructor() { const a = {}, b = { postMessage: (m) => setTimeout(() => a.onmessage && a.onmessage({ data: m }), 0) }; this.port1 = a; this.port2 = b; } };
      const active = { postMessage: (msg, ports) => ports[0].postMessage({ type: 'offline-status', version: 'v-test', ready: swReady, missing: swReady ? [] : ['x'] }) };
      Object.defineProperty(w.navigator, 'serviceWorker', { value: { register: async () => ({}), ready: Promise.resolve({ active }) } });
      w.navigator.storage = { persist: async () => true };
      w.confirm = () => true;
      Object.defineProperty(w.HTMLElement.prototype, 'innerText', { get() { return this.textContent; }, set(v) { this.textContent = v; }, configurable: true }); // jsdom lacks innerText
    } });
  return dom;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dump = (w) => { const o = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return o; };
const txt = (w, id) => w.document.getElementById(id).textContent.replace(/\s+/g, ' ').trim();
const vis = (w, id) => !w.document.getElementById(id).classList.contains('hidden');
async function takeTest(w, key, fill) {
  const st = w.__stp; st.newSession(key);
  w.document.getElementById('btnSettingsOK').click(); w.document.getElementById('btnBegin').click();
  st.ITEMS.forEach((it, i) => { const r = fill(it, i); if (r !== undefined) st.S.resp[i] = r; });
  await st.submitTest(); await sleep(50);
  assert.ok(vis(w, 'pgResults'), 'results page shown for ' + key);
  return txt(w, 'resultsBody');
}
(async () => {
  // ── 1. brand-new device, offline, no name saved yet ──
  let dom = open({}); let w = dom.window; await sleep(300);
  assert.ok(vis(w, 'noStudent'), 'name form shown'); assert.ok(!vis(w, 'lnkBack'), 'back link hidden offline');
  assert.match(txt(w, 'offlineBox'), /Ready to use without internet/);
  w.document.getElementById('nameInput').value = 'Sam'; w.document.getElementById('nameForm').dispatchEvent(new w.Event('submit', { cancelable: true }));
  await sleep(100);
  assert.ok(!vis(w, 'noStudent')); assert.match(w.localStorage.getItem('mathapp-student-id'), /^local-/);
  assert.equal(w.document.querySelectorAll('[data-start]').length, 4, '4 tests listed');
  console.log('✓ offline with no name: name form works, 4 tests listed, "Ready to use without internet" shown');

  // ── 2. existing student (set up online earlier) with an old, already-seen result ──
  const old = { sessionId: 'st-old', testTitle: 'Grade 3 Math Practice Test', score: 20, totalQuestions: 31, completedAt: '2026-12-01T10:00:00Z', questions: [], studentId: 'abc123' };
  dom.window.close();
  dom = open({ 'mathapp-student-name': 'Sam', 'mathapp-student-id': 'abc123', 'stp-history-abc123': JSON.stringify([old]) }); w = dom.window; await sleep(300);
  assert.equal(w.__stp.unsentRows().length, 0, 'old results not listed as unsent'); assert.equal(txt(w, 'sendBox'), '');
  console.log('✓ results from before this update are not queued for sending');

  // ── 3. math exam, half right ──
  let r = await takeTest(w, 'g34-math', (it, i) => it.type === 'mcq' && i % 2 === 0 ? it.correct : undefined);
  assert.match(r, /Saved on this device/); assert.match(r, /\d+\/\d+/);
  const math = JSON.parse(w.localStorage.getItem('stp-history-abc123')).pop();
  console.log(`✓ math exam offline: ${math.score}/${math.totalQuestions}, saved on device (${math.questions.length} questions)`);

  // ── 4. SAS reading (blank) and writing (essay) ──
  for (let k = 0; k < 3; k++) await takeTest(w, 'g34-math', (it, i) => it.type === 'mcq' && i % 3 === 0 ? it.correct : undefined);
  r = await takeTest(w, 'g3-ela-reading', (it, i) => it.type === 'mcq' && it.correct != null ? it.correct : undefined);
  const essay = 'I think kids should have recess every day. First, recess helps kids get exercise. For example, running and jumping makes our bodies strong. Second, recess helps us focus. After we play, we are ready to learn. In conclusion, every school should have recess every day because it keeps kids healthy and ready to learn.';
  r = await takeTest(w, 'g3-ela-writing', (it) => it.type === 'essay' ? { text: essay, html: essay } : undefined);
  assert.match(r, /Estimated score/);
  const hist = JSON.parse(w.localStorage.getItem('stp-history-abc123'));
  console.log(`✓ reading and writing tests offline: ${hist.slice(-2).map((h) => `${h.testTitle} ${h.score}/${h.totalQuestions}`).join('; ')}`);

  // ── 5. Send my results ──
  w.document.getElementById('lnkHome').click(); await sleep(200);
  assert.match(txt(w, 'sendBox'), /6 results waiting to send/); assert.match(txt(w, 'sendBox'), /You are offline/);
  const emails = w.__stp.buildEmails(w.__stp.unsentRows());
  emails.forEach((e, i) => { const url = `mailto:x?subject=${encodeURIComponent(e.subject)}&body=${encodeURIComponent(e.body)}`; console.log(`  email ${i + 1}: ${e.ids.length} test(s), body ${e.body.length} chars, link ${url.length} chars`); assert.ok(e.body.length <= 1900); });
  const allIds = emails.flatMap((e) => e.ids); assert.equal(allIds.length, 6); assert.equal(new Set(allIds).size, 6);
  assert.match(emails.map((e) => e.body).join(''), /recess every day/, 'essay text is in the email');
  console.log('--- first email ---\n' + emails[0].subject + '\n' + emails[0].body + '\n-------------------');
  let n = emails.length;
  while (n--) { w.document.getElementById('btnSendAll').click(); await sleep(400); }
  assert.equal(w.__stp.unsentRows().length, 0); assert.equal(txt(w, 'sendBox'), '');
  console.log(`✓ "Send my results" packed 6 results into ${emails.length} email(s); after tapping, nothing is left waiting`);

  // ── 6. reload: history kept, back online shows back link ──
  const saved = dump(w); dom.window.close();
  dom = open(saved, { online: true }); w = dom.window; await sleep(300);
  assert.ok(vis(w, 'lnkBack'), 'back link visible online');
  assert.equal(w.document.querySelectorAll('#historyBox tr').length, 1 + 7, 'past results listed after reload');
  console.log('✓ after closing and reopening: 7 past results still listed');
  dom.window.close();

  // ── 7. not yet saved for offline + offline → warning ──
  dom = open(saved, { online: false, swReady: false }); w = dom.window; await sleep(300);
  assert.match(txt(w, 'offlineBox'), /not saved on this device yet/); console.log('✓ warns when the tests are not saved for offline use');
  dom.window.close();

  if (errors.length) { console.error('PAGE ERRORS:\n' + errors.join('\n')); process.exit(1); }
  console.log('ALL PAGE TESTS PASSED (no script errors)');
})().catch((e) => { console.error('FAIL', e, errors); process.exit(1); });
