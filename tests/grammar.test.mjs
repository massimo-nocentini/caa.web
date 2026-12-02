// Tests for js/grammar/it.js (Italian morphology, tokenizer, lexicon).
// Run: node --test tests/
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { buildLexicon, tokenize, nounPlural, adjForms, conjugate, norm, fold } from '../js/grammar/it.js';

// ---------------------------------------------------------------- fixture
// Our own entries, independent of the real symbol files (drawn in parallel).
const S = '<path d="M10 10h80"/>';
const E = (id, lemma, pos, extra = {}) => ({ id, lemma, pos, category: 'test', svg: S, ...extra });

const FIXTURE = [
  // people / pronouns
  E('io', 'io', 'person', { gender: 'm', synonyms: ['me', 'mi'] }),
  E('tu', 'tu', 'person', { gender: 'm', synonyms: ['te', 'ti'] }),
  E('lui', 'lui', 'person', { gender: 'm', synonyms: ['gli', 'lo'] }),
  E('lei', 'lei', 'person', { gender: 'f', synonyms: ['le', 'la'] }),
  E('noi', 'noi', 'person', { gender: 'm', synonyms: ['ci'] }),
  E('mamma', 'mamma', 'person', { gender: 'f' }),
  E('papa', 'papà', 'person', { gender: 'm', invariable: true }),
  E('bambino', 'bambino', 'person', { gender: 'm', feminine: 'bambina' }),
  E('dottore', 'dottore', 'person', { gender: 'm', feminine: 'dottoressa', synonyms: ['medico'] }),
  E('infermiere', 'infermiere', 'person', { gender: 'm', feminine: 'infermiera' }),
  E('amico', 'amico', 'person', { gender: 'm', feminine: 'amica' }),
  // body
  E('braccio', 'braccio', 'noun', { gender: 'm', plural: 'braccia' }),
  E('mano', 'mano', 'noun', { gender: 'f' }),
  E('testa', 'testa', 'noun', { gender: 'f' }),
  E('pancia', 'pancia', 'noun', { gender: 'f' }),
  E('occhio', 'occhio', 'noun', { gender: 'm' }),
  E('ginocchio', 'ginocchio', 'noun', { gender: 'm' }),
  // hospital & things
  E('ospedale', 'ospedale', 'noun', { gender: 'm', tags: ['ospedale'] }),
  E('iniezione', 'iniezione', 'noun', { gender: 'f', synonyms: ['puntura'], tags: ['ospedale', 'ago'] }),
  E('sedia_a_rotelle', 'sedia a rotelle', 'noun', { gender: 'f', plural: 'sedie a rotelle', tags: ['ospedale'] }),
  E('flebo', 'flebo', 'noun', { gender: 'f', invariable: true, tags: ['ospedale'] }),
  E('citta', 'città', 'noun', { gender: 'f', invariable: true }),
  E('mal_di_testa', 'mal di testa', 'noun', { gender: 'm', countable: false }),
  E('dolore', 'dolore', 'noun', { gender: 'm', synonyms: ['male'] }),
  E('letto', 'letto', 'noun', { gender: 'm' }),
  E('gioco', 'gioco', 'noun', { gender: 'm', tags: ['giocattolo'] }),
  E('medicina', 'medicina', 'noun', { gender: 'f', tags: ['farmaco'] }),
  E('farmacia', 'farmacia', 'noun', { gender: 'f' }),
  E('valigia', 'valigia', 'noun', { gender: 'f' }),
  E('arancia', 'arancia', 'noun', { gender: 'f' }),
  // food
  E('acqua', 'acqua', 'noun', { gender: 'f', countable: false }),
  E('uovo', 'uovo', 'noun', { gender: 'm', plural: 'uova' }),
  E('pesca', 'pesca', 'noun', { gender: 'f' }),
  E('mela', 'mela', 'noun', { gender: 'f' }),
  // adjectives / adverbs
  E('stanco', 'stanco', 'adj', { gender: 'm' }),
  E('felice', 'felice', 'adj', { gender: 'm' }),
  E('simpatico', 'simpatico', 'adj', { gender: 'm' }),
  E('malato', 'malato', 'adj', { gender: 'm' }),
  E('blu', 'blu', 'adj', { gender: 'm', invariable: true }),
  E('mio', 'mio', 'adj', { gender: 'm' }),
  E('male_avv', 'male', 'adv'),
  E('bene', 'bene', 'adv'),
  // verbs
  E('mangiare', 'mangiare', 'verb'),
  E('giocare', 'giocare', 'verb'),
  E('andare', 'andare', 'verb', { aux: 'essere' }),
  E('cadere', 'cadere', 'verb', { aux: 'essere' }),
  E('fare', 'fare', 'verb'),
  E('fare_male', 'fare male', 'verb'),
  E('volere', 'volere', 'verb'),
  E('potere', 'potere', 'verb'),
  E('dovere', 'dovere', 'verb'),
  E('bere', 'bere', 'verb'),
  E('dormire', 'dormire', 'verb'),
  E('tossire', 'tossire', 'verb', { isc: true }),
  E('capire', 'capire', 'verb', { isc: true }),
  E('lavare', 'lavare', 'verb', { reflexive: true, synonyms: ['lavarsi'] }),
  E('aiutare', 'aiutare', 'verb'),
  E('dare', 'dare', 'verb'),
  E('dire', 'dire', 'verb'),
  E('portare', 'portare', 'verb'),
  E('piacere', 'piacere', 'verb', { aux: 'essere' }),
  E('essere', 'essere', 'verb', { aux: 'essere' }),
  E('avere', 'avere', 'verb'),
  E('stare', 'stare', 'verb', { aux: 'essere' }),
  E('pescare', 'pescare', 'verb'),
  E('operare', 'operare', 'verb'),
  E('prendere', 'prendere', 'verb'),
  E('venire', 'venire', 'verb', { aux: 'essere' }),
  E('studiare', 'studiare', 'verb'),
  E('uscire', 'uscire', 'verb'),
  E('sentire', 'sentire', 'verb'),
  // function words
  E('per_favore', 'per favore', 'interj', { tags: ['cortesia'] }),
  E('grazie', 'grazie', 'interj'),
  E('si', 'sì', 'interj'),
  E('non', 'non', 'neg'),
  E('di', 'di', 'prep'),
  E('a', 'a', 'prep'),
  E('in', 'in', 'prep'),
  E('con', 'con', 'prep'),
  E('da', 'da', 'prep'),
  E('il', 'il', 'art'),
  E('un', 'un', 'art'),
  E('perche', 'perché', 'question'),
  E('dove', 'dove', 'question'),
  E('due', 'due', 'number'),
  E('ci_essere', "c'è", 'verb', { tags: ['esserci'] }),
  E('sei', 'sei', 'number'),
  E('uno', 'uno', 'number'),
  E('cosa', 'cosa', 'question', { synonyms: ['che cosa'] }),
  E('va_bene', 'va bene', 'interj', { synonyms: ['ok'] }),
  E('soffriggere', 'soffriggere', 'verb', { pp: 'soffritto' }),
  E('togliere', 'togliere', 'verb', { pp: 'tolto', synonyms: ['levare'] }),
];

// real symbol files use pos 'pronoun' for io/tu/noi with clitic synonyms
const PRON = [
  E('io', 'io', 'pronoun', { synonyms: ['me', 'mi'] }),
  E('noi', 'noi', 'pronoun', { synonyms: ['ci'] }),
  E('lavare', 'lavare', 'verb', { reflexive: true, synonyms: ['lavarsi'] }),
  E('il', 'il', 'art', { synonyms: ['lo', 'la', 'i', 'gli', 'le', "l'"] }),
  E('mano', 'mano', 'noun', { gender: 'f' }),
];

const L = buildLexicon(FIXTURE);

// ---------------------------------------------------------------- helpers

/** Tokens of a sentence (word/number/punct). */
const toks = s => L.analyze(s);
/** The token whose text is `word` (first occurrence, case-sensitive slice). */
function tok(s, word) {
  const t = toks(s).find(x => x.text === word);
  assert.ok(t, `token "${word}" not found in "${s}": ${toks(s).map(x => x.text).join('|')}`);
  return t;
}
/** Best match of `word` in sentence `s`. */
function top(s, word = s) {
  const t = tok(s, word);
  assert.ok(t.matches.length, `no match for "${word}" in "${s}"`);
  return t.matches[0];
}
/** Assert a subset of features on a match. */
function feat(m, expected, msg) {
  for (const [k, v] of Object.entries(expected)) assert.equal(m.features[k], v, `${msg || m.entryId}: ${k}`);
}
const ids = s => toks(s).map(t => t.matches[0]?.entryId ?? null);

// ---------------------------------------------------------------- tokenizer

describe('tokenizer', () => {
  test('words, numbers, punctuation with exact offsets', () => {
    const s = 'Ciao, ho 3 anni!';
    const t = tokenize(s);
    assert.deepEqual(t.map(x => x.text), ['Ciao', ',', 'ho', '3', 'anni', '!']);
    assert.deepEqual(t.map(x => x.kind), ['word', 'punct', 'word', 'number', 'word', 'punct']);
    for (const x of t) assert.equal(s.slice(x.start, x.end), x.text);
  });

  test('elision splits: l\'acqua, dell\'ospedale, c\'è, un\'infermiera', () => {
    assert.deepEqual(tokenize("l'acqua").map(x => x.text), ["l'", 'acqua']);
    assert.deepEqual(tokenize("dell'ospedale").map(x => x.text), ["dell'", 'ospedale']);
    assert.deepEqual(tokenize("c'è").map(x => x.text), ["c'", 'è']);
    assert.deepEqual(tokenize("un'infermiera").map(x => x.text), ["un'", 'infermiera']);
  });

  test('typographic apostrophe and accents', () => {
    const t = tokenize('C’è perché città');
    assert.deepEqual(t.map(x => x.text), ['C’', 'è', 'perché', 'città']);
    assert.equal(t[0].norm, "c'");
  });

  test('trailing apostrophe stays on the word (po\', e\')', () => {
    assert.deepEqual(tokenize("un po' d'acqua").map(x => x.text), ['un', "po'", "d'", 'acqua']);
    assert.deepEqual(tokenize("E' qui").map(x => x.text), ["E'", 'qui']);
  });

  test('empty and whitespace input', () => {
    assert.deepEqual(L.analyze(''), []);
    assert.deepEqual(L.analyze('   \n '), []);
    assert.deepEqual(L.analyze(null), []);
  });

  test('analyze offsets always slice back to the token text', () => {
    const s = "  Ieri mi sono fatto   male alla pancia, e l'infermiera mi ha dato la sedia a rotelle!  ";
    const t = toks(s);
    for (const x of t) assert.equal(s.slice(x.start, x.end), x.text);
    assert.ok(t.some(x => x.text === 'sedia a rotelle'));
    assert.ok(t.some(x => x.text === 'fatto   male'), 'multiword across several spaces');
  });

  test('norm and fold', () => {
    assert.equal(norm('Perché’'), "perché'");
    assert.equal(fold('Città Perché'), 'citta perche');
  });
});

// ---------------------------------------------------------------- nouns

describe('nouns', () => {
  test('regular plurals', () => {
    assert.equal(nounPlural('bambino').pl, 'bambini');
    assert.equal(nounPlural('mamma', 'f').pl, 'mamme');
    assert.equal(nounPlural('dottore').pl, 'dottori');
    assert.equal(nounPlural('notte', 'f').pl, 'notti');
  });

  test('spelling rules -co -go -ca -ga -io -cia -gia', () => {
    assert.equal(nounPlural('medico').pl, 'medici');
    assert.equal(nounPlural('gioco').pl, 'giochi');
    assert.equal(nounPlural('lago').pl, 'laghi');
    assert.equal(nounPlural('amico').pl, 'amici');
    assert.equal(nounPlural('amica', 'f').pl, 'amiche');
    assert.equal(nounPlural('occhio').pl, 'occhi');
    assert.equal(nounPlural('zio').pl, 'zii');
    assert.equal(nounPlural('camicia', 'f').pl, 'camicie');
    assert.equal(nounPlural('arancia', 'f').pl, 'arance');
    assert.equal(nounPlural('valigia', 'f').pl, 'valigie');
    assert.equal(nounPlural('pioggia', 'f').pl, 'piogge');
    assert.equal(nounPlural('farmacia', 'f').pl, 'farmacie');
    assert.equal(nounPlural('psicologo', 'm', 'person').pl, 'psicologi');
    assert.equal(nounPlural('collega', 'm').pl, 'colleghi');
  });

  test('irregular and invariable plurals', () => {
    assert.deepEqual(nounPlural('uovo'), { pl: 'uova', g: 'f' });
    assert.deepEqual(nounPlural('braccio'), { pl: 'braccia', g: 'f' });
    assert.deepEqual(nounPlural('mano', 'f'), { pl: 'mani', g: 'f' });
    assert.equal(nounPlural('uomo').pl, 'uomini');
    assert.equal(nounPlural('città', 'f').pl, 'città');
    assert.equal(nounPlural('tablet').pl, 'tablet');
    assert.equal(nounPlural('radio', 'f').pl, 'radio');
    assert.equal(nounPlural('crisi', 'f').pl, 'crisi');
    assert.equal(nounPlural('sedia a rotelle', 'f').pl, 'sedie a rotelle');
  });

  test('lookup: bambino / bambini / bambina / bambine', () => {
    feat(L.lookup('bambino')[0], { number: 'sg', gender: 'm' });
    feat(L.lookup('bambini')[0], { number: 'pl', gender: 'm' });
    feat(L.lookup('bambina')[0], { number: 'sg', gender: 'f' });
    feat(L.lookup('bambine')[0], { number: 'pl', gender: 'f' });
    assert.equal(L.lookup('Bambine')[0].entryId, 'bambino');
  });

  test('braccio/braccia (feminine plural), uovo/uova', () => {
    const b = L.lookup('braccia')[0];
    assert.equal(b.entryId, 'braccio');
    feat(b, { number: 'pl', gender: 'f' });
    feat(L.lookup('braccio')[0], { number: 'sg', gender: 'm' });
    feat(L.lookup('uova')[0], { number: 'pl', gender: 'f' });
  });

  test('mano/mani, medico/medici (synonym), amica/amiche', () => {
    feat(L.lookup('mani')[0], { number: 'pl', gender: 'f' });
    assert.equal(L.lookup('medici')[0].entryId, 'dottore');
    feat(L.lookup('medici')[0], { number: 'pl' });
    assert.equal(L.lookup('amiche')[0].entryId, 'amico');
    feat(L.lookup('amiche')[0], { number: 'pl', gender: 'f' });
  });

  test('dottore/dottoressa/dottoresse share one symbol', () => {
    assert.equal(L.lookup('dottoressa')[0].entryId, 'dottore');
    feat(L.lookup('dottoressa')[0], { gender: 'f', number: 'sg' });
    feat(L.lookup('dottoresse')[0], { gender: 'f', number: 'pl' });
    feat(L.lookup('dottori')[0], { gender: 'm', number: 'pl' });
  });

  test('invariable città: singular by default, plural after a plural determiner', () => {
    feat(top('la città', 'città'), { number: 'sg' });
    feat(top('le città', 'città'), { number: 'pl' });
    feat(top('due flebo', 'flebo'), { number: 'pl' });
  });

  test('multiword noun sedia a rotelle → sedie a rotelle', () => {
    const t = tok('la sedia a rotelle', 'sedia a rotelle');
    assert.equal(t.matches[0].entryId, 'sedia_a_rotelle');
    feat(top('le sedie a rotelle', 'sedie a rotelle'), { number: 'pl', gender: 'f' });
  });

  test('mass nouns have no plural form', () => {
    assert.deepEqual(L.lookup('acque'), []);
    feat(L.lookup('acqua')[0], { number: 'sg' });
  });
});

// ---------------------------------------------------------------- adjectives

describe('adjectives', () => {
  test('adjForms', () => {
    assert.deepEqual(adjForms('stanco'), { ms: 'stanco', fs: 'stanca', mp: 'stanchi', fp: 'stanche' });
    assert.deepEqual(adjForms('felice'), { ms: 'felice', fs: 'felice', mp: 'felici', fp: 'felici' });
    assert.deepEqual(adjForms('simpatico'), { ms: 'simpatico', fs: 'simpatica', mp: 'simpatici', fp: 'simpatiche' });
    assert.deepEqual(adjForms('mio'), { ms: 'mio', fs: 'mia', mp: 'miei', fp: 'mie' });
    assert.equal(adjForms('vecchio').mp, 'vecchi');
  });

  test('stanco stanchi stanca stanche', () => {
    feat(L.lookup('stanco')[0], { gender: 'm', number: 'sg' });
    feat(L.lookup('stanchi')[0], { gender: 'm', number: 'pl' });
    feat(L.lookup('stanca')[0], { gender: 'f', number: 'sg' });
    feat(L.lookup('stanche')[0], { gender: 'f', number: 'pl' });
  });

  test('felice/felici: gender-neutral', () => {
    feat(L.lookup('felice')[0], { gender: null, number: 'sg' });
    feat(L.lookup('felici')[0], { gender: null, number: 'pl' });
  });

  test('invariable adjective blu', () => {
    assert.equal(L.lookup('blu')[0].entryId, 'blu');
    assert.equal(L.inflect('blu', { number: 'pl', gender: 'f' }), 'blu');
  });
});

// ---------------------------------------------------------------- verbs

describe('verbs: simple tenses', () => {
  test('conjugate: regular -are with spelling rules', () => {
    const g = conjugate('giocare');
    assert.deepEqual(g.pres, ['gioco', 'giochi', 'gioca', 'giochiamo', 'giocate', 'giocano']);
    assert.equal(g.fut[1], 'giocherai');
    const m = conjugate('mangiare');
    assert.deepEqual(m.pres, ['mangio', 'mangi', 'mangia', 'mangiamo', 'mangiate', 'mangiano']);
    assert.equal(m.fut[0], 'mangerò');
    assert.equal(m.cond[0], 'mangerei');
    assert.equal(m.ger, 'mangiando');
    assert.deepEqual(m.pp, ['mangiato', 'mangiata', 'mangiati', 'mangiate']);
    assert.equal(conjugate('studiare').pres[1], 'studi');
    assert.equal(conjugate('pagare').pres[1], 'paghi');
    assert.equal(conjugate('inviare').pres[1], 'invii');
  });

  test('conjugate: -ere, -ire, -isc-', () => {
    assert.deepEqual(conjugate('prendere').pres, ['prendo', 'prendi', 'prende', 'prendiamo', 'prendete', 'prendono']);
    assert.deepEqual(conjugate('dormire').impf.slice(0, 3), ['dormivo', 'dormivi', 'dormiva']);
    assert.deepEqual(conjugate('capire').pres, ['capisco', 'capisci', 'capisce', 'capiamo', 'capite', 'capiscono']);
    assert.equal(conjugate('tossire').pres[2], 'tossisce');
    assert.equal(conjugate('finire').cong[0], 'finisca');
  });

  test('conjugate: irregulars', () => {
    assert.deepEqual(conjugate('essere').pres, ['sono', 'sei', 'è', 'siamo', 'siete', 'sono']);
    assert.deepEqual(conjugate('avere').pres, ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno']);
    assert.deepEqual(conjugate('fare').pres, ['faccio', 'fai', 'fa', 'facciamo', 'fate', 'fanno']);
    assert.equal(conjugate('fare').impf[0], 'facevo');
    assert.equal(conjugate('fare').pr[2], 'fece');
    assert.equal(conjugate('andare').fut[0], 'andrò');
    assert.equal(conjugate('andare').cong[2], 'vada');
    assert.equal(conjugate('venire').pres[1], 'vieni');
    assert.equal(conjugate('venire').fut[0], 'verrò');
    assert.equal(conjugate('volere').cong[0], 'voglia');
    assert.equal(conjugate('bere').pp[0], 'bevuto');
    assert.equal(conjugate('bere').fut[0], 'berrò');
    assert.equal(conjugate('dire').pp[0], 'detto');
    assert.equal(conjugate('prendere').pp[0], 'preso');
    assert.equal(conjugate('prendere').pr[2], 'prese');
    assert.equal(conjugate('rompere').pp[0], 'rotto');
    assert.equal(conjugate('morire').pres[0], 'muoio');
    assert.equal(conjugate('sedere').pres[0], 'siedo');
    assert.equal(conjugate('uscire').pres[0], 'esco');
    assert.equal(conjugate('salire').pres[0], 'salgo');
    assert.equal(conjugate('spegnere').pp[0], 'spento');
    assert.equal(conjugate('accendere').pp[0], 'acceso');
    assert.equal(conjugate('cuocere').pp[0], 'cotto');
    assert.equal(conjugate('piacere').pres[5], 'piacciono');
    assert.equal(conjugate('essere').pr[2], 'fu');
    assert.equal(conjugate('essere').pr[5], 'furono');
    assert.equal(conjugate('stare').pr[2], 'stette');
    assert.equal(conjugate('scrivere').pr[2], 'scrisse');
  });

  test('conjugate: derived and pattern verbs', () => {
    assert.equal(conjugate('togliere').pres[0], 'tolgo');
    assert.equal(conjugate('togliere').pp[0], 'tolto');
    assert.equal(conjugate('scegliere').pres[5], 'scelgono');
    assert.equal(conjugate('tradurre').pres[0], 'traduco');
    assert.equal(conjugate('tradurre').pp[0], 'tradotto');
    assert.equal(conjugate('svenire').pres[0], 'svengo');
    assert.equal(conjugate('svenire').aux, 'essere');
    assert.equal(conjugate('ottenere').pres[2], 'ottiene');
    assert.equal(conjugate('riuscire').pres[0], 'riesco');
    assert.equal(conjugate('prescrivere').pp[0], 'prescritto');
    assert.equal(conjugate('rifare').pres[2], 'rifà');
    assert.equal(conjugate('comporre').pres[0], 'compongo');
  });

  test('present: mangio, mangiamo, faccio, vuoi, posso, devo, bevo, tossisce, capisco', () => {
    feat(L.lookup('mangio')[0], { tense: 'pres', mood: 'ind', person: 1, number: 'sg' });
    feat(L.lookup('mangiamo')[0], { tense: 'pres', person: 1, number: 'pl' });
    feat(L.lookup('faccio')[0], { tense: 'pres', person: 1 });
    assert.equal(L.lookup('faccio')[0].entryId, 'fare');
    feat(L.lookup('vuoi')[0], { tense: 'pres', person: 2, number: 'sg' });
    assert.equal(L.lookup('vuoi')[0].entryId, 'volere');
    assert.equal(L.lookup('posso')[0].entryId, 'potere');
    assert.equal(L.lookup('devo')[0].entryId, 'dovere');
    assert.equal(L.lookup('bevo')[0].entryId, 'bere');
    feat(L.lookup('tossisce')[0], { person: 3, tense: 'pres' });
    assert.equal(L.lookup('capisco')[0].entryId, 'capire');
  });

  test('future: mangerò, giocherai', () => {
    feat(L.lookup('mangerò')[0], { tense: 'fut', person: 1, number: 'sg' });
    feat(L.lookup('giocherai')[0], { tense: 'fut', person: 2, number: 'sg' });
    assert.equal(L.lookup('giocherai')[0].entryId, 'giocare');
  });

  test('imperfetto and passato remoto are past', () => {
    feat(L.lookup('dormivo')[0], { tense: 'past', person: 1, mood: 'ind' });
    feat(L.lookup('mangiò')[0], { tense: 'past', person: 3 });
    feat(L.lookup('fecero')[0], { tense: 'past', person: 3, number: 'pl' });
  });

  test('participle, gerund, infinitive, conditional, congiuntivo', () => {
    feat(L.lookup('bevuto')[0], { mood: 'part', tense: 'past', gender: 'm', number: 'sg' });
    assert.equal(L.lookup('bevuto')[0].entryId, 'bere');
    feat(L.lookup('mangiando')[0], { mood: 'ger' });
    feat(L.lookup('mangiare')[0], { mood: 'inf' });
    feat(L.lookup('vorrei')[0], { mood: 'ind', tense: null, person: 1 });
    feat(top('voglio che venga', 'venga'), { mood: null, tense: 'pres' });
  });

  test('imperative and enclitics: aiutami, dammi, dimmi, fammi, portami, lavarsi', () => {
    feat(L.lookup('aiutami')[0], { mood: 'imp', person: 2, number: 'sg' });
    assert.equal(L.lookup('aiutami')[0].entryId, 'aiutare');
    assert.equal(L.lookup('dammi')[0].entryId, 'dare');
    feat(L.lookup('dammi')[0], { mood: 'imp' });
    assert.equal(L.lookup('dimmi')[0].entryId, 'dire');
    assert.equal(L.lookup('fammi')[0].entryId, 'fare');
    assert.equal(L.lookup('portami')[0].entryId, 'portare');
    feat(L.lookup('lavarsi')[0], { mood: 'inf' });
    assert.equal(L.lookup('lavarmi')[0].entryId, 'lavare');
    feat(L.lookup('lavandomi')[0], { mood: 'ger' });
    feat(L.lookup('aiutatemi')[0], { mood: 'imp', number: 'pl' });
    assert.ok(L.lookup('lavati').some(m => m.features.mood === 'imp'), 'lavati = lava + ti');
    feat(top('Lavati le mani!', 'Lavati'), { mood: 'imp', person: 2 });
  });

  test('reflexive: mi lavo → lavare 1sg', () => {
    const t = toks('mi lavo');
    assert.equal(t[0].matches[0].entryId, 'io', 'clitic mi → synonym of io');
    assert.equal(t[0].role, null);
    assert.equal(t[1].matches[0].entryId, 'lavare');
    feat(t[1].matches[0], { person: 1, number: 'sg', tense: 'pres' });
  });
});

// ---------------------------------------------------------------- compound tenses

describe('compound tenses', () => {
  test('ho mangiato', () => {
    const t = toks('ho mangiato');
    assert.equal(t[0].role, 'aux');
    assert.equal(t[1].matches[0].entryId, 'mangiare');
    feat(t[1].matches[0], { tense: 'past', mood: 'ind', person: 1, number: 'sg' });
  });

  test('sono andata (essere, feminine agreement)', () => {
    const t = toks('sono andata');
    assert.equal(t[0].role, 'aux');
    feat(t[1].matches[0], { tense: 'past', person: 1, number: 'sg', gender: 'f' });
  });

  test('siamo caduti, sono andati → 3pl, è caduto', () => {
    feat(top('siamo caduti', 'caduti'), { tense: 'past', person: 1, number: 'pl', gender: 'm' });
    feat(top('sono andati', 'andati'), { person: 3, number: 'pl' });
    feat(top('è caduto', 'caduto'), { person: 3, number: 'sg', tense: 'past' });
  });

  test('sono stati, sono stato operato (passive)', () => {
    const s = toks('sono stati');
    assert.equal(s[0].role, 'aux');
    assert.equal(s[1].matches[0].entryId, 'essere');
    feat(s[1].matches[0], { tense: 'past', number: 'pl' });
    const p = toks('sono stato operato');
    assert.deepEqual(p.map(x => x.role), ['aux', 'aux', null]);
    assert.equal(p[2].matches[0].entryId, 'operare');
    feat(p[2].matches[0], { tense: 'past', person: 1, number: 'sg' });
  });

  test('mi sono fatto male (multiword fare male)', () => {
    const t = toks('mi sono fatto male');
    assert.equal(t[1].role, 'aux');
    assert.equal(t[2].text, 'fatto male');
    assert.equal(t[2].matches[0].entryId, 'fare_male');
    feat(t[2].matches[0], { tense: 'past', person: 1 });
  });

  test('ho fatto la puntura', () => {
    const t = toks('ho fatto la puntura');
    assert.deepEqual(t.map(x => x.role), ['aux', null, 'article', null]);
    assert.equal(t[1].matches[0].entryId, 'fare');
    feat(t[1].matches[0], { tense: 'past', person: 1 });
    assert.equal(t[3].matches[0].entryId, 'iniezione');
  });

  test('subject pronoun drives the auxiliary person: tu hai mangiato, lei è caduta', () => {
    feat(top('tu hai mangiato', 'mangiato'), { person: 2 });
    feat(top('lei è caduta', 'caduta'), { person: 3, gender: 'f' });
  });

  test('future perfect and adverb between: avrò mangiato, ho già mangiato', () => {
    feat(top('avrò mangiato', 'mangiato'), { tense: 'fut', person: 1 });
    const t = toks('ho già mangiato');
    assert.equal(t[0].role, 'aux');
    feat(t[2].matches[0], { tense: 'past' });
  });

  test('progressive: sto mangiando', () => {
    const t = toks('sto mangiando');
    assert.equal(t[0].role, 'aux');
    feat(t[1].matches[0], { tense: 'pres', person: 1, mood: 'ind' });
  });

  test('avere / essere alone stay normal verbs: ho fame, sono stanca', () => {
    const a = toks('ho fame');
    assert.equal(a[0].role, null);
    assert.equal(a[0].matches[0].entryId, 'avere');
    const e = toks('sono stanca');
    assert.equal(e[0].role, null);
    feat(e[0].matches[0], { person: 1, number: 'sg' });
    feat(e[1].matches[0], { gender: 'f', number: 'sg' });
  });
});

// ---------------------------------------------------------------- articles, prepositions, elision

describe('articles, prepositions, elision', () => {
  test('articles get role article and map to the article entry', () => {
    const t = toks('il bambino e la mamma');
    assert.equal(t[0].role, 'article');
    assert.equal(t[0].matches[0].entryId, 'il');
    assert.equal(t[3].role, 'article');
    feat(t[3].matches[0], { gender: 'f', number: 'sg' });
    assert.equal(toks('i bambini')[0].role, 'article');
    assert.equal(toks('un bambino')[0].matches[0].entryId, 'un');
  });

  test("l'acqua, un'infermiera", () => {
    const a = toks("l'acqua");
    assert.equal(a[0].role, 'article');
    assert.equal(a[1].matches[0].entryId, 'acqua');
    const b = toks("un'infermiera");
    assert.equal(b[0].role, 'article');
    assert.equal(b[1].matches[0].entryId, 'infermiere');
    feat(b[1].matches[0], { gender: 'f' });
  });

  test("articulated prepositions: dell'ospedale, alla, nei, col", () => {
    const t = toks("dell'ospedale");
    assert.equal(t[0].matches[0].entryId, 'di');
    assert.equal(t[1].matches[0].entryId, 'ospedale');
    assert.equal(top('alla mamma', 'alla').entryId, 'a');
    feat(top('alla mamma', 'alla'), { gender: 'f', number: 'sg' });
    assert.equal(top('nei letti', 'nei').entryId, 'in');
    assert.equal(top('col papà', 'col').entryId, 'con');
  });

  test("c'è: multiword entry, 3rd person present", () => {
    const t = toks("c'è la mamma");
    assert.equal(t[0].text, "c'è");
    assert.equal(t[0].matches[0].entryId, 'ci_essere');
    feat(t[0].matches[0], { person: 3, tense: 'pres' });
  });

  test('clitic la/lo/gli before a verb is not an article', () => {
    const t = toks('la mangio');
    assert.equal(t[0].role, null);
    assert.equal(t[0].matches[0].entryId, 'lei');
    assert.equal(toks('gli do la mano')[0].role, null);
    assert.equal(toks('gli do la mano')[2].role, 'article');
    assert.equal(toks("l'ho mangiata")[0].role, null);
    assert.equal(toks('le mani')[0].role, 'article');
  });

  test('clitics with no matching entry have no matches', () => {
    const t = toks('si lava');
    assert.deepEqual(t[0].matches, []);
    assert.equal(t[1].matches[0].entryId, 'lavare');
  });
});

// ---------------------------------------------------------------- negation

describe('negation', () => {
  test('non voglio', () => {
    const t = toks('non voglio');
    assert.equal(t[0].role, 'neg');
    assert.equal(t[0].matches[0].entryId, 'non');
    assert.equal(t[1].matches[0].features.negated, true);
  });

  test('non mi piace: skips the clitic', () => {
    const t = toks('non mi piace');
    assert.equal(t[1].matches[0].features.negated, false);
    assert.equal(t[2].matches[0].entryId, 'piacere');
    assert.equal(t[2].matches[0].features.negated, true);
  });

  test('non ho dormito: skips the auxiliary', () => {
    const t = toks('non ho dormito');
    assert.equal(t[1].role, 'aux');
    feat(t[2].matches[0], { negated: true, tense: 'past' });
  });

  test('only the next verb is negated: non voglio mangiare', () => {
    const t = toks('non voglio mangiare');
    assert.equal(t[1].matches[0].features.negated, true);
    assert.equal(t[2].matches[0].features.negated, false);
  });

  test('negative imperative: Non mangiare!', () => {
    const m = top('Non mangiare!', 'mangiare');
    feat(m, { mood: 'imp', person: 2, number: 'sg', negated: true });
    assert.equal(L.inflect('mangiare', m.features), 'mangiare');
  });

  test("non c'è", () => {
    assert.equal(top("non c'è", "c'è").features.negated, true);
  });
});

// ---------------------------------------------------------------- multiword & ambiguity

describe('multiword and ambiguity', () => {
  test('per favore is one token', () => {
    const t = toks('Acqua, per favore!');
    assert.equal(t[2].text, 'per favore');
    assert.equal(t[2].matches[0].entryId, 'per_favore');
    assert.equal(toks('Per Favore')[0].matches[0].entryId, 'per_favore');
  });

  test('fa male (inflected multiword verb)', () => {
    const t = toks('mi fa male la pancia');
    assert.equal(t[1].text, 'fa male');
    assert.equal(t[1].matches[0].entryId, 'fare_male');
    feat(t[1].matches[0], { person: 3, tense: 'pres' });
  });

  test("'male' after ho → pain (noun); after sto / mi sento → adverb", () => {
    assert.equal(top('ho male', 'male').entryId, 'dolore');
    assert.equal(top('sto male', 'male').entryId, 'male_avv');
    assert.equal(top('mi sento male', 'male').entryId, 'male_avv');
    const all = tok('ho male', 'male').matches.map(m => m.entryId);
    assert.ok(all.includes('male_avv'), 'other readings are kept');
  });

  test('pesca: noun after an article, verb after a subject pronoun', () => {
    assert.equal(top('la pesca', 'pesca').entryId, 'pesca');
    assert.equal(top('lui pesca', 'pesca').entryId, 'pescare');
  });

  test('gioco: noun after article, verb after io', () => {
    assert.equal(top('il gioco', 'gioco').entryId, 'gioco');
    assert.equal(top('io gioco', 'gioco').entryId, 'giocare');
  });

  test('sono: 1sg by default, 3pl with a plural subject or predicate', () => {
    feat(top('sono stanca', 'sono'), { person: 1 });
    feat(top('i bambini sono stanchi', 'sono'), { person: 3, number: 'pl' });
    feat(top('loro sono felici', 'sono'), { person: 3, number: 'pl' });
    feat(top('io sono felice', 'sono'), { person: 1 });
  });

  test('dai: preposition before a noun, verb before an article', () => {
    assert.equal(top('dai bambini', 'dai').entryId, 'da');
    assert.equal(top('dai la mela', 'dai').entryId, 'dare');
  });

  test('accent tolerance: perche, perche\', puo, e\'', () => {
    assert.equal(L.lookup('perche')[0].entryId, 'perche');
    assert.equal(L.lookup("perche'")[0].entryId, 'perche');
    assert.equal(L.lookup('puo')[0].entryId, 'potere');
    assert.equal(L.lookup("e'")[0].entryId, 'essere');
    assert.equal(top("E' caduta", 'caduta').features.tense, 'past');
  });

  test('si without a verb is sì', () => {
    assert.equal(toks('si')[0].matches[0].entryId, 'si');
  });

  test('unknown words and numbers', () => {
    const t = toks('Ieri 2 mele');
    assert.deepEqual(t[0].matches, []);
    assert.equal(t[1].kind, 'number');
    assert.equal(t[1].matches[0].entryId, 'due');
    feat(t[2].matches[0], { number: 'pl' });
  });

  test('a whole sentence', () => {
    assert.deepEqual(ids('Io voglio la mamma, per favore.'), ['io', 'volere', 'il', 'mamma', null, 'per_favore', null]);
  });
});

describe('cases found on the real symbol set', () => {
  test('sei: verb by default, number before a plural noun or after a preposition', () => {
    assert.equal(top('Dove sei?', 'sei').entryId, 'essere');
    assert.equal(top('sei stanco', 'sei').entryId, 'essere');
    assert.equal(top('sei mele', 'sei').entryId, 'sei');
    assert.equal(top('alle sei', 'sei').entryId, 'sei');
  });

  test('uno/una: article before a noun, pronoun/number otherwise', () => {
    assert.equal(tok('uno due', 'uno').role, null);
    assert.equal(top('uno due', 'uno').entryId, 'uno');
    assert.equal(tok('una mamma', 'una').role, 'article');
    assert.equal(tok('una cosa', 'una').role, 'article');
    assert.equal(tok('ne voglio una', 'una').role, null);
  });

  test("negation across auxiliary + adverb, multiword verbs: non è ancora venuto, non va bene", () => {
    feat(top('non è ancora venuto', 'venuto'), { negated: true, tense: 'past', person: 3 });
    assert.equal(top('non va bene', 'va bene').features.negated, true);
  });

  test('sono stato bene → stare; sono stato in ospedale → essere', () => {
    assert.equal(top('sono stato bene', 'stato').entryId, 'stare');
    assert.equal(top('sono stato in ospedale', 'stato').entryId, 'essere');
  });

  test("entry pp overrides the participle of its lemma only", () => {
    assert.equal(L.lookup('soffritto')[0].entryId, 'soffriggere');
    assert.equal(L.inflect('soffriggere', { tense: 'past', person: 1 }), 'ho soffritto');
    assert.equal(L.lookup('levato')[0].entryId, 'togliere', 'synonym keeps its own participle');
    assert.equal(L.lookup('tolto')[0].entryId, 'togliere');
  });

  test('pronoun-pos entries work for clitics; article entry with synonyms', () => {
    const P = buildLexicon(PRON);
    const t = P.analyze('mi lavo le mani');
    assert.equal(t[0].matches[0].entryId, 'io');
    feat(t[0].matches[0], { person: 1, number: 'sg' });
    assert.equal(t[1].matches[0].entryId, 'lavare');
    assert.equal(t[2].role, 'article');
    assert.equal(t[2].matches[0].entryId, 'il');
    feat(t[2].matches[0], { gender: 'f', number: 'pl' });
    assert.deepEqual(P.analyze('la lavo')[0].matches, [], 'clitic la never shows the article symbol');
    assert.equal(P.analyze('ci laviamo')[0].matches[0].entryId, 'noi');
    assert.equal(P.inflect('io', { number: 'pl' }), 'io');
  });

  test('robust on odd input (emoji, symbols, long text, numbers with separators)', () => {
    const inputs = ['😀 ciao!!', "''", "l'", '10:30 e 1,5', '¿¡', 'a'.repeat(500), 'non', 'non non non', 'ho', 'sono sono',
      'la', "un'", 'di di di', 'per', 'sedia a', 'fatto', "c'", 'sto', '—', 'ÈÀÙ', 'x\u0301y', 'E\u0300 caduto'];
    for (const s of inputs) {
      const t = L.analyze(s);
      for (const x of t) {
        assert.equal(s.slice(x.start, x.end), x.text);
        assert.ok(Array.isArray(x.matches));
        for (const m of x.matches) assert.deepEqual(Object.keys(m.features).sort(), ['gender', 'mood', 'negated', 'number', 'person', 'tense']);
      }
    }
    assert.equal(top('E\u0300 caduto', 'caduto').features.tense, 'past', 'decomposed accent (NFD) input');
  });

  test('a lexicon with no entries still tokenizes', () => {
    const E0 = buildLexicon([]);
    const t = E0.analyze('Ho mangiato la mela.');
    assert.equal(t.length, 5);
    assert.equal(t[0].role, 'aux', 'auxiliary detection does not need entries');
    assert.ok(t.every(x => x.matches.length === 0));
    assert.deepEqual(E0.search('a'), []);
  });
});

// ---------------------------------------------------------------- inflect

describe('inflect', () => {
  test('nouns', () => {
    assert.equal(L.inflect('bambino', { number: 'pl' }), 'bambini');
    assert.equal(L.inflect('bambino', { number: 'pl', gender: 'f' }), 'bambine');
    assert.equal(L.inflect('braccio', { number: 'pl' }), 'braccia');
    assert.equal(L.inflect('uovo', { number: 'pl' }), 'uova');
    assert.equal(L.inflect('sedia_a_rotelle', { number: 'pl' }), 'sedie a rotelle');
    assert.equal(L.inflect('citta', { number: 'pl' }), 'città');
    assert.equal(L.inflect('acqua', { number: 'pl' }), 'acqua');
    assert.equal(L.inflect('dottore', { gender: 'f', number: 'pl' }), 'dottoresse');
    assert.equal(L.inflect('bambino', { number: 'sg' }), 'bambino');
  });

  test('synonyms keep the word the child used', () => {
    assert.equal(L.inflect('iniezione', { number: 'pl' }, 'puntura'), 'punture');
    assert.equal(L.inflect('iniezione', { number: 'pl' }), 'iniezioni');
    assert.equal(L.inflect('dottore', { number: 'pl' }, 'medico'), 'medici');
  });

  test('adjectives', () => {
    assert.equal(L.inflect('stanco', { gender: 'f', number: 'pl' }), 'stanche');
    assert.equal(L.inflect('felice', { number: 'pl' }), 'felici');
    assert.equal(L.inflect('mio', { number: 'pl' }), 'miei');
  });

  test('verbs: past = passato prossimo with the right auxiliary and agreement', () => {
    assert.equal(L.inflect('mangiare', { tense: 'past', person: 1, number: 'sg' }), 'ho mangiato');
    assert.equal(L.inflect('andare', { tense: 'past', person: 1, number: 'sg', gender: 'f' }), 'sono andata');
    assert.equal(L.inflect('cadere', { tense: 'past', person: 1, number: 'pl' }), 'siamo caduti');
    assert.equal(L.inflect('dormire', { tense: 'past' }), 'ha dormito');
    assert.equal(L.inflect('essere', { tense: 'past', person: 3, number: 'pl' }), 'sono stati');
    assert.equal(L.inflect('lavare', { tense: 'past', person: 1 }), 'sono lavato', 'reflexive → essere');
    assert.equal(L.inflect('fare_male', { tense: 'past', person: 3 }), 'ha fatto male');
  });

  test('verbs: future, present, imperative', () => {
    assert.equal(L.inflect('giocare', { tense: 'fut', person: 2 }), 'giocherai');
    assert.equal(L.inflect('mangiare', { tense: 'fut', person: 1 }), 'mangerò');
    assert.equal(L.inflect('tossire', { person: 3 }), 'tossisce');
    assert.equal(L.inflect('fare_male', {}), 'fa male');
    assert.equal(L.inflect('mangiare', { mood: 'imp', person: 2, number: 'sg' }), 'mangia');
    assert.equal(L.inflect('fare', { mood: 'imp', person: 2, number: 'sg' }), 'fai');
    assert.equal(L.inflect('mangiare', { mood: 'inf' }), 'mangiare');
    assert.equal(L.inflect('mangiare', { mood: 'ger' }), 'mangiando');
  });

  test('keeps the capitalization of the replaced word', () => {
    assert.equal(L.inflect('mangiare', { tense: 'past', person: 1 }, 'Mangio'), 'Ho mangiato');
    assert.equal(L.inflect('bambino', { number: 'pl' }, 'BAMBINO'), 'BAMBINI');
    assert.equal(L.inflect('bambino', { number: 'pl' }, 'bambino'), 'bambini');
  });

  test('accepts an entry object; function words are unchanged', () => {
    const e = FIXTURE.find(x => x.id === 'bambino');
    assert.equal(L.inflect(e, { number: 'pl' }), 'bambini');
    assert.equal(L.inflect('per_favore', { number: 'pl' }), 'per favore');
    assert.equal(L.inflect('io', { number: 'pl' }), 'io');
    assert.equal(L.inflect('nonexistent', {}), '');
  });

  test('round trip: inflect → analyze gives back entry and features', () => {
    const cases = [
      ['bambino', { number: 'pl' }],
      ['mangiare', { tense: 'past', person: 1, number: 'sg' }],
      ['andare', { tense: 'past', person: 1, number: 'sg', gender: 'f' }],
      ['cadere', { tense: 'past', person: 1, number: 'pl' }],
      ['giocare', { tense: 'fut', person: 2, number: 'sg' }],
      ['bere', { tense: 'pres', person: 1, number: 'sg' }],
      ['sedia_a_rotelle', { number: 'pl' }],
      ['stanco', { gender: 'f', number: 'pl' }],
      ['fare_male', { tense: 'past', person: 3, number: 'sg' }],
    ];
    for (const [id, f] of cases) {
      const s = L.inflect(id, f);
      const t = toks(s).filter(x => x.role !== 'aux');
      assert.equal(t.length, 1, `${s}: one content token`);
      assert.equal(t[0].matches[0].entryId, id, s);
      feat(t[0].matches[0], f, s);
    }
  });
});

// ---------------------------------------------------------------- search

describe('search', () => {
  const sid = q => L.search(q).map(e => e.id);
  test('exact lemma first, then prefixes', () => {
    assert.equal(sid('mano')[0], 'mano');
    assert.deepEqual(sid('mal').slice(0, 2), ['male_avv', 'malato']);
    assert.ok(sid('mal').includes('dolore'), 'synonym prefix');
  });

  test('accent-insensitive and case-insensitive', () => {
    assert.deepEqual(sid('citta'), ['citta']);
    assert.equal(sid('PERCHE')[0], 'perche');
  });

  test('synonyms, inflected forms, tags', () => {
    assert.equal(sid('punt')[0], 'iniezione');
    assert.equal(sid('mangiato')[0], 'mangiare');
    assert.equal(sid('braccia')[0], 'braccio');
    assert.ok(sid('ago').includes('iniezione'));
    assert.ok(sid('rotelle').includes('sedia_a_rotelle'));
  });

  test('ranking: lemma prefix before tag', () => {
    const r = sid('osp');
    assert.equal(r[0], 'ospedale');
    assert.ok(r.includes('flebo'));
    assert.ok(r.indexOf('ospedale') < r.indexOf('flebo'));
  });

  test('deduped, empty query', () => {
    const r = sid('ba');
    assert.equal(new Set(r).size, r.length);
    assert.deepEqual(sid(''), []);
    assert.deepEqual(sid('   '), []);
  });
});

// ---------------------------------------------------------------- review fixes (round 2)

describe('context rules: review fixes', () => {
  const XL = buildLexicon([...FIXTURE.filter(e => e.id !== 'ci_essere'),
    E('pulito', 'pulito', 'adj', { gender: 'm' }),
    E('pulire', 'pulire', 'verb', { isc: true }),
    E('disegno', 'disegno', 'noun', { gender: 'm' }),
    E('disegnare', 'disegnare', 'verb'),
    E('albero', 'albero', 'noun', { gender: 'm' }),
    E('oggi', 'oggi', 'adv'),
    E('piu', 'più', 'adv'),
    E('ancora', 'ancora', 'adv'),
    E('vedere', 'vedere', 'verb'),
    E('gentile', 'gentile', 'adj', { gender: 'm' }),
    E('e', 'e', 'conj'),
    E('quanto', 'quanto', 'question', { gender: 'm' }),
    E('grande', 'grande', 'adj', { gender: 'm' }),
  ]);
  const xt = (s, w) => {
    const t = XL.analyze(s).find(x => x.text === w);
    assert.ok(t, `token "${w}" not found in "${s}"`);
    return t;
  };
  const xtop = (s, w) => xt(s, w).matches[0] || null;

  test("existential / locative ci is not 'noi'", () => {
    for (const [s, w] of [["C'è la mamma?", "C'"], ['Ci sono i nonni?', 'Ci'], ["Non c'è la mamma.", "c'"],
      ['Ci vado domani.', 'Ci'], ["Ce l'ho.", 'Ce'], ["C'era la mamma.", "C'"], ['Ci sono andato.', 'Ci']]) {
      assert.equal(xtop(s, w), null, `${w} in "${s}" must be text only`);
      assert.equal(xt(s, w).role, null);
    }
    assert.equal(top('Ci sono i nonni?', 'sono').features.person, 3);
    // object 'ci' = us
    for (const [s, w] of [['Il dottore ci ha aiutato.', 'ci'], ['Ci vediamo domani.', 'Ci'], ['Ci piace giocare.', 'Ci'],
      ['Ci siamo lavati.', 'Ci'], ['Ci è piaciuto.', 'Ci']]) {
      assert.equal(xtop(s, w)?.entryId, 'noi', `${w} in "${s}" must be noi`);
    }
    // "ci sono andato": the participle number picks 1sg over 3pl
    const a = xtop('Ci sono andato.', 'andato');
    assert.deepEqual([a.features.person, a.features.number, a.features.tense], [1, 'sg', 'past']);
  });

  test('essere + participle that is also an adjective is a state, not a past tense', () => {
    for (const [s, w, n] of [['Il letto è pulito.', 'pulito', 'sg'], ['Le mani sono pulite.', 'pulite', 'pl'], ['Sono pulito.', 'pulito', 'sg']]) {
      const m = xtop(s, w);
      assert.equal(m.entryId, 'pulito', s);
      assert.equal(m.features.number, n);
      assert.equal(m.features.tense, null);
      assert.equal(xt(s, s.startsWith('Sono') ? 'Sono' : s.includes(' è ') ? 'è' : 'sono').role, null, s);
    }
    // real compound tenses stay: avere + participle, reflexive, essere verbs
    assert.equal(xtop('Ho pulito il letto.', 'pulito').entryId, 'pulire');
    assert.equal(xtop('Mi sono pulito.', 'pulito').entryId, 'pulire');
    assert.equal(xtop('Mi sono pulito.', 'pulito').features.tense, 'past');
    assert.equal(xtop('Sono andato.', 'andato').features.tense, 'past');
  });

  test('noun/verb homograph opening a clause is the verb', () => {
    for (const [s, w, id, person] of [['Gioco con la mela.', 'Gioco', 'giocare', 1], ['Oggi gioco con la mela.', 'gioco', 'giocare', 1],
      ['Disegno un albero.', 'Disegno', 'disegnare', 1], ['Oggi disegno.', 'disegno', 'disegnare', 1]]) {
      const m = xtop(s, w);
      assert.equal(m.entryId, id, s);
      assert.deepEqual([m.features.person, m.features.tense], [person, 'pres'], s);
    }
    // nouns stay nouns after a determiner and as one-word labels
    assert.equal(xtop('Il gioco è bello.', 'gioco').entryId, 'gioco');
    assert.equal(xtop('Gioco.', 'Gioco').entryId, 'gioco');
    assert.equal(xtop('Un disegno.', 'disegno').entryId, 'disegno');
  });

  test("'male' after fare/avere with an adverb in between is pain, not 'badly'", () => {
    for (const s of ['Non mi fa più male.', 'Mi fa ancora male la testa.', 'Mi ha fatto più male.']) {
      assert.equal(xtop(s, 'male').pos, 'noun', s);
    }
    assert.equal(xtop('Mi fa male.', 'fa male').entryId, 'fare_male');
    assert.equal(xtop('Sto ancora male.', 'male').entryId, 'male_avv');
  });

  test('coordinated subjects agree in the plural', () => {
    const a = xtop('Mamma e papà sono qui.', 'sono');
    assert.deepEqual([a.features.person, a.features.number], [3, 'pl']);
    const b = xtop("Il dottore e l'infermiera sono gentili.", 'sono');
    assert.deepEqual([b.features.person, b.features.number], [3, 'pl']);
    assert.equal(xtop('Il bambino è qui.', 'è').features.number, 'sg');
  });

  test("'sei' after a finite verb or before an unknown plural is the number", () => {
    assert.equal(xtop('Ho sei anni.', 'sei').entryId, 'sei');
    assert.equal(xtop('Ho sei mele.', 'sei').entryId, 'sei');
    assert.equal(xtop('Dove sei?', 'sei').entryId, 'essere');
    assert.equal(xtop('Sei qui?', 'Sei').entryId, 'essere');
    assert.equal(xtop('La mamma dice che sei stanco.', 'sei').entryId, 'essere');
  });

  test("elided question words: quant', dov'e without accent", () => {
    assert.equal(xtop("Quant'è grande?", "Quant'").entryId, 'quanto');
    for (const s of ["Dov'e la mamma?", "Com'e grande!", "C'e la mamma?"]) {
      const m = xtop(s, 'e');
      assert.deepEqual([m.entryId, m.features.person, m.features.number], ['essere', 3, 'sg'], s);
    }
    assert.equal(xtop('Mamma e papà.', 'e').entryId, 'e');
  });

  test('passato remoto stems of accendere and trarre', () => {
    assert.deepEqual(conjugate('accendere').pr, ['accesi', 'accendesti', 'accese', 'accendemmo', 'accendeste', 'accesero']);
    assert.deepEqual(conjugate('trarre').pr, ['trassi', 'traesti', 'trasse', 'traemmo', 'traeste', 'trassero']);
    assert.deepEqual(conjugate('distrarre').pr[2], 'distrasse');
  });

  test('Object.prototype keys are ordinary unknown words', () => {
    const s = 'constructor __proto__ toString hasOwnProperty valueOf isPrototypeOf';
    const out = XL.analyze(s);
    assert.equal(out.filter(t => t.kind === 'word').length, 6);
    for (const t of out) assert.deepEqual(t.matches, []);
    assert.deepEqual(XL.lookup('constructor'), []);
    assert.doesNotThrow(() => XL.analyze('il constructor mangia toString'));
  });
});

describe('cells: partitive dei/degli/delle (rewriteNumber round trip)', async () => {
  const { rewriteNumber } = await import('../js/notebook/cells.js');
  const byId = new Map(FIXTURE.map(e => [e.id, e]));
  const flip = (s, w) => {
    const tokens = L.analyze(s);
    const idx = tokens.findIndex(t => t.text === w);
    const m = tokens[idx].matches[0];
    const r = rewriteNumber(s, tokens, idx, byId.get(m.entryId), m.features.number === 'pl' ? 'sg' : 'pl', { lexicon: L, byId });
    return r && r.text;
  };
  test('indefinite after a verb or at the start', () => {
    assert.equal(flip('Voglio una mela.', 'mela'), 'Voglio delle mele.');
    assert.equal(flip('Voglio delle mele.', 'mele'), 'Voglio una mela.');
    assert.equal(flip("Ho visto un'infermiera.", 'infermiera'), 'Ho visto delle infermiere.');
    assert.equal(flip('Ho visto delle infermiere.', 'infermiere'), "Ho visto un'infermiera.");
    assert.equal(flip('Delle mele.', 'mele'), 'Una mela.');
  });
  test('articulated after a noun', () => {
    assert.equal(flip('La mamma dei bambini.', 'bambini'), 'La mamma del bambino.');
    assert.equal(flip('La mamma del bambino.', 'bambino'), 'La mamma dei bambini.');
  });
});

// ---------------------------------------------------------------- performance

describe('performance', () => {
  test('build < 150 ms for ~400 entries, analyze < 2 ms for 15 words', () => {
    const verbs = ('parlare ascoltare guardare chiamare cantare ballare lavorare aspettare entrare arrivare tornare camminare ' +
      'correre saltare nuotare disegnare colorare leggere scrivere vedere toccare tagliare costruire pulire finire aprire ' +
      'chiudere spegnere accendere cucinare comprare pagare cercare trovare perdere vincere ridere piangere respirare vomitare ' +
      'starnutire misurare pesare curare visitare svegliare alzare sedere riposare sognare abbracciare baciare salutare pensare ' +
      'sapere conoscere ricordare dimenticare preferire scegliere togliere mettere spingere tirare lanciare mostrare nascondere ' +
      'tradurre venire salire scendere morire nascere crescere guarire soffrire coprire offrire rompere aggiustare telefonare').split(' ');
    const many = [...FIXTURE];
    verbs.forEach((v, i) => many.push({ id: 'v' + i, lemma: v, pos: 'verb', svg: 'x' }));
    for (let i = 0; i < 200; i++) many.push({ id: 'n' + i, lemma: 'parola' + i + (i % 2 ? 'o' : 'a'), pos: 'noun', gender: i % 2 ? 'm' : 'f', svg: 'x', synonyms: i % 4 ? [] : ['sin' + i + 'a'], tags: ['tag' + (i % 9)] });
    for (let i = 0; i < 40; i++) many.push({ id: 'a' + i, lemma: 'agg' + i + 'o', pos: 'adj', gender: 'm', svg: 'x' });
    assert.ok(many.length >= 400);
    const t0 = performance.now();
    const big = buildLexicon(many);
    const build = performance.now() - t0;
    assert.ok(build < 150, `build took ${build.toFixed(1)} ms`);
    const s = 'Ieri mi sono fatto male alla pancia e non ho dormito, domani la mamma mi porterà le mele.';
    big.analyze(s);
    const t1 = performance.now();
    for (let i = 0; i < 50; i++) big.analyze(s + ' x' + i);
    const per = (performance.now() - t1) / 50;
    assert.ok(per < 2, `analyze took ${per.toFixed(3)} ms`);
  });
});
