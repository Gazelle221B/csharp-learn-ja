// Check that every in-site link with a #heading points to an id that exists in the built page.
// usage: node tools/check-anchors.cjs [dist] [base]
const fs = require('fs');
const path = require('path');
const [dist = 'dist', base = '/csharp-learn-ja/'] = process.argv.slice(2);
const files = [];
(function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full);
    else if (full.endsWith('.html')) files.push(full);
  }
})(dist);
const pageUrl = (file) => {
  const rel = path.relative(dist, path.dirname(file)).split(path.sep).join('/');
  return base + (rel ? rel + '/' : '');
};
const ids = new Map();
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  ids.set(pageUrl(file), new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])));
}
let links = 0;
let broken = 0;
const pattern = new RegExp(`href="(${base.replace(/\//g, '\\/')}[^"#]*)#([^"]+)"`, 'g');
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  for (const m of html.matchAll(pattern)) {
    links++;
    const target = ids.get(m[1]);
    const id = decodeURIComponent(m[2]);
    if (!target || !target.has(id)) {
      broken++;
      if (broken <= 10) console.log(path.relative(dist, file), '->', m[1], '#' + id);
    }
  }
}
console.log('links', links, 'broken', broken);
process.exitCode = broken ? 1 : 0;
