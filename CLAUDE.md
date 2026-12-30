# CLAUDE.md

Guidance for Claude (and other agents) working in this repository.

## What this is
Creative and marketing HQ for an Amazon plant-dieta retreat's Instagram. Data and guidelines live in numbered folders; `07-creative-studio/` is a private Vite + vanilla JS app that reads them. See `08-documentation/project-overview/README.md`.

## Design: the Atelier (read first)
The website at the repository root (`index.html`, `STYLE.md`, `assets/`) is the master design: Cinematic Luxury Renaissance. Deep navy, gilt gold (always a gradient, `$gilt`), ivory; Cormorant Garamond light with an italic Antique Gold second line; Cinzel capitals for labels; the Gallery and the Sky Room; one warm light source; shadows to navy. Everything in this repository (templates, Studio UI, docs) must follow `STYLE.md`. Never introduce a new palette or typeface; never move or archive the website.

## Sources of truth
- Colours and type: the website's `:root` tokens, mirrored in `01-brand-identity/brand.json` (each colour names its CSS variable; `tests/unit/brand.test.js` checks they match). Identity, formats, safe zones, voice: `brand.json`. Never hard-code a colour or brand name elsewhere; use `$tokens` in templates and `shared/brand.js` in code.
- Pillars, series, ideas, CTAs, hashtags, captions, campaigns: `03-content-strategy/**/*.json`.
- Owner instructions still to apply (handle @sacredvine_, the planned 03 structure, calendar fields): `08-documentation/content-production-guide/owner-instructions.md`. Read it first.
- Templates and reel plans: `05-design-templates/` (registry in `index.js`).
- Seed plans: `06-content-calendar/monthly-plans/*.json`.
- Media metadata: `02-media-library/manifest.json` (originals only; never commit RAW or exports into `02-media-library/`).

## Commands
- `npm run dev` (Studio) / `npm run build` (website at `dist/`, Studio at `dist/studio/`) / `npm run site` / `npm test` / `npm run test:e2e`
- After changing any template, run `npm run previews`: it re-renders `05-design-templates/previews/`, which the website's rooms show (a test fails if a preview is missing).
- Run `npm test` after changing any JSON in 03, 05 or 06: content-integrity tests check ids, references and template validity.
- If a stale `vite preview` holds port 4173, end-to-end tests may run against an old build.

## Conventions
- Lowercase, hyphenated folder and file names. Media: `YYYY-MM-DD_subject_detail_v01.ext`.
- Vanilla ES modules, the `h()` helper in `shared/ui.js`, no UI framework. Modules export `mount(root, params)`.
- British English in copy ("colour", "organise").
- No secrets anywhere; `VITE_*` variables are public.

## Agent skills
`.claude/skills/` holds third-party skills (find-skills, the `ig-*` Instagram pack, Remotion); see its README. The Instagram skills read `.claude/instagram/voice.md`; keep it in step with `brand.json`. The content rules below override any skill's advice.

## Content rules (non-negotiable)
- No medical, healing or therapeutic claims about plants or the dieta.
- Never invent testimonials, quotes, team members, numbers or reviews. Leave placeholders clearly marked.
- Never record or reproduce icaros (sound); no imitation of Shipibo kené patterns; credit artists by name. Ceremony photos and films the owner has supplied are approved for posting (owner, 2026-12-20): show them with respect, never with claims.
- Respect consent fields; people-category media defaults to "release pending". The owner confirmed consent for everyone in the Sacred Vine media and wants every file used: do not mark them "do not publish".
- The owner's uploads live in `photos-and-videos/`; the website's own media in `02-media-library/`. Both are described in `02-media-library/manifest.json`.
- Atmosphere backgrounds are illustrations; never present them as photographs of the retreat.
