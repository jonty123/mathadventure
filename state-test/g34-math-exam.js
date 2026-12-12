/* ──────────────────────────────────────────────────────────────────────────
   Grade 3 & 4 Math Exam — 30 questions drawn from the fixed bank in
   g34-math-bank.js (window.G34_MATH_BANK), run by the State Test Practice
   engine in index.html (same test screen, review page, results and email).

   Every exam mixes Grade 3 and Grade 4 questions, and leans toward
   multiplication & division and comparing fractions. Questions that were
   used least in earlier exams come first, so new exams bring new questions.
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  const BANK = window.G34_MATH_BANK || [];

  // ── seeded RNG (same exam comes back on Resume) ──
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  let R = Math.random;
  function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ── 30-question blueprint (about 13 on multiplication/division + comparing fractions) ──
  const BLUEPRINT = [
    { label: 'Multiplication & division', topics: ['Multiplication & division'], n: 8 },
    { label: 'Comparing fractions', topics: ['Comparing fractions'], n: 5 },
    { label: 'Fractions & decimals', topics: ['Fractions', 'Fraction operations & decimals'], n: 4 },
    { label: 'Place value & rounding', topics: ['Place value & rounding'], n: 5 },
    { label: 'Measurement & data', topics: ['Measurement & data'], n: 4 },
    { label: 'Geometry', topics: ['Geometry'], n: 4 }
  ];
  const EXAM_N = BLUEPRINT.reduce((s, b) => s + b.n, 0);

  // ── text helpers ──
  const frac = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
  const html = (s) => String(s).replace(/\[\[([^\]/]+)\/([^\]]+)\]\]/g, (m, n, d) => frac(n, d));
  const plain = (s) => String(s).replace(/\[\[([^\]/]+)\/([^\]]+)\]\]/g, '$1/$2').replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
  const fmt = (t) => (/^\d{4,}$/.test(t) ? Number(t).toLocaleString('en-US') : t);

  // ── typed answers: whole numbers, decimals, fractions ──
  function parseTyped(t) {
    t = String(t || '').trim(); let m;
    if ((m = t.match(/^(\d+)\/(\d+)$/))) return +m[2] ? { n: +m[1], d: +m[2], kind: 'frac' } : null;
    if (/^\d+$/.test(t)) return { n: +t, d: 1, kind: 'int' };
    if ((m = t.match(/^(\d*)\.(\d+)$/))) return { n: +((m[1] || '0') + m[2]), d: 10 ** m[2].length, kind: 'dec' };
    return null;
  }
  const sameValue = (a, b) => a.n * b.d === b.n * a.d;
  function typedCorrect(q, text) {
    const got = parseTyped(text), want = parseTyped(q.ans); if (!got || !want) return false;
    if (want.kind === 'int') return got.kind === 'int' && got.n === want.n;           // 42, not 84/2
    if (want.kind === 'dec') return got.kind === 'dec' && sameValue(got, want);       // asked for a decimal
    if (q.mode === 'exact') return got.kind === 'frac' && got.n === want.n && got.d === want.d;
    return sameValue(got, want);                                                      // 3/3 or 1, 2/4 or 1/2
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  FIGURES (SVG)
  // ══════════════════════════════════════════════════════════════════════════
  const SH = '#8fd1ef';
  const FIG = {};
  FIG.fracbar = (f) => { const w = 320 / f.d; let s = `<svg width="340" height="90" viewBox="0 0 340 90">`; for (let k = 0; k < f.d; k++) s += `<rect x="${10 + k * w}" y="10" width="${w}" height="70" fill="${k < f.n ? SH : '#fff'}" stroke="#000" stroke-width="2"/>`; return s + '</svg>'; };
  FIG.pie = (f) => {
    const cx = 80, cy = 80, r = 70; let s = `<svg width="160" height="160" viewBox="0 0 160 160">`;
    for (let k = 0; k < f.d; k++) {
      const a0 = -Math.PI / 2 + 2 * Math.PI * k / f.d, a1 = -Math.PI / 2 + 2 * Math.PI * (k + 1) / f.d;
      s += `<path d="M${cx},${cy} L${(cx + r * Math.cos(a0)).toFixed(2)},${(cy + r * Math.sin(a0)).toFixed(2)} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${(cx + r * Math.cos(a1)).toFixed(2)},${(cy + r * Math.sin(a1)).toFixed(2)} Z" fill="${k < f.n ? SH : '#fff'}" stroke="#000" stroke-width="2"/>`;
    }
    return s + '</svg>';
  };
  FIG.nl = (f) => {
    const W = 460, x0 = 40, x1 = 420, y = 40, N = f.d * f.max, st = (x1 - x0) / N;
    let s = `<svg width="${W}" height="80" viewBox="0 0 ${W} 80"><line x1="${x0 - 20}" y1="${y}" x2="${x1 + 20}" y2="${y}" stroke="#000" stroke-width="2"/>`;
    s += `<polygon points="${x0 - 26},${y} ${x0 - 16},${y - 6} ${x0 - 16},${y + 6}"/><polygon points="${x1 + 26},${y} ${x1 + 16},${y - 6} ${x1 + 16},${y + 6}"/>`;
    for (let k = 0; k <= N; k++) { const x = x0 + k * st, big = k % f.d === 0; s += `<line x1="${x}" y1="${y - (big ? 12 : 8)}" x2="${x}" y2="${y + (big ? 12 : 8)}" stroke="#000" stroke-width="${big ? 3 : 2}"/>`; if (big) s += `<text x="${x}" y="${y + 34}" text-anchor="middle" font-size="18">${k / f.d}</text>`; }
    return s + `<circle cx="${x0 + f.dot * st}" cy="${y}" r="7" fill="#1d4f8c"/></svg>`;
  };
  FIG.array = (f) => { let s = `<svg width="${f.c * 34 + 10}" height="${f.r * 34 + 10}">`; for (let i = 0; i < f.r; i++) for (let j = 0; j < f.c; j++) s += `<circle cx="${22 + j * 34}" cy="${22 + i * 34}" r="10" fill="#e17055"/>`; return s + '</svg>'; };
  FIG.grid = (f) => { const c = 30; let s = `<svg width="${f.c * c + 4}" height="${f.r * c + 4}">`; for (let i = 0; i < f.r; i++) for (let j = 0; j < f.c; j++) s += `<rect x="${2 + j * c}" y="${2 + i * c}" width="${c}" height="${c}" fill="#dff3fb" stroke="#000" stroke-width="1.5"/>`; return s + '</svg>'; };
  FIG.rectdim = (f) => {
    const k = Math.min(220 / f.w, 130 / f.h, 26), w = f.w * k, h = f.h * k;
    return `<svg width="${w + 110}" height="${h + 60}"><rect x="20" y="10" width="${w}" height="${h}" fill="#dff3fb" stroke="#000" stroke-width="2"/>
      <text x="${20 + w / 2}" y="${h + 36}" text-anchor="middle" font-size="17">${f.w} ${f.u}</text><text x="${30 + w}" y="${10 + h / 2 + 6}" font-size="17">${f.h} ${f.u}</text></svg>`;
  };
  FIG.clock = (f) => {
    const cx = 100, cy = 100, r = 88; let s = `<svg width="200" height="200" viewBox="0 0 200 200"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="#000" stroke-width="3"/>`;
    for (let k = 0; k < 60; k++) { const a = k * Math.PI / 30, big = k % 5 === 0, r1 = big ? r - 10 : r - 5; s += `<line x1="${(cx + r1 * Math.sin(a)).toFixed(1)}" y1="${(cy - r1 * Math.cos(a)).toFixed(1)}" x2="${(cx + (r - 1) * Math.sin(a)).toFixed(1)}" y2="${(cy - (r - 1) * Math.cos(a)).toFixed(1)}" stroke="#000" stroke-width="${big ? 2.5 : 1}"/>`; }
    for (let n = 1; n <= 12; n++) { const a = n * Math.PI / 6; s += `<text x="${(cx + (r - 24) * Math.sin(a)).toFixed(1)}" y="${(cy - (r - 24) * Math.cos(a) + 6).toFixed(1)}" text-anchor="middle" font-size="17" font-weight="600" fill="#000">${n}</text>`; }
    const ha = ((f.h % 12) + f.m / 60) * Math.PI / 6, ma = f.m * Math.PI / 30;
    s += `<line x1="${cx}" y1="${cy}" x2="${(cx + 45 * Math.sin(ha)).toFixed(1)}" y2="${(cy - 45 * Math.cos(ha)).toFixed(1)}" stroke="#000" stroke-width="6" stroke-linecap="round"/>`;
    s += `<line x1="${cx}" y1="${cy}" x2="${(cx + 70 * Math.sin(ma)).toFixed(1)}" y2="${(cy - 70 * Math.cos(ma)).toFixed(1)}" stroke="#1d4f8c" stroke-width="3.5" stroke-linecap="round"/>`;
    return s + `<circle cx="${cx}" cy="${cy}" r="5"/></svg>`;
  };
  FIG.bars = (f) => {
    const top = Math.ceil(Math.max(...f.vals) / f.scale) * f.scale + f.scale, H = 200, x0 = 50, bw = 60, gap = 26, W = x0 + f.labels.length * (bw + gap) + 10, y0 = 30, k = H / top;
    let s = `<svg width="${W}" height="${H + 80}" viewBox="0 0 ${W} ${H + 80}"><text x="${W / 2}" y="18" text-anchor="middle" font-size="16" font-weight="700">${f.title}</text>`;
    for (let v = 0; v <= top; v += f.scale) { const y = y0 + H - v * k; s += `<line x1="${x0}" y1="${y}" x2="${W - 10}" y2="${y}" stroke="#bbb" stroke-width="1"/><text x="${x0 - 8}" y="${y + 5}" text-anchor="end" font-size="13">${v}</text>`; }
    f.labels.forEach((l, i) => { const x = x0 + 14 + i * (bw + gap), h = f.vals[i] * k; s += `<rect x="${x}" y="${y0 + H - h}" width="${bw}" height="${h}" fill="#74b9ff" stroke="#1d4f8c"/><text x="${x + bw / 2}" y="${y0 + H + 20}" text-anchor="middle" font-size="13">${l}</text>`; });
    return s + `<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 + H}" stroke="#000" stroke-width="2"/><line x1="${x0}" y1="${y0 + H}" x2="${W - 10}" y2="${y0 + H}" stroke="#000" stroke-width="2"/></svg>`;
  };
  FIG.lineplot = (f) => {
    const x0 = 40, st = 90, y = 160, W = x0 * 2 + st * (f.labels.length - 1);
    let s = `<svg width="${W}" height="235" viewBox="0 0 ${W} 235"><line x1="${x0 - 20}" y1="${y}" x2="${W - x0 + 20}" y2="${y}" stroke="#000" stroke-width="2"/>`;
    f.labels.forEach((l, i) => { const x = x0 + i * st; s += `<line x1="${x}" y1="${y - 8}" x2="${x}" y2="${y + 8}" stroke="#000" stroke-width="2"/>`;
      const p = l.split('/'); s += p.length > 1 ? `<text x="${x}" y="${y + 26}" text-anchor="middle" font-size="15">${p[0]}</text><line x1="${x - 8}" y1="${y + 31}" x2="${x + 8}" y2="${y + 31}" stroke="#000"/><text x="${x}" y="${y + 47}" text-anchor="middle" font-size="15">${p[1]}</text>` : `<text x="${x}" y="${y + 30}" text-anchor="middle" font-size="15">${l}</text>`;
      for (let k = 0; k < f.vals[i]; k++) { const cy = y - 22 - k * 24; s += `<path d="M${x - 7},${cy - 7} L${x + 7},${cy + 7} M${x + 7},${cy - 7} L${x - 7},${cy + 7}" stroke="#1d4f8c" stroke-width="3" stroke-linecap="round"/>`; } });
    return s + `<text x="${W / 2}" y="225" text-anchor="middle" font-size="13">Length (inches)</text></svg>`;
  };
  const POLY = {
    square: [[30, 20], [150, 20], [150, 140], [30, 140]], rectangle: [[10, 40], [190, 40], [190, 130], [10, 130]], rhombus: [[100, 10], [170, 80], [100, 150], [30, 80]],
    parallelogram: [[50, 30], [190, 30], [150, 130], [10, 130]], trapezoid: [[60, 30], [140, 30], [190, 130], [10, 130]], triangle: [[30, 140], [170, 140], [120, 20]],
    'equilateral triangle': [[30, 145], [170, 145], [100, 24]], pentagon: null, hexagon: null, 'regular hexagon': null, octagon: null
  };
  const regular = (n, rot = -Math.PI / 2) => Array.from({ length: n }, (_, k) => [100 + 70 * Math.cos(rot + 2 * Math.PI * k / n), 82 + 70 * Math.sin(rot + 2 * Math.PI * k / n)].map((v) => +v.toFixed(1)));
  FIG.poly = (f) => {
    const pts = POLY[f.shape] || regular({ pentagon: 5, hexagon: 6, 'regular hexagon': 6, octagon: 8 }[f.shape] || 6, f.shape === 'octagon' ? -Math.PI / 8 : f.shape.includes('hexagon') ? 0 : -Math.PI / 2);
    let s = `<svg width="200" height="165" viewBox="0 0 200 165"><polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="#dff3fb" stroke="#000" stroke-width="2.5"/>`;
    if (f.shape === 'square' || f.shape === 'rectangle') pts.forEach((p, i) => { const sx = i === 0 || i === 3 ? 1 : -1, sy = i < 2 ? 1 : -1; s += `<polyline points="${p[0] + 12 * sx},${p[1]} ${p[0] + 12 * sx},${p[1] + 12 * sy} ${p[0]},${p[1] + 12 * sy}" fill="none" stroke="#000" stroke-width="1.5"/>`; });
    return s + '</svg>';
  };
  FIG.angle = (f) => {
    const vx = f.deg > 120 ? 150 : 50, vy = 150, L = 120, a = f.deg * Math.PI / 180, dir = f.deg > 120 ? -1 : 1;
    const ex = vx + dir * L, ax = vx + dir * L * Math.cos(a), ay = vy - L * Math.sin(a);
    let s = `<svg width="300" height="170" viewBox="0 0 300 170"><line x1="${vx}" y1="${vy}" x2="${ex}" y2="${vy}" stroke="#000" stroke-width="3"/><line x1="${vx}" y1="${vy}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}" stroke="#000" stroke-width="3"/>`;
    if (f.deg === 90) s += `<polyline points="${vx + dir * 18},${vy} ${vx + dir * 18},${vy - 18} ${vx},${vy - 18}" fill="none" stroke="#1d4f8c" stroke-width="2"/>`;
    else { const r = 30, bx = vx + dir * r * Math.cos(a), by = vy - r * Math.sin(a); s += `<path d="M${vx + dir * r},${vy} A${r},${r} 0 ${f.deg > 180 ? 1 : 0} ${dir > 0 ? 0 : 1} ${bx.toFixed(1)},${by.toFixed(1)}" fill="none" stroke="#1d4f8c" stroke-width="2"/>`; }
    return s + `<circle cx="${vx}" cy="${vy}" r="4"/></svg>`;
  };
  const figHTML = (f) => (f && FIG[f.kind] ? `<div class="g34-fig">${FIG[f.kind](f)}</div>` : '');

  // ══════════════════════════════════════════════════════════════════════════
  //  BANK QUESTION → ENGINE ITEM
  // ══════════════════════════════════════════════════════════════════════════
  function toItem(q) {
    const base = { qid: q.id, topic: q.topic, std: q.std, grade: q.g, explanation: q.exp,
      stem: `<div class="g34-tag">Grade ${q.g}:</div> ` + html(q.q).replace('☐', '<span class="blank-box"></span>') + figHTML(q.fig) };
    if (q.type === 'mcq') {
      return Object.assign(base, { type: 'mcq', options: q.opts.map(html), correct: q.ans,
        check: (r) => r === q.ans, answerText: (r) => (r == null ? '(no answer)' : plain(q.opts[r])), correctText: plain(q.opts[q.ans]) });
    }
    if (q.type === 'multi') {
      const want = q.ans.slice().sort((a, b) => a - b);
      return Object.assign(base, { type: 'multi', options: q.opts.map(html),
        check: (r) => Array.isArray(r) && r.length === want.length && r.slice().sort((a, b) => a - b).every((x, i) => x === want[i]),
        answerText: (r) => (Array.isArray(r) && r.length ? r.slice().sort((a, b) => a - b).map((k) => plain(q.opts[k])).join('; ') : '(no answer)'),
        correctText: want.map((k) => plain(q.opts[k])).join('; ') });
    }
    return Object.assign(base, { type: 'numpad', fracOK: /\//.test(q.ans),
      check: (r, a) => !!a && typedCorrect(q, a.text), answerText: (r, a) => (a && a.text ? a.text : '(no answer)'),
      correctText: fmt(q.ans) + (q.mode !== 'exact' && /\//.test(q.ans) ? ' (or an equal fraction)' : '') });
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  BUILD ONE EXAM
  // ══════════════════════════════════════════════════════════════════════════
  // usage = { questionId: timesUsedInEarlierExams }
  function buildTest(seed, usage) {
    R = mulberry32(seed >>> 0); usage = usage || {};
    const picked = [], skillsUsed = {};
    // split each area between Grade 3 and Grade 4 (odd counts: the extra one goes to a random grade)
    const plan = [];
    BLUEPRINT.forEach((b) => { const half = Math.floor(b.n / 2), extra = b.n % 2 ? (R() < 0.5 ? 3 : 4) : 0; plan.push([b, 3, half + (extra === 3 ? 1 : 0)], [b, 4, half + (extra === 4 ? 1 : 0)]); });
    plan.forEach(([b, g, n]) => {
      let pool = BANK.filter((q) => q.g === g && b.topics.includes(q.topic) && !picked.includes(q));
      if (!pool.length) pool = BANK.filter((q) => b.topics.includes(q.topic) && !picked.includes(q));
      for (let k = 0; k < n && pool.length; k++) {
        // least-used first; then skills not yet in this exam; random tie-break
        const scored = shuffle(pool).map((q, i) => ({ q, i, u: usage[q.id] || 0, s: skillsUsed[q.skill] || 0 }));
        scored.sort((x, y) => x.u - y.u || x.s - y.s || x.i - y.i);
        const q = scored[0].q; picked.push(q); skillsUsed[q.skill] = (skillsUsed[q.skill] || 0) + 1; pool = pool.filter((x) => x !== q);
      }
    });
    const items = shuffle(picked).map(toItem);
    items.forEach((it, i) => { it.id = i; it.tpl = it.qid; });
    R = Math.random;
    return { items, used: items.map((it) => it.qid) };
  }

  window.STATE_TEST_BANKS = window.STATE_TEST_BANKS || {};
  window.STATE_TEST_BANKS['g34-math'] = {
    key: 'g34-math', title: 'Grade 3 & 4 Math Exam', subject: 'state-test-math', grade: 'grade3-4',
    buildTest, bankSize: BANK.length, examSize: EXAM_N, _toItem: toItem, _typedCorrect: typedCorrect
  };
})();
