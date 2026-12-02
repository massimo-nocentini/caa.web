// Durable storage: IndexedDB adapter (fake-indexeddb), legacy localStorage
// migration/merge, async error reporting into Store, persistence wrapper.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { IDBFactory } from 'fake-indexeddb';
import { openDurableStorage, mergeLegacy, storageProtection, formatBytes } from '../js/notebook/idb.js';
import { Store, memoryStorage, PREFIX } from '../js/notebook/store.js';

let n = 0;
const fresh = () => ({ indexedDB: new IDBFactory(), name: `t${++n}` });

test('falls back (null) when IndexedDB is missing or broken', async () => {
  assert.equal(await openDurableStorage({ indexedDB: null, legacy: null }), null);
  const broken = { open() { throw new Error('SecurityError'); } };
  assert.equal(await openDurableStorage({ indexedDB: broken, legacy: null }), null);
  const silent = { open() { return {}; } }; // never answers
  assert.equal(await openDurableStorage({ indexedDB: silent, legacy: null, timeoutMs: 30 }), null);
});

test('notebooks survive a reload through IndexedDB', async () => {
  const env = fresh();
  const s1 = await openDurableStorage({ ...env, legacy: null });
  const store = new Store({ storage: s1, debounceMs: 0 });
  assert.equal(store.backend, 'indexeddb');
  assert.equal(store.persistent, true);
  store.init();
  store.setTitle('Quaderno di Luca');
  store.flush();
  const id = store.current.id;
  await s1.whenIdle();
  s1.close();

  const s2 = await openDurableStorage({ ...env, legacy: null });
  const again = new Store({ storage: s2 });
  again.init();
  assert.equal(again.current.id, id);
  assert.equal(again.current.title, 'Quaderno di Luca');
  s2.close();
});

test('migrates notebooks saved in localStorage by older versions', async () => {
  const legacy = memoryStorage();
  const old = new Store({ storage: legacy, debounceMs: 0 });
  old.init();
  old.setTitle('Vecchio quaderno');
  old.flush();
  const env = fresh();
  const s = await openDurableStorage({ ...env, legacy });
  await s.whenIdle();
  s.close();
  // Even with localStorage gone, IndexedDB now has everything.
  const s2 = await openDurableStorage({ ...env, legacy: null });
  const store = new Store({ storage: s2 });
  store.init();
  assert.equal(store.current.title, 'Vecchio quaderno');
  assert.equal(store.list().length, 1);
  s2.close();
});

test('the newest copy of each notebook wins; deleted notebooks do not come back', () => {
  const nb = (id, updated, title) => JSON.stringify({ id, updated, title });
  const map = new Map([
    [PREFIX + 'nb.a', nb('a', 10, 'idb newer')],
    [PREFIX + 'nb.b', nb('b', 5, 'idb older')],
    [PREFIX + 'index', JSON.stringify([{ id: 'a', updated: 10 }, { id: 'b', updated: 5 }])],
    [PREFIX + 'current', '"a"'],
  ]);
  const legacy = new Map([
    [PREFIX + 'index', JSON.stringify([{ id: 'a', updated: 3 }, { id: 'b', updated: 9 }, { id: 'c', updated: 1 }, { id: 'gone', updated: 99 }])],
    [PREFIX + 'nb.a', nb('a', 3, 'ls older')],
    [PREFIX + 'nb.b', nb('b', 9, 'ls newer')],
    [PREFIX + 'nb.c', nb('c', 1, 'only in ls')],
    [PREFIX + 'current', '"b"'],
  ]);
  const changed = mergeLegacy(map, legacy);
  assert.equal(JSON.parse(map.get(PREFIX + 'nb.a')).title, 'idb newer');
  assert.equal(JSON.parse(map.get(PREFIX + 'nb.b')).title, 'ls newer');
  assert.equal(JSON.parse(map.get(PREFIX + 'nb.c')).title, 'only in ls');
  assert.equal(map.get(PREFIX + 'current'), '"a"', 'IndexedDB keeps the current notebook');
  const idx = JSON.parse(map.get(PREFIX + 'index'));
  assert.deepEqual(idx.map(x => x.id).sort(), ['a', 'b', 'c']);
  assert.equal(idx.find(x => x.id === 'b').updated, 9);
  assert.ok(changed.includes(PREFIX + 'nb.b') && changed.includes(PREFIX + 'nb.c') && !changed.includes(PREFIX + 'nb.a'));
});

test('writes are mirrored to localStorage, and a full localStorage is harmless', async () => {
  const legacy = memoryStorage();
  const s = await openDurableStorage({ ...fresh(), legacy });
  s.setItem(PREFIX + 'x', '1');
  assert.equal(legacy.getItem(PREFIX + 'x'), '1');
  s.removeItem(PREFIX + 'x');
  assert.equal(legacy.getItem(PREFIX + 'x'), null);
  legacy.setItem = () => { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; };
  s.setItem(PREFIX + 'y', '2');
  assert.equal(s.getItem(PREFIX + 'y'), '2');
  await s.whenIdle();
  s.close();
});

test('an IndexedDB write failure reaches Store once, and a later commit clears it', async () => {
  let store;
  const s = await openDurableStorage({
    ...fresh(), legacy: null,
    onError: e => store.storageError(e), onCommit: () => store.storageOk(),
  });
  store = new Store({ storage: s, debounceMs: 0 });
  store.init();
  await s.whenIdle();
  const events = [];
  store.on((t, d) => events.push([t, d]));
  const quota = () => { const e = new Error('quota'); e.name = 'QuotaExceededError'; return e; };
  store.storageError(quota());
  store.storageError(quota());
  assert.equal(events.filter(([t]) => t === 'error').length, 1, 'reported once');
  assert.match(events.find(([t]) => t === 'error')[1], /memoria/);
  store.setTitle('dopo');
  store.flush();
  assert.equal(store.saveFailed, true, 'a sync write to the mirror does not hide the async failure');
  await s.whenIdle();
  assert.equal(store.saveFailed, false, 'commit recovers');
  assert.ok(events.some(([t, d]) => t === 'saved' && d && d.recovered));
  s.close();
});

test('storageProtection wraps navigator.storage', async () => {
  assert.equal(await storageProtection(undefined).status(), 'unsupported');
  assert.equal(await storageProtection({}).request(), 'unsupported');
  let granted = false;
  const nav = { storage: {
    persisted: async () => granted,
    persist: async () => (granted = true),
    estimate: async () => ({ usage: 1536, quota: 2 * 1024 ** 3 }),
  } };
  const p = storageProtection(nav);
  assert.equal(await p.status(), 'best-effort');
  assert.equal(await p.request(), 'persistent');
  assert.equal(await p.status(), 'persistent');
  assert.deepEqual(await p.estimate(), { usage: 1536, quota: 2 * 1024 ** 3 });
  const rejecting = storageProtection({ storage: { persisted: () => Promise.reject(new Error()), persist: () => Promise.reject(new Error()) } });
  assert.equal(await rejecting.status(), 'best-effort');
  assert.equal(await rejecting.request(), 'best-effort');
});

test('formatBytes', () => {
  assert.equal(formatBytes(512), '512 byte');
  assert.equal(formatBytes(1536), '1,5 KB');
  assert.equal(formatBytes(2 * 1024 ** 3), '2 GB');
  assert.equal(formatBytes(NaN), '?');
});

test('service worker precaches every module under js/', () => {
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(`${d}/${e.name}`) : e.name.endsWith('.js') ? [`${d}/${e.name}`] : []);
  const root = new URL('..', import.meta.url).pathname;
  const files = walk(root + 'js').map(f => f.slice(root.length));
  const missing = files.filter(f => !sw.includes(`'${f}'`));
  assert.deepEqual(missing, [], 'add these to the PRECACHE list in sw.js');
});
