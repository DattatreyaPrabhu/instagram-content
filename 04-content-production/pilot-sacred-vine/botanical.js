// Botanical plate of Calliandra angustifolia (bobinsana), drawn as fine line art.
// An illustration, not a photograph. Deterministic, so every export is identical.
export function bobinsana({ ink = '#f2d697', accent = '#d4a24c', seed = 11, flowers = 3, scale = 1 } = {}) {
  let s = seed;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const W = 900, H = 1100, out = [];
  const line = (d, w = 1.4, c = ink, o = 1) => out.push(`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" fill="none" stroke-linecap="round"/>`);

  // Main stem: a slow S-curve from the foot to the upper right
  line('M330 1080 C 360 900, 300 760, 400 620 S 560 380, 600 250', 2.4);
  line('M400 620 C 300 560, 220 520, 150 400', 1.8);
  line('M470 470 C 560 440, 680 430, 790 360', 1.6);

  // Bipinnate leaves: a rachis with many paired narrow leaflets
  const leaf = (x, y, ang, len, n) => {
    const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
    line(`M${x} ${y} L${ex} ${ey}`, 1.1);
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), px = x + (ex - x) * t, py = y + (ey - y) * t, l = 22 * (1 - t * 0.45);
      for (const side of [-1, 1]) {
        const a = ang + side * 1.15, lx = px + Math.cos(a) * l, ly = py + Math.sin(a) * l;
        const nx = Math.cos(a + Math.PI / 2) * 3.2, ny = Math.sin(a + Math.PI / 2) * 3.2;
        out.push(`<path d="M${px.toFixed(1)} ${py.toFixed(1)} Q ${((px + lx) / 2 + nx).toFixed(1)} ${((py + ly) / 2 + ny).toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)} Q ${((px + lx) / 2 - nx).toFixed(1)} ${((py + ly) / 2 - ny).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}Z" fill="${ink}" fill-opacity="0.18" stroke="${ink}" stroke-width="0.8"/>`);
      }
    }
  };
  for (const [x, y, a, l, n] of [
    [350, 860, -2.6, 230, 16], [350, 860, -0.5, 200, 14], [380, 700, -2.9, 210, 15], [395, 650, -0.2, 190, 13],
    [250, 500, -2.2, 160, 12], [200, 450, -1.3, 140, 10], [540, 450, -1.0, 150, 11], [660, 425, 0.35, 150, 11],
    [500, 400, -2.5, 140, 10], [570, 320, 0.1, 120, 9],
  ]) leaf(x, y, a, l, n);

  // Powder-puff flowers: many fine stamens radiating from a small base, each tipped with a dot
  const flower = (cx, cy, R, tilt) => {
    out.push(`<path d="M${cx} ${cy + 26} q -5 -16 0 -26 q 5 10 0 26z" fill="${accent}" fill-opacity=".7"/>`);
    for (let i = 0; i < 95; i++) {
      const a = tilt - Math.PI + (i / 94) * Math.PI * 2 * 0.62 + (r() - 0.5) * 0.12 + Math.PI * 0.19;
      const len = R * (0.55 + r() * 0.45), bend = (r() - 0.5) * 30;
      const ex = cx + Math.cos(a) * len, ey = cy + Math.sin(a) * len;
      const mx = cx + Math.cos(a) * len * 0.5 + Math.cos(a + Math.PI / 2) * bend, my = cy + Math.sin(a) * len * 0.5 + Math.sin(a + Math.PI / 2) * bend;
      out.push(`<path d="M${cx} ${cy} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="${i % 3 ? ink : accent}" stroke-width="0.9" fill="none" stroke-opacity="${0.55 + r() * 0.45}"/>`);
      out.push(`<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${(1.6 + r() * 1.4).toFixed(1)}" fill="${accent}"/>`);
    }
  };
  const spots = [[600, 250, 170, -1.57], [150, 400, 130, -2.2], [790, 360, 120, -0.9]].slice(0, flowers);
  for (const [x, y, R, t] of spots) flower(x, y, R, t);

  return `<svg viewBox="0 0 ${W} ${H}" width="${W * scale}" height="${H * scale}" xmlns="http://www.w3.org/2000/svg">${out.join('')}</svg>`;
}
