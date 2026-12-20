# Technical documentation

## Stack
- **Vite 6** dev server and build; vanilla ES modules, no UI framework. Node 20+.
- **Canvas 2D** renderer for every design (preview, thumbnails and PNG export use the same code).
- **IndexedDB** for everything people make in the browser (uploads, projects, calendar, campaigns, reel plans).
- **fflate** for carousel ZIP export; **@fontsource** for self-hosted Cormorant Garamond and Cinzel (the website's families).
- **Vitest** (unit and content-integrity tests), **Playwright** (end-to-end tests against the production build).

## How the folders connect
```
index.html + STYLE.md (the website) ───────┐ the master design
01-brand-identity/brand.json ─────────────┤ the website's tokens, formats, voice
03-content-strategy/*.json ───────────────┤ pillars, series, ideas, CTAs, hashtags, captions, campaigns
05-design-templates/**/index.js ──────────┤ templates + reel production plans
06-content-calendar/**/*.json ────────────┤ seed plans (loaded on first run)
02-media-library/** + manifest.json ──────┤ repository media (import.meta.glob at build time)
                                           ▼
                        07-creative-studio (Vite root)
```
Vite aliases (in `vite.config.js`): `@brand`, `@media`, `@strategy`, `@templates`, `@calendar`.

## Studio architecture (`07-creative-studio/`)
| File | Responsibility |
|---|---|
| `main.js` | Shell, navigation, hash router (`#/post?project=…`), first-run seeding, registers templates as library assets |
| `shared/brand.js` | Brand tokens, `$token` colour resolution, `{handle}` text tokens |
| `shared/render.js` | `prepare(doc)` loads fonts and media; `draw(ctx, doc)` renders; `exportPNG`, `thumbnail`, `emptySlots` |
| `shared/atmosphere.js` | Atelier backgrounds (Sky Room, Gallery, Sunburst, Velvet, Nocturne, Marble, Sienna, canopy at golden hour), deterministic, cached per size |
| `shared/text-layout.js` | Word wrap and tracking-aware measurement (unit-tested) |
| `shared/editor.js` | Design editor: selection, move/resize/crop-pan, snapping, undo/redo, Add/Templates/Layers panels, properties |
| `shared/project-controller.js` | Project lifecycle: autosave, open, duplicate, project files, export dialog (library + calendar link), template gallery |
| `shared/designer-page.js` | Single-frame designer page (used by Post and Story designers) |
| `shared/assets.js` | The central asset collection: repo media + uploads + exports + fonts + colours + templates |
| `shared/asset-picker.js` | The picker every module uses |
| `shared/store.js` | IndexedDB wrapper with change events |
| `shared/calendar-utils.js` | Date grids, pillar mix, rates, CSV (unit-tested) |

## Data model
**Design document** (posts, stories, each carousel slide):
```js
{ format: 'post'|'square'|'story'|'carousel', width, height, name,
  background: { kind: 'solid', color } | { kind: 'gradient', from, to, angle }
            | { kind: 'atmosphere', preset, seed } | { kind: 'image', assetId, zoom, ox, oy },
  layers: [ /* drawn in order */ ] }
```
Layer types: `image`, `video` (still frame exported), `text`, `shape`, `gradient` (shade), `line`, `border`, `logo` (monogram / wordmark / lockup / file), `ornament`. Common fields: `id, type, name, x, y, w, h, opacity, hidden, locked`. Colours are `$tokens` or hex; `$gilt` paints the website's gilt gradient. A `border` with `style: 'gilt'` is the ornate gilt frame. Light text gets a navy glow unless `glow: false`. Text supports `{name} {handle} {website} {bookingUrl} {location}` and, in carousels, `{n} {total}`.

**IndexedDB stores** (database `monogrid-studio`):
| Store | Records |
|---|---|
| `assets` | uploads `{ id: 'up_…', kind, category, blob, name, description, tags, credit, consent, … }`, exports `ex_…`, and metadata overrides for repo files (`source: 'repo-meta'`) |
| `projects` | `{ id, module: 'post'|'story'|'carousel'|'<module>-template', name, data, thumb, calendarItem, … }` |
| `calendar` | `{ id, title, date, time, pillar, series, format, campaign, description, caption, hashtags, cta, media[], mediaNotes, stage, publishing, links[], performance{}, ideaId }` |
| `campaigns` | as in `campaigns.json` |
| `reels` | `{ id, title, status, concept, audience, look, length, scenes[{ n, dur, shot, camera, movement, transition, overlay, vo, sound, category, assetIds[], notes, done }], captions, music, edit, cta, hashtagSet, calendarItem, coverProjectId }` |
| `meta` | flags such as `seeded` |

Asset ids: `repo:<path>`, `up_…`, `ex_…`, `font:…`, `colour:…`, `tpl:…`.

## Commands
| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Studio at http://localhost:5173 (hot reload) |
| `npm run build` | Website at `dist/`, Studio at `dist/studio/` |
| `npm run preview` | Serve the build at http://localhost:4173 |
| `npm test` | Unit + content-integrity tests |
| `npm run test:e2e` | Build, serve and run Playwright tests (Chromium) |
| `npm run media:manifest` | Update `02-media-library/manifest.json` |

## Environment variables
See `.env.example`. Nothing secret is needed to run the Studio. Variables prefixed `VITE_` are compiled into the browser bundle: never put a token in one.

## The website's rooms
The Sky Room in `index.html` shows the studio's work. Its frames open five rooms (Reels, Stills, Carousels, Stories, Headquarters), deep-linkable as `/#room-reels`, `/#room-stills`, `/#room-carou`, `/#room-story`, `/#room-arch`. They read:
- `05-design-templates/previews/`: a JPEG of every template, carousel set and reel plan, plus `index.json`. It is generated by `npm run previews` (`scripts/render-previews.mjs`), which draws each template with the Studio's own renderer in headless Chromium. The previews are committed, so Netlify needs no browser. Re-run the script after changing a template; `tests/content/strategy.test.js` fails if one is missing.
- `03-content-strategy/content-pillars/{pillars,series}.json` and `06-content-calendar/monthly-plans/`.

`scripts/build-site.mjs` copies these into `dist/` at the same paths. Every design links into the Studio with `studio/#/post?template=…`, `#/story?template=…`, `#/carousel?template=…` or `#/reels?template=…` (which starts a new plan from that production plan).

## Deployment
`npm run build` builds the Studio into `dist/studio/`, then `scripts/build-site.mjs` copies the Atelier website (`index.html`, `assets/` at the repository root) into `dist/`. Netlify publishes `dist/`: the website at `/`, the Studio at `/studio/` (with `noindex` headers). The Studio is a private tool: protect `/studio/` (Netlify password protection or team-only access) or run it locally. Work is stored per browser, so a deployed copy is a convenience, not a shared database. `npm run site` previews the combined result locally at http://localhost:4174.

## Extending
- **New template:** add it to the right `05-design-templates/*/index.js`; it appears in the Studio; `npm test` validates it.
- **New layer type:** add a builder in `shared-layers.js`, a draw function in `render.js` (`LAYER`), properties in `editor.js` (`PROPS`).
- **New module:** create `07-creative-studio/<module>/<module>.js` exporting `mount(root, params)` (optionally returning a cleanup function) and add it to `ROUTES` in `main.js`.
- **Real publishing (future):** the Instagram Graph API needs a server-side token. Add a small serverless function (Netlify Functions) that holds the token from environment variables; never call the API with a token from the browser.

## Limits
- No video rendering or editing: the Reel Production Studio plans; editing happens in an NLE.
- Data lives in the browser until exported. Clearing site data deletes it: export calendars and download project files regularly.
- Canvas `filter` (photo tones) is not supported in Safari; photographs render untoned there.
