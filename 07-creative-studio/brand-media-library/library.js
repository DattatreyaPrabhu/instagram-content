// MODULE 06 — Brand and Media Library. The one asset collection every module uses:
// repository media, uploads, finished exports, brand fonts and colours, approved templates.
import { h, clear, button, toast, confirmDialog, field, select, icon, downloadBlob, debounce } from '../shared/ui.js';
import { listAssets, addUploads, updateAsset, deleteAsset, CATEGORIES, categoryLabel, CONSENT, CONSENT_CATEGORIES, onAssetsChange } from '../shared/assets.js';
import { assetTile } from '../shared/asset-picker.js';
import { thumbnail } from '../shared/render.js';
import { getTemplate, moduleForTemplate } from '@templates/index.js';
import { saveProject } from '../shared/projects.js';
import * as store from '../shared/store.js';
import { brand } from '../shared/brand.js';

const fmtSize = (b) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : b ? `${Math.round(b / 1e3)} KB` : '');

export async function mount(root, params) {
  let assets = await listAssets();
  const state = { category: params.get('category') || '', q: '', kind: '', sort: 'newest', selected: null };
  const side = h('nav', { class: 'lib-side', 'aria-label': 'Library categories' });
  const grid = h('div', { class: 'asset-grid' });
  const detail = h('aside', { class: 'drawer lib-detail', 'aria-label': 'Asset details' });
  const countEl = h('span', { class: 'muted small' });
  const fileInput = h('input', { type: 'file', multiple: true, hidden: true, accept: 'image/*,video/*,audio/*', onchange: (e) => upload([...e.target.files]) });

  async function refresh() { assets = await listAssets(); paint(); }
  const off = onAssetsChange(debounce(refresh, 200));

  async function upload(files) {
    if (!files.length) return;
    const cat = state.category && !['fonts', 'colour-palette', 'templates'].includes(state.category) ? state.category : 'brand-assets';
    const added = await addUploads(files, cat);
    toast(`${added.length} file${added.length > 1 ? 's' : ''} added to ${categoryLabel(cat)}${CONSENT_CATEGORIES.includes(cat) ? ': marked \u201Crelease pending\u201D until you confirm consent' : ''}`);
  }

  root.append(
    h('div', { class: 'module-head' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Module 06 · Brand and Media Library'),
      h('p', { class: 'muted small' }, 'One collection for every module. Files in 02-media-library/ appear automatically; uploads stay in this browser until committed to the repository.')),
      h('div', { class: 'row' }, fileInput, button('Upload', () => fileInput.click(), { icon: 'upload', variant: 'primary' }))),
    h('div', { class: 'lib-layout', ondragover: (e) => { e.preventDefault(); root.querySelector('.lib-layout').classList.add('dropping'); }, ondragleave: (e) => { if (e.target === e.currentTarget) e.currentTarget.classList.remove('dropping'); },
      ondrop: (e) => { e.preventDefault(); e.currentTarget.classList.remove('dropping'); upload([...e.dataTransfer.files]); } },
      side,
      h('section', { class: 'lib-main' },
        h('div', { class: 'toolbar' },
          h('input', { class: 'input', type: 'search', placeholder: 'Search names, descriptions, tags, credits…', oninput: (e) => { state.q = e.target.value.toLowerCase(); paintGrid(); }, 'aria-label': 'Search the library' }),
          select([['', 'All types'], ['image', 'Photographs and images'], ['video', 'Video'], ['audio', 'Audio'], ['template', 'Templates']], '', (v) => { state.kind = v; paintGrid(); }, { 'aria-label': 'Type' }),
          select([['newest', 'Newest first'], ['name', 'Name A–Z']], 'newest', (v) => { state.sort = v; paintGrid(); }, { 'aria-label': 'Sort' }), countEl),
        h('div', { class: 'drop-hint' }, icon('upload', 20), 'Drop files to add them to ', h('strong', { class: 'drop-cat' }, 'the library')),
        grid),
      detail));

  function paint() { paintSide(); paintGrid(); if (state.selected) { const a = assets.find((x) => x.id === state.selected); a ? showDetail(a) : closeDetail(); } }
  function paintSide() {
    clear(side);
    side.append(h('button', { class: !state.category ? 'on' : '', onclick: () => { state.category = ''; paint(); } }, 'Everything', h('span', {}, assets.length)));
    for (const group of ['Brand', 'Media', 'Production']) {
      side.append(h('h4', {}, group));
      CATEGORIES.filter((c) => c.group === group).forEach((c) => {
        const n = assets.filter((a) => a.category === c.id).length;
        side.append(h('button', { class: `${state.category === c.id ? 'on' : ''} ${n ? '' : 'empty'}`, onclick: () => { state.category = c.id; paint(); } }, c.label, h('span', {}, n)));
      });
    }
  }
  function paintGrid() {
    clear(grid);
    root.querySelector('.drop-cat').textContent = state.category ? categoryLabel(state.category) : 'Brand assets';
    let list = assets.filter((a) => (!state.category || a.category === state.category) && (!state.kind || a.kind === state.kind)
      && (!state.q || `${a.name} ${a.description} ${(a.tags || []).join(' ')} ${a.credit || ''} ${categoryLabel(a.category)}`.toLowerCase().includes(state.q)));
    list = list.sort((a, b) => (state.sort === 'name' ? a.name.localeCompare(b.name) : (b.addedAt || 0) - (a.addedAt || 0)));
    countEl.textContent = `${list.length} item${list.length === 1 ? '' : 's'}`;
    if (!list.length) {
      const c = state.category;
      grid.append(h('div', { class: 'empty big' }, h('h3', {}, c ? `No ${categoryLabel(c).toLowerCase()} yet` : 'Nothing found'),
        c && !['fonts', 'colour-palette', 'templates'].includes(c) ? h('p', { class: 'muted' }, 'Drop files here or use Upload. For the shared, permanent library, add originals to ', h('code', {}, c === 'finished' ? '04-content-production/finished-exports/' : c === 'logos' ? '01-brand-identity/logos/' : `02-media-library/${c}/`), ' and run ', h('code', {}, 'npm run media:manifest'), '.') : null));
      return;
    }
    list.forEach((a) => {
      const t = assetTile(a, { onClick: () => showDetail(a), selected: a.id === state.selected });
      if (a.kind === 'template' && !a.thumb) { const tpl = getTemplate(a.templateId); if (tpl) { const d = tpl.build(); thumbnail(Array.isArray(d) ? d[0] : d, 220, { slide: { n: 1, total: 6 } }).then((src) => { a.thumb = src; t.querySelector('.tile-media').replaceChildren(h('img', { src, alt: '' })); }); } }
      grid.append(t);
    });
  }

  function closeDetail() { state.selected = null; detail.classList.remove('open'); clear(detail); grid.querySelectorAll('.selected').forEach((x) => x.classList.remove('selected')); }
  async function showDetail(a) {
    state.selected = a.id; detail.classList.add('open'); clear(detail);
    grid.querySelectorAll('.asset-tile').forEach((x) => x.classList.toggle('selected', x.title === (a.description || a.name)));
    let preview;
    if (a.kind === 'image') preview = h('img', { src: a.url, alt: a.description || a.name });
    else if (a.kind === 'video') preview = h('video', { src: a.url, controls: true, playsInline: true, preload: 'metadata' });
    else if (a.kind === 'audio') preview = h('div', { class: 'audio-prev' }, icon('music', 40), h('audio', { src: a.url, controls: true, preload: 'none' }));
    else if (a.kind === 'colour') preview = h('div', { class: 'colour-prev', style: { background: a.hex } }, h('span', {}, a.hex));
    else if (a.kind === 'font') preview = h('div', { class: 'font-prev', style: { fontFamily: a.role === 'display' ? 'var(--font-display)' : 'var(--font-text)' } },
      (a.weights || [400]).map((w) => h('p', { style: { fontWeight: w } }, `${w} · Where the river slows you down`)), a.role === 'display' ? h('p', { style: { fontStyle: 'italic', fontWeight: 300 } }, 'Italic · the forest exhales') : h('p', { style: { textTransform: 'uppercase', letterSpacing: '.32em', fontWeight: 500 } }, 'Tracked capitals'));
    else if (a.kind === 'template') preview = h('img', { src: a.thumb || '', alt: '' });
    const editable = a.source === 'upload' || a.source === 'export' || a.source === 'repo';
    const patch = debounce(async (p) => { try { await updateAsset(a.id, p); } catch (e) { toast(e.message, 'error'); } }, 400);
    const usedIn = h('ul', { class: 'plain' }, h('li', { class: 'muted small' }, 'Checking…'));
    findUsage(a.id).then((list) => { clear(usedIn).append(...(list.length ? list.map((u) => h('li', {}, h('a', { href: u.href }, u.label))) : [h('li', { class: 'muted small' }, 'Not used yet.')])); });

    detail.append(
      h('header', {}, h('h3', {}, a.name), button('', closeDetail, { icon: 'close', variant: 'ghost icon', title: 'Close' })),
      h('div', { class: 'drawer-body' },
        h('div', { class: 'lib-preview' }, preview),
        a.kind === 'colour' ? h('div', { class: 'stack' }, h('p', {}, a.description), h('p', { class: 'muted small' }, `Token ${a.token} · used in templates as \u201C${a.token}\u201D`),
          button('Copy hex', () => navigator.clipboard?.writeText(a.hex).then(() => toast(`${a.hex} copied`)), { icon: 'copy' })) : null,
        a.kind === 'font' ? h('div', { class: 'stack' }, h('p', {}, a.description), h('ul', { class: 'plain' }, brand.typography.rules.map((r) => h('li', { class: 'small' }, r)))) : null,
        a.kind === 'template' ? h('div', { class: 'stack' }, h('p', {}, a.description), button('Use this template', () => { const t = getTemplate(a.templateId); const mod = moduleForTemplate(t); location.hash = `#/${mod}?template=${a.templateId}`; }, { icon: 'sparkle', variant: 'primary' })) : null,
        ['image', 'video', 'audio'].includes(a.kind) ? h('div', { class: 'stack' },
          field('Name', h('input', { class: 'input', value: a.name, disabled: !editable, oninput: (e) => patch({ name: e.target.value }) })),
          field('Description (also used as alt text)', h('textarea', { class: 'input', rows: 3, value: a.description || '', disabled: !editable, oninput: (e) => patch({ description: e.target.value }) })),
          field('Tags (comma separated)', h('input', { class: 'input', value: (a.tags || []).join(', '), disabled: !editable, oninput: (e) => patch({ tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) }) })),
          a.source === 'repo' ? field('Category', h('input', { class: 'input', value: categoryLabel(a.category), disabled: true }), 'Set by the folder in 02-media-library/.')
            : field('Category', select(CATEGORIES.filter((c) => !['fonts', 'colour-palette', 'templates'].includes(c.id)).map((c) => [c.id, c.label]), a.category, (v) => patch({ category: v }))),
          field('Photographer / credit', h('input', { class: 'input', value: a.credit || '', disabled: !editable, oninput: (e) => patch({ credit: e.target.value }) })),
          field('Consent and rights', select(CONSENT, a.consent, (v) => patch({ consent: v })), CONSENT_CATEGORIES.includes(a.category) ? 'People are identifiable in this category: a signed release must be on file before publishing.' : ''),
          h('dl', { class: 'facts' },
            a.width ? [h('dt', {}, 'Size'), h('dd', {}, `${a.width} × ${a.height}`)] : null,
            a.duration ? [h('dt', {}, 'Duration'), h('dd', {}, `${a.duration} s`)] : null,
            a.size ? [h('dt', {}, 'File'), h('dd', {}, fmtSize(a.size))] : null,
            h('dt', {}, 'Source'), h('dd', {}, a.source === 'repo' ? h('code', {}, a.path) : a.source === 'export' ? 'Exported from the Studio' : 'Uploaded to this browser')),
          a.source === 'repo' ? h('p', { class: 'hint' }, 'Edits to repository files are saved in this browser. To share them, copy into 02-media-library/manifest.json.') : null) : null,
        a.kind !== 'colour' && a.kind !== 'font' && a.kind !== 'template' ? h('div', {}, h('h4', {}, 'Used in'), usedIn) : null),
      h('footer', {},
        a.kind === 'image' ? button('New post with this', () => useIn(a, 'post'), { icon: 'post' }) : null,
        a.kind === 'image' || a.kind === 'video' ? button('New story with this', () => useIn(a, 'story'), { icon: 'story' }) : null,
        a.url && a.kind !== 'template' ? button('', () => fetch(a.url).then((r) => r.blob()).then((b) => downloadBlob(b, a.fileName || a.path?.split('/').pop() || a.name)), { icon: 'download', variant: 'ghost icon', title: 'Download' }) : null,
        a.source === 'upload' || a.source === 'export' ? button('', async () => { if (await confirmDialog(`Remove \u201C${a.name}\u201D from the library? Designs that use it will show an empty slot.`)) { await deleteAsset(a.id); closeDetail(); } }, { icon: 'trash', variant: 'ghost icon danger', title: 'Delete' }) : null));
  }

  async function useIn(a, module) {
    const t = getTemplate(module === 'post' ? 'post-photo-caption' : a.kind === 'video' ? 'story-video' : 'story-announcement').build();
    const slot = t.layers.find((l) => l.type === (a.kind === 'video' ? 'video' : 'image'));
    if (slot) slot.assetId = a.id;
    const p = await saveProject({ module, name: a.name, data: t });
    location.hash = `#/${module}?project=${p.id}`;
  }

  paint();
  if (params.get('asset')) { const a = assets.find((x) => x.id === params.get('asset')); if (a) showDetail(a); }
  return () => off();
}

/** Where an asset is used: designs, calendar items and reel plans. */
export async function findUsage(id) {
  const out = [];
  const needle = `"${id}"`;
  for (const p of await store.all('projects')) if (!p.module.endsWith('-template') && JSON.stringify(p.data).includes(needle)) out.push({ label: `${p.module[0].toUpperCase() + p.module.slice(1)}: ${p.name}`, href: `#/${p.module}?project=${p.id}` });
  for (const i of await store.all('calendar')) if ((i.media || []).includes(id)) out.push({ label: `Calendar: ${i.title}`, href: `#/planner?item=${i.id}` });
  for (const r of await store.all('reels')) if (r.audioAssetId === id || r.scenes.some((s) => (s.assetIds || []).includes(id))) out.push({ label: `Reel plan: ${r.title}`, href: `#/reels?plan=${r.id}` });
  return out;
}
