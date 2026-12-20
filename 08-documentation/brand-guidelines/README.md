# Brand guidelines: the Atelier

One visual language for the website and Instagram: **Cinematic Luxury Renaissance**, a sacred-art editorial look. The master reference is the website itself (`index.html` at the repository root) and its style guide (`STYLE.md`, also at the root). The same values are held in `01-brand-identity/brand.json`, which the Creative Studio reads, so every template follows these rules. A test (`tests/unit/brand.test.js`) fails if `brand.json` drifts from the website's `:root` tokens.

## Feeling
Timeless, spiritual, luxurious, artistic, cinematic. Quiet confidence, nothing loud. Let light do the talking.

## Two moods
- **The Gallery:** a dim marble museum in warm stone and gold, lit by picture lights and candles. For portraits, testimonials, announcements: anything that should feel held and intimate.
- **The Sky Room:** golden-hour heaven. Pale blue sky, cream cumulus with lavender shadows, peach and gold sunlight, ivory marble. For reflection, quotes, journeys and openings.

The Amazon sits inside these moods: the canopy and the river are painted in the same golden-hour light (the *Amazon canopy at golden hour* atmosphere), and real photography is graded toward the same palette.

## Colour
Tokens are named after the website's CSS. The full table, with contrast values, is in `01-brand-identity/colour-palette/README.md`.

| Role | Token | CSS | Hex |
|---|---|---|---|
| Deep navy (night) | `$navy` | `--navy-900` | `#0a0f1c` |
| Navy | `$navyPanel` | `--navy-800` | `#141b2e` |
| Warm ivory (text) | `$ivory` | `--ivory` | `#f4ecdc` |
| Marble ivory | `$marble` | `--marble` | `#efe6d6` |
| Antique gold (highlight) | `$goldLight` | `--gold-100` | `#fbecc0` |
| Gold (light) | `$goldPale` | `--gold-200` | `#f1d48a` |
| Gold (mid) | `$gold` | `--gold-300` | `#e2b660` |
| Gold (deep) | `$goldDeep` | `--gold-500` | `#a8782e` |
| Bronze / Raw umber | `$bronze` / `$umber` | `--bronze` / `--umber` | `#8c5a2b` / `#3b2414` |
| Sky blue / Lavender / Peach | `$sky` / `$lavender` / `$peach` | `--sky-blue` / `--lavender` / `--peach` | `#9db7dc` / `#b9b0d4` / `#f6cf9e` |
| Gilt gradient | `$gilt` | `--gilt` | 135°, seven gold stops |

- Dark frames: about **60% deep navy, 25% gold and bronze, 15% ivory**.
- **Gold is light, never flat yellow.** Anything gold larger than a hairline uses the gilt gradient.
- Shadows go to navy, never to grey or black.

## Typography
- **Display: Cormorant Garamond Light 300.** A headline is one serif line plus one *italic* line, the italic tinted Antique Gold. Example: "Every frame / *begins with light.*" Never all capitals.
- **Labels and eyebrows: Cinzel**, capitals, tracked about 0.4em, in Gold (light); 21–25 px on a 1080 canvas.
- **Body: Cormorant Garamond 400**, ivory, short lines; 38–44 px on a 1080 canvas, at most about 40 words.
- Light type over sky or photographs gets the website's soft navy glow (the Studio adds it automatically).
- The type scale: `05-design-templates/typography-systems/type-styles.js` and the Studio's "Add text" menu.

## Light
- One warm light source per frame (sun, candle or opened door), from behind or above.
- God rays, a soft halo and a vertical pillar of light are the signature moves.

## Frames and shapes
- **Ornate gilt frame:** gradient gold band, beaded inner rim, corner rosettes, with a brass plaque beneath for the caption (Studio: Add → Gilt frame; the *Photographic plate* template).
- **Rectangles** for stills and carousels; **ovals** for portraits, reels and stories; the **arch** for entrances and plant plates.
- Hairline borders in gilt, inset 40 px.

## Logo
Until the official logo is supplied (`01-brand-identity/logos/`), use the typographic monogram (italic Cormorant letter in a double ring) and the wordmark (the name in Cinzel capitals, tracked about 0.42em), in gilt on navy or deep gold on marble. On the website the mark is a small gilt disc with a glow; the Studio's navigation uses the same.

## Photography
- Golden hour, candlelight or soft window light. One source, from behind or above.
- Grade warm: highlights to peach and gold, shadows to navy, true skin. No teal-and-orange, no heavy presets.
- People observed, not posed. Real rooms as guests find them.
- Shot lists and specifications: `08-documentation/content-production-guide/`.

## Motion
- Everything drifts slowly: clouds toward the viewer, frames bobbing gently, gold dust rising.
- Cinematic reveals: a door or frame opens over about 2.4 s (`cubic-bezier(.7,0,.2,1)`), a flash of light, then the camera moves forward.
- Cuts on motion and soft dissolves. No whip pans, glitches or speed ramps.
- On-screen text: one serif line plus one italic line, fading in and out.
- Respect reduced motion on the website.

## Voice
Calm, grounded, precise, warm without gushing, respectful of tradition. One idea per frame.

- **We are:** quietly confident, specific about place and practice, honest about what a retreat can and cannot do.
- **We are not:** mystical hype, medical, salesy, trend-chasing, appropriative.
- **Words we use:** dieta, river, canopy, stillness, preparation, tradition, care, guidance, rest, light.
- **Words we avoid:** cure, heal (as a promise), miracle, trip, journey of a lifetime, exotic, tribal, shaman (unless a person uses it of themselves).
- British English, sentence case, no exclamation marks.

## Formats
| Format | Size | Safe area |
|---|---|---|
| Feed post | 1080 × 1350 (4:5) | Profile grid shows 3:4: keep subject inside the centre 1012 px width |
| Carousel | 1080 × 1350 | Same; slide numbers top-right |
| Story | 1080 × 1920 | Keep text out of the top 250 px and bottom 340 px |
| Reel | 1080 × 1920 | Text inside the middle 1080 × 1420; keep 160 px clear on the right |

## Atmospheres
The Studio's painted backgrounds are the Sky Room, the Gallery, the Sunburst, Navy velvet, Nocturne, Ivory marble, Sienna varnish, and the Amazon canopy at golden hour. They are illustrations for text-led posts such as quotes and FAQs, never presented as photographs of the retreat. Showcase content always uses real photography.
