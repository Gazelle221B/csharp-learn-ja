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
// Every in-site page link must reach a built page, and a #heading must exist on it.
// Relative links are resolved against the page that contains them.
const origin = 'https://site.invalid';
let links = 0;
let broken = 0;
for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const from = pageUrl(file);
  for (const m of html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
    // Full URLs to this site are site links too.
    const href = m[1].replace(/&amp;/g, '&').replace(/^https:\/\/gazelle221b\.github\.io(?=\/)/i, '');
    if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) continue;
    const url = new URL(href, origin + from);
    if (url.origin !== origin || !url.pathname.startsWith(base)) continue;
    // Files such as images, scripts and the search index are not pages.
    if (/\.[a-z0-9]+$/i.test(url.pathname)) continue;
    links++;
    const page = decodeURI(url.pathname);
    const target = ids.get(page);
    const id = url.hash ? decodeURIComponent(url.hash.slice(1)) : '';
    if (!target || (id && !target.has(id))) {
      broken++;
      if (broken <= 20) console.log(path.relative(dist, file), '->', page + (id ? '#' + id : ''));
    }
  }
}
console.log('links', links, 'broken', broken);
process.exitCode = broken ? 1 : 0;
