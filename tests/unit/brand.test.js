import { describe, it, expect } from 'vitest';
import { resolveColour, withAlpha, fillTokens, colours } from '../../07-creative-studio/shared/brand.js';

describe('brand tokens', () => {
  it('resolves $tokens to hex', () => { expect(resolveColour('$gold')).toBe(colours.gold.hex); expect(resolveColour('#123456')).toBe('#123456'); expect(resolveColour('$nope', '#000')).toBe('#000'); });
  it('adds alpha', () => { expect(withAlpha('#ffffff', 0.5)).toBe('rgba(255,255,255,0.5)'); expect(withAlpha('#fff', 1)).toBe('rgba(255,255,255,1)'); });
  it('fills identity tokens and leaves unknown ones', () => { expect(fillTokens('{handle} · {nope}', {})).toMatch(/^@\S+ · \{nope\}$/); expect(fillTokens('{n} / {total}', { n: '02', total: '06' })).toBe('02 / 06'); });
});

describe('the Atelier website and the brand stay in step', async () => {
  const fs = await import('node:fs');
  const html = fs.readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  const root = html.match(/:root\{([\s\S]*?)\}/)[1];
  const css = Object.fromEntries([...root.matchAll(/(--[\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2].toLowerCase()]));
  it('every brand colour that names a website token has the same value', () => {
    for (const [key, c] of Object.entries(colours)) if (c.css && css[c.css]) expect(c.hex.toLowerCase(), `${key} vs ${c.css}`).toBe(css[c.css]);
  });
  it('maps the core website tokens', () => {
    const mapped = new Set(Object.values(colours).map((c) => c.css));
    for (const t of ['--navy-900', '--navy-800', '--gold-100', '--gold-200', '--gold-300', '--gold-500', '--ivory', '--marble', '--umber', '--bronze', '--sky-blue', '--lavender', '--peach']) expect(mapped.has(t), t).toBe(true);
  });
  it('resolves $gilt and legacy tokens', () => {
    expect(resolveColour('$gilt')).toBe(colours.gold.hex);
    expect(resolveColour('$ink')).toBe(colours.navy.hex);
  });
});
