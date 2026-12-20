// MODULE 03 — Reel Production Studio. Concept → script → storyboard → shot list →
// assets → edit notes → publishing. This is a PLANNING workspace: it does not render
// or edit video. The edit happens in Premiere Pro, DaVinci Resolve or CapCut.
import { h, clear, button, modal, toast, confirmDialog, uid, clone, debounce, field, select, icon } from '../shared/ui.js';
import * as store from '../shared/store.js';
import { reelPlans, getTemplate } from '@templates/index.js';
import { pickAsset } from '../shared/asset-picker.js';
import { getAsset, categoryLabel, CATEGORIES } from '../shared/assets.js';
import { pillars, series, pillarById, seriesById, ctas, hashtags } from '../shared/data.js';
import { saveProject } from '../shared/projects.js';
import { formats } from '../shared/brand.js';

export const REEL_STATUS = [['concept', 'Concept'], ['scripted', 'Scripted'], ['storyboarded', 'Storyboarded'], ['shooting', 'Shooting'], ['editing', 'Editing'], ['review', 'In review'], ['approved', 'Approved'], ['published', 'Published']];
export const MOVEMENTS = [
  ['Locked off', 'Tripod, no movement. The default for calm, premium footage.'], ['Slow push in', 'Draws the viewer towards a subject; use for reveals.'], ['Slow pull out', 'Reveals context and scale; good for endings.'],
  ['Pan', 'Horizontal turn on a fixed point; keep it slow (count 5 across the frame).'], ['Tilt up', 'Reveals height: trees, the maloca roof.'], ['Tilt down', 'From canopy to ground, or sky to river.'],
  ['Lateral slide', 'Slider or gimbal sideways; adds parallax to interiors.'], ['Tracking', 'Moves alongside a subject (boat, walking guest).'], ['Arc / orbit', 'Circles a subject; use sparingly.'],
  ['Rise (crane)', 'Gimbal lift from low to eye level; elegant reveal.'], ['Walkthrough', 'Continuous gimbal walk through a space, eye level.'], ['Handheld observational', 'Human, documentary; keep it steady and slow.'],
  ['Drone push', 'Forward over canopy or river.'], ['Drone reveal', 'Tilt up from ground to horizon.'], ['Top-down', 'Overhead: food, flat-lays, river bends from a drone.'], ['Rack focus', 'Shift focus between foreground and background.'],
];
export const TRANSITIONS = ['Cut', 'Cut on motion', 'Match cut', 'J-cut (sound leads)', 'L-cut (sound trails)', 'Dissolve', 'Fade from black', 'Fade to black', 'Whip pan', 'Continuous (no cut)'];
const SOUND_HINTS = {
  'amazon-rainforest': 'Dawn chorus, cicadas, distant howler monkeys; record 2 min of clean ambience.',
  'amazon-river': 'Water lapping on hull, low engine hum, kingfisher calls.',
  accommodation: 'Room tone, insects outside the net, rain on the palm roof.',
  'main-hall': 'Footsteps on wood, soft voices, pages turning.',
  maloca: 'Wind through palm thatch, creak of lashings; never ceremony audio.',
  gardens: 'Birdsong, hands in soil, water from a can.',
  'plant-photography': 'Close-mic drips, leaves rustling.',
  'shipibo-art-and-culture': 'Thread through cloth, the artist\u2019s own voice (with consent).',
  'founders-and-team': 'Lavalier for voice; room tone for each location.',
  'guest-experiences': 'Lavalier for voice; natural ambience under b-roll.',
  'video-footage': 'Natural sound recorded on set.',
};
const EXPORT_SPEC = ['1080 × 1920, 9:16, H.264 (MP4), 24/25/30 fps as shot', 'Bitrate 15–25 Mbps; audio AAC 48 kHz', 'Loudness about -14 LUFS integrated; voice clear above ambience', 'Burned-in captions for every spoken word (most people watch muted)', `Keep text inside the reel safe area: ${formats.safeZones.reel.top}px top, ${formats.safeZones.reel.bottom}px bottom, ${formats.safeZones.reel.right}px right`, 'Hold the last frame 1–2 s so the loop feels intentional', 'Export the cover frame separately; design it in the Story Designer'];

function planFromTemplate(t) {
  const p = clone(t);
  return { id: uid('reel_'), templateId: t.id, title: t.title, pillar: t.pillar, series: t.series, status: 'concept', concept: t.concept, audience: t.audience, look: t.look,
    length: t.length, music: t.music, edit: (t.edit || []).join('\n'), captions: (t.captions || []).join('\n\n'), cta: 'follow', hashtagSet: seriesById(t.series)?.hashtagSet || 'amazon',
    scenes: p.scenes.map((s) => ({ ...s, id: uid('sc_'), assetIds: [], notes: '', done: false })), audioAssetId: null, calendarItem: null, coverProjectId: null, createdAt: Date.now(), updatedAt: Date.now() };
}
const blankPlan = () => planFromTemplate({ id: 'blank', title: 'Untitled reel', pillar: 'amazon-experience', series: null, concept: '', audience: '', look: '', length: 30, music: '', edit: [], captions: [],
  scenes: [{ n: 1, dur: 3, shot: 'Hook: the strongest image first', camera: '', movement: 'Locked off', transition: 'Fade from black', overlay: '', vo: '', sound: '', category: 'amazon-rainforest' }] });

const total = (p) => p.scenes.reduce((a, s) => a + (+s.dur || 0), 0);
const words = (str) => String(str || '').split(/\s+/).filter((w) => w && w !== '—').length;

export async function mount(root, params) {
  let plans = (await store.all('reels')).sort((a, b) => b.updatedAt - a.updatedAt);
  let plan = null; let tab = params.get('tab') || 'brief';
  const listEl = h('div', { class: 'reel-list' });
  const main = h('div', { class: 'reel-main' });
  const persist = debounce(async () => { plan.updatedAt = Date.now(); await store.put('reels', clone(plan)); paintList(); }, 500);
  const touch = (repaint = false) => { persist(); if (repaint) paint(); };

  root.append(
    h('div', { class: 'module-head' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Module 03 · Reel Production Studio'),
      h('p', { class: 'muted small' }, 'Plan every reel before the camera comes out: concept, script, storyboard, shot list, assets and edit notes.'))),
    h('div', { class: 'note planning' }, icon('film', 18), h('div', {}, h('strong', {}, 'Planning only. '), 'This studio does not render or edit video. Shoot from the shot list, edit in Premiere Pro, DaVinci Resolve or CapCut, then save the final file to ', h('code', {}, '04-content-production/finished-exports/'), ' and add it to the library.')),
    h('div', { class: 'reel-layout' }, h('aside', { class: 'panel left' }, h('div', { class: 'panel-body' }, button('New reel plan', newPlan, { icon: 'plus', variant: 'primary' }), listEl)), main));

  function paintList() {
    clear(listEl);
    if (!plans.length) listEl.append(h('p', { class: 'muted small' }, 'No reel plans yet. Start from one of the nine production templates.'));
    plans.forEach((p) => listEl.append(h('button', { class: `reel-item ${plan?.id === p.id ? 'on' : ''}`, onclick: () => { open(p.id); } },
      h('strong', {}, p.title), h('small', {}, `${REEL_STATUS.find(([s]) => s === p.status)?.[1]} · ${total(p)} s · ${p.scenes.length} scenes`))));
  }

  async function newPlan() {
    const grid = h('div', { class: 'plan-grid' });
    const m = modal({ title: 'New reel plan', wide: true, body: h('div', {}, h('p', { class: 'muted' }, 'Start from a production template. Every field stays editable.'), grid) });
    [...reelPlans.map((t) => [t, planFromTemplate(t)]), [{ title: 'Blank plan', concept: 'Start with one scene and build up.' }, blankPlan()]].forEach(([t, p]) =>
      grid.append(h('button', { class: 'plan-card', onclick: async () => { await store.put('reels', p); plans.unshift(p); m.close(); open(p.id); } },
        h('strong', {}, t.title), h('small', {}, t.concept), h('span', { class: 'chip' }, `${total(p)} s · ${p.scenes.length} scenes`))));
  }

  function open(id) {
    plan = plans.find((p) => p.id === id); if (!plan) return;
    localStorage.setItem('studio:last:reel', id);
    paintList(); paint();
  }

  function paint() {
    clear(main);
    if (!plan) {
      main.append(h('div', {}, h('h2', { class: 'card-title' }, 'Start from a production template'), h('p', { class: 'muted small' }, 'Nine reusable plans, each with a concept, scenes, camera movement, transitions, overlays, sound and edit notes.')),
        h('div', { class: 'plan-grid' }, reelPlans.map((t) => h('button', { class: 'plan-card', onclick: async () => { const p = planFromTemplate(t); await store.put('reels', p); plans.unshift(p); open(p.id); } },
          h('strong', {}, t.title), h('small', {}, t.concept), h('span', { class: 'chip' }, `${t.duration} s · ${t.scenes.length} scenes`)))));
      return;
    }
    const t = total(plan);
    const statusIdx = REEL_STATUS.findIndex(([s]) => s === plan.status);
    main.append(
      h('div', { class: 'reel-head' },
        h('input', { class: 'input title-input', value: plan.title, 'aria-label': 'Reel title', oninput: (e) => { plan.title = e.target.value; touch(); } }),
        h('div', { class: 'row' },
          button('Design cover', designCover, { icon: 'story' }),
          button(plan.calendarItem ? 'Open calendar item' : 'Add to calendar', addToCalendar, { icon: 'calendar' }),
          button('Duplicate', async () => { const c = { ...clone(plan), id: uid('reel_'), title: `${plan.title} (copy)`, status: 'concept', calendarItem: null }; await store.put('reels', c); plans.unshift(c); open(c.id); }, { icon: 'copy' }),
          button('', async () => { if (await confirmDialog(`Delete the plan \u201C${plan.title}\u201D?`)) { await store.del('reels', plan.id); plans = plans.filter((p) => p.id !== plan.id); plan = null; paintList(); paint(); } }, { icon: 'trash', variant: 'ghost icon', title: 'Delete plan' }))),
      h('ol', { class: 'stepper' }, REEL_STATUS.map(([s, label], i) => h('li', { class: i < statusIdx ? 'done' : i === statusIdx ? 'on' : '' }, h('button', { onclick: () => { plan.status = s; touch(true); } }, label)))),
      h('div', { class: 'reel-facts' },
        fact('Running time', `${t} s`, t > 90 ? 'Over 90 s: Instagram favours shorter reels' : t > plan.length + 5 ? `Target ${plan.length} s` : ''),
        fact('Scenes', plan.scenes.length), fact('Shots done', `${plan.scenes.filter((s) => s.done).length} / ${plan.scenes.length}`),
        fact('Voiceover', `${plan.scenes.reduce((a, s) => a + words(s.vo), 0)} words`, plan.scenes.reduce((a, s) => a + words(s.vo), 0) / 2.5 > t ? 'Too long to read in time' : ''),
        fact('Hook', `${plan.scenes[0]?.dur || 0} s`, (plan.scenes[0]?.dur || 0) > 3 ? 'First shot over 3 s: lead with motion or text' : '')),
      h('div', { class: 'tabs big', role: 'tablist' }, [['brief', 'Brief'], ['script', 'Script'], ['storyboard', 'Storyboard'], ['shots', 'Shot list'], ['assets', 'Assets'], ['edit', 'Edit and sound'], ['publish', 'Publishing']]
        .map(([id, label]) => h('button', { role: 'tab', class: tab === id ? 'on' : '', 'aria-selected': tab === id, onclick: () => { tab = id; paint(); } }, label))),
      h('div', { class: 'tab-body' }, TABS[tab]()));
  }
  const fact = (label, value, warn) => h('div', { class: `fact ${warn ? 'warn' : ''}`, title: warn || '' }, h('small', {}, label), h('strong', {}, String(value)), warn ? h('em', {}, warn) : null);
  const area = (label, key, rows = 3, hint) => field(label, h('textarea', { class: 'input', rows, value: plan[key] || '', oninput: (e) => { plan[key] = e.target.value; touch(); } }), hint);
  const sceneField = (s, key, opts = {}) => {
    if (key === 'movement') return h('div', {}, h('input', { class: 'input', list: 'movements', value: s.movement || '', oninput: (e) => { s.movement = e.target.value; touch(); }, 'aria-label': 'Camera movement' }));
    if (key === 'transition') return h('input', { class: 'input', list: 'transitions', value: s.transition || '', oninput: (e) => { s.transition = e.target.value; touch(); }, 'aria-label': 'Transition' });
    if (key === 'category') return select([['', '—'], ...CATEGORIES.filter((c) => c.group === 'Media').map((c) => [c.id, c.label])], s.category, (v) => { s.category = v; touch(); }, { 'aria-label': 'Library category' });
    if (key === 'dur') return h('input', { class: 'input', type: 'number', min: 1, max: 90, value: s.dur, oninput: (e) => { s.dur = +e.target.value; touch(); }, 'aria-label': 'Seconds' });
    return h(opts.area ? 'textarea' : 'input', { class: 'input', rows: opts.area ? 2 : undefined, value: s[key] || '', oninput: (e) => { s[key] = e.target.value; touch(); }, 'aria-label': key });
  };
  const datalists = () => [h('datalist', { id: 'movements' }, MOVEMENTS.map(([m, d]) => h('option', { value: m }, d))), h('datalist', { id: 'transitions' }, TRANSITIONS.map((t) => h('option', { value: t })))];

  function addScene(after = plan.scenes.length - 1) {
    plan.scenes.splice(after + 1, 0, { id: uid('sc_'), dur: 3, shot: '', camera: '', movement: 'Locked off', transition: 'Cut', overlay: '—', vo: '—', sound: '', category: plan.scenes[after]?.category || '', assetIds: [], notes: '', done: false });
    renumber(); touch(true);
  }
  const renumber = () => plan.scenes.forEach((s, i) => { s.n = i + 1; });
  function moveScene(i, j) { if (j < 0 || j >= plan.scenes.length) return; const [s] = plan.scenes.splice(i, 1); plan.scenes.splice(j, 0, s); renumber(); touch(true); }

  const TABS = {
    brief: () => h('div', { class: 'cols2' },
      h('div', { class: 'stack' }, area('Concept', 'concept', 4, 'One or two sentences: what the viewer feels and learns.'), area('Audience and purpose', 'audience', 2), area('Look and grade', 'look', 3, 'Light, lenses, frame rate, colour.')),
      h('div', { class: 'stack' },
        field('Pillar', select(pillars.map((p) => [p.id, `${p.number} · ${p.name}`]), plan.pillar, (v) => { plan.pillar = v; touch(); })),
        field('Series', select([['', 'No series'], ...series.map((s) => [s.id, `${s.number} · ${s.name}`])], plan.series || '', (v) => { plan.series = v || null; touch(); })),
        field('Target length (seconds)', h('input', { class: 'input', type: 'number', min: 5, max: 180, value: plan.length, oninput: (e) => { plan.length = +e.target.value; touch(); } })),
        plan.series ? h('div', { class: 'note' }, h('strong', {}, seriesById(plan.series).name), h('p', {}, seriesById(plan.series).signature)) : null,
        h('div', { class: 'note' }, h('strong', {}, 'Pillar guardrails'), h('ul', {}, (pillarById(plan.pillar)?.guardrails || []).map((g) => h('li', {}, g)))))),

    script: () => h('div', {}, h('p', { class: 'muted small' }, 'Two-column audio-visual script. Edit here or in the shot list: they are the same scenes.'),
      h('table', { class: 'av' }, h('thead', {}, h('tr', {}, h('th', {}, '#'), h('th', {}, 'Picture'), h('th', {}, 'On-screen text'), h('th', {}, 'Voiceover'), h('th', {}, 'Sound'))),
        h('tbody', {}, plan.scenes.map((s) => h('tr', {}, h('td', { class: 'n' }, `${s.n}`, h('small', {}, `${s.dur}s`)), h('td', {}, sceneField(s, 'shot', { area: true })), h('td', {}, sceneField(s, 'overlay', { area: true })), h('td', {}, sceneField(s, 'vo', { area: true })), h('td', {}, sceneField(s, 'sound', { area: true })))))),
      h('h4', {}, 'Voiceover, read straight through'),
      h('pre', { class: 'vo-read' }, plan.scenes.map((s) => s.vo).filter((v) => v && v !== '—').join('\n\n') || 'No voiceover: natural sound only.'),
      h('p', { class: 'hint' }, 'Read it aloud against a stopwatch. Comfortable pace is about 2.5 words per second.')),

    storyboard: () => {
      const grid = h('div', { class: 'storyboard' });
      plan.scenes.forEach((s, i) => {
        const frame = h('div', { class: 'sb-frame' }, h('div', { class: 'sb-safe' }, s.overlay && s.overlay !== '—' ? h('span', { class: 'sb-overlay' }, s.overlay) : null));
        if (s.assetIds?.[0]) getAsset(s.assetIds[0]).then((a) => { if (a?.url) { if (a.kind === 'video') frame.prepend(h('video', { src: `${a.url}#t=0.5`, muted: true, preload: 'metadata' })); else frame.style.backgroundImage = `url("${a.url}")`; } });
        else frame.classList.add(`ph-${(s.category || 'x').split('-')[0]}`);
        grid.append(h('article', { class: 'sb-card', draggable: true,
          ondragstart: (e) => e.dataTransfer.setData('text/plain', String(i)), ondragover: (e) => e.preventDefault(), ondrop: (e) => { e.preventDefault(); moveScene(+e.dataTransfer.getData('text/plain'), i); } },
          frame,
          h('div', { class: 'sb-meta' }, h('strong', {}, `${String(s.n).padStart(2, '0')} · ${s.dur}s`), h('span', { class: 'chip' }, s.movement || '—'), h('span', { class: 'chip ghost' }, s.transition || '—')),
          h('p', {}, s.shot || h('em', { class: 'muted' }, 'Describe the shot')),
          h('div', { class: 'row' }, button('Edit', () => sceneDialog(s), { variant: 'ghost' }), button('Media', () => linkMedia(s), { icon: 'image', variant: 'ghost' }), s.done ? h('span', { class: 'chip ok' }, 'Shot') : null)));
      });
      grid.append(h('button', { class: 'sb-add', onclick: () => addScene() }, icon('plus', 22), 'Add scene'));
      return h('div', {}, h('p', { class: 'muted small' }, 'Drag cards to re-sequence. Frames show the first linked library picture, with on-screen text inside the safe area.'), grid);
    },

    shots: () => h('div', {}, datalists(),
      h('div', { class: 'row' }, button('Add scene', () => addScene(), { icon: 'plus' }), button('Print shot list', () => { document.body.classList.add('print-shots'); window.print(); setTimeout(() => document.body.classList.remove('print-shots'), 500); }, { icon: 'print' })),
      h('div', { class: 'table-wrap' }, h('table', { class: 'shots' },
        h('thead', {}, h('tr', {}, ['#', 'Sec', 'Shot', 'Camera / lens', 'Movement', 'Transition in', 'On-screen text', 'Library category', 'Shot', ''].map((x) => h('th', {}, x)))),
        h('tbody', {}, plan.scenes.map((s, i) => h('tr', { class: s.done ? 'done' : '' },
          h('td', { class: 'n' }, s.n), h('td', { class: 'w-s' }, sceneField(s, 'dur')), h('td', {}, sceneField(s, 'shot', { area: true })), h('td', {}, sceneField(s, 'camera')),
          h('td', {}, sceneField(s, 'movement')), h('td', {}, sceneField(s, 'transition')), h('td', {}, sceneField(s, 'overlay')), h('td', {}, sceneField(s, 'category')),
          h('td', {}, h('input', { type: 'checkbox', checked: s.done, 'aria-label': 'Shot captured', onchange: (e) => { s.done = e.target.checked; touch(true); } })),
          h('td', { class: 'actions' },
            button('', () => moveScene(i, i - 1), { icon: 'up', variant: 'ghost icon xs', title: 'Move up' }), button('', () => moveScene(i, i + 1), { icon: 'down', variant: 'ghost icon xs', title: 'Move down' }),
            button('', () => addScene(i), { icon: 'plus', variant: 'ghost icon xs', title: 'Insert scene after' }),
            button('', () => { if (plan.scenes.length > 1) { plan.scenes.splice(i, 1); renumber(); touch(true); } }, { icon: 'trash', variant: 'ghost icon xs', title: 'Delete scene' }))))))),
      h('details', { class: 'ref' }, h('summary', {}, 'Camera movement guide'), h('dl', {}, MOVEMENTS.flatMap(([m, d]) => [h('dt', {}, m), h('dd', {}, d)])))),

    assets: () => {
      const wrap = h('div', { class: 'stack' });
      const audio = h('div', { class: 'row' }, h('strong', {}, 'Music / audio bed: '), h('span', { class: 'muted' }, 'none chosen'),
        button('Choose audio', async () => { const a = await pickAsset({ kinds: ['audio'], category: 'audio-and-music', title: 'Choose music or ambience' }); if (a) { plan.audioAssetId = a.id; touch(true); } }, { icon: 'music', variant: 'ghost' }));
      if (plan.audioAssetId) getAsset(plan.audioAssetId).then((a) => { if (a) audio.children[1].replaceWith(h('span', {}, a.name, ' ', a.url ? h('audio', { src: a.url, controls: true, preload: 'none' }) : null)); });
      wrap.append(h('p', { class: 'muted small' }, 'Link footage and stills from the central library to each scene. Missing footage shows what still needs to be shot.'), audio);
      plan.scenes.forEach((s) => {
        const chips = h('div', { class: 'asset-chips' });
        (s.assetIds || []).forEach((id) => getAsset(id).then((a) => a && chips.append(h('span', { class: 'asset-chip' }, a.kind === 'image' && a.url ? h('img', { src: a.url, alt: '' }) : icon(a.kind === 'video' ? 'film' : 'music', 14), a.name,
          button('', () => { s.assetIds = s.assetIds.filter((x) => x !== id); touch(true); }, { icon: 'close', variant: 'ghost icon xs', title: 'Unlink' })))));
        wrap.append(h('div', { class: `scene-assets ${s.assetIds?.length ? '' : 'missing'}` },
          h('div', {}, h('strong', {}, `${s.n}. ${s.shot || 'Untitled shot'}`), h('small', { class: 'muted' }, ` · ${categoryLabel(s.category) || 'any category'}`)), chips,
          button('Link media', () => linkMedia(s), { icon: 'link', variant: 'ghost' })));
      });
      return wrap;
    },

    edit: () => h('div', { class: 'cols2' },
      h('div', { class: 'stack' }, area('Editing instructions (one per line)', 'edit', 7), area('Music and sound design', 'music', 3),
        h('h4', {}, 'Sound by scene'),
        h('ul', { class: 'plain' }, plan.scenes.map((s) => h('li', {}, h('strong', {}, `${s.n}. `), s.sound || h('em', { class: 'muted' }, 'not set'),
          !s.sound && SOUND_HINTS[s.category] ? button('Use suggestion', () => { s.sound = SOUND_HINTS[s.category]; touch(true); }, { variant: 'ghost xs' }) : null,
          s.sound ? null : h('small', { class: 'hint block' }, SOUND_HINTS[s.category] || ''))))),
      h('div', { class: 'stack' }, h('h4', {}, 'Transitions in order'), h('ol', { class: 'plain' }, plan.scenes.map((s) => h('li', {}, `${s.transition || 'Cut'} → ${s.shot ? s.shot.slice(0, 50) : 'scene ' + s.n}`))),
        h('h4', {}, 'Delivery specification'), h('ul', { class: 'plain ticks' }, EXPORT_SPEC.map((x) => h('li', {}, x))))),

    publish: () => h('div', { class: 'cols2' },
      h('div', { class: 'stack' }, area('Caption options', 'captions', 6, 'Line 1 must work alone (about 125 characters before "more").'),
        field('Call to action', select(ctas.map((c) => [c.id, `${c.goal}: ${c.text}`]), plan.cta, (v) => { plan.cta = v; touch(); })),
        field('Hashtag set', select(hashtags.sets.map((s) => [s.id, s.name]), plan.hashtagSet, (v) => { plan.hashtagSet = v; touch(true); }), (hashtags.sets.find((s) => s.id === plan.hashtagSet)?.tags || []).join(' '))),
      h('div', { class: 'stack' }, h('h4', {}, 'Before publishing'),
        h('ul', { class: 'plain ticks' }, ['Every person on screen has a signed release (check the library consent field).', 'No ceremony, icaros or sacred objects recorded without explicit permission.', 'No health claims in text, voiceover or caption.', 'Captions burned in and checked for spelling.', 'Cover frame designed and grid-checked.', 'Music licensed for commercial social use; credit in caption if required.'].map((x) => h('li', {}, x))),
        h('div', { class: 'row' }, button('Design cover', designCover, { icon: 'story', variant: 'primary' }), button(plan.calendarItem ? 'Open calendar item' : 'Add to calendar', addToCalendar, { icon: 'calendar' })))),
  };

  function sceneDialog(s) {
    modal({ title: `Scene ${s.n}`, wide: true, body: h('div', { class: 'cols2' }, datalists(),
      h('div', { class: 'stack' }, field('Shot', sceneField(s, 'shot', { area: true })), field('Camera and lens', sceneField(s, 'camera')), field('Camera movement', sceneField(s, 'movement')), field('Transition in', sceneField(s, 'transition')), field('Seconds', sceneField(s, 'dur'))),
      h('div', { class: 'stack' }, field('On-screen text', sceneField(s, 'overlay', { area: true })), field('Voiceover', sceneField(s, 'vo', { area: true })), field('Sound', sceneField(s, 'sound', { area: true }), SOUND_HINTS[s.category]), field('Library category', sceneField(s, 'category')), field('Notes for the crew', sceneField(s, 'notes', { area: true })))),
    actions: [{ label: 'Done', variant: 'primary' }], onClose: () => paint() });
  }

  async function linkMedia(s) {
    const a = await pickAsset({ kinds: ['video', 'image'], category: s.category || '', title: `Media for scene ${s.n}` });
    if (!a) return; s.assetIds = [...new Set([...(s.assetIds || []), a.id])]; touch(true);
  }

  async function designCover() {
    const t = getTemplate('reel-cover-series').build();
    const sname = seriesById(plan.series);
    t.layers.forEach((l) => { if (l.style === 'eyebrow' && sname) l.text = `${sname.name} · ${sname.number}`; if (l.style === 'headlineItalic') l.text = plan.title; });
    const firstImage = plan.scenes.flatMap((s) => s.assetIds || [])[0];
    if (firstImage) { const img = t.layers.find((l) => l.type === 'image'); const a = await getAsset(firstImage); if (img && a?.kind === 'image') img.assetId = firstImage; }
    const p = await saveProject({ module: 'story', name: `Cover · ${plan.title}`, data: t, reelPlan: plan.id, calendarItem: plan.calendarItem });
    plan.coverProjectId = p.id; touch();
    location.hash = `#/story?project=${p.id}`;
  }

  async function addToCalendar() {
    if (plan.calendarItem && await store.get('calendar', plan.calendarItem)) { location.hash = `#/planner?item=${plan.calendarItem}`; return; }
    const item = { id: uid('ci_'), title: plan.title, date: null, time: '18:00', pillar: plan.pillar, series: plan.series, format: 'reel', campaign: '', description: plan.concept,
      caption: (plan.captions || '').split('\n\n')[0] || '', hashtags: hashtags.sets.find((s) => s.id === plan.hashtagSet)?.tags || [], cta: plan.cta, media: [], mediaNotes: '',
      stage: 'planned', publishing: 'not-scheduled', links: [{ module: 'reel', projectId: plan.id, name: plan.title }], performance: {}, createdAt: Date.now(), updatedAt: Date.now() };
    await store.put('calendar', item); plan.calendarItem = item.id; touch();
    toast('Added to the planner as Planned: give it a date there');
    location.hash = `#/planner?item=${item.id}`;
  }

  paintList();
  // ?template=<plan id from production-plans.json> starts a new plan from it (used by the website's Reels room).
  const tpl = params.get('template') && reelPlans.find((t) => t.id === params.get('template'));
  if (tpl) { const p = planFromTemplate(tpl); await store.put('reels', p); plans.unshift(p); paintList(); open(p.id); return; }
  const want = params.get('plan') || localStorage.getItem('studio:last:reel');
  if (want && plans.find((p) => p.id === want)) open(want); else if (plans[0]) open(plans[0].id); else paint();
}
