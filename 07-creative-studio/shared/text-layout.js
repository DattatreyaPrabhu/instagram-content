// Text measurement and wrapping, independent of the DOM so it can be unit-tested.

export function fontString(l, families) {
  return `${l.italic ? 'italic ' : ''}${l.weight || 400} ${l.size}px ${families[l.font] || families.text}`;
}

/** Width of a string including letter-spacing (tracking is in em). */
export function measure(ctx, str, size, tracking = 0) {
  if (!str) return 0;
  return ctx.measureText(str).width + tracking * size * Math.max(0, [...str].length - 1);
}

/** Word-wrap text into lines no wider than maxWidth. Respects explicit newlines. */
export function wrapLines(ctx, text, maxWidth, size, tracking = 0) {
  const lines = [];
  for (const para of String(text).split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { lines.push(''); continue; }
    let line = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = `${line} ${words[i]}`;
      if (measure(ctx, test, size, tracking) <= maxWidth) line = test;
      else { lines.push(line); line = words[i]; }
    }
    lines.push(line);
  }
  return lines;
}

/** Slide numbers: 2 of 6 → "02", "06". */
export const pad2 = (n) => String(n).padStart(2, '0');
