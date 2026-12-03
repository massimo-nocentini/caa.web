// Italian grammar for Quaderno CAA: tokenizer, morphology (nouns, adjectives,
// verbs incl. irregulars, compound tenses, enclitics) and the lexicon that maps
// every surface word of a sentence to symbol entries with grammatical features.
//
// Pure ES module, no DOM access: it runs unchanged in the browser and in Node.
//
// Public API (see docs/ARCHITECTURE.md, "Grammar API"):
//   buildLexicon(entries) -> { analyze, lookup, inflect, search }
// Extra helpers exported for tests and the UI: tokenize, norm, fold,
// nounPlural, adjForms, conjugate, verbForms.

// ============================================================== utilities

const APOS_ALT = /[’ʼ‘`´]/g; // ’ ʼ ‘ ` ´ → '

/** Lower-case, NFC, typographic apostrophes → ASCII apostrophe. */
export function norm(s) {
  return String(s).normalize('NFC').toLowerCase().replace(APOS_ALT, "'");
}

/** norm() + strip diacritics (accent-insensitive key). */
export function fold(s) {
  return norm(s).normalize('NFD').replace(/\p{M}+/gu, '');
}

const split = s => (s ? s.split(' ') : []);

/** Lookup table without Object.prototype keys: user words like 'constructor' or
 *  'toString' must never hit an inherited property. */
const dict = (o = {}) => Object.assign(Object.create(null), o);

/** Frozen feature object with every contract key present. */
function F(o = {}) {
  return Object.freeze({
    number: o.number ?? null,
    gender: o.gender ?? null,
    person: o.person ?? null,
    tense: o.tense ?? null,
    mood: o.mood ?? null,
    negated: !!o.negated,
  });
}
const NOFEAT = F();
const fkey = f => `${f.number}|${f.gender}|${f.person}|${f.tense}|${f.mood}|${f.negated}`;

// person/number slots in conjugation tables: io tu lui noi voi loro
const PN = [[1, 'sg'], [2, 'sg'], [3, 'sg'], [1, 'pl'], [2, 'pl'], [3, 'pl']];
const pidx = (person, number) => ((person || 3) - 1) + (number === 'pl' ? 3 : 0);

// ============================================================== tokenizer

// word (letters incl. accents/combining marks) + optional trailing apostrophe,
// number, whitespace, or a run of any other characters (punctuation, emoji…).
const TOKEN_SRC = "([\\p{L}\\p{M}]+)(['’ʼ‘`´])?|(\\d+(?:[.,:]\\d+)*)|(\\s+)|([^\\p{L}\\p{M}\\d\\s]+)";

/**
 * Split text into tokens with exact offsets. Elision splits naturally:
 * "l'acqua" → "l'" + "acqua", "c'è" → "c'" + "è", "dell'ospedale" → "dell'" + "ospedale".
 * A trailing apostrophe stays on its word ("po'", "perche'", "da'").
 */
export function tokenize(input) {
  const text = String(input ?? '');
  const re = new RegExp(TOKEN_SRC, 'gu');
  const out = [];
  let m;
  while ((m = re.exec(text))) {
    if (m[4]) continue;
    const kind = m[1] ? 'word' : m[3] ? 'number' : 'punct';
    out.push({ text: m[0], start: m.index, end: m.index + m[0].length, kind, norm: kind === 'word' ? norm(m[0]) : m[0] });
  }
  return out;
}

/** Normalized word sequence of a (possibly multiword) form: "C'è" → "c' è". */
function formKey(form) {
  const t = tokenize(form).filter(x => x.kind !== 'punct');
  return t.map(x => x.norm).join(' ');
}

// ============================================================== nouns

// Irregular / hard plurals: singular → [plural, gender of the plural].
const NOUN_IRR = dict({
  uomo: ['uomini', 'm'], uovo: ['uova', 'f'], braccio: ['braccia', 'f'], dito: ['dita', 'f'],
  labbro: ['labbra', 'f'], ginocchio: ['ginocchia', 'f'], osso: ['ossa', 'f'], orecchio: ['orecchie', 'f'],
  ciglio: ['ciglia', 'f'], sopracciglio: ['sopracciglia', 'f'], lenzuolo: ['lenzuola', 'f'],
  paio: ['paia', 'f'], centinaio: ['centinaia', 'f'], migliaio: ['migliaia', 'f'], bue: ['buoi', 'm'],
  dio: ['dei', 'm'], tempio: ['templi', 'm'], ala: ['ali', 'f'], arma: ['armi', 'f'], moglie: ['mogli', 'f'],
  mille: ['mila', 'm'], cinema: ['cinema', 'm'], mano: ['mani', 'f'], eco: ['echi', 'm'],
  // shortened masculine nouns: invariable (i frigo, i video)
  frigo: ['frigo', 'm'], video: ['video', 'm'], zoo: ['zoo', 'm'],
  // -co/-go words whose plural is not the default -chi/-ghi (or vice versa)
  amico: ['amici', 'm'], nemico: ['nemici', 'm'], porco: ['porci', 'm'], greco: ['greci', 'm'],
  fico: ['fichi', 'm'], antico: ['antichi', 'm'], carico: ['carichi', 'm'], stomaco: ['stomaci', 'm'],
  sindaco: ['sindaci', 'm'], monaco: ['monaci', 'm'], asparago: ['asparagi', 'm'], esofago: ['esofagi', 'm'],
  dialogo: ['dialoghi', 'm'], catalogo: ['cataloghi', 'm'], belga: ['belgi', 'm'],
  // -io with stressed i: zio → zii
  zio: ['zii', 'm'], pendio: ['pendii', 'm'], addio: ['addii', 'm'], brusio: ['brusii', 'm'],
  leggio: ['leggii', 'm'], rinvio: ['rinvii', 'm'], fruscio: ['fruscii', 'm'], ronzio: ['ronzii', 'm'],
});

/**
 * Regular Italian plural of a noun (or masculine adjective) `w` of gender `g`.
 * Multiword: the head (first word) is inflected ("sedia a rotelle" → "sedie a rotelle").
 * @returns {{pl: string, g: 'm'|'f'}}
 */
export function nounPlural(w, g = 'm', pos = 'noun') {
  const sp = w.indexOf(' ');
  if (sp > 0) {
    const h = nounPlural(w.slice(0, sp), g, pos);
    return { pl: h.pl + w.slice(sp), g: h.g };
  }
  const irr = NOUN_IRR[w];
  if (irr) return { pl: irr[0], g: irr[1] };
  // invariable: monosyllables (re), accented (città, papà), consonant (tablet, bar),
  // -i (crisi, bici), -u (gnu), -ie (specie, serie), apostrophes
  if (w.length <= 2 || /[àèéìíòóùú']$/.test(w) || !/[aeiou]$/.test(w) || /[iu]$/.test(w) || /ie$/.test(w)) return { pl: w, g };
  const stem = w.slice(0, -1), last = w.slice(-1);
  if (last === 'e') return { pl: stem + 'i', g };                       // dottore → dottori, notte → notti
  if (last === 'o') {
    if (g === 'f') return { pl: w, g };                                  // radio, foto, auto, flebo (mano: table)
    if (/[cg]o$/.test(w)) {
      if (/ico$/.test(w)) return { pl: w.slice(0, -1) + 'i', g };       // medico → medici, simpatico → simpatici
      if (pos === 'person' && /logo$/.test(w)) return { pl: stem + 'i', g }; // psicologo → psicologi
      return { pl: stem + 'hi', g };                                     // gioco → giochi, lago → laghi, stanco → stanchi
    }
    if (/io$/.test(w)) return { pl: stem, g };                           // occhio → occhi, bacio → baci, figlio → figli
    return { pl: stem + 'i', g };                                        // bambino → bambini
  }
  // last === 'a'
  if (g === 'm') return { pl: /[cg]a$/.test(w) ? stem + 'hi' : stem + 'i', g }; // collega → colleghi, problema → problemi
  if (/[cg]a$/.test(w)) return { pl: stem + 'he', g };                  // amica → amiche, riga → righe
  if (/[cg]ia$/.test(w)) {                                               // camicia → camicie, arancia → arance
    const before = w.slice(-4, -3);
    return { pl: /[aeiou]/.test(before) ? stem + 'e' : w.slice(0, -2) + 'e', g };
  }
  return { pl: stem + 'e', g };                                          // mamma → mamme
}

// ============================================================== adjectives

// fully irregular adjectives/determiners: [ms, fs, mp, fp]
const ADJ_IRR = dict({
  mio: ['mio', 'mia', 'miei', 'mie'], tuo: ['tuo', 'tua', 'tuoi', 'tue'], suo: ['suo', 'sua', 'suoi', 'sue'],
});
// extra prenominal (truncated / elided) forms: [form, gender, number]
const ADJ_EXTRA = dict({
  buono: [['buon', 'm', 'sg']],
  bello: [['bel', 'm', 'sg'], ['bei', 'm', 'pl'], ['begli', 'm', 'pl'], ["bell'", null, 'sg']],
  quello: [['quel', 'm', 'sg'], ['quei', 'm', 'pl'], ['quegli', 'm', 'pl'], ["quell'", null, 'sg']],
  questo: [["quest'", null, 'sg']],
  grande: [['gran', null, 'sg']],
  santo: [['san', 'm', 'sg'], ["sant'", null, 'sg']],
  nessuno: [['nessun', 'm', 'sg'], ["nessun'", 'f', 'sg']],
  tutto: [["tutt'", null, null]],
});
// pronoun/question entries that inflect like adjectives (when they have a gender)
const ADJ_LIKE = new Set(['questo', 'quello', 'mio', 'tuo', 'suo', 'nostro', 'vostro', 'tutto', 'nessuno',
  'qualcuno', 'altro', 'stesso', 'ciascuno', 'quanto', 'quale', 'tanto', 'molto', 'poco', 'troppo', 'uno']);

/** {ms, fs, mp, fp} of an adjective lemma (masculine singular). */
export function adjForms(base, override) {
  let f;
  if (ADJ_IRR[base]) { const a = ADJ_IRR[base]; f = { ms: a[0], fs: a[1], mp: a[2], fp: a[3] }; }
  else if (base.includes(' ')) f = { ms: base, fs: base, mp: base, fp: base };
  else if (/o$/.test(base)) {
    const fs = base.slice(0, -1) + 'a';
    f = { ms: base, fs, mp: nounPlural(base, 'm', 'adj').pl, fp: nounPlural(fs, 'f', 'adj').pl };
  } else if (/e$/.test(base)) f = { ms: base, fs: base, mp: base.slice(0, -1) + 'i', fp: base.slice(0, -1) + 'i' };
  else if (/a$/.test(base) && base.length > 2) {
    // ottimista, egoista: ms = fs, mp -i, fp -e (with -ca/-ga → -chi/-che)
    const st = base.slice(0, -1), h = /[cg]$/.test(st) ? 'h' : '';
    f = { ms: base, fs: base, mp: st + h + 'i', fp: st + h + 'e' };
  } else f = { ms: base, fs: base, mp: base, fp: base };               // blu, rosa-like, accented
  return override ? { ...f, ...override } : f;
}

// ============================================================== verbs

// Irregular conjugation specs. Keys:
//  pres  6 present forms         alt  6 slots of variants ('-' = none)
//  impf  imperfect stem (face → facevo); impf6 = 6 full forms
//  fut   future/conditional stem (andr → andrò, andrei); fut2 = alternative stem
//  pp    past participle (masc. sg); pp2 alternative
//  pr    passato remoto: strong stem ("pres" → presi, prese, presero; weak forms from impf stem)
//        or 6 full forms; pr2 = 6 slots of variants
//  cong  6 congiuntivo presente forms (else derived from the 1sg present)
//  ci    congiuntivo imperfetto stem (fo → fossi)
//  imp   2sg imperative variants ('' = no imperative); imp2pl
//  ger   gerund;  aux 'essere';  isc;  pre: prefixes that build derived verbs
//  pseudo: spec used only through its prefixes;  auxNoPre: aux not inherited by derived verbs
const IRR = dict({
  essere: { pres: 'sono sei è siamo siete sono', impf6: 'ero eri era eravamo eravate erano', fut: 'sar', pp: 'stato',
    pr: 'fui fosti fu fummo foste furono', cong: 'sia sia sia siamo siate siano', ci: 'fo', imp: 'sii', imp2pl: 'siate', ger: 'essendo', aux: 'essere' },
  avere: { pres: 'ho hai ha abbiamo avete hanno', fut: 'avr', pp: 'avuto', pr: 'ebb', cong: 'abbia abbia abbia abbiamo abbiate abbiano',
    imp: 'abbi', imp2pl: 'abbiate' },
  andare: { pres: 'vado vai va andiamo andate vanno', fut: 'andr', imp: "vai va' va", aux: 'essere' },
  fare: { pres: 'faccio fai fa facciamo fate fanno', impf: 'face', fut: 'far', pp: 'fatto', pr: 'fec', ger: 'facendo', imp: "fai fa' fa", pre: 'ri dis sopraf contraf' },
  stare: { pres: 'sto stai sta stiamo state stanno', fut: 'star', pr: 'stetti stesti stette stemmo steste stettero',
    cong: 'stia stia stia stiamo stiate stiano', ci: 'ste', imp: "stai sta' sta", aux: 'essere' },
  dare: { pres: 'do dai dà diamo date danno', fut: 'dar', pr: 'diedi desti diede demmo deste diedero', pr2: 'detti - dette - - dettero',
    cong: 'dia dia dia diamo diate diano', ci: 'de', imp: "dai da'" },
  dire: { pres: 'dico dici dice diciamo dite dicono', impf: 'dice', fut: 'dir', pp: 'detto', pr: 'diss', ger: 'dicendo', imp: "di'", pre: 'ri contrad male bene pre' },
  venire: { pres: 'vengo vieni viene veniamo venite vengono', fut: 'verr', pp: 'venuto', pr: 'venn', aux: 'essere', pre: 'di av con inter s ri pro sov' },
  volere: { pres: 'voglio vuoi vuole vogliamo volete vogliono', fut: 'vorr', pr: 'voll', imp: '' },
  potere: { pres: 'posso puoi può possiamo potete possono', fut: 'potr', pr: 'potei potesti poté potemmo poteste poterono', imp: '' },
  dovere: { pres: 'devo devi deve dobbiamo dovete devono', alt: 'debbo - - - - debbono', fut: 'dovr',
    cong: 'debba debba debba dobbiamo dobbiate debbano', imp: '' },
  sapere: { pres: 'so sai sa sappiamo sapete sanno', fut: 'sapr', pr: 'sepp', cong: 'sappia sappia sappia sappiamo sappiate sappiano', imp: 'sappi', imp2pl: 'sappiate' },
  bere: { pres: 'bevo bevi beve beviamo bevete bevono', impf: 'beve', fut: 'berr', pp: 'bevuto', pr: 'bevv', ger: 'bevendo' },
  uscire: { pres: 'esco esci esce usciamo uscite escono', aux: 'essere', pre: 'ri' },
  rimanere: { pres: 'rimango rimani rimane rimaniamo rimanete rimangono', fut: 'rimarr', pp: 'rimasto', pr: 'rimas', aux: 'essere' },
  tenere: { pres: 'tengo tieni tiene teniamo tenete tengono', fut: 'terr', pr: 'tenn', pre: 'ot man con ri trat sos appar de' },
  piacere: { pres: 'piaccio piaci piace piacciamo piacete piacciono', pp: 'piaciuto', pr: 'piacqu', aux: 'essere', pre: 'dis com' },
  tacere: { pres: 'taccio taci tace tacciamo tacete tacciono', pp: 'taciuto', pr: 'tacqu' },
  prendere: { pp: 'preso', pr: 'pres', pre: 'ri sor ap com intra' },
  mettere: { pp: 'messo', pr: 'mis', pre: 'ri pro per am com di s tras scom sotto' },
  vedere: { fut: 'vedr', pp: 'visto', pp2: 'veduto', pr: 'vid', pre: 'ri pre intra' },
  leggere: { pp: 'letto', pr: 'less', pre: 'ri' },
  scrivere: { pp: 'scritto', pr: 'scriss', pre: 'ri de i pre tra sotto' },
  piangere: { pp: 'pianto', pr: 'pians', pre: 'com rim' },
  ridere: { pp: 'riso', pr: 'ris', pre: 'sor de' },
  chiudere: { pp: 'chiuso', pr: 'chius', pre: 'ri rin rac soc s' },
  aprire: { pp: 'aperto', pre: 'ri' },
  coprire: { pp: 'coperto', pre: 's ri' },
  offrire: { pp: 'offerto' },
  soffrire: { pp: 'sofferto' },
  rompere: { pp: 'rotto', pr: 'rupp', pre: 'inter cor ir' },
  correre: { pp: 'corso', pr: 'cors', pre: 'ri oc soc per de con s in rin tras' },
  cadere: { fut: 'cadr', pr: 'cadd', aux: 'essere', pre: 'ri ac de s' },
  vivere: { fut: 'vivr', pp: 'vissuto', pr: 'viss', pre: 'ri soprav con' },
  morire: { pres: 'muoio muori muore moriamo morite muoiono', fut: 'morir', fut2: 'morr', pp: 'morto', aux: 'essere' },
  sedere: { pres: 'siedo siedi siede sediamo sedete siedono', fut: 'seder', fut2: 'sieder', cong: 'sieda sieda sieda sediamo sediate siedano', aux: 'essere' },
  spegnere: { pres: 'spengo spegni spegne spegniamo spegnete spengono', pp: 'spento', pr: 'spens' },
  accendere: { pp: 'acceso', pr: 'acces' },
  scendere: { pp: 'sceso', pr: 'sces', aux: 'essere', pre: 'di a con' },
  tossire: { isc: true },
  sentire: {},
  dormire: {},
  salire: { pres: 'salgo sali sale saliamo salite salgono', aux: 'essere', pre: 'ri as' },
  cuocere: { pres: 'cuocio cuoci cuoce cuociamo cuocete cuociono', pp: 'cotto', pr: 'coss', pre: 'ri s' },
  cucire: { pres: 'cucio cuci cuce cuciamo cucite cuciono' },
  riempire: { pres: 'riempio riempi riempie riempiamo riempite riempiono' },
  porre: { pres: 'pongo poni pone poniamo ponete pongono', impf: 'pone', fut: 'porr', pp: 'posto', pr: 'pos', ger: 'ponendo',
    pre: 'com pro dis im es sup sotto ri op pre de ap' },
  trarre: { pres: 'traggo trai trae traiamo traete traggono', impf: 'trae', fut: 'trarr', pp: 'tratto', pr: 'trass', ger: 'traendo',
    pre: 'dis at con ri sot es' },
  dolere: { pres: 'dolgo duoli duole doliamo dolete dolgono', fut: 'dorr', pp: 'doluto', pr: 'dols', aux: 'essere' },
  parere: { pres: 'paio pari pare paiamo parete paiono', fut: 'parr', pp: 'parso', pr: 'pars', aux: 'essere' },
  valere: { pres: 'valgo vali vale valiamo valete valgono', fut: 'varr', pp: 'valso', pr: 'vals', aux: 'essere' },
  parire: { pseudo: true, pres: 'paio pari pare pariamo parite paiono', pp: 'parso', pr: 'pars', aux: 'essere', pre: 'ap scom com s' },
  chiedere: { pp: 'chiesto', pr: 'chies', pre: 'ri' },
  rispondere: { pp: 'risposto', pr: 'rispos' },
  nascondere: { pp: 'nascosto', pr: 'nascos' },
  decidere: { pp: 'deciso', pr: 'decis' },
  uccidere: { pp: 'ucciso', pr: 'uccis' },
  dividere: { pp: 'diviso', pr: 'divis', pre: 'con' },
  perdere: { pp: 'perso', pp2: 'perduto', pr: 'pers' },
  mordere: { pp: 'morso', pr: 'mors' },
  spingere: { pp: 'spinto', pr: 'spins', pre: 're' },
  dipingere: { pp: 'dipinto', pr: 'dipins' },
  fingere: { pp: 'finto', pr: 'fins' },
  tingere: { pp: 'tinto', pr: 'tins' },
  giungere: { pp: 'giunto', pr: 'giuns', pre: 'ag rag sog' },
  pungere: { pp: 'punto', pr: 'puns' },
  ungere: { pp: 'unto', pr: 'uns' },
  stringere: { pp: 'stretto', pr: 'strins' },
  vincere: { pp: 'vinto', pr: 'vins', pre: 'con s' },
  friggere: { pp: 'fritto', pr: 'friss' },
  proteggere: { pp: 'protetto', pr: 'protess' },
  correggere: { pp: 'corretto', pr: 'corress' },
  distruggere: { pp: 'distrutto', pr: 'distruss' },
  succedere: { pp: 'successo', pr: 'success', aux: 'essere' },
  esplodere: { pp: 'esploso', pr: 'esplos', aux: 'essere' },
  muovere: { pp: 'mosso', pr: 'moss', pre: 'com ri s pro' },
  scuotere: { pp: 'scosso', pr: 'scoss' },
  conoscere: { pr: 'conobb', pre: 'ri' },
  crescere: { pr: 'crebb', aux: 'essere' },
  nascere: { pp: 'nato', pr: 'nacqu', aux: 'essere' },
  rendere: { pp: 'reso', pr: 'res', pre: 'ar' },
  tendere: { pp: 'teso', pr: 'tes', pre: 'at in es s pre con frain' },
  appendere: { pp: 'appeso', pr: 'appes' },
  spendere: { pp: 'speso', pr: 'spes' },
  difendere: { pp: 'difeso', pr: 'difes' },
  offendere: { pp: 'offeso', pr: 'offes' },
  sospendere: { pp: 'sospeso', pr: 'sospes' },
  dipendere: { pp: 'dipeso', pr: 'dipes', aux: 'essere' },
  assistere: { pp: 'assistito' }, resistere: { pp: 'resistito' }, insistere: { pp: 'insistito' },
  esistere: { pp: 'esistito', aux: 'essere' },
  piovere: { pr: 'piovv' },
});

// -ire verbs conjugated with -isc- (capisco). Entries can also set `isc: true`.
const ISC = new Set(('capire finire pulire guarire preferire starnutire costruire colpire spedire sparire impazzire ' +
  'dimagrire ingrandire stupire unire punire fiorire obbedire ubbidire suggerire restituire trasferire gestire agire ' +
  'reagire tradire ferire impedire garantire istruire distribuire sostituire digerire inserire arrossire tossire ' +
  'abolire chiarire definire favorire fornire gradire inghiottire smarrire stabilire ammonire ' +
  'arricchire impallidire intristire scolpire sgranchire').split(' '));

// verbs whose passato prossimo takes "essere" (entry.aux overrides)
const AUX_ESSERE = new Set(('andare venire essere stare uscire partire arrivare tornare ritornare entrare rientrare ' +
  'restare rimanere cadere scendere salire nascere morire diventare sembrare piacere dispiacere guarire svenire ' +
  'crescere succedere accadere capitare bastare mancare costare durare scappare sparire esplodere dimagrire ' +
  'ingrassare invecchiare riuscire apparire scomparire dipendere arrossire impazzire').split(' '));

// verbs with stressed -ìo (invio → invii): keep both i's
const STRESSED_I = new Set(['inviare', 'sciare', 'spiare', 'avviare', 'rinviare', 'deviare']);

const SPEC_FORM_KEYS = new Set(['pres', 'alt', 'impf', 'impf6', 'fut', 'fut2', 'pp', 'pp2', 'pr', 'pr2', 'cong', 'ger', 'imp', 'imp2pl']);

function prefixSpec(base, sp, pre) {
  const out = {};
  for (const [k, v] of Object.entries(sp)) {
    if (k === 'pre' || k === 'pseudo') continue;
    if (k === 'aux' && sp.auxNoPre) continue;
    if (k === 'imp' && /'/.test(v)) continue;                     // da'/fa'/di' → use 2sg present
    if (SPEC_FORM_KEYS.has(k) && typeof v === 'string' && v) out[k] = v.split(' ').map(w => (w === '-' ? w : pre + w)).join(' ');
    else out[k] = v;
  }
  if (base === 'fare') { const p = out.pres.split(' '); p[2] = pre + 'fà'; out.pres = p.join(' '); }
  return out;
}

const DERIVED = dict();
for (const [base, sp] of Object.entries(IRR)) {
  if (!sp.pre) continue;
  for (const pre of sp.pre.split(' ')) if (!IRR[pre + base]) DERIVED[pre + base] = prefixSpec(base, sp, pre);
}

function irregularSpec(inf) {
  const sp = IRR[inf];
  if (sp && !sp.pseudo) return sp;
  if (DERIVED[inf]) return DERIVED[inf];
  let m;
  if ((m = /^(.*)gliere$/.exec(inf))) {                         // togliere, scegliere, raccogliere, sciogliere
    const S = m[1];
    return { pres: `${S}lgo ${S}gli ${S}glie ${S}gliamo ${S}gliete ${S}lgono`, pp: S + 'lto', pr: S + 'ls' };
  }
  if ((m = /^(.*)durre$/.exec(inf))) {                          // tradurre, condurre, produrre, ridurre
    const S = m[1] + 'duc';
    return { pres: `${S}o ${S}i ${S}e ${S}iamo ${S}ete ${S}ono`, impf: S + 'e', fut: m[1] + 'durr', pp: m[1] + 'dotto', pr: m[1] + 'duss', ger: S + 'endo' };
  }
  return null;
}

/** Join an -are stem with an ending applying spelling rules (giochi, mangerò, studi, invii). */
function joinAre(S, e, inf) {
  const v = e[0];
  if (v === 'e' || v === 'i') {
    if (/[cg]$/.test(S)) return S + 'h' + e;                     // gioc + i → giochi, pag + erò → pagherò
    if (/[cg]i$/.test(S)) return S.slice(0, -1) + e;             // mangi + erò → mangerò, mangi + i → mangi
    if (v === 'i' && /i$/.test(S) && !STRESSED_I.has(inf)) return S.slice(0, -1) + e; // studi + i → studi
  }
  return S + e;
}

const PARA = new Map();

/**
 * Full conjugation table of an infinitive (no reflexive -si; see verbBaseOf).
 * Returns null for unknown shapes (e.g. an -rre verb without spec).
 */
export function conjugate(inf, iscFlag = false, ppOver = null) {
  const key = inf + (iscFlag ? '+isc' : '') + (ppOver ? '+' + ppOver : '');
  if (PARA.has(key)) return PARA.get(key);
  const sp = irregularSpec(inf) || {};
  const cls = inf.endsWith('are') ? 'are' : inf.endsWith('ere') ? 'ere' : inf.endsWith('ire') ? 'ire' : inf.endsWith('rre') ? 'rre' : null;
  if (!cls || (cls === 'rre' && !sp.pres) || inf.length < 4 || inf.includes(' ')) { PARA.set(key, null); return null; }
  const isc = cls === 'ire' && (iscFlag || sp.isc || ISC.has(inf));
  const S = inf.slice(0, -3);
  const J = cls === 'are' ? e => joinAre(S, e, inf) : e => S + e;
  const P = { inf, cls, isc };
  P.pres = sp.pres ? split(sp.pres)
    : cls === 'are' ? ['o', 'i', 'a', 'iamo', 'ate', 'ano'].map(J)
    : cls === 'ere' ? ['o', 'i', 'e', 'iamo', 'ete', 'ono'].map(J)
    : isc ? ['isco', 'isci', 'isce', 'iamo', 'ite', 'iscono'].map(J)
    : ['o', 'i', 'e', 'iamo', 'ite', 'ono'].map(J);
  P.alt = sp.alt ? split(sp.alt).map(w => (w === '-' ? null : w)) : null;
  const I = sp.impf || inf.slice(0, -2);                         // mangia, prende, dormi, face
  P.impf = sp.impf6 ? split(sp.impf6) : ['vo', 'vi', 'va', 'vamo', 'vate', 'vano'].map(e => I + e);
  const FS = sp.fut || (cls === 'are' ? joinAre(S, 'er', inf) : cls === 'ere' ? S + 'er' : S + 'ir');
  const futOf = st => ['ò', 'ai', 'à', 'emo', 'ete', 'anno'].map(e => st + e);
  const condOf = st => ['ei', 'esti', 'ebbe', 'emmo', 'este', 'ebbero'].map(e => st + e);
  P.fut = futOf(FS); P.cond = condOf(FS);
  P.fut2 = sp.fut2 ? futOf(sp.fut2) : null;
  P.cond2 = sp.fut2 ? condOf(sp.fut2) : null;
  if (sp.pr && sp.pr.includes(' ')) P.pr = split(sp.pr);
  else if (sp.pr) P.pr = [sp.pr + 'i', I + 'sti', sp.pr + 'e', I + 'mmo', I + 'ste', sp.pr + 'ero'];
  else P.pr = cls === 'are' ? ['ai', 'asti', 'ò', 'ammo', 'aste', 'arono'].map(J)
    : cls === 'ire' ? ['ii', 'isti', 'ì', 'immo', 'iste', 'irono'].map(J)
    : ['ei', 'esti', 'é', 'emmo', 'este', 'erono'].map(J);
  P.pr2 = sp.pr2 ? split(sp.pr2).map(w => (w === '-' ? null : w))
    : (cls === 'ere' && !sp.pr) ? ['etti', null, 'ette', null, null, 'ettero'].map(e => e && S + e) : null;
  if (sp.cong) P.cong = split(sp.cong);
  else if (sp.pres) {
    const s1 = P.pres[0].replace(/o$/, ''), p1 = P.pres[3];
    P.cong = [s1 + 'a', s1 + 'a', s1 + 'a', p1, p1.replace(/iamo$/, 'iate'), s1 + 'ano'];
  } else if (cls === 'are') P.cong = ['i', 'i', 'i', 'iamo', 'iate', 'ino'].map(J);
  else if (isc) P.cong = ['isca', 'isca', 'isca', 'iamo', 'iate', 'iscano'].map(J);
  else P.cong = ['a', 'a', 'a', 'iamo', 'iate', 'ano'].map(J);
  P.congImpf = ['ssi', 'ssi', 'sse', 'ssimo', 'ste', 'ssero'].map(e => (sp.ci || I) + e);
  if (sp.imp === '') { P.imp2 = []; P.imp1pl = null; P.imp2pl = null; }
  else {
    P.imp2 = sp.imp ? split(sp.imp) : [cls === 'are' ? J('a') : P.pres[1]];
    P.imp1pl = P.pres[3];
    P.imp2pl = sp.imp2pl || P.pres[4];
  }
  P.ger = sp.ger || (cls === 'are' ? S + 'ando' : S + 'endo');
  const pp = (ppOver && norm(ppOver)) || sp.pp || (cls === 'are' ? S + 'ato' : cls === 'ire' ? S + 'ito' : /c$/.test(S) ? S + 'iuto' : S + 'uto');
  const ppf = p => (/o$/.test(p) ? [p, p.slice(0, -1) + 'a', p.slice(0, -1) + 'i', p.slice(0, -1) + 'e'] : [p, p, p, p]);
  P.pp = ppf(pp);
  P.pp2 = sp.pp2 ? ppf(sp.pp2) : null;
  P.aux = sp.aux || (AUX_ESSERE.has(inf) ? 'essere' : 'avere');
  PARA.set(key, P);
  return P;
}

/** Strip a reflexive -si: lavarsi → lavare, sedersi → sedere, tradursi → tradurre. */
function verbBaseOf(w) {
  if (/(du|po|tra)rsi$/.test(w)) return { inf: w.slice(0, -2) + 're', refl: true };
  if (/[aei]rsi$/.test(w)) return { inf: w.slice(0, -2) + 'e', refl: true };
  return { inf: w, refl: false };
}

// rank weights (lower = more likely reading of an ambiguous form)
const R = { pres: 0, inf: 0, ger: 1, part: 1, impf: 1, fut: 1, pr: 2, imp: 3, cond: 4, cong: 5, congImpf: 6 };

/** Every [form, features, rank] of a single-word infinitive. */
export function verbForms(word, iscFlag = false, ppOver = null) {
  const { inf } = verbBaseOf(word);
  const P = conjugate(inf, iscFlag, ppOver);
  const out = [[word, F({ mood: 'inf' }), R.inf]];
  if (inf !== word) out.push([inf, F({ mood: 'inf' }), R.inf]);
  if (!P) return out;
  const six = (arr, tense, mood, r) => arr && arr.forEach((w, i) => w && out.push([w, F({ tense, mood, person: PN[i][0], number: PN[i][1] }), r + i * 0.01]));
  six(P.pres, 'pres', 'ind', R.pres);
  six(P.alt, 'pres', 'ind', R.pres + 0.5);
  six(P.impf, 'past', 'ind', R.impf);
  six(P.pr, 'past', 'ind', R.pr);
  six(P.pr2, 'past', 'ind', R.pr + 0.3);
  six(P.fut, 'fut', 'ind', R.fut);
  six(P.fut2, 'fut', 'ind', R.fut + 0.3);
  six(P.cond, null, 'ind', R.cond);
  six(P.cond2, null, 'ind', R.cond + 0.3);
  six(P.cong, 'pres', null, R.cong);
  six(P.congImpf, null, null, R.congImpf);
  for (const w of P.imp2) out.push([w, F({ mood: 'imp', person: 2, number: 'sg' }), R.imp]);
  if (P.imp1pl) out.push([P.imp1pl, F({ mood: 'imp', person: 1, number: 'pl' }), R.imp + 0.1]);
  if (P.imp2pl) out.push([P.imp2pl, F({ mood: 'imp', person: 2, number: 'pl' }), R.imp + 0.1]);
  out.push([P.ger, F({ mood: 'ger' }), R.ger]);
  const pp = (arr, r) => arr && [['m', 'sg'], ['f', 'sg'], ['m', 'pl'], ['f', 'pl']].forEach(([g, n], i) =>
    out.push([arr[i], F({ tense: 'past', mood: 'part', gender: g, number: n }), r]));
  pp(P.pp, R.part); pp(P.pp2, R.part + 0.3);
  // truncated infinitive (aver mangiato, esser stato, far vedere)
  if (CORE_VERBS.includes(inf)) out.push([inf.slice(0, -1), F({ mood: 'inf' }), R.inf + 0.5]);
  return out;
}

// ============================================================== closed classes

// subject / object pronouns → features
const PRONOUNS = dict({
  io: { person: 1, number: 'sg' }, me: { person: 1, number: 'sg' }, mi: { person: 1, number: 'sg' },
  tu: { person: 2, number: 'sg' }, te: { person: 2, number: 'sg' }, ti: { person: 2, number: 'sg' },
  lui: { person: 3, number: 'sg', gender: 'm' }, egli: { person: 3, number: 'sg', gender: 'm' }, esso: { person: 3, number: 'sg', gender: 'm' },
  lei: { person: 3, number: 'sg', gender: 'f' }, ella: { person: 3, number: 'sg', gender: 'f' }, essa: { person: 3, number: 'sg', gender: 'f' },
  noi: { person: 1, number: 'pl' }, ci: { person: 1, number: 'pl' }, ce: { person: 1, number: 'pl' },
  voi: { person: 2, number: 'pl' }, vi: { person: 2, number: 'pl' }, ve: { person: 2, number: 'pl' },
  loro: { person: 3, number: 'pl' }, essi: { person: 3, number: 'pl', gender: 'm' }, esse: { person: 3, number: 'pl', gender: 'f' },
  lo: { person: 3, number: 'sg', gender: 'm' }, la: { person: 3, number: 'sg', gender: 'f' },
  li: { person: 3, number: 'pl', gender: 'm' }, le: { person: 3, gender: 'f' }, gli: { person: 3 },
  si: { person: 3 }, sé: { person: 3 }, ne: {},
});
const SUBJECTS = dict({ io: [1, 'sg'], tu: [2, 'sg'], lui: [3, 'sg'], lei: [3, 'sg'], noi: [1, 'pl'], voi: [2, 'pl'], loro: [3, 'pl'], egli: [3, 'sg'], ella: [3, 'sg'] });
const CLITICS = new Set(['mi', 'ti', 'si', 'ci', 'vi', 'lo', 'la', 'li', 'le', 'gli', 'ne', 'me', 'te', 'se', 'ce', 've',
  'glielo', 'gliela', 'glieli', 'gliele', 'gliene', "m'", "t'", "s'", "c'", "v'", "l'", "n'"]);
const ENCLITICS = (() => {
  const single = ['mi', 'ti', 'si', 'ci', 'vi', 'lo', 'la', 'li', 'le', 'gli', 'ne'];
  const second = ['lo', 'la', 'li', 'le', 'ne'];
  const combos = [];
  for (const a of ['me', 'te', 'se', 'ce', 've', 'glie']) for (const b of second) combos.push(a + b);
  combos.push('sene', 'cene');
  return [...combos, ...single].sort((a, b) => b.length - a.length);
})();

const DEF_ART = dict({ il: ['m', 'sg'], lo: ['m', 'sg'], la: ['f', 'sg'], "l'": [null, 'sg'], i: ['m', 'pl'], gli: ['m', 'pl'], le: ['f', 'pl'] });
const INDEF_ART = dict({ un: ['m', 'sg'], uno: ['m', 'sg'], una: ['f', 'sg'], "un'": ['f', 'sg'] });
const ALWAYS_ART = new Set(['il', 'i', 'un', "un'"]);
const AMBIG_ART = new Set(['la', 'lo', 'le', 'gli', "l'", 'uno', 'una']);

// articulated prepositions → [base preposition, gender, number]
const ART_PREP = dict();
for (const [prep, st] of [['di', 'de'], ['a', 'a'], ['da', 'da'], ['in', 'ne'], ['su', 'su']]) {
  for (const [suf, g, n] of [['l', 'm', 'sg'], ['llo', 'm', 'sg'], ['lla', 'f', 'sg'], ["ll'", null, 'sg'], ['i', 'm', 'pl'], ['gli', 'm', 'pl'], ['lle', 'f', 'pl']])
    ART_PREP[st + suf] = [prep, g, n];
}
ART_PREP.col = ['con', 'm', 'sg']; ART_PREP.coi = ['con', 'm', 'pl'];

// elided / euphonic forms → base lemma(s) to look up
const ALIASES = dict({
  "dov'": ['dove'], "com'": ['come'], "cos'": ['cosa'], "quand'": ['quando'], "quest'": ['questo', 'questa'],
  "quell'": ['quello', 'quella'], "bell'": ['bello', 'bella'], "anch'": ['anche'], "senz'": ['senza'], "d'": ['di'],
  "c'": ['ci'], "m'": ['mi'], "t'": ['ti'], "s'": ['si'], "v'": ['vi'], "n'": ['ne'], "nessun'": ['nessuna'],
  "tutt'": ['tutto'], "mezz'": ['mezzo'], "sant'": ['santo'], "po'": ['poco'], ad: ['a'], ed: ['e'], od: ['o'],
  "l'": ['lo', 'la'], "un'": ['una'], "gl'": ['gli'], "ch'": ['che'], "qual'": ['quale'], "buon'": ['buona'],
  "quant'": ['quanto'],
});

const NUM_WORDS = dict({ zero: 0, uno: 1, una: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10,
  undici: 11, dodici: 12, tredici: 13, quattordici: 14, quindici: 15, sedici: 16, diciassette: 17, diciotto: 18,
  diciannove: 19, venti: 20, trenta: 30, quaranta: 40, cinquanta: 50, sessanta: 60, settanta: 70, ottanta: 80,
  novanta: 90, cento: 100, mille: 1000 });

const PREPS = new Set(['a', 'ad', 'di', "d'", 'da', 'in', 'con', 'su', 'per', 'tra', 'fra']);
const DET_SG = new Set(['il', 'lo', 'la', "l'", 'un', 'uno', 'una', "un'", 'questo', 'questa', "quest'", 'quello', 'quella', 'quel',
  "quell'", 'mio', 'mia', 'tuo', 'tua', 'suo', 'sua', 'nostro', 'nostra', 'vostro', 'vostra', 'ogni', 'qualche', 'nessun',
  'nessuna', 'quale', 'che']);
const DET_PL = new Set(['i', 'gli', 'le', 'questi', 'queste', 'quelli', 'quelle', 'quei', 'quegli', 'miei', 'mie', 'tuoi', 'tue',
  'suoi', 'sue', 'nostri', 'nostre', 'vostri', 'vostre', 'tanti', 'tante', 'molti', 'molte', 'pochi', 'poche', 'alcuni',
  'alcune', 'tutti', 'tutte', 'altri', 'altre', 'troppi', 'troppe', 'quanti', 'quante', 'quali', 'diversi', 'vari', 'parecchi',
  ...Object.keys(NUM_WORDS).filter(w => NUM_WORDS[w] > 1)]);
for (const [w, [, , n]] of Object.entries(ART_PREP)) (n === 'pl' ? DET_PL : DET_SG).add(w);
// short adverbs allowed between an auxiliary and its participle ("ho già mangiato")
// reflexive proclitics → [person, number] of the verb they belong to
const REFL_CLITIC = dict({ mi: [1, 'sg'], ti: [2, 'sg'], si: [3, null], ci: [1, 'pl'], vi: [2, 'pl'],
  "m'": [1, 'sg'], "t'": [2, 'sg'], "s'": [3, null], "c'": [1, 'pl'], "v'": [2, 'pl'] });
const ADV_BETWEEN = new Set(['già', 'appena', 'mai', 'ancora', 'più', 'sempre', 'anche', 'proprio', 'tanto', 'molto', 'poco', 'bene', 'tutto', 'subito', 'davvero']);

// elided words after which a bare 'e' is the verb è ("dov'e", "com'e", "c'e")
// unknown words in -i that are not plural nouns (for R10 "sei anni" vs "sei qui")
// words that open a new clause (R17 looks back for a finite verb only up to one of these)
const CLAUSE_BREAK = new Set(['e', 'ed', 'o', 'oppure', 'ma', 'però', 'che', 'quando', 'mentre', 'se', 'perché', 'perche',
  'poi', 'dove', 'come', 'chi', 'cosa', 'finché', 'siccome', 'poiché', 'quindi', 'allora']);
const NOT_PLURAL_I = new Set(['oggi', 'ieri', 'lunedi', 'martedi', 'mercoledi', 'giovedi', 'venerdi', 'quasi', 'pari', 'dispari']);
const ELIDED_BEFORE_E = new Set(["dov'", "com'", "cos'", "quand'", "quant'", "c'"]);
// verbs whose 'ci' is "to us" even with essere ("ci è piaciuto", "ci è successo")
const DATIVE_VERBS = new Set(['piacere', 'dispiacere', 'sembrare', 'mancare', 'servire', 'succedere', 'capitare', 'bastare']);

const CORE_VERBS = ['essere', 'avere', 'stare', 'fare', 'andare', 'volere', 'potere', 'dovere', 'sapere', 'sentire', 'venire', 'dare', 'dire', 'piacere'];

// Entry-independent knowledge of core verbs (for auxiliaries and context rules):
// form → [{lemma, f, r}]. Built lazily once per module.
let CORE = null, PP_HINT = null;
function core() {
  if (CORE) return CORE;
  CORE = new Map();
  for (const lemma of CORE_VERBS) for (const [w, f, r] of verbForms(lemma)) {
    if (!CORE.has(w)) CORE.set(w, []);
    CORE.get(w).push({ lemma, f, r });
  }
  // participles of every verb with an irregular spec (fatto, preso, rotto, …)
  PP_HINT = new Set();
  for (const inf of [...Object.keys(IRR), ...Object.keys(DERIVED)]) {
    const P = conjugate(inf);
    if (P) { P.pp.forEach(w => PP_HINT.add(w)); P.pp2 && P.pp2.forEach(w => PP_HINT.add(w)); }
  }
  return CORE;
}

/** Core-verb readings of a word, tolerating a missing/apostrophe accent (e' → è, puo → può). */
function coreHint(w) {
  const c = core();
  let h = c.get(w);
  if (h) return h;
  // "e'" (apostrophe as accent) or a word of 3+ letters missing its final accent;
  // never 2-letter words (da ≠ dà, la ≠ là)
  const apos = w.endsWith("'");
  const s = apos ? w.slice(0, -1) : w;
  if (!apos && s.length < 3) return null;
  const v = s.slice(-1), acc = { a: 'à', e: 'è', i: 'ì', o: 'ò', u: 'ù' }[v];
  if (acc) h = c.get(s.slice(0, -1) + acc) || (v === 'e' ? c.get(s.slice(0, -1) + 'é') : null);
  return h || null;
}

// ============================================================== lexicon

/**
 * Build the lexicon from symbol entries (the registry ALL array).
 * Every surface form is generated once and indexed: form → analyses.
 */
export function buildLexicon(entries = []) {
  const index = new Map();    // single word form → Analysis[]
  const mw = new Map();       // 'w1 w2 …' → Analysis[]
  const mwFirst = new Set();
  let mwMax = 1;
  const byId = new Map();
  let artDef = null, artIndef = null;
  core();

  // Analysis = { e: entry, b: base (lemma or synonym, normalized), f: features, r: rank weight, k: 'lemma'|'syn'|'form' }
  function add(form, a) {
    const key = form.includes(' ') || /'./.test(form) ? formKey(form) : form;
    if (!key) return;
    const multi = key.includes(' ');
    const map = multi ? mw : index;
    let list = map.get(key);
    if (!list) { list = []; map.set(key, list); }
    const fk = fkey(a.f);
    for (const o of list) if (o.e === a.e && fkey(o.f) === fk) { if (a.r < o.r) o.r = a.r; return; }
    list.push(a);
    if (multi) {
      const n = key.split(' ').length;
      if (n > mwMax) mwMax = n;
      mwFirst.add(key.slice(0, key.indexOf(' ')));
    }
  }

  for (const e of entries) {
    if (!e || typeof e.lemma !== 'string' || !e.lemma.trim()) continue;
    byId.set(e.id, e);
    const lemma = norm(e.lemma).trim();
    const bases = [lemma, ...(e.synonyms || []).map(s => norm(s).trim()).filter(Boolean)];
    bases.forEach((b, i) => {
      const isLemma = i === 0;
      for (const [form, f, r] of formsOf(e, b, isLemma)) {
        const k = form === b ? (isLemma ? 'lemma' : 'syn') : 'form';
        add(norm(form), { e, b, f, r, k });
      }
    });
    if (e.pos === 'art') {
      for (const b of bases) {
        if (DEF_ART[b] && !artDef) artDef = e;
        if (INDEF_ART[b] && !artIndef) artIndef = e;
      }
    }
  }

  // ---------------------------------------------------------- lookup of one word

  const cache = new Map();
  let foldIndex = null;
  function folded() {
    if (foldIndex) return foldIndex;
    foldIndex = new Map();
    for (const [k, list] of index) {
      const fk = fold(k);
      if (!foldIndex.has(fk)) foldIndex.set(fk, []);
      foldIndex.get(fk).push(...list);
    }
    return foldIndex;
  }

  function withFeatures(list, over) {
    return list.map(a => ({ ...a, f: F({ ...a.f, ...over }) }));
  }

  /** Enclitic analysis: lavarmi → lavare, aiutami → aiuta (imp), dammi → da' (imp), lavandosi → lavando. */
  function enclitic(w) {
    for (const c of ENCLITICS) {
      if (!w.endsWith(c) || w.length < c.length + 2) continue;
      const rest = w.slice(0, -c.length);
      const out = [];
      if (rest.endsWith('r')) for (const inf of [rest + 'e', rest + 're']) for (const a of index.get(inf) || []) if (a.f.mood === 'inf') out.push(a);
      for (const a of [...(index.get(rest) || []), ...(index.get(rest + "'") || [])]) if (a.f.mood === 'imp' || a.f.mood === 'ger') out.push(a);
      // da' + mi → dammi, fa' + lo → fallo, di' + mi → dimmi
      if (c !== 'gli' && !c.startsWith('glie') && rest.length >= 3 && rest.endsWith(c[0]) && rest[rest.length - 2] !== c[0]) {
        const b = rest.slice(0, -1);
        for (const a of [...(index.get(b + "'") || []), ...(index.get(b) || [])]) if (a.f.mood === 'imp') out.push(a);
      }
      if (out.length) return out;
    }
    return [];
  }

  const ACC = dict({ a: ['à'], e: ['è', 'é'], i: ['ì'], o: ['ò'], u: ['ù'] });

  /** All analyses of a normalized single word (cached). */
  function cands(w) {
    let res = cache.get(w);
    if (res) return res;
    res = [...(index.get(w) || [])];
    if (ART_PREP[w]) {                                           // del → di (+ article features)
      const [p, g, n] = ART_PREP[w];
      res.push(...withFeatures((index.get(p) || []).filter(a => a.e.pos === 'prep'), { gender: g, number: n }));
    }
    if (ALIASES[w] && !res.length) for (const b of ALIASES[w]) res.push(...(index.get(b) || []));
    if (!CLITICS.has(w) && !DEF_ART[w] && !INDEF_ART[w]) {
      // enclitic readings are added even when the word is a known form: lavati = pp / lava+ti
      if (w.length > 4) for (const a of enclitic(w)) if (!res.includes(a)) res.push(a);
    }
    if (!res.length && !CLITICS.has(w) && !DEF_ART[w] && !INDEF_ART[w]) {
      // closing quote / apostrophe used as accent: perche' → perché, e' → è, po' → po
      if (w.endsWith("'")) {
        const s = w.slice(0, -1), v = s.slice(-1);
        for (const acc of ACC[v] || []) res.push(...(index.get(s.slice(0, -1) + acc) || []));
        if (!res.length) res.push(...(index.get(s) || []));
      }
      // missing final accent: perche → perché, citta → città, puo → può, piu → più
      if (!res.length && w.length >= 3 && ACC[w.slice(-1)]) for (const acc of ACC[w.slice(-1)]) res.push(...(index.get(w.slice(0, -1) + acc) || []));
      if (!res.length && w.length >= 3) res.push(...(folded().get(fold(w)) || []));
    }
    if (cache.size > 5000) cache.clear();
    cache.set(w, res);
    return res;
  }

  function numCands(digits) {
    const n = Number(digits.replace(',', '.'));
    let res = index.get(digits) || [];
    if (!res.length) {
      const word = Object.keys(NUM_WORDS).find(k => NUM_WORDS[k] === n);
      if (word) res = index.get(word) || [];
    }
    return withFeatures(res, { number: n === 1 ? 'sg' : 'pl' });
  }

  // ---------------------------------------------------------- analyze

  const isVerbish = t => t && t.kind === 'word' && (t.cands.some(a => a.e.pos === 'verb') || !!t.hint || (t.cands.length === 0 && PP_HINT.has(t.norm)));
  const hasNominal = t => t && t.cands.some(a => a.e.pos !== 'verb' && a.e.pos !== 'art');
  const isParticiple = t => t && t.kind === 'word' && (
    t.cands.some(a => a.f.mood === 'part') || (t.hint && t.hint.some(h => h.f.mood === 'part')) ||
    (t.cands.length === 0 && (PP_HINT.has(t.norm) || (t.norm.length > 4 && /[aiu]t[oaie]$/.test(t.norm)))));
  const isGerund = t => t && t.kind === 'word' && (
    t.cands.some(a => a.f.mood === 'ger') || (t.hint && t.hint.some(h => h.f.mood === 'ger')) ||
    (t.cands.length === 0 && /(ando|endo)(mi|ti|si|ci|vi|lo|la|li|le|gli|ne)?$/.test(t.norm)));
  const hintLemma = (t, lemmas) => t && t.hint && t.hint.some(h => lemmas.includes(h.lemma));
  const ppOf = (t, lemma) => t && t.hint && t.hint.some(h => h.lemma === lemma && h.f.mood === 'part');
  /** Auxiliary of a verb reading: the entry's own, the conjugation table's, or essere for -rsi. */
  const auxOf = a => {
    if (a.e.aux) return a.e.aux;
    const { inf, refl } = verbBaseOf(a.b.split(' ')[0]);
    if (refl || a.e.reflexive) return 'essere';
    const P = conjugate(inf, !!a.e.isc);
    return (P && P.aux) || 'avere';
  };
  /** Finite readings (person + number) of a word, from its entries and the core verb table. */
  const finiteOf = t => [
    ...t.cands.filter(a => a.e.pos === 'verb').map(a => ({ lemma: verbLemma(a), f: a.f })),
    ...(t.hint || []),
  ].filter(h => h.f.person && h.f.mood !== 'imp' && h.f.mood !== 'part' && h.f.mood !== 'inf' && h.f.mood !== 'ger');
  /** Nearest word before W[i], skipping 'non'. */
  const beforeNon = (W, i) => { let k = i - 1; while (k >= 0 && W[k].kind === 'word' && W[k].norm === 'non') k--; return k >= 0 ? W[k] : null; };

  /**
   * "Il letto è pulito", "le mani sono pulite": essere + participle of an avere verb that is
   * also an adjective is a state, not a passato prossimo (which would need "ha pulito").
   * Reflexive uses ("mi sono pulito") and essere verbs stay compound tenses.
   */
  function statePredicate(W, i, auxA, p) {
    if (auxA.some(h => h.lemma === 'avere') || !p.cands.some(a => a.e.pos === 'adj')) return false;
    if (p.cands.some(a => a.e.pos === 'verb' && a.f.mood === 'part' && auxOf(a) === 'essere')) return false;
    const b = beforeNon(W, i);
    return !(b && b.kind === 'word' && REFL_CLITIC[b.norm]);
  }

  /**
   * Is ci/c'/ce at W[i] existential/locative (no 'noi' symbol)? True before essere
   * (c'è, ci sono, c'era, ci sarà), before l'/n' + avere/essere (ce l'ho, ce n'è), and before
   * a verb that is neither 1pl nor 3rd person (ci vado, ci sei?). 'Noi' stays for
   * "ci vediamo", "ci ha fatto ridere", "ci piace", "ci siamo lavati".
   */
  function locativeCi(W, i) {
    const n = W[i + 1];
    if (!n || n.kind !== 'word') return false;
    if (n.norm === "l'" || n.norm === "n'" || n.norm === 'ne') {
      const v = W[i + 2];
      return !!v && v.kind === 'word' && finiteOf(v).some(h => h.lemma === 'avere' || h.lemma === 'essere');
    }
    if (n.isClitic || CLITICS.has(n.norm)) return false;
    const fin = finiteOf(n);
    if (!fin.length) return false;
    const is1pl = h => h.f.person === 1 && h.f.number === 'pl';
    if (fin.some(h => h.lemma === 'essere')) {
      if (n.role !== 'aux') return true;                          // c'è, ci sono, c'era, ci sarà, ci siamo!
      // compound with essere: "ci siamo lavati" (reflexive noi), "ci è piaciuto" (to us)
      const tgt = W.slice(i + 2, i + 5).find(x => x.compound && x.compound.aux === n);
      const dative = tgt && (hintLemma(tgt, ['piacere']) || tgt.cands.some(a => a.e.pos === 'verb' && DATIVE_VERBS.has(verbLemma(a))));
      return !(fin.some(is1pl) || dative);
    }
    return !fin.some(h => is1pl(h) || h.f.person === 3);
  }

  function analyze(text) {
    const src = String(text ?? '');
    const raw = tokenize(src);
    const T = raw.map(t => ({
      ...t, role: null, compound: null, negated: false, negImp: false, isClitic: false,
      cands: t.kind === 'word' ? cands(t.norm) : t.kind === 'number' ? numCands(t.norm) : [],
      hint: t.kind === 'word' ? coreHint(t.norm) : null,
    }));

    // 1. multiword lemmas/forms, longest match first (sedia a rotelle, fa male, per favore)
    const W = [];
    for (let i = 0; i < T.length; i++) {
      const t = T[i];
      if (t.kind === 'word' && mwFirst.has(t.norm)) {
        const keys = [t.norm];
        let j = i;
        while (keys.length < mwMax) {
          const n = T[j + 1];
          if (!n || n.kind !== 'word' || src.slice(T[j].end, n.start).trim() !== '') break;
          j++; keys.push(n.norm);
        }
        let hit = 0;
        for (let n = keys.length; n >= 2 && !hit; n--) if (mw.has(keys.slice(0, n).join(' '))) hit = n;
        if (hit) {
          const last = T[i + hit - 1], k = keys.slice(0, hit).join(' ');
          let hint = null;
          for (let q = i; q < i + hit && !hint; q++) hint = T[q].hint;
          W.push({ ...t, text: src.slice(t.start, last.end), end: last.end, norm: k, cands: mw.get(k), multi: true, hint });
          i += hit - 1;
          continue;
        }
      }
      W.push(t);
    }

    // 1b. "dov'e", "com'e", "c'e": an unaccented 'e' right after an elided question word
    //     (or c') is the verb è, never the conjunction (children often omit accents).
    for (let i = 1; i < W.length; i++) {
      const t = W[i], p = W[i - 1];
      if (t.kind !== 'word' || t.norm !== 'e' || p.kind !== 'word' || !ELIDED_BEFORE_E.has(p.norm) || p.end !== t.start) continue;
      const e3 = (index.get('è') || []).filter(a => a.e.pos === 'verb' && a.f.person === 3 && a.f.number === 'sg');
      t.cands = e3;
      t.hint = core().get('è');
    }

    // 2. articles vs clitic pronouns.
    //    il/i/un/un' are always articles. la/lo/le/gli/l' are articles unless the next word
    //    is only a verb ("la mangio", "lo so", "gli do", "l'ho visto") or nothing follows.
    //    uno/una are articles only before a noun-like word ("uno zio" vs "uno, due, tre").
    //    Articles keep only 'art' entries; clitics never show the article symbol.
    for (let i = 0; i < W.length; i++) {
      const t = W[i];
      if (t.kind !== 'word' || t.multi) continue;
      let article = false;
      if (ALWAYS_ART.has(t.norm)) article = true;
      else if (AMBIG_ART.has(t.norm)) {
        const n = W[i + 1];
        article = !!n && n.kind === 'word' && !CLITICS.has(n.norm) && !(isVerbish(n) && !hasNominal(n));
        if (n && n.kind === 'number') article = true;
        // uno/una: article only before a noun/adjective or an unknown word ("uno due tre", "ne voglio una")
        if (t.norm === 'uno' || t.norm === 'una') {
          article = !!n && n.kind === 'word' && (n.cands.length
            ? n.cands.some(a => !['verb', 'number', 'art', 'prep', 'conj', 'neg'].includes(a.e.pos))
            : !isVerbish(n));
        }
      }
      if (article) {
        t.role = 'article';
        let c = t.cands.filter(a => a.e.pos === 'art');
        const fam = DEF_ART[t.norm] ? [artDef, DEF_ART[t.norm]] : INDEF_ART[t.norm] ? [artIndef, INDEF_ART[t.norm]] : null;
        if (!c.length && fam && fam[0]) c = [{ e: fam[0], b: t.norm, f: F({ gender: fam[1][0], number: fam[1][1] }), r: 0, k: 'form' }];
        // Elided l' has no gender of its own: take it from the noun/adjective that follows
        // (l'acqua → f, l'ospedale → m), so the article symbol can show it.
        if (t.norm === "l'") {
          const n = W[i + 1];
          const nom = n && n.kind === 'word' && (n.cands || []).find(a => ['noun', 'person', 'adj'].includes(a.e.pos) && a.f && a.f.gender);
          if (nom) c = c.map(a => ({ ...a, f: { ...a.f, gender: nom.f.gender } }));
        }
        t.cands = c;
      } else if (AMBIG_ART.has(t.norm)) {
        // clitic pronoun (la mangio) or pronoun/number (ne voglio uno): never the article symbol
        t.isClitic = CLITICS.has(t.norm);
        t.cands = t.cands.filter(a => a.e.pos !== 'art');
      } else if (CLITICS.has(t.norm)) {
        t.isClitic = true;
        // "si" not followed by a verb is probably "sì" typed without accent
        if (t.norm === 'si' && !t.cands.length && !isVerbish(W[i + 1])) t.cands = cands('sì');
      }
    }

    // 3. compound tenses: avere/essere + participle (ho mangiato, sono andata,
    //    sono stato operato), stare + gerund (sto mangiando). The auxiliary gets role 'aux'.
    for (let i = 0; i < W.length; i++) {
      const t = W[i];
      if (t.kind !== 'word' || t.role || !t.hint || t.multi) continue;
      const auxA = t.hint.filter(h => (h.lemma === 'avere' || h.lemma === 'essere' || h.lemma === 'stare') && h.f.mood !== 'part' && h.f.mood !== 'imp');
      if (!auxA.length) continue;
      let j = i + 1, skipped = 0;
      while (W[j] && W[j].kind === 'word' && ADV_BETWEEN.has(W[j].norm) && skipped < 2) { j++; skipped++; }
      const p = W[j];
      if (!p || p.kind !== 'word') continue;
      const perfect = auxA.some(h => h.lemma !== 'stare') && isParticiple(p) && !statePredicate(W, i, auxA, p);
      if (perfect) {
        let target = p;
        const q = W[j + 1];
        // passive: sono stato operato → "stato" is a second auxiliary
        if (ppOf(p, 'essere') && q && q.kind === 'word' && isParticiple(q) && !ppOf(q, 'essere')) { p.role = 'aux'; target = q; }
        t.role = 'aux';
        target.compound = { aux: t, kind: 'perf', auxA: auxA.filter(h => h.lemma !== 'stare') };
      } else if (auxA.some(h => h.lemma === 'stare') && isGerund(p)) {
        t.role = 'aux';
        p.compound = { aux: t, kind: 'prog', auxA: auxA.filter(h => h.lemma === 'stare') };
      }
    }

    // 3b. ci / c' / ce are 'noi' (us) only as the object of a 1pl or 3rd-person verb
    //     ("ci vediamo", "il clown ci ha fatto ridere", "ci piace"). Existential / locative
    //     ci shows no symbol: c'è, ci sono, c'era, ci sarà, ce n'è, ce l'ho, ci vado.
    for (let i = 0; i < W.length; i++) {
      const t = W[i];
      if (t.kind !== 'word' || !(t.norm === 'ci' || t.norm === "c'" || t.norm === 'ce') || t.multi) continue;
      if (locativeCi(W, i)) { t.cands = []; t.isClitic = true; t.locative = true; }
    }

    // 4. negation: 'non' → role 'neg'; the next verb (skipping clitics and auxiliaries) is negated
    for (let i = 0; i < W.length; i++) {
      const t = W[i];
      if (t.kind !== 'word' || t.norm !== 'non') continue;
      t.role = 'neg';
      let j = i + 1;
      // skip clitics, auxiliaries and an adverb right after an auxiliary ("non è ancora venuto")
      while (W[j] && W[j].kind === 'word' && (W[j].isClitic || W[j].role === 'aux' ||
        (ADV_BETWEEN.has(W[j].norm) && W[j - 1].role === 'aux'))) j++;
      const v = W[j];
      if (v && v.kind === 'word' && (isVerbish(v) || v.compound)) {
        v.negated = true;
        const prev = W[i - 1];
        // negative imperative: "Non mangiare!" at clause start (or after "tu")
        v.negImp = !prev || prev.kind === 'punct' || prev.norm === 'tu';
      }
    }

    // 5. context ranking and final matches
    return W.map((t, i) => {
      const out = { text: t.text, start: t.start, end: t.end, kind: t.kind, matches: [], role: t.role };
      if (t.kind === 'punct' || !t.cands.length) return out;
      out.matches = rank(W, i, t);
      return out;
    });
  }

  const verbLemma = a => verbBaseOf(a.b.split(' ')[0]).inf;
  const presSg = a => a.e.pos === 'verb' && a.f.tense === 'pres' && a.f.mood === 'ind' && a.f.number === 'sg' && (a.f.person === 1 || a.f.person === 3);
  const presSg2 = a => a.e.pos === 'verb' && a.f.tense === 'pres' && a.f.mood === 'ind' && a.f.number === 'sg' && a.f.person === 2;

  /** Previous token, only if it is a word or number directly before (no punctuation between). */
  const prevTok = (W, i) => (i > 0 && W[i - 1].kind !== 'punct' ? W[i - 1] : null);

  /** Subject pronoun before the verb (skipping clitics, 'non', auxiliaries): [person, number] or null. */
  function subjectOf(W, i) {
    for (let j = i - 1, steps = 0; j >= 0 && steps < 4; j--, steps++) {
      const t = W[j];
      if (t.kind !== 'word') return null;
      if (SUBJECTS[t.norm]) return SUBJECTS[t.norm];
      if (!(t.isClitic || t.norm === 'non' || t.role === 'aux' || ADV_BETWEEN.has(t.norm))) return null;
    }
    return null;
  }

  /**
   * Number of a 3rd-person noun subject just before the verb ("le mie amiche sono") or of a
   * predicate just after it ("sono stanchi"): {n, subject, person?} | null. Only unambiguous
   * nouns/adjectives count. A coordinated subject ("mamma e papà sono", "io e la mamma
   * andiamo") is plural; a subject number the verb has no 3rd-person form for ("sono" is
   * never 3sg) falls through to the predicate after the verb.
   */
  function nounAgreement(W, i) {
    const numOf = t => {
      const ns = t.cands.filter(a => a.e.pos === 'noun' || a.e.pos === 'adj' || (a.e.pos === 'person' && !PRONOUNS[norm(a.e.lemma)]));
      if (!ns.length || t.cands.some(a => a.e.pos === 'verb')) return undefined;
      const nums = new Set(ns.map(a => a.f.number));
      return nums.size === 1 ? [...nums][0] : null;
    };
    // Number given by the determiner just before W[j] ("le infermiere": infermiere is sg m / pl f).
    const detNum = j => {
      const d = j > 0 ? W[j - 1] : null;
      if (!d || d.kind !== 'word' || (d.isClitic && d.role !== 'article')) return null;
      if (DET_PL.has(d.norm)) return 'pl';
      if (DET_SG.has(d.norm)) return 'sg';
      return null;
    };
    const isDet = d => d && d.kind === 'word' && (d.role === 'article' || ((DET_SG.has(d.norm) || DET_PL.has(d.norm)) && !d.isClitic));
    // Person of a coordinated subject ending at W[j] ("X e [art] W[j]"): 1, 2, 3 or 0 (none).
    const coordinated = j => {
      let k = j - 1;
      if (isDet(W[k])) k--;
      const c = W[k], x = W[k - 1];
      if (!c || c.kind !== 'word' || (c.norm !== 'e' && c.norm !== 'ed') || !x || x.kind !== 'word') return 0;
      if (SUBJECTS[x.norm]) return Math.min(SUBJECTS[x.norm][0], 3);
      return numOf(x) !== undefined ? 3 : 0;
    };
    const verb = W[i];
    const has3 = n => [...verb.cands.filter(a => a.e.pos === 'verb'), ...(verb.hint || [])].some(h => h.f.person === 3 && h.f.number === n);
    for (let j = i - 1, steps = 0; j >= 0 && steps < 4; j--, steps++) {
      const t = W[j];
      if (t.kind !== 'word' || SUBJECTS[t.norm]) break;
      if (t.isClitic || t.norm === 'non' || t.role === 'aux') continue;
      const n = numOf(t);
      if (n !== undefined) {
        const person = coordinated(j);
        if (person) return { n: 'pl', subject: true, person };
        const m = n || detNum(j);
        if (m && !has3(m)) break;                                   // look at the predicate instead
        return m ? { n: m, subject: true } : null;
      }
      break;
    }
    const nx = W[i + 1];
    if (nx && nx.kind === 'word') {
      const n = numOf(nx);
      if (n) return { n, subject: false };
      // Post-verbal plural subject/predicate opened by a plural determiner
      // ("dove sono i miei genitori?", "sono le tre"). Plural only, so "mangi la mela" is untouched.
      if (DET_PL.has(nx.norm) && (nx.role === 'article' || !nx.isClitic)) return { n: 'pl', subject: false };
    }
    return null;
  }

  /** Pick the auxiliary reading (person/number/tense) for a compound tense. */
  function chooseAux(W, t) {
    const c = t.compound, auxTok = c.aux, ai = W.indexOf(auxTok);
    let list = c.auxA.slice().sort((a, b) => a.r - b.r);
    const subj = subjectOf(W, ai);
    if (subj) { const m = list.filter(h => h.f.person === subj[0] && h.f.number === subj[1]); if (m.length) list = m; }
    else if (list.length > 1) {
      // sono andati → 3pl, sono andata → 1sg; c'è / ci sono → 3rd person
      const pt = t.cands.find(a => a.f.mood === 'part' || a.f.mood === 'ger');
      const prev = prevTok(W, ai);
      // participle number first: "ci sono andato" is 1sg, "ci sono stati" 3pl
      if (pt && pt.f.number && c.kind === 'perf') { const m = list.filter(h => h.f.number === pt.f.number); if (m.length) list = m; }
      if (prev && (prev.norm === 'ci' || prev.norm === "c'")) { const m = list.filter(h => h.f.person === 3); if (m.length) list = m; }
    }
    return list[0];
  }

  function compoundFeatures(t, a, aux) {
    const af = aux.f;
    if (t.compound.kind === 'prog') {
      return F({ tense: af.tense || 'pres', mood: af.mood === 'inf' || af.mood === 'ger' ? af.mood : 'ind', person: af.person, number: af.number });
    }
    const nonFinite = af.mood === 'inf' || af.mood === 'ger';
    const tense = nonFinite ? 'past' : af.tense === 'fut' ? 'fut' : 'past';
    const ess = aux.lemma === 'essere';
    return F({ tense, mood: nonFinite ? af.mood : 'ind', person: af.person, number: af.number || a.f.number, gender: ess ? a.f.gender : null });
  }

  // Context rules (score bonuses added to each candidate reading):
  //  R1 after an article / determiner / articulated preposition → noun/adj/person +4 ("la pesca", "il gioco")
  //  R1c after an article → noun/person +0.5 over an adjective form ("le sorprese": noun, not sorpreso)
  //  R1d after an article with a gender → readings of that gender +1 ("la dentista" f, "il dentista" m)
  //  R1b after a simple preposition → noun/person/infinitive +2 ("a casa", "per mangiare")
  //  R2 after a subject pronoun, a clitic or 'non' → verb +4 ("io gioco", "mi lavo", "non gioco")
  //  R3 after avere/fare (skipping short adverbs) → noun +3 ("ho fame", "mi fa più male" → pain)
  //  R4 after stare/sentire → adverb/adjective +3 ("sto male", "mi sento bene")
  //  R5 verb agreeing with a preceding subject pronoun +2 ("io sono" 1sg, "loro sono" 3pl)
  //  R6 verb + che + X → congiuntivo +3 ("voglio che venga")
  //  R7 after a plural determiner/number → plural reading +3 ("le città", "due flebo")
  //  R8 after existential/locative ci/c' → verbs in 3rd person +2 ("c'è", "ci sono")
  //  R9 'dai/dei/…' followed by an article → verb reading over preposition ("dai la palla")
  //  R10 number word that is also a verb form (sei): number only before a plural noun, after a
  //      determiner/preposition or after a finite verb ("sei mele", "alle sei", "ho sei anni"),
  //      else verb ("dove sei?")
  //  R11 stato/stata… before bene/male → stare ("sono stato male")
  //  R12 noun subject / plural predicate agreement for 3rd person ("i bambini sono", "sono stanchi")
  //  R13 a bare participle opening a clause loses to an imperative ("Lavati le mani!")
  //  R14 two verb entries with the same lemma (sentire 'hear' / sentirsi 'feel'): the reflexive one
  //      wins after a clitic of the verb's own person ("mi sento male"), the plain one otherwise
  //  R15 noun/verb homograph opening a clause, before an article/preposition → 1sg/3sg present +3
  //      ("Gioco con la palla", "Oggi disegno un albero"); 2sg too in a question ("Porti il libro?");
  //      3sg after a bare person or name opening the clause ("Papà porta i regali")
  //  R15b preposition/verb homograph opening the sentence before article + noun → 1sg present +3 ("Verso l'acqua")
  //  R18 other noun/adjective/verb homographs opening a clause with no other verb, before a function
  //      word or adverb (not a noun/adjective) → finite verb +3 ("Partite domani?", "Che cosa fate?")
  //  R16 after a finite essere (not an auxiliary) → adjective +3 ("le medicine sono amare",
  //      "lei è sorpresa": not the infinitive amare / the noun sorpresa)
  //  R17 adjective/verb homograph right after a noun, when the clause already has its finite verb
  //      → agreeing adjective +2 ("Ho una maglietta sporca", "Ho le mani leggere")
  //  Compound-tense participles/gerunds and negative imperatives are forced first.
  function rank(W, i, t) {
    const prev = prevTok(W, i), next = W[i + 1];
    const pn = prev && prev.kind === 'word' ? prev.norm : null;
    const afterDet = prev && (prev.role === 'article' || (pn && (DET_SG.has(pn) || DET_PL.has(pn)) && !prev.isClitic) || (prev.kind === 'number'));
    const plDet = prev && ((pn && DET_PL.has(pn) && !prev.isClitic) || (prev.kind === 'number' && Number(prev.norm.replace(',', '.')) !== 1));
    const afterPrep = pn && PREPS.has(pn);
    const artGender = prev && prev.role === 'article' ? ((DEF_ART[pn] || INDEF_ART[pn] || [])[0] || null) : null;
    const verbTrig = pn && (SUBJECTS[pn] || prev.isClitic || pn === 'non');
    const avfa = (() => { // avere/fare before, skipping up to 2 short adverbs ("mi fa ancora male")
      let k = i - 1;
      while (k >= 0 && k >= i - 2 && W[k].kind === 'word' && ADV_BETWEEN.has(W[k].norm)) k--;
      return k >= 0 && W[k].kind === 'word' ? W[k] : null;
    })();
    const afterAvereFare = avfa && avfa.role !== 'aux' && hintLemma(avfa, ['avere', 'fare']);
    const afterStare = prev && hintLemma(prev, ['stare', 'sentire']);
    const subj = subjectOf(W, i);
    let agr = !subj && t.cands.some(a => a.e.pos === 'verb' && a.f.person) ? nounAgreement(W, i) : null;
    // a predicate after the word says nothing when the word is also a preposition ("verso sera")
    if (agr && !agr.subject && t.cands.some(a => a.e.pos === 'prep')) agr = null;
    const pp = i >= 2 ? W[i - 2] : null;
    const congCtx = pn === 'che' && pp && pp.kind === 'word' && (pp.cands.some(a => a.e.pos === 'verb') || pp.hint);
    const ciCtx = !!(prev && prev.locative);                       // c'è, ci sono (not "ci aiuti?")
    const artNext = next && next.kind === 'word' && (ALWAYS_ART.has(next.norm) || AMBIG_ART.has(next.norm));
    const aux = t.compound ? chooseAux(W, t) : null;
    const wellNext = next && next.kind === 'word' && ['bene', 'male', 'meglio', 'peggio'].includes(next.norm);
    const numVerb = t.cands.some(a => a.e.pos === 'number') && t.cands.some(a => a.e.pos === 'verb');
    const REFL = REFL_CLITIC;
    const reflPrev = (() => { // nearest proclitic, skipping 'non' and the auxiliary ("mi sono sentito")
      for (let j = i - 1; j >= 0 && j >= i - 3; j--) {
        const w = W[j];
        if (w.kind !== 'word') return null;
        if (REFL[w.norm]) return REFL[w.norm];
        if (!(w.role === 'aux' || w.norm === 'non')) return null;
      }
      return null;
    })();
    const twinVerbs = t.cands.filter(a => a.e.pos === 'verb');
    const hasTwin = a => twinVerbs.some(b => b.e !== a.e && verbLemma(b) === verbLemma(a));
    // R10: a number after a finite verb ("ho sei anni": two finite verbs in a row are impossible)
    // or before a plural noun, even an unknown one in -i ("sei anni", "sei mesi").
    const afterFinite = prev && prev.kind === 'word' && prev.role !== 'aux' && !hasNominal(prev) && finiteOf(prev).length > 0;
    const plNext = next && next.kind === 'word' && (next.cands.some(a => (a.e.pos === 'noun' || a.e.pos === 'person') && a.f.number === 'pl') ||
      (!next.cands.length && !next.hint && next.norm.length >= 4 && /i$/.test(next.norm) && !NOT_PLURAL_I.has(next.norm)));
    const numCtx = numVerb && ((afterDet && pn !== 'che') || afterPrep || afterFinite || plNext);
    // R15 noun/verb homograph opening a clause with no determiner ("Gioco con la palla",
    // "Oggi disegno un albero", "Visita il bambino"): a bare singular noun cannot open a
    // clause, so the 1sg/3sg present wins. A one-word sentence ("Gioco.") stays a noun.
    const question = W.some(x => x.kind === 'punct' && x.text.includes('?'));
    const clauseReading = a => presSg(a) || (question && presSg2(a));
    let personLead = false;
    const clauseVerb = (() => {
      if (t.compound || !t.cands.some(a => a.e.pos === 'noun') || !t.cands.some(clauseReading)) return false;
      const p = i > 0 ? W[i - 1] : null;
      const start = !p || p.kind === 'punct';
      const plain = p && p.kind === 'word' && !p.role && !p.isClitic && !DET_SG.has(p.norm) && !DET_PL.has(p.norm);
      const lead = !start && plain && p.cands.length > 0 && p.cands.every(a => ['adv', 'conj', 'question'].includes(a.e.pos));
      // a bare person noun or a capitalised name opening the clause is the subject ("Papà porta…")
      const pStart = i < 2 || W[i - 2].kind === 'punct';
      personLead = !start && !lead && plain && pStart && (p.cands.length > 0
        ? p.cands.every(a => a.e.pos === 'person' && !PRONOUNS[norm(a.e.lemma)])
        : !p.hint && /^\p{Lu}/u.test(p.text));
      if (!start && !lead && !personLead) return false;
      const end = !next || next.kind === 'punct';
      if (end) return !start && !personLead;
      return next.kind === 'word' && (next.role === 'article' || PREPS.has(next.norm) || !!ART_PREP[next.norm]);
    })();
    // R18 any other noun/adjective/verb homograph opening a clause that has no other verb
    // ("Partite domani?", "Mostri il disegno?", "Che cosa fate?", "Porto io la valigia")
    const finiteR = a => a.e.pos === 'verb' && !!a.f.person && a.f.mood !== 'part';
    const openingVerb = !clauseVerb && !t.compound && t.cands.some(finiteR) &&
      t.cands.some(a => a.e.pos === 'noun' || a.e.pos === 'person' || a.e.pos === 'adj') && (() => {
        const p = i > 0 ? W[i - 1] : null;
        const start = !p || p.kind === 'punct';
        const lead = !start && p.kind === 'word' && !p.role && !p.isClitic && p.cands.length > 0 &&
          !['e', 'ed', 'o', 'oppure'].includes(p.norm) && p.cands.every(a => ['adv', 'conj', 'question'].includes(a.e.pos));
        if (!start && !lead) return false;
        const end = !next || next.kind === 'punct';
        if (end) return lead;
        if (next.kind !== 'word' || CLAUSE_BREAK.has(next.norm) ||
          next.cands.some(a => a.e.pos === 'noun' || a.e.pos === 'adj' || a.e.pos === 'person')) return false;
        // before a preposition only in a question ("Partite per il mare?", but "Sogni d'oro!")
        if (!question && (PREPS.has(next.norm) || ART_PREP[next.norm] || next.cands.some(a => a.e.pos === 'prep'))) return false;
        for (let k = i + 1; k < W.length; k++) {
          const w = W[k];
          if (w.kind === 'punct' && /[.!?;:]/.test(w.text)) break;
          if (w.kind !== 'word') continue;
          if (CLAUSE_BREAK.has(w.norm)) break;
          if (w.role === 'aux' || (!hasNominal(w) && finiteOf(w).length > 0)) return false;
        }
        return true;
      })();
    // R15b preposition/verb homograph opening the sentence before article + noun ("Verso l'acqua")
    const prepVerb = !prev && i === 0 && t.cands.some(a => a.e.pos === 'prep') && t.cands.some(presSg) &&
      next && next.kind === 'word' && next.role === 'article' && W[i + 2] && W[i + 2].kind === 'word' &&
      W[i + 2].cands.some(a => a.e.pos === 'noun' || a.e.pos === 'person');
    // R16: essere just before (a real copula, not the auxiliary of a compound tense)
    const afterEssere = !t.compound && prev && prev.kind === 'word' && prev.role !== 'aux' && hintLemma(prev, ['essere']) &&
      !prev.locative && t.cands.some(a => a.e.pos === 'adj');
    // R17: noun just before, and a finite verb earlier in the same clause
    const nounPrev = prev && prev.kind === 'word' && !prev.role && !prev.isClitic &&
      prev.cands.some(a => a.e.pos === 'noun' || a.e.pos === 'person') && !isVerbish(prev);
    const adjAfterObject = nounPrev && t.cands.some(a => a.e.pos === 'adj') && t.cands.some(a => a.e.pos === 'verb') && (() => {
      for (let k = i - 2; k >= 0; k--) {
        const w = W[k];
        if (w.kind !== 'word' || CLAUSE_BREAK.has(w.norm)) return false;
        if (w.role === 'aux' || (!hasNominal(w) && finiteOf(w).length > 0)) return true;
      }
      return false;
    })();
    const agreesWithPrev = a => prev.cands.some(n => (n.e.pos === 'noun' || n.e.pos === 'person') &&
      (!a.f.gender || !n.f.gender || a.f.gender === n.f.gender) && (!a.f.number || !n.f.number || a.f.number === n.f.number));

    let list = t.cands.map(a => {
      let s = (a.k === 'lemma' ? 3 : a.k === 'syn' ? 2.5 : 2) - a.r * 0.1;
      const pos = a.e.pos, f = a.f;
      let feats = f;
      if (afterDet && (pos === 'noun' || pos === 'adj' || pos === 'person')) s += 4;
      // R1c after an article a noun beats an adjective form of the same weight ("le sorprese")
      if (prev && prev.role === 'article' && (pos === 'noun' || pos === 'person')) s += 0.5;
      // R1d the article's gender picks between readings of the same form ("la dentista", "la pirata": f)
      if (artGender && f.gender === artGender && (pos === 'noun' || pos === 'person' || pos === 'adj')) s += 1;
      if (afterPrep && (pos === 'noun' || pos === 'person' || f.mood === 'inf')) s += 2;
      if (verbTrig && pos === 'verb') s += 4;
      if (afterAvereFare && pos === 'noun') s += 3;
      if (clauseVerb && clauseReading(a) && (!personLead || f.person === 3)) s += 3;
      if (prepVerb && presSg(a) && f.person === 1) s += 3;
      if (openingVerb && finiteR(a)) s += 3;
      if (afterEssere && pos === 'adj') s += 3;
      if (adjAfterObject && pos === 'adj' && agreesWithPrev(a)) s += 2;
      if (afterStare && (pos === 'adv' || pos === 'adj')) s += 3;
      if (pos === 'verb' && subj && f.person) s += (f.person === subj[0] && f.number === subj[1]) ? 2 : -0.5;
      else if (pos === 'verb' && agr && f.person) {
        // noun subject → 3rd person of that number; plural predicate → plural verb
        if (agr.subject ? (f.person === (agr.person || 3) && f.number === agr.n) : f.number === agr.n) s += 1.5;
      }
      if (congCtx && pos === 'verb' && f.mood === null && f.tense === 'pres') s += 3;
      if (plDet && f.number === 'pl') s += 3;
      if (ciCtx && pos === 'verb' && f.person === 3) s += 2;
      if (ART_PREP[t.norm] && artNext && pos === 'verb') s += 4;
      if (numVerb && pos === 'number') s += numCtx ? 3 : -1.5;
      // R11 "stato" before bene/male/meglio/peggio is stare ("sono stato male"), else essere
      if (wellNext && a.e.pos === 'verb' && verbLemma(a) === 'stare') s += 1;
      // R14 reflexive twin entries ("mi sento male" → sentirsi, "sento la musica" → sentire)
      if (pos === 'verb' && hasTwin(a)) {
        const pers = t.compound && aux ? aux.f : f;
        const refl = !!reflPrev && (reflPrev[0] === pers.person || !pers.person) && (!reflPrev[1] || !pers.number || reflPrev[1] === pers.number);
        s += (a.e.reflexive ? 1 : -1) * (refl ? 0.6 : -0.6);
      }
      // R13 a bare participle opening a clause is less likely than an imperative ("Lavati le mani!")
      if (!prev && !t.compound && f.mood === 'part') s -= 0.5;
      if (aux && ((t.compound.kind === 'perf' && f.mood === 'part') || (t.compound.kind === 'prog' && f.mood === 'ger'))) {
        s += 10; feats = compoundFeatures(t, a, aux);
      }
      if (t.role === 'aux' && t.hint) {
        // auxiliary token: prefer the reading chosen for its participle
        const tgt = W.slice(i + 1, i + 4).find(x => x.compound && x.compound.aux === t);
        if (tgt) { const ch = chooseAux(W, tgt); if (ch && f.person === ch.f.person && f.number === ch.f.number && f.tense === ch.f.tense) s += 5; }
        else if (subj && f.person === subj[0] && f.number === subj[1]) s += 2;
      }
      return { a, s, f: feats };
    });
    if (t.negImp) {
      const inf = list.filter(x => x.a.e.pos === 'verb' && x.f.mood === 'inf');
      for (const x of inf) list.push({ a: x.a, s: x.s + 20, f: F({ mood: 'imp', person: 2, number: 'sg' }) });
    }
    list.sort((x, y) => y.s - x.s);
    const seen = new Set(), out = [];
    for (const x of list) {
      const f = t.negated ? F({ ...x.f, negated: true }) : x.f;
      const key = x.a.e.id + '#' + fkey(f);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ entryId: x.a.e.id, lemma: x.a.e.lemma, pos: x.a.e.pos, features: { ...f } });
    }
    return out;
  }

  // ---------------------------------------------------------- lookup

  function lookup(word) {
    const w = formKey(String(word ?? '').trim());
    if (!w) return [];
    const list = w.includes(' ') ? (mw.get(w) || []) : /^\d/.test(w) ? numCands(w) : cands(w);
    return list
      .map(a => ({ a, s: (a.k === 'lemma' ? 3 : a.k === 'syn' ? 2.5 : 2) - a.r * 0.1 }))
      .sort((x, y) => y.s - x.s)
      .filter((x, i, arr) => arr.findIndex(y => y.a.e === x.a.e && fkey(y.a.f) === fkey(x.a.f)) === i)
      .map(({ a }) => ({ entryId: a.e.id, lemma: a.e.lemma, pos: a.e.pos, features: { ...a.f } }));
  }

  // ---------------------------------------------------------- inflect

  /**
   * Surface form of `entry` with `features`. Optional `word`: the form currently in the
   * sentence, so that a synonym keeps being used (puntura → punture, not iniezioni).
   * Negation is not spelled out (the caller adds/removes the separate 'non' token), except
   * the negative imperative 2sg which uses the infinitive ("non mangiare").
   * When `word` is given, its capitalization is kept ("Mangio" → "Ho mangiato", "BIMBO" → "BIMBI").
   */
  function inflect(entryOrId, features = {}, word) {
    const e = typeof entryOrId === 'string' ? byId.get(entryOrId) : entryOrId;
    if (!e) return '';
    let base = norm(e.lemma).trim();
    if (word) {
      const k = formKey(word);
      const list = k.includes(' ') ? mw.get(k) || [] : cands(k);
      const hit = list.find(a => a.e === e || a.e.id === e.id);
      if (hit) base = hit.b;
    }
    return matchCase(word, inflectBase(e, base, features || {}, base === norm(e.lemma).trim()));
  }

  return { analyze, lookup, inflect, search: makeSearch(entries), tokenize };
}

/** Apply the capitalization of `word` (Initial or ALL CAPS) to `out`. */
function matchCase(word, out) {
  if (!word || !out) return out;
  const w = String(word);
  const letters = w.replace(/[^\p{L}]/gu, '');
  if (letters.length > 1 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()) return out.toUpperCase();
  const c = w.match(/\p{L}/u);
  if (c && c[0] !== c[0].toLowerCase()) return out.charAt(0).toUpperCase() + out.slice(1);
  return out;
}

// ============================================================== form generation per entry

function pronounFeat(e, b) {
  const p = PRONOUNS[b] || PRONOUNS[norm(e.lemma)];
  return p ? F(p) : null;
}

const isPronounEntry = (e, b) => (e.pos === 'person' || e.pos === 'pronoun') && (PRONOUNS[norm(e.lemma)] || PRONOUNS[b]);

/** [form, features, rank][] for one base (lemma or synonym) of an entry. */
function formsOf(e, b, isLemma) {
  const pos = e.pos;
  if (isPronounEntry(e, b)) return [[b, pronounFeat(e, b) || NOFEAT, 0]];
  if (pos === 'noun' || pos === 'person') return nounFormsOf(e, b, isLemma);
  if (pos === 'adj' || ((pos === 'pronoun' || pos === 'question') && (ADJ_LIKE.has(b) || (isLemma && e.forms)))) return adjFormsOf(e, b, isLemma);
  if (pos === 'verb') return verbFormsOf(e, b, isLemma);
  if (pos === 'number') {
    const v = NUM_WORDS[b];
    const f = F({ number: v === undefined ? null : v === 1 ? 'sg' : 'pl' });
    const out = [[b, f, 0]];
    if (v !== undefined) out.push([String(v), f, 0.5]);
    return out;
  }
  if (pos === 'art') {
    const a = DEF_ART[b] || INDEF_ART[b];
    return [[b, a ? F({ gender: a[0], number: a[1] }) : NOFEAT, 0]];
  }
  return [[b, NOFEAT, 0]];
}

function nounPluralOfEntry(e, b, isLemma) {
  const g = e.gender === 'f' ? 'f' : 'm';
  if (isLemma && e.plural) {
    const pl = norm(e.plural);
    const irr = NOUN_IRR[b];
    const pg = irr && irr[0] === pl ? irr[1] : (g === 'm' && /o$/.test(b.split(' ')[0]) && /a$/.test(pl.split(' ')[0]) ? 'f' : g);
    return { pl, g: pg };
  }
  if (isLemma && e.invariable) return { pl: b, g };
  return nounPlural(b, g, e.pos);
}

function nounFormsOf(e, b, isLemma) {
  const g = e.gender === 'f' ? 'f' : e.gender === 'm' ? 'm' : null;
  const out = [[b, F({ number: 'sg', gender: g }), 0]];
  const pushPl = (sg, plInfo, gg) => {
    if (plInfo.pl === sg) out.push([sg, F({ number: 'pl', gender: gg }), 1]);
    else out.push([plInfo.pl, F({ number: 'pl', gender: plInfo.g }), 0]);
  };
  if (!(e.countable === false && !(isLemma && e.plural))) pushPl(b, nounPluralOfEntry(e, b, isLemma), g);
  if (isLemma && e.feminine) {
    const fem = norm(e.feminine);
    out.push([fem, F({ number: 'sg', gender: 'f' }), 0]);
    if (e.countable !== false) pushPl(fem, e.feminine_plural ? { pl: norm(e.feminine_plural), g: 'f' } : nounPlural(fem, 'f', e.pos), 'f');
  }
  return out;
}

function adjTable(e, b, isLemma) {
  if (isLemma && e.invariable) return { ms: b, fs: b, mp: b, fp: b };
  const ov = isLemma && e.forms ? Object.fromEntries(Object.entries(e.forms).map(([k, v]) => [k, norm(v)])) : null;
  return adjForms(b, ov);
}

function adjFormsOf(e, b, isLemma) {
  const t = adjTable(e, b, isLemma);
  const slots = [['ms', 'm', 'sg'], ['fs', 'f', 'sg'], ['mp', 'm', 'pl'], ['fp', 'f', 'pl']];
  const byForm = new Map();
  for (const [k, g, n] of slots) {
    const w = t[k];
    if (!byForm.has(w)) byForm.set(w, []);
    byForm.get(w).push([g, n]);
  }
  const out = [];
  for (const [w, gn] of byForm) {
    const genders = new Set(gn.map(x => x[0])), numbers = new Set(gn.map(x => x[1]));
    const g = genders.size === 1 ? [...genders][0] : null;
    const n = numbers.size === 1 ? [...numbers][0] : null;
    out.push([w, F({ gender: g, number: n }), 0]);
  }
  for (const [w, g, n] of ADJ_EXTRA[b] || []) out.push([w, F({ gender: g, number: n }), 0.5]);
  return out;
}

function verbFormsOf(e, b, isLemma) {
  const sp = b.indexOf(' ');
  const head = sp > 0 ? b.slice(0, sp) : b, rest = sp > 0 ? b.slice(sp) : '';
  if (!conjugate(verbBaseOf(head).inf, !!e.isc)) {
    // not an infinitive ("c'è", "ecco"): take the features of its last word when it is a
    // known verb form (è → 3sg present), else no features
    const h = core().get(b.split(/[ ']/).pop());
    return [[b, h ? h[0].f : NOFEAT, 0]];
  }
  // the entry's own `pp` applies to its lemma only (a synonym is another verb)
  return verbForms(head, !!e.isc, isLemma ? e.pp : null).map(([w, f, r]) => [w + rest, f, r]);
}

// ============================================================== inflection

const AUX_PRES = { avere: ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno'], essere: ['sono', 'sei', 'è', 'siamo', 'siete', 'sono'] };

function inflectBase(e, base, f, isLemma) {
  const pos = e.pos;
  if (isPronounEntry(e, base)) return base;
  if (pos === 'noun' || pos === 'person') {
    const g = e.gender === 'f' ? 'f' : 'm';
    const wantF = f.gender === 'f' && g === 'm' && isLemma && e.feminine;
    const pl = f.number === 'pl' && !(e.countable === false && !(isLemma && e.plural));
    if (wantF) {
      const fem = norm(e.feminine);
      if (!pl) return fem;
      return e.feminine_plural ? norm(e.feminine_plural) : nounPlural(fem, 'f', pos).pl;
    }
    return pl ? nounPluralOfEntry(e, base, isLemma).pl : base;
  }
  if (pos === 'adj' || ((pos === 'pronoun' || pos === 'question') && (ADJ_LIKE.has(base) || (isLemma && e.forms)))) {
    const t = adjTable(e, base, isLemma);
    const g = f.gender || e.gender || 'm';
    return t[(g === 'f' ? 'f' : 'm') + (f.number === 'pl' ? 'p' : 's')];
  }
  if (pos === 'verb') {
    const sp = base.indexOf(' ');
    const head = sp > 0 ? base.slice(0, sp) : base, rest = sp > 0 ? base.slice(sp) : '';
    const { inf, refl } = verbBaseOf(head);
    const P = conjugate(inf, !!e.isc, isLemma ? e.pp : null);
    if (!P) return base;
    const p = pidx(f.person || 3, f.number || 'sg');
    // Reflexive entries take essere ("mi sono lavato"); the caller can pass `reflexive: false`
    // for a transitive use with no reflexive clitic ("ho lavato la macchina").
    const aux = (refl || (e.reflexive && f.reflexive !== false)) ? 'essere' : (e.aux || P.aux);
    const ppAgree = () => (aux === 'essere' ? P.pp[(f.gender === 'f' ? 1 : 0) + (f.number === 'pl' ? 2 : 0)] : P.pp[0]);
    let w;
    if (f.mood === 'inf') w = f.tense === 'past' ? `${aux === 'essere' ? 'essere' : 'avere'} ${ppAgree()}` : head;
    else if (f.mood === 'ger') w = P.ger;
    else if (f.mood === 'part') w = P.pp[(f.gender === 'f' ? 1 : 0) + (f.number === 'pl' ? 2 : 0)];
    else if (f.mood === 'imp') {
      const person = f.person || 2, number = f.number || 'sg';
      if (person === 2 && number === 'sg') w = f.negated || !P.imp2.length ? head : P.imp2[0];
      else if (person === 1 && number === 'pl') w = P.imp1pl || P.pres[3];
      else if (person === 2 && number === 'pl') w = P.imp2pl || P.pres[4];
      else w = P.cong[p];
    } else if (f.tense === 'past') w = `${AUX_PRES[aux][p]} ${ppAgree()}`;
    else if (f.tense === 'fut') w = P.fut[p];
    else w = P.pres[p];
    return w + rest;
  }
  return base;
}

// ============================================================== search

function makeSearch(entries) {
  let data = null, forms = null;
  function build() {
    data = [];
    const fl = [];
    entries.forEach((e, idx) => {
      if (!e || typeof e.lemma !== 'string') return;
      const lemma = fold(e.lemma), syns = (e.synonyms || []).map(fold), tags = (e.tags || []).map(fold);
      data.push({ e, idx, lemma, syns, tags });
      const bases = [norm(e.lemma), ...(e.synonyms || []).map(norm)];
      const seen = new Set();
      bases.forEach((b, i) => {
        for (const [w] of formsOf(e, b, i === 0)) { const k = fold(w); if (!seen.has(k)) { seen.add(k); fl.push([k, data.length - 1]); } }
      });
    });
    fl.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    forms = fl;
  }
  return function search(query, { limit = 100 } = {}) {
    const q = fold(String(query ?? '')).trim().replace(/\s+/g, ' ');
    if (!q) return [];
    if (!data) build();
    const best = new Map();
    const put = (d, r) => { const o = best.get(d); if (o === undefined || r < o) best.set(d, r); };
    const wordStart = (s, q2) => s.split(/[ ']/).some(x => x.startsWith(q2));
    for (let i = 0; i < data.length; i++) {
      const d = data[i];
      if (d.lemma === q) put(i, 0);
      else if (d.syns.includes(q)) put(i, 1);
      else if (d.lemma.startsWith(q)) put(i, 2);
      else if (d.syns.some(s => s.startsWith(q)) || wordStart(d.lemma, q)) put(i, 3);
      else if (d.tags.includes(q)) put(i, 6);
      else if (d.tags.some(t => t.startsWith(q))) put(i, 7);
      else if (q.length >= 3 && (d.lemma.includes(q) || d.syns.some(s => s.includes(q)))) put(i, 8);
      else if (q.length >= 3 && d.tags.some(t => t.includes(q))) put(i, 9);
    }
    // inflected forms: binary search for the first form >= q, then scan the prefix range
    let lo = 0, hi = forms.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (forms[mid][0] < q) lo = mid + 1; else hi = mid; }
    for (let j = lo; j < forms.length && forms[j][0].startsWith(q); j++) put(forms[j][1], forms[j][0] === q ? 4 : 5);
    return [...best.entries()]
      .sort((a, b) => a[1] - b[1] || data[a[0]].lemma.length - data[b[0]].lemma.length || data[a[0]].lemma.localeCompare(data[b[0]].lemma, 'it') || data[a[0]].idx - data[b[0]].idx)
      .slice(0, limit)
      .map(([i]) => data[i].e);
  };
}
