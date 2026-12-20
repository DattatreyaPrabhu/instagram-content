// 30 Seconds in the Amazon · No. 01 · "A day on the river" (1080x1920, 30 fps, about 28.5 s).
// 1. Renders the GSAP overlay (06-reel-a-day-on-the-river.html) frame by frame, transparent.
// 2. Cuts the owner's films with the website's golden-hour grade and 0.7 s crossfades.
// 3. Lays the overlay on top and mixes the films' own quiet ambience (wind and engine noise left out).
// Run from the repository root: node 04-content-production/pilot-sacred-vine/make-reel-river.mjs
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import http from 'node:http';

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dir, '../..');
const V = (f) => path.join(root, 'photos-and-videos/videos', `2026-12-20_${f}_v01.mp4`);
const FPS = 30, FADE = 0.7;

// [film, in-point, duration, extra filter before the grade]
const SHOTS = [
  ['river_tree-at-sunrise', 1.0, 7.0, ''],
  ['river_boats-beyond-the-buttress-roots', 0.2, 4.0, ''],
  ['river_from-the-boat', 1.0, 4.5, 'scale=1210:-2,crop=1080:1920:130:40,'], // lose the passenger at the edge
  ['maloca_roof-and-screens', 0.3, 4.0, ''],
  ['river_sunset-over-the-port', 1.0, 5.5, ''],
  ['grounds_fire-at-dusk', 3.0, 7.0, 'eq=gamma=1.12:brightness=0.02,'],
];
const END = SHOTS.reduce((s, x) => s + x[2], 0) - FADE * (SHOTS.length - 1); // 28.5

// The website's grade: warm highlights, a little sepia, shadows leaning to forest green, soft vignette
const GRADE = 'eq=saturation=1.08:contrast=1.06:brightness=-0.01,'
  + 'colorbalance=rs=-0.02:gs=0.02:bs=-0.03:rm=0.04:gm=0.01:bm=-0.04:rh=0.04:gh=0.01:bh=-0.05,'
  + 'vignette=angle=PI/4.6';

// 1 · overlay frames
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'reel-'));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto(`http://localhost:${server.address().port}/${path.relative(root, dir)}/06-reel-a-day-on-the-river.html`);
await page.evaluate(() => document.fonts.ready);
const frames = Math.round(END * FPS);
for (let i = 0; i < frames; i++) {
  await page.evaluate((t) => window.__seek(t), i / FPS);
  await page.screenshot({ path: path.join(tmp, `f${String(i).padStart(4, '0')}.png`), omitBackground: true });
}
await browser.close();
server.close();
console.log(`overlay: ${frames} frames`);

// 2 + 3 · cut, grade, overlay, mix
const args = ['-y', '-v', 'error'];
const f = [];
SHOTS.forEach(([film, ss, t, pre], i) => {
  args.push('-ss', String(ss), '-t', String(t), '-i', V(film));
  f.push(`[${i}:v]${pre}scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=${FPS},${GRADE},format=yuv420p,settb=AVTB[v${i}]`);
});
let prev = 'v0', off = 0;
for (let i = 1; i < SHOTS.length; i++) {
  off += SHOTS[i - 1][2] - FADE;
  f.push(`[${prev}][v${i}]xfade=transition=fade:duration=${FADE}:offset=${off.toFixed(2)}[x${i}]`);
  prev = `x${i}`;
}
const ov = SHOTS.length;
args.push('-framerate', String(FPS), '-i', path.join(tmp, 'f%04d.png'));
f.push(`[${prev}][${ov}:v]overlay=0:0:format=auto,fade=in:st=0:d=0.6,format=yuv420p[vout]`);

// Ambience: the sunrise riverbank under the first two shots, the boat (softened) under the third,
// the evening on the land under the rest. Each levelled, then crossfaded.
const A = [
  [V('river_tree-at-sunrise'), 1.0, 12.0],
  [V('river_from-the-boat'), 1.0, 4.6],
  [V('grounds_fire-at-dusk'), 0.0, 15.04],
];
A.forEach(([file, ss, t], j) => {
  args.push('-ss', String(ss), '-t', String(t), '-i', file);
  const k = ov + 1 + j;
  const tone = j === 1 ? 'highpass=f=140,lowpass=f=5000,volume=-9dB,' : 'highpass=f=90,';
  f.push(`[${k}:a]aformat=sample_rates=48000:channel_layouts=stereo,${tone}loudnorm=I=-19:TP=-2:LRA=9[a${j}]`);
});
f.push('[a0][a1]acrossfade=d=1.2:c1=tri:c2=tri[ab]');
f.push(`[ab][a2]acrossfade=d=1.6:c1=tri:c2=tri,atrim=0:${END},afade=t=in:d=0.8,afade=t=out:st=${(END - 1.6).toFixed(2)}:d=1.6[aout]`);

const target = path.join(dir, 'exports', '06-reel-a-day-on-the-river.mp4');
args.push('-filter_complex', f.join(';'), '-map', '[vout]', '-map', '[aout]',
  '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', String(END), target);
execFileSync('ffmpeg', args, { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true, force: true });
console.log('wrote', path.relative(root, target), `${END.toFixed(1)} s`);
