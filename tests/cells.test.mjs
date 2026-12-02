import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCells, tokenKeys, rewriteNumber, rewriteTense, rewriteNegation, articleFor, preserveCase, insertWord,
} from '../js/notebook/cells.js';
import { buildFallbackLexicon, regularPlural } from '../js/notebook/fallback-lexicon.js';
import { lexicon, BY_ID, ENTRIES } from './fixtures/mock-lexicon.mjs';

const opts = { lexicon, byId: BY_ID };
const cells = (text, extra = {}) => buildCells(text, { ...opts, ...extra });
const idx = (text, word) => lexicon.analyze(text).findIndex(t => t.text === word);
/** Rewrite result without its replacement list. */
const ts = r => r && { text: r.text, start: r.start };

test('cells: symbols, function words, unknown words, punctuation attached', () => {
  const c = cells('Mangio la palla e la casa.');
  assert.deepEqual(c.map(x => x.label), ['Mangio', 'la', 'palla', 'e', 'la', 'casa.']);
  assert.equal(c[0].entry.id, 'mangiare');
  assert.equal(c[1].functionWord, true);
  assert.equal(c[1].textOnly, true);
  assert.equal(c[3].unknown, true);
  assert.deepEqual(c.map(x => x.key), ['mangio#0', 'la#0', 'palla#0', 'e#0', 'la#1', 'casa#0']);
  assert.equal(c[2].alternatives.length, 2, 'palla has two symbols');
  assert.equal(c[2].rewritable, true);
});

test('cells: hidden function words when the setting is off', () => {
  const c = cells('la palla', { showFunctionWords: false });
  assert.equal(c[0].hidden, true);
  assert.equal(c[1].hidden, false);
});

test('cells: overrides (symbol choice, text only, forced features)', () => {
  const c = cells('la palla', { overrides: { 'palla#0': { entryId: 'pallone', number: 'pl', negated: true } } });
  assert.equal(c[1].entry.id, 'pallone');
  assert.equal(c[1].features.number, 'pl');
  assert.equal(c[1].features.negated, true);
  const t = cells('la palla', { overrides: { 'palla#0': { entryId: null } } });
  assert.equal(t[1].entry, null);
  assert.equal(t[1].textOnly, true);
  const forcedFn = cells('la palla', { overrides: { 'la#0': { entryId: 'casa' } } });
  assert.equal(forcedFn[0].entry.id, 'casa', 'a forced symbol shows even on function words');
});

test('cells: robust without lexicon or with a throwing one', () => {
  assert.deepEqual(buildCells('ciao', { lexicon: null, byId: BY_ID }), []);
  const bad = { analyze() { throw new Error('boom'); } };
  const orig = console.error; console.error = () => {};
  try { assert.deepEqual(buildCells('ciao', { lexicon: bad, byId: BY_ID }), []); } finally { console.error = orig; }
});

test('tokenKeys count occurrences per normalised word', () => {
  assert.deepEqual(tokenKeys(lexicon.analyze('La palla, la PALLA!')), ['la#0', 'palla#0', null, 'la#1', 'palla#1', null]);
});

test('articleFor: Italian article agreement', () => {
  const a = (definite, gender, number, next) => articleFor({ definite, gender, number, next });
  assert.equal(a(true, 'm', 'sg', 'letto'), 'il');
  assert.equal(a(true, 'm', 'pl', 'letti'), 'i');
  assert.equal(a(true, 'm', 'sg', 'zaino'), 'lo');
  assert.equal(a(true, 'm', 'pl', 'zaini'), 'gli');
  assert.equal(a(true, 'm', 'sg', 'amico'), "l'");
  assert.equal(a(true, 'm', 'pl', 'amici'), 'gli');
  assert.equal(a(true, 'm', 'sg', 'spazzolino'), 'lo');
  assert.equal(a(true, 'f', 'sg', 'amica'), "l'");
  assert.equal(a(true, 'f', 'pl', 'amiche'), 'le');
  assert.equal(a(false, 'm', 'sg', 'zaino'), 'uno');
  assert.equal(a(false, 'm', 'pl', 'bambini'), 'dei');
  assert.equal(a(false, 'm', 'pl', 'amici'), 'degli');
  assert.equal(a(false, 'f', 'sg', 'amica'), "un'");
  assert.equal(a(false, 'f', 'pl', 'case'), 'delle');
});

test('preserveCase', () => {
  assert.equal(preserveCase('Mangio', 'ho mangiato'), 'Ho mangiato');
  assert.equal(preserveCase('MANGIO', 'ho mangiato'), 'HO MANGIATO');
  assert.equal(preserveCase('mangio', 'mangerò'), 'mangerò');
});

test('rewriteNumber: noun + article + adjective agree', () => {
  const run = (text, word, entryId, want) => rewriteNumber(text, lexicon.analyze(text), idx(text, word), BY_ID.get(entryId), want, opts);
  assert.deepEqual(ts(run('Voglio la palla.', 'palla', 'palla', 'pl')), { text: 'Voglio le palle.', start: 10 });
  assert.equal(run('Voglio le palle.', 'palle', 'palla', 'sg').text, 'Voglio la palla.');
  assert.equal(run('La palla rossa', 'palla', 'palla', 'pl').text, 'Le palle rosse');
  assert.equal(run('lo zaino', 'zaino', 'zaino', 'pl').text, 'gli zaini');
  assert.equal(run("l'amico", 'amico', 'amico', 'pl').text, 'gli amici');
  assert.equal(run('gli amici', 'amici', 'amico', 'sg').text, "l'amico");
  assert.equal(run('casa', 'casa', 'casa', 'pl').text, 'case');
  assert.equal(run('Palla', 'Palla', 'palla', 'pl').text, 'Palle');
  assert.equal(run('la palla', 'palla', 'casa', 'pl'), null, 'entry not among matches');
  // subject–verb agreement (3rd person), also through clitics, "non" and compound tenses
  assert.equal(run('La palla mangia.', 'palla', 'palla', 'pl').text, 'Le palle mangiano.');
  assert.equal(run('Le palle non la mangiano.', 'palle', 'palla', 'sg').text, 'La palla non la mangia.');
  assert.equal(run('La palla ha mangiato.', 'palla', 'palla', 'pl').text, 'Le palle hanno mangiato.');
  assert.equal(run('Mangio la palla.', 'palla', 'palla', 'pl').text, 'Mangio le palle.', 'objects do not touch the verb');
});

test('rewriteTense: present ↔ compound past ↔ future', () => {
  const eat = BY_ID.get('mangiare');
  const run = (text, word, tense) => rewriteTense(text, lexicon.analyze(text), idx(text, word), eat, tense, opts);
  assert.deepEqual(ts(run('Mangio la palla.', 'Mangio', 'past')), { text: 'Ho mangiato la palla.', start: 3 });
  assert.equal(run('Ho mangiato la palla.', 'mangiato', 'fut').text, 'Mangerò la palla.');
  assert.equal(run('Oggi ho mangiato', 'mangiato', 'pres').text, 'Oggi mangio');
  assert.equal(run('Voglio mangiare', 'mangiare', 'past'), null, 'infinitives are not conjugated');
  assert.equal(run('mangio', 'mangio', 'pres'), null, 'no change');
});

test('rewriteNegation: adds/removes "non" before clitics and auxiliaries', () => {
  const run = (text, word, neg) => rewriteNegation(text, lexicon.analyze(text), idx(text, word), neg);
  assert.deepEqual(ts(run('Mangio la palla.', 'Mangio', true)), { text: 'Non mangio la palla.', start: 4 });
  assert.equal(run('Oggi mangio', 'mangio', true).text, 'Oggi non mangio');
  assert.equal(run('Oggi la mangio', 'mangio', true).text, 'Oggi non la mangio');
  assert.equal(run('Ho mangiato', 'mangiato', true).text, 'Non ho mangiato');
  assert.equal(run('MANGIO', 'MANGIO', true).text, 'NON MANGIO');
  assert.equal(run('Non mangio la palla.', 'mangio', false).text, 'Mangio la palla.');
  assert.equal(run('Oggi non ho mangiato', 'mangiato', false).text, 'Oggi ho mangiato');
  assert.equal(run('Non mangio', 'mangio', true), null, 'already negated');
  assert.equal(run('Mangio', 'Mangio', false), null, 'nothing to remove');
});

test('insertWord: spacing and capitalisation', () => {
  assert.deepEqual(insertWord('', 0, 'mamma'), { text: 'Mamma', caret: 5 });
  assert.deepEqual(insertWord('Voglio', 6, 'mamma'), { text: 'Voglio mamma', caret: 12 });
  assert.equal(insertWord('Voglio la.', 9, 'mamma').text, 'Voglio la mamma.');
  assert.equal(insertWord('Voglio acqua', 7, 'la').text, 'Voglio la acqua');
  assert.equal(insertWord('Ciao.', 5, 'voglio').text, 'Ciao. Voglio');
  assert.equal(insertWord('abc', 99, 'x').text, 'abc x');
});

test('fallback lexicon: basic analysis, plural forms, search', () => {
  const lx = buildFallbackLexicon(ENTRIES);
  const t = lx.analyze("Non mangio la palla e le case, l'amico.");
  assert.equal(t[0].role, 'neg');
  assert.equal(t.find(x => x.text === 'la').role, 'article');
  assert.equal(t.find(x => x.text === 'case').matches[0].features.number, 'pl');
  assert.ok(t.some(x => x.text === "l'") && t.some(x => x.text === 'amico'));
  assert.equal(lx.inflect(BY_ID.get('amico'), { number: 'pl' }), 'amici');
  assert.deepEqual(lx.search('pal').map(e => e.id), ['palla', 'pallone']);
  assert.equal(regularPlural('amica', 'f'), 'amiche');
  assert.equal(regularPlural('città', 'f'), 'città');
  const multi = buildFallbackLexicon([{ id: 'sedia', lemma: 'sedia a rotelle', pos: 'noun', gender: 'f', plural: 'sedie a rotelle', svg: 'x' }]);
  const m = multi.analyze('la sedia a rotelle!');
  assert.equal(m[1].text, 'sedia a rotelle');
  assert.equal(m[2].text, '!');
});
