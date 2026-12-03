// Articles (articoli): small, visually light grammar symbols designed to keep
// sentence strips easy to scan while teaching Italian agreement consistently.
//
// ────────────────────────── VISUAL SYSTEM ──────────────────────────
// Three independent, learnable cues (no ♂/♀ signs):
//   1. DEFINITE vs INDEFINITE (fill):
//        • solid black fill  = definite   (il, lo, la, i, gli, le, l' — "that specific one")
//        • hollow outline    = indefinite (un, uno, una, un' — "any one")
//   2. MASCULINE vs FEMININE (shape, optically matched in area):
//        • crisp square      = masculine  (il, lo, i, gli, un, uno)
//        • smooth circle     = feminine   (la, le, una, un')
//   3. SINGULAR vs PLURAL (count, matching the renderer's two-copy plural):
//        • one centred shape = singular
//        • two side-by-side shapes (plural: 'drawn') = plural
//
// Base `svg` of each entry is the masculine singular (also used for elided l'
// when standalone without a following noun).
import { rect, circle } from './kit.js';

const K = 'fill="currentColor"';
const W = 'fill="#fff"';
const CY = 50;

// Singular shapes (centred, generous white space; crisp rx keeps square distinct from circle at 48 px)
const sqSg = fill => rect(38, CY - 12, 24, 24, 1.2, fill);
const ciSg = fill => circle(50, CY, 13.5, fill);

// Plural pairs (two smaller shapes with a crisp gap so square vs circle stays
// unmistakable even at 48 px)
const sqPl = fill => rect(24, CY - 9.5, 19, 19, 1, fill) + rect(57, CY - 9.5, 19, 19, 1, fill);
const ciPl = fill => circle(33.5, CY, 10.5, fill) + circle(66.5, CY, 10.5, fill);

const IL_M_SG = sqSg(K);
const IL_F_SG = ciSg(K);
const IL_M_PL = sqPl(K);
const IL_F_PL = ciPl(K);

const UN_M_SG = sqSg(W);
const UN_F_SG = ciSg(W);

export default [
  {
    id: 'il',
    lemma: 'il',
    pos: 'art',
    category: 'articles',
    synonyms: ['lo', 'la', 'i', 'gli', 'le', "l'"],
    tags: ['articolo', 'determinativo'],
    svg: IL_M_SG,
    variants: [
      { when: { gender: 'm', number: 'sg' }, svg: IL_M_SG },
      { when: { gender: 'f', number: 'sg' }, svg: IL_F_SG },
      { when: { gender: 'm', number: 'pl' }, plural: 'drawn', svg: IL_M_PL },
      { when: { gender: 'f', number: 'pl' }, plural: 'drawn', svg: IL_F_PL },
    ],
  },
  {
    id: 'un',
    lemma: 'un',
    pos: 'art',
    category: 'articles',
    synonyms: ['una', "un'"],
    tags: ['articolo', 'indeterminativo'],
    svg: UN_M_SG,
    variants: [
      { when: { gender: 'm', number: 'sg' }, svg: UN_M_SG },
      { when: { gender: 'f', number: 'sg' }, svg: UN_F_SG },
    ],
  },
];
