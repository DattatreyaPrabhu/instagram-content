# Website references

The website is the master design. It lives at the repository root:

- `index.html`: the Atelier site (the Gallery and the Sky Room). Its `:root` holds the design tokens.
- `STYLE.md`: the style guide for the site and for Instagram.
- `assets/`: the site's reference images (marble angel, sunburst ceiling, fresco hall). They appear in the Studio library under "Website assets".

The tokens are mirrored in `../brand.json` (each colour records its CSS variable), and `tests/unit/brand.test.js` fails if the two drift apart.

Keep full-page screenshots of the live site here (`site_home_desktop.png`, `site_home_mobile.png`…) so designers can lay Instagram content beside the site. They also appear in the Studio library.
