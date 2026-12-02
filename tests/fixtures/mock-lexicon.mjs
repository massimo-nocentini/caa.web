// Tiny deterministic lexicon + symbol set used by the UI/cells tests, so they
// do not depend on the real grammar (js/grammar/it.js) or on the drawings.
const sq = '<rect x="10" y="10" width="80" height="80"/>';
export const ENTRIES = [
  { id: 'palla', lemma: 'palla', pos: 'noun', gender: 'f', category: 'things', svg: '<circle cx="50" cy="50" r="40"/>' },
  { id: 'pallone', lemma: 'palla', pos: 'noun', gender: 'f', category: 'things', svg: '<circle cx="50" cy="50" r="30"/>' },
  { id: 'casa', lemma: 'casa', pos: 'noun', gender: 'f', category: 'things', svg: '<path d="M10 50L50 10L90 50V90H10Z"/>' },
  { id: 'zaino', lemma: 'zaino', pos: 'noun', gender: 'm', category: 'things', svg: sq },
  { id: 'amico', lemma: 'amico', pos: 'person', gender: 'm', plural: 'amici', category: 'people', svg: sq },
  { id: 'acqua', lemma: 'acqua', pos: 'noun', gender: 'f', countable: false, category: 'food', svg: sq },
  { id: 'mangiare', lemma: 'mangiare', pos: 'verb', category: 'verbs', svg: sq },
  { id: 'rosso', lemma: 'rosso', pos: 'adj', gender: 'm', category: 'things', svg: sq },
  { id: 'no', lemma: 'no', pos: 'neg', category: 'social', svg: sq },
];
export const BY_ID = new Map(ENTRIES.map(e => [e.id, e]));
export const REGISTRY = {
  ALL: ENTRIES,
  CATEGORIES: [
    { id: 'things', label: 'Cose', entries: ENTRIES.filter(e => e.category === 'things') },
    { id: 'verbs', label: 'Verbi', entries: ENTRIES.filter(e => e.category === 'verbs') },
  ],
  BY_ID,
};

const F = (o = {}) => ({ number: null, gender: null, person: null, tense: null, mood: null, negated: false, ...o });
const FORMS = {
  palla: [['palla', F({ number: 'sg', gender: 'f' })], ['pallone', F({ number: 'sg', gender: 'f' })]],
  palle: [['palla', F({ number: 'pl', gender: 'f' })]],
  casa: [['casa', F({ number: 'sg', gender: 'f' })]],
  case: [['casa', F({ number: 'pl', gender: 'f' })]],
  zaino: [['zaino', F({ number: 'sg', gender: 'm' })]],
  zaini: [['zaino', F({ number: 'pl', gender: 'm' })]],
  amico: [['amico', F({ number: 'sg', gender: 'm' })]],
  amici: [['amico', F({ number: 'pl', gender: 'm' })]],
  acqua: [['acqua', F({ number: 'sg', gender: 'f' })]],
  rossa: [['rosso', F({ number: 'sg', gender: 'f' })]],
  rosse: [['rosso', F({ number: 'pl', gender: 'f' })]],
  mangiare: [['mangiare', F({ mood: 'inf' })]],
  mangio: [['mangiare', F({ tense: 'pres', mood: 'ind', person: 1, number: 'sg' })]],
  mangiato: [['mangiare', F({ mood: 'part', number: 'sg', gender: 'm' })]],
  mangia: [['mangiare', F({ tense: 'pres', mood: 'ind', person: 3, number: 'sg' })]],
  mangiano: [['mangiare', F({ tense: 'pres', mood: 'ind', person: 3, number: 'pl' })]],
  'mangerò': [['mangiare', F({ tense: 'fut', mood: 'ind', person: 1, number: 'sg' })]],
  no: [['no', F()]],
};
const ARTICLES = new Set(['il', 'lo', 'la', "l'", 'i', 'gli', 'le', 'un', 'uno', 'una', "un'"]);
const AUX = new Set(['ho', 'ha', 'hanno', 'sono']);
const CLITICS = new Set(['la', 'lo', 'mi', 'ti']);

export function analyze(text) {
  const tokens = [];
  const re = /(\p{L}+')|(\p{L}+)|(\d+)|([^\s\p{L}\d])/gu;
  for (const m of text.matchAll(re)) {
    const kind = m[3] ? 'number' : m[4] ? 'punct' : 'word';
    const w = m[0].toLowerCase();
    const matches = kind === 'word' ? (FORMS[w] || []).map(([id, f]) => ({ entryId: id, lemma: BY_ID.get(id).lemma, pos: BY_ID.get(id).pos, features: { ...f } })) : [];
    tokens.push({ text: m[0], start: m.index, end: m.index + m[0].length, kind, matches, role: null });
  }
  let neg = false;
  tokens.forEach((t, i) => {
    if (t.kind !== 'word') return;
    const w = t.text.toLowerCase();
    const next = tokens[i + 1];
    if (w === 'non') { t.role = 'neg'; neg = true; return; }
    if (AUX.has(w) && next && next.matches.some(m => m.features.mood === 'part')) {
      t.role = 'aux';
      const person = w === 'ho' ? 1 : 3, number = w === 'hanno' ? 'pl' : 'sg';
      for (const m of next.matches) Object.assign(m.features, { tense: 'past', person, number });
      return;
    }
    const isVerb = t.matches.some(m => m.pos === 'verb');
    if (ARTICLES.has(w) && !(CLITICS.has(w) && next && next.matches.some(m => m.pos === 'verb'))) { t.role = 'article'; return; }
    if (neg && isVerb) { t.matches.forEach(m => { m.features.negated = true; }); neg = false; }
  });
  return tokens;
}

const PLURALS = { palla: 'palle', casa: 'case', zaino: 'zaini', amico: 'amici' };
export function inflect(entry, f = {}) {
  if (entry.pos === 'noun' || entry.pos === 'person') return f.number === 'pl' ? PLURALS[entry.id] || entry.lemma : entry.lemma;
  if (entry.pos === 'adj') return { 'sg|f': 'rossa', 'pl|f': 'rosse', 'sg|m': 'rosso', 'pl|m': 'rossi' }[`${f.number}|${f.gender}`] || entry.lemma;
  if (entry.id === 'mangiare') {
    if (f.person === 3) return { past: f.number === 'pl' ? 'hanno mangiato' : 'ha mangiato', pres: f.number === 'pl' ? 'mangiano' : 'mangia' }[f.tense] || 'mangiare';
    return { past: 'ho mangiato', pres: 'mangio', fut: 'mangerò' }[f.tense] || 'mangiare';
  }
  return entry.lemma;
}

export const lexicon = {
  analyze,
  inflect,
  lookup: w => analyze(w)[0]?.matches || [],
  search: q => ENTRIES.filter(e => e.lemma.startsWith(q.toLowerCase())),
};
