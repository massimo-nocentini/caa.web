// Integration: the real symbol registry + the real Italian grammar + the real renderer.
// These tests catch problems that only show up when the parts built in parallel meet:
// missing metadata on a symbol, a form the grammar cannot find again, broken SVG markup,
// or a sample-notebook word with no symbol.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ALL, BY_ID, CATEGORIES, validate } from '../js/symbols/registry.js';
import { PAIN_FACES } from '../js/symbols/pain.js';
import { buildLexicon } from '../js/grammar/it.js';
import { renderSymbol, NEG_RED, symbolAssetKey } from '../js/render/symbol.js';
import { buildCells } from '../js/notebook/cells.js';
import { SAMPLE_PAGES } from '../js/notebook/store.js';

const t0 = performance.now();
const lex = buildLexicon(ALL);
const BUILD_MS = performance.now() - t0;

const ids = list => list.map(m => m.entryId);
/** Does any token of `text` resolve (in any reading) to entry `id`? */
const resolves = (text, id, pred = () => true) =>
  lex.analyze(text).some(t => t.matches.some(m => m.entryId === id && pred(m)));

// ------------------------------------------------------------ strict XML check
// The renderer output is injected as markup and rasterised by resvg: it must be
// well-formed XML (balanced tags, quoted attributes, no duplicate attributes, escaped text).
const NAME = '[A-Za-z_][\\w:.-]*';
const TAG_RE = new RegExp(`<(/?)(${NAME})((?:\\s+${NAME}\\s*=\\s*"[^"<]*")*)\\s*(/?)>`, 'y');
const ATTR_RE = new RegExp(`(${NAME})\\s*=\\s*"([^"<]*)"`, 'g');
function xmlProblems(src) {
  const stack = [];
  let i = 0;
  while (i < src.length) {
    const lt = src.indexOf('<', i);
    const text = src.slice(i, lt < 0 ? src.length : lt);
    if (/&(?!(amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/i.test(text)) return `bad entity in text near ${JSON.stringify(text.slice(0, 40))}`;
    if (lt < 0) break;
    TAG_RE.lastIndex = lt;
    const m = TAG_RE.exec(src);
    if (!m) return `malformed tag at ${lt}: ${JSON.stringify(src.slice(lt, lt + 60))}`;
    const [whole, close, name, attrs, selfClose] = m;
    const seen = new Set();
    for (const a of attrs.matchAll(ATTR_RE)) {
      if (seen.has(a[1])) return `duplicate attribute ${a[1]} on <${name}>: ${whole.slice(0, 120)}`;
      seen.add(a[1]);
      if (/&(?!(amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/i.test(a[2])) return `bad entity in attribute ${a[1]} on <${name}>`;
    }
    if (close) {
      if (stack.pop() !== name) return `unbalanced </${name}>`;
    } else if (!selfClose) stack.push(name);
    i = lt + whole.length;
  }
  return stack.length ? `unclosed <${stack.join('> <')}>` : null;
}

// ------------------------------------------------------------ registry

test('registry: every category imports and validates with zero problems', () => {
  assert.deepEqual(validate(), []);
  assert.ok(ALL.length >= 400, `expected a large symbol set, got ${ALL.length}`);
  assert.equal(new Set(ALL.map(e => e.id)).size, ALL.length, 'ids are unique');
  for (const c of CATEGORIES) assert.ok(c.entries.length > 0, `category ${c.id} is empty`);
  for (const e of ALL) assert.ok(CATEGORIES.some(c => c.id === e.category), `${e.id}: unknown category ${e.category}`);
});

const hexColours = s => (s.match(/#[0-9a-f]{3,8}\b/gi) || []).filter(c => !/^#(fff|ffffff|000|000000)$/i.test(c));

test('registry: no symbol draws its own grammar markers or colours (colour words excepted)', () => {
  for (const e of ALL) {
    const svgs = [e.svg, ...(e.variants || []).map(v => v.svg)];
    for (const svg of svgs) {
      // named colours are never used, not even by colour words (they use literal hex fills)
      assert.ok(!/\b(red|green|blue|orange|yellow)\b/i.test(svg), `${e.id}: named colour`);
      // colour is reserved to the renderer (red negation bar, POS tints) and to colour words
      if (e.colorWord !== true) assert.deepEqual(hexColours(svg), [], `${e.id}: uses colour ${hexColours(svg).join(',')}`);
    }
  }
});

test('colour words: only adjectives of colour carry colour, and their assets exist', () => {
  const colourWords = ALL.filter(e => e.colorWord === true);
  assert.ok(colourWords.length >= 10, `expected the colour words, got ${colourWords.length}`);
  for (const e of colourWords) {
    assert.equal(e.pos, 'adj', `${e.id}: a colour word is an adjective`);
    assert.ok((e.tags || []).includes('colore'), `${e.id}: tagged 'colore'`);
    const own = hexColours(e.svg);
    if (!['bianco', 'nero'].includes(e.id)) assert.ok(own.length > 0, `${e.id}: no colour in its drawing`);
    for (const features of [{}, { gender: 'f', number: 'pl' }]) {
      const out = renderSymbol(e, features, { posColor: true });
      assert.ok(out.includes(`assets/symbols/${e.id}.webp`), `${e.id}: renderer missing WebP asset`);
    }
  }
  // every other symbol renders black & white: only the renderer's own colours appear
  const RENDERER = new Set([NEG_RED.toLowerCase()]); // negation bar (POS tints are off: posColor false)
  for (const e of ALL) {
    if (e.colorWord === true) continue;
    const out = renderSymbol(e, {}, {});
    const extra = hexColours(out).filter(c => !RENDERER.has(c.toLowerCase()));
    assert.deepEqual(extra, [], `${e.id}: renders colour ${extra.join(',')}`);
  }
});

test('handwritten WebP assets: every entry, variant and pain face has a valid WebP file on disk', () => {
  const symDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'assets/symbols');
  const missing = [];
  const check = key => {
    const p = path.join(symDir, `${key}.webp`);
    if (!fs.existsSync(p) || fs.statSync(p).size < 200) missing.push(key);
  };
  for (const e of ALL) {
    check(symbolAssetKey(e));
    for (const v of (e.variants || [])) check(symbolAssetKey(e, v));
  }
  for (const f of PAIN_FACES) check(`pain_${f.value}`);
  assert.deepEqual(missing, []);
});

// ------------------------------------------------------------ lexicon

test('lexicon: builds quickly from the real registry', () => {
  // the contract budget is 150 ms; CI runners are slower than a laptop, so allow some slack
  assert.ok(BUILD_MS < 600, `buildLexicon took ${BUILD_MS.toFixed(1)} ms`);
  const sentence = 'Ieri i miei amici non sono venuti a trovarmi in ospedale perché avevano la febbre.';
  const t = performance.now();
  for (let k = 0; k < 50; k++) lex.analyze(sentence);
  const per = (performance.now() - t) / 50;
  assert.ok(per < 5, `analyze took ${per.toFixed(2)} ms per sentence`);
});

test('lexicon: every entry lemma and synonym looks up to its own entry', () => {
  const bad = [];
  for (const e of ALL) {
    for (const w of [e.lemma, ...(e.synonyms || [])]) {
      if (!ids(lex.lookup(w)).includes(e.id)) bad.push(`${e.id} ← "${w}"`);
    }
  }
  assert.deepEqual(bad, []);
});

test('lexicon: plural and feminine forms of nouns/persons resolve back to the entry', () => {
  const bad = [];
  for (const e of ALL) {
    if (e.pos !== 'noun' && e.pos !== 'person') continue;
    if (e.countable !== false) {
      const pl = lex.inflect(e, { number: 'pl', gender: e.gender });
      if (!pl) bad.push(`${e.id}: no plural`);
      else if (!ids(lex.lookup(pl)).includes(e.id)) bad.push(`${e.id}: plural "${pl}" does not resolve`);
      else if (!e.invariable && !lex.lookup(pl).some(m => m.entryId === e.id && m.features.number === 'pl')) bad.push(`${e.id}: "${pl}" not read as plural`);
      if (e.plural && !ids(lex.lookup(e.plural)).includes(e.id)) bad.push(`${e.id}: explicit plural "${e.plural}" does not resolve`);
    }
    if (e.feminine) {
      if (!lex.lookup(e.feminine).some(m => m.entryId === e.id && m.features.gender === 'f')) bad.push(`${e.id}: feminine "${e.feminine}" does not resolve`);
      const fpl = e.feminine_plural;
      if (fpl && !lex.lookup(fpl).some(m => m.entryId === e.id && m.features.number === 'pl')) bad.push(`${e.id}: feminine plural "${fpl}" does not resolve`);
    }
  }
  assert.deepEqual(bad, []);
});

test('lexicon: adjective forms (fs, mp, fp) resolve back to the entry', () => {
  const bad = [];
  for (const e of ALL) {
    if (e.pos !== 'adj') continue;
    for (const [gender, number] of [['f', 'sg'], ['m', 'pl'], ['f', 'pl']]) {
      const w = lex.inflect(e, { gender, number });
      if (!w || !ids(lex.lookup(w)).includes(e.id)) bad.push(`${e.id} ${gender}${number}: "${w}"`);
    }
  }
  assert.deepEqual(bad, []);
});

test('lexicon: every verb conjugates (present, passato prossimo, future) and is found again in context', () => {
  const bad = [];
  for (const e of ALL) {
    if (e.pos !== 'verb') continue;
    for (const [tense, person, number] of [['pres', 1, 'sg'], ['pres', 3, 'pl'], ['past', 1, 'sg'], ['past', 3, 'pl'], ['fut', 1, 'sg']]) {
      const form = lex.inflect(e, { tense, person, number, mood: 'ind', gender: 'm' });
      if (!form) { bad.push(`${e.id} ${tense}${person}${number}: no form`); continue; }
      // reflexive verbs need their clitic to be read as such ("mi sono lavato")
      const clitic = e.reflexive ? { '1sg': 'mi', '3pl': 'si' }[`${person}${number}`] + ' ' : '';
      const ok = resolves(clitic + form, e.id, m => m.features.tense === tense && m.features.person === person);
      if (!ok) bad.push(`${e.id} ${tense}${person}${number}: "${clitic}${form}"`);
    }
  }
  assert.deepEqual(bad, []);
});

// ------------------------------------------------------------ renderer

const FEATURE_SETS = [{}, { number: 'pl' }, { tense: 'past' }, { tense: 'fut' }, { negated: true }];

test('render: every entry renders well-formed SVG with every marker combination', () => {
  const bad = [];
  for (const e of ALL) {
    for (const f of FEATURE_SETS) {
      let svg;
      try { svg = renderSymbol(e, f, { size: 64 }); } catch (err) { bad.push(`${e.id} ${JSON.stringify(f)}: throws ${err.message}`); continue; }
      const p = xmlProblems(svg);
      if (p) bad.push(`${e.id} ${JSON.stringify(f)}: ${p}`);
      if (!/^<svg [^>]*viewBox="/.test(svg)) bad.push(`${e.id}: no viewBox`);
    }
  }
  assert.deepEqual(bad.slice(0, 20), []);
});

test('render: markers land on the right parts of speech', () => {
  const noun = ALL.find(e => e.pos === 'noun' && e.countable !== false);
  const verb = BY_ID.get('mangiare');
  assert.match(renderSymbol(noun, { number: 'pl' }), /class="sym is-pl"/);
  assert.match(renderSymbol(verb, { tense: 'past' }), /is-past/);
  assert.match(renderSymbol(verb, { tense: 'fut', negated: true }), /is-fut is-neg/);
  assert.doesNotMatch(renderSymbol(BY_ID.get('acqua'), { number: 'pl' }), /is-pl/, 'mass nouns never get the plural marker');
  assert.doesNotMatch(renderSymbol(BY_ID.get('non'), { negated: true }), /is-neg/, '"non" is not barred twice');
});

// ------------------------------------------------------------ coverage

const FUNCTION_ROLES = new Set(['article', 'aux', 'neg']);

function uncovered(sentences) {
  const missing = [];
  for (const s of sentences) {
    const cells = buildCells(s, { lexicon: lex, byId: BY_ID });
    for (const c of cells) {
      if (c.kind !== 'word') continue;
      if (c.entry || c.functionWord || FUNCTION_ROLES.has(c.role)) continue;
      missing.push(`${c.text} (in "${s}")`);
    }
  }
  return missing;
}

test('coverage: every word of every sample-notebook sentence has a symbol or is a function word', () => {
  assert.deepEqual(uncovered(SAMPLE_PAGES.flatMap(([, lines]) => lines)), []);
});

// Realistic sentences from a paediatric ward, with the readings that matter most.
const WARD = [
  ['Mi fa male la testa.', { fare_male: { person: 3 }, testa: {} }],
  ['Ho mal di pancia.', { mal_di_pancia: {} }],
  ['Mi sento male.', { sentirsi: { person: 1 }, male_avv: {} }],
  ['Sento la musica.', { sentire: {} }],
  ['Non voglio la puntura!', { volere: { negated: true }, puntura: {} }],
  ['Ieri sono caduto dal letto.', { cadere: { tense: 'past' }, letto: {} }],
  ['Domani mi faranno la radiografia.', { fare: { tense: 'fut', number: 'pl' }, radiografia: {} }],
  ["L'infermiere mi ha messo il cerotto.", { infermiere: {}, mettere: { tense: 'past', person: 3 }, cerotto: {} }],
  ['Il dottore mi ha visitato.', { dottore: {}, visitare: { tense: 'past' } }],
  ['Ho fatto le analisi del sangue.', { fare: { tense: 'past' }, analisi: {}, sangue: {} }],
  ['Le infermiere sono gentili.', { infermiere: { number: 'pl', gender: 'f' }, essere: { person: 3, number: 'pl' }, gentile: { number: 'pl' } }],
  ['Dove sono i miei genitori?', { dove: {}, essere: { person: 3, number: 'pl' }, mio: { number: 'pl' }, genitori: {} }],
  ['I bambini non hanno mangiato.', { bambino: { number: 'pl' }, mangiare: { tense: 'past', negated: true, person: 3 } }],
  ['Le mie amiche sono arrivate.', { mio: { gender: 'f', number: 'pl' }, amico: { gender: 'f', number: 'pl' }, arrivare: { tense: 'past' } }],
  ['Non ho dormito bene stanotte.', { dormire: { tense: 'past', negated: true }, bene: {}, stanotte: {} }],
  ['Ho paura del buio.', { paura: {}, buio: {} }],
  ['Mi gira la testa.', { girare: {}, testa: {} }],
  ['Possiamo uscire in giardino?', { potere: { person: 1, number: 'pl' }, uscire: {}, giardino: {} }],
  ['Mi lavo i denti con lo spazzolino.', { lavare: {}, dente: { number: 'pl' }, spazzolino: {} }],
  ['Non toccare la flebo!', { toccare: { mood: 'imp', negated: true }, flebo: {} }],
  ['Andremo al parco con le mie sorelle.', { andare: { tense: 'fut', person: 1, number: 'pl' }, parco: {}, sorella: { number: 'pl' } }],
  ['Sono stanca, voglio dormire.', { essere: { person: 1 }, stanco: { gender: 'f' }, dormire: {} }],
  ['Grazie dottoressa!', { grazie: {}, dottore: { gender: 'f' } }],
  ['Mi piacciono i biscotti al cioccolato.', { piacere: { number: 'pl' }, biscotto: { number: 'pl' }, cioccolato: {} }],
  ['Giochiamo insieme?', { giocare: { person: 1, number: 'pl' }, insieme: {} }],
  ['La mia mamma è gentile e comoda.', { mio: { gender: 'f' }, mamma: {}, gentile: {}, comodo: { gender: 'f' } }],
  ['Quanti giorni devo stare in ospedale?', { quanto: {}, giorno: { number: 'pl' }, dovere: {}, stare: {}, ospedale: {} }],
  ['Posso bere un bicchiere d\'acqua?', { potere: {}, bere: {}, bicchiere: {}, acqua: {} }],
];

test('ward sentences: the best reading of each content word is the expected symbol and features', () => {
  const bad = [];
  for (const [s, want] of WARD) {
    const cells = buildCells(s, { lexicon: lex, byId: BY_ID });
    for (const [id, feats] of Object.entries(want)) {
      const c = cells.find(x => x.entry && x.entry.id === id);
      if (!c) { bad.push(`"${s}": no cell shows ${id} (got ${cells.map(x => x.entry ? x.entry.id : x.text).join(' ')})`); continue; }
      for (const [k, v] of Object.entries(feats)) {
        if (c.features[k] !== v) bad.push(`"${s}": ${id}.${k} = ${c.features[k]}, expected ${v}`);
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('ward sentences: every content word is covered', () => {
  assert.deepEqual(uncovered(WARD.map(([s]) => s)), []);
});

// The vocabulary added with home, games, vehicles, fantasy, describe, people_more, animals,
// tools, grammar_words and verbs_home: readings that must not be taken by a homograph.
const NEW_VOCAB = [
  ['La mamma cucina la pasta in cucina.', { cucinare: { person: 3 }, cucina: {} }],
  ['Il frigo è pieno.', { frigorifero: {}, pieno: {} }],
  ['I frigo sono vuoti.', { frigorifero: { number: 'pl' }, vuoto: { number: 'pl' } }],
  ['Andiamo in bici con la mia auto.', { bicicletta: {}, macchina: {} }],
  ['Le medicine sono amare.', { medicina: { number: 'pl' }, amaro: { number: 'pl', gender: 'f' } }],
  ['Le borse sono leggere.', { leggero: { number: 'pl', gender: 'f' } }],
  ['Lei è sorpresa.', { sorpreso: { gender: 'f' } }],
  ['Che bella sorpresa!', { sorpresa: {} }],
  ['Le sorprese sono belle.', { sorpresa: { number: 'pl' } }],
  ['Ho una maglietta sporca.', { maglietta: {}, sporco: { gender: 'f' } }],
  ['Ho le mani leggere.', { mano: { number: 'pl' }, leggero: { number: 'pl' } }],
  ['La mamma sporca la cucina.', { sporcare: { person: 3 }, cucina: {} }],
  ['La mamma sveglia il bambino.', { svegliare: { person: 3 } }],
  ['Babbo Natale porta i regali.', { babbo_natale: {}, portare: { person: 3 }, regalo: { number: 'pl' } }],
  ['Papà porta la torta.', { papa: {}, portare: { person: 3 } }],
  ['La porta è chiusa.', { porta: {}, chiuso: { gender: 'f' } }],
  ['Porti il libro?', { portare: { person: 2 } }],
  ['Giochi con me?', { giocare: { person: 2 } }],
  ['Mostri il disegno alla mamma?', { mostrare: { person: 2 }, disegno: {} }],
  ['Partite domani?', { partire: { person: 2, number: 'pl' } }],
  ['Preferite il gelato?', { preferire: { person: 2, number: 'pl' } }],
  ['Che cosa fate?', { fare: { person: 2, number: 'pl' } }],
  ['Porto io la valigia.', { portare: { person: 1 }, valigia: {} }],
  ['Le fate hanno le ali.', { fata: { number: 'pl' }, ala: { number: 'pl' } }],
  ["Sogni d'oro!", { sogno: { number: 'pl' } }],
  ['Il mio gioco preferito è il nascondino.', { gioco: {}, preferito: {}, nascondino: {} }],
  ["Verso l'acqua nel bicchiere.", { versare: { person: 1 }, acqua: {}, bicchiere: {} }],
  ['Corro verso la mamma.', { verso: {} }],
  ['Verso sera.', { verso: {}, sera: {} }],
  ['La dentista è gentile.', { dentista: { gender: 'f' } }],
  ['Il dentista è gentile.', { dentista: { gender: 'm' } }],
  ['Una pediatra mi visita.', { pediatra: { gender: 'f' }, visitare: { person: 3 } }],
  ['La pirata cerca il tesoro.', { pirata: { gender: 'f' }, cercare: {}, tesoro: {} }],
  ['Riempio il secchiello.', { riempire: { person: 1, tense: 'pres' }, secchiello: {} }],
  ['I bambini riempiono i secchielli.', { riempire: { person: 3, number: 'pl' } }],
  ['Ho riempito la bottiglia.', { riempire: { tense: 'past' }, bottiglia: {} }],
  ['Il treno arriva in stazione.', { stazione: {} }],
  ['Prendo la metro.', { metropolitana: {} }],
  ['Misuro il tavolo con il metro.', { metro: {} }],
  ['Mi metto il casco per andare in bicicletta.', { casco: {}, bicicletta: {} }],
];

test('new vocabulary: the best reading of each content word is the expected symbol and features', () => {
  const bad = [];
  for (const [s, want] of NEW_VOCAB) {
    const cells = buildCells(s, { lexicon: lex, byId: BY_ID });
    for (const [id, feats] of Object.entries(want)) {
      const c = cells.find(x => x.entry && x.entry.id === id);
      if (!c) { bad.push(`"${s}": no cell shows ${id} (got ${cells.map(x => x.entry ? x.entry.id : x.text).join(' ')})`); continue; }
      for (const [k, v] of Object.entries(feats)) {
        if (c.features[k] !== v) bad.push(`"${s}": ${id}.${k} = ${c.features[k]}, expected ${v}`);
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('no two entries of the same part of speech share a lemma or synonym', () => {
  // homographs of different parts of speech are fine (su prep/adv, male noun/adv, sedere verb/noun),
  // and so are reflexive twins (sentire 'hear' / sentirsi 'feel', see rule R14) and nouns of
  // different gender, which the article tells apart (il metro / la metro, rule R1d)
  const owner = new Map(), dup = [];
  for (const e of ALL) {
    for (const w of new Set([e.lemma, ...(e.synonyms || [])].map(x => x.toLowerCase()))) {
      const o = owner.get(w);
      if (o && o.pos === e.pos && !!o.reflexive === !!e.reflexive && o.gender === e.gender) dup.push(`"${w}": ${o.id} and ${e.id}`);
      if (!o) owner.set(w, e);
    }
  }
  assert.deepEqual(dup, []);
});

// ------------------------------------------------------------ popover rewrites with the real lexicon

import { rewriteNumber, rewriteTense, rewriteNegation } from '../js/notebook/cells.js';

function rewrite(kind, text, word, arg) {
  const tokens = lex.analyze(text);
  const i = tokens.findIndex(t => t.text === word);
  assert.ok(i >= 0, `"${word}" in "${text}"`);
  const entry = BY_ID.get(tokens[i].matches[0].entryId);
  if (kind === 'number') return rewriteNumber(text, tokens, i, entry, arg, { lexicon: lex, byId: BY_ID })?.text;
  if (kind === 'tense') return rewriteTense(text, tokens, i, entry, arg, { lexicon: lex })?.text;
  return rewriteNegation(text, tokens, i, arg)?.text;
}

test('rewrites: number keeps article, articulated preposition, possessive, verb and predicate in agreement', () => {
  const cases = [
    ['Ho paura della iniezione.', 'iniezione', 'pl', 'Ho paura delle iniezioni.'],
    ['Ho paura delle punture.', 'punture', 'sg', 'Ho paura della puntura.'],
    ['La mia amica è gentile.', 'amica', 'pl', 'Le mie amiche sono gentili.'],
    ['Gioco nel giardino.', 'giardino', 'pl', 'Gioco nei giardini.'],
    ["Vado all'ospedale.", 'ospedale', 'pl', 'Vado agli ospedali.'],
    ['Il bambino è stanco.', 'bambino', 'pl', 'I bambini sono stanchi.'],
    ['I miei amici sono arrivati.', 'amici', 'sg', 'Il mio amico è arrivato.'],
    ['Le infermiere sono gentili.', 'infermiere', 'sg', "L'infermiera è gentile."],
    ['Il bimbo ha mangiato.', 'bimbo', 'pl', 'I bimbi hanno mangiato.'],
  ];
  for (const [text, word, n, want] of cases) assert.equal(rewrite('number', text, word, n), want, text);
});

test('rewrites: tense of reflexive verbs keeps essere only with the clitic', () => {
  assert.equal(rewrite('tense', 'Mi lavo le mani.', 'lavo', 'past'), 'Mi sono lavato le mani.');
  assert.equal(rewrite('tense', 'Lavo la macchina.', 'Lavo', 'past'), 'Ho lavato la macchina.');
  assert.equal(rewrite('tense', 'Mi sento male.', 'sento', 'past'), 'Mi sono sentito male.');
  assert.equal(rewrite('tense', 'Voglio la mamma.', 'Voglio', 'fut'), 'Vorrò la mamma.');
  assert.equal(rewrite('negation', 'Mi piace la minestra.', 'piace', true), 'Non mi piace la minestra.');
});
