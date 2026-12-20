// Procedural backgrounds in the Atelier style (STYLE.md): the Sky Room (golden-hour
// heaven, cream cumulus with lavender shadows), the Gallery (dim warm stone lit by a
// picture light), a painted-ceiling sunburst, a candle-lit navy nocturne, ivory marble,
// sienna varnish, and the Amazon canopy at golden hour painted in the same palette.
// They are illustrations for text-led posts, never a substitute for photographs of the
// retreat. Deterministic: the same preset + seed always draws the same picture.

export const ATMOSPHERES = {
  'sky-room': 'The Sky Room · golden-hour clouds',
  'canopy-dusk': 'Amazon canopy at golden hour',
  sunburst: 'Painted-ceiling sunburst',
  gallery: 'The Gallery · picture light on stone',
  velvet: 'Navy velvet · light from above',
  nocturne: 'Nocturne · navy and candlelight',
  marble: 'Ivory marble',
  sienna: 'Sienna varnish',
};

// Presets used by designs saved before the Atelier palette was restored.
const LEGACY = { 'dawn-mist': 'sky-room', 'river-gold': 'canopy-dusk', 'canopy-night': 'nocturne', 'forest-light': 'gallery', paper: 'marble', clay: 'sienna' };

export function rng(seed = 1) {
  let a = seed >>> 0 || 1;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const lerp = (a, b, t) => a + (b - a) * t;
function mix(c1, c2, t) {
  const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const a = p(c1), b = p(c2);
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}

const cache = new Map();
function makeCanvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}

let noiseTile;
function noise() {
  if (noiseTile) return noiseTile;
  const s = 256; const c = makeCanvas(s, s); const x = c.getContext('2d');
  const d = x.createImageData(s, s); const r = rng(99);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.floor(r() * 255); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); noiseTile = c; return c;
}
function grain(ctx, w, h, alpha = 0.06, mode = 'overlay') {
  ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = mode;
  ctx.fillStyle = ctx.createPattern(noise(), 'repeat'); ctx.fillRect(0, 0, w, h); ctx.restore();
}
/** Shadows go to navy, never to black. */
function vignette(ctx, w, h, alpha = 0.45, color = '10,15,28') {
  const g = ctx.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.8);
  g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(1, `rgba(${color},${alpha})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}
function glow(ctx, x, y, r, stops) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  for (const [t, c] of stops) g.addColorStop(t, c);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function softPuff(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.55, `rgba(${rgb},${a * 0.85})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

/** A cumulus: lavender shadow underneath, cream body, peach-gold rim toward the sun. */
function cumulus(ctx, cx, cy, width, r, { sunX = cx, sunY = cy - width, light = 1, shadow = '185,176,212', body = '255,249,238', rim = '255,232,196' } = {}) {
  const puffs = [];
  const n = Math.max(9, Math.round(width / 22));
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const bulge = Math.sin(t * Math.PI);
    const pr = width * lerp(0.06, 0.15, bulge) * lerp(0.7, 1.3, r());
    puffs.push([cx + (t - 0.5) * width, cy - bulge * width * 0.16 - r() * pr * 0.5, pr]);
  }
  for (let i = 0; i < n * 0.9; i++) { // crown
    const t = 0.15 + r() * 0.7; const pr = width * lerp(0.07, 0.14, r());
    puffs.push([cx + (t - 0.5) * width, cy - Math.sin(t * Math.PI) * width * 0.28 - r() * pr * 0.4, pr]);
  }
  for (const [x, y, pr] of puffs) softPuff(ctx, x, y + pr * 0.4, pr * 1.1, shadow, 0.45);
  for (const [x, y, pr] of puffs) softPuff(ctx, x, y - pr * 0.08, pr * 0.95, body, 0.85 * light);
  const dx = sunX - cx, dy = sunY - cy, d = Math.hypot(dx, dy) || 1;
  for (const [x, y, pr] of puffs) softPuff(ctx, x + (dx / d) * pr * 0.3, y + (dy / d) * pr * 0.3, pr * 0.55, rim, 0.18 * light);
}

function godRays(ctx, x, y, w, h, r, { count = 9, colour = '255,232,180', alpha = 0.16, spread = 1.1, from = Math.PI / 2 } = {}) {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < count; i++) {
    const a = from + (i / (count - 1) - 0.5) * spread + (r() - 0.5) * 0.08;
    const len = Math.hypot(w, h) * 1.2, half = lerp(0.02, 0.06, r());
    const g = ctx.createLinearGradient(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.addColorStop(0, `rgba(${colour},${alpha * lerp(0.6, 1.2, r())})`); g.addColorStop(1, `rgba(${colour},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a - half) * len, y + Math.sin(a - half) * len);
    ctx.lineTo(x + Math.cos(a + half) * len, y + Math.sin(a + half) * len); ctx.fill();
  }
  ctx.restore();
}

function dust(ctx, w, h, r, n = 120, region = [0, 1]) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = h * lerp(region[0], region[1], r()), rad = lerp(0.8, 3.2, r() ** 2) * (w / 1080);
    softPuff(ctx, x, y, rad * 3, '251,236,192', lerp(0.15, 0.7, r()));
  }
}

/** One ridge of canopy crowns, filled down to the bottom of the frame. */
function ridge(ctx, w, h, r, { base, size, color, jitter = 40, rim = null }) {
  const tops = [];
  ctx.fillStyle = color; ctx.beginPath();
  ctx.rect(-10, base, w + 20, h - base + 10);
  let x = -60;
  while (x < w + 60) {
    const emergent = r() < 0.08;
    const rad = size * lerp(0.55, 1.15, r()) * (emergent ? 1.5 : 1);
    const cy = base - r() * jitter - (emergent ? rad * 0.6 : 0);
    const lobes = 4 + Math.floor(r() * 4);
    for (let i = 0; i < lobes; i++) {
      const lx = x + (r() - 0.5) * rad * 1.2, ly = cy + (r() - 0.3) * rad * 0.55, lr = rad * lerp(0.32, 0.62, r());
      ctx.moveTo(lx + lr, ly); ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      for (let k = 0; k < 3; k++) { const a = Math.PI * (1.05 + r() * 0.9), sr = lr * lerp(0.18, 0.32, r()); const sx = lx + Math.cos(a) * lr * 0.92, sy = ly + Math.sin(a) * lr * 0.92; ctx.moveTo(sx + sr, sy); ctx.arc(sx, sy, sr, 0, Math.PI * 2); }
      tops.push([lx, ly, lr]);
    }
    if (emergent) ctx.rect(x - rad * 0.04, cy, rad * 0.08, base - cy + 5);
    x += rad * lerp(0.7, 1.2, r());
  }
  ctx.fill();
  if (rim) { // golden light catching the crowns from behind
    for (const [lx, ly, lr] of tops) {
      ctx.fillStyle = `rgba(${rim},${lerp(0.05, 0.16, r())})`;
      ctx.beginPath(); ctx.arc(lx - lr * 0.15, ly - lr * 0.3, lr * 0.55, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function haze(ctx, w, y, height, alpha, color) {
  const g = ctx.createLinearGradient(0, y - height, 0, y + height * 0.6);
  g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(0.6, `rgba(${color},${alpha})`); g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g; ctx.fillRect(0, y - height, w, height * 1.6);
}

function palm(ctx, x, y, s, r, color) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineCap = 'round';
  ctx.lineWidth = 9 * s; ctx.beginPath(); ctx.moveTo(x + 40 * s, y + 900 * s); ctx.quadraticCurveTo(x + 10 * s, y + 450 * s, x, y); ctx.stroke();
  const fronds = 9;
  for (let i = 0; i < fronds; i++) {
    const a = -Math.PI + (i / (fronds - 1)) * Math.PI + (r() - 0.5) * 0.2;
    const len = (220 + r() * 90) * s;
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len * 0.55 + len * 0.45;
    const cx = x + Math.cos(a) * len * 0.5, cy = y + Math.sin(a) * len * 0.6 - 30 * s;
    ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
    for (let t = 0.15; t < 1; t += 0.07) {
      const px = (1 - t) ** 2 * x + 2 * (1 - t) * t * cx + t * t * ex;
      const py = (1 - t) ** 2 * y + 2 * (1 - t) * t * cy + t * t * ey;
      const ll = (1 - t * 0.6) * 70 * s;
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a + 1.9) * ll * 0.4, py + ll); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a - 1.9) * ll * 0.4, py + ll * 0.9); ctx.stroke();
    }
  }
  ctx.restore();
}

function veins(ctx, w, h, r, { count = 14, colour = '150,130,100', alpha = 0.18 } = {}) {
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    let x = r() * w, y = -20; const drift = (r() - 0.5) * 1.4;
    ctx.beginPath(); ctx.moveTo(x, y);
    while (y < h + 20) { const nx = x + (r() - 0.5 + drift * 0.3) * 120 * (w / 1080), ny = y + lerp(40, 140, r()) * (w / 1080); ctx.quadraticCurveTo(x + (r() - 0.5) * 80, (y + ny) / 2, nx, ny); x = nx; y = ny; }
    ctx.strokeStyle = `rgba(${colour},${alpha * lerp(0.3, 1, r())})`; ctx.lineWidth = lerp(0.6, 3.2, r() ** 2) * (w / 1080); ctx.stroke();
  }
  ctx.restore();
}

const PRESETS = {
  'sky-room'(ctx, w, h, r) {
    const s = w / 1080;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#7f9bc9'); sky.addColorStop(0.22, '#9db7dc'); sky.addColorStop(0.5, '#b9b0d4'); sky.addColorStop(0.78, '#f6cf9e'); sky.addColorStop(1, '#e9d3b8');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    const sunX = w * lerp(0.35, 0.65, r()), sunY = h * 0.42;
    glow(ctx, sunX, sunY, w * 0.95, [[0, 'rgba(255,244,214,.95)'], [0.08, 'rgba(251,236,192,.75)'], [0.3, 'rgba(246,207,158,.35)'], [1, 'rgba(246,207,158,0)']]);
    godRays(ctx, sunX, sunY, w, h, r, { count: 14, spread: Math.PI * 2, from: 0, alpha: 0.1, colour: '255,240,205' });
    // distant cloud banks, then nearer cumulus framing the light
    for (let i = 0; i < 5; i++) cumulus(ctx, r() * w, h * lerp(0.62, 0.76, r()), lerp(260, 420, r()) * s, r, { sunX, sunY, light: 0.8 });
    cumulus(ctx, w * lerp(-0.05, 0.12, r()), h * lerp(0.2, 0.3, r()), 620 * s, r, { sunX, sunY });
    cumulus(ctx, w * lerp(0.88, 1.05, r()), h * lerp(0.14, 0.26, r()), 560 * s, r, { sunX, sunY });
    for (let i = 0; i < 4; i++) cumulus(ctx, w * (i / 3) + (r() - 0.5) * 120 * s, h * lerp(0.9, 1.0, r()), lerp(520, 720, r()) * s, r, { sunX, sunY });
    dust(ctx, w, h, r, 70, [0.25, 0.85]);
    vignette(ctx, w, h, 0.22, '60,52,90'); grain(ctx, w, h, 0.05);
  },
  'canopy-dusk'(ctx, w, h, r) {
    const s = w / 1080; const hz = h * 0.6;
    const sky = ctx.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, '#4d5f8f'); sky.addColorStop(0.3, '#9db7dc'); sky.addColorStop(0.58, '#b9b0d4'); sky.addColorStop(0.85, '#f6cf9e'); sky.addColorStop(1, '#fbe2b4');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, hz + 2);
    const sunX = w * lerp(0.45, 0.65, r()), sunY = hz - h * 0.05;
    glow(ctx, sunX, sunY, w * 0.9, [[0, 'rgba(255,246,220,1)'], [0.05, 'rgba(251,236,192,.9)'], [0.25, 'rgba(246,207,158,.35)'], [1, 'rgba(246,207,158,0)']]);
    godRays(ctx, sunX, sunY, w, h, r, { count: 11, spread: Math.PI * 0.9, from: -Math.PI / 2, alpha: 0.13 });
    cumulus(ctx, w * 0.18, h * 0.2, 520 * s, r, { sunX, sunY, light: 0.9 });
    cumulus(ctx, w * 0.9, h * 0.13, 440 * s, r, { sunX, sunY, light: 0.85 });
    cumulus(ctx, w * 0.55, h * 0.34, 300 * s, r, { sunX, sunY, light: 0.7 });
    // river below the horizon, carrying the sun
    const water = ctx.createLinearGradient(0, hz, 0, h);
    water.addColorStop(0, '#e9c48a'); water.addColorStop(0.25, '#8c6a5a'); water.addColorStop(1, '#141b2e');
    ctx.fillStyle = water; ctx.fillRect(0, hz, w, h - hz);
    for (let i = 0; i < 240; i++) {
      const t = r() ** 1.6, y = hz + t * (h - hz), spread = lerp(0.04, 0.4, t) * w;
      const x = sunX + (r() - 0.5) * spread * 2, len = lerp(8, 70, t) * s * (0.4 + r());
      ctx.fillStyle = `rgba(251,${Math.round(220 + r() * 30)},170,${lerp(0.8, 0.12, t) * r()})`;
      ctx.fillRect(x - len / 2, y, len, Math.max(1, 2 * s));
    }
    // canopy in aerial perspective: lavender far, navy near
    const rows = 4;
    for (let i = 0; i < rows; i++) {
      const t = i / (rows - 1);
      const base = hz - lerp(70, 6, t) * s;
      ridge(ctx, w, hz + 2 * s, r, { base, size: lerp(18, 34, t) * s, color: mix('#a59cc2', '#1c2340', t), jitter: lerp(14, 22, t) * s, rim: i === rows - 1 ? '251,226,170' : null });
      haze(ctx, w, base + 6 * s, 40 * s, 0.25, '246,207,158');
    }
    ctx.save(); ctx.globalAlpha = 0.22; ctx.translate(0, hz * 2); ctx.scale(1, -0.3);
    ridge(ctx, w, hz + 2, rng(7), { base: hz, size: 30 * s, color: '#1c2340', jitter: 20 * s }); ctx.restore();
    ctx.save(); ctx.translate(0, h * 0.14);
    ridge(ctx, w * 0.4, h, r, { base: h * 0.85, size: 90 * s, color: '#0d1222', jitter: 60 * s }); ctx.restore();
    palm(ctx, w * 0.08, h * 0.64, s * 0.95, r, '#0b1020');
    palm(ctx, w * 0.95, h * 0.7, s * 0.75, r, '#0b1020');
    vignette(ctx, w, h, 0.5); grain(ctx, w, h, 0.06);
  },
  sunburst(ctx, w, h, r) {
    const s = w / 1080; const cx = w / 2, cy = h * 0.42;
    ctx.fillStyle = '#141b2e'; ctx.fillRect(0, 0, w, h);
    const base = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.8);
    base.addColorStop(0, '#7d561d'); base.addColorStop(0.35, '#3b2414'); base.addColorStop(1, '#0a0f1c');
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    // radiating gilded rays, alternating long and short, as on a painted ceiling
    const n = 48;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, len = Math.max(w, h) * (i % 2 ? 0.55 : 0.95), half = (Math.PI / n) * (i % 2 ? 0.35 : 0.55);
      const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      g.addColorStop(0, 'rgba(251,236,192,.55)'); g.addColorStop(0.35, 'rgba(226,182,96,.28)'); g.addColorStop(1, 'rgba(168,120,46,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a - half) * len, cy + Math.sin(a - half) * len); ctx.lineTo(cx + Math.cos(a + half) * len, cy + Math.sin(a + half) * len); ctx.fill();
    }
    glow(ctx, cx, cy, w * 0.5, [[0, 'rgba(255,248,226,1)'], [0.12, 'rgba(251,236,192,.9)'], [0.35, 'rgba(226,182,96,.35)'], [1, 'rgba(226,182,96,0)']]);
    // ring of clouds around the opening, lit from the centre
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + r() * 0.3, d = Math.max(w, h) * lerp(0.42, 0.55, r());
      cumulus(ctx, cx + Math.cos(a) * d * 0.9, cy + Math.sin(a) * d, lerp(380, 520, r()) * s, r, { sunX: cx, sunY: cy, light: 0.75, shadow: '120,100,140', body: '240,226,205' });
    }
    dust(ctx, w, h, r, 90);
    vignette(ctx, w, h, 0.65); grain(ctx, w, h, 0.07);
  },
  gallery(ctx, w, h, r) {
    const s = w / 1080;
    const wall = ctx.createLinearGradient(0, 0, 0, h);
    wall.addColorStop(0, '#2a2219'); wall.addColorStop(0.18, '#5f5345'); wall.addColorStop(0.5, '#6e604e'); wall.addColorStop(0.82, '#4a3f33'); wall.addColorStop(1, '#1a140e');
    ctx.fillStyle = wall; ctx.fillRect(0, 0, w, h);
    veins(ctx, w, h, r, { count: 10, colour: '233,223,204', alpha: 0.08 });
    // cornice band at the top
    const cg = ctx.createLinearGradient(0, 0, 0, 70 * s);
    cg.addColorStop(0, '#1f1912'); cg.addColorStop(0.35, '#b9a98f'); cg.addColorStop(0.5, '#e9dfcc'); cg.addColorStop(0.7, '#8f7f68'); cg.addColorStop(1, 'rgba(60,50,40,0)');
    ctx.fillStyle = cg; ctx.fillRect(0, 0, w, 70 * s);
    // picture light from above: a warm cone onto the wall
    const lx = w / 2, ly = 60 * s;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const cone = ctx.createRadialGradient(lx, ly, 0, lx, h * 0.45, h * 0.6);
    cone.addColorStop(0, 'rgba(255,214,150,.6)'); cone.addColorStop(0.4, 'rgba(255,196,110,.2)'); cone.addColorStop(1, 'rgba(255,196,110,0)');
    ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(lx - 60 * s, ly); ctx.lineTo(lx + 60 * s, ly); ctx.lineTo(lx + w * 0.62, h); ctx.lineTo(lx - w * 0.62, h); ctx.fill();
    ctx.restore();
    glow(ctx, lx, ly + 10 * s, 160 * s, [[0, 'rgba(255,240,205,.9)'], [0.3, 'rgba(255,214,150,.3)'], [1, 'rgba(255,214,150,0)']]);
    ctx.fillStyle = '#c9973f'; ctx.fillRect(lx - 80 * s, ly - 6 * s, 160 * s, 8 * s); // the brass lamp
    // dado rail
    const dy = h * 0.86;
    const dg = ctx.createLinearGradient(0, dy, 0, dy + 26 * s);
    dg.addColorStop(0, '#3d3328'); dg.addColorStop(0.4, '#cdbfa6'); dg.addColorStop(1, '#3d3328');
    ctx.fillStyle = dg; ctx.fillRect(0, dy, w, 26 * s);
    ctx.fillStyle = 'rgba(10,6,2,.35)'; ctx.fillRect(0, dy + 26 * s, w, h - dy);
    // side shadows go to navy
    const side = ctx.createLinearGradient(0, 0, w, 0);
    side.addColorStop(0, 'rgba(10,15,28,.6)'); side.addColorStop(0.3, 'rgba(10,15,28,0)'); side.addColorStop(0.7, 'rgba(10,15,28,0)'); side.addColorStop(1, 'rgba(10,15,28,.45)');
    ctx.fillStyle = side; ctx.fillRect(0, 0, w, h);
    dust(ctx, w, h, r, 40, [0.1, 0.7]);
    grain(ctx, w, h, 0.08);
  },
  velvet(ctx, w, h, r) {
    const s = w / 1080;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#141b2e'); g.addColorStop(0.5, '#0d1324'); g.addColorStop(1, '#0a0f1c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // one warm source from above, a soft halo
    glow(ctx, w / 2, -h * 0.08, h * 0.75, [[0, 'rgba(255,214,150,.26)'], [0.45, 'rgba(201,151,63,.08)'], [1, 'rgba(201,151,63,0)']]);
    dust(ctx, w, h, r, 26, [0.02, 0.5]);
    vignette(ctx, w, h, 0.5); grain(ctx, w, h, 0.06);
  },
  nocturne(ctx, w, h, r) {
    const s = w / 1080;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a0f1c'); g.addColorStop(0.55, '#141b2e'); g.addColorStop(1, '#0a0f1c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) cumulus(ctx, r() * w, h * lerp(0.1, 0.5, r()), lerp(380, 620, r()) * s, r, { light: 0.12, shadow: '10,15,28', body: '60,72,110', rim: '120,110,150' });
    for (let i = 0; i < 80; i++) softPuff(ctx, r() * w, r() * h * 0.5, lerp(1, 2.4, r()) * s, '244,236,220', r() * 0.7);
    // a single candle: halo and a vertical pillar of light
    const cx = w / 2, cy = h * 0.74;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const pillar = ctx.createLinearGradient(cx - 90 * s, 0, cx + 90 * s, 0);
    pillar.addColorStop(0, 'rgba(255,196,110,0)'); pillar.addColorStop(0.5, 'rgba(255,214,150,.22)'); pillar.addColorStop(1, 'rgba(255,196,110,0)');
    ctx.fillStyle = pillar; ctx.fillRect(cx - 90 * s, 0, 180 * s, cy);
    ctx.restore();
    glow(ctx, cx, cy, w * 0.75, [[0, 'rgba(255,240,205,.95)'], [0.04, 'rgba(255,214,150,.75)'], [0.2, 'rgba(255,196,110,.22)'], [1, 'rgba(255,196,110,0)']]);
    dust(ctx, w, h, r, 110, [0.25, 0.95]);
    vignette(ctx, w, h, 0.55); grain(ctx, w, h, 0.07);
  },
  marble(ctx, w, h, r) {
    ctx.fillStyle = '#efe6d6'; ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.4, h * 0.25, 0, w / 2, h / 2, Math.max(w, h) * 0.85);
    g.addColorStop(0, 'rgba(255,250,240,.75)'); g.addColorStop(0.6, 'rgba(233,223,204,.2)'); g.addColorStop(1, 'rgba(185,169,143,.4)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    veins(ctx, w, h, r, { count: 18, colour: '160,140,110', alpha: 0.22 });
    veins(ctx, w, h, r, { count: 6, colour: '201,151,63', alpha: 0.12 });
    grain(ctx, w, h, 0.05, 'multiply');
  },
  sienna(ctx, w, h, r) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#b27546'); g.addColorStop(0.45, '#9a5b32'); g.addColorStop(0.75, '#5a3519'); g.addColorStop(1, '#3b2414');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.lineCap = 'round';
    for (let i = 0; i < 260; i++) { // brush texture
      const x = r() * w, y = r() * h, l = lerp(40, 220, r()) * (w / 1080), a = -0.5 + (r() - 0.5) * 0.4;
      ctx.strokeStyle = r() < 0.5 ? `rgba(255,214,150,${r() * 0.06})` : `rgba(40,20,8,${r() * 0.08})`;
      ctx.lineWidth = lerp(2, 10, r()) * (w / 1080);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
    }
    glow(ctx, w * 0.3, h * 0.2, w, [[0, 'rgba(255,214,150,.25)'], [1, 'rgba(255,214,150,0)']]); // varnish
    vignette(ctx, w, h, 0.5, '30,18,8'); grain(ctx, w, h, 0.08);
  },
};

/** Returns a cached canvas of the atmosphere at the requested size. */
export function atmosphere(preset = 'sky-room', seed = 7, w = 1080, h = 1350) {
  const name = PRESETS[preset] ? preset : LEGACY[preset] || 'sky-room';
  const key = `${name}|${seed}|${w}x${h}`;
  if (cache.has(key)) return cache.get(key);
  const c = makeCanvas(w, h); const ctx = c.getContext('2d');
  PRESETS[name](ctx, w, h, rng(seed * 7919 + 13));
  if (cache.size > 24) cache.delete(cache.keys().next().value);
  cache.set(key, c);
  return c;
}
