import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  Store, memoryStorage, sampleNotebook, parseImport, exportJSON, exportFilename, validateNotebook,
  tokenKey, normalizeWord, slugify, NotebookError, DEFAULT_SETTINGS, PREFIX,
} from '../js/notebook/store.js';

/** Manual timers so autosave can be tested deterministically. */
function fakeTimers() {
  const q = new Map();
  let id = 0;
  return {
    setTimer: (fn, ms) => { q.set(++id, { fn, ms }); return id; },
    clearTimer: t => q.delete(t),
    run() { const all = [...q.values()]; q.clear(); all.forEach(x => x.fn()); },
    get size() { return q.size; },
  };
}
const make = (storage = memoryStorage(), timers = fakeTimers()) => ({ store: new Store({ storage, ...timers }), storage, timers });

test('first visit creates the sample notebook with the hospital pages', () => {
  const { store, storage } = make();
  const nb = store.init();
  assert.equal(nb.title, "Il mio quaderno dell'ospedale");
  assert.deepEqual(nb.pages.map(p => p.title), ['Come mi sento', 'In ospedale', 'Cosa voglio fare', 'Domande per il dottore', 'Ho bisogno di…', 'Il mio dolore']);
  assert.deepEqual(nb.pages.map(p => p.type || 'sentences'), ['sentences', 'sentences', 'sentences', 'sentences', 'board', 'pain']);
  for (const p of nb.pages.slice(0, 4)) assert.ok(p.sentences.length >= 6, p.title);
  assert.equal(nb.pages[4].board.prefix, 'Ho bisogno di');
  assert.equal(nb.pages[4].board.items.length, 12);
  assert.deepEqual(nb.pages[5].pain, { log: [] });
  const all = nb.pages.flatMap(p => p.sentences.map(s => s.text));
  for (const s of ['Oggi ho male alla pancia.', 'Non voglio fare la puntura.', 'Domani torno a casa.', 'I dottori mi aiutano.',
    'Ieri ho giocato con la mia amica.', "Posso bere l'acqua?", 'Ho paura.', 'Voglio la mamma.']) assert.ok(all.includes(s), s);
  assert.deepEqual(nb.settings, { ...DEFAULT_SETTINGS });
  assert.ok(storage.getItem(`${PREFIX}nb.${nb.id}`));
  assert.equal(JSON.parse(storage.getItem(`${PREFIX}current`)), nb.id);
  assert.equal(store.list().length, 1);
});

test('second visit reopens the same notebook (no new sample)', () => {
  const storage = memoryStorage();
  const a = make(storage).store;
  const nb = a.init();
  a.setTitle('Quaderno di Luca');
  a.flush();
  const b = make(storage).store;
  const again = b.init();
  assert.equal(again.id, nb.id);
  assert.equal(again.title, 'Quaderno di Luca');
  assert.equal(b.list().length, 1);
});

test('autosave is debounced and flush() writes immediately', () => {
  const { store, storage, timers } = make();
  const nb = store.init();
  const events = [];
  store.on(t => events.push(t));
  const p = nb.pages[0];
  store.setSentenceText(p.id, p.sentences[0].id, 'Ciao');
  store.setSentenceText(p.id, p.sentences[0].id, 'Ciao mamma');
  assert.equal(timers.size, 1, 'one pending save');
  assert.notEqual(JSON.parse(storage.getItem(`${PREFIX}nb.${nb.id}`)).pages[0].sentences[0].text, 'Ciao mamma');
  timers.run();
  assert.equal(JSON.parse(storage.getItem(`${PREFIX}nb.${nb.id}`)).pages[0].sentences[0].text, 'Ciao mamma');
  assert.ok(events.includes('saved'));
  store.setChild('Giulia');
  store.flush();
  assert.equal(JSON.parse(storage.getItem(`${PREFIX}nb.${nb.id}`)).child, 'Giulia');
});

test('pages: add, rename, move, delete (always at least one page)', () => {
  const { store } = make();
  const nb = store.init();
  const p = store.addPage('Nuova', 0);
  assert.equal(nb.pages[0].id, p.id);
  store.renamePage(p.id, 'I miei giochi');
  assert.equal(nb.pages[0].title, 'I miei giochi');
  assert.equal(store.movePage(p.id, 1), 1);
  assert.equal(nb.pages[1].id, p.id);
  assert.equal(store.movePage(nb.pages[0].id, -1), 0, 'cannot move above the first');
  for (const page of [...nb.pages]) store.deletePage(page.id);
  assert.equal(nb.pages.length, 1);
  assert.equal(nb.pages[0].sentences.length, 1);
});

test('sentences: add, move, delete/restore, overrides', () => {
  const { store } = make();
  const nb = store.init();
  const p = nb.pages[0];
  const n = p.sentences.length;
  const s = store.addSentence(p.id, 1, 'Ho sete.');
  assert.equal(p.sentences[1].id, s.id);
  assert.equal(store.moveSentence(p.id, s.id, -1), 0);
  const removed = store.deleteSentence(p.id, s.id);
  assert.equal(removed.index, 0);
  assert.equal(p.sentences.length, n);
  store.restoreSentence(p.id, removed.index, removed.sentence);
  assert.equal(p.sentences[0].id, s.id);

  store.setOverride(p.id, s.id, tokenKey('sete'), { number: 'pl', bogus: 1 });
  assert.deepEqual(s.overrides['sete#0'], { number: 'pl' });
  store.setOverride(p.id, s.id, 'sete#0', { entryId: null });
  assert.deepEqual(s.overrides['sete#0'], { entryId: null });
  store.setOverride(p.id, s.id, 'sete#0', null);
  assert.deepEqual(s.overrides, {});
  store.replaceSentence(p.id, s.id, 'Ho fame.', { 'fame#0': { negated: true }, 'x#0': { nonsense: true } });
  assert.equal(s.text, 'Ho fame.');
  assert.deepEqual(s.overrides, { 'fame#0': { negated: true } });
});

test('settings are validated; unknown keys (e.g. options of older versions) are dropped', () => {
  const { store } = make();
  store.init();
  const s = store.updateSettings({ symbolSize: 'XL', font: 'gotico', posColor: false, oldOption: 9 });
  assert.equal(s.symbolSize, 'XL');
  assert.equal(s.font, DEFAULT_SETTINGS.font);
  assert.equal(s.posColor, false);
  assert.deepEqual(Object.keys(s).sort(), Object.keys(DEFAULT_SETTINGS).sort());
  // a notebook saved by an older version, with settings this version no longer has, still loads
  const data = JSON.parse(store.exportCurrent().text);
  data.notebook.settings = { ...data.notebook.settings, symbolSize: 'L', oldOption: 1.2, oldName: 'x' };
  const nb = store.importText(JSON.stringify(data));
  assert.deepEqual(nb.settings, { ...DEFAULT_SETTINGS, symbolSize: 'L', posColor: false });
});

test('multiple notebooks: create, duplicate, open, remove', () => {
  const { store } = make();
  const first = store.init();
  const second = store.create({ title: 'Secondo', child: 'Marco' });
  assert.equal(store.current.id, second.id);
  assert.equal(store.list().length, 2);
  const copy = store.duplicate();
  assert.equal(copy.title, 'Secondo (copia)');
  assert.notEqual(copy.id, second.id);
  assert.notEqual(copy.pages[0].id, second.pages[0].id);
  store.open(first.id);
  assert.equal(store.current.id, first.id);
  store.remove(first.id);
  assert.equal(store.list().length, 2);
  assert.notEqual(store.current.id, first.id);
  store.remove(); store.remove();
  assert.equal(store.list().length, 1, 'removing the last one creates a fresh notebook');
  assert.equal(store.current.title, 'Nuovo quaderno');
  assert.throws(() => store.open('nope'), NotebookError);
});

test('export / import round-trip; import never overwrites', () => {
  const { store } = make();
  const nb = store.init();
  const { filename, text } = store.exportCurrent();
  assert.equal(filename, 'quaderno-il-mio-quaderno-dell-ospedale.caa.json');
  const imported = store.importText(text);
  assert.notEqual(imported.id, nb.id, 'id collision → new id');
  assert.equal(imported.title, nb.title);
  assert.equal(imported.pages.length, nb.pages.length);
  assert.equal(store.list().length, 2);
  // bare notebook JSON (without the wrapper) is accepted too
  assert.equal(parseImport(JSON.stringify(nb)).title, nb.title);
});

test('import validation gives friendly Italian errors', () => {
  const msg = t => { try { parseImport(t); return null; } catch (e) { assert.ok(e instanceof NotebookError); return e.message; } };
  assert.match(msg(''), /vuoto/);
  assert.match(msg('{not json'), /non è un quaderno/);
  assert.match(msg('[]'), /non contiene un quaderno/);
  assert.match(msg('{"title":"x"}'), /non ha pagine/);
  assert.match(msg('{"hello":1}'), /non è un quaderno CAA/);
  assert.match(msg('{"version":99,"pages":[]}'), /versione più recente/);
  assert.match(msg('{"pages":[42]}'), /pagina 1 non è valida/);
  const nb = parseImport(JSON.stringify({ pages: [{ title: 'A', sentences: ['Ciao', { text: 'Ho fame', overrides: { 'fame#0': { number: 'pl', evil: '<script>' } } }] }] }));
  assert.equal(nb.pages[0].sentences[0].text, 'Ciao');
  assert.deepEqual(nb.pages[0].sentences[1].overrides, { 'fame#0': { number: 'pl' } });
  assert.equal(nb.title, 'Quaderno senza titolo');
});

test('validateNotebook fixes duplicate ids and empty notebooks', () => {
  const nb = validateNotebook({ pages: [{ id: 'a', sentences: [{ id: 's', text: '1' }, { id: 's', text: '2' }] }, { id: 'a' }] });
  assert.notEqual(nb.pages[0].id, nb.pages[1].id);
  assert.notEqual(nb.pages[0].sentences[0].id, nb.pages[0].sentences[1].id);
  assert.equal(validateNotebook({ pages: [] }).pages.length, 1);
});

test('validateNotebook regenerates ids that are not [A-Za-z0-9_-]{1,64}', () => {
  const nb = validateNotebook({ id: 'n"1', pages: [{ id: 'p\n1', sentences: [{ id: 'x\ny', text: 'a' }, { id: 'ok_id-2', text: 'b' }, { id: 'a\u0000', text: 'c' }] }] });
  const ok = /^[A-Za-z0-9_-]{1,64}$/;
  assert.match(nb.id, ok);
  assert.match(nb.pages[0].id, ok);
  for (const s of nb.pages[0].sentences) assert.match(s.id, ok);
  assert.equal(nb.pages[0].sentences[1].id, 'ok_id-2', 'valid ids are kept');
});

test('storage failures: quota errors are reported, missing storage falls back to memory', () => {
  const broken = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); }, removeItem() {} };
  const s1 = new Store({ storage: broken });
  assert.equal(s1.persistent, false, 'probe fails → memory storage');
  s1.init();
  assert.ok(s1.current);

  const storage = memoryStorage();
  const store = new Store({ storage, debounceMs: 0 });
  store.init();
  const errors = [];
  store.on((t, d) => { if (t === 'error') errors.push(d); });
  const realSet = storage.setItem;
  storage.setItem = () => { const e = new Error('quota'); e.name = 'QuotaExceededError'; throw e; };
  store.setTitle('x');
  store.flush();
  assert.equal(errors.length, 1);
  assert.match(errors[0], /memoria/);
  assert.match(errors[0], / ed eliminane/);
  for (let i = 0; i < 5; i++) { store.setTitle(`x${i}`); store.flush(); }
  assert.equal(errors.length, 1, 'one error per failure, not one per autosave');
  const saved = [];
  store.on((t, d) => { if (t === 'saved') saved.push(d); });
  storage.setItem = realSet;
  store.setTitle('ok');
  store.flush();
  assert.ok(saved.some(d => d && d.recovered), 'recovery is reported');
  storage.setItem = () => { throw new Error('SecurityError'); };
  store.setTitle('y');
  store.flush();
  assert.equal(errors.length, 2);
  assert.doesNotMatch(errors[1], /memoria/, 'only a quota error means "memory full"');
});

test('helpers: tokenKey, normalizeWord, slugify, exportFilename', () => {
  assert.equal(normalizeWord('  L’Acqua '), "l'acqua");
  assert.equal(tokenKey('Sedia  a rotelle', 2), 'sedia a rotelle#2');
  assert.equal(slugify('Perché è così?'), 'perche-e-cosi');
  assert.equal(slugify('!!!'), 'quaderno');
  assert.equal(exportFilename({ title: 'Il quaderno di Sofia' }), 'quaderno-il-quaderno-di-sofia.caa.json');
  const sample = sampleNotebook(0);
  assert.equal(JSON.parse(exportJSON(sample)).format, 'quaderno-caa');
});
