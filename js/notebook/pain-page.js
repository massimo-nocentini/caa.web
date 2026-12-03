// "Scala del dolore" page: a 0–10 scale with the faces of js/symbols/pain.js above the
// even values. Tapping a value selects it and shows "Il mio dolore è 6: ancora di più."
// in large text in the banner above the scale (for the communication partner);
// «Segna» adds {t, value, note?} to the page's diary (undo in the toast). The diary is
// a list (most recent first) plus a small chart of the last 24 hours (pure SVG).
// The scale builders are shared with child mode and the print view.
// A communication aid, not a clinical instrument: the page always says so.
import { PAIN_FACES, painFace } from '../symbols/pain.js';
import { SYMBOL_ASSET_BASE } from '../render/symbol.js';
import { icon } from './icons.js';
import { messageBanner, showMessage } from './dom.js';

export const PAIN_DISCLAIMER = 'Strumento per comunicare, non sostituisce la valutazione del personale sanitario.';
const DAY = 24 * 60 * 60 * 1000;
const LIST_MAX = 60;

/** The face drawing (decorative: the button or row carries the words). */
export function faceSvg(value, cls = 'pain-face-svg') {
  const f = painFace(value);
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="-6 -6 112 112" aria-hidden="true" focusable="false">` +
    `<image class="sym-img" href="${SYMBOL_ASSET_BASE}/pain_${f.value}.webp" x="-6" y="-6" width="112" height="112" preserveAspectRatio="xMidYMid meet"/></svg>`;
}

export const PAIN_HINT = 'Tocca un numero: la frase compare qui.';

/** "Il mio dolore è 6: ancora di più." */
export function painPhrase(value) {
  const v = Math.max(0, Math.min(10, Math.round(Number(value) || 0)));
  return `Il mio dolore è ${v}: ${painFace(v).label.toLocaleLowerCase('it')}.`;
}

/** The banner above a pain scale (see messageBanner); `value` = chosen value or null. */
export function painBanner(h, value = null) {
  return messageBanner(h, PAIN_HINT, value == null ? '' : painPhrase(value));
}

/**
 * The 0–10 scale: 11 columns; even values carry a face above and its words below.
 * tag 'button' (editor, child mode) or 'span' (print). `selected` = value or null.
 */
export function painScaleElement(h, { tag = 'button', selected = null, cls = '' } = {}) {
  const faceValues = new Set(PAIN_FACES.map(f => f.value));
  return h('div', { class: `pain-scale ${cls}`.trim(), role: 'group', 'aria-label': 'Scala del dolore da 0 a 10' },
    Array.from({ length: 11 }, (_, v) => {
      const hasFace = faceValues.has(v);
      const label = painFace(v).label;
      const attrs = { class: `pain-btn${hasFace ? ' has-face' : ''}${selected === v ? ' is-selected' : ''}`, dataset: { value: String(v) } };
      if (tag === 'button') {
        attrs.type = 'button';
        attrs['aria-pressed'] = selected === v ? 'true' : 'false';
        attrs['aria-label'] = `${v}: ${label}`;
      } else {
        attrs.role = 'img';
        attrs['aria-label'] = `${v}: ${label}`;
      }
      return h(tag, attrs,
        h('span', { class: 'pain-face', html: hasFace ? faceSvg(v) : '' }),
        h('span', { class: 'pain-num', text: String(v) }),
        h('span', { class: 'pain-label', text: hasFace ? label : '' }));
    }));
}

/** "14:32", "ieri, 14:32", "3 dic, 14:32" (year added when it is not this year). */
export function formatWhen(t, now = Date.now()) {
  const d = new Date(t), n = new Date(now);
  const time = d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  const day = x => `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`;
  if (day(d) === day(n)) return time;
  const y = new Date(now - DAY);
  if (day(d) === day(y)) return `ieri, ${time}`;
  const opts = { day: 'numeric', month: 'short' };
  if (d.getFullYear() !== n.getFullYear()) opts.year = 'numeric';
  return `${d.toLocaleDateString('it-IT', opts)}, ${time}`;
}

/**
 * Small chart of the last 24 hours (SVG string) with a text summary for screen readers,
 * or null when nothing was logged in that window.
 */
export function painChart(log, now = Date.now()) {
  const from = now - DAY;
  const pts = log.filter(e => e.t >= from && e.t <= now + 60000);
  if (!pts.length) return null;
  const W = 300, H = 90, L = 22, R = 8, T = 8, B = 20;
  const x = t => L + ((Math.min(t, now) - from) / DAY) * (W - L - R);
  const y = v => T + (1 - v / 10) * (H - T - B);
  const grid = [0, 5, 10].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="pc-grid"/>` +
    `<text x="${L - 5}" y="${y(v) + 4}" text-anchor="end" class="pc-tick">${v}</text>`).join('');
  const line = pts.length > 1 ? `<polyline class="pc-line" points="${pts.map(e => `${x(e.t).toFixed(1)},${y(e.value).toFixed(1)}`).join(' ')}"/>` : '';
  const dots = pts.map(e => `<circle class="pc-dot" cx="${x(e.t).toFixed(1)}" cy="${y(e.value).toFixed(1)}" r="4"/>`).join('');
  const axis = `<text x="${L}" y="${H - 4}" class="pc-tick">24 ore fa</text><text x="${W - R}" y="${H - 4}" text-anchor="end" class="pc-tick">adesso</text>`;
  const max = Math.max(...pts.map(e => e.value));
  const last = pts[pts.length - 1].value;
  const summary = `Ultime 24 ore: ${pts.length === 1 ? 'una segnalazione' : `${pts.length} segnalazioni`}, la più alta ${max}, l’ultima ${last}.`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="pain-chart-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">${grid}${axis}${line}${dots}</svg>`;
  return { svg, summary };
}

/** One diary row (no tools). */
function logRowChildren(h, e, now) {
  const when = formatWhen(e.t, now);
  return [
    h('time', { class: 'pain-when', datetime: new Date(e.t).toISOString(), text: when }),
    h('span', { class: 'pain-val', text: String(e.value) }),
    h('span', { class: 'pain-mini', html: faceSvg(e.value, 'pain-mini-svg') }),
    h('span', { class: 'pain-what' },
      h('span', { class: 'pain-what-label', text: painFace(e.value).label }),
      e.note ? h('span', { class: 'pain-what-note', text: e.note }) : null),
  ];
}

// ------------------------------------------------------------------ editor view

let seq = 0;

export function createPainView(ctx) {
  const { h, store } = ctx;
  let container = null, pageId = null, selected = null;
  const now = () => (store.now ? store.now() : Date.now());

  function render(el, p) {
    container = el;
    if (pageId !== p.id) selected = null;
    pageId = p.id;
    draw();
  }

  function draw(focus = null) {
    const log = store.painLog(pageId);
    if (!container || !log) return;
    const noteId = `pain-note-${++seq}`;
    const t = now();
    const recent = log.slice().reverse();
    const shown = recent.slice(0, LIST_MAX);
    const chart = painChart(log, t);
    const markLabel = selected == null ? 'Segna nel diario' : `Segna ${selected} nel diario`;
    container.replaceChildren(h('section', { class: 'pain-view', 'aria-label': 'Scala del dolore' },
      h('p', { class: 'pain-disclaimer', role: 'note' }, h('span', { class: 'pain-i', 'aria-hidden': 'true', text: 'i' }), PAIN_DISCLAIMER),
      h('p', { class: 'pain-ask', text: 'Quanto ti fa male? Tocca un numero.' }),
      painBanner(h, selected),
      painScaleElement(h, { selected }),
      h('div', { class: 'pain-mark-row' },
        h('div', { class: 'field pain-note-field' },
          h('label', { for: noteId, text: 'Nota (facoltativa)' }),
          h('input', { id: noteId, type: 'text', class: 'pain-note-input', maxlength: '200', autocomplete: 'off', lang: 'it', placeholder: 'Per esempio: dopo la medicina' })),
        h('button', { type: 'button', class: 'btn btn-primary pain-mark', disabled: selected == null, dataset: { pact: 'mark' } },
          h('span', { html: icon('check') }), h('span', { text: markLabel }))),
      h('section', { class: 'pain-log', 'aria-labelledby': `pain-log-h-${seq}` },
        h('h2', { class: 'pain-log-title', id: `pain-log-h-${seq}`, text: 'Diario del dolore' }),
        chart ? h('figure', { class: 'pain-chart' },
          h('div', { html: chart.svg }),
          h('figcaption', { class: 'hint', text: chart.summary })) : null,
        log.length
          ? h('ol', { class: 'pain-list' }, shown.map(e => h('li', { class: 'pain-row', dataset: { t: String(e.t) } },
            ...logRowChildren(h, e, t),
            h('button', { type: 'button', class: 'btn icon-btn tool', dataset: { pact: 'del', i: String(log.indexOf(e)) },
              'aria-label': `Elimina la segnalazione ${e.value} di ${formatWhen(e.t, t)}`, title: 'Elimina', html: icon('trash') }))))
          : h('p', { class: 'pain-empty', text: 'Ancora nessuna segnalazione. Scegli un numero e premi «Segna nel diario».' }),
        recent.length > shown.length ? h('p', { class: 'hint', text: `E altre ${recent.length - shown.length} segnalazioni più vecchie (si vedono nella stampa).` }) : null)));
    if (focus) {
      const target = typeof focus === 'function' ? focus(container) : container.querySelector(focus);
      if (target) target.focus();
    }
  }

  function select(v) {
    selected = v;
    for (const b of container.querySelectorAll('.pain-btn')) {
      const on = Number(b.dataset.value) === v;
      b.classList.toggle('is-selected', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    const mark = container.querySelector('.pain-mark');
    if (mark) {
      mark.disabled = false;
      mark.lastElementChild.textContent = `Segna ${v} nel diario`;
    }
    showMessage(container.querySelector('.say-banner'), painPhrase(v));
  }

  function mark() {
    if (selected == null) { ctx.toast('Scegli prima un numero da 0 a 10.'); return; }
    const input = container.querySelector('.pain-note-input');
    const e = store.addPainEntry(pageId, { value: selected, note: input ? input.value : '' });
    if (!e) return;
    const pid = pageId;
    selected = null;
    draw('.pain-scale .pain-btn');
    ctx.toast(`Segnato: ${e.value} alle ${new Date(e.t).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}.`, {
      action: { label: 'Annulla', fn: () => { store.removePainEntry(pid, e); if (pageId === pid && container.isConnected) draw(); } },
    });
  }

  function remove(i) {
    const log = store.painLog(pageId);
    const e = log && log[i];
    if (!e) return;
    store.removePainEntry(pageId, e);
    const pid = pageId;
    draw(() => container.querySelector('.pain-list [data-pact="del"]') || container.querySelector('.pain-mark:not(:disabled)') || container.querySelector('.pain-btn'));
    ctx.toast(`Segnalazione ${e.value} eliminata.`, {
      action: { label: 'Annulla', fn: () => { store.restorePainEntry(pid, e); if (pageId === pid && container.isConnected) draw(); } },
    });
  }

  function onClick(e) {
    const btn = e.target.closest('button');
    if (!btn || !container.contains(btn)) return;
    if (btn.classList.contains('pain-btn')) return select(Number(btn.dataset.value));
    if (btn.dataset.pact === 'mark') return mark();
    if (btn.dataset.pact === 'del') return remove(Number(btn.dataset.i));
  }

  function attach(el) {
    el.addEventListener('click', e => {
      const p = container && container.isConnected && store.page(pageId);
      if (p && p.type === 'pain') onClick(e);
    });
    el.addEventListener('keydown', e => {
      if (!container || !container.isConnected || e.key !== 'Enter' || !e.target.classList.contains('pain-note-input')) return;
      e.preventDefault();
      mark();
    });
  }

  return { render, attach, get selected() { return selected; } };
}

// ------------------------------------------------------------------ print

/** Print section content for a pain page: scale + full diary as a table. */
export function painPrintElements(h, page, now = Date.now()) {
  const log = page.pain.log.slice().reverse();
  return [
    h('p', { class: 'print-disclaimer', text: PAIN_DISCLAIMER }),
    painScaleElement(h, { tag: 'span', cls: 'print-pain-scale' }),
    log.length
      ? h('table', { class: 'print-pain-log' },
        h('caption', { text: 'Diario del dolore' }),
        h('thead', {}, h('tr', {}, ['Quando', 'Valore', 'Come', 'Nota'].map(t => h('th', { scope: 'col', text: t })))),
        h('tbody', {}, log.map(e => h('tr', {},
          h('td', { text: formatWhen(e.t, now) }),
          h('td', { class: 'pv', text: String(e.value) }),
          h('td', {}, h('span', { class: 'pain-mini', html: faceSvg(e.value, 'pain-mini-svg') }), ' ', painFace(e.value).label),
          h('td', { text: e.note || '' })))))
      : h('p', { class: 'print-pain-empty', text: 'Diario del dolore: ancora nessuna segnalazione.' }),
  ];
}
