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

// rag doll: sitting plush-toy posture (splayed stuffed legs & stubby arms),
// yarn pigtails with hair ties and scalloped dress — clearly a toy, not a standing child
S.bambola = (() => {
  let s = '';
  // yarn pigtails behind head
  s += ellipse(26, 35, 7, 11, K) + ellipse(74, 35, 7, 11, K);
  // stubby stuffed plush arms angled gently out
  s += path(['M', [38, 49], 'C', [28, 49], [18, 54], [19, 61], 'C', [20, 66], [28, 65], [37, 60], 'Z'], W);
  s += path(['M', [62, 49], 'C', [72, 49], [82, 54], [81, 61], 'C', [80, 66], [72, 65], [63, 60], 'Z'], W);
  // splayed sitting stuffed legs & rounded shoes (toy posture, like orsetto/pupazzo)
  s += path(['M', [38, 68], 'C', [27, 72], [22, 81], [27, 87], 'C', [32, 92], [41, 88], [45, 76], 'Z'], W);
  s += path(['M', [62, 68], 'C', [73, 72], [78, 81], [73, 87], 'C', [68, 92], [59, 88], [55, 76], 'Z'], W);
  s += path(['M', [25, 81], 'Q', [30, 80], [34, 86]]) + path(['M', [75, 81], 'Q', [70, 80], [66, 86]]);
  // bell-shaped doll dress with scalloped hem and heart
  s += path(['M', [41, 45], 'L', [59, 45], 'L', [71, 74], 'Q', [64, 80], [57, 74], 'Q', [50, 80], [43, 74], 'Q', [36, 80], [29, 74], 'Z'], W);
  s += heart(50, 61, 13, { filled: true });
  // round doll head with curved bangs and friendly face
  s += circle(50, 30, 15, W);
  s += path(['M', [35.5, 28], 'Q', [38, 15], [50, 15], 'Q', [62, 15], [64.5, 28], 'Q', [56, 21], [50, 24], 'Q', [44, 21], [35.5, 28], 'Z'], K);
  // crisp white pigtail ties sitting right where the pigtails meet the head
  s += circle(33, 27, 3.2, W) + circle(67, 27, 3.2, W);
  s += circle(44.5, 31, 2.3, DOT) + circle(55.5, 31, 2.3, DOT) + path(['M', [45, 37], 'Q', [50, 41], [55, 37]]);
  return s;
})();

// toy car: compact chubby silhouette with oversized chunky wheels, a star on the
// door and a clean hollow-ring wind-up key at the rear (distinct from macchina)
S.macchinina = (() => {
  // clean metal wind-up key angled up-left from the rear trunk (safely inside x>=9, y>=22)
  const km = axis(30, 52, -132), K2 = (segs, a = W) => path(mapS(km, segs), a);
  let s = K2(['M', [0, -2.5], 'L', [13, -2.5], 'L', [13, 2.5], 'L', [0, 2.5], 'Z']);
  const [r1x, r1y] = km([19, -7.8]), [r2x, r2y] = km([19, 7.8]);
  // hollow white loops (no inner black dots so they never look like eyeballs)
  s += circle(r1x, r1y, 6.8, W) + circle(r2x, r2y, 6.8, W);
  // short chubby rounded toy body
  s += path(['M', [24, 76], 'L', [24, 62], 'Q', [24, 52], [35, 50], 'Q', [39, 32], [57, 32], 'Q', [73, 32], [77, 50],
    'L', [84, 52], 'Q', [92, 54], [92, 64], 'L', [92, 76], 'Z'], W);
  // single cute domed toy window
  s += path(['M', [41, 51], 'Q', [44, 38], [57, 38], 'Q', [69, 38], [71, 51], 'Z'], W);
  // star badge on the side
  s += star(58, 63, 7, { filled: true });
  // oversized chunky toy wheels
  s += circle(39, 77, 12, W) + circle(77, 77, 12, W) + circle(39, 77, 4.5, DOT) + circle(77, 77, 4.5, DOT);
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

// box of 4 bold crayons with a rainbow
S.colore = (() => {
  let s = '';
  const xs = [24, 38, 52, 66], tops = [24, 16, 22, 18], w = 11;
  xs.forEach((x, i) => {
    const t = tops[i];
    s += path(['M', [x, 52], 'L', [x, t + 11], 'L', [x + w / 2, t], 'L', [x + w, t + 11], 'L', [x + w, 52]], W);
    s += path(['M', [x + 2.8, t + 5.5], 'L', [x + w / 2, t], 'L', [x + w - 2.8, t + 5.5], 'Z'], i % 2 ? K : W);
    s += line(x, t + 18, x + w, t + 18);
  });
  s += rect(17, 48, 66, 42, 5, W);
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

// cozy folded quilted blanket in 3/4 view: one continuous soft U-fold on the left
// connecting the draped top face to the plush lower layer, gentle wavy quilt seam
// and cozy heart — unmistakably soft folded bedding, no comb-like bottom fringe
S.coperta = (() => {
  let s = '';
  // continuous outer silhouette: soft top plane curving smoothly around the plump left fold
  // down into the lower folded layer, with two softly rounded open cloth edges on the right
  s += path(['M', [25, 22], 'Q', [56, 17], [85, 23], 'Q', [91, 25], [89, 37], 'L', [85, 52],
    'Q', [89, 55], [89, 66], 'Q', [89, 80], [77, 81], 'Q', [49, 78], [21, 82],
    'Q', [10, 82], [10, 68], 'Q', [10, 56], [13, 44], 'L', [17, 30], 'Q', [19, 23], [25, 22], 'Z'], W);
  // soft inner fold-over line defining the top draped layer (curves gently into the left U-fold)
  s += path(['M', [85, 52], 'Q', [83, 57], [75, 58], 'Q', [48, 55], [22, 59], 'Q', [14, 60], [13, 66]]);
  // inner gap between the folded cloth layers visible from the open right edge
  s += path(['M', [25, 70], 'Q', [54, 68], [86, 70]]);
  // gentle quilt trim stitch on the top surface + cozy heart
  s += path(['M', [23, 49], 'Q', [52, 46], [79, 49]]);
  s += heart(53, 35, 16, { filled: true });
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

// cozy open-back house slipper (ciabatta / pantofola): flat sole with completely
// open heel on the left, clean dark slide-in opening, bold 3-puff fleece collar and fluffy pompom
S.ciabatta = (() => {
  let s = '';
  // flat slipper sole (clean low profile, open heel on the left)
  s += rect(10, 71, 80, 12, 6, W);
  // rounded front toe-hood covering only the front half
  s += path(['M', [40, 71], 'L', [43, 47], 'Q', [53, 42], [70, 47], 'Q', [89, 52], [89, 71], 'Z'], W);
  // crisp dark curved opening where the foot slides in
  s += path(['M', [35, 71], 'Q', [35, 52], [45, 50], 'Q', [51, 52], [49, 71], 'Z'], K);
  // bold clean 3-puff fluffy collar cuff (reads crisply at 56px without wiggly scallops)
  s += path(['M', [44, 71], 'Q', [42, 63], [46, 57], 'Q', [40, 48], [47, 42], 'Q', [56, 40], [57, 50],
    'Q', [61, 59], [56, 65], 'Q', [59, 71], [52, 71], 'Z'], W);
  // fluffy yarn pompom nestled on top of the toe
  s += bumpy(70, 36, 8.5, 8.5, 7, 1.25);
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

// nappy (diaper): plump padded silhouette with big unmistakable velcro tabs
// wrapping snugly from the sides ONTO the front waistband (never reads as underwear)
S.pannolino = (() => {
  let s = '';
  // plump padded body (wider rounded bottom than briefs)
  s += path(['M', [15, 26], 'Q', [50, 22], [85, 26], 'L', [86, 46], 'Q', [85, 56], [74, 62],
    'Q', [68, 67], [67, 78], 'Q', [66, 88], [50, 88], 'Q', [34, 88], [33, 78],
    'Q', [32, 67], [26, 62], 'Q', [15, 56], [14, 46], 'Z'], W);
  // front fastening waistband strip
  s += path(['M', [15, 44], 'Q', [50, 41], [85, 44]]);
  // soft leg-elastic gather curves
  s += path(['M', [23, 55], 'Q', [36, 63], [39, 77]]) + path(['M', [77, 55], 'Q', [64, 63], [61, 77]]);
  // BIG rounded velcro fastener tabs hugging the hip edges and wrapping onto the front waistband
  s += rect(11, 30, 25, 13, 6.5, W) + rect(64, 30, 25, 13, 6.5, W);
  // velcro grip dots on each tab tip
  s += circle(30, 36.5, 2, DOT) + circle(70, 36.5, 2, DOT);
  // tiny cheerful star on the padded front
  s += star(50, 64, 8);
  return s;
})();

// --- hygiene ----------------------------------------------------------------

// toothbrush tilted top-left → bottom-right so it crosses the red negation bar cleanly,
// with a ribbon of paste on the bristles
S.spazzolino = (() => {
  const m = axis(89, 78, -156), M = (segs, a = W) => path(mapS(m, segs), a);
  let s = M(['M', [0, -5], 'Q', [0, -7.5], [3, -7.5], 'L', [40, -6.5], 'Q', [48, -4], [54, -3], 'L', [58, -3], 'L', [58, 3], 'L', [54, 3], 'Q', [48, 4], [40, 6.5], 'L', [3, 7.5], 'Q', [0, 7.5], [0, 5], 'Z']);
  s += M(['M', [12, 1.5], 'L', [34, 1.5]], ''); // grip line
  s += M(['M', [58, -4], 'L', [82, -4], 'Q', [86, -4], [86, 0], 'Q', [86, 4], [82, 4], 'L', [58, 4], 'Z']);
  // bristles pointing UP (local +v when rotated -156° is DOWN, so use -v? Wait: at -156°, cos≈-0.91, sin≈-0.41;
  // local (0, +1) maps to (-sin, cos) = (+0.41, -0.91) which points UP-RIGHT!)
  s += M(['M', [60, 4], 'L', [60, 18], 'L', [84, 18], 'L', [84, 4], 'Z']);
  s += M(['M', [66, 4], 'L', [66, 18], 'M', [72, 4], 'L', [72, 18], 'M', [78, 4], 'L', [78, 18]], '');
  // paste: wavy white ribbon lying on top of the bristles
  s += M(['M', [59, 18], 'Q', [59, 26], [64, 25], 'Q', [68, 30], [72, 25], 'Q', [76, 30], [80, 25], 'Q', [86, 26], [85, 18], 'Z']);
  return s;
})();

// toothpaste tube with a clean tapered squeezed paste wave flowing forward
// (not hooking back, not bulbous) and a bold tooth icon on the label
S.dentifricio = (() => {
  let s = '';
  // squeezed paste wave tapering gracefully to a soft curled tip on the right
  s += path(['M', [67, 53], 'C', [73, 51], [77, 45], [84, 46], 'C', [89, 47], [92, 51], [94, 49],
    'C', [93, 56], [88, 61], [82, 60], 'C', [77, 59], [73, 63], [67, 63], 'Z'], W);
  // nozzle
  s += rect(63, 52, 6, 14, 2, W);
  // tube body
  s += path(['M', [16, 40], 'L', [57, 48], 'L', [64, 52], 'L', [64, 66], 'L', [57, 70], 'L', [16, 78], 'Z'], W);
  // crimped tail on the left
  s += rect(8, 38, 10, 42, 2, W) + line(13, 38, 13, 80);
  // bold tooth on the tube label (distinguishes from hospital/crema)
  s += path(['M', [29, 51], 'Q', [35, 48], [39, 51], 'Q', [43, 48], [49, 51], 'Q', [52, 55], [49, 62],
    'L', [47, 70], 'Q', [45, 72], [43, 66], 'Q', [39, 62], [35, 66], 'Q', [33, 72], [31, 70],
    'L', [29, 62], 'Q', [26, 55], [29, 51], 'Z'], W);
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

// bathroom (the ROOM: clean uncluttered washbasin + mirror on the left, toilet on
// the right; no noisy tile grid so it reads boldly at 56px and stays distinct from body/pipì)
S.bagno = (() => {
  let s = line(6, GROUND, 94, GROUND);
  // mirror above the washbasin (kept clear of top-left corner) with diagonal shine strokes
  s += rect(16, 16, 26, 21, 5, W) + line(23, 29, 29, 23) + line(29, 31, 35, 25);
  // washbasin on a pedestal + curved tap
  s += path(['M', [29, 53], 'L', [29, 44], 'Q', [29, 40], [34, 40], 'L', [37, 40]]);
  s += path(['M', [23, 68], 'L', [25, GROUND], 'L', [33, GROUND], 'L', [35, 68], 'Z'], W);
  s += path(['M', [11, 53], 'L', [47, 53], 'Q', [46, 69], [29, 69], 'Q', [12, 69], [11, 53], 'Z'], W);
  // clean toilet (flush button seated on tank + seat + bowl) on the right
  s += rect(79, 29, 6, 6, 1.5, W);
  s += rect(74, 34, 16, 31, 3, W);
  s += path(['M', [55, 69], 'L', [86, 69], 'Q', [85, 80], [76, 83], 'L', [75, GROUND], 'L', [61, GROUND], 'L', [62, 82], 'Q', [55, 78], [55, 69], 'Z'], W);
  s += rect(53, 63, 35, 6, 3, W);
  return s;
})();

// garden: airy low fence (4 wide pickets) with two bold simple tulips behind it —
// clean at 56px, distinct from `fiore` and `parco`
S.giardino = (() => {
  const tulip = (x, y, s0) =>
    path(['M', [x, y + 8 * s0], 'C', [x - 12 * s0, y + 7 * s0], [x - 13 * s0, y - 5 * s0], [x - 9 * s0, y - 13 * s0],
      'L', [x - 3 * s0, y - 6 * s0], 'L', [x, y - 15 * s0], 'L', [x + 3 * s0, y - 6 * s0], 'L', [x + 9 * s0, y - 13 * s0],
      'C', [x + 13 * s0, y - 5 * s0], [x + 12 * s0, y + 7 * s0], [x, y + 8 * s0], 'Z'], W);
  let s = '';
  // stems & simple leaves behind the fence
  s += line(31, 40, 31, 70) + line(69, 36, 69, 70);
  s += path(['M', [31, 59], 'Q', [42, 49], [46, 55], 'Q', [41, 62], [31, 59], 'Z'], W);
  s += path(['M', [69, 56], 'Q', [58, 46], [54, 52], 'Q', [59, 59], [69, 56], 'Z'], W);
  s += tulip(31, 33, 1.05) + tulip(69, 29, 1.08);
  // single clean rail + 4 bold, well-spaced pickets
  s += line(12, 78, 88, 78);
  for (let i = 0; i < 4; i++) {
    const x = 10 + i * 22;
    s += path(['M', [x, GROUND], 'L', [x, 70], 'L', [x + 7, 63], 'L', [x + 14, 70], 'L', [x + 14, GROUND], 'Z'], W);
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
// stanotte (adverb, "tonight"): 3-slot calendar strip (matching social/oggi's calendar
// grammar with rounded pill binding rings) whose wide center slot is a black night sky
// (moon + star), with a bold upward arrow pointing clearly at THIS night
S.stanotte = (() => {
  const ws = (svg) => svg.replace('fill="#fff"', 'fill="#fff" stroke="#fff"');
  let s = '';
  // outer calendar body with 2 clean pill binding rings (matches social/ieri, oggi, domani)
  s += rect(8, 21, 84, 47, 7, W);
  // wide central black night slot ("questa notte") flanked by two white day slots
  s += rect(28, 21, 44, 47, 0, K);
  // binding rings centered cleanly over the outer margins (well clear of the black seam)
  s += rect(17, 13, 6, 13, 3, W) + rect(77, 13, 6, 13, 3, W);
  s += crescent(46, 46, 12.5, 53, 41, 10.5, 'fill="#fff" stroke="#fff"');
  s += ws(star(62, 35, 4.8));
  // bold upward arrow cleanly separated below the center slot
  s += line(50, 92, 50, 76) + path(['M', [42, 83], 'L', [50, 75], 'L', [58, 83]]);
  return s;
})();

// clean bold crescent moon (no star colliding with the tip, parallels `sole`)
S.luna = crescent(46, 51, 35, 64, 39, 30);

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

// a child's finished drawing on a dog-eared sheet of paper (stick figure + simple
// tulip on grass; no pencil so distinct from actions/disegnare, no sun+house = giorno)
S.disegno = (() => {
  let s = '';
  // upright paper sheet with a folded top-right dog-ear corner (clearly paper, not clipboard/frame)
  s += path(['M', [16, 14], 'L', [68, 14], 'L', [84, 30], 'L', [84, 88], 'L', [16, 88], 'Z'], W);
  s += path(['M', [68, 14], 'L', [68, 30], 'L', [84, 30]], W);
  // bold child's stick figure on the left (waving/happy)
  s += circle(35, 36, 8.5, W) + circle(32.2, 34.5, 1.5, DOT) + circle(37.8, 34.5, 1.5, DOT) + path(['M', [31.8, 39.2], 'Q', [35, 42], [38.2, 39.2]]);
  s += line(35, 44.5, 35, 64) + polyline([[24, 48], [35, 54], [46, 48]]) + polyline([[27, 78], [35, 64], [43, 78]]);
  // bold simple tulip on the right
  s += line(65, 56, 65, 78);
  s += path(['M', [65, 57], 'C', [56, 56], [55, 47], [58, 41], 'L', [62, 46], 'L', [65, 39], 'L', [68, 46], 'L', [72, 41], 'C', [75, 47], [74, 56], [65, 57], 'Z'], W);
  // gentle grass line at the bottom
  s += path(['M', [22, 80], 'Q', [50, 76], [78, 80]]);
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

// buio — classic, friendly "eyes in the dark": solid pitch-black frame with only
// two big curious, friendly white eyes peering out (no moon: that is notte;
// no lamp: that is spegnere; no head outline so it never reads as a smiley icon)
S.buio = (() => {
  const WF = 'fill="#fff" stroke="none"', wS = 'stroke="#fff"';
  return rect(10, 14, 80, 76, 12, K) +
    // friendly raised curved brows
    path(['M', [27, 36], 'Q', [35, 30], [43, 35]], wS) +
    path(['M', [57, 35], 'Q', [65, 30], [73, 36]], wS) +
    // two bright white eyes with pupils looking gently to the right
    ellipse(36, 54, 9.5, 11.5, WF) + circle(39.5, 54, 4.5, DOT) +
    ellipse(64, 54, 9.5, 11.5, WF) + circle(67.5, 54, 4.5, DOT);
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
  N('macchina', 'macchina', 'f', { synonyms: ['automobile', 'auto'], tags: ['viaggiare'] }),
  N('bicicletta', 'bicicletta', 'f', { synonyms: ['bici'], tags: ['pedalare'] }),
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
