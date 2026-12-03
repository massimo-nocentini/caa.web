// "Analisi logica" in the editor (happy-dom, real symbols and grammar): the setting groups
// the cells of each strip by role, with a labelled bracket under each group.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import { Store, memoryStorage, DEFAULT_SETTINGS } from '../js/notebook/store.js';
import { createApp, TYPE_DEBOUNCE } from '../js/notebook/ui.js';
import { buildLexicon } from '../js/grammar/it.js';
import { ALL, CATEGORIES, BY_ID } from '../js/symbols/registry.js';

const lexicon = buildLexicon(ALL);
const registry = { ALL, CATEGORIES, BY_ID };
const wait = (ms = TYPE_DEBOUNCE + 30) => new Promise(r => setTimeout(r, ms));

async function mount(t) {
  const win = new Window({ url: 'http://localhost/', width: 1280, height: 900 });
  const doc = win.document;
  doc.body.innerHTML = '<div id="app"></div>';
  const store = new Store({ storage: memoryStorage(), debounceMs: 5 });
  store.init();
  const app = createApp(doc.getElementById('app'), { store, lexicon, registry, speech: null });
  t.after(async () => { store.flush(); await win.happyDOM.abort(); win.close(); });
  return { win, doc, app, store };
}

async function type(win, input, text) {
  input.focus();
  input.value = text;
  input.dispatchEvent(new win.Event('input', { bubbles: true }));
  await wait();
}

const groups = li => [...li.querySelectorAll('.strip > .role-group')];
const marked = li => groups(li).filter(g => g.dataset.role).map(g => {
  if (g.dataset.implied) return `S(${g.dataset.implied})`;
  const words = [...g.querySelectorAll('.cell-word')].map(w => w.textContent.replace(/[.!?]$/, '')).join(' ');
  return `${g.dataset.role}[${words}]`;
});

test('logicalAnalysis is off by default and survives the settings validation', () => {
  assert.equal(DEFAULT_SETTINGS.logicalAnalysis, false);
  const store = new Store({ storage: memoryStorage(), debounceMs: 5 });
  store.init();
  assert.equal(store.updateSettings({ logicalAnalysis: true }).logicalAnalysis, true);
  assert.equal(store.updateSettings({ logicalAnalysis: false }).logicalAnalysis, false);
  assert.equal(store.updateSettings({ logicalAnalysis: 'yes' }).logicalAnalysis, false, 'non-boolean → default');
});

test('off: plain strips; the settings checkbox turns on labelled role brackets', async t => {
  const { win, doc, store } = await mount(t);
  const li = doc.querySelector('.sentence');
  await type(win, li.querySelector('.sentence-input'), 'Oggi la mamma mi porta il gioco in ospedale.');
  assert.equal(li.querySelectorAll('.role-group').length, 0, 'no brackets by default');
  const btn = doc.querySelector('[data-ref="rolesBtn"]');
  assert.equal(btn.getAttribute('aria-pressed'), 'false');

  // settings dialog: checkbox + legend
  doc.querySelector('[data-ref="menuBtn"]').click();
  doc.querySelector('[data-cmd="settings"]').click();
  await wait(10);
  const dlg = doc.querySelector('dialog.dlg');
  const box = dlg.querySelector('input[name="logicalAnalysis"]');
  assert.ok(box, 'checkbox in the settings dialog');
  assert.equal(box.checked, false);
  assert.match(dlg.querySelector(`label[for="${box.id}"]`).textContent, /Analisi logica/);
  const legend = [...dlg.querySelectorAll('.role-legend .role-key')].map(li => li.textContent);
  assert.equal(legend.length, 13);
  assert.ok(legend.some(x => /Soggetto/.test(x)) && legend.some(x => /Complemento di luogo/.test(x)));
  box.checked = true;
  box.dispatchEvent(new win.Event('change', { bubbles: true }));
  assert.equal(store.current.settings.logicalAnalysis, true);
  dlg.querySelector('.btn-primary').click();

  const li2 = doc.querySelector('.sentence');
  assert.ok(li2.querySelector('.strip').classList.contains('has-roles'));
  assert.deepEqual(marked(li2), ['CTe[Oggi]', 'S[la mamma]', 'PV[mi porta]', 'CO[il gioco]', 'CL[in ospedale]']);
  // every top-level child is a group (cells on top, bracket below), so words share a baseline
  for (const g of groups(li2)) {
    assert.ok(g.querySelector(':scope > .role-cells'), 'cells wrapper');
    assert.ok(g.querySelector(':scope > .role-mark'), 'bracket');
  }
  const tags = [...li2.querySelectorAll('.role-group[data-role] .role-tag')].map(x => x.textContent);
  assert.deepEqual(tags, ['C. tempo', 'Sogg.', 'Pred. verb.', 'C. oggetto', 'C. luogo'], 'a text label on every bracket');
  const subj = li2.querySelector('.role-group[data-role="S"]');
  assert.equal(subj.getAttribute('role'), 'group');
  assert.equal(subj.getAttribute('aria-label'), 'Soggetto: la mamma');
  assert.equal(doc.querySelector('[data-ref="rolesBtn"]').getAttribute('aria-pressed'), 'true');
  assert.ok(doc.getElementById('app').classList.contains('roles-on'));
});

test('implied subject chip, live update while typing, cells stay interactive, toolbar toggle', async t => {
  const { win, doc, store, app } = await mount(t);
  const btn = doc.querySelector('[data-ref="rolesBtn"]');
  btn.click();
  assert.equal(store.current.settings.logicalAnalysis, true);
  const li = doc.querySelector('.sentence');
  const input = li.querySelector('.sentence-input');
  await type(win, input, 'Mangio la pasta con la forchetta.');
  const chip = li.querySelector('.role-group.is-implied');
  assert.ok(chip, 'implied subject chip');
  assert.equal(chip.querySelector('.role-implied').textContent, '(io)');
  assert.equal(chip.getAttribute('aria-label'), 'Soggetto sottinteso: io');
  assert.equal(chip.nextElementSibling.dataset.role, 'PV', 'chip right before the predicate');
  assert.deepEqual(marked(li), ['S(io)', 'PV[Mangio]', 'CO[la pasta]', 'CM[con la forchetta]']);

  await type(win, input, 'Il dottore è gentile.');
  assert.deepEqual(marked(li), ['S[Il dottore]', 'PN[è gentile]']);

  // cells are still buttons with one tab stop; clicking one opens the popover
  const cells = [...li.querySelectorAll('button.cell')];
  assert.equal(cells.filter(b => b.tabIndex === 0).length, 1);
  cells[1].click();
  assert.ok(doc.querySelector('.popover'), 'popover opens from a grouped cell');
  app.popover.close(false);

  // a sentence with no verb: every cell in an unmarked group, nothing labelled
  await type(win, input, 'Ciao mamma!');
  assert.deepEqual(marked(li), []);
  assert.ok(groups(li).every(g => g.classList.contains('role-none')));

  btn.click();
  assert.equal(store.current.settings.logicalAnalysis, false);
  assert.equal(doc.querySelector('.sentence').querySelectorAll('.role-group').length, 0, 'toolbar toggles it off');
  assert.equal(btn.getAttribute('aria-pressed'), 'false');
});

test('print view carries the brackets; child mode never shows them', async t => {
  const { win, doc, app } = await mount(t);
  doc.querySelector('[data-ref="rolesBtn"]').click();
  const li = doc.querySelector('.sentence');
  await type(win, li.querySelector('.sentence-input'), 'Ho dato il disegno all\'infermiera.');
  app.runCommand('print');
  await wait(10);
  const printed = doc.querySelector('.print-root');
  assert.ok(printed.querySelector('.strip.has-roles .role-group[data-role="CT"] .role-tag'), 'brackets in print');
  assert.ok(printed.querySelector('.role-group.is-implied'), 'implied subject in print');

  app.kid.enter();
  await wait(10);
  const kid = doc.querySelector('.kid');
  assert.ok(kid, 'child mode open');
  assert.equal(kid.querySelectorAll('.role-group, .role-mark').length, 0, 'no analysis in child mode');
});
