// Brand tokens for the Studio. Everything visual reads from 01-brand-identity/brand.json.
import brandData from '@brand/brand.json';

export const brand = brandData;
export const identity = brandData.identity;
export const colours = brandData.colours;
export const formats = brandData.formats;

export const FONTS = {
  display: '"Cormorant Garamond", "Cormorant", Garamond, serif',
  text: 'Jost, "Futura", "Helvetica Neue", Arial, sans-serif',
};

/** Resolve a colour value: "$gold" → brand hex, anything else passes through. */
export function resolveColour(value, fallback = '#000000') {
  if (!value) return fallback;
  if (typeof value === 'string' && value.startsWith('$')) {
    const c = colours[value.slice(1)];
    return c ? c.hex : fallback;
  }
  return value;
}

/** Hex (#rgb / #rrggbb) + alpha → rgba() string. */
export function withAlpha(value, alpha = 1) {
  const hex = resolveColour(value).replace('#', '');
  const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return value;
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

/** Fill {name}, {handle}, {website}… tokens from the brand identity. */
export function fillTokens(text, extra = {}) {
  const map = { ...identity, ...extra };
  return String(text ?? '').replace(/\{(\w+)\}/g, (m, key) => (map[key] !== undefined ? String(map[key]) : m));
}

export function swatches() {
  return Object.entries(colours).map(([key, c]) => ({ token: `$${key}`, key, ...c }));
}

export function applyCssVariables(root = document.documentElement) {
  for (const [key, c] of Object.entries(colours)) root.style.setProperty(`--${key}`, c.hex);
  root.style.setProperty('--font-display', FONTS.display);
  root.style.setProperty('--font-text', FONTS.text);
}
