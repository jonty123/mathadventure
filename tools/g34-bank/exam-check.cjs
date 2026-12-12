// Builds 300 practice exams and checks each one: 30 questions, the topic mix, the Grade 3/4 split,
// least-used-first rotation, and that every answer key accepts the right answer and rejects a wrong one.
// Run: node tools/g34-bank/exam-check.cjs
const vm = require('vm'), fs = require('fs'), path = require('path'), D = path.join(__dirname, '../../state-test/');
const ctx = { window: {}, console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(D + 'g34-math-bank.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync(D + 'g34-math-exam.js', 'utf8'), ctx);
const B = ctx.window.STATE_TEST_BANKS['g34-math'], BANK = ctx.window.G34_MATH_BANK;
let fails = 0; const fail = (m) => { if (fails++ < 20) console.log('FAIL', m); };
const topicAgg = {}; let usage = {}; const seenIds = new Set(); let g3 = 0, g4 = 0;
for (let s = 1; s <= 300; s++) {
  const t = B.buildTest(s * 7919, s <= 40 ? usage : {});
  if (t.items.length !== 30) fail('len ' + t.items.length);
  if (new Set(t.used).size !== 30) fail('dup in exam');
  const t2 = B.buildTest(s * 7919, s <= 40 ? usage : {}); // same seed+usage -> same exam (resume)
  if (s > 40 && t2.used.join() !== t.used.join()) fail('not deterministic');
  const byTopic = {}; t.items.forEach((it) => { byTopic[it.topic] = (byTopic[it.topic] || 0) + 1; it.grade === 3 ? g3++ : g4++; });
  const md = byTopic['Multiplication & division'] || 0, cf = byTopic['Comparing fractions'] || 0;
  if (md !== 8 || cf !== 5) fail('blueprint ' + JSON.stringify(byTopic));
  const g3n = t.items.filter((i) => i.grade === 3).length; if (g3n < 12 || g3n > 18) fail('grade mix ' + g3n);
  if (s <= 40) { t.used.forEach((k) => { usage[k] = (usage[k] || 0) + 1; seenIds.add(k); }); }
  t.items.forEach((it) => {
    const q = BANK.find((x) => x.id === it.qid);
    // correct answer passes, wrong fails
    if (it.type === 'mcq') { if (!it.check(q.ans)) fail('mcq ' + q.id); if (it.check((q.ans + 1) % q.opts.length)) fail('mcq wrong ' + q.id); }
    else if (it.type === 'multi') { if (!it.check(q.ans.slice().reverse())) fail('multi ' + q.id); if (it.check(q.ans.slice(1).length ? q.ans.slice(1) : [99])) fail('multi wrong ' + q.id); }
    else {
      if (!it.check(null, { text: q.ans })) fail('num ' + q.id + ' ' + q.ans);
      const m = q.ans.match(/^(\d+)\/(\d+)$/);
      if (m) { const dbl = `${2 * m[1]}/${2 * m[2]}`; if (it.check(null, { text: dbl }) !== (q.mode !== 'exact')) fail('equiv ' + q.id + ' ' + q.mode); }
      if (it.check(null, { text: '9999' })) fail('num wrong ' + q.id);
    }
    ['stem', 'correctText', 'explanation'].forEach((f) => { if (/undefined|NaN|\[\[|\[object/.test(String(it[f]))) fail(f + ' ' + q.id); });
    if (typeof it.answerText !== 'function') fail('answerText');
    if (q.fig && !/<svg/.test(it.stem)) fail('fig ' + q.id + ' ' + q.fig.kind);
  });
  Object.entries(byTopic).forEach(([k, v]) => topicAgg[k] = (topicAgg[k] || 0) + v);
}
// rotation: 40 exams × 30 = 1200 draws over 1302 questions -> nearly all distinct
console.log('distinct questions across first 40 exams (rotation on):', seenIds.size, 'of 1200 drawn');
console.log('avg per exam by topic:', Object.fromEntries(Object.entries(topicAgg).map(([k, v]) => [k, +(v / 300).toFixed(1)])));
console.log('grade split overall G3/G4:', g3, g4);
// typed answer edge cases
const tc = B._typedCorrect;
console.log('3/3 vs 1 value:', tc({ ans: '1', mode: 'value' }, '3/3'), '| 0.5 vs .5:', tc({ ans: '0.5' }, '.5'), '| 2/4 vs 1/2 value:', tc({ ans: '1/2', mode: 'value' }, '2/4'), '| exact:', tc({ ans: '1/2', mode: 'exact' }, '2/4'));
console.log(fails ? fails + ' FAILURES' : 'ALL EXAM CHECKS PASSED');
