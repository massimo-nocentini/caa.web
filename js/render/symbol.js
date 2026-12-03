// Symbol renderer: wraps a symbol entry's handwritten WebP drawing into a standalone <svg>
// and draws the grammar markers around/over it (plural, tense, negation).
// Pure string functions: safe to import from Node and from the browser.
import { SYMBOL_ATTRS, escapeXml } from '../symbols/base.js';

/** Default directory of the handwritten 256×256 transparent WebP symbols. */
export const SYMBOL_ASSET_BASE = 'assets/symbols';

/**
 * Deterministic asset key for a symbol entry (and optional gender/number variant).
 * Matches the filenames in `assets/symbols/<key>.webp`.
 */
export function symbolAssetKey(entry, variant = null) {
  if (!entry || !entry.id) return '';
  if (!variant || !variant.when) return entry.id;
  const suffix = Object.keys(variant.when).sort().map(k => `${k}_${variant.when[k]}`).join('__');
  return suffix ? `${entry.id}__${suffix}` : entry.id;
}

/** Relative URL for a symbol entry (and optional variant) handwritten WebP asset. */
export function symbolAssetUrl(entry, variant = null, base = SYMBOL_ASSET_BASE) {
  const key = symbolAssetKey(entry, variant);
  return key ? `${base}/${key}.webp` : '';
}

/** Red used for negation (the only strong colour inside symbols). */
export const NEG_RED = '#d62828';

/**
 * Fitzgerald-like colour key (pale tints, applied by the cell via CSS on screen).
 * person/pronoun yellow · verb green · noun orange · adj/adv blue ·
 * social/interj pink · question purple · prep/art/conj/number grey · neg red.
 */
export const POS_COLORS = Object.freeze({
  person: { border: '#d4a400', bg: '#fff6c7', label: 'Persone' },
  pronoun: { border: '#d4a400', bg: '#fff6c7', label: 'Persone' },
  verb: { border: '#2f9a48', bg: '#e3f5e6', label: 'Azioni (verbi)' },
  noun: { border: '#e07a1f', bg: '#ffeedc', label: 'Cose (nomi)' },
  adj: { border: '#3a78d4', bg: '#e4eefc', label: 'Come è (aggettivi)' },
  adv: { border: '#3a78d4', bg: '#e4eefc', label: 'Come è (aggettivi)' },
  interj: { border: '#d4559a', bg: '#fde6f1', label: 'Parole sociali' },
  question: { border: '#8457c4', bg: '#f0e8fb', label: 'Domande' },
  prep: { border: '#9b978e', bg: '#f5f4f0', label: 'Parole piccole' },
  art: { border: '#9b978e', bg: '#f5f4f0', label: 'Parole piccole' },
  conj: { border: '#9b978e', bg: '#f5f4f0', label: 'Parole piccole' },
  number: { border: '#9b978e', bg: '#f5f4f0', label: 'Numeri' },
  neg: { border: NEG_RED, bg: '#fde6e6', label: 'No / non' },
});

/** Enlarged viewBox: the symbol lives in 0..100, markers sit in the margins. */
export const VIEW = Object.freeze({ x: -12, y: -18, w: 124, h: 124 });
const VIEWBOX = `${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`;

// Plural layout: two reduced copies, the back one up-right, the front one down-left.
const PL_SCALE = 0.72;
const PL_BACK = { x: 30, y: 2 };
const PL_FRONT = { x: -2, y: 28 };

const PLURAL_POS = new Set(['noun', 'person']);
const TENSE_POS = new Set(['verb']);

/** Should this entry show the plural marker for these features? */
export function wantsPlural(entry, features = {}) {
  return features.number === 'pl' && !!entry && PLURAL_POS.has(entry.pos) && entry.countable !== false;
}

/** Should this entry show a tense arrow? Returns 'past' | 'fut' | null. */
export function wantsTense(entry, features = {}) {
  if (!entry || !TENSE_POS.has(entry.pos)) return null;
  return features.tense === 'past' || features.tense === 'fut' ? features.tense : null;
}

/**
 * Drawing variant for these features. Entries may carry
 *   variants: [{ when: {gender:'f'}, svg }, { when: {gender:'f', number:'pl'}, svg, plural: 'drawn' }]
 * The most specific variant whose `when` matches every key wins; null = base svg.
 * `plural: 'drawn'` means the variant already shows several things (no doubling).
 */
export function pickVariant(entry, features = {}) {
  const vs = entry && entry.variants;
  if (!Array.isArray(vs)) return null;
  let best = null, score = -1;
  for (const v of vs) {
    if (!v || typeof v.svg !== 'string') continue;
    const when = v.when || {};
    const keys = Object.keys(when);
    if (keys.every(k => features[k] === when[k]) && keys.length > score) { best = v; score = keys.length; }
  }
  return best;
}

/** Negation bar: any negated token, except words that ARE the negation (pos 'neg'). */
export function wantsNegation(entry, features = {}) {
  return !!features.negated && !(entry && entry.pos === 'neg');
}

/** Handwritten 256×256 WebP image aligned to the -6..106 padded coordinate box. */
function symbolImage(href) {
  if (!href) return '';
  return `<image class="sym-img" href="${escapeXml(href)}" x="-6" y="-6" width="112" height="112" preserveAspectRatio="xMidYMid meet"/>`;
}

/** Two overlapped reduced copies; CSS applies a crisp white sticker halo to `.m-plural-front`. */
function pluralBody(img) {
  const at = p => `translate(${p.x} ${p.y}) scale(${PL_SCALE})`;
  return `<g class="m-plural">` +
    `<g class="m-plural-back" transform="${at(PL_BACK)}">${img}</g>` +
    `<g class="m-plural-front" transform="${at(PL_FRONT)}">${img}</g>` +
    `</g>`;
}

/** Bold arrow in the top margin: left (past) or right (future). */
function tenseArrow(tense) {
  // Kept clear of the negation bar's top end (see negationBar) and inside the viewBox.
  const y = -9;
  if (tense === 'past') {
    return `<g class="m-past" stroke-width="5.5"><path d="M30 ${y}H3"/>` +
      `<path d="M-6 ${y}L6 ${y - 7}V${y + 7}Z" fill="currentColor" stroke-width="3"/></g>`;
  }
  return `<g class="m-fut" stroke-width="5.5"><path d="M70 ${y}H97"/>` +
    `<path d="M106 ${y}L94 ${y - 7}V${y + 7}Z" fill="currentColor" stroke-width="3"/></g>`;
}

/** Thick red diagonal bar (top-right → bottom-left) with a white edge for contrast. */
function negationBar() {
  // Ends pulled in from the corners so the round caps never touch a tense arrow.
  return `<g class="m-neg"><path d="M93 7L7 93" stroke="#fff" stroke-width="15"/>` +
    `<path d="M93 7L7 93" stroke="${NEG_RED}" stroke-width="9"/></g>`;
}

function posBackground(pos) {
  const c = POS_COLORS[pos];
  if (!c) return '';
  return `<rect class="m-pos" x="${VIEW.x + 2}" y="${VIEW.y + 2}" width="${VIEW.w - 4}" height="${VIEW.h - 4}" rx="16" fill="${c.bg}" stroke="${c.border}" stroke-width="3"/>`;
}

function wrap(body, { size = 100, title = '', classes = [] } = {}) {
  const cls = ['sym', ...classes].join(' ');
  const dim = size == null ? '' : ` width="${size}" height="${size}"`;
  const a11y = title
    ? `role="img" aria-label="${escapeXml(title)}"><title>${escapeXml(title)}</title>`
    : `aria-hidden="true" focusable="false">`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="${VIEWBOX}"${dim} ${SYMBOL_ATTRS} ${a11y}${body}</svg>`;
}

/**
 * Render a symbol entry with grammar markers.
 * @param {object} entry   symbol entry ({id, lemma, pos, svg, ...})
 * @param {object} features grammar features ({number, tense, negated, ...})
 * @param {object} opts    { size = 100 (null = no width/height), posColor = false, markers = true, title = entry.lemma }
 * @returns {string} a complete <svg> element
 */
export function renderSymbol(entry, features = {}, opts = {}) {
  const { size = 100, posColor = false, markers = true, assetBase = SYMBOL_ASSET_BASE } = opts;
  const title = opts.title === undefined ? (entry && entry.lemma) || '' : opts.title;
  const f = features || {};
  const variant = pickVariant(entry, f);
  const href = symbolAssetUrl(entry, variant, assetBase);
  const img = symbolImage(href);
  const classes = [];
  const plural = markers && wantsPlural(entry, f) && !(variant && variant.plural === 'drawn');
  const tense = markers ? wantsTense(entry, f) : null;
  const neg = markers && wantsNegation(entry, f);

  let body = posColor && entry ? posBackground(entry.pos) : '';
  body += plural ? pluralBody(img) : `<g class="m-base">${img}</g>`;
  if (plural) classes.push('is-pl');
  if (tense) { body += tenseArrow(tense); classes.push(`is-${tense}`); }
  if (neg) { body += negationBar(); classes.push('is-neg'); }
  return wrap(body, { size, title, classes });
}

/** First visible letter of a word (uppercase), or '?'. */
function initial(text) {
  const m = String(text || '').match(/[\p{L}\p{N}]/u);
  return m ? m[0].toLocaleUpperCase('it') : '?';
}

/** Placeholder for a word without symbol: dashed rounded box with its first letter. */
export function renderUnknown(text, opts = {}) {
  const { size = 100 } = opts;
  const title = opts.title === undefined ? String(text || '') : opts.title;
  const body = `<rect class="m-unknown" x="8" y="8" width="84" height="84" rx="16" stroke-dasharray="9 8" stroke-width="3" opacity=".55"/>` +
    `<text x="50" y="68" text-anchor="middle" font-size="50" font-weight="700" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" fill="currentColor" stroke="none" opacity=".7">${escapeXml(initial(text))}</text>`;
  return wrap(body, { size, title, classes: ['is-unknown'] });
}

/** Numbers: the digits large, plus counting dots for 1..10 (children count them). */
export function renderNumber(text, opts = {}) {
  const { size = 100 } = opts;
  const title = opts.title === undefined ? String(text || '') : opts.title;
  const digits = String(text || '').slice(0, 4);
  const n = /^\d+$/.test(digits) ? parseInt(digits, 10) : NaN;
  const fs = digits.length > 2 ? 40 : 54;
  let body = `<text x="50" y="${n >= 1 && n <= 10 ? 52 : 68}" text-anchor="middle" font-size="${fs}" font-weight="700" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" fill="currentColor" stroke="none">${escapeXml(digits)}</text>`;
  if (n >= 1 && n <= 10) {
    const rows = n > 5 ? 2 : 1, perRow = Math.min(n, 5);
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / 5), c = i % 5, inRow = r === 0 ? perRow : n - 5;
      const x = 50 + (c - (inRow - 1) / 2) * 16, y = rows === 1 ? 78 : 70 + r * 16;
      body += `<circle cx="${x}" cy="${y}" r="5" fill="currentColor" stroke="none"/>`;
    }
  }
  return wrap(body, { size, title, classes: ['is-number'] });
}
