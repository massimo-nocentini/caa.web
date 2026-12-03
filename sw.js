// Service worker: offline support for the ward tablet.
// HTML → network-first (fresh app when online, cached copy offline);
// JS / CSS / fonts / icons / manifest → cache-first. The cache name is versioned:
// the deploy workflow replaces __BUILD__ with the commit hash, so every
// deploy gets a fresh cache and old caches are deleted on activate.
const VERSION = '__BUILD__';
const CACHE = `quaderno-caa-${VERSION}`;

const CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'fonts/google-sans-flex-latin.woff2',
  'fonts/google-sans-flex-latin-ext.woff2',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'js/main.js',
  'js/notebook/store.js',
  'js/notebook/idb.js',
  'js/notebook/ui.js',
  'js/notebook/cells.js',
  'js/notebook/strip.js',
  'js/notebook/roles-view.js',
  'js/notebook/actions.js',
  'js/notebook/popover.js',
  'js/notebook/picker.js',
  'js/notebook/dialogs.js',
  'js/notebook/kidmode.js',
  'js/notebook/print.js',
  'js/notebook/dom.js',
  'js/notebook/icons.js',
  'js/notebook/fallback-lexicon.js',
  'js/notebook/templates.js',
  'js/notebook/board.js',
  'js/notebook/pain-page.js',
  'js/notebook/dictionary.js',
  'js/notebook/info.js',
  'js/notebook/info-content.js',
  'js/render/symbol.js',
  'js/grammar/it.js',
  'js/grammar/roles.js',
  'js/symbols/base.js',
  'js/symbols/kit.js',
  'js/symbols/registry.js',
  'js/symbols/people.js',
  'js/symbols/body.js',
  'js/symbols/hospital.js',
  'js/symbols/verbs.js',
  'js/symbols/actions.js',
  'js/symbols/feelings.js',
  'js/symbols/food.js',
  'js/symbols/things.js',
  'js/symbols/social.js',
  'js/symbols/articles.js',
  'js/symbols/adverbs.js',
  'js/symbols/objects.js',
  'js/symbols/verbs_more.js',
  'js/symbols/pain.js',
  'js/symbols/people_more.js',
  'js/symbols/animals.js',
  'js/symbols/home.js',
  'js/symbols/tools.js',
  'js/symbols/vehicles.js',
  'js/symbols/games.js',
  'js/symbols/fantasy.js',
  'js/symbols/describe.js',
  'js/symbols/grammar_words.js',
  'js/symbols/verbs_home.js',
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Add files one by one: a single missing file must not break the install.
    await Promise.all(CORE.map(url => cache.add(new Request(url, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('quaderno-caa-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

function isHTML(request) {
  return request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html');
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (err) {
    return (await cache.match(request, { ignoreSearch: true })) ||
      (await cache.match('index.html')) || (await cache.match('./')) ||
      new Response('<h1>Sei offline</h1><p>Riapri il quaderno quando torna la connessione.</p>',
        { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // the app never calls other sites
  event.respondWith(isHTML(request) ? networkFirst(request) : cacheFirst(request));
});
