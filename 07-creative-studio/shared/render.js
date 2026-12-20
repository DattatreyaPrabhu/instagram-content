// The design renderer. A design document (see 05-design-templates/shared-layers.js)
// is drawn to a 2D canvas in its own pixel space; the caller scales the context.
// Used by every editor preview, thumbnails, the library and PNG export, so what you
// see is exactly what you export.
import { FONTS, resolveColour, withAlpha, fillTokens, identity } from './brand.js';
import { atmosphere } from './atmosphere.js';
import { resolveAssetURL } from './assets.js';
import { fontString, measure, wrapLines, pad2 } from './text-layout.js';

const media = new Map(); // assetId → { el, w, h } | { error }

function loadImage(url) {
  return new Promise((resolve, reject) => { const i = new Image(); i.decoding = 'async'; i.onload = () => resolve(i); i.onerror = reject; i.src = url; });
}
function loadVideoFrame(url) {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.playsInline = true;
    v.onloadeddata = () => { v.currentTime = Math.min(0.5, (v.duration || 1) / 3); };
    v.onseeked = () => { const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0); resolve(c); };
    v.onerror = reject; v.src = url;
  });
}

export async function loadMedia(assetId, kind = 'image') {
  if (!assetId) return null;
  if (media.has(assetId)) return media.get(assetId);
  const entry = {};
  try {
    const url = await resolveAssetURL(assetId);
    if (!url) throw new Error('missing');
    const el = kind === 'video' ? await loadVideoFrame(url) : await loadImage(url);
    Object.assign(entry, { el, w: el.naturalWidth || el.width, h: el.naturalHeight || el.height });
  } catch { entry.error = true; }
  media.set(assetId, entry);
  return entry;
}
export const forgetMedia = (id) => media.delete(id);

const fontsReady = new Set();
async function ensureFonts(doc) {
  if (typeof document === 'undefined' || !document.fonts) return;
  const want = new Set();
  for (const l of doc.layers) if (l.type === 'text') want.add(fontString({ ...l, size: 40 }, FONTS));
  want.add(`italic 400 40px ${FONTS.display}`); want.add(`500 40px ${FONTS.text}`);
  await Promise.all([...want].filter((f) => !fontsReady.has(f)).map((f) => document.fonts.load(f).then(() => fontsReady.add(f)).catch(() => {})));
}

/** Load fonts and every picture a document needs. Call before draw(). */
export async function prepare(doc) {
  await ensureFonts(doc);
  const jobs = doc.layers.filter((l) => (l.type === 'image' || l.type === 'video' || l.type === 'logo') && l.assetId).map((l) => loadMedia(l.assetId, l.type === 'video' ? 'video' : 'image'));
  if (doc.background?.kind === 'image' && doc.background.assetId) jobs.push(loadMedia(doc.background.assetId));
  await Promise.all(jobs);
}

/** Layout boxes of the last draw, by layer id (used for selection and hit-testing). */
export const boxes = new Map();

export function draw(ctx, doc, opts = {}) {
  const { slide, editor = false, showSlots = true } = opts;
  const W = doc.width, H = doc.height;
  const tokens = slide ? { n: pad2(slide.n), total: pad2(slide.total) } : { n: '01', total: '01' };
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  drawBackground(ctx, doc.background || { kind: 'solid', color: '$ink' }, W, H);
  for (const l of doc.layers) {
    if (l.hidden) continue;
    ctx.save();
    ctx.globalAlpha = l.opacity ?? 1;
    try { LAYER[l.type]?.(ctx, l, { W, H, tokens, editor, showSlots }); } catch (e) { console.warn('layer draw failed', l.type, e); }
    ctx.restore();
    if (l.type !== 'text') boxes.set(l.id, { x: l.x, y: l.y, w: l.w, h: l.h });
  }
  ctx.restore();
}

function coverDraw(ctx, m, x, y, w, h, zoom = 1, ox = 0, oy = 0) {
  const s = Math.max(w / m.w, h / m.h) * Math.max(1, zoom);
  const dw = m.w * s, dh = m.h * s;
  const ex = dw - w, ey = dh - h;
  ctx.drawImage(m.el, x - ex / 2 - (ox * ex) / 2, y - ey / 2 - (oy * ey) / 2, dw, dh);
}

function drawBackground(ctx, b, W, H) {
  if (b.kind === 'gradient') {
    const a = ((b.angle ?? 180) - 90) * (Math.PI / 180);
    const r = Math.abs(W * Math.cos(a)) / 2 + Math.abs(H * Math.sin(a)) / 2;
    const g = ctx.createLinearGradient(W / 2 - Math.cos(a) * r, H / 2 - Math.sin(a) * r, W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r);
    g.addColorStop(0, resolveColour(b.from)); g.addColorStop(1, resolveColour(b.to));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  } else if (b.kind === 'atmosphere') {
    ctx.drawImage(atmosphere(b.preset, b.seed, W, H), 0, 0, W, H);
  } else if (b.kind === 'image' && media.get(b.assetId)?.el) {
    ctx.fillStyle = resolveColour('$ink'); ctx.fillRect(0, 0, W, H);
    coverDraw(ctx, media.get(b.assetId), 0, 0, W, H, b.zoom, b.ox, b.oy);
  } else {
    ctx.fillStyle = resolveColour(b.color || '$ink'); ctx.fillRect(0, 0, W, H);
  }
}

export function shapePath(ctx, shape, x, y, w, h, radius = 0) {
  ctx.beginPath();
  if (shape === 'oval' || shape === 'ellipse' || shape === 'circle') ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  else if (shape === 'arch') { const r = w / 2; ctx.moveTo(x, y + h); ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); }
  else if (radius > 0 && ctx.roundRect) ctx.roundRect(x, y, w, h, Math.min(radius, w / 2, h / 2));
  else ctx.rect(x, y, w, h);
}

const TONES = { natural: 'none', warm: 'sepia(.18) saturate(1.08) contrast(1.04)', mono: 'grayscale(1) contrast(1.08)', faded: 'contrast(.88) brightness(1.06) saturate(.8)', deep: 'contrast(1.12) saturate(.92) brightness(.92)' };

function drawPicture(ctx, l, env) {
  const m = l.assetId ? media.get(l.assetId) : null;
  shapePath(ctx, l.shape, l.x, l.y, l.w, l.h, l.radius);
  if (m?.el) {
    ctx.save(); ctx.clip();
    if (TONES[l.tone] && l.tone !== 'natural') ctx.filter = TONES[l.tone];
    coverDraw(ctx, m, l.x, l.y, l.w, l.h, l.zoom, l.ox, l.oy);
    ctx.restore();
    if (env.editor && l.type === 'video') badge(ctx, l, 'VIDEO');
  } else if (env.editor && env.showSlots) {
    ctx.save(); ctx.clip();
    const big = l.w * l.h > env.W * env.H * 0.6;
    ctx.fillStyle = `rgba(242,236,224,${big ? 0.04 : 0.09})`; ctx.fillRect(l.x, l.y, l.w, l.h);
    ctx.strokeStyle = `rgba(242,236,224,${big ? 0.035 : 0.07})`; ctx.lineWidth = 2;
    for (let i = -l.h; i < l.w; i += 28) { ctx.beginPath(); ctx.moveTo(l.x + i, l.y + l.h); ctx.lineTo(l.x + i + l.h, l.y); ctx.stroke(); }
    ctx.restore();
    ctx.save(); shapePath(ctx, l.shape, l.x + 1, l.y + 1, l.w - 2, l.h - 2, l.radius); ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(227,205,150,.7)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    const label = (l.type === 'video' ? '▶ ' : '') + (l.placeholder || 'Photograph');
    ctx.font = `500 ${Math.max(16, Math.min(24, l.w / 22))}px ${FONTS.text}`;
    ctx.fillStyle = 'rgba(242,236,224,.85)'; ctx.textAlign = 'center';
    const cy = l.y + (l.shape === 'arch' ? l.h * 0.55 : l.h / 2);
    const lines = wrapLines(ctx, label.toUpperCase(), l.w - 60, 20, 0.1);
    lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, l.x + l.w / 2, cy + (i - (lines.length - 1) / 2) * 30));
    ctx.font = `400 15px ${FONTS.text}`; ctx.fillStyle = 'rgba(242,236,224,.55)';
    ctx.fillText('Double-click to choose from the library', l.x + l.w / 2, cy + lines.length * 15 + 30);
  }
}
function badge(ctx, l, label) {
  ctx.save(); ctx.font = `500 18px ${FONTS.text}`; const w = ctx.measureText(label).width + 28;
  ctx.fillStyle = 'rgba(14,23,18,.75)'; ctx.fillRect(l.x + 20, l.y + 20, w, 34);
  ctx.fillStyle = '#e3cd96'; ctx.fillText(label, l.x + 34, l.y + 44); ctx.restore();
}

function drawText(ctx, l, env) {
  const size = l.size || 36;
  ctx.font = fontString(l, FONTS);
  ctx.fillStyle = resolveColour(l.color, '#f2ece0');
  let str = fillTokens(l.text, env.tokens);
  if (l.uppercase) str = str.toUpperCase();
  const tracking = l.tracking || 0;
  const native = 'letterSpacing' in ctx;
  if (native) ctx.letterSpacing = `${tracking * size}px`;
  const lines = wrapLines(ctx, str, l.w, size, native ? 0 : tracking);
  const lh = size * (l.lineHeight || 1.2);
  ctx.textBaseline = 'alphabetic';
  lines.forEach((line, i) => {
    const width = measure(ctx, line, size, native ? 0 : tracking) - (native ? tracking * size : 0);
    let x = l.x;
    if (l.align === 'center') x = l.x + (l.w - width) / 2;
    else if (l.align === 'right') x = l.x + l.w - width;
    const y = l.y + i * lh + (lh - size) / 2 + size * 0.8;
    if (native || Math.abs(tracking) < 0.02) { ctx.textAlign = 'left'; ctx.fillText(line, x, y); }
    else { for (const ch of line) { ctx.fillText(ch, x, y); x += ctx.measureText(ch).width + tracking * size; } }
  });
  if (native) ctx.letterSpacing = '0px';
  boxes.set(l.id, { x: l.x, y: l.y, w: l.w, h: Math.max(lh * lines.length, size) });
}

function drawMonogram(ctx, x, y, w, h, colour) {
  const r = Math.min(w, h) / 2, cx = x + w / 2, cy = y + h / 2;
  ctx.strokeStyle = colour; ctx.fillStyle = colour;
  ctx.lineWidth = Math.max(1.2, r * 0.035);
  ctx.beginPath(); ctx.arc(cx, cy, r - ctx.lineWidth, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = Math.max(0.8, r * 0.018);
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2); ctx.stroke();
  ctx.font = `italic 300 ${r * 1.15}px ${FONTS.display}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(identity.monogram || 'R', cx, cy + r * 0.36);
}

const LAYER = {
  image: drawPicture,
  video: drawPicture,
  text: drawText,
  shape(ctx, l) {
    shapePath(ctx, l.shape, l.x, l.y, l.w, l.h, l.radius);
    if (l.fill) { ctx.fillStyle = withAlpha(l.fill, l.fillAlpha ?? 1); ctx.fill(); }
    if (l.stroke && l.strokeWidth) { if (l.dashed) ctx.setLineDash([14, 10]); ctx.strokeStyle = resolveColour(l.stroke); ctx.lineWidth = l.strokeWidth; ctx.stroke(); }
  },
  gradient(ctx, l) {
    const { x, y, w, h } = l; const st = l.start ?? 0;
    const a = withAlpha(l.from, l.fromAlpha ?? 0), b = withAlpha(l.to, l.toAlpha ?? 1);
    let g;
    if (l.direction === 'radial') { g = ctx.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * st * 0.5, x + w / 2, y + h / 2, Math.max(w, h) * 0.75); }
    else {
      const d = { down: [0, 0, 0, 1], up: [0, 1, 0, 0], right: [0, 0, 1, 0], left: [1, 0, 0, 0] }[l.direction || 'down'];
      g = ctx.createLinearGradient(x + d[0] * w, y + d[1] * h, x + d[2] * w, y + d[3] * h);
      g.addColorStop(0, a); g.addColorStop(Math.min(0.99, st), a);
    }
    if (l.direction === 'radial') g.addColorStop(0, a);
    g.addColorStop(1, b);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  },
  line(ctx, l) { ctx.fillStyle = resolveColour(l.color); ctx.fillRect(l.x, l.y, l.w, Math.max(1, l.h)); },
  border(ctx, l) {
    ctx.strokeStyle = resolveColour(l.color); ctx.lineWidth = l.width || 1.5;
    const i = (l.width || 1.5) / 2;
    ctx.strokeRect(l.x + i, l.y + i, l.w - 2 * i, l.h - 2 * i);
    if (l.double) { const g = l.gap || 10; ctx.lineWidth = Math.max(0.8, (l.width || 1.5) * 0.6); ctx.strokeRect(l.x + g, l.y + g, l.w - 2 * g, l.h - 2 * g); }
  },
  logo(ctx, l) {
    const colour = resolveColour(l.color, '#c4a15a');
    const m = l.assetId ? media.get(l.assetId) : null;
    if (m?.el) { const s = Math.min(l.w / m.w, l.h / m.h); ctx.drawImage(m.el, l.x + (l.w - m.w * s) / 2, l.y + (l.h - m.h * s) / 2, m.w * s, m.h * s); return; }
    if (l.variant === 'wordmark' || l.variant === 'lockup') {
      const markH = l.variant === 'lockup' ? l.h * 0.55 : 0;
      if (markH) drawMonogram(ctx, l.x + (l.w - markH) / 2, l.y, markH, markH, colour);
      const size = (l.h - markH) * (l.variant === 'lockup' ? 0.42 : 0.5);
      ctx.fillStyle = colour; ctx.font = `400 ${size}px ${FONTS.text}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${size * 0.42}px`;
      ctx.fillText(identity.name.toUpperCase(), l.x + l.w / 2 + size * 0.21, l.y + markH + (l.h - markH) / 2 + (markH ? size * 0.4 : 0));
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      return;
    }
    drawMonogram(ctx, l.x, l.y, l.w, l.h, colour);
  },
  ornament(ctx, l) {
    const c = resolveColour(l.color, '#c4a15a'); ctx.strokeStyle = c; ctx.fillStyle = c;
    const cx = l.x + l.w / 2, cy = l.y + l.h / 2, r = Math.min(l.w, l.h) / 2;
    ctx.lineWidth = Math.max(1, r * 0.04);
    if (l.kind === 'sun') {
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r1 = r * 0.36, r2 = i % 2 ? r * 0.7 : r; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); ctx.stroke(); }
    } else if (l.kind === 'dot') {
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2); ctx.stroke();
    } else if (l.kind === 'diamond') {
      ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.6, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r * 0.6, cy); ctx.closePath(); ctx.stroke();
    } else if (l.kind === 'leaf') {
      ctx.beginPath(); ctx.moveTo(cx, l.y + l.h); ctx.bezierCurveTo(l.x - r * 0.1, cy, cx - r * 0.2, l.y + r * 0.1, cx, l.y);
      ctx.bezierCurveTo(cx + r * 0.2, l.y + r * 0.1, l.x + l.w + r * 0.1, cy, cx, l.y + l.h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, l.y + l.h); ctx.lineTo(cx, l.y + r * 0.2); ctx.stroke();
    } else if (l.kind === 'divider') {
      ctx.fillRect(l.x, cy - 0.75, l.w * 0.4, 1.5); ctx.fillRect(l.x + l.w * 0.6, cy - 0.75, l.w * 0.4, 1.5);
      ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.18); ctx.lineTo(cx + r * 0.12, cy); ctx.lineTo(cx, cy + r * 0.18); ctx.lineTo(cx - r * 0.12, cy); ctx.closePath(); ctx.fill();
    }
  },
};

export const ORNAMENTS = ['sun', 'dot', 'diamond', 'leaf', 'divider'];
export const TONE_NAMES = Object.keys(TONES);

/** Render a document to a new canvas at the given scale. */
export async function renderToCanvas(doc, { scale = 1, slide, editor = false } = {}) {
  await prepare(doc);
  const c = document.createElement('canvas');
  c.width = Math.round(doc.width * scale); c.height = Math.round(doc.height * scale);
  const ctx = c.getContext('2d'); ctx.scale(scale, scale);
  draw(ctx, doc, { slide, editor });
  return c;
}

export async function exportPNG(doc, opts = {}) {
  const c = await renderToCanvas(doc, { scale: 1, ...opts, editor: false });
  return new Promise((resolve) => c.toBlob(resolve, 'image/png'));
}

export async function thumbnail(doc, width = 240, opts = {}) {
  const c = await renderToCanvas(doc, { scale: width / doc.width, editor: true, ...opts });
  return c.toDataURL('image/jpeg', 0.82);
}

/** Image layers with no picture chosen: shown as a warning before export. */
export const emptySlots = (doc) => doc.layers.filter((l) => (l.type === 'image' || l.type === 'video') && !l.assetId && !l.hidden && !/optional/i.test(l.placeholder || ''));
