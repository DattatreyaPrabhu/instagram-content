// The Creative Studio shell: navigation, routing and first-run setup.
import '@fontsource/cormorant-garamond/300.css';
import '@fontsource/cormorant-garamond/300-italic.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/jost/300.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';
import './styles.css';
import { h, clear, icon, toast } from './shared/ui.js';
import { applyCssVariables, identity } from './shared/brand.js';
import { registerTemplateAssets } from './shared/assets.js';
import { allTemplates, carouselSets } from '@templates/index.js';
import { seedIfEmpty } from './marketing-planner/planner.js';

const ROUTES = [
  { id: 'dashboard', label: 'Dashboard', icon: 'home', load: () => import('./dashboard/dashboard.js') },
  { id: 'post', label: 'Post Designer', num: '01', icon: 'post', load: () => import('./post-designer/post-designer.js') },
  { id: 'carousel', label: 'Carousel Creator', num: '02', icon: 'carousel', load: () => import('./carousel-creator/carousel-creator.js') },
  { id: 'reels', label: 'Reel Production', num: '03', icon: 'film', load: () => import('./reel-production/reel-production.js') },
  { id: 'story', label: 'Story Designer', num: '04', icon: 'story', load: () => import('./story-designer/story-designer.js') },
  { id: 'planner', label: 'Calendar & Planner', num: '05', icon: 'calendar', load: () => import('./marketing-planner/planner.js') },
  { id: 'library', label: 'Brand & Media Library', num: '06', icon: 'image', load: () => import('./brand-media-library/library.js') },
];

applyCssVariables();
registerTemplateAssets(() => [...allTemplates, ...carouselSets].map((t) => ({
  id: `tpl:${t.id}`, templateId: t.id, source: 'brand', kind: 'template', category: 'templates', name: t.name, description: t.description, tags: ['template', t.category || 'carousel', t.series || ''], readOnly: true, addedAt: 0,
})));

const nav = h('nav', { class: 'nav', 'aria-label': 'Studio modules' },
  h('a', { class: 'brand', href: '#/dashboard' }, h('span', { class: 'mono' }, identity.monogram), h('span', {}, h('strong', {}, identity.name), h('small', {}, 'Instagram Studio'))),
  ROUTES.map((r) => h('a', { href: `#/${r.id}`, dataset: { route: r.id } }, icon(r.icon, 18), h('span', {}, r.label), r.num ? h('small', {}, r.num) : null)),
  h('div', { class: 'nav-foot' }, h('small', {}, 'Work is saved in this browser.'), h('small', {}, 'Export to share.')));
const main = h('main', { class: 'main', id: 'main', tabindex: -1 });
document.getElementById('app').append(nav, main);

let cleanup = null;
async function route() {
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const r = ROUTES.find((x) => x.id === path) || ROUTES[0];
  nav.querySelectorAll('a[data-route]').forEach((a) => a.classList.toggle('on', a.dataset.route === r.id));
  document.title = `${r.label} · ${identity.name} Studio`;
  try { cleanup?.(); } catch { /* ignore */ }
  cleanup = null;
  clear(main); main.className = `main route-${r.id}`;
  main.append(h('div', { class: 'loading' }, 'Loading…'));
  try {
    const mod = await r.load();
    clear(main);
    const result = await mod.mount(main, new URLSearchParams(query));
    cleanup = typeof result === 'function' ? result : null;
  } catch (e) {
    console.error(e);
    clear(main).append(h('div', { class: 'empty big' }, h('h3', {}, 'Something went wrong opening this module.'), h('pre', {}, String(e?.stack || e))));
  }
}

await seedIfEmpty().catch((e) => { console.error(e); toast('Could not open browser storage: work will not be saved.', 'error'); });
window.addEventListener('hashchange', route);
route();
