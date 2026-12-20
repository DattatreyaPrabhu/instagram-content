import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import * as store from '../../07-creative-studio/shared/store.js';

describe('IndexedDB store', () => {
  beforeEach(async () => { for (const s of store.STORES) await store.clearStore(s); });
  it('puts, gets, lists and deletes', async () => {
    await store.put('calendar', { id: 'a', title: 'One' });
    await store.putMany('calendar', [{ id: 'b', title: 'Two' }, { id: 'c', title: 'Three' }]);
    expect((await store.get('calendar', 'a')).title).toBe('One');
    expect(await store.all('calendar')).toHaveLength(3);
    await store.del('calendar', 'b');
    expect(await store.all('calendar')).toHaveLength(2);
  });
  it('notifies listeners', async () => {
    const seen = [];
    const off = store.onChange('projects', (e) => seen.push(e.type));
    await store.put('projects', { id: 'p' });
    await store.del('projects', 'p');
    off();
    await store.put('projects', { id: 'q' });
    expect(seen).toEqual(['put', 'delete']);
  });
  it('keeps meta values', async () => {
    expect(await store.getMeta('seeded', false)).toBe(false);
    await store.setMeta('seeded', true);
    expect(await store.getMeta('seeded', false)).toBe(true);
  });
});
