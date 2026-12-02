// Category "things": toys, school things, clothes, hygiene objects, places,
// animals and weather/time words. Every drawing is original line art on the
// 0..100 viewBox, built with the shared kit so it matches the other categories.
import {
  GROUND, r1, path, circle, ellipse, line, polyline, rect,
  drop, star, heart, house, soundWaves,
} from './kit.js';

// ─────────────────────────── local helpers ───────────────────────────

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const DEG = Math.PI / 180;

/** Polygon (closed path) through points. */
const poly = (pts, attrs = W) => path(['M', ...pts.flatMap((p, i) => (i ? ['L', p] : [p])), 'Z'], attrs);

/**
 * Axis mapper for long thin objects (pencil, marker, toothbrush):
 * local u runs along the axis from (ox, oy) at angle `deg`, local v is perpendicular.
 */
function axis(ox, oy, deg) {
  const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG);
  return ([u, v]) => [ox + u * c - v * s, oy + u * s + v * c];
}
/** Map every point of a segment list through m. */
const mapS = (m, segs) => segs.map(s => (typeof s === 'string' ? s : m(s)));

/** Bumpy round outline (tree crown, cloud) centred at (x, y). */
function bumpy(x, y, a, b, n = 8, k = 1.28, start = -90) {
  const segs = [];
  for (let i = 0; i <= n; i++) {
    const t = (start + 360 * i / n) * DEG;
    const p = [x + Math.cos(t) * a, y + Math.sin(t) * b];
    if (i === 0) { segs.push('M', p); continue; }
    const tm = t - Math.PI / n;
    segs.push('Q', [x + Math.cos(tm) * a * k, y + Math.sin(tm) * b * k], p);
  }
  segs.push('Z');
  return path(segs, W);
}

/** Crescent moon: outer circle (cx, cy, R) minus inner circle (ix, iy, r). */
function crescent(cx, cy, R, ix, iy, r, attrs = W) {
  const dx = ix - cx, dy = iy - cy, d = Math.hypot(dx, dy);
  const a = (R * R - r * r + d * d) / (2 * d), h = Math.sqrt(Math.max(0, R * R - a * a));
  const mx = cx + a * dx / d, my = cy + a * dy / d;
  const p1 = [mx + h * dy / d, my - h * dx / d], p2 = [mx - h * dy / d, my + h * dx / d];
  return path(['M', p1, 'A', `${r1(R)} ${r1(R)} 0 1 0`, p2, 'A', `${r1(r)} ${r1(r)} 0 0 1`, p1, 'Z'], attrs);
}

/** Sun: disc plus n rays. */
function sun(x, y, r, { n = 8, r0 = r + 6, r1: rr = r + 14, attrs = W } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const t = (-90 + 360 * i / n + 180 / n) * DEG;
    s += line(x + Math.cos(t) * r0, y + Math.sin(t) * r0, x + Math.cos(t) * rr, y + Math.sin(t) * rr);
  }
  return s + circle(x, y, r, attrs);
}

/** Flower with round petals on a stem that reaches the ground. */
function flower(x, y, r = 7, { ground = GROUND, leaf = 1, petals = 6 } = {}) {
  let s = line(x, y, x, ground);
  if (leaf) s += path(['M', [x, ground - 12], 'Q', [x + leaf * 14, ground - 22], [x + leaf * 16, ground - 10], 'Q', [x + leaf * 8, ground - 6], [x, ground - 12], 'Z'], W);
  for (let i = 0; i < petals; i++) {
    const t = (-90 + 360 * i / petals) * DEG;
    s += circle(x + Math.cos(t) * r * 1.25, y + Math.sin(t) * r * 1.25, r, W);
  }
  return s + circle(x, y, r * 0.85, W) + circle(x, y, r * 0.38, DOT);
}

/** Tree: trunk + bumpy crown. */
function tree(x, ground, h, w) {
  const tw = w * 0.2;
  return path(['M', [x - tw / 2, ground], 'L', [x - tw / 2 + 1, ground - h * 0.55], 'L', [x + tw / 2 - 1, ground - h * 0.55], 'L', [x + tw / 2, ground], 'Z'], W) +
    bumpy(x, ground - h * 0.66, w / 2 * 0.8, h * 0.34 * 0.8, 9, 1.3);
}

/** TV set (antennas, screen, feet); `screen` = markup drawn inside the screen. */
function tv(screen = '') {
  return line(50, 30, 36, 12) + line(50, 30, 66, 11) + circle(36, 12, 2.6, DOT) + circle(66, 11, 2.6, DOT) +
    line(24, 80, 20, 88) + line(76, 80, 80, 88) +
    path(['M', [42, 30], 'Q', [50, 22], [58, 30]], W) +
    rect(10, 29, 80, 52, 7, W) + rect(17, 36, 66, 38, 5, W) + screen;
}

/** Car seen from the side, facing right, standing on y = gy. */
function car(gy = GROUND) {
  const o = gy - 92; // vertical offset
  const Y = v => v + o;
  const body = path(['M', [8, Y(80)], 'L', [8, Y(66)], 'Q', [8, Y(59)], [16, Y(58)], 'L', [28, Y(57)], 'L', [38, Y(42)], 'Q', [41, Y(38)], [47, Y(38)],
    'L', [66, Y(38)], 'Q', [71, Y(38)], [74, Y(42)], 'L', [83, Y(56)], 'L', [88, Y(58)], 'Q', [93, Y(60)], [93, Y(66)], 'L', [93, Y(80)], 'Z'], W);
  const win = path(['M', [33, Y(57)], 'L', [41, Y(44)], 'Q', [42, Y(43)], [45, Y(43)], 'L', [55, Y(43)], 'L', [55, Y(57)], 'Z'], W) +
    path(['M', [60, Y(43)], 'L', [67, Y(43)], 'Q', [70, Y(43)], [71, Y(45)], 'L', [78, Y(57)], 'L', [60, Y(57)], 'Z'], W);
  const wheels = [27, 74].map(wx => circle(wx, Y(81), 10.5, W) + circle(wx, Y(81), 3.5, W)).join('');
  return body + win + line(52, Y(64), 58, Y(64)) + rect(86, Y(63), 5, 4, 1.5, DOT) + wheels;
}

// ─────────────────────────── symbols ───────────────────────────

const S = {};

// --- toys -----------------------------------------------------------------

// toy box with a ball and a block peeking out
S.gioco = (() => {
  const blockC = [62, 40], bs = 13;
  const bp = [[-bs, -bs], [bs, -bs], [bs, bs], [-bs, bs]].map(([u, v]) => axis(blockC[0], blockC[1], 14)([u, v]));
  const aM = axis(blockC[0], blockC[1], 14);
  const letterA = path(mapS(aM, ['M', [-6, 7], 'L', [0, -7], 'L', [6, 7], 'M', [-3.5, 2], 'L', [3.5, 2]]));
  // ball: same beach-ball look as `palla` (old seams made it read as a tennis ball)
  const ball = circle(34, 44, 15, W) + path(['M', [34, 29], 'Q', [27, 44], [34, 59], 'Q', [41, 44], [34, 29], 'Z'], K) +
    path(['M', [34, 29], 'Q', [17, 38], [22, 54]]) + path(['M', [34, 29], 'Q', [51, 38], [46, 54]]);
  return ball +
    poly(bp) + letterA +
    rect(16, 56, 68, 34, 4, W) + line(16, 66, 84, 66) + star(50, 79, 8);
})();

// beach ball
S.palla = circle(50, 54, 33, W) +
  path(['M', [50, 21], 'Q', [36, 54], [50, 87], 'Q', [64, 54], [50, 21], 'Z'], K) +
  path(['M', [50, 21], 'Q', [14, 40], [26, 77]]) + path(['M', [50, 21], 'Q', [86, 40], [74, 77]]);

// football with pentagons
S.pallone = (() => {
  const cx = 50, cy = 52, R = 35, P = (r, a) => [cx + Math.cos(a * DEG) * r, cy + Math.sin(a * DEG) * r];
  let s = circle(cx, cy, R, W);
  const pent = [0, 1, 2, 3, 4].map(k => P(11, -90 + 72 * k));
  s += poly(pent, K);
  for (let k = 0; k < 5; k++) {
    const a = -90 + 72 * k;
    s += line(...P(11, a), ...P(24, a));
    s += path(['M', P(R, a - 21), 'L', P(29, a - 13), 'L', P(24, a), 'L', P(29, a + 13), 'L', P(R, a + 21), 'A', `${R} ${R} 0 0 0`, P(R, a - 21), 'Z'], K);
  }
  return s;
})();

// plush bunny (generic soft toy)
S.pupazzo = (() => {
  let s = '';
  // ears
  s += path(['M', [41, 32], 'C', [32, 22], [32, 9], [39, 9], 'C', [46, 9], [48, 20], [47, 30], 'Z'], W);
  s += path(['M', [59, 32], 'C', [68, 22], [68, 9], [61, 9], 'C', [54, 9], [52, 20], [53, 30], 'Z'], W);
  s += path(['M', [40, 16], 'Q', [41, 22], [43, 27]]) + path(['M', [60, 16], 'Q', [59, 22], [57, 27]]);
  // body, arms, feet
  s += ellipse(50, 70, 20, 19, W);
  s += ellipse(30, 66, 6.5, 10, W) + ellipse(70, 66, 6.5, 10, W);
  s += ellipse(37, 87, 10, 6, W) + ellipse(63, 87, 10, 6, W);
  s += ellipse(50, 73, 10, 10, W);
  // head
  s += circle(50, 40, 16, W) + circle(44, 37, 2.4, DOT) + circle(56, 37, 2.4, DOT);
  s += path(['M', [48, 43], 'L', [52, 43], 'L', [50, 45.5], 'Z'], K);
  s += path(['M', [46, 48], 'Q', [48, 50], [50, 47], 'Q', [52, 50], [54, 48]]);
  return s;
})();

// teddy bear
S.orsetto = (() => {
  let s = circle(33, 23, 8.5, W) + circle(67, 23, 8.5, W) + circle(33, 23, 3.5, DOT) + circle(67, 23, 3.5, DOT);
  s += ellipse(30, 64, 7, 11, W) + ellipse(70, 64, 7, 11, W);
  s += circle(37, 84, 9, W) + circle(63, 84, 9, W);
  s += ellipse(50, 68, 18, 19, W) + ellipse(50, 71, 9, 10, W);
  s += circle(50, 37, 18, W);
  s += ellipse(50, 44, 8.5, 6.5, W) + ellipse(50, 41.5, 3.6, 2.6, DOT) + path(['M', [46, 47], 'Q', [50, 50], [54, 47]]);
  s += circle(43, 33, 2.4, DOT) + circle(57, 33, 2.4, DOT);
  return s;
})();

// rag doll: big head, pigtails, dress with dots
S.bambola = (() => {
  let s = '';
  // pigtails and hair
  s += ellipse(28, 32, 6, 11, K) + ellipse(72, 32, 6, 11, K);
  s += line(31, 26, 35, 24) + line(69, 26, 65, 24);
  // legs & shoes
  s += line(44, 76, 43, 86) + line(56, 76, 57, 86) + ellipse(41, 88, 5, 3.5, K) + ellipse(59, 88, 5, 3.5, K);
  // arms
  s += line(42, 50, 30, 64) + line(58, 50, 70, 64) + circle(29, 65, 4, W) + circle(71, 65, 4, W);
  // dress
  s += path(['M', [42, 46], 'L', [58, 46], 'L', [70, 78], 'Q', [50, 82], [30, 78], 'Z'], W);
  s += circle(44, 62, 1.8, DOT) + circle(56, 62, 1.8, DOT) + circle(50, 71, 1.8, DOT) + circle(40, 73, 1.8, DOT) + circle(60, 73, 1.8, DOT);
  // head
  s += circle(50, 31, 15, W);
  s += path(['M', [35.5, 29], 'Q', [38, 16], [50, 16], 'Q', [62, 16], [64.5, 29], 'Q', [56, 22], [50, 25], 'Q', [44, 22], [35.5, 29], 'Z'], K);
  s += circle(44.5, 32, 2.2, DOT) + circle(55.5, 32, 2.2, DOT) + path(['M', [45, 37], 'Q', [50, 41], [55, 37]]);
  s += circle(40.5, 36.5, 2, W) + circle(59.5, 36.5, 2, W);
  return s;
})();

// toy car with a wind-up key
S.macchinina = (() => {
  let s = line(50, 36, 50, 26) + path(['M', [50, 24], 'C', [44, 14], [36, 18], [38, 24], 'C', [40, 30], [46, 28], [50, 24], 'C', [54, 28], [60, 30], [62, 24], 'C', [64, 18], [56, 14], [50, 24], 'Z'], W);
  s += path(['M', [14, 74], 'L', [14, 64], 'Q', [14, 56], [24, 55], 'L', [30, 54], 'Q', [34, 38], [50, 37], 'Q', [66, 38], [70, 54], 'L', [78, 55], 'Q', [88, 56], [88, 64], 'L', [88, 74], 'Z'], W);
  s += path(['M', [36, 54], 'Q', [38, 43], [49, 43], 'L', [49, 54], 'Z'], W) + path(['M', [53, 43], 'Q', [62, 43], [64, 54], 'L', [53, 54], 'Z'], W);
  s += circle(31, 77, 11, W) + circle(71, 77, 11, W) + circle(31, 77, 3.5, DOT) + circle(71, 77, 3.5, DOT);
  return s;
})();

// building brick with studs
S.mattoncino = (() => {
  const x0 = 12, y0 = 82, w = 58, h = 26, dx = 20, dy = -16;
  let s = poly([[x0, y0 - h], [x0 + w, y0 - h], [x0 + w + dx, y0 - h + dy], [x0 + dx, y0 - h + dy]]);
  s += poly([[x0 + w, y0], [x0 + w, y0 - h], [x0 + w + dx, y0 - h + dy], [x0 + w + dx, y0 + dy]]);
  s += rect(x0, y0 - h, w, h, 0, W);
  const studs = [];
  for (const v of [0.72, 0.28]) for (const u of [0.25, 0.75]) studs.push([x0 + w * u + dx * v, y0 - h + dy * v]);
  for (const [cx, cy] of studs) {
    s += path(['M', [cx - 7.5, cy], 'L', [cx - 7.5, cy - 6], 'A', '7.5 3.6 0 0 1', [cx + 7.5, cy - 6], 'L', [cx + 7.5, cy], 'A', '7.5 3.6 0 0 1', [cx - 7.5, cy], 'Z'], W);
    s += ellipse(cx, cy - 6, 7.5, 3.6, W);
  }
  return s;
})();

// one big jigsaw piece
S.puzzle = path(['M', [16, 28], 'L', [35, 28], 'C', [32, 20], [34, 12], [43, 12], 'C', [52, 12], [54, 20], [51, 28], 'L', [70, 28],
  'L', [70, 45], 'C', [78, 42], [87, 44], [87, 53], 'C', [87, 62], [78, 64], [70, 61], 'L', [70, 80],
  'L', [51, 80], 'C', [54, 72], [52, 64], [43, 64], 'C', [34, 64], [32, 72], [35, 80], 'L', [16, 80],
  'L', [16, 61], 'C', [24, 64], [33, 62], [33, 53], 'C', [33, 44], [24, 42], [16, 45], 'Z'], W);

// --- school & play things -------------------------------------------------

// open book
S.libro = (() => {
  let s = path(['M', [8, 34], 'L', [8, 82], 'Q', [30, 78], [50, 86], 'Q', [70, 78], [92, 82], 'L', [92, 34]]);
  s += path(['M', [50, 32], 'Q', [34, 22], [13, 27], 'L', [13, 77], 'Q', [34, 72], [50, 81], 'Z'], W);
  s += path(['M', [50, 32], 'Q', [66, 22], [87, 27], 'L', [87, 77], 'Q', [66, 72], [50, 81], 'Z'], W);
  for (const y of [40, 49, 58, 67]) {
    s += path(['M', [20, y - 3], 'Q', [32, y - 5], [43, y]]) + path(['M', [57, y], 'Q', [68, y - 5], [80, y - 3]]);
  }
  return s;
})();

// spiral notebook with a label
S.quaderno = (() => {
  let s = rect(26, 14, 54, 76, 4, W);
  for (let y = 22; y <= 84; y += 10) s += path(['M', [33, y + 2], 'L', [20, y + 2], 'Q', [16, y], [20, y - 2], 'L', [28, y - 2]]);
  s += rect(40, 28, 30, 16, 3, W) + line(45, 36, 65, 36);
  s += line(40, 62, 70, 62) + line(40, 72, 70, 72);
  return s;
})();

// pencil
S.matita = (() => {
  const m = axis(87, 87, -135), M = segs => path(mapS(m, segs), W); // crosses the negation bar
  let s = M(['M', [20, -8], 'L', [66, -8], 'L', [66, 8], 'L', [20, 8], 'Z']);
  s += path(mapS(m, ['M', [20, -2.7], 'L', [66, -2.7], 'M', [20, 2.7], 'L', [66, 2.7]]));
  s += M(['M', [0, 0], 'L', [20, -8], 'Q', [22, 0], [20, 8], 'Z']);
  s += path(mapS(m, ['M', [0, 0], 'L', [7, -2.8], 'L', [7, 2.8], 'Z']), K);
  s += M(['M', [66, -8], 'L', [75, -8], 'L', [75, 8], 'L', [66, 8], 'Z']) + path(mapS(m, ['M', [70.5, -8], 'L', [70.5, 8]]));
  s += M(['M', [75, -8], 'L', [80, -8], 'Q', [86, -8], [86, 0], 'Q', [86, 8], [80, 8], 'L', [75, 8], 'Z']);
  return s;
})();

// felt-tip marker with its scribble
S.pennarello = (() => {
  // tip at the bottom right, body towards the top left (crosses the negation bar);
  // shorter than before so the cap stays out of the top-left tense-arrow corner
  const m = axis(74, 70, -135), M = (segs, a = W) => path(mapS(m, segs), a);
  let s = path(['M', [80, 80], 'C', [82, 88], [72, 90], [68, 84], 'C', [64, 78], [56, 80], [54, 86], 'C', [52, 91], [42, 90], [38, 84]]);
  s += M(['M', [15, -10], 'L', [52, -10], 'L', [52, 10], 'L', [15, 10], 'Z']);
  s += M(['M', [52, -11], 'L', [62, -11], 'Q', [68, -11], [68, 0], 'Q', [68, 11], [62, 11], 'L', [52, 11], 'Z']);
  s += M(['M', [56, -11], 'L', [56, -15], 'L', [67, -15]], '');
  s += M(['M', [15, -10], 'L', [5, -5], 'L', [5, 5], 'L', [15, 10], 'Z']);
  s += M(['M', [5, -5], 'L', [-3, -3], 'Q', [-5, 0], [-3, 3], 'L', [5, 5], 'Z'], K);
  return s;
})();

// box of crayons with a rainbow
S.colore = (() => {
  let s = '';
  const xs = [26, 37, 48, 59, 70], tops = [26, 18, 23, 16, 24];
  xs.forEach((x, i) => {
    const t = tops[i];
    s += path(['M', [x, 52], 'L', [x, t + 10], 'L', [x + 4, t], 'L', [x + 8, t + 10], 'L', [x + 8, 52]], W);
    s += path(['M', [x + 2.2, t + 5], 'L', [x + 4, t], 'L', [x + 5.8, t + 5], 'Z'], i % 2 ? K : W);
    s += line(x, t + 16, x + 8, t + 16);
  });
  s += rect(18, 46, 64, 44, 5, W);
  s += path(['M', [32, 82], 'A', '18 18 0 0 1 68 82']) + path(['M', [39, 82], 'A', '11 11 0 0 1 61 82']) + path(['M', [46, 82], 'A', '4 4 0 0 1 54 82']);
  return s;
})();

// scissors
S.forbice = (() => {
  // one blade + its handle ring; side = -1 blade points up-left (ring bottom-right)
  const half = side => {
    const m = axis(50, 50, side < 0 ? -110 : -70);
    const blade = path(mapS(m, ['M', [-22, side * 3.5], 'L', [0, side * 5.5], 'Q', [22, side * 4.5], [42, 0], 'Q', [22, -side * 5], [0, -side * 5], 'L', [-22, -side * 4], 'Z']), W);
    const rx = 50 - side * 16, ry = 77;
    return blade + ellipse(rx, ry, 12.5, 10.5, W) + ellipse(rx, ry, 6, 4.5, W);
  };
  return half(1) + half(-1) + circle(50, 50, 2.6, DOT);
})();

// tablet with apps
S.tablet = (() => {
  let s = rect(8, 22, 84, 56, 8, W) + rect(17, 29, 66, 42, 3, W) + circle(87.5, 50, 1.8, DOT);
  for (const y of [35, 52]) for (const x of [25, 45, 65]) s += rect(x, y, 11, 11, 3, W);
  return s;
})();

// smartphone ringing
S.telefono = (() => {
  let s = rect(30, 10, 40, 80, 8, W) + rect(35, 20, 30, 58, 2, W) + line(45, 15, 55, 15) + circle(50, 84, 2.2, DOT);
  const m = axis(50, 49, 0), k = 0.9, P = ([u, v]) => m([u * k, v * k]);
  s += path(mapS(P, ['M', [-12, -12], 'Q', [-14, -6], [-10, 2], 'Q', [-4, 12], [8, 14], 'Q', [12, 14], [13, 11], 'L', [13, 8], 'Q', [13, 6], [10, 5], 'L', [6, 4],
    'Q', [4, 4], [3, 6], 'Q', [-4, 4], [-6, -3], 'Q', [-4, -4], [-4, -6], 'L', [-5, -10], 'Q', [-6, -13], [-8, -13], 'L', [-10, -13], 'Q', [-12, -13], [-12, -12], 'Z']), K);
  // ringing waves on both sides, below the top corners (tense arrows live there)
  s += soundWaves(73, 34, { angle: -10, size: 15, n: 2, spread: 70 }) + soundWaves(27, 34, { angle: -170, size: 15, n: 2, spread: 70 });
  return s;
})();

S.televisione = tv();

// TV showing a cartoon cat face
S.cartone_animato = tv(
  path(['M', [40, 52], 'L', [39, 40], 'L', [47, 47], 'Z'], W) + path(['M', [60, 52], 'L', [61, 40], 'L', [53, 47], 'Z'], W) +
  circle(50, 56, 12, W) + circle(45.5, 54, 2, DOT) + circle(54.5, 54, 2, DOT) + path(['M', [45, 60], 'Q', [50, 65], [55, 60]]) +
  path(['M', [26, 44], 'L', [27.5, 47.5], 'L', [31, 49], 'L', [27.5, 50.5], 'L', [26, 54], 'L', [24.5, 50.5], 'L', [21, 49], 'L', [24.5, 47.5], 'Z'], K) +
  path(['M', [73, 61], 'L', [74.2, 63.8], 'L', [77, 65], 'L', [74.2, 66.2], 'L', [73, 69], 'L', [71.8, 66.2], 'L', [69, 65], 'L', [71.8, 63.8], 'Z'], K));

// game controller
S.videogioco = (() => {
  let s = path(['M', [28, 34], 'L', [72, 34], 'C', [87, 34], [93, 50], [93, 66], 'C', [93, 79], [83, 82], [77, 76], 'L', [68, 66], 'L', [32, 66],
    'L', [23, 76], 'C', [17, 82], [7, 79], [7, 66], 'C', [7, 50], [13, 34], [28, 34], 'Z'], W);
  s += path(['M', [23, 43], 'L', [29, 43], 'L', [29, 48], 'L', [34, 48], 'L', [34, 54], 'L', [29, 54], 'L', [29, 59], 'L', [23, 59], 'L', [23, 54],
    'L', [18, 54], 'L', [18, 48], 'L', [23, 48], 'Z'], K);
  s += circle(72, 44, 3.6, DOT) + circle(80, 51, 3.6, W) + circle(64, 51, 3.6, W) + circle(72, 58, 3.6, DOT);
  s += line(44, 48, 48, 48) + line(52, 48, 56, 48);
  return s;
})();

// two beamed notes
S.musica = (() => {
  const head = (x, y) => ellipse(x, y, 10, 7, K).replace('/>', ` transform="rotate(-20 ${x} ${y})"/>`);
  return line(40, 74, 40, 24) + line(76, 66, 76, 16) + path(['M', [38.3, 22], 'L', [77.7, 12], 'L', [77.7, 22], 'L', [38.3, 32], 'Z'], K) +
    head(31, 76) + head(67, 68);
})();

// headphones
S.cuffia = (() => {
  const band = ['M', [20, 56], 'C', [18, 14], [82, 14], [80, 56]];
  let s = path(band, 'stroke-width="12"') + path(band, 'stroke="#fff" stroke-width="5"');
  s += rect(10, 50, 17, 32, 7, W) + rect(73, 50, 17, 32, 7, W);
  s += rect(24, 54, 7, 24, 3, W) + rect(69, 54, 7, 24, 3, W);
  return s;
})();

// --- home & bed -----------------------------------------------------------

// quilt with a turned-down top band
// soft patchwork blanket: wavy cloth edges, a big folded-back corner and
// a patch pattern (the old version, with a dotted top band, read as a calendar)
S.coperta = (() => {
  // cloth outline: soft, slightly curved edges; the top-right corner is folded down along (60,22)-(88,50)
  let s = path(['M', [14, 24], 'Q', [37, 18], [60, 22], 'L', [88, 50], 'Q', [83, 70], [86, 88],
    'Q', [50, 83], [14, 88], 'Q', [19, 56], [14, 24], 'Z'], W);
  // patches: two seams each way, ending on the edges
  s += path(['M', [38, 21], 'Q', [41, 54], [38, 86]]) + path(['M', [65, 28], 'Q', [62, 58], [65, 86]]);
  s += path(['M', [16.5, 51], 'Q', [50, 55], [86, 50]]) + path(['M', [16, 70], 'Q', [50, 73], [84.5, 69]]);
  s += heart(51, 62, 13, { filled: true }) + star(24, 80, 6, { filled: true }) + star(76, 79, 6, { filled: true });
  // folded-back corner (the reverse side, plain white)
  s += path(['M', [60, 22], 'L', [88, 50], 'Q', [70, 52], [62, 46], 'Q', [56, 38], [60, 22], 'Z'], W);
  return s;
})();

// pillow
S.cuscino = path(['M', [14, 30], 'Q', [50, 22], [86, 30], 'Q', [94, 52], [86, 74], 'Q', [50, 82], [14, 74], 'Q', [6, 52], [14, 30], 'Z'], W) +
  path(['M', [14, 30], 'L', [22, 36]]) + path(['M', [86, 30], 'L', [78, 36]]) + path(['M', [14, 74], 'L', [22, 68]]) + path(['M', [86, 74], 'L', [78, 68]]) +
  path(['M', [30, 34], 'Q', [50, 30], [70, 34]]);

// pyjamas: shirt with moon + trousers
S.pigiama = (() => {
  let s = path(['M', [33, 50], 'L', [67, 50], 'L', [71, 90], 'L', [54, 90], 'L', [50, 66], 'L', [46, 90], 'L', [29, 90], 'Z'], W);
  s += path(['M', [41, 12], 'L', [30, 15], 'L', [14, 44], 'L', [24, 48], 'L', [33, 32], 'L', [33, 56], 'L', [67, 56], 'L', [67, 32], 'L', [76, 48], 'L', [86, 44], 'L', [70, 15], 'L', [59, 12], 'Q', [50, 20], [41, 12], 'Z'], W);
  s += path(['M', [41, 12], 'L', [44, 22], 'L', [50, 18], 'L', [56, 22], 'L', [59, 12]]);
  s += line(50, 19, 50, 56) + circle(46, 30, 1.6, DOT) + circle(46, 40, 1.6, DOT) + circle(46, 50, 1.6, DOT);
  s += crescent(60, 38, 6.5, 63.5, 35, 5.5, K);
  return s;
})();

// dress on a hanger
S.vestito = (() => {
  let s = path(['M', [50, 20], 'L', [50, 15], 'Q', [50, 10], [54, 10], 'Q', [58, 10], [58, 14]]);
  s += path(['M', [50, 20], 'L', [22, 32], 'L', [78, 32], 'Z']);
  s += path(['M', [38, 28], 'L', [62, 28], 'L', [63, 34], 'Q', [62, 44], [60, 52], 'L', [80, 86], 'Q', [72, 92], [65, 86], 'Q', [58, 92], [50, 86],
    'Q', [42, 92], [35, 86], 'Q', [28, 92], [20, 86], 'L', [40, 52], 'Q', [38, 44], [37, 34], 'Z'], W);
  s += path(['M', [44, 28], 'Q', [50, 36], [56, 28]]) + line(40, 52, 60, 52);
  s += path(['M', [50, 52], 'L', [43, 47], 'L', [43, 57], 'Z'], K) + path(['M', [50, 52], 'L', [57, 47], 'L', [57, 57], 'Z'], K);
  return s;
})();

// sneaker
S.scarpa = (() => {
  let s = path(['M', [12, 76], 'L', [12, 44], 'Q', [12, 38], [18, 38], 'L', [36, 38], 'Q', [41, 38], [43, 44], 'L', [47, 53], 'Q', [56, 60], [72, 62], 'Q', [91, 64], [91, 76], 'Z'], W);
  s += rect(8, 75, 86, 13, 6, W);
  s += path(['M', [46, 52], 'L', [38, 60]]) + path(['M', [52, 56], 'L', [44, 64]]) + path(['M', [58, 59], 'L', [50, 67]]);
  s += path(['M', [72, 62], 'Q', [70, 70], [74, 76]]);
  s += path(['M', [12, 52], 'L', [20, 52]]);
  return s;
})();

// slipper with a pompom
// (redrawn as a slide slipper seen from above: a sole with one wide band
// across it. The side view read as a dome/hat and clashed with `scarpa`.)
S.ciabatta = (() => {
  // sole, toe up, slightly tilted so it does not look like a phone or a footprint
  // local points are [x, y] with y < 0 towards the toe; m takes [along, across]
  const m = axis(50, 50, -90 + 12), P = segs => mapS(([x, y]) => m([-y, x]), segs);
  let s = path(P(['M', [0, -42], 'C', [15, -42], [21, -27], [20, -12], 'C', [19, 4], [13, 14], [13, 26], 'C', [13, 36], [7, 41], [0, 41],
    'C', [-7, 41], [-13, 36], [-13, 26], 'C', [-13, 14], [-19, 4], [-20, -12], 'C', [-21, -27], [-15, -42], [0, -42], 'Z']), W);
  // inner footbed line (heel cup)
  s += path(P(['M', [-7, 22], 'Q', [-7, 33], [0, 33], 'Q', [7, 33], [7, 22]]));
  // wide band over the toes
  s += path(P(['M', [-25, -22], 'Q', [0, -34], [25, -22], 'L', [24, 2], 'Q', [0, -8], [-24, 2], 'Z']), W);
  const [hx, hy] = m([15, 0]);
  s += heart(hx, hy, 12, { filled: true });
  return s;
})();

// sock
S.calza = (() => {
  let s = path(['M', [30, 14], 'L', [60, 14], 'L', [60, 52], 'L', [80, 64], 'Q', [94, 72], [87, 84], 'Q', [81, 93], [68, 88], 'L', [38, 74], 'Q', [29, 69], [30, 58], 'Z'], W);
  s += line(30, 26, 60, 26) + line(37, 14, 37, 26) + line(45, 14, 45, 26) + line(53, 14, 53, 26);
  s += path(['M', [30, 60], 'Q', [40, 60], [42, 76]]);
  s += path(['M', [76, 62], 'Q', [72, 76], [80, 90]]);
  return s;
})();

// T-shirt with a star
S.maglietta = path(['M', [38, 16], 'Q', [50, 26], [62, 16], 'L', [80, 22], 'L', [92, 42], 'L', [77, 49], 'L', [71, 41], 'L', [71, 88], 'L', [29, 88],
  'L', [29, 41], 'L', [23, 49], 'L', [8, 42], 'L', [20, 22], 'Z'], W) + path(['M', [38, 16], 'Q', [50, 32], [62, 16]]) + star(50, 58, 10);

// nappy (front view, with tabs and soft leg ruffles)
S.pannolino = (() => {
  // (simplified: plain leg elastics instead of zig-zag ruffles; tabs kept inside the frame)
  let s = path(['M', [14, 30], 'L', [86, 30], 'Q', [87, 48], [74, 56], 'Q', [64, 62], [64, 74], 'Q', [64, 86], [50, 86], 'Q', [36, 86], [36, 74], 'Q', [36, 62], [26, 56], 'Q', [13, 48], [14, 30], 'Z'], W);
  s += line(14, 39, 86, 39);
  s += rect(9, 32, 12, 10, 3, W) + rect(79, 32, 12, 10, 3, W);
  s += path(['M', [21, 48], 'Q', [36, 58], [41, 72]]) + path(['M', [79, 48], 'Q', [64, 58], [59, 72]]);
  s += heart(50, 60, 13);
  return s;
})();

// --- hygiene ----------------------------------------------------------------

// toothbrush
// toothbrush rising to the right, with a ribbon of paste on the bristles
S.spazzolino = (() => {
  const m = axis(9, 76, -20), M = (segs, a = W) => path(mapS(m, segs), a);
  let s = M(['M', [0, -5], 'Q', [0, -7.5], [3, -7.5], 'L', [42, -6.5], 'Q', [50, -4], [56, -3], 'L', [60, -3], 'L', [60, 3], 'L', [56, 3], 'Q', [50, 4], [42, 6.5], 'L', [3, 7.5], 'Q', [0, 7.5], [0, 5], 'Z']);
  s += M(['M', [12, -2], 'L', [34, -2]], ''); // grip line
  s += M(['M', [60, -4], 'L', [84, -4], 'Q', [88, -4], [88, 0], 'Q', [88, 4], [84, 4], 'L', [60, 4], 'Z']);
  s += M(['M', [62, -4], 'L', [62, -18], 'L', [86, -18], 'L', [86, -4], 'Z']);
  s += M(['M', [68, -4], 'L', [68, -18], 'M', [74, -4], 'L', [74, -18], 'M', [80, -4], 'L', [80, -18]], '');
  // paste: a wavy white ribbon lying on the bristles
  s += M(['M', [61, -18], 'Q', [61, -26], [66, -25], 'Q', [70, -30], [74, -25], 'Q', [78, -30], [82, -25], 'Q', [88, -26], [87, -18], 'Z']);
  return s;
})();

// toothpaste tube with paste and a tooth on the label
S.dentifricio = (() => {
  let s = path(['M', [16, 44], 'L', [64, 50], 'L', [74, 55], 'L', [74, 67], 'L', [64, 72], 'L', [16, 78], 'Z'], W);
  s += rect(8, 42, 10, 38, 2, W) + line(13, 42, 13, 80);
  // paste: a thick outlined ribbon squeezed out of the nozzle, curling back over the tube
  const ribbon = ['M', [80, 61], 'C', [91, 61], [92, 47], [83, 44], 'C', [76, 42], [72, 45], [69, 40]];
  s += path(ribbon, 'stroke-width="11"') + path(ribbon, 'stroke="#fff" stroke-width="4"');
  s += rect(74, 54, 8, 14, 2, W);
  // tooth
  s += path(['M', [30, 54], 'Q', [36, 51], [40, 54], 'Q', [44, 51], [50, 54], 'Q', [53, 58], [50, 64], 'L', [48, 71], 'Q', [46, 73], [44, 67], 'Q', [40, 63], [36, 67],
    'Q', [34, 73], [32, 71], 'L', [30, 64], 'Q', [27, 58], [30, 54], 'Z'], W);
  return s;
})();

// soap bar with bubbles
S.sapone = (() => {
  let s = path(['M', [12, 66], 'Q', [12, 56], [24, 56], 'L', [70, 56], 'Q', [82, 56], [82, 66], 'L', [82, 76], 'Q', [82, 88], [70, 88], 'L', [24, 88], 'Q', [12, 88], [12, 76], 'Z'], W);
  s += rect(24, 63, 46, 17, 7, W);
  s += circle(68, 38, 11, W) + path(['M', [62, 34], 'Q', [63, 30], [67, 29]]);
  s += circle(44, 34, 7, W) + circle(81, 25, 4.5, W) + circle(30, 44, 4, W);
  return s;
})();

// towel hanging on a rail
S.asciugamano = (() => {
  let s = line(10, 24, 90, 24) + circle(10, 24, 3, DOT) + circle(90, 24, 3, DOT);
  s += rect(30, 24, 44, 52, 3, W);
  s += path(['M', [26, 30], 'Q', [26, 21], [34, 21], 'L', [66, 21], 'Q', [74, 21], [74, 30], 'L', [74, 86], 'L', [26, 86], 'Z'], W);
  s += line(26, 70, 74, 70) + line(26, 76, 74, 76);
  for (let x = 30; x <= 70; x += 8) s += line(x, 86, x, 91);
  return s;
})();

// glasses
S.occhiali = (() => {
  let s = path(['M', [14, 48], 'L', [7, 42]]) + path(['M', [86, 48], 'L', [93, 42]]);
  s += circle(31, 54, 17, W) + circle(69, 54, 17, W) + path(['M', [47, 50], 'Q', [50, 45], [53, 50]]);
  s += path(['M', [22, 50], 'Q', [24, 44], [30, 43]]) + path(['M', [60, 50], 'Q', [62, 44], [68, 43]]);
  return s;
})();

// --- bags, gifts, party ----------------------------------------------------

S.zaino = (() => {
  let s = path(['M', [42, 20], 'Q', [42, 10], [50, 10], 'Q', [58, 10], [58, 20]]);
  s += path(['M', [24, 34], 'Q', [14, 56], [22, 84]]) + path(['M', [76, 34], 'Q', [86, 56], [78, 84]]);
  s += rect(24, 18, 52, 72, 16, W);
  s += path(['M', [24, 40], 'Q', [50, 32], [76, 40]]);
  s += rect(33, 56, 34, 26, 7, W) + line(33, 64, 67, 64) + line(58, 64, 58, 71) + circle(58, 72.5, 1.8, DOT);
  return s;
})();

S.regalo = (() => {
  let s = path(['M', [50, 34], 'C', [36, 14], [20, 22], [30, 32], 'Q', [36, 36], [50, 34], 'Z'], W) +
    path(['M', [50, 34], 'C', [64, 14], [80, 22], [70, 32], 'Q', [64, 36], [50, 34], 'Z'], W);
  s += rect(18, 48, 64, 42, 3, W) + rect(14, 34, 72, 15, 3, W);
  s += rect(44, 34, 12, 56, 0, W) + line(44, 49, 56, 49);
  s += ellipse(50, 33, 5, 4, W);
  return s;
})();

S.palloncino = path(['M', [50, 74], 'C', [42, 80], [58, 84], [50, 92]]) +
  path(['M', [50, 70], 'L', [45, 76], 'L', [55, 76], 'Z'], W) +
  path(['M', [50, 10], 'C', [70, 10], [79, 28], [75, 44], 'C', [71, 59], [58, 68], [50, 70], 'C', [42, 68], [29, 59], [25, 44], 'C', [21, 28], [30, 10], [50, 10], 'Z'], W) +
  path(['M', [36, 34], 'Q', [37, 24], [45, 20]]);

// --- places -----------------------------------------------------------------

S.casa = rect(63, 24, 9, 22, 0, W) + house(50, GROUND, 78, 70) + line(6, GROUND, 94, GROUND);

// school: building with a clock tower
S.scuola = (() => {
  let s = rect(10, 50, 80, 42, 0, W);
  s += path(['M', [34, 92], 'L', [34, 34], 'L', [50, 18], 'L', [66, 34], 'L', [66, 92]], W);
  s += circle(50, 40, 8.5, W) + line(50, 40, 50, 35) + line(50, 40, 54, 40);
  s += rect(43, 70, 14, 22, 1, W) + line(50, 70, 50, 92);
  s += rect(15, 58, 12, 10, 1, W) + rect(15, 74, 12, 10, 1, W) + rect(73, 58, 12, 10, 1, W) + rect(73, 74, 12, 10, 1, W);
  s += line(6, GROUND, 94, GROUND);
  return s;
})();

// bathroom (the ROOM, not just the toilet: the toilet with drops is body/pipì):
// a tiled wall with a washbasin + tap + mirror on the left and a small toilet on the right
S.bagno = (() => {
  // tiles: a thin grid on the back wall, interrupted where the fixtures are
  let s = `<g stroke-width="2">`;
  for (const y of [26, 40, 54]) s += line(8, y, 92, y);
  for (const x of [22, 36, 50, 64, 78]) s += line(x, 14, x, 66);
  s += '</g>' + rect(8, 14, 84, 52, 3) + line(6, GROUND, 94, GROUND);
  // washbasin on a pedestal, tap, round mirror
  s += ellipse(30, 22, 9, 9, W);
  s += path(['M', [14, 50], 'L', [46, 50], 'Q', [44, 64], [30, 64], 'Q', [16, 64], [14, 50], 'Z'], W) +
    path(['M', [25, 64], 'L', [27, GROUND], 'L', [33, GROUND], 'L', [35, 64]], W) +
    path(['M', [30, 50], 'L', [30, 40], 'Q', [30, 36], [35, 36], 'L', [37, 36]]);
  // small toilet (tank + bowl), side view
  s += rect(76, 42, 14, 26, 3, W);
  s += path(['M', [56, 70], 'L', [86, 70], 'Q', [86, 80], [76, 83], 'L', [75, GROUND], 'L', [61, GROUND], 'L', [62, 82], 'Q', [56, 78], [56, 70], 'Z'], W) +
    rect(54, 65, 34, 6, 3, W);
  return s;
})();

// garden: low fence with two big flowers growing above it
// (simplified: flowers grow BEHIND a short fence, so nothing crosses the pickets)
S.giardino = (() => {
  let s = flower(30, 36, 7, { leaf: 0, petals: 5, ground: 70 }) + flower(70, 30, 7.5, { leaf: 0, petals: 5, ground: 70 });
  s += path(['M', [30, 56], 'Q', [40, 46], [45, 52], 'Q', [40, 60], [30, 56], 'Z'], W) + path(['M', [70, 52], 'Q', [60, 42], [55, 48], 'Q', [60, 56], [70, 52], 'Z'], W);
  s += line(12, 74, 88, 74) + line(12, 85, 88, 85);
  for (let i = 0; i < 5; i++) {
    const x = 8 + i * 18;
    s += path(['M', [x, GROUND], 'L', [x, 68], 'L', [x + 6, 62], 'L', [x + 12, 68], 'L', [x + 12, GROUND], 'Z'], W);
  }
  s += line(6, GROUND, 94, GROUND);
  return s;
})();

// park: tree and a slide
S.parco = (() => {
  let s = tree(24, GROUND, 70, 38);
  // ladder
  s += line(50, GROUND, 50, 36) + line(60, GROUND, 60, 36);
  for (const y of [48, 60, 72, 84]) s += line(50, y, 60, y);
  // platform + chute (white band)
  s += path(['M', [47, 36], 'L', [62, 36], 'Q', [68, 36], [72, 46], 'L', [84, 78], 'Q', [87, 86], [94, 86], 'L', [94, 92], 'Q', [83, 92], [78, 82],
    'L', [66, 52], 'Q', [63, 45], [58, 45], 'L', [47, 45], 'Z'], W);
  s += line(6, GROUND, 94, GROUND);
  return s;
})();

// window with curtains and sill
S.finestra = (() => {
  let s = rect(20, 18, 60, 62, 2, W) + line(50, 18, 50, 80) + line(20, 48, 80, 48);
  s += path(['M', [22, 20], 'L', [38, 20], 'Q', [32, 42], [36, 58], 'Q', [28, 62], [22, 76], 'Z'], W);
  s += path(['M', [78, 20], 'L', [62, 20], 'Q', [68, 42], [64, 58], 'Q', [72, 62], [78, 76], 'Z'], W);
  s += line(16, 18, 84, 18);
  s += rect(12, 80, 76, 8, 2, W);
  return s;
})();

S.porta = (() => {
  let s = path(['M', [20, GROUND], 'L', [20, 10], 'L', [80, 10], 'L', [80, GROUND]]);
  s += rect(27, 16, 46, 76, 2, W);
  s += rect(34, 23, 32, 26, 2, W) + rect(34, 56, 32, 28, 2, W);
  s += circle(66, 53, 3.6, DOT) + line(10, GROUND, 90, GROUND);
  return s;
})();

S.macchina = car() + line(6, GROUND, 94, GROUND);

// sea: big waves with a sailboat
S.mare = (() => {
  let s = line(50, 60, 50, 14) + path(['M', [54, 16], 'L', [54, 54], 'L', [80, 54], 'Z'], W) + path(['M', [46, 24], 'L', [46, 54], 'L', [26, 54], 'Z'], W);
  s += path(['M', [24, 58], 'L', [76, 58], 'L', [68, 70], 'L', [32, 70], 'Z'], W);
  const P = 22, wave = (y, a, close) => {
    const g = ['M', [6, y]];
    for (let x = 6; x < 93; x += P) g.push('Q', [x + P / 4, y - a], [x + P / 2, y], 'Q', [x + 3 * P / 4, y + a], [x + P, y]);
    return close ? path([...g, 'L', [94, 92], 'L', [6, 92], 'Z'], W) : path(g);
  };
  return s + wave(70, 8, true) + wave(84, 7, false);
})();

// --- animals ---------------------------------------------------------------

// dog, side view, facing right
// (redrawn: rounder body, short legs with paws and a wagging tail, so it no longer reads as a table)
S.cane = (() => {
  // wagging tail + its motion marks
  const tail = ['M', [24, 56], 'Q', [13, 52], [15, 38]];
  let s = path(tail, 'stroke-width="10"') + path(tail, 'stroke="#fff" stroke-width="3"');
  s += path(['M', [8, 44], 'Q', [6, 50], [9, 55]]);
  // far legs (behind the body)
  const leg = (x, y0) => path(['M', [x, y0], 'L', [x, 84], 'Q', [x, 90], [x + 6, 90], 'L', [x + 11, 90], 'Q', [x + 14, 90], [x + 14, 87], 'Q', [x + 14, 84], [x + 9, 84], 'L', [x + 9, y0]], W);
  s += leg(30, 66) + leg(66, 66);
  // body
  s += path(['M', [24, 56], 'Q', [24, 46], [36, 46], 'L', [64, 46], 'Q', [78, 46], [78, 58], 'Q', [78, 72], [64, 72], 'L', [36, 72], 'Q', [22, 72], [24, 56], 'Z'], W);
  // near legs
  s += leg(24, 66) + leg(59, 66);
  // head with snout, floppy ear, collar
  s += circle(72, 36, 13, W);
  s += path(['M', [78, 31], 'L', [87, 33], 'Q', [93, 35], [92, 41], 'Q', [91, 47], [83, 47], 'L', [78, 46]], W);
  s += ellipse(90.5, 36.5, 2.8, 2.4, DOT) + circle(73, 33, 2.4, DOT);
  s += path(['M', [80, 47], 'Q', [83, 51], [86, 47]]);
  s += path(['M', [64, 26], 'Q', [56, 28], [56, 44], 'Q', [62, 48], [66, 40], 'Z'], K);
  return s;
})();

// cat sitting, front view
S.gatto = (() => {
  let s = path(['M', [66, 88], 'Q', [88, 90], [88, 72], 'Q', [88, 60], [80, 62]]);
  s += path(['M', [40, 48], 'Q', [26, 68], [30, 90], 'L', [70, 90], 'Q', [74, 68], [60, 48], 'Z'], W);
  s += line(50, 70, 50, 90) + path(['M', [36, 90], 'Q', [36, 84], [43, 84], 'Q', [48, 84], [48, 90]]) + path(['M', [52, 90], 'Q', [52, 84], [57, 84], 'Q', [64, 84], [64, 90]]);
  s += path(['M', [35, 33], 'L', [33, 12], 'L', [47, 23], 'Z'], W) + path(['M', [65, 33], 'L', [67, 12], 'L', [53, 23], 'Z'], W);
  s += circle(50, 37, 17, W);
  s += ellipse(43.5, 34, 2.4, 3.2, DOT) + ellipse(56.5, 34, 2.4, 3.2, DOT);
  s += path(['M', [47.5, 40], 'L', [52.5, 40], 'L', [50, 43], 'Z'], K) + path(['M', [45, 46], 'Q', [47.5, 48], [50, 44.5], 'Q', [52.5, 48], [55, 46]]);
  s += line(22, 38, 36, 41) + line(22, 46, 36, 44) + line(78, 38, 64, 41) + line(78, 46, 64, 44);
  return s;
})();

// little bird on a branch
S.uccellino = (() => {
  let s = line(10, 80, 90, 80) + path(['M', [74, 80], 'Q', [80, 70], [90, 72], 'Q', [86, 80], [74, 80], 'Z'], W);
  s += line(44, 66, 42, 80) + line(54, 66, 56, 80);
  s += path(['M', [30, 54], 'L', [12, 44], 'L', [14, 62], 'Z'], W);
  s += path(['M', [66, 38], 'L', [82, 44], 'L', [66, 50], 'Z'], K);
  s += path(['M', [48, 24], 'C', [62, 24], [70, 34], [68, 46], 'C', [66, 62], [56, 70], [46, 70], 'C', [34, 70], [26, 62], [26, 52], 'C', [26, 44], [32, 40], [36, 38], 'C', [36, 30], [40, 24], [48, 24], 'Z'], W);
  s += circle(56, 37, 2.8, DOT);
  s += path(['M', [34, 50], 'Q', [44, 46], [52, 52], 'Q', [48, 62], [36, 60], 'Q', [32, 56], [34, 50], 'Z'], W);
  return s;
})();

// --- sky, weather, time ----------------------------------------------------

S.sole = sun(50, 50, 18, { r0: 26, r1: 38 });

S.pioggia = (() => {
  let s = path(['M', [24, 52], 'Q', [10, 52], [11, 40], 'Q', [12, 29], [25, 30], 'Q', [28, 16], [44, 16], 'Q', [58, 16], [62, 27], 'Q', [70, 21], [78, 26], 'Q', [90, 30], [89, 42], 'Q', [88, 52], [76, 52], 'Z'], W);
  for (const [x, y] of [[26, 66], [50, 66], [74, 66], [38, 84], [62, 84]]) s += drop(x, y, 15, { filled: true });
  return s;
})();

// day: framed sky with a sun above a little house
S.giorno = (() => {
  let s = rect(10, 20, 80, 70, 10, W);
  s += sun(36, 42, 9, { r0: 13, r1: 19 });
  s += path(['M', [10, 76], 'Q', [40, 66], [90, 74]]);
  s += path(['M', [60, 72], 'L', [60, 58], 'L', [69, 50], 'L', [78, 58], 'L', [78, 73]], W) + rect(66, 63, 6, 9, 0, W);
  return s;
})();

// night: dark framed sky, white moon and stars. nightSky(x0, y0, k) draws the
// panel with its top-left corner at (x0, y0), k = scale (1 → 80 × 70).
function nightSky(x0, y0, k = 1) {
  const P = (x, y) => [x0 + (x - 10) * k, y0 + (y - 20) * k];
  const ws = (svg) => svg.replace('fill="#fff"', 'fill="#fff" stroke="#fff"');
  let s = rect(x0, y0, 80 * k, 70 * k, 10 * k, K);
  s += crescent(...P(38, 44), 13 * k, ...P(45, 39), 11 * k, 'fill="#fff" stroke="#fff"');
  s += ws(star(...P(70, 34), 5.5 * k)) + ws(star(...P(60, 52), 3.5 * k)) + ws(star(...P(78, 54), 3 * k));
  s += path(['M', P(12, 76), 'Q', P(40, 68), P(88, 74)], 'stroke="#fff"');
  return s;
}
S.notte = nightSky(10, 20);
// stanotte (adverb, "tonight"): the night panel with the "today" pointer of social/oggi
// under it (the small black triangle pointing up at the current period)
S.stanotte = nightSky(15, 10, 0.875) + path(['M', [42, 92], 'L', [58, 92], 'L', [50, 81], 'Z'], K);

S.luna = crescent(46, 52, 34, 62, 40, 30) + star(76, 70, 7);

// --- extras useful in hospital ----------------------------------------------

// light bulb glowing (rays kept inside the frame, away from the top corners)
S.luce = (() => {
  const Y = v => v + 3; // whole bulb sits a little lower
  let s = '';
  for (const a of [-180, -135, -90, -45, 0]) {
    const t = a * DEG;
    s += line(50 + Math.cos(t) * 27, Y(40) + Math.sin(t) * 27, 50 + Math.cos(t) * 34, Y(40) + Math.sin(t) * 34);
  }
  s += path(['M', [40, Y(70)], 'Q', [40, Y(62)], [35, Y(57)], 'Q', [29, Y(50)], [29, Y(40)], 'Q', [29, Y(19)], [50, Y(19)], 'Q', [71, Y(19)], [71, Y(40)], 'Q', [71, Y(50)], [65, Y(57)], 'Q', [60, Y(62)], [60, Y(70)], 'Z'], W);
  s += polyline([[44, Y(64)], [44, Y(46)], [47, Y(42)], [50, Y(46)], [53, Y(42)], [56, Y(46)], [56, Y(64)]]);
  s += rect(40, Y(70), 20, 13, 2, W) + line(40, Y(75), 60, Y(75)) + line(40, Y(79), 60, Y(79));
  s += path(['M', [45, Y(83)], 'Q', [50, Y(90)], [55, Y(83)]]);
  return s;
})();

S.orologio = (() => {
  let s = circle(50, 50, 37, W);
  for (let i = 0; i < 12; i++) {
    const t = (i * 30 - 90) * DEG, r0 = i % 3 ? 31 : 27;
    s += line(50 + Math.cos(t) * r0, 50 + Math.sin(t) * r0, 50 + Math.cos(t) * 32.5, 50 + Math.sin(t) * 32.5);
  }
  s += line(50, 50, 50, 25) + line(50, 50, 66, 50) + circle(50, 50, 3.4, DOT);
  return s;
})();

// a child's drawing on a sheet (stick figure + flower), with the crayon that
// is drawing the grass. Deliberately no sun/house: that is `giorno`.
S.disegno = (() => {
  let s = rect(10, 21, 62, 69, 2, W);
  // stick figure with arms up
  s += circle(28, 38, 7, W) + circle(25.5, 37, 1.3, DOT) + circle(30.5, 37, 1.3, DOT) + path(['M', [25.5, 40.5], 'Q', [28, 42.5], [30.5, 40.5]]);
  s += line(28, 45, 28, 62) + polyline([[18, 44], [28, 52], [38, 44]]) + polyline([[21, 76], [28, 62], [35, 76]]);
  // flower
  s += line(56, 50, 56, 76) + path(['M', [56, 66], 'Q', [64, 58], [68, 64], 'Q', [62, 70], [56, 66], 'Z'], W);
  for (let i = 0; i < 5; i++) { const t = (-90 + 72 * i) * DEG; s += circle(56 + Math.cos(t) * 7, 42 + Math.sin(t) * 7, 4.6, W); }
  s += circle(56, 42, 4, DOT);
  // grass line being drawn
  s += path(['M', [16, 80], 'Q', [40, 76], [66, 80]]);
  const m = axis(68, 82, -60), M = (segs, a = W) => path(mapS(m, segs), a);
  s += M(['M', [9, -7], 'L', [34, -7], 'L', [34, 7], 'L', [9, 7], 'Z']) + M(['M', [0, -2], 'L', [9, -7], 'L', [9, 7], 'L', [0, 2], 'Z'], K) + M(['M', [16, -7], 'L', [16, 7]], '');
  return s;
})();

S.albero = tree(50, GROUND, 82, 70) + line(8, GROUND, 92, GROUND);

S.fiore = (() => {
  let s = line(50, 46, 50, GROUND);
  s += path(['M', [50, 76], 'Q', [62, 58], [76, 64], 'Q', [66, 80], [50, 76], 'Z'], W) + path(['M', [50, 70], 'Q', [38, 52], [24, 58], 'Q', [34, 74], [50, 70], 'Z'], W);
  for (let i = 0; i < 6; i++) { const t = (-90 + 60 * i) * DEG; s += circle(50 + Math.cos(t) * 13, 34 + Math.sin(t) * 13, 10, W); }
  s += circle(50, 34, 9, W) + circle(50, 34, 4, DOT);
  return s;
})();

S.bicicletta = (() => {
  let s = circle(24, 68, 17, W) + circle(76, 68, 17, W) + circle(24, 68, 2.5, DOT) + circle(76, 68, 2.5, DOT);
  s += polyline([[24, 68], [46, 68], [37, 44]]) + polyline([[24, 68], [37, 44], [66, 44], [46, 68]]) + line(66, 44, 76, 68);
  s += line(66, 44, 63, 34) + line(58, 33, 70, 34);
  s += line(37, 44, 35, 38) + path(['M', [27, 36], 'L', [42, 36], 'Q', [42, 40], [36, 40], 'L', [30, 40], 'Q', [27, 40], [27, 36], 'Z'], K);
  s += circle(46, 68, 4.5, W) + line(46, 68, 50, 76) + line(47, 76, 54, 76);
  return s;
})();

// photo: two prints, the front one with a portrait
S.foto = (() => {
  const m = axis(50, 50, -10);
  let s = path(mapS(m, ['M', [-30, -32], 'L', [32, -32], 'L', [32, 30], 'L', [-30, 30], 'Z']), W);
  s += rect(18, 22, 64, 66, 3, W) + rect(25, 29, 50, 42, 1, W);
  s += circle(50, 45, 8, W) + path(['M', [35, 71], 'Q', [36, 56], [50, 56], 'Q', [64, 56], [65, 71]], W);
  return s;
})();

// ─────────────────────────── entries ───────────────────────────

// buio — a dark room: a window frame filled black, nothing lit (no lamp: that is
// accendere / spegnere, no moon: that is notte). Only a child's head outline with
// white dot eyes peeks out, smiling, so the dark is not scary.
S.buio = (() => {
  const wS = 'stroke="#fff"', WD = 'fill="#fff" stroke="none"', x = 50, y = 58, r = 21;
  return rect(10, 14, 80, 76, 10, K) +
    circle(x, y, r, wS) + path(['M', [x - r * 0.86, y - r * 0.5], 'Q', [x, y - r * 1.25], [x + r * 0.86, y - r * 0.5]], wS) +
    circle(x - 7.5, y + 1, 3.2, WD) + circle(x + 7.5, y + 1, 3.2, WD) +
    path(['M', [x - 7, y + 9], 'Q', [x, y + 14], [x + 7, y + 9]], wS);
})();

const N = (id, lemma, gender, extra = {}) => ({ id, lemma, pos: 'noun', category: 'things', gender, svg: S[id], ...extra });

export default [
  // toys & play
  N('gioco', 'gioco', 'm', { plural: 'giochi', synonyms: ['giocattolo'], tags: ['giocare', 'giochi'] }),
  N('palla', 'palla', 'f', { synonyms: ['pallina'], tags: ['giocare'] }),
  N('pallone', 'pallone', 'm', { tags: ['calcio', 'giocare'] }),
  N('pupazzo', 'pupazzo', 'm', { synonyms: ['coniglietto'], tags: ['giocattolo', 'peluche'] }),
  // invariable loanword (i peluche): its own entry with the pupazzo drawing
  { id: 'peluche', lemma: 'peluche', pos: 'noun', category: 'things', gender: 'm', invariable: true, svg: S.pupazzo, tags: ['pupazzo', 'giocattolo', 'orsetto'] },
  N('orsetto', 'orsetto', 'm', { synonyms: ['orsacchiotto', 'orso'], tags: ['peluche', 'giocattolo'] }),
  N('bambola', 'bambola', 'f', { synonyms: ['bambolina'], tags: ['giocattolo'] }),
  N('macchinina', 'macchinina', 'f', { synonyms: ['macchinetta'], tags: ['giocattolo', 'auto'] }),
  N('mattoncino', 'mattoncino', 'm', { tags: ['costruzioni', 'giocattolo'] }),
  N('puzzle', 'puzzle', 'm', { invariable: true, tags: ['gioco'] }),
  N('videogioco', 'videogioco', 'm', { plural: 'videogiochi', tags: ['console', 'giocare', 'gioco'] }),
  N('palloncino', 'palloncino', 'm', { tags: ['festa'] }),
  N('regalo', 'regalo', 'm', { synonyms: ['pacco'], tags: ['festa', 'compleanno', 'sorpresa'] }),
  // school & media
  N('libro', 'libro', 'm', { synonyms: ['libretto'], tags: ['leggere', 'storia', 'fiaba'] }),
  N('quaderno', 'quaderno', 'm', { tags: ['scuola', 'scrivere'] }),
  N('matita', 'matita', 'f', { tags: ['scrivere', 'disegnare'] }),
  N('pennarello', 'pennarello', 'm', { tags: ['disegnare', 'colorare'] }),
  N('colore', 'colore', 'm', { synonyms: ['pastello'], tags: ['colori', 'colorare', 'disegnare'] }),
  // 'le forbici' / 'le cuffie' name ONE object: recognise the plural, but never draw two copies
  N('forbice', 'forbice', 'f', { plural: 'forbici', countable: false, tags: ['forbici', 'tagliare'] }),
  N('disegno', 'disegno', 'm', { tags: ['disegnare', 'foglio'] }),
  N('tablet', 'tablet', 'm', { invariable: true, tags: ['giocare'] }),
  N('telefono', 'telefono', 'm', { synonyms: ['cellulare', 'telefonino'], tags: ['chiamare', 'telefonare'] }),
  N('televisione', 'televisione', 'f', { synonyms: ['tv'], tags: ['guardare'] }),
  N('cartone_animato', 'cartone animato', 'm', { plural: 'cartoni animati', synonyms: ['cartone'], tags: ['cartoni', 'tv', 'guardare'] }),
  N('musica', 'musica', 'f', { countable: false, tags: ['ascoltare', 'canzone', 'cantare'] }),
  N('cuffia', 'cuffia', 'f', { plural: 'cuffie', countable: false, tags: ['cuffie', 'ascoltare', 'musica'] }),
  N('foto', 'foto', 'f', { invariable: true, synonyms: ['fotografia'], tags: ['immagine'] }),
  // bed & clothes
  N('coperta', 'coperta', 'f', { synonyms: ['copertina'], tags: ['letto', 'freddo'] }),
  N('cuscino', 'cuscino', 'm', { tags: ['letto', 'dormire'] }),
  N('pigiama', 'pigiama', 'm', { plural: 'pigiami', tags: ['dormire', 'vestiti'] }),
  N('vestito', 'vestito', 'm', { synonyms: ['vestitino', 'abito'], tags: ['vestiti', 'vestirsi'] }),
  N('maglietta', 'maglietta', 'f', { synonyms: ['maglia'], tags: ['vestiti'] }),
  N('scarpa', 'scarpa', 'f', { synonyms: ['scarpetta'], tags: ['scarpe', 'vestiti'] }),
  N('ciabatta', 'ciabatta', 'f', { synonyms: ['pantofola'], tags: ['ciabatte', 'vestiti'] }),
  N('calza', 'calza', 'f', { tags: ['calze', 'vestiti'] }),
  N('pannolino', 'pannolino', 'm', { tags: ['cambiare', 'pipì', 'cacca'] }),
  N('occhiali', 'occhiali', 'm', { plural: 'occhiali', invariable: true, countable: false, tags: ['vedere'] }),
  N('zaino', 'zaino', 'm', { synonyms: ['zainetto'], tags: ['scuola', 'borsa'] }),
  // hygiene
  N('spazzolino', 'spazzolino', 'm', { tags: ['denti', 'lavare'] }),
  N('dentifricio', 'dentifricio', 'm', { plural: 'dentifrici', tags: ['denti', 'lavare'] }),
  N('sapone', 'sapone', 'm', { tags: ['lavare', 'mani'] }),
  N('asciugamano', 'asciugamano', 'm', { plural: 'asciugamani', tags: ['lavare', 'asciugare', 'bagno'] }),
  // places & home
  N('casa', 'casa', 'f', { synonyms: ['casetta'], tags: ['tornare'] }),
  N('scuola', 'scuola', 'f', { tags: ['maestra', 'classe'] }),
  N('bagno', 'bagno', 'm', { synonyms: ['gabinetto'], tags: ['wc', 'toilette', 'pipì', 'cacca', 'water'] }),
  N('giardino', 'giardino', 'm', { tags: ['fuori', 'fiori'] }),
  N('parco', 'parco', 'm', { plural: 'parchi', tags: ['parco giochi', 'scivolo', 'fuori'] }),
  N('finestra', 'finestra', 'f', { tags: ['aprire', 'chiudere', 'fuori'] }),
  N('porta', 'porta', 'f', { tags: ['aprire', 'chiudere', 'entrare', 'uscire'] }),
  N('macchina', 'macchina', 'f', { synonyms: ['automobile'], tags: ['auto', 'viaggiare'] }),
  N('bicicletta', 'bicicletta', 'f', { tags: ['bici', 'pedalare'] }),
  N('mare', 'mare', 'm', { tags: ['spiaggia', 'barca', 'nuotare', 'estate'] }),
  N('luce', 'luce', 'f', { synonyms: ['lampadina'], tags: ['accendere', 'spegnere', 'buio'] }),
  N('orologio', 'orologio', 'm', { plural: 'orologi', tags: ['ora', 'ore', 'tempo'] }),
  // nature & animals
  N('cane', 'cane', 'm', { synonyms: ['cagnolino', 'cucciolo'], tags: ['animale'] }),
  N('gatto', 'gatto', 'm', { synonyms: ['gattino', 'micio'], tags: ['animale'] }),
  N('uccellino', 'uccellino', 'm', { synonyms: ['uccello'], tags: ['animale', 'volare'] }),
  N('albero', 'albero', 'm', { tags: ['parco', 'giardino', 'natura'] }),
  N('fiore', 'fiore', 'm', { tags: ['giardino', 'natura', 'regalo'] }),
  // sky, weather & time
  N('sole', 'sole', 'm', { countable: false, tags: ['caldo', 'estate', 'tempo'] }),
  N('pioggia', 'pioggia', 'f', { countable: false, tags: ['piove', 'piovere', 'tempo', 'nuvola'] }),
  N('luna', 'luna', 'f', { countable: false, tags: ['notte', 'cielo'] }),
  N('giorno', 'giorno', 'm', { tags: ['mattina', 'oggi'] }),
  N('notte', 'notte', 'f', { synonyms: ['nottata'], tags: ['dormire', 'buio', 'sera'] }),
  N('buio', 'buio', 'm', { countable: false, tags: ['scuro', 'notte', 'paura del buio', 'luce spenta'] }),
  // adverb of time: the 'notte' panel plus the 'oggi' pointer
  { id: 'stanotte', lemma: 'stanotte', pos: 'adv', category: 'things', svg: S.stanotte, tags: ['notte', 'questa notte', 'ieri notte'] },
];
