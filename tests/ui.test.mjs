// DOM smoke tests with happy-dom (no real browser available in CI).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import { Store, memoryStorage } from '../js/notebook/store.js';
import { createApp, TYPE_DEBOUNCE } from '../js/notebook/ui.js';
import { lexicon, REGISTRY } from './fixtures/mock-lexicon.mjs';

const wait = (ms = TYPE_DEBOUNCE + 30) => new Promise(r => setTimeout(r, ms));

function fakeSpeech() {
  const spoken = [];
  return {
    spoken,
    available: true,
    voices: () => [],
    onVoicesChanged() {},
    speak(text, opts = {}) { spoken.push(text); if (opts.onWord) opts.onWord(0); if (opts.onEnd) opts.onEnd(); return true; },
    stop() {},
  };
}

async function mount(t) {
  const win = new Window({ url: 'http://localhost/', width: 1280, height: 900 });
  const doc = win.document;
  doc.body.innerHTML = '<div id="app"></div>';
  const store = new Store({ storage: memoryStorage(), debounceMs: 5 });
  store.init();
  const speech = fakeSpeech();
  const app = createApp(doc.getElementById('app'), { store, lexicon, registry: REGISTRY, speech });
  t.after(async () => { store.flush(); await win.happyDOM.abort(); win.close(); });
  return { win, doc, app, store, speech };
}

const firstLi = doc => doc.querySelector('.sentence');
const cellByWord = (li, word) => [...li.querySelectorAll('.cell')].find(c => c.querySelector('.cell-word').textContent === word);
const key = (win, el, k, extra = {}) => el.dispatchEvent(new win.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra }));

async function type(win, input, text) {
  input.focus();
  input.value = text;
  input.dispatchEvent(new win.Event('input', { bubbles: true }));
  await wait();
}

test('mounts the sample notebook: top bar, pages, sentences with symbol strips', async t => {
  const { doc, store } = await mount(t);
  assert.equal(doc.querySelector('.nb-title').value, "Il mio quaderno dell'ospedale");
  assert.equal(doc.querySelectorAll('.page-item').length, 6);
  assert.equal(doc.querySelector('.page-item.is-current .page-name').textContent, 'Come mi sento');
  assert.equal(doc.querySelectorAll('.sentence').length, store.current.pages[0].sentences.length);
  assert.ok(doc.querySelectorAll('.sentence .cell').length > 10, 'cells rendered (placeholders for unknown words)');
  assert.equal(doc.getElementById('app').dataset.size, 'M');
  assert.ok(doc.getElementById('app').classList.contains('stampatello'));
  assert.ok(doc.getElementById('pos-colors'), 'POS colour css injected');
  for (const b of doc.querySelectorAll('button')) {
    const name = b.getAttribute('aria-label') || b.textContent.trim();
    assert.ok(name, `button without an accessible name: ${b.outerHTML.slice(0, 80)}`);
  }
});

test('typing updates the symbols live; clicking a cell opens the popover; plural rewrites the text', async t => {
  const { win, doc, store } = await mount(t);
  const li = firstLi(doc);
  const input = li.querySelector('.sentence-input');
  await type(win, input, 'Voglio la palla.');
  assert.equal(store.current.pages[0].sentences[0].text, 'Voglio la palla.');
  const palla = cellByWord(li, 'palla.');
  assert.ok(palla, 'palla cell');
  assert.ok(palla.classList.contains('pos-noun'));
  assert.ok(palla.querySelector('svg.sym'));
  assert.ok(cellByWord(li, 'la').classList.contains('is-text'), 'article is text only');

  palla.click();
  const pop = doc.querySelector('.popover');
  assert.ok(pop, 'popover open');
  assert.match(pop.getAttribute('aria-label'), /palla/);
  const plural = pop.querySelector('[data-act="plural"]');
  assert.equal(plural.getAttribute('aria-pressed'), 'false');
  plural.click();
  assert.equal(store.current.pages[0].sentences[0].text, 'Voglio le palle.');
  assert.equal(input.value, 'Voglio le palle.');
  const palle = cellByWord(firstLi(doc), 'palle.');
  assert.ok(palle.querySelector('svg.is-pl'), 'plural marker drawn');
  assert.equal(doc.querySelector('.popover [data-act="plural"]').getAttribute('aria-pressed'), 'true', 'popover follows the word');

  doc.querySelector('.popover [data-act="plural"]').click();
  assert.equal(store.current.pages[0].sentences[0].text, 'Voglio la palla.');

  // Alternatives + text only
  doc.querySelector('.popover [data-act="alt"][data-id="pallone"]').click();
  assert.deepEqual(store.current.pages[0].sentences[0].overrides['palla#0'], { entryId: 'pallone' });
  doc.querySelector('.popover [data-act="textonly"]').click();
  assert.ok(cellByWord(firstLi(doc), 'palla.').classList.contains('is-text'));
  doc.querySelector('.popover [data-act="reset"]').click();
  assert.deepEqual(store.current.pages[0].sentences[0].overrides, {});
  key(win, doc.querySelector('.popover'), 'Escape');
  assert.equal(doc.querySelector('.popover'), null);
});

test('verb tense and negation rewrite the sentence and draw markers', async t => {
  const { win, doc, store } = await mount(t);
  const input = firstLi(doc).querySelector('.sentence-input');
  await type(win, input, 'Mangio la palla.');
  cellByWord(firstLi(doc), 'Mangio').click();
  doc.querySelector('.popover [data-act="tense"][data-tense="past"]').click();
  const s = () => store.current.pages[0].sentences[0];
  assert.equal(s().text, 'Ho mangiato la palla.');
  assert.ok(cellByWord(firstLi(doc), 'mangiato').querySelector('svg.is-past'));
  assert.ok(cellByWord(firstLi(doc), 'Ho').classList.contains('is-text'), 'auxiliary is text only');
  doc.querySelector('.popover [data-act="tense"][data-tense="fut"]').click();
  assert.equal(s().text, 'Mangerò la palla.');
  assert.ok(cellByWord(firstLi(doc), 'Mangerò').querySelector('svg.is-fut'));
  doc.querySelector('.popover [data-act="neg"]').click();
  assert.equal(s().text, 'Non mangerò la palla.');
  assert.ok(cellByWord(firstLi(doc), 'mangerò').querySelector('svg.is-neg'));
  doc.querySelector('.popover [data-act="neg"]').click();
  assert.equal(s().text, 'Mangerò la palla.');
  assert.deepEqual(s().overrides, {});

  // Negation on a noun is a marker only (override), text untouched
  key(win, doc.querySelector('.popover'), 'Escape');
  cellByWord(firstLi(doc), 'palla.').click();
  doc.querySelector('.popover [data-act="neg"]').click();
  assert.equal(s().text, 'Mangerò la palla.');
  assert.deepEqual(s().overrides['palla#0'], { negated: true });
  assert.ok(cellByWord(firstLi(doc), 'palla.').querySelector('svg.is-neg'));
});

test('keyboard: Enter splits into a new sentence, Backspace on empty deletes, arrows move', async t => {
  const { win, doc, store } = await mount(t);
  const page = store.current.pages[0];
  const n = page.sentences.length;
  const input = firstLi(doc).querySelector('.sentence-input');
  await type(win, input, 'Ho fame');
  input.setSelectionRange(7, 7);
  key(win, input, 'Enter');
  assert.equal(page.sentences.length, n + 1);
  const second = doc.querySelectorAll('.sentence-input')[1];
  assert.equal(doc.activeElement, second, 'focus on the new sentence');
  assert.equal(second.value, '');
  key(win, second, 'Backspace');
  assert.equal(page.sentences.length, n);
  assert.equal(doc.activeElement, doc.querySelectorAll('.sentence-input')[0]);
  key(win, doc.activeElement, 'ArrowDown');
  assert.equal(doc.activeElement, doc.querySelectorAll('.sentence-input')[1]);
  key(win, doc.activeElement, 'ArrowUp');
  assert.equal(doc.activeElement, doc.querySelectorAll('.sentence-input')[0]);
  // split in the middle
  const first = doc.querySelectorAll('.sentence-input')[0];
  first.setSelectionRange(2, 2);
  key(win, first, 'Enter');
  assert.equal(page.sentences[0].text, 'Ho');
  assert.equal(page.sentences[1].text, 'Fame');
});

test('sentence tools: read aloud, move, delete with undo', async t => {
  const { doc, store, speech } = await mount(t);
  const page = store.current.pages[0];
  const firstText = page.sentences[0].text;
  firstLi(doc).querySelector('[data-act="speak"]').click();
  assert.deepEqual(speech.spoken, [firstText]);
  firstLi(doc).querySelector('[data-act="down"]').click();
  assert.equal(page.sentences[1].text, firstText);
  const n = page.sentences.length;
  doc.querySelectorAll('.sentence')[1].querySelector('[data-act="delete"]').click();
  assert.equal(page.sentences.length, n - 1);
  const undo = [...doc.querySelectorAll('.toast button')].find(b => b.textContent === 'Annulla');
  assert.ok(undo, 'undo offered');
  undo.click();
  assert.equal(page.sentences.length, n);
  assert.equal(page.sentences[1].text, firstText);
});

test('picker: tabs, insert at caret, replace mode from the popover, search', async t => {
  const { win, doc, app, store } = await mount(t);
  const input = firstLi(doc).querySelector('.sentence-input');
  await type(win, input, 'Voglio la');
  input.setSelectionRange(9, 9);
  input.dispatchEvent(new win.Event('keyup', { bubbles: true }));
  doc.querySelector('[data-ref="symbolsBtn"]').click();
  const picker = doc.getElementById('picker');
  assert.equal(picker.hidden, false);
  assert.equal(picker.querySelectorAll('[role="tab"]').length, 2);
  assert.ok(picker.querySelectorAll('.pick').length >= 3);
  picker.querySelector('.pick[data-id="casa"]').click();
  assert.equal(store.current.pages[0].sentences[0].text, 'Voglio la casa');
  assert.ok(cellByWord(firstLi(doc), 'casa'));

  // Replace mode
  cellByWord(firstLi(doc), 'casa').click();
  doc.querySelector('.popover [data-act="pick"]').click();
  assert.match(picker.querySelector('.picker-banner').textContent, /casa/);
  picker.querySelector('.pick[data-id="zaino"]').click();
  assert.deepEqual(store.current.pages[0].sentences[0].overrides['casa#0'], { entryId: 'zaino' });
  assert.equal(store.current.pages[0].sentences[0].text, 'Voglio la casa', 'text unchanged');

  // Search
  if (picker.hidden) app.picker.open();
  const search = picker.querySelector('.picker-search');
  search.value = 'pal';
  search.dispatchEvent(new win.Event('input', { bubbles: true }));
  await wait(200);
  assert.deepEqual([...picker.querySelectorAll('.pick')].map(b => b.dataset.id), ['palla', 'pallone']);
  doc.querySelector('[data-ref="symbolsBtn"]').click();
  assert.equal(picker.hidden, true);
});

test('pages: add, select, delete with confirmation', async t => {
  const { win, doc, store } = await mount(t);
  doc.querySelector('[data-ref="addPageBtn"]').click();
  await wait(10);
  const add = doc.querySelector('dialog.dlg');
  assert.ok(add, 'new page dialog: asks the type');
  assert.equal(add.querySelector('input[type="radio"]:checked').value, 'sentences', '"Frasi" is the default');
  add.querySelector('form').dispatchEvent(new win.Event('submit', { cancelable: true }));
  await wait(10);
  assert.equal(store.current.pages.length, 7);
  assert.equal(doc.querySelector('.page-item.is-current .page-name').textContent, 'Pagina 7');
  assert.equal(doc.querySelectorAll('.sentence').length, 1);
  doc.querySelector('.page-item.is-current [data-pact="delete"]').click();
  await wait(10);
  const dlg = doc.querySelector('dialog.dlg');
  assert.ok(dlg, 'confirm dialog');
  dlg.querySelector('form').dispatchEvent(new win.Event('submit', { cancelable: true }));
  await wait(10);
  assert.equal(store.current.pages.length, 6);
  assert.equal(doc.querySelectorAll('.page-item').length, 6);
});

test('settings dialog applies changes live', async t => {
  const { win, doc, app, store } = await mount(t);
  app.runCommand('settings');
  await wait(10);
  const dlg = doc.querySelector('dialog.dlg');
  const xl = dlg.querySelector('input[name="symbolSize"][value="XL"]');
  xl.checked = true;
  xl.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(store.current.settings.symbolSize, 'XL');
  assert.equal(doc.getElementById('app').dataset.size, 'XL');
  const hide = dlg.querySelector('input[name="showFunctionWords"][value="false"]');
  hide.checked = true;
  hide.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(store.current.settings.showFunctionWords, false);
  const pos = dlg.querySelector('input[name="posColor"]');
  pos.checked = false;
  pos.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(doc.getElementById('app').classList.contains('poscolor'), false);
  dlg.querySelector('form').dispatchEvent(new win.Event('submit', { cancelable: true }));
  await wait(10);
  assert.equal(doc.querySelector('dialog.dlg'), null);
});

test('child mode: big view, tap reads aloud, Escape exits', async t => {
  const { win, doc, speech } = await mount(t);
  doc.querySelector('[data-ref="kidBtn"]').click();
  const kid = doc.querySelector('.kid');
  assert.ok(kid);
  assert.ok(doc.getElementById('app').classList.contains('kid-on'));
  const sentences = kid.querySelectorAll('.kid-sentence');
  assert.ok(sentences.length > 3);
  assert.equal(kid.querySelectorAll('input').length, 0, 'only sentences, no editing');
  sentences[0].click();
  assert.equal(speech.spoken.length, 1);
  kid.querySelector('[data-go="1"]').click();
  assert.equal(kid.querySelector('.kid-pageno').textContent, '2 / 6');
  key(win, kid, 'Escape');
  assert.equal(doc.querySelector('.kid'), null);
  assert.equal(doc.querySelector('.page-item.is-current .page-name').textContent, 'In ospedale', 'returns on the page seen');
});

test('print builds one A4 section per page with title and child name', async t => {
  const { win, doc, app, store } = await mount(t);
  store.setChild('Sofia');
  let printed = 0;
  win.print = () => { printed++; };
  await app.runCommand('print');
  assert.equal(printed, 1);
  const sections = doc.querySelectorAll('.print-root .print-page');
  assert.equal(sections.length, 6, 'four sentence pages, the board and the pain scale');
  assert.equal(sections[0].querySelector('.print-child').textContent, 'Sofia');
  assert.equal(sections[1].querySelector('.print-title').textContent, 'In ospedale');
  assert.equal(doc.querySelectorAll('.print-root input, .print-root button').length, 0, 'no UI chrome');
});

// ---------------------------------------------------------------- review fixes

/** Window-like object with a fake speechSynthesis: each utterance lasts `ms`; cancel() fires
 *  onerror asynchronously (like Chrome) unless `silentCancel`, which fires nothing (like some engines). */
function fakeSynthWin({ ms = 60, silentCancel = false } = {}) {
  const log = [];
  let active = null, queue = [];
  const next = () => {
    const u = queue.shift();
    if (!u) return;
    active = u;
    log.push(u.text);
    if (u.onstart) u.onstart();
    u._t = setTimeout(() => { active = null; if (u.onend) u.onend(); next(); }, ms);
  };
  const speechSynthesis = {
    getVoices: () => [], addEventListener() {},
    speak(u) { queue.push(u); if (!active) next(); },
    cancel() {
      const a = active, q = queue;
      active = null; queue = [];
      if (a) clearTimeout(a._t);
      if (silentCancel) return;
      for (const u of [a, ...q].filter(Boolean)) setTimeout(() => u.onerror && u.onerror({ error: 'interrupted' }), 5);
    },
  };
  class SpeechSynthesisUtterance { constructor(text) { this.text = text; } }
  return { log, speechSynthesis, SpeechSynthesisUtterance };
}

async function mountWithSpeech(t, synthOpts) {
  const { createSpeech } = await import('../js/notebook/speech.js');
  const fake = fakeSynthWin(synthOpts);
  const win = new Window({ url: 'http://localhost/', width: 1280, height: 900 });
  const doc = win.document;
  doc.body.innerHTML = '<div id="app"></div>';
  const store = new Store({ storage: memoryStorage(), debounceMs: 5 });
  store.init();
  const app = createApp(doc.getElementById('app'), { store, lexicon, registry: REGISTRY, speech: createSpeech(fake) });
  t.after(async () => { store.flush(); await win.happyDOM.abort(); win.close(); });
  return { win, doc, app, store, log: fake.log };
}

const tap = (win, el) => el.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));

test('page reading stops for good when another sentence is spoken or child mode opens', async t => {
  const { doc, store, log } = await mountWithSpeech(t, { ms: 60 });
  const texts = store.current.pages[0].sentences.map(s => s.text).filter(s => s.trim());
  const readBtn = doc.querySelector('[data-ref="readPageBtn"]');
  readBtn.click();
  await wait(20);
  doc.querySelectorAll('.sentence')[3].querySelector('[data-act="speak"]').click();
  assert.equal(readBtn.getAttribute('aria-pressed'), 'false', 'the page reader is off');
  await wait(600);
  assert.deepEqual(log, [texts[0], texts[3]], 'the page reading never resumes');

  readBtn.click();
  await wait(20);
  assert.equal(readBtn.getAttribute('aria-pressed'), 'true');
  doc.querySelector('[data-ref="kidBtn"]').click();
  assert.equal(readBtn.getAttribute('aria-pressed'), 'false', 'child mode stops the page reading');
  const n = log.length;
  await wait(400);
  assert.equal(log.length, n, 'nothing else is read');
});

test('speech.stop() ends the session even when the engine fires no event', async () => {
  const { createSpeech } = await import('../js/notebook/speech.js');
  const speech = createSpeech(fakeSynthWin({ ms: 10000, silentCancel: true }));
  const words = [];
  let ended = 0;
  speech.speak('Ciao mamma', { words: [{ start: 0, end: 4 }, { start: 5, end: 10 }], onWord: i => words.push(i), onEnd: () => ended++ });
  assert.equal(speech.speaking, true);
  speech.stop();
  assert.equal(ended, 1);
  assert.equal(words.at(-1), -1, 'highlight removed');
  assert.equal(speech.speaking, false);
  speech.stop();
  assert.equal(ended, 1, 'finish runs once');
});

test('pages drawer: close button and backdrop close it without choosing a page', async t => {
  const { win, doc } = await mount(t);
  const root = doc.getElementById('app');
  const btn = doc.querySelector('[data-ref="pagesBtn"]');
  btn.click();
  assert.ok(root.classList.contains('pages-open'));
  const close = doc.querySelector('.pages-head [data-ref="pagesClose"]');
  assert.equal(close.getAttribute('aria-label'), 'Chiudi le pagine');
  close.click();
  assert.ok(!root.classList.contains('pages-open'));
  assert.equal(btn.getAttribute('aria-expanded'), 'false');
  btn.click();
  tap(win, doc.querySelector('[data-ref="pagesBackdrop"]'));
  assert.ok(!root.classList.contains('pages-open'), 'a tap outside closes the drawer');
  btn.click();
  doc.querySelector('.sheet').dispatchEvent(new win.PointerEvent('pointerdown', { bubbles: true }));
  assert.ok(!root.classList.contains('pages-open'), 'a pointerdown outside closes the drawer');
});

test('picker: a tap does not focus the search field (no on-screen keyboard)', async t => {
  const { win, doc } = await mount(t);
  tap(win, doc.querySelector('[data-ref="symbolsBtn"]'));
  assert.notEqual(doc.activeElement.className, 'picker-search');
  assert.equal(doc.activeElement.getAttribute('role'), 'tab');
});

test('picker: replace mode ends on a page change and never reports a false success', async t => {
  const { doc, store } = await mount(t);
  const li = firstLi(doc);
  li.querySelector('button.cell:not(.is-function)').click();
  doc.querySelector('.popover [data-act="pick"]').click();
  const picker = doc.getElementById('picker');
  assert.equal(picker.querySelector('.picker-banner').hidden, false);
  const before = JSON.stringify(store.current.pages[0].sentences);
  doc.querySelectorAll('.page-item .page-open')[1].click();
  assert.ok(picker.hidden || picker.querySelector('.picker-banner').hidden, 'replace mode is over');
  assert.equal(JSON.stringify(store.current.pages[0].sentences), before);
  assert.ok(![...doc.querySelectorAll('.toast-msg')].some(m => /Simbolo cambiato/.test(m.textContent)));
});

test('print skips empty pages and does not print an empty notebook', async t => {
  const { win, doc, app, store } = await mount(t);
  let printed = 0;
  win.print = () => { printed++; };
  for (const s of store.current.pages[1].sentences) s.text = '';
  await app.runCommand('print');
  const sections = doc.querySelectorAll('.print-root .print-page');
  assert.equal(sections.length, 5);
  assert.equal(sections[1].querySelector('.print-no').textContent, '3 / 6', 'keeps the page number');
  for (const p of store.current.pages) for (const s of p.sentences) s.text = ' ';
  store.current.pages = store.current.pages.filter(p => !p.type);
  await app.runCommand('print');
  assert.equal(printed, 1, 'nothing to print: no print dialog');
  assert.ok([...doc.querySelectorAll('.toast-msg')].some(m => /niente da stampare/.test(m.textContent)));
});

test('toasts: the same message replaces itself and at most 3 stay on screen', async t => {
  const { doc, app } = await mount(t);
  for (let i = 0; i < 4; i++) app.toast('Frase eliminata.');
  assert.equal(doc.querySelectorAll('.toast').length, 1);
  for (let i = 0; i < 5; i++) app.toast(`Messaggio ${i}`);
  const msgs = [...doc.querySelectorAll('.toast-msg')].map(m => m.textContent);
  assert.deepEqual(msgs, ['Messaggio 2', 'Messaggio 3', 'Messaggio 4']);
});

test('deleting a sentence with a tap does not focus a text field', async t => {
  const { win, doc } = await mount(t);
  tap(win, doc.querySelectorAll('.sentence')[1].querySelector('[data-act="delete"]'));
  assert.notEqual(doc.activeElement.tagName, 'INPUT');
  assert.equal(doc.activeElement.dataset.act, 'delete');
});

test('strips: one tab stop each, arrows move between cells, labels without punctuation', async t => {
  const { win, doc } = await mount(t);
  for (const strip of doc.querySelectorAll('.sentence .strip')) {
    const cells = strip.querySelectorAll('button.cell');
    if (!cells.length) continue;
    assert.equal([...cells].filter(c => c.tabIndex === 0).length, 1);
  }
  const cells = firstLi(doc).querySelectorAll('button.cell');
  cells[0].focus();
  key(win, cells[0], 'ArrowRight');
  assert.equal(doc.activeElement, cells[1]);
  assert.equal(cells[1].tabIndex, 0);
  assert.equal(cells[0].tabIndex, -1);
  for (const c of doc.querySelectorAll('button.cell')) assert.doesNotMatch(c.getAttribute('aria-label'), /[.!?]:/);
});

test('the caret follows a rewrite, so a picker insert never splits a word', async t => {
  const { win, doc, app, store } = await mount(t);
  const input = firstLi(doc).querySelector('.sentence-input');
  await type(win, input, 'La palla mangia');
  input.setSelectionRange(15, 15);
  input.dispatchEvent(new win.Event('keyup', { bubbles: true }));
  cellByWord(firstLi(doc), 'palla').click();
  doc.querySelector('.popover [data-act="plural"]').click();
  assert.equal(store.current.pages[0].sentences[0].text, 'Le palle mangiano');
  app.insertLemma('casa');
  assert.equal(store.current.pages[0].sentences[0].text, 'Le palle mangiano casa');
});

test('ids from an imported file never reach a CSS selector', async t => {
  const { doc, app, store } = await mount(t);
  store.importText(JSON.stringify({ title: 'Ostile', pages: [{ id: 'p"]1', sentences: [{ id: 'x\ny"]', text: 'Voglio la palla.' }] }] }));
  app.renderAll();
  assert.equal(doc.querySelectorAll('.sentence').length, 1);
  assert.ok(doc.querySelector('.sentence .cell'), 'the strip is drawn');
});
