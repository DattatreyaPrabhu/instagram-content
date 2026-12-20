# 05 · Design templates

Every reusable design, as code the Studio renders. Templates are plain JavaScript objects built from the layer helpers in `shared-layers.js` and the type styles in `typography-systems/type-styles.js`. Colours are brand tokens (`$gold`), so a palette change in `brand.json` restyles everything.

| Folder | Templates |
|---|---|
| `post-templates/` | Photographic plate, Stillness quote, Guest words (testimonial), FAQ answer, Meet the team |
| `promotional-templates/` | Join us (dates), Season announcement |
| `educational-templates/` | Plant introduction, In numbers |
| `carousel-templates/` | 9 slide layouts (3 openings, 5 content, 1 closing) and 5 complete carousel sets |
| `story-templates/` | Announcement, FAQ, Question prompt, Poll, Countdown, Booking enquiry, Meet the team, Video reference, Pause card |
| `reel-templates/` | Reel cover, and `production-plans.json`: 9 reusable reel production plans |
| `typography-systems/` | The type scale used everywhere |

To add a template: copy one in the relevant `index.js`, give it a unique `id`, run `npm test` (it checks sizes, colours, safe zones and numbering), and it appears in the Studio. People can also save their own templates from the Studio (⋯ → Save as my template); those stay in the browser.
