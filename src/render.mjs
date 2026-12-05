// HTML markup for every page. All visible text comes from src/content/<lang>.json (the `t` object).
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Cache busting: each CSS/JS link gets ?v=<hash of the file>, so browsers pick up a new version
// right after an upload even though .htaccess lets them cache these files for 7 days.
const v = (file) => createHash('sha1').update(readFileSync(`public/assets/${file}`)).digest('hex').slice(0, 8);
const asset = (base, file) => `${base}assets/${file}?v=${v(file)}`;

const LINKS = {
  telegram: 'https://t.me/keyara1',
  project: 'https://github.com/keyaraaa/cloud-safe-vault',
  volunteerClub: 'https://www.instagram.com/zhyly_zhurek_kbtu/',
};

// Names of technologies are the same in every language, so they live here, not in content.
// [simple-icons slug or null, label, brand colour or 'currentColor']
const LANGUAGES = [
  ['python', 'Python', '#3776AB'],
  ['cplusplus', 'C++', '#00599C'],
  [null, 'Java'],
  ['javascript', 'JavaScript', '#E9C400'],
  ['nodedotjs', 'Node.js', '#5FA04E'],
  [null, 'SQL'],
  ['html5', 'HTML', '#E34F26'],
  ['css3', 'CSS', '#1572B6'],
];
const TOOLS = [
  ['docker', 'Docker', '#2496ED'],
  ['postgresql', 'PostgreSQL', '#4169E1'],
  ['git', 'Git', '#F05032'],
  ['github', 'GitHub', 'currentColor'],
  ['jupyter', 'Jupyter', '#F37626'],
  ['linux', 'Linux', 'currentColor'],
  ['gnubash', 'Bash / zsh', '#4EAA25'],
  ['cisco', 'Cisco Packet Tracer', '#1BA0D7'],
];
const PROJECT_STACK = [
  ['python', 'Python', '#3776AB'],
  ['flask', 'Flask', 'currentColor'],
  ['postgresql', 'PostgreSQL', '#4169E1'],
  ['docker', 'Docker', '#2496ED'],
  ['githubactions', 'GitHub Actions', '#2088FF'],
  ['kubernetes', 'Kubernetes', '#326CE5'],
  ['prometheus', 'Prometheus', '#E6522C'],
];
// SHA-1("password") — a well-known example hash used in the leak-check diagram.
const DIAGRAM_VALUES = ['5BAA61E4C9B93F3F…', '5BAA6', 'GET /range/5BAA6', '1E4C9B93F3F0… ✓'];

const SECTIONS = ['education', 'courses', 'skills', 'achievements', 'life', 'plans', 'contact'];
const num = (id) => SECTIONS.indexOf(id) + 1;

// ---------- helpers ----------
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const iconCache = new Map();
function icon(slug, colour = 'currentColor', cls = 'icon') {
  if (!iconCache.has(slug)) {
    const svg = readFileSync(`src/icons/${slug}.svg`, 'utf8');
    const d = svg.match(/<path d="([^"]+)"/)[1];
    iconCache.set(slug, d);
  }
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="${colour}" d="${iconCache.get(slug)}"/></svg>`;
}

const ARROW = '<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8h9M8.5 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const EXTERNAL = '<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5 11l6-6M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const ext = (href, inner, cls = '') =>
  `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${inner}</a>`;

const initials = (t) => t.hero.first[0] + t.hero.last[0];

function chips(list, small = false) {
  return `<ul class="chips${small ? ' chips--small' : ''}">${list
    .map(([slug, label, colour]) => `<li class="chip">${slug ? icon(slug, colour) : '<span class="chip__dot" aria-hidden="true"></span>'}<span>${esc(label)}</span></li>`)
    .join('')}</ul>`;
}

// ---------- shared head ----------
function head({ t, lang, langs, all, siteUrl, path, base }) {
  const abs = (p) => (siteUrl ? siteUrl.replace(/\/$/, '') + p : null);
  const alternates = langs
    .map((l) => {
      const href = abs(`/${l}/`) ?? `${base}${l}/`;
      return `<link rel="alternate" hreflang="${l}" href="${href}">`;
    })
    .join('\n  ');
  const xDefault = `<link rel="alternate" hreflang="x-default" href="${abs('/') ?? base}">`;
  const canonical = siteUrl ? `<link rel="canonical" href="${abs(path)}">\n  <meta property="og:url" content="${abs(path)}">` : '';
  const otherLocales = langs
    .filter((l) => l !== lang)
    .map((l) => `<meta property="og:locale:alternate" content="${all[l].meta.locale}">`)
    .join('\n  ');
  // Kazakh letters (Қ, ә, ғ, ң, ө, ү, һ) live in the cyrillic-ext subset.
  const fontSubsets = lang === 'en' ? ['latin'] : lang === 'kk' ? ['cyrillic', 'cyrillic-ext'] : ['cyrillic'];
  const preloads = fontSubsets
    .flatMap((s) => ['unbounded', 'onest'].map((f) => `<link rel="preload" href="${base}assets/fonts/${f}-${s}.woff2" as="font" type="font/woff2" crossorigin>`))
    .join('\n  ');
  return `<meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(t.meta.title)}</title>
  <meta name="description" content="${esc(t.meta.description)}">
  <meta name="author" content="${esc(t.footer.name)}">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#f4f2ec" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0f1110" media="(prefers-color-scheme: dark)">
  <meta property="og:type" content="profile">
  <meta property="og:title" content="${esc(t.meta.title)}">
  <meta property="og:description" content="${esc(t.meta.description)}">
  <meta property="og:locale" content="${t.meta.locale}">
  ${otherLocales}
  ${canonical}
  ${alternates}
  ${xDefault}
  <link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
  ${preloads}
  <link rel="stylesheet" href="${asset(base, 'css/fonts.css')}">
  <link rel="stylesheet" href="${asset(base, 'css/style.css')}">
  <script src="${asset(base, 'js/theme-init.js')}"></script>
  <script src="${asset(base, 'js/main.js')}" defer></script>`;
}

function langSwitch({ lang, langs, all, base, cls = 'langs' }) {
  return `<ul class="${cls}">${langs
    .map((l) => {
      const cur = l === lang ? ' aria-current="page"' : '';
      return `<li><a href="${base}${l}/index.html" hreflang="${l}" lang="${l}" data-lang="${l}" title="${esc(all[l].native)}"${cur}>${esc(all[l].short)}</a></li>`;
    })
    .join('')}</ul>`;
}

const THEME_ICON = `<svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  <circle class="theme-icon__sun" cx="12" cy="12" r="4.2" fill="currentColor"/>
  <g class="theme-icon__rays" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g>
  <path class="theme-icon__moon" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor"/>
</svg>`;

// ---------- page sections ----------
function header({ t, lang, langs, all, base }) {
  const navLinks = SECTIONS.map((id) => `<li><a href="#${id}">${esc(t.ui.nav[id])}</a></li>`).join('');
  return `<header class="site-header">
  <div class="wrap site-header__row">
    <a class="brand" href="#top" aria-label="${esc(t.ui.home)}"><span class="brand__mark" aria-hidden="true">${esc(initials(t))}</span><span class="brand__name">${esc(t.hero.first)} ${esc(t.hero.last)}</span></a>
    <nav class="site-nav" aria-label="${esc(t.ui.menu)}"><ul>${navLinks}</ul></nav>
    <div class="site-header__tools">
      <nav aria-label="${esc(t.ui.language)}">${langSwitch({ lang, langs, all, base })}</nav>
      <button class="icon-btn theme-toggle" type="button" aria-label="${esc(t.ui.theme)}" title="${esc(t.ui.theme)}">${THEME_ICON}</button>
      <button class="icon-btn menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" data-open="${esc(t.ui.menu)}" data-close="${esc(t.ui.closeMenu)}" aria-label="${esc(t.ui.menu)}"><span class="menu-toggle__bars" aria-hidden="true"></span></button>
    </div>
  </div>
</header>
<div class="mobile-menu" id="mobile-menu" hidden>
  <nav class="wrap" aria-label="${esc(t.ui.menu)}">
    <ul class="mobile-menu__links">${navLinks}</ul>
    ${langSwitch({ lang, langs, all, base, cls: 'langs langs--big' })}
  </nav>
</div>`;
}

function mapSvg({ t, map }) {
  const dots = map.dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9"/>`).join('');
  const [fx, fy] = map.from;
  const [tx, ty] = map.to;
  return `<div class="edu__map" role="img" aria-label="${esc(t.map.label)}">
  <svg viewBox="0 0 ${map.width} ${map.height}" aria-hidden="true" focusable="false">
    <g class="map__dots">${dots}</g>
    <path class="map__route" d="${map.route}" pathLength="100"/>
    <path class="map__pulse" d="${map.route}" pathLength="100"/>
    <g class="map__pin map__pin--from"><circle class="map__halo" cx="${fx}" cy="${fy}" r="9"/><circle class="map__point" cx="${fx}" cy="${fy}" r="4.2"/></g>
    <g class="map__pin map__pin--to"><circle class="map__halo" cx="${tx}" cy="${ty}" r="9"/><circle class="map__point" cx="${tx}" cy="${ty}" r="4.2"/></g>
    <g class="map__labels">
      <text x="${fx + 2}" y="${fy + 26}" class="map__name">${esc(t.map.from)}</text>
      <text x="${fx + 2}" y="${fy + 42}" class="map__note">${esc(t.map.fromNote)}</text>
      <text x="${tx + 2}" y="${ty + 26}" class="map__name" text-anchor="end">${esc(t.map.to)}</text>
      <text x="${tx + 2}" y="${ty + 42}" class="map__note" text-anchor="end">${esc(t.map.toNote)}</text>
    </g>
  </svg>
</div>`;
}

// A small line drawing of the KBTU main building (Tole bi 59): two wings and the eight-column portico.
function kbtuSvg(label) {
  const P = (d) => `<path d="${d}" pathLength="1"/>`;
  const parts = [];
  parts.push(P('M4 130H236')); // ground
  for (const x0 of [12, 170]) { // wings with windows
    parts.push(P(`M${x0} 130V62H${x0 + 58}V130`));
    parts.push(P(`M${x0 - 2} 62H${x0 + 60}`));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const x = x0 + 7 + c * 12.5, y = 72 + r * 17;
      parts.push(P(`M${x} ${y}h6v10h-6z`));
    }
  }
  parts.push(P('M64 56H176V48H64Z')); // entablature
  parts.push(P('M82 48V38H158V48')); // attic
  parts.push(P('M120 38V14')); // flagpole
  for (let i = 0; i < 8; i++) { // eight columns
    const x = 70 + i * 14.2;
    parts.push(P(`M${x} 56V122M${x + 5} 56V122`));
  }
  parts.push(P('M64 122H176M60 126H180')); // steps
  const flag = '<path class="kbtu__flag" d="M120 14h14l-3 4 3 4h-14z" pathLength="1"/>';
  return `<svg class="kbtu enter" viewBox="0 0 240 134" role="img" aria-label="${esc(label)}" focusable="false">${parts.join('')}${flag}</svg>`;
}

function hero({ t }) {
  return `<section class="hero" id="top" aria-labelledby="hero-title">
  <div class="wrap hero__wrap">
    <h1 class="hero__name enter" id="hero-title"><span>${esc(t.hero.first)}</span> <span>${esc(t.hero.last)}</span></h1>
    ${kbtuSvg(t.hero.building)}
    <div class="hero__intro enter" data-step="3">
      <p class="hero__lead">${esc(t.hero.lead)} <span lang="en">${esc(t.hero.leadTag)}</span></p>
    </div>
  </div>
</section>`;
}

function sectionShell(id, n, title, intro, body, extraClass = '', headExtra = '') {
  return `<section class="section ${extraClass}" id="${id}" aria-labelledby="${id}-title">
  <div class="wrap section__grid">
    <div class="section__head">
      <p class="section__num" aria-hidden="true">${String(n).padStart(2, '0')}</p>
      <h2 id="${id}-title">${esc(title)}</h2>
      ${intro ? `<p class="section__intro">${esc(intro)}</p>` : ''}
      ${headExtra}
    </div>
    <div class="section__body">${body}</div>
  </div>
</section>`;
}

function education(t, map) {
  const items = t.education.items
    .map(
      (i) => `<li class="timeline__item">
        <p class="timeline__period">${esc(i.period)}</p>
        <div>
          <h3>${esc(i.place)}</h3>
          <p>${esc(i.detail)}</p>
          <p class="muted">${esc(i.where)}</p>
        </div>
      </li>`
    )
    .join('');
  return sectionShell('education', num('education'), t.education.title, t.education.intro, mapSvg({ t, map }), 'section--edu', `<ol class="timeline">${items}</ol>`);
}

function achievements(t) {
  const a = t.achievements;
  const body = `<p class="olymp__big"><span class="olymp__num">${esc(a.big)}</span><span class="olymp__label">${esc(a.bigLabel)}</span></p>
    <p class="lede">${esc(a.text)}</p>`;
  return sectionShell('achievements', num('achievements'), a.title, '', body, 'section--olymp');
}

function courses(t) {
  const groups = t.courses.groups
    .map(
      (g) => `<div class="course-group">
        <h3 class="label">${esc(g.title)}</h3>
        <ul class="course-list">${g.items.map((c) => `<li><h4>${esc(c.name)}</h4><p>${esc(c.text)}</p></li>`).join('')}</ul>
      </div>`
    )
    .join('');
  return sectionShell('courses', num('courses'), t.courses.title, t.courses.intro, `<div class="course-groups">${groups}</div>`);
}

function skills(t, base) {
  const s = t.skills;
  const steps = s.diagram
    .map((label, i) => `<li class="diagram__step"><span class="diagram__label">${esc(label)}</span><code class="diagram__value">${esc(DIAGRAM_VALUES[i])}</code></li>`)
    .join('');
  const body = `<div class="skill-groups">
      <div><h3 class="label">${esc(s.langsTitle)}</h3>${chips(LANGUAGES)}</div>
      <div><h3 class="label">${esc(s.toolsTitle)}</h3>${chips(TOOLS)}</div>
    </div>
    <article class="project" id="project" aria-labelledby="project-title">
      <div class="project__text">
        <p class="label">${esc(s.projectTag)}</p>
        <h3 class="project__title" id="project-title">cloud-safe-vault</h3>
        <p>${esc(s.projectText)}</p>
        <ul class="ticks">${s.projectPoints.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
      </div>
      <div class="project__side">
        <div class="diagram" aria-label="${esc(s.diagramTitle)}" role="group">
          <p class="label">${esc(s.diagramTitle)}</p>
          <ol class="diagram__steps">${steps}</ol>
        </div>
        ${chips(PROJECT_STACK, true)}
        ${ext(LINKS.project, `${icon('github', 'currentColor')}<span>${esc(s.projectLink)}</span>${EXTERNAL}`, 'btn btn--ghost')}
      </div>
      <figure class="project__video">
        <video controls preload="none" playsinline width="1280" height="720" poster="${asset(base, 'media/cloud-safe-vault-poster.jpg')}" aria-label="${esc(s.videoTitle)}">
          <source src="${asset(base, 'media/cloud-safe-vault.mp4')}" type="video/mp4">
          <a href="${asset(base, 'media/cloud-safe-vault.mp4')}">${esc(s.videoFallback)}</a>
        </video>
      </figure>
    </article>`;
  return sectionShell('skills', num('skills'), s.title, '', body);
}

function life(t) {
  const l = t.life;
  const body = `<div class="life">
      <div class="life__col">
        <h3>${esc(l.volunteerTitle)}</h3>
        <p>${esc(l.volunteerKbtu)}</p>
        <p>${ext(LINKS.volunteerClub, `${icon('instagram', '#E4405F')}<span>${esc(l.volunteerLink)}</span>${EXTERNAL}`, 'link')}</p>
        <p>${esc(l.volunteerOut)}</p>
      </div>
      <div class="life__col">
        <h3>${esc(l.sportTitle)}</h3>
        <p>${esc(l.sport)}</p>
      </div>
    </div>`;
  return sectionShell('life', num('life'), l.title, '', body);
}

function plans(t) {
  const items = t.plans.items.map((p) => `<li><p class="plans__when">${esc(p.when)}</p><p>${esc(p.text)}</p></li>`).join('');
  return sectionShell('plans', num('plans'), t.plans.title, '', `<ol class="plans">${items}</ol>`);
}

function contact(t) {
  const c = t.contact;
  const body = `<div class="contact">
      <div>
        <p class="lede">${esc(c.text)}</p>
        <a class="contact__link" href="${LINKS.telegram}" target="_blank" rel="noopener noreferrer" aria-label="${esc(c.linkLabel)}">${icon('telegram', '#26A5E4', 'icon contact__icon')}<span>@keyara1</span>${EXTERNAL}</a>
      </div>
      <div class="contact__privacy">
        <h3>${esc(c.privacyTitle)}</h3>
        <p>${esc(c.privacy)}</p>
      </div>
    </div>`;
  return sectionShell('contact', num('contact'), c.title, '', body, 'section--contact');
}

function footer(t) {
  return `<footer class="site-footer">
  <div class="wrap site-footer__row">
    <p>© 2026 ${esc(t.footer.name)}</p>
    <p class="muted">${esc(t.footer.made)}</p>
    <p class="muted small">${esc(t.footer.credits)}</p>
    <a class="link" href="#top">${esc(t.footer.top)}</a>
  </div>
</footer>`;
}

// ---------- pages ----------
export function renderPage({ t, lang, langs, all, map, siteUrl }) {
  const base = '../';
  return `<!doctype html>
<html lang="${lang}">
<head>
  ${head({ t, lang, langs, all, siteUrl, path: `/${lang}/`, base })}
</head>
<body>
<a class="skip-link" href="#main">${esc(t.ui.skip)}</a>
${header({ t, lang, langs, all, base })}
<main id="main" tabindex="-1">
${hero({ t })}
${education(t, map)}
${courses(t)}
${skills(t, base)}
${achievements(t)}
${life(t)}
${plans(t)}
${contact(t)}
</main>
${footer(t)}
</body>
</html>
`;
}

// The root page sends visitors to their language; without JavaScript it is a plain language picker.
export function renderRoot({ langs, all, siteUrl }) {
  const en = all.en;
  const links = langs
    .map((l) => `<li><a class="btn btn--ghost" href="${l}/index.html" hreflang="${l}" lang="${l}" data-lang="${l}"><span>${esc(all[l].native)}</span>${ARROW}</a></li>`)
    .join('');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(en.footer.name)} — ${langs.map((l) => all[l].native).join(' · ')}</title>
  <meta name="description" content="${esc(en.meta.description)}">
  <meta name="color-scheme" content="light dark">
  ${langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${siteUrl ? siteUrl.replace(/\/$/, '') : ''}${siteUrl ? '/' : ''}${l}/">`).join('\n  ')}
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${asset('', 'css/fonts.css')}">
  <link rel="stylesheet" href="${asset('', 'css/style.css')}">
  <script src="${asset('', 'js/theme-init.js')}"></script>
  <script src="${asset('', 'js/lang-redirect.js')}"></script>
</head>
<body class="picker">
<main class="wrap picker__main">
  <p class="label">${langs.map((l) => esc(all[l].short)).join(' · ')}</p>
  <h1 class="picker__name" lang="kk">${esc(all.kk.hero.first)} ${esc(all.kk.hero.last)}</h1>
  <ul class="picker__list">${links}</ul>
</main>
</body>
</html>
`;
}

export function renderNotFound({ langs, all }) {
  const blocks = langs
    .map((l) => {
      const n = all[l].notFound;
      return `<div lang="${l}"><h2>${esc(n.title)}</h2><p>${esc(n.text)} <a class="link" href="/${l}/index.html" hreflang="${l}">${esc(n.link)}</a></p></div>`;
    })
    .join('');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>404 — ${esc(all.en.notFound.title)}</title>
  <meta name="robots" content="noindex">
  <meta name="color-scheme" content="light dark">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${asset('/', 'css/fonts.css')}">
  <link rel="stylesheet" href="${asset('/', 'css/style.css')}">
  <script src="${asset('/', 'js/theme-init.js')}"></script>
</head>
<body class="picker">
<main class="wrap picker__main">
  <h1 class="picker__name">404</h1>
  <div class="notfound">${blocks}</div>
</main>
</body>
</html>
`;
}
