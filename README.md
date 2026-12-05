# Bekarys Perdebaev — personal website

Personal site in Kazakh, Russian and English. Built for TSIS #01 (Software Engineering, KBTU).

## Project structure

```
build.mjs              builds public/ from src/ (checks that all languages have the same keys)
deploy.sh              uploads public/ to InfinityFree over FTP
tests/site.test.mjs    18 automated checks of the built site (node:test, no dependencies)
src/
  content/             all visible text: kk.json, ru.json, en.json
  render.mjs           HTML markup of every page
  map.mjs              dot map of Kazakhstan (Education section)
  data/KAZ.geo.json    country outline used by map.mjs
  icons/               brand icons (Simple Icons), inlined into the pages
public/                the finished site, uploaded to hosting as is
  index.html           (generated) sends visitors to their language (saved choice, then browser language)
  kk/ ru/ en/          (generated) one page per language; edit src/, not these files
  404.html             (generated) error page
  .htaccess            HTTPS redirect, security headers, caching
  assets/
    css/               style.css (design, light/dark themes), fonts.css
    js/                theme-init.js, main.js, lang-redirect.js
    fonts/             self-hosted woff2 fonts
    media/             project video and its poster
    favicon.svg
```

No frameworks and no npm dependencies. The build needs Node.js 18 or newer.

## Commands

```bash
node build.mjs                                   # rebuild public/ after any change
python3 -m http.server 8737 --directory public   # preview at http://localhost:8737
node --test tests/site.test.mjs                  # run the automated checks (build first)
```

## Deploy (InfinityFree)

Live site: https://beksh-velikiy.kesug.com

```bash
node build.mjs
./deploy.sh <ftp-username>    # uploads public/ (with .htaccess) to htdocs/ over FTP; asks for the password
```

`SITE_URL` in `build.mjs` holds the HTTPS address, so canonical and hreflang links are absolute.
SSL for the free subdomain is issued by InfinityFree automatically.

## Credits

- Icons: [Simple Icons](https://simpleicons.org) (CC0 1.0).
- Fonts: Unbounded, Onest, JetBrains Mono (SIL Open Font License), self-hosted.
- Project video (`public/assets/media/`): made by the author with [GitDiagram](https://gitdiagram.com) from the cloud-safe-vault repository.
- Map outline: Natural Earth (public domain), via [world.geo.json](https://github.com/johan/world.geo.json).
