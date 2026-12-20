// The typographic system. Every template and the Studio's "Add text" menu use
// these styles, so type is consistent across posts, carousels and stories.
// Sizes are in pixels on a 1080-wide canvas. Follows the Atelier style (STYLE.md):
// Cormorant Garamond light display with an italic Antique Gold second line,
// Cinzel capitals for labels, Cormorant 400 body in ivory at about 75%.

export const TYPE_STYLES = {
  eyebrow:   { label: 'Eyebrow (label)',   font: 'caps',    size: 25,  weight: 500, italic: false, tracking: 0.4,  uppercase: true,  lineHeight: 1.3,  color: '$goldPale' },
  headline:  { label: 'Headline',          font: 'display', size: 108, weight: 300, italic: false, tracking: -0.01, uppercase: false, lineHeight: 0.98, color: '$ivory' },
  headlineItalic: { label: 'Headline italic', font: 'display', size: 108, weight: 300, italic: true, tracking: -0.01, uppercase: false, lineHeight: 0.98, color: '$goldLight' },
  title:     { label: 'Title',             font: 'display', size: 72,  weight: 300, italic: false, tracking: 0,    uppercase: false, lineHeight: 1.05, color: '$ivory' },
  quote:     { label: 'Quote',             font: 'display', size: 76,  weight: 300, italic: true,  tracking: 0,    uppercase: false, lineHeight: 1.12, color: '$ivory' },
  body:      { label: 'Body',              font: 'text',    size: 42,  weight: 400, italic: false, tracking: 0,    uppercase: false, lineHeight: 1.4,  color: '$ivory' },
  caption:   { label: 'Caption',           font: 'caps',    size: 21,  weight: 400, italic: false, tracking: 0.34, uppercase: true,  lineHeight: 1.4,  color: '$ivory' },
  numeral:   { label: 'Numeral',           font: 'display', size: 220, weight: 300, italic: true,  tracking: -0.02, uppercase: false, lineHeight: 0.9, color: '$gilt' },
  latin:     { label: 'Latin name',        font: 'display', size: 42,  weight: 400, italic: true,  tracking: 0.01, uppercase: false, lineHeight: 1.2,  color: '$goldLight' },
};

let n = 0;
const id = (p) => `${p}${(++n).toString(36)}`;

/** Build a text layer from a style. */
export function text(style, content, props = {}) {
  const s = TYPE_STYLES[style] || TYPE_STYLES.body;
  const { label, ...rest } = s;
  return { id: id('t'), type: 'text', name: label, style, text: content, x: 96, y: 96, w: 888, align: 'left', opacity: 1, ...rest, ...props };
}
