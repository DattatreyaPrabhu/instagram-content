// Promotional post templates: dates, final places, launches.
import { text, image, shade, rule, border, logo, bg, doc } from '../shared-layers.js';

const C = { align: 'center', x: 96, w: 888 };

export const promotionalTemplates = [
  {
    id: 'post-promo', name: 'Join us (dates)', category: 'Promotional', format: 'post',
    description: 'Full-bleed photograph, centred two-line headline and dates. For group announcements and final places.',
    build: () => doc('post', 'Join us', bg.atmosphere('river-gold', 5), [
      image({ placeholder: 'Hero photograph · river or maloca at golden hour' }),
      shade({ start: 0.3, toAlpha: 0.88 }),
      logo({ x: 508, y: 72, w: 64, h: 64, color: '$goldLight' }),
      text('eyebrow', 'May 2027 · Ten places', { ...C, y: 860 }),
      text('headline', 'Join us', { ...C, y: 910, size: 124 }),
      text('headlineItalic', 'on the river.', { ...C, y: 1028, size: 124 }),
      rule({ x: 504, y: 1190 }),
      text('caption', '{bookingUrl}', { ...C, y: 1222, size: 22, opacity: 0.8 }),
    ]),
  },
  {
    id: 'post-announcement', name: 'Season announcement', category: 'Promotional', format: 'post',
    description: 'Typographic announcement for new dates, with a double gold border.',
    build: () => doc('post', 'Season announcement', bg.solid('$canopy'), [
      border({ x: 56, y: 56, w: 968, h: 1238, color: '$gold', opacity: 0.6, double: true, gap: 12 }),
      logo({ x: 504, y: 150, w: 72, h: 72 }),
      text('eyebrow', 'New dates', { ...C, y: 400 }),
      text('headline', 'The 2027', { ...C, y: 460, size: 128 }),
      text('headlineItalic', 'season.', { ...C, y: 588, size: 128 }),
      rule({ x: 504, y: 790 }),
      text('body', 'January 12 – 24\nMarch 9 – 21\nMay 4 – 16', { ...C, y: 830, size: 40, lineHeight: 1.6 }),
      text('caption', 'Enquire · link in bio', { ...C, y: 1150, color: '$goldLight' }),
    ]),
  },
];
