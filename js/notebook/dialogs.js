// Modal dialogs: confirm, prompt (small forms), open notebook, settings.
import { openDialog, closeDialog } from './dom.js';
import { icon } from './icons.js';
import { POS_COLORS } from '../render/symbol.js';
import { formatBytes } from './idb.js';
import { roleLegend } from './roles-view.js';
import { BOARD_TEMPLATES } from './templates.js';

let seq = 0;

/**
 * Generic modal. buttons: [{label, value, primary, danger}]. The primary button submits.
 * Resolves with the chosen value ('cancel' on Escape) after `collect(value)` if given.
 */
export function modal(ctx, { title, body = [], buttons = [], cls = '', collect }) {
  const { h, doc } = ctx;
  const id = `dlg-title-${++seq}`;
  const returnFocus = doc.activeElement;
  return new Promise(resolve => {
    let done = false;
    const form = h('form', { class: 'dlg-form', novalidate: true });
    const dlg = h('dialog', { class: `dlg ${cls}`, 'aria-labelledby': id },
      form);
    const finish = value => {
      if (done) return;
      done = true;
      const result = collect ? collect(value, dlg) : value;
      closeDialog(dlg, value);
      dlg.remove();
      if (returnFocus && typeof returnFocus.focus === 'function' && returnFocus.isConnected) returnFocus.focus();
      resolve(result);
    };
    const actions = h('div', { class: 'dlg-actions' }, buttons.map(b => h('button', {
      type: b.primary ? 'submit' : 'button',
      class: `btn ${b.primary ? 'btn-primary' : ''} ${b.danger ? 'btn-danger' : ''}`,
      dataset: { value: b.value },
      onclick: b.primary ? null : () => finish(b.value),
    }, b.label)));
    form.append(
      h('div', { class: 'dlg-head' },
        h('h2', { id, class: 'dlg-title', text: title }),
        h('button', { type: 'button', class: 'btn icon-btn dlg-x', 'aria-label': 'Chiudi', html: icon('close'), onclick: () => finish('cancel') })),
      h('div', { class: 'dlg-body' }, body),
      actions);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const primary = buttons.find(b => b.primary);
      finish(primary ? primary.value : 'ok');
    });
    dlg.addEventListener('cancel', e => { e.preventDefault(); finish('cancel'); });
    dlg.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); finish('cancel'); } });
    ctx.root.append(dlg);
    openDialog(dlg);
    const first = dlg.querySelector('input, select, textarea') || dlg.querySelector('.btn-primary') || dlg.querySelector('button');
    if (first) { first.focus(); if (first.select && first.tagName === 'INPUT') first.select(); }
    ctx.lastDialog = dlg;
  });
}

export function confirmDialog(ctx, { title, message, confirmLabel = 'Conferma', danger = false }) {
  return modal(ctx, {
    title,
    body: [ctx.h('p', { text: message })],
    buttons: [{ label: 'Annulla', value: 'cancel' }, { label: confirmLabel, value: 'ok', primary: true, danger }],
  }).then(v => v === 'ok');
}

/** fields: [{name, label, value, placeholder}] → resolves {name: value} or null. */
export function promptDialog(ctx, { title, fields, okLabel = 'OK' }) {
  const { h } = ctx;
  const inputs = {};
  const body = fields.map(f => {
    const fid = `fld-${++seq}`;
    inputs[f.name] = h('input', { id: fid, type: 'text', value: f.value || '', placeholder: f.placeholder || '', maxlength: 200, autocomplete: 'off' });
    return h('div', { class: 'field' }, h('label', { for: fid, text: f.label }), inputs[f.name]);
  });
  return modal(ctx, {
    title, body,
    buttons: [{ label: 'Annulla', value: 'cancel' }, { label: okLabel, value: 'ok', primary: true }],
    collect: v => (v === 'ok' ? Object.fromEntries(Object.entries(inputs).map(([k, el]) => [k, el.value.trim()])) : null),
  });
}

const PAGE_KINDS = [
  ['sentences', 'lines', 'Frasi', 'Scrivi delle frasi: sopra ogni parola compare il suo simbolo.'],
  ['board', 'board', 'Tabella', 'Una griglia di simboli grandi da toccare: ogni simbolo dice una frase («Ho bisogno di… acqua»).'],
  ['pain', 'pain', 'Scala del dolore', 'Da 0 a 10 con le faccine, e un diario per segnare quanto fa male.'],
];

/** "Nuova pagina": type (Frasi / Tabella / Scala del dolore) and, for a board, a template. Resolves {type, template} or null. */
export function newPageDialog(ctx) {
  const { h } = ctx;
  const name = `ptype-${++seq}`, tname = `ptpl-${++seq}`;
  const byId = ctx.byId || new Map();
  const card = (group, value, ic, title, text, checked) => {
    const fid = `${group}-${value}`;
    return h('div', { class: 'type-opt' },
      h('input', { type: 'radio', id: fid, name: group, value, checked }),
      h('label', { for: fid },
        ic ? h('span', { class: 'type-ic', html: icon(ic) }) : null,
        h('span', { class: 'type-text' }, h('strong', { text: title }), h('span', { class: 'hint', text }))));
  };
  const preview = t => {
    if (!t.items.length) return 'Senza simboli: li scegli tu.';
    const words = t.items.filter(([id]) => !byId.size || byId.has(id)).map(([id, label]) => label || (byId.get(id) || {}).lemma || id);
    return `${t.prefix ? `${t.prefix}… ` : ''}${words.slice(0, 6).join(', ')}${words.length > 6 ? '…' : ''}`;
  };
  const templates = h('fieldset', { class: 'field type-group tpl-group', hidden: true },
    h('legend', { text: 'Modello della tabella' }),
    BOARD_TEMPLATES.map((t, i) => card(tname, t.id, null, t.id === 'vuota' ? 'Vuota' : t.title, preview(t), i === 0)));
  const body = [
    h('fieldset', { class: 'field type-group' },
      h('legend', { text: 'Che pagina vuoi aggiungere?' }),
      PAGE_KINDS.map(([v, ic, title, text], i) => card(name, v, ic, title, text, i === 0))),
    templates,
  ];
  const p = modal(ctx, {
    title: 'Nuova pagina', cls: 'dlg-wide', body,
    buttons: [{ label: 'Annulla', value: 'cancel' }, { label: 'Crea la pagina', value: 'ok', primary: true }],
    collect: (v, dlg) => {
      if (v !== 'ok') return null;
      const type = (dlg.querySelector(`input[name="${name}"]:checked`) || {}).value || 'sentences';
      const template = (dlg.querySelector(`input[name="${tname}"]:checked`) || {}).value || BOARD_TEMPLATES[0].id;
      return type === 'board' ? { type, template } : { type };
    },
  });
  ctx.lastDialog.addEventListener('change', e => {
    if (e.target.name === name) templates.hidden = e.target.value !== 'board';
  });
  return p;
}

function formatDate(ts) {
  try { return new Date(ts).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return ''; }
}

/** List of notebooks; resolves with the chosen id or null. */
export function openNotebookDialog(ctx) {
  const { h, store } = ctx;
  let chosen = null;
  const items = store.list();
  const list = h('ul', { class: 'nb-list' }, items.map(it => {
    const isCurrent = store.current && it.id === store.current.id;
    return h('li', { class: `nb-item${isCurrent ? ' is-current' : ''}` },
      h('div', { class: 'nb-item-text' },
        h('strong', { text: it.title || 'Quaderno senza titolo' }),
        h('span', { class: 'muted', text: [it.child, it.updated ? `modificato il ${formatDate(it.updated)}` : ''].filter(Boolean).join(' · ') })),
      isCurrent
        ? h('span', { class: 'badge', text: 'Aperto' })
        : h('button', { type: 'submit', class: 'btn btn-primary', 'aria-label': `Apri ${it.title}`,
          onclick: () => { chosen = it.id; } }, 'Apri'));
  }));
  return modal(ctx, {
    title: 'Apri un quaderno',
    cls: 'dlg-wide',
    body: [items.length ? list : h('p', { text: 'Non ci sono altri quaderni.' })],
    buttons: [{ label: 'Chiudi', value: 'cancel' }],
    collect: v => (v === 'cancel' ? null : chosen),
  });
}

/** Settings dialog: changes apply immediately through onChange(patch). */
export function settingsDialog(ctx, { onChange }) {
  const { h, store, speech } = ctx;
  const s = store.current.settings;
  const radios = (name, legend, options, value) => h('fieldset', { class: 'field seg' },
    h('legend', { text: legend }),
    h('div', { class: 'seg-row' }, options.map(([v, label]) => {
      const fid = `r-${++seq}`;
      return h('span', { class: 'seg-opt' },
        h('input', { type: 'radio', id: fid, name, value: v, checked: v === value }),
        h('label', { for: fid, text: label }));
    })));
  const check = (name, label, value, hint) => {
    const fid = `c-${++seq}`;
    return h('div', { class: 'field check' },
      h('input', { type: 'checkbox', id: fid, name, checked: !!value }),
      h('label', { for: fid }, label, hint ? h('span', { class: 'hint', text: hint }) : null));
  };
  const rateId = `rate-${++seq}`, voiceId = `voice-${++seq}`;
  const rate = h('input', { type: 'range', id: rateId, name: 'speechRate', min: '0.5', max: '1.5', step: '0.1', value: String(s.speechRate) });
  const rateOut = h('output', { for: rateId, text: rateLabel(s.speechRate) });
  const voice = h('select', { id: voiceId, name: 'voice' });
  const fillVoices = () => {
    const list = speech && speech.available ? speech.voices() : [];
    voice.replaceChildren(h('option', { value: '', text: 'Automatica (italiano)' }),
      ...list.map(v => h('option', { value: v.voiceURI, text: `${v.name} (${v.lang})`, selected: v.voiceURI === store.current.settings.voice })));
  };
  fillVoices();
  if (speech && speech.onVoicesChanged) speech.onVoicesChanged(fillVoices);

  const legend = h('ul', { class: 'pos-legend', 'aria-label': 'Legenda dei colori' },
    [...new Map(Object.values(POS_COLORS).map(c => [c.label, c])).values()].map(c =>
      h('li', {}, h('span', { class: 'swatch', style: `background:${c.bg};border-color:${c.border}` }), c.label)));

  const body = [
    radios('symbolSize', 'Dimensione dei simboli', [['S', 'Piccoli'], ['M', 'Medi'], ['L', 'Grandi'], ['XL', 'Enormi']], s.symbolSize),
    radios('font', 'Scrittura', [['stampatello', 'STAMPATELLO'], ['normale', 'normale']], s.font),
    check('posColor', 'Colori grammaticali', s.posColor, 'Un colore tenue per ogni tipo di parola (persone, azioni, cose…).'),
    legend,
    check('articleSymbols', 'Simboli per gli articoli', s.articleSymbols, 'il, la, i, le, un, una… con un piccolo simbolo che mostra maschile/femminile e singolare/plurale.'),
    check('logicalAnalysis', 'Analisi logica', s.logicalAnalysis, 'Sotto i simboli, parentesi colorate con un’etichetta mostrano soggetto, predicato e complementi, come a scuola.'),
    roleLegend(h),
    radios('showFunctionWords', 'Parole piccole senza simbolo (ausiliari, articoli se senza simbolo)', [['true', 'Mostra come testo'], ['false', 'Nascondi']], String(s.showFunctionWords)),
    h('div', { class: 'field' }, h('label', { for: rateId }, 'Velocità di lettura ', rateOut), rate),
    h('div', { class: 'field' }, h('label', { for: voiceId, text: 'Voce' }), voice,
      speech && speech.available
        ? h('button', { type: 'button', class: 'btn btn-small', onclick: () => speech.speak('Ciao! Questa è la mia voce.', { rate: store.current.settings.speechRate, voiceURI: store.current.settings.voice }) }, h('span', { html: icon('speaker') }), 'Prova la voce')
        : h('p', { class: 'hint', text: 'La lettura ad alta voce non è disponibile su questo dispositivo.' })),
  ];
  body.push(storageSection(ctx));
  const onInput = e => {
    const t = e.target;
    if (!t.name) return;
    let v = t.type === 'checkbox' ? t.checked : t.value;
    if (t.name === 'showFunctionWords') v = v === 'true';
    if (t.name === 'speechRate') { v = Number(v); rateOut.textContent = rateLabel(v); }
    onChange({ [t.name]: v });
  };
  const p = modal(ctx, { title: 'Impostazioni', cls: 'dlg-wide', body, buttons: [{ label: 'Chiudi', value: 'ok', primary: true }] });
  const dlg = ctx.lastDialog;
  dlg.addEventListener('change', onInput);
  dlg.addEventListener('input', e => { if (e.target.type === 'range') onInput(e); });
  return p;
}

const BACKEND_TEXT = {
  indexeddb: 'I quaderni sono salvati in questo browser (IndexedDB), su questo dispositivo. Non vengono inviati a nessuno.',
  localstorage: 'I quaderni sono salvati in questo browser (memoria locale), su questo dispositivo. Non vengono inviati a nessuno.',
  memory: 'Questo browser non permette di salvare (forse è una finestra privata): esporta il quaderno prima di chiudere.',
};
const PROTECTION_TEXT = {
  persistent: 'Protetti: il browser non li cancellerà da solo, nemmeno se lo spazio finisce.',
  'best-effort': 'Non ancora protetti: se lo spazio sul dispositivo finisce, il browser potrebbe cancellarli.',
  unsupported: 'Questo browser non permette di proteggere i dati: esporta spesso una copia dei quaderni.',
};

/** Settings section "Salvataggio": where notebooks live, protection status, space used. */
function storageSection(ctx) {
  const { h, store, protection } = ctx;
  const status = h('p', { class: 'storage-status', role: 'status', 'aria-live': 'polite' });
  const usage = h('p', { class: 'hint storage-usage' });
  const btn = h('button', { type: 'button', class: 'btn btn-small', hidden: true, text: 'Proteggi i quaderni' });
  const show = state => {
    status.dataset.state = state;
    status.textContent = PROTECTION_TEXT[state] || '';
    btn.hidden = state !== 'best-effort';
  };
  const refresh = async () => {
    if (!protection || store.backend === 'memory') return;
    show(await protection.status());
    const est = await protection.estimate();
    usage.textContent = est && est.quota ? `Spazio usato: ${formatBytes(est.usage)} su ${formatBytes(est.quota)} disponibili.` : '';
  };
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    const state = await protection.request();
    btn.disabled = false;
    show(state);
    if (state !== 'persistent') {
      status.textContent += ' Il browser per ora ha detto di no: aggiungi il quaderno alla schermata Home (su iPad: Condividi → Aggiungi a Home) oppure usalo più spesso, e intanto esporta una copia.';
    }
  });
  refresh();
  return h('fieldset', { class: 'field storage' },
    h('legend', { text: 'Salvataggio' }),
    h('p', { text: BACKEND_TEXT[store.backend] || BACKEND_TEXT.localstorage }),
    status, btn, usage,
    h('p', { class: 'hint', text: 'Consiglio: ogni tanto usa «Esporta» per tenere una copia del quaderno in un file.' }));
}

function rateLabel(r) {
  const n = Number(r);
  return n < 0.8 ? '(lenta)' : n > 1.1 ? '(veloce)' : '(normale)';
}
