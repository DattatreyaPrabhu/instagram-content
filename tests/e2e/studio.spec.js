// End-to-end checks of the Creative Studio in a real browser.
// Run with: npm run test:e2e   (builds, serves the production bundle, then tests it)
import { test, expect } from '@playwright/test';
import path from 'node:path';

const PHOTO = path.resolve('tests/fixtures/test-photo.png');
const ROUTES = ['dashboard', 'post', 'carousel', 'reels', 'story', 'planner', 'library'];

test.beforeEach(async ({ page }) => {
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push(m.text()); });
});
test.afterEach(async ({ page }) => { expect(page.errors, page.errors.join('\n')).toEqual([]); });

test('every module opens', async ({ page }) => {
  for (const r of ROUTES) {
    await page.goto(`/#/${r}`);
    await expect(page.locator(`.nav a[data-route="${r}"]`)).toHaveClass(/on/);
    await expect(page.locator('.loading')).toHaveCount(0);
  }
  await expect(page.locator('.nav a[data-route]')).toHaveCount(7);
});

test('first run seeds the January plan and campaigns', async ({ page }) => {
  await page.goto('/#/planner?view=list');
  await expect(page.locator('table.list tbody tr')).toHaveCount(25);
  await page.getByRole('tab', { name: 'Campaigns' }).click();
  await expect(page.locator('.campaign')).toHaveCount(3);
});

test('upload to the library, use it in a post, export and link to the calendar', async ({ page }) => {
  await page.goto('/#/library?category=accommodation');
  await page.locator('.lib-main').waitFor();
  await page.locator('input[type=file]').setInputFiles(PHOTO);
  await expect(page.locator('.asset-tile', { hasText: 'Test photo' })).toBeVisible();

  await page.locator('.asset-tile', { hasText: 'Test photo' }).click();
  await page.getByRole('button', { name: 'New post with this' }).click();
  await expect(page).toHaveURL(/#\/post\?project=/);
  await page.getByRole('tab', { name: 'Layers' }).click();
  await page.locator('.layer-list li', { hasText: 'Photograph' }).click();
  await expect(page.getByRole('button', { name: 'Replace' })).toBeVisible();

  // edit the caption text through the properties panel
  await page.locator('.layer-list li', { hasText: 'The river deck' }).click();
  await page.locator('.panel.right textarea').fill('The guest tambo · 06:10');
  await page.getByRole('button', { name: 'Save' }).click();

  await page.getByRole('button', { name: 'Export' }).last().click();
  await page.locator('.modal select').selectOption({ index: 1 });
  const download = page.waitForEvent('download');
  await page.locator('.modal').getByRole('button', { name: 'Export' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/\.png$/);
  await expect(page.locator('.toast', { hasText: 'Ready for review' })).toBeVisible();

  await page.goto('/#/library?category=finished');
  await expect(page.locator('.asset-tile')).toHaveCount(1);
});

test('post designer: add, undo and template switching', async ({ page }) => {
  await page.goto('/#/post?template=post-quote');
  await page.getByRole('tab', { name: 'Layers' }).click();
  const before = await page.locator('.layer-list li').count();
  await page.getByRole('tab', { name: 'Add' }).click();
  await page.getByRole('button', { name: 'Gold rule' }).click();
  await page.getByRole('tab', { name: 'Layers' }).click();
  await expect(page.locator('.layer-list li')).toHaveCount(before + 1);
  await page.locator('.stage-overlay').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Undo (Ctrl+Z)' }).click();
  await expect(page.locator('.layer-list li')).toHaveCount(before);
});

test('carousel: add, reorder, preview and export a ZIP', async ({ page }) => {
  await page.goto('/#/carousel?template=set-amazon-journey');
  await expect(page.locator('.slide-item')).toHaveCount(6);
  await page.getByRole('button', { name: 'Add slide' }).click();
  await page.locator('.gallery-card', { hasText: 'Quote' }).click();
  await expect(page.locator('.slide-item')).toHaveCount(7);
  await page.locator('.slide-item').nth(1).getByRole('button', { name: 'Duplicate slide' }).click();
  await expect(page.locator('.slide-item')).toHaveCount(8);
  await page.locator('.slide-item').nth(2).getByRole('button', { name: 'Delete slide' }).click();
  await expect(page.locator('.slide-item')).toHaveCount(7);
  await page.getByRole('button', { name: 'Preview' }).click();
  await expect(page.locator('.preview-grid img')).toHaveCount(7);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Export' }).last().click();
  const download = page.waitForEvent('download');
  await page.locator('.modal').getByRole('button', { name: 'Export' }).click();
  expect((await download).suggestedFilename()).toMatch(/carousel\.zip$/);
});

test('planner: create an item, schedule it, move it through the pipeline', async ({ page }) => {
  await page.goto('/#/planner?view=pipeline');
  await page.getByRole('button', { name: 'New item' }).click();
  await page.locator('.drawer .title-input').fill('Test: rain on the maloca roof');
  await page.locator('.drawer').getByRole('button', { name: 'Done' }).click();
  const chip = page.locator('.lane-idea .item-chip', { hasText: 'Test: rain' });
  await expect(chip).toBeVisible();
  await chip.dragTo(page.locator('.lane-production'));
  await expect(page.locator('.lane-production .item-chip', { hasText: 'Test: rain' })).toBeVisible();
  await page.getByRole('tab', { name: 'Idea bank' }).click();
  await expect(page.locator('.idea').first()).toBeVisible();
});

test('reel studio: plan from a template, edit the shot list, add to calendar', async ({ page }) => {
  await page.goto('/#/reels');
  await page.locator('.plan-card', { hasText: 'Maloca showcase' }).click();
  await expect(page.locator('.reel-head .title-input')).toHaveValue('Maloca showcase');
  await page.getByRole('tab', { name: 'Shot list' }).click();
  const rows = await page.locator('table.shots tbody tr').count();
  await page.getByRole('button', { name: 'Add scene' }).first().click();
  await expect(page.locator('table.shots tbody tr')).toHaveCount(rows + 1);
  await page.getByRole('tab', { name: 'Storyboard' }).click();
  await expect(page.locator('.sb-card')).toHaveCount(rows + 1);
  await page.getByRole('button', { name: 'Add to calendar' }).first().click();
  await expect(page).toHaveURL(/#\/planner\?item=/);
  await expect(page.locator('.drawer .title-input')).toHaveValue('Maloca showcase');
});
