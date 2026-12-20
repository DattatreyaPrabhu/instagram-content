// MODULE 05 — Content Calendar and Marketing Planner.
// Month, week, pipeline, list, idea bank and campaigns over one set of calendar items.
import { h, clear, button, modal, toast, confirmDialog, uid, clone, debounce, field, select, icon, downloadBlob, relativeTime } from '../shared/ui.js';
import * as store from '../shared/store.js';
import { pillars, series, ideas, ctas, hashtags, captions, campaignsSeed, pillarById, seriesById, ctaById, FORMATS, STAGES, PUBLISHING, stageLabel } from '../shared/data.js';
import { monthGrid, weekDays, iso, parseISO, addDays, todayISO, inRange, rates, toCSV } from '../shared/calendar-utils.js';
import { pickAsset } from '../shared/asset-picker.js';
import { getAsset, CONSENT } from '../shared/assets.js';

const repoPlans = import.meta.glob('../../06-content-calendar/**/*.json', { eager: true, import: 'default' });
const FORMAT_ICON = { post: 'post', carousel: 'carousel', reel: 'film', story: 'story' };
const MODULE_FOR = { post: 'post', carousel: 'carousel', reel: 'reels', story: 'story' };

export function newItem(over = {}) {
  return { id: uid('ci_'), title: 'Untitled post', date: null, time: '18:00', pillar: 'amazon-experience', series: null, format: 'post', campaign: '', description: '', caption: '', hashtags: [], cta: 'follow',
    media: [], mediaNotes: '', stage: 'idea', publishing: 'not-scheduled', links: [], performance: {}, ideaId: null, createdAt: Date.now(), updatedAt: Date.now(), ...over };
}

/** First run: campaigns from 03-content-strategy, items from 06-content-calendar plans. */
export async function seedIfEmpty() {
  if (await store.getMeta('seeded', false)) return;
  if (!(await store.all('campaigns')).length) await store.putMany('campaigns', campaignsSeed.map((c) => ({ ...c })));
  if (!(await store.all('calendar')).length) await loadRepoPlans();
  await store.setMeta('seeded', true);
}
export async function loadRepoPlans() {
  const existing = new Set((await store.all('calendar')).map((i) => `${i.date}|${i.title}`));
  const add = [];
  for (const plan of Object.values(repoPlans)) for (const it of plan.items || []) {
    if (existing.has(`${it.date}|${it.title}`)) continue;
    add.push(newItem({ ...it, campaign: it.campaign || plan.campaign || '', hashtags: hashtags.sets.find((s) => s.id === seriesById(it.series)?.hashtagSet)?.tags.slice(0, 4) || [] }));
  }
  if (add.length) await store.putMany('calendar', add);
  return add.length;
}

export async function mount(root, params) {
  let items = await store.all('calendar');
  let campaigns = await store.all('campaigns');
  const state = { view: params.get('view') || localStorage.getItem('studio:planner:view') || 'month', cursor: parseISO(params.get('date') || firstUsefulDate()), filter: { pillar: '', format: '', campaign: '', stage: '' }, ideaQ: '', ideaPillar: '' };
  const body = h('div', { class: 'planner-body' });
  const drawer = h('aside', { class: 'drawer', 'aria-label': 'Item editor' });
  const title = h('h2', { class: 'planner-title' });

  function firstUsefulDate() {
    const t = todayISO(); const upcoming = items.filter((i) => i.date && i.date >= t).sort((a, b) => a.date.localeCompare(b.date))[0];
    return upcoming && upcoming.date.slice(0, 7) !== t.slice(0, 7) && !items.some((i) => i.date?.slice(0, 7) === t.slice(0, 7)) ? upcoming.date : t;
  }
  const visible = () => items.filter((i) => (!state.filter.pillar || i.pillar === state.filter.pillar) && (!state.filter.format || i.format === state.filter.format)
    && (!state.filter.campaign || i.campaign === state.filter.campaign) && (!state.filter.stage || i.stage === state.filter.stage));
  async function saveItem(it, { repaint = true } = {}) { it.updatedAt = Date.now(); await store.put('calendar', clone(it)); const i = items.findIndex((x) => x.id === it.id); if (i >= 0) items[i] = it; else items.push(it); if (repaint) paint(); }
  async function removeItem(it) { if (!(await confirmDialog(`Delete \u201C${it.title}\u201D from the calendar?`))) return; await store.del('calendar', it.id); items = items.filter((x) => x.id !== it.id); closeDrawer(); paint(); }
  async function duplicateItem(it) { const c = { ...clone(it), id: uid('ci_'), title: `${it.title} (copy)`, stage: it.stage === 'published' ? 'planned' : it.stage, publishing: 'not-scheduled', performance: {}, createdAt: Date.now() }; await saveItem(c); openDrawer(c); toast('Duplicated'); }

  // ---------- header ----------
  const views = [['month', 'Month'], ['week', 'Week'], ['pipeline', 'Pipeline'], ['list', 'List'], ['ideas', 'Idea bank'], ['campaigns', 'Campaigns']];
  const viewTabs = h('div', { class: 'tabs big', role: 'tablist' });
  const filters = h('div', { class: 'filters' },
    select([['', 'All pillars'], ...pillars.map((p) => [p.id, p.name])], '', (v) => { state.filter.pillar = v; paint(); }, { 'aria-label': 'Filter by pillar' }),
    select([['', 'All formats'], ...FORMATS], '', (v) => { state.filter.format = v; paint(); }, { 'aria-label': 'Filter by format' }),
    select([['', 'All campaigns'], ...campaigns.map((c) => [c.id, c.name])], '', (v) => { state.filter.campaign = v; paint(); }, { 'aria-label': 'Filter by campaign' }),
    select([['', 'All stages'], ...STAGES], '', (v) => { state.filter.stage = v; paint(); }, { 'aria-label': 'Filter by stage' }));
  const nav = h('div', { class: 'row' },
    button('', () => step(-1), { icon: 'left', variant: 'ghost icon', title: 'Previous' }), button('Today', () => { state.cursor = new Date(); paint(); }, { variant: 'ghost' }),
    button('', () => step(1), { icon: 'right', variant: 'ghost icon', title: 'Next' }), title);
  function step(n) { state.cursor = state.view === 'week' ? addDays(state.cursor, 7 * n) : new Date(state.cursor.getFullYear(), state.cursor.getMonth() + n, 1); paint(); }

  root.append(
    h('div', { class: 'module-head' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Module 05 · Content Calendar and Marketing Planner'),
      h('p', { class: 'muted small' }, 'Plan, produce and track every post. Drag items between days or pipeline stages. Everything links to designs, reel plans and library media.')),
      h('div', { class: 'row' }, button('New item', () => openDrawer(newItem({ date: state.view === 'month' || state.view === 'week' ? null : null, stage: 'idea' }), true), { icon: 'plus', variant: 'primary' }),
        h('details', { class: 'menu' }, h('summary', { class: 'btn' }, '⋯'), h('div', { class: 'menu-items' },
          button('Export calendar (JSON)', exportJSON, { variant: 'ghost' }), button('Export calendar (CSV)', exportCSV, { variant: 'ghost' }),
          button('Import calendar (JSON)', importJSON, { variant: 'ghost' }), button('Load repository plans', async () => { const n = await loadRepoPlans(); items = await store.all('calendar'); paint(); toast(n ? `${n} items added from 06-content-calendar` : 'Already up to date'); }, { variant: 'ghost' }))))),
    h('div', { class: 'planner-bar' }, viewTabs, nav, filters),
    h('div', { class: 'planner-wrap' }, body, drawer));

  function paint() {
    localStorage.setItem('studio:planner:view', state.view);
    clear(viewTabs).append(...views.map(([id, label]) => h('button', { role: 'tab', class: state.view === id ? 'on' : '', 'aria-selected': state.view === id, onclick: () => { state.view = id; paint(); } }, label)));
    nav.style.visibility = ['month', 'week'].includes(state.view) ? 'visible' : 'hidden';
    title.textContent = state.view === 'week'
      ? `Week of ${weekDays(state.cursor)[0].toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`
      : state.cursor.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    clear(body).append(VIEWS[state.view]());
  }

  const chip = (it, { compact = true } = {}) => {
    const p = pillarById(it.pillar);
    return h('div', { class: `item-chip stage-${it.stage} ${compact ? '' : 'full'}`, draggable: true, tabindex: 0, style: { '--pillar': p?.colour || '#999' },
      ondragstart: (e) => { e.dataTransfer.setData('text/item', it.id); e.dataTransfer.effectAllowed = 'move'; },
      onclick: (e) => { e.stopPropagation(); openDrawer(it); }, onkeydown: (e) => { if (e.key === 'Enter') openDrawer(it); }, title: `${it.title} · ${stageLabel(it.stage)}` },
      icon(FORMAT_ICON[it.format] || 'post', 13), h('span', { class: 't' }, compact ? it.title : h('strong', {}, it.title)),
      compact ? null : h('small', {}, `${it.time || ''} · ${p?.name || ''}${it.series ? ' · ' + seriesById(it.series)?.name : ''}`),
      h('i', { class: 'dot', title: stageLabel(it.stage) }));
  };
  const dropDate = (dateISO) => ({
    ondragover: (e) => { if (e.dataTransfer.types.includes('text/item')) { e.preventDefault(); e.currentTarget.classList.add('drop'); } },
    ondragleave: (e) => e.currentTarget.classList.remove('drop'),
    ondrop: async (e) => { e.preventDefault(); e.currentTarget.classList.remove('drop'); const it = items.find((x) => x.id === e.dataTransfer.getData('text/item')); if (!it) return;
      it.date = dateISO; if (it.stage === 'idea' && dateISO) it.stage = 'planned'; await saveItem(it); toast(dateISO ? `Moved to ${parseISO(dateISO).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}` : 'Unscheduled'); },
  });

  const VIEWS = {
    month() {
      const m = state.cursor.getMonth(); const today = todayISO();
      const grid = h('div', { class: 'month' }, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => h('div', { class: 'dow' }, d)));
      for (const week of monthGrid(state.cursor.getFullYear(), m)) for (const d of week) {
        const key = iso(d);
        const camps = campaigns.filter((c) => inRange(key, c.start, c.end));
        grid.append(h('div', { class: `day ${d.getMonth() !== m ? 'other' : ''} ${key === today ? 'today' : ''}`, ...dropDate(key), ondblclick: () => openDrawer(newItem({ date: key, stage: 'planned' }), true) },
          h('div', { class: 'day-head' }, h('span', {}, d.getDate()), h('button', { class: 'add', title: 'Add on this day', 'aria-label': `Add item on ${key}`, onclick: () => openDrawer(newItem({ date: key, stage: 'planned' }), true) }, '+')),
          camps.length ? h('div', { class: 'camp-bars' }, camps.map((c) => h('i', { style: { background: c.colour }, title: c.name }))) : null,
          h('div', { class: 'day-items' }, visible().filter((i) => i.date === key).sort((a, b) => (a.time || '').localeCompare(b.time || '')).map((i) => chip(i)))));
      }
      return h('div', { class: 'month-wrap' }, grid, tray());
    },
    week() {
      const days = weekDays(state.cursor); const today = todayISO();
      return h('div', { class: 'month-wrap' }, h('div', { class: 'week' }, days.map((d) => {
        const key = iso(d);
        return h('div', { class: `wday ${key === today ? 'today' : ''}`, ...dropDate(key) },
          h('div', { class: 'wday-head' }, h('strong', {}, d.toLocaleDateString('en-GB', { weekday: 'long' })), h('span', {}, d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })),
            h('button', { class: 'add', 'aria-label': `Add item on ${key}`, onclick: () => openDrawer(newItem({ date: key, stage: 'planned' }), true) }, '+')),
          campaigns.filter((c) => inRange(key, c.start, c.end)).map((c) => h('div', { class: 'camp-label', style: { borderColor: c.colour } }, c.name)),
          visible().filter((i) => i.date === key).sort((a, b) => (a.time || '').localeCompare(b.time || '')).map((i) => weekCard(i)));
      })), tray());
    },
    pipeline() {
      return h('div', { class: 'pipeline' }, STAGES.map(([s, label]) => {
        const col = visible().filter((i) => i.stage === s).sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));
        return h('section', { class: `lane lane-${s}`,
          ondragover: (e) => { e.preventDefault(); e.currentTarget.classList.add('drop'); }, ondragleave: (e) => e.currentTarget.classList.remove('drop'),
          ondrop: async (e) => { e.preventDefault(); e.currentTarget.classList.remove('drop'); const it = items.find((x) => x.id === e.dataTransfer.getData('text/item')); if (it && it.stage !== s) { setStage(it, s); await saveItem(it); toast(`${it.title} → ${label}`); } } },
          h('header', {}, h('strong', {}, label), h('span', { class: 'count' }, col.length)),
          h('div', { class: 'lane-items' }, col.map((i) => h('div', { class: 'lane-card-wrap' }, chip(i, { compact: false }), h('small', { class: 'muted' }, i.date ? parseISO(i.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Unscheduled')))),
          s === 'idea' ? button('Add idea', () => openDrawer(newItem(), true), { icon: 'plus', variant: 'ghost' }) : null);
      }));
    },
    list() {
      const rows = visible().slice().sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
      return h('div', { class: 'table-wrap' }, h('table', { class: 'list' },
        h('thead', {}, h('tr', {}, ['Date', 'Time', 'Title', 'Format', 'Pillar', 'Series', 'Stage', 'Publishing', 'Media', ''].map((x) => h('th', {}, x)))),
        h('tbody', {}, rows.map((i) => h('tr', {},
          h('td', {}, i.date || '—'), h('td', {}, i.time || ''), h('td', {}, h('button', { class: 'link', onclick: () => openDrawer(i) }, i.title)),
          h('td', {}, FORMATS.find(([f]) => f === i.format)?.[1]), h('td', {}, h('span', { class: 'pill', style: { '--pillar': pillarById(i.pillar)?.colour } }, pillarById(i.pillar)?.name)),
          h('td', {}, seriesById(i.series)?.name || ''),
          h('td', {}, select(STAGES, i.stage, async (v) => { setStage(i, v); await saveItem(i); }, { 'aria-label': 'Stage' })),
          h('td', {}, select(PUBLISHING, i.publishing, async (v) => { i.publishing = v; await saveItem(i); }, { 'aria-label': 'Publishing' })),
          h('td', {}, String((i.media || []).length)),
          h('td', { class: 'actions' }, button('', () => duplicateItem(i), { icon: 'copy', variant: 'ghost icon xs', title: 'Duplicate' }), button('', () => removeItem(i), { icon: 'trash', variant: 'ghost icon xs', title: 'Delete' })))))),
        rows.length ? null : h('p', { class: 'empty' }, 'No items match these filters.'));
    },
    ideas() {
      const planned = new Set(items.map((i) => i.ideaId).filter(Boolean));
      const q = state.ideaQ.toLowerCase();
      const list = ideas.filter((i) => (!state.ideaPillar || i.pillar === state.ideaPillar) && (!state.filter.format || i.format === state.filter.format) && (!q || `${i.title} ${i.hook} ${i.media}`.toLowerCase().includes(q)));
      return h('div', {},
        h('div', { class: 'toolbar' }, h('input', { class: 'input', type: 'search', placeholder: `Search ${ideas.length} ideas…`, value: state.ideaQ, oninput: debounce((e) => { state.ideaQ = e.target.value; paint(); body.querySelector('input[type=search]')?.focus(); }, 250) }),
          select([['', 'All pillars'], ...pillars.map((p) => [p.id, `${p.number} · ${p.name}`])], state.ideaPillar, (v) => { state.ideaPillar = v; paint(); }, { 'aria-label': 'Pillar' }),
          h('span', { class: 'muted small' }, `${list.length} ideas · ${planned.size} already planned · from 03-content-strategy/content-ideas/ideas.json`)),
        h('div', { class: 'idea-grid' }, list.map((idea) => {
          const p = pillarById(idea.pillar);
          return h('article', { class: `idea ${planned.has(idea.id) ? 'planned' : ''}`, style: { '--pillar': p.colour } },
            h('header', {}, h('span', { class: 'pill' }, p.name), h('span', { class: 'chip ghost' }, idea.format), idea.series ? h('span', { class: 'chip ghost' }, seriesById(idea.series)?.name) : null),
            h('h3', {}, idea.title), h('p', { class: 'hook' }, `\u201C${idea.hook}\u201D`), h('p', { class: 'muted small' }, h('strong', {}, 'Media: '), idea.media),
            h('div', { class: 'row' }, planned.has(idea.id) ? h('span', { class: 'chip ok' }, 'Planned') : null,
              button('Plan this', () => openDrawer(newItem({ title: idea.title, pillar: idea.pillar, series: idea.series, format: idea.format, description: idea.hook, mediaNotes: idea.media, cta: idea.cta, ideaId: idea.id, stage: 'planned',
                hashtags: hashtags.sets.find((s) => s.id === (seriesById(idea.series)?.hashtagSet || 'retreat'))?.tags.slice(0, 4) || [] }), true), { icon: 'calendar', variant: 'ghost' })));
        })));
    },
    campaigns() {
      const wrap = h('div', { class: 'campaigns' });
      campaigns.sort((a, b) => a.start.localeCompare(b.start)).forEach((c) => {
        const its = items.filter((i) => i.campaign === c.id);
        const done = its.filter((i) => i.stage === 'published').length;
        const upd = debounce(async () => { await store.put('campaigns', clone(c)); }, 400);
        const inp = (key, type = 'text') => h('input', { class: 'input', type, value: c[key] || '', oninput: (e) => { c[key] = e.target.value; upd(); } });
        const ta = (key, rows = 2) => h('textarea', { class: 'input', rows, value: Array.isArray(c[key]) ? c[key].join('\n') : c[key] || '', oninput: (e) => { c[key] = ['kpis', 'assets'].includes(key) ? e.target.value.split('\n').filter(Boolean) : e.target.value; upd(); } });
        wrap.append(h('article', { class: 'campaign', style: { '--camp': c.colour } },
          h('header', {}, h('input', { class: 'input title-input', value: c.name, oninput: (e) => { c.name = e.target.value; upd(); } }), h('input', { type: 'color', value: c.colour, oninput: (e) => { c.colour = e.target.value; upd(); } }),
            button('', async () => { if (await confirmDialog(`Delete the campaign \u201C${c.name}\u201D? Its items stay on the calendar.`)) { await store.del('campaigns', c.id); campaigns = campaigns.filter((x) => x.id !== c.id); paint(); } }, { icon: 'trash', variant: 'ghost icon', title: 'Delete campaign' })),
          h('div', { class: 'cols3' }, field('Starts', inp('start', 'date')), field('Ends', inp('end', 'date')), h('div', { class: 'fact' }, h('small', {}, 'Items'), h('strong', {}, `${done} / ${its.length} published`))),
          field('Goal', ta('goal')), field('Key message', ta('message')), h('div', { class: 'cols2' }, field('KPIs (one per line)', ta('kpis', 3)), field('Key assets (one per line)', ta('assets', 3))),
          h('div', { class: 'row' }, button('Show on calendar', () => { state.view = 'month'; state.cursor = parseISO(c.start); state.filter.campaign = c.id; filters.children[2].value = c.id; paint(); }, { icon: 'calendar', variant: 'ghost' }))));
      });
      wrap.append(button('New campaign', async () => { const s = todayISO(); const c = { id: uid('camp_'), name: 'New campaign', start: s, end: iso(addDays(new Date(), 28)), colour: '#c4a15a', goal: '', message: '', kpis: [], assets: [] }; await store.put('campaigns', c); campaigns.push(c); paint(); }, { icon: 'plus', variant: 'primary' }));
      return wrap;
    },
  };

  function tray() {
    const un = visible().filter((i) => !i.date);
    return h('aside', { class: 'tray', ...dropDate(null) }, h('h4', {}, `Unscheduled · ${un.length}`), h('p', { class: 'hint' }, 'Drag onto a day to schedule. Drag back here to unschedule.'), un.map((i) => chip(i)));
  }
  function weekCard(i) {
    const card = h('div', { class: 'wcard-wrap' }, chip(i, { compact: false }));
    const first = (i.media || [])[0];
    if (first) getAsset(first).then((a) => { if (a?.kind === 'image' && a.url) card.prepend(h('img', { class: 'wthumb', src: a.url, alt: '' })); });
    return card;
  }
  function setStage(it, s) { it.stage = s; if (s === 'published' && it.publishing !== 'boosted') it.publishing = 'posted'; }

  // ---------- item editor drawer ----------
  let current = null;
  function closeDrawer() { current = null; drawer.classList.remove('open'); clear(drawer); }
  async function openDrawer(it, isNew = false) {
    current = it;
    if (isNew) { await saveItem(it, { repaint: true }); }
    drawer.classList.add('open'); clear(drawer);
    const save = debounce(() => saveItem(it, { repaint: true }), 500);
    const set = (k) => (v) => { it[k] = v; save(); };
    const inp = (k, type = 'text', attrs = {}) => h('input', { class: 'input', type, value: it[k] ?? '', oninput: (e) => set(k)(e.target.value || (type === 'date' ? null : '')), ...attrs });
    const captionBox = h('textarea', { class: 'input', rows: 7, value: it.caption || '', oninput: (e) => { it.caption = e.target.value; count(); save(); } });
    const counter = h('small', { class: 'hint' });
    const count = () => { const c = it.caption || ''; const first = c.split('\n')[0]; counter.textContent = `${c.length} / 2200 characters · first line ${first.length}${first.length > 125 ? ' (cut off in the feed)' : ''}`; };
    count();
    const tagWrap = h('div', { class: 'tags' });
    const paintTags = () => { clear(tagWrap).append(...(it.hashtags || []).map((t) => h('span', { class: 'tag' }, t, h('button', { 'aria-label': `Remove ${t}`, onclick: () => { it.hashtags = it.hashtags.filter((x) => x !== t); paintTags(); save(); } }, '×'))),
      h('input', { class: 'input tag-input', placeholder: '#AddTag', onkeydown: (e) => { if (e.key === 'Enter' && e.target.value.trim()) { const t = '#' + e.target.value.trim().replace(/^#/, ''); it.hashtags = [...new Set([...(it.hashtags || []), t])]; paintTags(); save(); } } })); };
    paintTags();
    const mediaWrap = h('div', { class: 'asset-chips' });
    const warn = h('div');
    const paintMedia = async () => {
      clear(mediaWrap); clear(warn);
      for (const id of it.media || []) {
        const a = await getAsset(id); if (!a) continue;
        if (['pending', 'do-not-publish'].includes(a.consent)) warn.append(h('p', { class: 'note warn' }, `\u201C${a.name}\u201D: ${CONSENT.find(([c]) => c === a.consent)[1]}. Resolve before publishing.`));
        mediaWrap.append(h('span', { class: 'asset-chip' }, a.kind === 'image' && a.url ? h('img', { src: a.url, alt: '' }) : icon(a.kind === 'video' ? 'film' : 'image', 14), a.name,
          button('', () => { it.media = it.media.filter((x) => x !== id); paintMedia(); save(); }, { icon: 'close', variant: 'ghost icon xs', title: 'Remove' })));
      }
    };
    paintMedia();
    const r = rates(it.performance);
    const perf = (k, label) => h('label', { class: 'mini' }, h('span', {}, label), h('input', { class: 'input', type: 'number', min: 0, value: it.performance?.[k] ?? '', oninput: (e) => { it.performance = { ...(it.performance || {}), [k]: e.target.value }; save(); } }));
    const s = seriesById(it.series);

    drawer.append(
      h('header', {}, h('input', { class: 'input title-input', value: it.title, 'aria-label': 'Title', oninput: (e) => set('title')(e.target.value) }),
        button('', closeDrawer, { icon: 'close', variant: 'ghost icon', title: 'Close' })),
      h('div', { class: 'drawer-body' },
        h('ol', { class: 'stepper small' }, STAGES.map(([st, label], idx) => h('li', { class: idx < STAGES.findIndex(([x]) => x === it.stage) ? 'done' : st === it.stage ? 'on' : '' }, h('button', { onclick: () => { setStage(it, st); saveItem(it); openDrawer(it); } }, label)))),
        h('div', { class: 'cols3' }, field('Date', inp('date', 'date')), field('Time', inp('time', 'time')), field('Format', select(FORMATS, it.format, set('format')))),
        h('div', { class: 'cols2' }, field('Pillar', select(pillars.map((p) => [p.id, `${p.number} · ${p.name}`]), it.pillar, set('pillar'))),
          field('Series', select([['', 'No series'], ...series.map((x) => [x.id, `${x.number} · ${x.name}`])], it.series || '', (v) => { it.series = v || null; save(); openDrawer(it); }))),
        h('div', { class: 'cols2' }, field('Campaign', select([['', 'None'], ...campaigns.map((c) => [c.id, c.name])], it.campaign || '', set('campaign'))),
          field('Publishing', select(PUBLISHING, it.publishing, set('publishing')))),
        s ? h('p', { class: 'hint' }, `${s.name}: ${s.cadence}. ${s.signature}`) : null,
        field('Description / brief', h('textarea', { class: 'input', rows: 3, value: it.description || '', oninput: (e) => set('description')(e.target.value) })),
        h('h4', {}, 'Caption'),
        h('div', { class: 'row' }, select([['', 'Insert a caption framework…'], ...captions.frameworks.map((f) => [f.id, f.name])], '', (v) => { const f = captions.frameworks.find((x) => x.id === v); if (f) { it.caption = (it.caption ? it.caption + '\n\n' : '') + f.example; captionBox.value = it.caption; count(); save(); } }, { 'aria-label': 'Caption framework' })),
        captionBox, counter,
        field('Call to action', select(ctas.map((c) => [c.id, `${c.goal}: ${c.text}`]), it.cta, set('cta')),
          h('button', { class: 'link', onclick: () => { const t = ctaById(it.cta)?.text; if (t && !(it.caption || '').includes(t)) { it.caption = `${(it.caption || '').trim()}\n\n${t}`; captionBox.value = it.caption; count(); save(); } } }, 'Append to caption')),
        h('div', { class: 'field' }, h('span', {}, 'Hashtags'), tagWrap,
          h('div', { class: 'row wrap' }, hashtags.sets.map((hs) => h('button', { class: 'chip ghost', onclick: () => { it.hashtags = [...new Set([...(it.hashtags || []), ...hs.tags.slice(0, 4)])].slice(0, 8); paintTags(); save(); } }, `+ ${hs.name}`))),
          h('small', { class: 'hint' }, 'Use 3–5 specific tags.')),
        h('h4', {}, 'Required media'),
        field('What is needed', h('textarea', { class: 'input', rows: 2, value: it.mediaNotes || '', oninput: (e) => set('mediaNotes')(e.target.value) })),
        mediaWrap, warn,
        button('Add from library', async () => { const a = await pickAsset({ kinds: ['image', 'video', 'audio'] }); if (a) { it.media = [...new Set([...(it.media || []), a.id])]; paintMedia(); save(); } }, { icon: 'image', variant: 'ghost' }),
        h('h4', {}, 'Design and production'),
        h('ul', { class: 'plain' }, (it.links || []).map((l) => h('li', {}, h('a', { href: l.module === 'reel' ? `#/reels?plan=${l.projectId}` : `#/${l.module}?project=${l.projectId}` }, `${l.module === 'reel' ? 'Reel plan' : l.module[0].toUpperCase() + l.module.slice(1)}: ${l.name || 'open'}`)))),
        h('div', { class: 'row wrap' },
          button(`Create ${it.format === 'reel' ? 'reel plan' : it.format} design`, () => {
            if (it.format === 'reel') { location.hash = '#/reels'; toast('Start a plan, then use \u201CAdd to calendar\u201D or link it here'); return; }
            location.hash = `#/${MODULE_FOR[it.format]}?item=${it.id}`;
          }, { icon: 'sparkle', variant: 'primary' }),
          it.format !== 'story' ? button('Create story to support it', () => { location.hash = `#/story?item=${it.id}`; }, { icon: 'story', variant: 'ghost' }) : null),
        h('h4', {}, 'Performance'),
        h('div', { class: 'grid4' }, perf('reach', 'Reach'), perf('likes', 'Likes'), perf('comments', 'Comments'), perf('saves', 'Saves'), perf('shares', 'Shares'), perf('follows', 'Follows'), perf('visits', 'Profile visits'), perf('enquiries', 'Enquiries')),
        r.engagement !== null ? h('p', { class: 'muted small' }, `Engagement ${r.engagement}% · saves ${r.saves}% · shares ${r.shares}% of reach`) : h('p', { class: 'hint' }, 'Enter reach to see rates. Record figures 7 days after publishing.'),
        field('Performance notes', h('textarea', { class: 'input', rows: 3, value: it.performance?.notes || '', oninput: (e) => { it.performance = { ...(it.performance || {}), notes: e.target.value }; save(); } })),
        h('p', { class: 'hint' }, `Created ${relativeTime(it.createdAt)} · updated ${relativeTime(it.updatedAt)}`)),
      h('footer', {}, button('Duplicate', () => duplicateItem(it), { icon: 'copy' }), button('Delete', () => removeItem(it), { icon: 'trash', variant: 'danger' }), button('Done', closeDrawer, { variant: 'primary' })));
  }

  // ---------- import / export ----------
  function exportJSON() { downloadBlob(new Blob([JSON.stringify({ kind: 'monogrid-calendar', exportedAt: new Date().toISOString(), campaigns, items }, null, 2)], { type: 'application/json' }), `calendar-${todayISO()}.json`); toast('Save it into 06-content-calendar/publishing-schedule/ to share with the team'); }
  function exportCSV() {
    const cols = [{ key: 'date', label: 'Date' }, { key: 'time', label: 'Time' }, { key: 'title', label: 'Title' }, { key: 'format', label: 'Format' }, { label: 'Pillar', get: (i) => pillarById(i.pillar)?.name }, { label: 'Series', get: (i) => seriesById(i.series)?.name }, { label: 'Campaign', get: (i) => campaigns.find((c) => c.id === i.campaign)?.name }, { label: 'Stage', get: (i) => stageLabel(i.stage) }, { key: 'publishing', label: 'Publishing' }, { key: 'caption', label: 'Caption' }, { key: 'hashtags', label: 'Hashtags' }, { label: 'CTA', get: (i) => ctaById(i.cta)?.text }, { label: 'Reach', get: (i) => i.performance?.reach }, { label: 'Saves', get: (i) => i.performance?.saves }, { label: 'Notes', get: (i) => i.performance?.notes }];
    downloadBlob(new Blob([toCSV(items.slice().sort((a, b) => (a.date || '9').localeCompare(b.date || '9')), cols)], { type: 'text/csv' }), `calendar-${todayISO()}.csv`);
  }
  function importJSON() {
    h('input', { type: 'file', accept: '.json', onchange: async (e) => {
      try { const j = JSON.parse(await e.target.files[0].text()); if (j.kind !== 'monogrid-calendar') throw new Error('Not a calendar export');
        await store.putMany('calendar', j.items); if (j.campaigns) await store.putMany('campaigns', j.campaigns);
        items = await store.all('calendar'); campaigns = await store.all('campaigns'); paint(); toast(`${j.items.length} items imported`);
      } catch (err) { toast(err.message, 'error'); }
    } }).click();
  }

  paint();
  if (params.get('item')) { const it = items.find((i) => i.id === params.get('item')); if (it) { if (it.date) state.cursor = parseISO(it.date); paint(); openDrawer(it); } }
  return () => closeDrawer();
}
