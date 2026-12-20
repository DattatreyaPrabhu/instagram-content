# CLAUDE.md

Guidance for Claude (and other agents) working in this repository.

## What this is
Creative and marketing HQ for an Amazon plant-dieta retreat's Instagram. Data and guidelines live in numbered folders; `07-creative-studio/` is a private Vite + vanilla JS app that reads them. See `08-documentation/project-overview/README.md`.

## Sources of truth
- Identity, colours, type, formats, safe zones, voice: `01-brand-identity/brand.json`. Never hard-code a colour or brand name elsewhere; use `$tokens` in templates and `shared/brand.js` in code.
- Pillars, series, ideas, CTAs, hashtags, captions, campaigns: `03-content-strategy/**/*.json`.
- Templates and reel plans: `05-design-templates/` (registry in `index.js`).
- Seed plans: `06-content-calendar/monthly-plans/*.json`.
- Media metadata: `02-media-library/manifest.json` (originals only; never commit RAW or exports into `02-media-library/`).

## Commands
- `npm run dev` / `npm run build` / `npm test` / `npm run test:e2e`
- Run `npm test` after changing any JSON in 03, 05 or 06: content-integrity tests check ids, references and template validity.
- If a stale `vite preview` holds port 4173, end-to-end tests may run against an old build.

## Conventions
- Lowercase, hyphenated folder and file names. Media: `YYYY-MM-DD_subject_detail_v01.ext`.
- Vanilla ES modules, the `h()` helper in `shared/ui.js`, no UI framework. Modules export `mount(root, params)`.
- British English in copy ("colour", "organise").
- No secrets anywhere; `VITE_*` variables are public.

## Content rules (non-negotiable)
- No medical, healing or therapeutic claims about plants or the dieta.
- Never invent testimonials, quotes, team members, numbers or reviews. Leave placeholders clearly marked.
- No recording or reproduction of ceremonies or icaros; no imitation of Shipibo kené patterns; credit artists by name.
- Respect consent fields; people-category media defaults to "release pending".
- Atmosphere backgrounds are illustrations; never present them as photographs of the retreat.
