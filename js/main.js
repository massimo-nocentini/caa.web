// Bootstrap: load symbols + grammar, open the notebook store, mount the UI,
// register the service worker. Every failure degrades gracefully with an
// Italian message instead of a blank page.
import { Store } from './notebook/store.js';
import { createApp } from './notebook/ui.js';
import { createSpeech } from './notebook/speech.js';
import { buildFallbackLexicon } from './notebook/fallback-lexicon.js';
import { openDurableStorage, storageProtection } from './notebook/idb.js';

const EMPTY_REGISTRY = { ALL: [], CATEGORIES: [], BY_ID: new Map() };

async function loadRegistry() {
  try {
    const mod = await import('./symbols/registry.js');
    if (typeof mod.validate === 'function') {
      const problems = mod.validate();
      if (problems.length) console.warn('Simboli con problemi:', problems);
    }
    return { registry: { ALL: mod.ALL, CATEGORIES: mod.CATEGORIES, BY_ID: mod.BY_ID }, ok: true };
  } catch (err) {
    console.error('Registry load failed', err);
    return { registry: EMPTY_REGISTRY, ok: false };
  }
}

async function loadLexicon(entries) {
  try {
    const { buildLexicon } = await import('./grammar/it.js');
    return { lexicon: buildLexicon(entries), ok: true };
  } catch (err) {
    console.error('Grammar load failed, using the simple fallback lexicon', err);
    return { lexicon: buildFallbackLexicon(entries), ok: false };
  }
}

function isLocalDev(loc) {
  return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(loc.hostname) && !/[?&]sw=1/.test(loc.search);
}

function registerServiceWorker(app) {
  if (!('serviceWorker' in navigator) || isLocalDev(location)) return;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(err => console.warn('Service worker non registrato', err));
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return; // first install: nothing to refresh
    app.toast('È disponibile una nuova versione del quaderno.', {
      timeout: 20000,
      action: { label: 'Aggiorna', fn: () => { app.store.flush(); location.reload(); } },
    });
  });
}

/** Notebooks in IndexedDB when available (durable, large), else localStorage. */
async function openStore() {
  let store = null;
  const storage = await openDurableStorage({
    onError: e => store && store.storageError(e),
    onCommit: () => store && store.storageOk(),
  });
  store = storage ? new Store({ storage }) : new Store();
  return store;
}

/**
 * Ask the browser to keep our data even when space runs low. Chrome/Edge decide
 * silently, Firefox asks the user, Safari grants it to apps added to the Home
 * screen. Asked once the user has written something, so the request (and any
 * prompt) is tied to real work rather than to simply opening the page.
 */
async function protectOnFirstEdit(store, protection) {
  if (!protection.supported || store.backend === 'memory') return;
  if (await protection.status() === 'persistent') return;
  const off = store.on((type, detail) => {
    if (type !== 'change' || (detail && detail.type === 'open')) return;
    off();
    protection.request().catch(() => {});
  });
}

async function boot() {
  const root = document.getElementById('app');
  let store = null;
  try {
    const { registry, ok: symbolsOk } = await loadRegistry();
    const { lexicon } = await loadLexicon(registry.ALL);
    store = await openStore();
    store.init();
    const protection = storageProtection(navigator);
    const speech = createSpeech(window);
    const app = createApp(root, { store, lexicon, registry, speech, protection });
    protectOnFirstEdit(store, protection);
    if (!symbolsOk) app.toast('Non sono riuscito a caricare i simboli: le parole appariranno senza disegni.', { kind: 'warn', timeout: 9000 });
    if (!store.persistent) app.toast('Attenzione: questo browser non permette di salvare. Esporta il quaderno prima di chiudere.', { kind: 'warn', timeout: 12000 });

    const flush = () => store.flush();
    addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
    registerServiceWorker(app);
    window.quaderno = app; // handy for debugging from the console
  } catch (err) {
    console.error(err);
    root.innerHTML = '<div class="boot-error" role="alert"><h1>Ops! Il quaderno non si è aperto.</h1>' +
      '<p>Prova a ricaricare la pagina. Se il problema continua, usa un browser aggiornato (Chrome, Edge, Safari o Firefox).</p></div>';
    // The notebooks were loaded but the current one cannot be shown: offer a way out that
    // keeps every notebook on the device (the broken one can be exported or deleted later).
    if (store && store.current) {
      const box = root.querySelector('.boot-error');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.textContent = 'Apri un quaderno nuovo';
      btn.addEventListener('click', () => {
        try { store.create({ title: 'Nuovo quaderno' }); store.flush(); } catch (e) { console.error(e); }
        location.reload();
      });
      const note = document.createElement('p');
      note.textContent = 'Gli altri quaderni restano salvati: potrai riaprirli dal menu «Apri…».';
      box.append(btn, note);
    }
  }
}

boot();
