// "Informazioni": a full-screen page (opened from the Menu, like the dictionary) that
// describes what the app is based on: the sources consulted for the vocabulary, the
// general design references (kept apart: they were not consulted as documents), how
// the symbols were made, the font, privacy and warnings. Content is data in
// info-content.js. «Stampa le informazioni» prints only this page.
// Links are plain <a target="_blank" rel="noopener noreferrer">: the app never fetches them.
import { icon } from './icons.js';
import {
  ACCESS, CONSULTED, INFO_INTRO, SOURCES_INTRO, SOURCE_GROUPS, PROJECT_FILES_NOTE,
  DESIGN_INTRO, DESIGN_REFERENCES, TEXT_SECTIONS, allSources, sourceById,
} from './info-content.js';

const EXTERNAL = { target: '_blank', rel: 'noopener noreferrer' };

/** An external link (opens in a new tab, no referrer, no access to this page). */
function extLink(h, title, url) {
  return h('a', { href: url, ...EXTERNAL, class: 'info-link' }, title,
    h('span', { class: 'visually-hidden', text: ' (si apre in una nuova scheda)' }));
}

function linkList(h, links) {
  return links && links.length
    ? h('ul', { class: 'info-links' }, links.map(l => h('li', {}, extLink(h, l.title, l.url))))
    : null;
}

/** Symbols and categories of this version (computed from the registry). */
export function infoStats(registry) {
  const all = (registry && registry.ALL) || [];
  const cats = ((registry && registry.CATEGORIES) || []).filter(c => c.entries && c.entries.length);
  return { symbols: all.length, categories: cats.length, sources: allSources().length, groups: SOURCE_GROUPS.length };
}

function sourceItem(h, s) {
  return h('li', { class: 'info-source', dataset: { id: s.id } },
    h('p', { class: 'info-src-title' },
      extLink(h, s.title, s.url),
      s.access && ACCESS[s.access] ? h('span', { class: 'info-access', dataset: { access: s.access }, text: ACCESS[s.access] }) : null),
    h('p', { class: 'info-note', text: s.note }));
}

function sectionEl(h, id, title, headingTag, ...children) {
  const hid = `info-h-${id}`;
  return h('section', { class: 'info-sec', id: `info-${id}`, dataset: { sec: id }, 'aria-labelledby': hid },
    h(headingTag, { id: hid, class: 'info-sec-title', text: title }),
    ...children);
}

/**
 * The page content (screen and print). `headingTag` is the section heading level;
 * group and item headings are one level below.
 */
export function infoElements(h, { registry, headingTag = 'h2', ids = true } = {}) {
  const sub = `h${Math.min(6, Number(headingTag.slice(1)) + 1)}`;
  const stats = infoStats(registry);
  const out = [];

  out.push(h('section', { class: 'info-sec info-intro', dataset: { sec: 'intro' } },
    INFO_INTRO.map(t => h('p', { text: t })),
    h('p', { class: 'info-stats', text: `In questa versione: ${stats.symbols} simboli in ${stats.categories} categorie; ${stats.sources} fonti consultate per il vocabolario, in ${stats.groups} gruppi.` })));

  out.push(sectionEl(h, 'fonti', 'Fonti consultate per il vocabolario', headingTag,
    SOURCES_INTRO.map(t => h('p', { text: t })),
    h('p', { class: 'info-date' }, 'Data di consultazione: ', h('time', { datetime: CONSULTED.iso, text: CONSULTED.label }), '.'),
    SOURCE_GROUPS.map(g => h('div', { class: 'info-group', dataset: { group: g.id } },
      h(sub, { class: 'info-group-title' }, g.title, ' ', h('span', { class: 'info-count', text: `(${g.sources.length})` })),
      g.intro ? h('p', { class: 'info-group-intro', text: g.intro }) : null,
      h('ul', { class: 'info-sources' }, g.sources.map(s => sourceItem(h, s))))),
    h('p', { class: 'info-project-note', text: PROJECT_FILES_NOTE })));

  out.push(sectionEl(h, 'progettazione', 'Riferimenti di progettazione', headingTag,
    h('p', { class: 'info-callout', text: DESIGN_INTRO }),
    DESIGN_REFERENCES.map(d => {
      const see = (d.seeAlso || []).map(sourceById).filter(Boolean);
      return h('div', { class: 'info-ref', dataset: { ref: d.id } },
        h(sub, { class: 'info-ref-title', text: d.title }),
        d.text.map(t => h('p', { text: t })),
        see.length ? h('p', { class: 'info-see' }, 'Tra le fonti consultate: ',
          see.flatMap((s, i) => [i ? '; ' : '', extLink(h, s.title, s.url)]), '.') : null,
        linkList(h, d.links));
    })));

  for (const s of TEXT_SECTIONS) {
    out.push(sectionEl(h, s.id, s.title, headingTag,
      (s.paragraphs || []).map(t => h('p', { text: t })),
      s.items && s.items.length ? h('ul', { class: 'info-list' }, s.items.map(t => h('li', { text: t }))) : null,
      linkList(h, s.links)));
  }
  // The print copy lives next to the open page: drop ids there so they stay unique.
  if (!ids) for (const el of out) for (const x of [el, ...el.querySelectorAll('[id]')]) { x.removeAttribute('id'); x.removeAttribute('aria-labelledby'); }
  return out;
}

// ------------------------------------------------------------------ view

export function createInfo(ctx) {
  const { h, doc, registry } = ctx;
  let el = null, returnFocus = null;

  function build() {
    const titleId = 'info-title';
    const toc = h('nav', { class: 'info-toc', 'aria-label': 'In questa pagina' },
      h('ul', {}, [['fonti', 'Fonti consultate'], ['progettazione', 'Riferimenti di progettazione'], ...TEXT_SECTIONS.map(s => [s.id, s.title])]
        .map(([id, label]) => h('li', {}, h('a', { href: `#info-${id}`, dataset: { jump: id }, text: label })))));
    el = h('div', { class: 'info', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      h('header', { class: 'info-head' },
        h('div', { class: 'info-head-row' },
          h('h1', { id: titleId, class: 'info-title', tabindex: '-1', text: 'Informazioni' }),
          h('button', { type: 'button', class: 'btn info-print', dataset: { iact: 'print' } }, h('span', { html: icon('print') }), h('span', { text: 'Stampa le informazioni' })),
          h('button', { type: 'button', class: 'btn icon-btn info-close', dataset: { iact: 'close' }, 'aria-label': 'Chiudi le informazioni', html: icon('close') }))),
      h('div', { class: 'info-body' }, toc, infoElements(h, { registry })));

    el.addEventListener('click', e => {
      // In-page jumps scroll the overlay (no change to the address: the app does not use it).
      const jump = e.target.closest('a[data-jump]');
      if (jump) {
        e.preventDefault();
        const target = el.querySelector(`#info-${jump.dataset.jump}`);
        if (target) {
          if (typeof target.scrollIntoView === 'function') target.scrollIntoView({ block: 'start' });
          const heading = target.querySelector('.info-sec-title');
          if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus(); }
        }
        return;
      }
      const b = e.target.closest('[data-iact]');
      if (!b) return;
      if (b.dataset.iact === 'close') close();
      else if (b.dataset.iact === 'print') print();
    });
    el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); close(); } });
  }

  function open() {
    if (el) return;
    returnFocus = doc.activeElement;
    build();
    ctx.root.append(el);
    ctx.root.classList.add('info-on');
    el.querySelector('.info-title').focus();
  }

  function close() {
    if (!el) return;
    el.remove();
    el = null;
    ctx.root.classList.remove('info-on');
    // Opened from the menu, the menu item is hidden by now: go back to the Menu button.
    const usable = returnFocus && returnFocus.isConnected && !returnFocus.closest('[hidden]') && returnFocus !== doc.body;
    const target = usable ? returnFocus : ctx.els.menuBtn;
    if (target && typeof target.focus === 'function') target.focus();
  }

  /** Fill the print root with this page only. */
  function buildPrint() {
    const date = new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
    ctx.els.printRoot.replaceChildren(h('section', { class: 'print-info' },
      h('header', { class: 'print-head' },
        h('div', { class: 'print-meta' }, h('span', { text: 'Quaderno CAA' }), h('span', { text: `Stampato il ${date}` })),
        h('h1', { class: 'print-title', text: 'Informazioni' })),
      infoElements(h, { registry, ids: false })));
    ctx.root.classList.remove('printing-dict');
    ctx.root.classList.add('printing-info');
  }

  function print() {
    buildPrint();
    if (ctx.win && typeof ctx.win.print === 'function') ctx.win.print();
  }

  return {
    open, close, print, buildPrint,
    get isOpen() { return !!el; },
  };
}
