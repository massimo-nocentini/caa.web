// Page types (Tabella, Scala del dolore): model, strict validation of imported data,
// store mutations, templates against the real registry, and the board phrase grammar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  Store, memoryStorage, validateNotebook, parseImport, exportJSON, pageType, NotebookError,
  MAX_BOARD_ITEMS, MAX_PAIN_LOG, createBoardPage, createPainPage,
} from '../js/notebook/store.js';
import { BOARD_TEMPLATES, boardFromTemplate } from '../js/notebook/templates.js';
import { boardPhrase, definiteArticle } from '../js/notebook/board.js';
import { painPhrase, painChart, formatWhen } from '../js/notebook/pain-page.js';
import { ALL, BY_ID } from '../js/symbols/registry.js';
import { buildLexicon } from '../js/grammar/it.js';

const OK_ID = /^[A-Za-z0-9_-]{1,64}$/;
const T = Date.UTC(2026, 11, 3, 10, 0, 0); // a fixed "now"
const make = () => {
  const store = new Store({ storage: memoryStorage(), setTimer: () => 0, clearTimer: () => {}, now: () => T });
  store.init();
  return store;
};

// ------------------------------------------------------------------ model & validation

test('old notebooks (pages without type) stay valid sentence pages', () => {
  const nb = validateNotebook({ title: 'Vecchio', pages: [{ id: 'a', title: 'Uno', sentences: ['Ciao'] }] });
  assert.equal(nb.pages[0].type, undefined, 'no type field is added');
  assert.equal(pageType(nb.pages[0]), 'sentences');
  assert.equal(nb.pages[0].sentences[0].text, 'Ciao');
  assert.equal(nb.version, 1, 'format version unchanged');
  // explicit 'sentences' and unknown future types open as sentence pages
  const nb2 = validateNotebook({ pages: [{ type: 'sentences', sentences: ['a'] }, { type: 'hologram', sentences: ['b'], hologram: { x: 1 } }] });
  assert.deepEqual(nb2.pages.map(pageType), ['sentences', 'sentences']);
  assert.equal(nb2.pages[1].hologram, undefined);
  assert.equal(nb2.pages[1].sentences[0].text, 'b');
});

test('board pages: valid data round-trips through export/import', () => {
  const store = make();
  const nb = store.current;
  const board = nb.pages.find(p => p.type === 'board');
  store.addPainEntry(nb.pages.find(p => p.type === 'pain').id, { value: 6, note: 'dopo pranzo' });
  const again = parseImport(exportJSON(nb));
  const b2 = again.pages.find(p => p.type === 'board');
  assert.deepEqual(b2.board, board.board);
  assert.deepEqual(b2.sentences, []);
  assert.deepEqual(again.pages.find(p => p.type === 'pain').pain.log, [{ t: T, value: 6, note: 'dopo pranzo' }]);
});

test('board validation: hostile items, ids, lengths, columns, unknown fields', () => {
  const long = 'x'.repeat(500);
  const nb = validateNotebook({
    pages: [{
      type: 'board', title: 'T', evil: '<script>', sentences: ['ignored'],
      board: {
        prefix: `Ho bisogno di\n${long}`, cols: 99, onload: 'alert(1)',
        items: [
          { id: 'a"1', entryId: 'acqua', label: 'acqua', style: 'x' },
          { id: 'dup', entryId: 'ACQUA<script>', label: 'pericolo' },
          { id: 'dup', entryId: null, label: `  ${long}  ` },
          { id: 'ok-2', entryId: 'mamma', label: '', say: `Voglio\u0000 la mamma${long}` },
          { entryId: 42, label: '' },               // neither symbol nor label → dropped
          'stringa', null, [1, 2],                  // not objects → dropped
          { entryId: 'testa', label: { toString: () => 'x' } },
        ],
      },
    }],
  });
  const p = nb.pages[0];
  assert.equal(p.type, 'board');
  assert.equal(p.evil, undefined);
  assert.deepEqual(p.sentences, [], 'a board page has no sentences');
  assert.deepEqual(Object.keys(p.board).sort(), ['cols', 'items', 'prefix']);
  assert.equal(p.board.cols, 6, 'columns clamped to 3..6');
  assert.ok(p.board.prefix.length <= 120 && !/\n/.test(p.board.prefix), 'one line, at most 120 chars');
  const items = p.board.items;
  assert.equal(items.length, 5);
  for (const it of items) {
    assert.match(it.id, OK_ID);
    assert.deepEqual(Object.keys(it).filter(k => !['id', 'entryId', 'label', 'say'].includes(k)), []);
  }
  assert.equal(new Set(items.map(i => i.id)).size, items.length, 'duplicate ids regenerated');
  assert.equal(items[0].entryId, 'acqua');
  assert.equal(items[1].entryId, null, 'an entry id outside [a-z0-9_] means "no symbol"');
  assert.equal(items[1].label, 'pericolo');
  assert.equal(items[2].label.length, 60, 'labels are trimmed and cut to 60');
  assert.equal(items[3].label, 'mamma', 'empty label → the symbol id');
  assert.ok(items[3].say.startsWith('Voglio la mamma') && items[3].say.length <= 200, 'say: control chars removed, max 200');
  assert.equal(items[4].label, 'testa', 'a non-string label is not trusted');

  assert.equal(validateNotebook({ pages: [{ type: 'board', board: { cols: 1 } }] }).pages[0].board.cols, 3);
  assert.equal(validateNotebook({ pages: [{ type: 'board', board: { cols: 'molte' } }] }).pages[0].board.cols, 4);
  assert.equal(validateNotebook({ pages: [{ type: 'board', board: { cols: 4.6 } }] }).pages[0].board.cols, 5);
  assert.deepEqual(validateNotebook({ pages: [{ type: 'board', board: 'x' }] }).pages[0].board, { prefix: '', cols: 4, items: [] });
  assert.deepEqual(validateNotebook({ pages: [{ type: 'board' }] }).pages[0].board.items, []);
  assert.throws(() => validateNotebook({ pages: [{ type: 'board', board: { items: Array.from({ length: MAX_BOARD_ITEMS + 1 }, () => ({ label: 'a' })) } }] }),
    e => e instanceof NotebookError && /troppi simboli/.test(e.message));
});

test('pain validation: values clamped, bad times dropped, sorted, notes cut, unknown fields dropped', () => {
  const nb = validateNotebook({
    pages: [{
      type: 'pain', title: 'Dolore', sentences: ['ignored'], extra: 1,
      pain: {
        scale: 'other', log: [
          { t: T + 2000, value: 42, note: 'troppo' },
          { t: T, value: -5, who: 'x' },
          { t: T + 1000, value: 6.6, note: `a\nb${'n'.repeat(400)}` },
          { t: '2026-12-03', value: 3 },     // time must be a number
          { t: 1700, value: 3 },             // seconds / typo, before the year 2000
          { t: NaN, value: 3 }, { t: Infinity, value: 3 }, { t: 1e17, value: 3 },
          { t: T, value: '7' },               // value must be a number
          { t: T, value: NaN }, null, 'x', [T, 5],
        ],
      },
    }],
  });
  const p = nb.pages[0];
  assert.equal(p.type, 'pain');
  assert.equal(p.extra, undefined);
  assert.deepEqual(Object.keys(p.pain), ['log']);
  assert.deepEqual(p.sentences, []);
  const log = p.pain.log;
  assert.deepEqual(log.map(e => e.value), [0, 7, 10], 'clamped to 0..10, rounded, sorted by time');
  assert.deepEqual(log.map(e => e.t), [T, T + 1000, T + 2000]);
  assert.equal(log[0].who, undefined);
  assert.equal(log[0].note, undefined, 'no empty note');
  assert.ok(log[1].note.length === 200 && !log[1].note.includes('\n'));
  assert.deepEqual(validateNotebook({ pages: [{ type: 'pain' }] }).pages[0].pain, { log: [] });
  assert.deepEqual(validateNotebook({ pages: [{ type: 'pain', pain: { log: 'x' } }] }).pages[0].pain, { log: [] });

  // a huge log keeps the most recent MAX_PAIN_LOG entries
  const big = Array.from({ length: MAX_PAIN_LOG + 10 }, (_, i) => ({ t: T + i, value: i % 11 }));
  const kept = validateNotebook({ pages: [{ type: 'pain', pain: { log: big } }] }).pages[0].pain.log;
  assert.equal(kept.length, MAX_PAIN_LOG);
  assert.equal(kept[0].t, T + 10);
});

test('hostile page ids on typed pages are regenerated', () => {
  const nb = validateNotebook({ pages: [{ id: 'p"]1', type: 'board', board: { items: [{ id: 'i\n"]', label: 'a' }] } }, { id: 'p"]1', type: 'pain' }] });
  assert.match(nb.pages[0].id, OK_ID);
  assert.match(nb.pages[1].id, OK_ID);
  assert.notEqual(nb.pages[0].id, nb.pages[1].id);
  assert.match(nb.pages[0].board.items[0].id, OK_ID);
});

// ------------------------------------------------------------------ store

test('store: board pages from templates, edit prefix/columns/items with undo', () => {
  const store = make();
  const p = store.addPage('Giochi', undefined, { type: 'board', template: 'giocare', byId: new Map([['palla', {}], ['libro', {}]]) });
  assert.equal(pageType(p), 'board');
  assert.deepEqual(p.board.items.map(i => i.entryId), ['palla', 'libro'], 'symbols missing from the registry are skipped');
  assert.equal(p.board.prefix, 'Voglio giocare con');
  store.updateBoard(p.id, { prefix: 'Gioco con', cols: 12 });
  assert.equal(p.board.prefix, 'Gioco con');
  assert.equal(p.board.cols, 6);
  const it = store.addBoardItem(p.id, { entryId: 'puzzle', label: 'puzzle', bogus: 1 });
  assert.equal(it.bogus, undefined);
  assert.deepEqual(p.board.items.map(i => i.label), ['palla', 'libro', 'puzzle']);
  assert.equal(store.moveBoardItem(p.id, it.id, -1), 1);
  assert.equal(store.moveBoardItem(p.id, p.board.items[0].id, -1), 0, 'cannot move before the first');
  store.updateBoardItem(p.id, it.id, { label: 'il puzzle', say: 'Facciamo un puzzle' });
  assert.equal(it.label, 'il puzzle');
  assert.equal(it.say, 'Facciamo un puzzle');
  store.updateBoardItem(p.id, it.id, { say: '  ', label: '' });
  assert.equal(it.say, undefined, 'empty phrase → automatic');
  assert.equal(it.label, 'il puzzle', 'an empty label keeps the old one');
  const removed = store.removeBoardItem(p.id, it.id);
  assert.equal(removed.index, 1);
  assert.equal(p.board.items.length, 2);
  store.restoreBoardItem(p.id, removed.index, removed.item);
  assert.equal(p.board.items[1].id, it.id);
  assert.equal(store.restoreBoardItem(p.id, 0, removed.item), null, 'never twice');
  // full board
  for (let i = p.board.items.length; i < MAX_BOARD_ITEMS; i++) store.addBoardItem(p.id, { label: `x${i}` });
  assert.equal(store.addBoardItem(p.id, { label: 'troppo' }), null);
  // board helpers refuse other page types
  assert.equal(store.board(store.current.pages[0].id), null);
  assert.equal(store.addBoardItem(store.current.pages[0].id, { label: 'a' }), null);
});

test('store: pain diary add / remove / restore, kept sorted and capped', () => {
  const store = make();
  const p = store.addPage('Dolore', undefined, { type: 'pain' });
  assert.deepEqual(p.pain.log, []);
  const a = store.addPainEntry(p.id, { value: 6, note: '  dopo la medicina ' });
  assert.deepEqual(a, { t: T, value: 6, note: 'dopo la medicina' });
  const b = store.addPainEntry(p.id, { value: 3, t: T - 3600e3 });
  assert.deepEqual(p.pain.log.map(e => e.value), [3, 6], 'sorted by time');
  assert.equal(store.addPainEntry(p.id, { value: 'tanto' }), null);
  assert.equal(store.addPainEntry(p.id, { value: 15 }).value, 10);
  assert.equal(store.removePainEntry(p.id, b), b);
  assert.deepEqual(p.pain.log.map(e => e.value), [6, 10]);
  store.restorePainEntry(p.id, b);
  assert.deepEqual(p.pain.log.map(e => e.value), [3, 6, 10]);
  assert.equal(store.restorePainEntry(p.id, b), null);
  assert.equal(store.painLog(store.current.pages[0].id), null, 'sentence pages have no diary');
  p.pain.log = Array.from({ length: MAX_PAIN_LOG }, (_, i) => ({ t: T - 1e9 + i, value: 1 }));
  store.addPainEntry(p.id, { value: 9 });
  assert.equal(p.pain.log.length, MAX_PAIN_LOG, 'the oldest entry makes room');
  assert.equal(p.pain.log.at(-1).value, 9);
});

test('store: duplicate regenerates board item ids; deletePage works on typed pages', () => {
  const store = make();
  const src = store.current.pages.find(p => p.type === 'board');
  const copy = store.duplicate();
  const b = copy.pages.find(p => p.type === 'board');
  assert.equal(b.board.items.length, src.board.items.length);
  assert.ok(b.board.items.every((it, i) => it.id !== src.board.items[i].id && it.label === src.board.items[i].label));
  for (const p of [...copy.pages]) store.deletePage(p.id);
  assert.equal(pageType(copy.pages[0]), 'sentences', 'the last page left is a fresh sentence page');
});

test('factories', () => {
  const b = createBoardPage('Vuota');
  assert.deepEqual(b.board, { prefix: '', cols: 4, items: [] });
  assert.deepEqual(createPainPage().pain, { log: [] });
  assert.equal(createPainPage().title, 'Il mio dolore');
});

// ------------------------------------------------------------------ templates & phrases

test('every board template uses real registry symbols', () => {
  assert.deepEqual(BOARD_TEMPLATES.map(t => t.id), ['bisogno', 'sento', 'male', 'giocare', 'giochiamo', 'vuota']);
  for (const t of BOARD_TEMPLATES) {
    for (const [id] of t.items) assert.ok(BY_ID.has(id), `${t.id}: ${id} is not in the registry`);
    if (t.id !== 'vuota') assert.equal(t.items.length, 12, t.id);
    let n = 0;
    const b = boardFromTemplate(t.id, { byId: BY_ID, makeId: () => `i${n++}` });
    assert.equal(b.items.length, t.items.length);
  }
  assert.equal(BOARD_TEMPLATES.find(t => t.id === 'male').prefix, 'Mi fa male');
});

test('"Giochiamo!" template: every phrase shows its own symbol (real lexicon)', () => {
  const lexicon = buildLexicon(ALL);
  let n = 0;
  const b = boardFromTemplate('giochiamo', { byId: BY_ID, makeId: () => `i${n++}` });
  assert.equal(b.items.length, 12);
  for (const it of b.items) {
    const phrase = boardPhrase(b, it, { lexicon, byId: BY_ID });
    assert.equal(phrase, it.say);
    const tokens = lexicon.analyze(phrase);
    assert.ok(tokens.some(t => t.matches[0] && t.matches[0].entryId === it.entryId), `"${phrase}" does not show ${it.entryId}`);
    // the label under the symbol is a form of that symbol
    assert.ok(lexicon.lookup(it.label).some(m => m.entryId === it.entryId), `label "${it.label}" is not a form of ${it.entryId}`);
  }
});

test('board phrases are grammatical where easy (real lexicon)', () => {
  const lexicon = buildLexicon(ALL);
  const say = (prefix, entryId, label, extra = {}) => boardPhrase({ prefix }, { id: 'x', entryId, label, ...extra }, { lexicon, byId: BY_ID });
  assert.equal(say('Mi fa male', 'testa', 'testa'), 'Mi fa male la testa');
  assert.equal(say('Mi fa male', 'orecchio', 'orecchio'), "Mi fa male l'orecchio");
  assert.equal(say('Mi fa male', 'braccio', 'braccio'), 'Mi fa male il braccio');
  assert.equal(say('Mi fa male', 'dente', 'denti'), 'Mi fanno male i denti');
  assert.equal(say('Ho bisogno di', 'mamma', 'mamma'), 'Ho bisogno della mamma');
  assert.equal(say('Ho bisogno di', 'acqua', 'acqua'), "Ho bisogno dell'acqua");
  assert.equal(say('Ho bisogno di', 'infermiere', 'infermiera'), "Ho bisogno dell'infermiera");
  assert.equal(say('Ho bisogno di', 'dormire', 'dormire'), 'Ho bisogno di dormire', 'verbs take no article');
  assert.equal(say('Ho bisogno di', 'aiuto', 'aiuto'), 'Ho bisogno di aiuto');
  assert.equal(say('Voglio giocare con', 'mattoncino', 'mattoncini'), 'Voglio giocare con i mattoncini');
  assert.equal(say('Voglio giocare con…', 'palla', 'palla'), 'Voglio giocare con la palla', 'a trailing … is ignored');
  assert.equal(say('Mi sento', 'felice', 'felice'), 'Mi sento felice');
  assert.equal(say('Mi sento', 'fame', 'fame', { say: 'Ho fame' }), 'Ho fame', '`say` wins');
  assert.equal(say('', 'palla', 'palla'), 'palla', 'no prefix: just the word');
  assert.equal(say('Mi fa male', 'testa', 'zucca'), 'Mi fa male zucca', 'an unknown word stays plain');
  assert.equal(say('Mi fa male', null, 'qui'), 'Mi fa male qui');
  // without a lexicon the entry's own gender is used for its lemma
  assert.equal(boardPhrase({ prefix: 'Mi fa male' }, { entryId: 'gamba', label: 'gamba' }, { byId: BY_ID }), 'Mi fa male la gamba');
  // every template phrase is a non-empty string
  let n = 0;
  for (const t of BOARD_TEMPLATES) {
    const b = boardFromTemplate(t.id, { byId: BY_ID, makeId: () => `i${n++}` });
    for (const it of b.items) assert.match(boardPhrase(b, it, { lexicon, byId: BY_ID }), /^\S.*\S$/);
  }
});

test('definite articles', () => {
  assert.equal(definiteArticle('zaino', 'm'), 'lo');
  assert.equal(definiteArticle('stomaco', 'm'), 'lo');
  assert.equal(definiteArticle('occhio', 'm'), "l'");
  assert.equal(definiteArticle('occhi', 'm', 'pl'), 'gli');
  assert.equal(definiteArticle('piedi', 'm', 'pl'), 'i');
  assert.equal(definiteArticle('ora', 'f'), "l'");
  assert.equal(definiteArticle('mani', 'f', 'pl'), 'le');
});

test('pain phrases, chart and times', () => {
  assert.equal(painPhrase(6), 'Il mio dolore è 6: ancora di più.');
  assert.equal(painPhrase(7), 'Il mio dolore è 7: ancora di più.', 'odd values use the face below');
  assert.equal(painPhrase(0), 'Il mio dolore è 0: nessun dolore.');
  assert.equal(painPhrase(99), 'Il mio dolore è 10: il più forte che ci sia.');
  assert.equal(painChart([], T), null);
  assert.equal(painChart([{ t: T - 2 * 86400e3, value: 5 }], T), null, 'only the last 24 hours');
  const c = painChart([{ t: T - 3600e3, value: 2 }, { t: T - 60e3, value: 8 }], T);
  assert.match(c.svg, /<polyline/);
  assert.equal((c.svg.match(/<circle/g) || []).length, 2);
  assert.match(c.summary, /2 segnalazioni, la più alta 8, l’ultima 8/);
  assert.match(formatWhen(T - 86400e3, T), /^ieri, \d\d:\d\d$/);
  assert.match(formatWhen(T - 10 * 86400e3, T), /^\d+ \S+, \d\d:\d\d$/);
});
