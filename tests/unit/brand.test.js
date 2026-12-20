import { describe, it, expect } from 'vitest';
import { resolveColour, withAlpha, fillTokens, colours } from '../../07-creative-studio/shared/brand.js';

describe('brand tokens', () => {
  it('resolves $tokens to hex', () => { expect(resolveColour('$gold')).toBe(colours.gold.hex); expect(resolveColour('#123456')).toBe('#123456'); expect(resolveColour('$nope', '#000')).toBe('#000'); });
  it('adds alpha', () => { expect(withAlpha('#ffffff', 0.5)).toBe('rgba(255,255,255,0.5)'); expect(withAlpha('#fff', 1)).toBe('rgba(255,255,255,1)'); });
  it('fills identity tokens and leaves unknown ones', () => { expect(fillTokens('{handle} · {nope}', {})).toMatch(/^@\S+ · \{nope\}$/); expect(fillTokens('{n} / {total}', { n: '02', total: '06' })).toBe('02 / 06'); });
});
