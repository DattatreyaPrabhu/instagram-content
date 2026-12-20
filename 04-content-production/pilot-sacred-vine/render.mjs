// Renders every .board in each pilot page to exports/ at Instagram size.
// Usage: node 04-content-production/pilot-sacred-vine/render.mjs [page.html ...]
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(dir, 'exports');
fs.mkdirSync(out, { recursive: true });
const pages = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(dir).filter((f) => /^\d\d-.*\.html$/.test(f));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
for (const file of pages) {
  await page.goto('file://' + path.join(dir, path.basename(file)));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const boards = await page.$$('.board');
  const base = path.basename(file, '.html');
  for (const [i, b] of boards.entries()) {
    const transparent = await b.evaluate((el) => el.classList.contains('overlay'));
    const name = boards.length > 1 ? `${base}-${String(i + 1).padStart(2, '0')}` : base;
    const target = path.join(out, `${name}.${transparent ? 'png' : 'jpg'}`);
    await b.screenshot(transparent ? { path: target, omitBackground: true } : { path: target, type: 'jpeg', quality: 95 });
    console.log('wrote', path.relative(dir, target));
  }
}
await browser.close();
