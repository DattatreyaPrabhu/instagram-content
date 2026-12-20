// The shared asset picker: every module chooses pictures, video and audio through this,
// from the one central library. Uploading here adds to that library too.
import { h, clear, modal, icon, button, toast } from './ui.js';
import { listAssets, addUploads, CATEGORIES, categoryLabel } from './assets.js';

export function assetTile(a, { onClick, selected } = {}) {
  let media;
  if (a.kind === 'image' && a.url) media = h('img', { src: a.url, alt: a.description || a.name, loading: 'lazy' });
  else if (a.kind === 'video' && a.url) media = h('video', { src: `${a.url}#t=0.5`, muted: true, preload: 'metadata', playsInline: true, onmouseenter: (e) => e.target.play().catch(() => {}), onmouseleave: (e) => { e.target.pause(); } });
  else if (a.kind === 'template' && a.thumb) media = h('img', { src: a.thumb, alt: a.name });
  else if (a.kind === 'colour') media = h('div', { class: 'swatch-fill', style: { background: a.hex } });
  else if (a.kind === 'font') media = h('div', { class: 'font-specimen', style: { fontFamily: a.role === 'display' ? 'var(--font-display)' : 'var(--font-text)' } }, 'Aa');
  else media = h('div', { class: 'tile-icon' }, icon(a.kind === 'audio' ? 'music' : a.kind === 'template' ? 'layers' : 'image', 28));
  return h('button', { class: `asset-tile ${selected ? 'selected' : ''}`, onclick: () => onClick?.(a), title: a.description || a.name, dataset: { kind: a.kind } },
    h('div', { class: 'tile-media' }, media, a.kind === 'video' ? h('span', { class: 'tile-badge' }, '▶ video') : null,
      a.consent === 'pending' || a.consent === 'do-not-publish' ? h('span', { class: 'tile-badge warn' }, a.consent === 'pending' ? 'release pending' : 'internal only') : null),
    h('div', { class: 'tile-meta' }, h('strong', {}, a.name), h('small', {}, categoryLabel(a.category))));
}

/**
 * Open the picker. Resolves with the chosen asset, or null.
 * @param {{kinds?: string[], category?: string, title?: string}} opts
 */
export function pickAsset({ kinds = ['image'], category = '', title = 'Choose from the library' } = {}) {
  return new Promise(async (resolve) => {
    let chosen = null;
    let all = await listAssets();
    const state = { q: '', category };
    const grid = h('div', { class: 'asset-grid picker' });
    const search = h('input', { class: 'input', type: 'search', placeholder: 'Search name, description, tags…', oninput: (e) => { state.q = e.target.value.toLowerCase(); paint(); } });
    const cats = CATEGORIES.filter((c) => !['fonts', 'colour-palette', 'templates'].includes(c.id));
    const catSel = h('select', { class: 'input', onchange: (e) => { state.category = e.target.value; paint(); } },
      h('option', { value: '' }, 'All categories'), cats.map((c) => h('option', { value: c.id, selected: c.id === category }, c.label)));
    const file = h('input', { type: 'file', multiple: true, accept: kinds.map((k) => `${k}/*`).join(','), hidden: true, onchange: async (e) => {
      const added = await addUploads([...e.target.files], state.category || (kinds[0] === 'video' ? 'video-footage' : kinds[0] === 'audio' ? 'audio-and-music' : 'brand-assets'));
      toast(`${added.length} file${added.length > 1 ? 's' : ''} added to the library`);
      all = await listAssets(); paint();
    } });
    function paint() {
      clear(grid);
      const list = all.filter((a) => kinds.includes(a.kind) && (!state.category || a.category === state.category)
        && (!state.q || `${a.name} ${a.description} ${(a.tags || []).join(' ')} ${categoryLabel(a.category)}`.toLowerCase().includes(state.q)));
      if (!list.length) grid.append(h('div', { class: 'empty' }, h('p', {}, 'Nothing here yet.'), h('p', { class: 'muted' }, 'Upload files, or add them to 02-media-library/ in the repository.')));
      list.forEach((a) => grid.append(assetTile(a, { onClick: () => { chosen = a; m.close(); } })));
    }
    const m = modal({ title, wide: true, onClose: () => resolve(chosen),
      body: h('div', { class: 'picker-body' }, h('div', { class: 'toolbar' }, search, catSel, file, button('Upload', () => file.click(), { icon: 'upload', variant: 'primary' })), grid) });
    paint();
  });
}
