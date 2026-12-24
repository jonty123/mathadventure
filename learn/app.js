/* ──────────────────────────────────────────────────────────────────────────
   Learning Adventure — main page and practice engine (phase 1).

   • Six subjects × grades 3, 4 and 5, from stored question banks that work
     without internet (learn/banks/*.js; grade 3–4 math reuses the existing
     state-test/g34-math-bank.js).
   • Every question allows two tries, then shows the answer and an explanation.
   • Missed questions come back a few days later (review), stars, a daily
     streak and highway-sign badges.
   • Results stay on this device, are copied to Firestore when online, and can
     be emailed to a parent ("Send my results"), like the State Test page.
   • Parent dashboard: progress by subject and grade, weak topics, email report.

   Phase 2 ("Live" questions written by Claude through the Firebase backend)
   plugs in as another entry in SOURCES below; it returns items in the same
   shape, so the round, review, stars and reports work unchanged.
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  const PARENT_EMAIL = 'jonty123@gmail.com';
  const ENCRYPTED_CONFIG = 'NkMVGCgvExxMTlczLEhRYU0RUhdKPDw5BhNRGxAdIQ0RKRclOQEXJ0JcZHlnUBREFkRpSVtAOBUcLC4JFwwAVk9QCFNEWlkyAgoRSE15UxsZYwcdGiQGFxYLFQUCS1FfXxZ/RxMACh4uBg1oKUNOSiwFAg0DFRIbBh8JAAIxXUFeRwc/CgtAKgQ2HSIPExFMTlcfBEZYX1U0DABfXEZ9B0EPKwgGDSMFBQAdABoABFVVHFUjFUFeRxkuFgpAKggaDxIBGAELBjwWRwgSCgxgUltBU0xzXU4Qb01WCTEUPwFMTldDXwoIAQNrVlVKXUx8VENWKANOWiVTRVVYFhEUVwUGUVFnUFsXVkVzV1sNbwwRCTIRBAADERsGLFYSCBYUSDFCUSJ/NjEVByxWFQ==';
  const DAY = 86400000;
  const REVIEW_AFTER_MISS = 3 * DAY;      // a missed question comes back in 3 days
  const REVIEW_AFTER_SHAKY = 3 * DAY;     // right on the second try: check again in 3 days
  const REVIEW_SECOND = 7 * DAY;          // right on review once: one more check a week later
  const SUBJECTS = [
    { key: 'math', name: 'Math', ic: '🔢' }, { key: 'science', name: 'Science', ic: '🔬' }, { key: 'english', name: 'English', ic: '✏️' },
    { key: 'history', name: 'History', ic: '🏛️' }, { key: 'geography', name: 'Geography', ic: '🗺️' }, { key: 'reading', name: 'Reading', ic: '📖' },
  ];
  const SUBJ = Object.fromEntries(SUBJECTS.map((s) => [s.key, s]));
  const GRADES = [3, 4, 5];
  const CATALOG = window.LA_CATALOG || {};

  // ═══════════════ small helpers ═══════════════
  const $ = (sel, el) => (el || document).querySelector(sel);
  const app = () => $('#app');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const frac = (s) => String(s).replace(/\[\[([^\]/]+)\/([^\]]+)\]\]/g, '<span class="frac"><span>$1</span><span>$2</span></span>');
  const txt = (s) => frac(esc(s));                        // plain text with fraction markers → safe HTML
  const plain = (s) => String(s == null ? '' : s).replace(/\[\[([^\]/]+)\/([^\]]+)\]\]/g, '$1/$2').replace(/<sup>(\d+)<\/sup>/g, '^$1').replace(/<[^>]+>/g, ' ').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
  const clip = (t, n) => { t = String(t); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
  const dayKey = (d) => { d = d || new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); }
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('This device is out of storage space.'); return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
  };

  // ═══════════════ who is playing ═══════════════
  // Same keys as the classic page and the State Test page, so it is the same student everywhere.
  let student = { name: localStorage.getItem('mathapp-student-name'), id: localStorage.getItem('mathapp-student-id') };
  const K = (n) => `la-${n}-${student.id}`;
  const blankProgress = () => ({ items: {}, days: {}, stars: 0, rounds: 0, correct: 0, reviewRight: 0, subj: {}, g5: 0, badges: {}, settings: { roundSize: 10 }, grade: 3 });
  let P = blankProgress();
  let RESULTS = [];
  function loadStudent() { P = Object.assign(blankProgress(), store.get(K('progress'), {})); RESULTS = store.get(K('results'), []); }
  const saveP = () => store.set(K('progress'), P);
  const saveResults = () => { if (RESULTS.length > 400) RESULTS = RESULTS.slice(-400); store.set(K('results'), RESULTS); };

  // ═══════════════ question sources ═══════════════
  // Each source returns a bank: { key, subject, grade, title, topics, passages, items }.
  // Items: { id, t (topic), kind 'mc'|'multi'|'num', html, opts, check(resp), answerText(resp), correctText, explain, p }.
  const SOURCES = {
    stored: (subject, grade) => loadStoredBank(subject, grade),
    // live: (subject, grade) => loadLiveBank(subject, grade),   // phase 2: generated through the Firebase backend; never call the Anthropic API from this page
  };
  let SOURCE = 'stored';
  const scripts = {};
  function loadScript(src) {
    if (!scripts[src]) scripts[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete scripts[src]; rej(new Error('Could not load ' + src)); }; document.head.appendChild(s); });
    return scripts[src];
  }
  const BANKS = {};
  async function getBank(subject, grade) {
    const key = `${subject}-g${grade}`;
    if (!BANKS[key]) BANKS[key] = await SOURCES[SOURCE](subject, grade);
    return BANKS[key];
  }

  // typed answers: whole numbers (commas ok), decimals, fractions, mixed numbers
  function parseTyped(t) {
    t = String(t || '').trim().replace(/,/g, '').replace(/\s+/g, ' '); let m;
    if ((m = t.match(/^(\d+) (\d+)\/(\d+)$/))) return +m[3] ? { n: +m[1] * +m[3] + +m[2], d: +m[3] } : null;
    if ((m = t.match(/^(\d+)\/(\d+)$/))) return +m[2] ? { n: +m[1], d: +m[2] } : null;
    if ((m = t.match(/^(\d*)\.(\d+)$/))) return { n: +((m[1] || '0') + m[2]), d: 10 ** m[2].length };
    if (/^\d+$/.test(t)) return { n: +t, d: 1 };
    return null;
  }
  const sameValue = (a, b) => a && b && a.n * b.d === b.n * a.d;
  const prettyAns = (a) => (/^\d{4,}$/.test(a) ? Number(a).toLocaleString('en-US') : a).replace(/^(\d+) (\d+)\/(\d+)$/, '$1 [[$2/$3]]').replace(/^(\d+)\/(\d+)$/, '[[$1/$2]]');

  async function loadStoredBank(subject, grade) {
    if (subject === 'math' && grade < 5) return loadG34(grade);
    await loadScript(`learn/banks/${subject}-g${grade}.js`);
    const raw = window.LA_BANKS[`${subject}-g${grade}`];
    const items = raw.items.map((it) => {
      const base = { id: it.id, t: it.t, html: frac(it.q), explain: txt(it.e), p: it.p };
      if (it.k === 'num') {
        const want = parseTyped(it.a);
        return Object.assign(base, { kind: 'num', fracOK: /\//.test(it.a), check: (r) => sameValue(parseTyped(r), want), answerText: (r) => r || '(no answer)', correctText: prettyAns(it.a) });
      }
      return Object.assign(base, { kind: 'mc', opts: it.o.map(txt), check: (r) => r === it.a, answerText: (r) => (r == null ? '(no answer)' : it.o[r]), correctText: it.o[it.a], correctIndex: it.a });
    });
    return { key: raw.key, subject, grade, title: raw.title, topics: raw.topics, passages: raw.passages || {}, items };
  }
  // Grades 3–4 math: the existing 1,302-question bank from the Grade 3 & 4 Math Exam (one bank to maintain).
  async function loadG34(grade) {
    await loadScript('state-test/g34-math-bank.js');
    await loadScript('state-test/g34-math-exam.js');
    const conv = window.STATE_TEST_BANKS['g34-math']._toItem;
    const topics = [];
    const items = window.G34_MATH_BANK.filter((q) => q.g === grade).map((q) => {
      const it = conv(q);
      if (!topics.includes(q.topic)) topics.push(q.topic);
      const stem = String(it.stem).replace(/^<div class="g34-tag">[^<]*<\/div>\s*/, '');
      const base = { id: 'g34-' + q.id, t: q.topic, html: stem, explain: txt(q.exp) };
      if (it.type === 'mcq') return Object.assign(base, { kind: 'mc', opts: it.options, check: (r) => it.check(r), answerText: (r) => it.answerText(r), correctText: it.correctText, correctIndex: q.ans });
      if (it.type === 'multi') return Object.assign(base, { kind: 'multi', opts: it.options, check: (r) => it.check(r), answerText: (r) => it.answerText(r), correctText: it.correctText, correctSet: q.ans });
      return Object.assign(base, { kind: 'num', fracOK: !!it.fracOK, check: (r) => it.check(null, { text: r }), answerText: (r) => r || '(no answer)', correctText: prettyAns(String(it.correctText)) });
    });
    return { key: `math-g${grade}`, subject: 'math', grade, title: `Math · Grade ${grade}`, topics, passages: {}, items };
  }

  // ═══════════════ progress & review ═══════════════
  // P.items[id] = { s: times seen, f: right on 1st try, c: right at all, l: last (2 first try, 1 second, 0 missed), b: review box, d: due time, k: bank key }
  const st = (id) => P.items[id];
  const inReview = (s) => s && s.b > 0;
  const isDue = (s, now) => inReview(s) && s.d <= now;
  const mastered = (s) => s && s.c > 0 && !(s.b > 0);
  function bankStats(key) {
    const now = Date.now(); let seen = 0, mast = 0, due = 0, review = 0;
    for (const s of Object.values(P.items)) { if (s.k !== key) continue; seen++; if (mastered(s)) mast++; if (isDue(s, now)) due++; if (inReview(s)) review++; }
    const total = (CATALOG[key] && CATALOG[key].count) || 0;
    return { seen, mast, due, review, total };
  }
  function allDue() { const now = Date.now(); const out = {}; for (const s of Object.values(P.items)) if (isDue(s, now)) out[s.k] = (out[s.k] || 0) + 1; return out; }
  function record(key, item, tries, ok) {
    const now = Date.now();
    const s = P.items[item.id] || { s: 0, f: 0, c: 0, l: 0, b: 0, d: 0, k: key };
    const wasReview = s.b > 0 && s.d <= now;
    s.s++; if (ok) s.c++; if (ok && tries === 1) s.f++;
    s.l = ok ? (tries === 1 ? 2 : 1) : 0;
    if (!ok) { s.b = 1; s.d = now + REVIEW_AFTER_MISS; }
    else if (tries === 2) { s.b = 1; s.d = now + REVIEW_AFTER_SHAKY; }
    else if (s.b === 1) { s.b = 2; s.d = now + REVIEW_SECOND; if (wasReview) P.reviewRight++; }
    else if (s.b === 2) { s.b = 0; s.d = 0; if (wasReview) P.reviewRight++; }
    P.items[item.id] = s;
    if (ok) P.correct++;
  }
  function streak() {
    let n = 0; const d = new Date();
    if (!P.days[dayKey(d)]) d.setDate(d.getDate() - 1);   // today not played yet: the streak is still alive from yesterday
    while (P.days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  // ═══════════════ building a round ═══════════════
  function buildRound(bank, opts) {
    const size = opts.size || P.settings.roundSize || 10, now = Date.now();
    let pool = bank.items.filter((it) => !opts.topic || it.t === opts.topic);
    const seenScore = (it) => { const s = st(it.id); return s ? s.s * 10 + (s.l === 2 ? 3 : s.l === 1 ? 1 : 0) : 0; };
    if (opts.review) {
      pool = pool.filter((it) => inReview(st(it.id))).sort((a, b) => st(a.id).d - st(b.id).d);
      return groupPassages(bank, pool.slice(0, size), pool);
    }
    const due = shuffle(pool.filter((it) => isDue(st(it.id), now))).slice(0, Math.min(3, Math.ceil(size / 3)));
    if (bank.subject === 'reading') return readingRound(bank, pool, due, size);
    const picked = new Set(due.map((it) => it.id));
    const fresh = shuffle(pool.filter((it) => !st(it.id) && !picked.has(it.id)));
    // spread the new questions across topics
    const byTopic = {}; fresh.forEach((it) => (byTopic[it.t] = byTopic[it.t] || []).push(it));
    const order = []; const lists = shuffle(Object.values(byTopic));
    while (order.length < fresh.length) for (const l of lists) if (l.length) order.push(l.shift());
    const out = due.slice();
    for (const it of order) { if (out.length >= size) break; out.push(it); picked.add(it.id); }
    if (out.length < size) {
      const rest = shuffle(pool.filter((it) => !picked.has(it.id))).sort((a, b) => seenScore(a) - seenScore(b));
      for (const it of rest) { if (out.length >= size) break; out.push(it); }
    }
    return shuffle(out);
  }
  // Reading: whole passages (with all their questions), plus short reads.
  function readingRound(bank, pool, due, size) {
    const groups = {}; pool.forEach((it) => { const g = it.p || it.id; (groups[g] = groups[g] || []).push(it); });
    const dueGroups = new Set(due.map((it) => it.p || it.id));
    const score = (g) => (dueGroups.has(g) ? -1000 : 0) + groups[g].filter((it) => st(it.id)).length * 10 / groups[g].length + Math.random();
    const keys = Object.keys(groups).sort((a, b) => score(a) - score(b));
    const out = [];
    for (const g of keys) { if (out.length >= size - 1) break; if (out.length && out.length + groups[g].length > size + 3) continue; out.push(...groups[g]); }
    return out;
  }
  function groupPassages(bank, list) { // keep a passage's questions together in review
    const order = []; const seen = new Set();
    list.forEach((it) => { const g = it.p || it.id; if (seen.has(g)) return; seen.add(g); list.filter((x) => (x.p || x.id) === g).forEach((x) => order.push(x)); });
    return order;
  }

  // ═══════════════ read aloud ═══════════════
  const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  let speakingBtn = null;
  function speak(text, btn) {
    if (!canSpeak) return;
    const was = speakingBtn; stopSpeaking(); if (was === btn) return;
    const u = new SpeechSynthesisUtterance(text.replace(/\b(\d+)\/(\d+)\b/g, '$1 over $2').replace(/___+/g, 'blank').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/−/g, ' minus '));
    let voices = speechSynthesis.getVoices().filter((v) => /^en(-|_)US/i.test(v.lang));
    if (!navigator.onLine && voices.some((v) => v.localService)) voices = voices.filter((v) => v.localService);
    if (voices.length) u.voice = voices.find((v) => /natural|samantha|aria|jenny|google us/i.test(v.name)) || voices[0];
    u.rate = 0.92; u.onend = u.onerror = () => { if (speakingBtn) speakingBtn.textContent = '🔊 Read to me'; speakingBtn = null; };
    speakingBtn = btn; if (btn) btn.textContent = '⏹ Stop';
    speechSynthesis.speak(u);
  }
  function stopSpeaking() { if (!canSpeak) return; speechSynthesis.cancel(); if (speakingBtn) speakingBtn.textContent = '🔊 Read to me'; speakingBtn = null; }
  const sayBtn = (id) => (canSpeak ? `<button class="say" id="${id}" type="button">🔊 Read to me</button>` : '');

  // ═══════════════ badges ═══════════════
  const BADGES = [
    { id: 'onramp', ic: '🛣️', name: 'On-Ramp', desc: 'Finish your first round', test: () => P.rounds >= 1 },
    { id: 'mile10', ic: '10', name: 'Mile Marker 10', desc: 'Finish 10 rounds', test: () => P.rounds >= 10 },
    { id: 'mile50', ic: '50', name: 'Mile Marker 50', desc: 'Finish 50 rounds', test: () => P.rounds >= 50 },
    { id: 'express', ic: '⚡', name: 'Express Lane', desc: 'Every question right on the first try in a round', test: (r) => r && r.total >= 8 && r.first === r.total },
    { id: 'roadtrip', ic: '🔥', name: 'Road Trip', desc: 'Practice 3 days in a row', test: () => streak() >= 3 },
    { id: 'crosscountry', ic: '🚗', name: 'Cross-Country', desc: 'Practice 7 days in a row', test: () => streak() >= 7 },
    { id: 'sixstates', ic: '🌎', name: 'Six-Subject Tour', desc: 'Finish a round in all six subjects', test: () => Object.keys(P.subj).length >= 6 },
    { id: 'stars100', ic: '⭐', name: 'Star Collector', desc: 'Earn 100 stars', test: () => P.stars >= 100 },
    { id: 'stars500', ic: '🌟', name: 'Star Highway', desc: 'Earn 500 stars', test: () => P.stars >= 500 },
    { id: 'uturn', ic: '↩️', name: 'U-Turn Hero', desc: 'Get 10 review questions right', test: () => P.reviewRight >= 10 },
    { id: 'century', ic: '💯', name: 'Century Club', desc: 'Answer 100 questions correctly', test: () => P.correct >= 100 },
    { id: 'nextexit', ic: '🚀', name: 'Next Exit', desc: 'Finish a round in Grade 5', test: () => P.g5 >= 1 },
  ];
  function awardBadges(r) { const got = []; for (const b of BADGES) if (!P.badges[b.id] && b.test(r)) { P.badges[b.id] = dayKey(); got.push(b); } return got; }
  const badgeHTML = (b) => `<div class="badge ${P.badges[b.id] ? 'got' : ''}" title="${esc(b.desc)}"><div class="shield">${b.ic}</div>${esc(b.name)}</div>`;

  // ═══════════════ Firebase (optional; everything works without it) ═══════════════
  let db = null, fs = null;
  function decryptConfig(enc, pass) { try { const d = atob(enc); let r = ''; for (let i = 0; i < d.length; i++) r += String.fromCharCode(d.charCodeAt(i) ^ pass.charCodeAt(i % pass.length)); return JSON.parse(r); } catch (e) { return null; } }
  const dbReady = (async () => {
    try {
      if (!navigator.onLine) return;
      const cfg = decryptConfig(ENCRYPTED_CONFIG, 'MathAdventure2024SecretKey!'); if (!cfg) return;
      const appMod = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js');
      fs = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
      db = fs.getFirestore(appMod.initializeApp(cfg));
    } catch (e) { db = null; }
  })();
  const withTimeout = (p, ms) => Promise.race([p, new Promise((res) => setTimeout(() => res('timeout'), ms))]);
  function cloudCopy(r) {
    return { studentId: student.id, studentName: student.name, subject: r.subject, grade: `grade${r.grade}`, category: 'Learning Adventure', difficulty: r.mode === 'review' ? 'review' : 'mixed',
      topic: r.topic || 'all', score: r.correct, firstTry: r.first, totalQuestions: r.total, stars: r.stars, isTest: false, source: r.source || 'stored',
      completedAt: r.completedAt, sessionId: r.sessionId, timeTaken: r.seconds,
      questions: r.questions.map((q) => ({ question: q.q, correctAnswer: q.ca, userAnswer: q.ua, isCorrect: q.ok, tries: q.tries, topic: q.t })) };
  }
  let syncing = false;
  async function syncResults() {
    if (syncing || !navigator.onLine || !student.id || student.id.startsWith('local-')) return;
    syncing = true;
    try {
      await withTimeout(dbReady, 8000); if (!db) return;
      for (const r of RESULTS.filter((x) => !x.synced).slice(0, 20)) {
        const ok = await withTimeout(fs.addDoc(fs.collection(db, 'submissions'), cloudCopy(r)).then(() => true, () => false), 8000);
        if (ok !== true) break;
        r.synced = new Date().toISOString(); saveResults();
      }
    } finally { syncing = false; }
  }

  // ═══════════════ email ═══════════════
  const EMAIL_MAX = 1800;   // keeps each email short enough for any email app
  const gname = (r) => `${SUBJ[r.subject].name} · Grade ${r.grade}`;
  function roundBlock(r, room) {
    const d = new Date(r.completedAt).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    let b = `\n=== ${gname(r)}${r.mode === 'review' ? ' (review)' : ''}${r.topic ? ' · ' + r.topic : ''} ===\n${d} · ${r.correct}/${r.total} right (${r.first} on the first try) · ${r.stars} stars\n`;
    const missed = r.questions.filter((q) => !q.ok);
    if (!missed.length) return b + 'No questions missed.\n';
    b += 'Missed:\n'; let shown = 0;
    for (const q of missed) {
      const line = `- ${q.t}: ${clip(q.q, 80)} | me: ${clip(q.ua, 25)} | answer: ${clip(q.ca, 30)}\n`;
      if (b.length + line.length > room) { b += `- …and ${missed.length - shown} more (see the app)\n`; break; }
      b += line; shown++;
    }
    return b;
  }
  function buildEmails(rows) {
    const name = student.name || 'Me', emails = []; let cur = null;
    const head = 'Hi Dad,\n\nHere is what I practiced in Learning Adventure.\n';
    for (const r of rows) {
      const block = roundBlock(r, 520);
      if (!cur || head.length + cur.text.length + block.length > EMAIL_MAX - 120) { cur = { ids: [], rows: [], text: '' }; emails.push(cur); }
      cur.ids.push(r.sessionId); cur.rows.push(r); cur.text += block;
    }
    return emails.map((e, i) => {
      const by = {}; e.rows.forEach((r) => { const k = gname(r); by[k] = by[k] || { c: 0, t: 0, n: 0 }; by[k].c += r.correct; by[k].t += r.total; by[k].n++; });
      const summary = 'By subject and grade: ' + Object.entries(by).map(([k, v]) => `${k} ${v.c}/${v.t}`).join(', ') + '\n';
      return { ids: e.ids, subject: `${name} – ${e.ids.length} Learning Adventure round${e.ids.length > 1 ? 's' : ''}${emails.length > 1 ? ` (part ${i + 1} of ${emails.length})` : ''}`,
        body: head + summary + e.text + '\nEvery question and its explanation is in the app.\n— Sent from Learning Adventure' };
    });
  }
  const unsent = () => RESULTS.filter((r) => !r.emailedAt);
  function markEmailed(ids) { const at = new Date().toISOString(); RESULTS.forEach((r) => { if (ids.includes(r.sessionId) && !r.emailedAt) r.emailedAt = at; }); saveResults(); }
  const mailto = (subject, body) => { window.location.href = `mailto:${PARENT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; };

  // ═══════════════ screens ═══════════════
  let ROUND = null;   // the round being played
  let VIEW = 'home';
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function route() {
    stopSpeaking(); document.onkeydown = null;
    const h = location.hash.replace(/^#/, '');
    if (!student.id || !student.name) return renderName();
    if (h.startsWith('subject/')) return renderSubject(h.split('/')[1]);
    if (h === 'play') return ROUND ? renderQuestion() : (store.get(K('round'), null) ? resumeRound() : renderHome());
    if (h === 'results') return ROUND && ROUND.done ? renderResults() : renderHome();
    if (h === 'parent') return renderParent();
    return renderHome();
  }
  window.addEventListener('hashchange', route);
  function setHello() {
    const el = $('#hello'); if (!el) return;
    if (!student.name) { el.innerHTML = ''; return; }
    const s = streak();
    el.innerHTML = `<span class="chip">👋 ${esc(student.name)}</span><span class="chip" title="Days in a row">🔥 ${s} day${s === 1 ? '' : 's'}</span><span class="chip" title="Stars">⭐ ${P.stars}</span>`;
  }

  // ── first time on this device: ask for a name ──
  function renderName() {
    VIEW = 'name'; setHello();
    app().innerHTML = `<div class="card" style="margin-top:30px;max-width:520px"><h2 style="margin-top:0">👋 Hi! What's your name?</h2>
      <form id="nameForm"><input class="text" id="nameInput" autocomplete="off" placeholder="Your first name" maxlength="30"><div class="btn-row"><button class="btn green" type="submit">Let's go!</button></div></form></div>`;
    $('#nameForm').onsubmit = async (e) => {
      e.preventDefault(); const name = $('#nameInput').value.trim(); if (!name) { $('#nameInput').focus(); return; }
      let id = 'local-' + Date.now();
      try { await withTimeout(dbReady, 5000); if (db) { const ref = await withTimeout(fs.addDoc(fs.collection(db, 'students'), { name, createdAt: new Date().toISOString() }), 6000); if (ref && ref.id) id = ref.id; } } catch (err) { /* keep the local id */ }
      localStorage.setItem('mathapp-student-name', name); localStorage.setItem('mathapp-student-id', id);
      student = { name, id }; loadStudent(); go('#home');
    };
  }

  // ── home ──
  function renderHome() {
    VIEW = 'home'; ROUND = null; setHello();
    const g = P.grade || 3, due = allDue(), totalDue = Object.values(due).reduce((a, b) => a + b, 0);
    const saved = store.get(K('round'), null);
    const tiles = SUBJECTS.map((s) => {
      const key = `${s.key}-g${g}`, b = bankStats(key);
      return `<button class="tile t-${s.key}" data-subj="${s.key}"><span class="ic">${s.ic}</span><span class="nm">${s.name}</span>
        <span class="sub">${b.mast} of ${b.total.toLocaleString('en-US')} mastered</span>${b.due ? `<span class="due">${b.due} to review</span>` : ''}
        <span class="bar"><i style="width:${Math.max(2, pct(b.mast, b.total))}%"></i></span></button>`;
    }).join('');
    const got = BADGES.filter((b) => P.badges[b.id]).length;
    app().innerHTML = `
      <div class="grade-pick"><span class="label">My grade:</span><div class="seg" role="group" aria-label="Grade">${GRADES.map((x) => `<button data-grade="${x}" class="${x === g ? 'on' : ''}">Grade ${x}</button>`).join('')}</div></div>
      ${saved ? `<div class="card review-card" style="margin-top:18px"><span class="big">⏯️</span><div class="grow"><b>Finish your ${esc(SUBJ[saved.subject].name)} round</b><br><small>${saved.idx} of ${saved.ids.length} done · Grade ${saved.grade}</small></div><button class="btn" id="btnResume">Keep going</button></div>` : ''}
      ${totalDue ? `<div class="card review-card" style="margin-top:18px"><span class="big">↩️</span><div class="grow"><b>${totalDue} question${totalDue > 1 ? 's are' : ' is'} back for review</b><br><small>Questions you missed a few days ago. Get them right to clear them.</small></div><button class="btn gold" id="btnReviewAll">Review</button></div>` : ''}
      <h2>Pick a subject</h2>
      <div class="tiles">${tiles}</div>
      <h2>Practice tests and more</h2>
      <div class="more">
        <a href="state-test/index.html"><span class="ic">🏁</span><span>NH SAS Practice Tests<small>Math, reading and writing, like the real state test</small></span></a>
        <a href="state-test/index.html#g34-math"><span class="ic">🧮</span><span>Grade 3 &amp; 4 Math Exam<small>30 questions, mixed grades</small></span></a>
        <a href="highway-rush/"><span class="ic">🏎️</span><span>Highway Rush<small>Racing game</small></span></a>
        <a href="classic.html"><span class="ic">🗂️</span><span>Classic practice<small>The old Learning Adventure page</small></span></a>
      </div>
      <h2>My badges <small style="font-weight:400;color:var(--muted)">${got} of ${BADGES.length}</small></h2>
      <div class="card"><div class="badges">${BADGES.map(badgeHTML).join('')}</div></div>
      <div id="sendBox"></div>
      <div class="offline" id="offlineBox"></div>
      <div class="foot"><button id="lnkParent">Parent dashboard</button></div>`;
    app().querySelectorAll('[data-grade]').forEach((b) => (b.onclick = () => { P.grade = +b.dataset.grade; saveP(); renderHome(); }));
    app().querySelectorAll('[data-subj]').forEach((b) => (b.onclick = () => go('#subject/' + b.dataset.subj)));
    if ($('#btnResume')) $('#btnResume').onclick = () => resumeRound();
    if ($('#btnReviewAll')) $('#btnReviewAll').onclick = () => { const [k] = Object.entries(due).sort((a, b) => b[1] - a[1])[0]; const [s, gg] = k.split('-g'); startRound(s, +gg, { review: true }); };
    $('#lnkParent').onclick = () => parentGate();
    renderSendBox(); renderOffline();
  }

  // ── subject page ──
  async function renderSubject(subject) {
    if (!SUBJ[subject]) return go('#home');
    VIEW = 'subject'; setHello();
    const g = P.grade || 3, key = `${subject}-g${g}`, s = SUBJ[subject];
    app().innerHTML = `<p style="margin-top:30px">Loading ${esc(s.name)}…</p>`;
    let bank; try { bank = await getBank(subject, g); } catch (e) { app().innerHTML = `<div class="card" style="margin-top:30px">⚠️ ${esc(s.name)} could not be loaded. ${navigator.onLine ? 'Please try again.' : 'Connect to the internet once so it can be saved on this device.'}</div><div class="btn-row"><button class="btn ghost" onclick="location.hash='#home'">← Back</button></div>`; return; }
    const b = bankStats(key), cat = CATALOG[key] || { topics: {} };
    const topicStat = (t) => { let m = 0; bank.items.forEach((it) => { if (it.t === t && mastered(st(it.id))) m++; }); return m; };
    let topic = null;
    const draw = () => {
      app().innerHTML = `<a class="back" href="#home">← All subjects</a>
        <div class="subj-head"><span class="ic">${s.ic}</span><div><h1>${esc(s.name)} · Grade ${g}</h1><div style="color:var(--muted)">${bank.items.length.toLocaleString('en-US')} questions · ${b.mast} mastered${b.review ? ` · ${b.review} in review` : ''}</div></div></div>
        <h2>Topics</h2>
        <div class="topics"><button class="topic ${topic ? '' : 'on'}" data-t="">All topics</button>${bank.topics.map((t) => `<button class="topic ${topic === t ? 'on' : ''}" data-t="${esc(t)}">${esc(t)} <small>${topicStat(t)}/${cat.topics[t] || bank.items.filter((x) => x.t === t).length}</small></button>`).join('')}</div>
        <div class="btn-row" style="margin-top:22px">
          <button class="btn green" id="btnStart">▶ Start a round${subject === 'reading' ? '' : ` (${P.settings.roundSize || 10} questions)`}</button>
          <button class="btn gold" id="btnReview" ${b.review ? '' : 'disabled'}>↩ Review mistakes${b.review ? ` (${b.review})` : ''}</button>
        </div>
        <p style="color:var(--muted);font-size:15px;margin-top:14px">You get two tries on every question. After that you'll see the answer and why. Questions you miss come back in a few days.</p>`;
      app().querySelectorAll('[data-t]').forEach((x) => (x.onclick = () => { topic = x.dataset.t || null; draw(); }));
      $('#btnStart').onclick = () => startRound(subject, g, { topic });
      $('#btnReview').onclick = () => startRound(subject, g, { review: true, topic });
    };
    draw();
  }

  // ── a round ──
  async function startRound(subject, grade, opts) {
    let bank; try { bank = await getBank(subject, grade); } catch (e) { toast('Could not load that subject.'); return; }
    const items = buildRound(bank, opts || {});
    if (!items.length) { toast(opts && opts.review ? 'Nothing to review right now. Nice!' : 'No questions found.'); return; }
    ROUND = { sessionId: `la-${Date.now()}`, subject, grade, key: bank.key, bank, items, idx: 0, answers: [], stars: 0, mode: opts && opts.review ? 'review' : 'practice', topic: (opts && opts.topic) || null, startedAt: Date.now(), source: SOURCE };
    saveRoundState(); go('#play');
  }
  function saveRoundState() {
    if (!ROUND || ROUND.done) { store.del(K('round')); return; }
    store.set(K('round'), { sessionId: ROUND.sessionId, subject: ROUND.subject, grade: ROUND.grade, ids: ROUND.items.map((i) => i.id), idx: ROUND.idx, answers: ROUND.answers, stars: ROUND.stars, mode: ROUND.mode, topic: ROUND.topic, startedAt: ROUND.startedAt, source: ROUND.source });
  }
  async function resumeRound() {
    const s = store.get(K('round'), null); if (!s) return renderHome();
    let bank; try { bank = await getBank(s.subject, s.grade); } catch (e) { toast('Could not load that subject.'); return renderHome(); }
    const byId = Object.fromEntries(bank.items.map((i) => [i.id, i]));
    const items = s.ids.map((id) => byId[id]).filter(Boolean);
    if (items.length !== s.ids.length) { store.del(K('round')); return renderHome(); }
    ROUND = Object.assign({}, s, { key: bank.key, bank, items }); delete ROUND.ids;
    while (ROUND.idx < items.length && ROUND.answers[ROUND.idx]) ROUND.idx++;   // the last question was answered before the page closed
    if (ROUND.idx >= items.length) return finishRound();
    location.hash === '#play' ? renderQuestion() : go('#play');
  }

  function renderQuestion() {
    VIEW = 'play'; setHello();
    const R = ROUND, it = R.items[R.idx], bank = R.bank;
    const passage = it.p && bank.passages[it.p];
    const dots = R.items.map((x, i) => { const a = R.answers[i]; return `<i class="${i === R.idx ? 'now' : a ? (a.ok ? (a.tries === 1 ? 'r1' : 'r2') : 'r0') : ''}"></i>`; }).join('');
    app().innerHTML = `
      <div class="qhead"><button class="quit" id="btnQuit">✕ Stop</button><div class="dots">${dots}</div><span class="round-stars">⭐ ${R.stars}</span></div>
      ${passage ? `<div class="passage" id="passage"><div class="genre">${esc(passage.genre)}</div><h3>${esc(passage.title)}</h3>${canSpeak ? '<p>' + sayBtn('sayPassage') + '</p>' : ''}${passage.text}</div>` : ''}
      <div class="card qcard" id="qcard">
        <div class="tag">Question ${R.idx + 1} of ${R.items.length} · ${esc(it.t)}${R.mode === 'review' ? ' · Review' : ''} ${sayBtn('sayQ')}</div>
        <div id="stem">${it.html}</div>
        <div id="answerArea"></div>
        <div id="fb"></div>
      </div>`;
    $('#btnQuit').onclick = () => { if (confirm('Stop this round? You can finish it later from the home page.')) { ROUND = null; go('#home'); } };
    if ($('#sayPassage')) $('#sayPassage').onclick = (e) => speak(plain(passage.title + '. ' + passage.text), e.currentTarget);
    if ($('#sayQ')) $('#sayQ').onclick = (e) => speak(plain(it.html) + (it.opts ? '. ' + it.opts.map((o, i) => `${'ABCDE'[i]}: ${plain(o)}`).join('. ') : ''), e.currentTarget);
    const state = { tries: 0, sel: new Set(), typed: '' };
    const area = $('#answerArea');
    if (it.kind === 'mc' || it.kind === 'multi') {
      area.innerHTML = `<div class="opts" id="opts">${it.opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${'ABCDE'[i]}</span><span>${o}</span></button>`).join('')}</div>
        ${it.kind === 'multi' ? '<p class="hint" style="font-size:15px;color:var(--muted)">Pick every answer that is right, then press Check.</p><div class="btn-row"><button class="btn" id="btnCheck" disabled>Check</button></div>' : ''}`;
      area.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
        const i = +b.dataset.i; if (b.classList.contains('no') || state.done) return;
        if (it.kind === 'mc') return answer(i);
        state.sel.has(i) ? state.sel.delete(i) : state.sel.add(i); b.classList.toggle('sel', state.sel.has(i)); $('#btnCheck').disabled = !state.sel.size;
      }));
      if ($('#btnCheck')) $('#btnCheck').onclick = () => answer(Array.from(state.sel).sort((a, b) => a - b));
    } else {
      const keys = ['7', '8', '9', '⌫', '4', '5', '6', it.fracOK || /frac|\//.test(it.html) ? '/' : '.', '1', '2', '3', ' ', '0', '.', 'C'];
      area.innerHTML = `<div class="numwrap"><div class="numshow empty" id="numshow">Type your answer</div>
        <div class="pad" id="pad">${keys.map((k) => `<button data-k="${esc(k)}" type="button">${k === ' ' ? '␣' : k === 'C' ? 'Clear' : esc(k)}</button>`).join('')}</div>
        <button class="btn" id="btnCheck" disabled>Check</button></div>`;
      const show = () => { const el = $('#numshow'); el.classList.toggle('empty', !state.typed); el.innerHTML = state.typed ? txt(state.typed.replace(/^(\d+) (\d+)\/(\d+)$/, '$1 [[$2/$3]]').replace(/^(\d+)\/(\d+)$/, '[[$1/$2]]')) : 'Type your answer'; $('#btnCheck').disabled = !state.typed.trim(); };
      const press = (k) => { if (k === '⌫') state.typed = state.typed.slice(0, -1); else if (k === 'C') state.typed = ''; else if (state.typed.length < 14) state.typed += k; show(); };
      area.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => press(b.dataset.k)));
      $('#btnCheck').onclick = () => answer(state.typed.trim());
      document.onkeydown = (e) => { if (VIEW !== 'play' || state.done) return; if (/^[0-9./ ]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('⌫'); else if (e.key === 'Enter' && state.typed.trim()) answer(state.typed.trim()); };
    }

    function answer(resp) {
      if (state.done) return;
      state.tries++;
      const ok = it.check(resp);
      if (!ok && state.tries < 2) {
        const card = $('#qcard'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
        if (it.kind === 'mc') { const b = area.querySelector(`.opt[data-i="${resp}"]`); if (b) b.classList.add('no'); }
        if (it.kind === 'num') { state.typed = ''; $('#numshow').classList.add('empty'); $('#numshow').textContent = 'Try again'; $('#btnCheck').disabled = true; }
        $('#fb').innerHTML = `<div class="feedback try"><div class="h">🤔 Not quite. You have one more try!</div>${it.kind === 'multi' ? '<div>Look at each choice again. Keep the right ones and remove any that are wrong.</div>' : ''}</div>`;
        return;
      }
      state.done = true; document.onkeydown = null;
      const stars = ok ? (state.tries === 1 ? 2 : 1) : 0; R.stars += stars;
      R.answers[R.idx] = { id: it.id, ok, tries: state.tries, ua: plain(it.answerText(resp)), ca: plain(it.correctText), t: it.t, q: clip(plain(it.html), 160), stars };
      record(R.key, it, state.tries, ok);
      // show the right answer
      $('#qcard').classList.add('locked');
      if (it.kind === 'mc') { area.querySelectorAll('.opt').forEach((b) => { const i = +b.dataset.i; if (it.check(i)) b.classList.add('right'); else if (i === resp) b.classList.add('wrong'); }); }
      if (it.kind === 'multi') { const want = new Set(it.correctSet || []); area.querySelectorAll('.opt').forEach((b) => { const i = +b.dataset.i; if (want.has(i)) b.classList.add('right'); else if (state.sel.has(i)) b.classList.add('wrong'); }); if ($('#btnCheck')) $('#btnCheck').remove(); }
      if (it.kind === 'num') { $('#pad').remove(); $('#btnCheck').remove(); const ns = $('#numshow'); ns.classList.remove('empty'); ns.innerHTML = ok ? '✓ ' + txt(it.correctText) : txt(resp || '—'); }
      const last = R.idx === R.items.length - 1;
      const head = ok ? (state.tries === 1 ? '🎉 Correct! +2 ⭐' : '👍 Got it on the second try! +1 ⭐') : '💡 Here’s the answer';
      $('#fb').innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}"><div class="h">${head} ${sayBtn('sayWhy')}</div>
        ${ok ? '' : `<div class="ans">The answer is: ${it.kind === 'num' ? txt(it.correctText) : txt(it.correctText)}</div>`}
        <div class="why"><b>Why</b>${it.explain}</div></div>
        <div class="btn-row"><button class="btn green" id="btnNext">${last ? 'See my results' : 'Next question →'}</button></div>`;
      if ($('#sayWhy')) $('#sayWhy').onclick = (e) => speak((ok ? '' : 'The answer is ' + plain(it.correctText) + '. ') + plain(it.explain), e.currentTarget);
      $('#btnNext').onclick = () => { stopSpeaking(); if (last) finishRound(); else { R.idx++; saveRoundState(); renderQuestion(); window.scrollTo(0, 0); } };
      saveP(); saveRoundState();
      $('#btnNext').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function finishRound() {
    const R = ROUND; R.done = true;
    const qs = R.answers.filter(Boolean);
    const res = { sessionId: R.sessionId, subject: R.subject, grade: R.grade, mode: R.mode, topic: R.topic, source: R.source,
      total: qs.length, correct: qs.filter((a) => a.ok).length, first: qs.filter((a) => a.ok && a.tries === 1).length, stars: R.stars,
      completedAt: new Date().toISOString(), seconds: Math.round((Date.now() - R.startedAt) / 1000), questions: qs };
    P.stars += R.stars; P.rounds++; P.days[dayKey()] = (P.days[dayKey()] || 0) + 1; P.subj[R.subject] = (P.subj[R.subject] || 0) + 1; if (R.grade === 5) P.g5++;
    R.newBadges = awardBadges(res); R.result = res;
    saveP(); RESULTS.push(res); saveResults(); store.del(K('round'));
    syncResults();
    go('#results');
  }

  function renderResults() {
    VIEW = 'results'; setHello();
    const R = ROUND, r = R.result;
    const p = pct(r.correct, r.total);
    const emoji = p === 100 ? '🏆' : p >= 80 ? '🌟' : p >= 60 ? '👍' : '💪';
    const missed = r.questions.filter((q) => !q.ok);
    app().innerHTML = `<div class="card result-hero" style="margin-top:20px"><div class="big">${emoji}</div>
      <div class="score">${r.correct} of ${r.total} right</div><div style="color:var(--muted)">${esc(SUBJ[r.subject].name)} · Grade ${r.grade}${r.mode === 'review' ? ' · Review' : ''}</div>
      <div class="stats3"><div><b>${r.first}</b>first try</div><div><b>${r.correct - r.first}</b>second try</div><div><b>${missed.length}</b>to review later</div></div>
      <div style="margin-top:12px;font-size:22px;font-weight:800">+${r.stars} ⭐ · 🔥 ${streak()} day streak</div>
      ${R.newBadges.map((b) => `<div class="newbadge">🏅 New badge: ${esc(b.name)}! <span style="font-weight:400">${esc(b.desc)}</span></div>`).join('')}
      </div>
      ${missed.length ? `<div class="missed"><h2>Questions to look at again</h2>${missed.map((q) => `<details><summary>${esc(clip(q.q, 90))}</summary><p>Your answer: ${txt(q.ua)}<br><b>Answer: ${txt(q.ca)}</b></p></details>`).join('')}<p style="color:var(--muted);font-size:15px">These will come back for review in a few days.</p></div>` : ''}
      <div class="btn-row"><button class="btn green" id="btnAgain">▶ Another round</button><button class="btn ghost" id="btnHome">🏠 Home</button></div>`;
    $('#btnAgain').onclick = () => startRound(r.subject, r.grade, { topic: r.topic });
    $('#btnHome').onclick = () => { ROUND = null; go('#home'); };
  }

  // ── "Send my results" (works the same as the State Test page) ──
  function renderSendBox() {
    const box = $('#sendBox'); if (!box) return;
    const rows = unsent(); if (!rows.length) { box.innerHTML = ''; return; }
    const emails = buildEmails(rows), on = navigator.onLine;
    box.innerHTML = `<div class="card send-box" style="margin-top:22px"><b>📮 ${rows.length} round${rows.length > 1 ? 's' : ''} waiting to send to Dad</b>
      <ul>${rows.slice(-8).map((r) => `<li>${esc(gname(r))} · ${new Date(r.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ${r.correct}/${r.total}</li>`).join('')}${rows.length > 8 ? `<li>…and ${rows.length - 8} more</li>` : ''}</ul>
      <div style="font-size:15px">${on ? (emails.length > 1 ? `They fit in ${emails.length} emails. Tap the button, press Send in the email app, then come back for the next one.` : 'Tap the button, then press Send in the email app.') : 'You are offline. They are saved on this device. When you have wifi, tap the button to send them.'}</div>
      <div class="btn-row"><button class="btn green" id="btnSend">📧 Send my results${emails.length > 1 ? ` (email 1 of ${emails.length})` : ''}</button></div></div>`;
    $('#btnSend').onclick = () => { const e = emails[0]; markEmailed(e.ids); toast('Opening your email app — press Send there'); setTimeout(renderSendBox, 400); mailto(e.subject, e.body); };
  }

  // ═══════════════ parent dashboard ═══════════════
  function parentGate() {
    const a = 12 + Math.floor(Math.random() * 15), b = 11 + Math.floor(Math.random() * 8);
    const host = document.createElement('div'); host.className = 'modal';
    host.innerHTML = `<div class="card"><h2 style="margin-top:0">For grown-ups</h2><p>What is ${a} × ${b}?</p><form id="gateForm"><input class="text" id="gateIn" inputmode="numeric" autocomplete="off"><div class="btn-row"><button class="btn" type="submit">Open</button><button class="btn ghost" type="button" id="gateNo">Cancel</button></div></form></div>`;
    document.body.appendChild(host);
    $('#gateIn').focus();
    $('#gateNo').onclick = () => host.remove();
    $('#gateForm').onsubmit = (e) => { e.preventDefault(); if (+$('#gateIn').value === a * b) { host.remove(); go('#parent'); } else { $('#gateIn').value = ''; toast('Not quite. Try again.'); } };
  }
  function summaryBy(filterFn) {
    const out = {}; // key -> {answered, first, correct, mastered}
    for (const [id, s] of Object.entries(P.items)) {
      const o = out[s.k] = out[s.k] || { answered: 0, attempts: 0, first: 0, correct: 0, mastered: 0, review: 0 };
      o.answered++; o.attempts += s.s; o.first += s.f; o.correct += s.c; if (mastered(s)) o.mastered++; if (inReview(s)) o.review++;
    }
    return out;
  }
  function topicStats() {
    // first-try rate by (bank, topic), from saved rounds
    const t = {};
    for (const r of RESULTS) for (const q of r.questions) { const k = `${r.subject}-g${r.grade}|${q.t}`; t[k] = t[k] || { n: 0, first: 0, ok: 0 }; t[k].n++; if (q.ok) t[k].ok++; if (q.ok && q.tries === 1) t[k].first++; }
    return t;
  }
  function weakTopics(n) {
    return Object.entries(topicStats()).filter(([, v]) => v.n >= 5).map(([k, v]) => ({ k, rate: v.first / v.n, n: v.n })).sort((a, b) => a.rate - b.rate).slice(0, n);
  }
  function reportText() {
    const sum = summaryBy();
    const week = RESULTS.filter((r) => Date.now() - new Date(r.completedAt).getTime() < 7 * DAY);
    let b = `Learning Adventure report for ${student.name}\n${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}\n\n`;
    b += `Rounds: ${P.rounds} in all, ${week.length} in the last 7 days · Streak: ${streak()} days · Stars: ${P.stars}\n`;
    for (const g of GRADES) {
      const rows = SUBJECTS.filter((s) => sum[`${s.key}-g${g}`]);
      if (!rows.length) continue;
      b += `\nGrade ${g}\n`;
      for (const s of rows) { const o = sum[`${s.key}-g${g}`], total = (CATALOG[`${s.key}-g${g}`] || {}).count || 0;
        b += `- ${s.name}: ${o.answered} different questions tried, ${pct(o.first, o.attempts)}% right on the first try, ${o.mastered}/${total} mastered, ${o.review} in review\n`; }
    }
    const weak = weakTopics(5);
    if (weak.length) { b += '\nTopics to practice (lowest first-try score, at least 5 questions):\n'; weak.forEach((w) => { const [bk, t] = w.k.split('|'); const [s, g] = bk.split('-g'); b += `- ${SUBJ[s].name} Grade ${g}: ${t} (${Math.round(w.rate * 100)}% of ${w.n})\n`; }); }
    return b + '\n— Sent from Learning Adventure';
  }
  function renderParent() {
    VIEW = 'parent'; setHello();
    const sum = summaryBy(), weak = weakTopics(6);
    const rows = []; for (const g of GRADES) for (const s of SUBJECTS) { const k = `${s.key}-g${g}`; const o = sum[k]; const total = (CATALOG[k] || {}).count || 0;
      rows.push(`<tr><td>${s.ic} ${s.name}</td><td>Grade ${g}</td><td class="num">${o ? o.answered : 0}</td><td class="num">${o ? pct(o.first, o.attempts) + '%' : '–'}</td><td><span class="meter"><i style="width:${pct(o ? o.mastered : 0, total)}%"></i></span>${o ? o.mastered : 0}/${total.toLocaleString('en-US')}</td><td class="num">${o ? o.review : 0}</td></tr>`); }
    const recent = RESULTS.slice(-15).reverse();
    const missed = []; for (const r of RESULTS.slice().reverse()) for (const q of r.questions) if (!q.ok && missed.length < 20) missed.push(Object.assign({ g: gname(r), at: r.completedAt }, q));
    app().innerHTML = `<a class="back" href="#home">← Home</a><h1 style="margin:6px 0">Parent dashboard</h1>
      <div style="color:var(--muted)">${esc(student.name)} · ${P.rounds} rounds · ${streak()}-day streak · ${P.stars} stars · ${Object.keys(P.badges).length} badges</div>
      <div class="btn-row"><button class="btn" id="btnReport">📧 Email a progress report</button>${unsent().length ? `<button class="btn green" id="btnUnsent">📮 Email unsent rounds (${unsent().length})</button>` : ''}</div>
      <h2>Progress by subject and grade</h2>
      <div class="card dash" style="overflow-x:auto"><table><tr><th>Subject</th><th>Grade</th><th class="num">Tried</th><th class="num">1st try</th><th>Mastered</th><th class="num">Review</th></tr>${rows.join('')}</table>
      <p style="font-size:14px;color:var(--muted)">Mastered = answered correctly and not waiting for review. A question missed, or right only on the second try, comes back after 3 days; right again, it comes back once more a week later.</p></div>
      <h2>Topics to practice</h2><div class="card dash">${weak.length ? `<table>${weak.map((w) => { const [bk, t] = w.k.split('|'); const [s, g] = bk.split('-g'); return `<tr><td>${SUBJ[s].ic} ${SUBJ[s].name} G${g}</td><td>${esc(t)}</td><td class="num">${Math.round(w.rate * 100)}% first try (${w.n})</td></tr>`; }).join('')}</table>` : '<p>Not enough answers yet (a topic shows up after 5 questions).</p>'}</div>
      <h2>Recent rounds</h2><div class="card dash">${recent.length ? `<table>${recent.map((r) => `<tr><td>${new Date(r.completedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</td><td>${esc(gname(r))}${r.mode === 'review' ? ' (review)' : ''}</td><td class="num">${r.correct}/${r.total}</td><td class="num">${r.synced ? '☁️' : ''}${r.emailedAt ? '📧' : ''}</td></tr>`).join('')}</table>` : '<p>No rounds yet.</p>'}</div>
      <h2>Recently missed</h2><div class="card dash">${missed.length ? `<table>${missed.map((q) => `<tr><td>${esc(q.g)}</td><td>${esc(clip(q.q, 110))}<br><small>Answered: ${txt(q.ua)} · Answer: <b>${txt(q.ca)}</b></small></td></tr>`).join('')}</table>` : '<p>Nothing missed yet.</p>'}</div>
      <h2>Settings</h2><div class="card">
        <label>Questions per round: <select id="selSize">${[5, 10, 15, 20].map((n) => `<option ${n === (P.settings.roundSize || 10) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <div class="btn-row"><button class="btn ghost" id="btnSwitch">Switch player</button><button class="btn ghost" id="btnReset">Reset this player's progress</button></div>
        <p style="font-size:14px;color:var(--muted)">Results are saved on this device${student.id && !student.id.startsWith('local-') ? ' and copied to the Learning Adventure Firestore (submissions, category "Learning Adventure") when online' : ' (this player was set up offline, so results are not copied to Firestore; use email)'}. Question bank: stored (works offline).</p></div>`;
    $('#btnReport').onclick = () => mailto(`${student.name} – Learning Adventure progress report`, reportText());
    if ($('#btnUnsent')) $('#btnUnsent').onclick = () => { const e = buildEmails(unsent())[0]; markEmailed(e.ids); mailto(e.subject, e.body); setTimeout(renderParent, 400); };
    $('#selSize').onchange = (e) => { P.settings.roundSize = +e.target.value; saveP(); toast('Saved'); };
    $('#btnSwitch').onclick = () => { if (!confirm('Switch to a different player on this device? This player\'s progress stays saved under their name.')) return; ['mathapp-student-name', 'mathapp-student-id', 'mathapp-student-grade'].forEach((k) => localStorage.removeItem(k)); student = { name: null, id: null }; go('#home'); };
    $('#btnReset').onclick = () => { if (!confirm(`Erase all of ${student.name}'s Learning Adventure progress on this device (stars, badges, review list)? Saved results that were already emailed or copied to Firestore are not affected.`)) return; if (!confirm('Are you sure? This cannot be undone.')) return; P = blankProgress(); saveP(); store.del(K('round')); toast('Progress reset'); renderParent(); };
  }

  // ═══════════════ offline ═══════════════
  // sw.js keeps this page and all stored question banks on the device. The State Test
  // Practice page and Highway Rush have their own offline workers; registering them here
  // saves them too, so the tablet has everything after one visit with internet.
  const swSupported = 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1');
  let OFFLINE = { state: swSupported ? 'checking' : 'unsupported' };
  if (swSupported) {
    navigator.serviceWorker.register('sw.js').catch(() => { OFFLINE = { state: 'failed' }; renderOffline(); });
    navigator.serviceWorker.register('state-test/sw.js', { scope: 'state-test/' }).catch(() => {});
    navigator.serviceWorker.register('highway-rush/sw.js', { scope: 'highway-rush/' }).catch(() => {});
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignore */ }
    checkOffline();
  }
  async function swStatus() {
    const reg = await Promise.race([navigator.serviceWorker.getRegistration('./'), new Promise((r) => setTimeout(() => r(null), 4000))]);
    const w = reg && (reg.active || reg.waiting); if (!w) return null;
    return new Promise((resolve) => { const ch = new MessageChannel(); const t = setTimeout(() => resolve(null), 4000); ch.port1.onmessage = (e) => { clearTimeout(t); resolve(e.data); }; w.postMessage({ type: 'offline-status' }, [ch.port2]); });
  }
  async function checkOffline(tries) {
    tries = tries || 0; let s = null; try { s = await swStatus(); } catch (e) { /* ignore */ }
    if (s && s.ready) OFFLINE = { state: 'ready', kb: s.kb };
    else if (!navigator.onLine) OFFLINE = { state: 'notsaved' };
    else { OFFLINE = { state: 'saving' }; if (tries < 30) setTimeout(() => checkOffline(tries + 1), 3000); else OFFLINE = { state: 'failed' }; }
    renderOffline();
  }
  function renderOffline() {
    const box = $('#offlineBox'); if (!box) return; const on = navigator.onLine;
    const m = {
      ready: ['ok', `✓ Ready to use without internet: all six subjects for grades 3, 4 and 5 are saved on this device.${on ? '' : ' (You are offline right now.)'}`],
      checking: ['', 'Checking whether Learning Adventure is saved on this device…'],
      saving: ['', 'Saving Learning Adventure on this device so it works without internet… keep this page open for a moment.'],
      notsaved: ['warn', '⚠ Not saved on this device yet. Connect to the internet and open this page once.'],
      failed: ['warn', on ? '⚠ Could not save for offline use. Close this page and open it again while you have internet.' : '⚠ Not saved on this device yet. Connect to the internet and open this page once.'],
      unsupported: ['warn', '⚠ This browser cannot save Learning Adventure for use without internet.'],
    }[OFFLINE.state];
    box.className = 'offline ' + m[0]; box.textContent = m[1];
  }
  window.addEventListener('online', () => { if (VIEW === 'home') { renderSendBox(); renderOffline(); } if (OFFLINE.state !== 'ready') checkOffline(); syncResults(); });
  window.addEventListener('offline', () => { if (VIEW === 'home') { renderSendBox(); renderOffline(); } });

  // ═══════════════ start ═══════════════
  if (student.id) loadStudent();
  // keep the grade the classic page used, the first time
  if (student.id && !store.get(K('progress'), null)) { const old = (localStorage.getItem('mathapp-student-grade') || '').replace('grade', ''); if (['3', '4', '5'].includes(old)) P.grade = +old; }
  route();
  syncResults();
  // for automated tests
  window.__la = { get P() { return P; }, get ROUND() { return ROUND; }, get RESULTS() { return RESULTS; }, buildRound, getBank, parseTyped, buildEmails, reportText, streak, record, go, SOURCES };
})();
