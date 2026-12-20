// Pure date and planning helpers (no DOM), unit-tested in tests/unit.
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const startOfWeek = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const wd = (x.getDay() + 6) % 7; return addDays(x, -wd); };
export const todayISO = () => iso(new Date());

/** Weeks (Monday first) covering a month: array of 7-day arrays of Date. */
export function monthGrid(year, month) {
  const last = new Date(year, month + 1, 0);
  let cur = startOfWeek(new Date(year, month, 1));
  const weeks = [];
  while (cur <= last) {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(cur, i)));
    cur = addDays(cur, 7);
  }
  return weeks;
}

export const weekDays = (d) => Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(d), i));
export const inRange = (dateISO, startISO, endISO) => !!dateISO && dateISO >= startISO && dateISO <= endISO;

/** Share of each pillar among dated items in a range, against the pillars' targets. */
export function pillarMix(items, pillars, fromISO, toISO) {
  const dated = items.filter((i) => inRange(i.date, fromISO, toISO));
  const n = dated.length || 1;
  return pillars.map((p) => {
    const count = dated.filter((i) => i.pillar === p.id).length;
    return { id: p.id, name: p.name, colour: p.colour, target: p.share, count, actual: Math.round((count / n) * 100) };
  });
}

/** Engagement and save rates from performance numbers (null when reach is unknown). */
export function rates(perf = {}) {
  const reach = +perf.reach || 0;
  if (!reach) return { engagement: null, saves: null, shares: null };
  const eng = (+perf.likes || 0) + (+perf.comments || 0) + (+perf.saves || 0) + (+perf.shares || 0);
  const pct = (v) => Math.round((v / reach) * 1000) / 10;
  return { engagement: pct(eng), saves: pct(+perf.saves || 0), shares: pct(+perf.shares || 0) };
}

/** CSV with quoted fields. */
export function toCSV(rows, columns) {
  const q = (v) => { const s = Array.isArray(v) ? v.join(' ') : v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [columns.map((c) => q(c.label)).join(','), ...rows.map((r) => columns.map((c) => q(typeof c.get === 'function' ? c.get(r) : r[c.key])).join(','))].join('\n');
}
