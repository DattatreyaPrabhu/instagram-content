// The typographic system. Every template and the Studio's "Add text" menu use
// these styles, so type is consistent across posts, carousels and stories.
// Sizes are in pixels on a 1080-wide canvas.

export const TYPE_STYLES = {
  eyebrow:   { label: 'Eyebrow (label)',   font: 'text',    size: 26,  weight: 500, italic: false, tracking: 0.32, uppercase: true,  lineHeight: 1.3,  color: '$gold' },
  headline:  { label: 'Headline',          font: 'display', size: 104, weight: 300, italic: false, tracking: -0.01, uppercase: false, lineHeight: 1.0, color: '$bone' },
  headlineItalic: { label: 'Headline italic', font: 'display', size: 104, weight: 300, italic: true, tracking: -0.01, uppercase: false, lineHeight: 1.0, color: '$goldLight' },
  title:     { label: 'Title',             font: 'display', size: 72,  weight: 400, italic: false, tracking: 0,    uppercase: false, lineHeight: 1.05, color: '$bone' },
  quote:     { label: 'Quote',             font: 'display', size: 76,  weight: 300, italic: true,  tracking: 0,    uppercase: false, lineHeight: 1.12, color: '$bone' },
  body:      { label: 'Body',              font: 'text',    size: 36,  weight: 300, italic: false, tracking: 0.005, uppercase: false, lineHeight: 1.45, color: '$bone' },
  caption:   { label: 'Caption',           font: 'text',    size: 24,  weight: 400, italic: false, tracking: 0.24, uppercase: true,  lineHeight: 1.4,  color: '$bone' },
  numeral:   { label: 'Numeral',           font: 'display', size: 220, weight: 300, italic: true,  tracking: -0.02, uppercase: false, lineHeight: 0.9, color: '$gold' },
  latin:     { label: 'Latin name',        font: 'display', size: 40,  weight: 400, italic: true,  tracking: 0.01, uppercase: false, lineHeight: 1.2,  color: '$goldLight' },
};

let n = 0;
const id = (p) => `${p}${(++n).toString(36)}`;

/** Build a text layer from a style. */
export function text(style, content, props = {}) {
  const s = TYPE_STYLES[style] || TYPE_STYLES.body;
  const { label, ...rest } = s;
  return { id: id('t'), type: 'text', name: label, style, text: content, x: 96, y: 96, w: 888, align: 'left', opacity: 1, ...rest, ...props };
}
