# Colour palette

The Atelier palette, taken from the website (`index.html` `:root`, documented in `STYLE.md` at the repository root). It is defined for the Studio in `../brand.json → colours`; templates refer to colours by token (`$gold`, `$navy`…), never by hex. `tests/unit/brand.test.js` checks that every token still matches the website.

| Token | CSS | Name | Hex | Use |
|---|---|---|---|---|
| `$navy` | `--navy-900` | Deep Navy (night) | #0a0f1c | Primary dark ground. Shadows go to navy, never to black. |
| `$navyPanel` | `--navy-800` | Navy | #141b2e | Panels, quote grounds. |
| `$navyLift` | `--navy-700` | Navy (panel) | #13203d | Raised panels on navy. |
| `$umber` | `--umber` | Raw Umber | #3b2414 | Text on marble and ivory. |
| `$bronze` | `--bronze` | Bronze | #8c5a2b | Warm accent; small gold-toned text on light. |
| `$sienna` | `--sienna` | Sienna | #9a5b32 | Warm accent, sparingly. |
| `$stone` | `--stone` | Gallery Stone | #7d6f5d | Quiet labels on light. |
| `$ivory` | `--ivory` | Warm Ivory | #f4ecdc | Text on dark. |
| `$marble` | `--marble` | Marble Ivory | #efe6d6 | Light editorial grounds. |
| `$sky` | `--sky-blue` | Sky Blue | #9db7dc | The Sky Room. |
| `$lavender` | `--lavender` | Lavender | #b9b0d4 | Cloud shadows. |
| `$peach` | `--peach` | Peach | #f6cf9e | Sunlight, horizon. |
| `$goldLight` | `--gold-100` | Antique Gold | #fbecc0 | The italic headline line; highlights. |
| `$goldPale` | `--gold-200` | Gold (light) | #f1d48a | Eyebrows and labels on dark. |
| `$gold` | `--gold-300` | Gold (mid) | #e2b660 | Hairlines, numerals, monogram. |
| `$goldDeep` | `--gold-500` | Gold (deep) | #a8782e | Gold on light grounds. |
| `$goldShadow` | `--gold-700` | Gold (shadow) | #4f3510 | The dark end of the gilt. |
| `$gilt` | `--gilt` | Gilt gradient | 135°, seven stops | Any gold larger than a hairline: frames, numerals, buttons, ornaments. |

**Ratio on dark:** about 60% deep navy, 25% gold and bronze, 15% ivory. **Gold is light, never flat yellow.**

**Contrast:** ivory on navy is 16.4:1; Antique Gold on navy 15.9:1; umber on marble 13.1:1. Use deep gold or bronze, not mid gold, for small text on marble.
