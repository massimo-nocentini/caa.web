// Cells → DOM: the strip of symbol cells (symbol above, word below), shared by
// the editor, the child mode and the print view.
import { renderSymbol, renderUnknown, renderNumber } from '../render/symbol.js';

const cache = new Map();
const CACHE_MAX = 3000;

function cached(key, make) {
  let s = cache.get(key);
  if (s === undefined) {
    if (cache.size > CACHE_MAX) cache.clear();
    s = make();
    cache.set(key, s);
  }
  return s;
}

/** SVG markup for a cell (decorative: the cell carries the label). '' for text-only cells. */
export function cellSymbol(cell) {
  if (cell.textOnly || cell.kind === 'punct') return '';
  const f = cell.features || {};
  if (cell.entry) {
    const k = `${cell.entry.id}|${f.number || ''}|${f.tense || ''}|${f.negated ? 1 : 0}`;
    return cached(k, () => renderSymbol(cell.entry, f, { size: null, title: '' }));
  }
  if (cell.kind === 'number') return cached(`#${cell.text}`, () => renderNumber(cell.text, { size: null, title: '' }));
  return cached(`?${cell.text.charAt(0).toLowerCase()}`, () => renderUnknown(cell.text, { size: null, title: '' }));
}

/** CSS classes describing a cell. */
export function cellClasses(cell) {
  const c = ['cell'];
  if (cell.entry) c.push(`pos-${cell.entry.pos}`);
  if (cell.textOnly) c.push('is-text');
  if (cell.functionWord) c.push('is-function');
  if (cell.unknown && cell.kind !== 'number') c.push('is-unknown');
  if (cell.kind === 'number') c.push('is-number');
  if (cell.kind === 'punct') c.push('is-punct');
  if (cell.override) c.push('has-override');
  return c.join(' ');
}

/** Italian accessible description of a cell. */
export function cellLabel(cell) {
  // The attached punctuation is shown, not read ("mamma." → "mamma").
  const parts = [cell.kind === 'punct' ? cell.label : cell.label.replace(/[.,;:!?…»)"]+$/, '') || cell.label];
  if (cell.entry) {
    const f = cell.features || {};
    const notes = [];
    if (f.number === 'pl' && (cell.entry.pos === 'noun' || cell.entry.pos === 'person')) notes.push('plurale');
    if (f.tense === 'past' && cell.entry.pos === 'verb') notes.push('passato');
    if (f.tense === 'fut' && cell.entry.pos === 'verb') notes.push('futuro');
    if (f.negated) notes.push('negazione');
    parts.push(`simbolo «${cell.entry.lemma}»${notes.length ? ` (${notes.join(', ')})` : ''}`);
  } else if (cell.textOnly) parts.push('solo testo');
  else parts.push('senza simbolo');
  return parts.join(': ');
}

/**
 * Build cell elements. `interactive` → <button> cells (editor); otherwise <span>.
 * Returns the list of elements (hidden function words are skipped); each element
 * has dataset.index = token index (the popover and focus find the cell by it).
 */
export function stripElements(h, cells, { interactive = false } = {}) {
  const out = [];
  for (const cell of cells) {
    if (cell.hidden) continue;
    const tag = interactive && cell.kind !== 'punct' ? 'button' : 'span';
    const attrs = { class: cellClasses(cell), dataset: { index: String(cell.index) } };
    if (tag === 'button') {
      attrs.type = 'button';
      attrs['aria-label'] = `${cellLabel(cell)}. Apri le opzioni`;
      attrs['aria-haspopup'] = 'dialog';
    } else if (cell.kind !== 'punct') {
      attrs.role = 'img';
      attrs['aria-label'] = cellLabel(cell);
    }
    out.push(h(tag, attrs,
      h('span', { class: 'cell-sym', html: cellSymbol(cell) }),
      h('span', { class: 'cell-word', 'aria-hidden': tag === 'button' ? 'true' : null, text: cell.label })));
  }
  return out;
}
