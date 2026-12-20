// Renders every .board in each pilot page to exports/ at Instagram size.
// Usage: node 04-content-production/pilot-sacred-vine/render.mjs [page.html ...]
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import http from 'node:http';

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(dir, 'exports');
fs.mkdirSync(out, { recursive: true });
const pages = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(dir).filter((f) => /^\d\d-.*\.html$/.test(f));

// Serve the repository over http so ES modules and the font imports load
const root = path.resolve(dir, '../..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const base = `http://localhost:${server.address().port}/${path.relative(root, dir)}/`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
for (const file of pages) {
  await page.goto(base + path.basename(file));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const boards = await page.$$('.board');
  const stem = path.basename(file, '.html');
  for (const [i, b] of boards.entries()) {
    const transparent = await b.evaluate((el) => el.classList.contains('overlay'));
    const name = boards.length > 1 ? `${stem}-${String(i + 1).padStart(2, '0')}` : stem;
    const target = path.join(out, `${name}.${transparent ? 'png' : 'jpg'}`);
    await b.screenshot(transparent ? { path: target, omitBackground: true } : { path: target, type: 'jpeg', quality: 95 });
    console.log('wrote', path.relative(dir, target));
  }
}
await browser.close();
server.close();
