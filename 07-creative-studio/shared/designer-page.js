// A single-frame designer page (Post Designer, Story Designer): project bar + editor.
import { h, slugify, toast } from './ui.js';
import { createEditor } from './editor.js';
import { createProjectController, templateGallery } from './project-controller.js';
import { exportPNG } from './render.js';
import { getTemplate } from '@templates/index.js';
import { listProjects } from './projects.js';
import * as store from './store.js';
import { seriesById } from './data.js';

export function createDesignerPage({ module, title, intro, templates, blank, formatChoices, safeZone, gridCrop, allowVideo }) {
  return async function mount(root, params) {
    let editor;
    const ctrl = createProjectController({ module, thumbOf: (d) => d, onLoad: async (p) => { editor.setDoc(p.data); } });

    async function templateList() {
      const mine = await listProjects(`${module}-template`);
      return [...mine.map((p) => ({ id: p.id, name: p.name, category: 'My templates', build: () => p.data, thumb: p.thumb })), ...templates];
    }
    async function startFrom(t, { item } = {}) {
      const d = t.build();
      if (item) applyItem(d, item);
      await ctrl.newFrom(d, item ? item.title : t.name, item ? { calendarItem: item.id } : {});
    }
    async function onNew() {
      const r = await templateGallery({ templates, module, blank });
      if (!r) return;
      if (r.blank) await ctrl.newFrom(blank(), `Untitled ${module}`);
      else if (r.mine) await ctrl.newFrom(r.mine.data, r.mine.name);
      else await startFrom(r.template);
    }

    editor = createEditor({
      doc: blank(), templates: await templateList(), allowVideo, safeZone, gridCrop, formatChoices,
      onTemplate: (t) => startFrom(t),
      onChange: (d) => ctrl.update(d),
    });

    root.append(h('div', { class: 'module-head' }, h('div', {}, h('p', { class: 'eyebrow' }, title), h('p', { class: 'muted small' }, intro))),
      ctrl.bar({ onNew, onExport: () => ctrl.exportDialog({ docs: [editor.getDoc()], files: async () => {
        const d = editor.getDoc();
        return { list: [{ blob: await exportPNG(d), filename: `${slugify(ctrl.project.name)}.png` }] };
      } }) }),
      editor.el);

    // open: explicit project → template (+ calendar item) → last project → first template
    if (params.get('project') && await ctrl.open(params.get('project'))) return () => editor.destroy();
    const item = params.get('item') ? await store.get('calendar', params.get('item')) : null;
    const tid = params.get('template') || (item && pickTemplateForItem(item, templates));
    if (tid && getTemplate(tid)) { await startFrom(getTemplate(tid), { item }); toast(item ? `New design for \u201C${item.title}\u201D` : 'Started from template'); }
    else if (ctrl.lastId() && await ctrl.open(ctrl.lastId())) { /* reopened */ }
    else await startFrom(templates[0]);
    return () => editor.destroy();
  };
}

/** The first template the item's series names that this module can open. */
export function pickTemplateForItem(item, templates) {
  const s = seriesById(item.series);
  const ids = templates.map((t) => t.id);
  return s?.templates.find((t) => ids.includes(t)) || templates.find((t) => t.series === item.series)?.id || null;
}

/** Put a calendar item's title into the design's main headline. */
function applyItem(doc, item) {
  const head = doc.layers.find((l) => l.type === 'text' && ['headline', 'title', 'headlineItalic'].includes(l.style));
  if (head && item.title && !/^\[/.test(item.title)) head.text = item.title;
}
