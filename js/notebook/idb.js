// Durable notebook storage for the browser.
//
// Notebooks live in IndexedDB (no ~5 MB localStorage cap) and the app asks the
// browser for *persistent* storage (navigator.storage.persist), so they are not
// evicted when the device runs low on space.
//
// Store (store.js) works on a synchronous Storage-like interface, so this module
// keeps an in-memory copy of every key, loaded once at startup, and writes every
// change through to IndexedDB immediately (one small transaction per write,
// started synchronously so a write issued on `pagehide` still commits).
// localStorage is kept as a best-effort mirror: it is where older versions of the
// app saved notebooks (migrated on first run) and a second copy if an IndexedDB
// write is cut short when the tab closes. On load the newest copy of each
// notebook wins.
//
// No DOM access: indexedDB, localStorage and navigator are injected so the module
// runs in Node tests (fake-indexeddb).

import { PREFIX } from './store.js';

export const DB_NAME = 'quaderno-caa';
export const DB_VERSION = 1;
const OS = 'kv';
const K_INDEX = PREFIX + 'index';
const K_CURRENT = PREFIX + 'current';
const NB_PREFIX = PREFIX + 'nb.';

function defaultIDB() { try { return globalThis.indexedDB || null; } catch { return null; } }
function defaultLegacy() { try { return globalThis.localStorage || null; } catch { return null; } }

const reqP = req => new Promise((resolve, reject) => {
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

function openDB(idb, name, timeoutMs) {
  return new Promise((resolve, reject) => {
    let done = false;
    const finish = (fn, v) => { if (!done) { done = true; clearTimeout(timer); fn(v); } };
    // Some browsers (old Safari, Firefox private windows) never answer: give up.
    const timer = setTimeout(() => finish(reject, new Error('IndexedDB open timeout')), timeoutMs);
    let req;
    try { req = idb.open(name, DB_VERSION); } catch (e) { finish(reject, e); return; }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(OS)) db.createObjectStore(OS);
    };
    req.onsuccess = () => {
      const db = req.result;
      if (done) { db.close(); return; }
      finish(resolve, db);
    };
    req.onerror = () => finish(reject, req.error);
    req.onblocked = () => finish(reject, new Error('IndexedDB blocked'));
  });
}

async function readAll(db) {
  const tx = db.transaction(OS, 'readonly');
  const os = tx.objectStore(OS);
  const [keys, values] = await Promise.all([reqP(os.getAllKeys()), reqP(os.getAll())]);
  const map = new Map();
  keys.forEach((k, i) => { if (typeof k === 'string' && typeof values[i] === 'string') map.set(k, values[i]); });
  return map;
}

function legacyEntries(legacy) {
  const out = new Map();
  if (!legacy) return out;
  try {
    for (let i = 0; i < legacy.length; i++) {
      const k = legacy.key(i);
      if (k && k.startsWith(PREFIX)) { const v = legacy.getItem(k); if (v != null) out.set(k, v); }
    }
  } catch { /* storage disabled: nothing to migrate */ }
  return out;
}

function parse(text) { try { return JSON.parse(text); } catch { return null; } }
const updatedOf = text => { const o = parse(text); return o && typeof o.updated === 'number' ? o.updated : -Infinity; };

/** Merge the localStorage copy into the IndexedDB copy; returns the keys whose value changed. */
export function mergeLegacy(map, legacy) {
  const changed = [];
  // Notebooks first, so the index merge below can see which notebooks exist.
  const entries = [...legacy].sort(([a], [b]) => (a === K_INDEX) - (b === K_INDEX));
  for (const [k, v] of entries) {
    const cur = map.get(k);
    if (cur === v) continue;
    if (cur == null) { map.set(k, v); changed.push(k); continue; }
    if (k.startsWith(NB_PREFIX)) {
      if (updatedOf(v) > updatedOf(cur)) { map.set(k, v); changed.push(k); }
    } else if (k === K_INDEX) {
      const a = parse(cur), b = parse(v);
      if (!Array.isArray(a) || !Array.isArray(b)) continue;
      const byId = new Map();
      for (const x of [...a, ...b]) {
        if (!x || typeof x.id !== 'string') continue;
        const old = byId.get(x.id);
        if (!old || (x.updated || 0) > (old.updated || 0)) byId.set(x.id, x);
      }
      // Only notebooks that still exist somewhere: a notebook deleted in one copy
      // must not come back through a stale index entry of the other.
      const merged = [...byId.values()].filter(x => map.has(NB_PREFIX + x.id));
      const text = JSON.stringify(merged);
      if (text !== cur) { map.set(k, text); changed.push(k); }
    }
    // K_CURRENT and anything else: the IndexedDB copy wins.
  }
  return changed;
}

/**
 * Open durable storage. Resolves to a Storage-like object
 * ({getItem, setItem, removeItem, key, length, kind, whenIdle, close}),
 * or null when IndexedDB is unavailable (the caller then falls back to localStorage).
 *   onError(err) — an IndexedDB write failed (quota, disk error); called once per failure
 *   onCommit()   — an IndexedDB write committed
 */
export async function openDurableStorage({ indexedDB = defaultIDB(), legacy = defaultLegacy(),
  name = DB_NAME, timeoutMs = 4000, onError = () => {}, onCommit = () => {} } = {}) {
  if (!indexedDB) return null;
  let db;
  try { db = await openDB(indexedDB, name, timeoutMs); } catch (e) { console.warn('IndexedDB non disponibile', e); return null; }

  let map;
  try { map = await readAll(db); } catch (e) { console.warn('IndexedDB illeggibile', e); db.close(); return null; }
  const changed = mergeLegacy(map, legacyEntries(legacy));

  const inflight = new Set();
  let closed = false;
  db.onversionchange = () => { closed = true; db.close(); };

  function write(key, value) {
    if (closed) return;
    let tx;
    try {
      tx = db.transaction(OS, 'readwrite');
      const os = tx.objectStore(OS);
      if (value == null) os.delete(key); else os.put(value, key);
      if (typeof tx.commit === 'function') tx.commit();
    } catch (e) { onError(e); return; }
    const p = new Promise(resolve => {
      tx.oncomplete = () => { inflight.delete(p); onCommit(); resolve(true); };
      tx.onabort = tx.onerror = () => { inflight.delete(p); onError(tx.error || new Error('IndexedDB write failed')); resolve(false); };
    });
    inflight.add(p);
  }

  function mirror(key, value) {
    if (!legacy) return;
    try { if (value == null) legacy.removeItem(key); else legacy.setItem(key, value); }
    catch { /* localStorage full or disabled: IndexedDB is the real copy */ }
  }

  for (const k of changed) write(k, map.get(k)); // migrated / newer legacy copies

  return {
    kind: 'indexeddb',
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem(k, v) { v = String(v); map.set(k, v); write(k, v); mirror(k, v); },
    removeItem(k) { map.delete(k); write(k, null); mirror(k, null); },
    key: i => [...map.keys()][i] ?? null,
    get length() { return map.size; },
    /** Resolves when every write issued so far has committed (or failed). */
    whenIdle: () => Promise.all([...inflight]).then(() => undefined),
    close() { closed = true; db.close(); },
  };
}

// ------------------------------------------------------------ persistence permission

/**
 * Wrapper around navigator.storage (StorageManager).
 *   status()  → 'persistent' | 'best-effort' | 'unsupported'
 *   request() → asks the browser to protect this site's data; resolves to status()
 *   estimate()→ {usage, quota} in bytes, or null
 */
export function storageProtection(nav = globalThis.navigator) {
  const sm = nav && nav.storage;
  const supported = !!(sm && typeof sm.persist === 'function' && typeof sm.persisted === 'function');
  return {
    supported,
    async status() {
      if (!supported) return 'unsupported';
      try { return (await sm.persisted()) ? 'persistent' : 'best-effort'; } catch { return 'best-effort'; }
    },
    async request() {
      if (!supported) return 'unsupported';
      try { return (await sm.persist()) ? 'persistent' : 'best-effort'; } catch { return 'best-effort'; }
    },
    async estimate() {
      if (!sm || typeof sm.estimate !== 'function') return null;
      try { const { usage = 0, quota = 0 } = await sm.estimate(); return { usage, quota }; } catch { return null; }
    },
  };
}

/** "1,2 MB" style sizes for the settings dialog. */
export function formatBytes(n) {
  if (!Number.isFinite(n) || n < 0) return '?';
  const units = ['byte', 'KB', 'MB', 'GB', 'TB'];
  let i = 0;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  const v = i === 0 ? String(Math.round(n)) : n.toLocaleString('it-IT', { maximumFractionDigits: n < 10 ? 1 : 0 });
  return `${v} ${units[i]}`;
}
