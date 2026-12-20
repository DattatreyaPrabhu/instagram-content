# Fonts

The same families as the website (`index.html` loads them from Google Fonts).

| Role | Family | Weights | Studio source | Licence |
|---|---|---|---|---|
| Display and body | Cormorant Garamond | 300, 400, 500 + italics | `@fontsource/cormorant-garamond` | SIL Open Font License 1.1 |
| Labels and eyebrows (capitals) | Cinzel | 400, 500 | `@fontsource/cinzel` | SIL Open Font License 1.1 |

The Studio bundles both from npm, so exports render identically on every machine and offline. For desktop tools (Figma, Photoshop, Premiere, CapCut), install both families from Google Fonts.

If the website changes a family, update `../brand.json → typography` and `07-creative-studio/shared/brand.js → FONTS` together.
