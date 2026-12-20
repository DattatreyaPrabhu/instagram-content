// Project lifecycle shared by the three designers: create, autosave, open, duplicate,
// rename, delete, project files, export dialog (PNG / ZIP → library → calendar link).
import { h, clear, button, modal, toast, confirmDialog, relativeTime, debounce, downloadBlob, slugify, clone } from './ui.js';
import { saveProject, getProject, listProjects, deleteProject, duplicateProject, exportProjectFile, importProjectFile } from './projects.js';
import { thumbnail, emptySlots } from './render.js';
import { addExport } from './assets.js';
import * as store from './store.js';

export function createProjectController({ module, thumbOf, onLoad }) {
  let project = null;
  const status = h('span', { class: 'save-status muted small' });
  const nameInput = h('input', { class: 'input project-name', 'aria-label': 'Project name', oninput: (e) => { if (project) { project.name = e.target.value; autosave(); } } });

  async function persist(quiet = true) {
    if (!project) return;
    project.thumb = await thumbnail(thumbOf(project.data), 200, { slide: { n: 1, total: project.data.slides?.length || 1 } }).catch(() => project.thumb);
    project = await saveProject(project);
    status.textContent = 'Saved';
    status.title = new Date(project.updatedAt).toLocaleString('en-GB');
    if (!quiet) toast('Saved to this browser');
  }
  const autosave = debounce(() => persist(true), 900);

  const ctrl = {
    get project() { return project; },
    status, nameInput,
    async load(p) { project = p; nameInput.value = p.name; status.textContent = `Saved ${relativeTime(p.updatedAt)}`; await onLoad(p); localStorage.setItem(`studio:last:${module}`, p.id); },
    async newFrom(data, name, extra = {}) { const p = await saveProject({ module, name, data: clone(data), ...extra }); await ctrl.load(p); return p; },
    async open(id) { const p = await getProject(id); if (p) await ctrl.load(p); return p; },
    lastId: () => localStorage.getItem(`studio:last:${module}`),
    update(data) { if (!project) return; project.data = data; status.textContent = 'Editing…'; autosave(); },
    save: () => { autosave.flush?.(); return persist(false); },
    async duplicate() { await persist(); const p = await duplicateProject(project.id); await ctrl.load(p); toast('Duplicated'); },
    async saveAsTemplate() {
      const t = await saveProject({ module: `${module}-template`, name: `${project.name}`, data: clone(project.data), thumb: project.thumb });
      toast('Saved to your templates'); return t;
    },
  };

  ctrl.openDialog = async () => {
    const list = await listProjects(module);
    const grid = h('div', { class: 'project-grid' });
    const m = modal({ title: 'Open a saved project', wide: true, body: list.length ? grid : h('p', { class: 'muted' }, 'No saved projects yet. Everything you make is saved automatically.') });
    list.forEach((p) => grid.append(h('div', { class: `project-card ${p.id === project?.id ? 'current' : ''}` },
      h('button', { class: 'thumb', onclick: async () => { m.close(); await ctrl.open(p.id); } }, p.thumb ? h('img', { src: p.thumb, alt: '' }) : null),
      h('div', { class: 'meta' }, h('strong', {}, p.name), h('small', {}, `Edited ${relativeTime(p.updatedAt)}`)),
      h('div', { class: 'row' },
        button('Open', async () => { m.close(); await ctrl.open(p.id); }, { variant: 'ghost' }),
        button('', async () => { const d = await duplicateProject(p.id); m.close(); await ctrl.load(d); }, { icon: 'copy', variant: 'ghost icon', title: 'Duplicate' }),
        button('', async () => { if (await confirmDialog(`Delete \u201C${p.name}\u201D? This cannot be undone.`)) { await deleteProject(p.id); m.close(); if (p.id === project?.id) localStorage.removeItem(`studio:last:${module}`); ctrl.openDialog(); } }, { icon: 'trash', variant: 'ghost icon', title: 'Delete' })))));
  };

  ctrl.importDialog = () => {
    const input = h('input', { type: 'file', accept: '.json,application/json', onchange: async (e) => {
      try { const p = await importProjectFile(e.target.files[0]); if (p.module !== module) { toast(`That is a ${p.module} project: open it in its own module.`, 'warn'); return; } await ctrl.load(p); toast('Project imported'); }
      catch (err) { toast(err.message, 'error'); }
    } });
    input.click();
  };

  /** Export dialog. `render` returns [{blob, filename}] for the current project. */
  ctrl.exportDialog = async ({ files, docs }) => {
    const empty = docs.flatMap((d) => emptySlots(d));
    const items = (await store.all('calendar')).filter((i) => i.stage !== 'published').sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));
    const toLib = h('input', { type: 'checkbox', checked: true });
    const link = h('select', { class: 'input' }, h('option', { value: '' }, 'Do not link'), items.map((i) => h('option', { value: i.id, selected: project?.calendarItem === i.id }, `${i.date || 'Unscheduled'} · ${i.title}`)));
    modal({ title: 'Export', body: h('div', { class: 'stack' },
      empty.length ? h('p', { class: 'note warn' }, `${empty.length} photo slot${empty.length > 1 ? 's are' : ' is'} still empty and will be left out of the export.`) : null,
      h('p', { class: 'muted' }, docs.length > 1 ? `${docs.length} slides at ${docs[0].width} × ${docs[0].height} px, PNG.` : `${docs[0].width} × ${docs[0].height} px, PNG.`),
      h('label', { class: 'check' }, toLib, 'Add to the library as finished content'),
      h('label', { class: 'field' }, h('span', {}, 'Link to a calendar item'), link,
        h('small', { class: 'hint' }, 'Adds the export to the item\u2019s media and links this project to it.')),
      h('p', { class: 'hint' }, 'For the repository: save finished files into 04-content-production/finished-exports/.')),
    actions: [{ label: 'Cancel' }, { label: 'Export', variant: 'primary', onClick: () => { run(); } }] });

    async function run() {
      await persist();
      toast('Rendering…');
      const out = await files();
      const added = [];
      if (out.zip) downloadBlob(out.zip.blob, out.zip.filename); else out.list.forEach((f) => downloadBlob(f.blob, f.filename));
      if (toLib.checked) for (const f of out.list) added.push(await addExport(f.blob, { name: f.filename.replace(/\.png$/, ''), origin: { module, projectId: project.id } }));
      if (link.value) {
        const item = await store.get('calendar', link.value);
        item.links = [...(item.links || []).filter((x) => x.projectId !== project.id), { module, projectId: project.id, name: project.name }];
        item.media = [...new Set([...(item.media || []), ...added.map((a) => a.id)])];
        if (['idea', 'planned', 'production'].includes(item.stage)) item.stage = 'review';
        item.updatedAt = Date.now();
        await store.put('calendar', item);
        project.calendarItem = item.id; await persist();
        toast(`Linked to \u201C${item.title}\u201D and moved to Ready for review`);
      } else toast('Exported');
    }
  };

  ctrl.bar = ({ onNew, onExport, extra = [] }) => h('div', { class: 'project-bar' },
    nameInput, status,
    h('div', { class: 'row grow-end' },
      button('New', onNew, { icon: 'plus' }),
      button('Open', () => ctrl.openDialog(), { icon: 'open' }),
      button('Save', () => ctrl.save(), { icon: 'save' }),
      button('Duplicate', () => ctrl.duplicate(), { icon: 'copy' }),
      ...extra,
      h('details', { class: 'menu' }, h('summary', { class: 'btn' }, '⋯'),
        h('div', { class: 'menu-items' },
          button('Save as my template', () => ctrl.saveAsTemplate(), { variant: 'ghost' }),
          button('Download project file', async () => { await persist(); exportProjectFile(project); }, { variant: 'ghost' }),
          button('Import project file', () => ctrl.importDialog(), { variant: 'ghost' }))),
      button('Export', onExport, { icon: 'download', variant: 'primary' })));

  return ctrl;
}

/** Template gallery modal: built-in templates + "my templates". Resolves with {template} or {mine}. */
export async function templateGallery({ title = 'Start from a template', templates, module, blank }) {
  const mine = await listProjects(`${module}-template`);
  return new Promise((resolve) => {
    let picked = null;
    const groups = {};
    templates.forEach((t) => { (groups[t.category || 'Templates'] ||= []).push(t); });
    const body = h('div', { class: 'gallery' });
    const m = modal({ title, wide: true, body, onClose: () => resolve(picked) });
    const card = (name, sub, thumbP, onPick) => {
      const img = h('img', { alt: '' });
      thumbP.then((src) => { img.src = src; });
      return h('button', { class: 'gallery-card', onclick: () => { picked = onPick(); m.close(); } }, h('div', { class: 'thumb' }, img), h('strong', {}, name), sub ? h('small', {}, sub) : null);
    };
    if (blank) body.append(h('h4', {}, 'Blank'), h('div', { class: 'gallery-row' }, card('Blank canvas', '', thumbnail(blank(), 180), () => ({ blank: true }))));
    if (mine.length) body.append(h('h4', {}, 'My templates'), h('div', { class: 'gallery-row' }, mine.map((p) => card(p.name, 'Saved template', Promise.resolve(p.thumb), () => ({ mine: p })))));
    for (const [g, list] of Object.entries(groups)) {
      body.append(h('h4', {}, g), h('div', { class: 'gallery-row' }, list.map((t) => card(t.name, t.description, (async () => { const d = t.build(); return thumbnail(Array.isArray(d) ? d[0] : d, 180, { slide: { n: 1, total: Array.isArray(d) ? d.length : 6 } }); })(), () => ({ template: t })))));
    }
  });
}
