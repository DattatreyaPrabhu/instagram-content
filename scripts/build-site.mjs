#!/usr/bin/env node
// Assembles the deployable site in dist/:
//   dist/index.html, dist/assets/  the Atelier website (from the repository root)
//   dist/studio/                   the Creative Studio (built by `vite build`)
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
console.log('site: website at dist/, Creative Studio at dist/studio/');
