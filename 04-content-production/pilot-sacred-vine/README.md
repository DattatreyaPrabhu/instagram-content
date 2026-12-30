# Pilot: Sacred Vine on Instagram

Three samples to approve the look before the full production. They follow the Sacred Vine website's own design (colours, Bodoni Moda and Jost, golden-hour grade, Cosmic and Golden Amazon identities) and use its photos, footage and words.

| File | Format | Identity |
|---|---|---|
| `exports/01-cosmic-introduction.jpg` | Feed post, 1080×1350 | Cosmic |
| `exports/02-journey-carousel-01…08.jpg` | Carousel, 8 slides, 1080×1350 | Golden Amazon |
| `exports/03-amazon-journey-reel.mp4` | Reel, 1080×1920, 24 s, silent | Golden Amazon |
| `exports/04-plant-wisdom-bobinsana-01…06.jpg` | Carousel, 6 slides | Golden Amazon, botanical plate |
| `exports/05-inspiration-slow.jpg` | Feed post | Golden Amazon |
| `exports/06-reel-a-day-on-the-river.mp4` | Reel, 1080×1920, 28.5 s, natural sound. GSAP overlay rendered frame by frame (`make-reel-river.mjs`) | Golden Amazon · sample set 02 |
| `exports/07-carousel-what-is-a-dieta-01…07.jpg` | Carousel, 7 slides, 1080×1350 | Golden Amazon · sample set 02 |
| `exports/08-stories-the-way-in-01…05.jpg` | Stories, 5 frames, 1080×1920 | Golden Amazon · sample set 02 |

| `exports/09-ivory-editorial-01…03.jpg` | Feed posts, 1080×1350: the website's ivory page layouts (landscape plate, tall plate beside text, triptych) | Ivory editorial · sample set 03 |

**Owner decisions (2026-12-20):** photographs shade to ivory (the website's white pages), not forest green: add `class="light"` to the page (see `sv-instagram.css`). About half the feed uses the ivory editorial layouts in `09-ivory-editorial.html`, for variety. Sample sets 02 and 03 are approved as the standard.

Sample set 02 captions, with every caption-workspace field: `captions-samples-02.md`. Rebuild the reel: `node 04-content-production/pilot-sacred-vine/make-reel-river.mjs`.

Draft captions and alt text: `captions.md`.

**Round 2 (new direction):** words written from the brief, not copied from the website; colours and type still come only from the website's palette. Bobinsana facts are drafts for the maestro to check. The bobinsana drawing is an illustration (`botanical.js`).

- Words are the owner's own, from the website (`src/data/chapters.ts`, the home page intro). The closing line uses the "enquire" call to action from `03-content-strategy/calls-to-action/ctas.json`.
- Photos and footage are copied from the website's `public/media/`. The journey footage is phone video at 720×1280, so it is softer than a professional shoot would be.
- The reel has no sound. Add licensed music or a real ambient recording when posting.
- The galaxy in the Cosmic post is the website's intro illustration, not a photograph.

## Rebuild
```bash
node 04-content-production/pilot-sacred-vine/render.mjs
python3 04-content-production/pilot-sacred-vine/make-reel.py
```
The reel script reads footage from a Sacred Vine checkout (`SACRED_VINE_MEDIA`, default `/home/user/dattatreyaprabhu/sacred-vine/public/media`).

## Owner feedback and standing rules (2026-12-20)
- **Never a plain, flat 2D background.** Every frame is built on a real photograph or film, with depth: light, atmosphere, texture. Plain forest-green or ivory fields with a drawing on them were rejected (Bobinsana slides 1, 2, 4 and 6).
- **All words in English.** No Latin or scientific names on the images (for example, not "Calliandra angustifolia" or "Fabaceae").
- **Approved:** Bobinsana slide 5 ("Three principles") and the Inspiration post ("The river does not hurry"). Slide 3 (the riverbank) is only "okay".
- **Words:** written from the owner's brief in a calm editorial voice, precise and concise. Not copied from the website.
- **Colours and type:** only the Sacred Vine website's palette and fonts.
- More photos are coming from the owner; redo the rejected slides with them.

Owner decisions (2026-12-30): all three looks are approved and mixed for variety (green shading, ivory shading, ivory editorial layouts). Flat green backgrounds with an illustrated leaf or plant drawing are never made. Image and video production moves to Antigravity; the full topic list is in `08-documentation/content-production-guide/content-topics.md`.
