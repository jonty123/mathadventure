#!/usr/bin/env node
/* ──────────────────────────────────────────────────────────────────────────
   Builds state-test/g34-math-bank.js — a FIXED bank of original Grade 3 and
   Grade 4 math questions (Common Core 3.OA, 3.NBT, 3.NF, 3.MD, 3.G and
   4.OA, 4.NBT, 4.NF, 4.MD, 4.G), in the style of short online quizzes.

   The output is deterministic (seeded), so re-running gives the same bank.
   Every question carries a `v` (verify) record that tools/g34-bank/verify.js
   uses to recompute the answer independently.

   Run:   node tools/g34-bank/build.cjs && node tools/g34-bank/verify.cjs
   ────────────────────────────────────────────────────────────────────────── */
'use strict';
const fs = require('fs');
const path = require('path');

function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const R = mulberry32(20261212);
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = (arr) => arr[Math.floor(R() * arr.length)];
function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const F = (n, d) => `[[${n}/${d}]]`;            // fraction marker, drawn as a stacked fraction in the app
const fmt = (n) => n.toLocaleString('en-US');
const NAMES = ['Ava', 'Liam', 'Maya', 'Noah', 'Priya', 'Leo', 'Zoe', 'Omar', 'Lily', 'Ethan', 'Sofia', 'Ben', 'Aria', 'Jack', 'Nina', 'Sam', 'Ruby', 'Max', 'Kai', 'Elena', 'Dev', 'Hana', 'Luca', 'Mia', 'Theo', 'Isla', 'Arjun', 'Grace'];
const name = () => pick(NAMES);
const twoNames = () => { const a = name(); let b = name(); while (b === a) b = name(); return [a, b]; };
const ord = (n) => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n);
const SYM = ['&gt;', '&lt;', '='];
const symOf = (a, b) => (a > b ? 0 : a < b ? 1 : 2);   // index into SYM
const fcmp = (a, b, c, d) => symOf(a * d, c * b);       // compare a/b with c/d

// multiple choice from a correct answer + distractors (text); returns {opts, ans}
function mc(correct, distractors, n = 4) {
  const seen = new Set([correct]); const ds = [];
  for (const d of distractors) { if (!seen.has(d)) { seen.add(d); ds.push(d); } if (ds.length >= n - 1) break; }
  if (ds.length < n - 1) return null;
  const opts = shuffle([correct, ...ds]);
  return { opts, ans: opts.indexOf(correct) };
}
function numDistractors(x, spread, extra = []) {
  const out = extra.filter((v) => v > 0 && v !== x);
  let guard = 0;
  while (out.length < 8 && guard++ < 200) { const v = x + pick([-1, 1]) * ri(1, spread); if (v > 0 && v !== x && !out.includes(v)) out.push(v); }
  return shuffle(out.slice(0, 3)).concat(out.slice(3));
}
const mcNum = (x, spread, extra, f = fmt) => { const ds = numDistractors(x, spread, extra); const m = mc(f(x), ds.map(f)); return m; };
// select-all from [[text, ok], …]
function multi(pairs) { const s = shuffle(pairs); return { opts: s.map((p) => p[0]), ans: s.map((p, i) => (p[1] ? i : -1)).filter((i) => i >= 0) }; }

// ═══════════════════════════════════════════════════════════════════════════
const BANK = [];
const SIGS = new Set();
const STEMS = new Set();
const SHORT = [];
const norm = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
function gen(skill, quota, base, fn) {
  let made = 0, tries = 0;
  while (made < quota && tries < quota * 80) {
    tries++;
    const it = fn(); if (!it) continue;
    const sig = skill + '|' + it.sig;
    const key = norm(it.q + '|' + (it.opts || []).join('|') + '|' + JSON.stringify(it.fig || null));
    if (SIGS.has(sig) || STEMS.has(key)) continue;
    SIGS.add(sig); STEMS.add(key);
    delete it.sig;
    BANK.push(Object.assign({ skill }, base, it));
    made++;
  }
  if (made < quota) SHORT.push(`${skill}: ${made}/${quota}`);
}
const G3 = (topic, std) => ({ g: 3, topic, std });
const G4 = (topic, std) => ({ g: 4, topic, std });
const MD = 'Multiplication & division', CF = 'Comparing fractions', FR = 'Fractions', FO = 'Fraction operations & decimals', PV = 'Place value & rounding', ME = 'Measurement & data', GE = 'Geometry';

// ═══════════════════════════════════════════════════════════════════════════
//  GRADE 3 — MULTIPLICATION & DIVISION
// ═══════════════════════════════════════════════════════════════════════════
gen('g3-mult-fact', 30, G3(MD, '3.OA.C.7'), () => {
  const a = ri(2, 10), b = ri(2, 10); if (a < 3 && b < 3) return null;
  return { sig: [Math.min(a, b), Math.max(a, b)].join('x'), type: 'num', q: `<p>What is ${a} × ${b}?</p>`, ans: String(a * b),
    exp: `${a} × ${b} means ${a} groups of ${b}. Skip count by ${b} ${ord(a)} times: ${Array.from({ length: a }, (_, k) => b * (k + 1)).join(', ')}. So ${a} × ${b} = ${a * b}.`, v: { k: 'val', e: `${a}*${b}` } };
});
gen('g3-div-fact', 28, G3(MD, '3.OA.C.7'), () => {
  const a = ri(2, 10), b = ri(2, 10), c = a * b;
  return { sig: `${c}/${a}`, type: 'num', q: `<p>What is ${c} ÷ ${a}?</p>`, ans: String(b),
    exp: `Think of the related multiplication fact: ${a} × ? = ${c}. Since ${a} × ${b} = ${c}, ${c} ÷ ${a} = ${b}.`, v: { k: 'val', e: `${c}/${a}` } };
});
gen('g3-missing-factor', 18, G3(MD, '3.OA.A.4'), () => {
  const a = ri(2, 10), b = ri(2, 10), c = a * b, first = R() < 0.5;
  const eq = first ? `? × ${b} = ${c}` : `${a} × ? = ${c}`; const x = first ? a : b, other = first ? b : a;
  return { sig: eq, type: 'num', q: `<p>What number makes the equation true?</p><p class="big">${eq}</p>`, ans: String(x),
    exp: `Ask: what number times ${other} is ${c}? That is the same as ${c} ÷ ${other} = ${x}. Check: ${first ? `${x} × ${b}` : `${a} × ${x}`} = ${c}.`, v: { k: 'val', e: `${c}/${other}` } };
});
const GROUPS = [
  ['boxes', 'crayons', 'Each box has'], ['bags', 'apples', 'Each bag holds'], ['rows', 'chairs', 'Each row has'], ['packs', 'stickers', 'Each pack has'],
  ['vases', 'flowers', 'Each vase holds'], ['plates', 'cookies', 'Each plate has'], ['teams', 'players', 'Each team has'], ['shelves', 'books', 'Each shelf holds'],
  ['tanks', 'fish', 'Each tank has'], ['cartons', 'eggs', 'Each carton holds'], ['jars', 'marbles', 'Each jar has'], ['trays', 'muffins', 'Each tray holds']];
gen('g3-mult-word', 24, G3(MD, '3.OA.A.3'), () => {
  const [gr, it, each] = pick(GROUPS), a = ri(3, 9), b = ri(3, 10), who = name();
  const m = mcNum(a * b, 6, [a + b, a * b + b, a * b - a, a * (b + 1)]); if (!m) return null;
  return { sig: `${gr}${a}x${b}`, type: 'mcq', q: `<p>${who} has ${a} ${gr}. ${each} ${b} ${it}.</p><p>How many ${it} does ${who} have in all?</p>`, ...m,
    exp: `There are ${a} equal groups of ${b}, so multiply: ${a} × ${b} = ${a * b} ${it}. Adding ${a} + ${b} would not count every ${it.slice(0, -1)}.`, v: { k: 'val', e: `${a}*${b}` } };
});
gen('g3-div-word', 24, G3(MD, '3.OA.A.3'), () => {
  const [gr, it] = pick(GROUPS), a = ri(2, 9), b = ri(3, 10), c = a * b, who = name(), share = R() < 0.5;
  const q = share ? `<p>${who} puts ${c} ${it} into ${a} ${gr}. Each of the ${gr} gets the same number of ${it}.</p><p>How many ${it} go in each of the ${gr}?</p>`
    : `<p>${who} has ${c} ${it}. ${who} puts ${b} ${it} in each of the ${gr}.</p><p>How many ${gr} does ${who} need?</p>`;
  const x = share ? b : a, by = share ? a : b;
  return { sig: `${gr}${c}/${by}`, type: 'num', q, ans: String(x),
    exp: `Split ${c} into groups ${share ? `— ${a} equal groups` : `of ${b}`}: ${c} ÷ ${by} = ${x}. Check: ${x} × ${by} = ${c}.`, v: { k: 'val', e: `${c}/${by}` } };
});
gen('g3-array', 16, G3(MD, '3.OA.A.1'), () => {
  const r = ri(2, 6), c = ri(3, 9); if (r === c) return null;
  const m = mc(`${r} × ${c}`, [`${r} + ${c}`, `${r} × ${c + 1}`, `${r + 1} × ${c}`, `${r} + ${r} + ${c}`, `${c} − ${r}`]); if (!m) return null;
  return { sig: `${r}x${c}`, type: 'mcq', q: `<p>Which expression tells how many dots are in this array?</p>`, fig: { kind: 'array', r, c }, ...m,
    exp: `The array has ${r} rows with ${c} dots in each row: ${r} × ${c} = ${r * c} dots.`, v: { k: 'exprs', target: r * c } };
});
gen('g3-equal-exprs', 16, G3(MD, '3.OA.B.5'), () => {
  const a = ri(3, 9), b = ri(3, 9); if (a === b) return null; const p = a * b;
  const pairs = [[`${b} × ${a}`, true], [`${a} × ${b - 1} + ${a}`, true], [`${a} + ${b}`, false], [`${a} × ${b} + ${b}`, false], [`${p} ÷ ${a} × ${a}`, true], [`${a + 1} × ${b}`, false]];
  const m = multi(shuffle(pairs).slice(0, 5));
  if (!m.ans.length) return null;
  return { sig: `${a}x${b}`, type: 'multi', q: `<p>Select <b>all</b> the expressions that are equal to ${a} × ${b}.</p>`, ...m,
    exp: `${a} × ${b} = ${p}. Changing the order (${b} × ${a}) keeps the product the same, and ${a} × ${b - 1} + ${a} adds back the missing group of ${a}. Work out each expression and keep the ones that equal ${p}.`, v: { k: 'set', vals: m.opts, rule: { op: 'eq', ref: `${p}` } } };
});
gen('g3-two-step', 20, G3(MD, '3.OA.D.8'), () => {
  const who = name(), t = pick([0, 1, 2]);
  if (t === 0) { const p = ri(3, 8), e = ri(4, 9), g = ri(2, p * e - 5); const x = p * e - g;
    return { sig: `a${p}${e}${g}`, type: 'num', q: `<p>${who} buys ${p} packs of cards. Each pack has ${e} cards. ${who} gives ${g} cards to a friend.</p><p>How many cards does ${who} have left?</p>`, ans: String(x), exp: `First multiply to find all the cards: ${p} × ${e} = ${p * e}. Then subtract the cards given away: ${p * e} − ${g} = ${x}.`, v: { k: 'val', e: `${p}*${e}-${g}` } }; }
  if (t === 1) { const a = ri(12, 40), b = ri(10, 40), k = pick([2, 3, 4, 5]); if ((a + b) % k) return null; const x = (a + b) / k;
    return { sig: `b${a}${b}${k}`, type: 'num', q: `<p>A class collects ${a} cans on Monday and ${b} cans on Tuesday. The cans are put into ${k} equal boxes.</p><p>How many cans are in each box?</p>`, ans: String(x), exp: `Add first: ${a} + ${b} = ${a + b} cans. Then share into ${k} boxes: ${a + b} ÷ ${k} = ${x}.`, v: { k: 'val', e: `(${a}+${b})/${k}` } }; }
  const c = ri(3, 9), pr = ri(2, 9), have = c * pr + ri(1, 20); const x = have - c * pr;
  return { sig: `c${c}${pr}${have}`, type: 'num', q: `<p>${who} has $${have}. ${who} buys ${c} notebooks that cost $${pr} each.</p><p>How many dollars does ${who} have left?</p>`, ans: String(x), exp: `The notebooks cost ${c} × $${pr} = $${c * pr}. Then $${have} − $${c * pr} = $${x}.`, v: { k: 'val', e: `${have}-${c}*${pr}` } };
});
gen('g3-times-tens', 18, G3(MD, '3.NBT.A.3'), () => {
  const a = ri(2, 9), t = ri(2, 9) * 10;
  return { sig: `${a}x${t}`, type: 'num', q: `<p>What is ${a} × ${t}?</p>`, ans: String(a * t),
    exp: `${a} × ${t} = ${a} × ${t / 10} tens = ${a * t / 10} tens = ${a * t}.`, v: { k: 'val', e: `${a}*${t}` } };
});
gen('g3-related-fact', 14, G3(MD, '3.OA.B.6'), () => {
  const a = ri(2, 9), b = ri(2, 9); if (a === b) return null; const c = a * b;
  const m = mc(`${c} ÷ ${a} = ${b}`, [`${c} − ${a} = ${b}`, `${a} ÷ ${b} = ${c}`, `${c} ÷ ${b} = ${a + 1}`, `${b} ÷ ${a} = ${c}`, `${c} + ${a} = ${b}`]); if (!m) return null;
  return { sig: `${a}x${b}`, type: 'mcq', q: `<p>Which division equation is related to ${a} × ${b} = ${c}?</p>`, ...m,
    exp: `Multiplication and division use the same three numbers. ${a} × ${b} = ${c}, so ${c} ÷ ${a} = ${b} and ${c} ÷ ${b} = ${a}.`, v: { k: 'truth', target: true } };
});
gen('g3-distributive', 14, G3(MD, '3.OA.B.5'), () => {
  const a = ri(3, 9), b = ri(6, 9), s = ri(2, b - 2), x = b - s;
  return { sig: `${a}x${b}s${s}`, type: 'num', q: `<p>${a} × ${b} = (${a} × ${s}) + (${a} × ?)</p><p>What number goes in place of the question mark?</p>`, ans: String(x),
    exp: `Break ${b} into ${s} + ${x}. Then ${a} × ${b} = ${a} × ${s} + ${a} × ${x} = ${a * s} + ${a * x} = ${a * b}.`, v: { k: 'val', e: `${b}-${s}` } };
});
gen('g3-mult-pattern', 10, G3(MD, '3.OA.D.9'), () => {
  const step = ri(3, 9), st = step * ri(1, 3), seq = [0, 1, 2, 3].map((k) => st + k * step), miss = ri(1, 3), x = seq[miss];
  const shown = seq.map((v, k) => (k === miss ? '?' : v)).concat([seq[3] + step]);
  return { sig: `${st}+${step}m${miss}`, type: 'num', q: `<p>What number is missing from the pattern?</p><p class="big">${shown.join(', ')}</p>`, ans: String(x),
    exp: `The pattern adds ${step} each time (skip counting by ${step}). ${seq[miss - 1]} + ${step} = ${x}.`, v: { k: 'val', e: `${seq[miss - 1]}+${step}` } };
});

// ═══════════════════════════════════════════════════════════════════════════
//  GRADE 3 — FRACTIONS (understanding)
// ═══════════════════════════════════════════════════════════════════════════
gen('g3-shaded', 22, G3(FR, '3.NF.A.1'), () => {
  const d = pick([2, 3, 4, 6, 8]), n = ri(1, d - 1), kind = pick(['fracbar', 'pie']);
  return { sig: `${kind}${n}/${d}`, type: 'num', mode: 'value', q: `<p>What fraction of the shape is shaded?</p><p class="hint">Use the fraction key to type your answer.</p>`, fig: { kind, n, d }, ans: `${n}/${d}`,
    exp: `The whole is cut into ${d} equal parts, so the bottom number (denominator) is ${d}. ${n} part${n > 1 ? 's are' : ' is'} shaded, so the top number (numerator) is ${n}: ${n}/${d}.`, v: { k: 'fig' } };
});
gen('g3-numberline', 18, G3(FR, '3.NF.A.2'), () => {
  const d = pick([2, 3, 4, 6, 8]), max = pick([1, 1, 2]), n = ri(1, d * max - 1); if (n % d === 0) return null;
  const m = mc(F(n, d), [F(n + 1, d), F(n, d + 1), F(d, n), F(Math.max(1, n - 1), d), F(n, d * max + 1)].filter((s) => s !== F(n, d))); if (!m) return null;
  return { sig: `${n}/${d}m${max}`, type: 'mcq', q: `<p>What fraction is shown by the point on the number line?</p>`, fig: { kind: 'nl', d, max, dot: n }, ...m,
    exp: `Each whole on this number line is split into ${d} equal parts, so each part is 1/${d}. The point is ${n} part${n > 1 ? 's' : ''} from 0, so it is at ${n}/${d}.`, v: { k: 'val', e: `${n}/${d}` } };
});
gen('g3-unit-count', 12, G3(FR, '3.NF.A.1'), () => {
  const d = pick([3, 4, 5, 6, 8, 10]), n = ri(2, d);
  return { sig: `${n}/${d}`, type: 'num', q: `<p>How many copies of ${F(1, d)} make ${F(n, d)}?</p>`, ans: String(n),
    exp: `${n}/${d} means ${n} parts that are each 1/${d}. So it takes ${n} copies of 1/${d}.`, v: { k: 'val', e: `(${n}/${d})/(1/${d})` } };
});
gen('g3-whole-frac', 12, G3(FR, '3.NF.A.3c'), () => {
  const t = R() < 0.5;
  if (t) { const d = pick([2, 3, 4, 6, 8]); const m = mc(F(d, d), [F(1, d), F(d - 1, d), F(d, d + 1), F(1, 1 + d), F(d + 1, d)]); if (!m) return null;
    return { sig: `one${d}`, type: 'mcq', q: `<p>Which fraction is equal to 1 whole?</p>`, ...m, exp: `A fraction equals 1 when the top and bottom numbers are the same: ${d}/${d} means all ${d} of ${d} equal parts.`, v: { k: 'val', e: '1' } }; }
  const w = ri(2, 8); const m = mc(F(w, 1), [F(1, w), F(w, w), F(w + 1, 1), F(w, 2)]); if (!m) return null;
  return { sig: `w${w}`, type: 'mcq', q: `<p>Which fraction is equal to ${w}?</p>`, ...m, exp: `${w}/1 means ${w} wholes, each split into 1 part. So ${w}/1 = ${w}. (${w}/${w} is only 1.)`, v: { k: 'val', e: `${w}` } };
});
const FOODS = [['pizza', 'slices'], ['pie', 'pieces'], ['cake', 'pieces'], ['sandwich', 'pieces'], ['garden', 'sections'], ['chocolate bar', 'pieces'], ['poster', 'parts'], ['quilt', 'squares']];
gen('g3-frac-word', 16, G3(FR, '3.NF.A.1'), () => {
  const [f, p] = pick(FOODS), d = pick([3, 4, 6, 8]), n = ri(1, d - 1), who = name(), verb = f === 'garden' ? 'plants carrots in' : f === 'poster' ? 'colors' : f === 'quilt' ? 'sews' : 'eats';
  return { sig: `${f}${n}/${d}`, type: 'num', mode: 'value', q: `<p>A ${f} is cut into ${d} equal ${p}. ${who} ${verb} ${n} of the ${p}.</p><p>What fraction of the ${f} is that?</p>`, ans: `${n}/${d}`,
    exp: `There are ${d} equal ${p} in the whole ${f}, so the denominator is ${d}. ${who} used ${n} of them, so the fraction is ${n}/${d}.`, v: { k: 'val', e: `${n}/${d}` } };
});
gen('g3-partition', 12, G3(FR, '3.G.A.2'), () => {
  const d = pick([2, 3, 4, 6, 8]), shape = pick(['rectangle', 'circle']);
  const m = mc(F(1, d), [F(d, 1), F(1, d + 1), F(1, d - 1 || 3), F(2, d), F(d - 1, d)].filter((s) => s !== F(1, d))); if (!m) return null;
  return { sig: `${shape}${d}`, type: 'mcq', q: `<p>This ${shape} is split into ${d} equal parts. What fraction of the whole ${shape} is <b>one</b> part?</p>`, fig: { kind: shape === 'circle' ? 'pie' : 'fracbar', n: 0, d }, ...m,
    exp: `When a whole is split into ${d} equal parts, each part is 1/${d} of the whole.`, v: { k: 'val', e: `1/${d}` } };
});

// ═══════════════════════════════════════════════════════════════════════════
//  GRADE 3 — COMPARING & EQUIVALENT FRACTIONS
// ═══════════════════════════════════════════════════════════════════════════
const symMc = (a, b, c, d) => { const opts = ['&gt;', '&lt;', '=']; return { opts, ans: fcmp(a, b, c, d) }; };
gen('g3-cmp-same-den', 18, G3(CF, '3.NF.A.3d'), () => {
  const d = pick([3, 4, 6, 8, 10, 12]), a = ri(1, d), b = ri(1, d); if (a === b) return null;
  return { sig: `${a}/${d}v${b}`, type: 'mcq', q: `<p>Which symbol makes this true?</p><p class="big">${F(a, d)} ☐ ${F(b, d)}</p>`, ...symMc(a, d, b, d),
    exp: `The parts are the same size (${d}ths), so compare the number of parts: ${a} ${a > b ? 'is more than' : 'is less than'} ${b}. So ${a}/${d} ${a > b ? '>' : '<'} ${b}/${d}.`, v: { k: 'cmp', a: `${a}/${d}`, b: `${b}/${d}` } };
});
gen('g3-cmp-same-num', 18, G3(CF, '3.NF.A.3d'), () => {
  const n = ri(1, 5), d1 = pick([2, 3, 4, 6, 8, 10, 12]), d2 = pick([2, 3, 4, 6, 8, 10, 12]); if (d1 === d2 || n > d1 || n > d2) return null;
  return { sig: `${n}/${d1}v${d2}`, type: 'mcq', q: `<p>Which symbol makes this true?</p><p class="big">${F(n, d1)} ☐ ${F(n, d2)}</p>`, ...symMc(n, d1, n, d2),
    exp: `Both fractions have ${n} part${n > 1 ? 's' : ''}. A whole cut into ${Math.min(d1, d2)} parts has bigger parts than a whole cut into ${Math.max(d1, d2)} parts. So ${n}/${Math.min(d1, d2)} is greater: ${n}/${d1} ${d1 < d2 ? '>' : '<'} ${n}/${d2}.`, v: { k: 'cmp', a: `${n}/${d1}`, b: `${n}/${d2}` } };
});
gen('g3-equiv-pick', 14, G3(CF, '3.NF.A.3b'), () => {
  const [n, d] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 2], [2, 4]]), k = pick([2, 3, 4]); if (d * k > 12) return null;
  const right = F(n * k, d * k);
  const m = mc(right, shuffle([F(n + k, d + k), F(n * k, d), F(n, d * k), F(n * k + 1, d * k), F(n * k - 1 || 3, d * k)])); if (!m) return null;
  return { sig: `${n}/${d}k${k}`, type: 'mcq', q: `<p>Which fraction is equal to ${F(n, d)}?</p>`, ...m,
    exp: `Cut every part of ${n}/${d} into ${k} smaller equal parts: there are now ${d * k} parts and ${n * k} are shaded. So ${n}/${d} = ${n * k}/${d * k}. Adding the same number to the top and bottom does not keep a fraction equal.`, v: { k: 'val', e: `${n}/${d}` } };
});
gen('g3-equiv-missing', 14, G3(CF, '3.NF.A.3b'), () => {
  const [n, d] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 6], [5, 6]]), k = pick([2, 3, 4]); if (d * k > 12) return null;
  const top = R() < 0.6;
  return { sig: `${n}/${d}k${k}${top}`, type: 'num', q: `<p>What number goes in place of the question mark?</p><p class="big">${F(n, d)} = ${top ? F('?', d * k) : F(n * k, '?')}</p>`, ans: String(top ? n * k : d * k),
    exp: `${d} × ${k} = ${d * k}, so the parts were each split into ${k}. Multiply the ${top ? 'top' : 'bottom'} by ${k} too: ${top ? n : d} × ${k} = ${top ? n * k : d * k}. So ${n}/${d} = ${n * k}/${d * k}.`, v: { k: 'val', e: top ? `${n}/${d}*${d * k}` : `${n * k}/(${n}/${d})` } };
});
gen('g3-cmp-word', 18, G3(CF, '3.NF.A.3d'), () => {
  const [a, b] = twoNames(), [f, p] = pick(FOODS.filter((x) => !['garden', 'poster', 'quilt'].includes(x[0]))), same = R() < 0.5;
  let n1, d1, n2, d2;
  if (same) { d1 = d2 = pick([4, 6, 8]); n1 = ri(1, d1 - 1); n2 = ri(1, d1 - 1); if (n1 === n2) return null; }
  else { n1 = n2 = ri(1, 3); d1 = pick([2, 3, 4, 6, 8]); d2 = pick([2, 3, 4, 6, 8]); if (d1 === d2 || n1 >= d1 || n2 >= d2) return null; }
  const c = fcmp(n1, d1, n2, d2), opts = [a, b, 'They ate the same amount'];
  return { sig: `${n1}/${d1}v${n2}/${d2}${f}`, type: 'mcq', q: `<p>${a} and ${b} each have a ${f} that is the same size. ${a} eats ${F(n1, d1)} of one ${f}. ${b} eats ${F(n2, d2)} of the other ${f}.</p><p>Who eats more ${f}?</p>`, opts, ans: c === 0 ? 0 : c === 1 ? 1 : 2,
    exp: same ? `The ${f}s are cut into the same size ${p}, so compare the tops: ${Math.max(n1, n2)}/${d1} is more than ${Math.min(n1, n2)}/${d1}.` : `Both ate ${n1} ${p}, but fewer pieces per whole means bigger pieces. ${n1}/${Math.min(d1, d2)} > ${n1}/${Math.max(d1, d2)}.`,
    v: { k: 'cmp', a: `${n1}/${d1}`, b: `${n2}/${d2}`, pick: [0, 1, 2] } };
});
gen('g3-cmp-select', 10, G3(CF, '3.NF.A.3d'), () => {
  const n = 1, ref = pick([3, 4, 6]), ds = shuffle([2, 3, 4, 5, 6, 8, 10, 12].filter((x) => x !== ref)).slice(0, 5);
  const m = multi(ds.map((d) => [F(n, d), d < ref])); if (!m.ans.length || m.ans.length === 5) return null;
  return { sig: `${ref}:${ds.slice().sort((x, y) => x - y).join(',')}`, type: 'multi', q: `<p>Select <b>all</b> the fractions that are greater than ${F(1, ref)}.</p>`, ...m,
    exp: `For unit fractions (top number 1), the smaller the bottom number, the bigger the piece. So 1/d is greater than 1/${ref} only when d is less than ${ref}.`, v: { k: 'set', vals: m.opts, rule: { op: 'gt', ref: `1/${ref}` } } };
});

// ═══════════════════════════════════════════════════════════════════════════
//  GRADE 3 — PLACE VALUE, ROUNDING, ADD & SUBTRACT
// ═══════════════════════════════════════════════════════════════════════════
const roundTo = (n, p) => Math.round(n / p) * p;   // halves round up for positive n
gen('g3-round10', 16, G3(PV, '3.NBT.A.1'), () => {
  const n = ri(11, 989); if (n % 10 === 0) return null;
  return { sig: n, type: 'num', q: `<p>Round ${n} to the nearest ten.</p>`, ans: String(roundTo(n, 10)),
    exp: `${n} is between ${Math.floor(n / 10) * 10} and ${Math.floor(n / 10) * 10 + 10}. The ones digit is ${n % 10}, which is ${n % 10 >= 5 ? '5 or more, so round up' : 'less than 5, so round down'} to ${roundTo(n, 10)}.`, v: { k: 'round', n, p: 10 } };
});
gen('g3-round100', 16, G3(PV, '3.NBT.A.1'), () => {
  const n = ri(101, 989); if (n % 100 === 0) return null;
  return { sig: n, type: 'num', q: `<p>Round ${n} to the nearest hundred.</p>`, ans: String(roundTo(n, 100)),
    exp: `${n} is between ${Math.floor(n / 100) * 100} and ${Math.floor(n / 100) * 100 + 100}. Look at the tens digit: ${Math.floor(n / 10) % 10} is ${Math.floor(n / 10) % 10 >= 5 ? '5 or more, so round up' : 'less than 5, so round down'} to ${roundTo(n, 100)}.`, v: { k: 'round', n, p: 100 } };
});
gen('g3-add1000', 16, G3(PV, '3.NBT.A.2'), () => {
  const a = ri(120, 699), b = ri(105, 999 - a); if ((a % 10) + (b % 10) < 10 && R() < 0.7) return null;
  return { sig: `${a}+${b}`, type: 'num', q: `<p>What is ${a} + ${b}?</p>`, ans: String(a + b),
    exp: `Add by place value: hundreds ${Math.floor(a / 100) * 100} + ${Math.floor(b / 100) * 100} = ${(Math.floor(a / 100) + Math.floor(b / 100)) * 100}, tens and ones ${a % 100} + ${b % 100} = ${(a % 100) + (b % 100)}. Total: ${a + b}.`, v: { k: 'val', e: `${a}+${b}` } };
});
gen('g3-sub1000', 18, G3(PV, '3.NBT.A.2'), () => {
  const a = ri(300, 999), b = ri(110, a - 50); if ((a % 10) >= (b % 10) && R() < 0.7) return null;
  return { sig: `${a}-${b}`, type: 'num', q: `<p>What is ${a} − ${b}?</p>`, ans: String(a - b),
    exp: `${a} − ${b} = ${a - b}. Check by adding: ${a - b} + ${b} = ${a}.`, v: { k: 'val', e: `${a}-${b}` } };
});
gen('g3-round-select', 12, G3(PV, '3.NBT.A.1'), () => {
  const H = ri(2, 9) * 100, cands = shuffle([H - 60, H - 51, H - 50, H - 49, H - 12, H + 8, H + 37, H + 49, H + 50, H + 51, H + 72]).slice(0, 5);
  const m = multi(cands.map((n) => [String(n), roundTo(n, 100) === H])); if (!m.ans.length) return null;
  return { sig: `${H}:${cands.slice().sort().join(',')}`, type: 'multi', q: `<p>Select <b>all</b> the numbers that round to ${H} when rounded to the nearest hundred.</p>`, ...m,
    exp: `A number rounds to ${H} if it is from ${H - 50} up to ${H + 49}. ${H - 50} rounds up to ${H}, and ${H + 50} rounds up to ${H + 100}.`, v: { k: 'set', vals: m.opts, rule: { op: 'roundsTo', ref: H, p: 100 } } };
});
gen('g3-digit-value', 12, G3(PV, '3.NBT.A.1'), () => {
  const n = ri(102, 999), pos = ri(0, 2), dg = Math.floor(n / 10 ** pos) % 10; if (!dg) return null;
  const digits = String(n).split(''); if (digits.filter((x) => x === String(dg)).length > 1) return null;
  const x = dg * 10 ** pos, m = mc(fmt(x), [dg, dg * 10, dg * 100, dg * 1000].filter((v) => v !== x).map(fmt)); if (!m) return null;
  return { sig: `${n}p${pos}`, type: 'mcq', q: `<p>What is the value of the digit ${dg} in ${n}?</p>`, ...m,
    exp: `In ${n}, the ${dg} is in the ${['ones', 'tens', 'hundreds'][pos]} place, so its value is ${dg} × ${10 ** pos} = ${x}.`, v: { k: 'digit', n, d: dg } };
});

// ═══════════════════════════════════════════════════════════════════════════
//  GRADE 3 — MEASUREMENT & DATA
// ═══════════════════════════════════════════════════════════════════════════
const tstr = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
gen('g3-clock', 18, G3(ME, '3.MD.A.1'), () => {
  const h = ri(1, 12), mm = ri(0, 59); if (R() < 0.5 && mm % 5) return null;
  const wrong = [tstr(h, (mm + 5) % 60), tstr(h === 12 ? 1 : h + 1, mm), tstr(Math.floor(mm / 5) || 12, h * 5 % 60), tstr(h, (mm + 55) % 60), tstr(h === 1 ? 12 : h - 1, mm)];
  const m = mc(tstr(h, mm), wrong); if (!m) return null;
  return { sig: tstr(h, mm), type: 'mcq', q: `<p>What time does the clock show?</p>`, fig: { kind: 'clock', h, m: mm }, ...m,
    exp: `The short hand shows the hour: it is ${mm >= 30 ? `past the ${h} (not yet at the next number)` : `at or just past the ${h}`}, so the hour is ${h}. The long hand shows the minutes: count by 5s around the clock${mm % 5 ? ' and then by 1s' : ''} to get ${mm} minutes. The time is ${tstr(h, mm)}.`, v: { k: 'clock', h, m: mm } };
});
const ACTS = ['soccer practice', 'a piano lesson', 'a movie', 'swim class', 'art club', 'a science show', 'baking cookies', 'reading time'];
gen('g3-elapsed', 18, G3(ME, '3.MD.A.1'), () => {
  const who = name(), act = pick(ACTS), h = ri(1, 10), m0 = ri(0, 11) * 5, dur = ri(3, 11) * 5, endM = m0 + dur, eh = h + Math.floor(endM / 60), em = endM % 60;
  if (eh > 12) return null;
  if (R() < 0.5) {
    return { sig: `d${h}${m0}${dur}`, type: 'num', q: `<p>${who} starts ${act} at ${tstr(h, m0)} p.m. It ends at ${tstr(eh, em)} p.m.</p><p>How many minutes long is ${act}?</p>`, ans: String(dur),
      exp: `Count on from ${tstr(h, m0)} to ${tstr(eh, em)}. ${em < m0 ? `From ${tstr(h, m0)} to ${tstr(eh, 0)} is ${60 - m0} minutes, then ${em} more minutes: ${60 - m0} + ${em} = ${dur}.` : `That is ${dur} minutes.`}`, v: { k: 'val', e: `(${eh}*60+${em})-(${h}*60+${m0})` } };
  }
  const m = mc(`${tstr(eh, em)} p.m.`, [`${tstr(eh, (em + 10) % 60)} p.m.`, `${tstr(h, (m0 + dur) % 60)} p.m.`, `${tstr(eh + 1 > 12 ? 1 : eh + 1, em)} p.m.`, `${tstr(eh, (em + 50) % 60)} p.m.`]); if (!m) return null;
  return { sig: `e${h}${m0}${dur}`, type: 'mcq', q: `<p>${who} starts ${act} at ${tstr(h, m0)} p.m. It lasts ${dur} minutes.</p><p>What time does it end?</p>`, ...m,
    exp: `Add ${dur} minutes to ${tstr(h, m0)}. ${endM >= 60 ? `${60 - m0} minutes gets to ${tstr(h + 1, 0)}, then ${dur - (60 - m0)} more minutes is ${tstr(eh, em)}.` : `${m0} + ${dur} = ${endM}, so it ends at ${tstr(eh, em)}.`}`, v: { k: 'endtime', h, m: m0, add: dur } };
});
gen('g3-area-grid', 14, G3(ME, '3.MD.C.6'), () => {
  const c = ri(2, 8), r = ri(2, 6);
  return { sig: `${c}x${r}`, type: 'num', q: `<p>Each small square is 1 square unit. What is the area of the rectangle, in square units?</p>`, fig: { kind: 'grid', c, r }, ans: String(c * r),
    exp: `Count the unit squares, or multiply rows by columns: ${r} rows × ${c} squares in each row = ${c * r} square units.`, v: { k: 'fig' } };
});
gen('g3-area-rect', 14, G3(ME, '3.MD.C.7'), () => {
  const w = ri(2, 10), h = ri(2, 9), u = pick(['cm', 'in.', 'ft', 'm']);
  return { sig: `${Math.min(w, h)}x${Math.max(w, h)}`, type: 'num', q: `<p>What is the area of this rectangle, in square ${u === 'in.' ? 'inches' : u === 'ft' ? 'feet' : u === 'm' ? 'meters' : 'centimeters'}?</p>`, fig: { kind: 'rectdim', w, h, u }, ans: String(w * h),
    exp: `Area of a rectangle = length × width = ${w} × ${h} = ${w * h} square units. (Adding the sides would give the perimeter, not the area.)`, v: { k: 'val', e: `${w}*${h}` } };
});
gen('g3-perim', 14, G3(ME, '3.MD.D.8'), () => {
  const w = ri(2, 12), h = ri(2, 10); if (w === h) return null; const u = pick(['cm', 'in.', 'ft', 'm']);
  return { sig: `${Math.min(w, h)}x${Math.max(w, h)}`, type: 'num', q: `<p>What is the perimeter of this rectangle, in ${u === 'in.' ? 'inches' : u === 'ft' ? 'feet' : u === 'm' ? 'meters' : 'centimeters'}?</p>`, fig: { kind: 'rectdim', w, h, u }, ans: String(2 * (w + h)),
    exp: `Perimeter is the distance all the way around: ${w} + ${h} + ${w} + ${h} = ${2 * (w + h)}.`, v: { k: 'val', e: `2*(${w}+${h})` } };
});
gen('g3-perim-missing', 10, G3(ME, '3.MD.D.8'), () => {
  const w = ri(3, 12), h = ri(2, 9); if (w === h) return null; const P = 2 * (w + h), who = name();
  return { sig: `${w}x${h}`, type: 'num', q: `<p>${who} makes a rectangular garden with a perimeter of ${P} feet. One side is ${w} feet long.</p><p>How long, in feet, is the side next to it?</p>`, ans: String(h),
    exp: `Two sides of ${w} feet use ${2 * w} feet. That leaves ${P} − ${2 * w} = ${2 * h} feet for the other two sides, so each is ${2 * h} ÷ 2 = ${h} feet.`, v: { k: 'val', e: `(${P}-2*${w})/2` } };
});
gen('g3-liquid-mass', 12, G3(ME, '3.MD.A.2'), () => {
  const who = name(), t = pick([0, 1, 2]);
  if (t === 0) { const a = ri(120, 600), b = ri(50, 400);
    return { sig: `m${a}${b}`, type: 'num', q: `<p>A bag of rice has a mass of ${a} grams. A bag of beans has a mass of ${b} grams.</p><p>What is the total mass of the two bags, in grams?</p>`, ans: String(a + b), exp: `Total mass: ${a} + ${b} = ${a + b} grams.`, v: { k: 'val', e: `${a}+${b}` } }; }
  if (t === 1) { const a = ri(12, 40), b = ri(3, a - 2);
    return { sig: `l${a}${b}`, type: 'num', q: `<p>A tank holds ${a} liters of water. ${who} uses ${b} liters to water plants.</p><p>How many liters of water are left in the tank?</p>`, ans: String(a - b), exp: `${a} − ${b} = ${a - b} liters.`, v: { k: 'val', e: `${a}-${b}` } }; }
  const k = ri(3, 8), e = ri(2, 9);
  return { sig: `k${k}${e}`, type: 'num', q: `<p>${who} fills ${k} buckets. Each bucket holds ${e} liters of water.</p><p>How many liters of water is that in all?</p>`, ans: String(k * e), exp: `${k} buckets × ${e} liters = ${k * e} liters.`, v: { k: 'val', e: `${k}*${e}` } };
});
const BARSETS = [['Favorite fruit', ['Apples', 'Bananas', 'Grapes', 'Pears'], (x) => `students chose ${x.toLowerCase()}`, 'students'], ['Pets owned by our class', ['Dogs', 'Cats', 'Fish', 'Birds'], (x) => x.toLowerCase(), 'pets'],
  ['Books read', ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], (x) => `books were read on ${x}`, 'books'], ['Favorite sport', ['Soccer', 'Tennis', 'Swimming', 'Hockey'], (x) => `students chose ${x.toLowerCase()}`, 'students']];
gen('g3-bargraph', 14, G3(ME, '3.MD.B.3'), () => {
  const [title, labels, phr, noun] = pick(BARSETS), scale = pick([2, 5]), vals = labels.map(() => ri(1, 8) * scale);
  if (new Set(vals).size < 4) return null;
  const i = ri(0, 3); let j = ri(0, 3); if (i === j) return null; if (vals[i] < vals[j]) return null;
  const how = R() < 0.5;
  return { sig: `${title}${vals.join(',')}${i}${j}${how}`, type: 'num', q: how ? `<p>Use the bar graph. How many more ${phr(labels[i])} than ${noun === 'books' ? `on ${labels[j]}` : noun === 'pets' ? `${labels[j].toLowerCase()} are there` : labels[j].toLowerCase()}?</p>` : `<p>Use the bar graph. How many ${noun === 'pets' ? `${labels[i].toLowerCase()} and ${labels[j].toLowerCase()} are there` : noun === 'books' ? `books were read on ${labels[i]} and ${labels[j]}` : `students chose ${labels[i].toLowerCase()} or ${labels[j].toLowerCase()}`} altogether?</p>`,
    fig: { kind: 'bars', title, labels, vals, scale }, ans: String(how ? vals[i] - vals[j] : vals[i] + vals[j]),
    exp: `Read each bar using the scale (it counts by ${scale}s): ${labels[i]} = ${vals[i]}, ${labels[j]} = ${vals[j]}. ${how ? `${vals[i]} − ${vals[j]} = ${vals[i] - vals[j]}.` : `${vals[i]} + ${vals[j]} = ${vals[i] + vals[j]}.`}`, v: { k: 'fig' } };
});

// ═══════════════════════════════════════════════════════════════════════════
//  SHAPES (facts shared by grades 3 and 4 — verify.js has its own copy)
// ═══════════════════════════════════════════════════════════════════════════
// sides, right angles (always), pairs of parallel sides (always, min), all sides equal (always), quadrilateral
const SHAPES = {
  triangle: { sides: 3 }, square: { sides: 4, quad: 1, right: 4, par: 2, eq: 1 }, rectangle: { sides: 4, quad: 1, right: 4, par: 2 },
  rhombus: { sides: 4, quad: 1, par: 2, eq: 1 }, parallelogram: { sides: 4, quad: 1, par: 2 }, trapezoid: { sides: 4, quad: 1, par: 1 },
  pentagon: { sides: 5 }, hexagon: { sides: 6 }, octagon: { sides: 8 }
};
const SN = Object.keys(SHAPES);
const art = (s) => (/^[aeiou]/.test(s) ? 'an' : 'a');
gen('g3-quad-select', 16, G3(GE, '3.G.A.1'), () => {
  const set = shuffle(SN).slice(0, 5); const m = multi(set.map((s) => [s, !!SHAPES[s].quad])); if (!m.ans.length || m.ans.length === 5) return null;
  return { sig: set.slice().sort().join(','), type: 'multi', q: `<p>Select <b>all</b> the shapes that are quadrilaterals.</p>`, ...m,
    exp: `A quadrilateral is any shape with exactly 4 straight sides. Squares, rectangles, rhombuses, parallelograms and trapezoids are all quadrilaterals. Triangles, pentagons, hexagons and octagons are not.`, v: { k: 'shapeSet', prop: 'quad' } };
});
gen('g3-right-select', 12, G3(GE, '3.G.A.1'), () => {
  const set = shuffle(SN.filter((s) => SHAPES[s].quad)).slice(0, 4).concat(pick(['triangle', 'hexagon', 'pentagon'])); const m = multi(set.map((s) => [s, !!SHAPES[s].right]));
  if (!m.ans.length) return null;
  return { sig: set.slice().sort().join(','), type: 'multi', q: `<p>Select <b>all</b> the shapes that <b>always</b> have 4 right angles.</p>`, ...m,
    exp: `Only squares and rectangles always have 4 right angles. A rhombus, parallelogram or trapezoid can have slanted corners.`, v: { k: 'shapeSet', prop: 'right' } };
});
const SHAPE_DESC = [
  ['square', 'It has 4 sides that are all the same length and 4 right angles.'],
  ['rectangle', 'It has 4 right angles, and its opposite sides are the same length, but not all of its sides are the same length.'],
  ['rhombus', 'It has 4 sides that are all the same length, but its angles are not right angles.'],
  ['trapezoid', 'It has 4 sides and exactly one pair of parallel sides.'],
  ['triangle', 'It has 3 sides and 3 angles.'], ['pentagon', 'It has 5 sides and 5 angles.'], ['hexagon', 'It has 6 sides and 6 angles.'], ['octagon', 'It has 8 sides and 8 angles.'],
  ['parallelogram', 'It has 4 sides, two pairs of parallel sides, and no right angles. Its sides are not all the same length.']];
gen('g3-shape-name', 18, G3(GE, '3.G.A.1'), () => {
  const [s, d] = pick(SHAPE_DESC), withFig = R() < 0.5;
  const m = mc(s, shuffle(SN.filter((x) => x !== s))); if (!m) return null;
  return { sig: `${s}${withFig}`, type: 'mcq', q: withFig ? `<p>What is the best name for this shape?</p>` : `<p>A shape is described below.</p><p>${d}</p><p>What is the best name for the shape?</p>`, fig: withFig ? { kind: 'poly', shape: s } : undefined, ...m,
    exp: `${d.replace(/^It/, `${art(s) === 'an' ? 'An' : 'A'} ${s}`)}`, v: { k: 'shapeName', shape: s } };
});
gen('g3-sides-total', 14, G3(GE, '3.G.A.1'), () => {
  const a = pick(SN), b = pick(SN); if (a === b) return null; const ka = ri(1, 3), kb = ri(1, 2);
  const x = ka * SHAPES[a].sides + kb * SHAPES[b].sides;
  return { sig: [a, ka, b, kb].join(), type: 'num', q: `<p>${name()} draws ${ka} ${a}${ka > 1 ? 's' : ''} and ${kb} ${b}${kb > 1 ? 's' : ''}.</p><p>How many sides are there in all?</p>`, ans: String(x),
    exp: `${art(a) === 'an' ? 'An' : 'A'} ${a} has ${SHAPES[a].sides} sides and ${art(b)} ${b} has ${SHAPES[b].sides} sides. ${ka} × ${SHAPES[a].sides} + ${kb} × ${SHAPES[b].sides} = ${x}.`, v: { k: 'shapeSides', parts: [[a, ka], [b, kb]] } };
});

// ═══════════════════════════════════════════════════════════════════════════
//  GRADE 4 — MULTIPLICATION & DIVISION
// ═══════════════════════════════════════════════════════════════════════════
gen('g4-mult-1digit', 26, G4(MD, '4.NBT.B.5'), () => {
  const a = pick([ri(12, 99), ri(102, 999), ri(1002, 4999)]), b = ri(3, 9);
  return { sig: `${a}x${b}`, type: 'num', q: `<p>What is ${fmt(a)} × ${b}?</p>`, ans: String(a * b),
    exp: `Multiply each place by ${b} and add: ${String(a).split('').map((dg, k, arr) => `${+dg * 10 ** (arr.length - 1 - k)} × ${b} = ${fmt(+dg * 10 ** (arr.length - 1 - k) * b)}`).filter((s) => !s.startsWith('0 ')).join('; ')}. Total: ${fmt(a * b)}.`, v: { k: 'val', e: `${a}*${b}` } };
});
gen('g4-mult-2x2', 22, G4(MD, '4.NBT.B.5'), () => {
  const a = ri(11, 49), b = ri(11, 39); if (a % 10 === 0 || b % 10 === 0) return null;
  const t = Math.floor(b / 10) * 10, o = b % 10;
  return { sig: `${Math.min(a, b)}x${Math.max(a, b)}`, type: 'num', q: `<p>What is ${a} × ${b}?</p>`, ans: String(a * b),
    exp: `Split ${b} into ${t} + ${o}: ${a} × ${t} = ${a * t} and ${a} × ${o} = ${a * o}. Add: ${a * t} + ${a * o} = ${fmt(a * b)}.`, v: { k: 'val', e: `${a}*${b}` } };
});
gen('g4-div', 18, G4(MD, '4.NBT.B.6'), () => {
  const b = ri(3, 9), q = ri(12, 199), a = b * q; if (a > 999 && R() < 0.5) return null;
  return { sig: `${a}/${b}`, type: 'num', q: `<p>What is ${fmt(a)} ÷ ${b}?</p>`, ans: String(q),
    exp: `${fmt(a)} ÷ ${b} = ${q}. Check by multiplying: ${q} × ${b} = ${fmt(a)}.`, v: { k: 'val', e: `${a}/${b}` } };
});
gen('g4-div-rem', 14, G4(MD, '4.NBT.B.6'), () => {
  const b = ri(3, 9), q = ri(11, 99), r = ri(1, b - 1), a = b * q + r;
  const m = mc(`${q} R${r}`, [`${q + 1} R${r}`, `${q} R${(r + 1) % b || b - 1}`, `${q - 1} R${r + b > 9 ? r : r + b}`, `${q} R${r + b}`, `${Math.floor(a / 10)} R${a % 10}`].filter((s) => s !== `${q} R${r}`)); if (!m) return null;
  return { sig: `${a}/${b}`, type: 'mcq', q: `<p>What is ${a} ÷ ${b}?</p>`, ...m,
    exp: `${b} × ${q} = ${b * q}, and ${a} − ${b * q} = ${r}. The remainder ${r} is less than ${b}, so the answer is ${q} R${r}.`, v: { k: 'divrem', a, b } };
});
gen('g4-times-as-many', 16, G4(MD, '4.OA.A.2'), () => {
  const [a, b] = twoNames(), k = ri(2, 9), n = ri(3, 12), it = pick(['stickers', 'shells', 'stamps', 'marbles', 'cards', 'points']), back = R() < 0.4;
  if (back) return { sig: `b${k}${n}${it}`, type: 'num', q: `<p>${a} has ${k * n} ${it}. That is ${k} times as many ${it} as ${b} has.</p><p>How many ${it} does ${b} have?</p>`, ans: String(n), exp: `${k * n} is ${k} times ${b}'s amount, so divide: ${k * n} ÷ ${k} = ${n}.`, v: { k: 'val', e: `${k * n}/${k}` } };
  return { sig: `f${k}${n}${it}`, type: 'num', q: `<p>${b} has ${n} ${it}. ${a} has ${k} times as many ${it} as ${b}.</p><p>How many ${it} does ${a} have?</p>`, ans: String(k * n), exp: `"${k} times as many" means multiply: ${k} × ${n} = ${k * n}. (${n} + ${k} would only be ${k} more.)`, v: { k: 'val', e: `${k}*${n}` } };
});
gen('g4-compare-eq', 10, G4(MD, '4.OA.A.1'), () => {
  const k = ri(3, 9), n = ri(3, 9); if (k === n) return null; const p = k * n;
  const m = mc(`${p} = ${k} × ${n}`, [`${p} = ${k} + ${n}`, `${k} = ${p} × ${n}`, `${p} = ${k} + ${p}`, `${n} = ${k} × ${p}`]); if (!m) return null;
  return { sig: `${k}x${n}`, type: 'mcq', q: `<p>Which equation shows "${p} is ${k} times as many as ${n}"?</p>`, ...m,
    exp: `"${k} times as many as ${n}" means ${k} × ${n}, and that equals ${p}: ${p} = ${k} × ${n}.`, v: { k: 'truth', target: true } };
});
const factorsOf = (n) => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };
gen('g4-factors', 14, G4(MD, '4.OA.B.4'), () => {
  const n = pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60, 63, 64, 72]);
  const fs_ = factorsOf(n).filter((x) => x > 1 && x < n), non = [5, 7, 8, 9, 10, 11, 12, 14, 15].filter((x) => n % x);
  const opts = shuffle(fs_).slice(0, ri(2, 3)).concat(shuffle(non).slice(0, 2)); if (opts.length < 4) return null;
  const m = multi(opts.map((x) => [String(x), n % x === 0]));
  return { sig: `${n}:${opts.slice().sort((a, b) => a - b).join(',')}`, type: 'multi', q: `<p>Select <b>all</b> the numbers that are factors of ${n}.</p>`, ...m,
    exp: `A factor divides ${n} with no remainder. Factor pairs of ${n}: ${factorsOf(n).filter((x) => x * x <= n).map((x) => `${x} × ${n / x}`).join(', ')}.`, v: { k: 'set', vals: m.opts, rule: { op: 'factorOf', ref: n } } };
});
const isPrime = (n) => n > 1 && factorsOf(n).length === 2;
gen('g4-prime', 12, G4(MD, '4.OA.B.4'), () => {
  const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], comps = [9, 15, 21, 25, 27, 33, 35, 39, 49, 51, 57, 12, 14, 18, 22];
  const wantPrime = R() < 0.5, right = String(pick(wantPrime ? primes : comps)), others = shuffle(wantPrime ? comps : primes).slice(0, 3).map(String);
  const m = mc(right, others); if (!m) return null;
  return { sig: `${wantPrime}${right}${others.sort().join()}`, type: 'mcq', q: `<p>Which number is ${wantPrime ? 'prime' : 'composite'}?</p>`, ...m,
    exp: `A prime number has exactly two factors: 1 and itself. A composite number has more than two factors. ${right} is ${wantPrime ? `prime — its only factors are 1 and ${right}` : `composite — its factors are ${factorsOf(+right).join(', ')}`}.`, v: { k: wantPrime ? 'prime' : 'composite' } };
});
gen('g4-multiples', 10, G4(MD, '4.OA.B.4'), () => {
  const k = ri(3, 9), good = shuffle([2, 3, 4, 5, 6, 7, 8, 9].map((x) => x * k)).slice(0, ri(2, 3)), bad = [];
  while (bad.length < 2) { const x = ri(10, 80); if (x % k && !bad.includes(x)) bad.push(x); }
  const opts = good.concat(bad), m = multi(opts.map((x) => [String(x), x % k === 0]));
  return { sig: `${k}:${opts.slice().sort((a, b) => a - b).join(',')}`, type: 'multi', q: `<p>Select <b>all</b> the numbers that are multiples of ${k}.</p>`, ...m,
    exp: `Multiples of ${k} are the numbers you land on when you skip count by ${k}: ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((x) => x * k).join(', ')}, …`, v: { k: 'set', vals: m.opts, rule: { op: 'multipleOf', ref: k } } };
});
gen('g4-remainder-word', 12, G4(MD, '4.OA.A.3'), () => {
  const per = pick([4, 5, 6, 8, 9, 12]), total = per * ri(4, 12) + ri(1, per - 1), what = pick([['students', 'van', 'vans', 'seats'], ['cupcakes', 'box', 'boxes', 'spots'], ['books', 'shelf', 'shelves', 'spaces']]);
  const x = Math.ceil(total / per);
  return { sig: `${total}/${per}${what[0]}`, type: 'num', q: `<p>${total} ${what[0]} ${what[0] === 'students' ? 'are going on a trip in' : what[0] === 'books' ? 'need to be put on' : 'need to be packed into'} ${what[2]}. Each ${what[1]} has ${per} ${what[3]}.</p><p>What is the fewest number of ${what[2]} needed so ${what[0] === 'students' ? 'every student gets a seat' : `all of the ${what[0]} fit`}?</p>`, ans: String(x),
    exp: `${total} ÷ ${per} = ${Math.floor(total / per)} R${total % per}. ${Math.floor(total / per)} full ${what[2]} leave ${total % per} left over, and those still need a place, so one more is needed: ${x}.`, v: { k: 'val', e: `${Math.floor(total / per)}+1` } };
});

// ═══════════════════════════════════════════════════════════════════════════
//  GRADE 4 — COMPARING & EQUIVALENT FRACTIONS
// ═══════════════════════════════════════════════════════════════════════════
const D4 = [2, 3, 4, 5, 6, 8, 10, 12, 100];
gen('g4-cmp-diff-den', 28, G4(CF, '4.NF.A.2'), () => {
  const d1 = pick([2, 3, 4, 5, 6, 8, 10, 12]), d2 = pick([2, 3, 4, 5, 6, 8, 10, 12]); if (d1 === d2) return null;
  const n1 = ri(1, d1 - 1), n2 = ri(1, d2 - 1); if (n1 === n2) return null;
  const L = d1 * d2 / gcd(d1, d2); if (L > 24) return null;
  const s = fcmp(n1, d1, n2, d2);
  return { sig: `${n1}/${d1}v${n2}/${d2}`, type: 'mcq', q: `<p>Which symbol makes this true?</p><p class="big">${F(n1, d1)} ☐ ${F(n2, d2)}</p>`, ...symMc(n1, d1, n2, d2),
    exp: `Rename both with a common denominator of ${L}: ${n1}/${d1} = ${n1 * L / d1}/${L} and ${n2}/${d2} = ${n2 * L / d2}/${L}. ${n1 * L / d1} ${['>', '<', '='][s]} ${n2 * L / d2}, so ${n1}/${d1} ${['>', '<', '='][s]} ${n2}/${d2}.`, v: { k: 'cmp', a: `${n1}/${d1}`, b: `${n2}/${d2}` } };
});
gen('g4-cmp-benchmark', 12, G4(CF, '4.NF.A.2'), () => {
  const lo = pick([[1, 3], [2, 5], [3, 8], [1, 4], [2, 6], [4, 10], [5, 12], [1, 5]]), hi = pick([[2, 3], [3, 5], [5, 8], [3, 4], [4, 6], [7, 10], [7, 12], [4, 5]]);
  const sw = R() < 0.5, [a, b] = sw ? [hi, lo] : [lo, hi];
  return { sig: `${a}v${b}`, type: 'mcq', q: `<p>Use ${F(1, 2)} as a benchmark. Which symbol makes this true?</p><p class="big">${F(a[0], a[1])} ☐ ${F(b[0], b[1])}</p>`, ...symMc(a[0], a[1], b[0], b[1]),
    exp: `${lo[0]}/${lo[1]} is less than 1/2 (half of ${lo[1]} is ${lo[1] / 2}), and ${hi[0]}/${hi[1]} is more than 1/2 (half of ${hi[1]} is ${hi[1] / 2}). So ${a[0]}/${a[1]} ${sw ? '>' : '<'} ${b[0]}/${b[1]}.`, v: { k: 'cmp', a: `${a[0]}/${a[1]}`, b: `${b[0]}/${b[1]}` } };
});
gen('g4-equiv-missing', 18, G4(CF, '4.NF.A.1'), () => {
  const d = pick([2, 3, 4, 5, 6, 8, 10]), n = ri(1, d - 1); if (gcd(n, d) > 1) return null; const k = ri(2, 6); if (d * k > 60) return null;
  const top = R() < 0.6;
  return { sig: `${n}/${d}k${k}${top}`, type: 'num', q: `<p>What number goes in place of the question mark?</p><p class="big">${F(n, d)} = ${top ? F('?', d * k) : F(n * k, '?')}</p>`, ans: String(top ? n * k : d * k),
    exp: `${top ? `${d} × ${k} = ${d * k}` : `${n} × ${k} = ${n * k}`}, so multiply the ${top ? 'numerator' : 'denominator'} by ${k} too: ${top ? `${n} × ${k} = ${n * k}` : `${d} × ${k} = ${d * k}`}. ${n}/${d} = ${n * k}/${d * k}.`, v: { k: 'val', e: top ? `${n}/${d}*${d * k}` : `${n * k}/(${n}/${d})` } };
});
gen('g4-equiv-select', 16, G4(CF, '4.NF.A.1'), () => {
  const d = pick([2, 3, 4, 5, 6]), n = ri(1, d - 1); if (gcd(n, d) > 1) return null;
  const good = shuffle([2, 3, 4, 5].map((k) => [n * k, d * k])).slice(0, ri(2, 3)), bad = shuffle([[n + 1, d + 1], [n + 2, d + 2], [n * 2, d * 3], [d, n * 3], [n * 3, d * 2], [n + d, d * 2]]).filter((p) => p[0] * d !== p[1] * n && p[0] > 0).slice(0, 2);
  const opts = good.concat(bad); const m = multi(opts.map((p) => [F(p[0], p[1]), p[0] * d === p[1] * n]));
  return { sig: `${n}/${d}:${opts.map((p) => p.join('/')).sort().join(',')}`, type: 'multi', q: `<p>Select <b>all</b> the fractions that are equivalent to ${F(n, d)}.</p>`, ...m,
    exp: `A fraction is equivalent to ${n}/${d} if you can multiply the top AND bottom of ${n}/${d} by the same number to get it — for example ${n}/${d} = ${n * 2}/${d * 2} = ${n * 3}/${d * 3}. Adding the same number to top and bottom does not work.`, v: { k: 'set', vals: m.opts, rule: { op: 'eq', ref: `${n}/${d}` } } };
});
gen('g4-order', 14, G4(CF, '4.NF.A.2'), () => {
  const pool = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 6], [5, 6], [3, 8], [5, 8], [7, 8], [3, 10], [7, 10], [5, 12], [7, 12]];
  const fr = shuffle(pool).slice(0, 3); if (new Set(fr.map((f) => f[0] / f[1])).size < 3) return null;
  const asc = fr.slice().sort((a, b) => a[0] / a[1] - b[0] / b[1]); const show = (l) => l.map((f) => F(f[0], f[1])).join(', ');
  const wrongs = [[asc[2], asc[1], asc[0]], [asc[1], asc[0], asc[2]], [asc[0], asc[2], asc[1]], [asc[2], asc[0], asc[1]]];
  const m = mc(show(asc), wrongs.map(show)); if (!m) return null;
  return { sig: asc.map((f) => f.join('/')).join(','), type: 'mcq', q: `<p>Which list shows the fractions in order from <b>least to greatest</b>?</p><p class="big">${show(fr)}</p>`, ...m,
    exp: `Compare using benchmarks or common denominators: ${asc.map((f) => `${f[0]}/${f[1]} ≈ ${Math.round(100 * f[0] / f[1])} hundredths`).join(', ')}. So the order is ${asc.map((f) => f.join('/')).join(' < ')}.`, v: { k: 'order', lists: m.opts } };
});
gen('g4-cmp-word', 14, G4(CF, '4.NF.A.2'), () => {
  const [a, b] = twoNames(), d1 = pick([3, 4, 5, 6, 8, 10, 12]), d2 = pick([3, 4, 5, 6, 8, 10, 12]); if (d1 === d2) return null;
  const n1 = ri(1, d1 - 1), n2 = ri(1, d2 - 1), L = d1 * d2 / gcd(d1, d2); if (L > 24 || n1 * d2 === n2 * d1) return null;
  const ctx = pick([['ran', 'mile'], ['walked', 'kilometer'], ['swam', 'mile'], ['biked', 'mile']]), c = fcmp(n1, d1, n2, d2);
  return { sig: `${n1}/${d1}v${n2}/${d2}`, type: 'mcq', q: `<p>${a} ${ctx[0]} ${F(n1, d1)} of a ${ctx[1]}. ${b} ${ctx[0]} ${F(n2, d2)} of a ${ctx[1]}.</p><p>Who ${ctx[0]} farther?</p>`, opts: [a, b], ans: c === 0 ? 0 : 1,
    exp: `Use a common denominator of ${L}: ${n1}/${d1} = ${n1 * L / d1}/${L} and ${n2}/${d2} = ${n2 * L / d2}/${L}. ${c === 0 ? a : b} went farther.`, v: { k: 'cmp', a: `${n1}/${d1}`, b: `${n2}/${d2}`, pick: [0, 1, -1] } };
});

// ═══════════════════════════════════════════════════════════════════════════
//  GRADE 4 — FRACTION OPERATIONS & DECIMALS
// ═══════════════════════════════════════════════════════════════════════════
gen('g4-add-like', 16, G4(FO, '4.NF.B.3a'), () => {
  const d = pick([3, 4, 5, 6, 8, 10, 12]), a = ri(1, d - 1), b = ri(1, d - 1);
  return { sig: `${a}+${b}/${d}`, type: 'num', mode: 'value', q: `<p>What is ${F(a, d)} + ${F(b, d)}?</p>`, ans: `${a + b}/${d}`,
    exp: `The denominators are the same, so add the numerators and keep the denominator: ${a} + ${b} = ${a + b}, so the sum is ${a + b}/${d}.${a + b >= d ? ` That is ${a + b === d ? '1 whole' : `more than 1 whole (${a + b}/${d} = ${Math.floor((a + b) / d)} ${(a + b) % d ? `and ${(a + b) % d}/${d}` : ''})`}.` : ''} Do not add the denominators.`, v: { k: 'val', e: `${a}/${d}+${b}/${d}` } };
});
gen('g4-sub-like', 16, G4(FO, '4.NF.B.3a'), () => {
  const d = pick([3, 4, 5, 6, 8, 10, 12]), a = ri(2, d + 3), b = ri(1, a - 1);
  return { sig: `${a}-${b}/${d}`, type: 'num', mode: 'value', q: `<p>What is ${F(a, d)} − ${F(b, d)}?</p>`, ans: `${a - b}/${d}`,
    exp: `Same denominators, so subtract the numerators: ${a} − ${b} = ${a - b}. The answer is ${a - b}/${d}.`, v: { k: 'val', e: `${a}/${d}-${b}/${d}` } };
});
gen('g4-mixed-add', 14, G4(FO, '4.NF.B.3c'), () => {
  const d = pick([3, 4, 5, 6, 8]), w1 = ri(1, 4), w2 = ri(1, 3), a = ri(1, d - 1), b = ri(1, d - 1), sub = R() < 0.4;
  if (sub && (w1 * d + a) <= (w2 * d + b)) return null;
  const tot = sub ? (w1 * d + a) - (w2 * d + b) : (w1 * d + a) + (w2 * d + b), W = Math.floor(tot / d), r = tot % d;
  const mix = (w, n) => (n ? (w ? `${w} ${F(n, d)}` : F(n, d)) : String(w));
  const wrongs = [mix(W + 1, r), mix(W, (r + 1) % d || 1), mix(sub ? w1 - w2 : w1 + w2, sub ? Math.abs(a - b) : a + b), mix(Math.max(0, W - 1), r || 1), `${sub ? w1 - w2 : w1 + w2} ${F(sub ? Math.abs(a - b) : a + b, 2 * d)}`];
  const valOf = (t) => { const mm = t.match(/^(\d+)?\s*(?:\[\[(\d+)\/(\d+)\]\])?$/); return mm ? (+(mm[1] || 0)) + (mm[2] ? mm[2] / mm[3] : 0) : NaN; };
  const m = mc(mix(W, r), wrongs.filter((t) => Math.abs(valOf(t) - tot / d) > 1e-9)); if (!m) return null;
  return { sig: `${w1}${a}${sub ? '-' : '+'}${w2}${b}/${d}`, type: 'mcq', q: `<p>What is ${w1} ${F(a, d)} ${sub ? '−' : '+'} ${w2} ${F(b, d)}?</p>`, ...m,
    exp: `Change to fractions: ${w1} ${a}/${d} = ${w1 * d + a}/${d} and ${w2} ${b}/${d} = ${w2 * d + b}/${d}. ${w1 * d + a} ${sub ? '−' : '+'} ${w2 * d + b} = ${tot}, so ${tot}/${d} = ${W}${r ? ` ${r}/${d}` : ''}.`, v: { k: 'val', e: `(${w1}+${a}/${d})${sub ? '-' : '+'}(${w2}+${b}/${d})`, mixedDen: d } };
});
gen('g4-decompose', 12, G4(FO, '4.NF.B.3b'), () => {
  const d = pick([5, 6, 8, 10, 12]), n = ri(3, d - 1);
  const a = ri(1, n - 1), goods = [`${F(a, d)} + ${F(n - a, d)}`, `${F(1, d)} + `.repeat(Math.min(n, 4) - 1) + F(n - Math.min(n, 4) + 1, d)];
  const bads = [`${F(a, d)} + ${F(n - a, d + d)}`, `${F(a, Math.ceil(d / 2))} + ${F(n - a, Math.floor(d / 2))}`, `${F(n - 1, d)} + ${F(2, d)}`, `${F(a, d)} + ${F(n - a + 1, d)}`];
  const opts = goods.map((g) => [g, true]).concat(shuffle(bads).slice(0, 3).map((b) => [b, false]));
  const m = multi(opts); if (new Set(m.opts).size !== m.opts.length) return null;
  return { sig: `${n}/${d}a${a}`, type: 'multi', q: `<p>Select <b>all</b> the expressions that are equal to ${F(n, d)}.</p>`, ...m,
    exp: `To add fractions with the same denominator, add the numerators. Any sum of ${d}ths whose numerators add up to ${n} equals ${n}/${d}. Sums with different denominators, or numerators that add to something else, do not.`, v: { k: 'set', vals: m.opts, rule: { op: 'eq', ref: `${n}/${d}` } } };
});
gen('g4-whole-x-frac', 16, G4(FO, '4.NF.B.4'), () => {
  const k = ri(2, 9), d = pick([3, 4, 5, 6, 8, 10, 12]), n = ri(1, Math.min(4, d - 1));
  return { sig: `${k}x${n}/${d}`, type: 'num', mode: 'value', q: `<p>What is ${k} × ${F(n, d)}?</p>`, ans: `${k * n}/${d}`,
    exp: `${k} × ${n}/${d} means ${k} groups of ${n}/${d}. Multiply the whole number by the numerator: ${k} × ${n} = ${k * n}. The answer is ${k * n}/${d}.`, v: { k: 'val', e: `${k}*${n}/${d}` } };
});
gen('g4-frac-word', 14, G4(FO, '4.NF.B.3d'), () => {
  const who = name(), d = pick([4, 6, 8, 10, 12]), t = pick([0, 1, 2]);
  if (t === 0) { const a = ri(1, d - 2), b = ri(1, d - 1 - a);
    return { sig: `p${a}${b}${d}`, type: 'num', mode: 'value', q: `<p>${who} paints ${F(a, d)} of a fence in the morning and ${F(b, d)} of the fence in the afternoon.</p><p>What fraction of the fence has ${who} painted?</p>`, ans: `${a + b}/${d}`, exp: `${a}/${d} + ${b}/${d} = ${a + b}/${d}.`, v: { k: 'val', e: `${a}/${d}+${b}/${d}` } }; }
  if (t === 1) { const a = ri(3, d - 1), b = ri(1, a - 1);
    return { sig: `r${a}${b}${d}`, type: 'num', mode: 'value', q: `<p>A ribbon is ${F(a, d)} of a yard long. ${who} cuts off ${F(b, d)} of a yard.</p><p>How long is the ribbon now, in yards?</p>`, ans: `${a - b}/${d}`, exp: `${a}/${d} − ${b}/${d} = ${a - b}/${d} of a yard.`, v: { k: 'val', e: `${a}/${d}-${b}/${d}` } }; }
  const k = ri(2, 6), n = ri(1, 3), dd = pick([3, 4, 5, 8]);
  return { sig: `c${k}${n}${dd}`, type: 'num', mode: 'value', q: `<p>${who} uses ${F(n, dd)} cup of flour for each batch of pancakes. ${who} makes ${k} batches.</p><p>How many cups of flour does ${who} use?</p>`, ans: `${k * n}/${dd}`, exp: `${k} × ${n}/${dd} = ${k * n}/${dd} cups${k * n >= dd ? ` (that is ${Math.floor(k * n / dd)}${(k * n) % dd ? ` and ${(k * n) % dd}/${dd}` : ''} cups)` : ''}.`, v: { k: 'val', e: `${k}*${n}/${dd}` } };
});
gen('g4-dec-convert', 14, G4(FO, '4.NF.C.6'), () => {
  const hund = R() < 0.6, d = hund ? 100 : 10, n = hund ? ri(1, 99) : ri(1, 9); if (hund && n % 10 === 0) return null;
  const dec = hund ? `0.${String(n).padStart(2, '0')}` : `0.${n}`;
  return { sig: `${n}/${d}`, type: 'num', q: `<p>Write ${F(n, d)} as a decimal.</p>`, ans: dec,
    exp: `${n}/${d} means ${n} ${hund ? 'hundredths' : 'tenths'}. In decimal form, ${hund ? 'hundredths use two places after the decimal point' : 'tenths go in the first place after the decimal point'}: ${dec}.`, v: { k: 'val', e: `${n}/${d}` } };
});
gen('g4-dec-compare', 14, G4(FO, '4.NF.C.7'), () => {
  const a = ri(1, 99), b = ri(1, 99); if (a === b) return null; const fa = a % 10 === 0 ? `0.${a / 10}` : `0.${String(a).padStart(2, '0')}`, fb = b % 10 === 0 ? `0.${b / 10}` : `0.${String(b).padStart(2, '0')}`;
  if (R() < 0.6 && !(a % 10 === 0 || b % 10 === 0)) return null;
  return { sig: `${fa}v${fb}`, type: 'mcq', q: `<p>Which symbol makes this true?</p><p class="big">${fa} ☐ ${fb}</p>`, opts: ['&gt;', '&lt;', '='], ans: symOf(a, b),
    exp: `Write both as hundredths: ${fa} = ${a} hundredths and ${fb} = ${b} hundredths. ${a} ${a > b ? '>' : '<'} ${b}, so ${fa} ${a > b ? '>' : '<'} ${fb}.`, v: { k: 'cmp', a: fa, b: fb } };
});
gen('g4-tenths-hundredths', 10, G4(FO, '4.NF.C.5'), () => {
  const a = ri(1, 9), b = ri(1, 99); if (b % 10 === 0) return null;
  return { sig: `${a}+${b}`, type: 'num', q: `<p>${F(a, 10)} + ${F(b, 100)} = ${F('?', 100)}</p><p>What number goes in place of the question mark?</p>`, ans: String(10 * a + b),
    exp: `Change tenths to hundredths: ${a}/10 = ${10 * a}/100. Then ${10 * a}/100 + ${b}/100 = ${10 * a + b}/100.`, v: { k: 'val', e: `(${a}/10+${b}/100)*100` } };
});

// ═══════════════════════════════════════════════════════════════════════════
//  GRADE 4 — PLACE VALUE, ROUNDING, ADD & SUBTRACT
// ═══════════════════════════════════════════════════════════════════════════
const PLACE = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];
gen('g4-digit-value', 16, G4(PV, '4.NBT.A.1'), () => {
  const n = ri(10000, 999999), pos = ri(1, 5), dg = Math.floor(n / 10 ** pos) % 10; if (!dg) return null;
  if (String(n).split('').filter((x) => x === String(dg)).length > 1) return null;
  const x = dg * 10 ** pos, m = mc(fmt(x), [10 ** (pos - 1), 10 ** (pos + 1), 10 ** (pos + 2), 10 ** Math.max(0, pos - 2), 1].map((p) => fmt(dg * p)).filter((s) => s !== fmt(x))); if (!m) return null;
  return { sig: `${n}p${pos}`, type: 'mcq', q: `<p>What is the value of the digit ${dg} in ${fmt(n)}?</p>`, ...m,
    exp: `The ${dg} is in the ${PLACE[pos]} place, so its value is ${dg} × ${fmt(10 ** pos)} = ${fmt(x)}.`, v: { k: 'digit', n, d: dg } };
});
gen('g4-round', 22, G4(PV, '4.NBT.A.3'), () => {
  const p = pick([1000, 10000, 100000, 100]), n = p === 100 ? ri(1001, 9999) : ri(p + 1, Math.min(999999, p * 9 + p - 1)); if (n % p === 0) return null;
  const pn = { 100: 'hundred', 1000: 'thousand', 10000: 'ten thousand', 100000: 'hundred thousand' }[p], look = Math.floor(n / (p / 10)) % 10;
  return { sig: `${n}p${p}`, type: 'num', q: `<p>Round ${fmt(n)} to the nearest ${pn}.</p>`, ans: String(roundTo(n, p)),
    exp: `Look at the digit to the right of the ${pn}s place: it is ${look}. ${look >= 5 ? '5 or more means round up' : 'Less than 5 means round down'}, so ${fmt(n)} rounds to ${fmt(roundTo(n, p))}.`, v: { k: 'round', n, p } };
});
gen('g4-compare-big', 12, G4(PV, '4.NBT.A.2'), () => {
  const a = ri(10000, 999999); let b = a + pick([-1, 1]) * pick([1, 10, 100, 1000, 10000, 9, 90, 900]) * ri(1, 9); if (b < 1000 || b === a) return null;
  if (String(a).length !== String(b).length && R() < 0.7) return null;
  return { sig: `${a}v${b}`, type: 'mcq', q: `<p>Which symbol makes this true?</p><p class="big">${fmt(a)} ☐ ${fmt(b)}</p>`, opts: ['&gt;', '&lt;', '='], ans: symOf(a, b),
    exp: `Compare digits from the left. The first place where the numbers are different decides: ${fmt(a)} ${a > b ? '>' : '<'} ${fmt(b)}.`, v: { k: 'cmp', a: `${a}`, b: `${b}` } };
});
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const words3 = (n) => { const h = Math.floor(n / 100), r = n % 100; const t = r < 20 ? ONES[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + ONES[r % 10] : ''); return [h ? ONES[h] + ' hundred' : '', t].filter(Boolean).join(' '); };
const words = (n) => { const th = Math.floor(n / 1000), r = n % 1000; return [th ? words3(th) + ' thousand' : '', r ? words3(r) : ''].filter(Boolean).join(' '); };
gen('g4-forms', 14, G4(PV, '4.NBT.A.2'), () => {
  const n = ri(10000, 999999); const ds = String(n).split('').map(Number), L = ds.length;
  const exp = ds.map((dg, k) => dg * 10 ** (L - 1 - k)).filter(Boolean).map(fmt).join(' + ');
  if (R() < 0.5) {
    const swap = (s, i) => { const a = s.slice(); [a[i], a[i + 1]] = [a[i + 1], a[i]]; return +a.join(''); };
    const alts = [swap(ds, 1), swap(ds, 2), swap(ds, L - 2), n + 10 ** (L - 2) * (ds[1] === 9 ? -1 : 1), n - (ds[L - 1] ? ds[L - 1] : -1)];
    const m = mc(fmt(n), alts.filter((x) => x !== n && x > 0).map(fmt)); if (!m) return null;
    return { sig: `w${n}`, type: 'mcq', q: `<p>Which number is ${words(n)}?</p>`, ...m, exp: `Read it in two parts: "${words(Math.floor(n / 1000))} thousand" is ${fmt(Math.floor(n / 1000) * 1000)}, and "${words(n % 1000) || 'zero'}" is ${n % 1000}. Together: ${fmt(n)}.`, v: { k: 'val', e: `${n}` } };
  }
  const bad1 = ds.map((dg, k) => dg * 10 ** (L - 2 - k)).filter((x) => x >= 1).map(fmt).join(' + '), bad2 = ds.map((dg) => dg).filter(Boolean).join(' + ');
  const bad3 = ds.map((dg, k) => (k === 1 ? dg * 10 ** (L - 3) : dg * 10 ** (L - 1 - k))).filter(Boolean).map(fmt).join(' + ');
  const m = mc(exp, [bad1, bad3, bad2].filter((s) => s !== exp)); if (!m) return null;
  return { sig: `e${n}`, type: 'mcq', q: `<p>Which shows ${fmt(n)} in expanded form?</p>`, ...m, exp: `Write the value of each digit: ${exp} = ${fmt(n)}.`, v: { k: 'exprs', target: n } };
});
gen('g4-addsub', 22, G4(PV, '4.NBT.B.4'), () => {
  const add = R() < 0.5, a = ri(1200, 89999), b = ri(500, add ? 99999 - a : a - 100); if (b < 100) return null;
  return { sig: `${a}${add ? '+' : '-'}${b}`, type: 'num', q: `<p>What is ${fmt(a)} ${add ? '+' : '−'} ${fmt(b)}?</p>`, ans: String(add ? a + b : a - b),
    exp: add ? `Line up the places and add, regrouping when a place adds to 10 or more: ${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}.` : `Line up the places and subtract, regrouping when needed: ${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}. Check: ${fmt(a - b)} + ${fmt(b)} = ${fmt(a)}.`, v: { k: 'val', e: `${a}${add ? '+' : '-'}${b}` } };
});
gen('g4-ten-times', 10, G4(PV, '4.NBT.A.1'), () => {
  const dg = ri(1, 9), p1 = ri(1, 4), p2 = p1 + ri(1, 2);
  const a = dg * 10 ** p1, b = dg * 10 ** p2;
  return { sig: `${dg}${p1}${p2}`, type: 'num', q: `<p>The value of the ${dg} in ${fmt(b)} is how many times the value of the ${dg} in ${fmt(a)}?</p>`, ans: String(b / a),
    exp: `Each place is 10 times the place to its right. ${fmt(b)} ÷ ${fmt(a)} = ${b / a}.`, v: { k: 'val', e: `${b}/${a}` } };
});

// ═══════════════════════════════════════════════════════════════════════════
//  GRADE 4 — MEASUREMENT
// ═══════════════════════════════════════════════════════════════════════════
const CONV = [['feet', 'inches', 12], ['yards', 'feet', 3], ['yards', 'inches', 36], ['meters', 'centimeters', 100], ['kilometers', 'meters', 1000], ['kilograms', 'grams', 1000],
  ['liters', 'milliliters', 1000], ['hours', 'minutes', 60], ['minutes', 'seconds', 60], ['pounds', 'ounces', 16], ['gallons', 'quarts', 4], ['days', 'hours', 24], ['weeks', 'days', 7]];
gen('g4-convert', 28, G4(ME, '4.MD.A.1'), () => {
  const [big, small, f] = pick(CONV), n = ri(2, f >= 100 ? 9 : 12), plus = f <= 60 && R() < 0.35 ? ri(1, f - 1) : 0;
  return { sig: `${big}${n}+${plus}`, type: 'num', q: `<p>How many ${small} are in ${n} ${big}${plus ? ` ${plus} ${small}` : ''}?</p>`, ans: String(n * f + plus),
    exp: `1 ${big.replace(/s$/, '').replace(/^fee$/, 'foot').replace('inche', 'inch')} = ${fmt(f)} ${small}. So ${n} ${big} = ${n} × ${fmt(f)} = ${fmt(n * f)} ${small}${plus ? `, plus ${plus} more is ${fmt(n * f + plus)}` : ''}.`.replace('1 feet', '1 foot'), v: { k: 'conv', big, small, n, plus } };
});
gen('g4-area-perim', 16, G4(ME, '4.MD.A.3'), () => {
  const L = ri(11, 30), W = ri(4, 15), askP = R() < 0.5, what = pick(['playground', 'garden', 'rug', 'pool', 'parking lot']);
  return { sig: `${L}x${W}${askP}`, type: 'num', q: `<p>A rectangular ${what} is ${L} feet long and ${W} feet wide.</p><p>What is the ${askP ? 'perimeter, in feet' : 'area, in square feet'}?</p>`, ans: String(askP ? 2 * (L + W) : L * W),
    exp: askP ? `Perimeter = 2 × length + 2 × width = ${2 * L} + ${2 * W} = ${2 * (L + W)} feet.` : `Area = length × width = ${L} × ${W} = ${L * W} square feet.`, v: { k: 'val', e: askP ? `2*(${L}+${W})` : `${L}*${W}` } };
});
gen('g4-missing-side', 12, G4(ME, '4.MD.A.3'), () => {
  const L = ri(6, 15), W = ri(3, 12); if (L === W) return null; const byArea = R() < 0.6;
  return { sig: `${L}x${W}${byArea}`, type: 'num', q: byArea ? `<p>A rectangle has an area of ${L * W} square meters. Its width is ${W} meters.</p><p>What is its length, in meters?</p>` : `<p>A rectangle has a perimeter of ${2 * (L + W)} meters. Its width is ${W} meters.</p><p>What is its length, in meters?</p>`, ans: String(L),
    exp: byArea ? `Area = length × width, so length = ${L * W} ÷ ${W} = ${L} meters.` : `The two widths use ${2 * W} meters. The two lengths use ${2 * (L + W)} − ${2 * W} = ${2 * L} meters, so each length is ${L} meters.`, v: { k: 'val', e: byArea ? `${L * W}/${W}` : `(${2 * (L + W)}-2*${W})/2` } };
});
gen('g4-angle-add', 12, G4(ME, '4.MD.C.7'), () => {
  const a = ri(2, 15) * 5, tot = pick([90, 180, ri(a / 5 + 4, 34) * 5]), b = tot - a; if (b <= 5) return null; const findPart = R() < 0.6;
  return { sig: `${a}+${b}${findPart}`, type: 'num', q: findPart ? `<p>An angle that measures ${tot}° is split into two angles. One angle measures ${a}°.</p><p>What is the measure of the other angle, in degrees?</p>` : `<p>Two angles that are next to each other measure ${a}° and ${b}°. They make one bigger angle.</p><p>What is the measure of the bigger angle, in degrees?</p>`, ans: String(findPart ? b : tot),
    exp: findPart ? `The two parts add up to ${tot}°, so the other angle is ${tot} − ${a} = ${b}°.` : `Angle measures add: ${a}° + ${b}° = ${tot}°.`, v: { k: 'val', e: findPart ? `${tot}-${a}` : `${a}+${b}` } };
});
gen('g4-turns', 8, G4(ME, '4.MD.C.5'), () => {
  const [fr, deg] = pick([['a quarter turn', 90], ['a half turn', 180], ['a three-quarter turn', 270], ['a full turn', 360], ['1/12 of a full turn', 30], ['1/6 of a full turn', 60], ['1/8 of a full turn', 45], ['1/3 of a full turn', 120]]);
  return { sig: fr, type: 'num', q: `<p>How many degrees does a hand turn when it makes ${fr.replace('1/12', F(1, 12)).replace('1/6', F(1, 6)).replace('1/8', F(1, 8)).replace('1/3', F(1, 3))}?</p>`, ans: String(deg),
    exp: `A full turn is 360°, so ${fr} is ${deg}°.`, v: { k: 'turn', fr } };
});
gen('g4-lineplot', 10, G4(ME, '4.MD.B.4'), () => {
  const vals = [ri(1, 4), ri(0, 4), ri(1, 5), ri(0, 3), ri(1, 4)]; const labels = ['0', '1/8', '2/8', '3/8', '4/8'];
  const i = ri(1, 4); if (!vals[i]) return null; const q = R() < 0.5;
  const tot = vals.reduce((s, v) => s + v, 0);
  return { sig: `${vals.join(',')}${i}${q}`, type: 'num', q: q ? `<p>The line plot shows the lengths of some ribbons, in inches. Each ✕ is one ribbon.</p><p>How many ribbons are there in all?</p>` : `<p>The line plot shows the lengths of some ribbons, in inches. Each ✕ is one ribbon.</p><p>How many ribbons are ${F(i, 8)} inch long?</p>`,
    fig: { kind: 'lineplot', labels, vals }, ans: String(q ? tot : vals[i]), exp: q ? `Count every ✕: ${vals.join(' + ')} = ${tot}.` : `Look above ${i}/8 on the line plot and count the ✕ marks: ${vals[i]}.`, v: { k: 'fig' } };
});

// ═══════════════════════════════════════════════════════════════════════════
//  GRADE 4 — GEOMETRY
// ═══════════════════════════════════════════════════════════════════════════
const angClass = (d) => (d < 90 ? 'acute' : d === 90 ? 'right' : d < 180 ? 'obtuse' : 'straight');
gen('g4-angle-type', 16, G4(GE, '4.G.A.1'), () => {
  const deg = pick([ri(2, 17) * 5, 90, ri(19, 35) * 5, 180]); const showFig = R() < 0.6;
  const opts = ['acute', 'right', 'obtuse', 'straight'];
  return { sig: `${deg}${showFig}`, type: 'mcq', q: showFig ? `<p>The angle shown measures ${deg}°. What kind of angle is it?</p>` : `<p>An angle measures ${deg}°. What kind of angle is it?</p>`, fig: showFig ? { kind: 'angle', deg } : undefined, opts, ans: opts.indexOf(angClass(deg)),
    exp: `Acute angles are less than 90°, a right angle is exactly 90°, obtuse angles are between 90° and 180°, and a straight angle is 180°. So a ${deg}° angle is ${art(angClass(deg))} ${angClass(deg)} angle.`, v: { k: 'angClass', deg } };
});
gen('g4-triangle-type', 10, G4(GE, '4.G.A.2'), () => {
  const t = pick(['right', 'acute', 'obtuse']); let a, b, c;
  if (t === 'right') { a = 90; b = ri(2, 16) * 5; c = 90 - b; } else if (t === 'obtuse') { a = ri(19, 30) * 5; b = ri(2, (180 - a) / 5 - 2) * 5; c = 180 - a - b; } else { a = ri(13, 17) * 5; b = ri(10, 17) * 5; c = 180 - a - b; if (c >= 90 || c <= 0) return null; }
  if (c <= 0) return null; const angs = shuffle([a, b, c]);
  const opts = ['acute triangle', 'right triangle', 'obtuse triangle'];
  return { sig: angs.slice().sort().join(','), type: 'mcq', q: `<p>A triangle has angles that measure ${angs[0]}°, ${angs[1]}°, and ${angs[2]}°.</p><p>What kind of triangle is it?</p>`, opts, ans: opts.indexOf(`${t} triangle`),
    exp: `Look at the biggest angle, ${Math.max(a, b, c)}°. ${t === 'right' ? 'It is exactly 90°, so it is a right triangle.' : t === 'obtuse' ? 'It is more than 90°, so it is an obtuse triangle.' : 'All three angles are less than 90°, so it is an acute triangle.'}`, v: { k: 'triClass', angs } };
});
const SYMM = { square: 4, rectangle: 2, 'equilateral triangle': 3, 'regular hexagon': 6, 'regular pentagon': 5, 'regular octagon': 8, circle: 'infinite', 'isosceles triangle': 1, 'scalene triangle': 0, rhombus: 2, parallelogram: 0 };
gen('g4-symmetry', 10, G4(GE, '4.G.A.3'), () => {
  const s = pick(Object.keys(SYMM).filter((k) => k !== 'circle' && k !== 'parallelogram' && k !== 'rhombus')), withFig = R() < 0.5 && ['square', 'rectangle', 'equilateral triangle', 'regular hexagon'].includes(s);
  return { sig: `${s}${withFig}`, type: 'num', q: `<p>How many lines of symmetry does ${art(s)} ${s} have?</p>`, fig: withFig ? { kind: 'poly', shape: s } : undefined, ans: String(SYMM[s]),
    exp: `A line of symmetry folds a shape into two matching halves. ${art(s) === 'an' ? 'An' : 'A'} ${s} has ${SYMM[s]} line${SYMM[s] === 1 ? '' : 's'} of symmetry.`, v: { k: 'symm', shape: s } };
});
gen('g4-parallel-select', 14, G4(GE, '4.G.A.2'), () => {
  const set = shuffle(SN).slice(0, 5), prop = pick(['par', 'eq']);
  const m = multi(set.map((s) => [s, !!SHAPES[s][prop]])); if (!m.ans.length || m.ans.length === 5) return null;
  return { sig: `${prop}:${set.slice().sort().join(',')}`, type: 'multi', q: prop === 'par' ? `<p>Select <b>all</b> the shapes that <b>always</b> have at least one pair of parallel sides.</p>` : `<p>Select <b>all</b> the shapes that <b>always</b> have 4 sides of equal length.</p>`, ...m,
    exp: prop === 'par' ? `Parallel sides never meet. Squares, rectangles, rhombuses and parallelograms have two pairs; a trapezoid has (at least) one pair. Triangles, and pentagons, hexagons and octagons in general, are not always made with parallel sides.` : `Only squares and rhombuses always have 4 equal sides. A rectangle or parallelogram can have two long sides and two short sides.`, v: { k: 'shapeSet', prop } };
});
gen('g4-lines', 10, G4(GE, '4.G.A.1'), () => {
  const items = [['Two lines that cross to make square corners (right angles).', 'perpendicular lines'], ['Two lines in the same flat surface that never cross, no matter how far they go.', 'parallel lines'],
    ['Part of a line that has one endpoint and goes on forever in one direction.', 'ray'], ['Part of a line that has two endpoints.', 'line segment'], ['A straight path that goes on forever in both directions.', 'line'], ['Two rays that share the same endpoint.', 'angle']];
  const [d, ans] = pick(items), others = shuffle(items.map((x) => x[1]).filter((x) => x !== ans)).slice(0, 3); const m = mc(ans, others); if (!m) return null;
  return { sig: `${ans}${m.opts.join()}`, type: 'mcq', q: `<p>Which term matches this description?</p><p><i>${d}</i></p>`, ...m, exp: `${ans[0].toUpperCase() + ans.slice(1)}: ${d.toLowerCase()}`, v: { k: 'term', d, ans } };
});

// ═══════════════════════════════════════════════════════════════════════════
BANK.forEach((q, i) => { q.id = `q${String(i + 1).padStart(4, '0')}`; if (q.fig === undefined) delete q.fig; });
const counts = {}; BANK.forEach((q) => { const k = `G${q.g} ${q.topic}`; counts[k] = (counts[k] || 0) + 1; });
const types = {}; BANK.forEach((q) => { types[q.type] = (types[q.type] || 0) + 1; });
const out = `/* AUTO-GENERATED by tools/g34-bank/build.cjs — do not edit by hand.
   ${BANK.length} original Grade 3 & 4 math questions (fixed bank). Checked by tools/g34-bank/verify.cjs.
   Fractions are written as [[n/d]] and drawn as stacked fractions by g34-math-exam.js. */
window.G34_MATH_BANK = ${JSON.stringify(BANK)};
`;
fs.writeFileSync(path.join(__dirname, '..', '..', 'state-test', 'g34-math-bank.js'), out);
console.log(`Wrote ${BANK.length} questions.`); console.log(counts); console.log(types);
if (SHORT.length) console.log('Templates short of quota:', SHORT.join('; '));
