// Minimal canvas-context stand-in for text measurement tests (no real canvas in Node).
export function fakeCtx(charWidth = 10) {
  return { measureText: (s) => ({ width: [...String(s)].length * charWidth }) };
}
