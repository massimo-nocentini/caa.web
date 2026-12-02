// Minimal lexicon used ONLY when js/grammar/it.js cannot be loaded, so the editor
// still works (exact-form matching, regular noun plurals, articles, "non").
// It implements the same API as the real lexicon (analyze/lookup/inflect/search).
import { normalizeWord } from './store.js';

const TOKEN_RE = /(\p{L}+['’])|(\p{L}[\p{L}\p{M}]*)|(\d+(?:[.,]\d+)?)|([^\s\p{L}\d])/gu;
const ARTICLES = new Set(['il', 'lo', 'la', "l'", 'i', 'gli', 'le', 'un', 'uno', 'una', "un'"]);
const AUX = new Set(['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno', 'sono', 'sei', 'è', 'siamo', 'siete']);
const PARTICIPLE = /(ato|ata|ati|ate|uto|uta|uti|ute|ito|ita|iti|ite)$/;

const fold = s => normalizeWord(s).normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Regular Italian noun plural (good enough for a fallback). */
export function regularPlural(word, gender = 'm') {
  if (/[àèéìòù]$/.test(word) || /[^aeiou]$/i.test(word)) return word;
  if (/(c|g)a$/.test(word)) return word.slice(0, -1) + 'he';
  if (/(c|g)o$/.test(word)) return word.slice(0, -1) + 'hi';
  if (/io$/.test(word)) return word.slice(0, -1);
  if (/a$/.test(word)) return word.slice(0, -1) + (gender === 'f' ? 'e' : 'i');
  return word.slice(0, -1) + 'i';
}

export function buildFallbackLexicon(entries = []) {
  const index = new Map();
  const add = (form, entry, features) => {
    const k = normalizeWord(form);
    if (!index.has(k)) index.set(k, []);
    const list = index.get(k);
    if (!list.some(m => m.entryId === entry.id)) list.push({ entryId: entry.id, lemma: entry.lemma, pos: entry.pos, features });
  };
  const base = { number: null, gender: null, person: null, tense: null, mood: null, negated: false };
  for (const e of entries) {
    const isNoun = e.pos === 'noun' || e.pos === 'person';
    for (const lemma of [e.lemma, ...(e.synonyms || [])]) {
      add(lemma, e, { ...base, number: isNoun ? 'sg' : null, gender: e.gender || null, mood: e.pos === 'verb' ? 'inf' : null });
      if (isNoun && !e.invariable && e.countable !== false) {
        const pl = lemma === e.lemma && e.plural ? e.plural : regularPlural(lemma, e.gender);
        if (pl !== lemma) add(pl, e, { ...base, number: 'pl', gender: e.gender || null });
      }
    }
    if (e.feminine) add(e.feminine, e, { ...base, number: 'sg', gender: 'f' });
  }
  const multi = [...index.keys()].filter(k => k.includes(' ')).sort((a, b) => b.length - a.length);

  function tokenize(text) {
    const out = [];
    for (const m of text.matchAll(TOKEN_RE)) {
      const kind = m[3] ? 'number' : m[4] ? 'punct' : 'word';
      out.push({ text: m[0], start: m.index, end: m.index + m[0].length, kind, matches: [], role: null });
    }
    return out;
  }

  function analyze(text) {
    const raw = tokenize(String(text || ''));
    const tokens = [];
    for (let i = 0; i < raw.length; i++) {
      const t = raw[i];
      if (t.kind === 'word') {
        const hit = multi.find(k => normalizeWord(text.slice(t.start, t.start + k.length)) === k &&
          !/\p{L}/u.test(text.charAt(t.start + k.length)));
        if (hit) {
          const end = t.start + hit.length;
          tokens.push({ ...t, text: text.slice(t.start, end), end, matches: index.get(hit).map(m => ({ ...m, features: { ...m.features } })) });
          while (i + 1 < raw.length && raw[i + 1].start < end) i++;
          continue;
        }
      }
      const w = normalizeWord(t.text);
      if (t.kind === 'word') {
        t.matches = (index.get(w) || []).map(m => ({ ...m, features: { ...m.features } }));
        if (ARTICLES.has(w)) t.role = 'article';
        else if (w === 'non') t.role = 'neg';
      }
      tokens.push(t);
    }
    // compound past + negation
    let neg = false;
    tokens.forEach((t, i) => {
      if (t.kind !== 'word') return;
      const w = normalizeWord(t.text), next = tokens[i + 1];
      if (t.role === 'neg') { neg = true; return; }
      if (AUX.has(w) && next && next.kind === 'word' && PARTICIPLE.test(normalizeWord(next.text))) {
        t.role = 'aux';
        for (const m of next.matches) m.features.tense = 'past';
        return;
      }
      if (neg && t.matches.some(m => m.pos === 'verb')) { t.matches.forEach(m => { m.features.negated = true; }); neg = false; }
    });
    return tokens;
  }

  return {
    fallback: true,
    analyze,
    lookup: word => (index.get(normalizeWord(word)) || []).map(m => ({ ...m, features: { ...m.features } })),
    inflect(entry, features = {}) {
      if ((entry.pos === 'noun' || entry.pos === 'person') && features.number === 'pl') {
        if (entry.invariable) return entry.lemma;
        if (features.gender === 'f' && entry.feminine) return entry.feminine_plural || regularPlural(entry.feminine, 'f');
        return entry.plural || regularPlural(entry.lemma, entry.gender);
      }
      if (features.gender === 'f' && entry.feminine) return entry.feminine;
      return entry.lemma;
    },
    search(query) {
      const q = fold(query);
      if (!q) return [];
      return entries.filter(e => [e.lemma, ...(e.synonyms || []), ...(e.tags || [])].some(s => fold(s).startsWith(q)));
    },
  };
}
