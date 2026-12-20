// MODULE 02 — Carousel Creator. Multi-slide 4:5 carousels with automatic numbering,
// opening/closing layouts, reordering, a swipe preview, and per-slide or ZIP export.
import { zipSync } from 'fflate';
import { h, clear, button, modal, toast, debounce, slugify, clone, uid, icon, downloadBlob } from '../shared/ui.js';
import { createEditor } from '../shared/editor.js';
import { createProjectController, templateGallery } from '../shared/project-controller.js';
import { thumbnail, exportPNG } from '../shared/render.js';
import { slideLayouts, carouselSets, getTemplate } from '@templates/index.js';
import * as store from '../shared/store.js';
import { seriesById } from '../shared/data.js';

const freshIds = (d) => { d.layers.forEach((l) => { l.id = uid(l.type[0]); }); return d; };
const fromLayout = (layout) => ({ ...freshIds(layout.build()), role: layout.role, layout: layout.id });

export async function mount(root, params) {
  let slides = [];
  let active = 0;
  const strip = h('div', { class: 'slide-strip', role: 'list' });
  const tip = h('p', { class: 'hint strip-tip' });
  let editor;

  const ctrl = createProjectController({ module: 'carousel', thumbOf: (data) => data.slides[0], onLoad: async (p) => { slides = p.data.slides; active = 0; showSlide(); paintStrip(); } });
  const slideInfo = () => ({ n: active + 1, total: slides.length });
  const save = () => ctrl.update({ slides });

  editor = createEditor({
    doc: fromLayout(slideLayouts[0]), templates: slideLayouts, slide: { n: 1, total: 1 },
    onTemplate: (layout) => { slides[active] = fromLayout(layout); showSlide(); paintStrip(); save(); toast(`Layout applied to slide ${active + 1}`); },
    onChange: (d) => { slides[active] = d; save(); refreshThumb(); },
  });

  function showSlide() { editor.setDoc(slides[active], { slide: slideInfo() }); }
  const refreshThumb = debounce(async () => {
    const img = strip.querySelectorAll('.slide-thumb img')[active];
    if (img) img.src = await thumbnail(slides[active], 150, { slide: slideInfo() });
  }, 500);

  function paintStrip() {
    clear(strip);
    slides.forEach((s, i) => {
      const img = h('img', { alt: `Slide ${i + 1}` });
      thumbnail(s, 150, { slide: { n: i + 1, total: slides.length } }).then((src) => { img.src = src; });
      const item = h('div', { class: `slide-item ${i === active ? 'on' : ''}`, role: 'listitem', draggable: true,
        ondragstart: (e) => { e.dataTransfer.setData('text/plain', String(i)); item.classList.add('dragging'); },
        ondragend: () => item.classList.remove('dragging'),
        ondragover: (e) => { e.preventDefault(); item.classList.add('drop'); },
        ondragleave: () => item.classList.remove('drop'),
        ondrop: (e) => { e.preventDefault(); const from = +e.dataTransfer.getData('text/plain'); move(from, i); } },
        h('button', { class: 'slide-thumb', onclick: () => { active = i; showSlide(); paintStrip(); }, 'aria-label': `Edit slide ${i + 1}` }, img),
        h('div', { class: 'slide-meta' }, h('span', {}, String(i + 1).padStart(2, '0')), h('small', {}, s.role === 'opening' ? 'Opening' : s.role === 'closing' ? 'Closing' : (s.name || 'Slide'))),
        h('div', { class: 'slide-actions' },
          button('', () => move(i, i - 1), { icon: 'left', variant: 'ghost icon xs', title: 'Move left', disabled: i === 0 }),
          button('', () => { slides.splice(i + 1, 0, freshIds(clone(slides[i]))); active = i + 1; showSlide(); paintStrip(); save(); }, { icon: 'copy', variant: 'ghost icon xs', title: 'Duplicate slide' }),
          button('', () => { if (slides.length < 2) return toast('A carousel needs at least one slide', 'warn'); slides.splice(i, 1); active = Math.min(active, slides.length - 1); showSlide(); paintStrip(); save(); }, { icon: 'trash', variant: 'ghost icon xs', title: 'Delete slide' }),
          button('', () => move(i, i + 1), { icon: 'right', variant: 'ghost icon xs', title: 'Move right', disabled: i === slides.length - 1 })));
      strip.append(item);
    });
    strip.append(h('button', { class: 'slide-add', onclick: addSlide, disabled: slides.length >= 20, title: 'Add a slide (Instagram allows up to 20)' }, icon('plus', 22), h('span', {}, 'Add slide')));
    const tips = [];
    if (slides[0]?.role !== 'opening') tips.push('Start with an opening slide: it is the one people see in the feed.');
    if (slides.length > 1 && slides[slides.length - 1]?.role !== 'closing') tips.push('End with a closing slide carrying the call to action.');
    tip.textContent = tips.join(' ') || `${slides.length} slides · numbering updates automatically.`;
  }

  function move(from, to) {
    if (to < 0 || to >= slides.length || from === to) return;
    const [s] = slides.splice(from, 1); slides.splice(to, 0, s);
    active = to; showSlide(); paintStrip(); save();
  }

  function addSlide() {
    const grid = h('div', { class: 'gallery-row' });
    const m = modal({ title: 'Add a slide', wide: true, body: h('div', { class: 'gallery' }, grid) });
    slideLayouts.forEach((layout) => {
      const img = h('img', { alt: '' }); thumbnail(layout.build(), 170, { slide: { n: slides.length + 1, total: slides.length + 1 } }).then((s) => { img.src = s; });
      grid.append(h('button', { class: 'gallery-card', onclick: () => {
        const at = layout.role === 'closing' || slides[slides.length - 1]?.role !== 'closing' ? slides.length : slides.length - 1;
        slides.splice(at, 0, fromLayout(layout)); active = at; m.close(); showSlide(); paintStrip(); save();
      } }, h('div', { class: 'thumb' }, img), h('strong', {}, layout.name), h('small', {}, layout.description)));
    });
  }

  async function preview() {
    let i = 0;
    const big = h('img', { class: 'swipe-img', alt: '' });
    const dots = h('div', { class: 'dots' });
    const imgs = await Promise.all(slides.map((s, n) => thumbnail(s, 540, { slide: { n: n + 1, total: slides.length } })));
    const paint = () => { big.src = imgs[i]; clear(dots); imgs.forEach((_, n) => dots.append(h('span', { class: n === i ? 'on' : '' }))); };
    const all = h('div', { class: 'preview-grid' }, imgs.map((src, n) => h('button', { onclick: () => { i = n; paint(); } }, h('img', { src, alt: `Slide ${n + 1}` }))));
    modal({ title: 'Preview carousel', wide: true, body: h('div', { class: 'carousel-preview' },
      h('div', { class: 'phone' }, h('div', { class: 'phone-head' }, h('i'), h('strong', {}, 'theretreat')), h('div', { class: 'swipe' },
        button('', () => { i = Math.max(0, i - 1); paint(); }, { icon: 'left', variant: 'ghost icon nav prev', title: 'Previous' }), big,
        button('', () => { i = Math.min(imgs.length - 1, i + 1); paint(); }, { icon: 'right', variant: 'ghost icon nav next', title: 'Next' })), dots),
      h('div', {}, h('h4', {}, 'All slides'), all)) });
    paint();
  }

  async function exportCurrent() {
    const blob = await exportPNG(slides[active], { slide: slideInfo() });
    downloadBlob(blob, `${slugify(ctrl.project.name)}-${String(active + 1).padStart(2, '0')}.png`);
  }

  root.append(
    h('div', { class: 'module-head' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Module 02 · Carousel Creator'),
      h('p', { class: 'muted small' }, 'Up to 20 slides at 1080 × 1350. Drag thumbnails to reorder; slide numbers follow. Choose layouts from the Templates tab to restyle the selected slide.'))),
    ctrl.bar({
      onNew: async () => {
        const r = await templateGallery({ title: 'Start a carousel', templates: carouselSets.map((s) => ({ ...s, category: 'Carousel sets' })), module: 'carousel' });
        if (!r) return;
        if (r.mine) return ctrl.newFrom(r.mine.data, r.mine.name);
        const set = r.template.build().map((d, idx, arr) => ({ ...freshIds(d), role: idx === 0 ? 'opening' : idx === arr.length - 1 ? 'closing' : 'content' }));
        await ctrl.newFrom({ slides: set }, r.template.name.replace(/\s*\(.*\)/, ''));
      },
      onExport: () => ctrl.exportDialog({ docs: slides, files: async () => {
        const base = slugify(ctrl.project.name);
        const list = [];
        for (let i = 0; i < slides.length; i++) list.push({ blob: await exportPNG(slides[i], { slide: { n: i + 1, total: slides.length } }), filename: `${base}-${String(i + 1).padStart(2, '0')}.png` });
        const entries = {};
        for (const f of list) entries[f.filename] = new Uint8Array(await f.blob.arrayBuffer());
        return { list, zip: { blob: new Blob([zipSync(entries, { level: 0 })], { type: 'application/zip' }), filename: `${base}-carousel.zip` } };
      } }),
      extra: [button('Preview', preview, { icon: 'eye' }), button('Export this slide', exportCurrent, { icon: 'download' })],
    }),
    h('div', { class: 'strip-wrap' }, strip, tip),
    editor.el);

  const pid = params.get('project');
  const item = params.get('item') ? await store.get('calendar', params.get('item')) : null;
  const setId = params.get('template');
  if (pid && await ctrl.open(pid)) return () => editor.destroy();
  const s = item && seriesById(item.series);
  const set = (setId && getTemplate(setId)) || (s && carouselSets.find((c) => c.series === s.id)) || (item ? carouselSets[carouselSets.length - 1] : null);
  if (set && carouselSets.includes(set)) {
    const built = set.build().map((d, idx, arr) => ({ ...freshIds(d), role: idx === 0 ? 'opening' : idx === arr.length - 1 ? 'closing' : 'content' }));
    if (item && !/^\[/.test(item.title)) { const t = built[0].layers.find((l) => l.style === 'headline' || l.style === 'headlineItalic'); if (t) t.text = item.title; }
    await ctrl.newFrom({ slides: built }, item ? item.title : set.name.replace(/\s*\(.*\)/, ''), item ? { calendarItem: item.id } : {});
  } else if (!(ctrl.lastId() && await ctrl.open(ctrl.lastId()))) {
    const built = carouselSets[0].build().map((d, idx, arr) => ({ ...freshIds(d), role: idx === 0 ? 'opening' : idx === arr.length - 1 ? 'closing' : 'content' }));
    await ctrl.newFrom({ slides: built }, 'Plant Wisdom: Bobinsana');
  }
  return () => editor.destroy();
}
