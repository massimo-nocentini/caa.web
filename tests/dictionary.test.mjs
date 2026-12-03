// "Dizionario dei simboli" (happy-dom, real symbols and grammar): every registry symbol
// grouped by category, the legend drawn with real symbols, filters, sizes and printing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import { Store, memoryStorage } from '../js/notebook/store.js';
import { createApp } from '../js/notebook/ui.js';
import { buildLexicon } from '../js/grammar/it.js';
import { ALL, CATEGORIES, BY_ID } from '../js/symbols/registry.js';
import { POS_COLORS } from '../js/render/symbol.js';
import { ROLE_ORDER } from '../js/grammar/roles.js';
import { dictionaryGroups, feminineOf } from '../js/notebook/dictionary.js';

const lexicon = buildLexicon(ALL);
const registry = { ALL, CATEGORIES, BY_ID };
const wait = (ms = 20) => new Promise(r => setTimeout(r, ms));

async function mount(t) {
  const win = new Window({ url: 'http://localhost/', width: 1280, height: 900 });
  const doc = win.document;
  doc.body.innerHTML = '<div id="app"></div>';
  const store = new Store({ storage: memoryStorage(), debounceMs: 5 });
  store.init();
  const app = createApp(doc.getElementById('app'), { store, lexicon, registry, speech: null });
  t.after(async () => { store.flush(); await win.happyDOM.abort(); win.close(); });
  return { win, doc, app, store, root: doc.getElementById('app') };
}

async function openDict(doc, app) {
  doc.querySelector('[data-ref="menuBtn"]').click();
  const item = doc.querySelector('[data-cmd="dictionary"]');
  assert.equal(item.textContent, 'Dizionario dei simboli');
  item.click();
  await wait();
  return doc.querySelector('.dict');
}

test('the dictionary lists every symbol, grouped by category in registry order', async t => {
  const { doc, app, root } = await mount(t);
  const dict = await openDict(doc, app);
  assert.ok(dict, 'full-screen view');
  assert.equal(dict.getAttribute('role'), 'dialog');
  assert.equal(dict.getAttribute('aria-modal'), 'true');
  assert.ok(root.classList.contains('dict-on'), 'the notebook behind is hidden');
  const sections = [...dict.querySelectorAll('.dict-body > .dict-cat')];
  const expected = CATEGORIES.filter(c => c.entries.length);
  assert.deepEqual(sections.map(s => s.dataset.cat), expected.map(c => c.id));
  for (const [i, s] of sections.entries()) {
    const n = expected[i].entries.length;
    assert.equal(s.querySelectorAll('.dict-cell').length, n, expected[i].id);
    assert.equal(s.querySelector('.dict-count').textContent, `(${n})`);
    assert.match(s.querySelector('.dict-cat-title').textContent, new RegExp(`^${expected[i].label}`));
  }
  assert.equal(dict.querySelectorAll('.dict-cat .dict-cell').length, ALL.length);
  assert.equal(dict.querySelector('.dict-status').textContent, `${ALL.length} simboli`);
  // one cell: symbol + lemma, POS class for the colour key
  const palla = dict.querySelector('.dict-cell[data-id="palla"]');
  assert.ok(palla.classList.contains('pos-noun'));
  assert.ok(palla.querySelector('.dict-sym svg.sym'));
  assert.equal(palla.querySelector('.dict-word').textContent, 'palla');
  assert.ok(root.classList.contains('poscolor'), 'colours follow the notebook setting');
});

test('feminine variants are shown next to the symbol with the feminine word', async t => {
  const { doc, app } = await mount(t);
  const dict = await openDict(doc, app);
  const withFem = ALL.filter(e => feminineOf(e));
  assert.ok(withFem.length >= 10);
  assert.equal(dict.querySelectorAll('.dict-cat .dict-cell.has-fem').length, withFem.length);
  const b = dict.querySelector('.dict-cell[data-id="bambino"]');
  assert.deepEqual([...b.querySelectorAll('.dict-word')].map(w => w.textContent), ['bambino', 'bambina']);
  const [m, f] = b.querySelectorAll('.dict-sym');
  assert.notEqual(m.innerHTML, f.innerHTML, 'a different drawing');
  const il = dict.querySelector('.dict-cell[data-id="il"]');
  assert.deepEqual([...il.querySelectorAll('.dict-word')].map(w => w.textContent), ['il', 'la']);
  assert.equal(dict.querySelector('.dict-cell[data-id="palla"] .is-fem'), null);
});

test('the legend explains the visual grammar with real symbols', async t => {
  const { doc, app } = await mount(t);
  const dict = await openDict(doc, app);
  const legend = dict.querySelector('.dict-body > .dict-legend');
  assert.ok(legend, 'legend first');
  assert.equal(dict.querySelector('.dict-body').firstElementChild, legend);
  const titles = [...legend.querySelectorAll('h3')].map(x => x.textContent);
  assert.deepEqual(titles, ['Plurale', 'Passato e futuro', 'Negazione', 'Articoli', 'Colori dei tipi di parola', 'Analisi logica']);
  assert.ok(legend.querySelector('svg.is-pl'), 'plural example');
  assert.ok(legend.querySelector('svg.is-past') && legend.querySelector('svg.is-fut'), 'tense arrows');
  assert.ok(legend.querySelector('svg.is-neg'), 'negation bar');
  const words = [...legend.querySelectorAll('.dict-ex .dict-word')].map(w => w.textContent);
  for (const w of ['palle', 'ho mangiato', 'mangerò', 'non mangio', 'il', 'la', 'i', 'le', 'un', 'una']) assert.ok(words.includes(w), w);
  const labels = new Set(Object.values(POS_COLORS).map(c => c.label));
  assert.equal(legend.querySelectorAll('.pos-legend li').length, labels.size);
  assert.equal(legend.querySelectorAll('.role-legend .role-key').length, ROLE_ORDER.length, 'roleLegend reused');
});

test('search, category filter, symbol size; Escape closes and gives focus back', async t => {
  const { win, doc, app, root } = await mount(t);
  const dict = await openDict(doc, app);
  const search = dict.querySelector('.dict-search');
  search.value = 'pal';
  search.dispatchEvent(new win.Event('input', { bubbles: true }));
  await wait(250);
  const ids = [...dict.querySelectorAll('.dict-cell')].map(c => c.dataset.id);
  for (const id of ['palla', 'palloncino']) assert.ok(ids.includes(id), id);
  assert.ok(ids.length < 30);
  assert.equal(dict.querySelector('.dict-legend'), null, 'no legend while searching');
  assert.match(dict.querySelector('.dict-status').textContent, /simboli per «pal»/);
  search.value = 'zzzz';
  search.dispatchEvent(new win.Event('input', { bubbles: true }));
  await wait(250);
  assert.equal(dict.querySelectorAll('.dict-cell').length, 0);
  assert.match(dict.querySelector('.dict-status').textContent, /Nessun simbolo/);
  search.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  assert.equal(search.value, '', 'Escape in the search clears it first');
  assert.ok(doc.querySelector('.dict'), 'still open');

  const sel = dict.querySelector('.dict-cat-select');
  sel.value = 'body';
  sel.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.deepEqual([...dict.querySelectorAll('.dict-cat')].map(s => s.dataset.cat), ['body']);
  assert.equal(dict.querySelectorAll('.dict-cell').length, CATEGORIES.find(c => c.id === 'body').entries.length);
  sel.value = 'legend';
  sel.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(dict.querySelectorAll('.dict-cat').length, 0);
  assert.ok(dict.querySelector('.dict-legend'));

  assert.equal(dict.dataset.dsize, 'M');
  const large = dict.querySelector('input[name="dict-size"][value="L"]');
  large.checked = true;
  large.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(dict.dataset.dsize, 'L');

  dict.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  assert.equal(doc.querySelector('.dict'), null);
  assert.ok(!root.classList.contains('dict-on'));
  // (compare booleans: a failing assert on two DOM nodes would try to print whole trees)
  assert.ok(doc.activeElement === doc.querySelector('[data-ref="menuBtn"]'), 'focus back to the Menu button');

  // the close button too
  const again = await openDict(doc, app);
  again.querySelector('.dict-close').click();
  assert.equal(doc.querySelector('.dict'), null);
});

test('«Stampa il dizionario» prints only the dictionary (current filter)', async t => {
  const { win, doc, app, root } = await mount(t);
  let printed = 0;
  win.print = () => { printed++; };
  const dict = await openDict(doc, app);
  const sel = dict.querySelector('.dict-cat-select');
  sel.value = 'food';
  sel.dispatchEvent(new win.Event('change', { bubbles: true }));
  dict.querySelector('.dict-print').click();
  assert.equal(printed, 1);
  assert.ok(root.classList.contains('printing-dict'), 'print class on');
  const pr = doc.querySelector('.print-root');
  assert.equal(pr.children.length, 1);
  const section = pr.querySelector('.print-dict');
  assert.ok(section);
  assert.equal(pr.querySelector('.print-page'), null, 'no notebook pages');
  assert.deepEqual([...section.querySelectorAll('.dict-cat')].map(s => s.dataset.cat), ['food']);
  assert.equal(section.querySelectorAll('.dict-cell').length, CATEGORIES.find(c => c.id === 'food').entries.length);
  assert.match(section.querySelector('.print-meta').textContent, /Cibo/);
  win.dispatchEvent(new win.Event('afterprint'));
  assert.ok(!root.classList.contains('printing-dict'), 'print class off after printing');
  assert.equal(pr.children.length, 0);

  // Ctrl+P while the dictionary is open prints the dictionary too
  win.dispatchEvent(new win.Event('beforeprint'));
  assert.ok(pr.querySelector('.print-dict'));
  win.dispatchEvent(new win.Event('afterprint'));
  // printing the notebook afterwards prints the notebook
  dict.querySelector('.dict-close').click();
  await app.runCommand('print');
  assert.ok(!root.classList.contains('printing-dict'));
  assert.ok(pr.querySelector('.print-page'));
});

test('dictionaryGroups: lexicon search, fallback lemma filter', () => {
  const all = dictionaryGroups(registry, {});
  assert.equal(all.reduce((a, g) => a + g.entries.length, 0), ALL.length);
  const viaLexicon = dictionaryGroups(registry, { query: 'dottoressa', lexicon }).flatMap(g => g.entries.map(e => e.id));
  assert.ok(viaLexicon.includes('dottore'), 'inflected/feminine forms found through lexicon.search');
  const noLexicon = dictionaryGroups(registry, { query: 'PALL' }).flatMap(g => g.entries.map(e => e.id));
  assert.ok(noLexicon.includes('palla') && noLexicon.includes('palloncino'));
});
