// Small DOM helpers shared by every module. No framework: h() builds elements.

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') el.innerHTML = v;
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export const clear = (el) => { while (el.firstChild) el.firstChild.remove(); return el; };

export function uid(prefix = '') {
  const r = (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36));
  return prefix + r.replace(/-/g, '').slice(0, 12);
}

export function debounce(fn, ms = 300) {
  let t;
  const d = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  d.flush = (...a) => { clearTimeout(t); fn(...a); };
  return d;
}

export const clone = (o) => (typeof structuredClone === 'function' ? structuredClone(o) : JSON.parse(JSON.stringify(o)));

// ---- icons (1.5px line, 20px box) ----
const P = {
  plus: 'M10 4v12M4 10h12', trash: 'M5 6h10M8 6V4h4v2M6 6l1 10h6l1-10', copy: 'M7 7h9v9H7zM4 13V4h9',
  up: 'M10 15V5M5 10l5-5 5 5', down: 'M10 5v10M5 10l5 5 5-5', image: 'M3 4h14v12H3zM3 13l4-4 4 4 2-2 4 4M13 8a1 1 0 1 0 0-.1',
  text: 'M4 5V4h12v1M10 4v12M7 16h6', shape: 'M4 4h12v12H4z', save: 'M4 4h10l2 2v10H4zM7 4v4h6V4M7 16v-5h6v5',
  open: 'M3 6h5l2 2h7v8H3z', download: 'M10 3v10M6 9l4 4 4-4M4 16h12', upload: 'M10 14V4M6 8l4-4 4 4M4 16h12',
  eye: 'M2 10s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5zM10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', eyeOff: 'M3 3l14 14M8 5.3A8 8 0 0 1 10 5c5 0 8 5 8 5a14 14 0 0 1-2.2 2.7M5.2 6.6C3.2 8 2 10 2 10s3 5 8 5c1 0 2-.2 2.8-.5',
  lock: 'M5 9h10v8H5zM7 9V6a3 3 0 0 1 6 0v3', undo: 'M7 5L3 9l4 4M3 9h9a5 5 0 0 1 0 10h-2', redo: 'M13 5l4 4-4 4M17 9H8a5 5 0 0 0 0 10h2',
  grid: 'M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z', play: 'M6 4l10 6-10 6z', close: 'M5 5l10 10M15 5L5 15',
  left: 'M12 4l-6 6 6 6', right: 'M8 4l6 6-6 6', calendar: 'M3 5h14v12H3zM3 9h14M7 3v4M13 3v4', search: 'M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM13.5 13.5L17 17',
  film: 'M3 4h14v12H3zM6 4v12M14 4v12M3 8h3M3 12h3M14 8h3M14 12h3', layers: 'M10 3l7 4-7 4-7-4zM3 11l7 4 7-4', sparkle: 'M10 2v4M10 14v4M2 10h4M14 10h4M5 5l2 2M13 13l2 2M15 5l-2 2M7 13l-2 2',
  check: 'M4 10l4 4 8-8', link: 'M8 12l4-4M7 9l-2 2a3 3 0 0 0 4 4l2-2M13 11l2-2a3 3 0 0 0-4-4L9 7', drag: 'M7 5h.01M13 5h.01M7 10h.01M13 10h.01M7 15h.01M13 15h.01',
  print: 'M6 7V3h8v4M5 14H3V8h14v6h-2M6 12h8v5H6z', home: 'M3 9l7-6 7 6v8H3z', book: 'M4 4h5a2 2 0 0 1 2 2v11a2 2 0 0 0-2-2H4zM16 4h-5a2 2 0 0 0-2 2', music: 'M8 15V4l9-2v11M8 15a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM17 13a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
  story: 'M6 2h8v16H6z', carousel: 'M5 4h10v12H5zM2 6v8M18 6v8', post: 'M4 3h12v14H4z',
};
export function icon(name, size = 18) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('width', size); s.setAttribute('height', size);
  s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.5');
  s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', P[name] || P.sparkle);
  s.append(p); return s;
}

export function button(label, onClick, { icon: ic, variant = '', title, disabled } = {}) {
  return h('button', { class: `btn ${variant}`, onclick: onClick, title: title || (ic && !label ? undefined : title), 'aria-label': title || label || ic, disabled },
    ic ? icon(ic, 16) : null, label ? h('span', {}, label) : null);
}

// ---- toasts ----
export function toast(message, kind = 'info') {
  let host = document.querySelector('.toasts');
  if (!host) { host = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' }); document.body.append(host); }
  const t = h('div', { class: `toast ${kind}` }, message);
  host.append(t);
  setTimeout(() => t.classList.add('out'), 2600);
  setTimeout(() => t.remove(), 3100);
}

// ---- modal ----
export function modal({ title, body, actions = [], wide = false, onClose } = {}) {
  const prev = document.activeElement;
  const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey); prev?.focus?.(); onClose?.(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  const box = h('div', { class: `modal ${wide ? 'wide' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('header', {}, h('h2', {}, title), button('', close, { icon: 'close', variant: 'ghost icon', title: 'Close' })),
    h('div', { class: 'modal-body' }, body),
    actions.length ? h('footer', {}, actions.map((a) => button(a.label, () => { if (a.onClick?.() !== false) close(); }, { variant: a.variant || '' }))) : null);
  const overlay = h('div', { class: 'overlay', onmousedown: (e) => { if (e.target === overlay) close(); } }, box);
  document.body.append(overlay);
  document.addEventListener('keydown', onKey);
  setTimeout(() => (box.querySelector('input,textarea,select,button.primary') || box).focus?.(), 30);
  return { close, box };
}

export function confirmDialog(message, { title = 'Are you sure?', confirm = 'Delete', variant = 'danger' } = {}) {
  return new Promise((resolve) => {
    let done = false;
    modal({ title, body: h('p', { class: 'muted' }, message),
      actions: [{ label: 'Cancel', onClick: () => { done = true; resolve(false); } }, { label: confirm, variant, onClick: () => { done = true; resolve(true); } }],
      onClose: () => { if (!done) resolve(false); } });
  });
}

export function promptDialog(message, value = '', { title = 'Name', confirm = 'Save' } = {}) {
  return new Promise((resolve) => {
    const input = h('input', { type: 'text', value, class: 'input' });
    let done = false;
    const submit = () => { done = true; resolve(input.value.trim()); };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { submit(); m.close(); } });
    const m = modal({ title, body: h('label', { class: 'field' }, h('span', {}, message), input),
      actions: [{ label: 'Cancel' }, { label: confirm, variant: 'primary', onClick: submit }], onClose: () => { if (!done) resolve(null); } });
  });
}

export function downloadBlob(blob, filename) {
  const a = h('a', { href: URL.createObjectURL(blob), download: filename });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export function slugify(s) {
  return String(s || 'untitled').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled';
}

export function field(label, control, hint) {
  return h('label', { class: 'field' }, h('span', {}, label), control, hint ? h('small', { class: 'hint' }, hint) : null);
}

export function select(options, value, onChange, attrs = {}) {
  const s = h('select', { class: 'input', ...attrs, onchange: (e) => onChange(e.target.value) },
    options.map((o) => { const [v, l] = Array.isArray(o) ? o : [o.value ?? o, o.label ?? o]; return h('option', { value: v, selected: String(v) === String(value) }, l); }));
  return s;
}

export function relativeTime(ts) {
  const d = (Date.now() - ts) / 1000;
  if (d < 60) return 'just now';
  if (d < 3600) return `${Math.round(d / 60)} min ago`;
  if (d < 86400) return `${Math.round(d / 3600)} h ago`;
  return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function readFileAsDataURL(blob) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
}
