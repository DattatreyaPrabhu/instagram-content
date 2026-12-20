# Pilot: Sacred Vine on Instagram

Three samples to approve the look before the full production. They follow the Sacred Vine website's own design (colours, Bodoni Moda and Jost, golden-hour grade, Cosmic and Golden Amazon identities) and use its photos, footage and words.

| File | Format | Identity |
|---|---|---|
| `exports/01-cosmic-introduction.jpg` | Feed post, 1080×1350 | Cosmic |
| `exports/02-journey-carousel-01…08.jpg` | Carousel, 8 slides, 1080×1350 | Golden Amazon |
| `exports/03-amazon-journey-reel.mp4` | Reel, 1080×1920, 24 s, silent | Golden Amazon |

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
