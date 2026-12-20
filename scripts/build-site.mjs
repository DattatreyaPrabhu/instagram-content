#!/usr/bin/env node
// Assembles the deployable site in dist/:
//   dist/index.html, dist/assets/  the Atelier website (from the repository root)
//   dist/studio/                   the Creative Studio (built by `vite build`)
//   dist/05-design-templates/previews/, and the strategy and calendar JSON the
//   website's rooms read (same paths as in the repository)
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIST = path.join(ROOT, 'dist');
if (!fs.existsSync(path.join(DIST, 'studio', 'index.html'))) {
  console.error('dist/studio is missing: run `vite build` first (npm run build does both).');
  process.exit(1);
}
fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(DIST, 'index.html'));
fs.rmSync(path.join(DIST, 'assets'), { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'assets'), path.join(DIST, 'assets'), { recursive: true });
// What the website's rooms read, at the same paths as in the repository.
const SHARED = [
  '05-design-templates/previews',
  '03-content-strategy/content-pillars/pillars.json',
  '03-content-strategy/content-pillars/series.json',
  '06-content-calendar/monthly-plans',
];
for (const rel of SHARED) {
  const src = path.join(ROOT, rel), dest = path.join(DIST, rel);
  if (!fs.existsSync(src)) { console.warn(`site: ${rel} is missing (run npm run previews)`); continue; }
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(src, dest, { recursive: true });
}
console.log('site: website at dist/ (with its rooms), Creative Studio at dist/studio/');
