// Print view: every page of the notebook on its own A4 sheet with the notebook
// title and the child's name; only symbols and words (no UI chrome). Board pages
// print as a clean grid of cards (good for laminating), pain pages as the scale
// plus the diary.
// buildPrintView returns the print root; it has no children when nothing can be printed.
import { stripElements } from './strip.js';
import { pageType } from './store.js';
import { boardGridElement } from './board.js';
import { painPrintElements } from './pain-page.js';

/** Does this page have something to print? (empty pages would print as blank sheets) */
function printable(page) {
  const type = pageType(page);
  if (type === 'board') return page.board.items.length > 0;
  if (type === 'pain') return true;
  return page.sentences.some(s => s.text.trim());
}

function pageContent(ctx, page) {
  const { h } = ctx;
  const type = pageType(page);
  if (type === 'board') {
    const prefix = page.board.prefix.replace(/[\s….]+$/, '');
    return [
      prefix ? h('p', { class: 'print-prefix', text: `${prefix}…` }) : null,
      boardGridElement(h, page.board, { byId: ctx.byId, lexicon: ctx.lexicon, tag: 'span', cls: 'print-board' }),
    ];
  }
  if (type === 'pain') return painPrintElements(h, page, ctx.store.now ? ctx.store.now() : Date.now());
  return [h('ol', { class: 'print-sentences' }, page.sentences.filter(s => s.text.trim()).map(s =>
    h('li', { class: 'print-sentence' }, printStrip(ctx, s))))];
}

export function buildPrintView(ctx) {
  const { h, store } = ctx;
  const nb = store.current;
  const root = ctx.els.printRoot;
  // Skip empty pages, but keep each printed page's number in the notebook ("3 / 5").
  const sections = nb.pages.map((page, i) => [page, i]).filter(([page]) => printable(page))
    .map(([page, i]) => h('section', { class: `print-page print-${pageType(page)}` },
      h('header', { class: 'print-head' },
        h('div', { class: 'print-meta' },
          h('span', { class: 'print-nb', text: nb.title }),
          nb.child ? h('span', { class: 'print-child', text: nb.child }) : null,
          h('span', { class: 'print-no', text: `${i + 1} / ${nb.pages.length}` })),
        h('h1', { class: 'print-title', text: page.title })),
      pageContent(ctx, page)));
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
