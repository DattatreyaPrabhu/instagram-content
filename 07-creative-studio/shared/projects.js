// Saved design projects (posts, stories, carousels). Stored in IndexedDB; exportable as
// portable .json project files that embed any uploaded pictures they use.
import * as store from './store.js';
import { uid, clone, readFileAsDataURL, downloadBlob, slugify } from './ui.js';

export async function listProjects(module) {
  const all = await store.all('projects');
  return all.filter((p) => !module || p.module === module).sort((a, b) => b.updatedAt - a.updatedAt);
}
export const getProject = (id) => store.get('projects', id);
export async function saveProject(p) {
  const rec = { createdAt: Date.now(), ...p, id: p.id || uid('pr_'), updatedAt: Date.now() };
  await store.put('projects', rec);
  return rec;
}
export const deleteProject = (id) => store.del('projects', id);
export async function duplicateProject(id) {
  const p = await getProject(id);
  return saveProject({ ...clone(p), id: undefined, name: `${p.name} (copy)`, createdAt: Date.now() });
}

function assetIdsIn(data) {
  const ids = new Set();
  JSON.stringify(data, (k, v) => { if (k === 'assetId' && v && !String(v).startsWith('repo:')) ids.add(v); return v; });
  return [...ids];
}

export async function exportProjectFile(p) {
  const embedded = [];
  for (const id of assetIdsIn(p.data)) {
    const rec = await store.get('assets', id);
    if (rec?.blob) { const { blob, ...meta } = rec; embedded.push({ ...meta, dataURL: await readFileAsDataURL(blob) }); }
  }
  const file = { kind: 'monogrid-studio-project', version: 1, project: { ...p, thumb: undefined }, embedded };
  downloadBlob(new Blob([JSON.stringify(file, null, 1)], { type: 'application/json' }), `${slugify(p.name)}.${p.module}.json`);
}

export async function importProjectFile(file) {
  const json = JSON.parse(await file.text());
  if (json.kind !== 'monogrid-studio-project') throw new Error('This is not a Studio project file.');
  for (const a of json.embedded || []) {
    if (await store.get('assets', a.id)) continue;
    const blob = await (await fetch(a.dataURL)).blob();
    const { dataURL, ...meta } = a;
    await store.put('assets', { ...meta, blob });
  }
  return saveProject({ ...json.project, id: undefined, name: json.project.name, createdAt: Date.now() });
}
