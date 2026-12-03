// Sentence → symbol cells (pure, DOM-free) and grammar-aware text rewrites
// used by the cell popover (plural, tense, negation).
import { normalizeWord, tokenKey } from './store.js';

const ROLE_FUNCTION = new Set(['article', 'aux']);
export const CLITICS = new Set(['mi', 'ti', 'si', 'ci', 'vi', 'lo', 'la', 'li', 'le', 'ne', 'gli',
  "m'", "t'", "s'", "c'", "v'", "l'", "n'", 'ce', 'se', 'me', 'te', 've', 'glie']);

/** Override key for every token (non-word tokens get null). */
export function tokenKeys(tokens) {
  const seen = new Map();
  return tokens.map(t => {
    if (t.kind === 'punct') return null;
    const w = normalizeWord(t.text);
    const n = seen.get(w) || 0;
    seen.set(w, n + 1);
    return tokenKey(w, n);
  });
}

function safeAnalyze(lexicon, text) {
  try { return (lexicon && lexicon.analyze(text)) || []; } catch (e) { console.error(e); return []; }
}

/**
 * Build display cells for a sentence.
 * @returns {Cell[]} Cell = { key, index, start, end, text, label, kind, role, entry, features,
 *   override, alternatives, textOnly, functionWord, hidden, rewritable, match }
 */
export function buildCells(text, { lexicon, byId, overrides = {}, showFunctionWords = true, articleSymbols = true } = {}) {
  const tokens = safeAnalyze(lexicon, text);
  const keys = tokenKeys(tokens);
  const cells = [];
  let lastVisible = null;
  tokens.forEach((t, index) => {
    if (t.kind === 'punct') {
      if (lastVisible) { lastVisible.label += t.text; lastVisible.end = t.end; return; }
      const cell = { key: null, index, start: t.start, end: t.end, text: t.text, label: t.text, kind: 'punct',
        role: null, entry: null, features: {}, override: null, alternatives: [], textOnly: true,
        functionWord: true, hidden: false, rewritable: false, match: null };
      cells.push(cell);
      return;
    }
    const cell = cellForToken(t, index, keys[index], { byId, overrides, showFunctionWords, articleSymbols });
    cells.push(cell);
    if (!cell.hidden) lastVisible = cell;
  });
  return cells;
}

function cellForToken(t, index, key, { byId, overrides, showFunctionWords, articleSymbols = true }) {
  const override = (overrides && overrides[key]) || null;
  const matches = (t.matches || []).filter(m => byId && byId.has(m.entryId));
  const alternatives = [...new Map(matches.map(m => [m.entryId, byId.get(m.entryId)])).values()];
  let entry = null, match = null;
  const forced = override && Object.prototype.hasOwnProperty.call(override, 'entryId');
  if (forced && override.entryId && byId && byId.has(override.entryId)) {
    entry = byId.get(override.entryId);
    match = matches.find(m => m.entryId === entry.id) || null;
  } else if (!forced && matches.length) {
    match = matches[0];
    entry = byId.get(match.entryId);
  }
  const base = (match && match.features) || (matches[0] && matches[0].features) || {};
  const features = { ...base };
  if (override) for (const k of ['number', 'tense', 'negated']) if (override[k] !== undefined) features[k] = override[k];

  const userPicked = forced && !!entry;
  // Object/reflexive clitics with no symbol of their own (si, lo, l', gli, ne, ce…) are
  // function words shown as text, like articles and auxiliaries.
  const clitic = t.kind === 'word' && !matches.length && CLITICS.has(normalizeWord(t.text));
  // Articles get their own symbol (gender × number) unless the setting turns it off.
  const articleSymbol = t.role === 'article' && articleSymbols && !!entry && entry.pos === 'art';
  const functionWord = !userPicked && !articleSymbol && (ROLE_FUNCTION.has(t.role) || (entry && entry.noSymbol) ||
    (t.role === 'neg' && !entry) || clitic);
  const textOnly = (forced && !entry) || functionWord;
  return {
    key, index, start: t.start, end: t.end, text: t.text, label: t.text, kind: t.kind, role: t.role || null,
    entry: textOnly ? null : entry, features, override, alternatives, matches,
    textOnly: !!textOnly, functionWord: !!functionWord,
    hidden: !!functionWord && !showFunctionWords,
    unknown: t.kind === 'word' && !entry && !forced && !functionWord,
    rewritable: !!(entry && match),
    match,
  };
}

// ---------------------------------------------------------------- rewrites

// The grammar's conjugation tables let a rewrite keep the tense row of a simple verb
// (imperfetto, passato remoto, condizionale: "mangiava" → "mangiavano"). Imported
// dynamically so this module keeps working with the fallback lexicon when
// js/grammar/it.js cannot be loaded.
let conjugateFn = null;
try { ({ conjugate: conjugateFn } = await import('../grammar/it.js')); } catch { conjugateFn = null; }

function isAllCaps(s) {
  const letters = String(s).replace(/[^\p{L}]/gu, '');
  return letters.length > 1 && letters === letters.toLocaleUpperCase('it') && letters !== letters.toLocaleLowerCase('it');
}

/** Keep the capitalisation style of `orig` on `repl`. */
export function preserveCase(orig, repl) {
  const letters = orig.replace(/[^\p{L}]/gu, '');
  if (letters.length > 1 && letters === letters.toLocaleUpperCase('it')) return repl.toLocaleUpperCase('it');
  if (/^\p{Lu}/u.test(orig)) return repl.charAt(0).toLocaleUpperCase('it') + repl.slice(1);
  return repl;
}

const VOWEL = /^[aeiouàèéìíòóùúh]/i;
const S_IMPURA = /^(s[^aeiouàèéìòù\s]|z|gn|ps|pn|x|y|i[aeiou])/i;
const ARTICLES = {
  il: { def: true }, lo: { def: true }, la: { def: true }, "l'": { def: true },
  i: { def: true }, gli: { def: true }, le: { def: true },
  un: { def: false }, uno: { def: false }, una: { def: false }, "un'": { def: false },
  dei: { def: false }, degli: { def: false }, delle: { def: false },
};

// Articulated prepositions: preposition stem + definite article ("della" = di + la).
const PREP_STEM = { di: 'de', a: 'a', da: 'da', in: 'ne', su: 'su' };

/** Articulated preposition for `prep` + definite `article` ("di" + "le" → "delle"). */
export function articulate(prep, article) {
  const stem = PREP_STEM[prep];
  if (!stem) return null;
  if (article === 'il') return `${stem}l`;
  if (article === 'i') return `${stem}i`;
  return `${stem}${article.startsWith('l') ? 'l' : ''}${article}`;
}

/** articulated form → base preposition ("dell'" → "di"). */
const ARTICULATED = Object.fromEntries(Object.keys(PREP_STEM).flatMap(prep =>
  ['il', 'lo', 'la', "l'", 'i', 'gli', 'le'].map(art => [articulate(prep, art), prep])));

/** Italian article agreeing with gender/number and the following word. */
export function articleFor({ definite = true, gender = 'm', number = 'sg', next = '' }) {
  const v = VOWEL.test(next), s = S_IMPURA.test(next);
  if (definite) {
    if (gender === 'f') return number === 'pl' ? 'le' : v ? "l'" : 'la';
    if (number === 'pl') return v || s ? 'gli' : 'i';
    return v ? "l'" : s ? 'lo' : 'il';
  }
  if (gender === 'f') return number === 'pl' ? 'delle' : v ? "un'" : 'una';
  if (number === 'pl') return v || s ? 'degli' : 'dei';
  return s ? 'uno' : 'un';
}

/**
 * Apply replacements {start, end, text} (disjoint ranges, original offsets).
 * Returns { text, start, reps } where start = `anchor` moved by the edits before it.
 */
function applyReplacements(text, reps, anchor) {
  let out = text, shift = 0;
  // A pure insertion exactly at the anchor also pushes the anchor right.
  for (const r of reps) if (r.start < anchor || (r.start === anchor && r.end === r.start)) shift += r.text.length - (r.end - r.start);
  // Right-to-left; on equal starts apply the replacement before the insertion.
  const order = [...reps].sort((a, b) => (b.start - a.start) || (b.end - a.end));
  for (const r of order) out = out.slice(0, r.start) + r.text + out.slice(r.end);
  return { text: out, start: anchor + shift, reps: reps.map(r => ({ ...r })) };
}

function inflectSafe(lexicon, entry, features, word) {
  try {
    // `word` (the form now in the sentence) lets the grammar keep a synonym in use (puntura → punture).
    const s = lexicon && typeof lexicon.inflect === 'function' ? lexicon.inflect(entry, features, word) : null;
    return typeof s === 'string' && s.trim() ? s.trim() : null;
  } catch (e) { console.error(e); return null; }
}

function lookupSafe(lexicon, word) {
  try { return (lexicon && typeof lexicon.lookup === 'function' && lexicon.lookup(word)) || []; } catch { return []; }
}

const isWord = t => t && t.kind === 'word';
const bestPos = t => (t && t.matches && t.matches[0] && t.matches[0].pos) || null;
const wordOf = t => normalizeWord(t.text);
const isClitic = t => isWord(t) && CLITICS.has(wordOf(t));
const isNon = t => isWord(t) && wordOf(t) === 'non';
const isAdv = t => isWord(t) && !t.role && bestPos(t) === 'adv';
const verbMatch = t => (isWord(t) && (t.matches || []).find(x => x.pos === 'verb')) || null;
const nounMatch = t => (isWord(t) && (t.matches || []).find(x => x.pos === 'noun' || x.pos === 'person')) || null;

/** Adjectives and adjective-like pronouns (possessives: mio/mia/miei/mie) agree with their noun. */
function agreesLikeAdj(t, byId) {
  const pos = bestPos(t);
  if (pos === 'adj') return true;
  const e = pos === 'pronoun' && byId && byId.get(t.matches[0].entryId);
  return !!(e && e.forms);
}

// ------------------------------------------------ verbs: tense rows, clitics, agreement

// Rows of the grammar's conjugation table; variants fall back to their main row.
const ROWS = [['pres', 'pres'], ['impf', 'impf'], ['pr', 'pr'], ['fut', 'fut'], ['cond', 'cond'], ['cong', 'cong'],
  ['congImpf', 'congImpf'], ['alt', 'pres'], ['pr2', 'pr'], ['fut2', 'fut'], ['cond2', 'cond']];
const slot = (person, number) => (person || 3) - 1 + (number === 'pl' ? 3 : 0);

/** Infinitives a verb entry can be written with (lemma first; reflexive -si stripped). */
function infinitivesOf(entry) {
  return [entry.lemma, ...(entry.synonyms || [])].map(l => normalizeWord(l).split(' ')[0]
    .replace(/(du|po|tra)rsi$/, '$1rre').replace(/([aei]r)si$/, '$1e'));
}

/**
 * A simple finite form moved to another person/number in the SAME tense row
 * ("mangiava" → "mangiavano", "mangiò" → "mangiarono", "era" → "erano"). null when unknown.
 */
function sameRow(entry, word, from, person, number) {
  if (!conjugateFn || !entry) return null;
  const w = normalizeWord(word), sp = w.indexOf(' ');
  const head = sp > 0 ? w.slice(0, sp) : w, rest = sp > 0 ? w.slice(sp) : '';
  const i = slot(from.person, from.number), k = slot(person, number);
  const infs = infinitivesOf(entry);
  for (let n = 0; n < infs.length; n++) {
    let P = null;
    try { P = conjugateFn(infs[n], !!entry.isc, n === 0 ? entry.pp || null : null); } catch { P = null; }
    if (!P) continue;
    for (const [r, main] of ROWS) {
      const row = P[r];
      if (!row || row[i] !== head) continue;
      const out = row[k] || (P[main] && P[main][k]);
      if (out) return preserveCase(word, out + rest);
    }
  }
  return null;
}

/** The finite verb reading of a token at a given person/number (indicative or unmarked mood). */
function finiteMatch(t, person, number) {
  return (isWord(t) && (t.matches || []).find(x => x.pos === 'verb' && x.features && x.features.person === person &&
    (x.features.number || 'sg') === number && (x.features.mood === 'ind' || x.features.mood == null))) || null;
}

// Elided clitics and their full forms (l' becomes lo or la from the gender).
const ELIDED = { "m'": 'mi', "t'": 'ti', "s'": 'si', "c'": 'ci', "v'": 'vi', "n'": 'ne', "l'": null };
const STARTS_VOWEL = /^[aeiouàèéìíòóùúh]/i;

/**
 * Keep the clitic right before a rewritten verb phrase grammatical: an elided clitic
 * before a consonant gets its full form ("l'ho visto" → "lo vedrò", "c'è" → "ci sarà",
 * "m'ha chiamato" → "mi chiama"), and lo/la/ci contract before a vowel ("lo ho" → "l'ho",
 * "ci è" → "c'è"). `form` = the new verb phrase; `gender` decides lo/la for l'.
 */
function fixClitic(text, tokens, first, form, reps, gender) {
  const prev = tokens[first - 1], head = tokens[first];
  if (!isWord(prev) || !head) return;
  const gap = text.slice(prev.end, head.start);
  const w = wordOf(prev);
  // A one-letter clitic ("L'") follows the case of the verb it is attached to ("NON L'HO" → "NON LO").
  const style = s => (isAllCaps(prev.text + head.text) ? s.toLocaleUpperCase('it') : preserveCase(prev.text, s));
  if (Object.prototype.hasOwnProperty.call(ELIDED, w)) {
    if (gap) return;
    if (w === "c'" ? /^[eè]/i.test(form) : STARTS_VOWEL.test(form)) return;
    const full = ELIDED[w] || (gender === 'f' ? 'la' : 'lo');
    reps.push({ start: prev.start, end: head.start, text: style(full) + ' ' });
    return;
  }
  if (!/^ +$/.test(gap)) return;
  const contract = ((w === 'lo' || w === 'la') && STARTS_VOWEL.test(form) && !/^[eè]/i.test(form)) ||
    (w === 'ci' && /^[eè]/i.test(form));
  if (contract) reps.push({ start: prev.start, end: head.start, text: style(`${w.charAt(0)}'`) });
}

// Subject pronouns and the gender they give to an essere participle.
const SUBJECTS = { io: null, tu: null, lui: 'm', egli: 'm', esso: 'm', lei: 'f', ella: 'f', essa: 'f', noi: null, voi: null, loro: null };

/** The subject right before a verb phrase (skipping clitics, "non", adverbs): {gender, number, pronoun} or null. */
function subjectBefore(tokens, first) {
  let k = first - 1;
  while (isClitic(tokens[k]) || isNon(tokens[k]) || isAdv(tokens[k])) k--;
  const t = tokens[k];
  if (!isWord(t)) return null;
  const w = wordOf(t);
  if (Object.prototype.hasOwnProperty.call(SUBJECTS, w)) return { pronoun: w, gender: SUBJECTS[w], number: null };
  const m = nounMatch(t);
  return m ? { gender: m.features.gender || null, number: m.features.number || 'sg', pronoun: null } : null;
}

/** First noun of the noun phrase starting at token `p` (article, adjectives), or null. */
function nounAfter(tokens, p, byId) {
  while (isAdv(tokens[p])) p++;
  if (isWord(tokens[p]) && ARTICLES[wordOf(tokens[p])] && !nounMatch(tokens[p])) p++;
  while (isWord(tokens[p]) && !tokens[p].role && agreesLikeAdj(tokens[p], byId) && !nounMatch(tokens[p])) p++;
  return nounMatch(tokens[p]);
}

/**
 * Gender an essere participle must take: from the subject before the verb ("la mamma
 * si è seduta", "lei si è lavata"), else the predicate adjective of essere/stare
 * ("sono stata stanca"), else a post-verbal subject ("mi è piaciuta la minestra").
 */
function agreementGender(tokens, first, idx, entry, { person, number }, byId) {
  const subj = subjectBefore(tokens, first);
  if (subj && subj.gender && (subj.pronoun || subj.number === number)) return subj.gender;
  if (['essere', 'stare'].includes(normalizeWord(entry.lemma))) {
    let p = idx + 1;
    while (isAdv(tokens[p])) p++;
    const pt = tokens[p];
    if (isWord(pt) && !pt.role && bestPos(pt) === 'adj' && pt.matches[0].features.gender) return pt.matches[0].features.gender;
  }
  if (person === 3 && !subj) {
    const nm = nounAfter(tokens, idx + 1, byId);
    if (nm && (nm.features.number || 'sg') === number && nm.features.gender) return nm.features.gender;
  }
  return null;
}

// 3rd-person auxiliaries: form → [number, same form in the other number, lemma].
const AUX3 = Object.fromEntries([['ha', 'hanno', 'avere'], ['aveva', 'avevano', 'avere'], ['avrà', 'avranno', 'avere'], ['ebbe', 'ebbero', 'avere'],
  ['è', 'sono', 'essere'], ['era', 'erano', 'essere'], ['sarà', 'saranno', 'essere'], ['fu', 'furono', 'essere']]
  .flatMap(([sg, pl, aux]) => [[sg, ['sg', pl, aux]], [pl, ['pl', sg, aux]]]));

/**
 * Re-inflect the 3rd-person verb phrase tokens[first..last] for a subject that changed
 * number. The head keeps its own lemma and tense row ("era" → "erano", "ha" → "hanno",
 * "è" → "sono"); with essere every participle agrees ("è rotto" → "sono rotti",
 * "è stato visitato" → "sono stati visitati"). Returns the entry of the last verb or null.
 */
function agreeVerbPhrase(text, tokens, first, last, oldNumber, want, gender, reps, { lexicon, byId }) {
  const head = tokens[first];
  if (!isWord(head) || !byId) return null;
  const hm = finiteMatch(head, 3, oldNumber);
  const hv = hm && byId.get(hm.entryId);
  let form = null, lastEntry = hv || null, essere;
  if (hv) {
    form = sameRow(hv, head.text, hm.features, 3, want);
    // Without conjugation tables only the present and the future are safe to re-spell.
    if (!form && (hm.features.tense === 'pres' || hm.features.tense === 'fut')) {
      form = inflectSafe(lexicon, hv, { ...hm.features, mood: 'ind', person: 3, number: want, gender, negated: false }, head.text);
    }
    essere = normalizeWord(hv.lemma) === 'essere';
  } else if (head.role === 'aux' && last > first) {
    // An auxiliary the lexicon does not know as a verb (fallback lexicon): closed table.
    const a = AUX3[wordOf(head)];
    if (a && a[0] === oldNumber) { form = preserveCase(head.text, a[1]); essere = a[2] === 'essere'; }
  }
  if (!form) return null;
  const parts = [{ start: head.start, end: head.end, text: preserveCase(head.text, form) }];
  for (let j = first + 1; j <= last; j++) {
    const t = tokens[j];
    const vm = verbMatch(t);
    const ve = vm && byId.get(vm.entryId);
    if (!ve) return null;
    lastEntry = ve;
    if (!essere) continue; // avere: the participle does not agree with the subject
    const pf = inflectSafe(lexicon, ve, { mood: 'part', tense: 'past', number: want, gender }, t.text);
    if (pf) parts.push({ start: t.start, end: t.end, text: preserveCase(t.text, pf) });
  }
  reps.push(...parts);
  fixClitic(text, tokens, first, form, reps, gender);
  return lastEntry;
}

/** Predicate adjective after essere/stare: "la bambina è stanca" → "le bambine sono stanche". */
function agreePredicate(tokens, p, verbEntry, want, gender, reps, { lexicon, byId }) {
  if (!verbEntry || !['essere', 'stare'].includes(normalizeWord(verbEntry.lemma))) return;
  while (isAdv(tokens[p])) p++;
  const pred = tokens[p];
  if (!isWord(pred) || pred.role || bestPos(pred) !== 'adj') return;
  const adj = byId.get(pred.matches[0].entryId);
  const af = adj && inflectSafe(lexicon, adj, { ...pred.matches[0].features, number: want, gender }, pred.text);
  if (af) reps.push({ start: pred.start, end: pred.end, text: preserveCase(pred.text, af) });
}

/**
 * Subject–verb agreement: when the noun is followed (skipping clitics, "non" and adverbs)
 * by a 3rd-person finite verb of the same number, re-inflect it, including a compound
 * tense ("il bambino ha mangiato" → "i bambini hanno mangiato").
 */
function agreeFollowingVerb(text, tokens, j, oldNumber, want, gender, reps, ctx) {
  while (isClitic(tokens[j]) || isNon(tokens[j]) || isAdv(tokens[j])) j++;
  if (!isWord(tokens[j])) return;
  let last = j;
  while (tokens[last].role === 'aux' && isWord(tokens[last + 1])) last++;
  const v = agreeVerbPhrase(text, tokens, j, last, oldNumber, want, gender, reps, ctx);
  agreePredicate(tokens, last + 1, v, want, gender, reps, ctx);
}

// Verbs whose subject usually follows them ("mi piace la fragola", "mi fa male la gamba").
const POSTVERBAL = new Set(['piacere', 'fare male', 'mancare', 'servire', 'bastare', 'dispiacere', 'interessare', 'succedere']);

function takesEssere(lexicon, entry) {
  const past = inflectSafe(lexicon, entry, { tense: 'past', mood: 'ind', person: 3, number: 'sg', reflexive: false });
  return !!past && /^[èe]\s/i.test(past);
}

/**
 * Post-verbal subject: the noun phrase follows a verb with no subject of its own
 * ("mi piace la fragola" → "mi piacciono le fragole", "c'è la mamma" → "ci sono le mamme",
 * "è arrivato il dottore" → "sono arrivati i dottori"). Only for verbs that take essere
 * or the piacere family, so a direct object never changes its verb.
 */
function agreePrecedingVerb(text, tokens, v, oldNumber, want, gender, reps, ctx) {
  while (isAdv(tokens[v])) v--;
  const vm = verbMatch(tokens[v]);
  const ve = vm && ctx.byId && ctx.byId.get(vm.entryId);
  if (!ve) return;
  let first = v;
  while (isWord(tokens[first - 1]) && tokens[first - 1].role === 'aux') first--;
  if (!(POSTVERBAL.has(normalizeWord(ve.lemma)) || takesEssere(ctx.lexicon, ve))) return;
  if (subjectBefore(tokens, first)) return;
  agreeVerbPhrase(text, tokens, first, v, oldNumber, want, gender, reps, ctx);
}

// ------------------------------------------------ nouns: determiners and number

// Prenominal forms of bello / quello / buono / questo, chosen like the article from the
// next word: [before a consonant, before s-impura/z/gn, before a vowel].
const PRENOMINAL = {
  bello: { ms: ['bel', 'bello', "bell'"], mp: ['bei', 'begli', 'begli'], fs: ['bella', 'bella', "bell'"], fp: ['belle', 'belle', 'belle'] },
  quello: { ms: ['quel', 'quello', "quell'"], mp: ['quei', 'quegli', 'quegli'], fs: ['quella', 'quella', "quell'"], fp: ['quelle', 'quelle', 'quelle'] },
  buono: { ms: ['buon', 'buono', 'buon'], mp: ['buoni', 'buoni', 'buoni'], fs: ['buona', 'buona', "buon'"], fp: ['buone', 'buone', 'buone'] },
  questo: { ms: ['questo', 'questo', "quest'"], mp: ['questi', 'questi', 'questi'], fs: ['questa', 'questa', "quest'"], fp: ['queste', 'queste', 'queste'] },
};
const PRENOMINAL_OF = new Map(Object.entries(PRENOMINAL).flatMap(([lemma, t]) =>
  Object.values(t).flat().map(f => [f, lemma])));

// Kinship nouns take no article after a possessive in the singular ("mio fratello")
// but need it in the plural ("i miei fratelli"). Not mamma/papà nor diminutives.
const KINSHIP = new Set(['fratello', 'sorella', 'nonno', 'nonna', 'zio', 'zia', 'cugino', 'cugina', 'padre', 'madre',
  'figlio', 'figlia', 'marito', 'moglie']);
const POSSESSIVE = new Set(['mio', 'mia', 'miei', 'mie', 'tuo', 'tua', 'tuoi', 'tue', 'suo', 'sua', 'suoi', 'sue',
  'nostro', 'nostra', 'nostri', 'nostre', 'vostro', 'vostra', 'vostri', 'vostre']);
// After these words "dei/degli/delle" is di + article ("ho paura dei cani").
const DI_WORDS = new Set(['paura', 'bisogno', 'voglia']);

const lowerFirst = s => (s.length > 1 && s === s.toLocaleUpperCase('it') ? s : s.charAt(0).toLocaleLowerCase('it') + s.slice(1));
const upperFirst = s => s.charAt(0).toLocaleUpperCase('it') + s.slice(1);

/**
 * Switch a noun between singular and plural, re-agreeing the article, adjacent adjectives
 * and determiners, the verb of which it is the subject (before or after it).
 * Returns { text, start, reps } (start = new offset of the noun) or null when nothing can be rewritten.
 */
export function rewriteNumber(text, tokens, idx, entry, want, { lexicon, byId }) {
  const tok = tokens[idx];
  if (!isWord(tok) || !entry) return null;
  const m = (tok.matches || []).find(x => x.entryId === entry.id);
  if (!m) return null;
  const oldNumber = m.features.number || 'sg';
  const curGender = m.features.gender || entry.gender || 'm';
  const noun = inflectSafe(lexicon, entry, { ...m.features, number: want, gender: curGender }, tok.text);
  if (!noun) return null;
  // The target form decides the gender: uovo (m) → uova (f), braccia (f) → braccio (m).
  const hits = lookupSafe(lexicon, noun).filter(x => x.entryId === entry.id && x.features && x.features.number === want && x.features.gender);
  const hit = hits.find(x => x.features.gender === curGender) || hits[0];
  const gender = hit ? hit.features.gender : curGender;

  const reps = [{ start: tok.start, end: tok.end, text: preserveCase(tok.text, noun) }];
  const repAt = start => reps.find(r => r.start === start);
  const textAt = j => { const r = repAt(tokens[j].start); return r ? r.text : tokens[j].text; };
  const agreeAdj = j => {
    const t = tokens[j];
    if (!isWord(t) || t.role || !agreesLikeAdj(t, byId)) return false;
    const adj = byId && byId.get(t.matches[0].entryId);
    const form = adj && inflectSafe(lexicon, adj, { ...t.matches[0].features, number: want, gender }, t.text);
    if (form) reps.push({ start: t.start, end: t.end, text: preserveCase(t.text, form) });
    return true;
  };
  // Before the noun: bel/bei/bell', quel/quei, buon, quest' follow the next word like the article.
  const agreePre = j => {
    const t = tokens[j];
    if (!isWord(t) || !isWord(tokens[j + 1])) return false;
    const lemma = PRENOMINAL_OF.get(wordOf(t));
    if (lemma && (!t.matches || !t.matches.length || ['adj', 'pronoun'].includes(bestPos(t)))) {
      const next = textAt(j + 1);
      const row = PRENOMINAL[lemma][(gender === 'f' ? 'f' : 'm') + (want === 'pl' ? 'p' : 's')];
      const form = row[VOWEL.test(next) ? 2 : S_IMPURA.test(next) ? 1 : 0];
      reps.push({ start: t.start, end: tokens[j + 1].start, text: preserveCase(t.text, form) + (form.endsWith("'") ? '' : ' ') });
      return true;
    }
    return agreeAdj(j);
  };
  let after = idx + 1;
  while (agreeAdj(after)) after++;
  agreeFollowingVerb(text, tokens, after, oldNumber, want, gender, reps, { lexicon, byId });
  let k = idx - 1;
  const premods = [];
  while (k >= 0 && agreePre(k)) { premods.unshift(k); k--; }

  const art = tokens[k];
  const artWord = isWord(art) ? wordOf(art) : '';
  const info = ARTICLES[artWord];
  let prep = ARTICULATED[artWord];
  // "dei/degli/delle" in subject or object position is the plural indefinite article
  // ("ho dei biscotti" ↔ "ho un biscotto"); after a noun it is di + article ("il libro dei bambini").
  if (prep === 'di' && info && !info.def) {
    const before = tokens[k - 1];
    if (!(isWord(before) && (nounMatch(before) || DI_WORDS.has(wordOf(before))))) prep = undefined;
  }
  const hasArticle = !!((info && (art.role === 'article' || art.role == null)) || prep);

  // Kinship + possessive: "mio fratello" ↔ "i miei fratelli".
  const poss = premods.length === 1 && POSSESSIVE.has(wordOf(tokens[premods[0]])) ? tokens[premods[0]] : null;
  const kin = poss && KINSHIP.has(normalizeWord(want === 'sg' ? noun : tok.text));
  const possRep = poss && repAt(poss.start);
  let articleDone = false;
  if (kin && want === 'pl' && !hasArticle) {
    const a = articleFor({ definite: true, gender, number: 'pl', next: possRep ? possRep.text : poss.text });
    const bare = isWord(art) && PREP_STEM[artWord] && /^ +$/.test(text.slice(art.end, poss.start));
    if (bare) reps.push({ start: art.start, end: art.end, text: preserveCase(art.text, articulate(artWord, a)) });
    else {
      reps.push({ start: poss.start, end: poss.start, text: preserveCase(poss.text, a) + ' ' });
      if (possRep && /^\p{Lu}/u.test(poss.text)) possRep.text = lowerFirst(possRep.text);
    }
    articleDone = true;
  } else if (kin && want === 'sg' && hasArticle && (info ? info.def : true) && after === idx + 1) {
    if (prep) reps.push({ start: art.start, end: poss.start, text: preserveCase(art.text, prep) + ' ' });
    else {
      reps.push({ start: art.start, end: poss.start, text: '' });
      if (possRep && /^\p{Lu}/u.test(art.text)) possRep.text = upperFirst(possRep.text);
    }
    articleDone = true;
  }
  if (!articleDone && hasArticle) {
    const next = textAt(k + 1);
    let a = articleFor({ definite: prep ? true : info.def, gender, number: want, next });
    if (prep) a = articulate(prep, a);
    reps.push({ start: art.start, end: tokens[k + 1].start, text: preserveCase(art.text, a) + (a.endsWith("'") ? '' : ' ') });
  }
  // A subject after its verb: "mi fa male la gamba" → "mi fanno male le gambe".
  if (!prep) agreePrecedingVerb(text, tokens, hasArticle ? k - 1 : k, oldNumber, want, gender, reps, { lexicon, byId });
  const res = applyReplacements(text, reps, tok.start);
  return res.text === text ? null : res;
}

const REFLEXIVE_CLITIC = { mi: [1, 'sg'], ti: [2, 'sg'], si: [3, null], ci: [1, 'pl'], vi: [2, 'pl'] };

/** Is the verb phrase starting at token `first` preceded by a reflexive clitic of its own person? */
function hasReflexiveClitic(tokens, first, { person, number }) {
  for (let k = first - 1; k >= 0 && isWord(tokens[k]); k--) {
    const w = normalizeWord(tokens[k].text);
    if (w === 'non') continue;
    const c = REFLEXIVE_CLITIC[w];
    return !!c && c[0] === person && (!c[1] || c[1] === number);
  }
  return false;
}

const AVERE_FORMS = /^(ho|hai|ha|abbiamo|avete|hanno|avevo|avevi|aveva|avevamo|avevate|avevano|avrò|avrai|avrà|avremo|avrete|avranno)\s/i;
// Direct-object clitics a participle with avere agrees with ("la vedo" → "l'ho vista").
const OBJECT_CLITIC = { lo: ['m', 'sg'], la: ['f', 'sg'], li: ['m', 'pl'] };

/**
 * Change the tense of a verb (indicative), replacing an auxiliary + participle when present:
 * "mangio" → "ho mangiato" → "mangerò"; a passive keeps its participle ("sono stato
 * visitato" → "sarò visitato"). Returns { text, start, reps } or null.
 */
export function rewriteTense(text, tokens, idx, entry, tense, { lexicon, byId } = {}) {
  const tok = tokens[idx];
  if (!isWord(tok) || !entry) return null;
  const m = (tok.matches || []).find(x => x.entryId === entry.id);
  if (!m) return null;
  const f = m.features || {};
  if (f.mood && f.mood !== 'ind' && f.mood !== 'part') return null;
  let first = idx;
  while (first > 0 && isWord(tokens[first - 1]) && tokens[first - 1].role === 'aux') first--;
  if (idx - first > 2) return null;
  const person = f.person || 1, number = f.number || 'sg';
  const gender = agreementGender(tokens, first, idx, entry, { person, number }, byId) || f.gender || null;
  // Gender of an elided object clitic l' that may need its full form (lo / la).
  const objGender = (idx > first ? f.gender || (/a$/i.test(tok.text) ? 'f' : 'm') : null);
  let form;
  if (idx - first === 2) {
    // Passive (essere + stato + participle): only essere changes tense.
    const em = verbMatch(tokens[first]);
    const ess = em && byId && byId.get(em.entryId);
    if (!ess || normalizeWord(ess.lemma) !== 'essere') return null;
    const aux = inflectSafe(lexicon, ess, { tense, mood: 'ind', person, number, gender: gender || 'm', negated: false });
    if (!aux) return null;
    form = `${aux} ${tok.text}`;
  } else {
    const features = { ...f, tense, mood: 'ind', person, number, negated: false };
    if (gender) features.gender = gender;
    // Reflexive verbs keep essere only with their clitic ("mi lavo" → "mi sono lavato",
    // but "lavo la macchina" → "ho lavato la macchina").
    if (entry.reflexive) features.reflexive = hasReflexiveClitic(tokens, first, features);
    form = inflectSafe(lexicon, entry, features, tok.text);
    if (!form) return null;
    const oc = isWord(tokens[first - 1]) && OBJECT_CLITIC[wordOf(tokens[first - 1])];
    if (oc && AVERE_FORMS.test(form)) {
      const pp = inflectSafe(lexicon, entry, { mood: 'part', tense: 'past', gender: oc[0], number: oc[1] }, tok.text);
      if (pp) form = form.replace(/\S+$/, pp);
    }
  }
  const start = tokens[first].start;
  const reps = [{ start, end: tok.end, text: preserveCase(text.slice(start, tok.end), form) }];
  fixClitic(text, tokens, first, form, reps, objGender || gender);
  const res = applyReplacements(text, reps, start);
  if (res.text === text) return null;
  // The main verb is the last word of the new form ("ho mangiato" → "mangiato").
  const lastWord = form.match(/[\p{L}']+$/u);
  return { text: res.text, start: res.start + (lastWord ? lastWord.index : 0), reps: res.reps };
}

function atSentenceStart(text, pos) {
  const before = text.slice(0, pos).trim();
  return !before || /[.!?…]$/.test(before);
}

/**
 * Add or remove "non" before a verb phrase (skipping clitics and auxiliaries).
 * Returns { text, start } (start = new offset of the verb) or null.
 */
export function rewriteNegation(text, tokens, idx, negate) {
  const tok = tokens[idx];
  if (!isWord(tok)) return null;
  let k = idx;
  while (k > 0 && isWord(tokens[k - 1]) && (tokens[k - 1].role === 'aux' || CLITICS.has(normalizeWord(tokens[k - 1].text)))) k--;
  const head = tokens[k], prev = tokens[k - 1];
  const hasNon = isWord(prev) && normalizeWord(prev.text) === 'non';
  if (negate) {
    if (hasNon) return null;
    const headText = text.slice(head.start, head.end);
    const allCaps = headText.length > 1 && headText === headText.toLocaleUpperCase('it') && /\p{L}/u.test(headText);
    if (allCaps) return applyReplacements(text, [{ start: head.start, end: head.start, text: 'NON ' }], tok.start);
    if (atSentenceStart(text, head.start) && /^\p{Lu}/u.test(headText)) {
      return applyReplacements(text, [
        { start: head.start, end: head.start, text: 'Non ' },
        { start: head.start, end: head.start + 1, text: headText.charAt(0).toLocaleLowerCase('it') },
      ], tok.start);
    }
    return applyReplacements(text, [{ start: head.start, end: head.start, text: 'non ' }], tok.start);
  }
  if (!hasNon) return null;
  const reps = [{ start: prev.start, end: head.start, text: '' }];
  if (/^\p{Lu}/u.test(prev.text) && !/^\p{Lu}/u.test(head.text)) {
    reps.push({ start: head.start, end: head.start + 1, text: text.charAt(head.start).toLocaleUpperCase('it') });
  }
  // Both replacements touch disjoint ranges; apply right-to-left.
  return applyReplacements(text, reps, tok.start);
}

/**
 * Insert a word at a caret position with sensible spacing.
 * Returns { text, caret }.
 */
export function insertWord(text, caret, word) {
  const pos = Math.max(0, Math.min(caret == null ? text.length : caret, text.length));
  const before = text.slice(0, pos), after = text.slice(pos);
  let w = word;
  if (atSentenceStart(text, pos) && !/[,;:]\s*$/.test(before)) w = w.charAt(0).toLocaleUpperCase('it') + w.slice(1);
  const needSpaceBefore = before && !/[\s'’(«]$/.test(before);
  const needSpaceAfter = after && !/^[\s.,!?;:…)»]/.test(after);
  const ins = (needSpaceBefore ? ' ' : '') + w + (needSpaceAfter ? ' ' : '');
  return { text: before + ins + after, caret: before.length + ins.length - (needSpaceAfter ? 1 : 0) };
}
