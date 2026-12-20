// IndexedDB persistence for the Studio. Everything a person makes lives in the
// browser until exported: uploads, projects, calendar items, campaigns, reel plans.
const DB_NAME = 'monogrid-studio';
const VERSION = 1;
export const STORES = ['assets', 'projects', 'calendar', 'campaigns', 'reels', 'meta'];

let dbPromise;
function db() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, VERSION);
      req.onupgradeneeded = () => {
        for (const s of STORES) if (!req.result.objectStoreNames.contains(s)) req.result.createObjectStore(s, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

async function tx(store, mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(store, mode);
    const r = fn(t.objectStore(store));
    t.oncomplete = () => resolve(r?.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

const listeners = new Map();
export function onChange(store, cb) {
  if (!listeners.has(store)) listeners.set(store, new Set());
  listeners.get(store).add(cb);
  return () => listeners.get(store).delete(cb);
}
function emit(store, detail) { listeners.get(store)?.forEach((cb) => cb(detail)); }

export const get = (store, id) => tx(store, 'readonly', (s) => s.get(id));
export const all = (store) => tx(store, 'readonly', (s) => s.getAll());
export async function put(store, value) {
  await tx(store, 'readwrite', (s) => s.put(value));
  emit(store, { type: 'put', value });
  return value;
}
export async function putMany(store, values) {
  await tx(store, 'readwrite', (s) => { values.forEach((v) => s.put(v)); });
  emit(store, { type: 'putMany', values });
}
export async function del(store, id) {
  await tx(store, 'readwrite', (s) => s.delete(id));
  emit(store, { type: 'delete', id });
}
export async function clearStore(store) {
  await tx(store, 'readwrite', (s) => s.clear());
  emit(store, { type: 'clear' });
}

export async function getMeta(key, fallback) {
  const r = await get('meta', key);
  return r ? r.value : fallback;
}
export const setMeta = (key, value) => put('meta', { id: key, value });

/** For tests: forget the open connection. */
export function _reset() { dbPromise = undefined; listeners.clear(); }
