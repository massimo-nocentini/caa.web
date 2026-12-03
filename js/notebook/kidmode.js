// "Modalità bambino": full-screen view with huge symbols and only the sentences.
// Tapping a sentence highlights and enlarges it, so the communication partner sees
// what the child points at; leaving requires a 2-second long press so a child cannot
// exit by accident (Escape also exits, for adults with a keyboard).
// Board pages show their grid with huge cells and pain pages the 0–10 scale: a tap
// lights up the cell and shows its phrase ("Ho bisogno dell'acqua", "Il mio dolore
// è…") in large text in a banner above. Nothing can be edited and the pain diary is
// NOT written from here: repeated taps by a child would fill it with noise; an adult
// logs the value from the editor.
import { stripElements } from './strip.js';
import { icon } from './icons.js';
import { pageType } from './store.js';
import { markChosen, showMessage } from './dom.js';
import { boardGridElement, boardBanner, boardPhrase, onGridKey } from './board.js';
import { painScaleElement, painBanner, painPhrase } from './pain-page.js';

export const EXIT_HOLD_MS = 2000;

export function createKidMode(ctx) {
  const { h, doc } = ctx;
  let el = null, pageIdx = 0, holdTimer = null;

  function sentencesOf(page) { return page.sentences.filter(s => s.text.trim()); }

  function render() {
    const nb = ctx.store.current;
    const page = nb.pages[pageIdx] || nb.pages[0];
    const list = sentencesOf(page);
    const type = pageType(page);
    const body = type === 'board'
      ? (page.board.items.length
        ? [boardBanner(h), boardGridElement(h, page.board, { byId: ctx.byId, lexicon: ctx.lexicon, cls: 'kid-board' })]
        : h('p', { class: 'kid-empty', text: 'Questa tabella è vuota.' }))
      : type === 'pain'
        ? h('div', { class: 'kid-pain' },
          h('p', { class: 'kid-pain-ask', text: 'Quanto ti fa male?' }),
          painBanner(h),
          painScaleElement(h, { cls: 'kid-pain-scale' }))
        : list.length
      ? h('ol', { class: 'kid-list' }, list.map(s => {
        const cells = ctx.cellsForSentence(s);
        return h('li', {},
          h('button', { type: 'button', class: 'kid-sentence', dataset: { sid: s.id }, 'aria-label': s.text },
            h('span', { class: 'strip kid-strip' }, stripElements(h, cells))));
      }))
      : h('p', { class: 'kid-empty', text: 'Questa pagina è vuota.' });
    const nav = nb.pages.length > 1 ? h('nav', { class: 'kid-nav', 'aria-label': 'Pagine' },
      h('button', { type: 'button', class: 'btn kid-nav-btn', dataset: { go: '-1' }, 'aria-label': 'Pagina precedente', disabled: pageIdx === 0, html: icon('left') }),
      h('span', { class: 'kid-pageno', text: `${pageIdx + 1} / ${nb.pages.length}` }),
      h('button', { type: 'button', class: 'btn kid-nav-btn', dataset: { go: '1' }, 'aria-label': 'Pagina successiva', disabled: pageIdx >= nb.pages.length - 1, html: icon('right') }))
      : null;
    el.replaceChildren(
      h('header', { class: 'kid-head' },
        h('h1', { class: 'kid-title', text: page.title }),
        h('button', { type: 'button', class: 'kid-exit', 'aria-label': 'Esci dalla modalità bambino: tieni premuto per 2 secondi' },
          h('span', { class: 'kid-exit-ring', 'aria-hidden': 'true' }),
          h('span', { class: 'kid-exit-text', text: 'Tieni premuto per uscire' }))),
      h('div', { class: 'kid-body' }, body),
      nav);
  }

  /** A tapped sentence is highlighted and enlarged until another one is tapped. */
  function chooseSentence(btn) {
    markChosen(el, '.kid-sentence', btn);
  }

  function startHold() {
    if (holdTimer) return;
    el.classList.add('holding');
    holdTimer = setTimeout(() => { holdTimer = null; exit(); }, EXIT_HOLD_MS);
  }
  function cancelHold() {
    if (holdTimer) clearTimeout(holdTimer);
    holdTimer = null;
    if (el) el.classList.remove('holding');
  }

  function chooseBoardItem(btn) {
    const page = ctx.store.current.pages[pageIdx];
    const it = page && page.board && page.board.items.find(x => x.id === btn.dataset.iid);
    if (!it) return;
    markChosen(el, '.board-item', btn);
    showMessage(el.querySelector('.say-banner'), boardPhrase(page.board, it, { lexicon: ctx.lexicon, byId: ctx.byId }));
  }

  function choosePain(btn) {
    const v = Number(btn.dataset.value);
    for (const b of el.querySelectorAll('.pain-btn')) {
      const on = b === btn;
      b.classList.toggle('is-selected', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    showMessage(el.querySelector('.say-banner'), painPhrase(v));
  }

  function onClick(e) {
    const s = e.target.closest('.kid-sentence');
    if (s) return chooseSentence(s);
    const cell = e.target.closest('.board-item');
    if (cell) return chooseBoardItem(cell);
    const pain = e.target.closest('.pain-btn');
    if (pain) return choosePain(pain);
    const go = e.target.closest('[data-go]');
    if (go) {
      const n = ctx.store.current.pages.length;
      pageIdx = Math.max(0, Math.min(n - 1, pageIdx + Number(go.dataset.go)));
      render();
      const again = el.querySelector(`[data-go="${go.dataset.go}"]`);
      if (again && !again.disabled) again.focus();
    }
  }
  const onDown = e => { if (e.target.closest('.kid-exit')) { e.preventDefault(); startHold(); } };
  const onUp = () => cancelHold();
  // pointerleave does not bubble, but a capturing listener sees it for every descendant:
  // only leaving the exit button itself cancels the hold (not moving between its parts).
  const onLeave = e => { if (e.target && e.target.classList && e.target.classList.contains('kid-exit')) cancelHold(); };
  const onKeyDown = e => {
    if (e.key === 'Escape') { e.preventDefault(); exit(); return; }
    onGridKey(e, ctx.win);
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.kid-exit')) {
      e.preventDefault();
      if (!e.repeat) startHold();
    }
  };
  const onKeyUp = e => { if (e.key === 'Enter' || e.key === ' ') cancelHold(); };

  function enter() {
    if (el) return;
    pageIdx = Math.max(0, ctx.store.pageIndex(ctx.pageId()));
    el = h('div', { class: 'kid', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Modalità bambino' });
    el.addEventListener('click', onClick);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('pointerleave', onLeave, true);
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('keydown', onKeyDown);
    el.addEventListener('keyup', onKeyUp);
    ctx.root.append(el);
    ctx.root.classList.add('kid-on');
    render();
    try { if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); } catch { /* not allowed */ }
    const first = el.querySelector('.kid-sentence, .board-item, .pain-btn') || el.querySelector('button');
    if (first) first.focus();
  }

  function exit() {
    if (!el) return;
    cancelHold();
    try { if (doc.fullscreenElement && doc.exitFullscreen) doc.exitFullscreen().catch(() => {}); } catch { /* ignore */ }
    el.remove();
    el = null;
    ctx.root.classList.remove('kid-on');
    const page = ctx.store.current.pages[pageIdx];
    if (page && page.id !== ctx.pageId()) ctx.selectPage(page.id);
    ctx.els.kidBtn.focus();
  }

  return { enter, exit, get active() { return !!el; } };
}
