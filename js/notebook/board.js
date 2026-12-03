// "Tabella" page: a communication board. A grid of big symbol buttons; a tap lights up
// the cell and shows the item's phrase in large text in the banner above the grid, so
// the communication partner can read what the child points at (`say`, or the board
// prefix + the word, made grammatical where easy: "Mi fa male" + testa → "Mi fa male la
// testa", "Ho bisogno di" + mamma → "Ho bisogno della mamma"). "Modifica tabella" lets
// an adult add symbols with the picker, remove/move items, edit the word and the
// phrase, the prefix and the columns. The cell builders are shared with child mode
// and the print view.
import { renderSymbol, renderUnknown } from '../render/symbol.js';
import { icon } from './icons.js';
import { promptDialog } from './dialogs.js';
import { messageBanner, showMessage, markChosen } from './dom.js';
import { BOARD_COLS, MAX_BOARD_ITEMS, pageType } from './store.js';

// ------------------------------------------------------------------ grammar helpers

const fold = s => String(s || '').normalize('NFC').toLocaleLowerCase('it').trim();

/** Italian definite article for a noun ("il", "lo", "la", "l'", "i", "gli", "le"). */
export function definiteArticle(word, gender = 'm', number = 'sg') {
  const w = fold(word);
  const vowel = /^[aeiouàèéìíòóùúh]/.test(w);
  const special = /^(s[bcdfgjklmnpqrstvwxyz]|z|gn|ps|pn|x|y)/.test(w);
  if (gender === 'f') return number === 'pl' ? 'le' : vowel ? "l'" : 'la';
  if (number === 'pl') return vowel || special ? 'gli' : 'i';
  return vowel ? "l'" : special ? 'lo' : 'il';
}

// di + il → del, a + la → alla, in + gli → negli…
const PREP_BASE = { di: 'de', a: 'a', da: 'da', in: 'ne', su: 'su' };
const ART_TAIL = { il: 'l', lo: 'llo', la: 'lla', "l'": "ll'", i: 'i', gli: 'gli', le: 'lle' };
// Words after which a noun takes the definite article ("Mi fa male la testa", "con la palla").
const ARTICLE_AFTER = new Set(['male', 'con', 'per', 'voglio', 'vorrei', 'dammi', 'prendo', 'cerco', 'guardo', 'chiamo', 'piace']);
// The verb agrees with a plural noun: "Mi fanno male i denti", "Mi piacciono le palle".
const PLURAL_VERB = [[/\bfa male$/i, 'fanno male'], [/\bpiace$/i, 'piacciono']];

/** Gender/number of the word under a symbol: from the lexicon ("denti" → pl), else the entry. */
export function itemFeatures(item, entry, lexicon) {
  const f = {};
  if (!entry || !item) return f;
  let matches = [];
  try { matches = (lexicon && typeof lexicon.lookup === 'function' && lexicon.lookup(item.label)) || []; } catch { matches = []; }
  const m = matches.find(x => x && x.entryId === entry.id);
  if (m && m.features) {
    if (m.features.number) f.number = m.features.number;
    if (m.features.gender) f.gender = m.features.gender;
  } else if (entry.feminine && fold(item.label) === fold(entry.feminine)) f.gender = 'f';
  if (!f.gender && (entry.gender === 'm' || entry.gender === 'f')) f.gender = entry.gender;
  return f;
}

/** True when the label is a known form of the entry (so its gender/number can be trusted). */
function knownForm(item, entry, lexicon) {
  const w = fold(item.label);
  if (w === fold(entry.lemma) || (entry.feminine && w === fold(entry.feminine))) return true;
  try { return ((lexicon && lexicon.lookup && lexicon.lookup(item.label)) || []).some(m => m && m.entryId === entry.id); } catch { return false; }
}

/** The phrase shown for an item. */
export function boardPhrase(board, item, { lexicon = null, byId = null } = {}) {
  if (item.say) return item.say;
  const label = String(item.label || '').trim();
  const prefix = String((board && board.prefix) || '').trim().replace(/[\s….:]+$/, '');
  if (!prefix) return label;
  const plain = `${prefix} ${label}`;
  const entry = item.entryId && byId ? byId.get(item.entryId) : null;
  if (!entry || !['noun', 'person'].includes(entry.pos) || !knownForm(item, entry, lexicon)) return plain;
  const f = itemFeatures(item, entry, lexicon);
  const number = f.number === 'pl' ? 'pl' : 'sg';
  const words = prefix.split(/\s+/);
  const last = fold(words[words.length - 1]);
  let head = words.slice(0, -1).join(' ');
  if (PREP_BASE[last]) {
    const art = definiteArticle(label, f.gender, number);
    const prep = PREP_BASE[last] + ART_TAIL[art];
    const word = words[words.length - 1];
    const cased = word[0] === word[0].toLocaleUpperCase('it') && word[0] !== word[0].toLocaleLowerCase('it') ? prep[0].toUpperCase() + prep.slice(1) : prep;
    return `${head ? head + ' ' : ''}${cased}${art === "l'" ? '' : ' '}${label}`;
  }
  if (ARTICLE_AFTER.has(last)) {
    head = number === 'pl' ? PLURAL_VERB.reduce((acc, [re, to]) => acc.replace(re, to), prefix) : prefix;
    const art = definiteArticle(label, f.gender, number);
    return `${head} ${art}${art === "l'" ? '' : ' '}${label}`;
  }
  return plain;
}

// ------------------------------------------------------------------ cells

const svgCache = new Map();
function itemSymbol(item, entry, features) {
  if (!entry) {
    const k = `?${fold(item.label).charAt(0)}`;
    if (!svgCache.has(k)) svgCache.set(k, renderUnknown(item.label, { size: null, title: '' }));
    return svgCache.get(k);
  }
  const k = `${entry.id}|${features.number || ''}|${features.gender || ''}`;
  if (!svgCache.has(k)) {
    if (svgCache.size > 1000) svgCache.clear();
    svgCache.set(k, renderSymbol(entry, features, { size: null, title: '' }));
  }
  return svgCache.get(k);
}

/**
 * One board cell. tag 'button' (editor, child mode) or 'span' (print).
 * The accessible name says the word and the phrase it shows.
 */
export function boardItemElement(h, board, item, { byId, lexicon, tag = 'button' }) {
  const entry = item.entryId && byId ? byId.get(item.entryId) : null;
  const features = itemFeatures(item, entry, lexicon);
  const phrase = boardPhrase(board, item, { lexicon, byId });
  const attrs = { class: `board-item${entry ? ` pos-${entry.pos}` : ' is-unknown'}`, dataset: { iid: item.id } };
  if (tag === 'button') {
    attrs.type = 'button';
    attrs['aria-label'] = phrase === item.label ? item.label : `${item.label}: «${phrase}»`;
  } else {
    attrs.role = 'img';
    attrs['aria-label'] = item.label;
  }
  return h(tag, attrs,
    h('span', { class: 'board-sym', html: itemSymbol(item, entry, features) }),
    h('span', { class: 'board-label', 'aria-hidden': tag === 'button' ? 'true' : null, text: item.label }));
}

/** The grid of a board (no edit tools). */
export function boardGridElement(h, board, { byId, lexicon, tag = 'button', cls = '' }) {
  return h('div', { class: `board-grid ${cls}`.trim(), dataset: { cols: String(board.cols) } },
    board.items.map(it => boardItemElement(h, board, it, { byId, lexicon, tag })));
}

export const BOARD_HINT = 'Tocca un simbolo: la frase compare qui.';

/** The banner above a board grid (see messageBanner). */
export function boardBanner(h, text = '') {
  return messageBanner(h, BOARD_HINT, text);
}

/** Prefix chip text: "Ho bisogno di…". */
const prefixText = prefix => `${String(prefix || '').trim().replace(/[\s….:]+$/, '')}…`;

/** Arrow keys move between the cells of a grid (Home/End too). */
export function onGridKey(e, win) {
  const cell = e.target.closest && e.target.closest('.board-item');
  if (!cell || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
  const grid = cell.closest('.board-grid');
  const cells = [...grid.querySelectorAll('button.board-item')];
  const i = cells.indexOf(cell);
  let cols = Number(grid.dataset.cols) || BOARD_COLS.default;
  try {
    const tpl = win && win.getComputedStyle ? win.getComputedStyle(grid).gridTemplateColumns : '';
    const n = tpl ? tpl.trim().split(/\s+/).length : 0;
    if (n > 1) cols = n; // the narrow-screen CSS may show fewer columns than the setting
  } catch { /* keep the setting */ }
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
  const j = e.key === 'Home' ? 0 : e.key === 'End' ? cells.length - 1 : i + step;
  if (j < 0 || j >= cells.length || j === i) return;
  e.preventDefault();
  cells[j].focus();
}

// ------------------------------------------------------------------ editor view

let seq = 0;
// The prefix chip can be chosen like a cell; never a valid item id ([A-Za-z0-9_-]).
const PREFIX_CHOICE = '#prefix';

export function createBoardView(ctx) {
  const { h, store } = ctx;
  let editing = false;
  let container = null;
  let pageId = null;
  let chosen = null; // id of the tapped item, PREFIX_CHOICE, or null

  const board = () => store.board(pageId);
  const page = () => store.page(pageId);

  function render(el, p) {
    container = el;
    if (pageId !== p.id) { editing = false; chosen = null; }
    pageId = p.id;
    draw();
  }

  function draw(focus = null) {
    const b = board();
    if (!container || !b) return;
    const prefixId = `board-prefix-${++seq}`;
    const bar = h('div', { class: 'board-bar' },
      prefixEl(b),
      h('button', { type: 'button', class: 'btn board-edit-toggle', dataset: { bact: 'edit' }, 'aria-pressed': editing ? 'true' : 'false' },
        h('span', { html: icon(editing ? 'check' : 'pencil') }), h('span', { text: editing ? 'Fine modifiche' : 'Modifica tabella' })));

    const settings = editing ? h('div', { class: 'board-settings' },
      h('div', { class: 'field board-prefix-field' },
        h('label', { for: prefixId, text: 'Inizio della frase' }),
        h('input', { id: prefixId, type: 'text', class: 'board-prefix-input', value: b.prefix, maxlength: '120', autocomplete: 'off', placeholder: 'Per esempio: Ho bisogno di', lang: 'it' })),
      h('fieldset', { class: 'field seg board-cols' },
        h('legend', { text: 'Colonne' }),
        h('div', { class: 'seg-row' }, [3, 4, 5, 6].map(n => {
          const fid = `board-cols-${++seq}`;
          return h('span', { class: 'seg-opt' },
            h('input', { type: 'radio', id: fid, name: `board-cols-${pageId}`, value: String(n), checked: n === b.cols }),
            h('label', { for: fid, text: String(n) }));
        }))),
      h('button', { type: 'button', class: 'btn btn-primary board-add', dataset: { bact: 'add' } },
        h('span', { html: icon('plus') }), h('span', { text: 'Aggiungi un simbolo' })))
      : null;

    const grid = h('div', { class: `board-grid${editing ? ' is-editing' : ''}`, dataset: { cols: String(b.cols) }, role: 'group', 'aria-label': editing ? 'Simboli della tabella (modifica)' : 'Tabella: tocca un simbolo per mostrare la frase' },
      b.items.map((it, i) => {
        const cell = boardItemElement(h, b, it, { byId: ctx.byId, lexicon: ctx.lexicon });
        if (!editing) return cell;
        const name = `«${it.label}»`;
        const tool = (act, ic, label, disabled = false) => h('button', { type: 'button', class: 'btn icon-btn tool', dataset: { bact: act, iid: it.id }, 'aria-label': label, title: label, html: icon(ic), disabled });
        return h('div', { class: 'board-slot', dataset: { iid: it.id } }, cell,
          h('div', { class: 'board-tools' },
            tool('left', 'left', `Sposta ${name} a sinistra`, i === 0),
            tool('right', 'right', `Sposta ${name} a destra`, i === b.items.length - 1),
            tool('edit-item', 'pencil', `Cambia la parola o la frase di ${name}`),
            tool('remove', 'trash', `Togli ${name} dalla tabella`)));
      }));
    const empty = b.items.length ? null : h('p', { class: 'board-empty', text: editing
      ? 'La tabella è vuota: premi «Aggiungi un simbolo» e scegli i simboli.'
      : 'La tabella è vuota. Premi «Modifica tabella» per aggiungere i simboli.' });

    const banner = b.items.length ? boardBanner(h) : null;
    container.replaceChildren(h('section', { class: 'board-view', 'aria-label': 'Tabella' }, bar, settings, empty, banner, grid));
    paintChoice();
    if (focus) {
      const target = typeof focus === 'function' ? focus(container) : container.querySelector(focus);
      if (target) target.focus();
    }
  }

  function setEditing(on) {
    editing = on;
    draw('.board-edit-toggle');
    ctx.announce(on ? 'Modifica della tabella attiva' : 'Modifiche finite');
    if (!on && ctx.picker && ctx.picker.isOpen()) ctx.picker.close(false);
  }

  function chosenText(b) {
    if (chosen === PREFIX_CHOICE) return b.prefix.trim() ? prefixText(b.prefix) : '';
    const it = chosen && b.items.find(x => x.id === chosen);
    return it ? boardPhrase(b, it, { lexicon: ctx.lexicon, byId: ctx.byId }) : '';
  }

  /** Light up the chosen cell (or prefix chip) and show its phrase in the banner. */
  function paintChoice() {
    const b = board();
    if (!container || !b) return;
    const text = chosenText(b);
    if (!text) chosen = null;
    const el = chosen === PREFIX_CHOICE ? container.querySelector('.board-prefix') : chosen ? itemEl(chosen) : null;
    markChosen(container, 'button.board-item, .board-prefix', el);
    showMessage(container.querySelector('.say-banner'), text);
  }

  function choose(id) {
    chosen = id;
    paintChoice();
  }

  function itemEl(iid) {
    return [...container.querySelectorAll('button.board-item')].find(b => b.dataset.iid === iid) || null;
  }
  function toolEl(iid, act) {
    return [...container.querySelectorAll(`[data-bact="${act}"]`)].find(b => b.dataset.iid === iid) || null;
  }

  async function editItem(iid) {
    const b = board(), it = store.boardItem(pageId, iid);
    if (!it) return;
    const auto = boardPhrase(b, { ...it, say: '' }, { lexicon: ctx.lexicon, byId: ctx.byId });
    const r = await promptDialog(ctx, {
      title: 'Cambia il simbolo della tabella',
      fields: [
        { name: 'label', label: 'Parola sotto il simbolo', value: it.label },
        { name: 'say', label: 'Frase mostrata (vuota = automatica)', value: it.say || '', placeholder: auto },
      ],
      okLabel: 'Salva',
    });
    if (!r || !store.boardItem(pageId, iid)) return;
    store.updateBoardItem(pageId, iid, { label: r.label || it.label, say: r.say });
    draw(() => toolEl(iid, 'edit-item'));
  }

  function removeItem(iid) {
    const removed = store.removeBoardItem(pageId, iid);
    if (!removed) return;
    const pid = pageId;
    const items = board().items;
    const next = items[Math.min(removed.index, items.length - 1)];
    // Focus the next remove button (never a text field: no on-screen keyboard after a tap).
    draw(() => (next && toolEl(next.id, 'remove')) || container.querySelector('.board-add'));
    ctx.toast(`«${removed.item.label}» tolto dalla tabella.`, {
      action: {
        label: 'Annulla',
        fn: () => {
          if (!store.restoreBoardItem(pid, removed.index, removed.item)) return;
          if (pageId === pid && container && container.isConnected) draw(() => toolEl(removed.item.id, 'remove'));
        },
      },
    });
  }

  function onClick(e) {
    const btn = e.target.closest('button');
    if (!btn || !container.contains(btn)) return;
    const b = board();
    if (!b) return;
    if (btn.classList.contains('board-item')) {
      if (b.items.some(x => x.id === btn.dataset.iid)) choose(btn.dataset.iid);
      return;
    }
    const act = btn.dataset.bact;
    const iid = btn.dataset.iid;
    if (act === 'prefix') choose(PREFIX_CHOICE);
    else if (act === 'edit') setEditing(!editing);
    else if (act === 'add') ctx.picker.open({ pointer: e.detail > 0 });
    else if (act === 'left' || act === 'right') {
      const to = store.moveBoardItem(pageId, iid, act === 'left' ? -1 : 1);
      draw(() => { const t = toolEl(iid, act); return t && !t.disabled ? t : itemEl(iid); });
      ctx.announce(`Spostato in posizione ${to + 1}`);
    } else if (act === 'edit-item') editItem(iid);
    else if (act === 'remove') removeItem(iid);
  }

  /** The prefix as a chip that can be tapped like a cell ("Ho bisogno di…"); none without a prefix. */
  function prefixEl(b) {
    return b.prefix.trim()
      ? h('button', { type: 'button', class: 'btn board-prefix', dataset: { bact: 'prefix' } },
        h('span', { class: 'board-prefix-text', text: prefixText(b.prefix) }))
      : null;
  }

  function onPrefixInput(input) {
    store.updateBoard(pageId, { prefix: input.value });
    // The phrases changed: redraw the prefix chip, the cells and the banner, but not the field (caret).
    const b = board();
    const bar = container.querySelector('.board-bar');
    const old = bar && bar.querySelector('.board-prefix');
    const chip = prefixEl(b);
    if (old && chip) old.replaceWith(chip);
    else if (old) old.remove();
    else if (chip && bar) bar.prepend(chip);
    for (const cell of container.querySelectorAll('button.board-item')) {
      const it = b.items.find(x => x.id === cell.dataset.iid);
      if (it) cell.replaceWith(boardItemElement(h, b, it, { byId: ctx.byId, lexicon: ctx.lexicon }));
    }
    paintChoice();
  }

  function onColsChange(radio) {
    store.updateBoard(pageId, { cols: Number(radio.value) });
    const grid = container.querySelector('.board-grid');
    if (grid) grid.dataset.cols = String(board().cols);
    ctx.announce(`${board().cols} colonne`);
  }

  /** Picker → board: add the chosen symbol (edit mode turns on so it can be arranged). */
  function addEntry(entry) {
    const b = board();
    if (!b) return null;
    if (b.items.length >= MAX_BOARD_ITEMS) {
      ctx.toast(`La tabella è piena (massimo ${MAX_BOARD_ITEMS} simboli).`, { kind: 'warn' });
      return null;
    }
    const it = store.addBoardItem(pageId, { entryId: entry.id, label: entry.lemma });
    if (!it) return null;
    editing = true;
    draw();
    const el = itemEl(it.id);
    if (el) {
      el.classList.add('flash');
      setTimeout(() => el.classList.remove('flash'), 800);
      if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    }
    ctx.announce(`Aggiunto alla tabella: ${it.label}`);
    return it;
  }

  function attach(el) {
    el.addEventListener('click', e => { if (container && container.isConnected && pageType(page()) === 'board') onClick(e); });
    const active = () => container && container.isConnected && pageType(page()) === 'board';
    el.addEventListener('input', e => { if (active() && e.target.classList.contains('board-prefix-input')) onPrefixInput(e.target); });
    el.addEventListener('change', e => { if (active() && e.target.type === 'radio' && e.target.name.startsWith('board-cols')) onColsChange(e.target); });
    el.addEventListener('keydown', e => { if (container && container.isConnected && pageType(page()) === 'board') onGridKey(e, ctx.win); });
  }

  return {
    render, attach, addEntry,
    get editing() { return editing; },
    setEditing,
    reset() { editing = false; },
  };
}
