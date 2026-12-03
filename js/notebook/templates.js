// Communication board templates ("Tabella"): pure data + a factory, no DOM, so the
// store (sample notebook) and the UI ("Nuova pagina" dialog) share them.
// Items name real registry ids; `label` is the word shown under the symbol (it may be
// an inflected form: "infermiera", "denti"), `say` replaces the automatic phrase.

export const BOARD_TEMPLATES = [
  {
    id: 'bisogno', title: 'Ho bisogno di…', prefix: 'Ho bisogno di', cols: 4,
    items: [
      ['acqua'], ['bagno'], ['mamma'], ['papa', 'papà'], ['medicina'], ['dormire'],
      ['mangiare'], ['aiuto'], ['coperta'], ['giocare'], ['infermiere', 'infermiera'], ['tablet'],
    ],
  },
  {
    id: 'sento', title: 'Come mi sento', prefix: 'Mi sento', cols: 4,
    items: [
      ['felice'], ['triste'], ['arrabbiato'], ['spaventato'], ['stanco'], ['malato'],
      ['annoiato'], ['calmo'], ['fame', 'fame', 'Ho fame'], ['sete', 'sete', 'Ho sete'],
      ['nausea', 'nausea', 'Ho la nausea'], ['male_dolore', 'male', 'Sto male'],
    ],
  },
  {
    id: 'male', title: 'Dove mi fa male?', prefix: 'Mi fa male', cols: 4,
    items: [
      ['testa'], ['pancia'], ['gola'], ['orecchio'], ['occhio'], ['braccio'],
      ['mano'], ['gamba'], ['piede'], ['schiena'], ['petto'], ['dente', 'denti'],
    ],
  },
  {
    id: 'giocare', title: 'Voglio giocare con…', prefix: 'Voglio giocare con', cols: 4,
    items: [
      ['palla'], ['puzzle'], ['libro'], ['pennarello'], ['tablet'], ['videogioco'],
      ['pupazzo'], ['macchinina'], ['bambola'], ['musica'], ['mattoncino', 'mattoncini'], ['palloncino'],
    ],
  },
  {
    // Italian says "giocare a nascondino" (no article): every item spells its own phrase
    id: 'giochiamo', title: 'Giochiamo!', prefix: 'Giochiamo a', cols: 4,
    items: [
      ['nascondino', 'nascondino', 'Giochiamo a nascondino'], ['acchiapparella', 'acchiapparella', 'Giochiamo ad acchiapparella'],
      ['mosca_cieca', 'mosca cieca', 'Giochiamo a mosca cieca'], ['girotondo', 'girotondo', 'Facciamo il girotondo'],
      ['un_due_tre_stella', 'un due tre stella', 'Giochiamo a un due tre stella'], ['calcio', 'calcio', 'Giochiamo a calcio'],
      ['carta_da_gioco', 'carte', 'Giochiamo a carte'], ['tombola', 'tombola', 'Giochiamo a tombola'],
      ['gioco_dell_oca', "gioco dell'oca", "Giochiamo al gioco dell'oca"], ['costruzioni', 'costruzioni', 'Giochiamo con le costruzioni'],
      ['altalena', 'altalena', "Andiamo sull'altalena"], ['scivolo', 'scivolo', 'Andiamo sullo scivolo'],
    ],
  },
  { id: 'vuota', title: 'Tabella', prefix: '', cols: 4, items: [] },
];

/**
 * Board data for a template: { prefix, cols, items: [{ id, entryId, label, say? }] }.
 * `byId` (registry map, optional) drops items whose symbol does not exist; `makeId`
 * creates item ids. Labels default to the entry lemma, or to the id when unknown.
 */
export function boardFromTemplate(templateId, { byId = null, makeId } = {}) {
  const t = BOARD_TEMPLATES.find(x => x.id === templateId) || BOARD_TEMPLATES[BOARD_TEMPLATES.length - 1];
  const items = [];
  for (const [entryId, label, say] of t.items) {
    const entry = byId ? byId.get(entryId) : null;
    if (byId && !entry) continue;
    const item = { id: makeId(), entryId, label: label || (entry && entry.lemma) || entryId };
    if (say) item.say = say;
    items.push(item);
  }
  return { prefix: t.prefix, cols: t.cols, items };
}
