# Instructions for AI coding agents

## Scope
A static personal website in three languages (kk, ru, en), hosted on InfinityFree (Apache, no Node on the server).

## Commands
- Build: `node build.mjs` (writes `public/`; fails if a language file is missing a key or has empty text).
- Test: `node --test tests/site.test.mjs` (run `node build.mjs` first; add a test when you add a rule).
- Preview: `python3 -m http.server 8737 --directory public`, then open http://localhost:8737.

## Conventions
- All visible text lives in `src/content/<lang>.json`. Never hard-code text in markup.
  Add a key to all three files at once; the build checks that their structure matches.
- Markup lives in `src/render.mjs`; styles in `public/assets/css/style.css`; behaviour in `public/assets/js/main.js`.
- No inline `<script>` or `style=""`: the Content Security Policy in `.htaccess` only allows files from this site.
- No third-party requests: fonts and icons are local files.
- Colours only through the CSS variables at the top of `style.css`; both light and dark themes must keep text contrast at 4.5:1 or more.
- Every animation stops under `prefers-reduced-motion` and runs a limited number of times.
- Do not publish private data: no phone number, address, grades, documents or student ID on the pages.

## Acceptance criteria
- Each page opens over HTTPS with no broken links or missing assets.
- The language switcher is on every page; the page always opens at the top (also after switching language or reloading).
- No horizontal scroll from 320px to 1440px wide; the menu works on phones.
- `lang` attribute, title and description are correct for each language.
