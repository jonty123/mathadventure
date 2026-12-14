#!/usr/bin/env node
// Sets VERSION in state-test/sw.js to a hash of the files it saves for offline use.
// Run after changing any state-test file:   node tools/offline/stamp-sw.cjs
// CI / pre-merge check (exit 1 if stale):   node tools/offline/stamp-sw.cjs --check
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const dir = path.join(__dirname, '..', '..', 'state-test');
const swPath = path.join(dir, 'sw.js');
const sw = fs.readFileSync(swPath, 'utf8');
const files = JSON.parse('[' + sw.match(/const FILES = \[([\s\S]*?)\];/)[1].replace(/'/g, '"').replace(/,\s*$/, '') + ']');
const h = crypto.createHash('sha256');
for (const f of files) { h.update(f + '\0'); h.update(fs.readFileSync(path.join(dir, f))); }
// sw.js itself, minus its VERSION line, so edits to the worker also bump it
h.update(sw.replace(/const VERSION = '[^']*';/, ''));
const version = 'v-' + h.digest('hex').slice(0, 10);
const current = (sw.match(/const VERSION = '([^']*)';/) || [])[1];
// every <script src> the page loads must be in FILES
const page = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const srcs = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]).filter((s) => !/^https?:/.test(s));
const missing = srcs.filter((s) => !files.includes(s));
if (missing.length) { console.error('Add to FILES in state-test/sw.js: ' + missing.join(', ')); process.exit(1); }
const total = files.reduce((n, f) => n + fs.statSync(path.join(dir, f)).size, 0) + Buffer.byteLength(sw);
if (process.argv.includes('--check')) {
  if (current !== version) { console.error(`sw.js VERSION is ${current}, expected ${version}. Run: node tools/offline/stamp-sw.cjs`); process.exit(1); }
  console.log(`sw.js VERSION ${version} is up to date (${files.length + 1} files, ${(total / 1024).toFixed(0)} KB offline)`);
} else {
  fs.writeFileSync(swPath, sw.replace(/const VERSION = '[^']*';/, `const VERSION = '${version}';`));
  console.log(`sw.js VERSION ${current} -> ${version} (${files.length + 1} files, ${(total / 1024).toFixed(0)} KB offline)`);
}
