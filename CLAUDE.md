# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the app

No build step required for the pages. Serve the folder locally (the main page loads its question banks as separate files, so open it through a server, not as a file):

```powershell
# Quick local server (Python)
python -m http.server 8080
# Then visit http://localhost:8080
```

Deployment is to GitHub Pages — push to `main` and the live site updates automatically.

## Architecture

The site has several separate static pages (no framework or bundler):

- **`index.html` + `learn/`** — the main page (revamped Dec 2026). `learn/app.js` is the whole app (home page with subject tiles and grade picker, practice rounds, review, stars/streaks/badges, read-aloud, parent dashboard, "Send my results" email, Firestore copy of results). `learn/app.css` is its style. Question banks are `learn/banks/<subject>-g<grade>.js` for six subjects (math, science, english, history, geography, reading) and grades 3, 4, 5, plus `learn/banks/catalog.js` (counts per bank and topic). **The bank files are generated — edit `tools/learn-banks/`, not `learn/banks/`.** Grade 3 and 4 math are not duplicated: the app reuses `state-test/g34-math-bank.js` (the Grade 3 & 4 Math Exam bank) through `STATE_TEST_BANKS['g34-math']._toItem`.
- **`classic.html` + `questions.js`** — the previous main page, unchanged (was `index.html`). Linked from the new home page as "Classic practice".
- **`state-test/`** — NH SAS practice tests and the Grade 3 & 4 Math Exam (see below). Not changed by the revamp.
- **`highway-rush/`** — Neo's racing game.

### Main page rules (learn/app.js)

- Every question allows two tries; after a correct answer or the second miss it shows the answer and the explanation. Stars: 2 first try, 1 second try.
- Review: a question missed (or right only on the second try) comes back after 3 days; right again, once more after 7 days, then it counts as mastered.
- Progress lives in `localStorage` per student: `la-progress-<id>`, `la-results-<id>` (rounds), `la-round-<id>` (round in progress). The student keys `mathapp-student-name` / `mathapp-student-id` are shared with the classic and State Test pages.
- Finished rounds are copied to Firestore `submissions` (category `Learning Adventure`) when online and the student id is not `local-…`; unsent rounds can be emailed (mailto) from the home page, like the State Test page.
- `SOURCES` in app.js is the hook for phase 2 ("Live" questions generated through the Firebase backend). Never put an API key in the page.

### Question banks (tools/learn-banks)

```powershell
node tools/learn-banks/build.cjs     # writes learn/banks/*.js and re-stamps sw.js
node tools/learn-banks/verify.cjs    # structure checks + recomputes every grade 5 math answer
node tools/learn-banks/sw-test.cjs   # offline worker test (no packages needed)
node tools/learn-banks/page-test.cjs # plays the page in jsdom (needs: npm i --no-save jsdom)
```

- Hand-written questions and reading passages: `tools/learn-banks/content/<subject>-g<grade>.txt`, one question per line: `question | correct | wrong | wrong | wrong | explanation`; `# Topic: name` starts a topic; `@passage id | title | genre` … `@questions` for reading.
- Generated questions: `gen-facts.cjs` (science/history/geography fact tables), `gen-english.cjs` (word lists that spell out their own wrong answers), `gen-math5.cjs` (grade 5 math with exact fractions; each typed question carries an expression `verify.cjs` recomputes).
- Builds are deterministic; question ids are hashes of the question text, so a child's progress survives rebuilds unless a question's wording changes.

### Main page works offline

Root `sw.js` saves `index.html`, `learn/*`, every bank and the two g34 files, and only answers for those files (other pages keep their own workers). The home page also registers `state-test/sw.js` and `highway-rush/sw.js`, so one visit with internet saves everything for the tablet. After changing the main page or a bank, run `node tools/learn-banks/stamp-sw.cjs` (build.cjs does it); `--check` fails if stale.

### Classic page (classic.html)

This is the older single-file app (formerly index.html):

- **`classic.html`** — everything: HTML structure, all CSS (inline `<style>`), and all JavaScript (a single `<script type="module">` block at the bottom)
- **`questions.js`** — loaded via a plain `<script src>` tag before the module; exports two globals: `QUESTION_BANK` (all questions by grade/category/difficulty) and `GRADE_INFO` (grade metadata). These names must not be changed.

### State management

All app state lives in module-level `let` variables inside the `<script type="module">`. Because HTML `onclick` attributes can't reach module-scope functions directly, every handler is explicitly attached to `window` (e.g. `window.checkAnswer = checkAnswer`).

### Data persistence

Firebase Firestore is the primary store, with `localStorage` as a transparent fallback when Firebase is unavailable. The app detects which mode it's in via `useFirebase` / `db` flags set during `init()`.

Firestore collections:
| Collection | Key | Contents |
|---|---|---|
| `students` | auto-id | `{ name, createdAt }` |
| `submissions` | auto-id | quiz/practice results per student |
| `completedSets` | studentId | map of `grade-category-difficulty-setN → true` |

`localStorage` keys: `mathapp-student-name`, `mathapp-student-id`, `mathapp-student-grade`, `completedSets-{studentId}`.

### Firebase config

The Firebase config is XOR+base64 obfuscated in `ENCRYPTED_CONFIG`. The decryption passphrase is `MathAdventure2024SecretKey!` and is used at runtime in `decryptConfig()`. A manual override modal is available at runtime if the built-in config fails.

### Navigation

Views are plain `<div>` elements toggled with `display` or CSS classes (`.active`). The flow is: user setup → grade selector → mode (Student/Teacher) → categories → difficulty → practice sets → question/quiz view.

## Editing questions (classic page)

Rules for `questions.js`:
- `a` (answer) must always be a **string**, even for numbers.
- Structure: `QUESTION_BANK[gradeN].questions[category][easy|medium|hard]` — each entry is `{ q, a, explanation }`.
- Do not rename `QUESTION_BANK` or `GRADE_INFO`.
- Each difficulty level should have at least 10 questions (practice sets draw 10, quizzes draw 25).

## Firestore `questions` collection

A `questions` collection in Firestore is the primary question source; `questions.js` is the fallback. When Firebase is connected and the collection has ≥ 5 matching documents for `(subject, grade, category, difficulty)`, those are used instead of the local bank. See `ARCHITECTURE.md` for the full document schema.

## Server-side tooling (Node.js)

`package.json` + `replenish-questions.js` are the only Node.js files. They are not part of the browser app.

```powershell
# Install dependencies (only needed once, before running the script)
npm install

# Generate 20 questions for grade 3 and insert into Firestore
node replenish-questions.js --subject math --grade grade3 --count 20

# Validate only — do not write to Firestore
node replenish-questions.js --subject math --grade grade3 --dry-run
```

Required env vars: `ANTHROPIC_API_KEY` plus Firebase credentials. Copy `.env.example` to `.env` and fill in values. In production these are GitHub Actions secrets (see `.github/workflows/replenish-questions.yml`).

## State test page works offline

`state-test/` (math exam, SAS reading and writing) is an installable offline app: `state-test/sw.js` saves every file listed in its `FILES` once the page is opened online, and `manifest.webmanifest` lets a tablet add it to the home screen. Finished tests are kept in `localStorage`; a "Send my results" box on the home page emails any not yet emailed, and tests finished offline are copied to Firestore the next time the page loads online.

After changing any file in `state-test/` (or adding one to `FILES`), run `node tools/offline/stamp-sw.cjs` so devices pick up the new copy; `--check` fails if it is stale. Tests: `node tools/offline/sw-test.cjs` and (with `npm i --no-save jsdom`) `node tools/offline/page-test.cjs`.

## Highway Rush game (offline)

`highway-rush/` is a standalone racing game for Neo (no shared code with the app). Like `state-test/`, it has a `manifest.webmanifest` and `sw.js` so it can be added to an iPhone Home Screen and play with no internet. After changing any file in `highway-rush/`, change `VERSION` in `highway-rush/sw.js` so devices download the new copy. Live at https://jonty123.github.io/mathadventure/highway-rush/.

## edu-app-template

`edu-app-template/` is a standalone, subject-agnostic copy of the app. Edit `edu-app-template/config.js` and `edu-app-template/questions.js` to create a new subject app. Full instructions in `edu-app-template/README.md`.

## Further reading

`ARCHITECTURE.md` — complete system diagram, Firestore schemas, security model, and guide for creating new subject apps.
