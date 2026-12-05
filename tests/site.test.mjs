// Automated checks for the built site. No dependencies: uses node:test (Node 18+).
// Run: node build.mjs && node --test tests/site.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const LANGS = ['kk', 'ru', 'en'];
const PUBLIC = 'public';
const read = (p) => readFileSync(join(PUBLIC, p), 'utf8');
const pages = Object.fromEntries(LANGS.map((l) => [l, read(`${l}/index.html`)]));
const css = read('assets/css/style.css');
const htaccess = read('.htaccess');
const ALLOWED_EXTERNAL = ['https://github.com/', 'https://www.instagram.com/', 'https://t.me/'];

// Every src/href/poster value in a page (fragments and mailto excluded).
const refs = (html) =>
  [...html.matchAll(/\s(?:src|href|poster)="([^"]+)"/g)].map((m) => m[1]).filter((v) => !v.startsWith('#') && !v.startsWith('mailto:'));

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lum = (rgb) => {
  const [r, g, b] = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [lum(hex(a)), lum(hex(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const vars = (block) => Object.fromEntries([...block.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));

test('T01 each language page exists with the right lang attribute', () => {
  for (const l of LANGS) assert.match(pages[l], new RegExp(`<html lang="${l}"`), l);
});

test('T02 every page has its own title and description', () => {
  const titles = new Set();
  const descs = new Set();
  for (const l of LANGS) {
    const t = pages[l].match(/<title>([^<]+)<\/title>/)?.[1];
    const d = pages[l].match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.ok(t && t.length > 10, `${l} title`);
    assert.ok(d && d.length > 30, `${l} description`);
    titles.add(t);
    descs.add(d);
  }
  assert.equal(titles.size, 3, 'titles differ between languages');
  assert.equal(descs.size, 3, 'descriptions differ between languages');
});

test('T03 each page has exactly one h1', () => {
  for (const l of LANGS) assert.equal((pages[l].match(/<h1[\s>]/g) || []).length, 1, l);
});

test('T04 language switcher with all three languages is on every page', () => {
  for (const l of LANGS) for (const t of LANGS) assert.ok(pages[l].includes(`href="../${t}/index.html"`), `${l} -> ${t}`);
});

test('T05 menu links point to sections that exist', () => {
  for (const l of LANGS) {
    const ids = new Set([...pages[l].matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    const targets = [...pages[l].matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
    assert.ok(targets.length >= 8, `${l} has menu links`);
    for (const t of targets) assert.ok(ids.has(t), `${l}: #${t}`);
  }
});

test('T06 every local file referenced by a page exists', () => {
  for (const l of LANGS) {
    for (const ref of refs(pages[l])) {
      if (/^https?:/.test(ref)) continue;
      const clean = ref.split(/[?#]/)[0];
      assert.ok(existsSync(join(PUBLIC, l, clean)), `${l}: ${ref}`);
    }
  }
});

test('T07 no third-party requests: external addresses are only plain links', () => {
  for (const l of LANGS) {
    const html = pages[l];
    // Tags that make the browser fetch something. canonical/alternate links only name this site's own pages.
    for (const m of html.matchAll(/<(script|link|img|source|video|iframe)\b([^>]*)\s(?:src|href|poster)="(https?:[^"]+)"/g)) {
      if (m[1] === 'link' && /rel="(canonical|alternate)"/.test(m[2])) continue;
      assert.fail(`${l}: <${m[1]}> loads ${m[3]}`);
    }
    for (const ref of refs(html).filter((r) => /^https?:/.test(r) && !r.includes('beksh-velikiy'))) {
      assert.ok(ALLOWED_EXTERNAL.some((p) => ref.startsWith(p)), `${l}: unexpected link ${ref}`);
    }
  }
});

test('T08 no inline scripts and no style attributes (CSP-safe)', () => {
  for (const l of LANGS) {
    assert.equal((pages[l].match(/<script(?![^>]*\ssrc=)[^>]*>/g) || []).length, 0, `${l} inline script`);
    assert.equal((pages[l].match(/\sstyle="/g) || []).length, 0, `${l} style attribute`);
  }
});

test('T09 images and drawings have text alternatives', () => {
  for (const l of LANGS) {
    for (const m of pages[l].matchAll(/<img\b[^>]*>/g)) assert.match(m[0], /\salt="/, `${l}: ${m[0].slice(0, 60)}`);
    for (const m of pages[l].matchAll(/<svg\b[^>]*role="img"[^>]*>/g)) assert.match(m[0], /aria-label="[^"]+"/, l);
    const video = pages[l].match(/<video\b[^>]*>/)?.[0] || '';
    assert.match(video, /aria-label="[^"]+"/, `${l} video label`);
  }
});

test('T10 all three content files have the same structure and no empty text', () => {
  const shape = (v) => (Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])])) : typeof v === 'string' ? (v.trim() ? 's' : 'EMPTY') : typeof v);
  const data = LANGS.map((l) => shape(JSON.parse(readFileSync(`src/content/${l}.json`, 'utf8'))));
  assert.deepEqual(data[0], data[1]);
  assert.deepEqual(data[0], data[2]);
  assert.ok(!JSON.stringify(data[0]).includes('EMPTY'));
});

test('T11 text contrast is at least 4.5:1 in the light and dark themes', () => {
  const light = vars(css.match(/:root\s*\{([^}]*)\}/)[1]);
  const dark = vars(css.match(/:root\[data-theme='dark'\]\s*\{([^}]*)\}/)[1]);
  for (const [name, t] of [['light', light], ['dark', dark]]) {
    for (const [fg, bg] of [['ink', 'bg'], ['muted', 'bg'], ['muted', 'surface'], ['ink', 'surface'], ['accent', 'bg'], ['on-accent', 'accent']]) {
      const c = contrast(t[fg], t[bg]);
      assert.ok(c >= 4.5, `${name}: ${fg} on ${bg} is ${c.toFixed(2)}`);
    }
  }
});

test('T12 animations respect reduced motion and none runs forever', () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.ok(!/infinite/.test(css), 'no infinite animations');
});

test('T13 language pages carry absolute canonical and hreflang links', () => {
  for (const l of LANGS) {
    assert.match(pages[l], new RegExp(`<link rel="canonical" href="https://[^"]+/${l}/">`), `${l} canonical`);
    for (const t of [...LANGS, 'x-default']) assert.match(pages[l], new RegExp(`hreflang="${t}" href="https://`), `${l} hreflang ${t}`);
  }
});

test('T14 .htaccess forces HTTPS and sets a strict Content-Security-Policy', () => {
  assert.match(htaccess, /RewriteRule \^ https:\/\/%\{HTTP_HOST\}%\{REQUEST_URI\} \[L,R=301\]/);
  const csp = htaccess.match(/Content-Security-Policy "([^"]+)"/)?.[1] || '';
  assert.match(csp, /default-src 'self'/);
  assert.ok(!/unsafe-inline|unsafe-eval/.test(csp), 'no unsafe-inline or unsafe-eval');
  assert.match(csp, /object-src 'none'/);
  assert.match(htaccess, /Strict-Transport-Security "max-age=\d+"/);
  assert.match(htaccess, /ErrorDocument 404 \/404\.html/);
});

test('T15 root page and 404 page offer all three languages', () => {
  for (const f of ['index.html', '404.html']) {
    const html = read(f);
    for (const l of LANGS) assert.ok(html.includes(`${l}/index.html`), `${f} -> ${l}`);
  }
});

test('T16 no private data on the pages: no phone numbers, emails or ID numbers', () => {
  for (const l of LANGS) {
    const text = pages[l].replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ');
    assert.ok(!/(\+?7|8)[\s(-]*\d{3}[\s)-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}/.test(text), `${l} phone`);
    assert.ok(!/[\w.+-]+@[\w-]+\.[\w.]+/.test(text), `${l} email`);
    assert.ok(!/\b\d{2}[BbВв]\d{6}\b/.test(text), `${l} student ID`);
  }
});

test('T17 the page and the build script agree on the site address', () => {
  const url = readFileSync('build.mjs', 'utf8').match(/SITE_URL = '([^']*)'/)?.[1];
  assert.ok(url?.startsWith('https://'), 'SITE_URL is an https address');
  for (const l of LANGS) assert.ok(pages[l].includes(`${url}/${l}/`), l);
});

test('T18 the project video has a poster and an mp4 source that exist', () => {
  for (const l of LANGS) {
    const video = pages[l].match(/<video\b[\s\S]*?<\/video>/)?.[0] || '';
    const poster = video.match(/poster="([^"?]+)/)?.[1];
    const src = video.match(/<source[^>]*src="([^"?]+)/)?.[1];
    assert.ok(poster && existsSync(join(PUBLIC, l, poster)), `${l} poster`);
    assert.ok(src && existsSync(join(PUBLIC, l, src)), `${l} video`);
  }
});

test('T19 the Kazakh page preloads the font subset with Kazakh letters', () => {
  assert.match(pages.kk, /unbounded-cyrillic-ext\.woff2" as="font"/);
  assert.match(pages.kk, /onest-cyrillic-ext\.woff2" as="font"/);
});

test('T20 text in another language is marked with its own lang attribute', () => {
  for (const l of ['kk', 'ru']) assert.match(pages[l], /<span lang="en">Literally me\.<\/span>/, l);
  assert.match(read('index.html'), /<h1 class="picker__name" lang="kk">/);
});

test('T21 the mobile menu makes the page behind it inert', () => {
  const js = read('assets/js/main.js');
  assert.match(js, /el\.inert = open/);
});
