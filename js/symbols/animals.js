// Category "animals": 45 animals familiar to children (farm, pets, woods,
// zoo/savannah, sea, small garden creatures). Original B&W line art on
// viewBox 0 0 100 100, matching the style of things.js and objects.js.
import {
  GROUND, r1, path, circle, ellipse, line, polyline, rect,
  drop, motionLines, soundWaves,
} from './kit.js';

// ─────────────────────────── local helpers ───────────────────────────

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const WDOT = 'fill="#fff" stroke="none"';
const DEG = Math.PI / 180;

/** Closed polygon through points. */
const poly = (pts, attrs = W) => path(['M', ...pts.flatMap((p, i) => (i ? ['L', p] : [p])), 'Z'], attrs);

/** Rotate markup around (cx, cy) by deg degrees. */
const rot = (svg, deg, cx = 50, cy = 50) => `<g transform="rotate(${r1(deg)} ${r1(cx)} ${r1(cy)})">${svg}</g>`;

/** Scalloped bumpy outline (wool, mane, fluffy tail) centred at (x, y). */
function bumpy(x, y, a, b, n = 10, k = 1.24, start = -90, attrs = W) {
  const segs = [];
  for (let i = 0; i <= n; i++) {
    const t = (start + 360 * i / n) * DEG;
    const p = [x + Math.cos(t) * a, y + Math.sin(t) * b];
    if (i === 0) { segs.push('M', p); continue; }
    const tm = t - Math.PI / n;
    segs.push('Q', [x + Math.cos(tm) * a * k, y + Math.sin(tm) * b * k], p);
  }
  segs.push('Z');
  return path(segs, attrs);
}

/** Crescent moon: outer circle (cx, cy, R) minus inner circle (ix, iy, r). */
function crescent(cx, cy, R, ix, iy, r, attrs = W) {
  const dx = ix - cx, dy = iy - cy, d = Math.hypot(dx, dy);
  const a = (R * R - r * r + d * d) / (2 * d), h = Math.sqrt(Math.max(0, R * R - a * a));
  const mx = cx + a * dx / d, my = cy + a * dy / d;
  const p1 = [mx + h * dy / d, my - h * dx / d], p2 = [mx - h * dy / d, my + h * dx / d];
  return path(['M', p1, 'A', `${r1(R)} ${r1(R)} 0 1 0`, p2, 'A', `${r1(r)} ${r1(r)} 0 0 1`, p1, 'Z'], attrs);
}

/** Simple wavy horizontal water line from x0 to x1 at height y. */
function waveLine(x0, x1, y, amp = 3.5, waves = 3) {
  const step = (x1 - x0) / waves;
  const segs = ['M', [x0, y]];
  for (let i = 0; i < waves; i++) {
    const sx = x0 + i * step;
    segs.push('Q', [sx + step * 0.25, y - amp], [sx + step * 0.5, y], 'Q', [sx + step * 0.75, y + amp], [sx + step, y]);
  }
  return path(segs);
}

/** Straight quadruped leg with optional black hoof sitting on GROUND. */
function hoofLeg(x, y0, w = 6.5, gy = GROUND, hoof = true) {
  let s = path(['M', [x, y0], 'L', [x + 0.5, gy], 'L', [x + w - 0.5, gy], 'L', [x + w, y0], 'Z'], W);
  if (hoof) s += rect(x + 0.4, gy - 4.5, w - 0.8, 4.5, 1, K);
  return s;
}

// ─────────────────────────── symbols ───────────────────────────

const S = {};

// --- General ----------------------------------------------------------------

// 1. animale: ONE big friendly paw print (white-outlined pads with black-filled inner pads)
S.animale = (() => {
  let s = '';
  const mainPad = (k = 1) => {
    const cx = 50, cy = 67;
    const P = (dx, dy) => [cx + dx * k, cy + dy * k];
    return path([
      'M', P(0, -18),
      'C', P(12, -18), P(22, -4), P(22, 8),
      'C', P(22, 18), P(12, 20), P(5, 17),
      'Q', P(0, 15), P(-5, 17),
      'C', P(-12, 20), P(-22, 18), P(-22, 8),
      'C', P(-22, -4), P(-12, -18), P(0, -18), 'Z',
    ], k === 1 ? W : K);
  };
  s += mainPad(1) + mainPad(0.58);
  const toes = [
    [19, 46, -24],
    [38, 28, -9],
    [62, 28, 9],
    [81, 46, 24],
  ];
  for (const [tx, ty, deg] of toes) {
    s += rot(ellipse(tx, ty, 8.5, 12.5, W) + ellipse(tx, ty, 4.5, 7, K), deg, tx, ty);
  }
  return s;
})();

// --- Farm (fattoria) --------------------------------------------------------

// 2. mucca: boxy-rounded cow facing right, black patches, horns, muzzle, clear udder, tail tuft
S.mucca = (() => {
  let s = '';
  // tail + tuft on left
  s += path(['M', [21, 50], 'Q', [11, 55], [12, 70]]);
  s += path(['M', [12, 68], 'Q', [7, 74], [11, 79], 'Q', [17, 76], [14, 68], 'Z'], K);
  // far legs
  s += hoofLeg(29, 68, 7) + hoofLeg(62, 68, 7);
  // clear udder centered cleanly between back and front legs
  s += path(['M', [34, 70], 'Q', [35, 81], [43, 81], 'Q', [51, 81], [52, 70], 'Z'], W);
  s += line(39, 80, 38, 84.5) + line(46, 80, 47, 84.5);
  // boxy-rounded body
  s += path(['M', [20, 52], 'Q', [20, 42], [32, 42], 'L', [62, 42], 'Q', [72, 42], [72, 54],
    'L', [72, 64], 'Q', [72, 73], [60, 73], 'L', [30, 73], 'Q', [20, 73], [20, 63], 'Z'], W);
  // 3 clean cow patches
  s += path(['M', [26, 45], 'Q', [36, 44], [38, 52], 'Q', [33, 59], [24, 55], 'Z'], K);
  s += path(['M', [45, 53], 'Q', [56, 48], [59, 59], 'Q', [54, 68], [44, 63], 'Z'], K);
  s += path(['M', [56, 43], 'Q', [64, 43], [66, 49], 'Q', [60, 51], [56, 43], 'Z'], K);
  // near legs
  s += hoofLeg(22, 69, 7.5) + hoofLeg(55, 69, 7.5);
  // horns & sideways ear behind head
  s += path(['M', [69, 31], 'Q', [64, 21], [70, 19], 'Q', [73, 25], [74, 30], 'Z'], W);
  s += path(['M', [77, 30], 'Q', [82, 21], [87, 22], 'Q', [85, 28], [81, 32], 'Z'], W);
  s += path(['M', [67, 34], 'Q', [56, 33], [57, 40], 'Q', [62, 42], [68, 39], 'Z'], W);
  // head + generous rounded muzzle with 2 nostrils
  s += path(['M', [66, 36], 'Q', [66, 28], [76, 28], 'Q', [86, 28], [88, 39],
    'L', [92, 45], 'Q', [94, 54], [83, 55], 'L', [72, 54], 'Q', [65, 52], [66, 42], 'Z'], W);
  s += path(['M', [77, 42], 'Q', [86, 40], [92, 45], 'Q', [94, 54], [83, 55], 'Q', [74, 54], [75, 46], 'Z'], W);
  s += circle(75, 36, 2.3, DOT);
  s += circle(82, 47.5, 1.8, DOT) + circle(88, 47.5, 1.8, DOT);
  return s;
})();

// 3. maiale: round barrel pig facing right, flat disk snout, floppy ear, bold open SPIRAL curly tail
S.maiale = (() => {
  let s = '';
  // prominent open spiral curly tail on left
  s += path(['M', [23, 55], 'C', [13, 56], [7, 44], [14, 38], 'C', [20, 34], [24, 43], [18, 47], 'C', [13, 49], [10, 44], [14, 42]]);
  // far legs (cute slightly tapered piglet legs)
  const pigLeg = (x, y0) => path(['M', [x, y0], 'L', [x + 1.5, GROUND], 'L', [x + 6.5, GROUND], 'L', [x + 8, y0], 'Z'], W);
  s += pigLeg(34, 73) + pigLeg(61, 73);
  // barrel body
  s += ellipse(48, 59, 27, 20, W);
  // near legs
  s += pigLeg(27, 74) + pigLeg(54, 74);
  // round head
  s += circle(72, 49, 14, W);
  // floppy triangle ear folded forward
  s += path(['M', [65, 37], 'Q', [56, 36], [56, 47], 'Q', [63, 47], [68, 42], 'Z'], W);
  // flat oval disk snout on far right with 2 dot nostrils
  s += ellipse(87, 52, 5.5, 7.5, W) + circle(85.5, 51.5, 1.6, DOT) + circle(89, 51.5, 1.6, DOT);
  // eye + cheerful smile
  s += circle(74, 45, 2.4, DOT) + path(['M', [76, 56], 'Q', [80, 59], [83, 56]]);
  return s;
})();

// 4. cavallo: tall elegant horse facing right, curved arched neck, black flowing mane & tail, long sleek legs
S.cavallo = (() => {
  let s = '';
  // flowing black tail
  s += path(['M', [25, 50], 'C', [14, 52], [8, 66], [12, 81], 'Q', [19, 75], [20, 62], 'Q', [22, 56], [26, 55], 'Z'], K);
  // far sleek legs
  s += hoofLeg(31, 64, 5.5) + hoofLeg(62, 64, 5.5);
  // flowing black-filled mane strands along arched neck
  s += path(['M', [54, 46], 'C', [47, 36], [51, 24], [60, 19], 'Q', [65, 19], [67, 24], 'Q', [60, 34], [62, 47], 'Z'], K);
  // sleek curved horse body + graceful arched neck + tapered head
  s += path([
    'M', [24, 55], 'C', [24, 45], [38, 45], [53, 45],
    'C', [58, 36], [60, 25], [65, 21], 'Q', [69, 18], [75, 21],
    'L', [89, 30], 'Q', [93, 33], [90, 38], 'Q', [87, 41], [81, 39],
    'L', [72, 36], 'C', [72, 46], [71, 54], [69, 60],
    'Q', [67, 68], [56, 68], 'Q', [44, 67], [34, 68], 'Q', [23, 68], [24, 55], 'Z',
  ], W);
  // near sleek legs
  s += hoofLeg(25, 65, 6) + hoofLeg(56, 65, 6);
  // small pointed ears + forelock
  s += poly([[64, 21], [66, 13], [70, 19]], W) + poly([[69, 20], [72, 13], [75, 20]], W);
  s += path(['M', [72, 20], 'Q', [78, 20], [77, 26], 'Q', [74, 23], [71, 22], 'Z'], K);
  // eye, nostril, gentle smile
  s += circle(74, 27, 2.2, DOT) + circle(87, 33, 1.4, DOT) + path(['M', [82, 38], 'Q', [86, 39], [89, 36]]);
  return s;
})();

// 5. asino: smaller stockier donkey facing right, VERY LONG upright V-ears, brush mane, tufted tail, pale muzzle ring
S.asino = (() => {
  let s = '';
  // thin tail with black tuft
  s += path(['M', [22, 58], 'Q', [13, 62], [13, 76]]);
  s += path(['M', [13, 74], 'Q', [8, 79], [12, 84], 'Q', [17, 81], [15, 74], 'Z'], K);
  // far legs (shorter, stockier than cavallo)
  s += hoofLeg(29, 71, 6.2) + hoofLeg(58, 71, 6.2);
  // short spiky upright brush mane along neck
  for (const [mx, my] of [[55, 48], [58, 43], [61, 38]]) s += line(mx, my, mx - 5, my - 3);
  // VERY LONG upright donkey V-ears (well inside x <= 80, clear of top-right corner)
  s += path(['M', [63, 34], 'Q', [51, 17], [56, 11], 'Q', [63, 13], [68, 32], 'Z'], W);
  s += path(['M', [69, 33], 'Q', [72, 15], [78, 12], 'Q', [81, 19], [74, 34], 'Z'], W);
  s += line(58, 18, 64, 29) + line(76, 18, 72, 29);
  // stocky body + thicker neck + boxy donkey head
  s += path([
    'M', [21, 60], 'Q', [21, 51], [34, 51], 'L', [53, 51],
    'Q', [58, 42], [62, 34], 'Q', [66, 30], [74, 32],
    'L', [86, 39], 'Q', [91, 42], [88, 48], 'Q', [85, 52], [78, 50],
    'L', [70, 48], 'Q', [69, 56], [67, 62],
    'Q', [67, 73], [55, 73], 'L', [32, 73], 'Q', [21, 73], [21, 60], 'Z',
  ], W);
  // crisp pale muzzle ring line
  s += path(['M', [79, 36], 'Q', [75, 43], [78, 50]]);
  // near legs
  s += hoofLeg(23, 72, 6.6) + hoofLeg(52, 72, 6.6);
  // eye + nostril
  s += circle(71, 39, 2.3, DOT) + circle(85, 43, 1.5, DOT);
  return s;
})();

// 6. pecora: woolly bumpy cloud body, small smooth face with clear sideways ear, thin straight legs with tiny hooves
S.pecora = (() => {
  let s = '';
  // 4 thin straight legs on GROUND with tiny hooves
  for (const lx of [30, 38, 56, 64]) {
    s += line(lx, 68, lx, GROUND - 2) + line(lx - 1.5, GROUND, lx + 1.5, GROUND);
  }
  // tiny woolly tail on left
  s += circle(18, 55, 6, W);
  // woolly scalloped cloud body
  s += bumpy(46, 54, 25, 18, 10, 1.24);
  // small smooth face on right
  s += ellipse(79, 50, 11, 12.5, W);
  // clear sideways drooping oval ear sticking out on left side of head
  s += rot(ellipse(68, 49, 7.5, 4, W), -26, 68, 49);
  // fluffy wool cap on top of head
  s += bumpy(77, 36, 8, 5, 6, 1.24);
  // eye + gentle smile
  s += circle(82, 47, 2.3, DOT) + path(['M', [80, 56], 'Q', [84, 58], [87, 55]]);
  return s;
})();

// 7. capra: slim goat on organic small mountain rock, backwards-curving horns, little BEARD, short upright tail
S.capra = (() => {
  let s = '';
  // organic rounded mountain rock at GROUND
  s += path(['M', [12, GROUND], 'Q', [14, 82], [26, 81], 'L', [68, 80], 'Q', [82, 80], [88, GROUND], 'Z'], W);
  // short upright tail on left
  s += path(['M', [27, 50], 'Q', [20, 44], [21, 38], 'Q', [27, 40], [30, 47], 'Z'], W);
  // far slender legs standing on rock
  s += hoofLeg(35, 62, 5, 81, false) + hoofLeg(60, 62, 5, 81, false);
  // backwards-curving horns (key feature)
  s += path(['M', [70, 31], 'Q', [62, 16], [51, 20], 'Q', [59, 23], [66, 33], 'Z'], W);
  s += path(['M', [74, 30], 'Q', [68, 14], [58, 16], 'Q', [65, 21], [71, 32], 'Z'], W);
  // slim body + upright neck + head
  s += path([
    'M', [26, 54], 'Q', [26, 46], [38, 46], 'L', [59, 46],
    'L', [66, 32], 'Q', [70, 27], [77, 29],
    'L', [88, 36], 'Q', [91, 40], [87, 44], 'L', [76, 44],
    'L', [70, 56], 'Q', [70, 64], [59, 64], 'L', [36, 64], 'Q', [26, 64], [26, 54], 'Z',
  ], W);
  // little BEARD under chin (key feature)
  s += path(['M', [81, 44], 'L', [84, 54], 'L', [77, 48], 'L', [75, 44], 'Z'], W);
  // ear
  s += path(['M', [68, 33], 'Q', [60, 33], [61, 38], 'Q', [66, 39], [70, 36], 'Z'], W);
  // near slender legs standing on rock
  s += hoofLeg(29, 63, 5.2, 81, false) + hoofLeg(54, 63, 5.2, 81, false);
  // eye
  s += circle(76, 35, 2.2, DOT);
  return s;
})();

// 8. gallo: tall proud rooster facing right, black comb, wattle, big arched sickle tail, open beak + soundWaves (shifted 3 left for margin)
S.gallo = (() => {
  let s = '';
  // big arched sickle tail feathers on left
  s += path(['M', [31, 50], 'C', [15, 28], [6, 36], [9, 52], 'C', [12, 42], [19, 42], [29, 56], 'Z'], W);
  s += path(['M', [33, 48], 'C', [21, 22], [9, 24], [11, 38], 'C', [17, 32], [25, 38], [32, 52], 'Z'], W);
  s += path(['M', [29, 56], 'C', [13, 48], [8, 58], [13, 66], 'C', [17, 58], [23, 60], [31, 62], 'Z'], W);
  // legs + toes on GROUND
  s += line(43, 72, 43, GROUND) + line(43, GROUND, 36, GROUND) + line(43, GROUND, 50, GROUND);
  s += line(53, 72, 53, GROUND) + line(53, GROUND, 48, GROUND) + line(53, GROUND, 60, GROUND);
  // scalloped black-filled comb on head
  s += path(['M', [53, 26], 'Q', [51, 16], [57, 19], 'Q', [60, 13], [65, 19], 'Q', [71, 16], [70, 25], 'Z'], K);
  // wattle under beak
  s += path(['M', [67, 40], 'Q', [67, 48], [72, 47], 'Q', [74, 42], [70, 39], 'Z'], K);
  // open crowing beak
  s += poly([[70, 31], [82, 29], [71, 36]], K) + poly([[71, 36], [81, 41], [69, 40]], K);
  // proud tall body + neck + head
  s += path([
    'M', [29, 52], 'Q', [39, 50], [47, 42], 'Q', [51, 25], [61, 24],
    'Q', [71, 24], [72, 34], 'Q', [71, 43], [65, 48],
    'Q', [69, 62], [59, 72], 'Q', [45, 78], [33, 71], 'Q', [25, 63], [29, 52], 'Z',
  ], W);
  // wing + eye
  s += path(['M', [36, 56], 'Q', [49, 52], [55, 61], 'Q', [46, 69], [36, 64], 'Z'], W);
  s += circle(62, 32, 2.3, DOT);
  // crowing sound waves with clean right margin
  s += soundWaves(79, 35, { angle: 0, n: 2, size: 11, spread: 70 });
  return s;
})();

// 9. gallina: plump hen sitting in a straw nest with one visible egg beside her
S.gallina = (() => {
  let s = '';
  // small comb on head
  s += path(['M', [52, 27], 'Q', [53, 20], [58, 23], 'Q', [62, 19], [65, 26], 'Z'], K);
  // short upright tail on left
  s += path(['M', [24, 52], 'L', [15, 42], 'L', [24, 46], 'L', [18, 36], 'L', [31, 46], 'Z'], W);
  // closed small beak
  s += poly([[68, 35], [77, 38], [68, 42]], K);
  // plump sitting hen body
  s += path([
    'M', [22, 54], 'Q', [28, 46], [42, 46], 'Q', [46, 26], [58, 26],
    'Q', [69, 26], [69, 38], 'Q', [68, 48], [65, 56],
    'Q', [68, 68], [58, 74], 'L', [28, 74], 'Q', [18, 68], [22, 54], 'Z',
  ], W);
  // folded wing + dot eye
  s += path(['M', [32, 55], 'Q', [45, 51], [52, 60], 'Q', [43, 68], [32, 63], 'Z'], W);
  s += circle(60, 35, 2.3, DOT);
  // one egg nestled beside her in the nest (right side)
  s += ellipse(76, 65, 8.5, 11, W);
  // straw nest bowl at GROUND with organic woven straw strokes
  s += path(['M', [12, 68], 'Q', [50, 74], [88, 68], 'Q', [86, 91], [50, 91], 'Q', [14, 91], [12, 68], 'Z'], W);
  s += line(19, 77, 39, 85) + line(36, 77, 23, 86) + line(45, 79, 63, 86) + line(58, 78, 44, 87) + line(67, 77, 81, 83) + line(78, 76, 66, 86);
  return s;
})();

// 10. pulcino: tiny round chick standing on GROUND, 3-line head tuft, NO eggshell
S.pulcino = (() => {
  let s = '';
  // 2 thin bird legs on GROUND
  s += line(44, 77, 44, GROUND) + line(44, GROUND, 37, GROUND) + line(44, GROUND, 50, GROUND);
  s += line(57, 77, 57, GROUND) + line(57, GROUND, 52, GROUND) + line(57, GROUND, 64, GROUND);
  // 3-line feather tuft on head
  s += path(['M', [50, 27], 'Q', [46, 20], [42, 21]]) + line(50, 27, 50, 18) + path(['M', [50, 27], 'Q', [55, 20], [59, 21]]);
  // little triangular beak
  s += poly([[70, 38], [82, 42], [70, 46]], K);
  // soft combined round head + plump round body
  s += path([
    'M', [54, 27], 'C', [66, 27], [73, 35], [71, 46],
    'C', [74, 56], [72, 72], [58, 78], 'C', [42, 82], [28, 74], [26, 61],
    'C', [24, 52], [29, 46], [35, 45], 'C', [36, 34], [43, 27], [54, 27], 'Z',
  ], W);
  // cute stubby wing + big friendly dot eye
  s += path(['M', [36, 56], 'Q', [48, 52], [55, 60], 'Q', [47, 68], [36, 64], 'Z'], W);
  s += circle(60, 39, 2.7, DOT);
  return s;
})();

// 11. anatra: duck facing right floating on wavy water, upturned tail, folded wing, long FLAT bill
S.anatra = (() => {
  let s = '';
  // long flat duck bill (2 strokes)
  s += path(['M', [74, 34], 'L', [90, 36], 'Q', [93, 39], [89, 42], 'L', [74, 42], 'Z'], W);
  s += line(77, 39, 89, 39);
  // rounded body with upturned tail + graceful neck + round head
  s += path([
    'M', [15, 50], 'Q', [24, 54], [34, 54], 'L', [52, 54],
    'Q', [57, 47], [56, 38], 'C', [56, 26], [73, 25], [75, 36],
    'Q', [76, 44], [69, 48], 'Q', [76, 57], [74, 70],
    'Q', [72, 78], [58, 78], 'L', [30, 78], 'Q', [18, 78], [16, 65], 'Q', [15, 56], [15, 50], 'Z',
  ], W);
  // folded wing + dot eye
  s += path(['M', [31, 61], 'Q', [46, 57], [56, 65], 'Q', [47, 73], [32, 69], 'Z'], W);
  s += circle(66, 35, 2.4, DOT);
  // wavy water line masking lower edge + ripple
  s += path(['M', [8, 78], 'Q', [20, 73], [30, 78], 'Q', [40, 83], [50, 78], 'Q', [60, 73], [70, 78], 'Q', [80, 83], [92, 78], 'L', [92, 92], 'L', [8, 92], 'Z'], 'fill="#fff" stroke="none"');
  s += waveLine(8, 92, 78, 4, 3) + waveLine(22, 78, 88, 3, 2);
  return s;
})();

// 12. coniglio: crouching rabbit side view facing right, long upright ears (one gracefully bent), fluffy tail, big back foot
S.coniglio = (() => {
  let s = '';
  // long upright back ear (straight)
  s += path(['M', [65, 40], 'C', [63, 23], [65, 12], [71, 12], 'C', [77, 12], [77, 25], [72, 41], 'Z'], W);
  // front ear smoothly curving up and gently flopping left (clean curve, no pinch)
  s += path([
    'M', [60, 42], 'C', [56, 28], [50, 17], [43, 20],
    'C', [39, 22], [41, 28], [47, 29],
    'C', [52, 29], [57, 35], [64, 43], 'Z',
  ], W);
  // round fluffy scalloped cotton tail on left
  s += bumpy(18, 72, 8.5, 8.5, 7, 1.24);
  // crouching arched body
  s += path([
    'M', [22, 74], 'C', [20, 52], [44, 46], [62, 52],
    'C', [72, 56], [76, 68], [72, 82], 'Q', [70, 88], [56, 88],
    'L', [32, 88], 'Q', [22, 88], [22, 74], 'Z',
  ], W);
  // big folded back haunch + long flat back foot on GROUND
  s += path(['M', [34, 64], 'Q', [49, 63], [51, 77], 'Q', [51, 84], [58, 84], 'Q', [62, 84], [62, 88], 'Q', [62, 91], [54, 91], 'L', [32, 91], 'Q', [26, 91], [26, 84]], W);
  // small front paw on GROUND
  s += path(['M', [67, 81], 'L', [76, 84], 'Q', [80, 86], [79, 90], 'Q', [78, 91], [70, 91], 'L', [65, 89]], W);
  // round head on right + nose + eye + whiskers
  s += circle(71, 50, 12.5, W);
  s += circle(74, 47, 2.3, DOT) + circle(83, 51, 2, DOT);
  s += line(81, 54, 91, 52) + line(81, 57, 90, 59);
  return s;
})();

// --- Pets (animali domestici) -----------------------------------------------

// 13. criceto: front view sitting chubby hamster, PUFFED cheeks, small round ears, holding clear teardrop seed
S.criceto = (() => {
  let s = '';
  // small round ears
  s += circle(32, 24, 7.5, W) + circle(68, 24, 7.5, W);
  s += circle(32, 24, 3, K) + circle(68, 24, 3, K);
  // tiny feet at bottom
  s += ellipse(35, 88, 8, 4.5, W) + ellipse(65, 88, 8, 4.5, W);
  // chubby pear-shaped body
  s += path(['M', [30, 48], 'C', [18, 62], [20, 88], [50, 89], 'C', [80, 88], [82, 62], [70, 48], 'Z'], W);
  // head with huge PUFFED round cheeks bulging left and right
  s += path([
    'M', [50, 20], 'C', [66, 20], [72, 28], [73, 37],
    'C', [83, 40], [83, 55], [70, 57], 'Q', [60, 58], [50, 56],
    'Q', [40, 58], [30, 57], 'C', [17, 55], [17, 40], [27, 37],
    'C', [28, 28], [34, 20], [50, 20], 'Z',
  ], W);
  // eyes, nose, tiny smile, whiskers
  s += circle(41, 37, 2.5, DOT) + circle(59, 37, 2.5, DOT);
  s += ellipse(50, 44, 2.6, 2, DOT) + path(['M', [45, 48], 'Q', [47.5, 51], [50, 48], 'Q', [52.5, 51], [55, 48]]);
  s += line(12, 44, 22, 46) + line(13, 51, 23, 50) + line(88, 44, 78, 46) + line(87, 51, 77, 50);
  // crisp teardrop seed held vertically at chest + tiny paws gripping from sides
  s += path(['M', [50, 58], 'C', [56, 65], [57, 75], [50, 78], 'C', [43, 75], [44, 65], [50, 58], 'Z'], W);
  s += line(50, 62, 50, 74);
  s += ellipse(40, 70, 6, 4.5, W) + ellipse(60, 70, 6, 4.5, W);
  return s;
})();

// 14. tartaruga: side view facing right, domed shell with hexagon pattern & rim, smiling head, 4 stubby legs, tiny tail
S.tartaruga = (() => {
  let s = '';
  // tiny tail on left
  s += poly([[19, 70], [10, 74], [20, 76]], W);
  // 2 far stubby legs (offset behind)
  s += path(['M', [33, 72], 'L', [32, 88], 'L', [40, 88], 'L', [41, 72], 'Z'], W);
  s += path(['M', [61, 72], 'L', [62, 88], 'L', [70, 88], 'L', [69, 72], 'Z'], W);
  // 2 near stubby legs on GROUND
  s += path(['M', [24, 72], 'L', [22, 91], 'L', [32, 91], 'L', [33, 72], 'Z'], W);
  s += path(['M', [54, 72], 'L', [54, 91], 'L', [64, 91], 'L', [63, 72], 'Z'], W);
  // neck & smiling head on right
  s += path([
    'M', [68, 62], 'Q', [76, 62], [79, 54], 'Q', [82, 46], [89, 48],
    'Q', [94, 51], [93, 58], 'Q', [92, 66], [82, 68], 'L', [69, 71], 'Z',
  ], W);
  s += circle(85, 54, 2.2, DOT) + path(['M', [83, 62], 'Q', [88, 63], [92, 59]]);
  // domed shell
  s += path(['M', [17, 70], 'C', [17, 36], [71, 36], [71, 70], 'Z'], W);
  // bold hexagon pattern on shell
  const hx = [[37, 50], [51, 50], [56, 58], [51, 66], [37, 66], [32, 58]];
  s += poly(hx, W);
  s += line(37, 50, 32, 42) + line(51, 50, 56, 42) + line(32, 58, 19, 60) + line(56, 58, 69, 60);
  // shell rim band
  s += path(['M', [14, 70], 'Q', [44, 66], [74, 70], 'Q', [74, 76], [68, 76], 'L', [20, 76], 'Q', [14, 76], [14, 70], 'Z'], W);
  return s;
})();

// 15. pesce_rosso: ROUND fishbowl with rim, wavy water line, small goldfish with fan tail & 2 bubbles
S.pesce_rosso = (() => {
  let s = '';
  s += path([
    'M', [30, 22], 'L', [34, 28],
    'C', [14, 36], [12, 74], [30, 88],
    'L', [70, 88],
    'C', [88, 74], [86, 36], [66, 28],
    'L', [70, 22], 'Z',
  ], W);
  s += ellipse(50, 22, 20, 4.5, W);
  s += waveLine(21, 79, 39, 3, 2);
  s += path(['M', [38, 62], 'Q', [26, 50], [26, 62], 'Q', [26, 74], [38, 62], 'Z'], W);
  s += path(['M', [45, 53], 'Q', [51, 45], [57, 53]], W);
  s += ellipse(53, 62, 16, 10, W);
  s += circle(62, 59, 2.2, DOT) + path(['M', [63, 65], 'Q', [66, 67], [68, 64]]);
  s += path(['M', [48, 62], 'Q', [51, 66], [54, 62]]);
  s += circle(68, 49, 2.6, W) + circle(73, 44, 1.8, W);
  return s;
})();

// 16. topo: distinct pointed teardrop head facing right, big plain round ears, dot eye & nose, crisp whiskers, long curvy tail
S.topo = (() => {
  let s = '';
  // long thin curvy tail looping on left
  s += path(['M', [23, 78], 'C', [10, 78], [7, 58], [17, 50], 'C', [24, 45], [18, 35], [11, 39]]);
  // far big round ear (plain, high & clear)
  s += circle(66, 45, 9.5, W);
  // tiny feet on GROUND
  s += path(['M', [29, 84], 'L', [29, 91], 'L', [37, 91]]);
  s += path(['M', [51, 84], 'L', [51, 91], 'L', [59, 91]]);
  // plump rounded mouse body
  s += ellipse(40, 71, 20, 15.5, W);
  // distinct pointed teardrop head facing right
  s += path([
    'M', [52, 64],
    'C', [52, 52], [66, 52], [73, 59],
    'L', [81, 66.5], 'Q', [84, 69], [80, 71.5],
    'L', [69, 77],
    'C', [59, 79], [52, 73], [52, 64], 'Z',
  ], W);
  // near big round ear (plain, NO concentric bullseye ring)
  s += circle(54, 47, 10, W);
  // dot eye, black dot nose at tip, 2 short clean whiskers each side radiating from nose
  s += circle(67, 62, 2.4, DOT) + circle(82, 68.5, 2.7, DOT);
  s += line(80, 64, 88, 59.5) + line(83, 67, 91, 65.5);
  s += line(83, 71, 91, 72.5) + line(79, 73, 86, 77.5);
  return s;
})();

// --- Woods and countryside (bosco) ------------------------------------------

// 17. lupo: sitting howling wolf facing right, large raised head & snout in clear layers (ears behind), closed eye, 'O' mouth, separated crescent moon
S.lupo = (() => {
  let s = '';
  // crisp crescent moon cleanly separated on right (clear of snout and top-right corner)
  s += crescent(82, 31, 8.5, 86.5, 28.5, 7);
  // thick bushy wolf tail curled along ground on left
  s += path(['M', [21, 83], 'C', [8, 81], [7, 63], [17, 60], 'C', [24, 59], [23, 71], [27, 76], 'Z'], W);
  // 2 upright pointed ears drawn FIRST (behind skull, clearly separated and never overlapping eye)
  s += poly([[40, 30], [45, 17], [51, 27]], W);
  s += poly([[32, 36], [30, 20], [41, 29]], W);
  // sitting haunches + chest + large raised howling head (~28 long from skull 36,36 to nose 65,20)
  s += path([
    'M', [20, 85], 'C', [16, 67], [25, 53], [34, 46],
    'L', [34, 36], 'Q', [36, 28], [45, 26],
    'L', [62, 18.5], 'Q', [66, 17.5], [66.5, 22], 'Q', [66, 26.5], [61.5, 29.5],
    'L', [52, 36.5], 'Q', [55, 42], [52, 47],
    'Q', [54, 57], [52, 66],
    'L', [54, 88], 'Q', [55, 91], [48, 91], 'L', [27, 91], 'Q', [20, 91], [20, 85], 'Z',
  ], W);
  // front leg line + front paw on GROUND
  s += path(['M', [44, 62], 'L', [44, 88], 'Q', [44, 91], [54, 91], 'Q', [58, 91], [58, 87], 'Q', [58, 84], [52, 84]]);
  // folded hind haunch curve
  s += path(['M', [28, 69], 'Q', [38, 71], [38, 84], 'Q', [38, 88], [44, 88]]);
  // fully visible closed-eye arc, short dot nose, clear round howling 'O' mouth seamlessly under nose tip
  s += path(['M', [44, 32], 'Q', [47.5, 29], [51, 31.5]]);
  s += circle(65, 19.5, 2.3, DOT);
  s += circle(63.8, 26.4, 2.8, W);
  return s;
})();

// 18. volpe: sitting fox 3/4 facing right, slim pointed snout, big triangle ears with dark tips, white-filled bushy tail with zig-zag tip & light hatch
S.volpe = (() => {
  let s = '';
  // sitting fox body
  s += path(['M', [31, 84], 'C', [29, 62], [38, 50], [49, 48], 'C', [61, 50], [67, 66], [64, 84], 'Z'], W);
  // white chest bib V-line
  s += path(['M', [43, 52], 'Q', [50, 65], [57, 52]]);
  // neat front legs peeking down behind the wrapped tail
  s += line(45, 68, 45, 81) + line(55, 68, 55, 81);
  // smooth single-loop white-filled bushy tail rising on left and curling cleanly in front of feet to ~75,84
  s += path([
    'M', [31, 68],
    'C', [27, 57], [25, 44], [19, 44],
    'C', [11, 46], [10, 66], [14, 80],
    'C', [18, 91], [38, 93], [58, 91],
    'Q', [72, 89], [77, 83],
    'C', [70, 74], [52, 74], [38, 73],
    'Q', [33, 72], [31, 68], 'Z',
  ], W);
  // zig-zag separating the white tip (last third) from the main tail
  s += polyline([[58, 75.5], [54.5, 81], [60, 85], [56, 91]]);
  // 3 short parallel fur-hatch strokes in main tail section only
  s += line(18, 60, 23, 56) + line(19, 73, 25, 69) + line(32, 85, 39, 80);
  // BIG upright triangle fox ears with dark tips
  s += poly([[39, 32], [35, 13], [50, 24]], W) + poly([[56, 25], [69, 14], [66, 33]], W);
  s += poly([[37.5, 21], [35, 13], [43, 19]], K) + poly([[62, 20], [69, 14], [67, 23]], K);
  // slim pointed fox head (3/4 facing right)
  s += path([
    'M', [37, 36], 'Q', [39, 23], [53, 23], 'Q', [66, 24], [68, 34],
    'L', [81, 41], 'Q', [82, 45], [76, 47], 'L', [59, 51], 'Q', [42, 51], [37, 36], 'Z',
  ], W);
  // eye, black nose tip, gentle smile
  s += circle(56, 34, 2.3, DOT) + circle(80, 42, 2.4, DOT) + path(['M', [65, 46], 'Q', [70, 48], [74, 45]]);
  return s;
})();

// 19. scoiattolo: sitting upright facing right, closed white-filled S-shaped bushy tail behind body (clear of ears), ear tufts, acorn
S.scoiattolo = (() => {
  let s = '';
  // closed white-filled S-shaped bushy tail behind body, swelling at (20,56) and curling cleanly at (34,24) clear of ears
  s += path([
    'M', [40, 82],
    'C', [13, 84], [7, 58], [15, 37],
    'C', [20, 24], [29, 17], [38, 21],
    'C', [43, 24], [40, 33], [34, 34],
    'C', [27, 35], [27, 49], [33, 61],
    'Q', [37, 70], [43, 74], 'Z',
  ], W);
  // 1 inner curve line for fluff
  s += path(['M', [22, 65], 'C', [17, 51], [22, 36], [32, 26]]);
  // upright sitting body + big hind foot on GROUND
  s += path([
    'M', [42, 52], 'C', [36, 66], [38, 86], [52, 88],
    'L', [68, 88], 'Q', [72, 88], [71, 84], 'Q', [68, 82], [62, 82],
    'C', [66, 72], [66, 56], [58, 48], 'Z',
  ], W);
  // 2 ears with tufts drawn AFTER tail so they sit cleanly on top of head
  s += poly([[50, 32], [49, 21], [57, 29]], W) + line(49, 21, 47.5, 18);
  s += poly([[56, 30], [59, 20], [63, 30]], W) + line(59, 20, 60, 17);
  // round head facing right
  s += circle(57, 40, 12, W);
  s += circle(62, 37, 2.3, DOT) + circle(69, 41, 1.8, DOT) + path(['M', [63, 45], 'Q', [66, 47], [68, 45]]);
  // unmistakable ACORN (cup + nut) held at mouth
  s += path(['M', [77, 43], 'Q', [87, 43], [87, 55], 'Q', [82, 64], [77, 61], 'Q', [72, 55], [77, 43], 'Z'], W);
  s += path(['M', [73, 46], 'Q', [81, 38], [90, 46], 'Q', [81, 50], [73, 46], 'Z'], K) + line(81, 42, 83, 37);
  // little front paws holding the acorn
  s += path(['M', [62, 54], 'Q', [70, 54], [75, 52]]);
  s += path(['M', [60, 60], 'Q', [69, 60], [75, 57]]);
  return s;
})();

// 20. gufo: front-view owl perched on branch, ear tufts, 2 BIG eyes in white discs, hooked beak, V belly marks, claws
S.gufo = (() => {
  let s = '';
  s += line(10, 84, 90, 84) + path(['M', [78, 84], 'Q', [84, 74], [92, 76], 'Q', [88, 84], [78, 84], 'Z'], W);
  s += path(['M', [27, 46], 'Q', [18, 60], [27, 74], 'Q', [33, 66], [31, 48], 'Z'], W);
  s += path(['M', [73, 46], 'Q', [82, 60], [73, 74], 'Q', [67, 66], [69, 48], 'Z'], W);
  s += poly([[33, 28], [26, 15], [42, 23]], W) + poly([[67, 28], [74, 15], [58, 23]], W);
  s += ellipse(50, 52, 24, 30, W);
  s += circle(39, 40, 10, W) + circle(61, 40, 10, W);
  s += circle(39, 40, 4, DOT) + circle(61, 40, 4, DOT);
  s += poly([[46, 48], [54, 48], [50, 56]], K);
  const v = (x, y) => polyline([[x - 4, y], [x, y + 4.5], [x + 4, y]]);
  s += v(41, 61) + v(50, 61) + v(59, 61) + v(45.5, 70) + v(54.5, 70);
  for (const fx of [39, 61]) {
    s += line(fx - 4, 80, fx - 5, 86) + line(fx, 80, fx, 87) + line(fx + 4, 80, fx + 5, 86);
  }
  return s;
})();

// 21. lucertola: top view on a flat stone ellipse below, graceful S-curved body, pointed-oval head wider than neck, 4 sprawled bent legs + toes, curling tail
S.lucertola = (() => {
  let s = '';
  // flat stone ellipse kept cleanly below the lizard (no tangent pinch with back toes)
  s += ellipse(50, 84, 34, 7.5, W);
  // 4 symmetrically splayed short bent reptilian legs from shoulders (y~37) & hips (y~58) with 3 tiny toes each
  const leg = (pts, toes) => polyline(pts) + toes.map(([x1, y1, x2, y2]) => line(x1, y1, x2, y2)).join('');
  // front-left & front-right legs (sprawled outward, elbows low, forearms angled gently forward)
  s += leg([[47, 37], [30, 38], [24, 31]], [[24, 31, 18, 32], [24, 31, 21, 26], [24, 31, 27, 26]]);
  s += leg([[57, 37], [73, 38], [79, 31]], [[79, 31, 76, 26], [79, 31, 82, 26], [79, 31, 85, 32]]);
  // back-left & back-right legs (ending cleanly above stone rim)
  s += leg([[45, 58], [29, 60], [24, 68]], [[24, 68, 18, 68], [24, 68, 21, 73], [24, 68, 27, 73]]);
  s += leg([[56, 58], [72, 60], [77, 68]], [[77, 68, 74, 73], [77, 68, 80, 73], [77, 68, 83, 68]]);
  // graceful S-curved trunk tapering into a curled tail resting across the stone
  s += path([
    'M', [50, 29], 'L', [57, 29],
    'C', [58, 35], [56, 43], [55, 50],
    'C', [55, 57], [60, 64], [59, 73],
    'C', [58, 83], [43, 88], [26, 84],
    'C', [24, 83], [25, 80.5], [29, 81],
    'C', [42, 83], [50, 78], [50, 70],
    'C', [50, 64], [43, 58], [42, 49],
    'C', [41, 41], [48, 35], [50, 29], 'Z',
  ], W);
  // distinct pointed-oval lizard head clearly wider than neck, with 2 wide-set dot eyes
  s += path([
    'M', [53.5, 13],
    'Q', [61, 17], [60, 25],
    'Q', [58, 30], [53.5, 30], 'Q', [49, 30], [47, 25],
    'Q', [46, 17], [53.5, 13], 'Z',
  ], W);
  s += circle(50, 21, 1.8, DOT) + circle(57, 21, 1.8, DOT);
  // 4 dorsal dots following the S spine
  s += circle(52, 37, 1.7, DOT) + circle(48.5, 46, 1.8, DOT) + circle(49.5, 54, 1.7, DOT) + circle(54, 63, 1.6, DOT);
  return s;
})();

// --- Zoo and savannah -------------------------------------------------------

// 22. leone (& leonessa female variant): sitting lion front view, scalloped mane, friendly feline face, tail with bold black tuft
function drawLion(withMane) {
  let s = '';
  if (withMane) {
    // tail sweeping right with bold black-filled tuft
    s += path(['M', [62, 82], 'Q', [82, 86], [85, 68], 'Q', [85, 60], [80, 58]]);
    s += path(['M', [80, 58], 'Q', [74, 50], [82, 44], 'Q', [90, 50], [84, 59], 'Z'], K);
    // sitting body
    s += path(['M', [36, 54], 'Q', [28, 72], [32, 90], 'L', [68, 90], 'Q', [72, 72], [64, 54], 'Z'], W);
    // front paws on GROUND
    s += line(50, 72, 50, 90);
    s += path(['M', [34, 90], 'Q', [34, 83], [42, 83], 'Q', [48, 83], [48, 90]]);
    s += path(['M', [52, 90], 'Q', [52, 83], [58, 83], 'Q', [66, 83], [66, 90]]);
    // scalloped mane + small round ears
    s += bumpy(50, 38, 24, 23, 12, 1.24);
    s += circle(35, 22, 5.5, W) + circle(65, 22, 5.5, W);
    // round friendly big-cat face (open & airy at 56px)
    s += circle(50, 39, 16.5, W);
    s += circle(43.5, 35.5, 2.4, DOT) + circle(56.5, 35.5, 2.4, DOT);
    s += poly([[46.5, 41.5], [53.5, 41.5], [50, 45.5]], K);
    s += path(['M', [44, 49], 'Q', [47, 52], [50, 48], 'Q', [53, 52], [56, 49]]);
    s += line(27, 42, 37, 43) + line(27, 47, 37, 46) + line(73, 42, 63, 43) + line(73, 47, 63, 46);
    return s;
  }
  // leonessa: athletic big-cat silhouette (distinct from both gatto and orsetto), low wide-set round ears, broad feline muzzle, NO long whiskers, tufted lion tail
  s += path(['M', [68, 82], 'Q', [86, 86], [87, 65], 'Q', [87, 56], [82, 54]]);
  s += path(['M', [82, 54], 'Q', [76, 45], [84, 39], 'Q', [92, 46], [86, 55], 'Z'], K);
  // heavier, proud big-cat body (broad shoulders + sturdy haunches, wider base than gatto)
  s += path(['M', [34, 52], 'Q', [28, 62], [26, 76], 'Q', [25, 86], [30, 90], 'L', [70, 90], 'Q', [75, 86], [74, 76], 'Q', [72, 62], [66, 52], 'Z'], W);
  // sturdy front legs + chunky front paws on GROUND (clean join with zero crossing strokes)
  s += path(['M', [36, 64], 'Q', [35, 75], [34, 84]]) + line(50, 68, 50, 90) + path(['M', [64, 64], 'Q', [65, 75], [66, 84]]);
  s += path(['M', [33, 90], 'Q', [33, 81], [41, 81], 'Q', [48, 81], [48, 90]]);
  s += path(['M', [52, 90], 'Q', [52, 81], [59, 81], 'Q', [67, 81], [67, 90]]);
  // small ROUND semicircular ears set LOW & WIDE on sides of head (feline lioness crown, NOT high bear ears, NO inner lines)
  s += circle(33.5, 29.5, 5.2, W) + circle(66.5, 29.5, 5.2, W);
  // same head size & position as maned leone so pair reads as one family
  s += circle(50, 39, 16.5, W);
  // eyes
  s += circle(43, 34, 2.4, DOT) + circle(57, 34, 2.4, DOT);
  // broad rounded feline muzzle pad + bold rounded big-cat nose + crisp cat W-mouth (no long whiskers)
  s += ellipse(50, 46, 10, 6.4, W);
  s += path(['M', [45.5, 41.2], 'Q', [50, 40.2], [54.5, 41.2], 'Q', [54, 44.5], [50, 45.6], 'Q', [46, 44.5], [45.5, 41.2], 'Z'], K);
  s += path(['M', [45.5, 48.5], 'Q', [47.8, 50.6], [50, 47.8], 'Q', [52.2, 50.6], [54.5, 48.5]]);
  return s;
}
S.leone = drawLion(true);
S.leonessa = drawLion(false);

// 23. tigre: walking tiger side view facing right, 4 straight column legs (like cavallo/zebra), bold stripes, simplified round face with 3 forehead wedges
S.tigre = (() => {
  let s = '';
  // long curving striped tail on left
  const tail = ['M', [20, 56], 'C', [8, 56], [7, 40], [15, 33]];
  s += path(tail, 'stroke-width="9"') + path(tail, 'stroke="#fff" stroke-width="2.6"');
  s += line(10, 48, 15, 50) + line(9, 41, 14, 42) + line(12, 35, 16, 38);
  // far straight column legs (drawn before body, offset left of near legs)
  s += rect(19, 66, 6.5, 25, 2, W) + rect(50, 66, 6.5, 25, 2, W);
  // sleek tiger body
  s += path(['M', [19, 56], 'Q', [19, 46], [33, 46], 'L', [60, 46], 'Q', [70, 46], [70, 58],
    'Q', [70, 70], [56, 70], 'L', [31, 70], 'Q', [19, 70], [19, 56], 'Z'], W);
  // bold black-filled tapered stripes on body
  s += poly([[30, 46], [35.5, 46], [32.8, 59]], K);
  s += poly([[41, 46], [47, 46], [44, 61]], K);
  s += poly([[52, 46], [58, 46], [55, 59]], K);
  // near straight column legs (7 wide, body bottom to GROUND y=91) with one black stripe each
  s += rect(24.5, 67, 7, 24, 2, W) + rect(55.5, 67, 7, 24, 2, W);
  s += line(25, 77, 31, 77) + line(56, 77, 62, 77);
  // 2 round ears (drawn before head, wide apart for forehead wedges)
  s += circle(63, 28, 5, W) + circle(81, 28, 5, W);
  // simplified friendly round tiger head
  s += circle(72, 40, 13.5, W);
  // 3 short bold black forehead wedges at top of head between the ears
  s += poly([[67, 27.5], [70, 26.8], [68.8, 33.5]], K);
  s += poly([[71.2, 26.5], [74.2, 26.5], [72.7, 34]], K);
  s += poly([[75.4, 27], [78.4, 28], [76.6, 33.5]], K);
  // dot eye, small triangle nose, one smile, 2 short whiskers starting behind nose (cleanly spaced)
  s += circle(76.5, 38, 2.3, DOT);
  s += poly([[82, 41], [87, 41], [84.5, 44.2]], K);
  s += path(['M', [75, 47.5], 'Q', [78.5, 50], [81.5, 47.5]]);
  s += line(83.5, 45.5, 92, 44) + line(83.5, 48.5, 91.5, 50.5);
  return s;
})();

// 24. elefante: side view facing right, heavy round body, BIG ear, raised S-trunk with cleanly separated spray drops, tusk, column legs
S.elefante = (() => {
  let s = '';
  // tiny tail on left
  s += path(['M', [16, 56], 'Q', [9, 62], [12, 72]]);
  // far column legs
  s += rect(26, 68, 12, 23, 3, W) + rect(55, 68, 12, 23, 3, W);
  // small curved tusk
  s += path(['M', [70, 57], 'Q', [79, 60], [83, 53], 'Q', [77, 53], [71, 52], 'Z'], W);
  // heavy round body + distinct dome head + raised S-curved trunk (tip at y=30, well below corner)
  s += path([
    'M', [15, 56], 'C', [15, 33], [44, 30], [56, 36],
    'C', [62, 31], [74, 34], [76, 46], 'Q', [77, 52], [75, 55],
    'C', [81, 56], [85, 50], [84, 40], 'C', [83, 33], [87, 28], [91, 30],
    'C', [93, 33], [90, 36], [89, 41], 'C', [90, 55], [82, 64], [71, 63],
    'L', [67, 72], 'L', [23, 72], 'Q', [15, 70], [15, 56], 'Z',
  ], W);
  // near column legs + little toenails
  s += rect(19, 69, 13, 22, 3, W) + rect(48, 69, 13, 22, 3, W);
  s += path(['M', [23, 91], 'Q', [25.5, 87], [28, 91]]) + path(['M', [52, 91], 'Q', [54.5, 87], [57, 91]]);
  // BIG flapping ear
  s += path(['M', [56, 36], 'C', [41, 34], [38, 55], [48, 62], 'C', [57, 64], [62, 53], [60, 42], 'Z'], W);
  // dot eye + gentle smile
  s += circle(68, 45, 2.4, DOT) + path(['M', [67, 54], 'Q', [71, 56], [73, 53]]);
  // crisp well-spaced water spray drops fanning out above trunk tip (clear of top-right corner x>82 & y<18)
  s += drop(78, 22, 7.5, { rot: -45, filled: false });
  s += drop(87, 19, 7, { rot: -10, filled: false });
  s += circle(71, 27, 1.9, DOT);
  return s;
})();

// 25. giraffa: side view facing right, VERY LONG neck, short body, long legs, organic black spots, 2 ossicones
S.giraffa = (() => {
  let s = '';
  // thin tail with black tuft
  s += path(['M', [23, 60], 'Q', [16, 65], [16, 76]]);
  s += ellipse(16, 78, 2.5, 4, K);
  // far long legs
  s += hoofLeg(30, 68, 5.5) + hoofLeg(52, 68, 5.5);
  // short mane ticks along back of long neck
  for (let i = 0; i < 5; i++) {
    const mx = 48 + i * 2.5, my = 50 - i * 6.5;
    s += line(mx, my, mx - 4, my - 2);
  }
  // 2 small ossicone knobs on top of head
  s += line(62, 20, 61, 13) + circle(61, 12.5, 2.3, K);
  s += line(67, 20, 68, 13) + circle(68, 12.5, 2.3, K);
  // sideways ear
  s += path(['M', [60, 21], 'Q', [53, 21], [54, 26], 'Q', [58, 26], [61, 24], 'Z'], W);
  // short sloped body + very long slender neck + small head
  s += path([
    'M', [22, 62], 'Q', [22, 54], [34, 54], 'L', [46, 52],
    'L', [59, 21], 'Q', [63, 18], [70, 20],
    'L', [78, 23], 'Q', [81, 25], [78, 29], 'L', [68, 29],
    'L', [59, 58], 'Q', [59, 70], [49, 70], 'L', [31, 70], 'Q', [22, 70], [22, 62], 'Z',
  ], W);
  // near long legs
  s += hoofLeg(24, 68, 6) + hoofLeg(46, 68, 6);
  // organic giraffe patch spots on body & neck
  s += rect(29, 57, 7, 6, 2, K) + rect(40, 59, 7.5, 6.5, 2, K) + rect(49, 53, 6, 5.5, 2, K);
  s += rect(53, 42, 5.5, 5, 1.8, K) + rect(58, 32, 4.5, 4.5, 1.5, K);
  // eye + gentle smile
  s += circle(68, 23, 2, DOT) + path(['M', [73, 27], 'Q', [76, 28], [78, 26]]);
  return s;
})();

// 26. zebra: side view facing right, horse shape with CRISP well-spaced black stripes, spiky upright mane, tuft tail
S.zebra = (() => {
  let s = '';
  // thin tail with black tuft
  s += path(['M', [24, 53], 'Q', [14, 58], [14, 74]]);
  s += path(['M', [14, 72], 'Q', [10, 77], [14, 82], 'Q', [19, 78], [16, 72], 'Z'], K);
  // far legs
  s += hoofLeg(31, 66, 6) + hoofLeg(61, 66, 6);
  // spiky upright mane along neck crest
  s += path(['M', [56, 45], 'L', [52, 40], 'L', [58, 37], 'L', [55, 31], 'L', [61, 28], 'L', [59, 22], 'L', [66, 22], 'L', [64, 46], 'Z'], K);
  // body + neck + head
  s += path([
    'M', [24, 55], 'Q', [24, 46], [38, 46], 'L', [56, 46],
    'L', [64, 24], 'Q', [68, 19], [75, 22],
    'L', [89, 31], 'Q', [93, 34], [90, 39], 'Q', [86, 42], [80, 40],
    'L', [72, 37], 'L', [70, 56],
    'Q', [70, 68], [58, 68], 'L', [35, 68], 'Q', [24, 68], [24, 55], 'Z',
  ], W);
  // CRISP well-spaced black zebra stripes (generous white gaps so stripes sing at 56px!)
  s += line(31, 47, 30, 67) + line(40, 46, 39, 68) + line(49, 46, 48, 68) + line(58, 46, 57, 68);
  s += line(61, 40, 69, 41) + line(63, 32, 71, 33);
  // dark muzzle tip
  s += path(['M', [85, 29], 'L', [89, 31], 'Q', [93, 34], [90, 39], 'Q', [87, 41], [84, 40], 'Z'], K);
  // near legs with crisp horizontal stripe
  s += hoofLeg(25, 67, 6.5) + hoofLeg(55, 67, 6.5);
  s += line(25.5, 76, 31, 76) + line(55.5, 76, 61, 76);
  // small ears + eye
  s += poly([[65, 21], [67, 14], [71, 20]], W);
  s += circle(75, 28, 2.2, DOT);
  return s;
})();

// 27. scimmia: hanging from horizontal branch at y≈22 by one arm, other arm waving, big muzzle, round ears, curling tail
S.scimmia = (() => {
  let s = '';
  // horizontal branch (x 18..82, y≈22) + cute crisp leaf (kept clear of top-right corner)
  s += line(18, 22, 82, 22);
  s += path(['M', [71, 22], 'Q', [75, 16], [82, 18], 'Q', [79, 24], [71, 22], 'Z'], W);
  // long curling prehensile tail on left
  s += path(['M', [44, 72], 'C', [24, 76], [14, 62], [20, 50], 'C', [24, 43], [34, 47], [31, 55], 'C', [29, 59], [24, 58], [25, 54]]);
  // hanging arm gripping branch + waving arm on right
  s += path(['M', [44, 52], 'Q', [35, 38], [38, 22]]);
  s += circle(38, 22, 4, W);
  s += path(['M', [58, 54], 'Q', [72, 50], [78, 38]]);
  s += circle(78, 38, 3.8, W);
  // hanging bent legs
  s += path(['M', [45, 72], 'Q', [42, 82], [45, 89], 'L', [40, 90]]);
  s += path(['M', [56, 72], 'Q', [60, 82], [58, 89], 'L', [63, 90]]);
  // compact torso
  s += ellipse(51, 63, 11, 13, W);
  // round ears + bigger sweeter head + big monkey muzzle
  s += circle(36, 41, 6, W) + circle(66, 41, 6, W);
  s += circle(51, 41, 13.5, W);
  s += ellipse(51, 46, 10.5, 6.5, W);
  s += circle(46, 37, 2.3, DOT) + circle(56, 37, 2.3, DOT);
  s += path(['M', [45, 46], 'Q', [51, 51], [57, 46]]);
  return s;
})();

// 28. ippopotamo: front-ish view half in water, huge wide muzzle, 2 big dot nostrils, cute small ears (NOT frog eyes!), wavy water
S.ippopotamo = (() => {
  let s = '';
  // rounded back/shoulders peeking behind head
  s += path(['M', [14, 74], 'C', [12, 48], [26, 38], [50, 38], 'C', [74, 38], [88, 48], [86, 74], 'Z'], W);
  // cute small rounded hippo ears perched up top (white outline, NO pupil dot so never reads as eyeballs!)
  s += path(['M', [28, 34], 'C', [24, 22], [35, 19], [38, 29], 'Z'], W);
  s += path(['M', [72, 34], 'C', [76, 22], [65, 19], [62, 29], 'Z'], W);
  // upper skull with small friendly eyes
  s += path(['M', [27, 48], 'C', [27, 26], [73, 26], [73, 48], 'Z'], W);
  s += circle(39, 36, 2.8, DOT) + circle(61, 36, 2.8, DOT);
  // HUGE wide rounded hippo muzzle (key feature)
  s += path([
    'M', [15, 62], 'C', [14, 46], [30, 42], [50, 44],
    'C', [70, 42], [86, 46], [85, 62],
    'C', [85, 76], [70, 80], [50, 79], 'C', [30, 80], [15, 76], [15, 62], 'Z',
  ], W);
  // 2 BIG dot nostrils on top of muzzle + friendly closed smile
  s += ellipse(33, 54, 4.4, 3.2, DOT) + ellipse(67, 54, 4.4, 3.2, DOT);
  s += path(['M', [29, 67], 'Q', [50, 75], [71, 67]]);
  // wavy water lines masking the lower third
  s += path(['M', [6, 76], 'Q', [18, 71], [30, 76], 'Q', [42, 81], [54, 76], 'Q', [66, 71], [78, 76], 'Q', [86, 80], [94, 76], 'L', [94, 94], 'L', [6, 94], 'Z'], 'fill="#fff" stroke="none"');
  s += waveLine(6, 94, 76, 4, 3) + waveLine(16, 84, 88, 3.5, 2);
  return s;
})();

// 29. coccodrillo: bolder taller friendly crocodile along GROUND, flat snout, gentle smile + 2 tiny tooth bumps, eye bump, zig-zag back ridge
S.coccodrillo = (() => {
  let s = '';
  // bolder zig-zag ridge along back and tail (drawn behind body)
  s += polyline([[15, 70], [21, 59], [27, 66], [33, 54], [40, 61], [46, 51], [52, 58], [58, 52], [62, 58]]);
  // far legs
  s += path(['M', [42, 76], 'L', [42, 89], 'L', [50, 89]], W);
  s += path(['M', [63, 76], 'L', [63, 89], 'L', [71, 89]], W);
  // chunkier long crocodile body + tail + flat snout
  s += path([
    'M', [8, 76], 'Q', [24, 62], [43, 59], 'L', [60, 58],
    'Q', [64, 46], [72, 48], 'Q', [76, 52], [74, 59],
    'L', [88, 60], 'Q', [94, 61], [94, 69], 'Q', [94, 77], [86, 78],
    'L', [68, 79], 'Q', [46, 82], [23, 80], 'Q', [13, 80], [8, 76], 'Z',
  ], W);
  // friendly closed smile with 2 tiny soft rounded tooth bumps
  s += path(['M', [68, 71], 'Q', [80, 73], [92, 69]]);
  s += path(['M', [74, 71.5], 'Q', [76, 76], [78, 71.5]], W);
  s += path(['M', [81, 71.5], 'Q', [83, 76], [85, 71]], W);
  // eye on bump + nostril
  s += circle(69, 54, 2.5, DOT) + circle(88, 64, 1.7, DOT);
  // near short bent legs on GROUND
  s += path(['M', [33, 74], 'L', [33, 91], 'L', [44, 91], 'Q', [45, 86], [40, 86], 'L', [40, 74]], W);
  s += path(['M', [56, 74], 'L', [56, 91], 'L', [67, 91], 'Q', [68, 86], [63, 86], 'L', [63, 74]], W);
  return s;
})();

// 30. panda: sitting front view gripping bamboo stalk with rounded paw, tilted sitting legs with heel pad & toe dots, black eye patches & ears
S.panda = (() => {
  let s = '';
  // segmented bamboo stalk with 2 leaves on the right (drawn behind gripping paw)
  s += line(80, 18, 80, 90);
  for (const by of [32, 50, 68, 82]) s += line(77, by, 83, by);
  s += path(['M', [80, 34], 'Q', [88, 25], [93, 28], 'Q', [88, 36], [80, 34], 'Z'], W);
  s += path(['M', [80, 52], 'Q', [89, 44], [93, 48], 'Q', [88, 55], [80, 52], 'Z'], W);
  // black-filled round ears
  s += circle(30, 23, 7.5, K) + circle(62, 23, 7.5, K);
  // left black arm
  s += rot(ellipse(26, 62, 6.5, 11, K), 22, 26, 62);
  // white round belly/body
  s += ellipse(46, 68, 18, 19, W);
  // smooth rounded right black arm curving to a round paw wrapping over the bamboo at (79, 54.5)
  s += path(['M', [58, 55], 'C', [65, 51], [73, 50], [79, 49], 'C', [85, 49], [85, 59], [79, 60], 'C', [73, 61], [65, 64], [58, 63], 'Z'], K);
  // sitting black-filled legs tilted outward (+/-25 deg) with off-centre white sole pads + 3 tiny toe dots (no wheels!)
  const paw = (cx, cy, deg) => rot(
    ellipse(cx, cy, 8.2, 11.2, K) +
    ellipse(cx, cy + 3.6, 4.3, 3.2, WDOT) +
    circle(cx - 4.4, cy - 3.6, 1.45, WDOT) +
    circle(cx, cy - 5.4, 1.45, WDOT) +
    circle(cx + 4.4, cy - 3.6, 1.45, WDOT),
    deg, cx, cy);
  s += paw(31, 81, -25) + paw(61, 81, 25);
  // white round head
  s += circle(46, 37, 17, W);
  // black-filled oval EYE PATCHES with crisp white eyes
  s += rot(ellipse(39, 36, 4.8, 6.5, K), 18, 39, 36);
  s += rot(ellipse(53, 36, 4.8, 6.5, K), -18, 53, 36);
  s += circle(39.5, 35, 1.9, WDOT) + circle(52.5, 35, 1.9, WDOT);
  // nose + friendly smile
  s += ellipse(46, 43, 3.2, 2.2, DOT) + path(['M', [42, 47], 'Q', [46, 50], [50, 47]]);
  return s;
})();

// --- Sea and water (mare) ---------------------------------------------------

// 31. delfino: sleek dolphin leaping in clean arc over wave line, crisp crescent tail flukes, beak snout, dorsal fin, 2 splash drops
S.delfino = (() => {
  let s = '';
  // curved dorsal fin on top of arch
  s += path(['M', [45, 30], 'Q', [39, 16], [53, 21], 'Q', [55, 26], [59, 32], 'Z'], W);
  // sleek arching dolphin body with crisp smooth V-notch tail flukes lifted cleanly above wave
  s += path([
    'M', [24, 65],
    'Q', [13, 60], [9, 67], 'Q', [16, 70], [23, 70],
    'Q', [24, 77], [32, 75], 'Q', [30, 69], [28, 64],
    'C', [32, 43], [49, 25], [68, 32],
    'C', [77, 36], [81, 44], [83, 49],
    'L', [91, 53], 'Q', [93, 56], [89, 58], 'L', [79, 57],
    'C', [72, 56], [64, 52], [55, 50],
    'C', [43, 48], [32, 54], [24, 65], 'Z',
  ], W);
  // pectoral flipper
  s += path(['M', [60, 48], 'Q', [62, 60], [53, 62], 'Q', [52, 54], [56, 48], 'Z'], W);
  // dot eye + smiling mouth line
  s += circle(74, 46, 2.3, DOT) + path(['M', [76, 53], 'Q', [82, 55], [88, 54]]);
  // 2 small splash drops
  s += drop(38, 72, 7.5, { rot: -20, filled: true }) + drop(82, 73, 7.5, { rot: 20, filled: true });
  // wavy water line cleanly below
  s += waveLine(8, 92, 85, 4.5, 3);
  return s;
})();

// 32. balena: big rounded whale at surface, tall WATER SPOUT fountain at top center, lifted tail flukes, smile, belly grooves
S.balena = (() => {
  let s = '';
  s += path(['M', [56, 42], 'Q', [56, 22], [44, 16], 'Q', [36, 15], [35, 22]]);
  s += path(['M', [56, 42], 'Q', [56, 22], [68, 16], 'Q', [76, 15], [77, 22]]);
  s += circle(33, 27, 2.2, DOT) + circle(79, 27, 2.2, DOT);
  s += path([
    'M', [18, 52], 'Q', [10, 42], [11, 36], 'Q', [20, 36], [25, 46],
    'Q', [32, 36], [37, 42], 'Q', [33, 50], [27, 54],
    'Q', [28, 62], [35, 60], 'C', [42, 42], [68, 38], [82, 48],
    'C', [92, 55], [92, 74], [82, 80], 'L', [26, 80],
    'Q', [18, 72], [18, 52], 'Z',
  ], W);
  s += circle(74, 58, 2.5, DOT) + path(['M', [61, 69], 'Q', [76, 73], [88, 67]]);
  s += line(56, 75, 84, 75) + line(50, 79, 78, 79);
  s += path(['M', [6, 80], 'Q', [18, 76], [30, 80], 'Q', [42, 84], [54, 80], 'Q', [66, 76], [78, 80], 'Q', [86, 84], [94, 80], 'L', [94, 94], 'L', [6, 94], 'Z'], 'fill="#fff" stroke="none"');
  s += waveLine(6, 94, 80, 4, 3);
  return s;
})();

// 33. squalo: side view swimming right, torpedo body, big triangular DORSAL FIN, 3 gill slits, crescent tail, cute closed smile (NO teeth)
S.squalo = (() => {
  let s = '';
  s += path(['M', [42, 45], 'Q', [46, 22], [58, 20], 'Q', [56, 34], [61, 45], 'Z'], W);
  s += path([
    'M', [9, 34], 'Q', [16, 48], [24, 51],
    'C', [38, 42], [66, 38], [86, 49], 'Q', [93, 53], [90, 58],
    'C', [82, 65], [56, 68], [26, 59],
    'Q', [18, 64], [12, 74], 'Q', [14, 62], [18, 55], 'Q', [12, 46], [9, 34], 'Z',
  ], W);
  s += path(['M', [56, 61], 'Q', [52, 76], [42, 77], 'Q', [46, 68], [49, 61], 'Z'], W);
  s += path(['M', [61, 50], 'Q', [59, 55], [61, 60]]) +
    path(['M', [66, 50], 'Q', [64, 55], [66, 60]]) +
    path(['M', [71, 50], 'Q', [69, 55], [71, 60]]);
  s += circle(79, 52, 2.5, DOT) + path(['M', [77, 60], 'Q', [82, 62], [87, 58]]);
  return s;
})();

// 34. polpo: FIXED stray dot bug! Round bulbous head with friendly face, 6 curly tentacles spread below + neat dot suckers on outer 2
S.polpo = (() => {
  let s = '';
  const tent = (pts) => path(pts, 'stroke-width="9"') + path(pts, 'stroke="#fff" stroke-width="2.8"');
  s += tent(['M', [36, 52], 'Q', [22, 60], [16, 54], 'Q', [10, 48], [15, 42]]);
  s += tent(['M', [64, 52], 'Q', [78, 60], [84, 54], 'Q', [90, 48], [85, 42]]);
  // neat small dot suckers along the underside of the 2 outer curly tentacles
  s += circle(24, 62, 1.9, DOT) + circle(15, 60, 1.9, DOT) + circle(9, 53, 1.8, DOT);
  s += circle(76, 62, 1.9, DOT) + circle(85, 60, 1.9, DOT) + circle(91, 53, 1.8, DOT);
  s += tent(['M', [40, 56], 'Q', [26, 70], [22, 82], 'Q', [19, 89], [26, 89]]);
  s += tent(['M', [60, 56], 'Q', [74, 70], [78, 82], 'Q', [81, 89], [74, 89]]);
  s += tent(['M', [46, 58], 'Q', [42, 74], [38, 86], 'Q', [36, 91], [43, 90]]);
  s += tent(['M', [54, 58], 'Q', [58, 74], [62, 86], 'Q', [64, 91], [57, 90]]);
  // round bulbous head
  s += path([
    'M', [50, 14], 'C', [68, 14], [74, 30], [70, 46],
    'C', [68, 56], [60, 60], [50, 60], 'C', [40, 60], [32, 56], [30, 46],
    'C', [26, 30], [32, 14], [50, 14], 'Z',
  ], W);
  // friendly face
  s += circle(42, 41, 2.7, DOT) + circle(58, 41, 2.7, DOT);
  s += path(['M', [44, 49], 'Q', [50, 54], [56, 49]]);
  return s;
})();

// 35. granchio: front view on sand line, wide oval shell, 2 RAISED big pincers, 2 eyes on stalks, 3 thin legs each side
S.granchio = (() => {
  let s = '';
  s += line(8, 91, 92, 91);
  for (const sd of [-1, 1]) {
    s += polyline([[50 + sd * 21, 63], [50 + sd * 34, 61], [50 + sd * 41, 70]]);
    s += polyline([[50 + sd * 22, 70], [50 + sd * 35, 72], [50 + sd * 40, 81]]);
    s += polyline([[50 + sd * 18, 76], [50 + sd * 28, 82], [50 + sd * 32, 90]]);
  }
  for (const sd of [-1, 1]) {
    s += path(['M', [50 + sd * 20, 58], 'Q', [50 + sd * 32, 52], [50 + sd * 30, 40]]);
    const cx = 50 + sd * 30, cy = 32;
    s += path([
      'M', [cx, cy + 10],
      'C', [cx + sd * 12, cy + 8], [cx + sd * 14, cy - 8], [cx + sd * 4, cy - 14],
      'L', [cx + sd * 1, cy - 3],
      'L', [cx - sd * 4, cy - 13],
      'C', [cx - sd * 12, cy - 6], [cx - sd * 10, cy + 8], [cx, cy + 10], 'Z',
    ], W);
  }
  s += line(41, 54, 40, 44) + line(59, 54, 60, 44);
  s += circle(40, 42, 5, W) + circle(40, 42, 2.2, DOT);
  s += circle(60, 42, 5, W) + circle(60, 42, 2.2, DOT);
  s += ellipse(50, 67, 23, 14, W);
  s += path(['M', [42, 69], 'Q', [50, 74], [58, 69]]);
  return s;
})();

// 36. pinguino: standing front view on ice floe, egg body, white belly oval, black head cap & flippers, beak, 2 flat outlined feet
S.pinguino = (() => {
  let s = '';
  s += path(['M', [12, 91], 'L', [18, 84], 'L', [82, 84], 'L', [88, 91], 'Z'], W);
  s += path(['M', [30, 46], 'Q', [16, 56], [19, 69], 'Q', [26, 68], [32, 56], 'Z'], K);
  s += path(['M', [70, 46], 'Q', [84, 56], [81, 69], 'Q', [74, 68], [68, 56], 'Z'], K);
  s += path([
    'M', [50, 17], 'C', [66, 17], [73, 32], [73, 56],
    'C', [73, 76], [64, 85], [50, 85], 'C', [36, 85], [27, 76], [27, 56],
    'C', [27, 32], [34, 17], [50, 17], 'Z',
  ], K);
  s += path([
    'M', [50, 31], 'C', [44, 24], [34, 28], [35, 38],
    'C', [35, 42], [38, 44], [38, 46], 'C', [33, 52], [33, 74], [43, 80],
    'Q', [50, 82], [57, 80], 'C', [67, 74], [67, 52], [62, 46],
    'C', [62, 44], [65, 42], [65, 38], 'C', [66, 28], [56, 24], [50, 31], 'Z',
  ], W);
  s += circle(42, 34, 2.3, DOT) + circle(58, 34, 2.3, DOT);
  s += poly([[45, 38], [55, 38], [50, 46]], W);
  s += ellipse(40, 84, 8, 3.8, W) + ellipse(60, 84, 8, 3.8, W);
  return s;
})();

// --- Small creatures (insetti e piccoli animali) ----------------------------

// 37. farfalla: TOP view symmetric, 4 rounded wings (upper bigger) with circles, thin segmented body, 2 curled antennae
S.farfalla = (() => {
  let s = '';
  s += path(['M', [48, 31], 'Q', [44, 20], [38, 21]]) + circle(38, 21, 1.8, DOT);
  s += path(['M', [52, 31], 'Q', [56, 20], [62, 21]]) + circle(62, 21, 1.8, DOT);
  for (const sd of [-1, 1]) {
    s += path([
      'M', [50 + sd * 3, 46],
      'C', [50 + sd * 14, 22], [50 + sd * 41, 18], [50 + sd * 40, 38],
      'C', [50 + sd * 40, 52], [50 + sd * 24, 58], [50 + sd * 4, 56], 'Z',
    ], W);
    s += path([
      'M', [50 + sd * 4, 56],
      'C', [50 + sd * 24, 55], [50 + sd * 35, 68], [50 + sd * 28, 80],
      'C', [50 + sd * 21, 89], [50 + sd * 8, 82], [50 + sd * 4, 68], 'Z',
    ], W);
    s += circle(50 + sd * 25, 39, 6.5, W) + circle(50 + sd * 25, 39, 2.4, DOT);
    s += circle(50 + sd * 19, 70, 4.5, W);
  }
  s += ellipse(50, 58, 4.5, 20, K) + circle(50, 34, 5, K);
  s += line(46.5, 52, 53.5, 52, 'stroke="#fff" stroke-width="2"') + line(46.5, 62, 53.5, 62, 'stroke="#fff" stroke-width="2"');
  return s;
})();

// 38. ape: side view flying right, plump body with 2 crisp black stripes, 2 rounded transparent wings, stinger, smile, motionLines
S.ape = (() => {
  let s = '';
  s += motionLines(24, 58, { dir: 'left', n: 3, len: 13, gap: 8, kind: 'swish' });
  // 2 clear rounded transparent wings on top
  s += rot(ellipse(48, 34, 10, 14.5, W), -22, 48, 34);
  s += rot(ellipse(60, 35, 9.5, 13.5, W), 12, 60, 35);
  // tiny black stinger at left end
  s += poly([[35, 55], [26, 58], [35, 61]], K);
  // plump round-oval bee body
  s += ellipse(58, 58, 24, 17, W);
  // 2 bold well-spaced curved black stripes cleanly inside body
  s += path(['M', [43, 44], 'Q', [40, 58], [43, 72], 'L', [49, 74], 'Q', [46, 58], [49, 42], 'Z'], K);
  s += path(['M', [56, 41], 'Q', [53, 58], [56, 75], 'L', [62, 74], 'Q', [59, 58], [62, 42], 'Z'], K);
  // short antennae
  s += path(['M', [74, 45], 'Q', [78, 37], [83, 38]]) + path(['M', [78, 48], 'Q', [84, 42], [88, 44]]);
  // friendly face on right
  s += circle(72, 54, 2.4, DOT) + path(['M', [71, 62], 'Q', [75, 65], [78, 61]]);
  return s;
})();

// 39. formica: side view walking right, 3 clear segments with visible waist gap, 3 separated pairs of bent insect legs, elbowed antennae
S.formica = (() => {
  let s = '';
  // 3 clearly separated pairs of crisply bent insect legs (back under abdomen, mid down, front under head)
  // back pair reaching back under abdomen
  s += polyline([[46, 64], [35, 69], [20, 90]]);
  s += polyline([[48, 65], [40, 73], [29, 90]]);
  // middle pair with crisp knee bend
  s += polyline([[50, 66], [44, 75], [43, 90]]);
  s += polyline([[53, 66], [56, 75], [53, 90]]);
  // front pair reaching forward under head
  s += polyline([[56, 63], [65, 69], [68, 90]]);
  s += polyline([[58, 62], [71, 68], [78, 88]]);
  // elbowed antennae on head
  s += polyline([[78, 42], [83, 31], [92, 33]]);
  s += polyline([[72, 41], [75, 30], [84, 28]]);
  // visible waist & neck connectors
  s += line(33, 59, 43, 60) + line(59, 58, 65, 55);
  // 3 clear distinct body segments with generous visible waist gap
  s += rot(ellipse(20.5, 56.5, 13.5, 10.5, W), 12, 20.5, 56.5); // big abdomen
  s += ellipse(51, 60, 9.5, 7, W); // thorax
  s += circle(74, 51, 11, W); // head
  // eye + smile
  s += circle(78, 48, 2.2, DOT) + path(['M', [77, 55], 'Q', [80, 57], [83, 54]]);
  return s;
})();

// 40. coccinella: TOP view on a crisp flat horizontal almond leaf prop below, round dome split by center line, 6 black dots, black head with white eyes, 6 short leg stubs (all y >= 22)
S.coccinella = (() => {
  let s = '';
  // flat horizontal almond leaf prop cleanly below the ladybird (open white interior at 56px!)
  s += path(['M', [10, 84], 'Q', [50, 70], [90, 83], 'Q', [50, 97], [10, 84], 'Z'], W);
  s += line(16, 84, 84, 83.5);
  // 6 short bent leg stubs at shell edge, cleanly clear of leaf outline
  for (const sd of [-1, 1]) {
    s += polyline([[50 + sd * 20, 42], [50 + sd * 28, 38], [50 + sd * 32, 41]]);
    s += polyline([[50 + sd * 22, 53], [50 + sd * 31, 53], [50 + sd * 34, 58]]);
    s += polyline([[50 + sd * 19, 64], [50 + sd * 27, 68], [50 + sd * 30, 73]]);
  }
  // short antennae kept at y >= 22
  s += path(['M', [45, 26], 'Q', [41, 22], [38, 23.5]]) + path(['M', [55, 26], 'Q', [59, 22], [62, 23.5]]);
  // black-filled head with 2 white eyes
  s += path(['M', [37, 36], 'C', [37, 22], [63, 22], [63, 36], 'Z'], K);
  s += circle(44.5, 29, 2.2, WDOT) + circle(55.5, 29, 2.2, WDOT);
  // round dome shell split by centre line
  s += circle(50, 53, 22, W) + line(50, 31, 50, 75);
  // 6 bold black-filled dots (3 per wing)
  for (const sd of [-1, 1]) {
    s += circle(50 + sd * 9.5, 42, 3.6, DOT);
    s += circle(50 + sd * 12, 53.5, 3.8, DOT);
    s += circle(50 + sd * 9, 65, 3.5, DOT);
  }
  return s;
})();

// 41. lumaca: side view moving right, SPIRAL shell, soft long body along GROUND, 2 eye stalks, short slime trail behind
S.lumaca = (() => {
  let s = '';
  s += line(8, 89, 15, 89) + line(20, 89, 24, 89);
  s += line(77, 62, 75, 42) + circle(75, 40, 3.4, K);
  s += line(84, 64, 89, 44) + circle(89, 42, 3.4, K);
  s += path([
    'M', [22, 86], 'Q', [28, 76], [42, 76], 'L', [68, 76],
    'Q', [72, 62], [80, 61], 'Q', [89, 61], [90, 72],
    'Q', [90, 88], [76, 89], 'L', [26, 89], 'Q', [20, 89], [22, 86], 'Z',
  ], W);
  s += path(['M', [80, 76], 'Q', [84, 79], [87, 76]]);
  s += circle(46, 56, 23, W);
  s += path([
    'M', [65, 68],
    'C', [56, 78], [34, 78], [28, 63],
    'C', [24, 50], [34, 38], [47, 38],
    'C', [58, 38], [62, 48], [58, 57],
    'C', [55, 64], [44, 65], [40, 58],
    'C', [37, 52], [43, 47], [48, 49],
    'C', [52, 51], [51, 56], [47, 56],
  ]);
  return s;
})();

// 42. ragno: front view hanging from single silk thread from top CENTRE, round friendly body, 8 bent legs
S.ragno = (() => {
  let s = '';
  s += line(50, 8, 50, 38);
  for (const sd of [-1, 1]) {
    s += polyline([[50 + sd * 14, 46], [50 + sd * 28, 32], [50 + sd * 39, 42]]);
    s += polyline([[50 + sd * 17, 53], [50 + sd * 33, 46], [50 + sd * 42, 59]]);
    s += polyline([[50 + sd * 16, 61], [50 + sd * 32, 62], [50 + sd * 40, 76]]);
    s += polyline([[50 + sd * 12, 67], [50 + sd * 24, 76], [50 + sd * 30, 89]]);
  }
  s += circle(50, 56, 17, W);
  s += circle(43, 53, 2.7, DOT) + circle(57, 53, 2.7, DOT);
  s += path(['M', [43, 62], 'Q', [50, 67], [57, 62]]);
  return s;
})();

// 43. bruco: side view on a leaf with a clear BITE notch, chain of 5 overlapping humped circles, larger smiling head + antennae
S.bruco = (() => {
  let s = '';
  // large horizontal leaf with unmistakable chomped BITE semicircle on right edge
  s += path([
    'M', [8, 82], 'Q', [30, 68], [62, 70], 'Q', [78, 70], [90, 75],
    'A', '7 7 0 0 0', [88, 86], // crisp semicircular bite missing!
    'Q', [70, 92], [44, 90], 'Q', [22, 89], [8, 82], 'Z',
  ], W);
  s += line(14, 82, 70, 80);
  // chain of 5 overlapping circles arched in a cute hump
  for (const [cx, cy] of [[20, 65], [30, 56], [42, 51], [54, 55], [65, 63]]) {
    s += circle(cx, cy, 9.5, W);
  }
  // tiny visible stubby feet peeking clearly under segments to touch leaf
  for (const [lx, ly] of [[20, 74], [30, 65], [54, 64], [64, 72]]) {
    s += line(lx, ly, lx + 1.5, ly + 6);
  }
  // 2 antennae on head
  s += path(['M', [74, 42], 'Q', [70, 31], [66, 32]]) + circle(66, 32, 1.8, DOT);
  s += path(['M', [81, 43], 'Q', [86, 32], [90, 33]]) + circle(90, 33, 1.8, DOT);
  // larger friendly head on right
  s += circle(77, 53, 11.5, W);
  s += circle(81, 50, 2.3, DOT) + path(['M', [77, 57], 'Q', [82, 60], [85, 56]]);
  return s;
})();

// 44. zanzara: side view facing right, slender abdomen (readable white interior), small thorax, round head, 2 distinct wings up-back (y>24, x>30), downward-forward proboscis, 3 crisply bent leg pairs
S.zanzara = (() => {
  let s = '';
  // 2 distinct narrow wings angled up & back from thorax, staying at y > 24 and x > 30
  s += rot(ellipse(45, 36, 13.5, 3.8, W), 16, 45, 36);
  s += rot(ellipse(53, 32, 12.5, 3.8, W), 46, 53, 32);
  // 6 long thin mosquito legs in 3 crisply bent, clearly grouped pairs (feet across x 20-83, y 88-90)
  // back pair: high outward-back knee under abdomen
  s += polyline([[54, 51], [34, 61], [20, 88]]);
  s += polyline([[56, 52], [40, 65], [29, 90]]);
  // middle pair: sharp knee bend straight down (wide gap from back and front pairs)
  s += polyline([[58, 53], [49, 70], [47, 90]]);
  s += polyline([[60, 53], [57, 70], [55, 90]]);
  // front pair: crisp knee bend forward-down, cleanly clear of proboscis
  s += polyline([[63, 52], [72, 68], [72, 90]]);
  s += polyline([[65, 51], [78, 69], [82, 88]]);
  // straight needle proboscis pointing clearly DOWN and forward
  s += line(74, 50, 85, 64);
  // slender elongated abdomen (~39 long from ~17,53 to ~56,49, open white interior at 56px)
  s += path(['M', [17, 54], 'Q', [36, 45], [56, 46], 'Q', [57, 51], [55, 54.5], 'Q', [35, 57], [17, 54], 'Z'], W);
  // small thorax oval + round head (~10 wide) with dot eye
  s += ellipse(59.5, 48, 8, 6.2, W);
  s += circle(70, 46, 5.2, W) + circle(71.5, 45, 1.7, DOT);
  // small soundWaves staying well below y=22
  s += soundWaves(82, 34, { angle: -15, n: 2, size: 9, spread: 60 });
  return s;
})();

// 45. rana: front view sitting on properly CENTERED notched lily pad, 2 big eye bumps, WIDE smile, folded back legs, front feet with 3 round toes
S.rana = (() => {
  let s = '';
  // properly centered flat oval lily pad (cx=50, cy=82, rx=40, ry=10) with crisp V-notch on right
  s += path([
    'M', [87, 78], 'A', '40 10 0 1 0', [87, 86],
    'L', [71, 82], 'Z',
  ], W);
  // folded back legs at left and right sides
  s += path(['M', [30, 56], 'C', [13, 56], [13, 78], [28, 81], 'L', [35, 81], 'Z'], W);
  s += path(['M', [70, 56], 'C', [87, 56], [87, 78], [72, 81], 'L', [65, 81], 'Z'], W);
  // plump squatting frog body + wide head
  s += path([
    'M', [28, 52], 'C', [26, 36], [74, 36], [72, 52],
    'C', [76, 66], [70, 80], [50, 80], 'C', [30, 80], [24, 66], [28, 52], 'Z',
  ], W);
  // 2 BIG eye bumps sitting high on top of head
  s += circle(36, 32, 9.5, W) + circle(64, 32, 9.5, W);
  s += circle(36, 32, 3.8, DOT) + circle(64, 32, 3.8, DOT);
  // WIDE happy smile across face
  s += path(['M', [32, 49], 'Q', [50, 58], [68, 49]]);
  // front legs & 3 round splayed toes resting on lily pad
  s += line(39, 64, 37, 81) + line(61, 64, 63, 81);
  for (const fx of [37, 63]) {
    s += circle(fx - 5, 83, 2.2, DOT) + circle(fx, 84, 2.2, DOT) + circle(fx + 5, 83, 2.2, DOT);
  }
  return s;
})();

// ─────────────────────────── entries ───────────────────────────

const N = (id, lemma, gender, extra = {}) => ({
  id, lemma, pos: 'noun', category: 'animals', gender, svg: S[id], ...extra,
});

export default [
  // General
  N('animale', 'animale', 'm', { plural: 'animali', tags: ['animali', 'zampa'] }),

  // Farm (fattoria)
  N('mucca', 'mucca', 'f', { plural: 'mucche', tags: ['fattoria', 'latte', 'muu'] }),
  N('maiale', 'maiale', 'm', { plural: 'maiali', synonyms: ['maialino', 'porcellino'], tags: ['fattoria'] }),
  N('cavallo', 'cavallo', 'm', { plural: 'cavalli', feminine: 'cavalla', feminine_plural: 'cavalle', synonyms: ['cavallino', 'pony'], tags: ['fattoria', 'cavalcare'] }),
  N('asino', 'asino', 'm', { plural: 'asini', feminine: 'asina', feminine_plural: 'asine', synonyms: ['asinello'], tags: ['fattoria', 'presepe'] }),
  N('pecora', 'pecora', 'f', { plural: 'pecore', synonyms: ['pecorella'], tags: ['fattoria', 'lana', 'bee'] }),
  N('capra', 'capra', 'f', { plural: 'capre', synonyms: ['capretta'], tags: ['fattoria', 'montagna'] }),
  N('gallo', 'gallo', 'm', { plural: 'galli', tags: ['fattoria', 'chicchirichì'] }),
  N('gallina', 'gallina', 'f', { plural: 'galline', tags: ['fattoria', 'uovo', 'coccodè'] }),
  N('pulcino', 'pulcino', 'm', { plural: 'pulcini', tags: ['fattoria', 'pio pio'] }),
  N('anatra', 'anatra', 'f', { plural: 'anatre', synonyms: ['papera', 'paperella'], tags: ['stagno', 'bagnetto', 'qua qua'] }),
  N('coniglio', 'coniglio', 'm', { plural: 'conigli', tags: ['fattoria', 'animale domestico'] }),

  // Pets (animali domestici)
  N('criceto', 'criceto', 'm', { plural: 'criceti', tags: ['animale domestico', 'gabbietta'] }),
  N('tartaruga', 'tartaruga', 'f', { plural: 'tartarughe', synonyms: ['tartarughina'], tags: ['lenta', 'guscio'] }),
  N('pesce_rosso', 'pesce rosso', 'm', { plural: 'pesci rossi', synonyms: ['pesciolino'], tags: ['animale domestico', 'acquario', 'boccia'] }),
  N('topo', 'topo', 'm', { plural: 'topi', synonyms: ['topolino', 'topino'], tags: ['formaggio', 'squit'] }),

  // Woods and countryside (bosco)
  N('lupo', 'lupo', 'm', { plural: 'lupi', feminine: 'lupa', feminine_plural: 'lupe', synonyms: ['lupetto'], tags: ['bosco', 'fiaba', 'auuu'] }),
  N('volpe', 'volpe', 'f', { plural: 'volpi', tags: ['bosco', 'furba'] }),
  N('scoiattolo', 'scoiattolo', 'm', { plural: 'scoiattoli', tags: ['bosco', 'ghianda', 'albero'] }),
  N('gufo', 'gufo', 'm', { plural: 'gufi', tags: ['notte', 'bosco', 'uccello'] }),
  N('lucertola', 'lucertola', 'f', { plural: 'lucertole', tags: ['muretto', 'estate', 'sole'] }),

  // Zoo and savannah
  N('leone', 'leone', 'm', {
    plural: 'leoni', feminine: 'leonessa', synonyms: ['leoncino'],
    tags: ['zoo', 'savana', 'coraggio', 're'],
    variants: [{ when: { gender: 'f' }, svg: S.leonessa }],
  }),
  N('tigre', 'tigre', 'f', { plural: 'tigri', tags: ['zoo', 'giungla', 'strisce'] }),
  N('elefante', 'elefante', 'm', { plural: 'elefanti', feminine: 'elefantessa', feminine_plural: 'elefantesse', synonyms: ['elefantino'], tags: ['zoo', 'proboscide'] }),
  N('giraffa', 'giraffa', 'f', { plural: 'giraffe', tags: ['zoo', 'savana', 'collo lungo'] }),
  N('zebra', 'zebra', 'f', { plural: 'zebre', tags: ['zoo', 'savana', 'strisce'] }),
  N('scimmia', 'scimmia', 'f', { plural: 'scimmie', synonyms: ['scimmietta'], tags: ['zoo', 'giungla', 'banana'] }),
  N('ippopotamo', 'ippopotamo', 'm', { plural: 'ippopotami', tags: ['zoo', 'fiume'] }),
  N('coccodrillo', 'coccodrillo', 'm', { plural: 'coccodrilli', tags: ['fiume', 'canzone'] }),
  N('panda', 'panda', 'm', { invariable: true, tags: ['zoo', 'bambù'] }),

  // Sea and water (mare)
  N('delfino', 'delfino', 'm', { plural: 'delfini', tags: ['mare', 'saltare'] }),
  N('balena', 'balena', 'f', { plural: 'balene', tags: ['mare', 'grande'] }),
  N('squalo', 'squalo', 'm', { plural: 'squali', tags: ['mare', 'pinna'] }),
  N('polpo', 'polpo', 'm', { plural: 'polpi', synonyms: ['polipo'], tags: ['mare', 'tentacoli'] }),
  N('granchio', 'granchio', 'm', { plural: 'granchi', tags: ['spiaggia', 'mare', 'chele'] }),
  N('pinguino', 'pinguino', 'm', { plural: 'pinguini', tags: ['ghiaccio', 'polo'] }),

  // Small creatures (insetti e piccoli animali)
  N('farfalla', 'farfalla', 'f', { plural: 'farfalle', synonyms: ['farfallina'], tags: ['giardino', 'volare'] }),
  N('ape', 'ape', 'f', { plural: 'api', synonyms: ['apina'], tags: ['miele', 'pungere', 'giardino'] }),
  N('formica', 'formica', 'f', { plural: 'formiche', synonyms: ['formichina'], tags: ['giardino', 'piccola'] }),
  N('coccinella', 'coccinella', 'f', { plural: 'coccinelle', tags: ['giardino', 'portafortuna'] }),
  N('lumaca', 'lumaca', 'f', { plural: 'lumache', synonyms: ['chiocciola'], tags: ['lenta', 'pioggia', 'guscio'] }),
  N('ragno', 'ragno', 'm', { plural: 'ragni', synonyms: ['ragnetto'], tags: ['ragnatela'] }),
  N('bruco', 'bruco', 'm', { plural: 'bruchi', tags: ['foglia', 'farfalla', 'giardino'] }),
  N('zanzara', 'zanzara', 'f', { plural: 'zanzare', tags: ['puntura', 'prurito', 'estate', 'bzz'] }),
  N('rana', 'rana', 'f', { plural: 'rane', synonyms: ['ranocchia'], tags: ['stagno', 'cra cra', 'saltare'] }),
];
