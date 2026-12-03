// Print view: every page of the notebook on its own A4 sheet with the notebook
// title and the child's name; only symbols and words (no UI chrome).
// buildPrintView returns the print root; it has no children when nothing can be printed.
import { stripElements } from './strip.js';

export function buildPrintView(ctx) {
  const { h, store } = ctx;
  const nb = store.current;
  const root = ctx.els.printRoot;
  // Pages with no sentence would print as blank sheets: skip them, but keep each
  // printed page's number in the notebook ("3 / 5").
  const sections = nb.pages.map((page, i) => [page, i]).filter(([page]) => page.sentences.some(s => s.text.trim()))
    .map(([page, i]) => h('section', { class: 'print-page' },
    h('header', { class: 'print-head' },
      h('div', { class: 'print-meta' },
        h('span', { class: 'print-nb', text: nb.title }),
        nb.child ? h('span', { class: 'print-child', text: nb.child }) : null,
        h('span', { class: 'print-no', text: `${i + 1} / ${nb.pages.length}` })),
      h('h1', { class: 'print-title', text: page.title })),
    h('ol', { class: 'print-sentences' }, page.sentences.filter(s => s.text.trim()).map(s =>
      h('li', { class: 'print-sentence' }, printStrip(ctx, s))))));
  root.replaceChildren(...sections);
  return root;
}

function printStrip(ctx, s) {
  const { h } = ctx;
  const cells = ctx.cellsForSentence(s);
  const roles = ctx.settings().logicalAnalysis;
  return h('div', { class: roles ? 'strip has-roles' : 'strip' }, ctx.stripChildren ? ctx.stripChildren(s, cells) : stripElements(h, cells));
}

export function clearPrintView(ctx) {
  ctx.els.printRoot.replaceChildren();
}
