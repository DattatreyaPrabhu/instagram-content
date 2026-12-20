# The Atelier: style guide

Cinematic Luxury Renaissance, a sacred-art editorial look. Everything on the site and in the Instagram content follows these rules. The tokens live at the top of `index.html` (`:root`).

## Feeling
Timeless, spiritual, luxurious, artistic, cinematic. Quiet confidence, nothing loud. Let light do the talking.

## Colour palette

| Role | Token | Hex |
|---|---|---|
| Antique gold (highlight) | `--gold-100` | `#fbecc0` |
| Gold (light) | `--gold-200` | `#f1d48a` |
| Gold (mid) | `--gold-300` | `#e2b660` |
| Gold (deep) | `--gold-500` | `#a8782e` |
| Gold (shadow) | `--gold-700` | `#4f3510` |
| Bronze | `--bronze` | `#8c5a2b` |
| Sienna | `--sienna` | `#9a5b32` |
| Raw umber | `--umber` | `#3b2414` |
| Warm ivory (text) | `--ivory` | `#f4ecdc` |
| Deep navy (night) | `--navy-900` | `#060b18` |
| Navy | `--navy-800` | `#0b1428` |
| Navy (panel) | `--navy-700` | `#13203d` |
| Marble ivory | `--marble` | `#efe6d6` |
| Sky blue | `--sky-blue` | `#9db7dc` |
| Lavender (cloud shadow) | `--lavender` | `#b9b0d4` |
| Peach (sunset) | `--peach` | `#f6cf9e` |

There are two moods. **The Gallery** is a dim marble museum in warm stone and gold, lit by picture lights and candles. **The Sky Room** is golden-hour heaven: pale blue sky, cream cumulus with lavender shadows, peach and gold sunlight, and ivory marble architecture.

For dark scenes, the rule of thumb is about 60% deep navy, 25% gold and bronze, 15% ivory. Gold is light, never flat yellow. Always use it as a gradient (`--gilt`).

## Typography
- **Display:** Cormorant Garamond, light 300. The second line is in *italic*, tinted `--gold-100`. Example: "Every frame / *begins with light.*"
- **Labels and eyebrows:** Cinzel in capitals, 10 to 12 px, letter-spacing 0.32 to 0.42em.
- **Body:** Cormorant Garamond 400, 17 px, ivory at 72%, short lines (about 30 characters).
- Keep copy minimal: one idea per frame.

## Light
- One warm light source per scene (sun, candle or opened door), coming from behind or above.
- God rays, a soft halo and a vertical pillar of light are signature moves.
- Shadows go to navy, never to grey or black.

## Frames and objects
- Ornate gilt frames: a gradient gold border, a beaded inner rim, corner rosettes and a brass plaque underneath.
- **The golden portal:** fluted gold columns, an entablature with dentils, a sunburst pediment, a keystone and scrolls, and two gilded leaves with sunburst medallions.
- Shapes: rectangles for stills and carousels, ovals for portraits, reels and stories, and a gothic arch for entrances.
- Artwork inside the frames gets varnish (a warm soft-light layer), brush texture and a slow sheen.

## Imagery
Marble angels, painted ceilings with golden sunbursts, billowing cream clouds, doves and frescoed arches. The reference images are in `assets/`.

## Motion
- Everything drifts slowly: clouds move toward the viewer, frames bob 10 to 20 px over 8 to 14 s, and gold dust rises.
- Reveals are cinematic: doors swing open with `cubic-bezier(.7,0,.2,1)` over 2.4 s, then a flash of light, then the camera moves forward.
- Respect "reduce motion": everything holds still.

## For Instagram posts
- Reels, stories: 1080×1920. Feed, carousels: 1080×1350 (4:5).
- Keep text inside the middle 1080×1420 of a reel so the app's buttons don't cover it.
- Use the same palette, type and light rules as above. The headline is one serif line plus one italic line.

## In this repository
This guide governs the whole Instagram studio, not only this page. Its tokens are mirrored in `01-brand-identity/brand.json`, the Creative Studio (`07-creative-studio/`, served at `/studio/`) and every template in `05-design-templates/` draw with them, and `08-documentation/brand-guidelines/` explains them for the team.
