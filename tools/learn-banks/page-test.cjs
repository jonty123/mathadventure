// Needs jsdom:  npm i --no-save jsdom   then   node tools/learn-banks/page-test.cjs
// Loads the new main page (index.html) in jsdom with NO internet and plays it like a child would:
// name, grade, a science round (two tries + explanation), grade 3–4 math (shared exam bank),
// reading with passages, review of missed questions, resume after the page closes,
// "Send my results" and the parent dashboard. Also checks every question in every bank
// accepts its own answer and rejects a wrong one.
const fs = require('fs'), path = require('path'), assert = require('assert');
let jsdom; try { jsdom = require('jsdom'); } catch (e) { jsdom = require(require.resolve('jsdom', { paths: [process.env.JSDOM_PATH || '/tmp/jsdom-env/node_modules'] })); }
const { JSDOM, VirtualConsole } = jsdom;
const ROOT = path.join(__dirname, '..', '..');
const errors = [];
// serve the repo over http so the page has a normal origin (localStorage) and can load its scripts
const http = require('http');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
let BASE = '';
const server = http.createServer((req, res) => { const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0].replace(/^\/mathadventure/, '')).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
function open(storage, { online = false } = {}) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => { if (!/navigation|Not implemented|dynamic import|ERR_VM_DYNAMIC_IMPORT/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (e) => errors.push(String(e)));
  const dom = new JSDOM(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), { url: BASE + 'index.html', runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      Object.defineProperty(w.navigator, 'onLine', { get: () => online, configurable: true });
      for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
      w.confirm = () => true; w.scrollTo = () => {};
      w.HTMLElement.prototype.scrollIntoView = function () {};
      w.__mails = []; Object.defineProperty(w, '__mailHook', { value: true });
    } });
  return dom;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = fn(); if (v) return v; await sleep(20); } throw new Error('timed out waiting'); };
const dump = (w) => { const o = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return o; };
const $ = (w, s) => w.document.querySelector(s);
const text = (w) => w.document.getElementById('app').textContent.replace(/\s+/g, ' ');

// answer the current question the way a child would, by tapping
function correctResponse(it) {
  if (it.kind === 'mc') return it.correctIndex;
  if (it.kind === 'multi') return it.correctSet;
  return null;
}
async function answerCurrent(w, right) {
  const R = w.__la.ROUND, it = R.items[R.idx];
  if (it.kind === 'mc') {
    const want = it.correctIndex, n = it.opts.length;
    let i = want; if (!right) { for (let k = 1; k < n; k++) { const c = (want + k) % n; if (!$(w, `.opt[data-i="${c}"]`).classList.contains('no')) { i = c; break; } } }
    $(w, `.opt[data-i="${i}"]`).click();
  } else if (it.kind === 'multi') {
    const set = right ? it.correctSet : [it.opts.findIndex((o, k) => !it.correctSet.includes(k))];
    set.forEach((k) => $(w, `.opt[data-i="${k}"]`).click()); $(w, '#btnCheck').click();
  } else {
    const ans = right ? w.__la_answers[it.id] : '9999';
    for (const ch of ans) { const b = Array.from(w.document.querySelectorAll('#pad [data-k]')).find((x) => x.dataset.k === ch); assert.ok(b, `key ${ch} on the keypad for ${it.id}`); b.click(); }
    $(w, '#btnCheck').click();
  }
}
// typed answers, so the test can press them on the keypad
async function loadAnswers(w) {
  const out = {};
  for (const [k, b] of Object.entries(w.LA_BANKS || {})) for (const it of b.items) if (it.k === 'num') out[it.id] = it.a;
  for (const q of (w.G34_MATH_BANK || [])) if (q.type === 'num') out['g34-' + q.id] = q.ans;
  w.__la_answers = out;
}

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r)); BASE = `http://127.0.0.1:${server.address().port}/mathadventure/`;
  // ── 1. brand-new device, offline ──
  let dom = open({}); let w = dom.window;
  await until(() => $(w, '#nameForm'));
  $(w, '#nameInput').value = 'Neo'; $(w, '#nameForm').dispatchEvent(new w.Event('submit', { cancelable: true }));
  await until(() => w.document.querySelectorAll('.tile').length === 6);
  assert.match(w.localStorage.getItem('mathapp-student-id'), /^local-/, 'offline: local id');
  assert.match(text(w), /Grade 3/); assert.match(text(w), /NH SAS Practice Tests/);
  assert.match(text(w), /Science/); assert.ok(text(w).includes(`of ${w.LA_CATALOG['science-g3'].count} mastered`));
  console.log('✓ new device offline: name form, 6 subject tiles, grade picker, practice-test links');

  // ── 2. grade 5 science: wrong twice, then right, then finish the round ──
  Array.from(w.document.querySelectorAll('[data-grade]')).find((b) => b.dataset.grade === '5').click();
  await until(() => text(w).includes(`of ${w.LA_CATALOG['science-g5'].count} mastered`));
  $(w, '[data-subj="science"]').click();
  await until(() => $(w, '#btnStart')); $(w, '#btnStart').click();
  await until(() => $(w, '#qcard')); await loadAnswers(w);
  const first = w.__la.ROUND.items[0];
  await answerCurrent(w, false);
  assert.match($(w, '#fb').textContent, /one more try/, 'first miss: try again');
  await answerCurrent(w, false);
  assert.match($(w, '#fb').textContent, /The answer is/, 'second miss: shows the answer');
  assert.match($(w, '#fb').textContent, /Why/, 'second miss: shows the explanation');
  assert.equal(w.__la.P.items[first.id].b, 1, 'missed question goes into review'); assert.ok(w.__la.P.items[first.id].d > Date.now() + 2.5 * 86400000, 'comes back in about 3 days');
  $(w, '#btnNext').click();
  await answerCurrent(w, true);
  assert.match($(w, '#fb').textContent, /Correct! \+2/);
  $(w, '#btnNext').click();
  await answerCurrent(w, false); await answerCurrent(w, true);
  assert.match($(w, '#fb').textContent, /second try! \+1/);
  while (true) { const R = w.__la.ROUND; $(w, '#btnNext').click(); if (R.done) break; await answerCurrent(w, true); }
  await until(() => /of 10 right|of \d+ right/.test(text(w)));
  assert.match(text(w), /9 of 10 right/); assert.match(text(w), /8first try1second try1to review/); assert.match(text(w), /Questions to look at again/);
  assert.equal(w.__la.RESULTS.length, 1); assert.equal(w.__la.P.stars, 2 + 1 + 2 * 7);
  console.log('✓ two tries per question, then the answer and why; stars 2/1/0; missed questions scheduled for review');

  // ── 3. home: badge, send box, email text ──
  $(w, '#btnHome').click(); await until(() => $(w, '#sendBox'));
  assert.match(text(w), /1 round waiting to send to Dad/); assert.match(text(w), /On-Ramp/);
  const em = w.__la.buildEmails(w.__la.RESULTS)[0];
  assert.match(em.body, /Science · Grade 5/); assert.match(em.body, /9\/10/); assert.match(em.body, /Missed:/); assert.ok(em.body.length < 2000);
  console.log('✓ "Send my results" lists the round; email is grouped by subject and grade and short enough for any email app');

  // ── 4. grade 3 math from the shared exam bank: every kind of question works by tapping ──
  Array.from(w.document.querySelectorAll('[data-grade]')).find((b) => b.dataset.grade === '3').click();
  await until(() => text(w).includes(`of ${w.LA_CATALOG['math-g3'].count} mastered`));
  $(w, '[data-subj="math"]').click(); await until(() => $(w, '#btnStart'));
  w.__la.P.settings.roundSize = 20; $(w, '#btnStart').click(); await until(() => $(w, '#qcard')); await loadAnswers(w);
  const kinds = new Set();
  while (true) { const R = w.__la.ROUND; if (R.done) break; kinds.add(R.items[R.idx].kind); await answerCurrent(w, true); assert.match($(w, '#fb').textContent, /Correct/, 'math answer accepted: ' + R.items[R.idx].id); $(w, '#btnNext').click(); }
  await until(() => /20 of 20 right/.test(text(w)));
  console.log(`✓ grade 3 math (exam bank) answered by tapping: ${[...kinds].join(', ')} questions all accepted`);

  // ── 5. reading: passage shown with its questions ──
  $(w, '#btnHome').click(); await until(() => $(w, '[data-subj="reading"]'));
  w.__la.P.settings.roundSize = 10; $(w, '[data-subj="reading"]').click(); await until(() => $(w, '#btnStart')); $(w, '#btnStart').click();
  await until(() => $(w, '#qcard'));
  assert.ok($(w, '#passage'), 'reading shows the passage'); const n = w.__la.ROUND.items.length; assert.ok(n >= 9 && n <= 16, 'reading round has about 10-14 questions, got ' + n);
  console.log(`✓ reading round: passage on screen, ${n} questions from whole passages`);

  // ── 6. resume after the page closes mid-round ──
  await answerCurrent(w, true); $(w, '#btnNext').click(); await answerCurrent(w, true);   // 2 answered, the 2nd before pressing Next
  const saved = dump(w); dom.window.close();
  dom = open(saved); w = dom.window; await until(() => $(w, '#btnResume'));
  assert.match(text(w), /Finish your Reading round/); $(w, '#btnResume').click();
  await until(() => $(w, '#qcard')); assert.equal(w.__la.ROUND.idx, 2, 'resumes at question 3');
  console.log('✓ a round left half-way can be finished later, without answering a question twice');

  // ── 7. review comes back after a few days ──
  const P = JSON.parse(w.localStorage.getItem(Object.keys(dump(w)).find((k) => k.startsWith('la-progress-'))));
  const missedId = Object.keys(P.items).find((id) => P.items[id].b === 1 && id.startsWith('science-g5'));
  P.items[missedId].d = Date.now() - 1000; const saved2 = dump(w); saved2[Object.keys(saved2).find((k) => k.startsWith('la-progress-'))] = JSON.stringify(P);
  saved2[Object.keys(saved2).find((k) => k.startsWith('la-round-'))] = 'null';
  dom.window.close(); dom = open(saved2); w = dom.window; await until(() => $(w, '#btnReviewAll'));
  assert.match(text(w), /back for review/); $(w, '#btnReviewAll').click(); await until(() => $(w, '#qcard')); await loadAnswers(w);
  assert.equal(w.__la.ROUND.mode, 'review'); assert.ok(w.__la.ROUND.items.some((i) => i.id === missedId), 'review round has the missed question');
  console.log('✓ missed questions come back for review when due');

  // ── 8. parent dashboard and report ──
  w.location.hash = '#parent'; await until(() => /Parent dashboard/.test(text(w)));
  assert.match(text(w), /Progress by subject and grade/); assert.match(text(w), /Recently missed/);
  const rep = w.__la.reportText(); assert.match(rep, /Grade 5/); assert.match(rep, /Science: \d+ different questions tried/);
  console.log('✓ parent dashboard and emailed progress report by subject and grade');

  // ── 9. every question in every bank accepts its answer and rejects a wrong one ──
  let checked = 0;
  for (const s of ['math', 'science', 'english', 'history', 'geography', 'reading']) for (const g of [3, 4, 5]) {
    const bank = await w.__la.getBank(s, g); await loadAnswers(w);
    assert.equal(bank.items.length, w.LA_CATALOG[`${s}-g${g}`].count, `${s}-g${g} count matches catalog`);
    for (const it of bank.items) {
      if (it.kind === 'num') { const a = w.__la_answers[it.id]; assert.ok(it.check(a), `${it.id} accepts ${a}`); assert.ok(!it.check('9999'), `${it.id} rejects 9999`); }
      else { const r = correctResponse(it); assert.ok(it.check(r), `${it.id} accepts its answer`); const wrong = it.kind === 'mc' ? (r + 1) % it.opts.length : []; assert.ok(!it.check(wrong), `${it.id} rejects a wrong answer`); }
      assert.ok(it.explain && it.explain.length > 10, `${it.id} has an explanation`);
      if (it.p) assert.ok(bank.passages[it.p], `${it.id} passage exists`);
      checked++;
    }
  }
  console.log(`✓ all ${checked} questions in 18 banks accept their own answer and reject a wrong one`);
  if (errors.length) { console.error('Page errors:\n' + errors.join('\n')); process.exit(1); }
  console.log('All page tests passed.');
  process.exit(0);
})().catch((e) => { console.error('FAILED:', e.stack || e); if (errors.length) console.error(errors.join('\n')); process.exit(1); });
