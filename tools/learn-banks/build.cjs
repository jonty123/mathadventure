#!/usr/bin/env node
/* ──────────────────────────────────────────────────────────────────────────
   Builds the stored Grade 3, 4 and 5 question banks for the new Learning
   Adventure home page (learn/banks/*.js) from:
     • content/<subject>-g<grade>.txt   hand-written questions and passages
     • gen-facts.cjs                     science, history and geography fact tables
     • gen-english.cjs                   English word lists
     • gen-math5.cjs                     Grade 5 math (exact fraction arithmetic)
   Grade 3 and 4 math are NOT built here: the app reuses the existing
   1,302-question bank in state-test/g34-math-bank.js (same questions as the
   Grade 3 & 4 Math Exam), so there is one math bank to maintain, not two.

   The output is deterministic, so re-running gives the same banks and the
   same question ids (a child's progress is stored by id).

   Run:   node tools/learn-banks/build.cjs && node tools/learn-banks/verify.cjs
   ────────────────────────────────────────────────────────────────────────── */
'use strict';
const fs = require('fs');
const path = require('path');
const { rng, esc, norm, idOf, mcOptions } = require('./lib.cjs');
const facts = require('./gen-facts.cjs');
const { english } = require('./gen-english.cjs');
const { math5 } = require('./gen-math5.cjs');

const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'learn', 'banks');
const SUBJECTS = ['math', 'science', 'english', 'history', 'geography', 'reading'];
const GRADES = [3, 4, 5];
const TITLES = { math: 'Math', science: 'Science', english: 'English', history: 'History & Social Studies', geography: 'Geography', reading: 'Reading Comprehension' };

// ── hand-written content ──
function parseContent(file, bankKey, R) {
  const items = [], passages = {};
  if (!fs.existsSync(file)) return { items, passages };
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  let topic = 'General', passage = null, inText = false, text = [];
  const errors = [];
  lines.forEach((raw, i) => {
    const line = raw.trimEnd();
    if (inText) {
      if (line === '@questions') { passages[passage.id].text = text.join('\n').trim().split(/\n\s*\n/).map((p) => `<p>${esc(p.replace(/\s*\n\s*/g, ' '))}</p>`).join(''); inText = false; text = []; return; }
      text.push(line); return;
    }
    if (!line.trim()) return;
    if (line.startsWith('# Topic:')) { topic = line.slice(8).trim(); return; }
    if (line.startsWith('#')) return;
    if (line.startsWith('@passage')) {
      const [id, title, genre] = line.slice(8).split('|').map((s) => s.trim());
      passage = { id, title, genre }; passages[id] = { title, genre, text: '' }; inText = true; return;
    }
    if (line === '@standalone') { passage = null; return; }
    const keep = line.startsWith('=');
    const f = (keep ? line.slice(1) : line).split(' | ').map((s) => s.trim());
    if (f.length < 4) { errors.push(`${path.basename(file)}:${i + 1} needs a question, at least two answers and an explanation`); return; }
    const q = f[0], correct = f[1], wrongs = f.slice(2, -1), e = f[f.length - 1];
    const t = bankKey.startsWith('reading') ? (passage ? (passage.genre === 'Literary' ? 'Stories' : passage.genre === 'Argumentative' ? 'Opinion & Argument' : 'Informational Texts') : 'Short Reads') : topic;
    items.push({ t, q: q.startsWith('<') ? q : `<p>${q}</p>`, correct, wrongs, e, keepOrder: keep, p: passage ? passage.id : undefined, src: 'hand' });
  });
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  return { items, passages };
}

function finish(bankKey, raw, R) {
  const items = [], seen = new Set(), topics = [];
  for (const it of raw) {
    let out;
    if (it.k === 'num') out = { t: it.t, k: 'num', q: it.q, a: it.ans, e: it.e };
    else {
      const { o, a } = mcOptions(R, it.correct, it.wrongs, it.keepOrder);
      out = { t: it.t, k: 'mc', q: it.q.startsWith('<') ? it.q : `<p>${it.q}</p>`, o, a, e: it.e };   // questions are our own HTML
    }
    if (it.p) out.p = it.p;
    if (it.v) out.v = it.v;
    const key = norm(out.q) + '|' + (it.p || '') + '|' + norm(it.k === 'num' ? it.ans : it.correct);
    if (seen.has(key)) continue; seen.add(key);
    out.id = bankKey + '-' + idOf(bankKey, out.q + (it.p || ''), it.k === 'num' ? it.ans : it.correct);
    if (!topics.includes(out.t)) topics.push(out.t);
    items.push(out);
  }
  return { items, topics };
}

const catalog = {};
let total = 0;
fs.mkdirSync(OUT, { recursive: true });
for (const subject of SUBJECTS) {
  for (const grade of GRADES) {
    const key = `${subject}-g${grade}`;
    if (subject === 'math' && grade < 5) continue;            // grades 3-4 math come from state-test/g34-math-bank.js
    const R = rng(key);
    const raw = [];
    const { items: hand, passages } = parseContent(path.join(__dirname, 'content', `${key}.txt`), key, R);
    raw.push(...hand);
    const put = (it) => raw.push(Object.assign({ src: 'gen' }, it));
    if (subject === 'science') facts.science(grade, R, put);
    if (subject === 'history') facts.history(grade, R, put);
    if (subject === 'geography') facts.geography(grade, R, put);
    if (subject === 'english') english(grade, R, put);
    if (subject === 'math') math5(R, put);
    const { items, topics } = finish(key, raw, R);
    const bank = { key, subject, grade, title: `${TITLES[subject]} · Grade ${grade}`, topics, passages, items };
    const js = `/* AUTO-GENERATED by tools/learn-banks/build.cjs from tools/learn-banks — do not edit by hand.\n   ${items.length} ${TITLES[subject]} questions for Grade ${grade}. Checked by tools/learn-banks/verify.cjs. */\n(window.LA_BANKS = window.LA_BANKS || {})[${JSON.stringify(key)}] = ${JSON.stringify(bank)};\n`;
    fs.writeFileSync(path.join(OUT, `${key}.js`), js);
    const byTopic = {}; items.forEach((it) => { byTopic[it.t] = (byTopic[it.t] || 0) + 1; });
    catalog[key] = { count: items.length, topics: byTopic, passages: Object.keys(passages).length, file: `learn/banks/${key}.js` };
    total += items.length;
  }
}
// Grades 3 and 4 math: counted from the existing exam bank so the home page can show progress.
global.window = {};
require(path.join(ROOT, 'state-test', 'g34-math-bank.js'));
for (const g of [3, 4]) {
  const items = global.window.G34_MATH_BANK.filter((q) => q.g === g); const byTopic = {};
  items.forEach((q) => { byTopic[q.topic] = (byTopic[q.topic] || 0) + 1; });
  catalog[`math-g${g}`] = { count: items.length, topics: byTopic, passages: 0, file: 'state-test/g34-math-bank.js', shared: 'g34' };
  total += items.length;
}
fs.writeFileSync(path.join(OUT, 'catalog.js'), `/* AUTO-GENERATED by tools/learn-banks/build.cjs — how many questions each bank holds, by topic. */\nwindow.LA_CATALOG = ${JSON.stringify(catalog, null, 1)};\n`);
const pad = (s, n) => String(s).padEnd(n);
console.log(pad('bank', 14) + 'questions');
for (const s of SUBJECTS) console.log(pad(s, 14) + GRADES.map((g) => `G${g} ${String(catalog[`${s}-g${g}`].count).padStart(4)}`).join('   '));
console.log(`total ${total} questions`);
// keep the offline copy in step with the banks
require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'stamp-sw.cjs')], { stdio: 'inherit' });
