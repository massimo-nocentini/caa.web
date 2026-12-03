// Board ("Tabella") and pain scale ("Scala del dolore") pages in the editor, child mode
// and print (happy-dom, mock lexicon + mock symbols).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import { Store, memoryStorage } from '../js/notebook/store.js';
import { createApp } from '../js/notebook/ui.js';
import { lexicon, REGISTRY } from './fixtures/mock-lexicon.mjs';

const wait = (ms = 20) => new Promise(r => setTimeout(r, ms));

async function mount(t) {
  const win = new Window({ url: 'http://localhost/', width: 1280, height: 900 });
  const doc = win.document;
  doc.body.innerHTML = '<div id="app"></div>';
  const store = new Store({ storage: memoryStorage(), debounceMs: 5 });
  store.init();
  const app = createApp(doc.getElementById('app'), { store, lexicon, registry: REGISTRY });
  t.after(async () => { store.flush(); await win.happyDOM.abort(); win.close(); });
  return { win, doc, app, store };
}

const key = (win, el, k) => el.dispatchEvent(new win.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
const submit = (win, dlg) => dlg.querySelector('form').dispatchEvent(new win.Event('submit', { cancelable: true }));
const pageOf = (store, type) => store.current.pages.find(p => p.type === type);
function openPage(doc, store, type) {
  const p = pageOf(store, type);
  [...doc.querySelectorAll('.page-item')].find(li => li.dataset.pid === p.id).querySelector('.page-open').click();
  return p;
}
/** The message banner (large phrase for the communication partner, polite live region). */
function banner(root) {
  const el = root.querySelector('.say-banner');
  assert.ok(el, 'message banner');
  assert.equal(el.getAttribute('aria-live'), 'polite');
  return el;
}
const undoToast = doc => [...doc.querySelectorAll('.toast button')].find(b => b.textContent === 'Annulla');

test('page list shows an icon (and a spoken name) for each page type', async t => {
  const { doc } = await mount(t);
  const items = [...doc.querySelectorAll('.page-item')];
  assert.deepEqual(items.map(li => li.querySelector('.page-type').className.split(' ')[1]),
    ['type-sentences', 'type-sentences', 'type-sentences', 'type-sentences', 'type-board', 'type-pain']);
  assert.match(items[4].querySelector('.page-open').textContent, /\(tabella\)/);
  assert.match(items[5].querySelector('.page-open').textContent, /\(scala del dolore\)/);
});

test('board page: big grid of symbols; a tap highlights the cell and shows the phrase in the banner', async t => {
  const { win, doc, store } = await mount(t);
  const p = openPage(doc, store, 'board');
  assert.equal(doc.querySelector('[data-ref="sentences"]').hidden, true, 'no sentences on a board page');
  const grid = doc.querySelector('.page-body .board-grid');
  assert.ok(grid);
  assert.equal(grid.dataset.cols, '4');
  const cells = grid.querySelectorAll('button.board-item');
  assert.equal(cells.length, p.board.items.length);
  const acqua = [...cells].find(c => c.querySelector('.board-label').textContent === 'acqua');
  assert.ok(acqua.classList.contains('pos-noun'), 'POS class for the colour key');
  assert.ok(acqua.querySelector('svg.sym'));
  assert.ok(grid.querySelector('.board-item.is-unknown'), 'symbols missing from this registry get a placeholder');
  assert.match(acqua.getAttribute('aria-label'), /Ho bisogno dell'acqua/);
  const msg = banner(doc.querySelector('.page-body'));
  assert.ok(msg.classList.contains('is-empty'), 'a hint until something is tapped');
  assert.equal(msg.textContent, 'Tocca un simbolo: la frase compare qui.');
  acqua.click();
  assert.equal(msg.textContent, "Ho bisogno dell'acqua", 'the phrase, in large text');
  assert.ok(!msg.classList.contains('is-empty'));
  assert.ok(acqua.classList.contains('is-chosen'), 'the cell lights up');
  assert.equal(acqua.getAttribute('aria-current'), 'true');
  const prefixChip = doc.querySelector('.board-prefix');
  prefixChip.click();
  assert.equal(msg.textContent, 'Ho bisogno di…');
  assert.ok(prefixChip.classList.contains('is-chosen'));
  assert.ok(!acqua.classList.contains('is-chosen'), 'one choice at a time');
  assert.equal(acqua.getAttribute('aria-current'), null);
  // keyboard: arrows move between cells
  cells[0].focus();
  key(win, cells[0], 'ArrowRight');
  assert.ok(doc.activeElement === cells[1]);
  key(win, cells[1], 'ArrowDown');
  assert.ok(doc.activeElement === cells[5]);
  key(win, cells[5], 'Home');
  assert.ok(doc.activeElement === cells[0]);
});

test('board edit mode: move, edit word and phrase, remove with undo, prefix and columns', async t => {
  const { win, doc, store } = await mount(t);
  const p = openPage(doc, store, 'board');
  const items = p.board.items;
  const ids = items.map(i => i.id);
  const toggle = doc.querySelector('.board-edit-toggle');
  assert.equal(toggle.getAttribute('aria-pressed'), 'false');
  assert.equal(doc.querySelector('.board-tools'), null);
  toggle.click();
  assert.equal(doc.querySelector('.board-edit-toggle').getAttribute('aria-pressed'), 'true');
  assert.equal(doc.querySelectorAll('.board-slot').length, items.length);
  const tool = (iid, act) => [...doc.querySelectorAll(`[data-bact="${act}"]`)].find(b => b.dataset.iid === iid);
  assert.ok(tool(ids[0], 'left').disabled, 'the first cannot move left');

  tool(ids[0], 'right').click();
  assert.deepEqual(p.board.items.slice(0, 2).map(i => i.id), [ids[1], ids[0]]);
  assert.ok(doc.activeElement === tool(ids[0], 'right'), 'focus follows the moved item');

  tool(ids[0], 'edit-item').click();
  await wait();
  const dlg = doc.querySelector('dialog.dlg');
  assert.ok(dlg, 'edit dialog');
  const [label, say] = dlg.querySelectorAll('input[type="text"]');
  assert.equal(dlg.querySelector(`label[for="${say.id}"]`).textContent, 'Frase mostrata (vuota = automatica)');
  assert.equal(label.value, 'acqua');
  assert.equal(say.placeholder, "Ho bisogno dell'acqua", 'the automatic phrase is shown');
  label.value = 'acqua fresca';
  say.value = 'Posso avere un bicchiere d’acqua?';
  submit(win, dlg);
  await wait();
  const it = store.boardItem(p.id, ids[0]);
  assert.equal(it.label, 'acqua fresca');
  assert.equal(it.say, 'Posso avere un bicchiere d’acqua?');
  [...doc.querySelectorAll('button.board-item')].find(b => b.dataset.iid === ids[0]).click();
  assert.equal(banner(doc).textContent, 'Posso avere un bicchiere d’acqua?');

  const n = p.board.items.length;
  tool(ids[2], 'remove').click();
  assert.equal(p.board.items.length, n - 1);
  assert.ok(!p.board.items.some(i => i.id === ids[2]));
  assert.notEqual(doc.activeElement.tagName, 'INPUT', 'no keyboard pops up after a tap');
  undoToast(doc).click();
  assert.equal(p.board.items.length, n);
  assert.equal(p.board.items[2].id, ids[2], 'back in its place');

  const prefix = doc.querySelector('.board-prefix-input');
  prefix.value = 'Mi piace';
  prefix.dispatchEvent(new win.Event('input', { bubbles: true }));
  assert.equal(p.board.prefix, 'Mi piace');
  assert.equal(doc.activeElement === prefix || prefix.isConnected, true, 'the field is not rebuilt while typing');
  assert.match(doc.querySelector('.board-prefix-text').textContent, /^Mi piace…$/);
  assert.equal(banner(doc).textContent, 'Posso avere un bicchiere d’acqua?', 'the chosen phrase stays while editing');
  const palla = store.addBoardItem(p.id, { entryId: 'palla', label: 'palla' });
  doc.querySelector('.board-edit-toggle').click(); // redraw (leave edit mode)
  const pallaCell = [...doc.querySelectorAll('button.board-item')].find(b => b.dataset.iid === palla.id);
  pallaCell.click();
  assert.equal(banner(doc).textContent, 'Mi piace la palla');
  assert.ok(pallaCell.classList.contains('is-chosen'));

  doc.querySelector('.board-edit-toggle').click();
  const six = doc.querySelector('.board-cols input[value="6"]');
  six.checked = true;
  six.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(p.board.cols, 6);
  assert.equal(doc.querySelector('.board-grid').dataset.cols, '6');
});

test('the symbol picker adds to the board on a board page, never to a sentence', async t => {
  const { doc, store } = await mount(t);
  const p = openPage(doc, store, 'board');
  const before = JSON.stringify(store.current.pages.filter(x => !x.type));
  const n = p.board.items.length;
  doc.querySelector('[data-ref="symbolsBtn"]').click();
  doc.getElementById('picker').querySelector('.pick[data-id="casa"]').click();
  assert.equal(p.board.items.length, n + 1);
  assert.deepEqual({ ...p.board.items.at(-1), id: 'x' }, { id: 'x', entryId: 'casa', label: 'casa' });
  assert.equal(JSON.stringify(store.current.pages.filter(x => !x.type)), before, 'sentences untouched');
  assert.equal(doc.querySelector('.board-edit-toggle').getAttribute('aria-pressed'), 'true', 'edit mode on to arrange it');
  assert.ok([...doc.querySelectorAll('button.board-item')].some(b => b.querySelector('.board-label').textContent === 'casa'));
  // on a pain page the picker explains instead of failing
  openPage(doc, store, 'pain');
  doc.querySelector('[data-ref="symbolsBtn"]').click();
  doc.getElementById('picker').querySelector('.pick[data-id="casa"]').click();
  assert.ok([...doc.querySelectorAll('.toast-msg')].some(m => /non si aggiungono simboli/.test(m.textContent)));
});

test('"Nuova pagina" asks the type; board templates skip symbols missing from the registry', async t => {
  const { win, doc, store } = await mount(t);
  doc.querySelector('[data-ref="addPageBtn"]').click();
  await wait();
  let dlg = doc.querySelector('dialog.dlg');
  const types = [...dlg.querySelectorAll('.type-group:not(.tpl-group) input')].map(i => i.value);
  assert.deepEqual(types, ['sentences', 'board', 'pain']);
  const tpl = dlg.querySelector('.tpl-group');
  assert.equal(tpl.hidden, true, 'templates only for a board');
  const board = dlg.querySelector('input[value="board"]');
  board.checked = true;
  board.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(tpl.hidden, false);
  assert.deepEqual([...tpl.querySelectorAll('input')].map(i => i.value), ['bisogno', 'sento', 'male', 'giocare', 'giochiamo', 'vuota']);
  const giocare = tpl.querySelector('input[value="giocare"]');
  giocare.checked = true;
  submit(win, dlg);
  await wait();
  const p = store.current.pages.at(-1);
  assert.equal(p.type, 'board');
  assert.equal(p.title, 'Voglio giocare con…');
  assert.deepEqual(p.board.items.map(i => i.entryId), ['palla'], 'only the symbols this registry has');
  assert.equal(doc.querySelector('.page-item.is-current .page-name').textContent, 'Voglio giocare con…');
  assert.ok(doc.querySelector('.page-body .board-grid'));

  // empty board: opens in edit mode
  doc.querySelector('[data-ref="addPageBtn"]').click();
  await wait();
  dlg = doc.querySelector('dialog.dlg');
  dlg.querySelector('input[value="board"]').checked = true;
  dlg.querySelector('.tpl-group input[value="vuota"]').checked = true;
  submit(win, dlg);
  await wait();
  assert.equal(store.current.pages.at(-1).board.items.length, 0);
  assert.equal(doc.querySelector('.board-edit-toggle').getAttribute('aria-pressed'), 'true');
  assert.match(doc.querySelector('.board-empty').textContent, /Aggiungi un simbolo/);

  // pain page
  doc.querySelector('[data-ref="addPageBtn"]').click();
  await wait();
  dlg = doc.querySelector('dialog.dlg');
  dlg.querySelector('input[value="pain"]').checked = true;
  submit(win, dlg);
  await wait();
  assert.equal(store.current.pages.at(-1).type, 'pain');
  assert.ok(doc.querySelector('.page-body .pain-scale'));

  // cancel: nothing is added
  const n = store.current.pages.length;
  doc.querySelector('[data-ref="addPageBtn"]').click();
  await wait();
  key(win, doc.querySelector('dialog.dlg'), 'Escape');
  await wait();
  assert.equal(store.current.pages.length, n);
});

test('pain page: 0–10 scale with faces, tap shows the phrase, «Segna» logs with undo, diary list and chart', async t => {
  const { doc, store } = await mount(t);
  const p = openPage(doc, store, 'pain');
  const view = doc.querySelector('.page-body .pain-view');
  assert.match(view.querySelector('.pain-disclaimer').textContent, /non sostituisce la valutazione del personale sanitario/);
  const btns = [...view.querySelectorAll('button.pain-btn')];
  assert.deepEqual(btns.map(b => b.dataset.value), ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
  assert.deepEqual(btns.filter(b => b.querySelector('.pain-face svg')).map(b => b.dataset.value), ['0', '2', '4', '6', '8', '10']);
  assert.equal(btns[6].querySelector('.pain-label').textContent, 'Ancora di più');
  assert.equal(btns[6].getAttribute('aria-label'), '6: Ancora di più');
  const mark = view.querySelector('.pain-mark');
  assert.ok(mark.disabled, 'nothing to log before choosing');
  assert.ok(view.querySelector('.pain-empty'));

  const msg = banner(view);
  assert.equal(msg.textContent, 'Tocca un numero: la frase compare qui.');
  btns[6].click();
  assert.equal(msg.textContent, 'Il mio dolore è 6: ancora di più.');
  assert.ok(!msg.classList.contains('is-empty'));
  assert.equal(btns[6].getAttribute('aria-pressed'), 'true');
  assert.ok(btns[6].classList.contains('is-selected'));
  assert.equal(btns[5].getAttribute('aria-pressed'), 'false');
  assert.equal(mark.disabled, false);
  assert.match(mark.textContent, /Segna 6/);
  view.querySelector('.pain-note-input').value = 'dopo la puntura';
  mark.click();
  assert.equal(p.pain.log.length, 1);
  assert.equal(p.pain.log[0].value, 6);
  assert.equal(p.pain.log[0].note, 'dopo la puntura');
  assert.ok(Math.abs(p.pain.log[0].t - Date.now()) < 5000);
  const rows = doc.querySelectorAll('.pain-list .pain-row');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].querySelector('.pain-val').textContent, '6');
  assert.match(rows[0].querySelector('.pain-what').textContent, /Ancora di più.*dopo la puntura/);
  assert.ok(rows[0].querySelector('.pain-mini svg'));
  assert.ok(doc.querySelector('.pain-chart svg'), 'chart of the last 24 hours');
  assert.ok(doc.querySelector('.pain-mark').disabled, 'the choice is reset after logging');
  assert.ok(banner(doc).classList.contains('is-empty'), 'and so is the banner');

  undoToast(doc).click();
  assert.equal(p.pain.log.length, 0, 'undo removes it');
  assert.equal(doc.querySelectorAll('.pain-list .pain-row').length, 0);

  // two entries, most recent first; delete with undo
  store.addPainEntry(p.id, { value: 2, t: Date.now() - 3600e3 });
  store.addPainEntry(p.id, { value: 8 });
  openPage(doc, store, 'board');
  openPage(doc, store, 'pain');
  assert.deepEqual([...doc.querySelectorAll('.pain-list .pain-val')].map(v => v.textContent), ['8', '2']);
  doc.querySelector('.pain-list [data-pact="del"]').click();
  assert.deepEqual(p.pain.log.map(e => e.value), [2]);
  undoToast(doc).click();
  assert.deepEqual(p.pain.log.map(e => e.value), [2, 8]);
});

test('child mode: board cells and pain scale show their phrase in the banner; nothing is edited or logged', async t => {
  const { win, doc, store } = await mount(t);
  const board = openPage(doc, store, 'board');
  doc.querySelector('[data-ref="kidBtn"]').click();
  const kid = doc.querySelector('.kid');
  assert.ok(kid.querySelector('.kid-board'));
  const cells = kid.querySelectorAll('button.board-item');
  assert.equal(cells.length, board.board.items.length);
  assert.ok(doc.activeElement === cells[0], 'focus on the first cell');
  assert.equal(kid.querySelectorAll('input, .board-tools, .board-edit-toggle').length, 0, 'no editing');
  const msg = banner(kid);
  assert.ok(msg.compareDocumentPosition(kid.querySelector('.kid-board')) & 4, 'the banner is above the grid');
  cells[0].click();
  assert.equal(msg.textContent, "Ho bisogno dell'acqua");
  assert.ok(cells[0].classList.contains('is-chosen'));
  assert.equal(cells[0].getAttribute('aria-current'), 'true');
  cells[1].click();
  assert.ok(!cells[0].classList.contains('is-chosen'));
  assert.ok(cells[1].classList.contains('is-chosen'));
  kid.querySelector('[data-go="1"]').click();
  const pain = pageOf(store, 'pain');
  const btns = kid.querySelectorAll('button.pain-btn');
  assert.equal(btns.length, 11);
  btns[10].click();
  assert.equal(banner(kid).textContent, 'Il mio dolore è 10: il più forte che ci sia.');
  assert.equal(btns[10].getAttribute('aria-pressed'), 'true');
  assert.equal(pain.pain.log.length, 0, 'child mode never writes the diary');
  key(win, kid, 'Escape');
  assert.equal(doc.querySelector('.kid'), null);
  assert.equal(doc.querySelector('.page-item.is-current .page-name').textContent, 'Il mio dolore');
});

test('print: boards as a grid of cards, the pain page as scale + diary', async t => {
  const { win, doc, app, store } = await mount(t);
  win.print = () => {};
  const pain = pageOf(store, 'pain');
  store.addPainEntry(pain.id, { value: 4, note: 'pomeriggio' });
  await app.runCommand('print');
  const board = doc.querySelector('.print-root .print-page.print-board');
  assert.ok(board);
  assert.equal(board.querySelector('.print-prefix').textContent, 'Ho bisogno di…');
  const grid = board.querySelector('.board-grid.print-board');
  assert.equal(grid.dataset.cols, '4');
  assert.equal(grid.querySelectorAll('span.board-item').length, pageOf(store, 'board').board.items.length);
  const pp = doc.querySelector('.print-root .print-page.print-pain');
  assert.equal(pp.querySelectorAll('.pain-scale .pain-btn').length, 11);
  assert.match(pp.querySelector('.print-disclaimer').textContent, /non sostituisce/);
  const rows = pp.querySelectorAll('.print-pain-log tbody tr');
  assert.equal(rows.length, 1);
  assert.match(rows[0].textContent, /4.*Un po' di più.*pomeriggio/);
  assert.equal(doc.querySelectorAll('.print-root button, .print-root input').length, 0);
  // an empty board is not printed
  store.current.pages.find(p => p.type === 'board').board.items.length = 0;
  await app.runCommand('print');
  assert.equal(doc.querySelector('.print-root .print-page.print-board'), null);
});

test('hostile imported board and pain data render safely', async t => {
  const { doc, app, store } = await mount(t);
  store.importText(JSON.stringify({
    title: 'Ostile',
    pages: [
      { id: 'b"]1', type: 'board', title: '<img src=x onerror=alert(1)>', board: { prefix: '<b>Ho</b>', cols: '4', items: [{ id: 'x"]', entryId: 'palla', label: '<script>alert(1)</script>' }, { entryId: '../../etc', label: 'casa' }] } },
      { id: 'p"]2', type: 'pain', pain: { log: [{ t: Date.now(), value: 99, note: '<img src=x onerror=alert(1)>' }] } },
    ],
  }));
  app.renderAll();
  assert.equal(doc.querySelectorAll('.board-grid button.board-item').length, 2);
  assert.equal(doc.querySelector('.page-body script, .page-body img'), null, 'labels are text, never markup');
  assert.equal(doc.querySelector('.board-label').textContent, '<script>alert(1)</script>');
  openPage(doc, store, 'pain');
  assert.equal(doc.querySelector('.pain-list .pain-val').textContent, '10');
  assert.equal(doc.querySelector('.page-body img'), null);
});
