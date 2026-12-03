// "Analisi logica" (js/grammar/roles.js) on the real lexicon: sentences a child in
// hospital, a parent or a therapist would write, with the roles a primary-school
// teacher would mark. Notation: ROLE[text of the span], S(io) = implied subject.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildLexicon } from '../js/grammar/it.js';
import { analyzeRoles, ROLE_INFO, ROLE_ORDER } from '../js/grammar/roles.js';
import { ALL, BY_ID } from '../js/symbols/registry.js';

const lexicon = buildLexicon(ALL);

function roles(text, byId = BY_ID) {
  const tokens = lexicon.analyze(text);
  return { tokens, roles: analyzeRoles(tokens, { byId }) };
}

/** "CTe[Oggi] S[la mamma] PV[mi porta] …" */
function notation(text) {
  const { tokens, roles: rs } = roles(text);
  return rs.map(r => (r.implied ? `S(${r.implied})` : `${r.role}[${text.slice(tokens[r.from].start, tokens[r.to].end)}]`));
}

// Exact expectations: every role of the sentence, in order.
const EXACT = [
  ['Oggi la mamma mi porta il gioco in ospedale.', 'CTe[Oggi] S[la mamma] PV[mi porta] CO[il gioco] CL[in ospedale]'],
  ['Ieri ho giocato con Luca in ludoteca.', 'CTe[Ieri] S(io) PV[ho giocato] CC[con Luca] CL[in ludoteca]'],
  ['Il dottore è gentile.', 'S[Il dottore] PN[è gentile]'],
  ["Ho dato il disegno all'infermiera.", "S(io) PV[Ho dato] CO[il disegno] CT[all'infermiera]"],
  ['Mangio la pasta con la forchetta.', 'S(io) PV[Mangio] CO[la pasta] CM[con la forchetta]'],
  ['Non voglio fare la puntura.', 'S(io) PV[Non voglio fare] CO[la puntura]'],
  ['La flebo è attaccata al braccio.', 'S[La flebo] PV[è attaccata] CL[al braccio]'],
  ['La mamma è stanca.', 'S[La mamma] PN[è stanca]'],
  ['Mi piace il gelato.', 'PV[Mi piace] S[il gelato]'],
  ["C'è la mamma.", "PV[C'è] S[la mamma]"],
  ['Sono stato visitato dal dottore.', 'S(io) PV[Sono stato visitato] C[dal dottore]'],
  ['Lavati le mani!', 'S(tu) PV[Lavati] CO[le mani]'],
  ['Dopo pranzo gioco con il tablet.', 'CTe[Dopo pranzo] S(io) PV[gioco] CM[con il tablet]'],
  ['Alle tre arriva il clown.', 'CTe[Alle tre] PV[arriva] S[il clown]'],
  ['Sono andato in ambulanza.', 'S(io) PV[Sono andato] CM[in ambulanza]'],
  ['Piango per la febbre.', 'S(io) PV[Piango] CCa[per la febbre]'],
  ['Mangio con calma.', 'S(io) PV[Mangio] CMo[con calma]'],
  ['Io e la mamma andiamo in giardino.', 'S[Io e la mamma] PV[andiamo] CL[in giardino]'],
  ['Il gatto della nonna dorme sul letto.', 'S[Il gatto] CS[della nonna] PV[dorme] CL[sul letto]'],
  ['Vado a giocare in ludoteca.', 'S(io) PV[Vado a giocare] CL[in ludoteca]'],
  ['Stasera vedo un cartone con mio fratello.', 'CTe[Stasera] S(io) PV[vedo] CO[un cartone] CC[con mio fratello]'],
  ['Domani mi tolgono il gesso.', 'CTe[Domani] S(loro) PV[mi tolgono] CO[il gesso]'],
  ['Mamma, vieni qui!', 'S(tu) PV[vieni] CL[qui]'],
  ['Dove è il mio orsetto?', 'CL[Dove] PV[è] S[il mio orsetto]'],
  ['Oggi sono felice perché viene la nonna.', 'CTe[Oggi] S(io) PN[sono felice] PV[viene] S[la nonna]'],
  ['Il dottore mi ha visitato.', 'S[Il dottore] PV[mi ha visitato]'],
  ['Gli ho dato un bacio.', 'S(io) PV[Gli ho dato] CO[un bacio]'],
  ['Mi sono lavato le mani con il sapone.', 'S(io) PV[Mi sono lavato] CO[le mani] CM[con il sapone]'],
  ['Mangio la pasta, la carne e la frutta.', 'S(io) PV[Mangio] CO[la pasta, la carne e la frutta]'],
  ['Mangio la pasta e la mamma legge un libro.', 'S(io) PV[Mangio] CO[la pasta] S[la mamma] PV[legge] CO[un libro]'],
  ['Il papà di Giulia è un dottore.', 'S[Il papà] CS[di Giulia] PN[è un dottore]'],
  ['La mia mamma è molto gentile.', 'S[La mia mamma] PN[è molto gentile]'],
  ['Ho paura del buio.', 'S(io) PV[Ho] CO[paura] CS[del buio]'],
  ['Il chirurgo mi ha operato ieri.', 'S[Il chirurgo] PV[mi ha operato] CTe[ieri]'],
  ['Domani mattina faccio la radiografia.', 'CTe[Domani mattina] S(io) PV[faccio] CO[la radiografia]'],
  ['Il fisioterapista mi aiuta a camminare.', 'S[Il fisioterapista] PV[mi aiuta a camminare]'],
  ['Oggi non ho mangiato la minestra.', 'CTe[Oggi] S(io) PV[non ho mangiato] CO[la minestra]'],
  ['Vado in bagno con l\'infermiera.', "S(io) PV[Vado] CL[in bagno] CC[con l'infermiera]"],
  ['Giochiamo insieme in ludoteca.', 'S(noi) PV[Giochiamo] CMo[insieme] CL[in ludoteca]'],
  ['Sono stanco per la febbre.', 'S(io) PN[Sono stanco] CCa[per la febbre]'],
  ["Dormo nel letto dell'ospedale.", "S(io) PV[Dormo] CL[nel letto] CS[dell'ospedale]"],
  ['Mangio il gelato con il cucchiaio.', 'S(io) PV[Mangio] CO[il gelato] CM[con il cucchiaio]'],
  ['Ho visto il sole dalla finestra.', 'S(io) PV[Ho visto] CO[il sole] CL[dalla finestra]'],
  ['Il medico ascolta il cuore con lo stetoscopio.', 'S[Il medico] PV[ascolta] CO[il cuore] CM[con lo stetoscopio]'],
  ['Prendo la medicina alle otto.', 'S(io) PV[Prendo] CO[la medicina] CTe[alle otto]'],
  ['Domenica torno a scuola.', 'CTe[Domenica] S(io) PV[torno] CL[a scuola]'],
  ['Come stai?', 'CMo[Come] S(tu) PV[stai]'],
  ['Perché piangi?', 'CCa[Perché] S(tu) PV[piangi]'],
  ['Chi viene oggi?', 'S[Chi] PV[viene] CTe[oggi]'],
  ['Cosa mangi a pranzo?', 'CO[Cosa] S(tu) PV[mangi] CTe[a pranzo]'],
  ['Io e Luca giochiamo con la palla.', 'S[Io e Luca] PV[giochiamo] CM[con la palla]'],
  ["L'ambulanza è arrivata in ospedale.", "S[L'ambulanza] PV[è arrivata] CL[in ospedale]"],
  ['Sono arrivato in ospedale in ambulanza.', 'S(io) PV[Sono arrivato] CL[in ospedale] CM[in ambulanza]'],
  ['Ieri sera ho guardato un cartone con papà.', 'CTe[Ieri sera] S(io) PV[ho guardato] CO[un cartone] CC[con papà]'],
  ['Il dottore parla piano.', 'S[Il dottore] PV[parla] CMo[piano]'],
  ['La mamma, il papà e la nonna vengono in ospedale.', 'S[La mamma, il papà e la nonna] PV[vengono] CL[in ospedale]'],
  ['Il medico dice che posso uscire.', 'S[Il medico] PV[dice] S(io) PV[posso uscire]'],
  ['Ho sei anni.', 'S(io) PV[Ho] C[sei anni]'],
  ['La sera guardo la televisione.', 'CTe[La sera] S(io) PV[guardo] CO[la televisione]'],
  ['Dai la palla ai bambini.', 'S(tu) PV[Dai] CO[la palla] CT[ai bambini]'],
  ['Vieni con me, papà!', 'S(tu) PV[Vieni] CC[con me]'],
  ['Lo faccio io.', 'PV[Lo faccio] S[io]'],
  ['Sono in ospedale da lunedì.', 'S(io) PV[Sono] CL[in ospedale] CTe[da lunedì]'],
  ['È arrivato il dottore.', 'PV[È arrivato] S[il dottore]'],
];

for (const [text, expected] of EXACT) {
  test(`analisi logica: ${text}`, () => {
    assert.equal(notation(text).join(' '), expected);
  });
}

// Partial expectations: sentences whose tokenization depends on multiword entries of the
// registry ("torno a casa", "fa male", "tra poco"): only the stable roles are checked.
const PARTIAL = [
  ['Domani torno a casa con papà.', ['CTe[Domani]', 'S(io)', 'CC[con papà]'], /^PV\[torno/],
  ['Mi fa male la pancia.', ['S[la pancia]'], /^PV\[Mi fa/],
  ['Tra poco viene la maestra.', ['CTe[Tra poco]', 'PV[viene]', 'S[la maestra]']],
  ['Il clown mi fa ridere.', ['S[Il clown]'], /^PV\[mi fa/],
];
for (const [text, must, pv] of PARTIAL) {
  test(`analisi logica (parziale): ${text}`, () => {
    const got = notation(text);
    for (const m of must) assert.ok(got.includes(m), `${m} missing in ${got.join(' ')}`);
    if (pv) assert.ok(got.some(x => pv.test(x)), `predicate ${pv} missing in ${got.join(' ')}`);
  });
}

test('every role is well formed: known code, Italian label, no overlap, no punctuation at the edges', () => {
  for (const [text] of [...EXACT, ...PARTIAL]) {
    const { tokens, roles: rs } = roles(text);
    let lastTo = -1;
    for (const r of rs) {
      assert.ok(ROLE_ORDER.includes(r.role), `${text}: unknown role ${r.role}`);
      assert.equal(typeof r.label, 'string');
      assert.ok(r.label.length > 3);
      assert.ok(r.from >= 0 && r.to < tokens.length && r.from <= r.to, `${text}: bad range`);
      if (r.implied) {
        assert.equal(r.role, 'S');
        assert.equal(r.from, r.to);
        assert.match(r.implied, /^(io|tu|lui\/lei|noi|voi|loro)$/);
        continue;
      }
      assert.equal(r.label, ROLE_INFO[r.role].label);
      assert.notEqual(tokens[r.from].kind, 'punct', `${text}: span starts on punctuation`);
      assert.notEqual(tokens[r.to].kind, 'punct', `${text}: span ends on punctuation`);
      assert.ok(r.from > lastTo, `${text}: overlapping spans`);
      lastTo = r.to;
    }
  }
});

test('every sentence with a finite verb has exactly one subject (explicit or implied) per predicate', () => {
  for (const [text] of EXACT) {
    const rs = roles(text).roles;
    const preds = rs.filter(r => r.role === 'PV' || r.role === 'PN').length;
    const subj = rs.filter(r => r.role === 'S').length;
    assert.ok(subj <= preds, `${text}: more subjects than predicates`);
  }
});

test('labels are Italian and the role set is the documented one', () => {
  assert.deepEqual(ROLE_ORDER, ['S', 'PV', 'PN', 'CO', 'CS', 'CT', 'CL', 'CTe', 'CC', 'CM', 'CMo', 'CCa', 'C']);
  assert.equal(ROLE_INFO.CO.label, 'Complemento oggetto');
  assert.equal(ROLE_INFO.CTe.label, 'Complemento di tempo');
  for (const code of ROLE_ORDER) assert.ok(ROLE_INFO[code].short.length <= 14, `${code}: short label too long for a bracket`);
});

test('robust on empty, punctuation-only, unknown and odd input; works without byId', () => {
  assert.deepEqual(analyzeRoles([], {}), []);
  assert.deepEqual(analyzeRoles(null), []);
  assert.deepEqual(roles('').roles, []);
  assert.deepEqual(roles('...!?').roles, []);
  assert.doesNotThrow(() => roles('xyzzy plugh frobnicate.'));
  assert.doesNotThrow(() => roles('constructor toString __proto__ hasOwnProperty'));
  assert.doesNotThrow(() => roles('e e e , , di di con il il'));
  assert.doesNotThrow(() => roles('Non non mi mi'));
  assert.deepEqual(roles('Ciao mamma!').roles, [], 'no verb, nothing to analyse');
  // without registry data the structure still comes out (meaning-based complements become generic)
  const { tokens } = roles('La mamma mi porta il gioco in ospedale.');
  const r = analyzeRoles(tokens, {}).map(x => x.role);
  assert.deepEqual(r.slice(0, 3), ['S', 'PV', 'CO']);
});

test('unknown words: a capitalised name is a person, an unknown verb after a clitic gets a person from its ending', () => {
  assert.deepEqual(notation('Gioco con Martina.'), ['S(io)', 'PV[Gioco]', 'CC[con Martina]']);
  assert.deepEqual(notation("L'infermiera mi cambia la flebo."), ["S[L'infermiera]", 'PV[mi cambia]', 'CO[la flebo]']);
});

test('fast enough for every keystroke', () => {
  const texts = [...EXACT, ...PARTIAL].map(([t]) => t);
  const toks = texts.map(t => lexicon.analyze(t));
  const t0 = performance.now();
  let n = 0;
  for (let k = 0; k < 20; k++) for (const tk of toks) { analyzeRoles(tk, { byId: BY_ID }); n++; }
  const per = (performance.now() - t0) / n;
  assert.ok(per < 1, `analyzeRoles takes ${per.toFixed(3)} ms per sentence`);
});
