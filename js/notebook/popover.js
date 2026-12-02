// Popover opened by clicking a symbol cell: alternative symbols, plural,
// tense, negation, text-only, "choose another symbol" and reset.
import { renderSymbol } from '../render/symbol.js';
import { cellSymbol } from './strip.js';
import { icon } from './icons.js';

const PLURAL_POS = new Set(['noun', 'person']);

export function createPopover(ctx) {
  const { h, doc, win } = ctx;
  let el = null;
  let cur = null; // { sid, key, index }
  let anchor = null;

  function findCell() {
    const cells = ctx.cellsFor(cur.sid);
    return cells.find(c => c.key === cur.key) || cells.find(c => c.index === cur.index && c.key) || null;
  }

  function open(sid, index, anchorEl) {
    ctx.flushPending(sid);
    close(false);
    const cell = ctx.cellsFor(sid).find(c => String(c.index) === String(index));
    if (!cell || !cell.key) return;
    cur = { sid, key: cell.key, index: cell.index };
    anchor = anchorEl;
    el = h('div', { class: 'popover', role: 'dialog', 'aria-modal': 'false' });
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', onKey);
    ctx.root.append(el);
    fill(cell);
    position();
    doc.addEventListener('pointerdown', onOutside, true);
    win.addEventListener('resize', position);
    doc.addEventListener('scroll', position, true);
    const first = el.querySelector('.pop-body button');
    (first || el.querySelector('button')).focus();
    if (anchor) anchor.setAttribute('aria-expanded', 'true');
  }

  function close(restoreFocus = true) {
    if (!el) return;
    doc.removeEventListener('pointerdown', onOutside, true);
    win.removeEventListener('resize', position);
    doc.removeEventListener('scroll', position, true);
    el.remove();
    el = null;
    if (anchor && anchor.isConnected) {
      anchor.setAttribute('aria-expanded', 'false');
      if (restoreFocus) anchor.focus();
    }
    cur = null;
    anchor = null;
  }

  function onOutside(e) {
    if (el && !el.contains(e.target) && !(anchor && anchor.contains(e.target))) close(false);
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return; }
    if (e.key === 'Tab') {
      // Non-modal popover appended at the end of the DOM: tabbing past either end returns to the cell.
      const items = [...el.querySelectorAll('button:not([disabled])')];
      const i = items.indexOf(doc.activeElement);
      if ((e.shiftKey && i === 0) || (!e.shiftKey && i === items.length - 1)) { e.preventDefault(); close(true); }
    }
  }

  /** Re-render after an action; the edited word may have a new key/position. */
  function follow(newKey, focusSelector) {
    if (!el || !cur) return;
    if (newKey) cur.key = newKey;
    const cell = findCell();
    if (!cell) { close(false); return; }
    cur.index = cell.index;
    anchor = ctx.cellEl(cur.sid, cell.index) || anchor;
    fill(cell);
    position();
    const again = focusSelector && el.querySelector(focusSelector);
    (again || el.querySelector('button')).focus();
  }

  function onClick(e) {
    const btn = e.target.closest('button[data-act]');
    if (!btn || !cur) return;
    const cell = findCell();
    if (!cell) return close(false);
    const A = ctx.actions;
    const act = btn.dataset.act;
    let key = cell.key;
    switch (act) {
      case 'close': return close(true);
      case 'plural': key = A.togglePlural(cur.sid, cell); break;
      case 'tense': key = A.setTense(cur.sid, cell, btn.dataset.tense); break;
      case 'neg': key = A.toggleNegation(cur.sid, cell); break;
      case 'textonly': key = A.toggleTextOnly(cur.sid, cell); break;
      case 'alt': key = A.chooseEntry(cur.sid, cell, btn.dataset.id); break;
      case 'reset': key = A.reset(cur.sid, cell); break;
      case 'pick': {
        const { sid } = cur;
        close(false);
        ctx.picker.open({ mode: 'replace', sid, key: cell.key, label: cell.label, pointer: e.detail > 0 ? true : undefined });
        return;
      }
      case 'speak': ctx.speakText(cell.label.replace(/[.,;:!?…]+$/, '')); return;
      default: return;
    }
    follow(key, act === 'tense' ? `[data-act="tense"][data-tense="${btn.dataset.tense}"]` : `[data-act="${act}"]`);
  }

  function toggle(act, label, pressed, extra = {}) {
    return h('button', { type: 'button', class: 'pop-toggle', 'aria-pressed': pressed ? 'true' : 'false', dataset: { act, ...extra } },
      h('span', { class: 'pop-switch', 'aria-hidden': 'true' }), label);
  }

  function fill(cell) {
    const e = cell.entry, f = cell.features || {};
    el.setAttribute('aria-label', `Opzioni per «${cell.label}»`);
    const preview = h('span', { class: 'pop-preview', html: cellSymbol(cell) || '' });
    const sub = e ? `Simbolo: ${e.lemma}` : cell.textOnly ? 'Solo testo' : 'Questa parola non ha ancora un simbolo';
    const head = h('div', { class: 'pop-head' }, preview,
      h('div', { class: 'pop-title' }, h('strong', { text: cell.label }), h('span', { class: 'muted', text: sub })),
      h('button', { type: 'button', class: 'btn icon-btn', 'aria-label': 'Ascolta la parola', html: icon('speaker'), dataset: { act: 'speak' } }),
      h('button', { type: 'button', class: 'btn icon-btn', 'aria-label': 'Chiudi', html: icon('close'), dataset: { act: 'close' } }));

    const sections = [];
    const alts = cell.alternatives || [];
    if (alts.length > 1 || (alts.length && cell.textOnly)) {
      sections.push(h('div', { class: 'pop-sec' },
        h('div', { class: 'pop-label', text: 'Simboli per questa parola' }),
        h('div', { class: 'pop-alts' }, alts.map(a => h('button', {
          type: 'button', class: 'pop-alt', dataset: { act: 'alt', id: a.id },
          'aria-pressed': e && e.id === a.id ? 'true' : 'false', 'aria-label': `Simbolo ${a.lemma}`,
        }, h('span', { class: 'pop-alt-sym', html: renderSymbol(a, f, { size: null, title: '' }) }), h('span', { text: a.lemma }))))));
    }
    if (e) {
      const gram = [];
      if (PLURAL_POS.has(e.pos) && e.countable !== false) gram.push(toggle('plural', 'Plurale (più di uno)', f.number === 'pl'));
      if (e.pos === 'verb') {
        const t = f.tense === 'past' || f.tense === 'fut' ? f.tense : 'pres';
        gram.push(h('div', { class: 'pop-tense', role: 'group', 'aria-label': 'Tempo del verbo' },
          [['past', 'Passato', 'left'], ['pres', 'Presente', null], ['fut', 'Futuro', 'right']].map(([v, label, ic]) =>
            h('button', { type: 'button', class: 'seg-btn', 'aria-pressed': t === v ? 'true' : 'false', dataset: { act: 'tense', tense: v } },
              ic === 'left' ? h('span', { html: icon('left') }) : null, label, ic === 'right' ? h('span', { html: icon('right') }) : null))));
      }
      if (e.pos !== 'neg') gram.push(toggle('neg', 'Negazione (non)', !!f.negated));
      if (gram.length) sections.push(h('div', { class: 'pop-sec' }, h('div', { class: 'pop-label', text: 'Grammatica' }), gram));
    }
    const canSymbol = !cell.textOnly || (cell.matches && cell.matches.length) || (cell.override && cell.override.entryId === null);
    sections.push(h('div', { class: 'pop-sec pop-more' },
      canSymbol ? toggle('textonly', 'Solo testo (nessun simbolo)', cell.textOnly) : null,
      h('button', { type: 'button', class: 'btn', dataset: { act: 'pick' }, html: icon('grid') + `<span>${e ? 'Scegli un altro simbolo…' : 'Scegli un simbolo…'}</span>` }),
      cell.override ? h('button', { type: 'button', class: 'btn btn-quiet', dataset: { act: 'reset' }, html: icon('undo') + '<span>Ripristina</span>' }) : null));

    el.replaceChildren(head, h('div', { class: 'pop-body' }, sections));
  }

  function position() {
    if (!el) return;
    if (!anchor || !anchor.isConnected || win.innerWidth < 640) { el.classList.add('as-sheet'); el.style.left = ''; el.style.top = ''; return; }
    el.classList.remove('as-sheet');
    const r = anchor.getBoundingClientRect();
    const w = el.offsetWidth || 340, hgt = el.offsetHeight || 300;
    const left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, win.innerWidth - w - 8));
    let top = r.bottom + 8;
    if (top + hgt > win.innerHeight - 8 && r.top - hgt - 8 > 8) top = r.top - hgt - 8;
    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(Math.max(8, top))}px`;
  }

  return {
    open, close, follow,
    get isOpen() { return !!el; },
    get current() { return cur; },
    isAnchor: node => !!el && anchor === node,
  };
}
