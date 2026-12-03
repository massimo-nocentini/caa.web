// Category "describe" (Come è): 45 descriptive adjectives — colours, shapes,
// dimensions, weight/texture, tastes, speed, states, judgements and order.
// Every drawing is original line art built on the shared kit (./kit.js).
// Only the 12 colour words (colorWord: true) use real hex colours; every other
// symbol is black & white line art. Grammar markers are added by js/render/symbol.js.
import {
  GROUND, STROKE, r1, path, circle, ellipse, line, polyline, rect,
  person, personPoints, head, hand, arrow, curvedArrow, motionLines,
  speechBubble, heart, star, drop, sparkle, check, cross,
} from './kit.js';

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const CAT = 'describe';
const adj = (ms, fs, mp, fp) => ({ ms, fs, mp, fp });

// ─────────────────────────── local helpers ───────────────────────────

/** Rotate markup around (x, y) — coordinates stay unscaled so stroke stays 3.5. */
const rotate = (svg, a, x, y) => `<g transform="rotate(${r1(a)} ${r1(x)} ${r1(y)})">${svg}</g>`;

/**
 * Shared colour-word system: one large paint splat with 3 bottom drips and
 * 3 left-side splash droplets (keeping top-left y<18 clear) filled with `hex`,
 * plus one small canonical object overlapping the lower-right edge (~73, 74)
 * so the colour still reads even when printed in B&W.
 */
function colourSplat(hex, objSvg, { splatExtra = '', splatStroke = '' } = {}) {
  const fill = `fill="${hex}"${splatStroke ? ' ' + splatStroke : ''}`;
  // Paint pool with 3 well-spaced rounded drips at bottom edge (x≈23, 37, 51)
  const blob = path([
    'M', [22, 29],
    'C', [27, 19], [46, 18], [54, 24],
    'C', [65, 22], [75, 29], [74, 41],
    'C', [74, 48], [71, 52], [73, 59],
    'C', [75, 67], [67, 73], [55, 72],
    // drip 3 (rightmost, x≈51)
    'L', [53.5, 72], 'L', [53.5, 82.5],
    'C', [53.5, 86], [48.5, 86], [48.5, 82.5],
    'L', [48.5, 73],
    'Q', [44.2, 71], [40, 73],
    // drip 2 (middle, longest, x≈37.2)
    'L', [40, 88],
    'C', [40, 91.8], [34.5, 91.8], [34.5, 88],
    'L', [34.5, 73],
    'Q', [30.2, 71], [26, 73],
    // drip 1 (leftmost, x≈23.5)
    'L', [26, 83],
    'C', [26, 86.5], [21, 86.5], [21, 83],
    'L', [21, 71],
    'C', [14, 68], [12, 59], [16, 51],
    'C', [13, 42], [16, 32], [22, 29], 'Z',
  ], fill);
  // 3 small splash droplets along the left side (all y > 22)
  const droplets =
    circle(10.5, 32, 2.7, fill) +
    circle(8.2, 50, 2.2, fill) +
    circle(12.5, 79, 2.9, fill);
  return blob + droplets + splatExtra + objSvg;
}

/** Coloured heart centred at (x, y), width `size`. */
function colHeart(x, y, size, hex) {
  const s = size;
  const p = ([a, b]) => [x + a * s, y + b * s];
  return path([
    'M', p([0, 0.4]),
    'C', p([-0.22, 0.24]), p([-0.52, 0.04]), p([-0.52, -0.18]),
    'C', p([-0.52, -0.4]), p([-0.34, -0.5]), p([-0.2, -0.5]),
    'C', p([-0.1, -0.5]), p([-0.02, -0.44]), p([0, -0.32]),
    'C', p([0.02, -0.44]), p([0.1, -0.5]), p([0.2, -0.5]),
    'C', p([0.34, -0.5]), p([0.52, -0.4]), p([0.52, -0.18]),
    'C', p([0.52, 0.04]), p([0.22, 0.24]), p([0, 0.4]), 'Z',
  ], `fill="${hex}"`);
}

/** Small sun: disc + 8 short rays, filled with `fillAttr`. */
function miniSun(x, y, r = 9.5, rayLen = 5, fillAttr = W) {
  const o = [circle(x, y, r, fillAttr)];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
    o.push(line(x + c * (r + 2.5), y + s * (r + 2.5), x + c * (r + 2.5 + rayLen), y + s * (r + 2.5 + rayLen)));
  }
  return o.join('');
}

/** Stacked block tower standing on GROUND, left edge x, width w, n blocks of height bh. */
function blockTower(x, n, { w = 22, bh = 19.5, dashed = false } = {}) {
  const attrs = dashed ? 'stroke-dasharray="5 4" stroke-width="2.6"' : W;
  const o = [];
  for (let i = 0; i < n; i++) {
    o.push(rect(x, GROUND - (i + 1) * bh, w, bh, 3, attrs));
  }
  return o.join('');
}

/** Drinking glass outline centred at x=50; open top with rim ellipse. */
function glassOutline() {
  return path(['M', [27, 22], 'L', [34, 88], 'Q', [34.5, 91], [38, 91], 'L', [62, 91], 'Q', [65.5, 91], [66, 88], 'L', [73, 22]], 'fill="none"') +
    ellipse(50, 22, 23, 4.5, W);
}

/** Door frame at x=34..76, y=16..82 (shared by aperto and chiuso; leaves floor room below for light wedge). */
const DOOR_L = 34, DOOR_T = 16, DOOR_W = 42, DOOR_B = 82, DOOR_H = DOOR_B - DOOR_T;

/** Candle body standing on GROUND (shared by acceso and spento). */
function candleBody() {
  const cx = 50, top = 46, bot = GROUND - 2;
  return line(22, GROUND, 78, GROUND) +
    // candle cylinder
    rect(cx - 14, top, 28, bot - top, 3, W) +
    // gentle melted wax drip along top rim
    path(['M', [cx - 14, top + 6], 'Q', [cx - 8, top + 11], [cx - 4, top + 6], 'Q', [cx, top + 2], [cx + 4, top + 12], 'Q', [cx + 9, top + 14], [cx + 14, top + 7]]) +
    // wick
    line(cx, top, cx, top - 7);
}

/** Worksheet with folded dog-ear corner and 3 short text lines in upper half (giusto / sbagliato). */
function worksheet() {
  const l = 20, t = 14, w = 60, h = 76, f = 14;
  return path([
    'M', [l, t + 4], 'Q', [l, t], [l + 4, t],
    'L', [l + w - f, t], 'L', [l + w, t + f],
    'L', [l + w, t + h - 4], 'Q', [l + w, t + h], [l + w - 4, t + h],
    'L', [l + 4, t + h], 'Q', [l, t + h], [l, t + h - 4], 'Z',
  ], W) +
    polyline([[l + w - f, t], [l + w - f, t + f], [l + w, t + f]]) +
    line(l + 10, t + 16, l + 36, t + 16) +
    line(l + 10, t + 26, l + 48, t + 26) +
    line(l + 10, t + 36, l + 40, t + 36);
}

/** Stroke digit "1" centred at (x, y), height h. */
function digitOne(x, y, h = 10.5) {
  const a = h / 2, w = h * 0.34;
  return `<g stroke-width="2.6">` +
    polyline([[x - w * 0.7, y - a * 0.45], [x + w * 0.1, y - a], [x + w * 0.1, y + a]]) +
    line(x - w * 0.65, y + a, x + w * 0.85, y + a) + '</g>';
}

/** Shared queue of 3 spaced children facing right toward a finish pole with "1" flag (primo / ultimo). */
function childQueue() {
  return line(8, GROUND, 92, GROUND) +
    line(80, 22, 80, GROUND) +
    rect(80, 22, 14, 16, 1.5, W) +
    digitOne(87, 30, 9.5) +
    person({ x: 16, child: true, scale: 0.5, facing: 'right', hair: 'curly', expr: 'happy' }) +
    person({ x: 41, child: true, scale: 0.5, facing: 'right', hair: 'ponytail', expr: 'happy' }) +
    person({ x: 66, child: true, scale: 0.5, facing: 'right', hair: 'short', expr: 'happy' });
}

// ─────────────────────────── drawings ───────────────────────────

const S = {};

// ═══ COLOURS (12) ═══

// rosso — #e02424 + HEART
S.rosso = colourSplat('#e02424', colHeart(73, 73, 30, '#e02424'));

// arancione — #f57c00 + ORANGE (round fruit, small leaf, dimpled navel dot)
S.arancione = colourSplat('#f57c00',
  circle(73, 74, 14.5, 'fill="#f57c00"') +
  line(73, 59.5, 74, 53) +
  path(['M', [74, 56], 'Q', [83, 49], [88, 56], 'Q', [81, 63], [74, 56], 'Z'], 'fill="#f57c00"') +
  circle(73, 82, 2.0, DOT) + circle(66, 72, 1.4, DOT) + circle(80, 74, 1.4, DOT) + circle(69, 77, 1.3, DOT));

// giallo — #fdd835 + SUN (disc + short rays)
S.giallo = colourSplat('#fdd835', miniSun(73, 73, 9.5, 5.5, 'fill="#fdd835"'));

// verde — #2e9e44 + LEAF (with midrib)
S.verde = colourSplat('#2e9e44',
  path(['M', [60, 86], 'Q', [58, 65], [84, 58], 'Q', [87, 81], [60, 86], 'Z'], 'fill="#2e9e44"') +
  path(['M', [56, 89], 'Q', [68, 76], [80, 63]]) +
  line(68, 76, 66, 68, 'stroke-width="2.5"') +
  line(73, 71, 79, 72, 'stroke-width="2.5"'));

// azzurro — #4fc3f7 + small white CLOUD (fill #ffffff)
S.azzurro = colourSplat('#4fc3f7',
  path([
    'M', [58, 83],
    'C', [51, 83], [51, 72], [58, 71],
    'C', [59, 61], [72, 59], [76, 67],
    'C', [82, 62], [91, 67], [89, 74],
    'C', [94, 75], [93, 83], [86, 83], 'Z',
  ], 'fill="#ffffff"'));

// blu — #1e40af + white rounded square tile containing tiny sailboat on 2 bold blue waves
S.blu = colourSplat('#1e40af', (() => {
  const tile = rect(58, 59, 32, 30, 4.5, 'fill="#ffffff"');
  const boat =
    line(74, 62, 74, 74.5, 'stroke-width="2.4"') +
    path(['M', [74.5, 62.5], 'L', [84, 72.5], 'L', [74.5, 72.5], 'Z'], 'fill="#1e40af" stroke-width="2.2"') +
    path(['M', [64.5, 73.5], 'L', [83.5, 73.5], 'L', [80.5, 78.5], 'L', [67.5, 78.5], 'Z'], 'fill="#ffffff" stroke-width="2.2"');
  const wave1 = path([
    'M', [59.5, 79.5], 'Q', [64, 75.5], [69, 79.5], 'Q', [74, 83], [79, 79.5], 'Q', [84, 75.5], [88.5, 79.5],
    'L', [88.5, 87.5], 'L', [59.5, 87.5], 'Z',
  ], 'fill="#1e40af" stroke-width="2.2"');
  const wave2 = path([
    'M', [60.5, 84.8], 'Q', [65.5, 81.5], [70.5, 84.8], 'Q', [75.5, 87.5], [80.5, 84.8], 'Q', [84.5, 82], [87.8, 84.8],
  ], 'fill="none" stroke="#ffffff" stroke-width="2.4"');
  return tile + boat + wave1 + wave2;
})());

// viola — #8e44ad + bunch of GRAPES (6 circles + stalk + small leaf)
S.viola = colourSplat('#8e44ad', (() => {
  const f = 'fill="#8e44ad" stroke-width="2.8"';
  const g = (x, y) => circle(x, y, 5.7, f);
  return path(['M', [73, 61], 'Q', [74, 52], [81, 51]]) +
    path(['M', [74, 56], 'Q', [65, 51], [63, 57], 'Q', [69, 60], [74, 56], 'Z'], 'fill="#8e44ad" stroke-width="2.5"') +
    g(73, 85) + g(67.5, 76.5) + g(78.5, 76.5) + g(62, 68) + g(73, 68) + g(84, 68);
})());

// rosa — #f48fb1 + friendly PIGLET face (round face, ears, oval snout with 2 dots)
S.rosa = colourSplat('#f48fb1', (() => {
  const f = 'fill="#f48fb1"';
  return path(['M', [60, 67], 'Q', [57, 56], [66, 60], 'Z'], f) +
    path(['M', [86, 67], 'Q', [89, 56], [80, 60], 'Z'], f) +
    circle(73, 74, 14, f) +
    circle(67.5, 69.5, 2, DOT) + circle(78.5, 69.5, 2, DOT) +
    ellipse(73, 78, 7.2, 4.8, f) +
    circle(70.5, 78, 1.5, DOT) + circle(75.5, 78, 1.5, DOT);
})());

// marrone — #8d5524 + CHOCOLATE BAR (grid of squares, one corner bitten)
S.marrone = colourSplat('#8d5524', (() => {
  const f = 'fill="#8d5524"';
  // Upright bar x=59..87, y=57..89 with clear scalloped bite at top-right corner
  const body = path([
    'M', [59, 57], 'L', [74, 57],
    'Q', [73, 63], [78, 65], 'Q', [80, 70], [87, 70],
    'L', [87, 89], 'L', [59, 89], 'Z',
  ], f);
  const grid = `<g stroke-width="2.6">` +
    line(68.5, 57, 68.5, 89) + line(78, 65, 78, 89) +
    line(59, 68.5, 84, 68.5) + line(59, 79, 87, 79) + '</g>';
  return body + grid;
})());

// grigio — #9e9e9e + cute face-forward MOUSE head (big round ears, dot eyes, nose, whiskers)
S.grigio = colourSplat('#9e9e9e', (() => {
  const f = 'fill="#9e9e9e"';
  const ears = circle(62.5, 62.5, 6.6, f) + circle(83.5, 62.5, 6.6, f);
  const headM = circle(73, 75, 11.5, f);
  const faceM =
    circle(68.5, 72.8, 1.9, DOT) + circle(77.5, 72.8, 1.9, DOT) +
    path(['M', [70.4, 78.2], 'L', [75.6, 78.2], 'L', [73, 81.6], 'Z'], DOT);
  const whiskers = `<g stroke-width="2.6">` +
    line(63.5, 77.5, 55, 75.5) + line(63.5, 80.5, 55, 82.5) +
    line(82.5, 77.5, 91, 75.5) + line(82.5, 80.5, 91, 82.5) + '</g>';
  return ears + headM + faceM + whiskers;
})());

// bianco — #ffffff splat + 2 sparkle stars + enlarged SNOWMAN with scarf band
S.bianco = colourSplat('#ffffff',
  circle(74, 79, 11.5, 'fill="#ffffff"') +
  circle(74, 61, 8.6, 'fill="#ffffff"') +
  // scarf band + tail hanging cleanly off the right edge (clear of buttons)
  rect(66, 66.5, 16, 4.4, 2, K) +
  path(['M', [79.5, 70], 'L', [86, 76.5], 'L', [81.5, 78.5], 'L', [77, 70.5], 'Z'], K) +
  circle(70.8, 59.2, 1.7, DOT) + circle(77.2, 59.2, 1.7, DOT) +
  path(['M', [74, 61.2], 'L', [86, 63.2], 'L', [74, 65.2], 'Z'], 'fill="#ffffff" stroke-width="2.4"') +
  circle(73, 77.8, 1.7, DOT) + circle(73, 84, 1.7, DOT),
  {
    splatExtra: `<g stroke-width="2.6">` +
      sparkle(34, 41, 7.5) +
      sparkle(51, 52, 5.5) + '</g>',
  });

// nero — #000000 splat + sitting CAT silhouette (#000000) with white gap + #ffffff oval eyes
S.nero = colourSplat('#000000', (() => {
  const catBody = [
    'M', [62, 89],
    'C', [60, 79], [63, 72], [66, 70],
    'C', [62, 67], [61, 61], [63, 57],
    'L', [63, 49], 'L', [69, 55],
    'Q', [72, 54], [75, 55],
    'L', [81, 49], 'L', [81, 57],
    'C', [83, 61], [82, 67], [78, 70],
    'C', [81, 73], [83, 80], [82, 89], 'Z',
  ];
  const catTail = ['M', [81, 86], 'C', [90, 86], [91, 74], [85, 72]];
  const halo = path(catBody, 'fill="#ffffff" stroke="#ffffff" stroke-width="6.5"') +
    path(catTail, 'fill="none" stroke="#ffffff" stroke-width="7.5"');
  const sil = path(catBody, 'fill="#000000" stroke="#000000" stroke-width="2.2"') +
    path(catTail, 'fill="none" stroke="#000000" stroke-width="3.6"');
  const eyes = ellipse(68.5, 62, 2.3, 2.8, 'fill="#ffffff" stroke="none"') +
    ellipse(75.5, 62, 2.3, 2.8, 'fill="#ffffff" stroke="none"');
  return halo + sil + eyes;
})(), { splatStroke: 'stroke="#000000"' });

// ═══ SHAPES (2) ═══

// rotondo — big circle outline + 3/4 curved arrow tracing around the outside
S.rotondo = (() => {
  const cx = 50, cy = 52, r = 27, ra = 37;
  const a0 = -75 * Math.PI / 180, a1 = 195 * Math.PI / 180;
  const p0 = [cx + Math.cos(a0) * ra, cy + Math.sin(a0) * ra];
  const p1 = [cx + Math.cos(a1) * ra, cy + Math.sin(a1) * ra];
  const tang = a1 + Math.PI / 2, sz = 9;
  const tip = polyline([
    [p1[0] + Math.cos(tang + Math.PI * 0.82) * sz, p1[1] + Math.sin(tang + Math.PI * 0.82) * sz],
    p1,
    [p1[0] + Math.cos(tang - Math.PI * 0.82) * sz, p1[1] + Math.sin(tang - Math.PI * 0.82) * sz],
  ]);
  return circle(cx, cy, r, W) + path(['M', p0, 'A', `${ra} ${ra} 0 1 1`, p1]) + tip;
})();

// quadrato — bold 56×56 square + 2 right-angle corner marks (no crossing ticks)
S.quadrato = (() => {
  const x = 22, y = 22, s = 56, c = 11;
  return rect(x, y, s, s, 0, 'fill="#fff" stroke-width="4.5"') +
    `<g stroke-width="2.8">` +
    polyline([[x + c, y], [x + c, y + c], [x, y + c]]) +
    polyline([[x + s - c, y + s], [x + s - c, y + s - c], [x + s, y + s - c]]) + '</g>';
})();

// ═══ DIMENSIONS (6: 3 opposite pairs) ═══

// alto — solid 4-block tower + full-height double arrow + dashed 1-block ghost
S.alto = line(8, GROUND, 92, GROUND) +
  blockTower(38, 4, { w: 22, bh: 19.5, dashed: false }) +
  blockTower(66, 1, { w: 22, bh: 19.5, dashed: true }) +
  arrow(24, GROUND - 76, 24, GROUND - 2, { head: 'both', size: 7 });

// basso — solid 1-block stack + short double arrow + dashed 4-block ghost
S.basso = line(8, GROUND, 92, GROUND) +
  blockTower(38, 1, { w: 22, bh: 19.5, dashed: false }) +
  blockTower(66, 4, { w: 22, bh: 19.5, dashed: true }) +
  arrow(24, GROUND - 19, 24, GROUND - 2, { head: 'both', size: 5 });

// lungo — long horizontal rounded bar (10..90) + full-width double arrow underneath
S.lungo = rect(10, 34, 80, 18, 9, W) +
  arrow(10, 68, 90, 68, { head: 'both', size: 7 });

// corto — dashed long bar ghost + short solid bar + short double arrow
S.corto = rect(10, 34, 80, 18, 9, 'stroke-dasharray="5 5" stroke-width="2.6"') +
  rect(35, 34, 30, 18, 9, W) +
  arrow(34, 68, 66, 68, { head: 'both', size: 6 });

// largo — two tall solid black walls wide apart + double arrow between them (no lintel)
S.largo = line(8, GROUND, 92, GROUND) +
  rect(10, 28, 10, GROUND - 28, 2.5, K) +
  rect(80, 28, 10, GROUND - 28, 2.5, K) +
  arrow(23.5, 60, 76.5, 60, { head: 'both', size: 8 });

// stretto — exact same two solid walls close together + inward arrows + squeeze brackets
S.stretto = line(8, GROUND, 92, GROUND) +
  rect(33, 28, 10, GROUND - 28, 2.5, K) +
  rect(57, 28, 10, GROUND - 28, 2.5, K) +
  arrow(8, 65, 28, 65, { size: 7.5 }) +
  arrow(92, 65, 72, 65, { size: 7.5 }) +
  path(['M', [22, 34], 'Q', [27, 43], [22, 52]], 'stroke-width="3.2"') +
  path(['M', [78, 34], 'Q', [73, 43], [78, 52]], 'stroke-width="3.2"');

// ═══ WEIGHT & TEXTURE (4: 2 opposite pairs) ═══

// pesante — palm-up hand weighed down by big solid black trapezoid weight + down arrow + strain marks
S.pesante = (() => {
  const weight =
    path(['M', [50, 26], 'C', [50, 14], [66, 14], [66, 26]], 'stroke-width="4.5"') +
    path(['M', [43, 26], 'L', [73, 26], 'L', [79, 57], 'L', [37, 57], 'Z'], K);
  const strain =
    path(['M', [29, 36], 'Q', [25, 42], [29, 48]], 'stroke-width="3"') +
    path(['M', [85, 36], 'Q', [89, 42], [85, 48]], 'stroke-width="3"');
  return hand({ x: 46, y: 61, size: 58, kind: 'palmup' }) + weight +
    arrow(58, 75, 58, 93, { size: 6.5 }) + strain;
})();

// leggero — same palm-up hand + floating feather above + 2 small upward lift arrows in the air gap
S.leggero = (() => {
  const feather = rotate(
    path([
      'M', [38, 38],
      'C', [46, 20], [66, 16], [82, 22],
      'C', [76, 32], [69, 37], [62, 38],
      'L', [65, 33], 'L', [57, 39],
      'C', [50, 41], [44, 41], [38, 38], 'Z',
    ], W) +
    path(['M', [29, 44], 'Q', [54, 31], [79, 23]]),
    -12, 58, 31);
  // Two crisp upward arrows in the clear air gap between palm and feather
  const lift = `<g stroke-width="3">` +
    arrow(46, 64, 46, 49, { size: 5.5 }) +
    arrow(71, 61, 71, 46, { size: 5.5 }) + '</g>';
  return hand({ x: 46, y: 78, size: 58, kind: 'palmup' }) + feather + lift;
})();

// duro — pointing finger stopping at a chunky rounded rock (no dent) + 3 "tock" impact strokes
S.duro = (() => {
  const rock = path([
    'M', [56, 72],
    'C', [54, 58], [54, 44], [59, 36],
    'C', [66, 29], [80, 29], [87, 37],
    'C', [93, 45], [93, 62], [88, 73],
    'C', [83, 81], [61, 81], [56, 72], 'Z',
  ], W) +
    polyline([[66, 36], [71, 47], [67, 56]], 'stroke-width="2.6"') +
    line(79, 64, 86, 58, 'stroke-width="2.6"') +
    circle(64, 67, 1.9, DOT) + circle(75, 72, 1.8, DOT) + circle(82, 46, 1.8, DOT);
  const tock = line(50, 38, 44, 32) + line(54, 34, 52, 26) + line(50, 62, 44, 68);
  return rock + hand({ x: 28, y: 58, size: 48, kind: 'point' }) + tock;
})();

// morbido — same pointing finger sinking deeply into a plump cuscino pillow + outside squish marks
S.morbido = (() => {
  const pillow = path([
    'M', [49, 30],
    'Q', [70, 25], [90, 30],
    'Q', [95, 53], [90, 76],
    'Q', [70, 81], [49, 76],
    'C', [45, 67], [48, 59], [57, 56],
    'C', [64, 53], [64, 47], [57, 44],
    'C', [48, 41], [45, 35], [49, 30], 'Z',
  ], W) +
    `<g stroke-width="2.8">` +
    line(49, 30, 55, 36) + line(90, 30, 84, 36) +
    line(49, 76, 55, 70) + line(90, 76, 84, 70) + '</g>';
  // Two curved squish marks OUTSIDE the pillow outline hugging the top-left & bottom-left bulges
  const squish = `<g stroke-width="2.8">` +
    path(['M', [43, 32], 'Q', [45, 24], [55, 22]]) +
    path(['M', [43, 74], 'Q', [45, 82], [55, 84]]) + '</g>';
  return pillow + squish + hand({ x: 28, y: 58, size: 48, kind: 'point' });
})();

// ═══ TASTE (3: one family) ═══

// dolce — happy face licking lips (tongue at mouth corner) + spiral lollipop + sparkle
S.dolce = (() => {
  const hx = 32, hy = 54, r = 23;
  const faceSvg = head({ x: hx, y: hy, r, expr: 'none' }) +
    circle(hx - 8, hy - 2, 2.6, DOT) + circle(hx + 8, hy - 2, 2.6, DOT) +
    path(['M', [hx - 10, hy + 7], 'Q', [hx, hy + 16], [hx + 10, hy + 7]]) +
    path(['M', [hx + 6, hy + 9], 'Q', [hx + 16, hy + 11], [hx + 13, hy + 19], 'Q', [hx + 7, hy + 21], [hx + 2, hy + 12]], W);
  const lx = 76, ly = 44, lr = 15;
  const lollipop = line(lx, ly + lr, lx, 89) + circle(lx, ly, lr, W) +
    path([
      'M', [lx, ly],
      'Q', [lx + 4.5, ly - 3], [lx + 1, ly - 6.5],
      'Q', [lx - 6.5, ly - 8], [lx - 7, ly + 1],
      'Q', [lx - 6.5, ly + 9.5], [lx + 3.5, ly + 10],
      'Q', [lx + 11, ly + 9], [lx + 11, ly - 2],
    ], 'stroke-width="2.8"');
  return faceSvg + lollipop + sparkle(82, 20, 6);
})();

// salato — surprised face + tilted salt shaker pouring 6 grains onto a small plate
S.salato = (() => {
  const hx = 31, hy = 54, r = 23;
  const faceSvg = head({ x: hx, y: hy, r, expr: 'surprised', look: 0.08 });
  const shaker = rotate(
    path(['M', [71, 19], 'L', [85, 19], 'L', [87, 41], 'L', [69, 41], 'Z'], W) +
    path(['M', [69, 41], 'L', [87, 41], 'Q', [87, 50], [78, 50], 'Q', [69, 50], [69, 41], 'Z'], W) +
    circle(74.5, 45.5, 1.3, DOT) + circle(78, 46.5, 1.3, DOT) + circle(81.5, 45.5, 1.3, DOT),
    38, 78, 35);
  const grains = [[69, 56], [75, 60], [66, 65], [72, 69], [77, 73], [70, 77]]
    .map(([x, y]) => circle(x, y, 2.0, DOT)).join('');
  const plate = path(['M', [54, 83], 'L', [91, 83], 'Q', [87, 90], [72.5, 90], 'Q', [58, 90], [54, 83], 'Z'], W);
  return faceSvg + shaker + grains + plate;
})();

// amaro — grimace (squeezed eyes, wavy mouth, tongue out) + medicine spoon with drop
S.amaro = (() => {
  const hx = 31, hy = 54, r = 23, ey = hy - 2, my = hy + 9;
  const faceSvg = head({ x: hx, y: hy, r, expr: 'none' }) +
    line(hx - 13, ey - 9, hx - 5, ey - 6, 'stroke-width="3"') +
    line(hx + 13, ey - 9, hx + 5, ey - 6, 'stroke-width="3"') +
    polyline([[hx - 12, ey - 4], [hx - 5, ey], [hx - 12, ey + 4]], 'stroke-width="3"') +
    polyline([[hx + 12, ey - 4], [hx + 5, ey], [hx + 12, ey + 4]], 'stroke-width="3"') +
    path(['M', [hx - 10, my], 'Q', [hx - 5, my - 3.5], [hx, my], 'Q', [hx + 5, my + 3.5], [hx + 10, my]], 'stroke-width="3"') +
    path(['M', [hx - 4.8, my + 1], 'L', [hx - 4.8, my + 10.5], 'Q', [hx, my + 16.5], [hx + 4.8, my + 10.5], 'L', [hx + 4.8, my + 1]], W) +
    line(hx, my + 4.5, hx, my + 9.5, 'stroke-width="2.2"');
  // Deep oval medicine spoon (sciroppo style) tilted toward the mouth + drop cleanly between tip and tongue
  const spoon =
    line(75, 56, 92, 44, 'stroke-width="4.2"') +
    rotate(
      ellipse(66, 61, 12.5, 8, W) + ellipse(65, 61.5, 7.6, 4.4, DOT),
      -30, 66, 61) +
    drop(49.5, 76.5, 9.5, { filled: true });
  return faceSvg + spoon;
})();

// ═══ SPEED (1) ═══

// lento — snail moving right with a long, unmistakable DOTTED trail behind it (no solid ground line under dots)
S.lento = (() => {
  const g = GROUND - 3;
  // Long bold dotted trail behind the snail on the left (x=10..40)
  const trail = [10, 17.5, 25, 32.5, 40].map(x => circle(x, g - 3.5, 2.7, DOT)).join('');
  // Compact snail positioned on the right half (x=45..91)
  const sx = 68;
  const body = path([
    'M', [sx - 22, g], 'L', [sx + 17, g],
    'Q', [sx + 23, g], [sx + 23, g - 7], 'L', [sx + 23, g - 16],
    'Q', [sx + 23, g - 22], [sx + 17, g - 22],
    'Q', [sx + 11, g - 22], [sx + 11, g - 16], 'L', [sx + 11, g - 9],
    'L', [sx - 17, g - 7], 'Q', [sx - 22, g - 5], [sx - 22, g], 'Z',
  ], W);
  const stalks = line(sx + 15, g - 21, sx + 11, g - 35) + line(sx + 20, g - 21, sx + 24, g - 35) +
    circle(sx + 11, g - 35, 2.5, DOT) + circle(sx + 24, g - 35, 2.5, DOT) +
    circle(sx + 19, g - 14, 1.8, DOT);
  const cx = sx - 5, cy = g - 25;
  const shell = circle(cx, cy, 18.5, W) +
    path([
      'M', [cx + 1, cy + 1], 'Q', [cx + 5, cy - 3], [cx + 1, cy - 6],
      'Q', [cx - 6, cy - 8], [cx - 8, cy + 1],
      'Q', [cx - 8, cy + 10], [cx + 3, cy + 11],
      'Q', [cx + 13, cy + 9], [cx + 13, cy - 2],
    ]);
  return trail + body + stalks + shell;
})();

// ═══ STATES (8: 4 opposite pairs / links) ═══

// pieno — drinking glass filled almost to the brim (solid black liquid + clear wavy surface just below rim)
S.pieno = (() => {
  // Liquid surface at y=31 (~4-5 units below the rim bottom at y=26.5) with crisp wave
  const liquid = path([
    'M', [29.8, 32],
    'Q', [36, 28], [43, 32], 'Q', [50, 36], [57, 32], 'Q', [64, 28], [70.2, 32],
    'L', [65, 88], 'Q', [64.5, 90], [61, 90], 'L', [39, 90], 'Q', [35.5, 90], [35, 88], 'Z',
  ], K);
  return path(['M', [27, 22], 'L', [34, 88], 'Q', [34.5, 91], [38, 91], 'L', [62, 91], 'Q', [65.5, 91], [66, 88], 'L', [73, 22], 'Z'], W) +
    liquid + glassOutline();
})();

// vuoto — identical glass, completely empty + tiny dashed level line at bottom
S.vuoto = path(['M', [27, 22], 'L', [34, 88], 'Q', [34.5, 91], [38, 91], 'L', [62, 91], 'Q', [65.5, 91], [66, 88], 'L', [73, 22], 'Z'], W) +
  line(39, 82, 61, 82, 'stroke-dasharray="4 4" stroke-width="2.6"') +
  glassOutline();

// aperto — door frame with door leaf swung wide open + full ground line + dashed light wedge (NO arrow)
S.aperto = (() => {
  const l = DOOR_L, t = DOOR_T, w = DOOR_W, b = DOOR_B, h = DOOR_H;
  // Open doorway jambs + top lintel (drawn without white mask so full ground line runs cleanly beneath)
  const doorway = path(['M', [l, b], 'L', [l, t], 'L', [l + w, t], 'L', [l + w, b]], 'fill="none"');
  // Light dashed trapezoid light wedge spilling forward-right onto the floor area (y = b..GROUND)
  const wedge = path(['M', [l + 2, b + 1], 'L', [42, GROUND], 'L', [86, GROUND], 'L', [l + w - 2, b + 1]], 'stroke-dasharray="5 3.5" stroke-width="2.4"');
  // Door leaf swung wide open to the left as a perspective trapezoid
  const leaf = path(['M', [l, t], 'L', [12, t + 9], 'L', [12, b + 4], 'L', [l, b], 'Z'], W) +
    circle(18, t + h * 0.54, 2.2, DOT);
  return line(8, b, 92, b) + doorway + wedge + leaf;
})();

// chiuso — identical door frame fully closed + padlock on handle (NO arrow)
S.chiuso = (() => {
  const l = DOOR_L, t = DOOR_T, w = DOOR_W, b = DOOR_B, h = DOOR_H;
  const frame = rect(l, t, w, h, 1.5, W) +
    rect(l + 7, t + 8, w - 14, 20, 1.5, 'stroke-width="2.5"') +
    line(l + w - 12, t + h * 0.52, l + w - 5, t + h * 0.52);
  // Padlock hanging clearly on the right handle area
  const px = 65, py = 59;
  const padlock = path(['M', [px - 6, py - 5], 'L', [px - 6, py - 11], 'C', [px - 6, py - 18], [px + 6, py - 18], [px + 6, py - 11], 'L', [px + 6, py - 5]], W) +
    rect(px - 10, py - 5, 20, 17, 3, W) +
    circle(px, py + 2, 2.3, DOT) + line(px, py + 3.5, px, py + 7.5, 'stroke-width="2.6"');
  return line(8, b, 92, b) + frame + padlock;
})();

// acceso — candle with lit flame + 4 short glow rays (distinct from lamp/bulb)
S.acceso = (() => {
  const cx = 50;
  const flame = path([
    'M', [cx, 15],
    'C', [cx + 9, 24], [cx + 9, 36], [cx, 39],
    'C', [cx - 9, 36], [cx - 9, 24], [cx, 15], 'Z',
  ], W) +
    path([
      'M', [cx, 25],
      'C', [cx + 3.8, 30], [cx + 3.8, 36], [cx, 38],
      'C', [cx - 3.8, 36], [cx - 3.8, 30], [cx, 25], 'Z',
    ], K);
  const rays = line(cx - 14, 26, cx - 22, 24) + line(cx + 14, 26, cx + 22, 24) +
    line(cx - 12, 16, cx - 18, 11) + line(cx + 12, 16, cx + 18, 11);
  return candleBody() + flame + rays;
})();

// spento — identical candle with no flame, only a thin curly wisp of smoke
S.spento = candleBody() +
  path(['M', [50, 36], 'C', [44, 31], [56, 26], [49, 20], 'C', [44, 16], [53, 12], [56, 10]], 'stroke-width="2.8"') +
  path(['M', [57, 29], 'Q', [63, 25], [59, 20]], 'stroke-width="2.4"');

// rotto — bold pencil snapped in two, pieces slightly apart, jagged break + 2 tiny chips
S.rotto = (() => {
  const left = rotate(
    path([
      'M', [12, 42], 'L', [42, 42],
      'L', [47, 47], 'L', [41, 52], 'L', [47, 57], 'L', [42, 62],
      'L', [12, 62], 'Q', [7, 62], [7, 52], 'Q', [7, 42], [12, 42], 'Z',
    ], W) +
    line(18, 42, 18, 62) + line(23, 42, 23, 62, 'stroke-width="2.5"') +
    line(23, 52, 41, 52, 'stroke-width="2.4"'),
    -20, 44, 52);
  const right = rotate(
    path([
      'M', [56, 42], 'L', [76, 42], 'L', [93, 52], 'L', [76, 62], 'L', [56, 62],
      'L', [61, 57], 'L', [55, 52], 'L', [61, 47], 'Z',
    ], W) +
    line(76, 42, 76, 62) +
    path(['M', [86, 48], 'L', [93, 52], 'L', [86, 56], 'Z'], K) +
    line(59, 52, 76, 52, 'stroke-width="2.4"'),
    20, 56, 52);
  const chips = path(['M', [45, 68], 'L', [51, 66], 'L', [49, 73], 'Z'], K) +
    path(['M', [55, 75], 'L', [60, 72], 'L', [59, 79], 'Z'], K);
  return left + right + chips;
})();

// asciutto — pair of bagnato (same child at x=50, scale 1.12), dry ground line, striped towel draped over arm + sun
S.asciutto = (() => {
  const o = { x: 50, child: true, scale: 1.12, arms: ['down', 'out'], expr: 'very-happy', hair: 'short' };
  const p = personPoints(o);
  // Towel draped cleanly over the outstretched left forearm (asciugamano style: back peek + front drape + stripes + tassels above ground)
  const tx = 13, ty = p.hand.back.y - 4;
  const towelBack = rect(tx + 3, ty + 2, 18, 22, 2, W);
  const towelFront =
    path(['M', [tx, ty + 4], 'Q', [tx, ty], [tx + 4, ty], 'L', [tx + 14, ty], 'Q', [tx + 18, ty], [tx + 18, ty + 4],
      'L', [tx + 18, ty + 25], 'L', [tx, ty + 25], 'Z'], W) +
    line(tx, ty + 17.5, tx + 18, ty + 17.5, 'stroke-width="2.6"') +
    line(tx, ty + 21.5, tx + 18, ty + 21.5, 'stroke-width="2.6"') +
    [2.5, 6.8, 11.2, 15.5].map(dx => line(tx + dx, ty + 25, tx + dx, ty + 29.5, 'stroke-width="2.4"')).join('');
  return line(12, GROUND, 88, GROUND) + towelBack + person(o) + towelFront + miniSun(83, 35, 8.2, 4.8, W);
})();

// ═══ JUDGEMENT (7) ═══

// facile — shared facile/difficile composition: ground + child (0.68) stepping easily over tiny angular rock + check
S.facile = (() => {
  const rock = path([
    'M', [50, GROUND], 'L', [53, 83], 'L', [59, 80], 'L', [66, 83], 'L', [71, GROUND], 'Z',
  ], W) + line(59, 80, 58, 88, 'stroke-width="2.4"');
  const childSvg = person({ x: 43, y: GROUND, child: true, scale: 0.68, legs: 'walk', facing: 'right', arms: ['down', 'swingback'], expr: 'very-happy', hair: 'short' });
  return line(8, GROUND, 92, GROUND) + rock + childSvg + check(64, 56, 17, { bold: true });
})();

// difficile — shared composition: tall rocky cliff + same child (0.68) clinging halfway up cliff face, worried + 2 sweat drops
S.difficile = (() => {
  const cliff = path([
    'M', [51, GROUND],
    'L', [53, 74], 'L', [56, 61], 'L', [53, 44], 'L', [57, 27],
    'L', [66, 23], 'L', [75, 26], 'L', [84, 22], 'L', [90, 29],
    'L', [91, GROUND], 'Z',
  ], W) +
    polyline([[66, 23], [69, 36], [64, 46]], 'stroke-width="2.6"') +
    polyline([[80, 44], [75, 56], [81, 67]], 'stroke-width="2.6"') +
    line(60, 74, 70, 70, 'stroke-width="2.6"');
  const o = { x: 44, y: 74, child: true, scale: 0.68, legs: 'run', facing: 'right', arms: ['reach', 'hug'], expr: 'worried', hair: 'short' };
  const p = personPoints(o);
  const climber = rotate(person(o), 11, 44, 58);
  const sweat =
    drop(p.head.x - p.head.r - 10, p.head.y - 6, 8.5, { rot: -25, filled: true }) +
    drop(p.head.x - p.head.r - 14, p.head.y + 7, 7.5, { rot: -35, filled: true });
  return line(8, GROUND, 92, GROUND) + cliff + climber + sweat;
})();

// giusto — worksheet + big bold CHECK cleanly centred in the lower half (distinct from bare sì)
S.giusto = worksheet() +
  check(50, 68, 28, { bold: true });

// sbagliato — identical worksheet + big bold CROSS cleanly centred in the lower half (distinct from bare no)
S.sbagliato = worksheet() +
  cross(50, 68, 23, { bold: true });

// vero — speech bubble with bold check inside
S.vero = speechBubble(50, 46, 76, 54, { tail: 'left' }) +
  check(50, 46, 32, { bold: true });

// divertente — laughing face + cute jack-in-the-box with open lid flap, spring, star & geometric confetti
S.divertente = (() => {
  const faceSvg = head({ x: 30, y: 55, r: 22.5, expr: 'very-happy' });
  // Square toy box (x 60..84, y 66..90) + clear open hinged lid flap at top-right (strictly <= 93)
  const box =
    rect(60, 66, 24, 24, 2.5, W) +
    star(72, 78, 4.6, { filled: true }) +
    path(['M', [83, 66], 'L', [90, 52.5], 'L', [93, 54.5], 'L', [85, 68], 'Z'], W);
  // Crisp 3-bend zig-zag spring rising from box to the surprise star
  const spring = polyline([[72, 66], [64, 60], [80, 54], [64, 48], [72, 43]], 'stroke-width="3"');
  // Cheerful star popping out of the box (y ≈ 21..44, safely below y 18)
  const popTop = star(72, 33, 12, { filled: false });
  // 5 geometric confetti bits cleanly spaced around the spring/star (all y > 20, x <= 92)
  const confetti =
    circle(52, 24, 2.5, DOT) +
    rotate(rect(86, 23, 4.6, 4.6, 0.5, DOT), 25, 88.3, 25.3) +
    path(['M', [53, 41], 'L', [59, 39], 'L', [56, 45], 'Z'], DOT) +
    circle(89.5, 41, 2.3, DOT) +
    rotate(rect(44, 32, 4.2, 4.2, 0.5, DOT), -20, 46.1, 34.1);
  return faceSvg + spring + box + popTop + confetti;
})();

// preferito — 3 simple toys on ground (ball, bigger bear in middle, small block) + filled heart & star above bear
S.preferito = (() => {
  const ball = circle(18, 82.5, 9.5, W) + path(['M', [10, 79], 'Q', [18, 86], [26, 79]], 'stroke-width="2.5"');
  const block = rect(73, 74, 17, 18, 2.5, W);
  const bx = 49;
  const bear =
    circle(bx - 10, 53, 4.8, W) + circle(bx + 10, 53, 4.8, W) +
    ellipse(bx, 79, 13, 12.5, W) +
    circle(bx, 61, 11, W) +
    circle(bx - 4, 59, 1.8, DOT) + circle(bx + 4, 59, 1.8, DOT) +
    ellipse(bx, 64, 4.2, 3, W) + circle(bx, 63, 1.6, DOT) +
    circle(bx - 10, 86, 4.5, W) + circle(bx + 10, 86, 4.5, W);
  return line(8, GROUND, 92, GROUND) + ball + block + bear +
    heart(45, 27, 22, { filled: true }) + star(69, 25, 9, { filled: false });
})();

// ═══ ORDER (2: one shared composition) ═══

// primo — 3 spaced children facing finish pole + "1" flag; bold downward arrow over front child
S.primo = childQueue() +
  arrow(66, 22, 66, 50, { size: 8.5, filled: true });

// ultimo — exact same scene (including finish pole + "1" flag); bold downward arrow over back child
S.ultimo = childQueue() +
  arrow(16, 22, 16, 50, { size: 8.5, filled: true });

// ─────────────────────────── entries ───────────────────────────

const ENTRIES = [
  // colours (colorWord: true)
  { id: 'rosso', lemma: 'rosso', pos: 'adj', gender: 'm', forms: adj('rosso', 'rossa', 'rossi', 'rosse'), colorWord: true, tags: ['colore', 'colori'] },
  { id: 'arancione', lemma: 'arancione', pos: 'adj', gender: 'm', forms: adj('arancione', 'arancione', 'arancioni', 'arancioni'), colorWord: true, tags: ['colore', 'arancio'] },
  { id: 'giallo', lemma: 'giallo', pos: 'adj', gender: 'm', forms: adj('giallo', 'gialla', 'gialli', 'gialle'), colorWord: true, tags: ['colore'] },
  { id: 'verde', lemma: 'verde', pos: 'adj', gender: 'm', forms: adj('verde', 'verde', 'verdi', 'verdi'), colorWord: true, tags: ['colore'] },
  { id: 'azzurro', lemma: 'azzurro', pos: 'adj', gender: 'm', forms: adj('azzurro', 'azzurra', 'azzurri', 'azzurre'), synonyms: ['celeste'], colorWord: true, tags: ['colore', 'cielo'] },
  { id: 'blu', lemma: 'blu', pos: 'adj', gender: 'm', invariable: true, colorWord: true, tags: ['colore', 'mare'] },
  { id: 'viola', lemma: 'viola', pos: 'adj', gender: 'm', invariable: true, colorWord: true, tags: ['colore', 'lilla'] },
  { id: 'rosa', lemma: 'rosa', pos: 'adj', gender: 'm', invariable: true, colorWord: true, tags: ['colore'] },
  { id: 'marrone', lemma: 'marrone', pos: 'adj', gender: 'm', forms: adj('marrone', 'marrone', 'marroni', 'marroni'), colorWord: true, tags: ['colore'] },
  { id: 'grigio', lemma: 'grigio', pos: 'adj', gender: 'm', forms: adj('grigio', 'grigia', 'grigi', 'grigie'), colorWord: true, tags: ['colore'] },
  { id: 'bianco', lemma: 'bianco', pos: 'adj', gender: 'm', forms: adj('bianco', 'bianca', 'bianchi', 'bianche'), colorWord: true, tags: ['colore'] },
  { id: 'nero', lemma: 'nero', pos: 'adj', gender: 'm', forms: adj('nero', 'nera', 'neri', 'nere'), colorWord: true, tags: ['colore'] },

  // shapes
  { id: 'rotondo', lemma: 'rotondo', pos: 'adj', gender: 'm', forms: adj('rotondo', 'rotonda', 'rotondi', 'rotonde'), synonyms: ['tondo'], tags: ['forma', 'cerchio', 'palla'] },
  { id: 'quadrato', lemma: 'quadrato', pos: 'adj', gender: 'm', forms: adj('quadrato', 'quadrata', 'quadrati', 'quadrate'), tags: ['forma', 'quadro'] },

  // dimensions
  { id: 'alto', lemma: 'alto', pos: 'adj', gender: 'm', forms: adj('alto', 'alta', 'alti', 'alte'), tags: ['altezza', 'grande'] },
  { id: 'basso', lemma: 'basso', pos: 'adj', gender: 'm', forms: adj('basso', 'bassa', 'bassi', 'basse'), tags: ['altezza', 'piccolo'] },
  { id: 'lungo', lemma: 'lungo', pos: 'adj', gender: 'm', forms: adj('lungo', 'lunga', 'lunghi', 'lunghe'), tags: ['lunghezza'] },
  { id: 'corto', lemma: 'corto', pos: 'adj', gender: 'm', forms: adj('corto', 'corta', 'corti', 'corte'), tags: ['lunghezza'] },
  { id: 'largo', lemma: 'largo', pos: 'adj', gender: 'm', forms: adj('largo', 'larga', 'larghi', 'larghe'), tags: ['larghezza', 'vestiti'] },
  { id: 'stretto', lemma: 'stretto', pos: 'adj', gender: 'm', forms: adj('stretto', 'stretta', 'stretti', 'strette'), tags: ['larghezza', 'vestiti'] },

  // weight & texture
  { id: 'pesante', lemma: 'pesante', pos: 'adj', gender: 'm', forms: adj('pesante', 'pesante', 'pesanti', 'pesanti'), tags: ['peso'] },
  { id: 'leggero', lemma: 'leggero', pos: 'adj', gender: 'm', forms: adj('leggero', 'leggera', 'leggeri', 'leggere'), tags: ['peso', 'piuma'] },
  { id: 'duro', lemma: 'duro', pos: 'adj', gender: 'm', forms: adj('duro', 'dura', 'duri', 'dure'), tags: ['toccare'] },
  { id: 'morbido', lemma: 'morbido', pos: 'adj', gender: 'm', forms: adj('morbido', 'morbida', 'morbidi', 'morbide'), synonyms: ['soffice'], tags: ['toccare', 'cuscino', 'peluche'] },

  // taste
  { id: 'dolce', lemma: 'dolce', pos: 'adj', gender: 'm', forms: adj('dolce', 'dolce', 'dolci', 'dolci'), tags: ['sapore', 'zucchero'] },
  { id: 'salato', lemma: 'salato', pos: 'adj', gender: 'm', forms: adj('salato', 'salata', 'salati', 'salate'), tags: ['sapore', 'sale'] },
  { id: 'amaro', lemma: 'amaro', pos: 'adj', gender: 'm', forms: adj('amaro', 'amara', 'amari', 'amare'), tags: ['sapore', 'medicina'] },

  // speed
  { id: 'lento', lemma: 'lento', pos: 'adj', gender: 'm', forms: adj('lento', 'lenta', 'lenti', 'lente'), tags: ['piano', 'lumaca'] },

  // states
  { id: 'pieno', lemma: 'pieno', pos: 'adj', gender: 'm', forms: adj('pieno', 'piena', 'pieni', 'piene'), tags: ['sazio'] },
  { id: 'vuoto', lemma: 'vuoto', pos: 'adj', gender: 'm', forms: adj('vuoto', 'vuota', 'vuoti', 'vuote'), tags: ['finito'] },
  { id: 'aperto', lemma: 'aperto', pos: 'adj', gender: 'm', forms: adj('aperto', 'aperta', 'aperti', 'aperte'), tags: ['aprire', 'porta'] },
  { id: 'chiuso', lemma: 'chiuso', pos: 'adj', gender: 'm', forms: adj('chiuso', 'chiusa', 'chiusi', 'chiuse'), tags: ['chiudere', 'porta'] },
  { id: 'rotto', lemma: 'rotto', pos: 'adj', gender: 'm', forms: adj('rotto', 'rotta', 'rotti', 'rotte'), tags: ['rompere', 'guasto'] },
  { id: 'acceso', lemma: 'acceso', pos: 'adj', gender: 'm', forms: adj('acceso', 'accesa', 'accesi', 'accese'), tags: ['accendere', 'luce'] },
  { id: 'spento', lemma: 'spento', pos: 'adj', gender: 'm', forms: adj('spento', 'spenta', 'spenti', 'spente'), tags: ['spegnere', 'luce'] },
  { id: 'asciutto', lemma: 'asciutto', pos: 'adj', gender: 'm', forms: adj('asciutto', 'asciutta', 'asciutti', 'asciutte'), tags: ['bagnato', 'asciugare'] },

  // judgement
  { id: 'facile', lemma: 'facile', pos: 'adj', gender: 'm', forms: adj('facile', 'facile', 'facili', 'facili'), tags: ['scuola', 'gioco'] },
  { id: 'difficile', lemma: 'difficile', pos: 'adj', gender: 'm', forms: adj('difficile', 'difficile', 'difficili', 'difficili'), tags: ['scuola', 'gioco', 'aiuto'] },
  { id: 'giusto', lemma: 'giusto', pos: 'adj', gender: 'm', forms: adj('giusto', 'giusta', 'giusti', 'giuste'), synonyms: ['corretto'], tags: ['esatto', 'risposta'] },
  { id: 'sbagliato', lemma: 'sbagliato', pos: 'adj', gender: 'm', forms: adj('sbagliato', 'sbagliata', 'sbagliati', 'sbagliate'), tags: ['errore', 'sbagliare'] },
  { id: 'vero', lemma: 'vero', pos: 'adj', gender: 'm', forms: adj('vero', 'vera', 'veri', 'vere'), tags: ['davvero', 'verità'] },
  { id: 'divertente', lemma: 'divertente', pos: 'adj', gender: 'm', forms: adj('divertente', 'divertente', 'divertenti', 'divertenti'), tags: ['gioco', 'divertirsi'] },
  { id: 'preferito', lemma: 'preferito', pos: 'adj', gender: 'm', forms: adj('preferito', 'preferita', 'preferiti', 'preferite'), tags: ['preferire', 'mio'] },

  // order
  { id: 'primo', lemma: 'primo', pos: 'adj', gender: 'm', forms: adj('primo', 'prima', 'primi', 'prime'), tags: ['ordine', 'fila', 'turno'] },
  { id: 'ultimo', lemma: 'ultimo', pos: 'adj', gender: 'm', forms: adj('ultimo', 'ultima', 'ultimi', 'ultime'), tags: ['ordine', 'fila', 'turno'] },
];

export default ENTRIES.map(e => {
  if (!S[e.id]) throw new Error(`describe: missing drawing for ${e.id}`);
  return { ...e, category: CAT, svg: S[e.id] };
});
