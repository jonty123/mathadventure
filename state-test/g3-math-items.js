/* ──────────────────────────────────────────────────────────────────────────
   Grade 3 Math — State Test Practice item generators
   All items are ORIGINAL and randomized from a seed, modeled on the
   item TYPES and SKILLS of a computer-based Grade 3 state math test
   (Common Core 3.OA, 3.NBT, 3.NF, 3.MD, 3.G).

   Each generator returns an item object:
     { tpl, topic, std, type, stem, ...typeConfig,
       check(resp, ans) -> boolean,
       answerText(resp, ans) -> string   (what the student answered, readable)
       correctText -> string,
       explanation -> string }
   `ans` is supplied by the engine for keypad-based types: { text, expr }.
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  // ── seeded RNG ──
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  let R = Math.random;
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(R() * arr.length)];
  function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const NAMES = ['Ava', 'Liam', 'Maya', 'Noah', 'Priya', 'Leo', 'Zoe', 'Omar', 'Lily', 'Ethan', 'Sofia', 'Ben', 'Aria', 'Jack', 'Nina', 'Sam', 'Ruby', 'Max'];
  const frac = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;

  // ── safe arithmetic evaluator (digits . + - * / parentheses) ──
  function safeEval(expr) {
    const s = String(expr).replace(/\s+/g, '');
    if (!/^[0-9.+\-*/()]+$/.test(s) || !s) return NaN;
    let i = 0;
    function num() { const m = s.slice(i).match(/^\d+(\.\d+)?/); if (!m) throw 0; i += m[0].length; return parseFloat(m[0]); }
    function factor() {
      if (s[i] === '(') { i++; const v = expr_(); if (s[i] !== ')') throw 0; i++; return v; }
      if (s[i] === '-') { i++; return -factor(); }
      return num();
    }
    function term() { let v = factor(); while (s[i] === '*' || s[i] === '/') { const op = s[i++]; const f = factor(); v = op === '*' ? v * f : v / f; } return v; }
    function expr_() { let v = term(); while (s[i] === '+' || s[i] === '-') { const op = s[i++]; const t = term(); v = op === '+' ? v + t : v - t; } return v; }
    try { const v = expr_(); return i === s.length ? v : NaN; } catch (e) { return NaN; }
  }
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const ansVal = (ans) => (ans && ans.expr ? safeEval(ans.expr) : NaN);
  const isPlainNumber = (ans) => !!ans && /^\d+$/.test(ans.text || '');
  const fracParts = (ans) => { const m = (ans && ans.text || '').match(/^(\d+)\/(\d+)$/); return m ? { n: +m[1], d: +m[2] } : null; };
  const txt = (ans) => (ans && ans.text ? ans.text : '(no answer)');

  // ── SVG helpers ──
  function numberLineSVG({ intervals, labels = {}, dot = null, width = 420, start = 30, end = null, dotLabel = null }) {
    end = end || width - 30;
    const y = 40, step = (end - start) / intervals;
    let s = `<svg class="nl" viewBox="0 0 ${width} 90" width="${width}" height="90" role="img">`;
    s += `<line x1="${start - 22}" y1="${y}" x2="${end + 22}" y2="${y}" stroke="#000" stroke-width="2"/>`;
    s += `<polygon points="${start - 26},${y} ${start - 16},${y - 6} ${start - 16},${y + 6}" fill="#000"/>`;
    s += `<polygon points="${end + 26},${y} ${end + 16},${y - 6} ${end + 16},${y + 6}" fill="#000"/>`;
    for (let k = 0; k <= intervals; k++) {
      const x = start + k * step, big = labels[k] !== undefined;
      s += `<line x1="${x}" y1="${y - (big ? 11 : 8)}" x2="${x}" y2="${y + (big ? 11 : 8)}" stroke="#000" stroke-width="${big ? 2.5 : 2}"/>`;
      if (big) s += `<text x="${x}" y="${y + 32}" text-anchor="middle" font-size="16">${labels[k]}</text>`;
    }
    if (dot !== null) {
      const x = start + dot * step;
      s += `<circle cx="${x}" cy="${y}" r="6" fill="#000"/>`;
      if (dotLabel) s += `<foreignObject x="${x - 20}" y="${y + 12}" width="40" height="42"><div xmlns="http://www.w3.org/1999/xhtml" style="text-align:center;font-size:15px">${dotLabel}</div></foreignObject>`;
    }
    return s + '</svg>';
  }
  function gridRectSVG(cols, rows, shadeFn, cell = 22) {
    let s = `<svg viewBox="0 0 ${cols * cell + 2} ${rows * cell + 2}" width="${cols * cell + 2}" height="${rows * cell + 2}">`;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      s += `<rect x="${1 + c * cell}" y="${1 + r * cell}" width="${cell}" height="${cell}" fill="${shadeFn && shadeFn(c, r) ? '#9e9a96' : '#fff'}" stroke="#000" stroke-width="1"/>`;
    }
    return s + '</svg>';
  }
  const unitSquare = '<svg width="22" height="22" style="vertical-align:middle"><rect x="1" y="1" width="20" height="20" fill="#fff" stroke="#000"/></svg>';
  const unitSquareShaded = '<svg width="22" height="22" style="vertical-align:middle"><rect x="1" y="1" width="20" height="20" fill="#9e9a96" stroke="#000"/></svg>';

  // ══════════════════════════════════════════════════════════════════════════
  //  TEMPLATES
  // ══════════════════════════════════════════════════════════════════════════
  const T = {};

  // ── FRACTIONS ────────────────────────────────────────────────────────────
  T.nlPlot = () => {
    const d = pick([3, 4, 6, 8]), n = ri(1, d - 1);
    return {
      topic: 'Fractions', std: '3.NF.A.2', type: 'nlplot',
      stem: `<p>Plot a point to represent the fraction ${frac(n, d)} on the number line.</p>`,
      intervals: d, labels: { 0: '0', [d]: '1' },
      check: (r) => r && r.tick === n,
      answerText: (r) => (r && r.tick != null ? `Point at tick ${r.tick} of ${d} (= ${r.tick}/${d})` : '(no answer)'),
      correctText: `${n}/${d} — ${n} jumps of 1/${d} from 0`,
      explanation: `The space from 0 to 1 is cut into ${d} equal parts, so each tick mark is 1/${d}. Start at 0 and count ${n} tick marks to the right to land on ${n}/${d}.`
    };
  };

  T.nlIdentify = () => {
    const d = pick([3, 4, 6, 8]), n = ri(1, d - 1);
    return {
      topic: 'Fractions', std: '3.NF.A.2', type: 'numpad', fracOK: true,
      stem: `<p>A point is plotted on a number line, as shown.</p>${numberLineSVG({ intervals: d, labels: { 0: '0', [d]: '1' }, dot: n })}<p>Create a fraction that represents the point.</p>`,
      check: (r, a) => { const f = fracParts(a); return !!f && f.d > 0 && near(f.n / f.d, n / d); },
      answerText: (r, a) => txt(a), correctText: `${n}/${d}`,
      explanation: `Count the equal parts between 0 and 1: there are ${d}, so each part is 1/${d}. The point is ${n} parts from 0, so it is at ${n}/${d}.`
    };
  };

  T.fracModel = () => {
    const d = pick([3, 4, 5, 6, 8]), n = ri(1, d - 1), shape = pick(['circle', 'rect']);
    return {
      topic: 'Fractions', std: '3.NF.A.1', type: 'fmodel', shape, maxParts: 12,
      stem: `<p>Create and shade a model to represent ${frac(n, d)}.</p><p>Divide the ${shape === 'circle' ? 'circle' : 'rectangle'} into equal parts using the − or + button. Then select each part that should be shaded.</p>`,
      check: (r) => r && r.parts === d && (r.shaded || []).length === n,
      answerText: (r) => (r ? `${r.parts} parts, ${(r.shaded || []).length} shaded` : '(no answer)'),
      correctText: `${d} equal parts with ${n} shaded`,
      explanation: `The bottom number (denominator) ${d} tells how many equal parts the whole is cut into. The top number (numerator) ${n} tells how many of those parts to shade.`
    };
  };

  T.compareTable = () => {
    const rows = [], correct = [];
    const d0 = pick([3, 4, 6, 8]);
    // row 1: same numerator 1, different denominators
    let d1 = pick([2, 3, 4, 6, 8].filter((x) => x !== d0));
    rows.push([1, d0, 1, d1]); correct.push(d0 < d1 ? 0 : 1);
    // row 2: same denominator
    let a = ri(1, d0 - 1), b = ri(1, d0 - 1); while (b === a) b = ri(1, d0 - 1);
    rows.push([a, d0, b, d0]); correct.push(a > b ? 0 : 1);
    // row 3: equal (equivalent) or same numerator
    if (R() < 0.5) { rows.push([1, 2, 2, 4]); correct.push(2); }
    else { const k = ri(2, 3); const e1 = pick([3, 4]), e2 = pick([6, 8].filter((x) => x !== e1)); rows.push([k, e1, k, e2]); correct.push(e1 < e2 ? 0 : 1); }
    const order = shuffle([0, 1, 2]);
    const R2 = order.map((i) => rows[i]), C2 = order.map((i) => correct[i]);
    const sym = ['&gt;', '&lt;', '='];
    return {
      topic: 'Fractions', std: '3.NF.A.3d', type: 'match',
      stem: `<p>Complete each fraction comparison with its missing comparison symbol.</p>`,
      rowsHtml: R2.map((r) => `${frac(r[0], r[1])} <span class="blank-box"></span> ${frac(r[2], r[3])}`),
      cols: sym, correct: C2,
      check: (r) => r && C2.every((c, i) => r[i] === c),
      answerText: (r) => R2.map((x, i) => `${x[0]}/${x[1]} ${r && r[i] != null ? ['>', '<', '='][r[i]] : '?'} ${x[2]}/${x[3]}`).join('; '),
      correctText: R2.map((x, i) => `${x[0]}/${x[1]} ${['>', '<', '='][C2[i]]} ${x[2]}/${x[3]}`).join('; '),
      explanation: `Same top number? The fraction with the SMALLER bottom number is bigger (fewer, larger pieces). Same bottom number? Compare the top numbers — more pieces is bigger. 1/2 and 2/4 cover the same amount, so they are equal.`
    };
  };

  T.fracBetween = () => {
    const opts = [[1, 4, 1, 2], [2, 8, 2, 4], [1, 6, 1, 3], [1, 8, 1, 4], [3, 8, 3, 4], [2, 6, 2, 3]];
    const [a, b, c, d] = pick(opts);
    const ex = `${a}/${d + 1}`;
    return {
      topic: 'Fractions', std: '3.NF.A.3d', type: 'inline', fracOK: true,
      stem: `<p>Create a fraction that makes the comparison true.</p>`,
      inline: [frac(a, b), ' &lt; ', { box: 0 }, ' &lt; ', frac(c, d)],
      check: (r, a2) => { const f = fracParts(a2[0]); return !!f && f.d > 0 && f.n / f.d > a / b + 1e-9 && f.n / f.d < c / d - 1e-9; },
      answerText: (r, a2) => txt(a2[0]), correctText: `any fraction between ${a}/${b} and ${c}/${d}, for example ${ex}`,
      explanation: `Both fractions have the same top number, ${a}. With the same top number, a SMALLER bottom number makes a BIGGER fraction. So ${a}/x fits between ${a}/${b} and ${c}/${d} when x is between ${d} and ${b} — for example ${ex}.`
    };
  };

  T.nlMissingDen = () => {
    const d = pick([3, 4, 6, 8]), n = ri(1, d - 1);
    const opts = shuffle([...new Set([d, n, d / 2 | 0 || 2, d * 2, d - 1].filter((x) => x > 0))]).slice(0, 4);
    if (!opts.includes(d)) opts[0] = d;
    const sorted = opts.sort((x, y) => x - y);
    return {
      topic: 'Fractions', std: '3.NF.A.2', type: 'mcq',
      stem: `<p>A number line is shown.</p>${numberLineSVG({ intervals: d, labels: { 0: '0', [d]: '1' }, dot: n, dotLabel: frac(n, '?') })}<p>What is the missing value?</p>`,
      options: sorted.map(String), correct: sorted.indexOf(d),
      check: (r) => r === sorted.indexOf(d),
      answerText: (r) => (r != null ? sorted[r] : '(no answer)'), correctText: String(d),
      explanation: `The missing number is the denominator. Count the equal spaces between 0 and 1 — there are ${d}, so each space is 1/${d} and the point is ${n}/${d}.`
    };
  };

  T.nlDrag = () => {
    const d = pick([3, 4, 6]), n = ri(1, d - 1), intervals = d + ri(2, 3);
    const labels = [{ key: 'zero', html: '0' }, { key: 'one', html: '1' }, { key: 'f', html: frac(n, d) }];
    return {
      topic: 'Fractions', std: '3.NF.A.2', type: 'nldrag', layout: 'split', intervals, labels,
      stem: `<p>Drag 0, 1, and ${frac(n, d)} to the correct locations on the number line.</p><p class="hint-small">Each tick mark must be the same size step.</p>`,
      check: (r) => r && r.zero != null && r.one != null && r.f != null && r.one - r.zero === d && r.f - r.zero === n,
      answerText: (r) => (r ? `0 at tick ${r.zero ?? '—'}, ${n}/${d} at tick ${r.f ?? '—'}, 1 at tick ${r.one ?? '—'}` : '(no answer)'),
      correctText: `1 must be ${d} ticks after 0, and ${n}/${d} must be ${n} ticks after 0`,
      explanation: `Each tick is one equal step. If 0 to 1 is split into ${d} parts, then 1 goes ${d} ticks after 0, and ${n}/${d} goes ${n} ticks after 0.`
    };
  };

  T.wholeFromPart = () => {
    const d = pick([3, 4, 6]);
    const counts = shuffle([d, d - 1, d + 2, 2 * d].filter((v, i, a) => v > 1 && a.indexOf(v) === i)).slice(0, 4);
    if (!counts.includes(d)) counts[0] = d;
    const sq = 20;
    const shapeSVG = (k) => {
      const cols = k <= 4 ? k : Math.ceil(k / 2), rows = k <= 4 ? 1 : 2;
      let s = `<svg width="${cols * sq + 2}" height="${rows * sq + 2}">`; let c = 0;
      for (let r = 0; r < rows; r++) for (let x = 0; x < cols && c < k; x++, c++) s += `<rect x="${1 + x * sq}" y="${1 + r * sq}" width="${sq}" height="${sq}" fill="#fff" stroke="#000"/>`;
      return s + '</svg>';
    };
    return {
      topic: 'Fractions', std: '3.NF.A.1', type: 'mcq',
      stem: `<p>The square shown represents ${frac(1, d)} of a whole.</p><p>${unitSquare}</p><p>Which shape represents one whole?</p>`,
      options: counts.map(shapeSVG), correct: counts.indexOf(d),
      check: (r) => r === counts.indexOf(d),
      answerText: (r) => (r != null ? `shape made of ${counts[r]} squares` : '(no answer)'), correctText: `the shape made of ${d} squares`,
      explanation: `If one square is 1/${d} of the whole, then the whole is made of ${d} of those squares (${d}/${d} = 1).`
    };
  };

  T.shadedFraction = () => {
    const d = pick([3, 4, 6, 8]), n = ri(1, d - 1);
    const w = 240, h = 60, pw = w / d;
    let s = `<svg width="${w + 2}" height="${h + 2}">`;
    for (let k = 0; k < d; k++) s += `<rect x="${1 + k * pw}" y="1" width="${pw}" height="${h}" fill="${k < n ? '#9e9a96' : '#fff'}" stroke="#000" stroke-width="1.5"/>`;
    s += '</svg>';
    return {
      topic: 'Fractions', std: '3.NF.A.1', type: 'numpad', fracOK: true,
      stem: `<p>A rectangle is divided into equal parts. Part of the rectangle is shaded.</p>${s}<p>What fraction is represented by the shaded part of the rectangle?</p>`,
      check: (r, a) => { const f = fracParts(a); return !!f && f.d > 0 && near(f.n / f.d, n / d); },
      answerText: (r, a) => txt(a), correctText: `${n}/${d}`,
      explanation: `The rectangle has ${d} equal parts (denominator) and ${n} are shaded (numerator), so the shaded part is ${n}/${d}.`
    };
  };

  T.unitFracCompare = () => {
    const d = pick([4, 6, 8]);
    return {
      topic: 'Fractions', std: '3.NF.A.3d', type: 'numpad',
      stem: `<p>A comparison is shown.</p><p class="big">${frac(1, '?')} &gt; ${frac(1, d)}</p><p>What whole number could be the missing denominator?</p>`,
      check: (r, a) => { if (!isPlainNumber(a)) return false; const v = +a.text; return v >= 1 && v < d; },
      answerText: (r, a) => txt(a), correctText: `any whole number from 1 to ${d - 1} (for example ${d - 1 > 2 ? 2 : 1})`,
      explanation: `With unit fractions, fewer pieces means bigger pieces. 1/? is bigger than 1/${d} when ? is smaller than ${d}.`
    };
  };

  // ── AREA & PERIMETER ─────────────────────────────────────────────────────
  T.gridArea = () => {
    const w = ri(3, 6), h = ri(2, 5), thing = pick(['closet floor', 'rug', 'patio', 'bedroom floor']);
    return {
      topic: 'Area & Perimeter', std: '3.MD.C.6', type: 'numpad',
      stem: `<p>The diagram shows the ${thing}.</p><div class="row">${gridRectSVG(w, h)}<span>${unitSquare} = 1 square foot</span></div><p>What is the area, in square feet, of the ${thing}?</p>`,
      check: (r, a) => near(ansVal(a), w * h), answerText: (r, a) => txt(a), correctText: String(w * h),
      explanation: `Count the unit squares: ${h} rows of ${w} squares. ${h} × ${w} = ${w * h} square feet.`
    };
  };

  T.lShapeArea = () => {
    const W = ri(8, 12), H = ri(8, 12), cw = ri(2, W - 4), ch = ri(2, H - 4);
    const area = W * H - cw * ch, sc = 14, x0 = 50, y0 = 30;
    const P = [[0, 0], [W - cw, 0], [W - cw, ch], [W, ch], [W, H], [0, H]].map(([x, y]) => `${x0 + x * sc},${y0 + y * sc}`).join(' ');
    const svg = `<svg width="${W * sc + 120}" height="${H * sc + 60}"><polygon points="${P}" fill="#fff" stroke="#000" stroke-width="2"/>
      <text x="${x0 + (W - cw) * sc / 2}" y="${y0 - 8}" text-anchor="middle">${W - cw} ft</text>
      <text x="${x0 + (W - cw) * sc - 6}" y="${y0 + ch * sc / 2 + 5}" text-anchor="end">${ch} ft</text>
      <text x="${x0 + W * sc + 6}" y="${y0 + (ch + H) * sc / 2}">${H - ch} ft</text>
      <text x="${x0 + W * sc / 2}" y="${y0 + H * sc + 20}" text-anchor="middle">${W} ft</text>
      <text x="${x0 - 8}" y="${y0 + H * sc / 2}" text-anchor="end">${H} ft</text></svg>`;
    return {
      topic: 'Area & Perimeter', std: '3.MD.C.7d', type: 'numpad',
      stem: `<p>A shape is shown.</p>${svg}<p>What is the area, in square feet, of the shape?</p>`,
      check: (r, a) => near(ansVal(a), area), answerText: (r, a) => txt(a), correctText: String(area),
      explanation: `Split the shape into two rectangles. Left part: ${W - cw} × ${H} = ${(W - cw) * H}. Right part: ${cw} × ${H - ch} = ${cw * (H - ch)}. Add them: ${(W - cw) * H} + ${cw * (H - ch)} = ${area} square feet. (Or: ${W} × ${H} = ${W * H}, minus the missing ${cw} × ${ch} = ${cw * ch} corner.)`
    };
  };

  T.fenceCloze = () => {
    const L = ri(5, 12), W = ri(3, L - 1), name = pick(NAMES), what = pick(['garden', 'dog pen', 'play area']);
    const P = 2 * (L + W);
    return {
      topic: 'Area & Perimeter', std: '3.MD.D.8', type: 'cloze',
      stem: `<p>${name} designs a ${what} in the shape of a rectangle. The ${what} is ${L} feet long and ${W} feet wide. ${name} wants to find the total amount of fence needed to go around the ${what}.</p><p>Complete the sentences.</p>`,
      parts: [`<p>${name} should calculate the `, { dd: ['area', 'perimeter'] }, ` of the ${what}.</p><p>The fence must be `, { box: 0 }, ' ', { dd: ['feet', 'square feet'] }, ` long.</p>`],
      check: (r, a) => r && r.dd && r.dd[0] === 1 && r.dd[1] === 0 && near(ansVal(a[0]), P),
      answerText: (r, a) => `${r && r.dd && r.dd[0] != null ? ['area', 'perimeter'][r.dd[0]] : '?'}; ${txt(a[0])} ${r && r.dd && r.dd[1] != null ? ['feet', 'square feet'][r.dd[1]] : '?'}`,
      correctText: `perimeter; ${P} feet`,
      explanation: `A fence goes AROUND the outside, so that is perimeter, measured in feet (not square feet). ${L} + ${W} + ${L} + ${W} = ${P} feet.`
    };
  };

  T.framePerimeter = () => {
    const w = ri(6, 14), h = ri(4, w - 1);
    const svg = `<div class="row"><svg width="170" height="130"><rect x="10" y="10" width="140" height="100" fill="#aaa" stroke="#000" stroke-width="2"/><rect x="24" y="24" width="112" height="72" fill="#fff" stroke="#000"/></svg><span>${h} inches</span></div><div style="margin-left:50px">${w} inches</div>`;
    return {
      topic: 'Area & Perimeter', std: '3.MD.D.8', type: 'numpad',
      stem: `<p>A rectangular picture frame is shown.</p>${svg}<p>What is the perimeter, in inches, of the outside of the picture frame?</p>`,
      check: (r, a) => near(ansVal(a), 2 * (w + h)), answerText: (r, a) => txt(a), correctText: String(2 * (w + h)),
      explanation: `Perimeter is the distance all the way around: ${w} + ${h} + ${w} + ${h} = ${2 * (w + h)} inches.`
    };
  };

  T.drawRectangle = () => {
    const cfg = pick([{ A: 24, lo: 20, hi: 28 }, { A: 36, lo: 24, hi: 40 }, { A: 16, lo: 16, hi: 34 }, { A: 18, lo: 18, hi: 38 }, { A: 20, lo: 18, hi: 42 }]);
    const fits = [];
    for (let a = 1; a <= cfg.A; a++) if (cfg.A % a === 0) { const b = cfg.A / a, P = 2 * (a + b); if (a <= b && P > cfg.lo && P < cfg.hi && b <= 12) fits.push(`${a} × ${b}`); }
    return {
      topic: 'Area & Perimeter', std: '3.MD.D.8', type: 'griddraw', layout: 'split', cols: 14, rows: 12, key: 'square inch',
      stem: `<p>A rectangle has an area of ${cfg.A} square inches. The perimeter of the rectangle is greater than ${cfg.lo} inches and less than ${cfg.hi} inches.</p><p>Click on the grid to draw a possible rectangle.</p>`,
      check: (r) => { const g = polyInfo(r && r.points); return g && g.isRect && near(g.area, cfg.A) && g.perim > cfg.lo && g.perim < cfg.hi; },
      answerText: (r) => { const g = polyInfo(r && r.points); return g ? `${g.n}-sided shape, area ${round2(g.area)}, perimeter ${round2(g.perim)}${g.isRect ? ' (rectangle)' : ''}` : '(no shape drawn)'; },
      correctText: `a rectangle that is ${fits.join(' or ')} units`,
      explanation: `List rectangles with area ${cfg.A}: pairs of numbers that multiply to ${cfg.A}. Then find each perimeter (add all 4 sides) and keep the ones between ${cfg.lo} and ${cfg.hi}: ${fits.join(', ')}.`
    };
  };

  T.unitSquareMeaning = () => {
    const w = 10, h = 8, cells = new Set(); const x = ri(1, 3), y = ri(1, 2), a = ri(2, 3), b = ri(4, 5), c = ri(2, 3);
    for (let r = y; r < y + b; r++) for (let q = x; q < x + 2; q++) cells.add(q + ',' + r);
    for (let q = x + 2; q < x + 2 + c; q++) for (let r = y + b - a; r < y + b; r++) cells.add(q + ',' + r);
    const area = cells.size;
    const opts = ['one square unit', 'two square units', 'four square units', `${area} square units`];
    return {
      topic: 'Area & Perimeter', std: '3.MD.C.5', type: 'mcq',
      stem: `<p>The shaded part of the figure shown has an area of ${area} square units.</p>${gridRectSVG(w, h, (q, r) => cells.has(q + ',' + r), 19)}<p>What does one ${unitSquareShaded} represent?</p>`,
      options: opts, correct: 0, check: (r) => r === 0,
      answerText: (r) => (r != null ? opts[r] : '(no answer)'), correctText: 'one square unit',
      explanation: `Count the shaded squares: there are ${area} of them, and the area is ${area} square units. So each small square is exactly one square unit.`
    };
  };

  // ── OPERATIONS & ALGEBRAIC THINKING ──────────────────────────────────────
  T.equalShare = () => {
    const g = ri(3, 9), e = ri(3, 9), total = g * e, name = pick(NAMES);
    const [things, holders] = pick([['books', 'shelves'], ['stickers', 'pages'], ['cookies', 'plates'], ['crayons', 'boxes'], ['marbles', 'bags']]);
    return {
      topic: 'Multiplication & Division', std: '3.OA.A.3', type: 'numpad',
      stem: `<p>${name} has ${total} ${things} and ${g} ${holders} to put them on. ${name} puts the same number of ${things} on each of the ${holders}.</p><p>How many ${things} are on each of the ${holders}?</p>`,
      check: (r, a) => near(ansVal(a), e), answerText: (r, a) => txt(a), correctText: String(e),
      explanation: `Sharing equally means division: ${total} ÷ ${g} = ${e}. Check: ${g} × ${e} = ${total}.`
    };
  };

  T.twoStepTimes = () => {
    const days = ri(2, 5), mins = pick([10, 15, 20, 5]), weeks = ri(2, 3), name = pick(NAMES);
    const act = pick(['rides a bike', 'practices piano', 'reads', 'walks the dog']);
    return {
      topic: 'Multiplication & Division', std: '3.OA.D.8', type: 'numpad',
      stem: `<p>${name} ${act} ${days} days a week, for ${mins} minutes each day.</p><p>How many minutes does ${name} spend in ${weeks} weeks?</p>`,
      check: (r, a) => near(ansVal(a), days * mins * weeks), answerText: (r, a) => txt(a), correctText: String(days * mins * weeks),
      explanation: `One week: ${days} × ${mins} = ${days * mins} minutes. ${weeks} weeks: ${days * mins} × ${weeks} = ${days * mins * weeks} minutes.`
    };
  };

  T.associative = () => {
    const a = pick([2, 3, 4, 5, 6]), b = pick([2, 3, 5]), c = pick([2, 3, 4]), k = pick([2, 3]);
    // a*b*c*k = (a*b*c)*k  →  show as  (a*b) × c × k = (a*b*c) × ?
    const lhs = [a * b, c, k], prod = a * b * c * k, left = a * b * c;
    return {
      topic: 'Multiplication & Division', std: '3.OA.B.5', type: 'numpad',
      stem: `<p>An equation is shown.</p><p class="big">${lhs.join(' × ')} = ${left} × <span class="blank-box"></span></p><p>What is the missing value?</p>`,
      check: (r, a2) => near(ansVal(a2), k), answerText: (r, a2) => txt(a2), correctText: String(k),
      explanation: `${lhs[0]} × ${lhs[1]} = ${left}, so the left side is ${left} × ${k}. The two sides match when the missing value is ${k}. (Both equal ${prod}.)`
    };
  };

  T.missingDividend = () => {
    const b = ri(3, 9), c = ri(3, 9);
    return {
      topic: 'Multiplication & Division', std: '3.OA.A.4', type: 'numpad',
      stem: `<p>An equation is shown.</p><p class="big"><span class="blank-box"></span> ÷ ${b} = ${c}</p><p>What is the missing number?</p>`,
      check: (r, a) => near(ansVal(a), b * c), answerText: (r, a) => txt(a), correctText: String(b * c),
      explanation: `Think multiplication: ? ÷ ${b} = ${c} means ${b} × ${c} = ?. ${b} × ${c} = ${b * c}.`
    };
  };

  T.missingFactor = () => {
    const a = ri(3, 9), b = ri(3, 9);
    return {
      topic: 'Multiplication & Division', std: '3.OA.A.4', type: 'numpad',
      stem: `<p>What number makes the equation true?</p><p class="big">${a} × <span class="blank-box"></span> = ${a * b}</p>`,
      check: (r, x) => near(ansVal(x), b), answerText: (r, x) => txt(x), correctText: String(b),
      explanation: `Ask "${a} times what is ${a * b}?" — or divide: ${a * b} ÷ ${a} = ${b}.`
    };
  };

  T.bagsCloze = () => {
    const bags = ri(3, 5), each = ri(3, 6), total = bags * each, name = pick(NAMES);
    let svg = '<svg width="' + (bags * 70) + '" height="90">';
    for (let i = 0; i < bags; i++) {
      const x = i * 70 + 5; svg += `<path d="M${x + 8} 8 h44 l-4 20 q14 20 10 50 h-56 q-4 -30 10 -50 z" fill="#fff" stroke="#000" stroke-width="1.5"/>`;
      for (let k = 0; k < each; k++) svg += `<circle cx="${x + 15 + (k % 3) * 14}" cy="${58 + Math.floor(k / 3) * 13}" r="6" fill="#ddd" stroke="#555"/>`;
    }
    svg += '</svg>';
    const exprs = [`${each} − ${bags}`, `${each} + ${bags}`, `${each} × ${bags}`, `${each} ÷ ${bags}`];
    const totals = [...new Set([each - bags > 0 ? each - bags : 1, each + bags, total, total + each])].sort((x, y) => x - y);
    return {
      topic: 'Multiplication & Division', std: '3.OA.A.1', type: 'cloze',
      stem: `<p>${name} puts all of the marbles into bags as shown.</p>${svg}<p>Complete the sentences to describe ${name}'s bags of marbles.</p>`,
      parts: ['<p>The total number of marbles can be modeled by the expression ', { dd: exprs }, '.</p><p>So the total number of marbles is ', { dd: totals.map(String) }, '.</p>'],
      check: (r) => r && r.dd && r.dd[0] === 2 && totals[r.dd[1]] === total,
      answerText: (r) => `${r && r.dd && r.dd[0] != null ? exprs[r.dd[0]] : '?'}; ${r && r.dd && r.dd[1] != null ? totals[r.dd[1]] : '?'}`,
      correctText: `${each} × ${bags}; ${total}`,
      explanation: `There are ${bags} equal groups with ${each} marbles in each group. Equal groups → multiply: ${each} × ${bags} = ${total}.`
    };
  };

  T.divisionValue = () => {
    const b = ri(2, 9), c = ri(3, 10), a = b * c;
    const opts = [...new Set([c, a - b, a + b, a * b > 100 ? c + 10 : a * b])].sort((x, y) => x - y);
    return {
      topic: 'Multiplication & Division', std: '3.OA.C.7', type: 'mcq',
      stem: `<p>An expression is shown.</p><p class="big">${a} ÷ ${b}</p><p>What is the value of the expression?</p>`,
      options: opts.map(String), correct: opts.indexOf(c), check: (r) => r === opts.indexOf(c),
      answerText: (r) => (r != null ? opts[r] : '(no answer)'), correctText: String(c),
      explanation: `${b} × ${c} = ${a}, so ${a} ÷ ${b} = ${c}. (The other choices come from subtracting, adding or multiplying instead of dividing.)`
    };
  };

  T.equationWithLetter = () => {
    const packs = ri(3, 6), per = pick([6, 8, 10, 12]), give = ri(1, packs - 1) * pick([2, 5]) + ri(1, 4), name = pick(NAMES), L = pick(['s', 'n', 'm']);
    const left = packs * per - give;
    return {
      topic: 'Multiplication & Division', std: '3.OA.D.8', type: 'numpad', variable: L, ops: true,
      stem: `<p>${name} bought ${packs} packs of stickers with ${per} stickers in each pack. ${name} gave ${give} stickers to friends.</p><p>Create an equation to represent the number of stickers, <i>${L}</i>, that ${name} has left. Use <i>${L}</i> in your equation.</p>`,
      check: (r, a) => equationWorks(a, L, left),
      answerText: (r, a) => txt(a), correctText: `${packs} × ${per} − ${give} = ${L}   (${L} = ${left})`,
      explanation: `First find the total: ${packs} × ${per} = ${packs * per}. Then subtract the stickers given away: ${packs * per} − ${give} = ${left}. One equation is ${packs} × ${per} − ${give} = ${L}.`
    };
  };

  T.skipCount = () => {
    const s = ri(3, 9), start = s * ri(1, 3), seq = [0, 1, 2, 3].map((k) => start + k * s);
    return {
      topic: 'Multiplication & Division', std: '3.OA.D.9', type: 'numpad',
      stem: `<p>${pick(NAMES)} uses skip-counting to make the pattern shown.</p><p class="big">${seq.join(', ')}, ...</p><p>What is the next number in the pattern?</p>`,
      check: (r, a) => near(ansVal(a), start + 4 * s), answerText: (r, a) => txt(a), correctText: String(start + 4 * s),
      explanation: `Each number is ${s} more than the one before. ${seq[3]} + ${s} = ${start + 4 * s}.`
    };
  };

  // ── NUMBER & OPERATIONS IN BASE TEN ──────────────────────────────────────
  T.roundingClue = () => {
    const x = ri(12, 98) * 10 + pick([1, 2, 3, 4, 5]);
    const R10 = Math.round(x / 10) * 10 + (x % 10 === 5 ? 0 : 0);
    const r10 = x % 10 >= 5 ? Math.ceil(x / 10) * 10 : Math.floor(x / 10) * 10;
    const maxN = r10 + 4;
    return {
      topic: 'Place Value & Rounding', std: '3.NBT.A.1', type: 'numpad',
      stem: `<p>A student writes a number.</p><ul><li>The number is greater than ${x}.</li><li>The number rounds to the same nearest ten as ${x}.</li></ul><p>What is one possible value of the number?</p>`,
      check: (r, a) => { if (!isPlainNumber(a)) return false; const v = +a.text; const rv = v % 10 >= 5 ? Math.ceil(v / 10) * 10 : Math.floor(v / 10) * 10; return v > x && rv === r10; },
      answerText: (r, a) => txt(a), correctText: `any number from ${x + 1} to ${maxN}`,
      explanation: `${x} rounds to ${r10}. Numbers that round to ${r10} go from ${r10 - 5} to ${r10 + 4}. The ones greater than ${x} are ${x + 1} to ${maxN}.`
    };
  };

  T.placePattern = () => {
    const a = ri(5, 9), b = ri(1, a - 1), op = pick(['−', '+']);
    const rows = op === '−' ? [[a, a - b, b], [a * 10, (a - b) * 10, b * 10], [a * 100, (a - b) * 100, b * 100]] : [[b, a, a - b], [b * 10, a * 10, (a - b) * 10], [b * 100, a * 100, (a - b) * 100]];
    const parts = []; rows.forEach((r, i) => { parts.push(`<p class="big">${r[0]} ${op} `, { box: i }, ` = ${r[1]}</p>`); });
    return {
      topic: 'Place Value & Rounding', std: '3.NBT.A.2', type: 'cloze', stem: `<p>Enter a number to complete each equation.</p>`, parts,
      check: (r, ans) => rows.every((row, i) => near(ansVal(ans[i]), row[2])),
      answerText: (r, ans) => rows.map((row, i) => txt(ans[i])).join(', '), correctText: rows.map((r) => r[2]).join(', '),
      explanation: `Use the pattern: if ${rows[0][0]} ${op} ${rows[0][2]} = ${rows[0][1]}, then ${rows[1][0]} ${op} ${rows[1][2]} = ${rows[1][1]} (tens) and ${rows[2][0]} ${op} ${rows[2][2]} = ${rows[2][1]} (hundreds).`
    };
  };

  T.roundSelectAll = () => {
    const T10 = ri(15, 95) * 10;
    const cand = shuffle([T10 - 5, T10 - 3, T10 - 7, T10 + 2, T10 + 4, T10 + 6, T10 + 9, T10 - 10]).slice(0, 5).sort((x, y) => x - y);
    const ok = cand.map((v) => (v % 10 >= 5 ? Math.ceil(v / 10) * 10 : Math.floor(v / 10) * 10) === T10);
    if (!ok.some(Boolean)) { cand[0] = T10 + 1; ok[0] = true; }
    const corr = cand.map((v, i) => (ok[i] ? i : -1)).filter((i) => i >= 0);
    return {
      topic: 'Place Value & Rounding', std: '3.NBT.A.1', type: 'multi',
      stem: `<p>Select <b>all</b> of the numbers that round to ${T10} when rounded to the nearest ten.</p>`,
      options: cand.map(String), correct: corr,
      check: (r) => Array.isArray(r) && r.length === corr.length && corr.every((i) => r.includes(i)),
      answerText: (r) => (r && r.length ? r.map((i) => cand[i]).join(', ') : '(none selected)'), correctText: corr.map((i) => cand[i]).join(', '),
      explanation: `Numbers from ${T10 - 5} up to ${T10 + 4} round to ${T10}. A 5 in the ones place rounds UP.`
    };
  };

  T.addSub1000 = () => {
    const add = R() < 0.5;
    let a = ri(120, 780), b = ri(110, 480);
    if (!add && b > a) [a, b] = [b, a];
    if (add && a + b > 999) b = 999 - a - ri(0, 50);
    const ansv = add ? a + b : a - b, name = pick(NAMES);
    const story = add ? `A school library has ${a} fiction books and ${b} nonfiction books. How many books does the library have in all?`
      : `A farm stand had ${a} apples. ${name} sold ${b} apples. How many apples are left?`;
    return {
      topic: 'Place Value & Rounding', std: '3.NBT.A.2', type: 'numpad', stem: `<p>${story}</p>`,
      check: (r, x) => near(ansVal(x), ansv), answerText: (r, x) => txt(x), correctText: String(ansv),
      explanation: add ? `Add ones, tens, then hundreds: ${a} + ${b} = ${ansv}.` : `Subtract, regrouping if needed: ${a} − ${b} = ${ansv}. Check: ${ansv} + ${b} = ${a}.`
    };
  };

  T.timesTens = () => {
    const a = ri(2, 9), b = ri(2, 9) * 10;
    return {
      topic: 'Place Value & Rounding', std: '3.NBT.A.3', type: 'numpad',
      stem: `<p>What is the value of the expression?</p><p class="big">${a} × ${b}</p>`,
      check: (r, x) => near(ansVal(x), a * b), answerText: (r, x) => txt(x), correctText: String(a * b),
      explanation: `${a} × ${b / 10} = ${a * b / 10}, and ${b} is ${b / 10} tens, so ${a} × ${b} = ${a * b / 10} tens = ${a * b}.`
    };
  };

  // ── MEASUREMENT & DATA ───────────────────────────────────────────────────
  T.elapsedTime = () => {
    const h = ri(1, 5), m1 = ri(0, 30), dur = ri(14, 29 + (30 - m1)), m2 = m1 + dur, name = pick(NAMES);
    const place = pick(['library', 'park', 'swimming pool', 'museum']);
    const fmt = (hh, mm) => `${hh}:${String(mm).padStart(2, '0')} p.m.`;
    return {
      topic: 'Measurement & Data', std: '3.MD.A.1', type: 'numpad',
      stem: `<p>${name} arrived at the ${place} at ${fmt(h, m1)} and left at ${fmt(h, m2)}</p><p>How many minutes did ${name} spend at the ${place}?</p>`,
      check: (r, a) => near(ansVal(a), dur), answerText: (r, a) => txt(a), correctText: String(dur),
      explanation: `Count on from ${fmt(h, m1)} to ${fmt(h, m2)}: ${m2} − ${m1} = ${dur} minutes.`
    };
  };

  T.buildBarGraph = () => {
    const step = pick([2, 3]), max = step * 8;
    const [title, xl, cats] = pick([['Favorite Fruit', 'Fruit', ['Apple', 'Banana', 'Grape']], ['Pets at Home', 'Number of Pets', ['0', '1', '2']], ['Books Read', 'Week', ['Week 1', 'Week 2', 'Week 3']]]);
    const vals = cats.map(() => step * ri(1, 8));
    const table = `<table class="data-table"><tr><th>${xl}</th><th>Number of Students</th></tr>${cats.map((c, i) => `<tr><td>${c}</td><td>${vals[i]}</td></tr>`).join('')}</table>`;
    return {
      topic: 'Measurement & Data', std: '3.MD.B.3', type: 'bargraph', layout: 'split', cats, max, step, labelStep: step * 2, title, ylabel: 'Number of Students',
      stem: `<p>A class voted, and the results are shown in the table.</p><p class="tbl-title">${title}</p>${table}<p>Click on the graph to create a bar graph that shows the results.</p>`,
      check: (r) => r && cats.every((c, i) => r[i] === vals[i]),
      answerText: (r) => cats.map((c, i) => `${c}: ${r && r[i] != null ? r[i] : 0}`).join(', '), correctText: cats.map((c, i) => `${c}: ${vals[i]}`).join(', '),
      explanation: `Each bar must reach the number in the table. The scale counts by ${step * 2} on the labels, and each line in between is ${step}. Use the lines halfway between labels for numbers like ${step * 3}.`
    };
  };

  T.readBarGraph = () => {
    const cats = shuffle(['Soccer', 'Swim', 'Tennis', 'Art']).slice(0, 4), vals = cats.map(() => 2 * ri(2, 9));
    const i = ri(0, 3); let j = ri(0, 3); while (j === i || vals[j] === vals[i]) { j = (j + 1) % 4; if (vals[j] === vals[i]) vals[j] += 2; }
    const [hi, lo] = vals[i] > vals[j] ? [i, j] : [j, i], diff = vals[hi] - vals[lo];
    const W = 340, H = 200, x0 = 40, y0 = 170, sc = 7;
    let svg = `<svg width="${W}" height="${H + 20}"><line x1="${x0}" y1="${y0}" x2="${W - 10}" y2="${y0}" stroke="#000"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="10" stroke="#000"/>`;
    for (let v = 0; v <= 20; v += 4) svg += `<line x1="${x0}" y1="${y0 - v * sc}" x2="${W - 10}" y2="${y0 - v * sc}" stroke="#ccc"/><text x="${x0 - 6}" y="${y0 - v * sc + 4}" text-anchor="end" font-size="12">${v}</text>`;
    cats.forEach((c, k) => { const x = x0 + 15 + k * 72; svg += `<rect x="${x}" y="${y0 - vals[k] * sc}" width="44" height="${vals[k] * sc}" fill="#555"/><text x="${x + 22}" y="${y0 + 16}" text-anchor="middle" font-size="12">${c}</text>`; });
    svg += '</svg>';
    return {
      topic: 'Measurement & Data', std: '3.MD.B.3', type: 'numpad',
      stem: `<p>The bar graph shows how many students signed up for each club.</p><p class="tbl-title">Club Sign-Ups</p>${svg}<p>How many more students signed up for ${cats[hi]} than for ${cats[lo]}?</p>`,
      check: (r, a) => near(ansVal(a), diff), answerText: (r, a) => txt(a), correctText: String(diff),
      explanation: `Read each bar: ${cats[hi]} = ${vals[hi]}, ${cats[lo]} = ${vals[lo]}. "How many more" means subtract: ${vals[hi]} − ${vals[lo]} = ${diff}.`
    };
  };

  // ── GEOMETRY ─────────────────────────────────────────────────────────────
  T.shapeAttributes = () => {
    const sets = [
      { clues: ['All of the sides have the same length.', 'It is a quadrilateral.'], opts: ['square', 'hexagon', 'rhombus', 'rectangle', 'equilateral triangle'], ok: ['square', 'rhombus'], why: 'Quadrilaterals have 4 sides. Squares and rhombuses always have 4 equal sides. A rectangle can have unequal sides.' },
      { clues: ['It has 4 right angles.', 'It is a quadrilateral.'], opts: ['rectangle', 'rhombus', 'square', 'trapezoid', 'pentagon'], ok: ['rectangle', 'square'], why: 'Rectangles and squares always have 4 right angles. A rhombus or trapezoid does not always.' },
      { clues: ['It has 2 pairs of parallel sides.', 'It is a quadrilateral.'], opts: ['parallelogram', 'trapezoid', 'rectangle', 'triangle', 'square'], ok: ['parallelogram', 'rectangle', 'square'], why: 'Parallelograms, rectangles and squares all have two pairs of parallel sides. A trapezoid has only one pair (in grade 3 materials).' }
    ];
    const s = pick(sets), opts = shuffle(s.opts), corr = opts.map((o, i) => (s.ok.includes(o) ? i : -1)).filter((i) => i >= 0);
    return {
      topic: 'Geometry', std: '3.G.A.1', type: 'multi',
      stem: `<p>Two statements that describe a shape are shown.</p><ul>${s.clues.map((c) => `<li>${c}</li>`).join('')}</ul><p>Select <b>all</b> of the shapes for which both statements are <b>always</b> true.</p>`,
      options: opts, correct: corr,
      check: (r) => Array.isArray(r) && r.length === corr.length && corr.every((i) => r.includes(i)),
      answerText: (r) => (r && r.length ? r.map((i) => opts[i]).join(', ') : '(none selected)'), correctText: s.ok.join(', '), explanation: s.why
    };
  };

  T.drawQuad = () => {
    const v = pick(['para', 'rectNotSquare']);
    const clues = v === 'para' ? ['Has no right angles', 'Has side lengths that are not all equal', 'Has 2 pairs of opposite sides that are equal'] : ['Has 4 right angles', 'Has side lengths that are not all equal'];
    return {
      topic: 'Geometry', std: '3.G.A.1', type: 'griddraw', layout: 'split', cols: 10, rows: 10,
      stem: `<p>${pick(NAMES)} draws a quadrilateral with the attributes shown.</p><ul>${clues.map((c) => `<li>${c}</li>`).join('')}</ul><p>Click on the grid to draw a quadrilateral that could be the one described.</p>`,
      check: (r) => { const g = polyInfo(r && r.points); if (!g || g.n !== 4) return false; return v === 'para' ? g.isPara && !g.hasRight && !g.allEqual : g.isRect && !g.allEqual; },
      answerText: (r) => { const g = polyInfo(r && r.points); return g ? `${g.n} corners${g.isRect ? ', rectangle' : ''}${g.isPara && !g.isRect ? ', parallelogram' : ''}${g.allEqual ? ', all sides equal' : ''}` : '(no shape drawn)'; },
      correctText: v === 'para' ? 'a slanted parallelogram (not a rectangle, not a rhombus)' : 'a rectangle that is not a square',
      explanation: v === 'para' ? 'Opposite sides equal and parallel but no square corners: slide the top side over so the shape leans. Make the top longer than the slanted sides so not all sides are equal.' : 'Four right angles makes a rectangle; make it longer than it is tall so it is not a square.'
    };
  };

  T.partitionShape = () => {
    const d = pick([3, 4, 6]);
    const opts = [`1/${d}`, `1/${d + 2}`, `${d}/1`, `1/${d - 1}`];
    const w = 240, pw = w / d;
    let svg = `<svg width="${w + 2}" height="62">`; for (let k = 0; k < d; k++) svg += `<rect x="${1 + k * pw}" y="1" width="${pw}" height="60" fill="${k === 0 ? '#9e9a96' : '#fff'}" stroke="#000" stroke-width="1.5"/>`; svg += '</svg>';
    const order = shuffle([0, 1, 2, 3]);
    return {
      topic: 'Geometry', std: '3.G.A.2', type: 'mcq',
      stem: `<p>A rectangle is divided into ${d} parts with equal area.</p>${svg}<p>What fraction of the whole area is the shaded part?</p>`,
      options: order.map((i) => opts[i]), correct: order.indexOf(0), check: (r) => r === order.indexOf(0),
      answerText: (r) => (r != null ? opts[order[r]] : '(no answer)'), correctText: `1/${d}`,
      explanation: `Each of the ${d} equal parts is 1/${d} of the whole area.`
    };
  };

  // ── geometry helpers ──
  function round2(x) { return Math.round(x * 100) / 100; }
  // order corners around their center so click order never makes a "bowtie"
  function orderPoints(points) {
    if (!points || points.length < 3) return points || [];
    const cx = points.reduce((s, p) => s + p[0], 0) / points.length, cy = points.reduce((s, p) => s + p[1], 0) / points.length;
    return points.slice().sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
  }
  function polyInfo(points) {
    if (!points || points.length < 3) return null;
    const P = orderPoints(points), n = P.length; let a2 = 0, per = 0; const vec = [], len = [];
    for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; a2 += p[0] * q[1] - q[0] * p[1]; const v = [q[0] - p[0], q[1] - p[1]]; vec.push(v); const l = Math.hypot(v[0], v[1]); len.push(l); per += l; }
    const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
    const right = vec.map((v, i) => dot(v, vec[(i + 1) % n]) === 0);
    const info = { n, area: Math.abs(a2) / 2, perim: per, hasRight: right.some(Boolean), isRect: false, isPara: false, allEqual: len.every((l) => near(l, len[0])) };
    if (n === 4) {
      info.isPara = vec[0][0] === -vec[2][0] && vec[0][1] === -vec[2][1] && vec[1][0] === -vec[3][0] && vec[1][1] === -vec[3][1];
      info.isRect = info.isPara && right.every(Boolean);
    }
    return info;
  }
  function equationWorks(ans, L, value) {
    if (!ans || !ans.expr) return false;
    const e = ans.expr; if (!e.includes(L) || (e.match(/=/g) || []).length !== 1) return false;
    const [l, r] = e.split('=');
    const ev = (side, v) => safeEval(side.split(L).join(`(${v})`));
    const ok1 = near(ev(l, value), ev(r, value));
    const ok2 = near(ev(l, value + 7), ev(r, value + 7));
    return ok1 && !ok2 && !isNaN(ev(l, value));
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  BLUEPRINT — 31 items per test, mirroring a typical Grade 3 topic mix
  // ══════════════════════════════════════════════════════════════════════════
  const BLUEPRINT = {
    must: ['nlPlot', 'nlIdentify', 'fracModel', 'compareTable', 'fracBetween', 'nlDrag', 'wholeFromPart', 'shadedFraction', 'nlMissingDen',
      'fenceCloze', 'lShapeArea', 'drawRectangle', 'gridArea', 'framePerimeter',
      'equalShare', 'twoStepTimes', 'associative', 'missingDividend', 'bagsCloze', 'divisionValue', 'equationWithLetter', 'skipCount',
      'roundingClue', 'placePattern', 'roundSelectAll',
      'elapsedTime', 'buildBarGraph',
      'shapeAttributes', 'drawQuad'],
    extra: ['unitFracCompare', 'unitSquareMeaning', 'missingFactor', 'addSub1000', 'timesTens', 'readBarGraph', 'partitionShape'],
    total: 31
  };

  function buildTest(seed) {
    R = mulberry32(seed >>> 0);
    const extras = shuffle(BLUEPRINT.extra).slice(0, BLUEPRINT.total - BLUEPRINT.must.length);
    const list = shuffle(BLUEPRINT.must.concat(extras));
    const items = list.map((k, i) => { const it = T[k](); it.tpl = k; it.id = i; return it; });
    R = Math.random;
    return items;
  }

  window.STATE_TEST_BANKS = window.STATE_TEST_BANKS || {};
  window.STATE_TEST_BANKS['g3-math'] = {
    key: 'g3-math', title: 'Grade 3 Math Practice Test', subject: 'state-test-math', grade: 'grade3',
    buildTest, templates: T, safeEval, polyInfo, orderPoints
  };
})();
