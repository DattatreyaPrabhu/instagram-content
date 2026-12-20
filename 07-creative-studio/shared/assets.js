// The central asset collection. Every module reads from here:
//   • repository media (02-media-library, photos-and-videos (the owner's uploads), brand logos, the website's own images in /assets,
//     website references, finished exports),
//     discovered automatically at build time and described in 02-media-library/manifest.json;
//   • uploads made in the Studio (stored in IndexedDB, never duplicated into git);
//   • finished exports saved from the designers;
//   • virtual entries for brand fonts, colours and approved templates.
import * as store from './store.js';
import { uid } from './ui.js';
import { brand, swatches } from './brand.js';
import manifest from '@media/manifest.json';

const repoFiles = import.meta.glob([
  '../../02-media-library/**/*.{jpg,jpeg,png,webp,avif,gif,svg,mp4,webm,m4v,mov,mp3,wav,m4a,ogg,JPG,JPEG,PNG,MP4,MOV}',
  '../../photos-and-videos/**/*.{jpg,jpeg,png,webp,mp4,mov,JPG,JPEG,PNG,MP4,MOV}',
  '../../01-brand-identity/logos/**/*.{svg,png,jpg,webp}',
  '../../01-brand-identity/brand-assets/**/*.{svg,png,jpg,jpeg,webp,mp4}',
  '../../01-brand-identity/website-references/**/*.{png,jpg,jpeg,webp}',
  '../../assets/**/*.{png,jpg,jpeg,webp}',
  '../../04-content-production/finished-exports/**/*.{png,jpg,jpeg,mp4}',
], { eager: true, query: '?url', import: 'default' });

export const CATEGORIES = [
  { id: 'logos', label: 'Brand logos', group: 'Brand' },
  { id: 'fonts', label: 'Fonts', group: 'Brand' },
  { id: 'colour-palette', label: 'Colour palette', group: 'Brand' },
  { id: 'website-assets', label: 'Website assets', group: 'Brand' },
  { id: 'brand-assets', label: 'Brand assets', group: 'Brand' },
  { id: 'amazon-rainforest', label: 'Amazon rainforest', group: 'Media' },
  { id: 'amazon-river', label: 'Amazon River', group: 'Media' },
  { id: 'accommodation', label: 'Accommodation', group: 'Media' },
  { id: 'main-hall', label: 'Main hall', group: 'Media' },
  { id: 'maloca', label: 'Maloca', group: 'Media' },
  { id: 'gardens', label: 'Gardens', group: 'Media' },
  { id: 'plant-photography', label: 'Plant photography', group: 'Media' },
  { id: 'shipibo-art-and-culture', label: 'Shipibo art and culture', group: 'Media' },
  { id: 'founders-and-team', label: 'Founders and team', group: 'Media' },
  { id: 'guest-experiences', label: 'Guest experiences', group: 'Media' },
  { id: 'video-footage', label: 'Video footage', group: 'Media' },
  { id: 'audio-and-music', label: 'Audio and music', group: 'Media' },
  { id: 'templates', label: 'Approved templates', group: 'Production' },
  { id: 'finished', label: 'Finished content', group: 'Production' },
];
export const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label || id;

/** Categories whose pictures show people: publishing needs a signed release. */
export const CONSENT_CATEGORIES = ['founders-and-team', 'guest-experiences', 'shipibo-art-and-culture'];
export const CONSENT = [
  ['not-required', 'Not required (no identifiable people)'],
  ['release-on-file', 'Signed release on file'],
  ['pending', 'Release pending: do not publish yet'],
  ['do-not-publish', 'Internal only: do not publish'],
];

export function kindFromName(name, type = '') {
  const ext = String(name).split('.').pop().toLowerCase();
  if (type.startsWith('video') || ['mp4', 'webm', 'm4v', 'mov'].includes(ext)) return 'video';
  if (type.startsWith('audio') || ['mp3', 'wav', 'm4a', 'ogg'].includes(ext)) return 'audio';
  if (type.startsWith('image') || ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif', 'svg'].includes(ext)) return 'image';
  return 'document';
}

export function categoryFromPath(path) {
  const p = path.replace(/^(\.\.\/)+/, '');
  let m = p.match(/^02-media-library\/([^/]+)\//);
  if (m) return m[1];
  if (p.startsWith('01-brand-identity/logos/')) return 'logos';
  if (p.startsWith('01-brand-identity/brand-assets/')) return 'brand-assets';
  if (p.startsWith('01-brand-identity/website-references/') || p.startsWith('assets/')) return 'website-assets';
  if (p.startsWith('04-content-production/finished-exports/')) return 'finished';
  return 'brand-assets';
}

const prettyName = (file) => file.split('/').pop().replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

function repoAssets() {
  const meta = Object.fromEntries((manifest.assets || []).map((a) => [a.path, a]));
  return Object.entries(repoFiles).map(([rel, url]) => {
    const path = rel.replace(/^(\.\.\/)+/, '');
    const m = meta[path] || {};
    const category = m.category || categoryFromPath(path);
    return {
      id: `repo:${path}`, source: 'repo', path, url, kind: kindFromName(path), category,
      name: m.name || prettyName(path), description: m.description || '', tags: m.tags || [],
      credit: m.credit || '', consent: m.consent || (CONSENT_CATEGORIES.includes(category) ? 'pending' : 'not-required'),
      readOnly: true, addedAt: 0,
    };
  });
}

function virtualAssets() {
  const fonts = Object.entries(brand.typography).filter(([k]) => k !== 'rules').map(([role, f]) => ({
    id: `font:${role}`, source: 'brand', kind: 'font', category: 'fonts', name: f.family, role,
    description: f.use, tags: ['font', role], weights: f.weights, readOnly: true, addedAt: 0,
  }));
  const colours = swatches().map((c) => ({
    id: `colour:${c.key}`, source: 'brand', kind: 'colour', category: 'colour-palette', name: c.name, hex: c.hex, token: c.token,
    description: c.use, tags: ['colour', c.key], readOnly: true, addedAt: 0,
  }));
  return [...fonts, ...colours];
}

const urlCache = new Map();
function blobURL(rec) {
  if (!rec?.blob) return null;
  if (!urlCache.has(rec.id)) urlCache.set(rec.id, URL.createObjectURL(rec.blob));
  return urlCache.get(rec.id);
}

let templateAssetsFn = () => [];
/** Registered by main.js so the library can list approved templates without a circular import. */
export function registerTemplateAssets(fn) { templateAssetsFn = fn; }

/** Everything, merged. Stored metadata edits on repository files are applied. */
export async function listAssets() {
  const stored = await store.all('assets');
  const overrides = Object.fromEntries(stored.filter((r) => r.source === 'repo-meta').map((r) => [r.id, r]));
  const repo = repoAssets().map((a) => (overrides[a.id] ? { ...a, ...overrides[a.id], source: 'repo', url: a.url, readOnly: true } : a));
  const own = stored.filter((r) => r.source === 'upload' || r.source === 'export').map((r) => ({ ...r, url: blobURL(r) }));
  return [...repo, ...own, ...virtualAssets(), ...templateAssetsFn()];
}

export async function getAsset(id) {
  if (!id) return null;
  if (id.startsWith('repo:')) return (await listAssets()).find((a) => a.id === id) || null;
  const r = await store.get('assets', id);
  return r ? { ...r, url: blobURL(r) } : null;
}

export async function resolveAssetURL(id) {
  if (!id) return null;
  if (id.startsWith('repo:')) { const path = id.slice(5); const hit = Object.entries(repoFiles).find(([rel]) => rel.endsWith(path)); return hit ? hit[1] : null; }
  if (urlCache.has(id)) return urlCache.get(id);
  return blobURL(await store.get('assets', id));
}

function mediaInfo(file, kind) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const done = (info) => { URL.revokeObjectURL(url); resolve(info); };
    if (kind === 'image') { const i = new Image(); i.onload = () => done({ width: i.naturalWidth, height: i.naturalHeight }); i.onerror = () => done({}); i.src = url; }
    else if (kind === 'video' || kind === 'audio') {
      const m = document.createElement(kind); m.preload = 'metadata';
      m.onloadedmetadata = () => done({ width: m.videoWidth || undefined, height: m.videoHeight || undefined, duration: Math.round(m.duration * 10) / 10 });
      m.onerror = () => done({}); m.src = url;
    } else done({});
  });
}

export async function addUploads(files, category = 'brand-assets', extra = {}) {
  const out = [];
  for (const file of files) {
    const kind = kindFromName(file.name, file.type);
    const info = await mediaInfo(file, kind);
    const rec = {
      id: uid('up_'), source: 'upload', kind, category, name: prettyName(file.name), fileName: file.name,
      description: '', tags: [], credit: '', consent: CONSENT_CATEGORIES.includes(category) ? 'pending' : 'not-required',
      blob: file, type: file.type, size: file.size, addedAt: Date.now(), ...info, ...extra,
    };
    await store.put('assets', rec);
    out.push({ ...rec, url: blobURL(rec) });
  }
  return out;
}

export async function addExport(blob, { name, origin, category = 'finished', description = '' } = {}) {
  const rec = { id: uid('ex_'), source: 'export', kind: blob.type.startsWith('video') ? 'video' : 'image', category, name, fileName: `${name}.png`,
    description, tags: ['export'], credit: '', consent: 'not-required', blob, type: blob.type, size: blob.size, origin, addedAt: Date.now() };
  await store.put('assets', rec);
  return rec;
}

export async function updateAsset(id, patch) {
  if (id.startsWith('repo:')) {
    const prev = (await store.get('assets', id)) || { id, source: 'repo-meta' };
    return store.put('assets', { ...prev, ...patch, id, source: 'repo-meta' });
  }
  const prev = await store.get('assets', id);
  if (!prev) throw new Error('Only repository files, uploads and exports can be edited.');
  return store.put('assets', { ...prev, ...patch, id, blob: prev.blob });
}

export async function deleteAsset(id) {
  if (id.startsWith('repo:') || id.includes(':')) throw new Error('Repository files are removed in git, not in the Studio.');
  urlCache.has(id) && URL.revokeObjectURL(urlCache.get(id));
  urlCache.delete(id);
  return store.del('assets', id);
}

export const onAssetsChange = (cb) => store.onChange('assets', cb);
