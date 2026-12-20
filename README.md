# Monogrid Instagram Studio

The creative and marketing headquarters for our Amazon retreat's Instagram: the website, brand identity, media library, content strategy, design templates, production, calendar, and a private Creative Studio app that connects them.

Everything follows **the Atelier**, the Cinematic Luxury Renaissance style of the website: deep navy, gilt gold and ivory, Cormorant Garamond and Cinzel, the Gallery and the Sky Room. See `STYLE.md`.

## Quick start

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:5173 for the Studio. Open `index.html` in a browser for the website, or run `npm run build` then `npm run site` to see both together (website at `/`, Studio at `/studio/`). On first run the Studio loads the January 2027 launch plan, the idea bank and the campaigns. Everything you create is saved in your browser.

## Structure

```
index.html              the Atelier website (the master design; its :root holds the tokens)
STYLE.md                the style guide for the website and Instagram
assets/                 the website's images

01-brand-identity/      brand.json, logos, fonts, colour palette, visual guidelines, website references
02-media-library/       original photography, footage and audio by subject + manifest.json
03-content-strategy/    7 pillars, 8 series, idea library, audience, marketing strategy, captions, hashtags, CTAs
04-content-production/  work in progress by format; finished-exports/ for approved files
05-design-templates/    post, carousel, story, reel, promotional and educational templates; typography system
06-content-calendar/    weekly and monthly plans, schedule, campaign calendar, published log, performance
07-creative-studio/     the private web app (six modules)
08-documentation/       overview, brand, production, social media, technical, workflows
```

## The website

The Atelier website is the front door. Open the golden door and the Sky Room's five frames show the work: **Reels** (nine production plans), **Stills** (feed posts), **Carousels**, **Stories**, and **the Headquarters** (the eight folders, the seven pillars, the eight series and the launch calendar). Every design links straight into the Creative Studio at `/studio/`.

## The Creative Studio

| Module | Route | What it does |
|---|---|---|
| Dashboard | `#/` | This week, needs attention, pipeline, pillar mix |
| Post Designer | `#/post` | 4:5 / 1:1 canvas editor with brand templates and PNG export |
| Carousel Creator | `#/carousel` | Multi-slide editor, numbering, ready-made sets, slide or ZIP export |
| Reel Production | `#/reels` | Reel planning: script, storyboard, shot list, assets, edit notes (no video rendering) |
| Story Designer | `#/story` | 9:16 editor with safe zones and interactive templates |
| Planner | `#/planner` | Month, week, pipeline, list, ideas, campaigns; CSV/JSON export |
| Library | `#/library` | All brand assets, media, templates and finished content |

## Commands

| Command | |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the build |
| `npm test` | Unit and content-integrity tests |
| `npm run test:e2e` | End-to-end tests (Playwright, Chromium) |
| `npm run previews` | Re-render the template previews the website shows (after changing a template) |
| `npm run site` | Serve the built site: website at `/`, Studio at `/studio/` |
| `npm run media:manifest` | Register new files in `02-media-library/manifest.json` |

## Before you publish anything
Read `08-documentation/social-media-guidelines/`. In short: no health or healing claims, signed consent for every identifiable person, no recording of ceremonies or icaros, Shipibo art credited to its makers, testimonials verbatim.

## Placeholders
The brand name, handle, website and monogram in `01-brand-identity/brand.json` are placeholders, and the media library is empty until real photography arrives. See `08-documentation/project-overview/`.
