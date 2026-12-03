# Quaderno CAA — architecture contract

A static, build-free web app (HTML + ES modules + CSS) served from GitHub Pages
through GitHub Actions. It is a simple **notebook editor of AAC (CAA) sentences**
for children in hospital, in **Italian**. As you type a sentence, every word gets a
hand-drawn **black & white line symbol** above it (in the style of
SymWriter-like editors, but every drawing is original, never copied from
Widgit, ARASAAC, PCS or other sets). Grammar is visible on the symbols:

| feature          | marker drawn by `js/render/symbol.js`                                   |
|------------------|--------------------------------------------------------------------------|
| plural (nouns)   | two copies of the symbol, side by side, slightly overlapped and reduced |
| past tense       | small arrow pointing **left** above the symbol (top-left corner)        |
| future tense     | small arrow pointing **right** above the symbol (top-right corner)      |
| negation         | thick red diagonal bar over the symbol (top-right → bottom-left)        |
| part of speech   | Fitzgerald-style coloured cell border/background (toggleable)           |

No data ever leaves the device: notebooks live in IndexedDB (`js/notebook/idb.js`: sync in-memory
copy, write-through, localStorage mirror + migration, `navigator.storage.persist()`), with JSON
export/import and A4 printing. The app makes no sound: a tap on a board cell or a pain value
shows its phrase in large text (see below) for the communication partner to read.

## File layout (who owns what)

```
index.html                  UI agent
css/app.css                 UI agent (screen + @media print)
js/main.js                  UI agent: bootstrap
js/notebook/store.js        UI agent: model, Storage-interface persistence, import/export, sample notebook
js/notebook/idb.js          durable browser storage (IndexedDB + persistent-storage request)
js/notebook/ui.js           UI agent: editor, symbol picker, toolbar, print
js/render/symbol.js         UI agent: renderSymbol() + grammar markers + POS colours
js/grammar/it.js            grammar agent: Italian morphology + tokenizer + lexicon
js/grammar/roles.js         "analisi logica": grammatical roles of a tokenized sentence (pure)
js/notebook/roles-view.js   role brackets under the strip (editor + print, never child mode)
js/notebook/templates.js    board templates ("Ho bisogno di…", "Come mi sento"…), pure data
js/notebook/board.js        "Tabella" page: grid view + edit mode, phrase grammar, shared cell builders
js/notebook/pain-page.js    "Scala del dolore" page: 0–10 scale, diary, 24 h chart, print helpers
js/notebook/dictionary.js   "Dizionario dei simboli": full-screen list + legend + print
js/notebook/info.js         "Informazioni": full-screen page (sources, design references, symbols, font, privacy) + print
js/notebook/info-content.js its content as pure data (only sources really consulted; design references kept apart)
js/symbols/pain.js          pain faces (PAIN_FACES, painFace): not words, not in the registry
js/symbols/base.js          shared (exists): wrapper attrs, escapeXml, POS list
js/symbols/kit.js           kit agent: shared drawing helpers (people, faces, hands, arrows…)
js/symbols/<category>.js    one symbol agent per category (source SVG geometry + linguistic metadata)
js/symbols/registry.js      shared (exists): imports all categories, validates, exports ALL
assets/symbols/<key>.webp   flat handwritten felt-tip marker 256×256 transparent WebP assets (1,120 files)
tools/export-svg-rgba.mjs   exports padded (-6..106) 512×512 transparent RGBA PNGs from source SVGs
tools/render-handwritten.py renders deterministic flat handwritten marker WebPs into assets/symbols/
tools/sheet.mjs             shared (exists): PNG contact sheets (pure Node, resvg)
tests/*.test.mjs            node:test tests (grammar, registry, render, store, ui);
                            integration.test.mjs = real registry + grammar + renderer + coverage;
                            app.test.mjs = boots index.html + js/main.js in happy-dom
                            run all with `npm test` (node --test "tests/**/*.test.mjs")
.github/workflows/pages.yml UI agent: deploy to GitHub Pages
```

There is **no bundler and no runtime dependency**. `node_modules` holds dev-only
tools (`@resvg/resvg-js` for contact sheets, `happy-dom` for DOM tests).
Every module under `js/` must be importable both by the browser and by Node
(`node --test`), so modules under `js/grammar`, `js/render`, `js/symbols`,
`js/notebook/store.js` must NOT touch `window`/`document` at import time.

## Symbol entry contract (`js/symbols/<category>.js`)

Each category module does `export default [ ...entries ]`.

```js
{
  id: 'mangiare',            // unique across ALL categories; [a-z0-9_]+ ; usually the lemma without accents/spaces
  lemma: 'mangiare',         // Italian base form: infinitive / masculine singular / singular noun / multiword ok ('sedia a rotelle')
  pos: 'verb',               // one of base.js POS: noun verb adj adv pronoun person prep art conj interj question number neg
  category: 'verbs',         // the category file name (used by the symbol picker tabs)
  svg: '<g>…</g>',           // INNER markup for viewBox 0 0 100 100, line art; see base.js conventions

  // nouns / persons (pos 'noun' or 'person'):
  gender: 'm' | 'f',         // required for nouns, persons, adjectives
  plural: 'bambini',         // optional explicit plural (else regular rules); multiword lemmas MUST give it
  invariable: true,          // optional: plural == singular (città, papà, tablet, flebo, re…)
  feminine: 'bambina',       // optional: feminine form of a person noun (dottore→dottoressa) — same symbol
  feminine_plural: 'bambine',// optional, else derived from `feminine`
  countable: false,          // optional: mass nouns (acqua, latte) never get the plural marker

  // adjectives:
  // gender 'm' lemma ('stanco'); optional `forms: {ms:'stanco', fs:'stanca', mp:'stanchi', fp:'stanche'}` for irregular spelling

  // verbs:
  aux: 'avere' | 'essere',   // auxiliary for passato prossimo (default 'avere')
  isc: true,                 // -ire verbs with -isc- (capire, pulire, finire, tossire, guarire, preferire, starnutire)
  pp: 'preso',               // optional irregular past participle (grammar also has its own irregular table)
  reflexive: true,           // optional: lavarsi-style; lemma stays 'lavare' + synonyms ['lavarsi']

  variants: [               // optional drawings chosen by grammatical features (most specific `when` wins):
    { when: { gender: 'f' }, svg: '…' },                       // e.g. bambina, dottoressa, amica
    { when: { gender: 'f', number: 'pl' }, svg: '…', plural: 'drawn' }, // 'drawn' = no automatic doubling
  ],                         // articles.js uses all four gender × number combinations
  synonyms: ['puntura'],     // optional extra lemmas (same pos, same inflection rules) that map to this symbol
  tags: ['ospedale'],        // optional search keywords (no inflection)
  noSymbol: false,           // optional: function words that render as text only by default
  colorWord: true,           // only colour adjectives (describe.js: rosso, blu…): may use literal hex fills
}
```

Rules for drawers:
* Keep drawings inside ~6..94 on both axes. Uniform stroke (inherited 3.5). No colour
  (the app is black & white; only render.js adds red negation and POS tints). The one exception:
  colour words (`colorWord: true`) fill their shape with a literal hex colour, outlines stay black;
  `registry.validate()` rejects any other colour and the integration test checks the renderer keeps it.
* Never put `<svg>`, `<title>`, `id=` attributes, `<style>`, `<script>`, `xlink`, `<text>` with
  long words (single letters/digits/"?" are fine) inside symbols.
* Draw **concepts a 4–10 year-old recognises**: simple, bold, few details, consistent figures.
* Use `js/symbols/kit.js` helpers for people, faces, hands, arrows, so all categories look
  like one family.

## Grammar API (`js/grammar/it.js`)

```js
export function buildLexicon(entries) // → Lexicon (entries = registry ALL array)
lexicon.analyze(text)                 // → Token[]  (fast; called on every keystroke)
lexicon.lookup(word)                  // → Match[]  (single word, case-insensitive)
lexicon.inflect(entry, features)      // → string   (surface form: e.g. bambino + {number:'pl'} → 'bambini';
                                      //    mangiare + {tense:'past', person:1, number:'sg'} → 'ho mangiato')
lexicon.search(query)                 // → entry[]  (picker search: prefix match on lemma/synonyms/forms/tags, accent-insensitive)

Token = {
  text: 'mangiato',          // exact slice of the input (multiword tokens: 'sedia a rotelle')
  start, end,                // char offsets in input (text === input.slice(start, end))
  kind: 'word' | 'number' | 'punct',
  matches: Match[],          // best first; [] when unknown
  role: null | 'aux' | 'article' | 'neg',  // aux of a compound tense / article / 'non'
}
Match = { entryId, lemma, pos, features }
features = {
  number: 'sg' | 'pl' | null,
  gender: 'm' | 'f' | null,
  person: 1 | 2 | 3 | null,
  tense: 'pres' | 'past' | 'fut' | null,   // imperfetto + passato prossimo + passato remoto → 'past'
  mood:  'ind' | 'inf' | 'imp' | 'ger' | 'part' | null,
  negated: boolean,                        // set on the verb that follows 'non' (skipping clitics: non mi piace)
}
```

Behaviour:
* Tokenizer: Unicode letters incl. accents (àèéìòù), apostrophe elision splits
  (`l'acqua` → `l'` + `acqua`, `dell'ospedale`, `c'è` → `c'` + `è`), numbers, punctuation.
* Longest match first for multiword lemmas/forms (`sedia a rotelle`, `per favore`,
  `mal di testa`, `fare male` incl. inflected `fa male`, `ho fame`→ keep as `ho`+`fame`).
* Compound tenses: `ho mangiato`, `sono andata`, `mi sono lavato` → the auxiliary token gets
  `role:'aux'` (rendered as text-only), the participle gets `tense:'past'` and the person of
  the aux. `avere`/`essere` used alone stay normal verbs.
* Articles (il lo la i gli le l' un uno una un') → `role:'article'`; articulated prepositions
  (del, al, dal, nel, sul, col, della, alla, … dell', all', nell', sull') map to the base
  preposition entry (di, a, da, in, su, con) when such an entry exists.
* `non` → `role:'neg'`, and the next verb (skipping clitics mi ti si ci vi lo la li le ne gli
  and auxiliaries) gets `features.negated = true`.
* Full regular conjugation (-are/-ere/-ire/-isc-) for presente, imperfetto, passato remoto
  (3rd person enough), futuro, condizionale (→ tense 'fut'? no: mark tense null, mood 'ind'),
  imperativo, gerundio, participio (4 forms), infinitive + enclitics (`lavarsi`, `lavarmi`,
  `dammi`, `aiutami`). Irregular table for at least: essere avere andare fare stare dare dire
  venire volere potere dovere sapere bere uscire rimanere tenere piacere prendere mettere
  vedere leggere scrivere piangere ridere chiudere aprire rompere correre cadere vivere
  morire sedere togliere spegnere accendere tossire sentire dormire salire scendere cuocere.
  Spelling rules: -care/-gare add h (giocherò, paghi), -ciare/-giare drop i (mangerò, mangi),
  -iare (studi), nouns -co/-go/-ca/-ga/-io/-cia/-gia.
* Lexicon is built once; analyze must be < 2 ms for a 15-word sentence.
* `inflect(entry, features, word?)`: the optional `word` (form now in the sentence) keeps a
  synonym and its capitalisation. `features.reflexive === false` makes a `reflexive` entry use
  its own auxiliary ("lavo la macchina" → "ho lavato"); the UI passes it when no reflexive
  clitic precedes the verb.
* Twin verb entries sharing a lemma (verbs/`sentire` = hear, feelings/`sentirsi` = feel,
  `reflexive: true`): the reflexive one wins after a clitic of the verb's own person
  ("mi sento male"), the plain one otherwise (rule R14 in `it.js`).
* Other context rules (all in `rank()` in `it.js`, each with a one-line comment): a noun/verb
  homograph opening a clause before an article or preposition is the verb (R15: "Gioco con la palla",
  "Porti il libro?", "Papà porta i regali"; R18 for other persons: "Partite domani?", "Che cosa fate?");
  after a finite essere an adjective beats an infinitive or noun ("le medicine sono amare", "lei è
  sorpresa", R16); right after a noun, once the clause has its verb, an agreeing adjective beats a verb
  ("Ho una maglietta sporca", R17); after an article a noun beats an adjective form ("le sorprese")
  and the article's gender picks the reading ("la dentista" → f, R1c/R1d).
* Possessives (`mio tuo suo nostro`, people.js) are `pos: 'pronoun'` with `forms`, so they
  agree like adjectives and are re-agreed by the popover's plural rewrite.

## Analisi logica (`js/grammar/roles.js`)

```js
export function analyzeRoles(tokens, { byId }) // → Role[] (tokens = lexicon.analyze(text); fast, per keystroke)
Role = { role, label, short, from, to, implied? } // from/to inclusive token indexes, spans never overlap
// role: S PV PN CO CS CT CL CTe CC CM CMo CCa C (ROLE_INFO: Italian full name + bracket label)
// implied ('io'|'tu'|'lui/lei'|'noi'|'voi'|'loro'): omitted subject from the verb person; a
// marker (from === to === first token of its predicate), drawn as a "(io)" chip.
```
Rule-based: verb group (non + clitics + aux + verb + linked infinitive) → PV, or PN for
essere + noun/adjective; subject = agreeing noun phrase before the verb (after it for
intransitive/dative verbs: "mi piace il gelato"); CO = noun phrase after a transitive verb;
prepositional phrases by preposition + head meaning (registry category/tags + small word lists
for places, times, vehicles, causes, manner; animals count as persons for "con il cane"); prepositional
locutions ("davanti a", "insieme a", "fino a", "in mezzo a", "a causa di", "per mezzo di", "attraverso")
open one phrase with their noun phrase, and a preposition + time/place adverb is one phrase ("fino a
domani", "da qui"); unclear → generic C. Setting `logicalAnalysis`
(default off): CSS groups each phrase's cells in a `.role-group` (cells + `.role-mark` bracket
with a text label) so the brackets wrap with the cells.

## Render API (`js/render/symbol.js`)

```js
export const POS_COLORS                  // pos → {border, bg} Fitzgerald-like key
export function renderSymbol(entry, features = {}, opts = {}) // → '<svg …>…</svg>' string
// opts: { size = 100, posColor = false, markers = true, title = entry.lemma }
// Applies plural (only pos noun/person, countable !== false, not invariable-by-meaning pronouns),
// tense arrows (verbs), negation bar (any token with features.negated or entry.pos === 'neg' NOT
// drawn twice). Output viewBox is wider than 100 (e.g. -12 -16 124 124) so markers sit outside.
export function renderUnknown(text, opts) // placeholder for words with no symbol (dashed box)
```

Fitzgerald-like colour key (screen only, pale tints, B&W symbols stay black):
person/pronoun yellow · verb green · noun orange · adj/adv blue · social/interj pink ·
question purple · prep/art/conj grey-white · neg red.

## Notebook model (`js/notebook/store.js`)

```js
Notebook = { version: 1, id, title, child: '', created, updated, pages: Page[], settings }
Page     = { id, title, type?, sentences: Sentence[], board?, pain? }
// type: 'sentences' (default: pages without `type`, i.e. every notebook made before page types)
//       'board' (Tabella) | 'pain' (Scala del dolore); typed pages keep `sentences: []`
Board    = { prefix: string /* ≤120, e.g. "Ho bisogno di" */, cols: 3..6, items: BoardItem[] /* ≤96 */ }
BoardItem = { id, entryId: string|null /* registry id, null = placeholder */, label /* ≤60 */, say? /* ≤200, "Frase mostrata" */ }
Pain     = { log: [{ t: epoch ms, value: 0..10, note? /* ≤200 */ }] }   // oldest first, ≤5000 (oldest dropped)
Sentence = { id, text, overrides: { [tokenKey]: Override } }
// tokenKey = `${normalizedWord}#${occurrenceIndex}` so overrides survive edits elsewhere in the sentence
Override = { entryId?: string|null /* null = text only */, number?, tense?, negated?: boolean }
settings = { symbolSize: 'S'|'M'|'L'|'XL', posColor: true, showFunctionWords: true, articleSymbols: true, logicalAnalysis: false, font: 'stampatello'|'normale' }
// unknown settings keys (e.g. options of older versions) are dropped on load/import
```
Validation (`validateNotebook`, also used for every load and import) is strict for typed pages:
ids regenerated unless `[A-Za-z0-9_-]{1,64}`, `entryId` kept only if `[a-z0-9_]{1,64}`, strings made
one-line and cut to their limits, `cols` rounded and clamped, pain values rounded and clamped to
0..10, entries with a non-numeric or implausible time dropped, unknown fields dropped, items with
neither symbol nor label dropped, more than 96 board items → `NotebookError`. An unknown `type`
(a future version) opens as a sentence page. `FORMAT_VERSION` stays 1: old exports import unchanged.

Board phrase (`board.js boardPhrase`): `say` if set, else `prefix + label`; for nouns/persons whose
label is a known form (lexicon lookup) the article is added where Italian needs it: after
di/a/da/in/su as an articulated preposition ("Ho bisogno della mamma", "dell'acqua"), after
male/con/per/voglio/piace… as a definite article ("Mi fa male la testa", plural "Mi fanno male i
denti"). The lexicon also gives the features the symbol is drawn with ("infermiera" → feminine
variant, "denti" → plural marker).

Tap feedback is visual only (no audio). On a board (editor and child mode) the tapped cell gets
`.is-chosen` + `aria-current="true"` and its phrase appears in large text in the message banner
above the grid (`dom.js messageBanner/showMessage`: a `.say-banner` with `aria-live="polite"`, so
screen readers announce it; it shows a hint while nothing is chosen). The pain scale does the same
with `painPhrase` ("Il mio dolore è 6: ancora di più.") and `.is-selected` + `aria-pressed`. In
child mode a tapped sentence is highlighted and enlarged (`.is-chosen` + `aria-current`). Child
mode never writes the pain diary (an adult logs it in the editor).

Storage key prefix `caa.v1.`; a list of notebooks plus the current one. Export = JSON file
download (`quaderno-<title>.caa.json`), import = file input with validation. The first
visit creates a **sample notebook** "Il mio quaderno dell'ospedale" with several pages of
example sentences that exercise every grammar marker, plus a board ("Ho bisogno di…") and a
pain scale page ("Il mio dolore").
