#!/usr/bin/env node
// Sets VERSION in the main page's sw.js to a hash of the files it saves for offline use,
// and checks that every bank in learn/banks and every <script src> of index.html is listed.
// Run after changing the main page or a bank:   node tools/learn-banks/stamp-sw.cjs
// Pre-merge check (exit 1 if stale):            node tools/learn-banks/stamp-sw.cjs --check
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..', '..');
const swPath = path.join(root, 'sw.js');
const sw = fs.readFileSync(swPath, 'utf8');
const files = JSON.parse('[' + sw.match(/const FILES = \[([\s\S]*?)\];/)[1].replace(/'/g, '"').replace(/,\s*$/, '') + ']');
const need = fs.readdirSync(path.join(root, 'learn', 'banks')).filter((f) => f.endsWith('.js')).map((f) => 'learn/banks/' + f);
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
need.push(...[...page.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((s) => !/^https?:/.test(s)));
const missing = [...new Set(need)].filter((f) => !files.includes(f));
if (missing.length) { console.error('Add to FILES in sw.js: ' + missing.join(', ')); process.exit(1); }
const h = crypto.createHash('sha256');
for (const f of files) { h.update(f + '\0'); h.update(fs.readFileSync(path.join(root, f))); }
h.update(sw.replace(/const VERSION = '[^']*';/, ''));
const version = 'v-' + h.digest('hex').slice(0, 10);
const current = (sw.match(/const VERSION = '([^']*)';/) || [])[1];
const kb = Math.round((files.reduce((n, f) => n + fs.statSync(path.join(root, f)).size, 0) + Buffer.byteLength(sw)) / 1024);
if (process.argv.includes('--check')) {
  if (current !== version) { console.error(`sw.js VERSION is ${current}, expected ${version}. Run: node tools/learn-banks/stamp-sw.cjs`); process.exit(1); }
  console.log(`sw.js VERSION ${version} is up to date (${files.length + 1} files, ${kb} KB offline)`);
} else {
  fs.writeFileSync(swPath, sw.replace(/const VERSION = '[^']*';/, `const VERSION = '${version}';`));
  console.log(`sw.js VERSION ${current} -> ${version} (${files.length + 1} files, ${kb} KB offline)`);
}
