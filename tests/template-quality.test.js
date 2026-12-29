const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const app = read('app.js');

test('Pages serves the complete site at the repository root', () => {
  assert.ok(fs.existsSync(path.join(root, '.nojekyll')));
  assert.doesNotMatch(html, /polyfill\.io|(?:localhost|127\.0\.0\.1):\d+/);
  const seed = 'https://mauris-chueng.github.io/';
  const links = Array.from(html.matchAll(/(?:href|src)="([^"]+)"/g), m => m[1]);
  for (const css of ['style.css', 'sections.css', 'static.css']) {
    for (const [, url] of read(css).matchAll(/url\(["']?([^"')]+)["']?\)/g)) links.push(url);
  }
  const local = links.filter(s => !s.startsWith('#') && new URL(s, seed).origin === new URL(seed).origin);
  assert.ok(local.some(s => s.startsWith('field.js')));
  assert.ok(local.some(s => s.startsWith('assets/') && s.endsWith('.woff2')));
  for (const href of local) {
    const file = decodeURIComponent(new URL(href, seed).pathname.slice(1));
    const target = path.join(root, file);
    assert.ok(fs.existsSync(target) && fs.statSync(target).isFile(), href);
    if (file.endsWith('.pdf')) assert.equal(fs.readFileSync(target).subarray(0, 5).toString(), '%PDF-');
  }
});

test('navigation, icons, legacy links and accessible tabs resolve', () => {
  const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), m => m[1]);
  const targets = new Set(ids);
  assert.equal(ids.length, targets.size, 'duplicate id');
  for (const [, id] of html.matchAll(/(?:href="#|aria-(?:controls|labelledby)=")([^"]+)"/g)) {
    assert.ok(targets.has(id), id);
  }
  for (const id of ['home', 'publications', 'awards', 'contact']) {
    assert.ok(html.includes('href="#' + id + '"'));
    assert.ok(html.includes('<section id="' + id + '"'));
  }
  assert.match(app, /"#page-top"\s*:\s*"#home"/);
  const tabs = Array.from(html.matchAll(/<button [^>]*role="tab"[^>]*>/g), m => m[0]);
  assert.equal(tabs.length, 3);
  assert.equal(tabs.filter(t => t.includes('aria-selected="true"')).length, 1);
});

test('publication references and mail address remain usable', () => {
  for (const doi of ['10.1016/j.physa.2026.132386', '10.1063/5.0360451']) {
    assert.ok(html.includes('href="https://doi.org/' + doi + '"'));
  }
  const papers = [...html.matchAll(/href="pub\/[^"]+\.pdf"/g)];
  assert.ok(papers.length >= 4);
  const mail = html.match(/<a href="mailto:([^"]+)"[^>]*>(.*?)<\/a>/);
  assert.ok(mail && mail[1].includes('@') && mail[2].includes(mail[1]));
  assert.match(html, /<img\b[^>]*\balt="[^"]+"/);
  assert.match(read('style.css'), /\.photo img\s*\{[^}]*height:\s*auto/);
  assert.match(app, /prefers-reduced-motion:\s*reduce/);
  assert.match(html, /<noscript>.*static\.css/);
});
