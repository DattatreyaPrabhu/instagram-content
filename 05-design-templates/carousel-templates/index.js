// Carousel slide layouts (1080×1350) and complete carousel sets.
// "{n} / {total}" is replaced with the slide position (e.g. "02 / 06") at render time,
// so numbering stays correct when slides are added, removed or reordered.
import { text, image, shade, rule, border, logo, ornament, shape, bg, doc } from '../shared-layers.js';

const C = { align: 'center', x: 96, w: 888 };
const num = (color = '$goldLight') => text('caption', '{n} / {total}', { x: 780, y: 76, w: 204, align: 'right', size: 22, color, name: 'Slide number' });
const swipe = (color = '$ivory') => text('caption', 'Swipe', { x: 780, y: 1240, w: 204, align: 'right', size: 22, color, opacity: 0.7, name: 'Swipe cue' });

export const slideLayouts = [
  {
    id: 'carousel-opening', name: 'Opening · photograph', role: 'opening', format: 'carousel',
    description: 'Full-bleed cover with series label and two-line headline.',
    build: (o = {}) => doc('carousel', 'Opening', bg.atmosphere('sky-room', 2), [
      image({ placeholder: 'Cover photograph' }),
      shade({ start: 0.35, toAlpha: 0.85 }),
      num(),
      text('eyebrow', o.eyebrow || 'Inside the retreat · 03', { x: 96, y: 880 }),
      text('headline', o.title || 'The guest', { x: 96, y: 930, size: 120 }),
      text('headlineItalic', o.italic || 'tambos.', { x: 96, y: 1045, size: 120 }),
      swipe(),
    ]),
  },
  {
    id: 'carousel-plant-cover', name: 'Opening · plant plate', role: 'opening', format: 'carousel', series: 'plant-wisdom',
    description: 'Plant Wisdom opener: arched botanical photograph, name in italic, Latin binomial.',
    build: (o = {}) => doc('carousel', 'Plant cover', bg.atmosphere('velvet', 10), [
      border({ x: 40, y: 40, w: 1000, h: 1270, color: '$gilt', opacity: 0.5 }),
      num(),
      shape({ name: 'Arch frame', shape: 'arch', x: 264, y: 134, w: 552, h: 672, fill: null, stroke: '$gilt', strokeWidth: 3, opacity: 0.9 }),
      image({ x: 280, y: 150, w: 520, h: 640, shape: 'arch', placeholder: 'Plant photograph' }),
      text('eyebrow', 'Plant wisdom · 02', { ...C, y: 850 }),
      text('headlineItalic', o.title || 'Bobinsana', { ...C, y: 900, size: 132, color: '$ivory' }),
      text('latin', o.latin || 'Calliandra angustifolia', { ...C, y: 1050 }),
      swipe(),
    ]),
  },
  {
    id: 'carousel-guide-cover', name: 'Opening · journey guide', role: 'opening', format: 'carousel', series: 'amazon-journey',
    description: 'The Amazon Journey opener with the route line motif.',
    build: (o = {}) => doc('carousel', 'Journey cover', bg.atmosphere('canopy-dusk', 6), [
      image({ placeholder: 'Optional photograph (river, plane window)' }),
      shade({ start: 0, fromAlpha: 0.25, toAlpha: 0.85 }),
      num(),
      text('eyebrow', 'The Amazon journey · 06', { x: 96, y: 300 }),
      text('headline', o.title || 'Lima to', { x: 96, y: 350, size: 128 }),
      text('headlineItalic', o.italic || 'the river.', { x: 96, y: 474, size: 128 }),
      rule({ name: 'Route line', x: 120, y: 1001, w: 840, h: 2, opacity: 0.7 }),
      ornament({ kind: 'dot', x: 108, y: 990, w: 24, h: 24 }), ornament({ kind: 'dot', x: 388, y: 990, w: 24, h: 24 }),
      ornament({ kind: 'dot', x: 668, y: 990, w: 24, h: 24 }), ornament({ kind: 'dot', x: 948, y: 990, w: 24, h: 24, color: '$ivory' }),
      text('caption', 'Lima', { x: 40, y: 1040, w: 180, align: 'center', size: 20 }),
      text('caption', 'Iquitos', { x: 310, y: 1040, w: 180, align: 'center', size: 20 }),
      text('caption', 'River', { x: 590, y: 1040, w: 180, align: 'center', size: 20 }),
      text('caption', 'Retreat', { x: 870, y: 1040, w: 180, align: 'center', size: 20, color: '$goldLight' }),
      swipe(),
    ]),
  },
  {
    id: 'carousel-text', name: 'Text · paper', role: 'content', format: 'carousel',
    description: 'Eyebrow, title and body on ivory marble. For explanations.',
    build: (o = {}) => doc('carousel', 'Text slide', bg.atmosphere('marble', 4), [
      num('$goldDeep'),
      text('eyebrow', o.eyebrow || 'In tradition', { x: 96, y: 300, color: '$goldDeep' }),
      text('title', o.title || 'A plant of the riverbank', { x: 96, y: 360, w: 860, size: 88, weight: 300, color: '$umber' }),
      rule({ x: 96, y: 620, color: '$goldDeep' }),
      text('body', o.body || 'Write two to four short sentences. One idea per slide. Describe traditional use; never promise an outcome.', { x: 96, y: 664, w: 860, size: 38, color: '$umber' }),
    ]),
  },
  {
    id: 'carousel-image-caption', name: 'Photograph + caption', role: 'content', format: 'carousel',
    description: 'Photograph above, short caption below on paper.',
    build: (o = {}) => doc('carousel', 'Photo + caption', bg.atmosphere('marble', 5), [
      image({ x: 0, y: 0, w: 1080, h: 880, placeholder: 'Photograph' }),
      num('$ivory'),
      text('eyebrow', o.eyebrow || 'Where it grows', { x: 96, y: 950, color: '$goldDeep' }),
      text('title', o.title || 'Along the river, where the water rises.', { x: 96, y: 1000, w: 880, size: 60, weight: 300, italic: true, color: '$umber' }),
      text('caption', '{handle}', { x: 96, y: 1250, w: 500, size: 20, color: '$stone' }),
    ]),
  },
  {
    id: 'carousel-split', name: 'Split · photograph and text', role: 'content', format: 'carousel',
    description: 'Half photograph, half dark panel. Good for rooms and details.',
    build: (o = {}) => doc('carousel', 'Split', bg.atmosphere('velvet', 17), [
      image({ x: 0, y: 0, w: 540, h: 1350, placeholder: 'Portrait-orientation photograph' }),
      num(),
      text('eyebrow', o.eyebrow || 'Detail', { x: 610, y: 520, w: 400 }),
      text('title', o.title || 'Palm, hardwood, cotton.', { x: 610, y: 570, w: 400, size: 64, weight: 300 }),
      rule({ x: 610, y: 800 }),
      text('body', o.body || 'Everything here is made by hand, from materials of the forest.', { x: 610, y: 840, w: 400, size: 32 }),
    ]),
  },
  {
    id: 'carousel-step', name: 'Numbered step', role: 'content', format: 'carousel', series: 'amazon-journey',
    description: 'Large gold numeral, step title and instructions.',
    build: (o = {}) => doc('carousel', 'Step', bg.atmosphere('velvet', 24), [
      num(),
      text('numeral', o.numeral || '1', { x: 80, y: 180, size: 380 }),
      text('eyebrow', o.eyebrow || 'Step one', { x: 96, y: 640 }),
      text('title', o.title || 'Fly to Lima', { x: 96, y: 690, w: 880, size: 92, weight: 300 }),
      rule({ x: 96, y: 840 }),
      text('body', o.body || 'Most guests connect through Madrid, Amsterdam, Miami or Bogotá. Plan to land the day before your Iquitos flight.', { x: 96, y: 880, w: 860, size: 36 }),
    ]),
  },
  {
    id: 'carousel-quote', name: 'Quote', role: 'content', format: 'carousel',
    description: 'A single line in display italic over atmosphere.',
    build: (o = {}) => doc('carousel', 'Quote', bg.atmosphere('sky-room', 13), [
      shade({ start: 0, fromAlpha: 0.25, toAlpha: 0.6 }),
      num(),
      ornament({ kind: 'sun', x: 500, y: 420, w: 80, h: 80, color: '$goldLight' }),
      text('quote', o.quote || 'The river teaches patience by example.', { ...C, x: 140, w: 800, y: 560, size: 80 }),
    ]),
  },
  {
    id: 'carousel-closing', name: 'Closing · call to action', role: 'closing', format: 'carousel',
    description: 'Monogram, call to action and handle. Always the last slide.',
    build: (o = {}) => doc('carousel', 'Closing', bg.atmosphere('velvet', 31), [
      border({ x: 40, y: 40, w: 1000, h: 1270, color: '$gilt', opacity: 0.5 }),
      num(),
      logo({ x: 480, y: 330, w: 120, h: 120 }),
      text('headline', o.title || 'Save this for', { ...C, y: 560, size: 96 }),
      text('headlineItalic', o.italic || 'when you are preparing.', { ...C, y: 660, size: 96 }),
      rule({ x: 504, y: 900 }),
      text('eyebrow', 'Follow {handle}', { ...C, y: 940 }),
      text('caption', '{website}', { ...C, y: 990, size: 20, opacity: 0.7 }),
    ]),
  },
];

const L = (id, o) => slideLayouts.find((l) => l.id === id).build(o);

export const carouselSets = [
  { id: 'set-plant-wisdom', name: 'Plant Wisdom (6 slides)', series: 'plant-wisdom', description: 'Cover, tradition, habitat, how it is worked with here, safety, closing.',
    build: () => [
      L('carousel-plant-cover'),
      L('carousel-text', { eyebrow: 'In tradition', title: 'A plant of the heart and the water', body: 'In Amazonian tradition, Bobinsana is associated with empathy, dreaming and connection. It grows along riverbanks and bends with the current.' }),
      L('carousel-image-caption', { eyebrow: 'Where it grows', title: 'On the riverbank, flowering where the water rises.' }),
      L('carousel-text', { eyebrow: 'Here at the retreat', title: 'Worked with inside a dieta', body: 'Only within a supervised dieta, guided by our maestro, with the preparation and food that tradition asks for.' }),
      L('carousel-text', { eyebrow: 'Please note', title: 'What this is not', body: 'This is cultural education, not medical advice. Never prepare or take plants on your own. Tell us about any medication before you book.' }),
      L('carousel-closing'),
    ] },
  { id: 'set-inside-retreat', name: 'Inside the Retreat (6 slides)', series: 'inside-the-retreat', description: 'Architecture-magazine tour of one space.',
    build: () => [
      L('carousel-opening'),
      L('carousel-image-caption', { eyebrow: 'Morning', title: 'Light arrives through the canopy at six.' }),
      L('carousel-split', { eyebrow: 'Detail', title: 'Linen, net and hardwood.' }),
      L('carousel-image-caption', { eyebrow: 'The terrace', title: 'A hammock, and nothing but forest.' }),
      L('carousel-split', { eyebrow: 'Bathroom', title: 'Private, with rainwater shower.' }),
      L('carousel-closing', { title: 'Your place', italic: 'in the forest.' }),
    ] },
  { id: 'set-amazon-journey', name: 'The Amazon Journey (6 slides)', series: 'amazon-journey', description: 'Route cover, four steps, closing.',
    build: () => [
      L('carousel-guide-cover'),
      L('carousel-step'),
      L('carousel-step', { numeral: '2', eyebrow: 'Step two', title: 'Lima to Iquitos', body: 'About 1 h 45 min. Iquitos cannot be reached by road: the only way in is by air or river.' }),
      L('carousel-step', { numeral: '3', eyebrow: 'Step three', title: 'We meet you', body: 'Our team waits at arrivals with your name. We track your flight, so a delay is our problem, not yours.' }),
      L('carousel-step', { numeral: '4', eyebrow: 'Step four', title: 'By boat to the retreat', body: 'Ninety minutes on the river, with lunch on board. The engine stops; the forest begins.' }),
      L('carousel-closing'),
    ] },
  { id: 'set-faq', name: 'FAQ carousel (5 slides)', series: 'faq', description: 'Four questions and a closing slide.',
    build: () => [
      L('carousel-opening', { eyebrow: 'Frequently asked · 07', title: 'Your questions,', italic: 'answered.' }),
      L('carousel-text', { eyebrow: 'Question one', title: 'Is there Wi-Fi?', body: 'In the main hall, for a few hours a day. Most guests are glad to be offline in their tambo.' }),
      L('carousel-text', { eyebrow: 'Question two', title: 'Can I come alone?', body: 'Most guests do. You have your own tambo and the support of the whole team.' }),
      L('carousel-text', { eyebrow: 'Question three', title: 'What should I bring?', body: 'Light long sleeves, a head torch, a journal. Our packing guide has the full list.' }),
      L('carousel-closing', { title: 'More questions?', italic: 'Send us a message.' }),
    ] },
  { id: 'set-blank', name: 'Blank (opening + closing)', description: 'Start from an opening and a closing slide.',
    build: () => [L('carousel-opening'), L('carousel-closing')] },
];
