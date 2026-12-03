// "Informazioni" page (happy-dom): opened from the Menu, consulted sources kept apart
// from general design references, safe external links, close/Escape, printing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import { Store, memoryStorage } from '../js/notebook/store.js';
import { createApp } from '../js/notebook/ui.js';
import { buildLexicon } from '../js/grammar/it.js';
import { ALL, CATEGORIES, BY_ID } from '../js/symbols/registry.js';
import {
  SOURCE_GROUPS, DESIGN_REFERENCES, TEXT_SECTIONS, ACCESS, CONSULTED, allSources, sourceById,
} from '../js/notebook/info-content.js';
import { infoStats } from '../js/notebook/info.js';

const lexicon = buildLexicon(ALL);
const registry = { ALL, CATEGORIES, BY_ID };
const wait = (ms = 20) => new Promise(r => setTimeout(r, ms));
const HTTP = /^https?:\/\/[^\s]+$/;
// Italian notes: some common Italian function word, and no common English one.
const ITALIAN = /(^|[\s(«])(il|lo|la|i|le|gli|di|dei|del|della|delle|a|da|in|per|che|con|un|una|sono|e|non|solo)(?=[\s,.:;»)])/i;
const ENGLISH = /\b(the|and|of|with|used|only|for)\b/i;

async function mount(t) {
  const win = new Window({ url: 'http://localhost/', width: 1280, height: 900 });
  const doc = win.document;
  doc.body.innerHTML = '<div id="app"></div>';
  const store = new Store({ storage: memoryStorage(), debounceMs: 5 });
  store.init();
  const app = createApp(doc.getElementById('app'), { store, lexicon, registry });
  t.after(async () => { store.flush(); await win.happyDOM.abort(); win.close(); });
  return { win, doc, app, store, root: doc.getElementById('app') };
}

async function openInfo(doc) {
  doc.querySelector('[data-ref="menuBtn"]').click();
  const item = doc.querySelector('[data-cmd="info"]');
  assert.equal(item.textContent, 'Informazioni');
  item.click();
  await wait();
  return doc.querySelector('.info');
}

test('info content: at least 50 consulted sources, each with title, http(s) url and an Italian note', () => {
  const all = allSources();
  assert.ok(all.length >= 50, `${all.length} sources`);
  assert.equal(new Set(all.map(s => s.id)).size, all.length, 'unique ids');
  assert.equal(new Set(all.map(s => s.url)).size, all.length, 'no source listed twice');
  for (const s of all) {
    assert.ok(typeof s.title === 'string' && s.title.trim().length > 3, s.id);
    assert.match(s.url, HTTP, s.id);
    assert.ok(typeof s.note === 'string' && s.note.trim().length > 10, s.id);
    assert.doesNotMatch(s.note, ENGLISH, `${s.id}: note not in English`);
    if (s.access) assert.ok(ACCESS[s.access], `${s.id}: known access label`);
  }
  // (short notes can be bare word lists: most, not all, must show an Italian function word)
  assert.ok(all.filter(s => ITALIAN.test(s.note)).length >= all.length * 0.8, 'notes in Italian');
  assert.ok(SOURCE_GROUPS.length >= 5);
  for (const g of SOURCE_GROUPS) {
    assert.ok(g.title && g.sources.length > 0, `group ${g.id} not empty`);
  }
  // the nuance of partial reading is kept
  assert.ok(all.filter(s => s.access === 'summary').length >= 10);
  assert.ok(all.some(s => s.access === 'description'));
  assert.match(CONSULTED.label, /dicembre 2026/);
  // design references point to real consulted sources; links are http(s)
  for (const d of DESIGN_REFERENCES) {
    for (const id of d.seeAlso || []) assert.ok(sourceById(id), `${d.id} → ${id}`);
    for (const l of d.links || []) assert.match(l.url, HTTP);
  }
  for (const s of TEXT_SECTIONS) for (const l of s.links || []) assert.match(l.url, HTTP);
});

test('the Menu opens «Informazioni» with every section, source and runtime counts', async t => {
  const { doc, root } = await mount(t);
  const info = await openInfo(doc);
  assert.ok(info, 'full-screen view');
  assert.equal(info.getAttribute('role'), 'dialog');
  assert.equal(info.getAttribute('aria-modal'), 'true');
  assert.equal(info.getAttribute('aria-labelledby'), 'info-title');
  assert.ok(root.classList.contains('info-on'), 'the notebook behind is hidden');
  assert.ok(doc.activeElement === info.querySelector('.info-title'), 'focus on the title');

  const titles = [...info.querySelectorAll('.info-sec-title')].map(x => x.textContent);
  assert.deepEqual(titles, ['Fonti consultate per il vocabolario', 'Riferimenti di progettazione',
    'Come sono stati creati i simboli', 'Carattere', 'Privacy', 'Avvertenze']);

  const groups = [...info.querySelectorAll('.info-group')];
  assert.equal(groups.length, SOURCE_GROUPS.length);
  for (const [i, g] of groups.entries()) {
    const n = g.querySelectorAll('.info-source').length;
    assert.ok(n > 0);
    assert.equal(n, SOURCE_GROUPS[i].sources.length);
    assert.equal(g.querySelector('.info-count').textContent, `(${n})`);
  }
  assert.equal(info.querySelectorAll('.info-source').length, allSources().length);
  const summary = info.querySelector('.info-source[data-id="childes-antelmi"] .info-access');
  assert.equal(summary.textContent, ACCESS.description);
  assert.match(info.querySelector('[data-sec="fonti"]').textContent, /dicembre 2026/);

  // design references are declared as general, not consulted
  assert.match(info.querySelector('[data-sec="progettazione"] .info-callout').textContent,
    /Riferimenti generali, non documenti consultati per questo progetto/);
  assert.match(info.querySelector('[data-ref="dolore"]').textContent, /non è uno strumento clinico validato/);
  // symbols: original drawings, no copied sets
  assert.match(info.querySelector('[data-sec="simboli"]').textContent, /Nessun simbolo è copiato da Widgit, ARASAAC, PCS/);
  // counts computed from the registry
  const stats = infoStats(registry);
  assert.equal(stats.symbols, ALL.length);
  assert.match(info.querySelector('.info-stats').textContent, new RegExp(`${ALL.length} simboli in ${stats.categories} categorie`));
});

test('external links open in a new tab with rel="noopener noreferrer"', async t => {
  const { doc } = await mount(t);
  const info = await openInfo(doc);
  const ext = [...info.querySelectorAll('a[href^="http"]')];
  assert.ok(ext.length >= allSources().length);
  for (const a of ext) {
    assert.equal(a.getAttribute('target'), '_blank', a.getAttribute('href'));
    assert.equal(a.getAttribute('rel'), 'noopener noreferrer', a.getAttribute('href'));
  }
  for (const s of allSources()) {
    const a = info.querySelector(`.info-source[data-id="${s.id}"] a`);
    assert.equal(a.getAttribute('href'), s.url);
  }
  // every other link is an in-page jump
  for (const a of info.querySelectorAll('a:not([href^="http"])')) assert.match(a.getAttribute('href'), /^#info-/);
  for (const href of ['https://fonts.google.com/specimen/Google+Sans+Flex', 'https://openfontlicense.org']) {
    assert.ok(info.querySelector(`[data-sec="carattere"] a[href="${href}"]`), href);
  }
});

test('Escape and the close button close it and give focus back to the Menu button', async t => {
  const { win, doc, root } = await mount(t);
  const info = await openInfo(doc);
  info.querySelector('.info-sources a').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  assert.equal(doc.querySelector('.info'), null);
  assert.ok(!root.classList.contains('info-on'));
  assert.ok(doc.activeElement === doc.querySelector('[data-ref="menuBtn"]'), 'focus back to the Menu button');

  const again = await openInfo(doc);
  again.querySelector('.info-close').click();
  assert.equal(doc.querySelector('.info'), null);
  assert.ok(doc.activeElement === doc.querySelector('[data-ref="menuBtn"]'));
});

test('«Stampa le informazioni» prints only this page', async t => {
  const { win, doc, app, root } = await mount(t);
  let printed = 0;
  win.print = () => { printed++; };
  const info = await openInfo(doc);
  const btn = info.querySelector('.info-print');
  assert.match(btn.textContent, /Stampa le informazioni/);
  btn.click();
  assert.equal(printed, 1);
  assert.ok(root.classList.contains('printing-info'), 'print class on');
  const pr = doc.querySelector('.print-root');
  assert.equal(pr.children.length, 1);
  const section = pr.querySelector('.print-info');
  assert.ok(section);
  assert.equal(pr.querySelector('.print-page'), null, 'no notebook pages');
  assert.equal(section.querySelector('.print-title').textContent, 'Informazioni');
  assert.equal(section.querySelectorAll('.info-source').length, allSources().length);
  assert.equal(section.querySelectorAll('[id]').length, 0, 'no duplicate ids in the print copy');
  win.dispatchEvent(new win.Event('afterprint'));
  assert.ok(!root.classList.contains('printing-info'), 'print class off after printing');
  assert.equal(pr.children.length, 0);

  // Ctrl+P while the page is open prints it too
  win.dispatchEvent(new win.Event('beforeprint'));
  assert.ok(pr.querySelector('.print-info'));
  win.dispatchEvent(new win.Event('afterprint'));
  // printing the notebook afterwards prints the notebook
  info.querySelector('.info-close').click();
  await app.runCommand('print');
  assert.ok(!root.classList.contains('printing-info'));
  assert.ok(pr.querySelector('.print-page'));
});
