// MODULE 04 — Story Designer. Vertical 1080×1920 stories and reel covers, with safe zones.
import { createDesignerPage } from '../shared/designer-page.js';
import { storyDesignerTemplates } from '@templates/index.js';
import { doc, bg, text, logo } from '@templates/shared-layers.js';
import { formats } from '../shared/brand.js';

const blank = () => doc('story', 'Blank story', bg.atmosphere('dawn-mist', 3), [
  text('headline', 'Your headline', { x: 96, y: 860, w: 888, align: 'center' }),
  logo({ x: 504, y: 280, w: 72, h: 72 }),
]);

export const mount = createDesignerPage({
  module: 'story', title: 'Module 04 · Story Designer',
  intro: 'Stories and reel covers at 1080 × 1920. Shaded bands show where Instagram\u2019s own controls sit: keep words out of them. Sticker areas mark where to add native polls, questions and countdowns.',
  templates: storyDesignerTemplates, blank, safeZone: formats.safeZones.story, allowVideo: true,
});
