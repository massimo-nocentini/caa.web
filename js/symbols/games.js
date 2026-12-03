// Category "games" (Giochi): playground and outdoor play, toys, board and table
// games, movement and group games, music toys, sport/teamwork and celebrations.
// Original black & white line art on viewBox 0 0 100 100, built with ./kit.js.
import {
  GROUND, STROKE, r1, path, circle, ellipse, line, polyline, rect,
  person, personPoints, head, hand, arrow, curvedArrow, motionLines, soundWaves,
  speechBubble, star, drop, sparkle, group,
} from './kit.js';

// ─────────────────────────── local helpers ───────────────────────────

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const DEG = Math.PI / 180;

/** Closed polygon through points. */
const poly = (pts, attrs = W) => path(['M', ...pts.flatMap((p, i) => (i ? ['L', p] : [p])), 'Z'], attrs);

/** Rotate markup around (cx, cy) — rotation is the only transform allowed. */
const rot = (svg, a, cx, cy) => `<g transform="rotate(${r1(a)} ${r1(cx)} ${r1(cy)})">${svg}</g>`;

/** Wrap interior details with thinner stroke. */
const thin = (svg, w = 2.4) => `<g stroke-width="${r1(w)}">${svg}</g>`;

/** Local (u, v) axis mapper anchored at (ox, oy), rotated by deg degrees. */
function axis(ox, oy, deg) {
  const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG);
  return ([u, v]) => [ox + u * c - v * s, oy + u * s + v * c];
}
const mapS = (m, segs) => segs.map(s => (typeof s === 'string' ? s : m(s)));

/** Outlined limb "tube" matching kit.js (black pass + white pass). */
function tube(pts, w) {
  return polyline(pts, `stroke-width="${r1(w + 2 * STROKE)}"`) + polyline(pts, `stroke="#fff" stroke-width="${r1(w)}"`);
}

/** Round hand dot matching kit.js person() hands. */
const handDot = (x, y, s = 1, child = true) => tube([[x, y], [x + 0.05, y]], Math.max(2.2, (child ? 3.6 : 4) * s) * 1.45);

/** Single-digit stroke glyphs (0..9) centred at (x, y), height h. No <text>. */
function digit(n, x, y, h = 14) {
  const a = h / 2, w = h * 0.34;
  switch (n) {
    case 1:
      return polyline([[x - w * 0.6, y - a * 0.55], [x, y - a], [x, y + a]]) + line(x - w * 0.65, y + a, x + w * 0.65, y + a);
    case 2:
      return path(['M', [x - w, y - a * 0.55], 'C', [x - w, y - a * 1.12], [x + w, y - a * 1.12], [x + w, y - a * 0.45],
        'C', [x + w, y + a * 0.12], [x - w, y + a * 0.42], [x - w, y + a], 'L', [x + w, y + a]]);
    case 3:
      return path(['M', [x - w * 0.85, y - a * 0.7], 'C', [x - w * 0.3, y - a * 1.1], [x + w, y - a * 1.05], [x + w, y - a * 0.42],
        'C', [x + w, y - a * 0.05], [x + w * 0.25, y], [x - w * 0.2, y],
        'C', [x + w * 0.4, y], [x + w, y + a * 0.1], [x + w, y + a * 0.52],
        'C', [x + w, y + a * 1.08], [x - w * 0.45, y + a * 1.1], [x - w * 0.85, y + a * 0.7]]);
    case 5:
      return path(['M', [x + w, y - a], 'L', [x - w * 0.8, y - a], 'L', [x - w * 0.9, y - a * 0.1],
        'Q', [x, y - a * 0.35], [x + w * 0.9, y + a * 0.05],
        'C', [x + w * 1.1, y + a * 0.65], [x + w * 0.4, y + a * 1.08], [x - w * 0.85, y + a * 0.85]]);
    case 7:
      return polyline([[x - w, y - a], [x + w, y - a], [x - w * 0.2, y + a]]);
    case 8:
      return circle(x, y - a * 0.48, a * 0.46) + circle(x, y + a * 0.48, a * 0.52);
    default:
      return ellipse(x, y, w * 0.85, a, 'fill="none"');
  }
}

/** Football matching things.js `pallone` (pentagon panels), centred at (cx, cy), radius R. */
function football(cx, cy, R = 16) {
  const P = (r, a) => [cx + Math.cos(a * DEG) * r, cy + Math.sin(a * DEG) * r];
  let s = circle(cx, cy, R, W);
  const pent = [0, 1, 2, 3, 4].map(k => P(R * 0.34, -90 + 72 * k));
  s += poly(pent, K);
  const sw = R < 14 ? 'stroke-width="2.2"' : '';
  for (let k = 0; k < 5; k++) {
    const a = -90 + 72 * k;
    s += line(...P(R * 0.34, a), ...P(R * 0.72, a), sw);
    s += path(['M', P(R, a - 22), 'L', P(R * 0.82, a - 12), 'L', P(R * 0.72, a), 'L', P(R * 0.82, a + 12), 'L', P(R, a + 22), 'A', `${r1(R)} ${r1(R)} 0 0 0`, P(R, a - 22), 'Z'], K);
  }
  return s;
}

/** 3D cube die matching objects.js `dado`, centred at (cx, cy), half-height r. */
function miniDie(cx, cy, r = 13) {
  const dx = r * 0.92, dy = r * 0.48;
  let s = poly([[cx, cy - r], [cx + dx, cy - r + dy], [cx, cy - r + 2 * dy], [cx - dx, cy - r + dy]]);
  s += poly([[cx - dx, cy - r + dy], [cx, cy - r + 2 * dy], [cx, cy + r], [cx - dx, cy + r - dy]]);
  s += poly([[cx + dx, cy - r + dy], [cx, cy - r + 2 * dy], [cx, cy + r], [cx + dx, cy + r - dy]]);
  const pr = Math.max(1.3, r * 0.13);
  s += ellipse(cx, cy - r + dy, pr * 1.35, pr * 0.85, DOT);
  s += circle(cx - dx * 0.56, cy + dy * 0.15, pr, DOT) + circle(cx - dx * 0.32, cy + dy * 0.95, pr, DOT);
  s += circle(cx + dx * 0.3, cy + dy * 0.95, pr, DOT) + circle(cx + dx * 0.52, cy + dy * 0.5, pr, DOT) + circle(cx + dx * 0.72, cy + dy * 0.05, pr, DOT);
  return s;
}

/** Small spade (paletta) for sabbiera and secchiello, tip at local (0, +len/2). */
function spade(x, y, deg = 0, s = 1) {
  const m = axis(x, y, deg), M = (segs, a = W) => path(mapS(m, segs), a);
  const k = p => [p[0] * s, p[1] * s];
  const segs = list => list.map(v => (typeof v === 'string' ? v : k(v)));
  // D-handle + shaft + scoop blade
  let out = M(segs(['M', [-6, -24], 'L', [6, -24], 'Q', [9, -24], [8, -17], 'L', [5, -15], 'L', [-5, -15], 'L', [-8, -17], 'Q', [-9, -24], [-6, -24], 'Z']));
  out += M(segs(['M', [0, -15], 'L', [0, 3]]), '');
  out += M(segs(['M', [-8, 3], 'L', [8, 3], 'L', [7, 17], 'Q', [0, 25], [-7, 17], 'Z']));
  return out;
}

/** Two beamed eighth notes matching things.js `musica`, bottom-left note head at (x, y). */
function beamedNotes(x, y, h = 28, dx = 20) {
  const rx = h * 0.18, ry = h * 0.125, sx = rx * 0.82;
  const h1 = rot(ellipse(x, y, rx, ry, K), -20, x, y);
  const h2 = rot(ellipse(x + dx, y - h * 0.14, rx, ry, K), -20, x + dx, y - h * 0.14);
  const s1 = line(x + sx, y - 1, x + sx, y - h * 0.86);
  const s2 = line(x + dx + sx, y - h * 0.14 - 1, x + dx + sx, y - h);
  const beam = poly([
    [x + sx - 0.8, y - h * 0.86],
    [x + dx + sx + 0.8, y - h],
    [x + dx + sx + 0.8, y - h + h * 0.22],
    [x + sx - 0.8, y - h * 0.86 + h * 0.22],
  ], K);
  return s1 + s2 + beam + h1 + h2;
}

/** Single eighth note (quaver) with head at (x, y), height h. */
function singleNote(x, y, h = 20) {
  const rx = h * 0.22, ry = h * 0.15, sx = rx * 0.82;
  return line(x + sx, y - 1, x + sx, y - h * 0.86) +
    path(['M', [x + sx, y - h * 0.86], 'Q', [x + sx + h * 0.28, y - h * 0.62], [x + sx + h * 0.34, y - h * 0.38]]) +
    rot(ellipse(x, y, rx, ry, K), -20, x, y);
}

/**
 * Perspective game board slab (shared family style for board games).
 * Returns { frame, pt(u, v) } where u, v in [0, 1] map onto the board surface.
 */
function makeBoard({ cx = 50, topY = 26, botY = 78, topW = 58, botW = 82, thick = 7 } = {}) {
  const tl = [cx - topW / 2, topY], tr = [cx + topW / 2, topY];
  const br = [cx + botW / 2, botY], bl = [cx - botW / 2, botY];
  const pt = (u, v) => {
    const lx = tl[0] + (bl[0] - tl[0]) * v;
    const rx = tr[0] + (br[0] - tr[0]) * v;
    return [lx + (rx - lx) * u, topY + (botY - topY) * v];
  };
  const slab = poly([bl, br, [br[0], br[1] + thick], [bl[0], bl[1] + thick]], W);
  const top = poly([tl, tr, br, bl], W);
  return { frame: slab + top, pt, tl, tr, br, bl };
}

/**
 * Clean compact fist ("sasso") styled after kit.js hand(), centred at (x, y),
 * height ≈ size. Rounded knuckles + tucked thumb, readable even at small sizes.
 */
function fistHand(x, y, size = 34) {
  const s = size / 60;
  const P = ([lx, ly]) => [x + lx * s, y + ly * s];
  const M = (list, a = W) => path(list.map(v => (typeof v === 'string' ? v : P(v))), a);
  const body = M([
    'M', [-22, -6], 'Q', [-22, -20], [-11, -20], 'Q', [-5, -20], [-4, -17],
    'Q', [-2, -22], [5, -22], 'Q', [12, -22], [13, -17],
    'Q', [22, -18], [22, -6], 'L', [22, 8], 'Q', [22, 22], [8, 22],
    'L', [-8, 22], 'Q', [-22, 22], [-22, 8], 'Z',
  ]);
  // knuckle creases (thinner so fist stays airy at 56px) & thumb wrapped cleanly across the front
  const creases = thin(M(['M', [-9, -18], 'L', [-9, -3], 'M', [3, -20], 'L', [3, -3], 'M', [14, -16], 'L', [14, -4]], ''), 2.2);
  const thumb = M(['M', [-22, 4], 'Q', [-10, -4], [6, -1], 'Q', [12, 1], [10, 8], 'Q', [8, 13], [-4, 12], 'L', [-20, 12]], W);
  return body + creases + thumb;
}

/**
 * Scissors hand ("forbice": two fingers in a wide V, curled ring/pinky/thumb)
 * styled after kit.js hand(), centred at (x, y), height ≈ size.
 */
function scissorsHand(x, y, size = 36, rotDeg = 0) {
  const m = axis(x, y, rotDeg), s = size / 60;
  const P = ([lx, ly]) => m([lx * s, ly * s]);
  const segs = list => list.map(v => (typeof v === 'string' ? v : P(v)));
  const M = (list, a = W) => path(segs(list), a);
  // wide V-shaped index & middle fingers extending upward, palm & curled fingers below
  const handShape = M([
    'M', [-14, 16], 'L', [-16, 2],
    // index finger tilted clearly left
    'L', [-26, -24], 'C', [-28, -32], [-17, -34], [-14, -26], 'L', [-3, -2],
    // middle finger tilted clearly right
    'L', [5, -26], 'C', [8, -34], [19, -32], [17, -23], 'L', [8, 4],
    // curled ring & pinky bumps on right
    'Q', [18, 4], [18, 11], 'Q', [18, 17], [11, 18],
    'Q', [16, 20], [14, 26], 'Q', [12, 30], [3, 30],
    'L', [-8, 30], 'Q', [-16, 29], [-14, 16], 'Z',
  ]);
  // thumb tucked across palm
  const thumb = M(['M', [-15, 9], 'Q', [-3, 5], [4, 12], 'Q', [5, 19], [-4, 19], 'L', [-14, 18]], W);
  return handShape + thumb;
}

/** Wrapped small gift box with bottom centre at (x, y), width w, height h. */
function miniGift(x, y, w = 20, h = 16) {
  const l = x - w / 2, t = y - h;
  const bow = path(['M', [x, t], 'Q', [x - w * 0.42, t - h * 0.55], [x - w * 0.14, t], 'Z',
    'M', [x, t], 'Q', [x + w * 0.42, t - h * 0.55], [x + w * 0.14, t], 'Z'], W);
  return bow + rect(l, t, w, h, 2, W) + line(x, t, x, y) + line(l, t + h * 0.48, l + w, t + h * 0.48);
}

// ─────────────────────────── symbols ───────────────────────────

const S = {};

// ─── Playground and outdoor play ───

// 1. altalena: A-frame swing set with a happy child swinging forward, gripping both ropes (no tree)
S.altalena = (() => {
  const posts = line(22, 20, 10, GROUND) + line(78, 20, 90, GROUND);
  const topBar = line(18, 20, 82, 20);
  const ropeBack = line(34, 20, 47, 70);
  const ropeFront = line(58, 20, 71, 70);
  const s = 0.68;
  const seat = rect(44, 68, 29, 5.5, 2.5, W);
  // legs kicked playfully forward with swinging momentum
  const legs = tube([[56, 67], [70, 66], [79, 75], [82, 73]], 4.4 * s);
  const backArm = tube([[50, 52], [44, 49], [42, 47]], 3.6 * s) + handDot(42, 47, s);
  const torso = rot(rect(47, 47, 15, 19, 5, W), 12, 55, 57);
  const hd = head({ x: 54, y: 36, r: 9.8, expr: 'very-happy', hair: 'short', look: 0.24 });
  const frontArm = tube([[57, 53], [63, 50], [66, 48]], 3.6 * s) + handDot(66, 48, s);
  const swish = motionLines(34, 62, { kind: 'swish', dir: 'left', n: 2, len: 12, gap: 8 });
  return line(6, GROUND, 94, GROUND) + posts + topBar + ropeBack + backArm + legs + seat + torso + hd + ropeFront + frontArm + swish;
})();

// 2. scivolo: side view slide with happy child sliding ON TOP of the chute, wide celebratory arms up (no tree)
S.scivolo = (() => {
  const ladder = line(14, GROUND, 20, 32) + line(26, GROUND, 32, 32) +
    [46, 58, 70, 82].map(y => {
      const t = (GROUND - y) / (GROUND - 32);
      const lx = 14 + 6 * t;
      return line(lx, y, lx + 12, y);
    }).join('');
  const chute = path([
    'M', [18, 32], 'L', [34, 32], 'Q', [42, 32], [48, 42],
    'L', [76, 78], 'Q', [82, 85], [92, 85], 'L', [92, 92],
    'Q', [77, 92], [69, 82], 'L', [40, 46], 'Q', [36, 40], [30, 40], 'L', [18, 40], 'Z',
  ], W);
  const slideKid = (() => {
    const s = 0.72;
    const legs = tube([[58, 52], [73, 68], [77, 65]], 4.4 * s);
    // both arms thrown wide up in joy, completely clear of the face
    const backArm = tube([[55, 41], [63, 31], [67, 22]], 3.6 * s) + handDot(67, 22, s);
    const frontArm = tube([[46, 43], [38, 34], [35, 24]], 3.6 * s) + handDot(35, 24, s);
    const torso = rot(rect(44, 38, 16, 18, 5, W), -38, 52, 47);
    const hd = head({ x: 48, y: 27, r: 10, expr: 'laughing', hair: 'short', look: 0.22 });
    return backArm + frontArm + legs + torso + hd;
  })();
  const speed = motionLines(28, 22, { dir: -150, n: 2, len: 9, gap: 6 });
  return line(6, GROUND, 94, GROUND) + ladder + chute + slideKid + speed;
})();

// 3. giostra: merry-go-round with cone roof, pennant, 2 horses on poles, round platform & curvedArrow
S.giostra = (() => {
  const pennant = line(50, 9, 50, 20) + poly([[50, 9], [64, 13], [50, 17]], K);
  const pole = rect(47.5, 34, 5, 40, 0, W);
  const sidePoles = line(28, 35, 28, 74) + line(72, 35, 72, 74);
  // round platform raised slightly so curvedArrow below has clean white breathing room
  const platform = path(['M', [12, 73], 'L', [12, 79], 'A', '38 6.5 0 0 0', [88, 79], 'L', [88, 73], 'Z'], W) +
    ellipse(50, 73, 38, 6.5, W);
  const horse = (hx, hy) => {
    const body = path([
      'M', [hx - 10, hy + 2], 'Q', [hx - 11, hy - 4], [hx - 2, hy - 4],
      'L', [hx + 4, hy - 4], 'L', [hx + 8, hy - 12], 'Q', [hx + 13, hy - 13], [hx + 15, hy - 8],
      'L', [hx + 12, hy - 5], 'L', [hx + 9, hy - 3], 'L', [hx + 10, hy + 3],
      'Q', [hx + 10, hy + 6], [hx + 5, hy + 6], 'L', [hx - 6, hy + 6], 'Q', [hx - 10, hy + 6], [hx - 10, hy + 2], 'Z',
    ], W);
    const legs = line(hx - 6, hy + 5, hx - 10, hy + 12) + line(hx + 6, hy + 5, hx + 10, hy + 11);
    const tail = path(['M', [hx - 10, hy - 1], 'Q', [hx - 14, hy + 1], [hx - 13, hy + 6]]);
    return tail + legs + body + circle(hx + 10, hy - 9, 1.3, DOT);
  };
  const roof = poly([[50, 18], [86, 34], [14, 34]], W) +
    line(50, 18, 34, 34) + line(50, 18, 66, 34) +
    path(['M', [14, 34], 'Q', [21, 41], [28, 34], 'Q', [35, 41], [42, 34], 'Q', [50, 41], [58, 34],
      'Q', [65, 41], [72, 34], 'Q', [79, 41], [86, 34]], W);
  const turn = curvedArrow(28, 88, 72, 88, { bend: -0.18, size: 6.5 });
  return pennant + platform + pole + sidePoles + horse(28, 56) + horse(71, 53) + roof + turn;
})();

// 4. sabbiera: low wooden sandbox in 3/4 view with mound of sand, spade & star mould
S.sabbiera = (() => {
  const backRim = poly([[24, 48], [76, 48], [90, 68], [10, 68]], W);
  const mound = path(['M', [16, 67], 'Q', [30, 43], [48, 42], 'Q', [68, 41], [84, 67], 'Z'], W);
  const dots = [[32, 57], [43, 51], [54, 55], [40, 62], [52, 63]]
    .map(([x, y]) => circle(x, y, 1.6, DOT)).join('');
  const sp = spade(37, 36, -24, 0.95);
  // star mould cleanly seated on right side of sand mound
  const mould = star(70, 56, 10, { n: 5, inner: 0.48 });
  const frontWall = rect(10, 68, 80, 22, 2, W) + line(10, 79, 90, 79);
  const posts = rect(8, 64, 8, 27, 2, W) + rect(84, 64, 8, 27, 2, W);
  return backRim + sp + mound + dots + mould + frontWall + posts;
})();

// 5. secchiello: tapered beach bucket with rim, arched handle, sand heaped inside & leaning spade with wide blade + T-grip
S.secchiello = (() => {
  // arched handle (centred, clear of top corners)
  const handle = path(['M', [24, 46], 'C', [24, 18], [72, 18], [72, 46]]);
  const sand = path(['M', [24, 45], 'Q', [36, 30], [49, 32], 'Q', [63, 30], [74, 45], 'Z'], W) +
    [[35, 39], [45, 37], [52, 41], [41, 43]].map(([x, y]) => circle(x, y, 1.5, DOT)).join('');
  // spade like sabbiera: wider rounded blade (~11x9) pushed into sand, angled shaft up-right to T-grip at ~(74,20)
  const sp = (() => {
    const m = axis(63, 31, 35), M = (segs, a = W) => path(mapS(m, segs), a);
    // white halo behind shaft so it crosses the bucket wire handle cleanly
    const halo = M(['M', [0, -14.5], 'L', [0, 0]], 'stroke="#fff" stroke-width="7.5"');
    const shaft = M(['M', [0, -14.5], 'L', [0, 1]], '');
    const tGrip = M(['M', [-6.5, -14.5], 'L', [6.5, -14.5]], 'stroke-width="4.5"');
    const blade = M(['M', [-6, -1], 'L', [6, -1], 'L', [5.4, 7], 'Q', [0, 12], [-5.4, 7], 'Z'], W);
    return halo + shaft + tGrip + blade;
  })();
  // curved sand lip overlapping just the bottom tip of the blade so it looks pushed into the sand
  const sandLip = path(['M', [52, 42], 'Q', [59, 38.5], [66, 42]], W);
  const body = poly([[24, 48], [76, 48], [67, 90], [33, 90]], W);
  const rim = rect(19, 41, 62, 8.5, 4, W);
  const stripe = line(28, 66, 72, 66) + line(30, 74, 70, 74);
  return handle + sand + sp + sandLip + body + stripe + rim;
})();

// 6. corda_per_saltare: child lifted off ground with jump legs, hands at hip height with handles, big rope arc OVER head
S.corda_per_saltare = (() => {
  const s = 0.72;
  // child with jump legs (feet at y≈80, clear gap above GROUND=92) and custom hip-height arms holding handles
  const o = { x: 50, y: 87, scale: s, child: true, legs: 'jump', arms: 'down', expr: 'laughing', hair: 'pigtails' };
  const p = personPoints(o);
  const hy = p.hip.y - 1; // hip height (~68)
  const lx = 31, rx = 69;
  // draw legs, hip-height arms, torso & head using kit proportions cleanly
  const legs =
    tube([[47, 68], [41, 74], [43.5, 79.5], [46, 79.5]], 4.8 * s) +
    tube([[53, 68], [59, 74], [56.5, 79.5], [59, 79.5]], 4.8 * s);
  const arms =
    tube([[43, 57], [36, 64], [lx, hy]], 3.6 * s) + handDot(lx, hy, s) +
    tube([[57, 57], [64, 64], [rx, hy]], 3.6 * s) + handDot(rx, hy, s);
  const torso = rect(41.5, 55, 17, 15.5, 5, W);
  const hd = head({ x: 50, y: 42.5, r: 10.5, expr: 'laughing', hair: 'pigtails' });
  // elongated handles extending outward at hip height
  const handles = line(lx - 8, hy, lx - 1, hy, 'stroke-width="5"') +
    line(rx + 1, hy, rx + 8, hy, 'stroke-width="5"');
  // dominant big jump-rope arc sweeping OVER the head (top at y≈19, centred)
  const rope = path(['M', [lx - 8, hy], 'C', [10, 3], [90, 3], [rx + 8, hy]]);
  // 2 short ground dashes neatly under the lifted feet
  const dashes = thin(line(38.5, 86.5, 45.5, 86.5) + line(54.5, 86.5, 61.5, 86.5), 2.5);
  return line(14, GROUND, 86, GROUND) + dashes + rope + arms + legs + torso + hd + handles;
})();

// ─── Toys ───

// 7. trottola: spinning top balanced on tip, 2 bands, knob on top, slightly tilted, 2 clean spin arcs outside
S.trottola = (() => {
  const top = (() => {
    const cx = 50;
    const knob = rect(cx - 4.5, 17, 9, 12, 4, W);
    const body = path([
      'M', [cx - 4.5, 29], 'C', [cx - 24, 29], [cx - 29, 45], [cx - 22, 57],
      'Q', [cx - 11, 73], [cx, 84],
      'Q', [cx + 11, 73], [cx + 22, 57],
      'C', [cx + 29, 45], [cx + 24, 29], [cx + 4.5, 29], 'Z',
    ], W);
    const band1 = path(['M', [cx - 24, 44], 'Q', [cx, 50], [cx + 24, 44], 'L', [cx + 22, 52], 'Q', [cx, 58], [cx - 22, 52], 'Z'], K);
    const band2 = path(['M', [cx - 17, 61], 'Q', [cx, 66], [cx + 17, 61]]);
    const tip = line(cx, 83, cx, 89);
    return tip + knob + body + band1 + band2;
  })();
  // curved spin arrows cleanly OUTSIDE the body with generous white space
  const spinL = curvedArrow(13, 38, 19, 68, { bend: -0.32, size: 6 });
  const spinR = curvedArrow(87, 62, 83, 30, { bend: -0.32, size: 6 });
  const contact = line(36, 91, 58, 91);
  return contact + rot(top, 11, 47, 88) + spinL + spinR;
})();

// 8. yo_yo: closed fist (knuckles down) centred at (50,26), string tied to middle finger down to yo-yo + up/down arrow
S.yo_yo = (() => {
  const str = line(50, 34, 50, 56);
  const h = hand({ x: 58, y: 24.5, size: 33, kind: 'fist', rot: 90 });
  // small string tie loop around the middle knuckle
  const tie = line(50, 31.5, 50, 36, 'stroke-width="4"');
  const disc = circle(50, 72, 17, W) + circle(50, 72, 9.5, W) + circle(50, 72, 3, DOT);
  const arr = arrow(77, 39, 77, 73, { head: 'both', size: 7.5 });
  return str + h + tie + disc + arr;
})();

// 9. girandola: 4 curled triangular-hook pinwheel vanes matching actions.js soffiare (alternating black/white), small pin, stick & 2 spin arcs
S.girandola = (() => {
  const cx = 50, cy = 40, R = 23.5;
  const stick = line(cx, cy + 4, cx, GROUND);
  const vanes = [0, 90, 180, 270].map((a, i) => {
    // triangular folded vane whose outer tip curls clockwise into a crisp hook (matching soffiare family)
    const vane = path([
      'M', [cx, cy],
      'L', [cx + R * 0.16, cy - R * 0.72],
      'Q', [cx + R * 0.56, cy - R * 1.05], [cx + R * 0.98, cy - R * 0.24],
      'Q', [cx + R * 0.62, cy + R * 0.08], [cx, cy], 'Z',
    ], i % 2 === 0 ? K : W);
    return rot(vane, a, cx, cy);
  }).join('');
  const pin = circle(cx, cy, 3.2, W);
  // 2 clockwise spin arcs placed cleanly outside the vane tips (x≈14 and x≈86, y≥24)
  const arc1 = curvedArrow(15, 54, 20, 26, { bend: 0.28, size: 5.5 });
  const arc2 = curvedArrow(80, 26, 85, 54, { bend: 0.28, size: 5.5 });
  return stick + vanes + pin + arc1 + arc2;
})();

// 10. costruzioni: playful asymmetric tower of PLAIN wooden blocks (no studs, never reads as a house!)
S.costruzioni = (() => {
  // base: two separated plain cubes + a small loose cube on the right
  const c1 = rect(12, 68, 22, 24, 2, W);
  const c2 = rect(46, 68, 22, 24, 2, W);
  const loose = rect(74, 74, 16, 18, 2, W);
  // arch block resting over the two base cubes
  const arch = path([
    'M', [15, 68], 'L', [15, 44], 'L', [65, 44], 'L', [65, 68],
    'L', [51, 68], 'A', '11 11 0 0 0', [29, 68], 'Z',
  ], W);
  // small cube + triangular roof block stacked off-centre on top (playful tower, not house)
  const topCube = rect(18, 24, 20, 20, 2, W);
  const tri = poly([[52, 20], [66, 44], [38, 44]], W);
  return line(8, GROUND, 92, GROUND) + c1 + c2 + loose + arch + topCube + tri;
})();

// 11. birillo: ONE bowling pin on right + bowling ball rolling from left with motion lines
S.birillo = (() => {
  const px = 68;
  const pin = path([
    'M', [px - 8, 90], 'C', [px - 15, 76], [px - 15, 58], [px - 7, 45],
    'Q', [px - 5, 38], [px - 5.5, 33],
    'C', [px - 9.5, 29], [px - 9.5, 16], [px, 16],
    'C', [px + 9.5, 16], [px + 9.5, 29], [px + 5.5, 33],
    'Q', [px + 5, 38], [px + 7, 45],
    'C', [px + 15, 58], [px + 15, 76], [px + 8, 90], 'Z',
  ], W);
  const stripes = line(px - 6.5, 36, px + 6.5, 36) + line(px - 7.5, 43, px + 7.5, 43);
  const ball = circle(32, 74, 15.5, W) +
    circle(30, 67, 2.3, DOT) + circle(37, 69, 2.3, DOT) + circle(33, 74, 2.3, DOT);
  const mot = motionLines(14, 74, { dir: 'left', n: 3, len: 7, gap: 6 });
  return line(8, 90, 92, 90) + pin + stripes + ball + mot;
})();

// 12. burattino: glove puppet in a puppet-theatre booth (front panel, ledge, scalloped side curtains, flared gown, mittens)
S.burattino = (() => {
  // booth side curtains (x 14-24 and 76-86, starting at y=22)
  const curtainL = path([
    'M', [14, 22], 'L', [25, 22], 'Q', [24, 34], [20, 44], 'Q', [24, 52], [23, 62], 'L', [14, 62], 'Z',
  ], W) + thin(path(['M', [19, 22], 'Q', [18, 34], [17, 44], 'Q', [19, 52], [18.5, 62]]) + line(14, 44, 20, 44), 2);
  const curtainR = path([
    'M', [86, 22], 'L', [75, 22], 'Q', [76, 34], [80, 44], 'Q', [76, 52], [77, 62], 'L', [86, 62], 'Z',
  ], W) + thin(path(['M', [81, 22], 'Q', [82, 34], [83, 44], 'Q', [81, 52], [81.5, 62]]) + line(86, 44, 80, 44), 2);
  // puppet-theatre front panel from y=62 to ground + overhanging stage ledge
  const panel = rect(14, 66, 72, 26, 0, W) + thin(rect(22, 72, 56, 14, 2), 2.2);
  const ledge = rect(10, 61, 80, 6, 2, W);
  // puppet gown flaring smoothly down over the ledge so lower body is hidden behind panel
  const gown = path([
    'M', [39, 47], 'Q', [31, 50], [28, 59], 'L', [35, 59], 'L', [32, 62],
    'L', [68, 62], 'L', [65, 59], 'L', [72, 59], 'Q', [69, 50], [61, 47], 'Z',
  ], W);
  const buttons = circle(50, 54, 1.9, DOT) + circle(50, 59.5, 1.9, DOT);
  const collar = path(['M', [38, 47], 'Q', [42, 52], [46, 48], 'Q', [50, 52], [54, 48], 'Q', [58, 52], [62, 47]], W);
  // clean single-outline mitten shapes resting on the ledge (no overlapping strokes)
  const mittenL = path([
    'M', [26, 61], 'Q', [25, 56], [30, 56], 'Q', [33, 56], [34, 54.5], 'Q', [36.5, 54.5], [36, 58],
    'Q', [36, 61], [32, 61], 'Z',
  ], W);
  const mittenR = path([
    'M', [74, 61], 'Q', [75, 56], [70, 56], 'Q', [67, 56], [66, 54.5], 'Q', [63.5, 54.5], [64, 58],
    'Q', [64, 61], [68, 61], 'Z',
  ], W);
  // lowered head + floppy jester cap staying below y=14
  const cap = path(['M', [38, 29], 'Q', [45, 15], [59, 16], 'Q', [57, 23], [62, 29], 'Z'], W) +
    circle(62, 17, 3.4, K);
  const hd = circle(50, 36, 12, W) +
    circle(45.5, 35, 2, DOT) + circle(54.5, 35, 2, DOT) +
    path(['M', [45, 40.5], 'Q', [50, 44.5], [55, 40.5]]);
  return line(8, GROUND, 92, GROUND) + curtainL + curtainR + panel + gown + buttons + collar + cap + hd + ledge + mittenL + mittenR;
})();

// 13. maschera: Venetian carnival eye mask with 2 almond eye holes, feather plume (away from corner) & stick handle
S.maschera = (() => {
  const stick = line(77, 57, 81, 91, 'stroke-width="4.5"');
  // feather plume curving up cleanly inside safe zone (below y=18 in top-right corner)
  const feather = path([
    'M', [71, 40], 'C', [67, 26], [73, 17], [81, 20],
    'C', [86, 26], [82, 37], [73, 43], 'Z',
  ], W) + path(['M', [72, 41], 'Q', [76, 30], [79, 23]]);
  const mask = path([
    'M', [50, 39],
    'C', [40, 33], [22, 33], [10, 43],
    'C', [10, 56], [19, 68], [32, 67],
    'C', [41, 66], [46, 60], [50, 57],
    'C', [54, 60], [59, 66], [68, 67],
    'C', [81, 68], [90, 56], [90, 43],
    'C', [78, 33], [60, 33], [50, 39], 'Z',
  ], W);
  const eyeL = path(['M', [21, 51], 'Q', [31, 42], [41, 51], 'Q', [31, 59], [21, 51], 'Z'], K);
  const eyeR = path(['M', [59, 51], 'Q', [69, 42], [79, 51], 'Q', [69, 59], [59, 51], 'Z'], K);
  const jewel = poly([[50, 41], [53.5, 46], [50, 51], [46.5, 46]], K);
  return stick + feather + mask + eyeL + eyeR + jewel;
})();

// 14. fischietto: side view whistle with single circular barrel + air-hole dot, small ring on top of mouthpiece near barrel + hanging cord loop & soundWaves
S.fischietto = (() => {
  // small ring (r=3.8) on top of mouthpiece near barrel, with short cord loop hanging cleanly below mouthpiece (zero sliver above, zero barrel overlap)
  const ring = circle(38, 42, 3.8, W);
  const cord = thin(
    path([
      'M', [35, 43], 'C', [26, 45], [13, 52], [11, 65],
      'C', [10, 75], [20, 77], [23, 66],
      'C', [25, 57], [29, 49], [36, 45],
    ]),
    2.4,
  );
  const body = path([
    'M', [20, 46], 'L', [48, 46], 'L', [50, 53], 'L', [58, 53], 'L', [58, 43],
    'A', '21 21 0 1 1', [43, 64],
    'L', [20, 57], 'Z',
  ], W);
  const hole = circle(62, 63, 4.2, DOT);
  const waves = soundWaves(55, 43, { angle: -85, n: 3, size: 22, spread: 68 });
  return cord + ring + body + hole + waves;
})();

// 15. pista: wide stadium race track (two parallel outlines, dashed centre line, 2x3 chequered start strip inside lane) + small sideways toy car inside bottom lane
S.pista = (() => {
  const outer = rect(8, 22, 84, 62, 31, W);
  const inner = rect(27, 41, 46, 24, 12, W);
  const dash = rect(17.5, 31.5, 65, 43, 21.5, 'stroke-dasharray="5 6" stroke-width="2.2"');
  // 2x3 chequered start/finish strip cleanly INSIDE the top lane without breaking either track outline
  const sx = 45.2, sy = 23.8, cw = 4.8, ch = 5.1;
  let checks = rect(sx, sy, cw * 2, ch * 3, 0, 'fill="#fff" stroke="none"');
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      if ((r + c) % 2 === 0) checks += rect(sx + c * cw, sy + r * ch, cw, ch, 0, 'fill="currentColor" stroke="none"');
    }
  }
  checks += thin(line(sx, sy, sx, sy + ch * 3) + line(sx + cw * 2, sy, sx + cw * 2, sy + ch * 3), 1.6);
  // small toy car (~22 units wide) facing sideways, fully INSIDE the bottom lane with clean clearance above & below
  const car = thin(
    path([
      'M', [39, 77.5], 'L', [39, 73], 'Q', [40, 71], [43, 71],
      'Q', [45, 67.5], [51, 67.5], 'Q', [56, 67.5], [57.5, 71],
      'L', [60, 71.5], 'Q', [61.5, 72.5], [61.5, 75.5], 'L', [61.5, 77.5], 'Z',
    ], W) +
    circle(44.5, 78, 2.7, K) + circle(44.5, 78, 1, 'fill="#fff" stroke="none"') +
    circle(56.5, 78, 2.7, K) + circle(56.5, 78, 1, 'fill="#fff" stroke="none"'),
    2.4,
  );
  return outer + dash + checks + inner + car;
})();

// ─── Board and table games ───

// 16. gioco_da_tavolo: perspective board with clean S-winding path of squares, bold pawn, small die beside
S.gioco_da_tavolo = (() => {
  const b = makeBoard({ cx: 44, topY: 30, botY: 82, topW: 56, botW: 76, thick: 6 });
  // clean contiguous S-snake path of 9 uniform tiles (aligned corners)
  const tiles = [
    [0.10, 0.72, 0.30, 0.90], [0.30, 0.72, 0.50, 0.90], [0.50, 0.72, 0.70, 0.90],
    [0.50, 0.44, 0.70, 0.72], [0.32, 0.44, 0.50, 0.64], [0.14, 0.44, 0.32, 0.64],
    [0.14, 0.14, 0.34, 0.44], [0.34, 0.14, 0.56, 0.34], [0.56, 0.14, 0.78, 0.34],
  ];
  const pathSquares = tiles.map(([u0, v0, u1, v1], i) =>
    poly([b.pt(u0, v0), b.pt(u1, v0), b.pt(u1, v1), b.pt(u0, v1)], i === 8 ? K : W)
  ).join('');
  const [px, py] = b.pt(0.41, 0.55);
  const pawnShape = path([
    'M', [px - 8, py + 2], 'Q', [px - 5.5, py - 12], [px - 3, py - 18],
    'L', [px + 3, py - 18], 'Q', [px + 5.5, py - 12], [px + 8, py + 2],
    'Q', [px, py + 5], [px - 8, py + 2], 'Z',
  ], K) + circle(px, py - 23, 6.2, K);
  const pawnHalo = `<g stroke="#fff" stroke-width="6">${pawnShape}</g>` + pawnShape;
  const die = miniDie(81, 76, 12.5);
  return b.frame + thin(pathSquares, 2.2) + pawnHalo + die;
})();

// 17. gioco_dell_oca: same board family with 2.5-turn squared spiral of cells around a white goose head (S-neck + open triangular beak)
S.gioco_dell_oca = (() => {
  const b = makeBoard({ cx: 50, topY: 20, botY: 84, topW: 70, botW: 88, thick: 6 });
  // 2.5-turn continuous squared spiral dividing wall (lane gap ~8-10 units everywhere)
  const spiralPts = [
    [0.00, 0.86], [0.87, 0.86], [0.87, 0.14], [0.13, 0.14],
    [0.13, 0.72], [0.74, 0.72], [0.74, 0.28], [0.26, 0.28], [0.26, 0.60],
  ].map(([u, v]) => b.pt(u, v));
  const spiral = polyline(spiralPts, 'stroke-width="2.5"');
  // cell dividers across every straight of the spiral lane
  const ticks = [
    // outer bottom (v 0.86..1.00)
    [[0.22, 0.86], [0.22, 1.00]], [[0.44, 0.86], [0.44, 1.00]], [[0.66, 0.86], [0.66, 1.00]], [[0.87, 0.86], [0.87, 1.00]],
    // outer right (u 0.87..1.00)
    [[0.87, 0.62], [1.00, 0.62]], [[0.87, 0.38], [1.00, 0.38]], [[0.87, 0.14], [1.00, 0.14]],
    // outer top (v 0.00..0.14)
    [[0.64, 0.00], [0.64, 0.14]], [[0.38, 0.00], [0.38, 0.14]], [[0.13, 0.00], [0.13, 0.14]],
    // outer left (u 0.00..0.13)
    [[0.00, 0.36], [0.13, 0.36]], [[0.00, 0.60], [0.13, 0.60]],
    // inner bottom (v 0.72..0.86)
    [[0.36, 0.72], [0.36, 0.86]], [[0.58, 0.72], [0.58, 0.86]],
    // inner right (u 0.74..0.87)
    [[0.74, 0.50], [0.87, 0.50]],
    // inner top (v 0.14..0.28)
    [[0.50, 0.14], [0.50, 0.28]],
  ].map(([p0, p1]) => line(...b.pt(...p0), ...b.pt(...p1), 'stroke-width="1.8"')).join('');
  // white goose head ONLY: long graceful S-curved neck, dot eye, long open triangular beak pointing right (no body)
  const goose = thin(
    path([
      'M', [38.5, 65.5],
      'C', [44, 60], [37, 52], [42.5, 44],
      'C', [45.5, 39], [52.5, 39], [54.5, 43],
      // upper open triangular beak
      'L', [66.5, 43.5], 'L', [55.5, 47],
      // lower open triangular beak (wider open angle so it pops at 56px)
      'L', [65, 52], 'L', [53.5, 49.5],
      'C', [50.5, 51], [47, 53], [48, 59],
      'C', [48.5, 62], [47, 64.5], [45.5, 65.5],
    ], W) + circle(50, 44, 1.7, DOT),
    2.6,
  );
  return b.frame + spiral + ticks + goose;
})();

// 18. domino: two bold domino tiles with clear roomy black pips + motion mark
S.domino = (() => {
  const tile = (cx, cy, topPips, botPips) => {
    const w = 30, h = 54;
    let s = rect(cx - w / 2, cy - h / 2, w, h, 4.5, W) + line(cx - w / 2, cy, cx + w / 2, cy);
    const pip = (ox, oy) => circle(cx + ox, cy + oy, 2.6, DOT);
    const drawHalf = (n, y0) => {
      if (n === 1) return pip(0, y0);
      if (n === 2) return pip(-6.5, y0 - 5.5) + pip(6.5, y0 + 5.5);
      if (n === 3) return pip(-7, y0 - 6.5) + pip(0, y0) + pip(7, y0 + 6.5);
      if (n === 5) return pip(-7, y0 - 6.5) + pip(7, y0 - 6.5) + pip(0, y0) + pip(-7, y0 + 6.5) + pip(7, y0 + 6.5);
      return pip(-6.5, y0 - 5.5) + pip(6.5, y0 - 5.5) + pip(-6.5, y0 + 5.5) + pip(6.5, y0 + 5.5);
    };
    return s + drawHalf(topPips, -13.5) + drawHalf(botPips, 13.5);
  };
  const flatTile = rot(tile(64, 67, 2, 4), 76, 64, 67);
  const toppleTile = rot(tile(36, 47, 3, 5), 18, 36, 74);
  const mot = curvedArrow(13, 34, 24, 18, { bend: -0.35, size: 6 });
  return line(8, 86, 92, 86) + flatTile + toppleTile + mot;
})();

// 19. scacchi: front 2 rows of chequered board + black-filled chess knight + white pawn
S.scacchi = (() => {
  const b = makeBoard({ cx: 50, topY: 64, botY: 85, topW: 70, botW: 84, thick: 6 });
  let grid = '';
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const u0 = c / 4, u1 = (c + 1) / 4, v0 = r / 2, v1 = (r + 1) / 2;
      grid += poly([b.pt(u0, v0), b.pt(u1, v0), b.pt(u1, v1), b.pt(u0, v1)], (r + c) % 2 ? K : W);
    }
  }
  const knight = path([
    'M', [22, 74], 'L', [48, 74], 'L', [46, 67], 'L', [43, 66],
    'C', [44, 54], [43, 40], [36, 29],
    'L', [35, 19], 'L', [28, 25],
    'C', [22, 28], [16, 35], [15, 42],
    'Q', [15, 47], [21, 46], 'L', [29, 43],
    'Q', [28, 55], [24, 66], 'L', [22, 67], 'Z',
  ], K) + circle(27, 33, 1.8, 'fill="#fff" stroke="none"');
  const px = 68;
  const pawn = path([
    'M', [px - 11, 74], 'L', [px + 11, 74], 'L', [px + 9, 68],
    'Q', [px + 5, 62], [px + 4.5, 49], 'L', [px - 4.5, 49],
    'Q', [px - 5, 62], [px - 9, 68], 'Z',
  ], W) + rect(px - 7, 45, 14, 5, 2.5, W) + circle(px, 37, 8, W);
  return b.frame + grid + knight + pawn;
})();

// 20. dama: 4x4 chequered board + well-spaced round flat checkers (black & white) + stacked king checker (NO figurines)
S.dama = (() => {
  const b = makeBoard({ cx: 50, topY: 28, botY: 82, topW: 62, botW: 84, thick: 6 });
  let grid = '';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const u0 = c / 4, u1 = (c + 1) / 4, v0 = r / 4, v1 = (r + 1) / 4;
      grid += poly([b.pt(u0, v0), b.pt(u1, v0), b.pt(u1, v1), b.pt(u0, v1)], (r + c) % 2 ? K : W);
    }
  }
  const disc = (cx, cy, rx, ry, h, black) => {
    const f = black ? K : W;
    const halo = black ? path(['M', [cx - rx, cy], 'L', [cx - rx, cy + h], 'A', `${r1(rx)} ${r1(ry)} 0 0 0`, [cx + rx, cy + h], 'L', [cx + rx, cy], 'Z'], 'fill="none" stroke="#fff" stroke-width="5"') : '';
    return halo + path(['M', [cx - rx, cy], 'L', [cx - rx, cy + h], 'A', `${r1(rx)} ${r1(ry)} 0 0 0`, [cx + rx, cy + h], 'L', [cx + rx, cy], 'Z'], f) +
      ellipse(cx, cy, rx, ry, black ? 'fill="currentColor" stroke="#fff" stroke-width="1.6"' : W);
  };
  // 4 cleanly separated checker positions with zero overlap and clear white square framing
  const b1 = b.pt(0.625, 0.14); // (r=0,c=2) white square → black checker
  const b2 = b.pt(0.375, 0.37); // (r=1,c=1) white square → black checker
  const w1 = b.pt(0.375, 0.67); // (r=2,c=1) black square → white checker
  const w2 = b.pt(0.67, 0.85);  // (r=3,c=2) black square → STACKED white king checker!
  const checkers =
    disc(b1[0], b1[1] - 3, 6.2, 3.2, 4, true) +
    disc(b2[0], b2[1] - 3, 6.8, 3.5, 4.2, true) +
    disc(w1[0], w1[1] - 4, 8.6, 4.5, 5, false) +
    // doubled king checker (bottom + top white discs cleanly stacked)
    disc(w2[0], w2[1] - 4, 9, 4.7, 5, false) +
    disc(w2[0], w2[1] - 11.5, 9, 4.7, 5, false);
  return b.frame + thin(grid, 2) + checkers;
})();

// 21. tombola: clean 3x5 tombola card (authentic sparse digits + 3 round markers) + separate number token cleanly below-right
S.tombola = (() => {
  const x0 = 10, y0 = 16, cw = 15.2, ch = 13.8;
  let card = rect(x0, y0, cw * 5, ch * 3, 4, W);
  for (let c = 1; c < 5; c++) card += line(x0 + c * cw, y0, x0 + c * cw, y0 + ch * 3);
  for (let r = 1; r < 3; r++) card += line(x0, y0 + r * ch, x0 + cw * 5, y0 + r * ch);
  const cellC = (c, r) => [x0 + (c + 0.5) * cw, y0 + (r + 0.5) * ch];
  const nums = thin(
    digit(1, ...cellC(0, 0), 8.5) +
    digit(5, ...cellC(2, 0), 8.5) +
    digit(3, ...cellC(1, 1), 8.5) +
    digit(7, ...cellC(4, 1), 8.5) +
    digit(8, ...cellC(3, 2), 8.5),
    2.4,
  );
  const marks = [[4, 0], [2, 1], [0, 2]].map(([c, r]) => circle(...cellC(c, r), 4.5, K)).join('');
  // round wooden number token with crisp gap below card
  const token = circle(74, 78, 14, W) + thin(circle(74, 78, 10.2), 2) + thin(digit(5, 74, 78, 11.5), 2.8);
  return card + nums + marks + token;
})();

// 22. morra_cinese: 3 iconic hands in a triangle (fist, open hand, wide-V scissors) with chasing curved arrows
S.morra_cinese = (() => {
  const rock = fistHand(50, 23, 30);
  const paper = hand({ x: 24, y: 74, size: 32, kind: 'open' });
  const scissors = scissorsHand(76, 74, 34, 0);
  const a1 = curvedArrow(64, 28, 79, 50, { bend: -0.28, size: 5.5 });
  const a2 = curvedArrow(59, 82, 41, 82, { bend: -0.28, size: 5.5 });
  const a3 = curvedArrow(21, 50, 36, 28, { bend: -0.28, size: 5.5 });
  return rock + paper + scissors + a1 + a2 + a3;
})();

// ─── Movement and group games ───

// 23. nascondino: thick tree trunk with rounded crown (top-left clear), counting child forearm over eyes; big scalloped bush on right with only head & hand peeking
S.nascondino = (() => {
  // thick tree trunk (~10 units wide) with 2 bark lines, capped at y≈22 by a clear rounded crown kept right of top-left corner
  const trunk = path(['M', [15, GROUND], 'L', [16, 31], 'L', [26, 31], 'L', [27, GROUND], 'Z'], W) +
    thin(line(19.5, 44, 19.5, 59) + line(23, 67, 23, 80), 2.2);
  const crown = path([
    'M', [14, 34], 'Q', [12, 24], [21, 22], 'Q', [28, 18], [35, 23],
    'Q', [41, 28], [36, 35], 'Q', [29, 37], [22, 35], 'Q', [16, 37], [14, 34], 'Z',
  ], W);
  // counting child facing left against the trunk, forearm squarely across the eyes
  const s = 0.74;
  const sLegs = tube([[36, 75], [35, 88], [32, 88]], 4.8 * s) + tube([[42, 75], [43, 88], [40, 88]], 4.8 * s);
  const sTorso = rect(31, 57, 16, 20, 5, W);
  const sHead = head({ x: 37, y: 45, r: 10.5, expr: 'calm', hair: 'short', look: -0.25 });
  const sArm = tube([[40, 61], [31, 50], [29, 44]], 3.6 * s) + handDot(29, 44, s);
  // hiding child: ONLY head & one hand peeking over top-left edge of the big scalloped bush (body fully hidden)
  const hiderHead = head({ x: 64, y: 50, r: 10, expr: 'happy', hair: 'ponytail', side: -1, look: -0.28 });
  const bush = path([
    'M', [60, GROUND], 'Q', [55, 81], [60, 71], 'Q', [57, 60], [66, 58],
    'Q', [72, 52], [80, 56], 'Q', [89, 55], [90, 65],
    'Q', [94, 73], [90, 82], 'Q', [93, 88], [89, GROUND], 'Z',
  ], W);
  const peekHand = handDot(58.5, 61, 0.74);
  return line(6, GROUND, 94, GROUND) + trunk + crown + sLegs + sTorso + sHead + sArm + hiderHead + bush + peekHand;
})();

// 24. acchiapparella: two children running right, chaser's native pointing arm tags runner's shoulder + sparkle cleanly between heads
S.acchiapparella = (() => {
  const chaser = { x: 28, y: GROUND, scale: 0.78, child: true, legs: 'run', facing: 'right', arms: ['point', 'swingback'], expr: 'very-happy', hair: 'short' };
  const runner = { x: 70, y: GROUND, scale: 0.78, child: true, legs: 'run', facing: 'right', arms: ['swing', 'swingback'], expr: 'surprised', hair: 'ponytail' };
  const pC = personPoints(chaser);
  const mot = motionLines(12, 60, { dir: 'left', n: 3, len: 6, gap: 6 });
  // contact sparkle cleanly in the open white space above the tag fingertip, clear of both heads
  const touch = sparkle(pC.hand.front.x + 1, pC.hand.front.y - 13, 6.2);
  return line(6, GROUND, 94, GROUND) + person(runner) + person(chaser) + mot + touch;
})();

// 25. mosca_cieca: blindfolded child facing right with both arms stretched forward parallel, separate black eye band + clear white forehead gap + back knot/tails; right child leaning away smiling
S.mosca_cieca = (() => {
  const s = 0.76;
  // left child (blindfolded, facing right, both arms stretched forward & parallel toward right child)
  const hx = 30, hy = 45, hr = 11.8;
  const bLegs = tube([[27, 75], [24, 83], [22, 88], [25, 88]], 4.8 * s) +
    tube([[33, 75], [37, 88], [40, 88]], 4.8 * s);
  const backArm = tube([[34, 60], [45, 58], [54, 57]], 3.6 * s) + handDot(54, 57, s);
  const bTorso = rect(22, 57, 16, 19, 5, W);
  const frontArm = tube([[31, 63], [43, 65], [52, 65]], 3.6 * s) + handDot(52, 65, s);
  // kit-style head with natural skull-hugging hair cap, generous white forehead gap, separate black eye band (~5.2 tall), knot + 2 tails at back (x>=8), friendly smile below
  const bFace = circle(hx, hy, hr, W) +
    path(['M', [hx - hr * 0.94, hy - hr * 0.50], 'C', [hx - hr * 1.0, hy - hr * 1.40], [hx + hr * 1.0, hy - hr * 1.40], [hx + hr * 0.94, hy - hr * 0.50],
      'Q', [hx + hr * 0.45, hy - hr * 0.72], [hx + hr * 0.1, hy - hr * 0.72],
      'Q', [hx - hr * 0.45, hy - hr * 0.74], [hx - hr * 0.94, hy - hr * 0.50], 'Z'], K) +
    // black blindfold band only across eye line with unmistakable white forehead gap above
    rect(hx - hr - 0.2, hy - 1.2, hr * 2 + 0.4, 5.2, 1.4, K) +
    // small knot + 2 short tails at the back (left side, away from other child, inside x>=8)
    circle(hx - hr - 1.5, hy + 1.4, 2.3, K) +
    line(hx - hr - 2, hy + 0.9, hx - hr - 8.5, hy - 2.6) +
    line(hx - hr - 2, hy + 1.9, hx - hr - 9, hy + 5.4) +
    // friendly smile below blindfold
    thin(path(['M', [hx - 1.2, hy + 6.9], 'Q', [hx + 2.6, hy + 9.5], [hx + 6.4, hy + 6.9]]), 2.4);

  // right child leaning away to the right, one hand raised, smiling playfully
  const dLegs = tube([[70, 76], [67, 88], [70, 88]], 4.8 * s) +
    tube([[76, 76], [82, 88], [85, 88]], 4.8 * s);
  const dArms = tube([[70, 64], [65, 69], [68, 74]], 3.6 * s) + handDot(68, 74, s) +
    tube([[81, 61], [87, 56], [89, 48]], 3.6 * s) + handDot(89, 48, s);
  const dTorso = rot(rect(67, 58, 16, 19, 5, W), 16, 74, 72);
  const dHead = head({ x: 78.5, y: 45.5, r: 10.6, expr: 'happy', hair: 'ponytail', side: -1, look: -0.25 });
  return line(6, GROUND, 94, GROUND) + backArm + bLegs + bTorso + frontArm + bFace + dArms + dLegs + dTorso + dHead;
})();

// 26. girotondo: 4 well-spaced children holding hands in a circle (no extra arms!), clear hand dots, single ground ellipse ring & top turning arrow
S.girotondo = (() => {
  const ring = ellipse(50, 76, 32, 13, 'fill="none"');
  // compact kit-style child (legs + torso + head only, so the ring arms connect cleanly without double-arms)
  const ringKid = (cx, footY, s, hairStyle, { skirt = false, expr = 'happy' } = {}) => {
    const hipY = footY - 17.5 * s;
    const shY = footY - 37 * s;
    const hr = 14.5 * s;
    const hcY = footY - (68 - 14.5) * s;
    const legs = tube([[cx - 4.8 * s, hipY - 2], [cx - 5.4 * s, footY - 2], [cx - 2.5 * s, footY - 2]], 4.8 * s) +
      tube([[cx + 4.8 * s, hipY - 2], [cx + 5.4 * s, footY - 2], [cx + 8.3 * s, footY - 2]], 4.8 * s);
    const sk = skirt ? poly([
      [cx - 9 * s, hipY - 4 * s], [cx + 9 * s, hipY - 4 * s],
      [cx + 15 * s, hipY + 7 * s], [cx - 15 * s, hipY + 7 * s],
    ], W) : '';
    const torso = rect(cx - 11.5 * s, shY, 23 * s, (hipY - shY), 5 * s, W);
    const hd = head({ x: cx, y: hcY, r: hr, expr, hair: hairStyle });
    return legs + sk + torso + hd;
  };
  // clean single ring of arms meeting at 4 bold joined-hand dots
  const backArms =
    line(43, 49, 57, 49) +
    line(34, 51, 19, 61) +
    line(66, 51, 81, 61);
  const frontArms =
    line(19, 61, 22, 69) +
    line(81, 61, 78, 69) +
    path(['M', [34, 69], 'Q', [50, 76], [66, 69]]);
  const dots = [[50, 49], [19, 61], [81, 61], [50, 72.5]]
    .map(([x, y]) => circle(x, y, 3.2, K)).join('');
  const arrTop = curvedArrow(68, 24, 32, 24, { bend: -0.20, size: 6 });
  return ring + backArms +
    ringKid(39, 64, 0.45, 'short') + ringKid(61, 64, 0.45, 'short') +
    frontArms +
    ringKid(28, 86, 0.55, 'short', { expr: 'very-happy' }) +
    ringKid(72, 86, 0.55, 'pigtails', { skirt: true, expr: 'very-happy' }) +
    dots + arrTop;
})();

// 27. campana: hopscotch grid in perspective (1, 2-3, single with stone, double, wide half-circle top)
S.campana = (() => {
  const P = (u, v) => {
    const hw = 20 + 18 * v;
    const y = 27 + 63 * v;
    return [50 + u * hw, y];
  };
  const quad = (u0, v0, u1, v1) => poly([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)], W);
  // wide top half-circle ("paradiso") spanning full top double width
  const [tlx, tly] = P(-0.92, 0), [trx] = P(0.92, 0);
  const arch = path(['M', [tlx, tly], 'A', `${r1((trx - tlx) / 2)} 15 0 0 1`, [trx, tly], 'Z'], W);
  const rTopDouble = quad(-1, 0, 0, 0.22) + quad(0, 0, 1, 0.22);
  const rMidSingle = quad(-0.52, 0.22, 0.52, 0.46);
  const rLowDouble = quad(-1, 0.46, 0, 0.72) + quad(0, 0.46, 1, 0.72);
  const rBotSingle = quad(-0.52, 0.72, 0.52, 1.0);
  const nums = thin(
    digit(1, ...P(0, 0.86), 11) +
    digit(2, ...P(-0.5, 0.59), 10) +
    digit(3, ...P(0.5, 0.59), 10),
    2.6,
  );
  // clear stone pebble sitting in the middle single box (4th square)
  const [sx, sy] = P(0, 0.34);
  const stone = ellipse(sx, sy, 6.2, 4.2, K);
  return arch + rTopDouble + rMidSingle + rLowDouble + rBotSingle + nums + stone;
})();

// 28. un_due_tre_stella: right child facing thicker wall with star above; 2 separate frozen statue children on left (lifted bent leg, stiff arms out, held-breath smile, stop dashes)
S.un_due_tre_stella = (() => {
  const wall = rect(87, 22, 6.5, 70, 1, W) + thin(line(87, 45, 93.5, 45) + line(87, 68, 93.5, 68), 2);
  // right child facing the wall
  const sc = 0.68;
  const cLegs = tube([[73, 76], [72, 88], [75, 88]], 4.8 * sc) + tube([[78, 76], [79, 88], [82, 88]], 4.8 * sc);
  const cTorso = rect(69, 60, 14, 17, 4.5, W);
  const cHead = head({ x: 75, y: 48, r: 9.6, expr: 'calm', hair: 'short', look: 0.28 });
  const cArm = tube([[74, 63], [82, 58], [85, 49]], 3.6 * sc) + handDot(85, 49, sc);
  const st = star(74, 25, 7.5, { filled: true });
  // helper for a frozen statue child (all ink >= x 6, clear separation from sibling)
  const statue = (cx, hairStyle, armL, armR) => {
    const s = 0.64;
    const standLeg = tube([[cx - 2.5, 75], [cx - 3, 88], [cx, 88]], 4.6 * s);
    // clearly lifted bent knee so statue mid-step pose pops even at 56px
    const liftLeg = tube([[cx + 2, 75], [cx + 8.5, 76], [cx + 6.5, 81.5]], 4.6 * s);
    const arms = tube([[cx - 5, 63], [cx + armL[0], 63 + armL[1]]], 3.5 * s) + handDot(cx + armL[0], 63 + armL[1], s) +
      tube([[cx + 5, 63], [cx + armR[0], 63 + armR[1]]], 3.5 * s) + handDot(cx + armR[0], 63 + armR[1], s);
    const torso = rect(cx - 5.5, 60, 11, 16, 4, W);
    const hd = head({ x: cx, y: 49, r: 9.2, expr: 'none', hair: hairStyle }) +
      circle(cx - 2.5, 48.5, 1.4, DOT) + circle(cx + 3.5, 48.5, 1.4, DOT) +
      thin(path(['M', [cx - 2.5, 53], 'Q', [cx + 0.5, 54.4], [cx + 3.5, 53]]), 2);
    // 2 short horizontal stop dashes under lifted foot with clear gap above ground
    const freeze = thin(line(cx + 3, 86, cx + 10, 86) + line(cx + 4.5, 88.8, cx + 8.5, 88.8), 2);
    return arms + standLeg + liftLeg + torso + hd + freeze;
  };
  const f1 = statue(19, 'short', [-8.5, -4], [8.5, 2]);
  const f2 = statue(48, 'curly', [-8.5, 1], [8.5, -4]);
  return line(6, GROUND, 94, GROUND) + wall + cLegs + cTorso + cHead + cArm + st + f1 + f2;
})();

// ─── Music toys ───

// 29. xilofono: top-3/4 view with two clearly visible converging wooden rails, 5 decreasing bars with 2 nail dots each, crossed mallets & sound mark (y>=22)
S.xilofono = (() => {
  // two wooden rails converging cleanly to the right (visible in the gaps between bars, no stray left edge)
  const topRail = poly([[18, 52], [80, 59], [80, 64], [18, 57]], W);
  const botRail = poly([[18, 84], [80, 77], [80, 72], [18, 79]], W);
  // 5 bars spaced so the two converging rails show clearly between every pair of bars
  const bars = [
    [14, 46, 44], [29.5, 49, 38], [45, 52, 32], [60.5, 55, 26], [76, 58, 20],
  ].map(([x, y, h]) =>
    rect(x, y, 8.5, h, 2.8, W) +
    circle(x + 4.25, y + 6.5, 1.5, DOT) +
    circle(x + 4.25, y + h - 6.5, 1.5, DOT)
  ).join('');
  const mallets =
    line(27, 20, 58, 43) + circle(58, 43, 4.2, K) +
    line(69, 20, 38, 43) + circle(38, 43, 4.2, K);
  const waves = soundWaves(77, 36, { angle: -30, n: 2, size: 13, spread: 65 });
  return topRail + botRail + bars + mallets + waves;
})();

// 30. tamburello: slight 3/4 view tambourine with plain ellipse head, deep side band, 5 evenly spaced jingle pairs cleanly inside band & shake arcs inside x 8-92
S.tamburello = (() => {
  const cx = 50, cy = 43, rx = 28, ry = 17, d = 13;
  const band = path([
    'M', [cx - rx, cy], 'L', [cx - rx, cy + d],
    'A', `${rx} ${ry} 0 0 0`, [cx + rx, cy + d],
    'L', [cx + rx, cy], 'Z',
  ], W);
  // 5 evenly spaced slots around the visible front band, each showing a crisp pair of small overlapping discs (~6x4) strictly inside the band
  const angles = [28, 59, 90, 121, 152];
  const jingles = angles.map(deg => {
    const a = deg * DEG;
    const jx = cx + rx * Math.cos(a) * 0.92;
    const jy = cy + ry * Math.sin(a) + d * 0.56;
    return thin(
      ellipse(jx, jy + 1.4, 3.3, 1.8, W) +
      ellipse(jx, jy - 1.4, 3.3, 1.8, W),
      1.8,
    );
  }).join('');
  // plain ellipse head (no highlight curve)
  const headOval = ellipse(cx, cy, rx, ry, W);
  // shake arcs pulled cleanly inside x 8-92
  const shake =
    path(['M', [15, 40], 'Q', [11.5, 49], [15, 58]]) +
    path(['M', [10.5, 43], 'Q', [8.5, 49], [10.5, 55]]) +
    path(['M', [85, 40], 'Q', [88.5, 49], [85, 58]]) +
    path(['M', [89.5, 43], 'Q', [91.5, 49], [89.5, 55]]);
  return band + jingles + headOval + shake;
})();

// 31. flauto: diagonal recorder (beak mouthpiece top-left inside safe area, black finger holes, flared foot) + 2 notes
S.flauto = (() => {
  const m = axis(50, 53, 42), M = (segs, a = W) => path(mapS(m, segs), a);
  const body = M([
    'M', [-42, -3.5], 'L', [-26, -6.5], 'L', [28, -5.5], 'L', [39, -9.5], 'L', [42, -9.5],
    'L', [42, 9.5], 'L', [39, 9.5], 'L', [28, 5.5], 'L', [-26, 6.5], 'L', [-42, 3.5], 'Z',
  ], W);
  const joints = M(['M', [-24, -6.5], 'L', [-24, 6.5], 'M', [27, -5.5], 'L', [27, 5.5]], '') +
    M(['M', [-22, -2.2], 'L', [-15, -2.2], 'L', [-15, 2.2], 'L', [-22, 2.2], 'Z'], K);
  const holes = [-6, 1.5, 9, 16.5, 23].map(u => circle(...m([u, 0]), 2.1, DOT)).join('');
  // 2 small music notes safely below y=18
  const notes = singleNote(68, 37, 17) + singleNote(82, 50, 16);
  return body + joints + holes + notes;
})();

// 32. pianoforte: upright piano with narrowed lower lid (x 12-88, y>=22), music stand with 2-note sheet, BIG readable keyboard & legs
S.pianoforte = (() => {
  const cab = rect(15, 22, 70, 26, 2, W) + line(12, 22, 88, 22);
  // music stand ledge + small sheet with 2 clear note heads (no window cross)
  const stand = line(34, 43, 66, 43) +
    rect(38, 27, 24, 16, 1.5, W) +
    thin(
      line(46.5, 38.5, 46.5, 31) + line(55.5, 37, 55.5, 29.5) + line(46.5, 31, 55.5, 29.5) +
      circle(44.5, 38.5, 2.1, DOT) + circle(53.5, 37, 2.1, DOT),
      2,
    );
  const lower = rect(14, 70, 72, 16, 0, W) +
    rect(14, 86, 10, 6, 1, K) + rect(76, 86, 10, 6, 1, K) +
    rect(43, 86, 5, 5, 1, K) + rect(52, 86, 5, 5, 1, K);
  const kx = 10, ky = 48, kw = 80, kh = 24, nW = 7, wk = kw / nW;
  let keys = rect(kx, ky, kw, kh, 2, W);
  for (let i = 1; i < nW; i++) keys += line(kx + i * wk, ky, kx + i * wk, ky + kh);
  for (const idx of [1, 2, 4, 5, 6]) {
    keys += rect(kx + idx * wk - 3.6, ky, 7.2, 14.5, 1, K);
  }
  return line(6, GROUND, 94, GROUND) + cab + stand + lower + keys;
})();

// 33. maracas: two bold maracas crossed in an X (longer handles), oval heads with clear double-zigzag horizontal band (no dots) & separate outer shake arcs
S.maracas = (() => {
  const one = (cx, cy, deg) => {
    const m = axis(cx, cy, deg), M = (segs, a = W) => path(mapS(m, segs), a);
    // handle ~28 units long extending below head so the two handles cross cleanly in an X
    const handle = M(['M', [-4, 14], 'L', [-3.6, 46], 'Q', [0, 50], [3.6, 46], 'L', [4, 14], 'Z'], W);
    const headShape = M([
      'M', [0, -21], 'C', [13.5, -21], [16, -6], [13.5, 7],
      'Q', [9, 15], [0, 16], 'Q', [-9, 15], [-13.5, 7],
      'C', [-16, -6], [-13.5, -21], [0, -21], 'Z',
    ], W);
    // two parallel zigzag lines forming a clear horizontal decorative band with white space between
    const band = thin(
      M(['M', [-14, -8.5], 'L', [-7, -4.5], 'L', [0, -8.5], 'L', [7, -4.5], 'L', [14, -8.5]], '') +
      M(['M', [-14, 0.5], 'L', [-7, 4.5], 'L', [0, 0.5], 'L', [7, 4.5], 'L', [14, 0.5]], ''),
      2.3,
    );
    return handle + headShape + band;
  };
  // 2 short separate shake arcs placed 5-6 units outside each head, staying safely inside x 8-92
  const shakeL =
    path(['M', [16, 24], 'Q', [12.5, 32], [15, 41]]) +
    path(['M', [11, 27], 'Q', [8.5, 33], [11, 39]]);
  const shakeR =
    path(['M', [84, 24], 'Q', [87.5, 32], [85, 41]]) +
    path(['M', [89, 27], 'Q', [91.5, 33], [89, 39]]);
  return one(61.5, 40, 33) + one(38.5, 40, -33) + shakeL + shakeR;
})();

// 34. canzone: kit speechBubble containing 2 beamed notes (no person — distinct from musica & cantare)
S.canzone = speechBubble(50, 44, 78, 56, { tail: 'left' }) + beamedNotes(38, 56, 30, 22);

// ─── Playing together, sport and rewards ───

// 35. turno: two children facing each other with clean game die between them; bold curvedArrow to right child pointing to chest
S.turno = (() => {
  const c1 = person({ x: 21, y: GROUND, scale: 0.78, child: true, facing: 'right', arms: ['offer', 'down'], expr: 'happy', hair: 'short' });
  const c2 = person({ x: 79, y: GROUND, scale: 0.78, child: true, facing: 'left', arms: ['hug', 'down'], expr: 'very-happy', hair: 'ponytail' });
  // clean crisp 2D die sitting between them on the ground (readable even at 56px!)
  const die = rect(42, 76, 16, 16, 3, W) +
    circle(46.5, 80.5, 1.7, DOT) + circle(50, 84, 1.7, DOT) + circle(53.5, 87.5, 1.7, DOT);
  const turnArr = curvedArrow(29, 26, 71, 26, { bend: 0.42, size: 7.5, filled: true });
  return line(6, GROUND, 94, GROUND) + c1 + c2 + die + turnArr;
})();

// 36. partita: scoreboard (2 : 1, stroke digits only) above a football
S.partita = (() => {
  const board = rect(14, 16, 72, 34, 4, W) + line(50, 16, 50, 50);
  const score = digit(2, 32, 33, 18) + digit(1, 68, 33, 18) +
    circle(50, 28, 2.2, DOT) + circle(50, 38, 2.2, DOT);
  const ball = football(50, 74, 17);
  return board + score + ball;
})();

// 37. squadra: 3 children side by side in IDENTICAL striped shirts, arms on shoulders, middle holding light clean ball
S.squadra = (() => {
  const s = 0.74;
  const xs = [21, 50, 79];
  const hairs = ['short', 'ponytail', 'curly'];
  const linkArms = tube([[28, 60], [50, 60], [72, 60]], 3.6 * s);
  const kids = group(3, (i, p) => {
    const o = {
      x: xs[i], y: GROUND, scale: s, child: true,
      arms: i === 1 ? 'belly' : 'down',
      hair: hairs[i], expr: 'very-happy',
    };
    const pt = personPoints(o);
    const stripe = rect(pt.chest.x - 8, pt.chest.y - 3.8, 16, 4.6, 1, K);
    return person(o) + stripe;
  }, { x: 50, w: 80 });
  // crisp light-reading small football (centre pentagon + 5 spokes, no heavy outer patches so it stays airy at 56px)
  const bx = 50, by = 78, br = 7.8;
  const P = (r, a) => [bx + Math.cos(a * DEG) * r, by + Math.sin(a * DEG) * r];
  const miniBall = circle(bx, by, br + 1.4, 'fill="#fff" stroke="none"') +
    circle(bx, by, br, W) +
    poly([0, 1, 2, 3, 4].map(k => P(br * 0.38, -90 + 72 * k)), K) +
    thin([0, 1, 2, 3, 4].map(k => line(...P(br * 0.38, -90 + 72 * k), ...P(br, -90 + 72 * k))).join(''), 2);
  return line(6, GROUND, 94, GROUND) + linkArms + kids + miniBall;
})();

// 38. calcio: child kicking a football towards a side-view goal (right-triangle net profile with diagonal cross-hatching, <= shoulder height)
S.calcio = (() => {
  // side-view goal: front post & short crossbar (~32 tall, <= child shoulders at y=54), net sloping back to ground at x=93
  const gx = 73, gy = 60, gxTop = 78, gxBot = 93;
  const goalNet = poly([[gx, gy], [gxTop, gy], [gxBot, GROUND], [gx, GROUND]], W) +
    thin(
      // clean evenly spaced diagonal cross-hatching clipped strictly inside the sloping net profile
      line(gx, 71, 81, 66.5) + line(gx, 81, 85, 75) + line(gx, 91, 89.5, 84.5) +
      line(gx, 66, 87, 92) + line(gx, 77, 81, 92) + line(gx + 5, 62, 92, 90),
      1.8,
    );
  const goalPost = polyline([[gx, GROUND], [gx, gy], [gxTop, gy]], 'stroke-width="4.5"');
  const s = 0.84;
  const legs = tube([[24, 73], [22, 87], [25, 87]], 4.8 * s) +
    tube([[30, 73], [41, 79], [46, 75]], 4.8 * s);
  const arms = tube([[22, 57], [13, 62], [10, 56]], 3.6 * s) + handDot(10, 56, s) +
    tube([[32, 57], [42, 55], [46, 50]], 3.6 * s) + handDot(46, 50, s);
  const torso = rect(18, 54, 18, 21, 5.5, W);
  const hd = head({ x: 28, y: 40, r: 12.2, expr: 'very-happy', hair: 'short', look: 0.22 });
  const ball = football(59, 69, 9.2);
  const mot = motionLines(47, 73, { dir: -165, n: 2, len: 7.5, gap: 5 });
  return line(6, GROUND, 94, GROUND) + goalNet + goalPost + legs + arms + torso + hd + mot + ball;
})();

// 39. gol: goal frame with net grid, football INSIDE making net bulge + 2 clean sparkles (no person)
S.gol = (() => {
  const netFill = path([
    'M', [15, 28], 'L', [81, 28], 'Q', [93, 52], [88, 70], 'L', [81, 90], 'L', [15, 90], 'Z',
  ], W);
  const netLines = thin(
    line(29, 28, 29, 90) + line(43, 28, 43, 90) +
    path(['M', [57, 28], 'Q', [64, 58], [57, 90]]) +
    path(['M', [71, 28], 'Q', [82, 58], [71, 90]]) +
    line(15, 43, 86, 43) + line(15, 58, 90, 58) + line(15, 73, 86, 73),
    2,
  );
  const frame = path(['M', [14, 90], 'L', [14, 27], 'L', [82, 27], 'L', [82, 90]], 'stroke-width="5.5"');
  const ball = football(61, 58, 14.5);
  const speed = motionLines(43, 58, { dir: 'left', n: 3, len: 12, gap: 6 });
  // 2 sparkles cleanly above the crossbar (away from top corners) so they don't clutter the net
  const sp = sparkle(36, 16, 6.5) + sparkle(64, 16, 6.5);
  return line(6, 90, 94, 90) + netFill + netLines + speed + ball + frame + sp;
})();

// 40. medaglia: round medal with centre star hanging from V-shaped ribbon + 2 sparkles
S.medaglia = (() => {
  const ribbonL = poly([[27, 14], [41, 14], [52, 43], [42, 43]], W);
  const ribbonR = poly([[59, 14], [73, 14], [58, 43], [48, 43]], W);
  const rStripeL = line(34, 14, 46, 43);
  const rStripeR = line(66, 14, 54, 43);
  const clasp = rect(44, 41, 12, 6, 2, W);
  const medal = circle(50, 68, 22, W) + thin(circle(50, 68, 17), 2.2) + star(50, 68, 12, { filled: true });
  const sp = sparkle(20, 56, 7) + sparkle(80, 56, 7);
  return ribbonL + rStripeL + ribbonR + rStripeR + clasp + medal + sp;
})();

// ─── Celebrations and fun ───

// 41. festa: bunting garland across upper middle (below y=18 at corners), bold party hat + streamers & sparkles
S.festa = (() => {
  const string = path(['M', [10, 22], 'Q', [50, 35], [90, 22]]);
  const flags = [
    [[14, 23], [27, 27], [19, 40], true],
    [[30, 28], [43, 29], [36, 42], false],
    [[44, 29], [56, 29], [50, 43], true],
    [[57, 29], [70, 28], [64, 42], false],
    [[73, 27], [86, 23], [81, 40], true],
  ].map(([a, b, c, black]) => poly([a, b, c], black ? K : W)).join('');
  // bold striped party hat with pompom & gentle curved brim
  const hat = path(['M', [50, 48], 'L', [30, 88], 'Q', [50, 92], [70, 88], 'Z'], W) +
    line(41, 67, 59, 67) + line(35, 79, 65, 79) +
    circle(50, 46, 5.2, K);
  const streamers = path(['M', [21, 55], 'Q', [13, 63], [21, 70], 'Q', [27, 76], [17, 84]]) +
    path(['M', [79, 55], 'Q', [87, 63], [79, 70], 'Q', [73, 76], [83, 84]]);
  const confetti = sparkle(26, 49, 5) + sparkle(74, 49, 5) +
    circle(15, 74, 2.3, DOT) + circle(85, 74, 2.3, DOT);
  return string + flags + hat + streamers + confetti;
})();

// 42. compleanno: food.js TORTA family cake with 3 LIT candles instead of cherry
S.compleanno = (() => {
  const plate = ellipse(50, 88, 42, 6.5, W);
  const body = path(['M', [17, 55], 'L', [17, 82], 'Q', [50, 93], [83, 82], 'L', [83, 55], 'Z'], W);
  const layer = path(['M', [17, 71], 'Q', [50, 80], [83, 71]]);
  const top = ellipse(50, 55, 33, 9.5, W);
  const drips = path([
    'M', [17, 57], 'Q', [17, 66], [22, 66], 'Q', [27, 66], [27, 60],
    'Q', [33, 69], [39, 63], 'Q', [45, 71], [50, 64],
    'Q', [55, 71], [61, 63], 'Q', [67, 69], [73, 60],
    'Q', [73, 66], [78, 66], 'Q', [83, 66], [83, 57],
  ]);
  // 3 lit candles with clear tall flames
  const candles = [34, 50, 66].map((cx, i) => {
    const cy = i === 1 ? 53 : 55;
    return rect(cx - 3.5, cy - 22, 7, 22, 1.5, W) +
      drop(cx, cy - 31, 13.5, { filled: true });
  }).join('');
  return plate + body + layer + top + drips + candles;
})();

// 43. sorpresa: OPEN gift box with steeply flipped lid to the left + BIG clean exclamation mark popping out + burst
S.sorpresa = (() => {
  const box = rect(24, 58, 54, 32, 3, W) + rect(45, 58, 12, 32, 0, W);
  // lid flipped steeply open to upper-left so centre-top is 100% unobstructed for '!'
  const lid = rot(rect(18, 45, 52, 9.5, 2.5, W) + rect(38, 45, 12, 9.5, 0, W), -52, 24, 58);
  // BIG exclamation mark popping straight out of the open box
  const excl = path(['M', [54, 15], 'L', [54, 38]], 'stroke-width="6.5"') + circle(54, 48, 4.2, DOT);
  const burst = line(38, 24, 32, 18) + line(69, 24, 76, 18) + line(73, 41, 83, 39) +
    sparkle(82, 28, 6.5) + sparkle(79, 50, 5);
  return burst + lid + box + excl;
})();

// 44. natale: decorated fir tree in 3 stacked tiers, centred star on top, baubles, trunk & small gift at foot
S.natale = (() => {
  const tx = 46;
  const trunk = rect(tx - 6.5, 78, 13, 14, 1.5, W);
  const tier3 = poly([[tx, 44], [tx + 30, 79], [tx - 30, 79]], W);
  const tier2 = poly([[tx, 31], [tx + 23, 59], [tx - 23, 59]], W);
  const tier1 = poly([[tx, 20], [tx + 15, 42], [tx - 15, 42]], W);
  const topStar = star(tx, 15, 8.5, { filled: true });
  const baubles =
    circle(tx - 5, 35, 2.7, K) + circle(tx + 5, 36, 2.7, W) +
    circle(tx - 10, 52, 3.1, W) + circle(tx + 2, 49, 3.1, K) + circle(tx + 12, 53, 3.1, W) +
    circle(tx - 14, 71, 3.4, K) + circle(tx + 1, 69, 3.4, W) + circle(tx + 14, 71, 3.4, K);
  const gift = miniGift(80, GROUND, 17, 14);
  return line(8, GROUND, 92, GROUND) + trunk + tier3 + tier2 + tier1 + topStar + baubles + gift;
})();

// 45. barzelletta: left child telling joke (speech bubble with unmistakably cheerful laughing face, no letters); right child laughing (kept strictly within x<=94)
S.barzelletta = (() => {
  const teller = person({ x: 22, y: GROUND, scale: 0.78, child: true, facing: 'right', arms: ['offer', 'down'], expr: 'happy', hair: 'short' });
  const listenerOpts = { x: 72, y: GROUND, scale: 0.78, child: true, facing: 'left', arms: ['belly', 'up'], expr: 'laughing', hair: 'ponytail' };
  const listener = person(listenerOpts);
  // roomy speech bubble with a clearly JOYFUL laughing face (^ ^ eyes + wide smiling zig-zag/open grin, NO letters)
  const bx = 43, by = 24;
  const bub = speechBubble(bx, by, 40, 26, { tail: 'left' });
  const jokeFace = circle(bx, by, 9.5, W) +
    // happy curved ^ ^ laughing eyes
    thin(path(['M', [bx - 5.2, by - 1.5], 'Q', [bx - 3.3, by - 4.2], [bx - 1.4, by - 1.5]]) +
      path(['M', [bx + 1.4, by - 1.5], 'Q', [bx + 3.3, by - 4.2], [bx + 5.2, by - 1.5]]), 2) +
    // smiling zig-zag "ha-ha" grin curving UP at both corners
    thin(path(['M', [bx - 5.2, by + 1.8], 'Q', [bx, by + 7.5], [bx + 5.2, by + 1.8], 'Z'], K) +
      polyline([[bx - 4.2, by + 2.4], [bx - 2, by + 4], [bx, by + 2.4], [bx + 2, by + 4], [bx + 4.2, by + 2.4]], 'stroke="#fff" stroke-width="1.4"'), 1.8);
  const pL = personPoints(listenerOpts);
  const laughMarks = motionLines(pL.head.x + 12, pL.head.y - 6, { kind: 'swish', dir: 'right', n: 2, len: 5.5, gap: 5.5 });
  return line(6, GROUND, 94, GROUND) + teller + listener + bub + jokeFace + laughMarks;
})();

// ─────────────────────────── entries ───────────────────────────

const N = (id, lemma, gender, extra = {}) => ({ id, lemma, pos: 'noun', category: 'games', gender, svg: S[id], ...extra });

export default [
  // Playground and outdoor play
  N('altalena', 'altalena', 'f', { plural: 'altalene', tags: ['parco', 'parco giochi', 'dondolare', 'giardino'] }),
  N('scivolo', 'scivolo', 'm', { plural: 'scivoli', tags: ['parco', 'parco giochi', 'scivolare'] }),
  N('giostra', 'giostra', 'f', { plural: 'giostre', synonyms: ['giostrina'], tags: ['luna park', 'cavallini', 'parco', 'girare'] }),
  N('sabbiera', 'sabbiera', 'f', { plural: 'sabbiere', tags: ['sabbia', 'parco giochi', 'scavare', 'formine'] }),
  N('secchiello', 'secchiello', 'm', { plural: 'secchielli', tags: ['paletta', 'spiaggia', 'sabbia', 'formine', 'mare'] }),
  N('corda_per_saltare', 'corda per saltare', 'f', { plural: 'corde per saltare', tags: ['salto della corda', 'saltare la corda', 'corda'] }),

  // Toys
  N('trottola', 'trottola', 'f', { plural: 'trottole', tags: ['girare', 'giocattolo'] }),
  N('yo_yo', 'yoyo', 'm', { plural: 'yoyo', invariable: true, tags: ['yo-yo', 'giocattolo', 'filo'] }),
  N('girandola', 'girandola', 'f', { plural: 'girandole', tags: ['vento', 'soffiare', 'soffio', 'girare'] }),
  N('costruzioni', 'costruzioni', 'f', { plural: 'costruzioni', invariable: true, countable: false, tags: ['cubi', 'cubetti', 'torre', 'blocchi', 'costruire'] }),
  N('birillo', 'birillo', 'm', { plural: 'birilli', tags: ['bowling', 'palla', 'abbattere', 'giocattolo'] }),
  N('burattino', 'burattino', 'm', { plural: 'burattini', tags: ['marionetta', 'teatrino', 'pupazzo', 'spettacolo'] }),
  N('maschera', 'maschera', 'f', { plural: 'maschere', tags: ['carnevale', 'travestimento', 'costume', 'travestirsi'] }),
  N('fischietto', 'fischietto', 'm', { plural: 'fischietti', tags: ['fischiare', 'arbitro', 'suono'] }),
  N('pista', 'pista', 'f', { plural: 'piste', tags: ['macchinine', 'corsa', 'circuito', 'gara'] }),

  // Board and table games
  N('gioco_da_tavolo', 'gioco da tavolo', 'm', { plural: 'giochi da tavolo', synonyms: ['gioco di società'], tags: ['tabellone', 'pedina', 'dado', 'giocare'] }),
  N('gioco_dell_oca', "gioco dell'oca", 'm', { plural: "giochi dell'oca", tags: ['tabellone', 'dado', 'caselle', 'oca'] }),
  N('domino', 'domino', 'm', { plural: 'domino', invariable: true, tags: ['tessere', 'tessera', 'puntini'] }),
  N('scacchi', 'scacchi', 'm', { plural: 'scacchi', invariable: true, countable: false, tags: ['scacchiera', 'cavallo', 'pedone', 're'] }),
  N('dama', 'dama', 'f', { plural: 'dame', tags: ['pedine', 'scacchiera', 'damiera'] }),
  N('tombola', 'tombola', 'f', { plural: 'tombole', tags: ['numeri', 'cartella', 'Natale', 'fagioli'] }),
  N('morra_cinese', 'morra cinese', 'f', { plural: 'morra cinese', invariable: true, countable: false, synonyms: ['carta forbice sasso', 'sasso carta forbice'], tags: ['sasso', 'carta', 'forbice', 'mano'] }),

  // Movement and group games
  N('nascondino', 'nascondino', 'm', { countable: false, synonyms: ['rimpiattino'], tags: ['nascondersi', 'tana', 'contare', 'cercare'] }),
  N('acchiapparella', 'acchiapparella', 'f', { countable: false, tags: ['chiapparello', 'acchiapparello', "ce l'hai", 'prendersi', 'rincorrere', 'correre'] }),
  N('mosca_cieca', 'mosca cieca', 'f', { plural: 'mosca cieca', invariable: true, countable: false, tags: ['benda', 'bendato', 'acchiappare'] }),
  N('girotondo', 'girotondo', 'm', { plural: 'girotondi', tags: ['giro giro tondo', 'cerchio', 'cantare', 'mano nella mano'] }),
  N('campana', 'campana', 'f', { plural: 'campane', tags: ['mondo', 'settimana', 'paradiso', 'gessetto', 'saltare'] }),
  N('un_due_tre_stella', 'un due tre stella', 'm', { plural: 'un due tre stella', invariable: true, countable: false, synonyms: ['uno due tre stella'], tags: ['stella', 'fermarsi', 'statua'] }),

  // Music toys
  N('xilofono', 'xilofono', 'm', { plural: 'xilofoni', tags: ['suonare', 'musica', 'strumento'] }),
  N('tamburello', 'tamburello', 'm', { plural: 'tamburelli', tags: ['suonare', 'musica', 'strumento', 'sonagli'] }),
  N('flauto', 'flauto', 'm', { plural: 'flauti', tags: ['flauto dolce', 'suonare', 'musica', 'strumento', 'scuola'] }),
  N('pianoforte', 'pianoforte', 'm', { plural: 'pianoforti', tags: ['piano', 'tastiera', 'suonare', 'musica', 'strumento'] }),
  N('maracas', 'maracas', 'f', { plural: 'maracas', invariable: true, countable: false, tags: ['suonare', 'musica', 'strumento', 'scuotere'] }),
  N('canzone', 'canzone', 'f', { plural: 'canzoni', synonyms: ['canzoncina'], tags: ['cantare', 'musica', 'filastrocca', 'ninna nanna'] }),

  // Playing together, sport and rewards
  N('turno', 'turno', 'm', { plural: 'turni', tags: ['tocca a me', 'tocca a te', 'a turno', 'aspettare'] }),
  N('partita', 'partita', 'f', { plural: 'partite', tags: ['gara', 'giocare', 'squadra', 'calcio', 'risultato'] }),
  N('squadra', 'squadra', 'f', { plural: 'squadre', tags: ['giocare', 'insieme', 'compagni', 'sport'] }),
  N('calcio', 'calcio', 'm', { countable: false, tags: ['pallone', 'giocare a calcio', 'porta', 'calciare', 'calcetto'] }),
  N('gol', 'gol', 'm', { plural: 'gol', invariable: true, synonyms: ['goal'], tags: ['rete', 'porta', 'segnare', 'calcio'] }),
  N('medaglia', 'medaglia', 'f', { plural: 'medaglie', tags: ['premio', 'vincere', 'bravo', 'coraggio'] }),

  // Celebrations and fun
  N('festa', 'festa', 'f', { plural: 'feste', tags: ['party', 'festeggiare', 'palloncini', 'compleanno'] }),
  N('compleanno', 'compleanno', 'm', { plural: 'compleanni', tags: ['auguri', 'buon compleanno', 'torta', 'candeline'] }),
  N('sorpresa', 'sorpresa', 'f', { plural: 'sorprese', tags: ['regalo', 'ovetto', 'scoprire', 'sorpreso'] }),
  N('natale', 'Natale', 'm', { plural: 'Natali', tags: ['albero di Natale', 'buon Natale', 'regali', 'festa', 'dicembre'] }),
  N('barzelletta', 'barzelletta', 'f', { plural: 'barzellette', tags: ['ridere', 'scherzo', 'battuta', 'raccontare'] }),
];
