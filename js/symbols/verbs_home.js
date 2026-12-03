// Verbs for home, work, play, pretend play and everyday care.
// Every drawing is original line art built on the shared kit (./kit.js),
// viewBox 0 0 100 100, black & white, inherited stroke 3.5.
// Grammar metadata (aux, pp, reflexive, synonyms) feeds js/grammar/it.js.
import {
  GROUND, STROKE, r1, path, circle, ellipse, line, polyline, rect,
  person, personPoints, head, hand, arrow, curvedArrow, motionLines, soundWaves,
  speechBubble, thoughtBubble, heart, star, drop, sparkle, questionMark, check,
} from './kit.js';

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const DEG = Math.PI / 180;

// ─────────────────────────── local helpers ───────────────────────────

/** Rotate markup around (x, y) — rotation is the only transform the style allows. */
const rotate = (svg, a, x, y) => `<g transform="rotate(${r1(a)} ${r1(x)} ${r1(y)})">${svg}</g>`;

/** Closed polygon path from points. */
const poly = (pts, attrs = W) => path(['M', ...pts.flatMap((p, i) => (i ? ['L', p] : [p])), 'Z'], attrs);

/** Local (u, v) axis mapper anchored at (ox, oy), rotated by deg degrees. */
function axis(ox, oy, deg) {
  const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG);
  return ([u, v]) => [ox + u * c - v * s, oy + u * s + v * c];
}
const mapS = (m, segs) => segs.map(s => (typeof s === 'string' ? s : m(s)));

/** Rotate a point (x,y) by a degrees around (cx,cy). */
function rotPt(x, y, a, cx, cy) {
  const t = a * DEG, c = Math.cos(t), s = Math.sin(t);
  return [cx + c * (x - cx) - s * (y - cy), cy + s * (x - cx) + c * (y - cy)];
}

/** Outlined limb "tube" matching kit limbs: black pass + white pass. */
function tube(pts, w) {
  return polyline(pts, `stroke-width="${r1(w + 2 * STROKE)}"`) + polyline(pts, `stroke="#fff" stroke-width="${r1(w)}"`);
}

/** Arm width and hand dot matching kit person(). */
const armW = o => Math.max(2.2, (o.child ? 3.6 : 4) * (o.scale ?? 1));
const handDot = (x, y, o) => tube([[x, y], [x + 0.05, y]], armW(o) * 1.45);

/** Seam ball matching actions.js / verbs.js. */
const seamBall = (x, y, r) => circle(x, y, r, W) +
  path(['M', [x - r * 0.95, y - r * 0.2], 'Q', [x, y + r * 0.4], [x + r * 0.95, y - r * 0.2]]);

/** Football with pentagon patches matching things.js `pallone`. */
function football(cx, cy, R) {
  const P = (r, a) => [cx + Math.cos(a * DEG) * r, cy + Math.sin(a * DEG) * r];
  let s = circle(cx, cy, R, W);
  const pent = [0, 1, 2, 3, 4].map(k => P(R * 0.34, -90 + 72 * k));
  s += poly(pent, K);
  for (let k = 0; k < 5; k++) {
    const a = -90 + 72 * k;
    s += line(...P(R * 0.34, a), ...P(R * 0.92, a), 'stroke-width="2.2"');
  }
  return s;
}

/** Tumbler glass matching food.js `bicchiere`. */
function glass(cx, top, a, bot, { water = null } = {}) {
  const b = a * 0.74, ry = a * 0.24;
  let s = path(['M', [cx - a, top], 'L', [cx - b, bot - ry * 0.4], 'Q', [cx, bot + ry * 0.9], [cx + b, bot - ry * 0.4], 'L', [cx + a, top], 'Z'], W);
  if (water != null) {
    const t = (water - top) / (bot - top), hw = a - (a - b) * t;
    s += path(['M', [cx - hw, water], 'Q', [cx - hw / 2, water - 3], [cx, water], 'T', [cx + hw, water]]);
  }
  return s + ellipse(cx, top, a, ry, W);
}

/** Blooming flower matching things.js `fiore`, centred at (cx, cy) with petal ring radius pr. */
function flowerHead(cx, cy, pr = 9, rPet = 5.5) {
  let s = '';
  for (let i = 0; i < 6; i++) {
    const t = (-90 + 60 * i) * DEG;
    s += circle(cx + Math.cos(t) * pr, cy + Math.sin(t) * pr, rPet, W);
  }
  return s + circle(cx, cy, rPet * 0.95, W) + circle(cx, cy, rPet * 0.42, DOT);
}

/** Open-jaw wrench centred at (cx, cy), rotated a deg, total length L. */
function wrench(cx, cy, L = 40, a = 0) {
  const m = axis(cx, cy, a), M = (segs, attrs = W) => path(mapS(m, segs), attrs);
  const h = L / 2;
  return M([
    'M', [-h + 6, -4], 'L', [h - 11, -4],
    'C', [h - 8, -11], [h + 2, -11], [h + 4, -5],
    'L', [h - 3, -5], 'L', [h - 3, 5], 'L', [h + 4, 5],
    'C', [h + 2, 11], [h - 8, 11], [h - 11, 4],
    'L', [-h + 6, 4],
    'A', '6 6 0 1 1', [-h + 6, -4], 'Z',
  ], W) + circle(...m([-h + 3, 0]), 2.4, W);
}

/** Music note (quaver) matching actions.js. */
function note(x, y, size = 18) {
  const s = size;
  return rotate(ellipse(x, y, s * 0.25, s * 0.18, K), -22, x, y) +
    line(x + s * 0.21, y - s * 0.06, x + s * 0.21, y - s * 0.88) +
    path(['M', [x + s * 0.21, y - s * 0.88], 'Q', [x + s * 0.28, y - s * 0.6], [x + s * 0.56, y - s * 0.48]]);
}

/** Open book matching verbs_more.js. */
function openBook(x, y, w = 28, h = 15) {
  const a = w / 2;
  const pages = path([
    'M', [x, y - h / 2 + 2], 'Q', [x - a * 0.5, y - h / 2 - 2], [x - a, y - h / 2 + 1],
    'L', [x - a, y + h / 2], 'Q', [x - a * 0.5, y + h / 2 - 2], [x, y + h / 2 + 2],
    'Q', [x + a * 0.5, y + h / 2 - 2], [x + a, y + h / 2],
    'L', [x + a, y - h / 2 + 1], 'Q', [x + a * 0.5, y - h / 2 - 2], [x, y - h / 2 + 2], 'Z',
  ], W);
  return pages + line(x, y - h / 2 + 2, x, y + h / 2 + 2);
}

/** Tiny fairy-tale castle centred on base (x, y), scale s (bold & clean at 56px). */
function miniCastle(x, y, s = 1) {
  const P = (u, v) => [x + u * s, y + v * s];
  const base = rect(x - 10 * s, y - 11 * s, 20 * s, 11 * s, 1, W);
  const batt = rect(x - 10 * s, y - 15 * s, 5 * s, 4 * s, 0.5, W) +
    rect(x + 5 * s, y - 15 * s, 5 * s, 4 * s, 0.5, W);
  const towerM = rect(x - 4 * s, y - 17 * s, 8 * s, 7 * s, 0.5, W) +
    poly([P(-5.5, -17), P(0, -25), P(5.5, -17)], K);
  const gate = path(['M', P(-3.2, 0), 'L', P(-3.2, -5.5), 'A', `${r1(3.2 * s)} ${r1(3.2 * s)} 0 0 1`, P(3.2, -5.5), 'L', P(3.2, 0), 'Z'], K);
  return `<g stroke-width="${r1(Math.max(2.4, 2.8 * s))}">${towerM + batt + base + gate}</g>`;
}

/** Mini gear/cog centred at (cx, cy). */
function gear(cx, cy, rOut = 14, rIn = 10, teeth = 8) {
  const segs = [];
  for (let i = 0; i < teeth; i++) {
    const a0 = (i * 360 / teeth) * DEG;
    const a1 = ((i + 0.35) * 360 / teeth) * DEG;
    const a2 = ((i + 0.5) * 360 / teeth) * DEG;
    const a3 = ((i + 0.85) * 360 / teeth) * DEG;
    const pts = [
      [cx + Math.cos(a0) * rIn, cy + Math.sin(a0) * rIn],
      [cx + Math.cos(a1) * rOut, cy + Math.sin(a1) * rOut],
      [cx + Math.cos(a2) * rOut, cy + Math.sin(a2) * rOut],
      [cx + Math.cos(a3) * rIn, cy + Math.sin(a3) * rIn],
    ];
    pts.forEach((p, j) => segs.push(i === 0 && j === 0 ? 'M' : 'L', p));
  }
  segs.push('Z');
  return path(segs, W) + circle(cx, cy, rIn * 0.45, W);
}

/** Compact T-shirt shape centred at (cx, cy), scale s. */
function tShirt(cx, cy, s = 1) {
  const P = (u, v) => [cx + u * s, cy + v * s];
  return path([
    'M', P(-8, -18), 'Q', P(0, -11), P(8, -18),
    'L', P(18, -14), 'L', P(26, -3), 'L', P(18, 2), 'L', P(14, -4),
    'L', P(14, 20), 'L', P(-14, 20), 'L', P(-14, -4),
    'L', P(-18, 2), 'L', P(-26, -3), 'L', P(-18, -14), 'Z',
  ], W);
}

/** Soap bubble. */
const foam = (x, y, r = 5) => circle(x, y, r, W);

// ─────────────────────────── drawings ───────────────────────────

const S = {};

// ─────────── Home and kitchen (13) ───────────

// 1. apparecchiare — angled tabletop with plate, fork left, knife right, hand placing glass with down arrow
S.apparecchiare = (() => {
  const table = poly([[12, 57], [88, 57], [94, 91], [6, 91]], W);
  const pl = ellipse(44, 74.5, 15.5, 9.5, W) + ellipse(44, 74, 9, 5);
  const fx = 20;
  const fk = path(['M', [fx - 4.2, 62], 'L', [fx - 4.2, 69], 'Q', [fx - 4.2, 73], [fx, 73],
    'Q', [fx + 4.2, 73], [fx + 4.2, 69], 'L', [fx + 4.2, 62]], W) +
    line(fx, 62, fx, 70) + line(fx, 73, fx, 86);
  const kx = 73;
  const kn = path(['M', [kx - 2.5, 73], 'L', [kx - 2.5, 64], 'Q', [kx - 2.5, 60], [kx + 1, 60],
    'C', [kx + 3.8, 63], [kx + 3.6, 68], [kx + 3.6, 73], 'Z'], W) +
    rect(kx - 2.1, 73, 4.2, 13, 2, K);
  const gx = 61;
  const gl = glass(gx, 19, 7.5, 36);
  // recognisable kit fist hand with sleeve cuff coming from right (clear of y<18 corner)
  const placeHand = hand({ x: 72, y: 29, size: 28, kind: 'fist', rot: -90, flip: true }) +
    rect(86, 20, 7, 17, 1.5, W);
  // short down arrow directly under the glass pointing to its place on the table
  const arr = arrow(gx, 40, gx, 55, { size: 6.5, filled: true });
  return table + pl + fk + kn + gl + placeHand + arr;
})();

// 2. lavare_i_piatti — basin set into counter top, running water stream from tap, plates, sponge held by hand with cuff + bubbles
S.lavare_i_piatti = (() => {
  const tap = tube([[16, 62], [16, 26], [23, 21], [30, 26]], 4) +
    line(28, 32, 28, 47) + line(33, 32, 33, 47);
  const plateBack = circle(42, 55, 14.5, W) + circle(42, 55, 8.5);
  const plateFront = circle(51, 60, 15.5, W) + circle(51, 60, 9.5);
  // sink basin recessed below a horizontal counter top line (no bowl legs)
  const counter = line(6, 62, 94, 62) + line(6, 68, 16, 68) + line(84, 68, 94, 68);
  const basin = path(['M', [15, 62], 'L', [18, 86], 'Q', [19, 91], [25, 91], 'L', [75, 91], 'Q', [81, 91], [82, 86], 'L', [85, 62], 'Z'], W);
  // clear rounded rectangular sponge with 3 small holes, distinct from the hand gripping its top
  const sponge = rotate(
    rect(55, 45, 22, 13, 4, W) + circle(61, 50, 1.7, DOT) + circle(66.5, 53.5, 1.7, DOT) + circle(71.5, 49.5, 1.7, DOT),
    -10, 66, 51.5,
  );
  const scrubHand = hand({ x: 74, y: 39, size: 26, kind: 'fist', rot: -102, flip: true }) +
    rotate(rect(86, 28, 6, 15, 1.5, W), -12, 89, 35.5);
  // bubbles kept at y>=18 in the top-left/mid area
  const bubs = foam(39, 25, 4) + foam(51, 24, 4.8) + foam(61, 26, 3.4);
  return tap + plateBack + plateFront + basin + counter + sponge + scrubHand + bubs;
})();

// 3. asciugare — child with soft draped fringed towel over head, both hands rubbing at ear height, drops flying right
S.asciugare = (() => {
  const legs = tube([[34, 73], [33, 88], [30, 88]], 4.2) + tube([[46, 73], [47, 88], [50, 88]], 4.2);
  const torso = rect(29, 53, 22, 21, 5.5, W);
  const hd = head({ x: 40, y: 38, r: 13.2, expr: 'happy', hair: 'none' });
  // soft towel draped over top of head with wide face opening, hanging sides & fringe at both ends
  const towel = path([
    'M', [19, 36], 'Q', [19, 19], [40, 19], 'Q', [61, 19], [61, 36],
    'L', [62, 54], 'L', [52, 54], 'L', [52, 37],
    'Q', [52, 28], [40, 28], 'Q', [28, 28], [28, 37],
    'L', [28, 54], 'L', [18, 54], 'Z',
  ], W) +
    line(18, 50, 28, 50) + line(52, 50, 62, 50) +
    line(20, 54, 20, 59) + line(23.5, 54, 23.5, 59) + line(27, 54, 27, 59) +
    line(53, 54, 53, 59) + line(56.5, 54, 56.5, 59) + line(60, 54, 60, 59);
  // both hands gripping the towel at ear height
  const armL = tube([[30, 57], [16, 49], [21, 38]], 3.3) + handDot(21, 38, { child: true, scale: 0.9 });
  const armR = tube([[50, 57], [64, 49], [59, 38]], 3.3) + handDot(59, 38, { child: true, scale: 0.9 });
  // two small rubbing arcs at the sides of the head
  const rub = path(['M', [12, 32], 'Q', [8, 38], [12, 44]]) +
    path(['M', [68, 32], 'Q', [72, 38], [68, 44]]);
  // water drops flying off to the right
  const flyDrops = drop(80, 33, 9.5, { rot: -45, filled: true }) +
    drop(88, 49, 9, { rot: -30, filled: true }) +
    drop(80, 64, 8.5, { rot: -15, filled: true });
  return legs + torso + hd + towel + armL + armR + rub + flyDrops;
})();

// 4. stirare — iron gliding over flat T-shirt with centered collar, steam puffs & motion line behind
S.stirare = (() => {
  // flat T-shirt laid cleanly across lower half with centered collar
  const shirt = path([
    'M', [40, 52], 'Q', [50, 59], [60, 52], 'L', [76, 54], 'L', [91, 66], 'L', [83, 74], 'L', [75, 68],
    'L', [75, 90], 'L', [25, 90], 'L', [25, 68], 'L', [17, 74], 'L', [9, 66], 'L', [24, 54], 'Z',
  ], W);
  // small wrinkle lines ahead of the iron (right side of shirt)
  const wrinkles = path(['M', [60, 74], 'Q', [65, 71], [70, 74]]) +
    path(['M', [58, 82], 'Q', [64, 79], [69, 82]]);
  // classic pointed iron gliding right across the shirt
  const ix = 26, iy = 66;
  const iron = path([
    'M', [ix, iy], 'L', [ix + 39, iy], 'Q', [ix + 35, iy - 16], [ix + 16, iy - 19],
    'L', [ix + 2, iy - 19], 'Z',
  ], W) +
    path(['M', [ix + 5, iy - 19], 'L', [ix + 5, iy - 27], 'Q', [ix + 5, iy - 31], [ix + 11, iy - 31], 'L', [ix + 28, iy - 31], 'L', [ix + 32, iy - 16]]) +
    line(ix, iy - 5, ix + 37.5, iy - 5) + circle(ix + 14, iy - 12, 2.2, DOT);
  // steam puffs rising from front of iron
  const steam = path(['M', [69, 48], 'Q', [66, 40], [70, 34], 'Q', [74, 28], [70, 22]]) +
    path(['M', [80, 48], 'Q', [77, 41], [81, 36], 'Q', [85, 31], [81, 25]]);
  // short motion lines behind the iron
  const mot = motionLines(20, 48, { dir: 'left', n: 2, len: 10, gap: 7 });
  return shirt + wrinkles + iron + steam + mot;
})();

// 5. stendere — sagging clothesline between two posts, T-shirt & sock with pegs, pinching hand with cuff at y>=22
S.stendere = (() => {
  const posts = line(10, 32, 10, GROUND) + line(90, 38, 90, GROUND) +
    line(6, GROUND, 94, GROUND);
  // gently sagging clothesline dipping ~5 units in the middle
  const rope = path(['M', [10, 41], 'Q', [50, 51], [90, 41]]);
  // T-shirt hanging on left
  const shirt = path([
    'M', [27, 46], 'Q', [34, 50], [41, 46], 'L', [48, 49], 'L', [52, 58], 'L', [46, 61], 'L', [44, 56],
    'L', [44, 80], 'L', [24, 80], 'L', [24, 56], 'L', [22, 61], 'L', [16, 58], 'L', [20, 49], 'Z',
  ], W);
  // sock hanging on right
  const sock = path([
    'M', [60, 45], 'L', [72, 45], 'L', [72, 63], 'L', [80, 68],
    'Q', [84, 72], [80, 77], 'Q', [76, 81], [70, 78], 'L', [61, 72], 'Q', [59, 69], [60, 64], 'Z',
  ], W) + line(60, 51, 72, 51);
  // wooden clothespins (pegs)
  const peg = (x, y) => rect(x - 2.3, y - 7, 4.6, 11, 1.5, K);
  const pegs = peg(25, 44) + peg(42, 46) + peg(66, 44);
  // small recognisable pinching hand (rounded index + opposing thumb pinching sock peg, cuff at y>=22)
  const pinHand = path([
    'M', [85, 24], 'L', [76, 24], 'Q', [70, 24], [66, 30], 'Q', [64, 34], [68, 35],
    'L', [73, 33], 'Q', [72, 36], [69, 37], 'Q', [67, 40], [72, 41],
    'Q', [79, 41], [85, 36], 'Z',
  ], W) + rect(85, 23, 8, 14, 1.5, W);
  return posts + rope + shirt + sock + pegs + pinHand;
})();

// 6. spazzare — child (ponytail at x>=6) holding long scopa broom with fan bristles sweeping dust toward dustpan
S.spazzare = (() => {
  const legs = tube([[24, 72], [23, 88], [27, 88]], 4) + tube([[32, 72], [35, 88], [39, 88]], 4);
  const torso = rect(19, 51, 18, 21, 5, W);
  const hd = head({ x: 29, y: 37, r: 12, expr: 'happy', hair: 'ponytail', side: 1, look: 0.2 });
  // long straight broom handle (matching home.js scopa) extending cleanly above upper hand down to fan bristles on floor
  const handle = line(30, 30, 58, 74, 'stroke-width="4"');
  const broomHead = poly([[52, 74], [63, 70], [71, 90], [49, 91]], W) +
    line(52, 79, 65, 75) +
    line(54, 79, 53, 90) + line(58, 78, 59, 90) + line(61.5, 77, 64, 89) + line(64.5, 76, 68, 89);
  const backArm = tube([[23, 55], [30, 56], [40, 48]], 3.2) + handDot(40, 48, { child: true, scale: 0.84 });
  const frontArm = tube([[35, 56], [42, 62], [48, 60]], 3.2) + handDot(48, 60, { child: true, scale: 0.84 });
  const dust = circle(74, 88, 2, DOT) + circle(77, 83, 1.9, DOT) + circle(80, 88, 1.9, DOT);
  const sweep = path(['M', [71, 74], 'Q', [76, 75], [78, 79]]) +
    path(['M', [70, 80], 'Q', [73, 81], [74, 84]]);
  const pan = poly([[81, 91], [92, 91], [92, 78], [84, 82]], W) +
    line(90, 78, 93, 65);
  return line(6, GROUND, 94, GROUND) + legs + torso + handle + broomHead + backArm + frontArm + hd + dust + sweep + pan;
})();

// 7. buttare — kit open hand palm-down (TL=0) dropping round crinkled paper ball into objects.js cestino + down arrow
S.buttare = (() => {
  // cestino (matching objects.js cestino)
  const bin = poly([[28, 58], [70, 58], [64, 92], [34, 92]], W) +
    rect(24, 52, 50, 7, 2.5, W) +
    line(39, 64, 41, 86) + line(49, 64, 49, 86) + line(59, 64, 57, 86);
  // round crinkled paper ball (bumpy circular silhouette + 3 crisp crease lines)
  const paper = path([
    'M', [52, 33], 'Q', [58, 32], [60, 37], 'Q', [63, 41], [59, 46],
    'Q', [57, 50], [51, 49], 'Q', [45, 49], [44, 43],
    'Q', [42, 38], [46, 35], 'Q', [49, 32], [52, 33], 'Z',
  ], W) +
    path(['M', [47, 39], 'Q', [52, 42], [57, 38]], 'stroke-width="2.6"') +
    path(['M', [49, 45], 'Q', [53, 43], [56, 46]], 'stroke-width="2.6"') +
    line(52, 41, 51, 46, 'stroke-width="2.6"');
  // kit open hand palm-down cleanly clear of x<18, y<18 corner, with crisp release gap above paper ball
  const dropHand = hand({ x: 30, y: 28.5, size: 29, kind: 'open', rot: 110, flip: true });
  const arr = arrow(77, 25, 77, 49, { size: 7.5, filled: true });
  return bin + paper + dropHand + arr;
})();

// 8. riordinare — open toy box with 3 clear toys (macchinina, ball, block) on left arc, 3 arrows into box, sparkle above rim
S.riordinare = (() => {
  // open toy box on bottom-right (within x<=94)
  const box = rect(50, 60, 38, 30, 3, W) +
    path(['M', [50, 60], 'L', [43, 52]]) + path(['M', [88, 60], 'L', [93, 52]]) +
    line(50, 68, 88, 68) + star(69, 79, 6.5, { filled: true });
  // 3 clear toys on a left arc (y 26..88): macchinina (width 29), ball, block
  const toyCar = path([
    'M', [17, 32], 'L', [17, 27], 'Q', [17, 24], [22, 23], 'Q', [25, 16], [32, 16],
    'Q', [38, 16], [40, 23], 'L', [44, 24], 'Q', [46, 25], [46, 32], 'Z',
  ], W) +
    path(['M', [25.5, 23.5], 'Q', [27.5, 19], [32, 19], 'Q', [36, 19], [37.5, 23.5], 'Z'], 'stroke-width="2.2" fill="#fff"') +
    circle(24, 32.5, 4.2, W) + circle(24, 32.5, 1.4, DOT) +
    circle(39, 32.5, 4.2, W) + circle(39, 32.5, 1.4, DOT);
  const toyBall = seamBall(17, 54, 8.5);
  const toyBlock = rect(13, 72, 16, 16, 2.5, W) + circle(21, 80, 2.6, DOT);
  // three short curved arrows from each toy into the open box
  const a1 = curvedArrow(49, 28, 66, 52, { bend: -0.32, size: 6 });
  const a2 = curvedArrow(28, 51, 49, 56, { bend: -0.25, size: 6 });
  const a3 = curvedArrow(32, 78, 45, 67, { bend: 0.25, size: 6 });
  return box + toyCar + toyBall + toyBlock + a1 + a2 + a3 + sparkle(80, 40, 7);
})();

// 9. versare — tilted jug pouring clear stream into half-full glass (food.js bicchiere)
S.versare = (() => {
  const jug = rotate(
    path(['M', [16, 28], 'C', [6, 28], [6, 48], [17, 48]], 'stroke-width="4"') +
    path([
      'M', [16, 23], 'L', [42, 23], 'L', [48, 20], 'L', [42, 31],
      'L', [41, 51], 'Q', [41, 56], [35, 56], 'L', [22, 56], 'Q', [16, 56], [16, 51], 'Z',
    ], W) + line(18, 39, 40, 39),
    42, 32, 38,
  );
  const stream = path(['M', [51, 38], 'Q', [64, 44], [66, 69]], 'stroke-width="4.5"');
  const gl = glass(68, 54, 16.5, GROUND, { water: 72 });
  return jug + gl + stream;
})();

// 10. riempire — beach bucket under falling stream, dashed lower levels + bold top level + rising arrow
S.riempire = (() => {
  // falling stream + splash drops into bucket
  const stream = line(50, 14, 50, 44, 'stroke-width="4.5"') +
    drop(40, 28, 8.5, { filled: true }) + drop(60, 33, 8.5, { filled: true });
  // curved bail handle resting on the side
  const handle = path(['M', [24, 50], 'C', [12, 62], [14, 80], [27, 84]]);
  // tapered beach bucket body
  const bucket = path(['M', [25, 46], 'L', [75, 46], 'L', [68, GROUND], 'L', [32, GROUND], 'Z'], W) +
    rect(21, 41, 58, 7, 3, W);
  // dashed earlier fill levels + solid rising brim level + internal up-arrow cue
  const levels = line(34, 81, 66, 81, 'stroke-dasharray="4 4"') +
    line(31, 69, 69, 69, 'stroke-dasharray="4 4"') +
    path(['M', [28, 57], 'Q', [39, 54], [50, 57], 'T', [72, 57]]);
  const arr = arrow(85, 86, 85, 46, { size: 8.5, filled: true });
  return handle + stream + bucket + levels + arr;
})();

// 11. annaffiare — child (scale 0.78) holding watering can tilted toward potted flower on right, clear drop corridor
S.annaffiare = (() => {
  const o = { x: 22, child: true, scale: 0.78, facing: 'right', arms: ['reach', 'down'], expr: 'happy', hair: 'short' };
  const p = personPoints(o);
  const hx = p.hand.front.x, hy = p.hand.front.y;
  // compact tilted watering can held by its handle at the child's hand, generous open drop corridor before flower
  const can = rotate(
    path(['M', [hx + 1, hy - 9], 'C', [hx - 7, hy - 9], [hx - 7, hy + 4], [hx + 2, hy + 4]]) +
    path(['M', [hx + 3, hy - 11], 'C', [hx + 3, hy - 17], [hx + 14, hy - 17], [hx + 14, hy - 11]]) +
    path(['M', [hx + 16, hy], 'L', [hx + 25, hy - 7], 'L', [hx + 27, hy - 4], 'L', [hx + 18, hy + 4]], W) +
    rect(hx + 1, hy - 11, 17, 15, 3, W) + line(hx + 1, hy - 5, hx + 18, hy - 5),
    24, hx + 8, hy - 4,
  );
  // 3 clear drops falling in the open space between spout and flower
  const spray = drop(63, 52, 6.8, { rot: -18, filled: true }) +
    drop(71, 54, 6.8, { rot: -10, filled: true }) +
    drop(67, 62, 6.8, { rot: -14, filled: true });
  // potted blooming flower on bottom-right (x≈82)
  const fx = 82;
  const pot = poly([[74, 81], [90, 81], [87, GROUND], [77, GROUND]], W) + rect(72, 78, 20, 4, 1.5, W);
  const stem = line(fx, 73, fx, 78);
  return line(6, GROUND, 94, GROUND) + person({ ...o, prop: can }) + handDot(hx, hy, o) + spray + stem + pot + flowerHead(fx, 67, 5.6, 3.4);
})();

// 12. sporcare — surprised child (arms raised clear of splash, x>=8), arc of 3 drops hitting shirt blot from tipped pot
S.sporcare = (() => {
  const o = { x: 29, child: true, scale: 0.80, facing: 'right', arms: 'up', expr: 'surprised', hair: 'short' };
  const p = personPoints(o);
  // messy blot on child's white shirt + 3 crisp splash ticks around the blot
  const bx = p.chest.x + 1, by = p.chest.y + 3;
  const blot = path([
    'M', [bx - 4, by - 1],
    'C', [bx - 7, by + 3], [bx - 3, by + 9], [bx + 2, by + 7],
    'C', [bx + 7, by + 8], [bx + 7, by + 2], [bx + 3, by - 1],
    'C', [bx + 1, by - 4], [bx - 2, by - 3], [bx - 4, by - 1], 'Z',
  ], K) +
    line(bx + 8, by - 3, bx + 12, by - 6, 'stroke-width="2.4"') +
    line(bx + 9, by + 2, bx + 13, by + 2, 'stroke-width="2.4"') +
    line(bx + 8, by + 7, bx + 12, by + 9, 'stroke-width="2.4"');
  // tipped paint pot on the right
  const pot = rotate(
    path(['M', [73, 66], 'L', [89, 66], 'L', [86, 85], 'L', [76, 85], 'Z'], W) +
    rect(71, 62, 20, 5, 2, W),
    -64, 80, 76,
  );
  const puddle = path(['M', [60, GROUND], 'Q', [63, 86], [73, 87], 'Q', [82, 86], [85, GROUND], 'Z'], K);
  // unobstructed arc of 3 drops flying from tipped pot mouth to hit the blot on the shirt
  const splash = drop(65, 67, 7.2, { rot: 60, filled: true }) +
    drop(56, 60, 7.2, { rot: 95, filled: true }) +
    drop(46, 64, 7.2, { rot: 125, filled: true });
  return line(6, GROUND, 94, GROUND) + puddle + pot + person(o) + blot + splash;
})();

// 13. raccogliere — child bending forward on one knee picking a ball off the ground with up arrow right above ball
S.raccogliere = (() => {
  const backLeg = tube([[34, 73], [22, 82], [12, 88], [10, 85]], 4.2);
  const frontLeg = tube([[40, 73], [50, 75], [49, 88], [53, 88]], 4.2);
  const backArm = tube([[42, 57], [36, 70]], 3.2);
  const torso = rotate(rect(29, 50, 19, 25, 6.5, W), 36, 38, 64);
  const hd = head({ x: 52, y: 40, r: 13, expr: 'happy', hair: 'curly', look: 0.2 });
  const frontArm = tube([[45, 56], [56, 69], [68, 78]], 3.3) + handDot(68, 78, { child: true, scale: 0.9 });
  const b = seamBall(76, 82, 9);
  const arr = arrow(78, 67, 78, 34, { size: 8, filled: true });
  return line(6, GROUND, 94, GROUND) + backLeg + backArm + torso + frontLeg + b + frontArm + hd + arr;
})();

// ─────────── Tools and work (7) ───────────

// 14. lavorare — adult (scale 1) in work helmet holding big wrench + gear + effort marks
S.lavorare = (() => {
  const o = { x: 30, child: false, scale: 0.95, facing: 'right', arms: ['offer', 'down'], expr: 'happy', hair: 'short' };
  const p = personPoints(o);
  const hx = p.head.x, hy = p.head.y, hr = p.head.r;
  // worker hard hat sitting cleanly above the eyebrows
  const helmet = path([
    'M', [hx - hr - 2, hy - hr * 0.32],
    'C', [hx - hr - 2, hy - hr * 1.48], [hx + hr + 2, hy - hr * 1.48], [hx + hr + 2, hy - hr * 0.32], 'Z',
  ], W) + line(hx - hr - 5, hy - hr * 0.32, hx + hr + 6, hy - hr * 0.32) +
    line(hx, hy - hr * 1.28, hx, hy - hr * 0.32);
  const wr = wrench(p.hand.front.x + 12, p.hand.front.y - 10, 32, -40);
  const cog = gear(77, 68, 15, 10.5, 8);
  const marks = line(68, 30, 73, 24) + line(78, 36, 85, 33);
  return person({ ...o, prop: wr }) + helmet + cog + marks;
})();

// 15. aggiustare — toy car with crack & detached front wheel, clean wrench turning wheel back on + sparkle
S.aggiustare = (() => {
  // toy car body shifted slightly left to open breathing room for wheel + wrench
  const carBody = path([
    'M', [8, 73], 'L', [8, 60], 'Q', [8, 50], [18, 48], 'Q', [22, 33], [39, 33],
    'Q', [52, 33], [56, 48], 'L', [63, 50], 'Q', [69, 52], [69, 62], 'L', [69, 73], 'Z',
  ], W) +
    path(['M', [24, 49], 'Q', [27, 39], [38, 39], 'Q', [48, 39], [50, 49], 'Z'], W) +
    polyline([[33, 55], [37, 60], [34, 64], [38, 68]], 'stroke-width="2.6"');
  const rearWheel = circle(22, 75, 10, W) + circle(22, 75, 3.3, DOT);
  // front wheel slightly offset right & being bolted back on
  const frontWheel = circle(60, 78, 10, W) + circle(60, 78, 3.3, DOT);
  // clean open-jaw wrench angled up-right, gripping the wheel hub without overlapping car body
  const wr = wrench(76, 56, 36, 122);
  const turn = curvedArrow(56, 28, 82, 28, { bend: 0.4, size: 6.5 });
  return carBody + rearWheel + frontWheel + wr + turn + sparkle(86, 46, 7);
})();

// 16. martellare — kit fist raising martello-style claw hammer diagonally above nail in plank, striking face down at nail
S.martellare = (() => {
  const plank = rect(12, 76, 76, 15, 2.5, W) + line(20, 83.5, 44, 83.5) + line(62, 83.5, 80, 83.5);
  const nail = rect(57, 58, 14, 4.5, 1.5, K) + rect(62, 62.5, 4, 13.5, 0, W);
  // martello-style T-shaped claw hammer anchored at head (54,30), handle through fist at (28,52), striking face pointing at nail (64,58)
  const hm = axis(54, 30, -40), H = (segs, attrs = W) => path(mapS(hm, segs), attrs);
  const handle = H(['M', [-42, -3.5], 'L', [0, -3.5], 'L', [0, 3.5], 'L', [-42, 3.5], 'Z'], W);
  const headH = H([
    'M', [-6.5, 17], 'L', [6.5, 17], 'L', [6.5, 8.5], 'L', [4.5, 7.5], 'L', [4.5, -5.5],
    'Q', [4, -13], [-3.5, -18], 'L', [-1, -11.5], 'L', [-8.5, -14.5],
    'Q', [-5.5, -10], [-4.5, -5.5], 'L', [-4.5, 7.5], 'L', [-6.5, 8.5], 'Z',
  ], W);
  // recognisable kit fist with sleeve cuff gripping lower-left handle
  const fist = hand({ x: 27, y: 53, size: 27, kind: 'fist', rot: 48 }) +
    rotate(rect(10, 57, 13, 6, 1.5, W), 48, 16.5, 60);
  // one curved motion arc from hammer head down toward nail head + impact marks
  const swing = curvedArrow(74, 35, 75, 55, { bend: -0.32, size: 7 });
  const impact = line(76, 61, 84, 59) + line(76, 67, 84, 68) + line(51, 61, 44, 59);
  return plank + nail + handle + headH + fist + swing + impact;
})();

// 17. avvitare — screwdriver pushed into screw on plank with bold clockwise curved arrow around handle
S.avvitare = (() => {
  const plank = rect(14, 76, 72, 15, 2.5, W);
  const screw = path(['M', [40, 62], 'Q', [50, 56], [60, 62], 'Z'], W) +
    path(['M', [45, 62], 'L', [46, 76], 'L', [54, 76], 'L', [55, 62], 'Z'], W) +
    line(43, 67, 57, 65) + line(44, 72, 56, 70);
  const shaft = rect(47.5, 42, 5, 16, 0, W);
  const sdHandle = rect(41, 14, 18, 28, 7, W) + line(47, 19, 47, 37) + line(53, 19, 53, 37);
  const turn = path(['M', [22, 30], 'C', [22, 47], [78, 47], [78, 30]]) +
    poly([[71, 34], [78, 28], [82, 37]], K);
  return plank + screw + shaft + sdHandle + turn;
})();

// 18. cucire — sewing needle with distinct open eye & long wavy thread passing through cloth + dashed stitches
S.cucire = (() => {
  const cloth = path([
    'M', [10, 56], 'Q', [30, 48], [50, 56], 'Q', [70, 64], [90, 56],
    'L', [86, 88], 'Q', [66, 94], [48, 86], 'Q', [28, 78], [12, 86], 'Z',
  ], W);
  const stitches = path(['M', [19, 73], 'Q', [38, 66], [56, 70]], 'stroke-dasharray="5 5"');
  // tilted sewing needle with clear open eye at the blunt end
  const nm = axis(60, 66, -54), N = (segs, attrs = W) => path(mapS(nm, segs), attrs);
  const eyePt = nm([42, 0]);
  // long flowing wavy thread coming right through the needle eye
  const thread = path([
    'M', eyePt,
    'C', [72, 16], [42, 12], [44, 30],
    'C', [46, 44], [22, 46], [16, 34],
  ]);
  const needle = N(['M', [-5, 0], 'L', [36, -3.5], 'Q', [49, -4.5], [49, 0], 'Q', [49, 4.5], [36, 3.5], 'Z'], W);
  const eyeHole = rotate(ellipse(eyePt[0], eyePt[1], 4.2, 1.8, W), -54, eyePt[0], eyePt[1]);
  return cloth + stitches + thread + needle + eyeHole;
})();

// 19. dipingere — child at easel painting big bold rainbow arc on canvas, paint pot on floor
S.dipingere = (() => {
  const o = { x: 22, child: true, scale: 0.86, facing: 'right', arms: ['reach', 'down'], hair: 'curly', expr: 'very-happy' };
  const p = personPoints(o);
  const legs = line(65, 62, 57, GROUND) + line(83, 62, 89, GROUND) + line(74, 20, 74, 28);
  const canvas = rect(55, 28, 37, 34, 2, W) + line(52, 62, 94, 62);
  const painting = path(['M', [62, 56], 'A', '12 12 0 0 1', [86, 56]]) +
    path(['M', [67, 56], 'A', '7 7 0 0 1', [81, 56]]);
  const brush = line(p.hand.front.x - 2, p.hand.front.y + 2, 61, 44, 'stroke-width="3.2"') +
    circle(62, 43, 3.2, K);
  const pot = rect(41, 79, 12, 13, 2, W) + line(41, 84, 53, 84);
  return line(6, GROUND, 94, GROUND) + legs + canvas + painting + pot + person({ ...o, prop: brush });
})();

// 20. fotografare — child holding crisp camera up to eye (strictly 2 arms!), flash rays toward flower
S.fotografare = (() => {
  const o = { x: 26, child: true, scale: 0.88, facing: 'right', arms: ['chin', 'down'], hair: 'short', expr: 'happy' };
  const p = personPoints(o);
  // camera held clearly right at eye height by the raised front arm
  const cx = p.head.x + 15, cy = p.head.y + 1;
  const cam = rect(cx - 5, cy - 12, 10, 4, 1, W) +
    rect(cx - 10, cy - 8, 24, 16, 3, W) +
    circle(cx + 4, cy, 4.8, W) + circle(cx + 4, cy, 1.8, DOT);
  const flash = line(cx + 18, cy - 7, cx + 26, cy - 13) +
    line(cx + 19, cy, cx + 28, cy) +
    line(cx + 18, cy + 7, cx + 26, cy + 13);
  const fx = 81;
  const fl = line(fx, 62, fx, GROUND) +
    path(['M', [fx, 80], 'Q', [fx - 9, 73], [fx - 11, 79], 'Q', [fx - 5, 83], [fx, 80]], W) +
    flowerHead(fx, 54, 7.5, 4.5);
  return line(6, GROUND, 94, GROUND) + person({ ...o, prop: cam }) + flash + fl;
})();

// ─────────── Play and playground (12) ───────────

// 21. tirare — mirror pair of actions.js `spingere`: child (x≈31, head back x>=8) leaning back pulling taut rope with both hands
S.tirare = (() => {
  const lean = -14, fx = 31, fy = GROUND - 2;
  const o = { child: true, scale: 0.82, x: fx, y: fy, facing: 'right', arms: ['offer', 'cross'], legs: 'walk', expr: 'happy', hair: 'short' };
  const p = personPoints(o);
  const [hx1, hy1] = rotPt(p.hand.back.x, p.hand.back.y, lean, fx, fy);
  const [hx2, hy2] = rotPt(p.hand.front.x, p.hand.front.y, lean, fx, fy);
  const bx = 64, top = 56, mid = (bx + 92) / 2;
  const box = rect(bx, top, 92 - bx, GROUND - top, 3, W) + line(bx, top + 9, 92, top + 9) + rect(mid - 3, top, 6, 16, 0, W);
  const handleRing = circle(bx, top + 12, 3.2, W);
  const rope = line(hx1, hy1, hx2, hy2, 'stroke-width="3.6"') + line(hx2, hy2, bx - 3, top + 12, 'stroke-width="3.6"');
  const arr = arrow(84, 42, 54, 42, { size: 8, filled: true });
  return line(6, GROUND, 94, GROUND) + box + handleRing + rope + rotate(person(o), lean, fx, fy) +
    handDot(hx2, hy2, o) + handDot(hx1, hy1, o) + arr;
})();

// 22. dondolare — joyful child between TWO fully visible ropes from shortened top bar at y=21 + double-headed arc below
S.dondolare = (() => {
  const bar = line(26, 21, 74, 21) + line(30, 21, 30, 26) + line(70, 21, 70, 26);
  // both ropes clearly visible outside the head/torso from bar to seat ends
  const backRope = line(34, 21, 36, 68);
  const frontRope = line(66, 21, 68, 66);
  const seat = rotate(rect(33, 66, 36, 5.5, 2.5, W), -7, 51, 69);
  const legs = tube([[54, 67], [69, 63], [77, 70]], 4);
  const torso = rotate(rect(44, 48, 15, 20, 5, W), -7, 51, 58);
  const hd = head({ x: 51, y: 35, r: 11.2, expr: 'very-happy', hair: 'short', look: 0.22 });
  const backArm = tube([[46, 53], [35, 50]], 3.2) + handDot(35, 50, { child: true, scale: 0.82 });
  const frontArm = tube([[57, 53], [67, 50]], 3.2) + handDot(67, 50, { child: true, scale: 0.82 });
  const arc = curvedArrow(20, 83, 82, 83, { head: 'both', bend: -0.34, size: 7.5 });
  return bar + backRope + frontRope + legs + seat + torso + backArm + frontArm + hd + arc;
})();

// 23. scivolare — happy child two-thirds down the chute, arms up, 3 motion lines BEHIND along chute + down curved arrow
S.scivolare = (() => {
  const ladder = line(10, 32, 10, GROUND) + line(20, 32, 20, GROUND) +
    line(10, 46, 20, 46) + line(10, 60, 20, 60) + line(10, 74, 20, 74) + line(10, 85, 20, 85);
  const chute = path([
    'M', [8, 32], 'L', [26, 32], 'Q', [32, 32], [38, 40], 'L', [76, 80], 'Q', [82, 87], [92, 87],
    'L', [92, 92], 'Q', [78, 92], [70, 84], 'L', [31, 44], 'Q', [27, 39], [22, 39], 'L', [8, 39], 'Z',
  ], W);
  // child placed two-thirds down the chute, arms joyfully up
  const cLegs = tube([[61, 67], [75, 79], [79, 76]], 4);
  const cBackArm = tube([[60, 53], [70, 42]], 3.2) + handDot(70, 42, { child: true, scale: 0.8 });
  const cTorso = rotate(rect(50, 50, 15, 19, 5, W), -34, 57, 60);
  const cFrontArm = tube([[53, 55], [46, 46]], 3.2) + handDot(46, 46, { child: true, scale: 0.8 });
  const cHead = head({ x: 52, y: 39, r: 10.5, expr: 'laughing', hair: 'short', look: 0.25 });
  // 3 motion lines BEHIND the child, parallel to the chute (up-left of child, cleanly separated from hand)
  const mot = motionLines(38, 31, { dir: -135, n: 3, len: 11, gap: 5.5 });
  // curved arrow along the chute pointing down to the exit
  const exitArr = curvedArrow(74, 54, 89, 76, { bend: -0.22, size: 7, filled: true });
  return line(6, GROUND, 94, GROUND) + ladder + chute + cBackArm + cLegs + cTorso + cFrontArm + cHead + mot + exitArr;
})();

// 24. arrampicare — child in clean side view against climbing wall (TR=0), no tangled limbs, up arrow left & filled dot holds
S.arrampicare = (() => {
  const wall = rect(64, 20, 26, 72, 3, W) +
    circle(69, 27, 3.8, K) + circle(82, 37, 3.8, K) + circle(70, 50, 3.8, K) +
    circle(82, 60, 3.8, K) + circle(69, 72, 3.8, K) + circle(70, 85, 3.8, K);
  // clean separated side-view limbs: straight leg on lower hold, knee raised to mid hold, one arm straight up, one bent
  const straightLeg = tube([[43, 69], [52, 85], [63, 85]], 4);
  const kneeLeg = tube([[49, 67], [57, 63], [63, 72]], 4);
  const bentArm = tube([[51, 54], [58, 56], [65, 50]], 3.2) + handDot(65, 50, { child: true, scale: 0.82 });
  const upArm = tube([[51, 50], [60, 39], [65, 27]], 3.2) + handDot(65, 27, { child: true, scale: 0.82 });
  const torso = rect(38, 48, 15, 22, 5, W);
  const hd = head({ x: 44, y: 36, r: 11, expr: 'happy', hair: 'short', look: 0.25 });
  const arr = arrow(17, 74, 17, 28, { size: 8, filled: true });
  return line(6, GROUND, 94, GROUND) + wall + straightLeg + bentArm + upArm + torso + kneeLeg + hd + arr;
})();

// 25. acchiappare — child with BOTH arms raised up & forward catching ball clear of face, dashed arc from right edge at y≈29
S.acchiappare = (() => {
  const legs = tube([[24, 73], [23, 88], [27, 88]], 4.2) + tube([[34, 73], [36, 88], [40, 88]], 4.2);
  const backArm = tube([[35, 53], [47, 40], [56, 29]], 3.3) + handDot(56, 29, { child: true, scale: 0.85 });
  const torso = rect(20, 52, 19, 22, 5.5, W);
  const frontArm = tube([[36, 58], [50, 53], [62, 45]], 3.3) + handDot(62, 45, { child: true, scale: 0.85 });
  const hd = head({ x: 29, y: 38, r: 12, expr: 'very-happy', hair: 'pigtails', look: 0.25 });
  const ballX = 65, ballY = 36;
  // crisp dashed arc starting at right edge at y≈29 curving cleanly into the hands, motion marks cleanly below
  const tr = path(['M', [93, 29], 'Q', [82, 24], [ballX + 10, ballY - 4]], 'stroke-dasharray="4 4.5"');
  const mt = line(77, 37, 86, 36) + line(78, 43, 85, 42);
  return line(6, GROUND, 94, GROUND) + backArm + legs + torso + frontArm + hd + tr + mt + seamBall(ballX, ballY, 8.5);
})();

// 26. calciare — child swinging one leg forward kicking football with impact lines & motion lines
S.calciare = (() => {
  const standLeg = tube([[24, 70], [22, 88], [26, 88]], 4.4);
  const kickLeg = tube([[30, 70], [45, 72], [58, 64], [61, 60]], 4.4);
  const backArm = tube([[22, 51], [12, 60]], 3.4) + handDot(12, 60, { child: true, scale: 0.9 });
  const frontArm = tube([[34, 51], [45, 56]], 3.4) + handDot(45, 56, { child: true, scale: 0.9 });
  const torso = rect(19, 47, 18, 24, 5.5, W);
  const hd = head({ x: 28, y: 31, r: 12.5, expr: 'very-happy', hair: 'short', look: 0.25 });
  const impact = line(58, 52, 62, 47) + line(60, 70, 65, 74);
  const ball = football(76, 56, 12.5);
  const mot = motionLines(64, 42, { dir: 145, n: 2, len: 9, gap: 6 });
  return line(6, GROUND, 94, GROUND) + backArm + standLeg + kickLeg + torso + frontArm + hd + impact + mot + ball;
})();

// 27. pescare — child sitting on bank holding fishing rod, line into wavy water with fish on hook & splash
S.pescare = (() => {
  const bank = path(['M', [6, 75], 'L', [42, 75], 'Q', [45, 83], [42, GROUND], 'L', [6, GROUND], 'Z'], W);
  const water = path(['M', [42, 82], 'Q', [51, 76], [60, 82], 'T', [78, 82], 'T', [94, 82]]);
  const water2 = path(['M', [46, 91], 'Q', [55, 86], [64, 91], 'T', [82, 91], 'T', [92, 91]]);
  const o = { x: 23, y: 78, child: true, scale: 0.80, legs: 'sit', facing: 'right', arms: ['offer', 'down'], expr: 'very-happy', hair: 'short' };
  const p = personPoints(o);
  const rod = path(['M', [p.hand.front.x - 2, p.hand.front.y], 'Q', [54, 30], [72, 22]]);
  const fLine = line(72, 22, 72, 48);
  const fish = path([
    'M', [72, 46], 'C', [81, 52], [81, 63], [72, 68],
    'L', [79, 75], 'L', [65, 75], 'L', [72, 68],
    'C', [63, 63], [63, 52], [72, 46], 'Z',
  ], W) + circle(74.5, 53, 1.8, DOT);
  const splash = drop(57, 68, 7, { rot: 45, filled: true }) + drop(87, 68, 7, { rot: -45, filled: true });
  return bank + water + water2 + rod + fLine + fish + splash + person(o);
})();

// 28. volare — round friendly uccellino-style bird with raised rounded V-wings (y>=19), looping trail & cloud below
S.volare = (() => {
  const cloud = path([
    'M', [46, 88], 'Q', [38, 88], [39, 81], 'Q', [40, 74], [49, 75],
    'Q', [52, 68], [62, 68], 'Q', [71, 68], [73, 76], 'Q', [82, 76], [81, 83],
    'Q', [80, 88], [72, 88], 'Z',
  ], W);
  const trail = path([
    'M', [10, 76], 'C', [24, 80], [36, 64], [28, 54],
    'C', [20, 44], [12, 56], [22, 62],
    'C', [32, 66], [38, 52], [43, 47],
  ], 'stroke-dasharray="4 5"');
  // two rounded wings raised in a V above the body (tips at y>=20)
  const backWing = path(['M', [57, 41], 'C', [50, 31], [43, 22], [48, 20.5], 'C', [53.5, 19.5], [60, 29], [62, 40], 'Z'], W);
  const tail = path(['M', [46, 47], 'L', [35, 42], 'L', [37, 52], 'Z'], W);
  const beak = poly([[77, 41], [87, 44], [77, 47]], K);
  // plump round friendly uccellino body
  const body = path([
    'M', [66, 33], 'C', [75, 33], [79.5, 39], [78.5, 47], 'C', [76.5, 57], [65, 60], [54, 59],
    'C', [45, 58], [42, 50], [45, 45], 'C', [48, 40], [56, 33], [66, 33], 'Z',
  ], W);
  const frontWing = path(['M', [54, 47], 'C', [58, 33], [64, 21.5], [70, 22.5], 'C', [75, 23.5], [70, 37], [63, 48], 'Z'], W);
  const eye = circle(72, 41, 2.3, DOT);
  return cloud + trail + backWing + tail + beak + body + frontWing + eye;
})();

// 29. scavare — tilted spade pushed into sand mound beside scooped hole, flying sand dots & beach bucket
S.scavare = (() => {
  const ground = path([
    'M', [6, 86], 'Q', [24, 62], [44, 80], 'Q', [56, 95], [70, 82], 'L', [94, 82],
  ], W) + line(6, GROUND, 94, GROUND);
  const sm = axis(54, 74, -130), M = (segs, attrs = W) => path(mapS(sm, segs), attrs);
  const blade = M(['M', [-10, -8], 'L', [8, -9], 'L', [8, 9], 'L', [-10, 8], 'Q', [-17, 0], [-10, -8], 'Z'], W);
  const shaft = M(['M', [8, -2.5], 'L', [44, -2.5], 'L', [44, 2.5], 'L', [8, 2.5], 'Z'], W);
  const dHandle = M(['M', [44, -9], 'L', [54, -9], 'Q', [58, -9], [58, 0], 'Q', [58, 9], [54, 9], 'L', [44, 9], 'Z'], W);
  const sandDots = circle(56, 52, 2.5, DOT) + circle(64, 42, 2.8, DOT) + circle(73, 47, 2.3, DOT) +
    circle(67, 56, 2.2, DOT) + path(['M', [56, 66], 'Q', [61, 52], [69, 48]], 'stroke-dasharray="2 4"');
  const bucket = poly([[74, 64], [91, 64], [89, 84], [76, 84]], W) + rect(72, 60, 21, 5, 2, W);
  return ground + bucket + shaft + dHandle + blade + sandDots;
})();

// 30. festeggiare — happy child with party hat & arms up, confetti + streamer, small cake with candle on right
S.festeggiare = (() => {
  const o = { x: 33, child: true, scale: 0.88, arms: 'up', expr: 'laughing', hair: 'short' };
  const p = personPoints(o);
  const hx = p.head.x, hy = p.head.y - p.head.r;
  const hat = poly([[hx - 8, hy + 2], [hx, hy - 15], [hx + 8, hy + 2]], W) +
    line(hx - 4, hy - 6, hx + 4, hy - 6) + circle(hx, hy - 16, 2.8, K);
  const cake = rect(63, 71, 27, 19, 3, W) +
    path(['M', [63, 78], 'Q', [70, 82], [76.5, 78], 'Q', [83, 82], [90, 78]]) +
    rect(74.5, 57, 4, 14, 1, W) +
    path(['M', [76.5, 55], 'C', [72.5, 51], [74.5, 46], [76.5, 44], 'C', [78.5, 46], [80.5, 51], [76.5, 55], 'Z'], K);
  const confetti = circle(14, 34, 2.5, DOT) + circle(61, 28, 2.5, DOT) + circle(68, 41, 2.1, DOT) +
    circle(83, 33, 2.5, DOT) +
    path(['M', [59, 18], 'Q', [65, 22], [62, 27], 'Q', [59, 31], [66, 35]]) +
    path(['M', [12, 46], 'Q', [18, 50], [14, 56]]);
  return line(6, GROUND, 94, GROUND) + person(o) + hat + cake + confetti;
})();

// 31. cullare — child cradling neonato-style swaddled baby diagonally across chest, rocking arc directly under bundle + notes
S.cullare = (() => {
  const legs = tube([[34, 72], [33, 88], [30, 88]], 4.2) + tube([[46, 72], [47, 88], [50, 88]], 4.2);
  const torso = rect(29, 49, 22, 24, 5.5, W);
  const hd = head({ x: 40, y: 31.5, r: 12.6, expr: 'calm', hair: 'ponytail', side: 1, look: -0.14 });
  // neonato-style oval swaddle held diagonally across chest (+20deg so baby's round face tilts up toward child's face)
  const baby = rotate(
    ellipse(43, 56, 19.5, 10, W) +
    path(['M', [41, 46.5], 'Q', [46, 56], [42, 65.5]]) +
    circle(30, 55, 9.2, W) +
    path(['M', [25.8, 54], 'Q', [27.8, 56.4], [29.6, 54]], 'stroke-width="2.5"') +
    path(['M', [31.2, 54], 'Q', [33.2, 56.4], [35, 54]], 'stroke-width="2.5"') +
    path(['M', [28.4, 59], 'Q', [30.6, 61], [32.8, 59]], 'stroke-width="2.5"') +
    path(['M', [28, 46], 'Q', [30, 43.5], [32.5, 46]], 'stroke-width="2.4"'),
    20, 42, 56,
  );
  // both cradling arms cupping smoothly underneath the swaddle
  const armL = tube([[29, 54], [21, 61], [33, 66]], 3.2) + handDot(33, 66, { child: true, scale: 0.84 });
  const armR = tube([[51, 54], [60, 61], [49, 66]], 3.2) + handDot(49, 66, { child: true, scale: 0.84 });
  // double-headed rocking arc directly under the baby bundle (y≈74), clearly above the feet
  const rockRaw = curvedArrow(21, 74, 61, 74, { head: 'both', bend: -0.24, size: 6.2 });
  const rock = `<g stroke="#fff" stroke-width="7.2">${rockRaw}</g>` + rockRaw;
  // two small notes inside x<88 and y>18
  const lullaby = note(73, 35, 14) + note(81, 47, 11);
  return legs + torso + hd + baby + armL + armR + rock + lullaby;
})();

// 32. suonare — smiling child (closed mouth!) with strictly TWO arms holding 2 drumsticks beating drum + notes
S.suonare = (() => {
  const legs = tube([[20, 73], [19, 88], [23, 88]], 4.4) + tube([[30, 73], [31, 88], [35, 88]], 4.4);
  const backArm = tube([[30, 52], [43, 49], [52, 46]], 3.3) + handDot(52, 46, { child: true, scale: 0.88 });
  const torso = rect(15, 51, 20, 23, 5.5, W);
  const frontArm = tube([[29, 57], [40, 62], [49, 60]], 3.3) + handDot(49, 60, { child: true, scale: 0.88 });
  const hd = head({ x: 25, y: 35, r: 12.8, expr: 'happy', hair: 'short', look: 0.25 });
  const drum = path(['M', [55, 62], 'L', [55, 84], 'A', '17.5 6.5 0 0 0', [90, 84], 'L', [90, 62], 'Z'], W) +
    polyline([[55, 66], [63.5, 88], [72.5, 68], [81.5, 88], [90, 66]]) +
    ellipse(72.5, 62, 17.5, 6.5, W);
  const s1 = line(49, 60, 67, 62) + circle(67, 62, 3, K);
  const s2 = line(52, 46, 78, 57) + circle(78, 57, 3, K);
  const notes = note(62, 41, 17) + note(81, 33, 20);
  return line(6, GROUND, 94, GROUND) + drum + backArm + s2 + legs + torso + frontArm + s1 + hd + notes;
})();

// ─────────── Pretend play and fantasy (5) ───────────

// 33. fare_finta — child holding compact banana against ear & cheek like telefonare phone, playful wink/smile + sparkle
S.fare_finta = (() => {
  const o = { x: 38, child: true, scale: 1.04, facing: 'right', arms: ['ear', 'down'], expr: 'none', hair: 'curly' };
  const p = personPoints(o);
  const hx = p.head.x, hy = p.head.y, hr = p.head.r;
  const winkFace = circle(hx - 0.14 * hr, hy - 0.04 * hr, 2.3, DOT) +
    path(['M', [hx + 0.24 * hr, hy - 0.02 * hr], 'Q', [hx + 0.42 * hr, hy - 0.16 * hr], [hx + 0.56 * hr, hy - 0.02 * hr]]) +
    path(['M', [hx - 0.14 * hr, hy + 0.36 * hr], 'Q', [hx + 0.18 * hr, hy + 0.62 * hr], [hx + 0.5 * hr, hy + 0.36 * hr]]);
  // crisp compact crescent banana (~60% size) held unbroken at side of head: stem at ear, curved tip toward mouth
  const bx = hx + hr + 3, by = hy + 3;
  const banana = path(['M', [bx - 0.5, by - 13.5], 'L', [bx + 1.5, by - 18], 'L', [bx + 5.5, by - 17], 'L', [bx + 4.5, by - 12.5], 'Z'], W) +
    path([
      'M', [bx + 4.5, by - 12.5], 'C', [bx + 14.5, by - 1], [bx + 8, by + 14], [bx - 9.5, by + 14.5],
      'Q', [bx - 11.5, by + 12], [bx - 8.5, by + 9.5],
      'C', [bx + 1.5, by + 7.5], [bx + 4.5, by - 2], [bx - 0.5, by - 12.5], 'Z',
    ], W) +
    circle(bx - 10, by + 12.5, 2, DOT);
  return person(o) + winkFace + banana + sparkle(82, 31, 7.5);
})();

// 34. travestire — child in fluttering cape with thin domino mask only across eyes, white forehead/cheeks & happy mouth visible
S.travestire = (() => {
  const cx = 50, hx = cx, hy = 34, hr = 14.5;
  const cape = path([
    'M', [41, 51], 'Q', [21, 59], [10, 76], 'Q', [20, 81], [28, 77], 'Q', [36, 84], [43, 79],
    'L', [57, 79], 'Q', [66, 83], [74, 75], 'Q', [65, 61], [59, 51], 'Z',
  ], W);
  const legs = tube([[45, 74], [44, 88], [41, 88]], 4.2) + tube([[55, 74], [56, 88], [59, 88]], 4.2);
  const torso = rect(39, 52, 22, 23, 6, W);
  const armL = tube([[40, 56], [27, 48], [hx - 16.5, hy + 1]], 3.3) + handDot(hx - 16.5, hy + 1, { child: true, scale: 0.9 });
  const armR = tube([[60, 56], [73, 48], [hx + 16.5, hy + 1]], 3.3) + handDot(hx + 16.5, hy + 1, { child: true, scale: 0.9 });
  const hd = head({ x: hx, y: hy, r: hr, expr: 'very-happy', hair: 'short' });
  // two crisp ribbon ties fluttering outward at the sides of the head above the hands
  const ties = path(['M', [hx - 14.5, hy - 2.5], 'Q', [hx - 19, hy - 5.5], [hx - 23.5, hy - 4.5]], 'stroke-width="2.4"') +
    path(['M', [hx + 14.5, hy - 2.5], 'Q', [hx + 19, hy - 5.5], [hx + 23.5, hy - 4.5]], 'stroke-width="2.4"');
  // thin black domino mask ONLY across the eyes (~7.5 units tall, stroke="none" so it never bloats)
  const mask = path([
    'M', [hx - 13.5, hy - 4], 'Q', [hx - 6.5, hy - 5.2], [hx, hy - 3.2], 'Q', [hx + 6.5, hy - 5.2], [hx + 13.5, hy - 4],
    'Q', [hx + 14.5, hy + 1.5], [hx + 7, hy + 2.8], 'Q', [hx, hy + 1.2], [hx - 7, hy + 2.8], 'Q', [hx - 14.5, hy + 1.5], [hx - 13.5, hy - 4], 'Z',
  ], 'fill="currentColor" stroke="none"') +
    ellipse(hx - 5.6, hy - 0.8, 3.6, 2.2, 'fill="#fff" stroke="none"') +
    ellipse(hx + 5.6, hy - 0.8, 3.6, 2.2, 'fill="#fff" stroke="none"') +
    circle(hx - 5.6, hy - 0.8, 1.2, DOT) + circle(hx + 5.6, hy - 0.8, 1.2, DOT);
  return cape + legs + torso + hd + ties + mask + armL + armR +
    sparkle(84, 28, 6.5) + star(17, 29, 6, { filled: true });
})();

// 35. raccontare — adult (scale 1) left with open book, story speech bubble with bold castle & star, child listening right
S.raccontare = (() => {
  const a = { x: 22, child: false, scale: 0.84, facing: 'right', arms: 'hold', hair: 'long', expr: 'happy' };
  const pA = personPoints(a);
  const c = { x: 80, child: true, scale: 0.84, facing: 'left', arms: 'down', hair: 'short', expr: 'very-happy' };
  const bk = openBook(pA.hand.front.x + 5, pA.hand.front.y - 2, 24, 14);
  const bub = speechBubble(53, 27, 48, 33, { tail: 'left' });
  const story = miniCastle(46, 39, 0.90) + star(67, 23, 5.5, { filled: true });
  return person({ ...a, prop: bk }) + person(c) + bub + story;
})();

// 36. immaginare — smiling child head shifted right (hair x>=7), matching eyes looking up to thought bubble (TR=0)
S.immaginare = (() => {
  const hd = head({ x: 30, y: 75, r: 17, expr: 'happy', hair: 'curly', look: 0.16 });
  const bub = thoughtBubble(64, 33, 55, 35, { tail: 'left', bumps: 10 });
  const castle = miniCastle(54, 43, 0.82);
  const moon = path(['M', [76, 23], 'A', '6.6 6.6 0 1 0', [78.5, 36.5], 'A', '5 5 0 1 1', [76, 23], 'Z'], K);
  const st = star(66, 25, 4.5, { filled: true });
  return hd + bub + castle + moon + st + sparkle(14, 38, 6) + sparkle(86, 67, 6);
})();

// 37. trasformare — magic wand with sparkle trail, bold arrow transforming plain circle into radiant star
S.trasformare = (() => {
  const wand = tube([[12, 86], [35, 58]], 4) + star(37, 55, 8, { filled: true });
  const before = circle(26, 32, 10.5, W);
  const arr = arrow(42, 32, 58, 32, { size: 7.5, filled: true });
  const after = star(76, 44, 16, { filled: false });
  const sp = sparkle(53, 64, 6.5) + sparkle(85, 23, 5.5) + sparkle(86, 70, 6.5);
  return wand + before + arr + after + sp;
})();

// ─────────── Core verbs for play and care (7) ───────────

// 38. succedere — calm comic starburst ("bang" outline) with bold questionMark inside + small motion ticks
S.succedere = (() => {
  const cx = 50, cy = 54, pts = [];
  const n = 10;
  for (let i = 0; i < n * 2; i++) {
    const t = (-90 + i * 180 / n) * DEG;
    const r = i % 2 === 0 ? (i % 4 === 0 ? 37 : 32) : 23;
    pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
  }
  const burst = poly(pts, W);
  const q = questionMark(50, 54, 38, { bold: true });
  const ticks = line(14, 28, 20, 33) + line(86, 28, 80, 33) + line(50, 10, 50, 15);
  return burst + q + ticks;
})();

// 39. lasciare — palm-up releasing hand with cuff (y<=90) letting go of balloon (top y>=18) on dashed string + up arrow
S.lasciare = (() => {
  const h = hand({ x: 32, y: 74, size: 46, kind: 'palmup', rot: -14 }) +
    rotate(rect(7, 78, 7, 13, 1.5, W), -14, 10.5, 84.5);
  const bx = 64, by = 34;
  const balloon = path([
    'M', [bx, by - 16], 'C', [bx + 12, by - 16], [bx + 15, by - 5], [bx + 13, by + 5],
    'C', [bx + 10, by + 12], [bx + 4, by + 15], [bx, by + 16],
    'C', [bx - 4, by + 15], [bx - 10, by + 12], [bx - 13, by + 5],
    'C', [bx - 15, by - 5], [bx - 12, by - 16], [bx, by - 16], 'Z',
  ], W) + poly([[bx, by + 16], [bx - 3, by + 20], [bx + 3, by + 20]], W) +
    path(['M', [bx - 5.5, by - 4], 'Q', [bx - 5.5, by - 9], [bx - 1, by - 11]]);
  // dashed balloon string running from open palm/fingers up to the rising balloon
  const dashedStr = path(['M', [47, 67], 'Q', [60, 64], [bx, by + 20]], 'stroke-dasharray="3.5 4"');
  const arr = arrow(86, 58, 86, 24, { size: 7.5, filled: true });
  return h + dashedStr + balloon + arr;
})();

// 40. fermare — child leaning back ~18deg, both legs straight forward with heels planted & skid dashes, arms swung back, stop bar at x≈87
S.fermare = (() => {
  const stopBar = rect(82, 34, 9, 58, 3, K);
  // both legs planted forward and straight, toes up so heels dig into the ground
  const backLeg = tube([[36, 68], [46, 87], [51, 83]], 4.2);
  const frontLeg = tube([[42, 68], [62, 87], [68, 82]], 4.2);
  // both arms swung BACK and OUT for balance (cleanly separated from speed lines)
  const backArm = tube([[30, 48], [16, 41]], 3.3) + handDot(16, 41, { child: true, scale: 0.88 });
  const frontArm = tube([[36, 54], [24, 65]], 3.3) + handDot(24, 65, { child: true, scale: 0.88 });
  // torso leaning BACK ~18 degrees
  const torso = rotate(rect(28, 44, 18, 24, 5.5, W), -18, 38, 67);
  // neutral concentrated face (not shocked 'O' eyes)
  const hd = head({ x: 28, y: 30, r: 12.2, expr: 'neutral', hair: 'short', look: 0.22 });
  const mot = motionLines(17, 56, { dir: 'left', n: 3, len: 9, gap: 5.5 });
  // ground line with 2 crisp skid dashes under/in front of the braking heel + tiny scuff spark
  const ground = line(6, GROUND, 51, GROUND) + line(76, GROUND, 94, GROUND);
  const skid = line(55, GROUND, 61, GROUND) + line(66, GROUND, 72, GROUND) + line(69, 87, 73, 85, 'stroke-width="2.5"');
  return ground + skid + stopBar + mot + backArm + backLeg + frontLeg + torso + frontArm + hd;
})();

// 41. riuscire — proud child standing on top of big step/block, one fist up, bold check mark beside
S.riuscire = (() => {
  const step = path([
    'M', [8, GROUND], 'L', [8, 80], 'L', [22, 80], 'L', [22, 69],
    'L', [58, 69], 'L', [58, GROUND], 'Z',
  ], W);
  const o = { x: 40, y: 69, child: true, scale: 0.84, arms: ['up', 'hip'], expr: 'very-happy', hair: 'short' };
  const ok = check(79, 44, 28, { bold: true });
  return line(6, GROUND, 94, GROUND) + step + person(o) + ok;
})();

// 42. tenere — big adult hand from left (big cuff) warmly wrapping 4 fingers over small child hand from right (small cuff) + firm marks
S.tenere = (() => {
  // big adult sleeve cuff on left (30 units tall) + adult wrist & palm base
  const adultCuff = rect(7, 35, 11, 30, 2.5, W);
  const adultBack = path([
    'M', [18, 39], 'Q', [28, 38], [36, 36], 'Q', [49, 32], [59, 39],
    'L', [62, 58], 'Q', [51, 68], [36, 64], 'Q', [28, 62], [18, 61], 'Z',
  ], W);
  // small child hand (~60% size, kit palmup flipped) entering seamlessly from small cuff on right (18 units tall)
  const childHand = hand({ x: 65, y: 52, size: 38, kind: 'palmup', flip: true });
  const childCuff = rect(82, 44, 10, 18, 2, W);
  // adult 4 gently angled rounded fingertips wrapping cleanly OVER the top of the child's hand
  const fingers = rotate(
    rect(59.5, 38, 7.2, 15, 3.6, W) +
    rect(52, 36, 8, 17, 4, W) +
    rect(44.5, 35, 8, 18, 4, W) +
    rect(37, 36, 8, 17, 4, W),
    7, 50, 45,
  );
  // adult thumb curling warmly around the lower/back side of the child's hand
  const adultThumb = path([
    'M', [29, 55], 'Q', [40, 68], [56, 65], 'Q', [61, 63], [59, 58], 'Q', [53, 56], [42, 56],
  ], W);
  // two short firm marks above and below the clasp
  const firm = path(['M', [42, 25], 'Q', [52, 20], [62, 25]]) +
    path(['M', [42, 77], 'Q', [52, 82], [62, 77]]);
  return adultBack + adultCuff + childHand + childCuff + fingers + adultThumb + firm;
})();

// 43. dimenticare — child head (plain mouth, no stray hair stroke) + lower dashed thought bubble (y>=20) with bold dashed ball + "?"
S.dimenticare = (() => {
  const hx = 26, hy = 70, hr = 19;
  const hd = head({ x: hx, y: hy, r: hr, expr: 'neutral', hair: 'short', look: 0.16 }) +
    // one gently raised puzzled brow on left (clear, childlike, plain flat mouth)
    path(['M', [hx - 8, hy - 7.5], 'Q', [hx - 5, hy - 10], [hx - 2, hy - 7.5]], 'stroke-width="2.6"');
  const bx = 68, by = 37, w = 48, h = 32, a = w / 2 * 0.86, b = h / 2 * 0.8, bumps = 9, segs = [];
  const P0 = t => [bx + Math.cos(t) * a, by + Math.sin(t) * b];
  for (let i = 0; i <= bumps; i++) {
    const t = 2 * Math.PI * i / bumps - Math.PI / 2;
    if (i === 0) { segs.push('M', P0(t)); continue; }
    const tm = t - Math.PI / bumps;
    segs.push('Q', [bx + Math.cos(tm) * a * 1.32, by + Math.sin(tm) * b * 1.36], P0(t));
  }
  segs.push('Z');
  const dashedBubble = `<g stroke-dasharray="5 4.5">` +
    path(segs, W) +
    circle(bx - a * 0.62, by + b + h * 0.16, 3, W) +
    circle(bx - a * 0.92, by + b + h * 0.34, 1.9, W) +
    `</g>`;
  // bold simple dashed ball inside the fading thought bubble
  const dashedBall = `<g stroke-dasharray="4.5 3.5" stroke-width="3.2">` +
    circle(bx, by, 9.5, W) +
    path(['M', [bx - 9, by - 1.5], 'Q', [bx, by + 4], [bx + 9, by - 1.5]]) +
    `</g>`;
  const q = questionMark(76, 76, 22, { bold: true });
  return hd + dashedBubble + dashedBall + q;
})();

// 44. condividere — two children inward (x=23,77), each arm reaching with hand ON its separated chocolate-chip cookie half + heart
S.condividere = (() => {
  const c1 = { x: 23, child: true, scale: 0.79, facing: 'right', arms: ['offer', 'down'], hair: 'short', expr: 'very-happy' };
  const c2 = { x: 77, child: true, scale: 0.79, facing: 'left', arms: ['offer', 'down'], hair: 'pigtails', expr: 'very-happy' };
  const p1 = personPoints(c1), p2 = personPoints(c2);
  const cy = p1.hand.front.y - 3, R = 10.5;
  // two clearly separated halves of one round chocolate-chip biscotto split by a single gentle zigzag
  const leftHalf = path([
    'M', [46.5, cy - R], 'A', `${R} ${R} 0 0 0`, [46.5, cy + R],
    'L', [44.5, cy + 4], 'L', [47.5, cy], 'L', [44.5, cy - 4], 'Z',
  ], W) + circle(41, cy - 4.2, 1.6, DOT) + circle(39.5, cy + 1.8, 1.6, DOT) + circle(42.5, cy + 6.2, 1.6, DOT);
  const rightHalf = path([
    'M', [53.5, cy - R], 'A', `${R} ${R} 0 0 1`, [53.5, cy + R],
    'L', [51.5, cy + 4], 'L', [54.5, cy], 'L', [51.5, cy - 4], 'Z',
  ], W) + circle(59, cy - 4.2, 1.6, DOT) + circle(60.5, cy + 1.8, 1.6, DOT) + circle(57.5, cy + 6.2, 1.6, DOT);
  return person(c1) + person(c2) + leftHalf + rightHalf +
    handDot(p1.hand.front.x, p1.hand.front.y, c1) + handDot(p2.hand.front.x, p2.hand.front.y, c2) +
    heart(50, 29, 15, { filled: true });
})();

// ─────────────────────────── entries ───────────────────────────

const V = (id, lemma, meta = {}) => ({ id, lemma, pos: 'verb', category: 'verbs', aux: 'avere', ...meta, svg: S[id] });

export default [
  // Home and kitchen (13)
  V('apparecchiare', 'apparecchiare', { tags: ['tavola', 'preparare la tavola', 'piatto', 'forchetta', 'pranzo', 'cena'] }),
  V('lavare_i_piatti', 'lavare i piatti', { tags: ['piatti', 'lavandino', 'spugna', 'lavastoviglie', 'stoviglie'] }),
  V('asciugare', 'asciugare', { reflexive: true, synonyms: ['asciugarsi'], tags: ['asciugamano', 'asciutto', 'bagnato', 'phon'] }),
  V('stirare', 'stirare', { tags: ['ferro da stiro', 'vestiti', 'camicia', 'maglietta', 'pieghe'] }),
  V('stendere', 'stendere', { pp: 'steso', tags: ['panni', 'bucato', 'stendino', 'mollette', 'stendere i panni'] }),
  V('spazzare', 'spazzare', { tags: ['scopa', 'paletta', 'briciole', 'pavimento', 'pulire'] }),
  V('buttare', 'buttare', { synonyms: ['gettare', 'buttare via'], tags: ['cestino', 'spazzatura', 'rifiuti', 'buttare via'] }),
  V('riordinare', 'riordinare', { synonyms: ['mettere a posto', 'mettere in ordine'], tags: ['ordine', 'giochi', 'scatola', 'sistemare', 'cesta dei giochi'] }),
  V('versare', 'versare', { tags: ['acqua', 'brocca', 'bicchiere', 'latte', 'succo'] }),
  V('riempire', 'riempire', { tags: ['pieno', 'secchiello', 'bicchiere', 'vuoto', 'sabbia'] }),
  V('annaffiare', 'annaffiare', { synonyms: ['innaffiare'], tags: ['annaffiatoio', 'piante', 'fiori', 'giardino', 'acqua'] }),
  V('sporcare', 'sporcare', { reflexive: true, synonyms: ['sporcarsi'], tags: ['sporco', 'macchia', 'fango', 'pulito'] }),
  V('raccogliere', 'raccogliere', { pp: 'raccolto', tags: ['da terra', 'giochi', 'fiori', 'foglie', 'raccogliere i giochi'] }),

  // Tools and work (7)
  V('lavorare', 'lavorare', { tags: ['lavoro', 'mestiere', 'ufficio', 'operaio', 'papà lavora'] }),
  V('aggiustare', 'aggiustare', { synonyms: ['riparare'], tags: ['rotto', 'attrezzi', 'sistemare', 'cacciavite', 'chiave inglese'] }),
  V('martellare', 'martellare', { tags: ['martello', 'chiodo', 'inchiodare', 'legno'] }),
  V('avvitare', 'avvitare', { tags: ['cacciavite', 'vite', 'svitare', 'attrezzi'] }),
  V('cucire', 'cucire', { tags: ['ago', 'filo', 'bottone', 'stoffa', 'cucito'] }),
  V('dipingere', 'dipingere', { pp: 'dipinto', synonyms: ['pitturare'], tags: ['pennello', 'tempera', 'colori', 'cavalletto', 'quadro'] }),
  V('fotografare', 'fotografare', { synonyms: ['fare una foto', 'fare una fotografia'], tags: ['macchina fotografica', 'foto', 'scatto', 'flash'] }),

  // Play and playground (12)
  V('tirare', 'tirare', { tags: ['corda', 'tiro alla fune', 'trascinare', 'carretto'] }),
  V('dondolare', 'dondolare', { reflexive: true, synonyms: ['dondolarsi'], tags: ['altalena', 'dondolo', 'cavallo a dondolo', 'parco'] }),
  V('scivolare', 'scivolare', { aux: 'essere', tags: ['scivolo', 'parco', 'scivolata', 'giù'] }),
  V('arrampicare', 'arrampicare', { aux: 'essere', reflexive: true, synonyms: ['arrampicarsi'], tags: ['salire', 'scala', 'parete', 'albero', 'arrampicata'] }),
  V('acchiappare', 'acchiappare', { synonyms: ['afferrare', 'prendere al volo'], tags: ['acchiapparella', 'presa', 'palla', 'al volo'] }),
  V('calciare', 'calciare', { synonyms: ['dare un calcio', 'tirare un calcio'], tags: ['calcio', 'pallone', 'gol', 'pedata'] }),
  V('pescare', 'pescare', { tags: ['pesce', 'canna da pesca', 'pesca', 'gioco della pesca', 'mare'] }),
  V('volare', 'volare', { tags: ['ali', 'aereo', 'uccello', 'volo', 'cielo'] }),
  V('scavare', 'scavare', { tags: ['paletta', 'sabbia', 'buca', 'secchiello', 'spiaggia', 'terra'] }),
  V('festeggiare', 'festeggiare', { synonyms: ['fare festa'], tags: ['festa', 'compleanno', 'auguri', 'torta', 'coriandoli'] }),
  V('cullare', 'cullare', { tags: ['bambola', 'neonato', 'ninna nanna', 'braccio', 'dondolare'] }),
  V('suonare', 'suonare', { tags: ['strumento', 'musica', 'chitarra', 'tamburo', 'pianoforte', 'campanello'] }),

  // Pretend play and fantasy (5)
  V('fare_finta', 'fare finta', { pp: 'fatto', synonyms: ['fingere'], tags: ['facciamo finta', 'per finta', 'gioco simbolico', 'immaginare'] }),
  V('travestire', 'travestire', { reflexive: true, synonyms: ['travestirsi', 'mascherarsi'], tags: ['carnevale', 'maschera', 'costume', 'mantello', 'travestimento'] }),
  V('raccontare', 'raccontare', { tags: ['storia', 'favola', 'fiaba', 'racconto', "c'era una volta"] }),
  V('immaginare', 'immaginare', { tags: ['fantasia', 'immaginazione', 'inventare', 'idea'] }),
  V('trasformare', 'trasformare', { reflexive: true, synonyms: ['trasformarsi'], tags: ['magia', 'bacchetta magica', 'incantesimo', 'diventare'] }),

  // Core verbs for play and care (7)
  V('succedere', 'succedere', { aux: 'essere', pp: 'successo', synonyms: ['accadere'], tags: ['cosa è successo', 'incidente', 'evento'] }),
  V('lasciare', 'lasciare', { tags: ['lasciami', 'lascia stare', 'mollare', 'lasciare andare'] }),
  V('fermare', 'fermare', { reflexive: true, synonyms: ['fermarsi'], tags: ['stop', 'alt', 'fermo', 'fermati'] }),
  V('riuscire', 'riuscire', { aux: 'essere', tags: ['ce la faccio', 'non ci riesco', 'farcela', 'riuscita'] }),
  V('tenere', 'tenere', { pp: 'tenuto', tags: ['tienimi la mano', 'reggere', 'tenere in mano', 'stringere'] }),
  V('dimenticare', 'dimenticare', { reflexive: true, synonyms: ['dimenticarsi', 'scordare', 'scordarsi'], tags: ['dimenticato', 'memoria', 'non ricordo'] }),
  V('condividere', 'condividere', { pp: 'condiviso', synonyms: ['fare a metà'], tags: ['dividere', 'insieme', 'prestare', 'metà', 'a turno'] }),
];
