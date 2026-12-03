// "Analisi logica" for Quaderno CAA: marks the grammatical roles of a sentence
// (soggetto, predicato, complementi) the way Italian primary schools teach it.
//
// Pure ES module, no DOM: it runs on every keystroke in the browser and in Node tests.
//
//   analyzeRoles(tokens, { byId }) → Role[]
//   tokens = lexicon.analyze(text) (js/grammar/it.js); byId = Map entryId → registry entry
//   Role   = { role, label, short, from, to, implied? }
//            from/to: inclusive token indexes (never punctuation at the edges);
//            implied: the omitted subject pronoun ('io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'),
//            only on role 'S' entries; such an entry is a marker, not a span: from === to ===
//            the first token of its predicate, and the UI draws a "(io)" chip before it.
//
// Rule-based and deliberately cautious: a phrase whose meaning is unclear is marked as a
// generic 'C' (complemento) rather than with a wrong guess. Spans never overlap.

import { norm } from './it.js';

/** Role codes → Italian names (label = full name, short = text under the bracket). */
export const ROLE_INFO = Object.freeze({
  S: { label: 'Soggetto', short: 'Sogg.' },
  PV: { label: 'Predicato verbale', short: 'Pred. verb.' },
  PN: { label: 'Predicato nominale', short: 'Pred. nom.' },
  CO: { label: 'Complemento oggetto', short: 'C. oggetto' },
  CS: { label: 'Complemento di specificazione', short: 'C. specific.' },
  CT: { label: 'Complemento di termine', short: 'C. termine' },
  CL: { label: 'Complemento di luogo', short: 'C. luogo' },
  CTe: { label: 'Complemento di tempo', short: 'C. tempo' },
  CC: { label: 'Complemento di compagnia', short: 'C. compagnia' },
  CM: { label: 'Complemento di mezzo', short: 'C. mezzo' },
  CMo: { label: 'Complemento di modo', short: 'C. modo' },
  CCa: { label: 'Complemento di causa', short: 'C. causa' },
  C: { label: 'Complemento', short: 'Compl.' },
});
export const ROLE_ORDER = Object.freeze(Object.keys(ROLE_INFO));

const words = s => new Set(s.trim().split(/\s+/));

// ---------------------------------------------------------------- word lists

// articulated / simple prepositions → base preposition
const PREP_BASE = (() => {
  const out = Object.create(null);
  const forms = {
    di: "di d' del dello della dei degli delle dell'",
    a: "a ad al allo alla ai agli alle all'",
    da: "da dal dallo dalla dai dagli dalle dall'",
    in: "in nel nello nella nei negli nelle nell'",
    su: "su sul sullo sulla sui sugli sulle sull'",
    con: 'con col coi',
    per: 'per',
    tra: 'tra',
    fra: 'fra',
  };
  for (const [base, list] of Object.entries(forms)) for (const f of list.split(' ')) out[f] = base;
  return out;
})();

// words that work like a preposition when a noun phrase (or a/di/da) follows; adverbs otherwise
const LOC_PREP = words('sopra sotto dentro fuori vicino lontano davanti dietro accanto intorno attorno oltre lungo presso attraverso');
// prepositional locutions (grammar_words.js entries, matched by lemma, also via their synonyms
// "fino", "in mezzo", "a causa", "per colpa"…): they take a/di + noun phrase like LOC_PREP words
const LOCUTIONS = Object.assign(Object.create(null), {
  'fino a': 'fino a', 'in mezzo a': 'in mezzo a', 'a causa di': 'a causa di', 'per mezzo di': 'per mezzo di',
});
const TIME_PREP = words('dopo prima durante');
const OTHER_PREP = words('verso senza contro insieme tranne');

const CLITICS = new Set(['mi', 'ti', 'si', 'ci', 'vi', 'lo', 'la', 'li', 'le', 'gli', 'ne', 'me', 'te', 'se', 'ce', 've',
  'glie', "m'", "t'", "s'", "c'", "v'", "l'", "n'", 'gliel\'', 'glielo', 'gliela', 'glieli', 'gliele', 'gliene']);
const REFLEXIVE_CLITICS = words("mi ti si ci vi m' t' s' c' v'");
const OBJECT_CLITICS = words("mi ti ci vi lo la li le l' m' t' c' v'");
const TONIC = words('me te sé se lui lei noi voi loro esso essa essi esse');
const SUBJ = Object.assign(Object.create(null), {
  io: [1, 'sg'], tu: [2, 'sg'], lui: [3, 'sg'], lei: [3, 'sg'], egli: [3, 'sg'], ella: [3, 'sg'], esso: [3, 'sg'], essa: [3, 'sg'],
  noi: [1, 'pl'], voi: [2, 'pl'], loro: [3, 'pl'], essi: [3, 'pl'], esse: [3, 'pl'],
});
const DETS = words(`questo questa questi queste quest' quello quella quelli quelle quel quei quegli quell'
  mio mia miei mie tuo tua tuoi tue suo sua suoi sue nostro nostra nostri nostre vostro vostra vostri vostre
  ogni qualche alcuni alcune ciascun ciascuno ciascuna nessun nessuno nessuna certi certe altro altra altri altre
  stesso stessa stessi stesse tutto tutta tutti tutte molti molte pochi poche tanti tante troppi troppe parecchi parecchie`);
const CONJ = words('e ed o od oppure ma però che perché poiché quando se mentre finché anche né');
const COORD = words('e ed o od oppure né');
const QUESTION = words("dove dov' quando come com' perché chi cosa cos' quanto quanta quanti quante quale quali");
const INTENSIFIERS = words("molto tanto troppo più meno così proprio poco sempre ancora già davvero un po'");
const ADV_IN_VG = words('già ancora mai più sempre appena proprio anche tanto molto poco subito davvero ormai');

const ADV_TIME = words(`oggi ieri domani adesso ora dopo prima poi sempre mai presto tardi subito stanotte stamattina stamani
  stasera stamane dopodomani spesso intanto finalmente ormai allora talvolta raramente prestissimo dapprima`);
const ADV_PLACE = words(`qui qua lì là sopra sotto dentro fuori giù su vicino lontano davanti dietro accanto ovunque dappertutto
  altrove laggiù lassù quaggiù quassù intorno attorno`);
const ADV_MANNER = words('bene male meglio peggio piano forte insieme così volentieri apposta adagio insomma');
const MENTE_NOT_MANNER = words(`veramente solamente soltanto finalmente probabilmente sicuramente certamente praticamente
  assolutamente specialmente naturalmente ovviamente esattamente almeno mente semplicemente purtroppo fortunatamente
  ultimamente recentemente attualmente inizialmente`);

const TIME_WORDS = words(`giorno giorni giornata notte notti mattina mattine mattino mattinata pomeriggio pomeriggi sera sere serata
  stanotte settimana settimane mese mesi anno anni ora ore minuto minuti momento attimo istante
  lunedì martedì mercoledì giovedì venerdì sabato domenica lunedi martedi mercoledi giovedi venerdi
  pranzo cena colazione merenda spuntino estate inverno primavera autunno natale pasqua compleanno vacanza vacanze
  weekend mezzogiorno mezzanotte alba tramonto gennaio febbraio marzo aprile maggio giugno luglio agosto settembre
  ottobre novembre dicembre oggi ieri domani adesso sempre poco tempo`);
// lemmas/words of places (a small explicit list; registry tags 'luogo'/'posto' also count)
const PLACES = words(`casa ospedale letto lettino bagno scuola stanza camera reparto ludoteca giardino parco mare montagna
  cucina sala corridoio ascensore ambulatorio città paese strada piazza tavolo tavola sedia divano poltrona pavimento
  terra cielo finestra porta armadio cassetto scatola zaino borsa culla piscina negozio supermercato chiesa cortile
  terrazzo balcone piano scale ufficio mensa farmacia laboratorio palestra spiaggia bosco campagna lago fiume
  prato asilo nido mondo
  salotto soggiorno cameretta doccia vasca terrazza lavoro cantiere fabbrica ristorante bar mercato panetteria biblioteca
  stazione aeroporto porto fermata isola galleria ponte zoo castello sabbiera`);
const MULTI_PLACES = ["sala d'attesa", 'pronto soccorso', 'sala giochi', 'terapia intensiva', 'sala operatoria',
  'camera da letto', 'vasca da bagno'];
const VEHICLES = words(`ambulanza macchina auto automobile bicicletta bici barella treno trenino autobus pullman aereo nave moto
  motorino taxi elicottero metropolitana metro tram monopattino passeggino carrozzina cavallo piedi piede
  aeroplano razzo bus camion furgone motocicletta scooter triciclo barca sottomarino trattore ruspa astronave carrozza`);
const MULTI_VEHICLES = ['sedia a rotelle', 'camion dei pompieri', 'macchina della polizia', 'camion della spazzatura',
  'nave dei pirati', 'tappeto volante'];
const UTENSILS = words('piatto bicchiere tazza cucchiaio cucchiaino forchetta coltello cannuccia biberon tovagliolo');
const CAUSES = words(`febbre male dolore paura fame sete sonno tosse nausea freddo caldo influenza raffreddore stanchezza
  gioia felicità tristezza rabbia vergogna noia emozione mal_di_testa mal_di_pancia prurito vomito`);
const MANNER_NOUNS = words(`calma attenzione pazienza gioia allegria fretta silenzio pace piacere forza coraggio delicatezza
  dolcezza corsa cura gentilezza tranquillità voce`);
const ANIMALS = words(`cane gatto uccellino uccello cavallo coniglio criceto pesciolino tartaruga mucca pecora maiale
  gallina orso leone elefante scimmia topo cagnolino gattino`);
const INTRANSITIVE = words(`andare venire arrivare tornare ritornare partire uscire entrare rientrare stare essere restare
  rimanere cadere nascere morire salire scendere dormire piangere ridere sorridere camminare saltare telefonare
  riposare sbadigliare respirare tossire starnutire vomitare guarire piacere dispiacere mancare servire sembrare
  succedere capitare bastare diventare abitare vivere giocare parlare nuotare correre sedere sdraiare piovere nevicare
  accadere durare esistere tremare volare scappare passare migliorare peggiorare`);
const POSTVERBAL_SUBJ_ONLY = words('piacere dispiacere mancare servire sembrare succedere capitare bastare'); // no chip
const DATIVE = new Set([...POSTVERBAL_SUBJ_ONLY, 'fare male', 'fare_male']);
const WEATHER = words('piovere nevicare grandinare tuonare lampeggiare bisognare');
const VG_INF_LINK = words(`andare venire tornare uscire correre cominciare iniziare finire smettere provare imparare riuscire
  continuare stare aiutare mettere insegnare`);
const MODALS = words('volere potere dovere sapere');
const PRONOUN_OBJECTS = words('tutto niente nulla qualcosa questo quello ciò tutti molto poco');

const ROLE_SUBJ_PRON = { '1sg': 'io', '2sg': 'tu', '3sg': 'lui/lei', '1pl': 'noi', '2pl': 'voi', '3pl': 'loro' };

// ---------------------------------------------------------------- token classes

const NOMINAL = new Set(['art', 'det', 'num', 'adj', 'noun', 'person', 'subj', 'pron', 'unk']);

const isStrongPunct = t => t.kind === 'punct' && /[.!?;:…]/.test(t.text);
const lower = s => norm(s).trim();

function classify(tokens, byId) {
  const n = tokens.length;
  const T = tokens.map((t, i) => {
    const w = t.kind === 'punct' ? '' : lower(t.text);
    const m = (t.matches && t.matches[0]) || null;
    const e = m && byId && typeof byId.get === 'function' ? byId.get(m.entryId) || null : null;
    return { t, i, w, m, e, pos: m ? m.pos : null, f: (m && m.features) || {}, k: null, lemma: m ? lower(m.lemma || '') : '' };
  });
  const prevWord = i => (i > 0 && T[i - 1].t.kind !== 'punct' ? T[i - 1] : null);
  for (const x of T) {
    const { t, w, pos } = x;
    const p = prevWord(x.i);
    if (t.kind === 'punct') { x.k = isStrongPunct(t) ? 'stop' : 'comma'; continue; }
    if (t.kind === 'number') { x.k = 'num'; continue; }
    if (t.role === 'article' || pos === 'art') { x.k = 'art'; continue; }
    if (t.role === 'neg' || pos === 'neg' || w === 'non') { x.k = 'neg'; continue; }
    if (t.role === 'aux') { x.k = 'aux'; continue; }
    const afterPrep = p && (p.k === 'prep' || p.k === 'locprep');
    if (CLITICS.has(w) && !afterPrep && (pos === null || pos === 'pronoun' || pos === 'person') && !(w === 'si' && pos === 'interj')) {
      x.k = 'clitic'; continue;
    }
    // a word after an article/determiner is nominal even if ranked as a verb ("un bacio")
    if (pos === 'verb' && p && (p.k === 'art' || (p.k === 'det' && p.w !== 'loro'))) {
      const nom = (t.matches || []).find(mm => mm.pos === 'noun' || mm.pos === 'person' || mm.pos === 'adj');
      if (nom) { useMatch(x, nom, byId); x.k = nom.pos; continue; }
      // a determiner that is also a pronoun stands alone before a verb ("Questo è mio", "Nessuno lo sa")
      if (p.k === 'det' && p.pos === 'pronoun') { p.k = 'pron'; x.k = 'verb'; continue; }
      x.k = 'unk';
      continue;
    }
    // articulated prepositions ranked as verb + enclitic ("dalla" = dà + la): the preposition
    // reading wins, except "dai" ("dai la palla")
    if (w in PREP_BASE && w !== 'dai' && w !== 'da' && (t.matches || []).some(mm => mm.pos === 'prep')) {
      x.k = 'prep'; x.base = PREP_BASE[w]; continue;
    }
    // a capitalised word right after a verb is a name, not a second verb ("Mi chiamo Sara" ≠ sarà)
    if (pos === 'verb' && p && p.k === 'verb' && /^\p{Lu}/u.test(t.text) && t.matches.every(mm => mm.pos === 'verb')) {
      x.k = 'unk'; x.proper = true; continue;
    }
    if (pos === 'verb') { x.k = 'verb'; continue; }
    if (w in PREP_BASE && (pos === 'prep' || pos === null)) { x.k = 'prep'; x.base = PREP_BASE[w]; continue; }
    if (pos === 'prep' && (LOC_PREP.has(w) || LOC_PREP.has(x.lemma))) { x.k = 'locprep'; continue; }
    if (pos === 'prep' && LOCUTIONS[x.lemma]) { x.k = 'locprep'; x.base = LOCUTIONS[x.lemma]; continue; }
    if (pos === 'prep') { x.k = 'prep'; x.base = PREP_BASE[x.lemma] || x.lemma; continue; }
    if (TIME_PREP.has(w) || LOC_PREP.has(w) || OTHER_PREP.has(w)) { x.k = 'locprep'; continue; }
    if (QUESTION.has(w) || pos === 'question') { x.k = 'q'; continue; }
    if (CONJ.has(w) || pos === 'conj') { x.k = 'conj'; continue; }
    if (pos === 'interj') { x.k = 'interj'; continue; }
    if (pos === 'number') { x.k = 'num'; continue; }
    if (w in SUBJ && (pos === 'pronoun' || pos === 'person' || pos === null)) { x.k = 'subj'; continue; }
    if (DETS.has(w) && pos !== 'noun' && pos !== 'person') { x.k = 'det'; continue; }
    if (pos === 'pronoun') { x.k = 'pron'; continue; }
    if (pos === 'adv' || ADV_TIME.has(w) || ADV_PLACE.has(w) || ADV_MANNER.has(w) || isMenteAdverb(w)) { x.k = 'adv'; continue; }
    if (pos === 'adj') { x.k = 'adj'; continue; }
    if (pos === 'noun') { x.k = 'noun'; continue; }
    if (pos === 'person') { x.k = 'person'; continue; }
    if (pos) { x.k = 'other'; continue; }
    // unknown word
    if (p && (p.k === 'aux' || p.k === 'clitic' || p.k === 'neg')) {
      x.k = 'verb'; x.unknownVerb = true;
      if (p.k !== 'aux') x.f = guessPerson(w); // "mi cambia", "non tossisce": regular present endings
      continue;
    }
    if (/^[a-zàèéìòù]{3,}(are|ere|ire)$/.test(w) && t.text === t.text.toLowerCase()) { x.k = 'verb'; x.unknownVerb = true; x.f = { mood: 'inf' }; continue; }
    x.k = 'unk';
    // proper name: capitalised inside the sentence ("con Luca")
    const first = !p && (x.i === 0 || isStrongPunct(T[x.i - 1].t));
    x.proper = /^\p{Lu}/u.test(t.text) && !first;
  }
  // A clause with no verb: a noun/verb homograph that is not after a determiner is the verb
  // ("Dopo pranzo gioco con il tablet": gioco = I play).
  let segStart = 0;
  for (let i = 0; i <= n; i++) {
    if (i < n && !(T[i].k === 'stop' || (T[i].k === 'conj' && !COORD.has(T[i].w)))) continue;
    const seg = T.slice(segStart, i);
    if (!seg.some(x => x.k === 'verb' || x.k === 'aux')) {
      for (const x of seg) {
        if (!['noun', 'adj', 'unk'].includes(x.k)) continue;
        const p = prevWord(x.i);
        if (p && (p.k === 'art' || p.k === 'det' || p.k === 'prep' || p.k === 'locprep' || p.k === 'num')) continue;
        const vm = (x.t.matches || []).find(mm => mm.pos === 'verb' && mm.features && mm.features.person && mm.features.mood !== 'part');
        if (!vm) continue;
        useMatch(x, vm, byId); x.k = 'verb';
        break;
      }
    }
    segStart = i + 1;
  }
  return T;
}

/** Person/number of an unknown present-tense verb from its ending (cheap guess). */
function guessPerson(w) {
  const g = (person, number) => ({ person, number, mood: 'ind', tense: 'pres' });
  if (/iamo$/.test(w)) return g(1, 'pl');
  if (/(ano|ono)$/.test(w)) return g(3, 'pl');
  if (/(ate|ete|ite)$/.test(w)) return g(2, 'pl');
  if (/o$/.test(w)) return g(1, 'sg');
  if (/i$/.test(w)) return g(2, 'sg');
  if (/[ae]$/.test(w)) return g(3, 'sg');
  return {};
}

function useMatch(x, m, byId) {
  x.m = m; x.pos = m.pos; x.f = m.features || {}; x.lemma = lower(m.lemma || '');
  x.e = byId && typeof byId.get === 'function' ? byId.get(m.entryId) || null : null;
}

function isMenteAdverb(w) {
  return w.length > 7 && w.endsWith('mente') && !MENTE_NOT_MANNER.has(w);
}

// ---------------------------------------------------------------- semantics

function wordKey(x) { return x.lemma.replace(/ /g, '_'); }

/** Meaning class of a phrase head: person|place|time|vehicle|utensil|thing|body|cause|manner|food|inf|unknown. */
function semOf(x, T) {
  if (!x) return 'unknown';
  const { w, lemma, e } = x;
  const hasW = s => s.has(w) || s.has(lemma) || s.has(wordKey(x));
  if (x.k === 'verb' && x.f && x.f.mood === 'inf') return 'inf';
  if (x.k === 'num') {
    // "alle tre", "dalle due": a number after a/da/verso with a plural feminine article → hour
    return 'time';
  }
  if (x.k === 'q') return w === 'chi' ? 'person' : 'unknown';
  if (MULTI_VEHICLES.includes(lemma) || hasW(VEHICLES)) return 'vehicle';
  if (hasW(MANNER_NOUNS) && !(e && e.category === 'people')) return 'manner';
  if (hasW(TIME_WORDS)) return 'time';
  if (hasW(CAUSES)) return 'cause';
  if (x.k === 'subj' || TONIC.has(w) || x.k === 'person' || (e && e.category === 'people' && e.pos !== 'pronoun')) return 'person';
  if (x.k === 'pron' && (w === 'tutti' || w === 'tutte')) return 'person';
  if (hasW(ANIMALS) || (e && (e.category === 'animals' || (e.tags || []).includes('animale')))) return 'person';
  if (x.k === 'unk' && x.proper) return 'person';
  if (MULTI_PLACES.includes(lemma) || hasW(PLACES) || (e && (e.tags || []).some(tg => tg === 'luogo' || tg === 'posto'))) return 'place';
  if (hasW(UTENSILS)) return 'utensil';
  if (e && e.category === 'body') return 'body';
  if (e && e.category === 'food') return 'food';
  if (e && e.category === 'feelings' && e.pos === 'noun') return 'cause';
  if (e && (e.pos === 'noun') && ['things', 'objects', 'hospital'].includes(e.category)) return 'thing';
  if (e && e.pos === 'noun') return 'thing';
  return 'unknown';
}

// ---------------------------------------------------------------- phrases

/** Consume a noun phrase starting at i: { from, to, head, number, person, adjOnly } or null. */
function nounPhrase(T, i, { afterPrep = false } = {}) {
  let j = i, seenHead = false;
  const n = T.length;
  while (j < n) {
    const x = T[j];
    if (NOMINAL.has(x.k)) {
      // after the head noun, an article/determiner/number or another noun opens a new phrase
      // ("in ospedale | tre giorni"); a proper name may follow a person noun ("zio Luca")
      if (seenHead && (x.k === 'art' || x.k === 'det' || x.k === 'num' || x.k === 'noun' ||
        (x.k === 'person' && T[j - 1].k !== 'unk') || (x.k === 'unk' && !(x.proper && ['person', 'unk'].includes(T[j - 1].k))))) break;
      if (['noun', 'person', 'unk'].includes(x.k)) seenHead = true;
      // a subject pronoun / tonic pronoun closes the phrase ("con lui", "io")
      if ((x.k === 'subj' || x.k === 'pron') && j > i && T[j - 1].k !== 'det') break;
      j++;
      if (x.k === 'subj' || (x.k === 'pron' && !DETS.has(x.w))) break;
      continue;
    }
    if (afterPrep && x.k === 'clitic' && j === i && TONIC.has(x.w)) { x.k = 'pron'; j++; break; } // "con me", "a te"
    if (afterPrep && x.k === 'q' && j === i && (x.w === 'chi' || x.w === 'cosa')) { j++; break; } // "con chi", "a cosa"
    if (x.k === 'adv' && INTENSIFIERS.has(x.w) && j > i && T[j + 1] && T[j + 1].k === 'adj') { j++; continue; }
    break;
  }
  if (j === i) return null;
  const toks = T.slice(i, j);
  let head = null;
  for (const x of toks) if (['noun', 'person', 'subj', 'pron', 'unk', 'q'].includes(x.k)) head = x;
  if (!head) for (const x of toks) if (x.k === 'num') head = x;
  // a determiner that is a pronoun entry ending the phrase is its head ("il mio", "Nessuno mi ascolta")
  if (!head && toks[toks.length - 1].k === 'det' && toks[toks.length - 1].pos === 'pronoun') head = toks[toks.length - 1];
  const adjOnly = !head;
  if (!head) head = toks[toks.length - 1];
  let number = head.f && head.f.number ? head.f.number : null;
  let person = 3;
  if (head.k === 'subj') { [person, number] = SUBJ[head.w]; }
  if (!number) {
    const art = toks.find(x => x.k === 'art' || x.k === 'det');
    if (art && art.f && art.f.number) number = art.f.number;
    else if (head.w === 'tutti' || head.w === 'tutte') number = 'pl';
  }
  return { type: 'NP', from: i, to: j - 1, head, number, person, adjOnly };
}

/** Consume the verb group starting at i (non, clitics, auxiliaries, verbs, linked infinitives). */
function verbGroup(T, i) {
  const n = T.length;
  let j = i, verbs = [];
  while (j < n) {
    const x = T[j];
    if (x.k === 'neg' || x.k === 'clitic' || x.k === 'aux') { j++; continue; }
    if (x.k === 'verb') {
      // two finite verbs in a row start a new group ("vado, gioco"): only infinitives/participles/gerunds follow
      if (verbs.length && finite(x) && !(T[j - 1].k === 'aux') && !x.unknownVerb) break;
      verbs.push(x); j++; continue;
    }
    if (x.k === 'adv' && ADV_IN_VG.has(x.w) && j > i && (T[j - 1].k === 'aux' || T[j - 1].k === 'neg') &&
      T[j + 1] && (T[j + 1].k === 'verb' || T[j + 1].k === 'aux')) { j++; continue; }
    if (x.k === 'clitic') { j++; continue; }
    break;
  }
  // clitics after the last verb (typing in progress: "Mangio la") are not part of the group
  let lastCore = -1;
  for (let k = i; k < j; k++) if (T[k].k === 'verb' || T[k].k === 'aux') lastCore = k;
  if (lastCore < 0) return null;
  j = lastCore + 1;
  // verb + a/di/per + infinitive ("vado a giocare", "finisco di mangiare", "sto per uscire")
  const lex = verbs[verbs.length - 1];
  if (lex && T[j] && T[j].k === 'prep' && ['a', 'di', 'per'].includes(T[j].base) && T[j + 1] && T[j + 1].k === 'verb' &&
    T[j + 1].f && T[j + 1].f.mood === 'inf' && VG_INF_LINK.has(lex.lemma)) {
    verbs.push(T[j + 1]); j += 2;
  }
  const first = T.slice(i, j).find(x => (x.k === 'verb' || x.k === 'aux') && x.f && x.f.person && finite(x));
  const lexical = verbs.length ? verbs[verbs.length - 1] : T[j - 1];
  // the main (first non-modal) lexical verb decides transitivity: "voglio fare" → fare
  const main = verbs.find(v => !MODALS.has(v.lemma)) || lexical;
  const vg = {
    type: 'VG', from: i, to: j - 1,
    person: first ? first.f.person : null,
    number: first ? first.f.number : null,
    mood: first ? first.f.mood : (lexical && lexical.f ? lexical.f.mood : null),
    main, lemma: main ? main.lemma : '',
    hasAux: T.slice(i, j).some(x => x.k === 'aux'),
    auxEssere: T.slice(i, j).some(x => x.k === 'aux' && x.lemma === 'essere'),
    locativeCi: T.slice(i, j).some(x => x.k === 'clitic' && (x.w === "c'" || x.w === 'ci') && !x.m),
    objClitic: T.slice(i, j).some(x => x.k === 'clitic' && OBJECT_CLITICS.has(x.w)),
    isInfClause: false,
  };
  // "mi sono lavato" is reflexive, not passive (locative ci has no match: "ci sono andato")
  const reflexive = T.slice(i, j).some(x => x.k === 'clitic' && REFLEXIVE_CLITICS.has(x.w) && !((x.w === 'ci' || x.w === "c'") && !x.m));
  vg.passive = vg.auxEssere && !!main && !INTRANSITIVE.has(main.lemma) && !reflexive;
  return vg;
}

function finite(x) {
  const f = x.f || {};
  return !!f.person && f.mood !== 'inf' && f.mood !== 'ger' && f.mood !== 'part';
}

const NP_START = NOMINAL;

/** Split the token list into phrases. */
function phrases(T) {
  const P = [];
  const n = T.length;
  let i = 0;
  while (i < n) {
    const x = T[i];
    if (x.k === 'stop' || x.k === 'comma') { P.push({ type: x.k === 'stop' ? 'STOP' : 'COMMA', from: i, to: i }); i++; continue; }
    if (x.k === 'neg' || x.k === 'clitic' || x.k === 'aux' || x.k === 'verb') {
      const vg = verbGroup(T, i);
      if (vg) { P.push(vg); i = vg.to + 1; continue; }
      i++; continue;
    }
    if (x.k === 'prep' || x.k === 'locprep') {
      // preposition + time/place adverb closing the phrase: "fino a domani", "da qui", "per sempre"
      let a = i + 1;
      if (x.k === 'locprep' && T[a] && T[a].k === 'prep' && ['a', 'di', 'da'].includes(T[a].base)) a++;
      const adv = T[a];
      if (adv && adv.k === 'adv' && (ADV_TIME.has(adv.w) || ADV_PLACE.has(adv.w)) &&
        !(T[a + 1] && (NP_START.has(T[a + 1].k) || T[a + 1].k === 'prep' || T[a + 1].k === 'locprep'))) {
        P.push({ type: 'ADV', from: i, to: a, tok: adv }); i = a + 1; continue;
      }
      const pp = prepPhrase(T, i);
      if (pp) { P.push(pp); i = pp.to + 1; continue; }
      if (x.k === 'locprep') { P.push({ type: 'ADV', from: i, to: i, tok: x }); i++; continue; }
      i++; continue;
    }
    if (x.k === 'adv') {
      let j = i;
      // "così così", "piano piano"
      while (T[j + 1] && T[j + 1].k === 'adv' && T[j + 1].w === x.w) j++;
      // "oggi pomeriggio", "domani mattina", "ieri sera": one time phrase
      if (ADV_TIME.has(x.w) && T[j + 1] && (T[j + 1].k === 'noun' || T[j + 1].k === 'unk') && TIME_NP.has(T[j + 1].w)) j++;
      P.push({ type: 'ADV', from: i, to: j, tok: x }); i = j + 1; continue;
    }
    if (x.k === 'q') { P.push({ type: 'Q', from: i, to: i, tok: x }); i++; continue; }
    if (x.k === 'conj') { P.push({ type: 'CONJ', from: i, to: i, tok: x }); i++; continue; }
    if (NP_START.has(x.k)) {
      const np = nounPhrase(T, i);
      if (np) { P.push(np); i = np.to + 1; continue; }
    }
    P.push({ type: 'OTHER', from: i, to: i }); i++;
  }
  return P;
}

/** Prepositional phrase at i: { type:'PP', from, to, prep, base, np, inf } or null. */
function prepPhrase(T, i) {
  const x = T[i];
  let j = i + 1;
  let base = x.k === 'prep' ? x.base : x.base || x.w;
  // "vicino al letto", "fuori dalla stanza", "prima di cena", "insieme alla mamma", "dopo la visita"
  if (x.k === 'locprep' && T[j] && T[j].k === 'prep' && ['a', 'di', 'da', 'con'].includes(T[j].base)) j++;
  const y = T[j];
  if (!y) return null;
  if (y.k === 'verb' && y.f && y.f.mood === 'inf') {
    return { type: 'PP', from: i, to: j, prep: x, base, np: null, inf: y };
  }
  if (NP_START.has(y.k) || (y.k === 'clitic' && TONIC.has(y.w)) || (y.k === 'q' && (y.w === 'chi' || y.w === 'cosa'))) {
    const np = nounPhrase(T, j, { afterPrep: true });
    if (np) return { type: 'PP', from: i, to: np.to, prep: x, base, np };
  }
  return null;
}

// ---------------------------------------------------------------- classification

function ppRole(pp, ctx) {
  const { base } = pp;
  if (pp.inf) return null; // handled as an implicit clause
  const head = pp.np.head;
  const sem = semOf(head, ctx.T);
  const w = head.w;
  const prev = ctx.prev;
  const afterNoun = prev && prev.to === pp.from - 1 && (prev.type === 'NP' || prev.type === 'PP' || prev.type === 'PN') &&
    !(prev.type === 'NP' && prev.adjOnly) && endsNominal(prev, ctx.T);
  const bare = pp.np.from === pp.np.to; // no article: "in braccio", "a piedi", "con calma"
  if (TIME_PREP.has(base)) return 'CTe';
  if (base === 'verso') return sem === 'time' ? 'CTe' : 'CL';
  if (base === 'insieme') return sem === 'person' ? 'CC' : 'CM';
  if (base === 'fino a') return sem === 'time' ? 'CTe' : 'CL';
  if (base === 'in mezzo a') return 'CL';
  if (base === 'a causa di') return 'CCa';
  if (base === 'per mezzo di') return 'CM';
  if (LOC_PREP.has(base)) return 'CL';
  if (base === 'senza' || base === 'contro' || base === 'tranne') return 'C';
  switch (base) {
    case 'di':
      if (sem === 'time' && !afterNoun) return 'CTe';
      if (w === 'corsa' || w === 'fretta' || w === 'nuovo') return 'CMo';
      if (afterNoun) return 'CS';
      if (sem === 'cause') return 'CCa';
      if (sem === 'time') return 'CTe';
      if (sem === 'place' && ['uscire', 'scappare', 'partire'].includes(ctx.vg && ctx.vg.lemma)) return 'CL';
      return 'C';
    case 'a':
      if (sem === 'time') return 'CTe';
      if (sem === 'person') return 'CT';
      if (sem === 'vehicle') return 'CM';
      if (sem === 'place' || sem === 'body') return 'CL';
      if (sem === 'manner') return 'CMo';
      return 'C';
    case 'da':
      if (sem === 'time') return 'CTe';
      if (sem === 'cause') return 'CCa';
      if (sem === 'person') return ctx.vg && ctx.vg.passive ? 'C' : 'CL'; // agente → generic
      if (sem === 'place' || sem === 'body') return 'CL';
      return 'C';
    case 'in':
      if (sem === 'vehicle') return 'CM';
      if (sem === 'time') return 'CTe';
      if (sem === 'manner' || (bare && w === 'braccio')) return 'CMo';
      if (sem === 'place' || sem === 'body' || sem === 'thing' || sem === 'utensil') return 'CL'; // "nel bicchiere"
      return 'C';
    case 'su':
      if (sem === 'place' || sem === 'body' || sem === 'thing' || sem === 'vehicle' || sem === 'utensil') return 'CL';
      return 'C';
    case 'con':
      if (sem === 'person') return 'CC';
      if (sem === 'manner') return 'CMo';
      if (sem === 'vehicle' || sem === 'thing' || sem === 'utensil' || sem === 'body') return 'CM';
      return 'C';
    case 'per':
      if (sem === 'cause') return 'CCa';
      if (sem === 'time') return 'CTe';
      if (sem === 'place') return 'CL';
      return 'C';
    case 'tra': case 'fra':
      if (sem === 'time' || w === 'poco') return 'CTe';
      if (sem === 'place') return 'CL';
      return 'C';
    default:
      return 'C';
  }
}

function endsNominal(p, T) {
  const last = T[p.to];
  return !!last && ['noun', 'person', 'unk', 'pron', 'subj', 'adj', 'num'].includes(last.k);
}

const MULTI_ADV = Object.assign(Object.create(null), {
  'tra poco': 'CTe', 'fra poco': 'CTe', "l'altro ieri": 'CTe', 'di nuovo': 'CMo', 'così così': 'CMo', 'piano piano': 'CMo',
  'in fretta': 'CMo', 'di corsa': 'CMo', 'a casa': 'CL', 'a letto': 'CL',
  'a piedi': 'CM', 'a destra': 'CL', 'a sinistra': 'CL', 'in mezzo': 'CL', 'in avanti': 'CL', "all'indietro": 'CL',
});

function advRole(x, isQuestion) {
  const w = x.w;
  if (MULTI_ADV[w]) return MULTI_ADV[w];
  const tags = (x.e && x.e.tags) || [];
  if (x.k === 'q') {
    if (w === 'dove' || w === "dov'") return 'CL';
    if (!isQuestion) return null;
    if (w === 'quando') return 'CTe';
    if (w === 'come' || w === "com'") return 'CMo';
    if (w === 'perché') return 'CCa';
    return null;
  }
  if (ADV_TIME.has(w)) return 'CTe';
  if (ADV_PLACE.has(w) || LOC_PREP.has(w)) return 'CL';
  if (x.pos === 'adv' && tags.includes('tempo') && !INTENSIFIERS.has(w)) return 'CTe';
  if (x.pos === 'adv' && (tags.includes('luogo') || tags.includes('posto'))) return 'CL';
  if (TIME_PREP.has(w)) return 'CTe';
  if (ADV_MANNER.has(w) || isMenteAdverb(w)) return 'CMo';
  return null;
}

// bare noun phrases that work as time adverbials ("domenica", "ogni sera", "la mattina", "tre giorni")
const TIME_NP = words(`giorno giorni giornata notte notti mattina mattine mattino pomeriggio pomeriggi sera sere serata
  settimana settimane mese mesi anno ora ore minuto minuti momento attimo lunedì martedì mercoledì giovedì venerdì
  sabato domenica lunedi martedi mercoledi giovedi venerdi estate inverno primavera autunno natale pasqua weekend
  gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre`);
const npIsTime = np => {
  const h = np.head;
  if (!h || np.adjOnly || h.k === 'num' || h.k === 'person' || h.k === 'subj') return false;
  return TIME_NP.has(h.w) || TIME_NP.has(h.lemma);
};

function agrees(np, vg) {
  if (!vg.person) return false;
  if (np.person !== vg.person) return false;
  return !np.number || !vg.number || np.number === vg.number;
}

/**
 * Roles of a tokenized sentence (see the module header).
 * @param {Array} tokens lexicon.analyze(text)
 * @param {{byId?: Map}} opts
 */
export function analyzeRoles(tokens, { byId } = {}) {
  if (!Array.isArray(tokens) || !tokens.length) return [];
  const T = classify(tokens, byId);
  const P = phrases(T);
  const out = [];
  const emit = (role, from, to, extra) => {
    // never start or end on punctuation
    while (from <= to && T[from].k && (T[from].k === 'stop' || T[from].k === 'comma')) from++;
    while (to >= from && (T[to].k === 'stop' || T[to].k === 'comma')) to--;
    if (to < from) return;
    out.push({ role, label: ROLE_INFO[role].label, short: ROLE_INFO[role].short, from, to, ...extra });
  };

  // 1. coordination: "la mamma e il papà", "con mamma e papà", "la pasta, la carne e la frutta"
  //    (not when the second phrase opens a new clause: "mangio la pasta e la mamma legge").
  const Q = [];
  for (let k = 0; k < P.length; k++) {
    const p = P[k];
    const last = Q[Q.length - 1];
    if ((p.type === 'CONJ' && COORD.has(p.tok.w)) || p.type === 'COMMA') {
      const nx = P[k + 1];
      // two adjectives ("è rossa e blu", "una maglietta bianca e rossa") join like two noun phrases
      const adjPair = last && nx && nx.type === 'NP' && nx.adjOnly && T[nx.to].k === 'adj' &&
        (last.type === 'NP' || last.type === 'PP') && T[last.to].k === 'adj';
      if (last && nx && nx.type === 'NP' && (last.type === 'NP' || last.type === 'PP') &&
        ((!nx.adjOnly && !(last.type === 'NP' && last.adjOnly)) || adjPair)) {
        const after = P[k + 2];
        const opensClause = after && after.type === 'VG' && Q.some(q => q.type === 'VG' && q.from > lastBoundary(Q));
        // a comma joins only inside a list that goes on ("la pasta, la carne e la frutta")
        const listGoesOn = after && (after.type === 'COMMA' || (after.type === 'CONJ' && COORD.has(after.tok.w)));
        if (!opensClause && (p.type !== 'COMMA' || listGoesOn)) {
          const target = last.type === 'PP' ? last.np : last;
          last.to = nx.to;
          if (last.type === 'PP') last.np = { ...last.np, to: nx.to };
          if (!adjPair) { // two adjectives keep the number of their noun
            const persons = [target.person, nx.person];
            target.number = 'pl';
            target.person = Math.min(...persons);
            target.coordinated = true;
          }
          k++;
          continue;
        }
      }
    }
    Q.push(p);
  }

  // 2. clauses: split at strong punctuation and at non-coordinating conjunctions; a comma
  //    also splits when there is a verb group on both sides.
  const isQuestion = T.some(x => x.t.kind === 'punct' && x.t.text.includes('?'));
  const clauses = [];
  let cur = [];
  for (const p of Q) {
    if (p.type === 'STOP' || p.type === 'CONJ') {
      if (cur.length) clauses.push(cur);
      cur = [];
      continue;
    }
    if (p.type === 'Q' && !isQuestion && p.tok.w !== 'dove' && p.tok.w !== "dov'") {
      if (cur.length) clauses.push(cur);
      cur = [];
      continue;
    }
    cur.push(p);
  }
  if (cur.length) clauses.push(cur);
  const sub = [];
  for (const c of clauses) {
    const vgIdx = c.map((p, k) => (p.type === 'VG' ? k : -1)).filter(k => k >= 0);
    if (vgIdx.length < 2) { sub.push(c); continue; }
    let start = 0;
    for (let v = 0; v < vgIdx.length - 1; v++) {
      let cut = -1;
      for (let k = vgIdx[v] + 1; k < vgIdx[v + 1]; k++) if (c[k].type === 'COMMA') cut = k;
      if (cut < 0) cut = vgIdx[v + 1]; // no comma: phrases between belong to the first verb
      sub.push(c.slice(start, cut));
      start = cut;
    }
    sub.push(c.slice(start));
  }

  // 3. roles inside each clause
  for (const c of sub) classifyClause(c, T, emit, isQuestion);
  out.sort((a, b) => a.from - b.from || (a.implied ? -1 : 0) - (b.implied ? -1 : 0));
  return out;
}

function lastBoundary(Q) {
  for (let k = Q.length - 1; k >= 0; k--) if (Q[k].type === 'STOP' || Q[k].type === 'CONJ') return Q[k].from;
  return -1;
}

function classifyClause(c, T, emit, isQuestion) {
  const items = c.filter(p => p.type !== 'COMMA');
  const vgPos = items.findIndex(p => p.type === 'VG');
  const vg = vgPos >= 0 ? items[vgPos] : null;
  const hasDove = items.some((p, k) => p.type === 'Q' && (p.tok.w === 'dove' || p.tok.w === "dov'") && k < vgPos);

  // predicate: nominal when essere (alone, not "c'è"/"dov'è") is followed by a noun/adjective
  let predicate = null;
  if (vg) {
    const lex = vg.main;
    const isCopula = lex && lex.lemma === 'essere' && !vg.locativeCi && !hasDove &&
      !(lex.k === 'aux');
    let pnEnd = -1;
    if (isCopula) {
      let k = vgPos + 1;
      const nx = items[k];
      if (nx && nx.type === 'NP' && nx.from === vg.to + 1 && !(nx.head.k === 'num' && nx.adjOnly)) pnEnd = k;
      else if (nx && nx.type === 'ADV' && INTENSIFIERS.has(nx.tok.w) && items[k + 1] && items[k + 1].type === 'NP' &&
        items[k + 1].from === nx.to + 1) pnEnd = k + 1;
      // the nominal part must not be a time phrase ("è domenica" is fine, but "è oggi" is ADV anyway)
    }
    if (pnEnd >= 0) {
      predicate = { role: 'PN', from: vg.from, to: items[pnEnd].to, nominal: items[pnEnd] };
      items.splice(vgPos + 1, pnEnd - vgPos);
    } else predicate = { role: 'PV', from: vg.from, to: vg.to };
    // an implicit clause opened by a preposition ("per giocare") keeps no subject
  }

  // subject
  const pre = vg ? items.slice(0, vgPos) : [];
  const post = vg ? items.slice(vgPos + 1) : items.slice();
  const assigned = new Map(); // phrase → role
  let subject = null;
  if (vg && !vg.isInfClause) {
    // vocative: a noun phrase at the start followed by a comma, with a 2nd person verb ("Mamma, vieni!")
    const firstNP = c.find(p => p.type === 'NP');
    const vocative = firstNP && c.indexOf(firstNP) === 0 && c[1] && c[1].type === 'COMMA' && vg.person === 2 ? firstNP : null;
    if (vocative) assigned.set(vocative, null);
    // "Dove sei, mamma?": a bare person noun after a 2nd person verb, closing the clause
    const lastNP = items[items.length - 1];
    if (vg.person === 2 && lastNP && lastNP.type === 'NP' && lastNP.from > vg.to && T[lastNP.from].k !== 'art' &&
      T[lastNP.from].k !== 'det' && semOf(lastNP.head, T) === 'person' && lastNP.head.k !== 'subj') assigned.set(lastNP, null);
    for (let k = pre.length - 1; k >= 0 && !subject; k--) {
      const p = pre[k];
      if (p.type !== 'NP' || p === vocative || p.adjOnly || npIsTime(p)) continue;
      if (agrees(p, vg)) subject = p;
    }
    if (!subject && isQuestion && vg.person === 3) {
      const chi = pre.find(p => p.type === 'Q' && p.tok.w === 'chi');
      if (chi) subject = chi;
    }
    if (!subject) {
      // "La pasta la mangio io": a subject pronoun after the verb
      const pr = post.find(q => q.type === 'NP' && q.head.k === 'subj' && q.from === q.to);
      if (pr && agrees(pr, vg)) subject = pr;
    }
    if (!subject) {
      const p = post.find(q => q.type === 'NP' && !q.adjOnly && !npIsTime(q));
      const lemma = vg.lemma;
      if (p && agrees(p, vg) && vg.person === 3 &&
        (INTRANSITIVE.has(lemma) || DATIVE.has(lemma) || vg.locativeCi ||
          (vg.objClitic && semOf(p.head, T) === 'person') || vg.passive)) subject = p;
    }
    if (subject) assigned.set(subject, 'S');
  }

  // predicate span + implied subject chip
  if (predicate) {
    emit(predicate.role, predicate.from, predicate.to);
    if (!subject && vg.person && vg.mood !== 'inf' && vg.mood !== 'ger' && vg.mood !== 'part' &&
      !WEATHER.has(vg.lemma) && !DATIVE.has(vg.lemma) && !(vg.locativeCi && vg.lemma === 'essere') && !vg.isInfClause) {
      const pron = ROLE_SUBJ_PRON[`${vg.person}${vg.number || 'sg'}`];
      if (pron) emit('S', vg.from, vg.from, { implied: pron, label: 'Soggetto sottinteso', short: 'Sogg. sottint.' });
    }
  }

  // the rest
  const passive = !!vg && vg.passive;
  const transitive = !!vg && !INTRANSITIVE.has(vg.lemma) && !DATIVE.has(vg.lemma) && !passive;
  let hasCO = false;
  let prev = null;
  for (const p of items) {
    if (p === vg) { prev = predicate && predicate.role === 'PN' ? { type: 'PN', from: predicate.from, to: predicate.to } : p; continue; }
    if (assigned.has(p)) {
      const r = assigned.get(p);
      if (r) emit(r, p.from, p.to);
      prev = p; continue;
    }
    let role = null;
    if (p.type === 'NP') {
      if (npIsTime(p)) role = 'CTe';
      else if (!vg) role = null;
      else if (p.adjOnly) role = transitive && !passive && !hasCO && p.from > vg.to && PRONOUN_OBJECTS.has(p.head.w) ? 'CO' : null;
      else if (vg.lemma === 'avere' && /^anni?$/.test(p.head.w) && T[p.from].k === 'num') role = 'C'; // età
      else if (p.from > vg.to && transitive && !passive && !hasCO) role = 'CO';
      else role = 'C';
      if (role === 'CO') hasCO = true;
    } else if (p.type === 'PP') {
      if (p.inf) {
        // implicit clause: "per giocare", "a dormire" (not linked to the verb) → its own predicate
        emit('PV', p.from, p.to);
        prev = p; continue;
      }
      role = ppRole(p, { T, prev, vg });
    } else if (p.type === 'ADV' || p.type === 'Q') {
      if (p.type === 'Q' && p.tok.w === 'cosa' && isQuestion) role = transitive ? 'CO' : null;
      else role = advRole(p.tok, isQuestion);
    }
    if (role) emit(role, p.from, p.to);
    prev = p;
  }
  }
