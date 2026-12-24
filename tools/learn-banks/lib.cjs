'use strict';
/* Shared helpers for the Learning Adventure bank builder (tools/learn-banks). */
const crypto = require('crypto');

function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// One seeded random source per bank, so every build gives the same bank.
function rng(seedText) {
  const h = crypto.createHash('sha256').update(seedText).digest();
  const R = mulberry32(h.readUInt32LE(0));
  const api = {
    next: R,
    int: (a, b) => a + Math.floor(R() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(R() * arr.length)],
    shuffle: (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    sample: (arr, n) => api.shuffle(arr).slice(0, n),
  };
  return api;
}

const esc = (s) => String(s).replace(/&(?![a-z]+;|#\d+;)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const norm = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, ' ').replace(/[^a-z0-9/.]+/g, ' ').trim();
const idOf = (bank, q, ans) => crypto.createHash('sha1').update(bank + '|' + norm(q) + '|' + norm(ans)).digest('hex').slice(0, 10);

// Multiple choice: shuffle the options (or keep them sorted when they are all numbers).
function mcOptions(R, correct, wrongs, keepOrder) {
  const seen = new Set([String(correct).trim()]); const ws = [];
  for (const w of wrongs) { const k = String(w == null ? '' : w).trim(); if (w == null || w === '' || seen.has(k)) continue; seen.add(k); ws.push(w); }
  let opts = [correct, ...ws];
  if (keepOrder) { /* as written */ }
  else if (opts.every((o) => /^-?[\d,]+(\.\d+)?$/.test(String(o)))) opts.sort((a, b) => parseFloat(String(a).replace(/,/g, '')) - parseFloat(String(b).replace(/,/g, '')));
  else opts = R.shuffle(opts);
  return { o: opts.map(String), a: opts.indexOf(correct) };
}

module.exports = { rng, esc, norm, idOf, mcOptions };
