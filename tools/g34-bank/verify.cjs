#!/usr/bin/env node
/* ──────────────────────────────────────────────────────────────────────────
   Independent checker for state-test/g34-math-bank.js.
   Recomputes every answer it can with its own exact-fraction arithmetic and
   its own fact tables (shapes, units, symmetry …), and checks for duplicates
   and broken questions. Exit code 1 if anything is wrong.
   Run:   node tools/g34-bank/verify.cjs
   ────────────────────────────────────────────────────────────────────────── */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const file = path.join(__dirname, '..', '..', 'state-test', 'g34-math-bank.js');
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx);
const BANK = ctx.window.G34_MATH_BANK;

// ── exact rationals ──
const g = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1) => { if (d === 0) throw new Error('divide by zero'); if (d < 0) { n = -n; d = -d; } const k = g(n, d) || 1; return { n: n / k, d: d / k }; };
const add = (x, y) => Q(x.n * y.d + y.n * x.d, x.d * y.d), sub = (x, y) => Q(x.n * y.d - y.n * x.d, x.d * y.d);
const mul = (x, y) => Q(x.n * y.n, x.d * y.d), div = (x, y) => Q(x.n * y.d, x.d * y.n);
const eq = (x, y) => x.n === y.n && x.d === y.d, cmp = (x, y) => Math.sign(x.n * y.d - y.n * x.d);
function decimal(s) { const [w, f = ''] = s.split('.'); return Q(+(w || 0) * 10 ** f.length + +(f || 0), 10 ** f.length); }
// evaluate + − × ÷ ( ) with integers/decimals; [[a/b]] fractions; "W [[n/d]]" mixed numbers
function evalText(t) {
  let s = String(t).replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<');
  s = s.replace(/(\d+)\s+\[\[(\d+)\/(\d+)\]\]/g, '($1+$2/$3)').replace(/\[\[(\d+)\/(\d+)\]\]/g, '($1/$2)');
  s = s.replace(/,(?=\d{3})/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s+/g, '');
  if (!/^[0-9.+\-*/()]+$/.test(s)) throw new Error('not an expression: ' + t);
  let i = 0;
  const num = () => { const m = s.slice(i).match(/^\d+(\.\d+)?|^\.\d+/); if (!m) throw new Error('bad number in ' + t); i += m[0].length; return decimal(m[0]); };
  const factor = () => { if (s[i] === '(') { i++; const v = expr(); if (s[i] !== ')') throw new Error('paren'); i++; return v; } if (s[i] === '-') { i++; return mul(Q(-1), factor()); } return num(); };
  const term = () => { let v = factor(); while (s[i] === '*' || s[i] === '/') { const op = s[i++]; const f = factor(); v = op === '*' ? mul(v, f) : div(v, f); } return v; };
  const expr = () => { let v = term(); while (s[i] === '+' || s[i] === '-') { const op = s[i++]; const f = term(); v = op === '+' ? add(v, f) : sub(v, f); } return v; };
  const v = expr(); if (i !== s.length) throw new Error('trailing text in ' + t); return v;
}
const truthOf = (t) => { const s = String(t).replace(/<[^>]+>/g, ''); const parts = s.split('='); if (parts.length !== 2) throw new Error('not an equation ' + t); return eq(evalText(parts[0]), evalText(parts[1])); };
const tryVal = (t) => { try { return evalText(t); } catch (e) { return null; } };
// typed answer must be something the on-screen keypad can produce: digits, ".", or n/d
const KEYPAD = /^(\d+|\d*\.\d+|\d+\/\d+)$/;

// ── own fact tables ──
const SHAPE = { triangle: [3, 0, 0, 0, 0], square: [4, 1, 1, 1, 1], rectangle: [4, 1, 1, 1, 0], rhombus: [4, 1, 0, 1, 1], parallelogram: [4, 1, 0, 1, 0], trapezoid: [4, 1, 0, 1, 0], pentagon: [5, 0, 0, 0, 0], hexagon: [6, 0, 0, 0, 0], octagon: [8, 0, 0, 0, 0] };
// [sides, quadrilateral, always 4 right angles, always ≥1 pair parallel, always 4 equal sides]
const SHAPE_PROP = { quad: 1, right: 2, par: 3, eq: 4 };
const UNITS = { 'feet>inches': 12, 'yards>feet': 3, 'yards>inches': 36, 'meters>centimeters': 100, 'kilometers>meters': 1000, 'kilograms>grams': 1000, 'liters>milliliters': 1000, 'hours>minutes': 60, 'minutes>seconds': 60, 'pounds>ounces': 16, 'gallons>quarts': 4, 'days>hours': 24, 'weeks>days': 7 };
const SYMM = { square: 4, rectangle: 2, 'equilateral triangle': 3, 'regular hexagon': 6, 'regular pentagon': 5, 'regular octagon': 8, 'isosceles triangle': 1, 'scalene triangle': 0 };
const TURN = { 'a quarter turn': 90, 'a half turn': 180, 'a three-quarter turn': 270, 'a full turn': 360, '1/12 of a full turn': 30, '1/6 of a full turn': 60, '1/8 of a full turn': 45, '1/3 of a full turn': 120 };
const TERMS = { 'perpendicular lines': /square corners/, 'parallel lines': /never cross/, ray: /one endpoint/i, 'line segment': /two endpoints/, line: /forever in both/i, angle: /two rays/i };
const SYMS = ['&gt;', '&lt;', '='];
const isPrime = (n) => { if (n < 2) return false; for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; };

const errors = [], checkedBy = {}; let auto = 0;
const fail = (q, msg) => errors.push(`${q.id} [${q.skill}] ${msg}`);
const seen = new Map(), ids = new Set();
const sameSet = (a, b) => a.length === b.length && a.slice().sort().every((x, i) => x === b.slice().sort()[i]);

for (const q of BANK) {
  try {
    // ── structure ──
    if (ids.has(q.id)) fail(q, 'duplicate id'); ids.add(q.id);
    if (![3, 4].includes(q.g)) fail(q, 'grade');
    if (!q.topic || !q.std || !q.q || !q.exp) fail(q, 'missing field');
    const all = JSON.stringify(q);
    if (/undefined|NaN|null(?!\})|\[object/.test(all.replace(/"fig":null/g, ''))) fail(q, 'bad text: ' + all.match(/undefined|NaN|null|\[object/)[0]);
    const key = (q.q + '|' + (q.opts || []).join('|') + '|' + JSON.stringify(q.fig || null)).toLowerCase().replace(/\s+/g, ' ');
    if (seen.has(key)) fail(q, 'duplicate of ' + seen.get(key)); seen.set(key, q.id);
    if (q.type === 'mcq') { if (!Array.isArray(q.opts) || q.opts.length < 2 || new Set(q.opts).size !== q.opts.length) fail(q, 'mcq options'); if (!(q.ans >= 0 && q.ans < q.opts.length)) fail(q, 'mcq answer index'); }
    else if (q.type === 'multi') { if (new Set(q.opts).size !== q.opts.length) fail(q, 'repeated option'); if (!Array.isArray(q.ans) || !q.ans.length || q.ans.some((i) => !(i >= 0 && i < q.opts.length))) fail(q, 'multi answers'); }
    else if (q.type === 'num') { if (!KEYPAD.test(q.ans)) fail(q, 'typed answer cannot be entered on the keypad: ' + q.ans); }
    else fail(q, 'type');

    // ── answer ──
    const v = q.v, K = v.k; checkedBy[K] = (checkedBy[K] || 0) + 1; auto++;
    const chosen = q.type === 'mcq' ? q.opts[q.ans] : null;
    const expectNum = (val) => {
      if (q.type === 'num') { if (!eq(evalText(q.ans), val)) fail(q, `answer ${q.ans} but recomputed ${val.n}/${val.d}`); if (q.mode === 'exact' && !/\//.test(q.ans)) fail(q, 'exact fraction answer expected'); }
      else if (q.type === 'mcq') {
        const cv = tryVal(chosen); if (!cv || !eq(cv, val)) fail(q, `chosen option "${chosen}" is not ${val.n}/${val.d}`);
        q.opts.forEach((o, i) => { if (i !== q.ans) { const ov = tryVal(o); if (ov && eq(ov, val)) fail(q, `another option "${o}" is also correct`); } });
      } else fail(q, 'val on multi');
    };
    switch (K) {
      case 'val': expectNum(evalText(v.e)); break;
      case 'round': { const r = Math.floor(v.n / v.p + 0.5) * v.p; expectNum(Q(r)); if (!q.q.includes(v.n.toLocaleString('en-US')) && !q.q.includes(String(v.n))) fail(q, 'number not in stem'); break; }
      case 'cmp': { const c = cmp(evalText(v.a), evalText(v.b)), si = c > 0 ? 0 : c < 0 ? 1 : 2;
        if (v.pick) { if (v.pick[si] !== q.ans) fail(q, `comparison is ${['>', '<', '='][si]} but answer index ${q.ans}`); }
        else if (chosen !== SYMS[si]) fail(q, `comparison is ${['>', '<', '='][si]} but chose ${chosen}`); break; }
      case 'exprs': { const hits = q.opts.map((o, i) => (eq(evalText(o), Q(v.target)) ? i : -1)).filter((i) => i >= 0); if (hits.length !== 1 || hits[0] !== q.ans) fail(q, `options equal to ${v.target}: ${hits}`); break; }
      case 'truth': { const hits = q.opts.map((o, i) => (truthOf(o) ? i : -1)).filter((i) => i >= 0); if (hits.length !== 1 || hits[0] !== q.ans) fail(q, `true equations: ${hits}`); break; }
      case 'set': { if (!sameSet(v.vals, q.opts)) fail(q, 'vals differ from options'); const ref = v.rule.ref;
        const ok = q.opts.map((o, i) => { const x = evalText(o);
          switch (v.rule.op) { case 'eq': return eq(x, evalText(String(ref))); case 'gt': return cmp(x, evalText(String(ref))) > 0; case 'lt': return cmp(x, evalText(String(ref))) < 0;
            case 'roundsTo': return Math.floor(x.n / v.rule.p + 0.5) * v.rule.p === ref; case 'factorOf': return x.d === 1 && ref % x.n === 0; case 'multipleOf': return x.d === 1 && x.n % ref === 0; }
          throw new Error('rule'); }).map((b, i) => (b ? i : -1)).filter((i) => i >= 0);
        if (!sameSet(ok, q.ans)) fail(q, `correct options should be ${ok} but are ${q.ans}`); break; }
      case 'digit': { const s = String(v.n), at = s.indexOf(String(v.d)); if (at < 0 || s.lastIndexOf(String(v.d)) !== at) fail(q, 'digit not unique'); expectNum(Q(v.d * 10 ** (s.length - 1 - at))); break; }
      case 'clock': if (chosen !== `${v.h}:${String(v.m).padStart(2, '0')}` || q.fig.h !== v.h || q.fig.m !== v.m) fail(q, 'clock'); break;
      case 'endtime': { const t = v.h * 60 + v.m + v.add, h = Math.floor(t / 60), m = t % 60; if (chosen !== `${h}:${String(m).padStart(2, '0')} p.m.`) fail(q, `end time should be ${h}:${m}`); break; }
      case 'divrem': if (chosen !== `${Math.floor(v.a / v.b)} R${v.a % v.b}`) fail(q, 'remainder'); break;
      case 'order': { const asc = q.opts.map((o, i) => { const xs = o.split(',').map(evalText); return xs.every((x, k) => k === 0 || cmp(xs[k - 1], x) < 0) ? i : -1; }).filter((i) => i >= 0); if (asc.length !== 1 || asc[0] !== q.ans) fail(q, 'order'); break; }
      case 'prime': case 'composite': { const want = K === 'prime'; q.opts.forEach((o, i) => { if ((isPrime(+o) === want) !== (i === q.ans)) fail(q, `${o} prime=${isPrime(+o)}`); }); break; }
      case 'shapeSet': { const ok = q.opts.map((s, i) => (SHAPE[s][SHAPE_PROP[v.prop]] ? i : -1)).filter((i) => i >= 0); if (!sameSet(ok, q.ans)) fail(q, `shape set should be ${ok}`); break; }
      case 'shapeName': { if (chosen !== v.shape || !SHAPE[v.shape]) fail(q, 'shape name');
        const d = q.q.match(/It has (\d+) sides?/); if (d && +d[1] !== SHAPE[v.shape][0]) fail(q, 'side count in description');
        if (/4 right angles/.test(q.q) && !SHAPE[v.shape][2]) fail(q, 'right angles in description'); break; }
      case 'shapeSides': expectNum(Q(v.parts.reduce((s, [sh, k]) => s + SHAPE[sh][0] * k, 0))); break;
      case 'conv': expectNum(Q(v.n * UNITS[`${v.big}>${v.small}`] + v.plus)); break;
      case 'turn': expectNum(Q(TURN[v.fr])); break;
      case 'angClass': { const c = v.deg < 90 ? 'acute' : v.deg === 90 ? 'right' : v.deg < 180 ? 'obtuse' : 'straight'; if (chosen !== c) fail(q, 'angle class'); break; }
      case 'triClass': { if (v.angs.reduce((a, b) => a + b, 0) !== 180 || v.angs.some((a) => a <= 0)) fail(q, 'angles do not make a triangle'); const mx = Math.max(...v.angs), c = mx === 90 ? 'right' : mx > 90 ? 'obtuse' : 'acute'; if (chosen !== `${c} triangle`) fail(q, 'triangle class'); break; }
      case 'symm': expectNum(Q(SYMM[v.shape])); break;
      case 'term': if (!TERMS[chosen] || !TERMS[chosen].test(v.d)) fail(q, 'term'); break;
      case 'fig': { const f = q.fig;
        if (f.kind === 'fracbar' || f.kind === 'pie') { if (q.ans !== `${f.n}/${f.d}`) fail(q, 'shaded fraction'); }
        else if (f.kind === 'grid') expectNum(Q(f.c * f.r));
        else if (f.kind === 'bars') { const txt = q.q.toLowerCase(); const found = f.labels.map((l, i) => [txt.indexOf(l.toLowerCase()), i]).filter((p) => p[0] >= 0).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
          if (found.length !== 2) fail(q, 'bar labels in stem'); else { const [i, j] = found; expectNum(Q(/more/.test(txt) ? f.vals[i] - f.vals[j] : f.vals[i] + f.vals[j])); } }
        else if (f.kind === 'lineplot') { const m = q.q.match(/\[\[(\d)\/8\]\]/); expectNum(Q(m ? f.vals[+m[1]] : f.vals.reduce((s, x) => s + x, 0))); }
        else fail(q, 'unknown figure check'); break; }
      default: auto--; checkedBy[K]--; fail(q, 'no automatic check for kind ' + K);
    }
    // typed fraction answers with mode 'exact' must not be reducible trickery
    if (q.type === 'num' && /\//.test(q.ans) && !q.mode) fail(q, 'fraction answer needs a mode');
  } catch (e) { fail(q, 'error: ' + e.message); }
}

const byTopic = {}; BANK.forEach((q) => { const k = `G${q.g} · ${q.topic}`; byTopic[k] = (byTopic[k] || 0) + 1; });
console.log(`${BANK.length} questions, ${auto} answers recomputed automatically.`);
console.log('By topic:', byTopic);
console.log('Checks used:', checkedBy);
if (errors.length) { console.log(`\n${errors.length} PROBLEMS:`); errors.slice(0, 80).forEach((e) => console.log('  ' + e)); process.exit(1); }
console.log('All checks passed: answers recomputed, no duplicates.');
