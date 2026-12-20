// Feed post templates (1080×1350). Photographic, inspirational, testimonial and series posts.
// Promotional and educational posts live in their own folders. All colours are brand tokens.
import { text, image, shade, rule, border, logo, ornament, shape, bg, doc } from '../shared-layers.js';

const C = { align: 'center', x: 96, w: 888 };

export const postTemplates = [
  {
    id: 'post-photo-caption', name: 'Photographic plate', category: 'Photographic', format: 'post',
    description: 'A single photograph given room to breathe: hairline border, plate number and place/time caption. Inside the Retreat, Amazon Experience.',
    build: () => doc('post', 'Photographic plate', bg.atmosphere('dawn-mist', 19), [
      image({ placeholder: 'Hero photograph · landscape, room or detail' }),
      shade({ start: 0.55, toAlpha: 0.78 }),
      border({ x: 40, y: 40, w: 1000, h: 1270, opacity: 0.45 }),
      text('eyebrow', 'Plate IV', { x: 96, y: 1138, w: 600, color: '$goldLight' }),
      text('title', 'The river deck · 17:48', { x: 96, y: 1180, w: 760, size: 60, italic: true, weight: 300 }),
      logo({ x: 940, y: 1186, w: 64, h: 64, color: '$goldLight' }),
    ]),
  },
  {
    id: 'post-quote', name: 'Stillness quote', category: 'Inspirational', format: 'post',
    description: 'Two-line typographic frame over a misty rainforest atmosphere (or your own photograph).',
    build: () => doc('post', 'Stillness quote', bg.atmosphere('dawn-mist', 11), [
      image({ placeholder: 'Optional photograph (leave empty to use the atmosphere)', opacity: 1 }),
      shade({ start: 0, fromAlpha: 0.2, toAlpha: 0.7 }),
      ornament({ kind: 'sun', x: 500, y: 390, w: 80, h: 80, color: '$goldLight' }),
      text('headline', 'Slow is not empty.', { ...C, y: 530, size: 100 }),
      text('headlineItalic', 'It is where you finally hear things.', { ...C, x: 110, w: 860, y: 650, size: 62, lineHeight: 1.1 }),
      rule({ x: 504, y: 860, w: 72 }),
      text('caption', '{handle}', { ...C, y: 1200, color: '$bone', opacity: 0.8 }),
    ]),
  },
  {
    id: 'post-testimonial', name: 'Guest words (testimonial)', category: 'Testimonial', format: 'post',
    description: 'For a verbatim, consented guest quote only. The placeholder must be replaced with the guest\'s exact words.',
    build: () => doc('post', 'Guest words', bg.solid('$canopy'), [
      border({ x: 40, y: 40, w: 1000, h: 1270, color: '$gold', opacity: 0.35, double: true, gap: 10 }),
      text('numeral', '\u201C', { ...C, y: 150, size: 300, italic: false, color: '$gold' }),
      text('quote', '[The guest\u2019s exact words, unedited for meaning. Replace only with a consented quote.]', { ...C, x: 130, w: 820, y: 430, size: 62 }),
      rule({ x: 504, y: 900, w: 72 }),
      text('eyebrow', '[First name] · [Month year]', { ...C, y: 940 }),
      text('caption', 'Shared with written permission', { ...C, y: 990, size: 20, opacity: 0.55 }),
      logo({ x: 508, y: 1180, w: 64, h: 64 }),
    ]),
  },
  {
    id: 'post-faq', name: 'FAQ answer', category: 'Educational', format: 'post', series: 'faq',
    description: 'Frequently Asked Questions series: one real question, a calm and precise answer, on raw-cotton paper.',
    build: () => doc('post', 'FAQ answer', bg.atmosphere('paper', 3), [
      text('eyebrow', 'Frequently asked · 07', { x: 96, y: 110, color: '$goldDeep' }),
      text('numeral', 'Q.', { x: 84, y: 170, size: 210, color: '$goldDeep' }),
      text('title', 'Do I need any experience before a dieta?', { x: 96, y: 430, w: 860, size: 84, italic: true, weight: 300, color: '$umber' }),
      rule({ x: 96, y: 720, color: '$goldDeep' }),
      text('body', 'No. What matters is honest preparation. We send a preparation guide six weeks before you arrive, and speak with every guest before a place is confirmed.', { x: 96, y: 760, w: 860, color: '$umber', size: 36 }),
      text('caption', '{handle}', { x: 96, y: 1236, w: 600, color: '$fern' }),
      logo({ x: 944, y: 1214, w: 56, h: 56, color: '$goldDeep' }),
    ]),
  },
  {
    id: 'post-portrait', name: 'Meet the team (portrait)', category: 'Social proof', format: 'post', series: 'meet-the-team',
    description: 'Environmental portrait in an arched frame, name, role and one sentence in their own words.',
    build: () => doc('post', 'Meet the team', bg.solid('$ink'), [
      border({ x: 40, y: 40, w: 1000, h: 1270, color: '$gold', opacity: 0.3 }),
      shape({ name: 'Arch frame', shape: 'arch', x: 234, y: 114, w: 612, h: 752, fill: null, stroke: '$gold', strokeWidth: 1.5, opacity: 0.6 }),
      image({ x: 250, y: 130, w: 580, h: 720, shape: 'arch', placeholder: 'Environmental portrait (with consent)' }),
      text('eyebrow', 'Meet the team · 05', { ...C, y: 905 }),
      text('title', '[Name]', { ...C, y: 955, size: 92, weight: 300 }),
      text('caption', '[Role]', { ...C, y: 1068, color: '$goldLight' }),
      text('quote', '\u201C[One sentence, in their own words.]\u201D', { ...C, x: 150, w: 780, y: 1130, size: 42 }),
    ]),
  },
];
