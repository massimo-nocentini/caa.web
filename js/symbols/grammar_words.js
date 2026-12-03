// Category "grammar_words" (Pronomi e preposizioni): pronouns & determiners,
// prepositions & prepositional phrases, place/manner/deixis adverbials,
// conjunctions and time-of-day/week nouns for children (4-12) in hospital.
//
// ────────────────────────── VISUAL SYSTEM ──────────────────────────
// Every symbol is original B&W line art built on kit.js, extending the
// existing category families so pairs and sets read together across the app:
//  * Demonstratives & pronouns: pointing hand + focal ball (questo/quello =
//    near big vs far small), people.js possessive/pronoun family (vostro, sé),
//    light diagram shapes (altro, stesso, ogni, alcuni, entrambi, che),
//    unmistakable silhouettes (nessuno, qualcuno, qualcosa).
//  * Spatial & logical prepositions: social.js family (solid black focal ball
//    + white reference shapes — squares, tunnel, wall, frame, timeline).
//    senza copies social/con's geometry; tra pairs with in_mezzo.
//  * Place/manner/deixis: child seen from behind for a_destra / a_sinistra
//    (exact mirrors so the child's side matches the viewer's side) + adverbs.js
//    blockArrow; open palm-up presentation (ecco), footprints (a_piedi), ≈ +
//    scattered target (circa).
//  * Conjunctions: light centred diagrams (like social.js e/o/ma/se);
//    quindi / siccome share the rain-cloud → umbrella scene with a bold ring
//    highlighting whichever side the word introduces.
//  * Time words: adverbs.js / things.js 70×61 sky-panel family (mattina,
//    pomeriggio, sera without the 'oggi' triangle) and social.js calendar
//    frame (settimana = 7 equal white day boxes + bracket).
import {
  GROUND, r1, path, circle, ellipse, line, polyline, rect,
  person, personPoints, hand, arrow, curvedArrow, motionLines,
  speechBubble, star, drop, drops, sparkle, questionMark, cross, check,
} from './kit.js';

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const sw = w => `stroke-width="${w}"`;
const CAT = 'grammar_words';

// ─────────────────────────── local helpers ───────────────────────────

/** Solid black focal ball (matches social.js spatial family). */
const ball = (x, y, r = 10) => circle(x, y, r, K);

/** Pointing hand (index to the right), matching people.js lui/suo. */
const pointer = (x = 20, y = 48, size = 28) => hand({ x, y, size, kind: 'point' });

/** Ball with a curved seam, centre (x, y) — copied from people.js. */
const seamBall = (x, y, r) => circle(x, y, r, W) +
  path(['M', [x - r, y], 'Q', [x, y + r * 0.55], [x + r, y]]) +
  path(['M', [x - r * 0.15, y - r], 'Q', [x + r * 0.5, y], [x - r * 0.15, y + r]]);

/** Grounded seam ball for possessives — copied from people.js. */
const groundBall = (x, r = 12) => seamBall(x, GROUND - r, r);

/** Jagged impact burst centred at (x, y) — copied from social.js. */
function burst(x, y, R, r, n = 10, rot = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const t = (rot + 180 * i / n) * Math.PI / 180, rr = i % 2 ? r : R;
    pts.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr]);
  }
  return path(['M', ...pts.flatMap((p, i) => (i ? ['L', p] : [p])), 'Z'], W);
}

/** Bent 90° "turn" block arrow: shaft rises from beside the outstretched hand, then turns right (+1) or left (-1). */
function turnBlockArrow(dir) {
  // Base geometry for dir = +1 (turn right ↱), mirrored around x = 50 for dir = -1 (turn left ↰)
  const X = lx => (dir > 0 ? lx : 100 - lx);
  return path([
    'M', [X(59), 69],
    'L', [X(59), 33],
    'Q', [X(59), 27], [X(65), 27],
    'L', [X(77.5), 27],
    'L', [X(77.5), 19.5],
    'L', [X(93.5), 32.5],
    'L', [X(77.5), 45.5],
    'L', [X(77.5), 38],
    'L', [X(70), 38],
    'L', [X(70), 69],
    'Z',
  ], W);
}

/** Rotated rectangle centred at (cx, cy), avoiding transform="scale". */
function rotRect(cx, cy, w, h, deg, attrs = W) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const hw = w / 2, hh = h / 2;
  const M = (lx, ly) => [cx + c * lx - s * ly, cy + s * lx + c * ly];
  return path(['M', M(-hw, -hh), 'L', M(hw, -hh), 'L', M(hw, hh), 'L', M(-hw, hh), 'Z'], attrs);
}

/** Small rain cloud centred at (cx, cy) — matching adverbs.js. */
function smallCloud(cx, cy, k = 1) {
  const P = (x, y) => [cx + x * k, cy + y * k];
  return path([
    'M', P(-18, 9), 'Q', P(-25, 9), P(-24, 1), 'Q', P(-23, -7), P(-14, -6),
    'Q', P(-11, -16), P(0, -15), 'Q', P(11, -16), P(14, -7),
    'Q', P(24, -6), P(24, 2), 'Q', P(24, 9), P(16, 9), 'Z',
  ], W);
}

/** Compact plump rain cloud with 2 crisp drops (shared by quindi and siccome; stays bold at 56px). */
function rainCloudIcon(cx, cy, k = 0.72) {
  const P = (x, y) => [cx + x * k, cy - 5.5 * k + y * k];
  const cloud = path([
    'M', P(-13, 8.5), 'Q', P(-20, 8.5), P(-19, 0.5), 'Q', P(-18.5, -7.5), P(-10.5, -7),
    'Q', P(-8, -16.5), P(0, -16), 'Q', P(8.5, -16.5), P(11, -7.5),
    'Q', P(19.5, -6.5), P(19.5, 1), 'Q', P(19.5, 8.5), P(12.5, 8.5), 'Z',
  ], W);
  return cloud + drops(cx, cy + 12.5 * k, { n: 2, size: 10.5 * k, spread: 8.5 * k, filled: true });
}

/** Open umbrella centred at (cx, cy) (shared by quindi and siccome). */
function umbrellaIcon(cx, cy, s = 1.05) {
  const r = 12 * s;
  const topY = cy - 1 * s;
  return `<g ${sw(3.1)}>` +
    line(cx, topY - r - 2.4 * s, cx, topY - r) +
    path(['M', [cx - r, topY], 'A', `${r1(r)} ${r1(r * 0.9)} 0 0 1`, [cx + r, topY], 'Z'], W) +
    path(['M', [cx, topY], 'L', [cx, cy + 9.2 * s], 'Q', [cx, cy + 12.8 * s], [cx - 3.2 * s, cy + 12.8 * s],
      'Q', [cx - 5.8 * s, cy + 12.8 * s], [cx - 5.8 * s, cy + 10.2 * s]]) + '</g>';
}

/** Small clock face with 4 ticks and hands (matching social.js / adverbs.js). */
function clockFace(x, y, r, { h = 10, m = 2 } = {}) {
  const o = [circle(x, y, r, W)];
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    o.push(line(x + c * r * 0.68, y + s * r * 0.68, x + c * r * 0.86, y + s * r * 0.86, sw(2.4)));
  }
  const ha = (h / 12) * 2 * Math.PI - Math.PI / 2;
  const ma = (m / 12) * 2 * Math.PI - Math.PI / 2;
  o.push(polyline([
    [x + Math.cos(ha) * r * 0.44, y + Math.sin(ha) * r * 0.44],
    [x, y],
    [x + Math.cos(ma) * r * 0.62, y + Math.sin(ma) * r * 0.62],
  ], sw(2.6)));
  o.push(circle(x, y, 1.8, DOT));
  return o.join('');
}

/** Wall calendar frame (exact geometry of social.js / adverbs.js). */
function calendarFrame(x0 = 6, y0 = 20, w = 88, h = 48) {
  return rect(x0, y0, w, h, 7, W) + line(x0, y0 + 12, x0 + w, y0 + 12) +
    rect(x0 + w * 0.26 - 3, y0 - 8, 6, 15, 3, W) + rect(x0 + w * 0.74 - 3, y0 - 8, 6, 15, 3, W);
}

/** Child seen from behind with one arm outstretched (dir: +1 right, -1 left). */
function childFromBehind(x, dir) {
  const o = {
    x, scale: 0.9, child: true, facing: 'front',
    arms: dir > 0 ? ['out', 'down'] : ['down', 'out'],
    expr: 'none', hair: 'none',
  };
  const p = personPoints(o);
  const { x: hx, y: hy, r } = p.head;
  const shY = GROUND - 37 * 0.9; // torso shoulder top
  // Ears (drawn behind the white head via `prop`) + small backpack with shoulder straps on back of torso
  const ears = circle(hx - r * 0.96, hy + 0.14 * r, 2.8, W) +
    circle(hx + r * 0.96, hy + 0.14 * r, 2.8, W);
  const backpack = rect(hx - 7.2, shY + 3, 14.4, 14, 3.6, W) +
    line(hx - 6.6, shY + 8.5, hx + 6.6, shY + 8.5, sw(2.5)) +
    line(hx - 5.2, shY, hx - 5.2, shY + 3, sw(2.6)) +
    line(hx + 5.2, shY, hx + 5.2, shY + 3, sw(2.6));
  // Short neck bridging lower head to torso shoulders
  const neck = rect(hx - 3.2, hy + r - 1.4, 6.4, 4.4, 0, 'fill="#fff" stroke="none"') +
    line(hx - 3.2, hy + r - 0.8, hx - 3.2, shY + 1.4, sw(2.8)) +
    line(hx + 3.2, hy + r - 0.8, hx + 3.2, shY + 1.4, sw(2.8));
  // Black hair cap hugging top 2/3 of the white head with a flat/slightly upward nape (no helmet flare, never a smile)
  const backHair = path([
    'M', [hx - 0.94 * r, hy + 0.3 * r],
    'A', `${r1(r)} ${r1(r)} 0 1 1`, [hx + 0.94 * r, hy + 0.3 * r],
    'Q', [hx, hy + 0.22 * r], [hx - 0.94 * r, hy + 0.3 * r], 'Z',
  ], `${K} stroke="none"`);
  return person({ ...o, prop: ears + backpack }) + neck + backHair + circle(hx, hy, r);
}

/** Child footprint (sole + 5 toes) centred at (cx, cy), rotated by deg, side = -1 (left foot) | +1 (right foot). */
function footprint(cx, cy, s = 1, deg = 24, side = -1) {
  const a = deg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
  // local coords: up = -y (toes), down = +y (heel); big toe is on the inner side (-side)
  const M = (lx, ly) => [cx + s * (c * lx - sn * ly), cy + s * (sn * lx + c * ly)];
  const inner = -side;
  const sole = path([
    'M', M(0, -10),
    'C', M(inner * 8.5, -10), M(inner * 9.5, -1), M(inner * 5.8, 5.5),
    'C', M(inner * 4.5, 9), M(inner * 6.5, 13), M(inner * 5.2, 17.5),
    'C', M(inner * 3.5, 22), M(-inner * 4.2, 22), M(-inner * 5.6, 17),
    'C', M(-inner * 7, 12.5), M(-inner * 6.2, 7.5), M(-inner * 7.2, 2.5),
    'C', M(-inner * 8.8, -4), M(-inner * 6.5, -10), M(0, -10), 'Z',
  ], W);
  // 5 toes from big toe (inner) to little toe (outer)
  const toes = [
    [inner * 5.5, -15.2, 3.1],
    [inner * 1.4, -16.8, 2.3],
    [-inner * 2.1, -16.2, 2.0],
    [-inner * 5.2, -14.6, 1.8],
    [-inner * 7.8, -12.2, 1.5],
  ].map(([tx, ty, tr]) => {
    const [gx, gy] = M(tx, ty);
    return circle(gx, gy, tr * s, DOT);
  }).join('');
  return sole + toes;
}

// ─────────────────────────── drawings ───────────────────────────

const S = {};

// ── 1. Pronouns and determiners ──

// questo: pointing hand from an arm/sleeve above points DOWN, nearly touching a BIG black ball
S.questo = line(10, 90, 90, 90) +
  ball(50, 74.5, 14.5) +
  hand({ x: 43, y: 34.5, size: 42, kind: 'point', rot: 90 }) +
  path(['M', [31.8, 7], 'L', [31.8, 17.7], 'L', [47.2, 17.7], 'L', [47.2, 7]], W);

// quello: same hand pointing horizontally, dotted line to a SMALL black ball on a far ground line
S.quello = line(62, 57.5, 94, 57.5) +
  ball(84, 50, 6.5) +
  line(49, 50, 73, 50, 'stroke-dasharray="3.5 5"') +
  hand({ x: 27, y: 56.5, size: 39, kind: 'point', rot: 0 });

// altro: dashed ball (left) → curved arrow → solid black ball (right)
S.altro = circle(24, 58, 13, `${W} stroke-dasharray="6.5 4.5"`) +
  ball(76, 58, 13) +
  curvedArrow(29, 39, 71, 39, { bend: 0.45, size: 8.5 });

// stesso: star, black ball, square in a row; two arrows from above both land on the middle ball + check
S.stesso = star(18, 74, 11.5) +
  ball(50, 74, 10.5) +
  rect(71, 63.5, 21, 21, 3, W) +
  arrow(23, 24, 42, 57, { size: 7.5 }) +
  arrow(77, 24, 58, 57, { size: 7.5 }) +
  check(50, 29, 17, { bold: true });

// nessuno: empty doorway on ground line with crisp wide-gap dashed child outline + small cross lower-right
S.nessuno = (() => {
  const dash = 'fill="none" stroke-dasharray="2.5 5.8" stroke-width="2.4"';
  const door = path(['M', [20, GROUND], 'L', [20, 24], 'Q', [20, 20], [24, 20], 'L', [60, 20], 'Q', [64, 20], [64, 24], 'L', [64, GROUND]], W);
  const ghostChild = circle(42, 37.5, 8.5, dash) +
    rect(34, 49, 16, 19, 4.5, dash) +
    line(34, 53, 29, 66, dash) + line(50, 53, 55, 66, dash) +
    line(38, 68, 38, 88, dash) + line(46, 68, 46, 88, dash);
  return door + ghostChild + line(10, GROUND, 90, GROUND) + cross(80, 79, 15, { bold: true });
})();

// qualcuno: plain child silhouette with blank round head and small "?" INSIDE the head
S.qualcuno = (() => {
  const o = { x: 50, child: true, scale: 1.2, expr: 'none', hair: 'none' };
  const p = personPoints(o);
  return person(o) + questionMark(p.head.x, p.head.y + 0.5, 21, { bold: false });
})();

// qualcosa: plain closed cardboard box (lid seam, NO ribbon) with bold "?" on front
S.qualcosa = path(['M', [16, 36], 'L', [26, 22], 'L', [74, 22], 'L', [84, 36], 'Z'], W) +
  line(21, 29, 79, 29) +
  rect(16, 36, 68, 52, 3, W) +
  questionMark(50, 62, 36, { bold: true });

// ogni: three identical children evenly spaced with clean gaps, each holding a small seam ball in an outstretched hand, check above each
S.ogni = [13, 44.2, 75.4].map(cx => {
  const o = { x: cx, child: true, scale: 0.49, arms: ['out', 'down'], hair: 'short', expr: 'happy' };
  const p = personPoints(o);
  const bx = p.hand.front.x + 1, by = p.hand.front.y - 6.3, br = 4.6;
  const miniBall = circle(bx, by, br, `${W} ${sw(2.3)}`) +
    path(['M', [bx - br * 0.85, by + 0.3], 'Q', [bx, by + br * 0.58], [bx + br * 0.85, by + 0.3]], sw(1.6));
  return person(o) + miniBall + check(cx, 37, 14, { bold: true });
}).join('');

// alcuni: row of 7 small circles, 3 filled black with a bracket under those 3
S.alcuni = (() => {
  const xs = [11, 24, 37, 50, 63, 76, 89];
  const dots = xs.map((x, i) => (i < 3
    ? circle(x, 45, 5.1, DOT)
    : circle(x, 45, 4.0, `${W} ${sw(2.5)}`))).join('');
  const bracket = polyline([[8, 57], [8, 65], [40, 65], [40, 57]]) + line(24, 65, 24, 72);
  return dots + bracket;
})();

// entrambi: two identical black balls on a short ground line, ONE brace opening downward above both, single bold check on top
S.entrambi = line(14, GROUND, 86, GROUND) +
  ball(32, GROUND - 11.5, 11) + ball(68, GROUND - 11.5, 11) +
  path(['M', [20, 58], 'Q', [20, 51], [28, 51], 'L', [43, 51], 'Q', [50, 51], [50, 43],
    'Q', [50, 51], [57, 51], 'L', [72, 51], 'Q', [80, 51], [80, 58]]) +
  check(50, 27.5, 20, { bold: true });

// vostro: people/voi composition (small child pointing at two children) + groundBall beside them
S.vostro = (() => {
  const me = { x: 13, scale: 0.58, child: true, facing: 'right', arms: 'point', hair: 'short', expr: 'happy' };
  return person(me) +
    person({ x: 41, scale: 0.66, child: true, facing: 'left', hair: 'long', extra: 'skirt', expr: 'happy' }) +
    person({ x: 64, scale: 0.66, child: true, facing: 'left', hair: 'curly', expr: 'happy' }) +
    groundBall(85, 8.5);
})();

// che: left rounded box (black ball) + right rounded box (short motion lines) joined by two interlocked chain-link rings
S.che = (() => {
  const leftBox = rect(6, 34, 26, 32, 5, W) + ball(19, 50, 6.2);
  const rightBox = rect(68, 34, 26, 32, 5, W) + motionLines(87, 50, { dir: 'left', n: 3, len: 10.5, gap: 5.5 });
  // two true circular chain-link rings intersecting cleanly at 78 deg in the middle gap
  const r = 10, c1 = 43.5, c2 = 56.5, cy = 50;
  const ring1 = circle(c1, cy, r, sw(3.4));
  const ring2 = circle(c2, cy, r, sw(3.4));
  // crisp white halo on the top crossing of ring1 so ring1 threads OVER ring2 on top and UNDER on bottom
  const P1 = deg => [c1 + Math.cos(deg * Math.PI / 180) * r, cy + Math.sin(deg * Math.PI / 180) * r];
  const overArc = path(['M', P1(-72), 'A', `${r} ${r} 0 0 1`, P1(-24)], 'stroke="#fff" stroke-width="6.5"') +
    path(['M', P1(-78), 'A', `${r} ${r} 0 0 1`, P1(-18)], sw(3.4));
  return leftBox + rightBox + ring1 + ring2 + overArc;
})();

// sé (se_stesso): pointer hand on left → child, bold circular arrow looping from hand back to own chest
S.se_stesso = (() => {
  const o = { x: 45, child: true, scale: 0.94, facing: 'right', arms: ['offer', 'down'], hair: 'short', expr: 'happy' };
  const cx = 76, cy = 60, r = 13.5;
  // true circular arc sweeping counter-clockwise (sweep-flag 0) from front hand (135°) around right & top toward chest (222°)
  const P = deg => [cx + Math.cos(deg * Math.PI / 180) * r, cy + Math.sin(deg * Math.PI / 180) * r];
  const end = P(222);
  const t = (222 - 90) * Math.PI / 180;
  const sz = 9;
  const h = da => [end[0] + Math.cos(t + Math.PI + da) * sz, end[1] + Math.sin(t + Math.PI + da) * sz];
  const loop = `<g ${sw(4)}>` +
    path(['M', P(135), 'A', `${r} ${r} 0 1 0`, end]) +
    polyline([h(0.58), end, h(-0.58)]) + '</g>';
  return pointer(15, 48, 24) + person(o) + loop;
})();

// ── 2. Prepositions and prepositional phrases ──

// tra: black ball between two white squares (social/vicino squares), short gaps on both sides
S.tra = rect(8, 36, 24, 28, 4, W) + ball(50, 50, 9.5) + rect(68, 36, 24, 28, 4, W);

// senza: exact social/con dashed circle + black ball, missing square as dashed ghost outline + small cross over it
S.senza = circle(50, 50, 40, 'stroke-dasharray="9 6"') +
  ball(35, 50, 12.5) +
  rect(52, 37.5, 25, 25, 5, 'fill="none" stroke-dasharray="5 4.5" stroke-width="2.6"') +
  cross(64.5, 50, 13);

// verso: black ball on left, bold arrow stopping halfway toward a small flag on a far hill
S.verso = line(8, 82, 92, 82) +
  path(['M', [60, 82], 'Q', [77, 65], [93, 82]], W) +
  line(77, 73, 77, 36) +
  path(['M', [77, 36], 'L', [91, 42], 'L', [77, 48], 'Z'], W) +
  ball(18, 54, 10) +
  `<g ${sw(4.5)}>` + arrow(33, 54, 56, 54, { size: 9 }) + '</g>';

// contro: two bold arrows meeting head-on with a small impact burst between the tips
S.contro = `<g ${sw(4.8)}>` +
  arrow(8, 50, 36, 50, { size: 9.5 }) +
  arrow(92, 50, 64, 50, { size: 9.5 }) + '</g>' +
  burst(50, 50, 12, 5.5, 8, 0);

// durante: ticked horizontal timeline, downward-hanging ⌈ ⌉ span bracket above it, black ball ON the line, small clock centred above
S.durante = (() => {
  const ly = 66;
  const ticks = [18.5, 29, 39.5, 60.5, 71, 81.5].map(tx => line(tx, ly - 3.2, tx, ly + 3.2, sw(2.3))).join('');
  const bracket = polyline([[29, 55], [29, 46], [71, 46], [71, 55]], sw(4.2));
  const clk = clockFace(50, 25, 11.5, { h: 10, m: 2 });
  return clk + bracket + arrow(8, ly, 92, ly, { size: 7.5 }) + ticks + ball(50, ly, 6.6);
})();

// fino a: ball travels along ground line (dashed trail) and stops against a bold vertical finish bar
S.fino_a = line(8, 76, 92, 76) +
  rect(79, 26, 8, 50, 2.5, K) +
  ball(66, 65, 10.5) +
  line(11, 65, 48, 65, 'stroke-dasharray="7 5"') +
  polyline([[42, 59], [49, 65], [42, 71]]);

// attraverso: white tunnel tube, dashed arrow entering left, passing through, exiting right to black ball
S.attraverso = (() => {
  const tube = path(['M', [30, 32], 'L', [55, 32], 'A', '8.5 20 0 0 1', [55, 72], 'L', [30, 72], 'Z'], W) +
    ellipse(30, 52, 8.5, 20, W);
  const enter = line(7, 52, 30, 52);
  const inside = line(34, 52, 61, 52, 'stroke-dasharray="4.5 4"');
  const exit = arrow(63, 52, 75, 52, { size: 7 });
  return tube + enter + inside + exit + ball(86, 52, 8.2);
})();

// in mezzo a: black ball at centre of a ring of 6 small white circles
S.in_mezzo = (() => {
  const o = [ball(50, 50, 10.5)];
  for (let i = 0; i < 6; i++) {
    const a = (i * 60 - 90) * Math.PI / 180;
    o.push(circle(50 + Math.cos(a) * 30, 50 + Math.sin(a) * 30, 7.5, W));
  }
  return o.join('');
})();

// tranne: three white stars inside a rounded frame; outside is one black ball pushed out by a short arrow
S.tranne = rect(8, 20, 44, 60, 10, W) +
  star(30, 36, 8) + star(21, 62, 8) + star(39, 62, 8) +
  arrow(56, 52, 70, 52, { size: 7 }) +
  ball(83, 52, 9.5);

// oltre: squat staggered brick wall in the middle, high arched arrow going over it to land on the black ball
S.oltre = line(8, 86, 92, 86) +
  rect(34, 57, 28, 29, 1.5, W) +
  line(34, 66.7, 62, 66.7, sw(2.5)) + line(34, 76.3, 62, 76.3, sw(2.5)) +
  line(48, 57, 48, 66.7, sw(2.5)) +
  line(42, 66.7, 42, 76.3, sw(2.5)) + line(54, 66.7, 54, 76.3, sw(2.5)) +
  line(48, 76.3, 48, 86, sw(2.5)) +
  ball(81, 76.5, 9) +
  path(['M', [15, 76], 'C', [18, 14], [76, 14], [79, 59]]) +
  polyline([[72, 53], [79, 60], [85, 52]]);

// a causa di: rolling black ball (motion lines) knocks over a white tower of 3 tilting/falling blocks + curved arrow
S.a_causa_di = line(8, 88, 92, 88) +
  motionLines(16, 77, { dir: 'left', n: 3, len: 9, gap: 5 }) +
  ball(29, 77, 10) +
  rotRect(58, 76.5, 15, 15, 14) +
  rotRect(66, 59.5, 15, 15, 28) +
  rotRect(79, 43.5, 15, 15, 48) +
  curvedArrow(31, 58, 56, 34, { bend: 0.35, size: 7.5 });

// per mezzo di: upright fist holding a larger horizontal key (objects/chiave proportions) → arrow → OPEN padlock
S.per_mezzo_di = (() => {
  // horizontal key: round bow on left, thick shaft + 2 rectangular teeth extending right
  const blade = path([
    'M', [21, 44.5], 'L', [45.5, 44.5], 'Q', [48, 44.5], [48, 47.5], 'Q', [48, 50.5], [45.5, 50.5],
    'L', [45, 50.5], 'L', [45, 58.5], 'L', [41, 58.5], 'L', [41, 50.5],
    'L', [37.5, 50.5], 'L', [37.5, 57], 'L', [33.5, 57], 'L', [33.5, 50.5], 'L', [21, 50.5], 'Z',
  ], `${W} ${sw(2.8)}`);
  const bow = circle(15, 47.5, 7.5, `${W} ${sw(3.0)}`) + circle(13.5, 47.5, 2.3, DOT);
  const grip = hand({ x: 22, y: 54.5, size: 26, kind: 'fist', rot: 0 });
  const sleeve = rect(12, 70, 15.5, 9, 2, W);
  // open padlock on right (unchanged)
  const shackle = path(['M', [85, 53], 'L', [85, 31], 'A', '6.5 6.5 0 0 0', [72, 31], 'L', [72, 39]]);
  const body = rect(66, 53, 25, 23, 4, W) + circle(78.5, 62, 2.6, K) + line(78.5, 63.5, 78.5, 69.5, sw(2.8));
  return blade + bow + grip + sleeve + arrow(51, 48.5, 63, 48.5, { size: 6.2 }) + shackle + body;
})();

// ── 3. Place, manner and deixis ──

// a destra: child seen from behind (hair cap, ears, neck, backpack), right arm out + bent 90° turn-right block arrow
S.a_destra = childFromBehind(26.5, 1) + turnBlockArrow(1);

// a sinistra: exact mirror of a_destra
S.a_sinistra = childFromBehind(73.5, -1) + turnBlockArrow(-1);

// ecco: enlarged offering hand with sleeve from lower-left, ball resting directly on palm + 3 distant sparkle marks
S.ecco = (() => {
  const palmHand = hand({ x: 52, y: 71, size: 72, kind: 'palmup' });
  const sleeve = path(['M', [6, 76], 'L', [19, 69], 'L', [22, 87.5], 'L', [6, 92]], W);
  return palmHand + sleeve +
    ball(62, 55, 11.8) +
    sparkle(36, 29, 8) + sparkle(80, 30, 7) + sparkle(26, 43, 5.5);
})();

// a piedi: two child footprints diagonally one after the other + motion dashes behind
S.a_piedi = motionLines(20, 81, { dir: 145, n: 3, len: 10, gap: 5.5 }) +
  footprint(35, 65, 0.92, 26, -1) +
  footprint(68, 41, 0.92, 26, 1);

// circa: bold "≈" on left + target circle on right with scattered dots around (not on) the centre
S.circa = `<g ${sw(4.8)}>` +
  path(['M', [9, 47], 'Q', [16, 39], [23, 46], 'T', [37, 45]]) +
  path(['M', [9, 60], 'Q', [16, 52], [23, 59], 'T', [37, 58]]) + '</g>' +
  circle(69, 52, 23, W) +
  // faint small centre cross so the missing bullseye is unmistakable and dots stay cleanly separated
  line(65.5, 52, 72.5, 52, sw(2)) + line(69, 48.5, 69, 55.5, sw(2)) +
  [[59, 42], [79, 43], [61, 63], [78, 61], [70, 36]].map(([x, y]) => circle(x, y, 3.0, DOT)).join('');

// ── 4. Conjunctions ──

// quindi: scaled-up rain cloud (left) ⇒ (short implication arrow) + open umbrella inside a BOLD ring (right), all within 6..94
S.quindi = rainCloudIcon(21.5, 49.5, 0.70) +
  line(40, 46.5, 49.5, 46.5, sw(3.0)) + line(40, 53.5, 49.5, 53.5, sw(3.0)) +
  polyline([[47, 41.5], [53.2, 50], [47, 58.5]], sw(3.0)) +
  circle(74.5, 50, 17, `${W} ${sw(4.6)}`) +
  umbrellaIcon(74.5, 49.5, 0.98);

// siccome: exact mirrored pair with quindi — BOLD ring on the rain cloud (cause) + short arrow + scaled-up umbrella, within 6..94
S.siccome = circle(25.5, 50, 17, `${W} ${sw(4.6)}`) +
  rainCloudIcon(25.5, 49, 0.64) +
  arrow(47.5, 50, 61, 50, { size: 7 }) +
  umbrellaIcon(79, 49.5, 1.12);

// mentre: two parallel timelines (music note top, open book bottom), vertical dashed line + small clock on top
S.mentre = (() => {
  const topY = 52, botY = 83;
  const clk = clockFace(50, 19, 11, { h: 10, m: 2 });
  const vDash = line(50, 32, 50, 91, 'stroke-dasharray="4.5 4.5"');
  const lines = arrow(8, topY, 92, topY, { size: 6.5 }) + arrow(8, botY, 92, botY, { size: 6.5 }) +
    circle(50, topY, 3.6, DOT) + circle(50, botY, 3.6, DOT);
  // crisp eighth-note pair on top timeline (left of crossing)
  const note = circle(19.5, 43.5, 3.2, DOT) + circle(31.5, 41.5, 3.2, DOT) +
    polyline([[22, 43.5], [22, 31], [34, 29], [34, 41.5]], sw(2.8));
  // crisp open book on bottom timeline (left of crossing)
  const book = path([
    'M', [14, 76], 'Q', [20.5, 73], [26.5, 76], 'Q', [32.5, 73], [39, 76],
    'L', [39, 63], 'Q', [32.5, 60], [26.5, 63], 'Q', [20.5, 60], [14, 63], 'Z',
  ], `${W} ${sw(2.6)}`) + line(26.5, 63, 26.5, 76, sw(2.4));
  return clk + vDash + lines + note + book;
})();

// anche se: rain cloud + drops at top, smiling child walking forward underneath + bold forward arrow (no umbrella)
S.anche_se = (() => {
  const o = { x: 32, scale: 0.74, child: true, legs: 'walk', facing: 'right', arms: ['swing', 'swingback'], expr: 'very-happy', hair: 'short' };
  return smallCloud(42, 16, 0.7) +
    drops(42, 29, { n: 3, size: 7.5, spread: 12, filled: true }) +
    person(o) +
    `<g ${sw(4.8)}>` + arrow(55, 66, 90, 66, { size: 9.5 }) + '</g>';
})();

// cioè: small speech bubble = bigger speech bubble with 3 text lines
S.cioe = speechBubble(20, 50, 24, 22, { tail: 'left' }) +
  line(38, 45.5, 48, 45.5, sw(4.5)) + line(38, 54.5, 48, 54.5, sw(4.5)) +
  speechBubble(73, 48, 38, 36, { tail: 'left' }) +
  line(61, 40, 85, 40, sw(2.8)) +
  line(61, 48, 85, 48, sw(2.8)) +
  line(61, 56, 78, 56, sw(2.8));

// ── 5. Time words (sky-panel family & week calendar) ──

// mattina: stamattina 70×61 sky panel (rising half-sun + up arrow), without todayTri
S.mattina = (() => {
  const dy = 9; // vertically centres the 70×61 panel (y=19..80)
  const o = [rect(15, 10 + dy, 70, 61, 9, W)];
  const sx = 43, sy = 55 + dy, sr = 13;
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + Math.PI * (i + 0.5) / 5, c = Math.cos(a), s = Math.sin(a);
    o.push(line(sx + c * (sr + 3.5), sy + s * (sr + 3.5), sx + c * (sr + 8.5), sy + s * (sr + 8.5)));
  }
  o.push(path(['M', [sx - sr, sy], 'A', `${sr} ${sr} 0 0 1`, [sx + sr, sy], 'Z'], W));
  o.push(line(17, sy, 83, sy));
  o.push(arrow(73, 47 + dy, 73, 23 + dy, { size: 6.8 }));
  return o.join('');
})();

// pomeriggio: same 70×61 panel, bumpy 3-lobe tree + flat ground shadow on left, larger full sun high-right + downward arc arrow
S.pomeriggio = (() => {
  const dy = 9, hy = 55 + dy;
  const o = [rect(15, 10 + dy, 70, 61, 9, W)];
  // horizon line
  o.push(line(17, hy, 83, hy));
  // thin flat cast shadow lying ON the ground, attached to the trunk base (x=35) and stretching left
  o.push(path([
    'M', [36, hy + 1.5],
    'Q', [28, hy + 2.2], [20.5, hy + 5.2],
    'Q', [28.5, hy + 7.2], [36, hy + 4.0], 'Z',
  ], DOT));
  // recognisable small tree: sturdy short trunk + bumpy 3-lobe cloud crown (~19 wide)
  o.push(line(35.5, hy + 1, 35.5, hy - 11.5, sw(3.8)));
  o.push(path([
    'M', [29.5, hy - 11],
    'C', [24.5, hy - 11], [24.5, hy - 18.5], [29.8, hy - 19],
    'C', [30.5, hy - 25], [40.5, hy - 25], [41.2, hy - 19],
    'C', [46.5, hy - 18.5], [46.5, hy - 11], [41.5, hy - 11], 'Z',
  ], W));
  // larger full sun (r=6.8 with 8 rays) high on the right
  const sx = 59, sy = 34, sr = 6.8;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
    o.push(line(sx + c * (sr + 2.5), sy + s * (sr + 2.5), sx + c * (sr + 5.0), sy + s * (sr + 5.0), sw(2.5)));
  }
  o.push(circle(sx, sy, sr, W));
  // short arc arrow curving down to the right, cleanly clear of sun & frame
  o.push(curvedArrow(74.8, 36, 78, 56, { bend: 0.26, size: 5.5 }));
  return o.join('');
})();

// sera: stasera 70×61 sky panel (setting sun, down arrow, first star, dark band), without todayTri
S.sera = (() => {
  const dy = 9;
  const o = [rect(15, 10 + dy, 70, 61, 9, W)];
  o.push(path([
    'M', [15, 55 + dy], 'L', [85, 55 + dy], 'L', [85, 62 + dy], 'Q', [85, 71 + dy], [76, 71 + dy],
    'L', [24, 71 + dy], 'Q', [15, 71 + dy], [15, 62 + dy], 'Z',
  ], K));
  const sx = 43, sy = 55 + dy, sr = 13.5;
  o.push(path(['M', [sx - sr, sy], 'A', `${sr} ${sr} 0 0 1`, [sx + sr, sy], 'Z'], W));
  o.push(arrow(43, 19 + dy, 43, 35 + dy, { size: 6.2 }));
  o.push(star(71, 27 + dy, 7, { filled: true }));
  return o.join('');
})();

// settimana: 7 equal white day boxes in a calendar frame + long bracket under all seven
S.settimana = (() => {
  const x0 = 11.5, y0 = 39, w = 77, h = 16;
  const dividers = [1, 2, 3, 4, 5, 6].map(i => {
    const x = x0 + (w * i) / 7;
    return line(x, y0, x, y0 + h, sw(2.4));
  }).join('');
  const bracket = polyline([[x0, 73], [x0, 82], [x0 + w, 82], [x0 + w, 73]], sw(3.8)) + line(50, 82, 50, 88, sw(3.8));
  return calendarFrame(6, 20, 88, 44) + rect(x0, y0, w, h, 3, W) + dividers + bracket;
})();

// ─────────────────────────── entries ───────────────────────────

const e = (id, lemma, pos, more = {}) => {
  if (!S[id]) throw new Error(`grammar_words: missing drawing for ${id}`);
  return { id, lemma, pos, category: CAT, svg: S[id], ...more };
};

export default [
  // Pronouns and determiners
  e('questo', 'questo', 'pronoun', { gender: 'm', forms: { ms: 'questo', fs: 'questa', mp: 'questi', fp: 'queste' }, tags: ['dimostrativo', 'vicino', 'qui'] }),
  e('quello', 'quello', 'pronoun', { gender: 'm', forms: { ms: 'quello', fs: 'quella', mp: 'quelli', fp: 'quelle' }, tags: ['dimostrativo', 'lontano', 'là'] }),
  e('altro', 'altro', 'adj', { gender: 'm', forms: { ms: 'altro', fs: 'altra', mp: 'altri', fp: 'altre' }, tags: ['un altro', 'ancora', 'diverso'] }),
  e('stesso', 'stesso', 'adj', { gender: 'm', forms: { ms: 'stesso', fs: 'stessa', mp: 'stessi', fp: 'stesse' }, synonyms: ['medesimo'], tags: ['lo stesso', 'uguale', 'identico'] }),
  e('nessuno', 'nessuno', 'pronoun', { gender: 'm', forms: { ms: 'nessuno', fs: 'nessuna', mp: 'nessuno', fp: 'nessuna' }, tags: ['nessuna persona', 'niente', 'vuoto'] }),
  e('qualcuno', 'qualcuno', 'pronoun', { gender: 'm', forms: { ms: 'qualcuno', fs: 'qualcuna', mp: 'qualcuno', fp: 'qualcuna' }, synonyms: ['qualcun'], tags: ['persona', 'chi', "c'è qualcuno"] }),
  e('qualcosa', 'qualcosa', 'pronoun', { synonyms: ['qualche cosa'], tags: ['cosa', 'sorpresa', 'non so cosa'] }),
  e('ogni', 'ogni', 'pronoun', { gender: 'm', forms: { ms: 'ogni', fs: 'ogni', mp: 'ogni', fp: 'ogni' }, synonyms: ['ognuno', 'ognuna', 'ciascuno', 'ciascun'], tags: ['ognuno', 'ciascuno', 'ogni giorno', 'distributivo'] }),
  e('alcuni', 'alcuni', 'pronoun', { gender: 'm', forms: { ms: 'alcuni', fs: 'alcune', mp: 'alcuni', fp: 'alcune' }, synonyms: ['qualche'], tags: ['qualche', "un po'", 'certi'] }),
  e('entrambi', 'entrambi', 'adj', { gender: 'm', forms: { ms: 'entrambi', fs: 'entrambe', mp: 'entrambi', fp: 'entrambe' }, synonyms: ['ambedue', 'tutti e due', 'tutte e due'], tags: ['tutti e due', 'due'] }),
  e('vostro', 'vostro', 'pronoun', { gender: 'm', forms: { ms: 'vostro', fs: 'vostra', mp: 'vostri', fp: 'vostre' }, tags: ['possessivo', 'vostra', 'vostri', 'vostre'] }),
  e('che', 'che', 'conj', { tags: ['pronome relativo', 'congiunzione', 'che bello'] }),
  e('se_stesso', 'sé', 'pronoun', { synonyms: ['se stesso', 'sé stesso', 'se stessa', 'sé stessa', 'sé stessi', 'sé stesse'], tags: ['riflessivo', 'se stesso', 'da sé'] }),

  // Prepositions and prepositional phrases
  e('tra', 'tra', 'prep', { synonyms: ['fra'], tags: ['in mezzo', 'tra due'] }),
  e('senza', 'senza', 'prep', { tags: ['non con', 'manca', 'privo'] }),
  e('verso', 'verso', 'prep', { tags: ['direzione', 'verso le tre', 'andare verso'] }),
  e('contro', 'contro', 'prep', { tags: ['sfida', 'squadra', 'sbattere'] }),
  e('durante', 'durante', 'prep', { tags: ['tempo', 'mentre', 'nel frattempo'] }),
  e('fino_a', 'fino a', 'prep', { synonyms: ['fino', 'fin', 'finché'], tags: ['limite', 'fino a domani', 'fino a quando'] }),
  e('attraverso', 'attraverso', 'prep', { tags: ['passare', 'tunnel', "da una parte all'altra"] }),
  e('in_mezzo', 'in mezzo a', 'prep', { synonyms: ['in mezzo', 'nel mezzo'], tags: ['centro', 'tra tanti'] }),
  e('tranne', 'tranne', 'prep', { synonyms: ['eccetto', 'fuorché', 'a parte'], tags: ['escluso', 'tutti meno uno'] }),
  e('oltre', 'oltre', 'prep', { synonyms: ['al di là'], tags: ["dall'altra parte", 'superare'] }),
  e('a_causa_di', 'a causa di', 'prep', { synonyms: ['a causa', 'per colpa di', 'per colpa'], tags: ['causa', 'perché'] }),
  e('per_mezzo_di', 'per mezzo di', 'prep', { synonyms: ['per mezzo', 'tramite', 'mediante'], tags: ['strumento', 'con', 'mezzo'] }),

  // Place, manner and deixis
  e('a_destra', 'a destra', 'adv', { synonyms: ['destra'], tags: ['direzione', 'lato', 'destro'] }),
  e('a_sinistra', 'a sinistra', 'adv', { synonyms: ['sinistra'], tags: ['direzione', 'lato', 'sinistro'] }),
  e('ecco', 'ecco', 'adv', { synonyms: ['eccolo', 'eccola', 'eccoli', 'eccole', 'eccomi', 'eccoci'], tags: ['guarda', 'tieni', 'presentare'] }),
  e('a_piedi', 'a piedi', 'adv', { tags: ['camminare', 'mezzo', 'senza macchina'] }),
  e('circa', 'circa', 'adv', { synonyms: ['più o meno', 'pressappoco', "all'incirca"], tags: ['quasi', 'numero', 'approssimato'] }),

  // Conjunctions
  e('quindi', 'quindi', 'conj', { synonyms: ['allora', 'dunque', 'perciò'], tags: ['conseguenza', 'così'] }),
  e('siccome', 'siccome', 'conj', { synonyms: ['poiché'], tags: ['perché', 'causa'] }),
  e('mentre', 'mentre', 'conj', { tags: ['nello stesso momento', 'intanto', 'durante'] }),
  e('anche_se', 'anche se', 'conj', { synonyms: ['sebbene', 'benché', 'nonostante', 'malgrado'], tags: ['comunque', 'lo stesso'] }),
  e('cioe', 'cioè', 'conj', { synonyms: ['ossia', 'ovvero'], tags: ['spiegare', 'vuol dire'] }),

  // Time words
  e('mattina', 'mattina', 'noun', { gender: 'f', plural: 'mattine', synonyms: ['mattinata'], tags: ['mattino', 'tempo', 'sole che sorge'] }),
  e('pomeriggio', 'pomeriggio', 'noun', { gender: 'm', plural: 'pomeriggi', tags: ['tempo', 'dopo pranzo'] }),
  e('sera', 'sera', 'noun', { gender: 'f', plural: 'sere', synonyms: ['serata'], tags: ['tempo', 'tramonto'] }),
  e('settimana', 'settimana', 'noun', { gender: 'f', plural: 'settimane', tags: ['tempo', 'sette giorni', 'calendario'] }),
];
