// Procedural, photographic-feeling backgrounds: layered canopy in morning mist,
// golden river light, night forest, raw-cotton paper. They give text-led posts depth
// before real photography exists, and stay useful afterwards for quotes and FAQs.
// Deterministic: the same preset + seed always draws the same picture.

export const ATMOSPHERES = {
  'dawn-mist': 'Canopy in morning mist',
  'river-gold': 'Golden hour on the river',
  'canopy-night': 'Night in the forest',
  'forest-light': 'Light through the canopy',
  paper: 'Raw-cotton paper',
  clay: 'River clay',
};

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
function vignette(ctx, w, h, alpha = 0.45, color = '14,23,18') {
  const g = ctx.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.8);
  g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(1, `rgba(${color},${alpha})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

/** One ridge of canopy crowns, filled down to the bottom of the frame. */
function ridge(ctx, w, h, r, { base, size, color, jitter = 40, texture = 0, light = '242,236,224' }) {
  const tops = [];
  ctx.fillStyle = color; ctx.beginPath();
  ctx.rect(-10, base, w + 20, h - base + 10);
  let x = -60;
  while (x < w + 60) {
    const emergent = r() < 0.08;
    const rad = size * lerp(0.55, 1.15, r()) * (emergent ? 1.5 : 1);
    const cy = base - r() * jitter - (emergent ? rad * 0.6 : 0);
    // a crown is a cluster of 3–5 overlapping lobes, like a real tree top
    const lobes = 4 + Math.floor(r() * 4);
    for (let i = 0; i < lobes; i++) {
      const lx = x + (r() - 0.5) * rad * 1.2, ly = cy + (r() - 0.3) * rad * 0.55, lr = rad * lerp(0.32, 0.62, r());
      ctx.moveTo(lx + lr, ly); ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      // broken, leafy edge: small satellite clusters around the lobe's upper rim
      for (let k = 0; k < 3; k++) { const a = Math.PI * (1.05 + r() * 0.9), sr = lr * lerp(0.18, 0.32, r()); const sx = lx + Math.cos(a) * lr * 0.92, sy = ly + Math.sin(a) * lr * 0.92; ctx.moveTo(sx + sr, sy); ctx.arc(sx, sy, sr, 0, Math.PI * 2); }
      tops.push([lx, ly, lr]);
    }
    if (emergent) { ctx.rect(x - rad * 0.04, cy, rad * 0.08, base - cy + 5); }
    x += rad * lerp(0.7, 1.2, r());
  }
  ctx.fill();
  if (texture > 0) { // top-lit foliage clumps
    for (const [lx, ly, lr] of tops) {
      for (let k = 0; k < 7; k++) {
        const a = Math.PI * (1.1 + r() * 0.8), d = lr * r() * 0.8, cr = lr * lerp(0.12, 0.28, r());
        ctx.fillStyle = `rgba(${light},${texture * lerp(0.4, 1, r())})`;
        ctx.beginPath(); ctx.arc(lx + Math.cos(a) * d, ly + Math.sin(a) * d, cr, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

function mistBand(ctx, w, y, height, alpha, color = '242,236,224') {
  const g = ctx.createLinearGradient(0, y - height, 0, y + height * 0.6);
  g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(0.6, `rgba(${color},${alpha})`); g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g; ctx.fillRect(0, y - height, w, height * 1.6);
}

function palm(ctx, x, y, s, r, color) {
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineCap = 'round';
  // trunk
  ctx.lineWidth = 9 * s; ctx.beginPath(); ctx.moveTo(x + 40 * s, y + 900 * s); ctx.quadraticCurveTo(x + 10 * s, y + 450 * s, x, y); ctx.stroke();
  const fronds = 9;
  for (let i = 0; i < fronds; i++) {
    const a = -Math.PI + (i / (fronds - 1)) * Math.PI + (r() - 0.5) * 0.2;
    const len = (220 + r() * 90) * s;
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len * 0.55 + len * 0.45;
    const cx = x + Math.cos(a) * len * 0.5, cy = y + Math.sin(a) * len * 0.6 - 30 * s;
    ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
    // leaflets along the frond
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

const PRESETS = {
  'dawn-mist'(ctx, w, h, r) {
    const s = w / 1080;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#9aa596'); sky.addColorStop(0.35, '#cfd1c2'); sky.addColorStop(0.55, '#eadcbc'); sky.addColorStop(1, '#d9d6c4');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    const sun = ctx.createRadialGradient(w * 0.66, h * 0.36, 0, w * 0.66, h * 0.36, w * 0.7);
    sun.addColorStop(0, 'rgba(255,236,190,.95)'); sun.addColorStop(0.12, 'rgba(250,224,170,.55)'); sun.addColorStop(1, 'rgba(250,224,170,0)');
    ctx.fillStyle = sun; ctx.fillRect(0, 0, w, h);
    const layers = 6;
    for (let i = 0; i < layers; i++) {
      const t = i / (layers - 1);
      const base = h * lerp(0.42, 0.9, t ** 1.15);
      ridge(ctx, w, h, r, { base, size: lerp(38, 150, t) * s, color: mix('#a9b09c', '#0e1712', t ** 0.8), jitter: lerp(20, 80, t) * s, texture: lerp(0.05, 0.035, t), light: '236,226,196' });
      if (i < layers - 1) mistBand(ctx, w, base + 30 * s, lerp(90, 160, t) * s, lerp(0.75, 0.4, t));
    }
    palm(ctx, w * 0.12, h * 0.62, s * 1.1, r, '#0b130e');
    palm(ctx, w * 0.93, h * 0.7, s * 0.85, r, '#0b130e');
    vignette(ctx, w, h, 0.35); grain(ctx, w, h, 0.07);
  },
  'river-gold'(ctx, w, h, r) {
    const s = w / 1080; const hz = h * 0.56;
    const sky = ctx.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, '#2d3a2c'); sky.addColorStop(0.45, '#8c6a43'); sky.addColorStop(0.85, '#e7b874'); sky.addColorStop(1, '#f6d69c');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, hz + 2);
    const sunX = w * 0.58, sunY = hz - h * 0.035;
    const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, w * 0.75);
    glow.addColorStop(0, 'rgba(255,240,200,1)'); glow.addColorStop(0.05, 'rgba(255,220,150,.85)'); glow.addColorStop(0.3, 'rgba(240,170,90,.25)'); glow.addColorStop(1, 'rgba(240,170,90,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    // water
    const water = ctx.createLinearGradient(0, hz, 0, h);
    water.addColorStop(0, '#d9a564'); water.addColorStop(0.3, '#7a5634'); water.addColorStop(1, '#1d2219');
    ctx.fillStyle = water; ctx.fillRect(0, hz, w, h - hz);
    // shimmer under the sun
    for (let i = 0; i < 260; i++) {
      const y = hz + (r() ** 1.6) * (h - hz);
      const spread = lerp(0.04, 0.42, (y - hz) / (h - hz)) * w;
      const x = sunX + (r() - 0.5) * spread * 2;
      const len = lerp(8, 70, (y - hz) / (h - hz)) * s * (0.4 + r());
      ctx.fillStyle = `rgba(255,${Math.round(200 + r() * 40)},150,${lerp(0.75, 0.15, (y - hz) / (h - hz)) * r()})`;
      ctx.fillRect(x - len / 2, y, len, Math.max(1, 2 * s));
    }
    // far treeline and its reflection
    ctx.save(); ridge(ctx, w, hz + 4 * s, r, { base: hz, size: 16 * s, color: '#25281c', jitter: 10 * s }); ctx.restore();
    ctx.fillStyle = '#25281c'; ctx.fillRect(0, hz, w, 3 * s);
    ctx.save(); ctx.globalAlpha = 0.25; ctx.translate(0, hz * 2); ctx.scale(1, -0.35);
    ridge(ctx, w, hz + 2, rng(7), { base: hz, size: 16 * s, color: '#25281c', jitter: 10 * s }); ctx.restore();
    mistBand(ctx, w, hz - 6 * s, 50 * s, 0.35, '255,225,170');
    // near bank foliage, bottom left
    ctx.save(); ctx.translate(0, h * 0.12);
    ridge(ctx, w * 0.42, h, r, { base: h * 0.86, size: 90 * s, color: '#101611', jitter: 60 * s }); ctx.restore();
    palm(ctx, w * 0.08, h * 0.66, s * 0.95, r, '#0d130f');
    vignette(ctx, w, h, 0.5); grain(ctx, w, h, 0.07);
  },
  'canopy-night'(ctx, w, h, r) {
    const s = w / 1080;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0b1410'); sky.addColorStop(0.5, '#15241c'); sky.addColorStop(1, '#0a110d');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    const moon = ctx.createRadialGradient(w * 0.78, h * 0.16, 0, w * 0.78, h * 0.16, w * 0.6);
    moon.addColorStop(0, 'rgba(220,225,205,.35)'); moon.addColorStop(0.08, 'rgba(200,210,190,.12)'); moon.addColorStop(1, 'rgba(200,210,190,0)');
    ctx.fillStyle = moon; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(242,236,224,${r() * 0.5})`; ctx.fillRect(r() * w, r() * h * 0.4, 1.6 * s, 1.6 * s); }
    for (let i = 0; i < 4; i++) {
      const t = i / 3; const base = h * lerp(0.45, 0.85, t);
      ridge(ctx, w, h, r, { base, size: lerp(50, 140, t) * s, color: mix('#1f3327', '#060b08', t), jitter: 60 * s, texture: 0.025, light: '200,215,190' });
      mistBand(ctx, w, base + 20 * s, 120 * s, 0.08, '200,215,190');
    }
    for (let i = 0; i < 46; i++) {
      const x = r() * w, y = h * lerp(0.5, 0.95, r()), rad = lerp(6, 22, r()) * s;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, 'rgba(255,230,150,.9)'); g.addColorStop(0.25, 'rgba(227,205,150,.35)'); g.addColorStop(1, 'rgba(227,205,150,0)');
      ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    vignette(ctx, w, h, 0.6, '4,8,6'); grain(ctx, w, h, 0.08);
  },
  'forest-light'(ctx, w, h, r) {
    const s = w / 1080;
    const base = ctx.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, '#2c3d27'); base.addColorStop(0.5, '#1a2a1c'); base.addColorStop(1, '#0d1610');
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    const sx = w * 0.62, sy = h * 0.18;
    for (let i = 0; i < 7; i++) { // god rays
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(lerp(0.15, 0.9, i / 6) + (r() - 0.5) * 0.1);
      const g = ctx.createLinearGradient(0, 0, 0, h * 1.2); g.addColorStop(0, 'rgba(255,230,170,.22)'); g.addColorStop(1, 'rgba(255,230,170,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-10 * s, 0); ctx.lineTo(10 * s, 0); ctx.lineTo(lerp(40, 120, r()) * s, h * 1.2); ctx.lineTo(-lerp(40, 120, r()) * s, h * 1.2); ctx.fill(); ctx.restore();
    }
    for (let i = 0; i < 90; i++) { // bokeh
      const d = Math.hypot(r() * 0.6, r() * 0.6);
      const x = sx + (r() - 0.5) * w * 1.1, y = sy + (r() - 0.4) * h * 0.6, rad = lerp(8, 60, r()) * s;
      ctx.fillStyle = `rgba(${r() < 0.6 ? '255,226,160' : '200,220,160'},${lerp(0.25, 0.04, d) * r()})`;
      ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
    }
    ctx.save(); ctx.translate(w, 0); ctx.rotate(Math.PI); ridge(ctx, w, h, r, { base: h * 0.82, size: 120 * s, color: '#0a120c', jitter: 80 * s }); ctx.restore();
    vignette(ctx, w, h, 0.55, '6,10,7'); grain(ctx, w, h, 0.07);
  },
  paper(ctx, w, h, r) {
    ctx.fillStyle = '#ece3d1'; ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.4, h * 0.3, 0, w / 2, h / 2, Math.max(w, h) * 0.8);
    g.addColorStop(0, 'rgba(255,250,240,.6)'); g.addColorStop(1, 'rgba(180,160,120,.18)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 1;
    for (let i = 0; i < 900; i++) { // cotton fibres
      const x = r() * w, y = r() * h, l = 4 + r() * 18, a = r() * Math.PI;
      ctx.strokeStyle = r() < 0.5 ? `rgba(120,95,60,${r() * 0.08})` : `rgba(255,255,250,${r() * 0.25})`;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 4, y + Math.sin(a) * l * 0.5 + (r() - 0.5) * 4, x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
    }
    grain(ctx, w, h, 0.05, 'multiply');
  },
  clay(ctx, w, h, r) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#b47448'); g.addColorStop(0.55, '#8e5332'); g.addColorStop(1, '#4f3422');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) { const y = r() * h; mistBand(ctx, w, y, (40 + r() * 120) * (w / 1080), 0.05, '255,220,180'); }
    vignette(ctx, w, h, 0.4, '40,24,14'); grain(ctx, w, h, 0.09);
  },
};

/** Returns a cached canvas of the atmosphere at the requested size. */
export function atmosphere(preset = 'dawn-mist', seed = 7, w = 1080, h = 1350) {
  const key = `${preset}|${seed}|${w}x${h}`;
  if (cache.has(key)) return cache.get(key);
  const c = makeCanvas(w, h); const ctx = c.getContext('2d');
  (PRESETS[preset] || PRESETS['dawn-mist'])(ctx, w, h, rng(seed * 7919 + 13));
  if (cache.size > 24) cache.delete(cache.keys().next().value);
  cache.set(key, c);
  return c;
}
