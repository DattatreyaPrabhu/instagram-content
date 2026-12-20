# Colour palette

The palette is defined once, in `../brand.json → colours`. Templates refer to colours by token (`$gold`, `$ink`…), never by hex.

| Token | Name | Hex | Use |
|---|---|---|---|
| `$ink` | Rainforest Night | #0e1712 | Primary dark background. Shadows go here, never to black. |
| `$canopy` | Canopy | #1c2b22 | Secondary dark, panels. |
| `$moss` | Moss | #3e4f37 | Quiet fills, dividers on dark. |
| `$fern` | Fern | #7d8a66 | Muted labels on light. |
| `$mist` | Morning Mist | #dfe1d6 | Cool light neutral. |
| `$bone` | Bone | #f2ece0 | Light background, text on dark. |
| `$paper` | Raw Cotton | #e7dcc8 | Warm light background. |
| `$clay` | River Clay | #a4643d | One warm accent per frame. |
| `$umber` | Umber | #4f3422 | Text on light backgrounds. |
| `$gold` | Ayahuma Gold | #c4a15a | Hairlines, numerals, monogram. Never large flat areas. |
| `$goldLight` | Pale Gold | #e3cd96 | Italic accents on dark. |
| `$goldDeep` | Deep Gold | #8a6a2f | Gold on light backgrounds. |

Contrast: bone on ink is 15.6:1; umber on paper 9.8:1; gold on ink 7.9:1. Do not set body copy in gold on paper (below 3:1): use deep gold for labels only.
