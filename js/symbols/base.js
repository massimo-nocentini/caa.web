// Shared conventions for every hand-drawn symbol.
// Every symbol's `svg` field is the INNER markup of an <svg viewBox="0 0 100 100">.
// The wrapper below sets line-art defaults, so inner markup normally needs no
// stroke/fill attributes. Use fill="currentColor" for solid black parts
// (pupils, hair masses) and fill="#fff" to mask lines behind a shape.
// Keep the drawing inside roughly 6..94 on both axes: render.js places
// grammar markers (plural, tense, negation) around and over the symbol.

export const VIEWBOX = '0 0 100 100';
export const STROKE = 3.5;
export const SYMBOL_ATTRS =
  `fill="none" stroke="currentColor" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round"`;

/** Wrap inner markup into a standalone <svg> element. */
export function wrapSvg(inner, { size = 100, title = '', cls = 'sym' } = {}) {
  const t = title ? `<title>${escapeXml(title)}</title>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="${VIEWBOX}" width="${size}" height="${size}" ${SYMBOL_ATTRS} role="img" aria-label="${escapeXml(title)}">${t}${inner}</svg>`;
}

export function escapeXml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
}

/** Parts of speech used across the app (Fitzgerald-style colour key in render.js). */
export const POS = ['noun', 'verb', 'adj', 'adv', 'pronoun', 'person', 'prep', 'art', 'conj', 'interj', 'question', 'number', 'neg'];
