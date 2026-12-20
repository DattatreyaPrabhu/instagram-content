// Educational post templates: plant knowledge and facts.
import { text, image, rule, logo, shade, shape, bg, doc } from '../shared-layers.js';

const C = { align: 'center', x: 96, w: 888 };

export const educationalTemplates = [
  {
    id: 'post-plant', name: 'Plant introduction', category: 'Educational', format: 'post', series: 'plant-wisdom',
    description: 'Botanical-plate layout: arched plant photograph, name, Latin binomial and one sentence of tradition.',
    build: () => doc('post', 'Plant introduction', bg.atmosphere('paper', 9), [
      shape({ name: 'Arch frame', shape: 'arch', x: 286, y: 96, w: 508, h: 608, fill: null, stroke: '$goldDeep', strokeWidth: 1.5, opacity: 0.7 }),
      image({ x: 300, y: 110, w: 480, h: 580, shape: 'arch', placeholder: 'Plant photograph (macro)' }),
      text('eyebrow', 'Plant wisdom · 02', { ...C, y: 745, color: '$goldDeep' }),
      text('title', 'Bobinsana', { ...C, y: 795, size: 128, weight: 300, color: '$umber' }),
      text('latin', 'Calliandra angustifolia', { ...C, y: 940, color: '$goldDeep' }),
      text('body', 'A riverbank shrub with soft pink flowers, traditionally associated with the heart and with water.', { ...C, x: 150, w: 780, y: 1020, size: 34, color: '$umber' }),
      logo({ x: 516, y: 1236, w: 48, h: 48, color: '$goldDeep' }),
    ]),
  },
  {
    id: 'post-numbers', name: 'In numbers (fact)', category: 'Educational', format: 'post',
    description: 'One striking, sourced number. Always cite and date the source on the frame.',
    build: () => doc('post', 'In numbers', bg.atmosphere('canopy-night', 21), [
      image({ placeholder: 'Optional photograph (canopy, drone)' }),
      shade({ start: 0, fromAlpha: 0.35, toAlpha: 0.75 }),
      text('eyebrow', 'The Amazon in numbers', { ...C, y: 260 }),
      text('numeral', '10%', { ...C, y: 380, size: 330, italic: false }),
      text('title', 'of the world\u2019s known species live in the Amazon.', { ...C, x: 150, w: 780, y: 730, size: 64, weight: 300 }),
      rule({ x: 504, y: 960 }),
      text('caption', 'Source: [organisation, year] · checked [date]', { ...C, y: 1200, size: 20, opacity: 0.6 }),
    ]),
  },
];
