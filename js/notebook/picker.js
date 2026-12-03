// Symbol picker drawer: category tabs, search (lexicon.search) and a big grid.
// Insert mode adds the lemma to the focused sentence (or the symbol to a board
// page, see ui.insertEntry); replace mode assigns the chosen symbol to one word
// (override entryId).
import { renderSymbol } from '../render/symbol.js';
import { icon } from './icons.js';
import { debounce } from './dom.js';

const MAX_RESULTS = 240;

export function createPicker(ctx) {
  const { h, registry } = ctx;
  const aside = ctx.els.picker;
  const cats = registry.CATEGORIES || [];
  const svgCache = new Map();
  let tab = (cats.find(c => c.entries && c.entries.length) || cats[0] || {}).id || null;
  let query = '';
  let mode = { type: 'insert' };
  let openedForReplace = false;
  let built = false;
  let els = {};

  const symbolOf = e => {
    if (!svgCache.has(e.id)) svgCache.set(e.id, renderSymbol(e, {}, { size: null, title: '' }));
    return svgCache.get(e.id);
  };

  function build() {
    built = true;
    els.search = h('input', { type: 'search', class: 'picker-search', placeholder: 'Cerca un simbolo…', 'aria-label': 'Cerca un simbolo', autocomplete: 'off', spellcheck: 'false', lang: 'it' });
    els.banner = h('div', { class: 'picker-banner', hidden: true });
    els.tabs = h('div', { class: 'picker-tabs', role: 'tablist', 'aria-label': 'Categorie di simboli' },
      cats.map(c => h('button', {
        type: 'button', role: 'tab', id: `ptab-${c.id}`, class: 'picker-tab', dataset: { cat: c.id },
        'aria-controls': 'picker-grid', 'aria-selected': c.id === tab ? 'true' : 'false', tabindex: c.id === tab ? '0' : '-1',
      }, c.label, h('span', { class: 'count', text: String((c.entries || []).length) }))));
    els.grid = h('div', { class: 'picker-grid', id: 'picker-grid', role: 'tabpanel', 'aria-labelledby': tab ? `ptab-${tab}` : null, tabindex: '-1' });
    els.status = h('p', { class: 'picker-status', role: 'status' });
    aside.replaceChildren(
      h('div', { class: 'picker-head' },
        h('h2', { text: 'Simboli' }),
        h('button', { type: 'button', class: 'btn icon-btn', 'aria-label': 'Chiudi i simboli', html: icon('close'), onclick: () => close() })),
      els.banner, els.search, els.tabs, els.status, els.grid);

    const onSearch = debounce(() => { query = els.search.value.trim(); renderGrid(); }, 120);
    els.search.addEventListener('input', onSearch);
    els.search.addEventListener('keydown', e => { if (e.key === 'Escape') { if (els.search.value) { els.search.value = ''; query = ''; renderGrid(); } else close(); e.preventDefault(); } });
    els.tabs.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) selectTab(b.dataset.cat, false); });
    els.tabs.addEventListener('keydown', onTabKey);
    els.grid.addEventListener('click', e => { const b = e.target.closest('.pick'); if (b) choose(b.dataset.id); });
    aside.addEventListener('keydown', e => { if (e.key === 'Escape' && e.target !== els.search) { e.preventDefault(); close(); } });
  }

  function onTabKey(e) {
    const tabs = [...els.tabs.querySelectorAll('[role=tab]')];
    const i = tabs.indexOf(e.target);
    if (i < 0) return;
    let j = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = tabs.length - 1;
    if (j < 0) return;
    e.preventDefault();
    selectTab(tabs[j].dataset.cat, true);
  }

  function selectTab(id, focus) {
    tab = id;
    query = '';
    els.search.value = '';
    for (const b of els.tabs.querySelectorAll('[role=tab]')) {
      const on = b.dataset.cat === id;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    }
    els.grid.setAttribute('aria-labelledby', `ptab-${id}`);
    renderGrid();
  }

  function entriesToShow() {
    if (query) {
      let found = [];
      try { found = (ctx.lexicon.search && ctx.lexicon.search(query)) || []; } catch (e) { console.error(e); }
      const seen = new Set();
      return found.filter(e => e && e.svg && !seen.has(e.id) && seen.add(e.id)).slice(0, MAX_RESULTS);
    }
    const c = cats.find(x => x.id === tab);
    return c ? c.entries : [];
  }

  function renderGrid() {
    const list = entriesToShow();
    els.tabs.hidden = !!query;
    if (!cats.some(c => c.entries && c.entries.length)) {
      els.status.textContent = 'I simboli non sono ancora disponibili.';
    } else if (query) {
      els.status.textContent = list.length ? `${list.length} simboli per «${query}»` : `Nessun simbolo per «${query}». Prova un’altra parola.`;
    } else els.status.textContent = '';
    els.grid.replaceChildren(...list.map(e => h('button', {
      type: 'button', class: `pick pos-${e.pos}`, dataset: { id: e.id },
      'aria-label': mode.type === 'replace' ? `Usa il simbolo ${e.lemma}` : `Aggiungi ${e.lemma}`,
    }, h('span', { class: 'pick-sym', html: symbolOf(e) }), h('span', { class: 'pick-word', text: e.lemma }))));
  }

  function setBanner() {
    if (mode.type === 'replace') {
      els.banner.hidden = false;
      els.banner.replaceChildren(
        h('span', {}, 'Scegli il simbolo per ', h('strong', { text: `«${mode.label}»` })),
        h('button', { type: 'button', class: 'btn btn-small', onclick: () => cancelReplace() }, 'Annulla'));
    } else {
      els.banner.hidden = true;
      els.banner.replaceChildren();
    }
  }

  function choose(id) {
    const entry = ctx.byId.get(id);
    if (!entry) return;
    if (mode.type === 'replace') {
      const { sid, key } = mode;
      const cell = ctx.store.sentence(ctx.pageId(), sid) ? ctx.cellsFor(sid).find(c => c.key === key) : null;
      const wasReplace = openedForReplace;
      setMode({ type: 'insert' });
      if (wasReplace) close(false);
      if (!cell) { ctx.toast('La parola non c’è più: il simbolo non è stato cambiato.', { kind: 'warn' }); return; }
      ctx.actions.chooseEntry(sid, cell, entry.id);
      ctx.toast(`Simbolo cambiato: ${entry.lemma}`);
      const fresh = ctx.cellsFor(sid).find(c => c.key === key);
      const el = fresh && ctx.cellEl(sid, fresh.index);
      if (el) el.focus();
      return;
    }
    if (ctx.insertEntry) ctx.insertEntry(entry);
    else ctx.insertLemma(entry.lemma);
  }

  function setMode(m) {
    mode = m;
    setBanner();
    renderGrid();
  }

  function cancelReplace() {
    const wasReplace = openedForReplace;
    setMode({ type: 'insert' });
    if (wasReplace) close();
  }

  function open(opts = {}) {
    if (!built) build();
    const wasOpen = isOpen();
    if (opts.mode !== 'replace') openedForReplace = false;
    else if (!wasOpen) openedForReplace = true;
    aside.hidden = false;
    ctx.root.classList.add('picker-open');
    ctx.els.symbolsBtn.setAttribute('aria-pressed', 'true');
    setMode(opts.mode === 'replace' ? { type: 'replace', sid: opts.sid, key: opts.key, label: opts.label } : { type: 'insert' });
    if (opts.mode === 'replace') { els.search.value = ''; query = ''; renderGrid(); }
    if (opts.focus !== false) {
      // Only keyboard / mouse users get the search field: on a touch screen focusing it
      // pops up the on-screen keyboard over the grid the child came to tap.
      const target = opts.pointer === false || (!opts.pointer && finePointer()) ? els.search
        : els.tabs.querySelector('[aria-selected="true"]') || els.grid;
      try { target.focus({ preventScroll: true }); } catch { target.focus(); }
    }
  }

  function finePointer() {
    try { return !!(ctx.win && ctx.win.matchMedia && ctx.win.matchMedia('(hover: hover) and (pointer: fine)').matches); } catch { return false; }
  }

  /** Leave replace mode (page or notebook changed): the word it pointed at is gone. */
  function resetMode() {
    if (!built || mode.type !== 'replace') return;
    if (openedForReplace) close(false);
    else setMode({ type: 'insert' });
  }

  function close(restoreFocus = true) {
    if (!built || aside.hidden) return;
    aside.hidden = true;
    ctx.root.classList.remove('picker-open');
    ctx.els.symbolsBtn.setAttribute('aria-pressed', 'false');
    mode = { type: 'insert' };
    openedForReplace = false;
    setBanner();
    if (restoreFocus) ctx.els.symbolsBtn.focus();
  }

  function isOpen() { return built && !aside.hidden; }

  return {
    open, close, isOpen, resetMode,
    toggle(opts = {}) { if (isOpen()) close(); else open(opts); },
    refresh() { if (built) renderGrid(); },
  };
}
