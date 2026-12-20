// Layer builders shared by all templates. Coordinates are in canvas pixels.
export { text, TYPE_STYLES } from './typography-systems/type-styles.js';

let n = 0;
const id = (p) => `${p}${(++n).toString(36)}`;

export const image = (props = {}) => ({ id: id('i'), type: 'image', name: 'Photograph', assetId: null, x: 0, y: 0, w: 1080, h: 1350, zoom: 1, ox: 0, oy: 0, shape: 'rect', radius: 0, tone: 'natural', opacity: 1, placeholder: 'Photograph', ...props });
export const video = (props = {}) => ({ ...image(props), id: id('v'), type: 'video', name: 'Video reference', placeholder: props.placeholder || 'Video clip' });
export const shade = (props = {}) => ({ id: id('g'), type: 'gradient', name: 'Shade', x: 0, y: 0, w: 1080, h: 1350, from: '$navy', fromAlpha: 0, to: '$navy', toAlpha: 0.85, direction: 'down', start: 0.35, opacity: 1, ...props });
export const rule = (props = {}) => ({ id: id('l'), type: 'line', name: 'Gold rule', x: 96, y: 0, w: 72, h: 2, color: '$gilt', opacity: 1, ...props });
export const border = (props = {}) => ({ id: id('b'), type: 'border', name: 'Border', x: 40, y: 40, w: 1000, h: 1270, color: '$ivory', width: 1.5, double: false, gap: 10, opacity: 0.55, ...props });
export const shape = (props = {}) => ({ id: id('s'), type: 'shape', name: 'Shape', shape: 'rect', x: 96, y: 96, w: 300, h: 300, fill: '$navyPanel', fillAlpha: 1, stroke: null, strokeWidth: 0, radius: 0, opacity: 1, ...props });
/** Ornate gilt frame (STYLE.md): gradient gold band, beaded inner rim, corner rosettes. */
export const frame = (props = {}) => ({ id: id('f'), type: 'border', name: 'Gilt frame', style: 'gilt', x: 40, y: 40, w: 1000, h: 1270, color: '$gilt', width: 22, beads: true, rosettes: true, double: false, gap: 10, opacity: 1, ...props });
export const logo = (props = {}) => ({ id: id('m'), type: 'logo', name: 'Logo', variant: 'monogram', assetId: null, x: 950, y: 60, w: 72, h: 72, color: '$gold', opacity: 1, ...props });
export const ornament = (props = {}) => ({ id: id('o'), type: 'ornament', name: 'Ornament', kind: 'sun', x: 500, y: 500, w: 80, h: 80, color: '$gilt', opacity: 1, ...props });

export const bg = {
  solid: (color) => ({ kind: 'solid', color }),
  gradient: (from, to, angle = 180) => ({ kind: 'gradient', from, to, angle }),
  atmosphere: (preset, seed = 7) => ({ kind: 'atmosphere', preset, seed }),
};

export function doc(format, name, background, layers, extra = {}) {
  const size = { post: [1080, 1350], square: [1080, 1080], carousel: [1080, 1350], story: [1080, 1920] }[format];
  return { format, name, width: size[0], height: size[1], background, layers, ...extra };
}
