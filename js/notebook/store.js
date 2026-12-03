// Notebook model + persistence (Storage interface: IndexedDB via idb.js in the
// browser, else localStorage; keys prefixed caa.v1.), JSON export/import
// and the sample notebook. No DOM access: storage and timers are injected so the
// module runs unchanged in Node tests.
import { boardFromTemplate } from './templates.js';

export const PREFIX = 'caa.v1.';
export const FORMAT_VERSION = 1;
const K_INDEX = PREFIX + 'index';
const K_CURRENT = PREFIX + 'current';
const K_NB = id => `${PREFIX}nb.${id}`;

export const SYMBOL_SIZES = ['S', 'M', 'L', 'XL'];
export const DEFAULT_SETTINGS = Object.freeze({
  symbolSize: 'M',
  posColor: true,
  showFunctionWords: true,
  articleSymbols: true,
  logicalAnalysis: false,
  font: 'stampatello',
  speechRate: 0.9,
  voice: '',
});

/** Italian error raised by import/validation; `message` is shown to the user. */
export class NotebookError extends Error {
  constructor(message) { super(message); this.name = 'NotebookError'; }
}

// ---------------------------------------------------------------- helpers

let counter = 0;
/** Short unique id ([a-z0-9]). */
export function uid(prefix = '') {
  counter = (counter + 1) % 1296;
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7) + counter.toString(36);
}

/** Normalise a word for override keys: NFC, lowercase, straight apostrophes, single spaces. */
export function normalizeWord(word) {
  return String(word || '').normalize('NFC').toLocaleLowerCase('it')
    .replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim();
}

/** Override key of a token: `${normalizedWord}#${occurrenceIndex}`. */
export function tokenKey(word, occurrence = 0) {
  return `${normalizeWord(word)}#${occurrence}`;
}

/** File-name friendly slug ("Il mio quaderno!" → "il-mio-quaderno"). */
export function slugify(text) {
  const s = String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
  return s || 'quaderno';
}

export function exportFilename(nb) {
  return `quaderno-${slugify(nb && nb.title)}.caa.json`;
}

function clone(o) { return JSON.parse(JSON.stringify(o)); }

// ---------------------------------------------------------------- factories

export function createSentence(text = '') {
  return { id: uid('s'), text: String(text), overrides: {} };
}

export function createPage(title = 'Nuova pagina', sentences = ['']) {
  return { id: uid('p'), title: String(title), sentences: sentences.map(t => createSentence(t)) };
}

/** Page types: 'sentences' (default; pages without `type`), 'board' (Tabella), 'pain' (Scala del dolore). */
export const PAGE_TYPES = ['sentences', 'board', 'pain'];
export const BOARD_COLS = { min: 3, max: 6, default: 4 };
export const MAX_BOARD_ITEMS = 96;
export const MAX_PAIN_LOG = 5000;
export const LIMITS = Object.freeze({ prefix: 120, label: 60, say: 200, note: 200 });

/** Type of a page ('sentences' when the field is missing: notebooks made before page types). */
export function pageType(page) {
  return page && (page.type === 'board' || page.type === 'pain') ? page.type : 'sentences';
}

/** Board page ("Tabella"). `template` = a BOARD_TEMPLATES id; `byId` drops symbols that do not exist. */
export function createBoardPage(title = 'Tabella', { template = 'vuota', byId = null, board = null } = {}) {
  const b = board ? cleanBoard(board) : boardFromTemplate(template, { byId, makeId: () => uid('i') });
  return { id: uid('p'), title: String(title), type: 'board', sentences: [], board: b };
}

/** Pain scale page ("Scala del dolore") with an empty log. */
export function createPainPage(title = 'Il mio dolore') {
  return { id: uid('p'), title: String(title), type: 'pain', sentences: [], pain: { log: [] } };
}

export function createNotebook({ title = 'Nuovo quaderno', child = '', pages, settings, now = Date.now() } = {}) {
  return {
    version: FORMAT_VERSION,
    id: uid('n'),
    title: String(title),
    child: String(child),
    created: now,
    updated: now,
    pages: pages || [createPage('Pagina 1')],
    settings: { ...DEFAULT_SETTINGS, ...(settings || {}) },
  };
}

/** Sample pages: every grammar marker appears at least once (plural, past, future, negation). */
export const SAMPLE_PAGES = [
  ['Come mi sento', [
    'Oggi ho male alla pancia.',
    'Ho paura.',
    'Sono stanco.',
    'Ieri ho pianto.',
    'Non sono triste.',
    'Domani starò meglio.',
    'Voglio la mamma.',
  ]],
  ['In ospedale', [
    'I dottori mi aiutano.',
    "L'infermiera mi misura la febbre.",
    'Non voglio fare la puntura.',
    'Ieri ho fatto le analisi.',
    'Il letto è comodo.',
    'Domani torno a casa.',
  ]],
  ['Cosa voglio fare', [
    'Voglio giocare con i miei amici.',
    'Ieri ho giocato con la mia amica.',
    "Posso bere l'acqua?",
    'Voglio guardare i cartoni.',
    'Dopo mangerò la pizza.',
    'Non voglio dormire.',
  ]],
  ['Domande per il dottore', [
    'Quando torno a casa?',
    'Posso mangiare?',
    'Mi fa male la puntura?',
    'Dove sono i miei genitori?',
    'Domani posso giocare?',
    'Perché devo prendere le medicine?',
  ]],
];

export function sampleNotebook(now = Date.now()) {
  return createNotebook({
    title: "Il mio quaderno dell'ospedale",
    child: '',
    now,
    pages: [
      ...SAMPLE_PAGES.map(([title, lines]) => createPage(title, lines)),
      createBoardPage('Ho bisogno di…', { template: 'bisogno' }),
      createPainPage('Il mio dolore'),
    ],
  });
}

// ---------------------------------------------------------------- validation

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (v, max = 2000) => (typeof v === 'string' ? v.slice(0, max) : '');

function cleanOverride(o) {
  if (!isObj(o)) return null;
  const out = {};
  if (o.entryId === null || typeof o.entryId === 'string') out.entryId = o.entryId;
  if (o.number === 'sg' || o.number === 'pl') out.number = o.number;
  if (['past', 'pres', 'fut'].includes(o.tense)) out.tense = o.tense;
  if (typeof o.negated === 'boolean') out.negated = o.negated;
  return Object.keys(out).length ? out : null;
}

function cleanSettings(s) {
  const out = { ...DEFAULT_SETTINGS };
  if (!isObj(s)) return out;
  if (SYMBOL_SIZES.includes(s.symbolSize)) out.symbolSize = s.symbolSize;
  if (typeof s.posColor === 'boolean') out.posColor = s.posColor;
  if (typeof s.showFunctionWords === 'boolean') out.showFunctionWords = s.showFunctionWords;
  if (typeof s.articleSymbols === 'boolean') out.articleSymbols = s.articleSymbols;
  if (typeof s.logicalAnalysis === 'boolean') out.logicalAnalysis = s.logicalAnalysis;
  if (s.font === 'stampatello' || s.font === 'normale') out.font = s.font;
  const r = Number(s.speechRate);
  if (Number.isFinite(r) && r >= 0.3 && r <= 2) out.speechRate = r;
  if (typeof s.voice === 'string') out.voice = s.voice.slice(0, 200);
  return out;
}

// Ids end up in DOM attributes and storage keys: anything but [A-Za-z0-9_-]{1,64}
// (uid() output always matches) is regenerated, so a hostile file cannot break the UI.
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const safeId = v => (typeof v === 'string' && ID_RE.test(v) ? v : '');
// Symbol ids follow the registry rule ([a-z0-9_]+); anything else means "no symbol".
const ENTRY_ID_RE = /^[a-z0-9_]{1,64}$/;
const oneLine = (v, max) => str(v, max * 2).replace(/[\u0000-\u001f\u007f\s]+/g, ' ').trim().slice(0, max);

function clampInt(v, min, max, fallback) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
}

/** One board item: {id, entryId|null, label, say?}. Null when it has neither a symbol nor a label. */
function cleanBoardItem(it, ids) {
  if (!isObj(it)) return null;
  const entryId = typeof it.entryId === 'string' && ENTRY_ID_RE.test(it.entryId) ? it.entryId : null;
  const label = oneLine(it.label, LIMITS.label);
  if (!entryId && !label) return null;
  let id = safeId(it.id) || uid('i');
  if (ids.has(id)) id = uid('i');
  ids.add(id);
  const out = { id, entryId, label: label || entryId };
  const say = oneLine(it.say, LIMITS.say);
  if (say) out.say = say;
  return out;
}

/** Board of a "Tabella" page: {prefix, cols 3..6, items}. Throws on absurd item counts. */
export function cleanBoard(b, where = '') {
  const src = isObj(b) ? b : {};
  const list = Array.isArray(src.items) ? src.items : [];
  if (list.length > MAX_BOARD_ITEMS)
    throw new NotebookError(`La tabella${where} ha troppi simboli (massimo ${MAX_BOARD_ITEMS}).`);
  const ids = new Set();
  return {
    prefix: oneLine(src.prefix, LIMITS.prefix),
    cols: clampInt(src.cols, BOARD_COLS.min, BOARD_COLS.max, BOARD_COLS.default),
    items: list.map(it => cleanBoardItem(it, ids)).filter(Boolean),
  };
}

/** One pain log entry {t, value 0..10, note?}; null when the time is not a valid date. */
function cleanPainEntry(e) {
  if (!isObj(e)) return null;
  const t = Number(e.t);
  // valid Date range, and not before 2000 (a typo, or seconds instead of milliseconds)
  if (typeof e.t !== 'number' || !Number.isFinite(t) || t < 946684800000 || t > 8.64e15) return null;
  if (typeof e.value !== 'number' || !Number.isFinite(e.value)) return null;
  const out = { t: Math.round(t), value: clampInt(e.value, 0, 10, 0) };
  const note = oneLine(e.note, LIMITS.note);
  if (note) out.note = note;
  return out;
}

/** Pain log, oldest first, at most MAX_PAIN_LOG entries (the most recent are kept). */
export function cleanPainLog(log) {
  const list = (Array.isArray(log) ? log : []).map(cleanPainEntry).filter(Boolean);
  list.sort((a, b) => a.t - b.t);
  return list.length > MAX_PAIN_LOG ? list.slice(list.length - MAX_PAIN_LOG) : list;
}

/**
 * Validate and normalise an unknown object into a Notebook.
 * Throws NotebookError with a friendly Italian message.
 */
export function validateNotebook(data) {
  if (!isObj(data)) throw new NotebookError('Il file non contiene un quaderno valido.');
  if (data.version !== undefined && data.version > FORMAT_VERSION)
    throw new NotebookError('Questo quaderno è stato creato con una versione più recente dell’app. Aggiorna la pagina e riprova.');
  if (!Array.isArray(data.pages)) {
    if (data.title === undefined) throw new NotebookError('Questo file non è un quaderno CAA.');
    throw new NotebookError('Il quaderno non ha pagine: il file sembra danneggiato.');
  }
  if (data.pages.length > 500) throw new NotebookError('Il quaderno ha troppe pagine (massimo 500).');
  const pageIds = new Set();
  const pages = data.pages.map((p, i) => {
    if (!isObj(p)) throw new NotebookError(`La pagina ${i + 1} non è valida.`);
    let id = safeId(p.id) || uid('p');
    if (pageIds.has(id)) id = uid('p');
    pageIds.add(id);
    const title = str(p.title, 200) || `Pagina ${i + 1}`;
    // Unknown types (a future version) open as a sentence page rather than failing.
    if (p.type === 'board') return { id, title, type: 'board', sentences: [], board: cleanBoard(p.board, ` della pagina ${i + 1}`) };
    if (p.type === 'pain') return { id, title, type: 'pain', sentences: [], pain: { log: cleanPainLog(isObj(p.pain) ? p.pain.log : null) } };
    const list = Array.isArray(p.sentences) ? p.sentences : [];
    if (list.length > 1000) throw new NotebookError(`La pagina ${i + 1} ha troppe frasi.`);
    const sids = new Set();
    const sentences = list.map((s, j) => {
      if (typeof s === 'string') return createSentence(s);
      if (!isObj(s)) throw new NotebookError(`La frase ${j + 1} della pagina ${i + 1} non è valida.`);
      let sid = safeId(s.id) || uid('s');
      if (sids.has(sid)) sid = uid('s');
      sids.add(sid);
      const overrides = {};
      if (isObj(s.overrides)) {
        for (const [k, v] of Object.entries(s.overrides)) {
          const o = cleanOverride(v);
          if (o && typeof k === 'string' && k.length < 200) overrides[k] = o;
        }
      }
      return { id: sid, text: str(s.text), overrides };
    });
    return { id, title, sentences };
  });
  if (!pages.length) pages.push(createPage('Pagina 1'));
  const now = Date.now();
  return {
    version: FORMAT_VERSION,
    id: safeId(data.id) || uid('n'),
    title: str(data.title, 200) || 'Quaderno senza titolo',
    child: str(data.child, 200),
    created: Number.isFinite(data.created) ? data.created : now,
    updated: Number.isFinite(data.updated) ? data.updated : now,
    pages,
    settings: cleanSettings(data.settings),
  };
}

/** Parse the text of an exported file. Throws NotebookError (Italian). */
export function parseImport(text) {
  if (typeof text !== 'string' || !text.trim()) throw new NotebookError('Il file è vuoto.');
  if (text.length > 20 * 1024 * 1024) throw new NotebookError('Il file è troppo grande.');
  let data;
  try { data = JSON.parse(text); } catch {
    throw new NotebookError('Il file non è un quaderno CAA (formato non riconosciuto).');
  }
  if (isObj(data) && data.format === 'quaderno-caa' && isObj(data.notebook)) data = data.notebook;
  return validateNotebook(data);
}

/** Serialise a notebook for download. */
export function exportJSON(nb) {
  return JSON.stringify({ format: 'quaderno-caa', exported: new Date().toISOString(), notebook: nb }, null, 2);
}

// ---------------------------------------------------------------- storage

/** In-memory Storage used when localStorage is unavailable (private mode, tests). */
export function memoryStorage() {
  const m = new Map();
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: k => { m.delete(k); },
    key: i => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
}

function safeStorage(storage) {
  try {
    if (!storage) return { s: memoryStorage(), persistent: false };
    const probe = PREFIX + 'probe';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return { s: storage, persistent: true };
  } catch {
    return { s: memoryStorage(), persistent: false };
  }
}

function isQuotaError(e) {
  return !!e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014);
}

function defaultStorage() {
  try { return globalThis.localStorage; } catch { return null; }
}

/**
 * Store: owns the list of notebooks and the current notebook; every mutation
 * marks it dirty and schedules a debounced autosave.
 */
export class Store {
  constructor({ storage = defaultStorage(), debounceMs = 400, now = () => Date.now(),
    setTimer = (fn, ms) => setTimeout(fn, ms), clearTimer = t => clearTimeout(t) } = {}) {
    const { s, persistent } = safeStorage(storage);
    this.storage = s;
    this.persistent = persistent;
    /** 'indexeddb' | 'localstorage' | 'memory' */
    this.backend = !persistent ? 'memory' : (s.kind || 'localstorage');
    this.debounceMs = debounceMs;
    this.now = now;
    this.setTimer = setTimer;
    this.clearTimer = clearTimer;
    this.timer = null;
    this.dirty = false;
    this.current = null;
    this.listeners = new Set();
    this.saveFailed = false;
  }

  // ---- events: 'change' (any mutation), 'saved', 'error' (Italian message)
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(type, detail) { for (const fn of this.listeners) { try { fn(type, detail); } catch (e) { console.error(e); } } }

  // ---- raw persistence
  readJSON(key) {
    try { const t = this.storage.getItem(key); return t ? JSON.parse(t) : null; } catch { return null; }
  }
  writeJSON(key, value) {
    try {
      this.storage.setItem(key, JSON.stringify(value));
      // Async backends (IndexedDB) report success later through storageOk().
      if (!this.storage.kind) this.storageOk();
      return true;
    } catch (e) {
      this.storageError(e);
      return false;
    }
  }

  /** A write failed (synchronously here, or later from IndexedDB). Reported once per failure streak. */
  storageError(e) {
    if (this.saveFailed) return;
    this.saveFailed = true;
    this.emit('error', isQuotaError(e)
      ? 'Non riesco a salvare: la memoria del dispositivo è piena. Esporta il quaderno ed eliminane uno vecchio.'
      : 'Non riesco a salvare il quaderno su questo dispositivo. Esportalo per non perdere il lavoro.');
  }

  /** An asynchronous write committed: clear a previous failure. */
  storageOk() {
    if (this.saveFailed) { this.saveFailed = false; this.emit('saved', { recovered: true }); }
  }

  /** List of notebooks: [{id, title, child, updated}] newest first. */
  list() {
    const idx = this.readJSON(K_INDEX);
    return (Array.isArray(idx) ? idx : []).filter(x => isObj(x) && typeof x.id === 'string')
      .sort((a, b) => (b.updated || 0) - (a.updated || 0));
  }

  writeIndexEntry(nb) {
    const list = this.list().filter(x => x.id !== nb.id);
    list.push({ id: nb.id, title: nb.title, child: nb.child, updated: nb.updated });
    this.writeJSON(K_INDEX, list);
  }

  load(id) {
    const raw = this.readJSON(K_NB(id));
    if (!raw) return null;
    try { return validateNotebook(raw); } catch { return null; }
  }

  /** Open the last notebook, or create the sample one on first visit. */
  init() {
    const lastId = this.readJSON(K_CURRENT);
    let nb = lastId ? this.load(lastId) : null;
    if (!nb) for (const item of this.list()) { nb = this.load(item.id); if (nb) break; }
    if (!nb) { nb = sampleNotebook(this.now()); this.persist(nb); }
    this.setCurrent(nb);
    return nb;
  }

  setCurrent(nb) {
    this.flush();
    this.current = nb;
    this.writeJSON(K_CURRENT, nb.id);
    this.emit('change', { type: 'open' });
  }

  persist(nb) {
    const ok = this.writeJSON(K_NB(nb.id), nb);
    if (ok) this.writeIndexEntry(nb);
    return ok;
  }

  /** Mark the current notebook changed and schedule an autosave. */
  touch(type = 'edit') {
    if (!this.current) return;
    this.current.updated = this.now();
    this.dirty = true;
    if (this.timer) this.clearTimer(this.timer);
    this.timer = this.setTimer(() => { this.timer = null; this.save(); }, this.debounceMs);
    this.emit('change', { type });
  }

  save() {
    if (!this.current) return false;
    const ok = this.persist(this.current);
    if (ok) { this.dirty = false; this.emit('saved', { id: this.current.id }); }
    return ok;
  }

  flush() {
    if (this.timer) { this.clearTimer(this.timer); this.timer = null; }
    if (this.dirty) this.save();
  }

  // ---- notebook level
  open(id) {
    const nb = this.load(id);
    if (!nb) throw new NotebookError('Non trovo questo quaderno.');
    this.setCurrent(nb);
    return nb;
  }

  create({ title = 'Nuovo quaderno', child = '' } = {}) {
    const settings = this.current ? { ...this.current.settings } : undefined;
    const nb = createNotebook({ title, child, settings, now: this.now() });
    this.persist(nb);
    this.setCurrent(nb);
    return nb;
  }

  duplicate(id = this.current && this.current.id) {
    this.flush();
    const src = id === (this.current && this.current.id) ? this.current : this.load(id);
    if (!src) throw new NotebookError('Non trovo questo quaderno.');
    const copy = clone(src);
    copy.id = uid('n');
    copy.title = `${src.title} (copia)`;
    copy.created = copy.updated = this.now();
    for (const p of copy.pages) {
      p.id = uid('p');
      for (const s of p.sentences) s.id = uid('s');
      if (p.board) for (const it of p.board.items) it.id = uid('i');
    }
    this.persist(copy);
    this.setCurrent(copy);
    return copy;
  }

  /** Delete a notebook; if it was the current one, open another (or a new empty one). */
  remove(id = this.current && this.current.id) {
    const wasCurrent = this.current && this.current.id === id;
    if (wasCurrent) { if (this.timer) this.clearTimer(this.timer); this.timer = null; this.dirty = false; }
    try { this.storage.removeItem(K_NB(id)); } catch { /* ignore */ }
    this.writeJSON(K_INDEX, this.list().filter(x => x.id !== id));
    if (wasCurrent) {
      const next = this.list().map(x => this.load(x.id)).find(Boolean);
      if (next) this.setCurrent(next);
      else this.create({ title: 'Nuovo quaderno' });
    }
    return this.current;
  }

  /** Import file text as a new notebook (never overwrites: new id on collision). */
  importText(text) {
    const nb = parseImport(text);
    if (this.list().some(x => x.id === nb.id)) nb.id = uid('n');
    nb.updated = this.now();
    this.persist(nb);
    this.setCurrent(nb);
    return nb;
  }

  exportCurrent() {
    this.flush();
    return { filename: exportFilename(this.current), text: exportJSON(this.current) };
  }

  setTitle(title) { this.current.title = String(title).slice(0, 200); this.touch('title'); }
  setChild(child) { this.current.child = String(child).slice(0, 200); this.touch('title'); }
  updateSettings(patch) {
    this.current.settings = cleanSettings({ ...this.current.settings, ...patch });
    this.touch('settings');
    return this.current.settings;
  }

  // ---- pages
  page(pageId) { return this.current.pages.find(p => p.id === pageId) || null; }
  pageIndex(pageId) { return this.current.pages.findIndex(p => p.id === pageId); }

  /** opts: { type: 'sentences'|'board'|'pain', template (board), byId (board: skip missing symbols) } */
  addPage(title = `Pagina ${this.current.pages.length + 1}`, index = this.current.pages.length, opts = {}) {
    const p = opts.type === 'board' ? createBoardPage(title, opts)
      : opts.type === 'pain' ? createPainPage(title) : createPage(title);
    this.current.pages.splice(Math.max(0, Math.min(index, this.current.pages.length)), 0, p);
    this.touch('pages');
    return p;
  }

  renamePage(pageId, title) {
    const p = this.page(pageId);
    if (p) { p.title = String(title).slice(0, 200) || p.title; this.touch('pages'); }
    return p;
  }

  /** Move a page by delta (-1 up, +1 down); returns the new index. */
  movePage(pageId, delta) {
    const pages = this.current.pages, i = this.pageIndex(pageId), j = i + delta;
    if (i < 0 || j < 0 || j >= pages.length) return i;
    [pages[i], pages[j]] = [pages[j], pages[i]];
    this.touch('pages');
    return j;
  }

  /** Delete a page; the notebook always keeps at least one page. Returns the removed page. */
  deletePage(pageId) {
    const i = this.pageIndex(pageId);
    if (i < 0) return null;
    const [removed] = this.current.pages.splice(i, 1);
    if (!this.current.pages.length) this.current.pages.push(createPage('Pagina 1'));
    this.touch('pages');
    return removed;
  }

  // ---- board pages ("Tabella")
  board(pageId) {
    const p = this.page(pageId);
    return p && pageType(p) === 'board' ? p.board : null;
  }
  boardItem(pageId, itemId) {
    const b = this.board(pageId);
    return b ? b.items.find(it => it.id === itemId) || null : null;
  }

  /** Change prefix and/or number of columns. */
  updateBoard(pageId, patch = {}) {
    const b = this.board(pageId);
    if (!b) return null;
    if ('prefix' in patch) b.prefix = oneLine(patch.prefix, LIMITS.prefix);
    if ('cols' in patch) b.cols = clampInt(patch.cols, BOARD_COLS.min, BOARD_COLS.max, b.cols);
    this.touch('board');
    return b;
  }

  /** Add {entryId, label, say?}; null when the board is full or the item is empty. */
  addBoardItem(pageId, item, index = null) {
    const b = this.board(pageId);
    if (!b || b.items.length >= MAX_BOARD_ITEMS) return null;
    const it = cleanBoardItem({ ...item, id: uid('i') }, new Set(b.items.map(x => x.id)));
    if (!it) return null;
    const i = index == null ? b.items.length : Math.max(0, Math.min(index, b.items.length));
    b.items.splice(i, 0, it);
    this.touch('board');
    return it;
  }

  /** Edit label and/or spoken phrase (empty `say` = automatic phrase). */
  updateBoardItem(pageId, itemId, patch = {}) {
    const it = this.boardItem(pageId, itemId);
    if (!it) return null;
    if ('label' in patch) it.label = oneLine(patch.label, LIMITS.label) || it.label;
    if ('say' in patch) {
      const say = oneLine(patch.say, LIMITS.say);
      if (say) it.say = say; else delete it.say;
    }
    this.touch('board');
    return it;
  }

  /** Move an item by delta (-1 left, +1 right); returns its new index. */
  moveBoardItem(pageId, itemId, delta) {
    const b = this.board(pageId);
    if (!b) return -1;
    const i = b.items.findIndex(it => it.id === itemId), j = i + delta;
    if (i < 0 || j < 0 || j >= b.items.length) return i;
    [b.items[i], b.items[j]] = [b.items[j], b.items[i]];
    this.touch('board');
    return j;
  }

  /** Remove an item; returns {item, index} for undo. */
  removeBoardItem(pageId, itemId) {
    const b = this.board(pageId);
    const i = b ? b.items.findIndex(it => it.id === itemId) : -1;
    if (i < 0) return null;
    const [item] = b.items.splice(i, 1);
    this.touch('board');
    return { item, index: i };
  }

  restoreBoardItem(pageId, index, item) {
    const b = this.board(pageId);
    if (!b || b.items.length >= MAX_BOARD_ITEMS || b.items.some(x => x.id === item.id)) return null;
    b.items.splice(Math.max(0, Math.min(index, b.items.length)), 0, item);
    this.touch('board');
    return item;
  }

  // ---- pain pages ("Scala del dolore")
  painLog(pageId) {
    const p = this.page(pageId);
    return p && pageType(p) === 'pain' ? p.pain.log : null;
  }

  /** Log a value 0..10 (with an optional note) at time t (default now). Returns the entry. */
  addPainEntry(pageId, { value, note = '', t = this.now() } = {}) {
    const log = this.painLog(pageId);
    const e = log && cleanPainEntry({ t, value: Number(value), note });
    if (!e) return null;
    let i = log.length;
    while (i > 0 && log[i - 1].t > e.t) i--;
    log.splice(i, 0, e);
    if (log.length > MAX_PAIN_LOG) log.splice(0, log.length - MAX_PAIN_LOG);
    this.touch('pain');
    return e;
  }

  /** Remove a log entry (the object itself); returns it, or null. */
  removePainEntry(pageId, entry) {
    const log = this.painLog(pageId);
    const i = log ? log.indexOf(entry) : -1;
    if (i < 0) return null;
    log.splice(i, 1);
    this.touch('pain');
    return entry;
  }

  /** Put back a removed entry (undo), keeping the log sorted by time. */
  restorePainEntry(pageId, entry) {
    const log = this.painLog(pageId);
    if (!log || log.includes(entry)) return null;
    let i = log.length;
    while (i > 0 && log[i - 1].t > entry.t) i--;
    log.splice(i, 0, entry);
    this.touch('pain');
    return entry;
  }

  // ---- sentences
  sentence(pageId, sid) {
    const p = this.page(pageId);
    return p ? p.sentences.find(s => s.id === sid) || null : null;
  }
  sentenceIndex(pageId, sid) {
    const p = this.page(pageId);
    return p ? p.sentences.findIndex(s => s.id === sid) : -1;
  }

  addSentence(pageId, index, text = '') {
    const p = this.page(pageId);
    if (!p) return null;
    const s = createSentence(text);
    const i = index == null ? p.sentences.length : Math.max(0, Math.min(index, p.sentences.length));
    p.sentences.splice(i, 0, s);
    this.touch('sentences');
    return s;
  }

  /** Re-insert a previously removed sentence object (undo). */
  restoreSentence(pageId, index, sentence) {
    const p = this.page(pageId);
    if (!p) return null;
    p.sentences.splice(Math.max(0, Math.min(index, p.sentences.length)), 0, sentence);
    this.touch('sentences');
    return sentence;
  }

  setSentenceText(pageId, sid, text) {
    const s = this.sentence(pageId, sid);
    if (s && s.text !== text) { s.text = String(text); this.touch('text'); }
    return s;
  }

  /** Set (merge) or clear (override = null) an override for a token key. */
  setOverride(pageId, sid, key, override) {
    const s = this.sentence(pageId, sid);
    if (!s) return null;
    const o = override == null ? null : cleanOverride(override);
    if (o) s.overrides[key] = o; else delete s.overrides[key];
    this.touch('override');
    return s;
  }

  /** Replace text and the whole overrides map in one step (grammar rewrites). */
  replaceSentence(pageId, sid, text, overrides) {
    const s = this.sentence(pageId, sid);
    if (!s) return null;
    s.text = String(text);
    s.overrides = {};
    for (const [k, v] of Object.entries(overrides || {})) { const o = cleanOverride(v); if (o) s.overrides[k] = o; }
    this.touch('override');
    return s;
  }

  moveSentence(pageId, sid, delta) {
    const p = this.page(pageId), i = this.sentenceIndex(pageId, sid), j = i + delta;
    if (!p || i < 0 || j < 0 || j >= p.sentences.length) return i;
    [p.sentences[i], p.sentences[j]] = [p.sentences[j], p.sentences[i]];
    this.touch('sentences');
    return j;
  }

  /** Remove a sentence; returns {sentence, index} for undo. */
  deleteSentence(pageId, sid) {
    const p = this.page(pageId), i = this.sentenceIndex(pageId, sid);
    if (!p || i < 0) return null;
    const [sentence] = p.sentences.splice(i, 1);
    this.touch('sentences');
    return { sentence, index: i };
  }
}
