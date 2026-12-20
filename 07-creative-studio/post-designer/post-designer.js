// MODULE 01 — Post Designer. Single-frame feed posts at 4:5 (default) or 1:1.
import { createDesignerPage } from '../shared/designer-page.js';
import { postDesignerTemplates } from '@templates/index.js';
import { doc, bg, text, rule, logo } from '@templates/shared-layers.js';

const blank = () => doc('post', 'Blank post', bg.solid('$navy'), [
  text('headline', 'Your headline', { x: 96, y: 520, w: 888, align: 'center' }),
  rule({ x: 504, y: 680 }),
  logo({ x: 508, y: 1220, w: 64, h: 64 }),
]);

export const mount = createDesignerPage({
  module: 'post', title: 'Module 01 · Post Designer',
  intro: 'Feed posts at 1080 × 1350. Start from a template, fill the photo slots from the library, and export.',
  templates: postDesignerTemplates, blank, formatChoices: ['post', 'square'], gridCrop: true,
});
