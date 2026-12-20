// Brand tokens for the Studio. Everything visual reads from 01-brand-identity/brand.json.
import brandData from '@brand/brand.json';

export const brand = brandData;
export const identity = brandData.identity;
export const colours = brandData.colours;
export const formats = brandData.formats;

// The Atelier type system (STYLE.md): Cormorant Garamond for display and body,
// Cinzel capitals for labels and eyebrows.
export const FONTS = {
  display: '"Cormorant Garamond", "Cormorant", Garamond, "Times New Roman", serif',
  text: '"Cormorant Garamond", "Cormorant", Garamond, "Times New Roman", serif',
  caps: 'Cinzel, "Trajan Pro", Georgia, serif',
};

// Token names used by designs saved before the Atelier palette was restored.
const LEGACY = { ink: 'navy', canopy: 'navyPanel', moss: 'navyLift', fern: 'stone', mist: 'marble', bone: 'ivory', paper: 'marble', clay: 'sienna' };

/** "$gilt": the website's 135° gilt gradient. Gold is light, never flat yellow. */
export const GILT = brandData.gilt?.stops || ['#4f3510', '#f1d48a', '#a8782e', '#fbecc0', '#7d561d', '#e2b660', '#2e1e08'];
const GILT_AT = [0, 0.16, 0.32, 0.48, 0.64, 0.82, 1];

/** Canvas paint for a colour value inside a box: "$gilt" becomes a gradient, anything else a colour. */
export function paint(ctx, value, x, y, w, h, fallback) {
  if (value !== '$gilt') return resolveColour(value, fallback);
  const d = Math.max(w, h, 1);
  const g = ctx.createLinearGradient(x, y, x + d, y + d);
  GILT.forEach((c, i) => g.addColorStop(GILT_AT[i], c));
  return g;
}

/** Resolve a colour value: "$gold" → brand hex, anything else passes through. */
export function resolveColour(value, fallback = '#000000') {
  if (!value) return fallback;
  if (typeof value === 'string' && value.startsWith('$')) {
    const key = value.slice(1);
    if (key === 'gilt') return colours.gold.hex;
    const c = colours[key] || colours[LEGACY[key]];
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
  return [{ token: '$gilt', key: 'gilt', name: 'Gilt (gradient)', hex: colours.gold.hex, gilt: true, use: brandData.gilt?.use || 'The website gilt gradient.' },
    ...Object.entries(colours).map(([key, c]) => ({ token: `$${key}`, key, ...c }))];
}

export function applyCssVariables(root = document.documentElement) {
  for (const [key, c] of Object.entries(colours)) root.style.setProperty(`--${key}`, c.hex);
  root.style.setProperty('--font-display', FONTS.display);
  root.style.setProperty('--font-text', FONTS.text);
  root.style.setProperty('--font-caps', FONTS.caps);
  root.style.setProperty('--gilt', `linear-gradient(135deg,${GILT.map((c, i) => `${c} ${GILT_AT[i] * 100}%`).join(',')})`);
}
