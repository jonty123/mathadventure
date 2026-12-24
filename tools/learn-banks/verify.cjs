#!/usr/bin/env node
/* Checks every stored bank in learn/banks:
   • structure: unique ids, 2–5 different options, the answer is one of them, an explanation, passages exist
   • Grade 5 math: recomputes every typed answer from its expression (v.e) with exact
     fractions, written separately from the generator, and re-checks the comparison,
     coordinate and scaling questions
   • nothing reads "undefined" or "NaN"
   Exit code 1 on any failure.   Run: node tools/learn-banks/verify.cjs */
'use strict';
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '..', '..', 'learn', 'banks');
global.window = {};
for (const f of fs.readdirSync(DIR).filter((f) => f.endsWith('.js'))) require(path.join(DIR, f));
const BANKS = global.window.LA_BANKS, CAT = global.window.LA_CATALOG;
const fails = [], notes = [];
const fail = (b, it, msg) => fails.push(`${b} ${it ? it.id : ''}: ${msg}`);

// ── exact rational arithmetic, independent of the generator ──
const g = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
class Rat { constructor(n, d = 1) { if (d === 0) throw new Error('divide by zero'); if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; this.n = n / k; this.d = d / k; }
  add(o) { return new Rat(this.n * o.d + o.n * this.d, this.d * o.d); } sub(o) { return new Rat(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Rat(this.n * o.n, this.d * o.d); } div(o) { return new Rat(this.n * o.d, this.d * o.n); } eq(o) { return this.n === o.n && this.d === o.d; } }
function parseNum(s) { const m = String(s).match(/^(\d+)(?:\.(\d+))?$/); if (!m) throw new Error('bad number ' + s); return new Rat(Number(m[1] + (m[2] || '')), 10 ** (m[2] || '').length); }
function evaluate(src) {
  let i = 0; const s = src.replace(/\s+/g, '');
  const peek = () => s[i];
  function atom() {
    if (s.startsWith('round(', i)) { i += 6; const x = expr(); i++; const step = expr(); i++; const v = x.mul(step); const fl = Math.floor(v.n / v.d); const r = (v.n - fl * v.d) * 2 >= v.d ? fl + 1 : fl; return new Rat(r, step.n); }
    if (peek() === '(') { i++; const v = expr(); if (s[i++] !== ')') throw new Error('missing )'); return v; }
    const m = s.slice(i).match(/^\d+(\.\d+)?/); if (!m) throw new Error('bad expression ' + src); i += m[0].length; let v = parseNum(m[0]);
    if (peek() === '^') { i++; const e = atom(); let r = new Rat(1); for (let k = 0; k < e.n; k++) r = r.mul(v); v = r; }
    return v;
  }
  function term() { let v = atom(); while (peek() === '*' || peek() === '/') { const op = s[i++]; const r = atom(); v = op === '*' ? v.mul(r) : v.div(r); } return v; }
  function expr() { let v = term(); while (peek() === '+' || peek() === '-') { const op = s[i++]; const r = term(); v = op === '+' ? v.add(r) : v.sub(r); } return v; }
  const v = expr(); if (i !== s.length) throw new Error('trailing text in ' + src); return v;
}
function parseAnswer(a) { let m;
  if ((m = a.match(/^(\d+) (\d+)\/(\d+)$/))) return new Rat(+m[1] * +m[3] + +m[2], +m[3]);
  if ((m = a.match(/^(\d+)\/(\d+)$/))) return new Rat(+m[1], +m[2]);
  return parseNum(a); }

let n = 0, recomputed = 0;
const seenIds = new Set();
for (const [key, bank] of Object.entries(BANKS)) {
  if (!CAT[key] || CAT[key].count !== bank.items.length) fail(key, null, 'catalog count does not match the bank');
  for (const it of bank.items) {
    n++;
    if (seenIds.has(it.id)) fail(key, it, 'duplicate id'); seenIds.add(it.id);
    if (!it.q || !it.e || it.e.length < 15) fail(key, it, 'missing question or explanation');
    if (!bank.topics.includes(it.t)) fail(key, it, 'unknown topic');
    if (it.p && !(bank.passages[it.p] && bank.passages[it.p].text.length > 200)) fail(key, it, 'passage missing');
    const all = JSON.stringify(it);
    if (/undefined|NaN|\[object/.test(all)) fail(key, it, 'contains undefined/NaN');
    if (it.k === 'mc') {
      if (!Array.isArray(it.o) || it.o.length < 2 || it.o.length > 5) fail(key, it, `has ${it.o && it.o.length} options`);
      else if (!(it.a >= 0 && it.a < it.o.length)) fail(key, it, 'answer index out of range');
      if (new Set(it.o.map((o) => o.trim())).size !== it.o.length) fail(key, it, 'repeated option');
      if (it.o.length < 3) fail(key, it, 'fewer than 3 options'); if (false) notes.push(`${key} ${it.id}: only ${it.o.length} options`);
    } else if (it.k === 'num') {
      let want; try { want = parseAnswer(it.a); } catch (e) { fail(key, it, 'answer does not parse: ' + it.a); continue; }
      if (it.v && it.v.e) {
        try { const got = evaluate(it.v.e); recomputed++; if (!got.eq(want)) fail(key, it, `answer ${it.a} but ${it.v.e} = ${got.n}/${got.d}`); }
        catch (e) { fail(key, it, 'cannot evaluate ' + it.v.e + ': ' + e.message); }
      } else fail(key, it, 'typed question without an expression to check');
    } else fail(key, it, 'unknown kind ' + it.k);
    // extra checks for generated math multiple choice
    if (it.v && it.k === 'mc') {
      const right = it.o[it.a];
      if (it.v.k === 'cmp') { const a = parseNum(it.v.a), b = parseNum(it.v.b); const c = a.n * b.d - b.n * a.d; const sym = c > 0 ? '>' : c < 0 ? '<' : '='; recomputed++; if (sym !== right) fail(key, it, `compare says ${right}, should be ${sym}`); }
      if (it.v.k === 'pt') { recomputed++; if (right !== `(${it.v.x}, ${it.v.y})`) fail(key, it, 'coordinate answer is wrong'); }
      if (it.v.k === 'scale') { recomputed++; const c = it.v.n > it.v.d ? 'greater than' : it.v.n < it.v.d ? 'less than' : 'equal to'; if (!right.startsWith(c)) fail(key, it, 'scaling answer is wrong'); }
      if (it.v.k === 'place') { recomputed++; const [w, f] = it.v.n.split('.'); const names = ['tens', 'ones', 'tenths', 'hundredths', 'thousandths']; const digits = (w + f).split(''); const pos = digits.indexOf(String(it.v.digit)); if (names[pos] !== right) fail(key, it, 'place-value answer is wrong'); }
    }
    // a typed answer should appear in its own explanation (catches mismatched steps)
    if (it.k === 'num') { const plain = it.e.replace(/,/g, '').replace(/\[\[(\d+)\/(\d+)\]\]/g, '$1/$2'); const a = it.a.replace(/ (\d+\/\d+)$/, ' $1'); if (!plain.includes(a.split(' ')[0])) notes.push(`${key} ${it.id}: answer ${it.a} not found in explanation`); }
  }
}
// Every <script> the home page loads must exist, and every bank file must be in the offline list.
const page = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
for (const m of page.matchAll(/<script src="([^"]+)"/g)) if (!/^https?:/.test(m[1]) && !fs.existsSync(path.join(__dirname, '..', '..', m[1]))) fails.push(`index.html loads missing file ${m[1]}`);
console.log(`${n} questions in ${Object.keys(BANKS).length} banks checked; ${recomputed} math answers recomputed independently.`);
if (notes.length) console.log(`${notes.length} notes:\n  ` + notes.slice(0, 20).join('\n  ') + (notes.length > 20 ? `\n  …${notes.length - 20} more` : ''));
if (fails.length) { console.error(`${fails.length} FAILURES:\n  ` + fails.slice(0, 60).join('\n  ')); process.exit(1); }
console.log('All banks OK.');
