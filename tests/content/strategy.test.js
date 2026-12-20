// Content integrity: the strategy, templates, plans and brand rules must agree.
// These run with `npm test`, so a typo in a JSON file or a template that names a
// missing colour is caught before it reaches the Studio.
import { describe, it, expect } from 'vitest';
import brand from '../../01-brand-identity/brand.json';
import pillarsData from '../../03-content-strategy/content-pillars/pillars.json';
import seriesData from '../../03-content-strategy/content-pillars/series.json';
import ideasData from '../../03-content-strategy/content-ideas/ideas.json';
import ctasData from '../../03-content-strategy/calls-to-action/ctas.json';
import hashtagData from '../../03-content-strategy/hashtag-research/hashtags.json';
import captionData from '../../03-content-strategy/caption-library/captions.json';
import campaignData from '../../03-content-strategy/campaigns/campaigns.json';
import launchPlan from '../../06-content-calendar/monthly-plans/2027-01-launch.json';
import plansData from '../../05-design-templates/reel-templates/production-plans.json';
import { allTemplates, carouselSets, postDesignerTemplates, storyDesignerTemplates, slideLayouts, getTemplate } from '../../05-design-templates/index.js';

const pillars = pillarsData.pillars;
const series = seriesData.series;
const ideas = ideasData.ideas;
const pillarIds = new Set(pillars.map((p) => p.id));
const seriesIds = new Set(series.map((s) => s.id));
const ctaIds = new Set(ctasData.ctas.map((c) => c.id));
const FORMATS = ['post', 'carousel', 'reel', 'story'];
const MEDIA_CATEGORIES = ['amazon-rainforest', 'amazon-river', 'accommodation', 'main-hall', 'maloca', 'gardens', 'plant-photography', 'shipibo-art-and-culture', 'founders-and-team', 'guest-experiences', 'video-footage', 'audio-and-music'];

describe('pillars and series', () => {
  it('has the seven pillars, with shares adding up to 100%', () => {
    expect(pillars).toHaveLength(7);
    expect(pillars.reduce((a, p) => a + p.share, 0)).toBe(100);
  });
  it('has the eight recurring series, each on a real pillar with real templates', () => {
    expect(series).toHaveLength(8);
    for (const s of series) {
      expect(pillarIds.has(s.pillar), s.id).toBe(true);
      expect(FORMATS).toContain(s.format);
      for (const t of s.templates) expect(getTemplate(t), `${s.id} -> ${t}`).not.toBeNull();
      expect(hashtagData.sets.some((h) => h.id === s.hashtagSet), s.id).toBe(true);
    }
  });
});

describe('idea bank', () => {
  it('is extensive: at least ten ideas per pillar', () => {
    for (const p of pillars) expect(ideas.filter((i) => i.pillar === p.id).length, p.id).toBeGreaterThanOrEqual(10);
  });
  it('references only real pillars, series, formats and calls to action', () => {
    const ids = new Set();
    for (const i of ideas) {
      expect(ids.has(i.id), `duplicate ${i.id}`).toBe(false);
      ids.add(i.id);
      expect(pillarIds.has(i.pillar), i.id).toBe(true);
      if (i.series) expect(seriesIds.has(i.series), i.id).toBe(true);
      expect(FORMATS, i.id).toContain(i.format);
      expect(ctaIds.has(i.cta), i.id).toBe(true);
      expect(i.hook.length, i.id).toBeGreaterThan(5);
    }
  });
  it('covers the plant and culture topics the brief lists for the Educate pillar', () => {
    const text = ideas.filter((i) => i.pillar === 'educate').map((i) => `${i.title} ${i.hook}`).join(' ').toLowerCase();
    for (const word of ['dieta', 'bobinsana', 'ayahuma', 'chiric sanango', 'icaros', 'wildlife']) expect(text, word).toContain(word);
  });
});

describe('brand guardrails in written copy', () => {
  const banned = [/\bcures?\b/i, /\bmiracle/i, /\bguaranteed?\b/i, /\bexotic\b/i, /\btribal\b/i, /\btrip\b/i, /journey of a lifetime/i];
  const copy = [
    ...ideas.flatMap((i) => [i.title, i.hook]),
    ...captionData.frameworks.map((f) => f.example),
    ...ctasData.ctas.map((c) => c.text),
    ...plansData.plans.flatMap((p) => [p.concept, ...p.captions, ...p.scenes.map((s) => `${s.overlay} ${s.vo}`)]),
  ];
  it('avoids medical promises and words the voice guide rules out', () => {
    for (const line of copy) for (const re of banned) expect(re.test(line), `"${line}" matches ${re}`).toBe(false);
  });
  it('uses 3 to 5 hashtags per set', () => {
    for (const s of hashtagData.sets) {
      expect(s.tags.length).toBeGreaterThanOrEqual(3);
      expect(s.tags.length).toBeLessThanOrEqual(5);
    }
  });
});

describe('design templates', () => {
  const tokens = new Set([...Object.keys(brand.colours).map((k) => `$${k}`), brand.gilt.token]);
  const colourKeys = ['color', 'fill', 'stroke', 'from', 'to'];
  const docs = [
    ...allTemplates.map((t) => [t.id, t.build()]),
    ...carouselSets.flatMap((s) => s.build().map((d, i) => [`${s.id}#${i}`, d])),
  ];

  it('have unique ids', () => {
    const ids = allTemplates.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('build at Instagram sizes', () => {
    for (const t of postDesignerTemplates) expect([t.build().width, t.build().height]).toEqual([1080, 1350]);
    for (const t of storyDesignerTemplates) expect([t.build().width, t.build().height]).toEqual([1080, 1920]);
    for (const t of slideLayouts) expect(t.build().height).toBe(1350);
  });
  it('use only brand colour tokens', () => {
    for (const [id, d] of docs) {
      for (const v of [d.background.color, d.background.from, d.background.to].filter(Boolean)) expect(tokens.has(v), `${id} bg ${v}`).toBe(true);
      for (const l of d.layers) for (const k of colourKeys) if (l[k]) expect(tokens.has(l[k]), `${id} ${l.type}.${k}=${l[k]}`).toBe(true);
    }
  });
  it('use only Atelier atmospheres', async () => {
    const names = ['sky-room', 'canopy-dusk', 'sunburst', 'gallery', 'velvet', 'nocturne', 'marble', 'sienna'];
    for (const [id, d] of docs) if (d.background.kind === 'atmosphere') expect(names, `${id} ${d.background.preset}`).toContain(d.background.preset);
  });
  it('keep every text layer inside the canvas', () => {
    for (const [id, d] of docs) {
      for (const l of d.layers.filter((x) => x.type === 'text')) {
        expect(l.x, `${id}: "${l.text}"`).toBeGreaterThanOrEqual(0);
        expect(l.x + l.w, `${id}: "${l.text}"`).toBeLessThanOrEqual(d.width + 1);
        expect(l.y, `${id}: "${l.text}"`).toBeLessThan(d.height);
      }
    }
  });
  it("keep story text out of Instagram's top and bottom controls", () => {
    const { top, bottom } = brand.formats.safeZones.story;
    for (const t of storyDesignerTemplates) {
      for (const l of t.build().layers.filter((x) => x.type === 'text')) {
        expect(l.y, `${t.id}: "${l.text}"`).toBeGreaterThanOrEqual(top);
        expect(l.y + l.size, `${t.id}: "${l.text}"`).toBeLessThanOrEqual(1920 - bottom);
      }
    }
  });
  it('number every carousel slide and end each set on a closing slide', () => {
    for (const s of carouselSets) {
      const slides = s.build();
      for (const d of slides) expect(d.layers.some((l) => l.type === 'text' && l.text.includes('{n} / {total}')), s.id).toBe(true);
      expect(slides.at(-1).name, s.id).toBe('Closing');
    }
  });
  it('mark testimonial placeholders so nobody publishes invented quotes', () => {
    const t = getTemplate('post-testimonial').build();
    expect(t.layers.some((l) => l.type === 'text' && /^\[.*consented quote/i.test(l.text))).toBe(true);
  });
});

describe('reel production plans', () => {
  it('provides the nine required plans', () => {
    const ids = plansData.plans.map((p) => p.id);
    for (const id of ['cinematic-introduction', 'accommodation-showcase', 'rainforest-documentary', 'main-hall-walkthrough', 'maloca-showcase', 'founder-introduction', 'meet-the-team', 'educational-explainer', 'guest-experience']) expect(ids).toContain(id);
  });
  it('have consistent durations, numbered scenes and real library categories', () => {
    for (const p of plansData.plans) {
      expect(p.duration, p.id).toBe(p.scenes.reduce((a, s) => a + s.dur, 0));
      p.scenes.forEach((s, i) => {
        expect(s.n).toBe(i + 1);
        if (s.category !== '—') expect(MEDIA_CATEGORIES, `${p.id} scene ${s.n}`).toContain(s.category);
      });
      expect(pillarIds.has(p.pillar), p.id).toBe(true);
      expect(p.duration, p.id).toBeLessThanOrEqual(90);
    }
  });
});

describe('campaigns and calendar plans', () => {
  it('have valid date ranges', () => {
    for (const c of campaignData.campaigns) {
      expect(c.start <= c.end, c.id).toBe(true);
      expect(c.colour).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
  it('seed plan items reference real pillars, series, ideas and the campaign', () => {
    const ideaIds = new Set(ideas.map((i) => i.id));
    for (const it of launchPlan.items) {
      expect(it.date).toMatch(/^2027-01-\d\d$/);
      expect(pillarIds.has(it.pillar), it.title).toBe(true);
      if (it.series) expect(seriesIds.has(it.series), it.title).toBe(true);
      if (it.ideaId) expect(ideaIds.has(it.ideaId), it.title).toBe(true);
      expect(campaignData.campaigns.some((c) => c.id === it.campaign)).toBe(true);
    }
  });
});

describe('website previews (05-design-templates/previews)', async () => {
  const fs = await import('node:fs');
  const T = await import('../../05-design-templates/index.js');
  const dir = new URL('../../05-design-templates/previews/', import.meta.url);
  const index = JSON.parse(fs.readFileSync(new URL('index.json', dir), 'utf8'));
  it('has a preview for every template, carousel set and reel plan (run `npm run previews` if not)', () => {
    expect(index.posts.map((p) => p.id).sort()).toEqual(T.postDesignerTemplates.map((t) => t.id).sort());
    expect(index.stories.map((p) => p.id).sort()).toEqual(T.storyDesignerTemplates.map((t) => t.id).sort());
    expect(index.carousels.map((c) => c.id).sort()).toEqual(T.carouselSets.filter((s) => s.id !== 'set-blank').map((s) => s.id).sort());
    expect(index.reels.map((r) => r.id).sort()).toEqual(T.reelPlans.map((r) => r.id).sort());
  });
  it('points only at image files that exist', () => {
    const files = [...index.posts, ...index.stories, ...index.reels].map((x) => x.image).concat(index.carousels.flatMap((c) => c.images));
    for (const f of files) expect(fs.existsSync(new URL(f, dir)), f).toBe(true);
  });
});
