// End-to-end boot: the real index.html markup + js/main.js + the real symbols and grammar,
// mounted in happy-dom under a GitHub Pages-like sub-path. No mocks except the browser itself.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Window } from 'happy-dom';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const win = new Window({
  url: 'https://example.github.io/caa.web/',
  width: 1280, height: 900,
  settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true, disableJavaScriptEvaluation: true },
});
const doc = win.document;
doc.write(html);

// Expose the browser globals main.js and the store use.
const define = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
define('window', win);
define('document', doc);
define('navigator', win.navigator);
define('location', win.location);
define('localStorage', win.localStorage);
define('addEventListener', win.addEventListener.bind(win));
const errors = [];
const origError = console.error;
console.error = (...a) => { errors.push(a.map(String).join(' ')); origError(...a); };

after(async () => { console.error = origError; await win.happyDOM.abort(); win.close(); });

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 4000) {
  const t0 = Date.now();
  while (!fn()) { if (Date.now() - t0 > ms) throw new Error('timeout'); await sleep(10); }
}
const app = () => win.quaderno;
const firstLi = () => doc.querySelector('.sentence');
const cellByWord = (li, word) => [...li.querySelectorAll('.cell')].find(c => c.querySelector('.cell-word').textContent === word);

async function type(input, text) {
  input.focus();
  input.value = text;
  input.dispatchEvent(new win.Event('input', { bubbles: true }));
  await sleep(150);
}

test('boot: first visit creates and saves the sample notebook with real symbols', async () => {
  await import('../js/main.js');
  await until(() => app());
  assert.equal(doc.querySelector('.boot'), null, 'boot splash replaced');
  assert.equal(doc.querySelector('.nb-title').value, "Il mio quaderno dell'ospedale");
  assert.equal(doc.querySelectorAll('.page-item').length, 6);
  const li = firstLi();
  // real symbols: "male alla pancia" is one multiword symbol (mal di pancia), not a placeholder
  assert.ok(cellByWord(li, 'male alla pancia.').querySelector('svg.sym:not(.is-unknown)'));
  assert.equal(doc.querySelectorAll('.sentence svg.is-unknown').length, 0, 'every sample word has a symbol');
  app().store.flush();
  assert.ok(localStorage.getItem('caa.v1.index'), 'index saved');
  const id = JSON.parse(localStorage.getItem('caa.v1.current'));
  assert.ok(id && localStorage.getItem(`caa.v1.nb.${id}`), 'notebook saved');
  assert.deepEqual(errors, [], 'no console errors during boot');
});

test('typing "I bambini non hanno mangiato." draws plural, negation and past markers', async () => {
  const li = firstLi();
  await type(li.querySelector('.sentence-input'), 'I bambini non hanno mangiato.');
  const bambini = cellByWord(li, 'bambini');
  assert.ok(bambini.querySelector('svg.is-pl'), 'plural on bambini');
  const mangiato = cellByWord(li, 'mangiato.');
  const svg = mangiato.querySelector('svg');
  assert.ok(svg.classList.contains('is-past'), 'past on mangiato');
  assert.ok(svg.classList.contains('is-neg'), 'negation on mangiato');
  assert.ok(cellByWord(li, 'hanno').classList.contains('is-text'), 'auxiliary as text');
  const art = cellByWord(li, 'I');
  assert.ok(!art.classList.contains('is-text') && art.querySelector('svg'), 'article drawn as a symbol (default setting)');
  assert.equal(app().store.current.pages[0].sentences[0].text, 'I bambini non hanno mangiato.');
});

test('popover on the real lexicon: plural rewrite keeps the sentence correct', async () => {
  const li = firstLi();
  cellByWord(li, 'bambini').click();
  doc.querySelector('.popover [data-act="plural"]').click();
  assert.equal(app().store.current.pages[0].sentences[0].text, 'Il bambino non ha mangiato.');
  doc.querySelector('.popover [data-act="plural"]').click();
  assert.equal(app().store.current.pages[0].sentences[0].text, 'I bambini non hanno mangiato.');
  doc.querySelector('.popover').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
});

test('settings: size and colour coding change live and are saved', async () => {
  app().runCommand('settings');
  await sleep(20);
  const dlg = doc.querySelector('dialog.dlg');
  assert.ok(dlg, 'settings dialog');
  const xl = dlg.querySelector('input[name="symbolSize"][value="XL"]');
  xl.checked = true;
  xl.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(doc.getElementById('app').dataset.size, 'XL');
  const pos = dlg.querySelector('input[name="posColor"]');
  pos.checked = !pos.checked;
  pos.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(app().store.current.settings.posColor, pos.checked);
  app().store.flush();
  const saved = JSON.parse(localStorage.getItem(`caa.v1.nb.${app().store.current.id}`));
  assert.equal(saved.settings.symbolSize, 'XL');
  dlg.querySelector('form').dispatchEvent(new win.Event('submit', { cancelable: true }));
  await sleep(20);
});

test('export produces a quaderno-caa JSON file; importing it adds a notebook', async () => {
  let blob = null, filename = null;
  const origCreate = win.URL.createObjectURL;
  win.URL.createObjectURL = b => { blob = b; return 'blob:test'; };
  const origClick = win.HTMLAnchorElement.prototype.click;
  win.HTMLAnchorElement.prototype.click = function () { filename = this.download; };
  try {
    await app().runCommand('export');
  } finally {
    win.URL.createObjectURL = origCreate;
    win.HTMLAnchorElement.prototype.click = origClick;
  }
  assert.ok(blob, 'blob created');
  assert.match(filename, /^quaderno-.*\.caa\.json$/);
  const text = await blob.text();
  const data = JSON.parse(text);
  assert.equal(data.format, 'quaderno-caa');
  assert.equal(data.notebook.pages[0].sentences[0].text, 'I bambini non hanno mangiato.');

  const before = app().store.list().length;
  const input = doc.querySelector('input[type="file"]');
  assert.ok(input, 'file input present');
  Object.defineProperty(input, 'files', { value: [new win.File([text], filename, { type: 'application/json' })], configurable: true });
  input.dispatchEvent(new win.Event('change', { bubbles: true }));
  await until(() => app().store.list().length === before + 1);
  assert.equal(doc.querySelector('.nb-title').value, "Il mio quaderno dell'ospedale");
  assert.equal(firstLi().querySelector('.sentence-input').value, 'I bambini non hanno mangiato.');
});

test('board and pain pages of the sample notebook use real symbols and faces', async () => {
  const open = title => [...doc.querySelectorAll('.page-item')].find(li => li.querySelector('.page-name').textContent === title).querySelector('.page-open').click();
  open('Ho bisogno di…');
  const cells = doc.querySelectorAll('.page-body button.board-item');
  assert.equal(cells.length, 12);
  assert.equal(doc.querySelectorAll('.page-body .board-item.is-unknown').length, 0, 'every template word has its symbol');
  const nurse = [...cells].find(c => c.querySelector('.board-label').textContent === 'infermiera');
  assert.match(nurse.getAttribute('aria-label'), /Ho bisogno dell'infermiera/);
  open('Il mio dolore');
  assert.equal(doc.querySelectorAll('.page-body .pain-btn .pain-face svg').length, 6);
  open('Come mi sento');
  assert.deepEqual(errors, [], 'no console errors');
});

test('child mode: enters with big symbols, tapping highlights the sentence, Escape exits', async () => {
  doc.querySelector('[data-ref="kidBtn"]').click();
  await sleep(20);
  assert.ok(doc.getElementById('app').classList.contains('kid-on'));
  const kid = doc.querySelector('.kid-sentence');
  assert.ok(kid, 'kid sentences shown');
  assert.ok(kid.querySelector('svg.sym'), 'symbols in child mode');
  kid.click();
  assert.ok(kid.classList.contains('is-chosen'), 'the tapped sentence is highlighted');
  assert.equal(kid.getAttribute('aria-current'), 'true');
  kid.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await sleep(20);
  assert.ok(!doc.getElementById('app').classList.contains('kid-on'));
  assert.deepEqual(errors, [], 'no console errors');
});
