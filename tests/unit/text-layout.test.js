import { describe, it, expect } from 'vitest';
import { wrapLines, measure, pad2, fontString } from '../../07-creative-studio/shared/text-layout.js';
import { fakeCtx } from './setup-dom.js';

describe('text layout', () => {
  const ctx = fakeCtx(10);
  it('measures tracking in em', () => {
    expect(measure(ctx, 'abcd', 20, 0)).toBe(40);
    expect(measure(ctx, 'abcd', 20, 0.5)).toBe(40 + 0.5 * 20 * 3);
  });
  it('wraps words to the width and keeps explicit newlines', () => {
    expect(wrapLines(ctx, 'one two three four', 100, 10)).toEqual(['one two', 'three four']);
    expect(wrapLines(ctx, 'a\n\nb', 500, 10)).toEqual(['a', '', 'b']);
  });
  it('never breaks inside a long word', () => {
    expect(wrapLines(ctx, 'Calliandra', 30, 10)).toEqual(['Calliandra']);
  });
  it('pads slide numbers', () => { expect(pad2(2)).toBe('02'); expect(pad2(12)).toBe('12'); });
  it('builds a CSS font string', () => {
    expect(fontString({ italic: true, weight: 300, size: 40, font: 'display' }, { display: 'Serif', text: 'Sans' })).toBe('italic 300 40px Serif');
  });
});
