// Popover rewrites (plural, tense) on the REAL grammar and symbol set: every case here
// is a sentence a nurse or a child could write, and the expected text is correct Italian.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL, BY_ID } from '../js/symbols/registry.js';
import { buildLexicon } from '../js/grammar/it.js';
import { rewriteNumber, rewriteTense, buildCells } from '../js/notebook/cells.js';
import { rekeyOverrides } from '../js/notebook/actions.js';

const lexicon = buildLexicon(ALL);
const opts = { lexicon, byId: BY_ID };
const at = (tokens, word) => tokens.findIndex(t => t.text === word);

function num(text, word, want) {
  const tokens = lexicon.analyze(text);
  const i = at(tokens, word);
  assert.ok(i >= 0, `token «${word}» in «${text}»`);
  const m = tokens[i].matches.find(x => x.pos === 'noun' || x.pos === 'person');
  assert.ok(m, `noun reading of «${word}»`);
  const r = rewriteNumber(text, tokens, i, BY_ID.get(m.entryId), want, opts);
  return r && r.text;
}

function tense(text, word, t) {
  const tokens = lexicon.analyze(text);
  const i = at(tokens, word);
  assert.ok(i >= 0, `token «${word}» in «${text}»`);
  const m = tokens[i].matches.find(x => x.pos === 'verb');
  assert.ok(m, `verb reading of «${word}»`);
  const r = rewriteTense(text, tokens, i, BY_ID.get(m.entryId), t, opts);
  return r && r.text;
}

const check = (fn, cases) => {
  for (const [text, word, x, expected] of cases) assert.equal(fn(text, word, x), expected, `${text} [${word} → ${x}]`);
};

test('plural: essere + participle keeps essere and agrees (stative / passive)', () => {
  check(num, [
    ["L'osso è rotto.", 'osso', 'pl', 'Le ossa sono rotte.'],
    ['Il letto è pulito.', 'letto', 'pl', 'I letti sono puliti.'],
    ['La porta è chiusa.', 'porta', 'pl', 'Le porte sono chiuse.'],
    ['Le mani sono pulite.', 'mani', 'sg', 'La mano è pulita.'],
    ['Le dita sono rotte.', 'dita', 'sg', 'Il dito è rotto.'],
    ['La bambina è andata.', 'bambina', 'pl', 'Le bambine sono andate.'],
    ['Il bambino ha mangiato.', 'bambino', 'pl', 'I bambini hanno mangiato.'],
    ['Il bambino è stato bravo.', 'bambino', 'pl', 'I bambini sono stati bravi.'],
    ['Il bambino è stato visitato.', 'bambino', 'pl', 'I bambini sono stati visitati.'],
  ]);
});

test('plural: irregular plurals that change gender (uovo/uova, braccio/braccia…)', () => {
  check(num, [
    ['Ho un uovo.', 'uovo', 'pl', 'Ho delle uova.'],
    ['Le uova sono buone.', 'uova', 'sg', "L'uovo è buono."],
    ['Le ginocchia sono sporche.', 'ginocchia', 'sg', 'Il ginocchio è sporco.'],
    ["Mi fa male l'orecchio.", 'orecchio', 'pl', 'Mi fanno male le orecchie.'],
  ]);
});

test('plural: a subject after its verb (fare male, piacere, c’è) agrees, an object does not', () => {
  check(num, [
    ['Mi fa male la gamba.', 'gamba', 'pl', 'Mi fanno male le gambe.'],
    ['Mi fa male il braccio.', 'braccio', 'pl', 'Mi fanno male le braccia.'],
    ['Mi fanno male le braccia.', 'braccia', 'sg', 'Mi fa male il braccio.'],
    ['Mi piace la fragola.', 'fragola', 'pl', 'Mi piacciono le fragole.'],
    ['Mi piacciono le fragole.', 'fragole', 'sg', 'Mi piace la fragola.'],
    ["C'è la mamma.", 'mamma', 'pl', 'Ci sono le mamme.'],
    ['Ci sono i bambini.', 'bambini', 'sg', "C'è il bambino."],
    ['È arrivato il dottore.', 'dottore', 'pl', 'Sono arrivati i dottori.'],
    ['Il bambino mangia la mela.', 'mela', 'pl', 'Il bambino mangia le mele.'],
    ['Mangia la mela.', 'mela', 'pl', 'Mangia le mele.'],
    ['Il bambino si lava le mani.', 'mani', 'sg', 'Il bambino si lava la mano.'],
  ]);
});

test('plural: the verb keeps its tense row (imperfetto, passato remoto)', () => {
  check(num, [
    ['Il bambino mangiava.', 'bambino', 'pl', 'I bambini mangiavano.'],
    ['Il bambino mangiò.', 'bambino', 'pl', 'I bambini mangiarono.'],
    ['Il bambino era stanco.', 'bambino', 'pl', 'I bambini erano stanchi.'],
  ]);
});

test('plural: indefinite dei/degli/delle round-trips, di + article after a noun', () => {
  check(num, [
    ['Ho un biscotto.', 'biscotto', 'pl', 'Ho dei biscotti.'],
    ['Ho dei biscotti.', 'biscotti', 'sg', 'Ho un biscotto.'],
    ['Ho degli amici.', 'amici', 'sg', 'Ho un amico.'],
    ['Ho delle caramelle.', 'caramelle', 'sg', 'Ho una caramella.'],
    ['Il libro dei bambini.', 'bambini', 'sg', 'Il libro del bambino.'],
    ['Ho paura dei cani.', 'cani', 'sg', 'Ho paura del cane.'],
  ]);
});

test('plural: kinship nouns after a possessive, prenominal bel/quel', () => {
  check(num, [
    ['Mio fratello è triste.', 'fratello', 'pl', 'I miei fratelli sono tristi.'],
    ['Mia sorella è qui.', 'sorella', 'pl', 'Le mie sorelle sono qui.'],
    ['I miei fratelli sono tristi.', 'fratelli', 'sg', 'Mio fratello è triste.'],
    ['Vado da mio nonno.', 'nonno', 'pl', 'Vado dai miei nonni.'],
    ['La mia mamma è qui.', 'mamma', 'pl', 'Le mie mamme sono qui.'],
    ['Ho un bel gioco.', 'gioco', 'pl', 'Ho dei bei giochi.'],
    ['Che bel gioco!', 'gioco', 'pl', 'Che bei giochi!'],
    ['Ho dei bei giochi.', 'giochi', 'sg', 'Ho un bel gioco.'],
    ['Quel gioco è bello.', 'gioco', 'pl', 'Quei giochi sono belli.'],
  ]);
});

test('tense: elided clitics expand or contract in front of the new verb', () => {
  check(tense, [
    ["L'ho mangiato.", 'mangiato', 'pres', 'Lo mangio.'],
    ["L'ho visto ieri.", 'visto', 'fut', 'Lo vedrò ieri.'],
    ["C'è la mamma.", 'è', 'fut', 'Ci sarà la mamma.'],
    ["Non c'è la mamma.", 'è', 'fut', 'Non ci sarà la mamma.'],
    ['Ci sarà la festa.', 'sarà', 'pres', "C'è la festa."],
    ["M'ha chiamato.", 'chiamato', 'pres', 'Mi chiama.'],
    ['Lo mangio.', 'mangio', 'past', "L'ho mangiato."],
    ['La vedo.', 'vedo', 'past', "L'ho vista."],
    ["NON L'HO VISTO.", 'VISTO', 'pres', 'NON LO VEDO.'],
  ]);
});

test('tense: essere participles agree with the subject, before or after the verb', () => {
  check(tense, [
    ['Lei si lava.', 'lava', 'past', 'Lei si è lavata.'],
    ['La mamma si siede.', 'siede', 'past', 'La mamma si è seduta.'],
    ['Le infermiere arrivano.', 'arrivano', 'past', 'Le infermiere sono arrivate.'],
    ['Sono stanca.', 'Sono', 'past', 'Sono stata stanca.'],
    ['Non mi piace la minestra.', 'piace', 'past', 'Non mi è piaciuta la minestra.'],
    ['Mi piacciono le fragole.', 'piacciono', 'past', 'Mi sono piaciute le fragole.'],
    ["C'è la mamma.", 'è', 'past', "C'è stata la mamma."],
    ['Mi lavo.', 'lavo', 'past', 'Mi sono lavato.'],
  ]);
});

test('tense: a passive keeps its participle', () => {
  check(tense, [
    ['Sono stato visitato dal dottore.', 'visitato', 'fut', 'Sarò visitato dal dottore.'],
    ['Sono stata curata bene.', 'curata', 'pres', 'Sono curata bene.'],
  ]);
});

test('clitics with no symbol are text-only function words, not unknown words', () => {
  for (const text of ['Si è addormentato.', "L'ho visto.", 'Lo voglio.', 'Gli do la palla.', 'Ne voglio uno.', "Ce l'ho fatta!"]) {
    const cells = buildCells(text, opts);
    const clitics = cells.filter(c => /^(si|l'|lo|gli|ne|ce)$/i.test(c.text));
    assert.ok(clitics.length, text);
    for (const c of clitics) {
      assert.equal(c.unknown, false, `${text}: ${c.text}`);
      assert.equal(c.functionWord, true, `${text}: ${c.text}`);
    }
  }
});

test('overrides follow their word through a rewrite that shifts occurrences', () => {
  const text = 'Il bambino guarda i bambini.';
  const tokens = lexicon.analyze(text);
  const i = at(tokens, 'bambino');
  const res = rewriteNumber(text, tokens, i, BY_ID.get('bambino'), 'pl', opts);
  assert.equal(res.text, 'I bambini guardano i bambini.');
  const moved = rekeyOverrides(tokens, lexicon.analyze(res.text), res.reps, { 'bambini#0': { negated: true } }, 'bambino#0');
  assert.deepEqual(moved, { 'bambini#1': { negated: true } });
});
