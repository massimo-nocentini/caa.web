// "Dizionario dei simboli": a full-screen view listing every symbol of the registry,
// grouped by category (registry order), with a "Legenda" of the visual grammar drawn
// with real symbols. Search (lexicon.search, else lemma filter), category filter,
// symbol size S/M/L, and «Stampa il dizionario» (prints only the current selection).
import { renderSymbol, POS_COLORS } from '../render/symbol.js';
import { roleLegend } from './roles-view.js';
import { icon } from './icons.js';
import { debounce } from './dom.js';

export const DICT_SIZES = ['S', 'M', 'L'];
const FEM_ARTICLE = { il: 'la', un: 'una' };

const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase('it').trim();

const svgCache = new Map();
function sym(entry, features = {}) {
  const k = `${entry.id}|${features.gender || ''}|${features.number || ''}|${features.tense || ''}|${features.negated ? 1 : 0}`;
  if (!svgCache.has(k)) {
    if (svgCache.size > 3000) svgCache.clear();
    svgCache.set(k, renderSymbol(entry, features, { size: null, title: '' }));
  }
  return svgCache.get(k);
}

/** The feminine drawing of an entry (variants with gender 'f'), or null. */
export function feminineOf(entry) {
  const vs = Array.isArray(entry && entry.variants) ? entry.variants : [];
  if (!vs.some(v => v && v.when && v.when.gender === 'f')) return null;
  return { label: entry.feminine || FEM_ARTICLE[entry.id] || `${entry.lemma} (femminile)` };
}

/** Ids matching a search, or null when there is no query. */
export function matchingIds(query, { lexicon = null, entries = [] } = {}) {
  const q = fold(query);
  if (!q) return null;
  const ids = new Set();
  try {
    const found = lexicon && typeof lexicon.search === 'function' ? lexicon.search(query, { limit: 2000 }) : null;
    for (const e of found || []) if (e && e.id) ids.add(e.id);
  } catch (err) { console.error(err); }
  for (const e of entries) if (fold(e.lemma).includes(q)) ids.add(e.id);
  return ids;
}

/** Categories (registry order) with the entries to show: [{id, label, entries}]. */
export function dictionaryGroups(registry, { query = '', cat = 'all', lexicon = null } = {}) {
  const cats = registry.CATEGORIES || [];
  const ids = matchingIds(query, { lexicon, entries: registry.ALL || cats.flatMap(c => c.entries || []) });
  return cats
    .filter(c => cat === 'all' || c.id === cat)
    .map(c => ({ id: c.id, label: c.label, entries: (c.entries || []).filter(e => e && e.svg && (!ids || ids.has(e.id))) }))
    .filter(g => g.entries.length);
}

function cellEl(h, entry) {
  const fem = feminineOf(entry);
  const form = (svg, word, cls = '') => h('span', { class: `dict-form ${cls}`.trim() },
    h('span', { class: 'dict-sym', html: svg }),
    h('span', { class: 'dict-word', text: word }));
  return h('li', { class: `dict-cell pos-${entry.pos}${fem ? ' has-fem' : ''}`, dataset: { id: entry.id } },
    form(sym(entry), entry.lemma),
    fem ? form(sym(entry, { gender: 'f', number: 'sg' }), fem.label, 'is-fem') : null);
}

/** Category sections (heading + grid). */
export function groupElements(h, groups, { headingTag = 'h2' } = {}) {
  return groups.map(g => h('section', { class: 'dict-cat', dataset: { cat: g.id }, 'aria-label': g.label },
    h(headingTag, { class: 'dict-cat-title' }, g.label, ' ', h('span', { class: 'dict-count', text: `(${g.entries.length})` })),
    h('ul', { class: 'dict-grid' }, g.entries.map(e => cellEl(h, e)))));
}

// ------------------------------------------------------------------ legend

function pick(byId, ids, pos) {
  for (const id of ids) { const e = byId.get(id); if (e && (!pos || pos.includes(e.pos))) return e; }
  return null;
}

function safeInflect(lexicon, entry, f, fallback) {
  try {
    const w = lexicon && typeof lexicon.inflect === 'function' ? lexicon.inflect(entry, f) : '';
    return typeof w === 'string' && w ? w : fallback;
  } catch { return fallback; }
}

function example(h, svg, word, note = '') {
  return h('figure', { class: 'dict-ex' },
    h('span', { class: 'dict-sym', html: svg }),
    h('figcaption', {}, h('span', { class: 'dict-word', text: word }), note ? h('span', { class: 'dict-note', text: note }) : null));
}

function legendBlock(h, title, text, examples) {
  return h('div', { class: 'legend-block' },
    h('h3', { text: title }),
    text ? h('p', { class: 'legend-text', text }) : null,
    examples && examples.length ? h('div', { class: 'legend-examples' }, examples) : null);
}

/** The "Legenda" section: visual grammar with real rendered examples. */
export function legendElement(h, { byId, lexicon = null, headingTag = 'h2' }) {
  const blocks = [];
  const noun = pick(byId, ['palla', 'libro', 'bambino', 'casa'], ['noun', 'person']);
  if (noun) {
    blocks.push(legendBlock(h, 'Plurale', 'Due copie del simbolo, una davanti all’altra, vogliono dire «tanti».', [
      example(h, sym(noun), noun.lemma, 'uno'),
      example(h, sym(noun, { number: 'pl' }), safeInflect(lexicon, noun, { number: 'pl' }, `${noun.lemma}…`), 'tanti (plurale)'),
    ]));
  }
  const verb = pick(byId, ['mangiare', 'giocare', 'bere', 'andare'], ['verb']);
  if (verb) {
    const f1 = t => ({ tense: t, mood: 'ind', person: 1, number: 'sg' });
    blocks.push(legendBlock(h, 'Passato e futuro', 'Una freccia sopra l’azione: verso sinistra è già successo (passato), verso destra deve ancora succedere (futuro).', [
      example(h, sym(verb, { tense: 'past' }), safeInflect(lexicon, verb, f1('past'), verb.lemma), 'passato'),
      example(h, sym(verb), safeInflect(lexicon, verb, f1('pres'), verb.lemma), 'adesso'),
      example(h, sym(verb, { tense: 'fut' }), safeInflect(lexicon, verb, f1('fut'), verb.lemma), 'futuro'),
    ]));
    blocks.push(legendBlock(h, 'Negazione', 'Una barra rossa obliqua sopra il simbolo vuol dire «non».', [
      example(h, sym(verb, { negated: true }), `non ${safeInflect(lexicon, verb, f1('pres'), verb.lemma)}`, 'negazione'),
    ]));
  }
  const il = byId.get('il'), un = byId.get('un');
  if (il || un) {
    const ex = [];
    if (il) {
      ex.push(example(h, sym(il, { gender: 'm', number: 'sg' }), 'il', 'maschile singolare'),
        example(h, sym(il, { gender: 'f', number: 'sg' }), 'la', 'femminile singolare'),
        example(h, sym(il, { gender: 'm', number: 'pl' }), 'i', 'maschile plurale'),
        example(h, sym(il, { gender: 'f', number: 'pl' }), 'le', 'femminile plurale'));
    }
    if (un) {
      ex.push(example(h, sym(un, { gender: 'm', number: 'sg' }), 'un', 'maschile'),
        example(h, sym(un, { gender: 'f', number: 'sg' }), 'una', 'femminile'));
    }
    blocks.push(legendBlock(h, 'Articoli',
      'Pieno = determinativo (il, la, i, le); vuoto = indeterminativo (un, una). Quadrato = maschile, cerchio = femminile. Una forma = singolare, due forme = plurale.', ex));
  }
  const seen = new Map();
  for (const c of Object.values(POS_COLORS)) if (!seen.has(c.label)) seen.set(c.label, c);
  blocks.push(h('div', { class: 'legend-block' },
    h('h3', { text: 'Colori dei tipi di parola' }),
    h('p', { class: 'legend-text', text: 'Con «Colori grammaticali» attivo, ogni casella ha un colore tenue secondo il tipo di parola (la scritta resta sempre sotto il simbolo).' }),
    h('ul', { class: 'pos-legend dict-pos-legend', 'aria-label': 'Legenda dei colori' },
      [...seen.values()].map(c => h('li', {}, h('span', { class: 'swatch', style: `background:${c.bg};border-color:${c.border}` }), c.label)))));
  blocks.push(h('div', { class: 'legend-block' },
    h('h3', { text: 'Analisi logica' }),
    h('p', { class: 'legend-text', text: 'Sotto la frase, una parentesi con un’etichetta per ogni parte: il tipo di linea e la sigla le distinguono anche senza colori.' }),
    roleLegend(h)));
  return h('section', { class: 'dict-legend', 'aria-label': 'Legenda' },
    h(headingTag, { class: 'dict-cat-title', text: 'Legenda' }),
    h('div', { class: 'legend-blocks' }, blocks));
}

// ------------------------------------------------------------------ view

export function createDictionary(ctx) {
  const { h, doc, registry } = ctx;
  let el = null, returnFocus = null;
  const state = { query: '', cat: 'all', size: 'M' };
  let els = {};

  const showLegend = () => !state.query && (state.cat === 'all' || state.cat === 'legend');
  const groups = () => (state.cat === 'legend' ? [] : dictionaryGroups(registry, { query: state.query, cat: state.cat, lexicon: ctx.lexicon }));

  function renderBody() {
    const gs = groups();
    const n = gs.reduce((a, g) => a + g.entries.length, 0);
    els.status.textContent = state.query
      ? (n ? `${n} simboli per «${state.query}»` : `Nessun simbolo per «${state.query}».`)
      : state.cat === 'legend' ? 'Solo la legenda' : `${n} simboli`;
    els.body.replaceChildren(
      ...(showLegend() ? [legendElement(h, { byId: ctx.byId, lexicon: ctx.lexicon })] : []),
      ...groupElements(h, gs));
  }

  function build() {
    const titleId = 'dict-title';
    const searchId = 'dict-search', catId = 'dict-cat';
    els.search = h('input', { id: searchId, type: 'search', class: 'dict-search', placeholder: 'Cerca un simbolo…', autocomplete: 'off', spellcheck: 'false', lang: 'it', value: state.query });
    els.cat = h('select', { id: catId, class: 'dict-cat-select' },
      h('option', { value: 'all', text: 'Tutte le categorie', selected: state.cat === 'all' }),
      h('option', { value: 'legend', text: 'Solo la legenda', selected: state.cat === 'legend' }),
      (registry.CATEGORIES || []).map(c => h('option', { value: c.id, text: c.label, selected: state.cat === c.id })));
    const sizes = h('fieldset', { class: 'seg dict-sizes' },
      h('legend', { class: 'visually-hidden', text: 'Dimensione dei simboli' }),
      h('div', { class: 'seg-row' }, DICT_SIZES.map(s => {
        const fid = `dict-size-${s}`;
        return h('span', { class: 'seg-opt' },
          h('input', { type: 'radio', id: fid, name: 'dict-size', value: s, checked: s === state.size }),
          h('label', { for: fid }, s, h('span', { class: 'visually-hidden', text: { S: ' (simboli piccoli)', M: ' (simboli medi)', L: ' (simboli grandi)' }[s] })));
      })));
    els.status = h('p', { class: 'dict-status', role: 'status' });
    els.body = h('div', { class: 'dict-body' });
    el = h('div', { class: 'dict', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId, dataset: { dsize: state.size } },
      h('header', { class: 'dict-head' },
        h('div', { class: 'dict-head-row' },
          h('h1', { id: titleId, class: 'dict-title', tabindex: '-1', text: 'Dizionario dei simboli' }),
          h('button', { type: 'button', class: 'btn dict-print', dataset: { dact: 'print' } }, h('span', { html: icon('print') }), h('span', { text: 'Stampa il dizionario' })),
          h('button', { type: 'button', class: 'btn icon-btn dict-close', dataset: { dact: 'close' }, 'aria-label': 'Chiudi il dizionario', html: icon('close') })),
        h('div', { class: 'dict-tools' },
          h('div', { class: 'dict-field' }, h('label', { for: searchId, class: 'visually-hidden', text: 'Cerca un simbolo' }), els.search),
          h('div', { class: 'dict-field' }, h('label', { for: catId, class: 'visually-hidden', text: 'Categoria' }), els.cat),
          sizes),
        els.status),
      els.body);

    const onSearch = debounce(() => { state.query = els.search.value.trim(); renderBody(); }, 150);
    els.search.addEventListener('input', onSearch);
    els.search.addEventListener('keydown', e => {
      if (e.key === 'Escape' && els.search.value) { e.preventDefault(); e.stopPropagation(); els.search.value = ''; state.query = ''; renderBody(); }
    });
    els.cat.addEventListener('change', () => { state.cat = els.cat.value; renderBody(); });
    el.addEventListener('change', e => {
      if (e.target.name !== 'dict-size') return;
      state.size = e.target.value;
      el.dataset.dsize = state.size;
    });
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-dact]');
      if (!b) return;
      if (b.dataset.dact === 'close') close();
      else if (b.dataset.dact === 'print') print();
    });
    el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); close(); } });
  }

  function open() {
    if (el) return;
    returnFocus = doc.activeElement;
    build();
    ctx.root.append(el);
    ctx.root.classList.add('dict-on');
    renderBody();
    el.querySelector('.dict-title').focus();
  }

  function close() {
    if (!el) return;
    el.remove();
    el = null;
    els = {};
    ctx.root.classList.remove('dict-on');
    // Opened from the menu, the menu item is hidden by now: go back to the Menu button.
    const usable = returnFocus && returnFocus.isConnected && !returnFocus.closest('[hidden]') && returnFocus !== doc.body;
    const target = usable ? returnFocus : ctx.els.menuBtn;
    if (target && typeof target.focus === 'function') target.focus();
  }

  /** Fill the print root with the current selection; returns the number of symbols. */
  function buildPrint() {
    const gs = groups();
    const n = gs.reduce((a, g) => a + g.entries.length, 0);
    const what = state.query ? `Ricerca: «${state.query}»` : state.cat === 'all' ? 'Tutti i simboli'
      : state.cat === 'legend' ? 'Legenda' : ((registry.CATEGORIES || []).find(c => c.id === state.cat) || {}).label || '';
    ctx.els.printRoot.replaceChildren(h('section', { class: 'print-dict', dataset: { dsize: state.size } },
      h('header', { class: 'print-head' },
        h('div', { class: 'print-meta' }, h('span', { text: 'Quaderno CAA' }), h('span', { text: `${what}${n ? ` · ${n} simboli` : ''}` })),
        h('h1', { class: 'print-title', text: 'Dizionario dei simboli' })),
      showLegend() ? legendElement(h, { byId: ctx.byId, lexicon: ctx.lexicon }) : null,
      ...groupElements(h, gs)));
    ctx.root.classList.remove('printing-info');
    ctx.root.classList.add('printing-dict');
    return n + (showLegend() ? 1 : 0);
  }

  function print() {
    if (!buildPrint()) { ctx.toast('Non c’è niente da stampare: cambia la ricerca.'); ctx.root.classList.remove('printing-dict'); ctx.els.printRoot.replaceChildren(); return; }
    if (ctx.win && typeof ctx.win.print === 'function') ctx.win.print();
  }

  return {
    open, close, print, buildPrint,
    get isOpen() { return !!el; },
    get state() { return { ...state }; },
  };
}
