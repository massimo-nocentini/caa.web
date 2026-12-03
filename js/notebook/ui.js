// Notebook editor UI: top bar, pages list, the page sheet with its sentences,
// live symbol strips, speech, menu commands. Sub-features live in sibling
// modules (popover, picker, dialogs, kid mode, print, board and pain pages, dictionary).
import { makeH, debounce, downloadText, readFileText, setCaret } from './dom.js';
import { icon } from './icons.js';
import { buildCells, insertWord } from './cells.js';
import { stripElements } from './strip.js';
import { sentenceRoles, roleStripElements } from './roles-view.js';
import { POS_COLORS } from '../render/symbol.js';
import { createCellActions } from './actions.js';
import { createPopover } from './popover.js';
import { createPicker } from './picker.js';
import { createKidMode } from './kidmode.js';
import { buildPrintView, clearPrintView } from './print.js';
import { confirmDialog, promptDialog, openNotebookDialog, settingsDialog, newPageDialog } from './dialogs.js';
import { pageType } from './store.js';
import { createBoardView } from './board.js';
import { createPainView } from './pain-page.js';
import { createDictionary } from './dictionary.js';
import { BOARD_TEMPLATES } from './templates.js';

export const TYPE_DEBOUNCE = 50;

/** Page type → [icon, Italian name] (page list, dialogs). */
const TYPE_INFO = { sentences: ['lines', 'frasi'], board: ['board', 'tabella'], pain: ['pain', 'scala del dolore'] };

const MENU = [
  ['new', 'newdoc', 'Nuovo quaderno'],
  ['open', 'folder', 'Apri…'],
  ['duplicate', 'copy', 'Duplica il quaderno'],
  ['delete', 'trash', 'Elimina il quaderno'],
  ['export', 'download', 'Esporta'],
  ['import', 'upload', 'Importa…'],
  ['print', 'print', 'Stampa'],
  ['dictionary', 'book', 'Dizionario dei simboli'],
  ['settings', 'gear', 'Impostazioni'],
];

function shellMarkup() {
  const items = MENU.map(([cmd, ic, label]) =>
    `<li role="none"><button type="button" role="menuitem" tabindex="-1" data-cmd="${cmd}">${icon(ic)}<span>${label}</span></button></li>`).join('');
  return `
<div class="shell">
  <a class="skip" href="#sheet">Vai al foglio</a>
  <header class="topbar">
    <button class="btn icon-btn only-narrow" type="button" data-ref="pagesBtn" aria-label="Mostra le pagine" aria-expanded="false" aria-controls="pages-nav">${icon('pages')}</button>
    <img class="brand" src="icons/icon.svg" alt="" width="40" height="40">
    <div class="nb-meta">
      <input class="nb-title" data-ref="title" aria-label="Titolo del quaderno" maxlength="200" autocomplete="off" spellcheck="false">
      <input class="nb-child" data-ref="child" aria-label="Nome del bambino o della bambina" placeholder="Nome del bambino" maxlength="200" autocomplete="off" spellcheck="false">
    </div>
    <span class="save-status" data-ref="status" role="status" aria-live="polite"></span>
    <div class="top-actions">
      <button class="btn" type="button" data-ref="readPageBtn">${icon('speaker')}<span>Leggi pagina</span></button>
      <button class="btn" type="button" data-ref="symbolsBtn" aria-pressed="false" aria-controls="picker">${icon('grid')}<span>Simboli</span></button>
      <button class="btn btn-roles" type="button" data-ref="rolesBtn" aria-pressed="false" title="Analisi logica: soggetto, predicato e complementi">${icon('roles')}<span>Analisi logica</span></button>
      <button class="btn btn-kid" type="button" data-ref="kidBtn">${icon('child')}<span>Modalità bambino</span></button>
      <div class="menu-wrap">
        <button class="btn" type="button" data-ref="menuBtn" aria-haspopup="menu" aria-expanded="false" aria-controls="main-menu">${icon('menu')}<span>Menu</span></button>
        <ul class="menu" id="main-menu" data-ref="menu" role="menu" aria-label="Menu del quaderno" hidden>${items}</ul>
      </div>
    </div>
  </header>
  <div class="layout">
    <nav class="pages" id="pages-nav" data-ref="pagesNav" aria-label="Pagine del quaderno">
      <div class="pages-head">
        <h2>Pagine</h2>
        <button class="btn icon-btn only-narrow" type="button" data-ref="pagesClose" aria-label="Chiudi le pagine">${icon('close')}</button>
      </div>
      <ol class="page-list" data-ref="pageList"></ol>
      <button class="btn btn-add" type="button" data-ref="addPageBtn">${icon('plus')}<span>Nuova pagina</span></button>
    </nav>
    <main class="desk" id="sheet" tabindex="-1">
      <article class="sheet" data-ref="sheet" aria-label="Pagina">
        <div class="sheet-head">
          <input class="page-title" data-ref="pageTitle" aria-label="Titolo della pagina" maxlength="200" autocomplete="off">
        </div>
        <ol class="sentences" data-ref="sentences" aria-label="Frasi"></ol>
        <button class="btn btn-add add-sentence" type="button" data-ref="addSentenceBtn">${icon('plus')}<span>Aggiungi una frase</span></button>
        <div class="page-body" data-ref="pageBody" hidden></div>
      </article>
    </main>
    <aside class="picker" id="picker" data-ref="picker" aria-label="Simboli" hidden></aside>
  </div>
  <div class="pages-backdrop" data-ref="pagesBackdrop" aria-hidden="true"></div>
  <div class="toasts" data-ref="toasts"></div>
  <p class="visually-hidden" data-ref="announcer" aria-live="polite"></p>
  <input type="file" data-ref="fileInput" accept=".json,.caa.json,application/json" hidden>
</div>
<div class="print-root" data-ref="printRoot"></div>`;
}

/** Inject the POS colour key as CSS custom properties (single source: render/symbol.js). */
function posStyle(doc) {
  if (doc.getElementById('pos-colors')) return;
  const css = Object.entries(POS_COLORS)
    .map(([pos, c]) => `.poscolor .pos-${pos}{--pos-border:${c.border};--pos-bg:${c.bg}}`).join('\n');
  const style = doc.createElement('style');
  style.id = 'pos-colors';
  style.textContent = css;
  doc.head.append(style);
}

/**
 * Mount the app into `root`.
 * deps: { store, lexicon, registry: {ALL, CATEGORIES, BY_ID}, speech }
 */
export function createApp(root, { store, lexicon, registry, speech = null, protection = null }) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const h = makeH(doc);
  root.innerHTML = shellMarkup();
  root.classList.add('app');
  posStyle(doc);

  const els = {};
  for (const el of root.querySelectorAll('[data-ref]')) els[el.dataset.ref] = el;

  const state = { pageId: null, lastFocus: null, cells: new Map(), readingPage: false };
  const pending = new Map(); // sid → timer (typing debounce)

  const ctx = {
    doc, win, h, root, els, store, lexicon, registry, speech, protection, state,
    byId: registry.BY_ID || new Map(),
    pageId: () => state.pageId,
    settings: () => store.current.settings,
  };

  // ------------------------------------------------------------ helpers
  const page = () => store.page(state.pageId) || store.current.pages[0];
  // Elements are found by comparing dataset values: ids come from imported files and are
  // never put into a CSS selector.
  const liFor = sid => [...els.sentences.children].find(li => li.dataset.sid === sid) || null;
  const pageLiFor = pid => [...els.pageList.children].find(li => li.dataset.pid === pid) || null;
  const inputFor = sid => { const li = liFor(sid); return li && li.querySelector('.sentence-input'); };

  function cellsForSentence(s) {
    return buildCells(s.text, { lexicon: ctx.lexicon, byId: ctx.byId, overrides: s.overrides, showFunctionWords: ctx.settings().showFunctionWords, articleSymbols: ctx.settings().articleSymbols });
  }
  function cellsFor(sid) {
    const s = store.sentence(state.pageId, sid);
    if (!s) return [];
    const cells = cellsForSentence(s);
    state.cells.set(sid, cells);
    return cells;
  }
  function cellEl(sid, index) {
    const li = liFor(sid);
    return li && li.querySelector(`.cell[data-index="${index}"]`);
  }

  function announce(msg) {
    els.announcer.textContent = '';
    setTimeout(() => { els.announcer.textContent = msg; }, 30);
  }

  const MAX_TOASTS = 3;
  function toast(message, { action, timeout = 5000, kind = '' } = {}) {
    // The same message replaces itself (repeated deletes, repeated save errors) and at
    // most MAX_TOASTS stay on screen, so the stack never covers the sheet on a phone.
    for (const old of [...els.toasts.children]) {
      const msg = old.querySelector('.toast-msg');
      if ((msg && msg.textContent === message) || (kind === 'error' && old.classList.contains('error'))) old.remove();
    }
    while (els.toasts.children.length >= MAX_TOASTS) els.toasts.firstElementChild.remove();
    const t = h('div', { class: `toast ${kind}`, role: kind === 'error' ? 'alert' : 'status' }, h('span', { class: 'toast-msg', text: message }));
    const remove = () => t.remove();
    if (action) t.append(h('button', { type: 'button', class: 'btn btn-small', onclick: () => { remove(); action.fn(); } }, action.label));
    t.append(h('button', { type: 'button', class: 'btn icon-btn btn-small', 'aria-label': 'Chiudi il messaggio', html: icon('close'), onclick: remove }));
    els.toasts.append(t);
    setTimeout(remove, timeout);
    return t;
  }

  // ------------------------------------------------------------ settings
  function applySettings() {
    const s = ctx.settings();
    root.dataset.size = s.symbolSize;
    root.classList.toggle('poscolor', !!s.posColor);
    root.classList.toggle('stampatello', s.font === 'stampatello');
    root.classList.toggle('roles-on', !!s.logicalAnalysis);
    els.rolesBtn.setAttribute('aria-pressed', s.logicalAnalysis ? 'true' : 'false');
  }

  /** Strip children for a sentence: plain cells, or cells grouped by "analisi logica" role. */
  function stripChildren(s, cells, { interactive = false } = {}) {
    if (!ctx.settings().logicalAnalysis || !s.text.trim()) return stripElements(h, cells, { interactive });
    return roleStripElements(h, cells, sentenceRoles(ctx.lexicon, ctx.byId, s.text, cells), { interactive });
  }

  // ------------------------------------------------------------ rendering
  function renderHeader() {
    const nb = store.current;
    if (doc.activeElement !== els.title) els.title.value = nb.title;
    if (doc.activeElement !== els.child) els.child.value = nb.child;
    doc.title = `${nb.title || 'Quaderno'} · Quaderno CAA`;
  }

  function renderPages() {
    const nb = store.current;
    const n = nb.pages.length;
    els.pageList.replaceChildren(...nb.pages.map((p, i) => {
      const current = p.id === state.pageId;
      return h('li', { class: `page-item${current ? ' is-current' : ''}`, dataset: { pid: p.id } },
        h('button', { type: 'button', class: 'page-open', 'aria-current': current ? 'page' : null, dataset: { pact: 'open' } },
          h('span', { class: 'page-num', text: String(i + 1) }),
          h('span', { class: `page-type type-${pageType(p)}`, html: icon(TYPE_INFO[pageType(p)][0]) }),
          h('span', { class: 'page-name', text: p.title }),
          h('span', { class: 'visually-hidden', text: ` (${TYPE_INFO[pageType(p)][1]})` })),
        h('div', { class: 'page-tools' },
          toolBtn('rename', 'pencil', `Rinomina la pagina «${p.title}»`, 'pact'),
          toolBtn('up', 'up', `Sposta la pagina «${p.title}» più in alto`, 'pact', i === 0),
          toolBtn('down', 'down', `Sposta la pagina «${p.title}» più in basso`, 'pact', i === n - 1),
          toolBtn('delete', 'trash', `Elimina la pagina «${p.title}»`, 'pact')));
    }));
  }

  function toolBtn(act, ic, label, attr = 'act', disabled = false) {
    return h('button', { type: 'button', class: 'btn icon-btn tool', 'aria-label': label, title: label, html: icon(ic), dataset: { [attr]: act }, disabled });
  }

  function sentenceEl(s, i, total) {
    return h('li', { class: 'sentence', dataset: { sid: s.id } },
      h('div', { class: 'strip', role: 'group', 'aria-label': `Simboli della frase ${i + 1}` }),
      h('div', { class: 'sentence-edit' },
        h('input', {
          class: 'sentence-input', type: 'text', value: s.text, 'aria-label': `Frase ${i + 1}`,
          placeholder: i === 0 ? 'Scrivi qui una frase… (Invio per andare a capo)' : 'Scrivi una frase…',
          autocomplete: 'off', autocapitalize: 'sentences', spellcheck: 'true', lang: 'it', maxlength: '2000', enterkeyhint: 'enter',
        }),
        h('div', { class: 'sentence-tools' },
          toolBtn('speak', 'speaker', `Leggi la frase ${i + 1}`),
          toolBtn('up', 'up', `Sposta la frase ${i + 1} più in alto`, 'act', i === 0),
          toolBtn('down', 'down', `Sposta la frase ${i + 1} più in basso`, 'act', i === total - 1),
          toolBtn('delete', 'trash', `Elimina la frase ${i + 1}`))));
  }

  function renderStrip(sid) {
    const li = liFor(sid);
    if (!li) return;
    const cells = cellsFor(sid);
    const strip = li.querySelector('.strip');
    const prev = strip.querySelector('button.cell[tabindex="0"]');
    const keep = prev ? prev.dataset.index : null;
    const s = store.sentence(state.pageId, sid);
    const cellEls = s ? stripChildren(s, cells, { interactive: true }) : [];
    strip.classList.toggle('has-roles', !!ctx.settings().logicalAnalysis && cellEls.length > 0);
    strip.replaceChildren(...(cellEls.length ? cellEls : [h('span', { class: 'strip-empty', text: 'I simboli compaiono qui mentre scrivi' })]));
    // Roving tabindex: one tab stop per strip, arrows move between its cells.
    const buttons = [...strip.querySelectorAll('button.cell')];
    const active = buttons.find(b => b.dataset.index === keep) || buttons[0];
    for (const b of buttons) b.tabIndex = b === active ? 0 : -1;
  }

  function onStripKey(e) {
    const cell = e.target.closest && e.target.closest('button.cell');
    if (!cell || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const buttons = [...cell.closest('.strip').querySelectorAll('button.cell')];
    const i = buttons.indexOf(cell);
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1
      : Math.max(0, Math.min(buttons.length - 1, i + (e.key === 'ArrowLeft' ? -1 : 1)));
    e.preventDefault();
    if (j !== i) buttons[j].focus();
  }

  function renderSentences() {
    const p = page();
    if (pageType(p) !== 'sentences') return;
    if (!p.sentences.length) store.addSentence(p.id, 0, '');
    const total = p.sentences.length;
    els.sentences.replaceChildren(...p.sentences.map((s, i) => sentenceEl(s, i, total)));
    state.cells.clear();
    for (const s of p.sentences) renderStrip(s.id);
  }

  function renderSheet() {
    const p = page();
    const type = pageType(p);
    state.pageId = p.id;
    if (doc.activeElement !== els.pageTitle) els.pageTitle.value = p.title;
    els.sheet.setAttribute('aria-label', `Pagina: ${p.title}`);
    els.sheet.dataset.type = type;
    const isText = type === 'sentences';
    els.sentences.hidden = !isText;
    els.addSentenceBtn.hidden = !isText;
    els.readPageBtn.hidden = !isText;
    els.pageBody.hidden = isText;
    if (isText) { els.pageBody.replaceChildren(); renderSentences(); return; }
    els.sentences.replaceChildren();
    state.cells.clear();
    if (type === 'board') ctx.board.render(els.pageBody, p);
    else ctx.pain.render(els.pageBody, p);
  }

  function renderAll() {
    if (!store.page(state.pageId)) state.pageId = store.current.pages[0].id;
    if (ctx.picker) ctx.picker.resetMode();
    applySettings();
    renderHeader();
    renderPages();
    renderSheet();
  }

  // ------------------------------------------------------------ typing
  function commitText(sid, text) {
    store.setSentenceText(state.pageId, sid, text);
    renderStrip(sid);
  }
  function scheduleUpdate(sid, input) {
    clearTimeout(pending.get(sid));
    pending.set(sid, setTimeout(() => { pending.delete(sid); commitText(sid, input.value); }, TYPE_DEBOUNCE));
  }
  function flushPending(sid) {
    for (const [id, t] of [...pending]) {
      if (sid && id !== sid) continue;
      clearTimeout(t);
      pending.delete(id);
      const input = inputFor(id);
      if (input) commitText(id, input.value);
    }
  }

  function focusSentence(sid, caret = null) {
    const input = inputFor(sid);
    if (!input) return;
    input.focus();
    setCaret(input, caret == null ? input.value.length : Math.min(caret, input.value.length));
    state.lastFocus = { sid, caret: caret == null ? input.value.length : caret };
  }

  function rememberCaret(input) {
    const li = input.closest('li[data-sid]');
    if (li) state.lastFocus = { sid: li.dataset.sid, caret: input.selectionStart ?? input.value.length };
  }

  function onSentenceKey(e) {
    const input = e.target;
    if (!input.classList || !input.classList.contains('sentence-input') || e.isComposing) return;
    const sid = input.closest('li').dataset.sid;
    const p = page();
    const idx = store.sentenceIndex(p.id, sid);
    const text = input.value;
    const caret = input.selectionStart ?? text.length;
    const caretEnd = input.selectionEnd ?? caret;

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      flushPending(sid);
      const before = text.slice(0, caret).replace(/\s+$/, '');
      let after = text.slice(caretEnd).replace(/^\s+/, '');
      if (after) {
        store.setSentenceText(p.id, sid, before);
        after = after.charAt(0).toLocaleUpperCase('it') + after.slice(1);
      }
      const ns = store.addSentence(p.id, idx + 1, after);
      renderSentences();
      focusSentence(ns.id, 0);
      return;
    }
    if (e.key === 'Backspace' && caret === 0 && caretEnd === 0) {
      if (text === '' && p.sentences.length > 1) {
        e.preventDefault();
        pending.delete(sid);
        store.deleteSentence(p.id, sid);
        renderSentences();
        const prev = p.sentences[Math.max(0, idx - 1)];
        focusSentence(prev.id, idx > 0 ? null : 0);
        return;
      }
      if (idx > 0 && text !== '') {
        e.preventDefault();
        flushPending(sid);
        const prev = p.sentences[idx - 1];
        const joiner = prev.text && !/\s$/.test(prev.text) ? ' ' : '';
        const at = prev.text.length + joiner.length;
        store.setSentenceText(p.id, prev.id, prev.text + joiner + text);
        store.deleteSentence(p.id, sid);
        renderSentences();
        focusSentence(prev.id, at);
        return;
      }
    }
    if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.shiftKey) {
      const delta = e.key === 'ArrowUp' ? -1 : 1;
      if (e.altKey) {
        e.preventDefault();
        flushPending(sid);
        moveSentence(sid, delta, () => focusSentence(sid, caret));
        return;
      }
      const target = p.sentences[idx + delta];
      if (target) { e.preventDefault(); flushPending(sid); focusSentence(target.id, caret); }
    }
  }

  // ------------------------------------------------------------ sentence tools
  function moveSentence(sid, delta, refocus) {
    const p = page();
    const from = store.sentenceIndex(p.id, sid);
    const to = store.moveSentence(p.id, sid, delta);
    if (to === from) return;
    renderSentences();
    announce(`Frase spostata in posizione ${to + 1}`);
    refocus();
  }

  function deleteSentence(sid, { pointer = false } = {}) {
    flushPending(sid);
    const p = page();
    const s = store.sentence(p.id, sid);
    if (!s) return;
    const removed = store.deleteSentence(p.id, sid);
    if (!p.sentences.length) store.addSentence(p.id, 0, '');
    renderSentences();
    const next = p.sentences[Math.min(removed.index, p.sentences.length - 1)];
    // A tap must not pop up the on-screen keyboard: focus the next delete button instead.
    const nextDelete = pointer && liFor(next.id) && liFor(next.id).querySelector('[data-act="delete"]');
    if (nextDelete) { nextDelete.focus(); state.lastFocus = { sid: next.id, caret: next.text.length }; }
    else focusSentence(next.id);
    if (removed.sentence.text.trim()) {
      const pageId = p.id;
      toast('Frase eliminata.', {
        action: {
          label: 'Annulla',
          fn: () => {
            const target = store.page(pageId);
            if (!target) return;
            // Drop the placeholder empty sentence created when the page became empty.
            if (target.sentences.length === 1 && !target.sentences[0].text) target.sentences.length = 0;
            store.restoreSentence(pageId, removed.index, removed.sentence);
            if (state.pageId === pageId) { renderSentences(); focusSentence(removed.sentence.id); }
          },
        },
      });
    }
  }

  function onSentenceClick(e) {
    const cell = e.target.closest('button.cell');
    if (cell) {
      const li = cell.closest('li[data-sid]');
      if (ctx.popover.isAnchor(cell)) ctx.popover.close(true);
      else ctx.popover.open(li.dataset.sid, cell.dataset.index, cell);
      return;
    }
    const tool = e.target.closest('button[data-act]');
    if (!tool) return;
    const sid = tool.closest('li[data-sid]').dataset.sid;
    const act = tool.dataset.act;
    if (act === 'speak') speakSentence(sid);
    else if (act === 'up' || act === 'down') {
      flushPending(sid);
      moveSentence(sid, act === 'up' ? -1 : 1, () => {
        const b = liFor(sid).querySelector(`[data-act="${act}"]`);
        (b && !b.disabled ? b : inputFor(sid)).focus();
      });
    } else if (act === 'delete') deleteSentence(sid, { pointer: e.detail > 0 });
  }

  // ------------------------------------------------------------ speech
  function speechOptions() {
    const s = ctx.settings();
    return { rate: s.speechRate, voiceURI: s.voice };
  }

  /** Speak `text`. Any speech the page reader did not start stops the page reading first. */
  function speakSentenceText(text, { fromReader = false, ...opts } = {}) {
    if (!fromReader) stopReading();
    if (!speech || !speech.available) {
      toast('La lettura ad alta voce non è disponibile su questo dispositivo.', { kind: 'warn' });
      if (opts.onEnd) opts.onEnd();
      return false;
    }
    return speech.speak(text, { ...speechOptions(), ...opts });
  }

  function speakSentence(sid, { onEnd, fromReader = false } = {}) {
    flushPending(sid);
    const s = store.sentence(state.pageId, sid);
    const li = liFor(sid);
    if (!s || !li || !s.text.trim()) { if (onEnd) onEnd(); return false; }
    const cells = (state.cells.get(sid) || cellsFor(sid)).filter(c => c.kind !== 'punct');
    const clear = () => { for (const el of li.querySelectorAll('.cell.speaking')) el.classList.remove('speaking'); };
    li.classList.add('is-speaking');
    return speakSentenceText(s.text, {
      fromReader,
      words: cells.map(c => ({ start: c.start, end: c.end })),
      onWord: i => {
        clear();
        const c = cells[i];
        const el = c && li.isConnected && li.querySelector(`.cell[data-index="${c.index}"]`);
        if (el) el.classList.add('speaking');
      },
      onEnd: () => { clear(); li.classList.remove('is-speaking'); if (onEnd) onEnd(); },
    });
  }

  // Every page reading has its own run number: a stale onEnd of an earlier run (fired
  // when another speech cancels the utterance) can never resume the reading.
  let readRun = 0;
  function setReading(on) {
    if (!on) readRun++;
    state.readingPage = on;
    els.readPageBtn.innerHTML = on ? `${icon('stop')}<span>Ferma</span>` : `${icon('speaker')}<span>Leggi pagina</span>`;
    els.readPageBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function stopReading() {
    if (state.readingPage) setReading(false);
  }

  function readPage() {
    if (state.readingPage) { setReading(false); if (speech) speech.stop(); return; }
    const list = page().sentences.filter(s => s.text.trim()).map(s => s.id);
    if (!list.length) { toast('Questa pagina non ha ancora frasi.'); return; }
    setReading(true);
    const run = readRun;
    let i = 0;
    const next = () => {
      if (run !== readRun || !state.readingPage) return;
      if (i >= list.length) { setReading(false); return; }
      const sid = list[i++];
      const ok = speakSentence(sid, { fromReader: true, onEnd: () => setTimeout(next, 350) });
      if (!ok && run === readRun) setReading(false);
    };
    next();
  }

  // ------------------------------------------------------------ picker insertion
  function insertLemma(lemma) {
    const p = page();
    let target = state.lastFocus && store.sentence(p.id, state.lastFocus.sid) ? state.lastFocus : null;
    let s;
    if (target) {
      flushPending(target.sid);
      s = store.sentence(p.id, target.sid);
    } else {
      s = p.sentences[p.sentences.length - 1];
      if (!s || /[.!?…]\s*$/.test(s.text)) {
        s = store.addSentence(p.id, null, '');
        renderSentences();
      }
      target = { sid: s.id, caret: s.text.length };
    }
    const res = insertWord(s.text, target.caret, lemma);
    store.setSentenceText(p.id, s.id, res.text);
    const input = inputFor(s.id);
    if (input) input.value = res.text;
    renderStrip(s.id);
    state.lastFocus = { sid: s.id, caret: res.caret };
    const li = liFor(s.id);
    if (li) {
      li.classList.remove('flash');
      void li.offsetWidth;
      li.classList.add('flash');
      if (li.scrollIntoView) li.scrollIntoView({ block: 'nearest' });
    }
    announce(`Aggiunto: ${lemma}`);
  }

  /** Picker choice in insert mode: into the board on a board page, else into a sentence. */
  function insertEntry(entry) {
    const type = pageType(page());
    if (type === 'board') return ctx.board.addEntry(entry);
    if (type === 'pain') { toast('In questa pagina non si aggiungono simboli: apri una pagina di frasi o una tabella.'); return null; }
    return insertLemma(entry.lemma);
  }

  function afterSentenceChange(sid, { textChanged }) {
    if (textChanged) {
      const input = inputFor(sid);
      const s = store.sentence(state.pageId, sid);
      if (input && s) input.value = s.text;
      // The old caret offset means nothing in the rewritten text: insert at the end.
      if (s && state.lastFocus && state.lastFocus.sid === sid) state.lastFocus = { sid, caret: s.text.length };
    }
    renderStrip(sid);
  }

  // ------------------------------------------------------------ pages
  function selectPage(id, { focus = false } = {}) {
    flushPending();
    if (ctx.popover) ctx.popover.close(false);
    if (ctx.picker) ctx.picker.resetMode();
    setReading(false);
    if (speech) speech.stop();
    state.pageId = id;
    state.lastFocus = null;
    renderPages();
    renderSheet();
    setPagesOpen(false);
    if (focus && pageType(page()) === 'sentences') { const first = page().sentences[0]; if (first) focusSentence(first.id); }
  }

  async function onPageClick(e) {
    const btn = e.target.closest('button[data-pact]');
    if (!btn) return;
    const pid = btn.closest('li[data-pid]').dataset.pid;
    const p = store.page(pid);
    if (!p) return;
    const act = btn.dataset.pact;
    if (act === 'open') {
      selectPage(pid);
      // Keyboard activation (detail 0) moves focus to the page; taps don't, to avoid popping the keyboard.
      if (e.detail === 0) els.pageTitle.focus();
    }
    else if (act === 'rename') {
      const r = await promptDialog(ctx, { title: 'Rinomina la pagina', fields: [{ name: 'title', label: 'Titolo della pagina', value: p.title }], okLabel: 'Rinomina' });
      if (r && r.title) { store.renamePage(pid, r.title); renderPages(); if (pid === state.pageId) renderSheetTitle(); }
    } else if (act === 'up' || act === 'down') {
      store.movePage(pid, act === 'up' ? -1 : 1);
      renderPages();
      const li = pageLiFor(pid);
      const b = li && li.querySelector(`[data-pact="${act}"]`);
      const fallback = li && li.querySelector('.page-open');
      const target = b && !b.disabled ? b : fallback;
      if (target) target.focus();
    } else if (act === 'delete') {
      const type = pageType(p);
      const n = type === 'board' ? p.board.items.length : type === 'pain' ? p.pain.log.length : p.sentences.filter(s => s.text.trim()).length;
      const what = !n ? '' : type === 'board' ? ` e i suoi ${n} simboli` : type === 'pain' ? ` e il suo diario (${n} segnalazioni)` : ` e le sue ${n} frasi`;
      const ok = await confirmDialog(ctx, {
        title: 'Eliminare la pagina?',
        message: `La pagina «${p.title}»${what} verrà eliminata.`,
        confirmLabel: 'Elimina', danger: true,
      });
      if (!ok) return;
      const i = store.pageIndex(pid);
      store.deletePage(pid);
      const pages = store.current.pages;
      if (state.pageId === pid || !store.page(state.pageId)) state.pageId = pages[Math.min(i, pages.length - 1)].id;
      renderPages();
      renderSheet();
      toast(`Pagina «${p.title}» eliminata.`);
      const cur = els.pageList.querySelector('.is-current .page-open');
      if (cur) cur.focus();
    }
  }

  /** Open or close the pages drawer (narrow screens). */
  function setPagesOpen(open, { focusBtn = false } = {}) {
    const was = root.classList.contains('pages-open');
    root.classList.toggle('pages-open', open);
    els.pagesBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) doc.addEventListener('pointerdown', onPagesOutside, true);
    else doc.removeEventListener('pointerdown', onPagesOutside, true);
    if (was && !open && focusBtn) els.pagesBtn.focus();
  }
  function onPagesOutside(e) {
    if (!els.pagesNav.contains(e.target) && !els.pagesBtn.contains(e.target) && e.target !== els.pagesBackdrop) setPagesOpen(false);
  }

  function renderSheetTitle() {
    const p = page();
    els.pageTitle.value = p.title;
    els.sheet.setAttribute('aria-label', `Pagina: ${p.title}`);
  }

  async function addPage() {
    flushPending();
    const r = await newPageDialog(ctx);
    if (!r) return null;
    const tpl = r.type === 'board' ? BOARD_TEMPLATES.find(t => t.id === r.template) : null;
    const title = r.type === 'board' ? (tpl && tpl.id !== 'vuota' ? tpl.title : 'Tabella')
      : r.type === 'pain' ? 'Il mio dolore' : `Pagina ${store.current.pages.length + 1}`;
    // Template symbols missing from this registry are skipped (unless no symbol loaded at all).
    const p = store.addPage(title, undefined, { type: r.type, template: r.template, byId: ctx.byId.size ? ctx.byId : null });
    selectPage(p.id);
    if (r.type === 'board' && !p.board.items.length) ctx.board.setEditing(true);
    els.pageTitle.focus();
    els.pageTitle.select();
    announce(r.type === 'board' ? 'Nuova tabella creata' : r.type === 'pain' ? 'Nuova scala del dolore creata' : 'Nuova pagina creata');
    return p;
  }

  // ------------------------------------------------------------ menu
  function menuItems() { return [...els.menu.querySelectorAll('[role=menuitem]')]; }
  function openMenu() {
    els.menu.hidden = false;
    els.menuBtn.setAttribute('aria-expanded', 'true');
    menuItems()[0].focus();
    doc.addEventListener('pointerdown', onMenuOutside, true);
  }
  function closeMenu(focusBtn = false) {
    if (els.menu.hidden) return;
    els.menu.hidden = true;
    els.menuBtn.setAttribute('aria-expanded', 'false');
    doc.removeEventListener('pointerdown', onMenuOutside, true);
    if (focusBtn) els.menuBtn.focus();
  }
  function onMenuOutside(e) {
    if (!els.menu.contains(e.target) && !els.menuBtn.contains(e.target)) closeMenu(false);
  }
  function onMenuKey(e) {
    const items = menuItems();
    const i = items.indexOf(doc.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
    else if (e.key === 'Tab') closeMenu(false);
  }

  async function runCommand(cmd) {
    closeMenu(false);
    flushPending();
    try {
      switch (cmd) {
        case 'new': {
          const r = await promptDialog(ctx, {
            title: 'Nuovo quaderno',
            fields: [{ name: 'title', label: 'Titolo', value: 'Nuovo quaderno' }, { name: 'child', label: 'Nome del bambino o della bambina', value: '' }],
            okLabel: 'Crea',
          });
          if (!r) return;
          store.create({ title: r.title || 'Nuovo quaderno', child: r.child });
          state.pageId = null;
          renderAll();
          toast('Nuovo quaderno creato.');
          break;
        }
        case 'open': {
          const id = await openNotebookDialog(ctx);
          if (!id) return;
          store.open(id);
          state.pageId = null;
          renderAll();
          break;
        }
        case 'duplicate':
          store.duplicate();
          state.pageId = null;
          renderAll();
          toast('Quaderno duplicato: ora stai modificando la copia.');
          break;
        case 'delete': {
          const ok = await confirmDialog(ctx, {
            title: 'Eliminare il quaderno?',
            message: `Il quaderno «${store.current.title}» verrà eliminato da questo dispositivo. Se vuoi conservarlo, prima usa «Esporta».`,
            confirmLabel: 'Elimina il quaderno', danger: true,
          });
          if (!ok) return;
          const title = store.current.title;
          store.remove();
          state.pageId = null;
          renderAll();
          toast(`Quaderno «${title}» eliminato.`);
          break;
        }
        case 'export': {
          const { filename, text } = store.exportCurrent();
          downloadText(doc, filename, text);
          toast(`Quaderno esportato: ${filename}`);
          break;
        }
        case 'import':
          els.fileInput.value = '';
          els.fileInput.click();
          break;
        case 'print':
          printNotebook();
          break;
        case 'dictionary':
          if (ctx.popover) ctx.popover.close(false);
          if (ctx.picker) ctx.picker.close(false);
          setReading(false);
          if (speech) speech.stop();
          ctx.dictionary.open();
          break;
        case 'settings':
          await settingsDialog(ctx, { onChange: patch => { store.updateSettings(patch); applySettings(); if ('showFunctionWords' in patch || 'articleSymbols' in patch || 'logicalAnalysis' in patch) renderSentences(); } });
          break;
        default:
      }
    } catch (err) {
      toast(err && err.name === 'NotebookError' ? err.message : 'Qualcosa è andato storto. Riprova.', { kind: 'error', timeout: 8000 });
      if (!(err && err.name === 'NotebookError')) console.error(err);
    }
  }

  async function onFileChosen() {
    const file = els.fileInput.files && els.fileInput.files[0];
    if (!file) return;
    try {
      const text = await readFileText(file);
      const nb = store.importText(text);
      state.pageId = null;
      renderAll();
      toast(`Quaderno «${nb.title}» importato.`);
    } catch (err) {
      toast(err && err.name === 'NotebookError' ? err.message : 'Non riesco a leggere questo file.', { kind: 'error', timeout: 8000 });
    }
  }

  function printNotebook() {
    root.classList.remove('printing-dict');
    if (!buildPrintView(ctx).childElementCount) {
      toast('Non c’è ancora niente da stampare.');
      return;
    }
    if (typeof win.print === 'function') win.print();
  }

  // ------------------------------------------------------------ wiring
  const saveStatus = debounce(text => { els.status.textContent = text; }, 150);
  store.on((type, detail) => {
    if (type === 'change') { els.status.dataset.state = 'saving'; saveStatus('Salvataggio…'); }
    else if (type === 'saved') {
      els.status.dataset.state = 'saved';
      saveStatus(store.persistent ? 'Salvato' : 'Salvato solo per ora');
      if (detail && detail.recovered) for (const t of els.toasts.querySelectorAll('.toast.error')) t.remove();
    }
    else if (type === 'error') toast(detail, { kind: 'error', timeout: 10000 });
  });

  els.sentences.addEventListener('input', e => {
    if (!e.target.classList.contains('sentence-input')) return;
    const li = e.target.closest('li[data-sid]');
    scheduleUpdate(li.dataset.sid, e.target);
    rememberCaret(e.target);
  });
  els.sentences.addEventListener('keydown', onSentenceKey);
  els.sentences.addEventListener('keydown', onStripKey);
  els.sentences.addEventListener('keyup', e => { if (e.target.classList.contains('sentence-input')) rememberCaret(e.target); });
  els.sentences.addEventListener('click', e => {
    if (e.target.classList && e.target.classList.contains('sentence-input')) { rememberCaret(e.target); return; }
    onSentenceClick(e);
  });
  els.sentences.addEventListener('focusin', e => {
    if (e.target.classList.contains('sentence-input')) { rememberCaret(e.target); if (ctx.popover) ctx.popover.close(false); return; }
    const cell = e.target.closest && e.target.closest('button.cell');
    if (cell) for (const b of cell.closest('.strip').querySelectorAll('button.cell')) b.tabIndex = b === cell ? 0 : -1;
  });
  els.sentences.addEventListener('focusout', e => {
    if (e.target.classList.contains('sentence-input')) { rememberCaret(e.target); flushPending(e.target.closest('li').dataset.sid); }
  });

  els.addSentenceBtn.addEventListener('click', () => {
    flushPending();
    const p = page();
    const last = p.sentences[p.sentences.length - 1];
    if (last && !last.text.trim()) { focusSentence(last.id); return; }
    const s = store.addSentence(p.id, null, '');
    renderSentences();
    focusSentence(s.id);
  });

  els.title.addEventListener('input', () => { store.setTitle(els.title.value); doc.title = `${els.title.value || 'Quaderno'} · Quaderno CAA`; });
  els.title.addEventListener('blur', () => { if (!els.title.value.trim()) { store.setTitle('Quaderno senza titolo'); renderHeader(); } });
  els.child.addEventListener('input', () => store.setChild(els.child.value));
  els.pageTitle.addEventListener('input', () => {
    store.renamePage(state.pageId, els.pageTitle.value);
    const name = els.pageList.querySelector('.is-current .page-name');
    if (name) name.textContent = els.pageTitle.value;
  });
  els.pageTitle.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault();
      const first = page().sentences[0];
      if (first) focusSentence(first.id);
    }
  });
  els.pageTitle.addEventListener('blur', () => { if (!els.pageTitle.value.trim()) { store.renamePage(state.pageId, 'Pagina senza titolo'); renderSheetTitle(); renderPages(); } });

  els.pageList.addEventListener('click', onPageClick);
  els.addPageBtn.addEventListener('click', addPage);
  els.pagesBtn.addEventListener('click', () => {
    const open = !root.classList.contains('pages-open');
    setPagesOpen(open);
    if (open) { const cur = els.pageList.querySelector('.is-current .page-open'); if (cur) cur.focus(); }
  });
  els.pagesClose.addEventListener('click', () => setPagesOpen(false, { focusBtn: true }));
  // The backdrop catches taps outside the drawer (they must not reach the sheet).
  els.pagesBackdrop.addEventListener('click', () => setPagesOpen(false));
  els.pagesNav.addEventListener('keydown', e => {
    if (e.key === 'Escape' && root.classList.contains('pages-open')) setPagesOpen(false, { focusBtn: true });
  });

  els.menuBtn.addEventListener('click', () => (els.menu.hidden ? openMenu() : closeMenu(true)));
  els.menuBtn.addEventListener('keydown', e => { if (e.key === 'ArrowDown' && els.menu.hidden) { e.preventDefault(); openMenu(); } });
  els.menu.addEventListener('keydown', onMenuKey);
  els.menu.addEventListener('click', e => { const b = e.target.closest('[data-cmd]'); if (b) runCommand(b.dataset.cmd); });
  els.fileInput.addEventListener('change', onFileChosen);

  els.readPageBtn.addEventListener('click', readPage);
  els.rolesBtn.addEventListener('click', () => {
    flushPending();
    if (ctx.popover) ctx.popover.close(false);
    const on = !ctx.settings().logicalAnalysis;
    store.updateSettings({ logicalAnalysis: on });
    applySettings();
    renderSentences();
    announce(on ? 'Analisi logica attiva' : 'Analisi logica spenta');
  });
  // A tap (detail > 0) must not focus the search field: it would pop up the keyboard over the grid.
  els.symbolsBtn.addEventListener('click', e => ctx.picker.toggle({ pointer: e.detail > 0 }));
  els.kidBtn.addEventListener('click', () => {
    flushPending();
    if (ctx.popover) ctx.popover.close(false);
    setReading(false);
    if (speech) speech.stop();
    ctx.kid.enter();
  });

  // Ctrl+P while the dictionary is open prints the dictionary, otherwise the notebook.
  win.addEventListener('beforeprint', () => {
    if (els.printRoot.childElementCount) return;
    if (ctx.dictionary && ctx.dictionary.isOpen) ctx.dictionary.buildPrint();
    else buildPrintView(ctx);
  });
  win.addEventListener('afterprint', () => { clearPrintView(ctx); root.classList.remove('printing-dict'); });

  Object.assign(ctx, {
    toast, announce, cellsFor, cellsForSentence, stripChildren, cellEl, liFor, flushPending, renderStrip,
    afterSentenceChange, insertLemma, insertEntry, addPage, selectPage, speakSentenceText,
    speakText: text => speakSentenceText(text),
    renderAll, runCommand,
  });
  ctx.actions = createCellActions(ctx);
  ctx.popover = createPopover(ctx);
  ctx.picker = createPicker(ctx);
  ctx.kid = createKidMode(ctx);
  ctx.board = createBoardView(ctx);
  ctx.board.attach(els.pageBody);
  ctx.pain = createPainView(ctx);
  ctx.pain.attach(els.pageBody);
  ctx.dictionary = createDictionary(ctx);

  renderAll();
  return ctx;
}
