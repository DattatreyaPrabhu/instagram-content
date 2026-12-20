// Dashboard: what is coming up, what needs attention, and whether the plan matches the strategy.
import { h, button, icon, relativeTime } from '../shared/ui.js';
import * as store from '../shared/store.js';
import { identity } from '../shared/brand.js';
import { pillars, series, STAGES, pillarById, seriesById, stageLabel } from '../shared/data.js';
import { todayISO, iso, addDays, parseISO, pillarMix, inRange } from '../shared/calendar-utils.js';
import { listAssets, CATEGORIES } from '../shared/assets.js';

const FORMAT_ICON = { post: 'post', carousel: 'carousel', reel: 'film', story: 'story' };

export async function mount(root) {
  const [items, campaigns, projects, reels, assets] = await Promise.all([store.all('calendar'), store.all('campaigns'), store.all('projects'), store.all('reels'), listAssets()]);
  const today = todayISO();
  const in7 = iso(addDays(new Date(), 7)), in30 = iso(addDays(new Date(), 30));
  const upcoming = items.filter((i) => i.date && i.date >= today).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  const assetById = Object.fromEntries(assets.map((a) => [a.id, a]));
  const order = STAGES.map(([s]) => s);

  // ---- attention ----
  const attention = [];
  upcoming.filter((i) => i.date <= in7 && order.indexOf(i.stage) < order.indexOf('approved'))
    .forEach((i) => attention.push({ level: 'high', text: `${fmt(i.date)} · \u201C${i.title}\u201D is ${stageLabel(i.stage).toLowerCase()} and goes out within 7 days.`, href: `#/planner?item=${i.id}` }));
  items.filter((i) => i.stage !== 'published').forEach((i) => (i.media || []).forEach((id) => {
    const a = assetById[id]; if (a && ['pending', 'do-not-publish'].includes(a.consent)) attention.push({ level: 'high', text: `\u201C${i.title}\u201D uses \u201C${a.name}\u201D without a confirmed release.`, href: `#/library?asset=${encodeURIComponent(id)}` });
  }));
  items.filter((i) => i.stage === 'published' && i.date && i.date <= iso(addDays(new Date(), -7)) && !i.performance?.reach)
    .forEach((i) => attention.push({ level: 'low', text: `Record results for \u201C${i.title}\u201D (published ${fmt(i.date)}).`, href: `#/planner?item=${i.id}` }));
  const mediaCats = CATEGORIES.filter((c) => c.group === 'Media');
  const emptyCats = mediaCats.filter((c) => !assets.some((a) => a.category === c.id));
  if (emptyCats.length) attention.push({ level: 'mid', text: `No photography or footage yet for: ${emptyCats.map((c) => c.label.toLowerCase()).join(', ')}.`, href: '#/library' });
  if (identity.placeholderNotice) attention.push({ level: 'mid', text: 'The brand name, handle and website are placeholders. Set them in 01-brand-identity/brand.json.', href: '#/library?category=logos' });

  // ---- mix ----
  const mixFrom = upcoming[0]?.date || today;
  const mixTo = iso(addDays(parseISO(mixFrom), 30));
  const mix = pillarMix(items, pillars, mixFrom, mixTo);
  const mixCount = items.filter((i) => inRange(i.date, mixFrom, mixTo)).length;

  const recent = [...projects.filter((p) => !p.module.endsWith('-template')).map((p) => ({ name: p.name, sub: p.module, at: p.updatedAt, thumb: p.thumb, href: `#/${p.module}?project=${p.id}` })),
    ...reels.map((r) => ({ name: r.title, sub: 'reel plan', at: r.updatedAt, href: `#/reels?plan=${r.id}` }))].sort((a, b) => b.at - a.at).slice(0, 6);

  const stat = (label, value, href) => h('a', { class: 'stat', href }, h('strong', {}, String(value)), h('span', {}, label));

  root.append(
    h('section', { class: 'dash-hero' },
      h('div', {}, h('p', { class: 'eyebrow' }, `${identity.descriptor} · ${identity.location}`),
        h('h1', { class: 'display' }, identity.name, h('br'), h('em', {}, 'Instagram studio.')),
        h('p', { class: 'muted' }, new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))),
      h('div', { class: 'quick' },
        quick('New post', '#/post', 'post'), quick('New carousel', '#/carousel', 'carousel'), quick('New story', '#/story', 'story'),
        quick('Plan a reel', '#/reels', 'film'), quick('Calendar', '#/planner', 'calendar'), quick('Library', '#/library', 'image'))),
    h('section', { class: 'stats' },
      stat('scheduled in the next 7 days', upcoming.filter((i) => i.date <= in7).length, '#/planner?view=week'),
      stat('ready for review', items.filter((i) => i.stage === 'review').length, '#/planner?view=pipeline'),
      stat('approved, waiting to publish', items.filter((i) => i.stage === 'approved').length, '#/planner?view=pipeline'),
      stat('ideas in the bank', items.filter((i) => i.stage === 'idea').length, '#/planner?view=pipeline'),
      stat('assets in the library', assets.filter((a) => ['image', 'video', 'audio'].includes(a.kind)).length, '#/library')),
    h('div', { class: 'dash-grid' },
      card('Coming up', h('ol', { class: 'upcoming' }, upcoming.slice(0, 9).map((i) => h('li', {},
        h('a', { href: `#/planner?item=${i.id}` }, h('time', {}, fmt(i.date), h('small', {}, i.time || '')), icon(FORMAT_ICON[i.format] || 'post', 16),
          h('span', { class: 't' }, i.title, h('small', {}, `${pillarById(i.pillar)?.name}${i.series ? ' · ' + seriesById(i.series)?.name : ''}`)),
          h('span', { class: `stage-chip stage-${i.stage}` }, stageLabel(i.stage))))),
        upcoming.length ? null : h('p', { class: 'muted' }, 'Nothing scheduled. Plan from the idea bank.')), 'wide'),
      card('Needs attention', attention.length ? h('ul', { class: 'attention' }, attention.slice(0, 8).map((a) => h('li', { class: a.level }, h('a', { href: a.href }, a.text)))) : h('p', { class: 'muted' }, 'All clear.')),
      card('Production pipeline', h('div', { class: 'pipe' }, STAGES.map(([s, label]) => { const n = items.filter((i) => i.stage === s).length; return h('a', { class: `pipe-step stage-${s}`, href: '#/planner?view=pipeline' }, h('strong', {}, n), h('span', {}, label)); }))),
      card(`Pillar mix · ${fmt(mixFrom)} – ${fmt(mixTo)}`, h('div', { class: 'mix' },
        h('p', { class: 'muted small' }, `${mixCount} dated items against the strategy\u2019s targets (03-content-strategy).`),
        mix.map((m) => h('div', { class: 'mix-row' }, h('span', { class: 'mix-name' }, m.name),
          h('div', { class: 'mix-bar', role: 'img', 'aria-label': `${m.name}: ${m.actual}% planned, target ${m.target}%` }, h('i', { style: { width: `${Math.min(100, m.actual)}%`, background: m.colour } }), h('b', { style: { left: `${m.target}%` }, title: `Target ${m.target}%` })),
          h('span', { class: `mix-val ${Math.abs(m.actual - m.target) > 8 ? 'off' : ''}` }, `${m.actual}%`, h('small', {}, ` / ${m.target}`))))), 'wide'),
      card('Recurring series', h('ul', { class: 'series-list' }, series.map((s) => {
        const next = upcoming.find((i) => i.series === s.id);
        return h('li', {}, h('span', { class: 'num' }, s.number), h('div', {}, h('strong', {}, s.name), h('small', {}, s.cadence)), h('span', { class: next ? '' : 'muted' }, next ? fmt(next.date) : 'not scheduled'));
      }))),
      card('Campaigns', h('ul', { class: 'camp-list' }, campaigns.sort((a, b) => a.start.localeCompare(b.start)).map((c) => {
        const its = items.filter((i) => i.campaign === c.id); const done = its.filter((i) => i.stage === 'published').length;
        const live = inRange(today, c.start, c.end);
        return h('li', { style: { '--camp': c.colour } }, h('a', { href: '#/planner?view=campaigns' }, h('strong', {}, c.name, live ? h('span', { class: 'chip ok' }, 'live') : null),
          h('small', {}, `${fmt(c.start)} – ${fmt(c.end)} · ${done}/${its.length} published`), h('div', { class: 'progress' }, h('i', { style: { width: `${its.length ? (done / its.length) * 100 : 0}%` } }))));
      }))),
      card('Recent work', recent.length ? h('div', { class: 'recent' }, recent.map((r) => h('a', { href: r.href, class: 'recent-item' }, r.thumb ? h('img', { src: r.thumb, alt: '' }) : h('div', { class: 'ph' }, icon('film', 22)), h('strong', {}, r.name), h('small', {}, `${r.sub} · ${relativeTime(r.at)}`))))
        : h('p', { class: 'muted' }, 'Designs and reel plans you make will appear here.'), 'wide')));
}

const fmt = (d) => parseISO(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const quick = (label, href, ic) => h('a', { class: 'quick-link', href }, icon(ic, 20), h('span', {}, label));
const card = (title, content, cls = '') => h('section', { class: `card ${cls}` }, h('h2', { class: 'card-title' }, title), content);
