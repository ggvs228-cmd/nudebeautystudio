# Nude Beauty Studio — codemap

Static site for a beauty salon in Barcelona, live at https://nudebeautybcn.com (ES at `/`, CA at `/ca/`, EN at `/en/`).
No framework, no dependencies. Cloudflare Workers static assets deploys `main` on every push (takes 2–15 min).

## Where to change what

| Task | File |
|---|---|
| Services, prices, categories, combos | `js/content.js` → `MENU` (category: `id, n, h, intro, items`) |
| Running offers (one card, one row each, shared countdown) | `js/content.js` → `PROMO` (`ends`, `badge`, `kicker`, `title`, `desc`, `items[]` with `id, cat, p, was, n, d`); they hide themselves after `ends`, rebuild to remove them from the HTML |
| Any UI text, WhatsApp messages, rating text | `js/content.js` → `T.es / T.ca / T.en` (keys used as `data-i18n="key"` or `{{t:key}}`) |
| FAQ (also FAQPage JSON-LD) | `js/content.js` → `FAQ` (`a: null` = not published) |
| Page titles / meta descriptions | `js/content.js` → `SEO` |
| Opening hours | `js/content.js` → `HOURS` (minutes) **and** `openingHoursSpecification` in `tools/build.js` |
| Photos, alt texts, gallery order | `js/content.js` → `PHOTOS`, `GALLERY`; files in `img/` (webp) |
| Page structure / sections / buttons | `src/index.html` (template) |
| `<head>` tags, JSON-LD, OG/Twitter, menu HTML, promo card | `tools/build.js` (`salon()`, `head()`, `parts`) |
| Browser behaviour (dock, selection → WhatsApp text, open/closed, chips, lightbox, countdown) | `js/site.js` |
| Click tracking (`data-track` → gtag event) | `js/track.js` |
| Styles | `css/styles.css` |
| Legal pages / 404 (hand-written, 3 languages in `data-l` blocks) | `aviso-legal.html`, `privacidad.html`, `404.html`, `js/pages.js` |
| Security headers / CSP, caching | `_headers` (CSP is `'self'` only: no inline scripts, no third-party JS) |
| Files not deployed | `.assetsignore` |

## Item fields (`MENU[].items[]`)
`id` (unique, used by the dock), `p` price, `from: true` → "desde", `ask: true` → price on request,
`pack` → second price shown as a 1/4-sessions switch (custom labels via `o1`/`o4`), `d` short description,
`n` names per language. Decimals are fine (`24.9` → "24,90 €").

## Workflow
1. Edit `js/content.js` / `src/index.html` / `tools/build.js`.
2. `node tools/build.js` → regenerates `index.html`, `ca/index.html`, `en/index.html`, `sitemap.xml`. Never edit those by hand.
3. Preview: `.claude/launch.json` "nude-site" (python http.server, port 5173).
4. Commit, push to `main`; verify on the live domain (`curl -s "https://nudebeautybcn.com/?x=$RANDOM"`), `gh api .../check-runs` shows the Cloudflare build.

## Conventions
- Every change goes into ES, CA and EN.
- WhatsApp number 34675161314; Booksy link in `src/index.html`; prices in the menu match the owner's booking app.
- Address string everywhere: "Carrer de la Diputació, 238, 5º 6ª, 08007 Barcelona".
- Shell edits of `content.js` with apostrophes break easily: prefer the Edit tool or a node script file.
