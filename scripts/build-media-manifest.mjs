#!/usr/bin/env node
// Scans 02-media-library/ and updates 02-media-library/manifest.json:
//  • adds an entry for every new file (category from its folder),
//  • keeps every description, tag, credit and consent value already written,
//  • reports entries whose file has gone, and files that are too large for git.
// Usage: npm run media:manifest  [-- --prune]   (--prune removes entries for missing files)
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const LIB = path.join(ROOT, '02-media-library');
const MANIFEST = path.join(LIB, 'manifest.json');
const MEDIA = /\.(jpe?g|png|webp|avif|gif|svg|mp4|webm|m4v|mov|mp3|wav|m4a|ogg)$/i;
const CONSENT_CATEGORIES = ['founders-and-team', 'guest-experiences', 'shipibo-art-and-culture'];
const LARGE = 50 * 1024 * 1024;

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(dir, e.name);
  if (e.name.startsWith('.') || e.name === '_raw') return [];
  return e.isDirectory() ? walk(p) : MEDIA.test(e.name) ? [p] : [];
});

const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
const byPath = new Map((manifest.assets || []).map((a) => [a.path, a]));
const UPLOADS = path.join(ROOT, 'photos-and-videos');
const files = [...walk(LIB), ...(fs.existsSync(UPLOADS) ? walk(UPLOADS) : [])].map((f) => path.relative(ROOT, f).split(path.sep).join('/'));
let added = 0; const large = [];
for (const rel of files) {
  const size = fs.statSync(path.join(ROOT, rel)).size;
  if (size > LARGE) large.push(`${rel} (${Math.round(size / 1e6)} MB)`);
  if (byPath.has(rel)) continue;
  const category = rel.startsWith('photos-and-videos/') ? (rel.endsWith('.mp4') || rel.endsWith('.mov') ? 'video-footage' : 'guest-experiences') : rel.split('/')[1];
  byPath.set(rel, {
    path: rel, category,
    name: path.basename(rel).replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase()),
    description: '', tags: [], credit: '', consent: CONSENT_CATEGORIES.includes(category) ? 'pending' : 'not-required', shotOn: '',
  });
  added++;
}
// Entries outside 02-media-library (e.g. the website's own /assets) are kept as they are.
const missing = [...byPath.keys()].filter((p) => (p.startsWith('02-media-library/') || p.startsWith('photos-and-videos/')) && !files.includes(p));
if (process.argv.includes('--prune')) missing.forEach((p) => byPath.delete(p));
manifest.assets = [...byPath.values()].sort((a, b) => a.path.localeCompare(b.path));
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');

console.log(`media manifest: ${files.length} files, ${added} new entr${added === 1 ? 'y' : 'ies'}.`);
if (missing.length) console.log(`${missing.length} entr${missing.length === 1 ? 'y has' : 'ies have'} no file${process.argv.includes('--prune') ? ' (removed)' : ' (run with --prune to remove)'}:\n  ${missing.join('\n  ')}`);
if (large.length) console.log(`Over 50 MB: keep these out of git (use Git LFS or shared storage):\n  ${large.join('\n  ')}`);
const undescribed = manifest.assets.filter((a) => !a.description).length;
if (undescribed) console.log(`${undescribed} file${undescribed === 1 ? '' : 's'} still need a description (used as alt text).`);
