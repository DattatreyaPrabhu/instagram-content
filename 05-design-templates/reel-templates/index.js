// Reel cover templates (1080×1920). The profile grid crops covers to the centre
// 1080×1440, so all type sits between y=240 and y=1680.
import { text, image, shade, rule, logo, bg, doc } from '../shared-layers.js';
import plansData from './production-plans.json';

const C = { align: 'center', x: 96, w: 888 };

export const reelPlans = plansData.plans;

export const reelCoverTemplates = [
  {
    id: 'reel-cover-series', name: 'Reel cover · series', category: 'Reel cover', format: 'story',
    description: 'Series cover: series name and number, episode title in italic. Grid-safe.',
    build: () => doc('story', 'Reel cover', bg.atmosphere('sky-room', 31), [
      image({ h: 1920, placeholder: 'Cover frame from the reel' }),
      shade({ h: 1920, start: 0.2, fromAlpha: 0.05, toAlpha: 0.7 }),
      logo({ x: 508, y: 300, w: 64, h: 64, color: '$goldLight' }),
      text('eyebrow', '30 seconds in the Amazon · 01', { ...C, y: 1240 }),
      text('headlineItalic', 'Morning mist', { ...C, y: 1290, size: 120, color: '$ivory' }),
      rule({ x: 504, y: 1460 }),
    ]),
  },
];
