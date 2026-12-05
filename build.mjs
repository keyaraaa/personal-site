// Builds the static site into public/.
// Content lives in src/content/<lang>.json, markup in src/render.mjs.
// Run: node build.mjs   (Node 18+, no dependencies)

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { renderPage, renderRoot, renderNotFound } from './src/render.mjs';
import { buildMap } from './src/map.mjs';

// Public HTTPS address of the site, used for canonical, hreflang and og:url tags.
// Leave it empty to build without a domain (for example in a fork): those tags are then left out.
export const SITE_URL = 'https://beksh-velikiy.kesug.com';

const LANGS = ['kk', 'ru', 'en'];
const OUT = 'public';

const content = Object.fromEntries(
  LANGS.map((l) => [l, JSON.parse(readFileSync(`src/content/${l}.json`, 'utf8'))])
);

// Every language must have exactly the same keys, so no text is left untranslated.
checkSameShape(content);

const geo = JSON.parse(readFileSync('src/data/KAZ.geo.json', 'utf8'));
const map = buildMap(geo);

for (const lang of LANGS) {
  mkdirSync(`${OUT}/${lang}`, { recursive: true });
  const html = renderPage({ t: content[lang], lang, langs: LANGS, all: content, map, siteUrl: SITE_URL });
  writeFileSync(`${OUT}/${lang}/index.html`, html);
}
writeFileSync(`${OUT}/index.html`, renderRoot({ langs: LANGS, all: content, siteUrl: SITE_URL }));
writeFileSync(`${OUT}/404.html`, renderNotFound({ langs: LANGS, all: content }));

console.log(`Built ${LANGS.length} language pages, index.html and 404.html into ${OUT}/`);

function checkSameShape(all) {
  const shape = (v) =>
    Array.isArray(v)
      ? v.map(shape)
      : v && typeof v === 'object'
        ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])]))
        : typeof v;
  const [first, ...rest] = LANGS;
  const ref = JSON.stringify(shape(all[first]));
  for (const l of rest) {
    if (JSON.stringify(shape(all[l])) !== ref) {
      throw new Error(`src/content/${l}.json does not have the same structure as ${first}.json`);
    }
  }
  for (const l of LANGS) {
    const empty = [];
    const walk = (v, p) => {
      if (typeof v === 'string' && !v.trim()) empty.push(p);
      else if (v && typeof v === 'object') for (const k in v) walk(v[k], `${p}.${k}`);
    };
    walk(all[l], l);
    if (empty.length) throw new Error(`Empty text in: ${empty.join(', ')}`);
  }
}
