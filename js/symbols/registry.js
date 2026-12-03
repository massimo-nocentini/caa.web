// Central symbol registry: imports every category module, validates entries
// and exposes them to the grammar, the renderer and the picker.
import { POS } from './base.js';
import people from './people.js';
import body from './body.js';
import hospital from './hospital.js';
import verbs from './verbs.js';
import actions from './actions.js';
import feelings from './feelings.js';
import food from './food.js';
import things from './things.js';
import social from './social.js';
import articles from './articles.js';
import adverbs from './adverbs.js';
import objects from './objects.js';
import verbsMore from './verbs_more.js';
import peopleMore from './people_more.js';
import animals from './animals.js';
import home from './home.js';
import tools from './tools.js';
import vehicles from './vehicles.js';
import games from './games.js';
import fantasy from './fantasy.js';
import describe from './describe.js';
import grammarWords from './grammar_words.js';
import verbsHome from './verbs_home.js';

/** Category order and Italian labels for the picker tabs. */
export const CATEGORIES = [
  { id: 'people', label: 'Persone', entries: [...people, ...peopleMore] },
  { id: 'social', label: 'Domande e parole', entries: social },
  { id: 'adverbs', label: 'Avverbi', entries: adverbs },
  { id: 'articles', label: 'Articoli', entries: articles },
  { id: 'grammar_words', label: 'Pronomi e preposizioni', entries: grammarWords },
  { id: 'verbs', label: 'Verbi', entries: [...verbs, ...verbsMore, ...verbsHome] },
  { id: 'actions', label: 'Azioni', entries: actions },
  { id: 'feelings', label: 'Come mi sento', entries: feelings },
  { id: 'describe', label: 'Come è', entries: describe },
  { id: 'body', label: 'Corpo', entries: body },
  { id: 'hospital', label: 'Ospedale', entries: hospital },
  { id: 'food', label: 'Cibo', entries: food },
  { id: 'things', label: 'Cose e posti', entries: things },
  { id: 'objects', label: 'Oggetti', entries: objects },
  { id: 'home', label: 'Casa', entries: home },
  { id: 'tools', label: 'Attrezzi e lavoro', entries: tools },
  { id: 'vehicles', label: 'Veicoli', entries: vehicles },
  { id: 'games', label: 'Giochi', entries: games },
  { id: 'fantasy', label: 'Fantasia', entries: fantasy },
  { id: 'animals', label: 'Animali', entries: animals },
];

const ID_RE = /^[a-z0-9_]+$/;
const FORBIDDEN = /<\s*(svg|script|style|title|foreignObject|image|use)\b|\bon\w+\s*=|\bid\s*=|xlink:|href\s*=/i;

/** Validate all entries; returns a list of human-readable problems (empty = ok). */
export function validate(categories = CATEGORIES) {
  const problems = [], seen = new Map();
  for (const cat of categories) {
    for (const e of cat.entries) {
      const where = `${cat.id}/${e && e.id}`;
      if (!e || typeof e !== 'object') { problems.push(`${cat.id}: non-object entry`); continue; }
      if (!ID_RE.test(e.id || '')) problems.push(`${where}: bad id`);
      if (seen.has(e.id)) problems.push(`${where}: duplicate id (also in ${seen.get(e.id)})`);
      seen.set(e.id, cat.id);
      if (!e.lemma || typeof e.lemma !== 'string') problems.push(`${where}: missing lemma`);
      if (!POS.includes(e.pos)) problems.push(`${where}: bad pos ${e.pos}`);
      if (typeof e.svg !== 'string' || !e.svg.trim()) problems.push(`${where}: missing svg`);
      else if (FORBIDDEN.test(e.svg)) problems.push(`${where}: forbidden markup in svg`);
      // Black & white only: real colours are allowed just for colour words (colorWord: true).
      const svgs = [e.svg, ...(Array.isArray(e.variants) ? e.variants.map(v => v && v.svg) : [])].filter(x => typeof x === 'string');
      const colours = svgs.flatMap(x => x.match(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/gi) || [])
        .filter(c => !/^#(fff|ffffff|000|000000)$/i.test(c));
      if (colours.length && e.colorWord !== true) problems.push(`${where}: colour ${colours[0]} in a black & white symbol`);
      if (e.variants !== undefined) {
        if (!Array.isArray(e.variants)) problems.push(`${where}: variants must be an array`);
        else e.variants.forEach((v, i) => {
          if (!v || typeof v.svg !== 'string' || !v.svg.trim()) problems.push(`${where}: variant ${i} missing svg`);
          else if (FORBIDDEN.test(v.svg)) problems.push(`${where}: forbidden markup in variant ${i}`);
          const when = v && v.when;
          if (!when || typeof when !== 'object' || !Object.keys(when).length ||
            Object.entries(when).some(([k, x]) => !((k === 'gender' && ['m', 'f'].includes(x)) || (k === 'number' && ['sg', 'pl'].includes(x)))))
            problems.push(`${where}: variant ${i} needs when: {gender:'m'|'f', number:'sg'|'pl'}`);
        });
      }
      if (['noun', 'person', 'adj'].includes(e.pos) && !['m', 'f'].includes(e.gender)) problems.push(`${where}: missing gender`);
      if (e.lemma && e.lemma.includes(' ') && ['noun', 'person'].includes(e.pos) && !e.plural && !e.invariable && e.countable !== false)
        problems.push(`${where}: multiword noun needs explicit plural`);
    }
  }
  return problems;
}

/** Every entry, each tagged with its category id. */
export const ALL = CATEGORIES.flatMap(c => c.entries.map(e => (e.category ? e : { ...e, category: c.id })));

/** id → entry */
export const BY_ID = new Map(ALL.map(e => [e.id, e]));
