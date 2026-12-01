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
    const x = ri(12, 98) * 10 + pick([1, 2, 3, 5]); // (a number ending in 4 has no larger neighbor with the same nearest ten)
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

  // ══════════════════════════════════════════════════════════════════════════
  //  EXPANSION — more Grade 3 item types
  // ══════════════════════════════════════════════════════════════════════════
  const strip = (h) => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const fracTxt = (s) => strip(String(s).replace(/<span class="frac"><span>(\d+)<\/span><span>(\d+)<\/span><\/span>/g, '$1/$2'));
  // opts[0] is the correct option; labels (optional) are plain-text versions for review
  function mkMcq(o, opts, labels) {
    const order = shuffle(opts.map((_, k) => k)), options = order.map((k) => opts[k]), c = order.indexOf(0);
    const lab = (k) => (labels ? labels[order[k]] : fracTxt(options[k]));
    return Object.assign({ type: 'mcq', options, correct: c, check: (r) => r === c,
      answerText: (r) => (r != null ? lab(r) : '(no answer)'), correctText: labels ? labels[0] : fracTxt(opts[0]) }, o);
  }
  // opts: [[html, isCorrect], ...]
  function mkMulti(o, opts) {
    const sh = shuffle(opts), options = sh.map((x) => x[0]), corr = sh.map((x, k) => (x[1] ? k : -1)).filter((k) => k >= 0);
    return Object.assign({ type: 'multi', options, correct: corr,
      check: (r) => Array.isArray(r) && r.length === corr.length && corr.every((k) => r.includes(k)),
      answerText: (r) => (r && r.length ? r.map((k) => fracTxt(options[k])).join('; ') : '(none selected)'),
      correctText: corr.map((k) => fracTxt(options[k])).join('; ') }, o);
  }
  const numItem = (o, value) => Object.assign({ type: 'numpad', check: (r, a) => near(ansVal(a), value), answerText: (r, a) => txt(a), correctText: String(value) }, o);
  const barSVG = (d, n, w = 220, h = 34, y = 1) => { let s = ''; for (let k = 0; k < d; k++) s += `<rect x="${1 + k * w / d}" y="${y}" width="${w / d}" height="${h}" fill="${k < n ? '#9e9a96' : '#fff'}" stroke="#000" stroke-width="1.5"/>`; return s; };

  // ── Fractions ──
  T.equivStatement = () => {
    const d = pick([2, 3, 4]), n = ri(1, d - 1), m = pick([2, 3]) * d, k = m / d;
    const svg = `<svg width="232" height="96">${barSVG(d, n)}<g transform="translate(0,56)">${barSVG(m, n * k)}</g></svg>`;
    return mkMcq({
      topic: 'Fractions', std: '3.NF.A.3b',
      stem: `<p>Two models are the same size. The shaded parts are shown.</p>${svg}<p>Which statement about ${frac(n, d)} and ${frac(n * k, m)} is true?</p>`,
      explanation: `Both bars are the same size and the shaded parts cover exactly the same amount. ${n}/${d} = ${n * k}/${m}: each 1/${d} piece is split into ${k} smaller pieces, so there are ${k} times as many pieces shaded, but each is ${k} times smaller.`
    }, [`They are equal because the shaded parts cover the same amount of the same-size whole.`,
      `${n * k}/${m} is greater because more parts are shaded.`,
      `${n}/${d} is greater because its parts are bigger.`,
      `They are not equal because the denominators are different.`]);
  };

  T.wholeAsFraction = () => {
    const w = ri(1, 4), [d1, d2] = shuffle([2, 3, 4, 6, 8]).slice(0, 2);
    const opts = [[frac(w * d1, d1), true], [frac(w * d2, d2), true], [frac(w, 1), true], [frac(d1, w * d1), w === 1], [frac(w, w + d2), false], [frac(1, w + 1), false]];
    const seen = new Set(); const uniq = opts.filter((o) => { const t = fracTxt(o[0]); if (seen.has(t)) return false; seen.add(t); return true; });
    return mkMulti({
      topic: 'Fractions', std: '3.NF.A.3c',
      stem: `<p>Select <b>all</b> of the fractions that are equal to the whole number <b>${w}</b>.</p>`,
      explanation: `A fraction equals ${w} when the top number is ${w} times the bottom number (${w} whole${w > 1 ? 's' : ''} cut into equal parts, all counted). Also ${w}/1 means ${w} wholes.`
    }, uniq);
  };

  T.fracCompareReason = () => {
    const sameTop = R() < 0.5;
    let a, b, c, d;
    if (sameTop) { a = c = ri(1, 3); [b, d] = shuffle([3, 4, 6, 8].filter((x) => x > a)).slice(0, 2); }
    else { b = d = pick([4, 6, 8]); [a, c] = shuffle([1, 2, 3, 5].filter((x) => x < b)).slice(0, 2); }
    const v1 = a / b, v2 = c / d, sym = v1 > v2 ? 0 : 1;
    const nm = { 3: 'thirds', 4: 'fourths', 6: 'sixths', 8: 'eighths' };
    const reasons = sameTop
      ? [`${nm[Math.min(b, d)]} are larger pieces than ${nm[Math.max(b, d)]}`, `${nm[Math.max(b, d)]} are larger pieces than ${nm[Math.min(b, d)]}`, 'the fractions have the same numerator, so they are equal']
      : [`${Math.max(a, c)} pieces is more than ${Math.min(a, c)} pieces of the same size`, `${Math.min(a, c)} pieces is more than ${Math.max(a, c)} pieces of the same size`, 'the fractions have the same denominator, so they are equal'];
    return {
      topic: 'Fractions', std: '3.NF.A.3d', type: 'cloze',
      stem: `<p>${pick(NAMES)} compares two fractions that refer to the same whole.</p><p>Complete the sentence.</p>`,
      parts: ['<p>', frac(a, b), ' ', { dd: ['&gt;', '&lt;', '='] }, ' ', frac(c, d), '</p><p>because ', { dd: reasons }, '.</p>'],
      check: (r) => r && r.dd && r.dd[0] === sym && r.dd[1] === 0,
      answerText: (r) => `${a}/${b} ${r && r.dd && r.dd[0] != null ? ['>', '<', '='][r.dd[0]] : '?'} ${c}/${d} because ${r && r.dd && r.dd[1] != null ? reasons[r.dd[1]] : '?'}`,
      correctText: `${a}/${b} ${['>', '<'][sym]} ${c}/${d} because ${reasons[0]}`,
      explanation: sameTop ? `Same numerator: the fraction with the smaller denominator has bigger pieces, so it is greater.` : `Same denominator: the pieces are the same size, so the fraction with more pieces is greater.`
    };
  };

  T.sameWholeReason = () => {
    const [a, b] = shuffle(NAMES).slice(0, 2), food = pick([['pizza', 'small', 'large'], ['sandwich', 'short', 'long'], ['pan of brownies', 'small', 'big']]), f = pick([[1, 2], [1, 3], [3, 4], [2, 3]]);
    return mkMcq({
      topic: 'Fractions', std: '3.NF.A.3',
      stem: `<p>${a} ate ${frac(f[0], f[1])} of a ${food[1]} ${food[0]}. ${b} ate ${frac(f[0], f[1])} of a ${food[2]} ${food[0]}.</p><p>${b} says they ate the same amount. Which statement is true?</p>`,
      explanation: `Fractions can only be compared when they refer to the same-size whole. ${f[0]}/${f[1]} of a ${food[2]} ${food[0]} is more food than ${f[0]}/${f[1]} of a ${food[1]} one.`
    }, [`${b} is not correct. The wholes are different sizes, so ${b} ate more.`,
      `${b} is correct because both fractions are ${f[0]}/${f[1]}.`,
      `${b} is not correct because ${a} ate more.`,
      `${b} is correct because both people ate part of a ${food[0]}.`]);
  };

  T.unitFracCount = () => {
    const d = pick([3, 4, 6, 8]), n = ri(2, d), name = pick(NAMES);
    return {
      topic: 'Fractions', std: '3.NF.A.1', type: 'numpad', fracOK: true,
      stem: `<p>${name} has ${n} pieces of ribbon. Each piece is ${frac(1, d)} yard long.</p><p>What fraction of a yard is all of the ribbon put together? Enter a fraction.</p>`,
      check: (r, a) => { const f = fracParts(a); return !!f && f.d > 0 && near(f.n / f.d, n / d); },
      answerText: (r, a) => txt(a), correctText: `${n}/${d}`,
      explanation: `${n} pieces of 1/${d} make ${n}/${d}. The fraction a/b is made of a parts of size 1/b.`
    };
  };

  // ── Multiplication & Division ──
  T.arrayExpression = () => {
    const r = ri(2, 6), c = ri(3, 8); let svg = `<svg width="${c * 26 + 6}" height="${r * 26 + 6}">`;
    for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) svg += `<circle cx="${16 + x * 26}" cy="${16 + y * 26}" r="9" fill="#555"/>`;
    svg += '</svg>';
    return mkMcq({
      topic: 'Multiplication & Division', std: '3.OA.A.1',
      stem: `<p>${pick(NAMES)} arranged chairs in the array shown.</p>${svg}<p>Which expression can be used to find the total number of chairs?</p>`,
      explanation: `There are ${r} rows with ${c} chairs in each row: ${r} × ${c} = ${r * c}.`
    }, [`${r} × ${c}`, `${r} + ${c}`, `${r} × ${c + 1}`, `${r * c} − ${r}`]);
  };

  T.divisionEquations = () => {
    const g = ri(3, 8), e = ri(3, 9), t = g * e, thing = pick(['cookies', 'stickers', 'crayons', 'marbles']);
    return mkMulti({
      topic: 'Multiplication & Division', std: '3.OA.A.4',
      stem: `<p>There are ${t} ${thing} shared equally among ${g} friends.</p><p>Select <b>all</b> of the equations that could be used to find the number of ${thing} each friend gets.</p>`,
      explanation: `Sharing equally is division: ${t} ÷ ${g} = ?. Because multiplication and division are related, ${g} × ? = ${t} and ? × ${g} = ${t} also work. Each friend gets ${e}.`
    }, [[`${t} ÷ ${g} = ?`, true], [`${g} × ? = ${t}`, true], [`? × ${g} = ${t}`, true], [`${t} − ${g} = ?`, false], [`${t} × ${g} = ?`, false], [`${g} ÷ ${t} = ?`, false]]);
  };

  T.distributiveMissing = () => {
    const a = ri(3, 9), b = ri(6, 9), s = ri(2, b - 2), rest = b - s;
    return {
      topic: 'Multiplication & Division', std: '3.OA.B.5', type: 'inline',
      stem: `<p>${pick(NAMES)} breaks apart a factor to find ${a} × ${b}.</p><p>Enter the number that makes the equation true.</p>`,
      inline: [`${a} × ${b} = (${a} × ${s}) + (${a} × `, { box: 0 }, ')'],
      check: (r, x) => near(ansVal(x[0]), rest), answerText: (r, x) => txt(x[0]), correctText: String(rest),
      explanation: `${b} = ${s} + ${rest}, so ${a} × ${b} = (${a} × ${s}) + (${a} × ${rest}) = ${a * s} + ${a * rest} = ${a * b}.`
    };
  };

  T.evenOddStatements = () => {
    const pool = [['When you multiply any number by 2, the product is even.', true], ['When you multiply an odd number by an odd number, the product is odd.', true],
      ['When you multiply any number by 4, the product is even.', true], ['When you add two odd numbers, the sum is odd.', false],
      ['When you multiply any number by 5, the product always ends in 5.', false], ['When you multiply an even number by any number, the product is even.', true],
      ['When you multiply any number by 3, the product is odd.', false], ['When you add an even number and an odd number, the sum is odd.', true],
      ['When you multiply any number by 10, the product ends in 0.', true], ['When you multiply any number by 6, the product is odd.', false]];
    let ch; do { ch = shuffle(pool).slice(0, 5); } while (!ch.some((x) => x[1]) || !ch.some((x) => !x[1]));
    return mkMulti({
      topic: 'Multiplication & Division', std: '3.OA.D.9',
      stem: `<p>Select <b>all</b> of the statements that are true.</p>`,
      explanation: `Test each statement with examples. Even × anything = even; odd × odd = odd; ×10 ends in 0; ×5 ends in 0 or 5; odd + odd = even; ×3 can be even (3 × 2 = 6).`
    }, ch);
  };

  T.ruleTable = () => {
    const k = ri(2, 9), ins = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 5).sort((x, y) => x - y), blanks = [3, 4];
    let parts = [`<table class="data-table"><tr><th>Number of Boxes</th><th>Number of ${k === 2 ? 'Shoes' : 'Items'}</th></tr>`];
    ins.forEach((x, i) => { parts.push(`<tr><td>${x}</td><td>`); if (blanks.includes(i)) parts.push({ box: blanks.indexOf(i) }); else parts.push(String(x * k)); parts.push('</td></tr>'); });
    parts.push('</table>');
    return {
      topic: 'Multiplication & Division', std: '3.OA.D.9', type: 'cloze',
      stem: `<p>Each box has the same number of items. The table shows a pattern.</p><p>Enter the missing numbers in the table.</p>`, parts,
      check: (r, a) => blanks.every((b, j) => near(ansVal(a[j]), ins[b] * k)),
      answerText: (r, a) => blanks.map((b, j) => txt(a[j])).join(', '), correctText: blanks.map((b) => ins[b] * k).join(', '),
      explanation: `Each output is ${k} times the input (${ins[0]} → ${ins[0] * k}). So ${ins[3]} × ${k} = ${ins[3] * k} and ${ins[4]} × ${k} = ${ins[4] * k}.`
    };
  };

  T.twoStepAddMult = () => {
    const have = ri(12, 60), boxes = ri(3, 7), per = ri(4, 9), name = pick(NAMES), thing = pick(['crayons', 'pencils', 'beads', 'cards']), total = have + boxes * per;
    return numItem({
      topic: 'Multiplication & Division', std: '3.OA.D.8',
      stem: `<p>${name} has ${have} ${thing}. Then ${name} buys ${boxes} boxes with ${per} ${thing} in each box.</p><p>How many ${thing} does ${name} have now?</p>`,
      explanation: `First multiply: ${boxes} × ${per} = ${boxes * per}. Then add: ${have} + ${boxes * per} = ${total}.`
    }, total);
  };

  T.bestEstimate = () => {
    const a = ri(11, 69) * 10 + ri(1, 4), b = ri(11, 29) * 10 + ri(1, 4), add = R() < 0.6;
    const ra = Math.round(a / 100) * 100, rb = Math.round(b / 100) * 100, est = add ? ra + rb : ra - rb;
    if (!add && a < b) return T.bestEstimate();
    const opts = [...new Set([est, est + 100, est - 100, add ? a + b : a - b])];
    while (opts.length < 4) opts.push(est + 200 * opts.length);
    return mkMcq({
      topic: 'Place Value & Rounding', std: '3.OA.D.8',
      stem: `<p>${pick(NAMES)} wants to estimate ${a} ${add ? '+' : '−'} ${b} by rounding each number to the nearest hundred.</p><p>What is the estimate?</p>`,
      explanation: `${a} rounds to ${ra} and ${b} rounds to ${rb}. ${ra} ${add ? '+' : '−'} ${rb} = ${est}. (${add ? a + b : a - b} is the exact answer, not the estimate.)`
    }, opts.map(String));
  };

  // ── Place value ──
  T.missingDigitAdd = () => {
    const a = ri(121, 589), b = ri(112, 399), s = a + b, ad = String(a), pos = pick([0, 1, 2]), shown = ad.split(''); const dig = +shown[pos]; shown[pos] = '▢';
    return numItem({
      topic: 'Place Value & Rounding', std: '3.NBT.A.2',
      stem: `<p>One digit is missing from the addition problem.</p><p class="big">${shown.join('')} + ${b} = ${s}</p><p>What is the missing digit?</p>`,
      explanation: `${s} − ${b} = ${a}, so the missing digit is ${dig}. Check: ${a} + ${b} = ${s}.`
    }, dig);
  };

  T.roundingMatch = () => {
    const H = ri(2, 8) * 100, nums = new Set(); while (nums.size < 4) nums.add(H - 50 + ri(0, 99));
    const list = [...nums], cols = [String(H), String(H + 100)], cor = list.map((v) => (Math.round(v / 100) * 100 === H + 100 || v === H + 50 ? 1 : 0));
    return {
      topic: 'Place Value & Rounding', std: '3.NBT.A.1', type: 'match',
      stem: `<p>Round each number to the nearest hundred. Select the correct rounded number for each.</p>`,
      rowsHtml: list.map(String), cols, correct: cor,
      check: (r) => r && cor.every((c, i) => r[i] === c),
      answerText: (r) => list.map((v, i) => `${v} → ${r && r[i] != null ? cols[r[i]] : '?'}`).join('; '),
      correctText: list.map((v, i) => `${v} → ${cols[cor[i]]}`).join('; '),
      explanation: `Look at the tens digit. 0–4 tens: round down to ${H}. 5–9 tens: round up to ${H + 100}. (${H + 50} rounds up.)`
    };
  };

  T.subtractZeros = () => {
    const a = ri(2, 9) * 100 + pick([0, 0, 1, 2, 3, 4, 5]), b = ri(105, a - 15), name = pick(NAMES);
    return numItem({
      topic: 'Place Value & Rounding', std: '3.NBT.A.2',
      stem: `<p>A school has ${a} seats in the auditorium. ${b} seats are filled.</p><p>How many seats are empty?</p>`,
      explanation: `${a} − ${b} = ${a - b}. Regroup across the zero(s) when you need to. Check: ${a - b} + ${b} = ${a}.`
    }, a - b);
  };

  T.tensProductsMulti = () => {
    const p = pick([12, 18, 24, 36, 16]), target = p * 10;
    const pairs = []; for (let x = 2; x <= 9; x++) if (p % x === 0 && p / x <= 9 && p / x >= 2) pairs.push([x, p / x]);
    const good = shuffle(pairs).slice(0, 3).map(([x, y]) => [`${x} × ${y * 10}`, true]);
    const bad = shuffle([[2, 3], [4, 5], [3, 9], [7, 4], [5, 6], [9, 2], [6, 6]].filter(([x, y]) => x * y !== p)).slice(0, 2).map(([x, y]) => [`${x} × ${y * 10}`, false]);
    return mkMulti({
      topic: 'Place Value & Rounding', std: '3.NBT.A.3',
      stem: `<p>Select <b>all</b> of the expressions that have a value of ${target}.</p>`,
      explanation: `${target} is ${p} tens. Any one-digit × tens product equal to ${p} tens works, such as ${pairs.map(([x, y]) => `${x} × ${y * 10}`).join(', ')}.`
    }, good.concat(bad));
  };

  // ── Measurement & Data ──
  function clockSVG(h, m) {
    const c = 80, r = 70; let s = `<svg width="164" height="164"><circle cx="${c + 2}" cy="${c + 2}" r="${r}" fill="#fff" stroke="#000" stroke-width="3"/>`;
    for (let k = 0; k < 60; k++) { const a = k * Math.PI / 30, L = k % 5 ? 4 : 9; s += `<line x1="${c + 2 + (r - L) * Math.sin(a)}" y1="${c + 2 - (r - L) * Math.cos(a)}" x2="${c + 2 + r * Math.sin(a)}" y2="${c + 2 - r * Math.cos(a)}" stroke="#000" stroke-width="${k % 5 ? 1 : 2}"/>`; }
    for (let k = 1; k <= 12; k++) { const a = k * Math.PI / 6; s += `<text x="${c + 2 + (r - 19) * Math.sin(a)}" y="${c + 7 - (r - 19) * Math.cos(a)}" text-anchor="middle" font-size="13">${k}</text>`; }
    const ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30;
    s += `<line x1="${c + 2}" y1="${c + 2}" x2="${c + 2 + 36 * Math.sin(ha)}" y2="${c + 2 - 36 * Math.cos(ha)}" stroke="#000" stroke-width="5" stroke-linecap="round"/>`;
    s += `<line x1="${c + 2}" y1="${c + 2}" x2="${c + 2 + 58 * Math.sin(ma)}" y2="${c + 2 - 58 * Math.cos(ma)}" stroke="#000" stroke-width="2.5" stroke-linecap="round"/><circle cx="${c + 2}" cy="${c + 2}" r="4"/></svg>`;
    return s;
  }
  T.clockRead = () => {
    const h = ri(1, 12), m = ri(6, 53), f = (hh, mm) => `${hh}:${String(mm).padStart(2, '0')}`;
    return mkMcq({
      topic: 'Measurement & Data', std: '3.MD.A.1',
      stem: `<p>${pick(NAMES)} looks at the clock when the school bus arrives.</p>${clockSVG(h, m)}<p>What time does the clock show?</p>`,
      explanation: `The short hand is between ${h} and ${h % 12 + 1}, so the hour is ${h}. The long hand points ${m} minute marks past the 12 (count by 5s, then by 1s): ${f(h, m)}.`
    }, [f(h, m), f(h, m + 5), f(h % 12 + 1, m), f(h, m - 5)]);
  };

  T.timeEndChoice = () => {
    const h = ri(1, 9), m = pick([15, 20, 25, 30, 35, 40, 45, 50]), d = ri(20, 50), tot = m + d, eh = tot >= 60 ? h + 1 : h, em = tot % 60;
    const f = (hh, mm) => `${hh}:${String(mm).padStart(2, '0')} p.m.`, act = pick(['soccer practice', 'a piano lesson', 'a movie', 'art class']);
    return mkMcq({
      topic: 'Measurement & Data', std: '3.MD.A.1',
      stem: `<p>${pick(NAMES)} starts ${act} at ${f(h, m)}. It lasts ${d} minutes.</p><p>What time does it end?</p>`,
      explanation: `Count on ${d} minutes from ${f(h, m)}. ${60 - m < d ? `${60 - m} minutes gets to ${h + 1}:00, then ${d - (60 - m)} more minutes is ${f(eh, em)}.` : `${m} + ${d} = ${tot}, so it ends at ${f(eh, em)}.`}`
    }, (() => { const o = [f(eh, em)]; [tot >= 60 ? f(h, em) : f(h + 1, em), f(eh, (em + 10) % 60), f(eh, (em + 50) % 60), f(eh + 1, em)].forEach((x) => { if (o.length < 4 && !o.includes(x)) o.push(x); }); return o; })());
  };

  T.liquidMass = () => {
    const v = pick(['pour', 'bags', 'compare']), name = pick(NAMES);
    if (v === 'pour') { const b = ri(3, 8), e = ri(3, 9); return numItem({ topic: 'Measurement & Data', std: '3.MD.A.2', stem: `<p>A tank holds ${b * e} liters of water. ${name} pours all of the water equally into ${b} buckets.</p><p>How many liters of water are in each bucket?</p>`, explanation: `${b * e} ÷ ${b} = ${e} liters in each bucket.` }, e); }
    if (v === 'bags') { const k = ri(2, 9), n = ri(3, 9); return numItem({ topic: 'Measurement & Data', std: '3.MD.A.2', stem: `<p>Each bag of rice has a mass of ${k} kilograms. ${name} buys ${n} bags.</p><p>What is the total mass, in kilograms, of the rice?</p>`, explanation: `${n} × ${k} = ${n * k} kilograms.` }, n * k); }
    const a = ri(250, 600), b = ri(120, a - 40); return numItem({ topic: 'Measurement & Data', std: '3.MD.A.2', stem: `<p>A melon has a mass of ${a} grams. An apple has a mass of ${b} grams.</p><p>How many more grams is the mass of the melon than the mass of the apple?</p>`, explanation: `${a} − ${b} = ${a - b} grams.` }, a - b);
  };

  T.linePlotRead = () => {
    const w = ri(2, 6), lab = ['', ' 1/4', ' 1/2', ' 3/4', ''], counts = [0, 1, 2, 3, 4].map(() => ri(0, 4)); counts[2] = Math.max(1, counts[2]); counts[4] = Math.max(1, counts[4]);
    const W = 420, x0 = 40, st = 85, y = 150; let s = `<svg width="${W}" height="200"><line x1="20" y1="${y}" x2="${W - 20}" y2="${y}" stroke="#000" stroke-width="2"/>`;
    for (let k = 0; k < 5; k++) { const x = x0 + k * st; s += `<line x1="${x}" y1="${y - 7}" x2="${x}" y2="${y + 7}" stroke="#000" stroke-width="2"/><text x="${x}" y="${y + 26}" text-anchor="middle" font-size="14">${k === 4 ? w + 1 : w}${lab[k]}</text>`; for (let j = 0; j < counts[k]; j++) s += `<text x="${x}" y="${y - 14 - j * 24}" text-anchor="middle" font-size="20" font-weight="bold">X</text>`; }
    s += `<text x="${W / 2}" y="${y + 46}" text-anchor="middle" font-size="13">Length (inches)</text></svg>`;
    const ans = counts[2] + counts[3] + counts[4];
    return numItem({
      topic: 'Measurement & Data', std: '3.MD.B.4',
      stem: `<p>${pick(NAMES)} measured some leaves to the nearest quarter inch. The line plot shows the lengths.</p>${s}<p>How many leaves are <b>at least</b> ${w} 1/2 inches long?</p>`,
      explanation: `"At least ${w} 1/2" means ${w} 1/2 or longer. Count the X's at ${w} 1/2, ${w} 3/4 and ${w + 1}: ${counts[2]} + ${counts[3]} + ${counts[4]} = ${ans}.`
    }, ans);
  };

  T.pictureGraph = () => {
    const key = pick([2, 4, 5, 10]), cats = shuffle(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']).slice(0, 4), icons = cats.map(() => ri(1, 6));
    const i = ri(0, 3); let j = (i + ri(1, 3)) % 4; if (icons[i] === icons[j]) icons[j] = icons[j] === 6 ? 1 : icons[j] + 1;
    const both = R() < 0.5, v = icons.map((n) => n * key), ans = both ? v[i] + v[j] : Math.abs(v[i] - v[j]);
    const row = (n) => '★'.repeat(n);
    const tbl = `<p class="tbl-title">Books Returned to the Library</p><table class="data-table">${cats.map((c, k) => `<tr><td>${c}</td><td style="text-align:left;letter-spacing:4px;font-size:20px">${row(icons[k])}</td></tr>`).join('')}</table><p><b>Key:</b> ★ = ${key} books</p>`;
    return numItem({
      topic: 'Measurement & Data', std: '3.MD.B.3',
      stem: `<p>The picture graph shows how many books were returned each day.</p>${tbl}<p>${both ? `How many books were returned on ${cats[i]} and ${cats[j]} altogether?` : `What is the difference between the number of books returned on ${cats[i]} and on ${cats[j]}?`}</p>`,
      explanation: `Each ★ stands for ${key} books. ${cats[i]}: ${icons[i]} × ${key} = ${v[i]}. ${cats[j]}: ${icons[j]} × ${key} = ${v[j]}. ${both ? `${v[i]} + ${v[j]} = ${ans}` : `${Math.max(v[i], v[j])} − ${Math.min(v[i], v[j])} = ${ans}`}.`
    }, ans);
  };

  T.areaDistributive = () => {
    const [a, b, c] = shuffle([2, 3, 4, 5, 6, 7]).slice(0, 3), sc = 26;
    const svg = `<svg width="${(b + c) * sc + 50}" height="${a * sc + 40}"><rect x="10" y="10" width="${b * sc}" height="${a * sc}" fill="#e6e1dc" stroke="#000" stroke-width="2"/><rect x="${10 + b * sc}" y="10" width="${c * sc}" height="${a * sc}" fill="#fff" stroke="#000" stroke-width="2"/><text x="${10 + b * sc / 2}" y="${a * sc + 30}" text-anchor="middle" font-size="14">${b} ft</text><text x="${10 + b * sc + c * sc / 2}" y="${a * sc + 30}" text-anchor="middle" font-size="14">${c} ft</text><text x="${(b + c) * sc + 16}" y="${10 + a * sc / 2}" font-size="14">${a} ft</text></svg>`;
    return mkMcq({
      topic: 'Area & Perimeter', std: '3.MD.C.7c',
      stem: `<p>A rug is made of two rectangles, as shown.</p>${svg}<p>Which expression can be used to find the total area of the rug, in square feet?</p>`,
      explanation: `The rug is ${a} ft by (${b} + ${c}) ft. Area = ${a} × ${b} + ${a} × ${c} = ${a * b} + ${a * c} = ${a * (b + c)} square feet.`
    }, [`${a} × ${b} + ${a} × ${c}`, `${a} × ${b} + ${c}`, `${a} + ${b} + ${c}`, `${b} × ${c} + ${a}`]);
  };

  T.perimeterMissingSide = () => {
    const L = ri(5, 15), W = ri(2, L - 1), P = 2 * (L + W), name = pick(NAMES);
    return numItem({
      topic: 'Area & Perimeter', std: '3.MD.D.8',
      stem: `<p>${name} makes a rectangular garden. The perimeter is ${P} meters. The length of the garden is ${L} meters.</p><p>What is the width of the garden, in meters?</p>`,
      explanation: `The two lengths use ${L} + ${L} = ${2 * L} meters. ${P} − ${2 * L} = ${2 * W} meters for the two widths, so each width is ${2 * W} ÷ 2 = ${W} meters.`
    }, W);
  };

  T.sameAreaDiffPerim = () => {
    const A = pick([12, 16, 18, 24, 36]), pairs = []; for (let x = 1; x * x <= A; x++) if (A % x === 0) pairs.push([x, A / x]);
    const [p, q] = shuffle(pairs).slice(0, 2), P1 = 2 * (p[0] + p[1]), P2 = 2 * (q[0] + q[1]);
    return mkMcq({
      topic: 'Area & Perimeter', std: '3.MD.D.8',
      stem: `<p>Rectangle A is ${p[0]} units by ${p[1]} units. Rectangle B is ${q[0]} units by ${q[1]} units.</p><p>Which statement is true?</p>`,
      explanation: `Area A = ${p[0]} × ${p[1]} = ${A}; Area B = ${q[0]} × ${q[1]} = ${A}. Perimeter A = ${P1}; Perimeter B = ${P2}. Same area, different perimeters.`
    }, ['They have the same area but different perimeters.', 'They have the same perimeter but different areas.', 'They have the same area and the same perimeter.', 'They have different areas and different perimeters.']);
  };

  // ── Geometry ──
  const SHAPES = {
    square: '<svg width="70" height="60"><rect x="12" y="6" width="46" height="46" fill="#ddd" stroke="#000" stroke-width="2"/></svg>',
    rectangle: '<svg width="90" height="60"><rect x="5" y="14" width="80" height="34" fill="#ddd" stroke="#000" stroke-width="2"/></svg>',
    trapezoid: '<svg width="90" height="60"><polygon points="22,10 68,10 86,50 4,50" fill="#ddd" stroke="#000" stroke-width="2"/></svg>',
    rhombus: '<svg width="90" height="60"><polygon points="45,4 82,30 45,56 8,30" fill="#ddd" stroke="#000" stroke-width="2"/></svg>',
    parallelogram: '<svg width="90" height="60"><polygon points="24,10 86,10 66,50 4,50" fill="#ddd" stroke="#000" stroke-width="2"/></svg>',
    triangle: '<svg width="80" height="60"><polygon points="40,6 76,54 4,54" fill="#ddd" stroke="#000" stroke-width="2"/></svg>',
    pentagon: '<svg width="80" height="64"><polygon points="40,4 76,30 62,60 18,60 4,30" fill="#ddd" stroke="#000" stroke-width="2"/></svg>',
    hexagon: '<svg width="84" height="64"><polygon points="22,4 62,4 82,32 62,60 22,60 2,32" fill="#ddd" stroke="#000" stroke-width="2"/></svg>',
    kite: '<svg width="70" height="70"><polygon points="35,4 60,26 35,66 10,26" fill="#ddd" stroke="#000" stroke-width="2"/></svg>'
  };
  T.quadYesNo = () => {
    const names = shuffle(Object.keys(SHAPES)).slice(0, 5), quads = ['square', 'rectangle', 'trapezoid', 'rhombus', 'parallelogram', 'kite'];
    if (!names.some((n) => !quads.includes(n))) names[4] = pick(['triangle', 'pentagon', 'hexagon']);
    if (!names.some((n) => quads.includes(n))) names[0] = 'trapezoid';
    const cor = names.map((n) => (quads.includes(n) ? 0 : 1));
    return {
      topic: 'Geometry', std: '3.G.A.1', type: 'match',
      stem: `<p>Decide whether each shape is a quadrilateral. Select Yes or No for each shape.</p>`,
      rowsHtml: names.map((n) => SHAPES[n]), cols: ['Yes', 'No'], correct: cor,
      check: (r) => r && cor.every((c, i) => r[i] === c),
      answerText: (r) => names.map((n, i) => `${n}: ${r && r[i] != null ? ['Yes', 'No'][r[i]] : '?'}`).join('; '),
      correctText: names.map((n, i) => `${n}: ${['Yes', 'No'][cor[i]]}`).join('; '),
      explanation: `A quadrilateral is any closed shape with exactly 4 straight sides. Count the sides: squares, rectangles, rhombuses, trapezoids, parallelograms and kites have 4; triangles have 3, pentagons 5, hexagons 6.`
    };
  };

  T.quadNotRect = () => {
    const ans = pick(['trapezoid', 'rhombus', 'parallelogram', 'kite']), others = ['square', 'rectangle', pick(['triangle', 'pentagon', 'hexagon'])];
    const keys = [ans].concat(others);
    return mkMcq({
      topic: 'Geometry', std: '3.G.A.1',
      stem: `<p>Which shape is a quadrilateral but is <b>not</b> a rectangle?</p>`,
      explanation: `A rectangle has 4 right angles. The ${ans} has 4 sides (a quadrilateral) but does not have 4 right angles. A square is a special rectangle, and the ${others[2]} is not a quadrilateral.`
    }, keys.map((k) => SHAPES[k]), keys);
  };

  T.partitionFraction = () => {
    const kind = pick(['hex', 'rect', 'circle']); let svg, d;
    if (kind === 'hex') { d = 6; svg = `<svg width="130" height="116"><polygon points="35,4 95,4 125,58 95,112 35,112 5,58" fill="#fff" stroke="#000" stroke-width="2"/>${[[35, 4], [95, 4], [125, 58], [95, 112], [35, 112], [5, 58]].map((p) => `<line x1="65" y1="58" x2="${p[0]}" y2="${p[1]}" stroke="#000" stroke-width="1.5"/>`).join('')}<polygon points="65,58 35,4 95,4" fill="#9e9a96" stroke="#000"/></svg>`; }
    else if (kind === 'rect') { d = 8; svg = `<svg width="202" height="102">${[0, 1, 2, 3].map((c) => [0, 1].map((r) => `<rect x="${1 + c * 50}" y="${1 + r * 50}" width="50" height="50" fill="${c === 0 && r === 0 ? '#9e9a96' : '#fff'}" stroke="#000" stroke-width="1.5"/>`).join('')).join('')}</svg>`; }
    else { d = 4; svg = '<svg width="124" height="124"><circle cx="62" cy="62" r="58" fill="#fff" stroke="#000" stroke-width="2"/><path d="M62,62 L62,4 A58,58 0 0 1 120,62 Z" fill="#9e9a96" stroke="#000"/><line x1="4" y1="62" x2="120" y2="62" stroke="#000" stroke-width="1.5"/><line x1="62" y1="4" x2="62" y2="120" stroke="#000" stroke-width="1.5"/></svg>'; }
    return {
      topic: 'Geometry', std: '3.G.A.2', type: 'numpad', fracOK: true,
      stem: `<p>The shape is divided into parts with equal area.</p>${svg}<p>What fraction of the area of the whole shape is the shaded part? Enter a fraction.</p>`,
      check: (r, a) => { const f = fracParts(a); return !!f && f.d > 0 && near(f.n / f.d, 1 / d); },
      answerText: (r, a) => txt(a), correctText: `1/${d}`,
      explanation: `There are ${d} equal parts and 1 is shaded, so the shaded part is 1/${d} of the whole area.`
    };
  };

  // ══════════════════════════════════════════════════════════════════════════
  //  ⭐ CHALLENGE — Grade 4 items (scored separately from the Grade 3 score)
  // ══════════════════════════════════════════════════════════════════════════
  const C = {};
  const CH = (o) => Object.assign(o, { topic: 'Challenge (Grade 4)', challenge: true });
  const fracOrDec = (a, v) => { const f = fracParts(a); if (f) return f.d > 0 && near(f.n / f.d, v); return near(ansVal(a), v); };

  C.ruleTable2 = () => {
    const s = ri(10, 19), m = pick([2, 3]), sub = ri(4, 12), t2 = s * m - sub, t3 = t2 * m - sub;
    return CH({
      std: '4.OA.C.5', type: 'cloze',
      stem: `<p>A number pattern follows this rule: <b>multiply by ${m}, then subtract ${sub}</b>.</p><p>The first number is ${s}. Enter the next two numbers.</p>`,
      parts: [`<p class="big">${s}, `, { box: 0 }, ', ', { box: 1 }, '</p>'],
      check: (r, a) => near(ansVal(a[0]), t2) && near(ansVal(a[1]), t3),
      answerText: (r, a) => `${txt(a[0])}, ${txt(a[1])}`, correctText: `${t2}, ${t3}`,
      explanation: `${s} × ${m} = ${s * m}, then − ${sub} = ${t2}. ${t2} × ${m} = ${t2 * m}, then − ${sub} = ${t3}.`
    });
  };

  C.multComparison = () => {
    const a = ri(4, 12), k = ri(3, 8), L = pick(['b', 'm', 't']), [x, y] = pick([['tree', 'building'], ['puppy', 'dog'], ['shelf', 'bookcase']]), unit = pick(['feet', 'pounds', 'inches']);
    const eqs = [`${L} = ${a} × ${k}`, `${L} = ${a} + ${k}`, `${L} = ${a} − ${k}`, `${L} = ${a * k} ÷ ${k}`];
    return CH({
      std: '4.OA.A.2', type: 'cloze',
      stem: `<p>A ${x} measures ${a} ${unit}. A ${y} measures ${k} times as many ${unit} as the ${x}.</p><p>Complete the sentences.</p>`,
      parts: ['<p>The equation ', { dd: eqs }, ` can be used to find <i>${L}</i>, the measure of the ${y}.</p><p>The ${y} measures `, { box: 0 }, ` ${unit}.</p>`],
      check: (r, ans) => r && r.dd && r.dd[0] === 0 && near(ansVal(ans[0]), a * k),
      answerText: (r, ans) => `${r && r.dd && r.dd[0] != null ? eqs[r.dd[0]] : '?'}; ${txt(ans[0])}`, correctText: `${eqs[0]}; ${a * k}`,
      explanation: `"${k} times as many" is a multiplicative comparison: ${a} × ${k} = ${a * k}.`
    });
  };

  C.unitConvert = () => {
    const [big, small, f] = pick([['feet', 'inches', 12], ['yards', 'feet', 3], ['hours', 'minutes', 60], ['kilograms', 'grams', 1000], ['meters', 'centimeters', 100], ['minutes', 'seconds', 60]]), n = ri(3, 9);
    return CH(numItem({ std: '4.MD.A.1', stem: `<p>A ${pick(['rope', 'trail', 'project', 'package', 'race'])} measures ${n} ${big}.</p><p>How many ${small} is that?</p>`, explanation: `1 ${big.replace(/s$/, '')} = ${f} ${small}. ${n} × ${f} = ${n * f} ${small}.` }, n * f));
  };

  C.divExprMulti = () => {
    const t = pick([30, 40, 50, 60, 70, 80]), ks = shuffle([2, 3, 4, 5, 6, 7, 8, 9]);
    const good = ks.slice(0, 3).map((k) => [`${t * k} ÷ ${k}`, true]);
    const bad = [[`${(t + 10) * ks[3]} ÷ ${ks[3]}`, false], [`${t * ks[4]} ÷ ${2 * ks[4]}`, false], [`${t * 10} ÷ 100`, false]];
    return CH(mkMulti({ std: '4.NBT.B.6', stem: `<p>Select <b>all</b> of the expressions that have a value of ${t}.</p>`, explanation: `Check each with multiplication: ${t} × ${ks[0]} = ${t * ks[0]}, so ${t * ks[0]} ÷ ${ks[0]} = ${t}. The others equal ${t + 10}, ${t / 2} and ${t / 10}.` }, good.concat(bad)));
  };

  C.moneySteps = () => {
    const n = ri(2, 5), p = ri(3, 9), extra = ri(1, 6), paid = Math.ceil((n * p + extra + 1) / 10) * 10 + pick([0, 10]), item = pick(['notebooks', 'sandwiches', 'tickets', 'bracelets']), name = pick(NAMES);
    const ch = paid - n * p - extra;
    return CH(numItem({ std: '4.OA.A.3', stem: `<p>${name} buys ${n} ${item} that cost $${p} each and a drink that costs $${extra}. ${name} pays with $${paid}.</p><p>How much change, in dollars, should ${name} get?</p>`, explanation: `Cost: ${n} × $${p} = $${n * p}, plus $${extra} = $${n * p + extra}. Change: $${paid} − $${n * p + extra} = $${ch}.` }, ch));
  };

  C.fracTimesWhole = () => {
    const n = ri(3, 6), d = pick([3, 4, 6, 8]), a = ri(1, d - 1);
    let svg = `<svg width="${n * 70}" height="40">`; for (let k = 0; k < n; k++) svg += `<g transform="translate(${k * 70},0)">${barSVG(d, a, 60, 34, 2)}</g>`; svg += '</svg>';
    return CH(mkMcq({ std: '4.NF.B.4', stem: `<p>The model shows ${n} equal-size wholes with part of each whole shaded.</p>${svg}<p>Which expression represents the total shaded amount?</p>`, explanation: `Each whole has ${a}/${d} shaded and there are ${n} wholes: ${n} × ${a}/${d} = ${n * a}/${d}.` },
      [`${n} × ${frac(a, d)}`, `${n} + ${frac(a, d)}`, `${n} × ${frac(d, a)}`, `${frac(n, d)} × ${frac(a, d)}`]));
  };

  C.decimalPlot = () => {
    const t = ri(1, 9);
    return CH({ std: '4.NF.C.6', type: 'nlplot', intervals: 10, labels: { 0: '0', 10: '1' },
      stem: `<p>Plot a point at <b>0.${t}</b> on the number line.</p>`,
      check: (r) => r && r.tick === t, answerText: (r) => (r && r.tick != null ? `0.${r.tick}` : '(no answer)'), correctText: `0.${t}`,
      explanation: `The space from 0 to 1 is split into 10 equal parts, so each tick is one tenth (0.1). 0.${t} is ${t} ticks to the right of 0.` });
  };

  C.tenthsHundredths = () => {
    const a = ri(1, 8), b = ri(1, 9) + 10 * ri(0, 1), v = (10 * a + b) / 100;
    return CH({ std: '4.NF.C.5', type: 'numpad', fracOK: true,
      stem: `<p>What is the sum?</p><p class="big">${frac(a, 10)} + ${frac(b, 100)}</p><p>Enter your answer as a fraction or a decimal.</p>`,
      check: (r, x) => fracOrDec(x, v), answerText: (r, x) => txt(x), correctText: `${10 * a + b}/100 (or ${v})`,
      explanation: `Change tenths to hundredths: ${a}/10 = ${10 * a}/100. Then ${10 * a}/100 + ${b}/100 = ${10 * a + b}/100.` });
  };

  C.missingDigit5 = () => {
    const a = ri(10000, 59999), b = ri(10000, 39999), s = a + b, ad = String(a).split(''), pos = ri(1, 4), dig = +ad[pos]; ad[pos] = '▢';
    const f = (x) => x.length > 3 ? x.slice(0, x.length - 3).join('') + ',' + x.slice(-3).join('') : x.join('');
    return CH(numItem({ std: '4.NBT.B.4', stem: `<p>One digit is missing.</p><p class="big">${f(ad)} + ${b.toLocaleString('en-US')} = ${s.toLocaleString('en-US')}</p><p>What is the missing digit?</p>`, explanation: `${s.toLocaleString('en-US')} − ${b.toLocaleString('en-US')} = ${a.toLocaleString('en-US')}, so the missing digit is ${dig}.` }, dig));
  };

  C.roundPlaceMatch = () => {
    const mk = () => { const th = ri(1, 8), h = ri(1, 8), t = ri(0, 4); return ri(1, 9) * 10000 + th * 1000 + h * 100 + t * 10 + ri(0, 9); };
    const nums = [mk(), mk(), mk()], places = [100, 1000, 10000], cor = shuffle([0, 1, 2]);
    const rounded = nums.map((n, i) => Math.round(n / places[cor[i]]) * places[cor[i]]);
    const cols = ['Hundred', 'Thousand', 'Ten Thousand'];
    return CH({ std: '4.NBT.A.3', type: 'match',
      stem: `<p>Each number was rounded. Select the place each number was rounded to.</p>`,
      rowsHtml: nums.map((n, i) => `${n.toLocaleString('en-US')} → ${rounded[i].toLocaleString('en-US')}`), cols, correct: cor,
      check: (r) => r && cor.every((c, i) => r[i] === c),
      answerText: (r) => nums.map((n, i) => `${n.toLocaleString('en-US')}: ${r && r[i] != null ? cols[r[i]] : '?'}`).join('; '),
      correctText: nums.map((n, i) => `${n.toLocaleString('en-US')}: ${cols[cor[i]]}`).join('; '),
      explanation: `Look at how many zeros the rounded number ends with and which digits changed. Rounded to the hundred → ends in 00; thousand → 000; ten thousand → 0000.` });
  };

  const divs = (n) => { const o = []; for (let k = 1; k <= n; k++) if (n % k === 0) o.push(k); return o; };
  C.commonFactors = () => {
    const [a, b] = pick([[12, 18], [16, 24], [18, 27], [20, 30], [24, 36], [12, 30], [18, 24], [16, 40]]);
    const cands = [1, 2, 3, 4, 5, 6, 8, 9, 12].filter((x) => x <= Math.min(a, b));
    const sel = shuffle(cands).slice(0, 7).sort((x, y) => x - y);
    if (!sel.some((x) => a % x === 0 && b % x === 0 && x > 1)) sel[sel.length - 1] = 2;
    return CH(mkMulti({ std: '4.OA.B.4', stem: `<p>Select <b>all</b> of the numbers that are factors of <b>both</b> ${a} and ${b}.</p>`, explanation: `Factors of ${a}: ${divs(a).join(', ')}. Factors of ${b}: ${divs(b).join(', ')}. A common factor divides both numbers with no remainder.` },
      [...new Set(sel)].map((x) => [String(x), a % x === 0 && b % x === 0])));
  };

  C.fracBetween2 = () => {
    const [a, b, c, d, ex] = pick([[1, 2, 4, 5, '6/10'], [1, 3, 3, 4, '1/2'], [2, 5, 5, 6, '1/2'], [1, 4, 2, 3, '1/2'], [3, 10, 3, 4, '1/2'], [1, 2, 7, 8, '3/4']]);
    return CH({ std: '4.NF.A.2', type: 'inline', fracOK: true,
      stem: `<p>Create a fraction that makes the comparison true.</p>`,
      inline: [frac(a, b), ' &lt; ', { box: 0 }, ' &lt; ', frac(c, d)],
      check: (r, x) => { const f = fracParts(x[0]); return !!f && f.d > 0 && f.n / f.d > a / b + 1e-9 && f.n / f.d < c / d - 1e-9; },
      answerText: (r, x) => txt(x[0]), correctText: `any fraction between ${a}/${b} and ${c}/${d}, for example ${ex}`,
      explanation: `Rename with a common denominator (or compare to benchmarks like 1/2). For example ${ex} is greater than ${a}/${b} and less than ${c}/${d}.` });
  };

  C.equivModel = () => {
    const [n, d] = pick([[1, 2], [2, 3], [3, 4], [1, 3], [2, 4], [1, 4]]);
    return CH({ std: '4.NF.A.1', type: 'fmodel', shape: 'rect', maxParts: 12,
      stem: `<p>A model of ${frac(n, d)} is shown.</p><svg width="232" height="40">${barSVG(d, n)}</svg><p>Divide the rectangle below into a <b>different</b> number of equal parts and shade it to show a fraction <b>equivalent</b> to ${frac(n, d)}.</p>`,
      check: (r) => r && r.parts > 1 && r.parts !== d && near((r.shaded || []).length / r.parts, n / d),
      answerText: (r) => (r && r.parts ? `${(r.shaded || []).length}/${r.parts} shaded` : '(no answer)'), correctText: `for example ${2 * n}/${2 * d}`,
      explanation: `Multiply the numerator and denominator by the same number: ${n}/${d} = ${2 * n}/${2 * d}${3 * d <= 12 ? ` = ${3 * n}/${3 * d}` : ''}.` });
  };

  C.leftoverFraction = () => {
    const d = pick([6, 8, 10, 12]), a = ri(1, d / 2 - 1), b = ri(1, d / 2 - 1), left = d - a - b, [p, q] = shuffle(NAMES).slice(0, 2);
    return CH({ std: '4.NF.B.3d', type: 'numpad', fracOK: true,
      stem: `<p>A pan of cornbread is cut into ${d} equal pieces. ${p} eats ${frac(a, d)} of the pan and ${q} eats ${frac(b, d)} of the pan.</p><p>What fraction of the pan is left? Enter a fraction.</p>`,
      check: (r, x) => fracOrDec(x, left / d), answerText: (r, x) => txt(x), correctText: `${left}/${d}`,
      explanation: `Eaten: ${a}/${d} + ${b}/${d} = ${a + b}/${d} (the denominator stays ${d}). Left: ${d}/${d} − ${a + b}/${d} = ${left}/${d}.` });
  };

  C.powersOfTen = () => {
    const v = pick(['div', 'mul', 'miss']), a = ri(2, 9);
    if (v === 'div') { const k = pick([10, 100]); return CH(numItem({ std: '4.NBT.A.1', stem: `<p>What is the value of the expression?</p><p class="big">${(a * 1000).toLocaleString('en-US')} ÷ ${k}</p>`, explanation: `${a * 1000} has ${a * 1000 / k} groups of ${k}. Dividing by ${k} moves each digit ${k === 10 ? 'one place' : 'two places'} to the right.` }, a * 1000 / k)); }
    if (v === 'mul') { const b = ri(2, 9) * 10; return CH(numItem({ std: '4.NBT.B.5', stem: `<p>What is the value of the expression?</p><p class="big">${b} × ${a * 100}</p>`, explanation: `${b / 10} × ${a} = ${b / 10 * a}, then attach the three zeros: ${b * a * 100}.` }, b * a * 100)); }
    return CH(numItem({ std: '4.NBT.A.1', stem: `<p>What number makes the equation true?</p><p class="big">${(a * 1000).toLocaleString('en-US')} ÷ ▢ = ${a * 100}</p>`, explanation: `${a * 100} × 10 = ${a * 1000}, so the missing number is 10.` }, 10));
  };

  C.multiDigitMult = () => {
    if (R() < 0.5) { const a = ri(2, 9), b = ri(1100, 4999); return CH(numItem({ std: '4.NBT.B.5', stem: `<p>What is the product?</p><p class="big">${a} × ${b.toLocaleString('en-US')}</p>`, explanation: `Multiply each place: ${a} × ${Math.floor(b / 1000) * 1000} + ${a} × ${Math.floor(b % 1000 / 100) * 100} + ${a} × ${Math.floor(b % 100 / 10) * 10} + ${a} × ${b % 10} = ${(a * b).toLocaleString('en-US')}.` }, a * b)); }
    const a = ri(12, 39), b = ri(12, 29); return CH(numItem({ std: '4.NBT.B.5', stem: `<p>What is the product?</p><p class="big">${a} × ${b}</p>`, explanation: `${a} × ${b} = ${a} × ${Math.floor(b / 10) * 10} + ${a} × ${b % 10} = ${a * Math.floor(b / 10) * 10} + ${a * (b % 10)} = ${a * b}.` }, a * b));
  };

  C.longDivision = () => {
    const d = ri(3, 9), q = ri(112, 999), n = d * q;
    return CH(numItem({ std: '4.NBT.B.6', stem: `<p>What is the quotient?</p><p class="big">${n.toLocaleString('en-US')} ÷ ${d}</p>`, explanation: `${d} × ${q} = ${n}, so ${n} ÷ ${d} = ${q}. Divide place by place, starting with the largest place.` }, q));
  };

  C.protractorRead = () => {
    const th = ri(4, 32) * 5, cx = 180, cy = 170, r = 150, P = (deg, rr) => [cx + rr * Math.cos(deg * Math.PI / 180), cy - rr * Math.sin(deg * Math.PI / 180)];
    let s = `<svg width="360" height="190"><path d="M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r},${cy} Z" fill="#f4f1ec" stroke="#000" stroke-width="1.5"/>`;
    for (let g = 0; g <= 180; g += 5) { const [x1, y1] = P(g, r), [x2, y2] = P(g, r - (g % 10 ? 7 : 14)); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="${g % 10 ? 1 : 1.5}"/>`; if (g % 10 === 0) { const [tx, ty] = P(g, r - 26); s += `<text x="${tx}" y="${ty + 4}" font-size="10" text-anchor="middle">${g}</text>`; } }
    const [ax, ay] = P(0, r + 6), [bx, by] = P(th, r + 6);
    s += `<line x1="${cx}" y1="${cy}" x2="${ax}" y2="${ay}" stroke="#c00" stroke-width="3"/><line x1="${cx}" y1="${cy}" x2="${bx}" y2="${by}" stroke="#c00" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="4" fill="#c00"/></svg>`;
    return CH(numItem({ std: '4.MD.C.6', stem: `<p>An angle is shown on a protractor.</p>${s}<p>What is the measure of the angle, in degrees?</p>`, explanation: `One ray is on 0°. Read where the other ray crosses the scale, counting up from 0: ${th}°. ${th > 90 ? 'It is more than a right angle, so it is obtuse.' : th < 90 ? 'It is less than a right angle, so it is acute.' : 'It is a right angle.'}` }, th));
  };

  C.geoStatements = () => {
    const sets = [
      { q: 'Which statement is <b>always</b> true about a right triangle?', a: 'It has two sides that are perpendicular.', w: ['It has two sides that are parallel.', 'All of its angles are right angles.', 'It has an obtuse angle.'] },
      { q: 'Which statement is <b>always</b> true about a square?', a: 'It has two pairs of parallel sides and four right angles.', w: ['It has exactly one pair of parallel sides.', 'It has no perpendicular sides.', 'It has an obtuse angle.'] },
      { q: 'An angle measures 130°. Which word describes the angle?', a: 'obtuse', w: ['acute', 'right', 'straight'] },
      { q: 'How many lines of symmetry does a rectangle that is not a square have?', a: '2', w: ['1', '4', '0'] }
    ];
    const s = pick(sets);
    return CH(mkMcq({ std: '4.G.A.2', stem: `<p>${s.q}</p>`, explanation: `${s.a.charAt(0).toUpperCase() + s.a.slice(1)}. Perpendicular sides meet in a right angle; parallel sides never meet; an obtuse angle is more than 90° and less than 180°.` }, [s.a].concat(s.w)));
  };

  C.decimalCompare = () => {
    const rows = []; const syms = ['&gt;', '&lt;', '='];
    while (rows.length < 3) {
      const t = rows.length === 2 && !rows.some((r) => r[2] === 2) ? 'eq' : pick(['tricky', 'plain', 'eq']);
      let x, y; if (t === 'eq') { x = `0.${ri(1, 9)}`; y = x + '0'; } else if (t === 'tricky') { const a = ri(2, 8); x = `0.${a}`; y = `0.${a - 1}${ri(1, 9)}`; } else { x = `0.${ri(10, 99)}`; y = `0.${ri(10, 99)}`; }
      if (R() < 0.5) [x, y] = [y, x];
      const c = near(+x, +y) ? 2 : +x > +y ? 0 : 1; if (!rows.some((r) => r[0] === x && r[1] === y)) rows.push([x, y, c]);
    }
    const cor = rows.map((r) => r[2]);
    return CH({ std: '4.NF.C.7', type: 'match',
      stem: `<p>Select the symbol that makes each comparison true.</p>`,
      rowsHtml: rows.map((r) => `${r[0]} <span class="blank-box"></span> ${r[1]}`), cols: syms, correct: cor,
      check: (r) => r && cor.every((c, i) => r[i] === c),
      answerText: (r) => rows.map((x, i) => `${x[0]} ${r && r[i] != null ? ['>', '<', '='][r[i]] : '?'} ${x[1]}`).join('; '),
      correctText: rows.map((x, i) => `${x[0]} ${['>', '<', '='][cor[i]]} ${x[1]}`).join('; '),
      explanation: `Compare tenths first, then hundredths. 0.5 is 50 hundredths, so 0.5 = 0.50 and 0.5 > 0.49 even though 49 > 5.` });
  };

  C.letterEqMulti = () => {
    const g = ri(4, 9), e = ri(6, 12), t = g * e, L = pick(['n', 'b', 'p']);
    return CH(mkMulti({ std: '4.OA.A.2', stem: `<p>A store packs ${t} apples into bags. Each bag holds ${g} apples. <i>${L}</i> is the number of bags.</p><p>Select <b>all</b> of the equations that could be used to find <i>${L}</i>.</p>`, explanation: `${t} ÷ ${g} = ${L}, and the related multiplication facts ${g} × ${L} = ${t} and ${L} × ${g} = ${t}. ${L} = ${e}.` },
      [[`${t} ÷ ${g} = ${L}`, true], [`${g} × ${L} = ${t}`, true], [`${L} × ${g} = ${t}`, true], [`${t} − ${g} = ${L}`, false], [`${t} × ${g} = ${L}`, false], [`${L} ÷ ${g} = ${t}`, false]]));
  };

  C.improperExpr = () => {
    const d = pick([6, 8]), n = ri(d + 1, d + 4);
    const a = ri(1, n - 1), x = n - d;
    const good = [[`${frac(a, d)} + ${frac(n - a, d)}`, true], [`1 + ${frac(x, d)}`, true], [`${n} × ${frac(1, d)}`, true]];
    const bad = [[`${frac(a, d)} + ${frac(n - a, d + d)}`, false], [`${frac(n, d + 1)}`, false], [`1 + ${frac(n, d)}`, false]];
    return CH(mkMulti({ std: '4.NF.B.3b', stem: `<p>Select <b>all</b> of the expressions that are equal to ${frac(n, d)}.</p>`, explanation: `${n}/${d} = ${d}/${d} + ${x}/${d} = 1 + ${x}/${d}. Also ${n} copies of 1/${d} make ${n}/${d}, and ${a}/${d} + ${n - a}/${d} = ${n}/${d}. Only add numerators when denominators match.` }, good.concat(bad)));
  };

  C.benchmarkHalf = () => {
    const lows = [[1, 3], [3, 8], [2, 5], [1, 4], [2, 6], [4, 10]], highs = [[2, 3], [5, 8], [3, 5], [3, 4], [4, 6], [7, 10]];
    let [p, q] = [pick(lows), pick(highs)]; const swap = R() < 0.5; if (swap) [p, q] = [q, p];
    const rel = (f) => (f[0] / f[1] < 0.5 ? 0 : 1), opts = ['less than', 'greater than', 'equal to'], cmp = ['&gt;', '&lt;', '='], c = p[0] / p[1] > q[0] / q[1] ? 0 : 1;
    return CH({ std: '4.NF.A.2', type: 'cloze',
      stem: `<p>${pick(NAMES)} uses the benchmark ${frac(1, 2)} to compare two fractions. Complete the sentences.</p>`,
      parts: ['<p>', frac(p[0], p[1]), ' is ', { dd: opts }, ' ', frac(1, 2), '.</p><p>', frac(q[0], q[1]), ' is ', { dd: opts }, ' ', frac(1, 2), '.</p><p>So ', frac(p[0], p[1]), ' ', { dd: cmp }, ' ', frac(q[0], q[1]), '.</p>'],
      check: (r) => r && r.dd && r.dd[0] === rel(p) && r.dd[1] === rel(q) && r.dd[2] === c,
      answerText: (r) => { const g = (k, arr) => (r && r.dd && r.dd[k] != null ? arr[r.dd[k]] : '?'); return `${p[0]}/${p[1]} is ${g(0, opts)} 1/2; ${q[0]}/${q[1]} is ${g(1, opts)} 1/2; ${p[0]}/${p[1]} ${g(2, ['>', '<', '='])} ${q[0]}/${q[1]}`; },
      correctText: `${p[0]}/${p[1]} is ${opts[rel(p)]} 1/2; ${q[0]}/${q[1]} is ${opts[rel(q)]} 1/2; ${p[0]}/${p[1]} ${['>', '<'][c]} ${q[0]}/${q[1]}`,
      explanation: `Half of the denominator tells you what 1/2 is: for ${p[1]}ths it is ${p[1] / 2}/${p[1]}. A fraction less than 1/2 is less than any fraction greater than 1/2.` });
  };

  C.areaFormula = () => {
    const L = ri(11, 25), W = ri(4, 12), askP = R() < 0.5;
    return CH(numItem({ std: '4.MD.A.3', stem: `<p>A rectangular playground is ${L} meters long and ${W} meters wide.</p><p>What is the ${askP ? 'perimeter, in meters' : 'area, in square meters'}, of the playground?</p>`, explanation: askP ? `Perimeter = 2 × ${L} + 2 × ${W} = ${2 * L} + ${2 * W} = ${2 * (L + W)} meters.` : `Area = length × width = ${L} × ${W} = ${L * W} square meters.` }, askP ? 2 * (L + W) : L * W));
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
  //  BLUEPRINT — 31 Grade 3 items per test (quota per domain, mirroring a
  //  typical Grade 3 topic mix) + 5 ⭐ Grade 4 challenge items.
  //  Templates are chosen LEAST-USED FIRST (usage = how many earlier tests
  //  used each template), ties broken by the seeded RNG — so every new test
  //  brings in item types the student has seen least.
  // ══════════════════════════════════════════════════════════════════════════
  const DOMAINS = {
    fractions: { n: 9, t: ['nlPlot', 'nlIdentify', 'fracModel', 'compareTable', 'fracBetween', 'nlMissingDen', 'nlDrag', 'wholeFromPart', 'shadedFraction', 'unitFracCompare', 'equivStatement', 'wholeAsFraction', 'fracCompareReason', 'sameWholeReason', 'unitFracCount'] },
    areaPerim: { n: 5, t: ['gridArea', 'lShapeArea', 'fenceCloze', 'framePerimeter', 'drawRectangle', 'unitSquareMeaning', 'areaDistributive', 'perimeterMissingSide', 'sameAreaDiffPerim'] },
    opsAlg: { n: 8, t: ['equalShare', 'twoStepTimes', 'associative', 'missingDividend', 'missingFactor', 'bagsCloze', 'divisionValue', 'equationWithLetter', 'skipCount', 'arrayExpression', 'divisionEquations', 'distributiveMissing', 'evenOddStatements', 'ruleTable', 'twoStepAddMult'] },
    baseTen: { n: 4, t: ['roundingClue', 'placePattern', 'roundSelectAll', 'addSub1000', 'timesTens', 'bestEstimate', 'missingDigitAdd', 'roundingMatch', 'subtractZeros', 'tensProductsMulti'] },
    measData: { n: 3, t: ['elapsedTime', 'buildBarGraph', 'readBarGraph', 'clockRead', 'timeEndChoice', 'liquidMass', 'linePlotRead', 'pictureGraph'] },
    geometry: { n: 2, t: ['shapeAttributes', 'drawQuad', 'partitionShape', 'quadYesNo', 'quadNotRect', 'partitionFraction'] }
  };
  const CHALLENGE_N = 5;
  // some interactive types are always worth practicing — keep at least one in every test
  const ALWAYS = { fractions: ['nlPlot', 'fracModel', 'nlDrag'], areaPerim: ['drawRectangle'], measData: ['buildBarGraph'], geometry: ['drawQuad'] };

  function leastUsed(keys, n, usage) {
    const tagged = shuffle(keys).map((k, i) => ({ k, u: (usage && usage[k]) || 0, i }));
    tagged.sort((a, b) => a.u - b.u || a.i - b.i);
    return tagged.slice(0, n).map((x) => x.k);
  }

  function buildTest(seed, usage) {
    R = mulberry32(seed >>> 0);
    usage = usage || {};
    let list = [];
    Object.entries(DOMAINS).forEach(([dk, d]) => {
      const must = ALWAYS[dk] ? leastUsed(ALWAYS[dk], 1, usage) : [];
      list = list.concat(must, leastUsed(d.t.filter((k) => !must.includes(k)), d.n - must.length, usage));
    });
    list = shuffle(list);
    const ch = leastUsed(Object.keys(C), CHALLENGE_N, usage);
    const make = (k, src) => { const it = src[k](); it.tpl = k; return it; };
    const items = list.map((k) => make(k, T)).concat(ch.map((k) => make(k, C)));
    items.forEach((it, i) => { it.id = i; });
    R = Math.random;
    return { items, used: list.concat(ch) };
  }

  window.STATE_TEST_BANKS = window.STATE_TEST_BANKS || {};
  window.STATE_TEST_BANKS['g3-math'] = {
    key: 'g3-math', title: 'Grade 3 Math Practice Test', subject: 'state-test-math', grade: 'grade3',
    buildTest, templates: T, challenges: C,
    _gen: (k, seed) => { R = mulberry32(seed >>> 0); const it = (T[k] || C[k])(); R = Math.random; it.tpl = k; return it; }, domains: DOMAINS, safeEval, polyInfo, orderPoints
  };
})();
