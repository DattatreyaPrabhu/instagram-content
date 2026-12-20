// The shared design editor used by the Post Designer, Story Designer and Carousel Creator.
// Canvas preview + DOM overlay for selection, move, resize, crop-pan and snapping;
// an Add panel, a Templates panel, a Layers panel, and context-sensitive properties.
import { h, clear, icon, button, clone, uid, debounce, toast } from './ui.js';
import { swatches, resolveColour, formats } from './brand.js';
import { draw, prepare, boxes, ORNAMENTS, TONE_NAMES, thumbnail } from './render.js';
import { ATMOSPHERES } from './atmosphere.js';
import { pickAsset } from './asset-picker.js';
import { TYPE_STYLES } from '@templates/typography-systems/type-styles.js';
import { text as textLayer, image as imageLayer, video as videoLayer, shade, rule, border, frame, shape, logo, ornament } from '@templates/shared-layers.js';

const SNAP = 10;
const MARGIN = 96;

export function createEditor({ doc, onChange, templates = [], onTemplate, allowVideo = false, safeZone = null, gridCrop = false, slide = null, formatChoices = null }) {
  let current = clone(doc);
  let selected = null;
  let history = [JSON.stringify(current)], hIndex = 0;
  let showSlots = true, showGuides = true;
  let slideInfo = slide;

  // ---------- DOM ----------
  const canvas = h('canvas', { class: 'stage-canvas', 'aria-label': 'Design canvas' });
  const overlay = h('div', { class: 'stage-overlay', tabindex: 0 });
  const guides = h('div', { class: 'stage-guides' });
  const zones = h('div', { class: 'stage-zones' });
  const frame = h('div', { class: 'stage-frame' }, canvas, zones, guides, overlay);
  const stageInfo = h('div', { class: 'stage-info' });
  const stageTools = h('div', { class: 'stage-tools' },
    button('', () => undo(), { icon: 'undo', variant: 'ghost icon', title: 'Undo (Ctrl+Z)' }),
    button('', () => redo(), { icon: 'redo', variant: 'ghost icon', title: 'Redo (Ctrl+Shift+Z)' }),
    h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: true, onchange: (e) => { showSlots = e.target.checked; render(); } }), 'Photo slots'),
    (safeZone || gridCrop) ? h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: true, onchange: (e) => { showGuides = e.target.checked; paintZones(); } }), safeZone ? 'Safe zones' : 'Profile-grid crop') : null,
    stageInfo);
  const stage = h('div', { class: 'stage' }, h('div', { class: 'stage-inner' }, frame), stageTools);
  const left = h('aside', { class: 'panel left' });
  const right = h('aside', { class: 'panel right' });
  const el = h('div', { class: 'workspace' }, left, stage, right);

  // ---------- rendering ----------
  let scale = 1;
  function fit() {
    const box = stage.querySelector('.stage-inner').getBoundingClientRect();
    if (!box.width) return;
    scale = Math.min((box.width - 48) / current.width, (box.height - 48) / current.height);
    const w = Math.round(current.width * scale), hgt = Math.round(current.height * scale);
    frame.style.width = `${w}px`; frame.style.height = `${hgt}px`;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(hgt * dpr);
    canvas.style.width = `${w}px`; canvas.style.height = `${hgt}px`;
    render(); paintZones();
  }
  function render() {
    const ctx = canvas.getContext('2d');
    const s = canvas.width / current.width;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    draw(ctx, current, { editor: true, showSlots, slide: slideInfo });
    paintSelection();
    stageInfo.textContent = `${current.width} × ${current.height}`;
  }
  async function renderAsync() { await prepare(current); render(); }

  function paintZones() {
    clear(zones);
    if (!showGuides) return;
    const pct = (v, total) => `${(v / total) * 100}%`;
    if (safeZone) {
      zones.append(h('div', { class: 'zone', style: { top: 0, height: pct(safeZone.top, current.height) } }, h('span', {}, 'Profile & close buttons')),
        h('div', { class: 'zone', style: { bottom: 0, height: pct(safeZone.bottom, current.height) } }, h('span', {}, 'Reply bar & stickers')));
    }
    if (gridCrop && current.height > current.width) {
      // The profile grid shows posts at 3:4. A 4:5 post loses a strip from each side.
      const cropW = current.height * 0.75, off = (current.width - cropW) / 2;
      if (off > 0) zones.append(h('div', { class: 'zone side', style: { left: 0, width: pct(off, current.width) } }), h('div', { class: 'zone side', style: { right: 0, width: pct(off, current.width) } }));
    }
  }

  function paintSelection() {
    clear(overlay);
    const l = layer(selected);
    if (!l || l.hidden) return;
    const b = boxes.get(l.id) || l;
    const box = h('div', { class: `sel ${l.locked ? 'locked' : ''}`, style: { left: `${b.x * scale}px`, top: `${b.y * scale}px`, width: `${b.w * scale}px`, height: `${b.h * scale}px` } });
    if (!l.locked) {
      const hs = l.type === 'text' ? ['w', 'e'] : l.type === 'line' ? ['w', 'e'] : ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
      hs.forEach((d) => box.append(h('span', { class: `handle ${d}`, dataset: { handle: d } })));
    }
    box.append(h('span', { class: 'sel-label' }, l.name || l.type));
    overlay.append(box);
  }

  // ---------- model helpers ----------
  const layer = (id) => current.layers.find((l) => l.id === id);
  function changed({ commitNow = false, rerenderPanels = false } = {}) {
    render();
    if (commitNow) commit(); else commitSoon();
    if (rerenderPanels) panels();
    onChange?.(current);
  }
  function commit() {
    const snap = JSON.stringify(current);
    if (snap === history[hIndex]) return;
    history = history.slice(0, hIndex + 1); history.push(snap); if (history.length > 120) history.shift(); hIndex = history.length - 1;
  }
  const commitSoon = debounce(commit, 450);
  function restore(i) { hIndex = i; current = JSON.parse(history[i]); if (!layer(selected)) selected = null; renderAsync(); panels(); onChange?.(current); }
  const undo = () => { commitSoon.flush(); if (hIndex > 0) restore(hIndex - 1); };
  const redo = () => { if (hIndex < history.length - 1) restore(hIndex + 1); };

  function addLayer(l) {
    current.layers.push(l); selected = l.id;
    renderAsync(); changed({ commitNow: true, rerenderPanels: true });
  }
  function removeLayer(id) {
    current.layers = current.layers.filter((l) => l.id !== id);
    if (selected === id) selected = null;
    changed({ commitNow: true, rerenderPanels: true });
  }
  function duplicateLayer(id) {
    const l = layer(id); if (!l) return;
    const copy = { ...clone(l), id: uid(l.type[0]), x: l.x + 24, y: l.y + 24, name: `${l.name || l.type} copy` };
    current.layers.splice(current.layers.indexOf(l) + 1, 0, copy); selected = copy.id;
    changed({ commitNow: true, rerenderPanels: true });
  }
  function moveLayer(id, dir) {
    const i = current.layers.findIndex((l) => l.id === id); if (i < 0) return;
    const [l] = current.layers.splice(i, 1);
    const j = dir === 'front' ? current.layers.length : dir === 'back' ? 0 : Math.max(0, Math.min(current.layers.length, i + dir));
    current.layers.splice(j, 0, l);
    changed({ commitNow: true, rerenderPanels: true });
  }
  async function chooseMedia(l) {
    const a = await pickAsset({ kinds: l.type === 'video' ? ['video'] : ['image'], category: l.type === 'logo' ? 'logos' : '', title: l.type === 'logo' ? 'Choose a logo file' : l.type === 'video' ? 'Choose a video clip' : 'Choose a photograph' });
    if (!a) return;
    l.assetId = a.id; l.zoom = 1; l.ox = 0; l.oy = 0;
    if (l.type === 'logo') l.variant = 'file';
    await renderAsync(); changed({ commitNow: true, rerenderPanels: true });
  }

  // ---------- pointer interaction ----------
  function hit(px, py) {
    for (let i = current.layers.length - 1; i >= 0; i--) {
      const l = current.layers[i];
      if (l.hidden || l.locked) continue;
      const b = boxes.get(l.id) || l;
      const pad = l.type === 'line' ? 8 : 0;
      if (px >= b.x && px <= b.x + b.w && py >= b.y - pad && py <= b.y + b.h + pad) {
        // full-canvas shades are rarely what you mean to grab: skip them unless nothing else is there
        if (l.type === 'gradient' && l.w >= current.width && l.h >= current.height) continue;
        return l;
      }
    }
    return current.layers.slice().reverse().find((l) => !l.hidden && !l.locked && l.type === 'gradient') || null;
  }
  function toDoc(e) { const r = frame.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]; }

  let drag = null;
  overlay.addEventListener('pointerdown', (e) => {
    overlay.focus();
    const [px, py] = toDoc(e);
    const handle = e.target.dataset?.handle;
    let l = layer(selected);
    if (!handle) { l = hit(px, py); selected = l?.id || null; panels(); render(); }
    if (!l || l.locked) return;
    const b = boxes.get(l.id) || l;
    drag = { id: l.id, handle, px, py, start: { x: l.x, y: l.y, w: l.w, h: b.h, ox: l.ox || 0, oy: l.oy || 0, size: l.size }, pan: !handle && (e.shiftKey || e.altKey) && (l.type === 'image' || l.type === 'video') && l.assetId };
    overlay.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  overlay.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const l = layer(drag.id); if (!l) return;
    const [px, py] = toDoc(e);
    const dx = px - drag.px, dy = py - drag.py, s = drag.start;
    clear(guides);
    if (drag.pan) {
      l.ox = Math.max(-1, Math.min(1, s.ox - dx / (l.w * 0.5)));
      l.oy = Math.max(-1, Math.min(1, s.oy - dy / (l.h * 0.5)));
    } else if (!drag.handle) {
      let nx = s.x + dx, ny = s.y + dy;
      const w = s.w, hh = s.h;
      [nx] = snapAxis(nx, w, current.width, 'x');
      [ny] = snapAxis(ny, hh, current.height, 'y');
      l.x = Math.round(nx); l.y = Math.round(ny);
    } else {
      const d = drag.handle; let { x, y, w } = s; let hh = s.h;
      if (d.includes('e')) w = Math.max(20, s.w + dx);
      if (d.includes('s')) hh = Math.max(20, s.h + dy);
      if (d.includes('w')) { w = Math.max(20, s.w - dx); x = s.x + s.w - w; }
      if (d.includes('n')) { hh = Math.max(20, s.h - dy); y = s.y + s.h - hh; }
      if ((l.type === 'logo' || l.type === 'ornament' || e.shiftKey) && d.length === 2) { const r = s.w / s.h; if (Math.abs(dx) > Math.abs(dy)) { hh = w / r; if (d.includes('n')) y = s.y + s.h - hh; } else { w = hh * r; if (d.includes('w')) x = s.x + s.w - w; } }
      Object.assign(l, { x: Math.round(x), w: Math.round(w) });
      if (l.type !== 'text') Object.assign(l, { y: Math.round(y), h: Math.round(l.type === 'line' ? l.h : hh) });
    }
    render();
  });
  const endDrag = () => { if (drag) { drag = null; clear(guides); changed({ commitNow: true, rerenderPanels: true }); } };
  overlay.addEventListener('pointerup', endDrag);
  overlay.addEventListener('pointercancel', endDrag);
  overlay.addEventListener('dblclick', (e) => {
    const [px, py] = toDoc(e); const l = hit(px, py); if (!l) return;
    selected = l.id;
    if (['image', 'video', 'logo'].includes(l.type)) chooseMedia(l);
    else { panels(); right.querySelector('textarea')?.focus(); }
  });

  function snapAxis(pos, size, total, axis) {
    const targets = [[total / 2, pos + size / 2, 'c'], [MARGIN, pos, 's'], [total - MARGIN, pos + size, 'e'], [0, pos, 's'], [total, pos + size, 'e']];
    for (const [t, v, kind] of targets) {
      if (Math.abs(t - v) < SNAP) {
        const np = kind === 'c' ? t - size / 2 : kind === 's' ? t : t - size;
        guides.append(h('div', { class: `guide ${axis}`, style: axis === 'x' ? { left: `${t * scale}px` } : { top: `${t * scale}px` } }));
        return [np, true];
      }
    }
    return [pos, false];
  }

  function onKey(e) {
    if (!el.isConnected) return;
    const tag = document.activeElement?.tagName;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || document.querySelector('.overlay')) return;
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    const l = layer(selected); if (!l) return;
    if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateLayer(l.id); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeLayer(l.id); }
    else if (e.key === 'Escape') { selected = null; panels(); render(); }
    else if (e.key.startsWith('Arrow') && !l.locked) {
      e.preventDefault(); const n = e.shiftKey ? 10 : 1;
      if (e.key === 'ArrowLeft') l.x -= n; if (e.key === 'ArrowRight') l.x += n; if (e.key === 'ArrowUp') l.y -= n; if (e.key === 'ArrowDown') l.y += n;
      changed({ rerenderPanels: false });
    }
  }
  document.addEventListener('keydown', onKey);
  const ro = new ResizeObserver(() => fit());
  ro.observe(stage);

  // ---------- controls ----------
  const num = (label, obj, key, { step = 1, min, max } = {}) => h('label', { class: 'mini' }, h('span', {}, label),
    h('input', { class: 'input', type: 'number', value: Math.round((obj[key] ?? 0) * 100) / 100, step, min, max, oninput: (e) => { obj[key] = parseFloat(e.target.value) || 0; changed(); } }));
  const range = (label, obj, key, min, max, step = 1, fmt = (v) => v) => {
    const out = h('output', {}, fmt(obj[key] ?? min));
    return h('label', { class: 'field range' }, h('span', {}, label, out),
      h('input', { type: 'range', min, max, step, value: obj[key] ?? min, oninput: (e) => { obj[key] = parseFloat(e.target.value); out.textContent = fmt(obj[key]); changed(); } }));
  };
  const sel = (label, obj, key, options, after) => h('label', { class: 'field' }, h('span', {}, label),
    h('select', { class: 'input', onchange: (e) => { obj[key] = e.target.value; after?.(); changed({ commitNow: true, rerenderPanels: !!after }); } },
      options.map(([v, t]) => h('option', { value: v, selected: String(obj[key]) === String(v) }, t))));
  const toggle = (label, obj, key) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!obj[key], onchange: (e) => { obj[key] = e.target.checked; changed({ commitNow: true }); } }), label);
  function colour(label, obj, key) {
    const custom = h('input', { type: 'color', value: resolveColour(obj[key], '#000000'), oninput: (e) => { obj[key] = e.target.value; mark(); changed(); }, title: 'Custom colour' });
    const btns = swatches().map((s) => h('button', { class: 'sw', style: { background: s.gilt ? 'var(--gilt)' : s.hex }, title: `${s.name} (${s.hex})`, 'aria-label': s.name, dataset: { token: s.token },
      onclick: () => { obj[key] = s.token; custom.value = s.hex; mark(); changed({ commitNow: true }); } }));
    function mark() { btns.forEach((b) => b.classList.toggle('on', b.dataset.token === obj[key])); }
    mark();
    return h('div', { class: 'field' }, h('span', {}, label), h('div', { class: 'swatches' }, btns, custom));
  }

  // ---------- panels ----------
  let leftTab = 'add';
  function panels() { paintLeft(); paintRight(); }

  function paintLeft() {
    clear(left);
    const tabs = [['add', 'Add'], ['templates', 'Templates'], ['layers', 'Layers']];
    left.append(h('div', { class: 'tabs', role: 'tablist' }, tabs.map(([id, label]) => h('button', { role: 'tab', class: leftTab === id ? 'on' : '', 'aria-selected': leftTab === id, onclick: () => { leftTab = id; paintLeft(); } }, label))));
    const body = h('div', { class: 'panel-body' }); left.append(body);
    if (leftTab === 'add') {
      const cx = current.width / 2;
      body.append(h('h4', {}, 'Text'),
        h('div', { class: 'type-list' }, Object.entries(TYPE_STYLES).map(([key, s]) => h('button', { class: 'type-item', onclick: () => addLayer(textLayer(key, key === 'eyebrow' || key === 'caption' ? 'Label text' : key === 'numeral' ? '01' : key === 'body' ? 'Write a short paragraph here.' : 'Your words here', { x: MARGIN, y: Math.round(current.height * 0.4), w: current.width - MARGIN * 2 })) },
          h('span', { style: { fontFamily: s.font === 'display' ? 'var(--font-display)' : 'var(--font-text)', fontStyle: s.italic ? 'italic' : 'normal', fontWeight: s.weight, textTransform: s.uppercase ? 'uppercase' : 'none', letterSpacing: `${s.tracking}em`, fontSize: s.font === 'display' ? '22px' : '12px' } }, s.label)))),
        h('h4', {}, 'Media'),
        h('div', { class: 'add-grid' },
          button('Photograph', () => { const l = imageLayer({ x: MARGIN, y: MARGIN, w: current.width - MARGIN * 2, h: Math.round(current.height * 0.5) }); addLayer(l); chooseMedia(l); }, { icon: 'image' }),
          allowVideo ? button('Video clip', () => { const l = videoLayer({ x: 0, y: 0, w: current.width, h: current.height }); addLayer(l); chooseMedia(l); }, { icon: 'film' }) : null,
          button('Full-bleed photo', () => { const l = imageLayer({ x: 0, y: 0, w: current.width, h: current.height }); current.layers.unshift(l); selected = l.id; changed({ commitNow: true, rerenderPanels: true }); chooseMedia(l); }, { icon: 'image' }),
          button('Arched photo', () => { const w = Math.round(current.width * 0.5); const l = imageLayer({ x: Math.round(cx - w / 2), y: 140, w, h: Math.round(w * 1.22), shape: 'arch' }); addLayer(l); chooseMedia(l); }, { icon: 'image' })),
        h('h4', {}, 'Brand'),
        h('div', { class: 'add-grid' },
          button('Monogram', () => addLayer(logo({ x: cx - 40, y: 80, w: 80, h: 80 })), { icon: 'sparkle' }),
          button('Wordmark', () => addLayer(logo({ variant: 'wordmark', x: cx - 260, y: 80, w: 520, h: 60 })), { icon: 'text' }),
          button('Lockup', () => addLayer(logo({ variant: 'lockup', x: cx - 200, y: 80, w: 400, h: 180 })), { icon: 'sparkle' }),
          button('Logo file', () => { const l = logo({ variant: 'file', x: cx - 120, y: 80, w: 240, h: 120 }); addLayer(l); chooseMedia(l); }, { icon: 'upload' })),
        h('h4', {}, 'Shapes and accents'),
        h('div', { class: 'add-grid' },
          button('Gold rule', () => addLayer(rule({ x: cx - 36, y: Math.round(current.height / 2) })), { icon: 'text' }),
          button('Gilt frame', () => addLayer(frame({ x: 40, y: 40, w: current.width - 80, h: current.height - 80 })), { icon: 'shape' }),
          button('Border', () => addLayer(border({ x: 40, y: 40, w: current.width - 80, h: current.height - 80, color: '$gold', opacity: 0.5 })), { icon: 'shape' }),
          button('Double border', () => addLayer(border({ x: 56, y: 56, w: current.width - 112, h: current.height - 112, color: '$gold', double: true, opacity: 0.6 })), { icon: 'shape' }),
          button('Shade (gradient)', () => addLayer(shade({ w: current.width, h: current.height })), { icon: 'layers' }),
          button('Panel', () => addLayer(shape({ x: MARGIN, y: Math.round(current.height * 0.55), w: current.width - MARGIN * 2, h: 360, fill: '$navy', fillAlpha: 0.7 })), { icon: 'shape' }),
          button('Pill button', () => addLayer(shape({ name: 'Button', x: cx - 250, y: Math.round(current.height * 0.7), w: 500, h: 100, radius: 50, fill: '$gold' })), { icon: 'shape' }),
          ...ORNAMENTS.map((k) => button(k[0].toUpperCase() + k.slice(1), () => addLayer(ornament({ kind: k, x: cx - (k === 'divider' ? 120 : 40), y: Math.round(current.height / 2) - 40, w: k === 'divider' ? 240 : 80, h: 80 })), { icon: 'sparkle' }))));
    } else if (leftTab === 'templates') {
      if (!templates.length) body.append(h('p', { class: 'muted' }, 'No templates for this format.'));
      const list = h('div', { class: 'template-list' }); body.append(list);
      templates.forEach(async (t) => {
        const img = h('img', { alt: '' });
        const item = h('button', { class: 'template-item', onclick: () => onTemplate?.(t), title: t.description },
          h('div', { class: 'thumb' }, img), h('div', {}, h('strong', {}, t.name), h('small', {}, t.category || t.role || '')));
        list.append(item);
        img.src = await thumbnail(t.build(), 160, { slide: { n: 1, total: 6 } });
      });
    } else {
      const list = h('ol', { class: 'layer-list' });
      current.layers.slice().reverse().forEach((l) => {
        list.append(h('li', { class: `${selected === l.id ? 'on' : ''} ${l.hidden ? 'dim' : ''}`, onclick: () => { selected = l.id; panels(); render(); } },
          h('span', { class: 'lt' }, l.type === 'text' ? (l.text || '').slice(0, 28) || 'Text' : l.name || l.type),
          h('span', { class: 'la' },
            button('', (e) => { e.stopPropagation(); l.hidden = !l.hidden; changed({ commitNow: true, rerenderPanels: true }); }, { icon: l.hidden ? 'eyeOff' : 'eye', variant: 'ghost icon xs', title: l.hidden ? 'Show' : 'Hide' }),
            button('', (e) => { e.stopPropagation(); l.locked = !l.locked; changed({ commitNow: true, rerenderPanels: true }); }, { icon: 'lock', variant: `ghost icon xs ${l.locked ? 'on' : ''}`, title: l.locked ? 'Unlock' : 'Lock' }),
            button('', (e) => { e.stopPropagation(); moveLayer(l.id, 1); }, { icon: 'up', variant: 'ghost icon xs', title: 'Bring forward' }),
            button('', (e) => { e.stopPropagation(); moveLayer(l.id, -1); }, { icon: 'down', variant: 'ghost icon xs', title: 'Send backward' }))));
      });
      body.append(list, h('p', { class: 'hint' }, 'Top of the list is in front. Shift-drag a photograph to reposition it inside its frame.'));
    }
  }

  function paintRight() {
    clear(right);
    const l = layer(selected);
    const body = h('div', { class: 'panel-body' }); right.append(body);
    if (!l) return docProps(body);
    body.append(h('div', { class: 'panel-head' }, h('h3', {}, l.name || l.type),
      h('div', { class: 'row' },
        button('', () => duplicateLayer(l.id), { icon: 'copy', variant: 'ghost icon', title: 'Duplicate (Ctrl+D)' }),
        button('', () => removeLayer(l.id), { icon: 'trash', variant: 'ghost icon', title: 'Delete' }),
        button('', () => { selected = null; panels(); render(); }, { icon: 'close', variant: 'ghost icon', title: 'Deselect' }))));
    const T = PROPS[l.type]; T && T(body, l);
    body.append(h('h4', {}, 'Position'),
      h('div', { class: 'grid4' }, num('X', l, 'x'), num('Y', l, 'y'), num('W', l, 'w'), l.type === 'text' ? null : num('H', l, 'h')),
      h('div', { class: 'row align-row' },
        button('', () => { l.x = MARGIN; changed({ commitNow: true, rerenderPanels: true }); }, { icon: 'left', variant: 'ghost icon', title: 'Align to left margin' }),
        button('Centre', () => { l.x = Math.round((current.width - l.w) / 2); changed({ commitNow: true, rerenderPanels: true }); }, { variant: 'ghost' }),
        button('', () => { l.x = current.width - MARGIN - l.w; changed({ commitNow: true, rerenderPanels: true }); }, { icon: 'right', variant: 'ghost icon', title: 'Align to right margin' }),
        button('Middle', () => { const b = boxes.get(l.id) || l; l.y = Math.round((current.height - b.h) / 2); changed({ commitNow: true, rerenderPanels: true }); }, { variant: 'ghost' })),
      range('Opacity', l, 'opacity', 0, 1, 0.01, (v) => `${Math.round(v * 100)}%`),
      h('div', { class: 'row' },
        button('To front', () => moveLayer(l.id, 'front'), { variant: 'ghost' }), button('To back', () => moveLayer(l.id, 'back'), { variant: 'ghost' }),
        toggle('Locked', l, 'locked')),
      h('label', { class: 'field' }, h('span', {}, 'Layer name'), h('input', { class: 'input', value: l.name || '', oninput: (e) => { l.name = e.target.value; changed(); } })));
  }

  const PROPS = {
    text(body, l) {
      body.append(
        h('label', { class: 'field' }, h('span', {}, 'Text'), h('textarea', { class: 'input', rows: 4, value: l.text, oninput: (e) => { l.text = e.target.value; changed(); } }),
          h('small', { class: 'hint' }, 'Tokens: {name} {handle} {website} {bookingUrl} {location}', slideInfo ? ' {n} {total}' : '')),
        sel('Text style', l, 'style', Object.entries(TYPE_STYLES).map(([k, s]) => [k, s.label]), () => { const { label, color, ...s } = TYPE_STYLES[l.style]; Object.assign(l, s); }),
        sel('Typeface', l, 'font', [['display', 'Cormorant Garamond (display)'], ['text', 'Cormorant Garamond (body)'], ['caps', 'Cinzel (labels, capitals)']]),
        range('Size', l, 'size', 12, 460, 1, (v) => `${v}px`),
        h('div', { class: 'row' },
          sel('Weight', l, 'weight', [[300, 'Light'], [400, 'Regular'], [500, 'Medium']]),
          h('div', { class: 'field' }, h('span', {}, 'Align'), h('div', { class: 'seg' }, ['left', 'center', 'right'].map((a) => h('button', { class: l.align === a ? 'on' : '', onclick: () => { l.align = a; changed({ commitNow: true, rerenderPanels: true }); } }, a[0].toUpperCase() + a.slice(1)))))),
        h('div', { class: 'row' }, toggle('Italic', l, 'italic'), toggle('Capitals', l, 'uppercase')),
        range('Letter spacing', l, 'tracking', -0.06, 0.6, 0.005, (v) => `${v.toFixed(3)} em`),
        range('Line height', l, 'lineHeight', 0.8, 2.2, 0.01, (v) => v.toFixed(2)),
        colour('Colour', l, 'color'));
    },
    image(body, l) { pictureProps(body, l); },
    video(body, l) {
      body.append(h('p', { class: 'note' }, 'Video reference: the Studio exports this clip\u2019s still frame for planning and approval. The moving clip itself is added in Instagram (or your editor).'));
      pictureProps(body, l);
    },
    shape(body, l) {
      body.append(sel('Shape', l, 'shape', [['rect', 'Rectangle'], ['ellipse', 'Ellipse'], ['arch', 'Arch']]),
        colour('Fill', l, 'fill'), range('Fill opacity', l, 'fillAlpha', 0, 1, 0.01, (v) => `${Math.round(v * 100)}%`),
        colour('Outline', l, 'stroke'), range('Outline width', l, 'strokeWidth', 0, 12, 0.5), toggle('Dashed outline', l, 'dashed'),
        range('Corner radius', l, 'radius', 0, 300, 1));
    },
    gradient(body, l) {
      body.append(sel('Direction', l, 'direction', [['down', 'Darker at the bottom'], ['up', 'Darker at the top'], ['left', 'Darker on the left'], ['right', 'Darker on the right'], ['radial', 'Vignette']]),
        colour('From', l, 'from'), range('From opacity', l, 'fromAlpha', 0, 1, 0.01, (v) => `${Math.round(v * 100)}%`),
        colour('To', l, 'to'), range('To opacity', l, 'toAlpha', 0, 1, 0.01, (v) => `${Math.round(v * 100)}%`),
        range('Start', l, 'start', 0, 0.95, 0.01, (v) => `${Math.round(v * 100)}%`));
    },
    line(body, l) { body.append(colour('Colour', l, 'color'), range('Thickness', l, 'h', 1, 12, 0.5, (v) => `${v}px`)); },
    border(body, l) {
      if (l.style === 'gilt') body.append(range('Frame width', l, 'width', 6, 60, 1), toggle('Beaded rim', l, 'beads'), toggle('Corner rosettes', l, 'rosettes'));
      else body.append(colour('Colour', l, 'color'), range('Line width', l, 'width', 0.5, 12, 0.5), toggle('Double line', l, 'double'), range('Gap', l, 'gap', 4, 40, 1));
      body.append(
        range('Inset from edge', { inset: l.x }, 'inset', 0, 200, 1), h('p', { class: 'hint' }, 'Set the inset to make the border symmetric.'));
      body.lastChild.previousSibling.querySelector('input').addEventListener('input', (e) => { const v = +e.target.value; Object.assign(l, { x: v, y: v, w: current.width - v * 2, h: current.height - v * 2 }); render(); });
    },
    logo(body, l) {
      body.append(sel('Version', l, 'variant', [['monogram', 'Monogram'], ['wordmark', 'Wordmark'], ['lockup', 'Monogram + wordmark'], ['file', 'Logo file from library']], () => { if (l.variant !== 'file') l.assetId = null; else chooseMedia(l); }),
        l.variant === 'file' ? button(l.assetId ? 'Replace logo file' : 'Choose logo file', () => chooseMedia(l), { icon: 'image' }) : colour('Colour', l, 'color'));
    },
    ornament(body, l) { body.append(sel('Ornament', l, 'kind', ORNAMENTS.map((k) => [k, k[0].toUpperCase() + k.slice(1)])), colour('Colour', l, 'color')); },
  };

  function pictureProps(body, l) {
    body.append(
      h('div', { class: 'row' }, button(l.assetId ? 'Replace' : 'Choose from library', () => chooseMedia(l), { icon: l.type === 'video' ? 'film' : 'image', variant: 'primary' }),
        l.assetId ? button('Remove', () => { l.assetId = null; changed({ commitNow: true, rerenderPanels: true }); }, { variant: 'ghost' }) : null),
      h('label', { class: 'field' }, h('span', {}, 'Slot label (shown while empty)'), h('input', { class: 'input', value: l.placeholder || '', oninput: (e) => { l.placeholder = e.target.value; changed(); } })),
      sel('Frame shape', l, 'shape', [['rect', 'Rectangle'], ['arch', 'Arch'], ['oval', 'Oval'], ['circle', 'Circle']]),
      l.shape === 'rect' ? range('Corner radius', l, 'radius', 0, 200, 1) : null,
      h('h4', {}, 'Crop'),
      range('Zoom', l, 'zoom', 1, 3, 0.01, (v) => `${Math.round(v * 100)}%`),
      range('Horizontal focus', l, 'ox', -1, 1, 0.01, (v) => (v < -0.05 ? 'left' : v > 0.05 ? 'right' : 'centre')),
      range('Vertical focus', l, 'oy', -1, 1, 0.01, (v) => (v < -0.05 ? 'top' : v > 0.05 ? 'bottom' : 'centre')),
      h('p', { class: 'hint' }, 'Or shift-drag the photograph on the canvas.'),
      sel('Tone', l, 'tone', TONE_NAMES.map((t) => [t, t[0].toUpperCase() + t.slice(1)])),
      h('div', { class: 'row' },
        button('Fill canvas', () => { Object.assign(l, { x: 0, y: 0, w: current.width, h: current.height }); changed({ commitNow: true, rerenderPanels: true }); }, { variant: 'ghost' }),
        button('Full width', () => { Object.assign(l, { x: 0, w: current.width }); changed({ commitNow: true, rerenderPanels: true }); }, { variant: 'ghost' })));
  }

  function docProps(body) {
    const b = current.background || (current.background = { kind: 'solid', color: '$navy' });
    body.append(h('div', { class: 'panel-head' }, h('h3', {}, 'Canvas')), h('p', { class: 'hint' }, 'Select a layer to edit it. Double-click a photo slot to fill it.'));
    if (formatChoices) {
      body.append(h('label', { class: 'field' }, h('span', {}, 'Format'), h('select', { class: 'input', onchange: (e) => {
        const f = formats[e.target.value]; const dy = f.height - current.height;
        current.layers.forEach((l) => { if (l.h >= current.height - 2 && l.y <= 2) l.h = f.height; else if (l.y > current.height / 2) l.y += dy; });
        Object.assign(current, { format: e.target.value, width: f.width, height: f.height }); fit(); changed({ commitNow: true, rerenderPanels: true });
      } }, formatChoices.map((k) => h('option', { value: k, selected: current.format === k }, formats[k].label)))));
    }
    body.append(sel('Background', b, 'kind', [['solid', 'Solid colour'], ['gradient', 'Gradient'], ['atmosphere', 'Atmosphere (procedural)'], ['image', 'Photograph']], () => {
      if (b.kind === 'gradient') Object.assign(b, { from: b.from || '$navyPanel', to: b.to || '$navy', angle: b.angle ?? 180 });
      if (b.kind === 'atmosphere') Object.assign(b, { preset: b.preset || 'sky-room', seed: b.seed || 7 });
      if (b.kind === 'solid') b.color = b.color || '$navy';
      if (b.kind === 'image' && !b.assetId) pickAsset({ title: 'Choose a background photograph' }).then(async (a) => { if (a) { b.assetId = a.id; await renderAsync(); changed({ commitNow: true, rerenderPanels: true }); } });
    }));
    if (b.kind === 'solid') body.append(colour('Colour', b, 'color'));
    if (b.kind === 'gradient') body.append(colour('From', b, 'from'), colour('To', b, 'to'), range('Angle', b, 'angle', 0, 360, 1, (v) => `${v}°`));
    if (b.kind === 'atmosphere') body.append(sel('Scene', b, 'preset', Object.entries(ATMOSPHERES)),
      h('div', { class: 'row' }, num('Variation', b, 'seed'), button('Shuffle', () => { b.seed = Math.floor(Math.random() * 999); changed({ commitNow: true, rerenderPanels: true }); }, { icon: 'sparkle', variant: 'ghost' })),
      h('p', { class: 'hint' }, 'Atmospheres are illustrations for text-led posts. For showcase posts, use real photography.'));
    if (b.kind === 'image') body.append(button(b.assetId ? 'Replace photograph' : 'Choose photograph', async () => { const a = await pickAsset({}); if (a) { b.assetId = a.id; await renderAsync(); changed({ commitNow: true, rerenderPanels: true }); } }, { icon: 'image' }),
      range('Zoom', b, 'zoom', 1, 3, 0.01), range('Horizontal focus', b, 'ox', -1, 1, 0.01), range('Vertical focus', b, 'oy', -1, 1, 0.01));
    body.append(h('h4', {}, 'Layers'), h('p', { class: 'muted small' }, `${current.layers.length} layers · ${current.layers.filter((l) => (l.type === 'image' || l.type === 'video') && !l.assetId).length} empty photo slots`));
  }

  // ---------- public API ----------
  panels();
  renderAsync().then(() => requestAnimationFrame(fit));
  return {
    el,
    getDoc: () => current,
    setDoc(d, { keepHistory = false, slide: s } = {}) {
      current = clone(d); selected = null; if (s !== undefined) slideInfo = s;
      if (!keepHistory) { history = [JSON.stringify(current)]; hIndex = 0; }
      panels(); renderAsync().then(fit);
    },
    setSlide(s) { slideInfo = s; render(); },
    setTemplates(t) { templates = t; if (leftTab === 'templates') paintLeft(); },
    refresh: () => renderAsync(),
    destroy() { document.removeEventListener('keydown', onKey); ro.disconnect(); },
  };
}
