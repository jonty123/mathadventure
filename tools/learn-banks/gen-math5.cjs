'use strict';
/* Grade 5 math questions (Common Core 5.OA, 5.NBT, 5.NF, 5.MD, 5.G), generated
   with exact fraction arithmetic. Every typed question carries v.e, an
   expression that tools/learn-banks/verify.cjs recomputes on its own.
   Fractions are written [[n/d]] and drawn as stacked fractions by the app. */

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
function Q(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; }
const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => Q(a.n * b.n, a.d * b.d);
const div = (a, b) => Q(a.n * b.d, a.d * b.n);
const dec = (s) => { const [w, f = ''] = String(s).split('.'); return Q(Number(w + f), 10 ** f.length); };
const isInt = (q) => q.d === 1;
function decStr(q) { // exact decimal string (denominator must be 2^a 5^b)
  let d = q.d, k = 0; while (d % 10 === 0) { d /= 10; k++; } while (d % 2 === 0) { d /= 2; k++; } while (d % 5 === 0) { d /= 5; k++; }
  if (d !== 1) throw new Error('not a terminating decimal');
  const s = String(Math.round(q.n * 10 ** k / q.d)); if (!k) return s;
  const neg = s.startsWith('-'), t = (neg ? s.slice(1) : s).padStart(k + 1, '0');
  return (neg ? '-' : '') + t.slice(0, -k) + '.' + t.slice(-k).replace(/0+$/, '').replace(/^$/, '0');
}
const tidy = (s) => s.replace(/\.0$/, '').replace(/\.$/, '');
const fracStr = (q) => (isInt(q) ? String(q.n) : q.n > q.d ? `${Math.floor(q.n / q.d)} ${q.n % q.d}/${q.d}` : `${q.n}/${q.d}`);
const F = (q) => (isInt(q) ? String(q.n) : q.n > q.d ? `${Math.floor(q.n / q.d)} [[${q.n % q.d}/${q.d}]]` : `[[${q.n}/${q.d}]]`);
const Fi = (n, d) => `[[${n}/${d}]]`;   // unsimplified fraction as shown in a step
const fmt = (n) => Number(n).toLocaleString('en-US');
const fmtD = (s) => { const [w, f] = String(s).split('.'); return Number(w).toLocaleString('en-US') + (f ? '.' + f : ''); };
const NAMES = ['Ava', 'Liam', 'Maya', 'Noah', 'Priya', 'Leo', 'Zoe', 'Omar', 'Lily', 'Ethan', 'Sofia', 'Ben', 'Aria', 'Kai', 'Hana', 'Theo', 'Isla', 'Arjun', 'Grace', 'Neo'];

const T = { PV: 'Place value & decimals', WN: 'Multiplying & dividing whole numbers', DO: 'Decimal operations', FA: 'Adding & subtracting fractions', FM: 'Multiplying & dividing fractions', ME: 'Measurement & volume', EX: 'Expressions & patterns', GE: 'Coordinate plane & shapes' };

function math5(R, put) {
  const ri = R.int, pick = R.pick;
  const name = () => pick(NAMES);
  const num = (t, q, ans, e, expr, extra) => put(Object.assign({ t, k: 'num', q, ans: String(ans), e, v: { e: expr } }, extra || {}));
  const mc = (t, q, correct, wrongs, e, v, keepOrder) => put({ t, k: 'mc', q, correct, wrongs, e, v, keepOrder });
  const loop = (n, fn) => { let made = 0, tries = 0; while (made < n && tries++ < n * 60) if (fn() !== false) made++; };

  // ── 5.NBT.1-2 powers of ten ──
  loop(26, () => {
    const places = ri(1, 3), x = Q(ri(101, 9899), 10 ** ri(0, 2)), times = R.next() < 0.6, p = 10 ** places;
    const res = times ? mul(x, Q(p)) : div(x, Q(p)); if (!(res.d <= 10000)) return false;
    const xs = fmtD(decStr(x)), op = times ? '×' : '÷';
    num(T.PV, `<p>What is ${xs} ${op} ${fmt(p)}?</p>`, decStr(res),
      `${times ? 'Multiplying' : 'Dividing'} by ${fmt(p)} moves every digit ${places} place${places > 1 ? 's' : ''} to the ${times ? 'left' : 'right'} (the decimal point moves ${places} place${places > 1 ? 's' : ''} ${times ? 'right' : 'left'}). ${xs} ${op} ${fmt(p)} = ${fmtD(decStr(res))}.`, `${decStr(x)}${times ? '*' : '/'}${p}`, { sig: `${decStr(x)}${op}${p}` });
  });
  for (const k of [2, 3, 4, 5]) num(T.PV, `<p>What is 10<sup>${k}</sup> written as a whole number?</p>`, String(10 ** k), `10<sup>${k}</sup> means ${k} tens multiplied together: ${Array(k).fill('10').join(' × ')} = ${fmt(10 ** k)}. The exponent ${k} tells you there are ${k} zeros.`.replace(/<sup>/g, '^').replace(/<\/sup>/g, ''), `10^${k}`);
  // value of a digit
  const PL = ['thousandths', 'hundredths', 'tenths', 'ones', 'tens', 'hundreds'];
  loop(22, () => {
    const digits = [ri(1, 9), ri(0, 9), ri(0, 9), ri(0, 9), ri(1, 9)]; // tens ones . tenths hundredths thousandths
    const s = `${digits[0]}${digits[1]}.${digits[2]}${digits[3]}${digits[4]}`; const pos = ri(0, 4); const dgt = digits[pos];
    if (dgt === 0 || digits.filter((d) => d === dgt).length > 1) return false;
    const val = Q(dgt * [10000, 1000, 100, 10, 1][pos], 1000);
    const placeName = ['tens', 'ones', 'tenths', 'hundredths', 'thousandths'][pos];
    if (R.next() < 0.5) mc(T.PV, `<p>In the number ${s}, which place is the digit ${dgt} in?</p>`, placeName, R.sample(['tens', 'ones', 'tenths', 'hundredths', 'thousandths'].filter((x) => x !== placeName), 3),
      `Reading ${s} from left to right: ${digits[0]} tens, ${digits[1]} ones, then after the decimal point ${digits[2]} tenths, ${digits[3]} hundredths, ${digits[4]} thousandths. So ${dgt} is in the ${placeName} place.`, { k: 'place', n: s, digit: dgt, place: placeName });
    else num(T.PV, `<p>In the number ${s}, what is the <b>value</b> of the digit ${dgt}?</p>`, decStr(val),
      `The ${dgt} is in the ${placeName} place, so its value is ${dgt} × ${['10', '1', '0.1', '0.01', '0.001'][pos]} = ${decStr(val)}.`, `${dgt}*${['10', '1', '0.1', '0.01', '0.001'][pos]}`, { sig: s + dgt });
  });
  // ── 5.NBT.3 compare decimals ──
  loop(26, () => {
    const a = Q(ri(1, 9999), 10 ** ri(1, 3)); let b;
    const mode = ri(0, 3);
    if (mode === 0) b = Q(a.n * 10, a.d * 10);          // equal, written with an extra zero
    else if (mode === 1) b = add(a, Q(pick([1, -1]) * ri(1, 9), 100));
    else { const w = Math.floor(a.n / a.d), dd = 10 ** ri(1, 3); b = Q(w * dd + ri(1, dd - 1), dd); }
    if (b.n <= 0) return false;
    let as = decStr(a), bs = mode === 0 ? decStr(a) + '0' : decStr(b); if (!as.includes('.') || !bs.includes('.')) return false;
    if (Math.abs(as.length - bs.length) > 2) return false;
    const c = a.n * b.d - b.n * a.d, sym = c > 0 ? '>' : c < 0 ? '<' : '=';
    mc(T.PV, `<p>Which symbol makes this true?</p><p class="big">${as} <span class="blank-box"></span> ${bs}</p>`, sym, ['>', '<', '='].filter((x) => x !== sym),
      `Line up the decimal points and compare place by place (you can add zeros at the end to make the same number of digits). ${as} ${sym} ${bs}.`, { k: 'cmp', a: as, b: bs, sym }, true);
  });
  // ── 5.NBT.4 rounding decimals ──
  loop(26, () => {
    const x = Q(ri(1001, 99999), 1000), to = pick(['whole number', 'tenth', 'hundredth']); const step = to === 'whole number' ? 1 : to === 'tenth' ? 10 : 100;
    const scaled = x.n * step / x.d, r = Math.floor(scaled + 0.5); if (Math.abs(scaled - Math.floor(scaled) - 0.5) < 1e-9) return false; // skip exact halves
    const res = Q(r, step), xs = decStr(x); if (xs.split('.')[1]?.length !== 3) return false;
    const look = to === 'whole number' ? 'tenths' : to === 'tenth' ? 'hundredths' : 'thousandths';
    num(T.PV, `<p>Round ${xs} to the nearest ${to}.</p>`, decStr(res), `Look at the ${look} digit, just to the right of the place you are rounding to. If it is 5 or more, round up; if it is less than 5, round down. ${xs} rounds to ${decStr(res)}${to === 'tenth' && isInt(res) ? '.0' : ''}.`, `round(${xs},${step})`, { sig: xs + to });
  });
  // ── 5.NBT.5 multi-digit multiplication ──
  loop(32, () => {
    const big = R.next() < 0.7; const a = big ? ri(112, 989) : ri(1012, 4987), b = big ? ri(12, 89) : ri(3, 9); if (b % 10 === 0) return false;
    const p = a * b;
    const e = big ? `Break ${b} into ${Math.floor(b / 10) * 10} + ${b % 10}. ${fmt(a)} × ${Math.floor(b / 10) * 10} = ${fmt(a * Math.floor(b / 10) * 10)} and ${fmt(a)} × ${b % 10} = ${fmt(a * (b % 10))}. Add the partial products: ${fmt(a * Math.floor(b / 10) * 10)} + ${fmt(a * (b % 10))} = ${fmt(p)}.`
      : (() => { const parts = [Math.floor(a / 1000) * 1000, Math.floor((a % 1000) / 100) * 100, Math.floor((a % 100) / 10) * 10, a % 10].filter((x) => x); return `Multiply each place by ${b}: ${parts.map((x) => `${fmt(x)} × ${b} = ${fmt(x * b)}`).join(', ')}. Then add: ${parts.map((x) => fmt(x * b)).join(' + ')} = ${fmt(p)}.`; })();
    if (R.next() < 0.25) { const [nm, it] = pick([['boxes', 'crayons'], ['rows', 'seats'], ['bags', 'marbles'], ['trucks', 'pounds of apples'], ['pages', 'words']]); num(T.WN, `<p>There are ${fmt(b)} ${nm} with ${fmt(a)} ${it} in each. How many ${it} are there in all?</p>`, p, e, `${a}*${b}`); }
    else num(T.WN, `<p>What is ${fmt(a)} × ${fmt(b)}?</p>`, p, e, `${a}*${b}`);
  });
  // ── 5.NBT.6 division ──
  loop(32, () => {
    const d = R.next() < 0.6 ? ri(11, 49) : ri(3, 9), qn = ri(d < 10 ? 112 : 21, d < 10 ? 999 : 199), n = d * qn; if (n > 9999) return false;
    const e = `Think: what number times ${d} gives ${fmt(n)}? Estimate first (${fmt(n)} ÷ ${d} is about ${fmt(Math.round(n / d / 10) * 10)}), then divide step by step. ${fmt(n)} ÷ ${d} = ${fmt(qn)}. Check: ${fmt(qn)} × ${d} = ${fmt(n)}.`;
    if (R.next() < 0.3) num(T.WN, `<p>${name()} packs ${fmt(n)} stickers equally into ${d} albums. How many stickers go in each album?</p>`, qn, e, `${n}/${d}`);
    else num(T.WN, `<p>What is ${fmt(n)} ÷ ${d}?</p>`, qn, e, `${n}/${d}`);
  });
  // ── 5.NBT.7 decimal operations ──
  loop(30, () => {
    const a = Q(ri(101, 9999), pick([10, 100])), b = Q(ri(11, 999), pick([10, 100])), plus = R.next() < 0.55;
    const r = plus ? add(a, b) : sub(a, b); if (r.n <= 0) return false;
    const as = decStr(a), bs = decStr(b);
    const e = `Line up the decimal points so each place is under the same place, then ${plus ? 'add' : 'subtract'} as with whole numbers. ${as} ${plus ? '+' : '−'} ${bs} = ${decStr(r)}.`;
    if (R.next() < 0.3) { const n1 = name(); num(T.DO, plus ? `<p>${n1} spent $${a.d === 10 ? as + '0' : as} on a book and $${b.d === 10 ? bs + '0' : bs} on a pen. How much did ${n1} spend in all?</p>` : `<p>${n1} had $${a.d === 10 ? as + '0' : as} and spent $${b.d === 10 ? bs + '0' : bs}. How much money is left?</p>`, decStr(r), e, `${as}${plus ? '+' : '-'}${bs}`); }
    else num(T.DO, `<p>What is ${as} ${plus ? '+' : '−'} ${bs}?</p>`, decStr(r), e, `${as}${plus ? '+' : '-'}${bs}`);
  });
  loop(28, () => {
    const kind = ri(0, 2); let a, b;
    if (kind === 0) { a = Q(ri(11, 99), 10); b = Q(ri(2, 9)); }
    else if (kind === 1) { a = Q(ri(1, 9), 10); b = Q(ri(1, 9), 10); }
    else { a = Q(ri(11, 49), 10); b = Q(ri(2, 9), 10); }
    const r = mul(a, b), as = decStr(a), bs = decStr(b);
    const places = (as.split('.')[1] || '').length + (bs.split('.')[1] || '').length;
    num(T.DO, `<p>What is ${as} × ${bs}?</p>`, decStr(r), `Multiply as if there were no decimal points: ${as.replace('.', '').replace(/^0+/, '')} × ${bs.replace('.', '').replace(/^0+/, '')} = ${Number(as.replace('.', '')) * Number(bs.replace('.', ''))}. The factors have ${places} decimal place${places > 1 ? 's' : ''} in all, so the answer has ${places}: ${decStr(r)}.`, `${as}*${bs}`);
  });
  loop(20, () => {
    const whole = R.next() < 0.6; let a, b;
    if (whole) { b = Q(ri(2, 9)); const t = ri(11, 99); if (t % 10 === 0) return false; const qn = Q(t, 10); a = mul(qn, b); }
    else { b = Q(pick([1, 5]), 10); a = Q(ri(1, 9)); }
    const r = div(a, b), as = decStr(a), bs = decStr(b);
    const e = whole ? `Divide as with whole numbers and keep the decimal point in the same place: ${as} ÷ ${bs} = ${decStr(r)}. Check: ${decStr(r)} × ${bs} = ${as}.` : `Ask: how many ${bs}s are in ${as}? There are ${b.d / b.n} of them in each 1, so ${as} ÷ ${bs} = ${decStr(r)}. Check: ${decStr(r)} × ${bs} = ${as}.`;
    num(T.DO, `<p>What is ${as} ÷ ${bs}?</p>`, decStr(r), e, `${as}/${bs}`);
  });
  // ── 5.NF.1-2 add and subtract fractions ──
  const DEN = [2, 3, 4, 5, 6, 8, 10, 12];
  const frExpl = (a, b, plus, r) => { const L = a.d * b.d / gcd(a.d, b.d); const an = a.n * L / a.d, bn = b.n * L / b.d, top = plus ? an + bn : an - bn;
    if (a.d === b.d) return `The denominators are the same, so ${plus ? 'add' : 'subtract'} the numerators: ${Fi(a.n, a.d)} ${plus ? '+' : '−'} ${Fi(b.n, b.d)} = ${Fi(top, L)}${L !== r.d || top >= L ? `, which is the same as ${F(r)}` : ''}.`;
    return `The denominators are different, so find a common denominator: ${L}. ${F(a)} = ${Fi(an, L)} and ${F(b)} = ${Fi(bn, L)}. ${plus ? 'Add' : 'Subtract'} the numerators: ${Fi(an, L)} ${plus ? '+' : '−'} ${Fi(bn, L)} = ${Fi(top, L)}${L !== r.d || top >= L ? `, which is the same as ${F(r)}` : ''}.`; };
  loop(44, () => {
    const d1 = pick(DEN), d2 = pick(DEN); if (d1 === d2) return false;
    const a = Q(ri(1, d1 - 1), d1), b = Q(ri(1, d2 - 1), d2); if (a.d !== d1 || b.d !== d2) return false;
    const plus = R.next() < 0.55; const r = plus ? add(a, b) : sub(a, b); if (r.n <= 0) return false;
    num(T.FA, `<p>What is ${F(a)} ${plus ? '+' : '−'} ${F(b)}?</p><p class="hint">Write your answer as a fraction or mixed number.</p>`, fracStr(r), frExpl(a, b, plus, r), `${a.n}/${a.d}${plus ? '+' : '-'}${b.n}/${b.d}`, { sig: `${a.n}/${a.d}${plus}${b.n}/${b.d}` });
  });
  loop(16, () => {
    const w1 = ri(1, 4), w2 = ri(1, 3), d1 = pick([2, 4, 3, 6]), d2 = pick([2, 4, 3, 6, 8]); if (d1 === d2) return false;
    const a = add(Q(w1), Q(ri(1, d1 - 1), d1)), b = add(Q(w2), Q(ri(1, d2 - 1), d2)); const r = add(a, b);
    num(T.FA, `<p>What is ${F(a)} + ${F(b)}?</p><p class="hint">Write your answer as a mixed number or fraction.</p>`, fracStr(r), `Add the whole numbers and the fractions separately, then combine. Whole numbers: ${Math.floor(a.n / a.d)} + ${Math.floor(b.n / b.d)} = ${Math.floor(a.n / a.d) + Math.floor(b.n / b.d)}. Fractions: ${frExpl(Q(a.n % a.d, a.d), Q(b.n % b.d, b.d), true, add(Q(a.n % a.d, a.d), Q(b.n % b.d, b.d)))} Together: ${F(r)}.`, `${a.n}/${a.d}+${b.n}/${b.d}`);
  });
  loop(18, () => {
    const d1 = pick([2, 3, 4, 5, 6, 8]), d2 = pick([2, 3, 4, 5, 6, 8]); if (d1 === d2) return false;
    const a = Q(ri(1, d1 - 1), d1), b = Q(ri(1, d2 - 1), d2); if (a.d !== d1 || b.d !== d2) return false; const n1 = name();
    const plus = R.next() < 0.6; const r = plus ? add(a, b) : sub(a, b); if (r.n <= 0) return false;
    const q = plus ? `<p>${n1} walked ${F(a)} mile to the park and then ${F(b)} mile to the library. How far did ${n1} walk in all?</p>` : `<p>${n1} had ${F(a)} of a pizza left and ate ${F(b)} of the pizza. How much of the pizza is left now?</p>`;
    num(T.FA, q + '<p class="hint">Write your answer as a fraction or mixed number.</p>', fracStr(r), frExpl(a, b, plus, r), `${a.n}/${a.d}${plus ? '+' : '-'}${b.n}/${b.d}`);
  });
  // ── 5.NF.3 fractions as division ──
  loop(16, () => {
    const things = ri(2, 9), people = ri(2, 9); if (things % people === 0) return false; const r = Q(things, people);
    const [obj, ppl] = pick([['pizzas', 'friends'], ['sandwiches', 'kids'], ['pies', 'families'], ['yards of ribbon', 'students'], ['pounds of clay', 'groups']]);
    num(T.FM, `<p>${things} ${obj} are shared equally by ${people} ${ppl}. How much does each get?</p><p class="hint">Write your answer as a fraction or mixed number.</p>`, fracStr(r), `Sharing ${things} by ${people} means ${things} ÷ ${people}, which is the fraction ${Fi(things, people)}${(r.n !== things) || r.n > r.d ? ` = ${F(r)}` : ''}. A fraction is a division: the numerator is divided by the denominator.`, `${things}/${people}`);
  });
  // ── 5.NF.4 multiply fractions ──
  loop(28, () => {
    const d = pick([2, 3, 4, 5, 6, 8, 10]), n = ri(1, d - 1); const w = d * ri(2, 9); const a = Q(n, d); if (a.d !== d) return false; const r = mul(a, Q(w));
    const e = `${F(a)} × ${w} means ${n} × ${w} ÷ ${d}. First find ${Fi(1, d)} of ${w}: ${w} ÷ ${d} = ${w / d}. Then multiply by ${n}: ${w / d} × ${n} = ${fracStr(r)}.`;
    if (R.next() < 0.4) num(T.FM, `<p>What is ${F(a)} of ${w}?</p>`, fracStr(r), e, `${n}/${d}*${w}`);
    else num(T.FM, `<p>What is ${F(a)} × ${w}?</p>`, fracStr(r), e, `${n}/${d}*${w}`);
  });
  loop(28, () => {
    const d1 = pick([2, 3, 4, 5, 6, 8]), d2 = pick([2, 3, 4, 5, 6, 8]), a = Q(ri(1, d1 - 1), d1), b = Q(ri(1, d2 - 1), d2); if (a.d !== d1 || b.d !== d2) return false;
    const r = mul(a, b);
    num(T.FM, `<p>What is ${F(a)} × ${F(b)}?</p><p class="hint">Write your answer as a fraction.</p>`, fracStr(r), `Multiply the numerators and multiply the denominators: ${a.n} × ${b.n} = ${a.n * b.n} and ${a.d} × ${b.d} = ${a.d * b.d}, so the product is ${Fi(a.n * b.n, a.d * b.d)}${(a.n * b.n !== r.n) ? `, which simplifies to ${F(r)}` : ''}.`, `${a.n}/${a.d}*${b.n}/${b.d}`, { sig: [a.n / a.d, b.n / b.d].sort().join() });
  });
  loop(12, () => {
    const w = ri(3, 12), d = pick([2, 3, 4, 5, 8]), n = pick([ri(1, d - 1), d + ri(1, d - 1), d]); const c = n > d ? 'greater than' : n < d ? 'less than' : 'equal to';
    mc(T.FM, `<p>Without multiplying, is ${w} × ${Fi(n, d)} greater than, less than, or equal to ${w}?</p>`, `${c} ${w}`, ['greater than', 'less than', 'equal to'].filter((x) => x !== c).map((x) => `${x} ${w}`),
      `${Fi(n, d)} is ${n > d ? 'greater than 1' : n < d ? 'less than 1' : 'equal to 1'}. Multiplying a number by ${n > d ? 'a fraction greater than 1 makes it bigger' : n < d ? 'a fraction less than 1 makes it smaller' : '1 keeps it the same'}, so ${w} × ${Fi(n, d)} is ${c} ${w}.`, { k: 'scale', w, n, d, ans: c }, true);
  });
  // ── 5.NF.7 divide with unit fractions ──
  loop(22, () => {
    const d = ri(2, 9), w = ri(2, 9), first = R.next() < 0.5;
    if (first) { const r = Q(1, d * w); num(T.FM, `<p>What is ${Fi(1, d)} ÷ ${w}?</p>`, fracStr(r), `Dividing ${Fi(1, d)} into ${w} equal parts makes each part ${w} times smaller: ${Fi(1, d)} ÷ ${w} = ${Fi(1, d * w)}. Check: ${Fi(1, d * w)} × ${w} = ${Fi(w, d * w)} = ${Fi(1, d)}.`, `1/${d}/${w}`); }
    else { const r = Q(w * d); num(T.FM, `<p>What is ${w} ÷ ${Fi(1, d)}?</p>`, String(r.n), `Ask: how many ${Fi(1, d)}s are in ${w}? Each whole has ${d} of them, so ${w} wholes have ${w} × ${d} = ${w * d}.`, `${w}/(1/${d})`); }
  });
  // ── 5.MD.1 conversions ──
  const CONV = [['feet', 'inches', 12], ['yards', 'feet', 3], ['yards', 'inches', 36], ['miles', 'feet', 5280], ['meters', 'centimeters', 100], ['kilometers', 'meters', 1000],
    ['kilograms', 'grams', 1000], ['liters', 'milliliters', 1000], ['pounds', 'ounces', 16], ['gallons', 'quarts', 4], ['quarts', 'pints', 2], ['pints', 'cups', 2], ['hours', 'minutes', 60], ['minutes', 'seconds', 60], ['days', 'hours', 24]];
  const ONE = { feet: 'foot', yards: 'yard', miles: 'mile', meters: 'meter', kilometers: 'kilometer', kilograms: 'kilogram', liters: 'liter', pounds: 'pound', gallons: 'gallon', quarts: 'quart', pints: 'pint', hours: 'hour', minutes: 'minute', days: 'day' };
  loop(34, () => {
    const [big, small, f] = pick(CONV), toSmall = R.next() < 0.6, n = f >= 1000 ? ri(2, 9) : ri(2, 12);
    if (f === 5280 && !toSmall) return false;
    if (toSmall) num(T.ME, `<p>${fmt(n)} ${big} = ? ${small}</p>`, n * f, `There are ${fmt(f)} ${small} in 1 ${ONE[big]}. Multiply: ${n} × ${fmt(f)} = ${fmt(n * f)} ${small}.`, `${n}*${f}`, { sig: big + n });
    else num(T.ME, `<p>${fmt(n * f)} ${small} = ? ${big}</p>`, n, `There are ${fmt(f)} ${small} in 1 ${ONE[big]}. Divide: ${fmt(n * f)} ÷ ${fmt(f)} = ${n} ${big}.`, `${n * f}/${f}`, { sig: small + n });
  });
  // ── 5.MD.3-5 volume ──
  loop(34, () => {
    const l = ri(2, 12), w = ri(2, 9), h = ri(2, 9), V = l * w * h, k = ri(0, 3);
    if (k === 0) num(T.ME, `<p>A box is ${l} cm long, ${w} cm wide, and ${h} cm tall. What is its volume in cubic centimeters?</p>`, V, `Volume of a rectangular prism = length × width × height = ${l} × ${w} × ${h} = ${V} cubic centimeters.`, `${l}*${w}*${h}`, { sig: [l, w, h].sort().join() + k });
    else if (k === 1) num(T.ME, `<p>A fish tank has a volume of ${V} cubic inches. It is ${l} inches long and ${w} inches wide. How tall is it, in inches?</p>`, h, `Volume = length × width × height, so height = volume ÷ (length × width) = ${V} ÷ (${l} × ${w}) = ${V} ÷ ${l * w} = ${h} inches.`, `${V}/(${l}*${w})`, { sig: [l, w, h].join() + k });
    else if (k === 2) num(T.ME, `<p>A rectangular prism is built from unit cubes. Its base has ${l * w} cubes, and it is ${h} layers tall. How many cubes are in the prism?</p>`, V, `Each layer has ${l * w} cubes. ${h} layers × ${l * w} cubes = ${V} cubes. This is the same as base area × height.`, `${l * w}*${h}`, { sig: l * w + 'x' + h });
    else { const l2 = ri(2, 6), w2 = ri(2, 6), h2 = ri(2, 6), V2 = l2 * w2 * h2;
      num(T.ME, `<p>A shape is made of two boxes. One box is ${l} ft × ${w} ft × ${h} ft. The other is ${l2} ft × ${w2} ft × ${h2} ft. What is the total volume in cubic feet?</p>`, V + V2, `Find each volume and add them. ${l} × ${w} × ${h} = ${V}. ${l2} × ${w2} × ${h2} = ${V2}. Total: ${V} + ${V2} = ${V + V2} cubic feet.`, `${l}*${w}*${h}+${l2}*${w2}*${h2}`); }
  });
  // ── 5.OA.1 order of operations ──
  const OPS = [
    () => { const a = ri(2, 15), b = ri(2, 15), c = ri(2, 9); return [`(${a} + ${b}) × ${c}`, `(${a}+${b})*${c}`, `Do the work in parentheses first: ${a} + ${b} = ${a + b}. Then multiply: ${a + b} × ${c} = ${(a + b) * c}.`, (a + b) * c]; },
    () => { const a = ri(2, 30), b = ri(2, 9), c = ri(2, 9); return [`${a} + ${b} × ${c}`, `${a}+${b}*${c}`, `Multiply before you add: ${b} × ${c} = ${b * c}. Then add: ${a} + ${b * c} = ${a + b * c}.`, a + b * c]; },
    () => { const b = ri(2, 9), c = ri(2, 9), a = b * c + ri(1, 40); return [`${a} − ${b} × ${c}`, `${a}-${b}*${c}`, `Multiply before you subtract: ${b} × ${c} = ${b * c}. Then subtract: ${a} − ${b * c} = ${a - b * c}.`, a - b * c]; },
    () => { const c = ri(2, 9), b = ri(2, 20), a = b + ri(1, 12); return [`${c} × (${a} − ${b})`, `${c}*(${a}-${b})`, `Parentheses first: ${a} − ${b} = ${a - b}. Then multiply: ${c} × ${a - b} = ${c * (a - b)}.`, c * (a - b)]; },
    () => { const d = ri(2, 9), q = ri(2, 12), a = ri(1, 9), b = q * d - a; if (b < 1) return null; return [`(${a} + ${b}) ÷ ${d}`, `(${a}+${b})/${d}`, `Parentheses first: ${a} + ${b} = ${a + b}. Then divide: ${a + b} ÷ ${d} = ${q}.`, q]; },
    () => { const b = ri(2, 6), c = ri(2, 6), a = ri(1, 20), ds = [2, 3, 4, 6, 8, 12].filter((x) => (a + b * c) % x === 0); if (!ds.length) return null; const d = pick(ds); return [`[${a} + (${b} × ${c})] ÷ ${d}`, `(${a}+(${b}*${c}))/${d}`, `Work from the inside out. Parentheses: ${b} × ${c} = ${b * c}. Brackets: ${a} + ${b * c} = ${a + b * c}. Then divide: ${a + b * c} ÷ ${d} = ${(a + b * c) / d}.`, (a + b * c) / d]; },
    () => { const a = ri(20, 60), b = ri(2, 9), c = ri(2, 9), d = ri(1, 10); return [`${a} − (${b} + ${c}) + ${d}`, `${a}-(${b}+${c})+${d}`, `Parentheses first: ${b} + ${c} = ${b + c}. Then work left to right: ${a} − ${b + c} = ${a - b - c}, and ${a - b - c} + ${d} = ${a - b - c + d}.`, a - b - c + d]; },
  ];
  loop(34, () => { const r = pick(OPS)(); if (!r || r[3] < 0) return false; num(T.EX, `<p>What is the value of this expression?</p><p class="big">${r[0]}</p>`, r[3], r[2], r[1], { sig: r[1] }); });
  // ── 5.OA.2 write expressions ──
  loop(14, () => {
    const a = ri(2, 12), b = ri(2, 12), c = ri(2, 9); if (a === b || a === c || b === c) return false;
    const forms = pick([
      [`Add ${a} and ${b}, then multiply by ${c}.`, `(${a} + ${b}) × ${c}`, [`${a} + ${b} × ${c}`, `${a} × ${c} + ${b}`, `${a} + (${b} × ${c})`]],
      [`Multiply ${a} by ${c}, then add ${b}.`, `${a} × ${c} + ${b}`, [`${a} × (${c} + ${b})`, `(${a} + ${b}) × ${c}`, `${b} + ${a} + ${c}`]],
      [`Subtract ${b} from ${a + b + 3}, then divide by ${c}.`, `(${a + b + 3} − ${b}) ÷ ${c}`, [`${a + b + 3} − ${b} ÷ ${c}`, `${b} − ${a + b + 3} ÷ ${c}`, `(${b} − ${a + b + 3}) ÷ ${c}`]],
      [`${c} times the sum of ${a} and ${b}.`, `${c} × (${a} + ${b})`, [`${c} × ${a} + ${b}`, `${c} + ${a} × ${b}`, `(${c} + ${a}) × ${b}`]],
    ]);
    mc(T.EX, `<p>Which expression matches these words?</p><p><i>${forms[0]}</i></p>`, forms[1], forms[2], `Parentheses show which step happens first. "${forms[0]}" is written ${forms[1]}.`, { k: 'words' });
  });
  // ── 5.OA.3 patterns ──
  loop(14, () => {
    const s1 = ri(2, 6), m = ri(2, 4), s2 = s1 * m, steps = ri(3, 6); const a = s1 * steps, b = s2 * steps;
    num(T.EX, `<p>Pattern A starts at 0 and adds ${s1} each time. Pattern B starts at 0 and adds ${s2} each time. When Pattern A reaches ${a}, what number has Pattern B reached?</p>`, b, `Pattern A reaches ${a} after ${a} ÷ ${s1} = ${steps} steps. Pattern B also takes ${steps} steps: ${steps} × ${s2} = ${b}. Notice each term in B is ${m} times the matching term in A (${a} × ${m} = ${b}).`, `${a}/${s1}*${s2}`, { sig: `${s1},${s2},${a}` });
  });
  // ── 5.G.1-2 coordinate plane ──
  const pt = (x, y) => `(${x}, ${y})`;
  loop(28, () => {
    const x = ri(0, 9), y = ri(0, 9), k = ri(0, 2); if (x === y) return false;
    if (k === 0) { const dx = ri(1, 5), dy = ri(1, 5); const r = pt(x + dx, y + dy);
      mc(T.GE, `<p>Start at the point ${pt(x, y)}. Move ${dx} unit${dx > 1 ? 's' : ''} to the right and ${dy} unit${dy > 1 ? 's' : ''} up. Where are you now?</p>`, r, [pt(y + dy, x + dx), pt(x + dy, y + dx), pt(x - dx < 0 ? x + dx + 1 : x - dx, y + dy)].filter((p) => p !== r),
        `Moving right adds to the x-coordinate (the first number): ${x} + ${dx} = ${x + dx}. Moving up adds to the y-coordinate (the second number): ${y} + ${dy} = ${y + dy}. The new point is ${r}.`, { k: 'pt', x: x + dx, y: y + dy }); }
    else if (k === 1) mc(T.GE, `<p>To plot the point ${pt(x, y)}, which do you do?</p>`, `Start at (0, 0), go ${x} right, then ${y} up.`, [`Start at (0, 0), go ${y} right, then ${x} up.`, `Start at (0, 0), go ${x} up, then ${y} right.`, `Start at (0, 0), go ${x + y} right.`],
      `In an ordered pair (x, y), the first number tells how far to move right along the x-axis, and the second tells how far to move up along the y-axis.`, { k: 'plot' });
    else mc(T.GE, `<p>Which point is ${x} units to the right of (0, 0) and ${y} units up?</p>`, pt(x, y), [pt(y, x), pt(x, 0), pt(0, y)].filter((p) => p !== pt(x, y)), `The x-coordinate (distance right) comes first and the y-coordinate (distance up) comes second: ${pt(x, y)}.`, { k: 'pt', x, y });
  });
  // ── 5.G.3-4 classify shapes ──
  const SHAPES = [
    ['Which statement is always true?', 'Every square is a rectangle.', ['Every rectangle is a square.', 'Every rhombus is a square.', 'Every parallelogram is a rectangle.'], 'A rectangle has four right angles. A square has four right angles AND four equal sides, so every square is a special kind of rectangle. But not every rectangle has four equal sides.'],
    ['Which shape has exactly one pair of parallel sides (using the most common definition)?', 'trapezoid', ['rectangle', 'square', 'rhombus'], 'A trapezoid has exactly one pair of parallel sides. Rectangles, squares, and rhombuses all have two pairs, so they are parallelograms.'],
    ['Which shape is a parallelogram with four equal sides?', 'rhombus', ['trapezoid', 'kite with one pair of parallel sides', 'triangle'], 'A rhombus is a parallelogram with four sides of equal length. (A square is a rhombus with four right angles.)'],
    ['Which is true about every parallelogram?', 'It has two pairs of parallel sides.', ['It has four right angles.', 'It has four equal sides.', 'It has only one pair of parallel sides.'], 'By definition, a parallelogram has two pairs of parallel sides. Some parallelograms (rectangles) also have right angles, but not all do.'],
    ['A triangle has one angle that measures 90°. What kind of triangle is it?', 'a right triangle', ['an acute triangle', 'an obtuse triangle', 'an equilateral triangle'], 'A right triangle has exactly one right angle, which measures 90°.'],
    ['A triangle has three sides of different lengths. What kind of triangle is it?', 'scalene', ['equilateral', 'isosceles', 'regular'], 'A scalene triangle has no equal sides. Isosceles has at least two equal sides, and equilateral has three.'],
    ['A triangle has three equal sides. What kind of triangle is it?', 'equilateral', ['scalene', 'right', 'obtuse'], 'Equilateral means all sides are equal. An equilateral triangle also has three equal angles of 60° each.'],
    ['Which shape is a square?', 'a rectangle with four equal sides', ['a rhombus with no right angles', 'a trapezoid with four equal sides', 'any shape with four sides'], 'A square has four equal sides and four right angles, so it is both a rectangle and a rhombus.'],
    ['How many pairs of parallel sides does a rectangle have?', '2', ['0', '1', '4'], 'A rectangle has two pairs of opposite sides, and each pair is parallel.'],
    ['An angle that is larger than 90° but smaller than 180° is called ___.', 'obtuse', ['acute', 'right', 'straight'], 'Acute angles are less than 90°, right angles are exactly 90°, and obtuse angles are between 90° and 180°.'],
  ];
  for (const [q, c, w, e] of SHAPES) mc(T.GE, `<p>${q}</p>`, c, w, e, { k: 'fact' });
}

module.exports = { math5, _q: { Q, add, sub, mul, div, dec, decStr, fracStr } };
