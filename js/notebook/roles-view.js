// "Analisi logica" view: groups the cells of a strip by grammatical role and draws a
// coloured bracket with a short Italian label under each group (editor + print, never
// in child mode). Layout is pure CSS: every top-level child of the strip is a
// .role-group (cells on top, bracket below), so the brackets wrap with the cells.
import { analyzeRoles, ROLE_INFO, ROLE_ORDER } from '../grammar/roles.js';
import { stripElements } from './strip.js';

/**
 * Roles of a sentence. `cells` (from buildCells on the same text) lets a symbol the
 * user picked in the popover count as the word's meaning.
 */
export function sentenceRoles(lexicon, byId, text, cells = null) {
  let tokens;
  try { tokens = (lexicon && typeof lexicon.analyze === 'function' && lexicon.analyze(text)) || []; } catch { return []; }
  if (cells) {
    tokens = tokens.slice();
    for (const c of cells) {
      const t = tokens[c.index];
      if (!c.override || !c.entry || !t || t.text !== c.text) continue;
      const m = { entryId: c.entry.id, lemma: c.entry.lemma, pos: c.entry.pos, features: c.features || {} };
      tokens[c.index] = { ...t, matches: [m, ...(t.matches || [])] };
    }
  }
  try { return analyzeRoles(tokens, { byId }); } catch (e) { console.error(e); return []; }
}

/**
 * Strip children with role groups. Cells outside any role get a group of their own
 * (.role-none, invisible bracket) so every word keeps the same baseline.
 */
export function roleStripElements(h, cells, roles, { interactive = false } = {}) {
  const els = stripElements(h, cells, { interactive });
  const spanOf = new Map();
  const implied = [];
  for (const r of roles || []) {
    if (r.implied) { implied.push(r); continue; }
    for (let k = r.from; k <= r.to; k++) spanOf.set(k, r);
  }
  implied.sort((a, b) => a.from - b.from);
  const out = [];
  let group = null;
  const close = () => {
    if (!group) return;
    out.push(groupEl(h, group.role, group.cells));
    group = null;
  };
  for (const el of els) {
    const idx = Number(el.dataset.index);
    // the "(io)" chip goes right before its predicate (or the first visible cell after it)
    while (implied.length && implied[0].from <= idx) { close(); out.push(impliedEl(h, implied.shift())); }
    const r = spanOf.get(idx) || null;
    if (!group || group.role !== r || !r) { close(); group = { role: r, cells: [] }; }
    group.cells.push(el);
  }
  close();
  for (const r of implied) out.push(impliedEl(h, r));
  return out;
}

function words(cells) {
  return cells.map(el => {
    const w = el.querySelector('.cell-word');
    return (w ? w.textContent : el.textContent).replace(/[.,;:!?…»)"]+$/, '');
  }).filter(Boolean).join(' ');
}

function groupEl(h, r, cells) {
  if (!r) {
    return h('span', { class: 'role-group role-none' },
      h('span', { class: 'role-cells' }, cells),
      h('span', { class: 'role-mark', 'aria-hidden': 'true' }));
  }
  return h('span', { class: `role-group role-${r.role}`, role: 'group', 'aria-label': `${r.label}: ${words(cells)}`, dataset: { role: r.role } },
    h('span', { class: 'role-cells' }, cells),
    h('span', { class: 'role-mark', 'aria-hidden': 'true', title: r.label }, h('span', { class: 'role-tag', text: r.short })));
}

function impliedEl(h, r) {
  return h('span', { class: 'role-group role-S is-implied', role: 'img', 'aria-label': `Soggetto sottinteso: ${r.implied}`, dataset: { role: 'S', implied: r.implied } },
    h('span', { class: 'role-cells' }, h('span', { class: 'role-implied', text: `(${r.implied})` })),
    h('span', { class: 'role-mark', title: 'Soggetto sottinteso' }, h('span', { class: 'role-tag', text: 'Sogg. sottint.' })));
}

/** Legend for the settings dialog: one bracket sample + abbreviation + full name per role. */
export function roleLegend(h) {
  return h('ul', { class: 'role-legend', 'aria-label': 'Legenda dell’analisi logica' },
    ROLE_ORDER.map(code => h('li', { class: `role-key role-${code}` },
      h('span', { class: 'role-swatch', 'aria-hidden': 'true' }, ROLE_INFO[code].short),
      h('span', { text: ROLE_INFO[code].label }))));
}
