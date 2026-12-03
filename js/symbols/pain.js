// Pain faces for the "Scala del dolore" page (0–10, one face every 2 points).
// NOT part of the word registry: these faces are not words. Used by the pain page.
// This is a communication aid for children, not a validated clinical instrument.
// Original graded 6-face series in Quaderno CAA line art (kit.js primitives).
import { circle, path, line, polyline, drop } from './kit.js';

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';

// Shared head geometry: identical circle, size and position across all 6 faces
// (r=39 at 50,50 keeps strokes within ~9..91, comfortably inside 6..94).
const CX = 50;
const CY = 50;
const R = 39;
const BASE = circle(CX, CY, R, W);

// Symmetric left/right helper: draws fn(-1) and fn(1)
const both = fn => fn(-1) + fn(1);

// 0 — Nessun dolore: calm, content, relaxed (gentle arched brows, open eyes, soft warm smile)
const svg0 = BASE +
  both(s => path(['M', [CX + s * 9, 35.5], 'Q', [CX + s * 14.5, 33], [CX + s * 20, 35.5]])) +
  both(s => circle(CX + s * 14.5, 47.5, 3.8, DOT)) +
  path(['M', [38.5, 65], 'Q', [50, 73.5], [61.5, 65]]);

// 2 — Un pochino: slight discomfort (subtly tilted uneasy brows, open eyes, flat mouth)
const svg2 = BASE +
  both(s => line(CX + s * 8.5, 35.8, CX + s * 20.5, 38.2)) +
  both(s => circle(CX + s * 14.5, 48, 3.8, DOT)) +
  line(40.5, 67.5, 59.5, 67.5);

// 4 — Un po' di più: noticeable discomfort (angled aching brows, open eyes, closed frown)
const svg4 = BASE +
  both(s => path(['M', [CX + s * 8, 34], 'Q', [CX + s * 14.5, 37], [CX + s * 21, 39]])) +
  both(s => circle(CX + s * 14.5, 48.5, 3.8, DOT)) +
  path(['M', [39.5, 69.5], 'Q', [50, 63], [60.5, 69.5]]);

// 6 — Ancora di più: moderate pain (steeper brows, tightly shut wincing eyes, deep wide frown)
const svg6 = BASE +
  both(s => path(['M', [CX + s * 7.5, 32], 'Q', [CX + s * 14, 35.5], [CX + s * 21, 38]])) +
  both(s => path(['M', [CX + s * 9, 47.5], 'Q', [CX + s * 14.5, 52], [CX + s * 20.5, 49]])) +
  path(['M', [35, 73.5], 'Q', [50, 58.5], [65, 73.5]]);

// 8 — Tanto: strong pain (knitted brows, tightly squeezed > < eyes, open aching mouth)
const svg8 = BASE +
  both(s => path(['M', [CX + s * 7.5, 30.5], 'Q', [CX + s * 14, 34], [CX + s * 21, 36.5]])) +
  polyline([[29.5, 44.5], [39.5, 49], [29.5, 53.5]]) +
  polyline([[70.5, 44.5], [60.5, 49], [70.5, 53.5]]) +
  path(['M', [39, 74], 'Q', [50, 60.5], [61, 74], 'Q', [50, 72], [39, 74], 'Z'], K);

// 10 — Il più forte che ci sia: intense pain (furrowed brows, squeezed eyes, wide crying mouth, tears)
const svg10 = BASE +
  both(s => path(['M', [CX + s * 7, 29], 'Q', [CX + s * 13.5, 33], [CX + s * 21, 35.5]])) +
  polyline([[29, 43.5], [39.5, 48.5], [29, 53.5]]) +
  polyline([[71, 43.5], [60.5, 48.5], [71, 53.5]]) +
  both(s => drop(CX + s * 21.5, 65.5, 9.5, { rot: s * -8, filled: true })) +
  path(['M', [36, 76.5], 'Q', [50, 57], [64, 76.5], 'Q', [50, 79.5], [36, 76.5], 'Z'], K);

export const PAIN_FACES = [
  { value: 0, label: 'Nessun dolore', svg: svg0 },
  { value: 2, label: 'Un pochino', svg: svg2 },
  { value: 4, label: "Un po' di più", svg: svg4 },
  { value: 6, label: 'Ancora di più', svg: svg6 },
  { value: 8, label: 'Tanto', svg: svg8 },
  { value: 10, label: 'Il più forte che ci sia', svg: svg10 },
];

/** Face for any value 0..10 (odd values use the face of the value below). */
export function painFace(value) {
  const v = Math.max(0, Math.min(10, Math.round(Number(value) || 0)));
  return PAIN_FACES[Math.floor(v / 2)];
}

export const preview = PAIN_FACES.map(f => ({ id: `dolore_${f.value}`, lemma: `${f.value} ${f.label}`, svg: f.svg }));
