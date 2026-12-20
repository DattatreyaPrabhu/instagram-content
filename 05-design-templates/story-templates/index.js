// Story templates (1080×1920). Keep text out of the top 250 px and bottom 340 px:
// Instagram's own controls sit there. Areas marked "sticker" are where the native
// question, poll or countdown sticker is placed in the Instagram app.
import { text, image, video, shade, rule, border, logo, ornament, shape, bg, doc } from '../shared-layers.js';

const C = { align: 'center', x: 96, w: 888 };
const sticker = (y, h, label) => [
  shape({ name: 'Sticker area', x: 140, y, w: 800, h, fill: '$ivory', fillAlpha: 0.1, stroke: '$ivory', strokeWidth: 2, radius: 36, dashed: true }),
  text('caption', label, { ...C, y: y + h / 2 - 14, size: 20, opacity: 0.6, name: 'Sticker note' }),
];

export const storyTemplates = [
  {
    id: 'story-announcement', name: 'Announcement', category: 'Promotional', format: 'story',
    description: 'Full-bleed photograph or video still, headline in the lower third, link prompt.',
    build: () => doc('story', 'Announcement', bg.atmosphere('canopy-dusk', 4), [
      image({ h: 1920, placeholder: 'Vertical photograph' }),
      shade({ h: 1920, start: 0.35, toAlpha: 0.9 }),
      logo({ x: 504, y: 270, w: 72, h: 72, color: '$goldLight' }),
      text('eyebrow', 'Now open', { ...C, y: 1100 }),
      text('headline', 'Enquiries for', { ...C, y: 1150, size: 112 }),
      text('headlineItalic', 'the May group.', { ...C, y: 1262, size: 112 }),
      rule({ x: 504, y: 1430 }),
      text('caption', 'Tap the link · {website}', { ...C, y: 1470 }),
    ]),
  },
  {
    id: 'story-faq', name: 'FAQ', category: 'Educational', format: 'story', series: 'faq',
    description: 'You-asked format: question in italic display, calm answer.',
    build: () => doc('story', 'FAQ', bg.atmosphere('marble', 12), [
      text('eyebrow', 'You asked', { x: 96, y: 300, color: '$goldDeep' }),
      text('numeral', 'Q.', { x: 84, y: 360, size: 220, color: '$goldDeep' }),
      text('title', 'What is the food like during a dieta?', { x: 96, y: 640, w: 880, size: 92, italic: true, weight: 300, color: '$umber' }),
      rule({ x: 96, y: 1000, color: '$goldDeep' }),
      text('body', 'Simple and nourishing: rice, plantain, river fish, vegetables and fruit, prepared without salt, sugar, oil or spice. Our kitchen cooks for each guest\u2019s dieta.', { x: 96, y: 1050, w: 880, size: 40, color: '$umber' }),
      text('caption', 'More answers in highlights', { x: 96, y: 1500, w: 880, color: '$stone' }),
    ]),
  },
  {
    id: 'story-question', name: 'Question prompt', category: 'Engagement', format: 'story',
    description: 'Invites questions. Place Instagram\u2019s question sticker in the marked area.',
    build: () => doc('story', 'Question prompt', bg.atmosphere('sky-room', 8), [
      image({ h: 1920, placeholder: 'Optional photograph' }),
      shade({ h: 1920, start: 0, fromAlpha: 0.3, toAlpha: 0.75 }),
      text('eyebrow', 'Ask us anything', { ...C, y: 420 }),
      text('headline', 'What would you', { ...C, y: 480, size: 104 }),
      text('headlineItalic', 'like to know?', { ...C, y: 584, size: 104 }),
      ...sticker(860, 380, 'Place question sticker here'),
      text('caption', 'Answered by the founders on Friday', { ...C, y: 1360, opacity: 0.85 }),
    ]),
  },
  {
    id: 'story-poll', name: 'Poll concept (this or that)', category: 'Engagement', format: 'story',
    description: 'Two photographs side by side; add the native poll sticker over the marked area.',
    build: () => doc('story', 'Poll', bg.atmosphere('velvet', 10), [
      text('eyebrow', 'This or that', { ...C, y: 300 }),
      text('title', 'Sunrise on the river, or rain on the maloca roof?', { ...C, x: 120, w: 840, y: 360, size: 72, italic: true, weight: 300 }),
      image({ x: 96, y: 640, w: 432, h: 620, radius: 24, placeholder: 'Option A' }),
      image({ x: 552, y: 640, w: 432, h: 620, radius: 24, placeholder: 'Option B' }),
      text('caption', 'Sunrise', { x: 96, y: 1290, w: 432, align: 'center', color: '$goldLight' }),
      text('caption', 'Rain', { x: 552, y: 1290, w: 432, align: 'center', color: '$goldLight' }),
      ...sticker(1380, 170, 'Place poll sticker here'),
    ]),
  },
  {
    id: 'story-countdown', name: 'Countdown', category: 'Promotional', format: 'story',
    description: 'Big number, date and a space for the native countdown sticker.',
    build: () => doc('story', 'Countdown', bg.atmosphere('canopy-dusk', 17), [
      shade({ h: 1920, start: 0, fromAlpha: 0.15, toAlpha: 0.7 }),
      text('eyebrow', 'The May group', { ...C, y: 320 }),
      text('numeral', '12', { ...C, y: 400, size: 440, italic: false }),
      text('headline', 'days until', { ...C, y: 860, size: 96 }),
      text('headlineItalic', 'we gather.', { ...C, y: 956, size: 96 }),
      ...sticker(1150, 220, 'Place countdown sticker here'),
      text('caption', 'Final places · link in bio', { ...C, y: 1470 }),
    ]),
  },
  {
    id: 'story-booking', name: 'Booking enquiry', category: 'Promotional', format: 'story',
    description: 'Direct, warm invitation to message. Pairs with a keyword auto-reply.',
    build: () => doc('story', 'Booking enquiry', bg.atmosphere('velvet', 17), [
      border({ x: 48, y: 230, w: 984, h: 1400, color: '$gilt', opacity: 0.6, double: true, gap: 12 }),
      logo({ x: 504, y: 330, w: 72, h: 72 }),
      text('eyebrow', 'Enquiries open', { ...C, y: 560 }),
      text('headline', 'Send us', { ...C, y: 620, size: 120 }),
      text('headlineItalic', 'a message.', { ...C, y: 740, size: 120 }),
      text('body', 'A real person answers, usually within a day. Write RIVER and we will send you dates and the preparation guide.', { ...C, x: 150, w: 780, y: 940, size: 38 }),
      shape({ name: 'Button', x: 290, y: 1250, w: 500, h: 104, radius: 52, fill: '$gilt', fillAlpha: 1 }),
      text('eyebrow', 'Message us', { x: 290, w: 500, y: 1288, align: 'center', color: '$navy' }),
    ]),
  },
  {
    id: 'story-team', name: 'Meet the team', category: 'Social proof', format: 'story', series: 'meet-the-team',
    description: 'Portrait in a gilt oval under the gallery picture light, name and role. Re-share of the feed post.',
    build: () => doc('story', 'Meet the team', bg.atmosphere('gallery', 5), [
      shape({ name: 'Gilt oval', shape: 'oval', x: 250, y: 300, w: 580, h: 800, fill: null, stroke: '$gilt', strokeWidth: 18 }),
      shape({ name: 'Oval rim', shape: 'oval', x: 266, y: 316, w: 548, h: 768, fill: null, stroke: '$goldLight', strokeWidth: 1.5, opacity: 0.7 }),
      image({ x: 268, y: 318, w: 544, h: 764, shape: 'oval', placeholder: 'Portrait (with consent)' }),
      shade({ y: 1100, h: 820, start: 0, fromAlpha: 0, toAlpha: 0.6 }),
      text('eyebrow', 'Meet the team', { ...C, y: 1200 }),
      text('title', '[Name]', { ...C, y: 1250, size: 112, weight: 300 }),
      text('caption', '[Role]', { ...C, y: 1385, color: '$goldLight' }),
      text('quote', '\u201C[One sentence in their own words.]\u201D', { ...C, x: 140, w: 800, y: 1440, size: 44 }),
    ]),
  },
  {
    id: 'story-video', name: 'Video reference', category: 'Video', format: 'story',
    description: 'Places a library video clip as the story background (its still frame is exported; upload the clip itself in Instagram).',
    build: () => doc('story', 'Video story', bg.atmosphere('nocturne', 9), [
      video({ h: 1920, placeholder: 'Choose a video clip from the library' }),
      shade({ h: 1920, start: 0.55, toAlpha: 0.75 }),
      text('caption', '{location}', { ...C, y: 1450, color: '$goldLight' }),
      text('title', 'Sound on.', { ...C, y: 1490, size: 84, italic: true, weight: 300 }),
    ]),
  },
  {
    id: 'story-pause', name: 'Pause card', category: 'Inspirational', format: 'story',
    description: 'A daily moment of stillness.',
    build: () => doc('story', 'Pause card', bg.atmosphere('sky-room', 23), [
      shade({ h: 1920, start: 0, fromAlpha: 0.1, toAlpha: 0.5 }),
      ornament({ kind: 'sun', x: 500, y: 720, w: 80, h: 80, color: '$goldLight' }),
      text('headline', 'Pause.', { ...C, y: 850, size: 140 }),
      text('headlineItalic', 'Then continue.', { ...C, y: 990, size: 80 }),
      text('caption', '{handle}', { ...C, y: 1500, opacity: 0.75 }),
    ]),
  },
];
