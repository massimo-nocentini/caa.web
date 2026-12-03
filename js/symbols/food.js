// Food & meals category ("Cibo"): original black & white line pictograms.
// Every drawing is made here from scratch with the shared kit primitives
// (no imagery copied from existing AAC sets). Objects rest on GROUND (92)
// or float centred; the top-left / top-right corners stay light for the
// tense arrows added by render.js.
import { GROUND, r1, path, circle, ellipse, line, polyline, rect, drop, star, motionLines } from './kit.js';

const G = GROUND;
const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const NOSTROKE_W = 'fill="#fff" stroke="none"';

// ───────────────────────────── local helpers ─────────────────────────────

/** Rotate markup around (cx, cy) (rotation is the only transform we allow). */
const rot = (svg, a, cx, cy) => `<g transform="rotate(${r1(a)} ${r1(cx)} ${r1(cy)})">${svg}</g>`;

/** Point on a circle/ellipse. */
const pt = (cx, cy, r, deg, ry = r) => [cx + Math.cos(deg * Math.PI / 180) * r, cy + Math.sin(deg * Math.PI / 180) * ry];

/** Outlined tube (straw, bone, stick): black pass + white pass, visible outline = 3.5. */
const tube = (pts, w) => polyline(pts, `stroke-width="${r1(w + 7)}"`) + polyline(pts, `stroke="#fff" stroke-width="${r1(w)}"`);

/** Wavy steam line going up from (x, y), height h. */
const steam = (x, y, h = 20, amp = 4) =>
  path(['M', [x, y], 'Q', [x - amp, y - h / 4], [x, y - h / 2], 'T', [x, y - h]]);

/** Three steam lines centred on x. */
const steams = (x, y, h = 18, gap = 11) => steam(x - gap, y, h * 0.8) + steam(x, y - 3, h) + steam(x + gap, y, h * 0.8);

/** Tapered handle (paddle) hanging down from (x, y0) to y1: narrow at the neck, wide at the end. */
function paddle(x, y0, y1, nw, ew, attrs = W) {
  const n = nw / 2, e = ew / 2;
  return path(['M', [x - n, y0], 'L', [x - e, y1 - e], 'Q', [x - e, y1], [x, y1], 'Q', [x + e, y1], [x + e, y1 - e], 'L', [x + n, y0], 'Z'], attrs);
}

/** Vertical fork, tines up; (x, top) = tine tips, total length len, head width w.
 *  Wide heads get 4 tines, narrow ones 3 (stays legible at small sizes). */
function fork(x, top, len = 70, w = 14) {
  const h = w / 2, tl = w * 0.85, neck = top + w * 1.4;
  const n = w >= 16 ? 4 : 3;
  const head = path(['M', [x - h, top], 'L', [x - h, top + tl], 'Q', [x - h, neck], [x, neck], 'Q', [x + h, neck], [x + h, top + tl], 'L', [x + h, top]], W);
  let tines = '';
  for (let i = 1; i < n - 1; i++) { const tx = x - h + (w * i) / (n - 1); tines += line(tx, top, tx, top + tl + 1); }
  return paddle(x, neck - 1, top + len, w * 0.22, w * 0.42) + head + tines;
}

/** Vertical spoon, bowl up; (x, top) = bowl tip. */
function spoon(x, top, len = 70, w = 18) {
  const bh = w * 1.35;
  return rect(x - w * 0.2, top + bh * 0.9, w * 0.4, len - bh * 0.9, w * 0.2, W) + ellipse(x, top + bh / 2, w / 2, bh / 2, W);
}

/** Vertical table knife, blade up (cutting edge on the right, small serration),
 *  solid black handle with two rivets so it never reads as a pen; (x, top) = blade tip. */
function knife(x, top, len = 70, w = 12) {
  const bl = len * 0.55, h = w / 2;
  const blade = path(['M', [x - h, top + bl], 'L', [x - h, top + w * 0.55], 'Q', [x - h, top], [x + h * 0.1, top],
    'C', [x + h * 1.05, top + bl * 0.15], [x + h, top + bl * 0.45], [x + h, top + bl], 'Z'], W);
  const teeth = w >= 14 ? [0.55, 0.68, 0.81].map(t => line(x + h, top + bl * t, x + h - w * 0.2, top + bl * t + w * 0.12)).join('') : '';
  const hw = w * 0.78, hy = top + bl + Math.max(2, w * 0.12);
  const handle = rect(x - hw / 2, hy, hw, top + len - hy, hw / 2, K);
  const rivets = w >= 14 ? [0.35, 0.68].map(t => circle(x, hy + (top + len - hy) * t, w * 0.09 + 0.4, NOSTROKE_W)).join('') : '';
  return blade + teeth + handle + rivets;
}

/** Plate in 3/4 view centred at (cx, cy): rim + well. */
const plate = (cx, cy, rx, ry) => ellipse(cx, cy, rx, ry, W) + ellipse(cx, cy - ry * 0.08, rx * 0.66, ry * 0.58);

/** Juice box (brick) with straw; front face x0..x0+w, y0..y1. */
function juiceBox(x0, y0, w, y1, { fruit = true } = {}) {
  const d = w * 0.28, dy = d * 0.6;
  const x1 = x0 + w;
  const straw = tube([[x0 + w * 0.62, y0 - dy * 0.4], [x0 + w * 0.62, y0 - w * 0.45], [x0 + w * 0.78, y0 - w * 0.62]], w * 0.09);
  const box = path(['M', [x0, y0], 'L', [x1, y0], 'L', [x1, y1], 'L', [x0, y1], 'Z'], W)
    + path(['M', [x0, y0], 'L', [x0 + d, y0 - dy], 'L', [x1 + d, y0 - dy], 'L', [x1, y0], 'Z'], W)
    + path(['M', [x1, y0], 'L', [x1 + d, y0 - dy], 'L', [x1 + d, y1 - dy], 'L', [x1, y1], 'Z'], W);
  let f = '';
  if (fruit) {
    const cx = x0 + w / 2, cy = y0 + (y1 - y0) * 0.55, r = w * 0.3;
    f = circle(cx, cy, r, W) + [0, 60, 120].map(a => line(...pt(cx, cy, r, a), ...pt(cx, cy, r, a + 180))).join('');
  }
  return straw + box + f;
}

/** Cartoon apple centred at (cx, cy), half-width r. */
function apple(cx, cy, r, { leaf = true } = {}) {
  const s = r / 32;
  const P = (x, y) => [cx + x * s, cy + y * s];
  const body = path(['M', P(0, -22), 'C', P(-10, -30), P(-32, -28), P(-32, -2), 'C', P(-32, 22), P(-16, 36), P(-6, 34),
    'Q', P(0, 32), P(6, 34), 'C', P(16, 36), P(32, 22), P(32, -2), 'C', P(32, -28), P(10, -30), P(0, -22), 'Z'], W);
  const stem = path(['M', P(0, -22), 'Q', P(0, -32), P(4, -40)]);
  const lf = leaf ? path(['M', P(3, -32), 'Q', P(14, -44), P(26, -40), 'Q', P(16, -28), P(3, -32), 'Z'], W) : '';
  const shine = path(['M', P(-22, -4), 'Q', P(-22, -16), P(-12, -20)]);
  return body + stem + lf + shine;
}

/** Banana: crescent from (x0,y0) (stalk) to tip, sized by s (1 ≈ 68 wide). */
function banana(x, y, s = 1, a = 0) {
  const P = (px, py) => [x + px * s, y + py * s];
  const stalk = path(['M', P(17, -18), 'L', P(20, -31), 'L', P(28, -31), 'L', P(28, -16), 'Z'], W);
  const body = path(['M', P(28, -18), 'C', P(32, 12), P(4, 30), P(-34, 14), 'C', P(-36, 11), P(-34, 9), P(-31, 9),
    'C', P(-6, 12), P(12, 2), P(17, -20), 'Z'], W);
  const ridge = path(['M', P(23, -14), 'C', P(24, 6), P(4, 20), P(-24, 15)]);
  const tip = circle(...P(-33.5, 11.5), 2.2 * s + 0.6, DOT);
  const b = stalk + body + ridge + tip;
  return a ? rot(b, a, x, y) : b;
}

/** Pear: bottom at (cx, bottom), height h. */
function pear(cx, bottom, h = 70, { leaf = true } = {}) {
  const s = h / 70;
  const P = (x, y) => [cx + x * s, bottom - 70 * s + y * s];
  const body = path(['M', P(0, 2), 'C', P(-10, 2), P(-10, 18), P(-14, 26), 'C', P(-26, 36), P(-28, 48), P(-24, 58),
    'C', P(-20, 68), P(-8, 70), P(0, 70), 'C', P(8, 70), P(20, 68), P(24, 58), 'C', P(28, 48), P(26, 36), P(14, 26),
    'C', P(10, 18), P(10, 2), P(0, 2), 'Z'], W);
  const stem = path(['M', P(0, 2), 'Q', P(0, -6), P(5, -12)]);
  const lf = leaf ? path(['M', P(3, -6), 'Q', P(12, -16), P(22, -12), 'Q', P(14, -2), P(3, -6), 'Z'], W) : '';
  return body + stem + lf + path(['M', P(-16, 52), 'Q', P(-16, 42), P(-10, 38)]);
}

/** Orange cut in half (6 crisp segments, stays legible at 56px & plural), centred at (cx, cy). */
const halfOrange = (cx, cy, r) => circle(cx, cy, r, W) + circle(cx, cy, r * 0.76)
  + [0, 60, 120].map(a => line(...pt(cx, cy, r * 0.74, a), ...pt(cx, cy, r * 0.74, a + 180))).join('');

/** Carrot pointing down, top centre (x, y), length len, rotated by a.
 *  Open fanned leafy fronds stay crisp at small sizes instead of fusing into a blob. */
function carrot(x, y, len = 70, a = 0) {
  const w = len * 0.18;
  const tip = [x, y + len];
  const c = path(['M', [x - w, y], 'Q', [x - w * 0.9, y + len * 0.55], tip, 'Q', [x + w * 0.9, y + len * 0.55], [x + w, y], 'Q', [x, y - w * 0.35], [x - w, y], 'Z'], W)
    + line(x - w * 0.78, y + len * 0.25, x - w * 0.18, y + len * 0.27)
    + line(x + w * 0.65, y + len * 0.46, x + w * 0.1, y + len * 0.48)
    + line(x - w * 0.48, y + len * 0.65, x - w * 0.05, y + len * 0.67);
  const lv = len * 0.25;
  const leaves = path(['M', [x, y - 1], 'Q', [x - lv * 0.1, y - lv * 0.6], [x, y - lv * 1.05]])
    + path(['M', [x - w * 0.2, y - 1], 'Q', [x - lv * 0.45, y - lv * 0.55], [x - lv * 0.78, y - lv * 0.85]])
    + path(['M', [x + w * 0.2, y - 1], 'Q', [x + lv * 0.45, y - lv * 0.55], [x + lv * 0.78, y - lv * 0.85]]);
  const g = leaves + c;
  return a ? rot(g, a, x, y + len / 2) : g;
}

/** Open pea pod lying from (x0, y0) to (x1, y1): back half of the shell, a row of round peas,
 *  then the front half of the shell hiding their lower part. */
function peaPod(x0, y0, x1, y1, n = 4) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const Q = (t, o) => [x0 + dx * t + nx * o, y0 + dy * t + ny * o];
  const w = L * 0.22, pr = (L * 0.78) / (2 * n);
  const back = path(['M', Q(0, 0), 'Q', Q(0.5, -w * 0.9), Q(1, 0), 'Z'], W);
  const peas = Array.from({ length: n }, (_, i) => circle(...Q(0.12 + (0.76 * (i + 0.5)) / n, -pr * 0.34), pr, W)).join('');
  const front = path(['M', Q(0, 0), 'C', Q(0.2, w * 1.1), Q(0.8, w * 1.1), Q(1, 0), 'Q', Q(0.5, w * 0.35), Q(0, 0), 'Z'], W);
  const stalk = path(['M', Q(0, 0), 'Q', Q(-0.05, -w * 0.4), Q(-0.1, -w * 0.25)]);
  return back + peas + front + stalk;
}

/** Tomato centred at (cx, cy), radius ≈ r: round body, star-shaped green top, little stem, shine. */
function tomato(cx, cy, r) {
  const k = r / 36, P = (x, y) => [cx + (x - 50) * k, cy + (y - 58) * k];
  const body = path(['M', P(50, 30), 'C', P(30, 24), P(12, 38), P(14, 58), 'C', P(16, 80), P(34, 88), P(50, 88), 'C', P(66, 88), P(84, 80), P(86, 58), 'C', P(88, 38), P(70, 24), P(50, 30), 'Z'], W);
  return body + star(...P(50, 31), 14 * k, { n: 5, inner: 0.32 }) + path(['M', P(50, 28), 'L', P(50, 18)]) + path(['M', P(24, 52), 'Q', P(24, 42), P(32, 38)]);
}

/** Glass (tumbler) 3/4 view: top rim centred (cx, top) half-width a, bottom at y=bot. */
function glass(cx, top, a, bot, { water = null } = {}) {
  const b = a * 0.74, ry = a * 0.2;
  let s = path(['M', [cx - a, top], 'L', [cx - b, bot - ry * 0.4], 'Q', [cx, bot + ry * 0.9], [cx + b, bot - ry * 0.4], 'L', [cx + a, top], 'Z'], W);
  if (water != null) {
    const t = (water - top) / (bot - top), hw = a - (a - b) * t;
    s += path(['M', [cx - hw, water], 'Q', [cx - hw / 2, water - 5], [cx, water], 'T', [cx + hw, water]]);
    const y2 = water + (bot - water) * 0.45, hw2 = (a - (a - b) * ((y2 - top) / (bot - top))) * 0.5;
    s += path(['M', [cx - hw2, y2], 'Q', [cx - hw2 / 2, y2 - 3.5], [cx, y2], 'T', [cx + hw2, y2]]);
  } else {
    s += line(cx - a * 0.55, top + (bot - top) * 0.2, cx - b * 0.55, top + (bot - top) * 0.62);
  }
  return s + ellipse(cx, top, a, ry, W);
}

/** Mug (tazza): body x0..x1, top..bot, handle on the right. */
function mug(x0, top, x1, bot) {
  const w = x1 - x0, ry = w * 0.12, h = bot - top;
  const handle = path(['M', [x1 - 2, top + h * 0.2], 'C', [x1 + w * 0.42, top + h * 0.12], [x1 + w * 0.42, top + h * 0.72], [x1 - 2, top + h * 0.66]], `stroke-width="${r1(Math.max(7, w * 0.17))}"`)
    + path(['M', [x1 - 2, top + h * 0.2], 'C', [x1 + w * 0.42, top + h * 0.12], [x1 + w * 0.42, top + h * 0.72], [x1 - 2, top + h * 0.66]], `stroke="#fff" stroke-width="${r1(Math.max(7, w * 0.17) - 7)}"`);
  const body = path(['M', [x0, top], 'L', [x0, bot - ry], 'Q', [x0 + w / 2, bot + ry], [x1, bot - ry], 'L', [x1, top], 'Z'], W);
  return handle + body + ellipse(x0 + w / 2, top, w / 2, ry, W);
}

/** Cornetto (croissant) centred at (cx, cy), width ≈ 68*s: plump 3-roll crescent
 *  with curved inward-tucked horns and two bold roll seams (crisp at 56px & plural). */
function croissant(cx, cy, s = 1) {
  const P = (x, y) => [cx + x * s, cy + y * s];
  const body = path([
    'M', P(-30, 14),
    'C', P(-35, -4), P(-24, -18), P(-13, -17),
    'C', P(-6, -26), P(6, -26), P(13, -17),
    'C', P(24, -18), P(35, -4), P(30, 14),
    'C', P(26, 17), P(20, 12), P(17, 5),
    'Q', P(0, -4), P(-17, 5),
    'C', P(-20, 12), P(-26, 17), P(-30, 14), 'Z',
  ], W);
  const seams = path(['M', P(-13, -17), 'Q', P(-16, -5), P(-12, 3)])
    + path(['M', P(13, -17), 'Q', P(16, -5), P(12, 3)]);
  return body + seams;
}

/** Sandwich (panino) centred at (cx, cy), width 2*a. */
function sandwich(cx, cy, a) {
  const k = a / 34;
  const P = (x, y) => [cx + x * k, cy + y * k];
  const bottom = path(['M', P(-34, 6), 'L', P(34, 6), 'Q', P(34, 18), P(24, 18), 'L', P(-24, 18), 'Q', P(-34, 18), P(-34, 6), 'Z'], W);
  // filling: a wavy slice of ham / lettuce hanging over the edges
  const fill = path(['M', P(-38, 4), 'Q', P(-32, -2), P(-26, 4), 'T', P(-14, 4), 'T', P(-2, 4), 'T', P(10, 4), 'T', P(22, 4), 'T', P(34, 4), 'Q', P(38, 6), P(38, 9),
    'Q', P(30, 12), P(22, 8), 'Q', P(14, 12), P(6, 8), 'Q', P(-2, 12), P(-10, 8), 'Q', P(-18, 12), P(-26, 8), 'Q', P(-34, 12), P(-38, 4), 'Z'], W);
  const top = path(['M', P(-34, 0), 'C', P(-34, -26), P(34, -26), P(34, 0), 'Z'], W);
  const seeds = [[-14, -11, -20], [0, -15, 0], [14, -11, 20], [-6, -6, -8], [8, -6, 10]].map(([x, y, a2]) => rot(ellipse(...P(x, y), 1.4 * k + 0.4, 2.6 * k + 0.4, DOT), a2, ...P(x, y))).join('');
  return bottom + fill + top + seeds;
}

/** Sun at (cx, cy), radius r: crisp, well-spaced rays that stay legible at 56px and in plural. */
const sun = (cx, cy, r) => circle(cx, cy, r, W)
  + [0, 45, 90, 135, 180, 225, 270, 315].map(a => line(...pt(cx, cy, r + 3.8, a), ...pt(cx, cy, r + 7.5, a))).join('');

/** Crescent moon centred at (cx, cy), radius r (opening to the right). */
const moon = (cx, cy, r) => path(['M', [cx + r * 0.3, cy - r * 0.95], 'A', `${r1(r)} ${r1(r)} 0 1 0 ${r1(cx + r * 0.3)} ${r1(cy + r * 0.95)}`,
  'A', `${r1(r * 0.78)} ${r1(r * 0.78)} 0 1 1 ${r1(cx + r * 0.3)} ${r1(cy - r * 0.95)}`, 'Z'], W);

/** Compact, outline-only plate + simplified fork (left) + outline knife (right) for meal times.
 *  Tight footprint keeps pranzo & cena crisp at 56px and uncluttered when doubled for plural. */
function mealSet(cy = 72) {
  const fx = 21, fTop = cy - 18, fBot = cy + 16;
  const f = path(['M', [fx - 5, fTop], 'L', [fx - 5, fTop + 10], 'Q', [fx - 5, fTop + 15.5], [fx, fTop + 15.5],
    'Q', [fx + 5, fTop + 15.5], [fx + 5, fTop + 10], 'L', [fx + 5, fTop]], W)
    + line(fx, fTop, fx, fTop + 11)
    + line(fx, fTop + 15.5, fx, fBot);
  const kx = 79, kTop = cy - 18, kBot = cy + 16;
  const k = path(['M', [kx - 3.2, kTop + 19], 'L', [kx - 3.2, kTop + 5], 'Q', [kx - 3.2, kTop], [kx + 1, kTop],
    'C', [kx + 4.8, kTop + 4], [kx + 4.4, kTop + 12], [kx + 4.4, kTop + 19], 'Z'], W)
    + line(kx, kTop + 19, kx, kBot);
  const p = ellipse(50, cy + 3, 20, 11.5, W) + ellipse(50, cy + 2.5, 11.5, 6.2);
  return f + k + p;
}

// ───────────────────────────── drawings ─────────────────────────────

const ACQUA = glass(50, 42, 26, G, { water: 56 }) + drop(50, 22, 26);

const LATTE = (() => {
  // gable-top carton, front view, with cow spots (milk cue)
  const body = rect(28, 38, 44, G - 38, 2, W);
  const roof = path(['M', [28, 38], 'L', [36, 20], 'L', [64, 20], 'L', [72, 38], 'Z'], W) + rect(36, 13, 28, 7, 1, W);
  const spots = path(['M', [34, 50], 'Q', [44, 44], [46, 54], 'Q', [44, 62], [36, 60], 'Q', [31, 56], [34, 50], 'Z'], K)
    + path(['M', [56, 66], 'Q', [66, 60], [68, 70], 'Q', [68, 80], [58, 78], 'Q', [52, 72], [56, 66], 'Z'], K)
    + path(['M', [36, 76], 'Q', [42, 74], [42, 80], 'Q', [40, 85], [35, 83], 'Q', [33, 79], [36, 76], 'Z'], K)
    + circle(60, 48, 3, DOT);
  return body + roof + spots;
})();

const SUCCO = juiceBox(28, 36, 36, G);

const TE = (() => {
  const saucer = ellipse(50, 86, 38, 6, W);
  const handle = path(['M', [70, 56], 'C', [86, 52], [86, 74], [64, 74]], 'stroke-width="9"') + path(['M', [70, 56], 'C', [86, 52], [86, 74], [64, 74]], 'stroke="#fff" stroke-width="2"');
  const cup = path(['M', [24, 50], 'L', [76, 50], 'Q', [74, 84], [50, 84], 'Q', [26, 84], [24, 50], 'Z'], W) + ellipse(50, 50, 26, 5.5, W);
  // tea-bag string comes out of the cup, over the rim, and the tag hangs on the outside of the cup
  const tag = path(['M', [40, 50], 'Q', [32, 44], [30, 52], 'L', [31, 60]]) + rect(25, 60, 12, 13, 1.5, W) + circle(31, 66.5, 2.2, DOT);
  return saucer + handle + cup + tag + steams(56, 40, 22, 11);
})();

const PANE = (() => {
  // scored loaf behind, a big slice of bread in front (crust + crumb)
  const loaf = path(['M', [8, G], 'C', [4, 64], [20, 46], [38, 46], 'C', [54, 46], [64, 58], [64, G], 'Z'], W)
    + path(['M', [16, 68], 'Q', [20, 62], [26, 58]]) + path(['M', [26, 74], 'Q', [32, 66], [38, 62]]);
  const slice = path(['M', [46, G], 'L', [46, 56], 'C', [36, 54], [36, 38], [48, 36], 'C', [52, 26], [78, 26], [82, 36],
    'C', [94, 38], [94, 54], [84, 56], 'L', [84, G], 'Z'], W);
  const crust = path(['M', [52, 86], 'L', [52, 51], 'C', [44, 49], [44, 43], [52, 42], 'C', [56, 34], [74, 34], [78, 42],
    'C', [86, 43], [86, 49], [78, 51], 'L', [78, 86], 'Z']);
  const holes = [[60, 50], [70, 58], [62, 68], [72, 76], [60, 80]].map(([x, y]) => circle(x, y, 1.8, DOT)).join('');
  return loaf + slice + crust + holes;
})();

const PASTA = (() => {
  // plate of spaghetti: a heap of long tangled strands, a fork stuck in it with spaghetti coiled round it
  const dish = ellipse(50, 82, 44, 10, W);
  const heap = path(['M', [14, 81], 'C', [14, 62], [32, 52], [50, 52], 'C', [68, 52], [86, 62], [86, 81], 'Q', [50, 88], [14, 81], 'Z'], W);
  // long S-shaped noodles crossing each other in different directions
  const strands = [
    ['M', [18, 74], 'C', [30, 58], [40, 82], [54, 66], 'S', [74, 70], [82, 62]],
    ['M', [22, 66], 'C', [34, 74], [44, 56], [58, 74], 'S', [76, 80], [84, 74]],
    ['M', [28, 82], 'C', [36, 70], [48, 86], [60, 78], 'S', [72, 64], [76, 58]],
  ].map(q => path(q)).join('');
  const hang = path(['M', [18, 78], 'Q', [11, 83], [15, 89]]) + path(['M', [82, 78], 'Q', [90, 81], [86, 88]]);
  const f = rot(fork(50, 58, 56, 13), 200, 50, 58);
  // spaghetti coiled round the fork: three loops of a spring where it enters the heap
  const coil = [0, 1, 2].map(i => {
    const c = [49 + i * 2.2, 56 - i * 6];
    return path(['M', [c[0] - 9, c[1] + 1], 'Q', [c[0], c[1] + 6], [c[0] + 9, c[1] - 2]], 'stroke-width="3.2"');
  }).join('');
  return dish + heap + strands + hang + f + coil;
})();

const PIZZA = (() => {
  const c = [46, 56], R = 36, cr = 29;
  const body = path(['M', c, 'L', pt(...c, R, 0), 'A', `${R} ${R} 0 1 1 ${r1(pt(...c, R, -60)[0])} ${r1(pt(...c, R, -60)[1])}`, 'Z'], W)
    + path(['M', pt(...c, cr, 0), 'A', `${cr} ${cr} 0 1 1 ${r1(pt(...c, cr, -60)[0])} ${r1(pt(...c, cr, -60)[1])}`]);
  const cuts = [60, 120, 180, 240].map(a => line(...c, ...pt(...c, cr, a))).join('');
  const o = [7, -4.5], cs = [c[0] + o[0], c[1] + o[1]];
  const slice = path(['M', cs, 'L', pt(...cs, R, -60), 'A', `${R} ${R} 0 0 1 ${r1(pt(...cs, R, 0)[0])} ${r1(pt(...cs, R, 0)[1])}`, 'Z'], W)
    + path(['M', pt(...cs, cr, -60), 'A', `${cr} ${cr} 0 0 1 ${r1(pt(...cs, cr, 0)[0])} ${r1(pt(...cs, cr, 0)[1])}`]);
  const dots = [[30, 0], [90, 18], [150, 0], [210, 18], [270, 0], [330, -6]].map(([a, dr]) => {
    const p = a === 330 ? pt(...cs, 18, a) : pt(...c, 18 + dr * 0, a);
    return circle(...p, 4.6, K);
  }).join('') + [60, 180, 300].map(a => circle(...pt(...c, 8, a + 30), 2.2, DOT)).join('');
  return body + cuts + slice + dots;
})();

const RISO = (() => {
  const mound = path(['M', [20, 56], 'C', [22, 34], [38, 28], [50, 28], 'C', [62, 28], [78, 34], [80, 56], 'Z'], W);
  const grains = [[34, 46, 30], [44, 38, -20], [56, 40, 40], [66, 48, -30], [50, 50, 10], [38, 54, -40], [62, 56, 20], [50, 35, 70], [28, 52, 80], [72, 52, 70]]
    .map(([x, y, a]) => rot(ellipse(x, y, 3.6, 1.8, K), a, x, y)).join('');
  const bowl = path(['M', [14, 56], 'L', [86, 56], 'Q', [84, 84], [50, 84], 'Q', [16, 84], [14, 56], 'Z'], W) + rect(38, 84, 24, G - 84, 2, W);
  return mound + grains + bowl;
})();

const MINESTRA = (() => {
  const dish = ellipse(50, 66, 44, 18, W) + ellipse(50, 64, 32, 11.5);
  const bits = [[38, 63, 's'], [50, 68, 'c'], [60, 61, 's'], [44, 70, 'c'], [64, 68, 'c'], [36, 68, 'c']].map(([x, y, k]) => (k === 's'
    ? rect(x - 2.5, y - 2.5, 5, 5, 0.8, DOT) : circle(x, y, 2.6, DOT))).join('');
  const sp = rot(spoon(76, 30, 46, 14), 32, 76, 60);
  return dish + bits + sp + steams(46, 44, 20, 11);
})();

const BRODO = (() => {
  // pot with two handles, liquid surface and steam
  const handles = rect(10, 50, 14, 7, 3.5, W) + rect(76, 50, 14, 7, 3.5, W);
  const pot = path(['M', [20, 46], 'L', [20, 84], 'Q', [20, G], [28, G], 'L', [72, G], 'Q', [80, G], [80, 84], 'L', [80, 46], 'Z'], W);
  const rim = ellipse(50, 46, 31, 7, W) + path(['M', [24, 47], 'Q', [37, 43], [50, 47], 'T', [76, 47]]);
  return handles + pot + rim + steams(50, 34, 22, 13);
})();

const CARNE = (() => {
  // classic thick bone-in T-bone steak (no plate, never confused with soap on a dish):
  // asymmetric organic bone hugging the upper waist + crisp outer fat edge + 3D thickness
  const side = path([
    'M', [12, 54], 'L', [12, 66],
    'C', [12, 82], [30, 86], [46, 80],
    'C', [56, 77], [68, 84], [80, 78],
    'C', [87, 74], [90, 66], [90, 58],
    'L', [90, 46], 'Z',
  ], W);
  const top = path([
    'M', [12, 54],
    'C', [10, 36], [26, 22], [44, 25],
    'C', [52, 26], [56, 30], [66, 28],
    'C', [80, 26], [92, 36], [90, 49],
    'C', [88, 61], [74, 68], [60, 65],
    'C', [51, 63], [46, 67], [36, 70],
    'C', [20, 74], [13, 66], [12, 54], 'Z',
  ], W);
  // organic T-bone anchored near the upper waist, tapering down between sirloin & tenderloin
  const tbone = path([
    'M', [44, 26],
    'C', [51, 27], [58, 30], [66, 29],
    'Q', [68, 33], [63, 35],
    'Q', [56, 35], [55, 40],
    'L', [52, 58],
    'Q', [51, 62], [47, 61],
    'Q', [44, 60], [45, 56],
    'L', [47, 38],
    'Q', [47, 33], [41, 32],
    'Q', [38, 29], [44, 26], 'Z',
  ], W);
  // crisp fat rim on left lobe + two minimal meat-grain strokes
  const detail = path(['M', [19, 53], 'C', [18, 41], [28, 32], [38, 33]])
    + path(['M', [24, 57], 'Q', [31, 52], [38, 56]])
    + path(['M', [62, 48], 'Q', [70, 45], [78, 49]]);
  return rot(side + top + tbone + detail, -6, 50, 54);
})();

const PESCE = (() => {
  const body = path(['M', [12, 54], 'C', [26, 30], [52, 28], [68, 48], 'L', [88, 32], 'Q', [82, 54], [88, 76], 'L', [68, 60], 'C', [52, 80], [26, 78], [12, 54], 'Z'], W);
  const fin = path(['M', [34, 37], 'Q', [44, 22], [56, 36]], W);
  const gill = path(['M', [32, 42], 'Q', [38, 54], [32, 66]]);
  const eye = circle(23, 50, 3.6, DOT);
  const scales = path(['M', [44, 48], 'Q', [48, 52], [44, 56]]) + path(['M', [52, 46], 'Q', [56, 52], [52, 58]]);
  return fin + body + gill + eye + scales;
})();

const UOVO = (() => {
  // egg standing in an egg cup
  const egg = path(['M', [50, 10], 'C', [66, 10], [74, 38], [74, 52], 'C', [74, 62], [66, 68], [50, 68], 'C', [34, 68], [26, 62], [26, 52], 'C', [26, 38], [34, 10], [50, 10], 'Z'], W)
    + path(['M', [35, 42], 'Q', [36, 30], [41, 23]]);
  const cup = path(['M', [28, 54], 'L', [72, 54], 'C', [72, 68], [62, 76], [50, 76], 'C', [38, 76], [28, 68], [28, 54], 'Z'], W)
    + rect(45, 75, 10, 8, 0, W) + path(['M', [32, G], 'Q', [32, 82], [50, 82], 'Q', [68, 82], [68, G], 'Z'], W);
  return egg + cup;
})();

const FORMAGGIO = (() => {
  const top = path(['M', [12, 58], 'L', [66, 30], 'L', [88, 44], 'Z'], W);
  const front = path(['M', [12, 58], 'L', [88, 44], 'L', [88, 80], 'L', [12, 86], 'Z'], W);
  const holes = circle(34, 70, 6) + circle(60, 64, 4.5) + circle(74, 72, 3.5) + circle(52, 78, 3) + ellipse(60, 42, 5, 2.4) + circle(24, 76, 2.6);
  return top + front + holes;
})();

const PROSCIUTTO = (() => {
  // two wide, thin, gently wavy slices of ham fanned flat on a shallow 3/4-view plate:
  // high viewing angle shows the flat thin ham-slice silhouettes & outer fat rim (never puffy bread domes)
  const dish = ellipse(50, 62, 44, 26, W);
  // back-left thin slice lying flat on the plate
  const s1 = path([
    'M', [15, 58],
    'C', [13, 44], [26, 33], [44, 34],
    'C', [56, 35], [64, 42], [62, 52],
    'C', [59, 62], [44, 66], [30, 66],
    'Q', [18, 66], [15, 58], 'Z',
  ], W)
    // thin outer fat rim hugging the top-left curve
    + path(['M', [21, 56], 'C', [20, 46], [29, 40], [44, 40]]);
  // front-right thin slice overlapping, gently ruffled/wavy edge + subtle curled corner showing thinness
  const s2Curl = path(['M', [44, 77], 'Q', [56, 84], [70, 78]], W);
  const s2 = path([
    'M', [29, 66],
    'C', [30, 52], [46, 44], [64, 45],
    'C', [78, 46], [86, 54], [84, 65],
    'C', [82, 74], [70, 74], [58, 77],
    'C', [46, 80], [28, 76], [29, 66], 'Z',
  ], W)
    // signature thin fat rim hugging the curved outer right/top edge
    + path(['M', [50, 51], 'C', [66, 50], [77, 54], [77, 64]])
    // delicate wavy marbling lines (distinct from an egg yolk)
    + path(['M', [40, 66], 'Q', [49, 61], [58, 66]])
    + path(['M', [52, 71], 'Q', [61, 67], [68, 70]]);
  return dish + s1 + s2Curl + s2;
})();

const MELA = apple(50, 57, 34);

const BANANA = banana(52, 58, 1.15, -8);

const PERA = pear(50, G, 70);

const ARANCIA = (() => {
  const cx = 40, cy = 50, r = 30;
  const whole = circle(cx, cy, r, W) + [[30, 40], [46, 36], [36, 58], [52, 54], [26, 54], [44, 70]].map(([x, y]) => circle(x, y, 1.6, DOT)).join('')
    + path(['M', [cx, cy - r], 'Q', [cx + 8, cy - r - 12], [cx + 18, cy - r - 8], 'Q', [cx + 10, cy - r + 2], [cx, cy - r], 'Z'], W);
  return whole + halfOrange(70, 72, 20);
})();

const FRAGOLA = (() => {
  const body = path(['M', [50, 90], 'C', [28, 84], [14, 56], [20, 42], 'C', [24, 32], [38, 30], [50, 34], 'C', [62, 30], [76, 32], [80, 42], 'C', [86, 56], [72, 84], [50, 90], 'Z'], W);
  const seeds = [[36, 48], [50, 50], [64, 48], [30, 60], [43, 62], [57, 62], [70, 60], [38, 74], [50, 76], [62, 74], [50, 86 - 4]]
    .map(([x, y]) => rot(ellipse(x, y, 1.5, 2.6, DOT), 0, x, y)).join('');
  const leaves = path(['M', [50, 36], 'L', [30, 32], 'L', [40, 28], 'L', [34, 20], 'L', [46, 24], 'L', [50, 16], 'L', [54, 24], 'L', [66, 20], 'L', [60, 28], 'L', [70, 32], 'Z'], W);
  const stem = path(['M', [50, 22], 'Q', [50, 12], [56, 8]]);
  return body + seeds + stem + leaves;
})();

const FRUTTA = (() => {
  // airy fruit bowl with three distinct, non-colliding silhouettes: apple, banana, and grapes
  const ap = path(['M', [30, 32], 'C', [24, 28], [14, 32], [14, 45], 'C', [14, 58], [22, 66], [30, 65],
    'C', [38, 66], [46, 58], [46, 45], 'C', [46, 32], [36, 28], [30, 32], 'Z'], W)
    + path(['M', [30, 32], 'Q', [30, 24], [33, 20]])
    + path(['M', [29, 25], 'Q', [22, 18], [16, 21], 'Q', [22, 28], [29, 25], 'Z'], W);
  const ban = banana(54, 42, 0.72, 18);
  const bowl = path(['M', [10, 60], 'L', [90, 60], 'Q', [86, 85], [50, 85], 'Q', [14, 85], [10, 60], 'Z'], W)
    + rect(35, 84, 30, G - 84, 3, W);
  // small crisp grape cluster draping over the front-right rim
  const grapes = [[68, 56], [78, 56], [73, 64], [82, 65], [77, 73]].map(([x, y]) => circle(x, y, 5.2, W)).join('');
  return ban + ap + bowl + grapes;
})();

// mixed vegetables: a carrot and a tomato, an open pea pod (3 bold peas) in front
const VERDURA = carrot(29, 26, 50, -14) + tomato(67, 45, 21) + peaPod(12, 74, 90, 74, 3);

const CAROTA = carrot(50, 28, 64, 0);

const PATATA = (() => {
  // bumpy whole potato (subtle irregular eye-dimples & skin speckles) + a clean halved potato
  // lying cut-face up in front-right (pure bright-white flat cut plane, rounded skin belly below)
  const whole = rot(
    path([
      'M', [12, 54],
      'C', [10, 36], [24, 24], [42, 27],
      'C', [50, 28], [56, 22], [69, 25],
      'C', [82, 27], [86, 42], [82, 56],
      'C', [78, 70], [64, 75], [48, 73],
      'C', [34, 72], [14, 71], [12, 54], 'Z',
    ], W)
    // irregular subtle potato eye-dimples & skin dots (never reading as a face)
    + path(['M', [22, 42], 'Q', [26, 39], [30, 41]])
    + path(['M', [46, 35], 'Q', [50, 38], [54, 36]])
    + path(['M', [25, 58], 'Q', [30, 60], [34, 57]])
    + circle(38, 48, 1.8, DOT) + circle(61, 38, 1.8, DOT) + circle(20, 51, 1.6, DOT),
    -14, 46, 50,
  );
  // cut half in front-right: rounded skin belly below + clean pure-white flat oval cut face
  const halfBelly = path([
    'M', [42, 71],
    'C', [44, 86], [62, 91], [76, 86],
    'C', [86, 82], [90, 72], [86, 63], 'Z',
  ], W) + circle(60, 82, 1.6, DOT) + circle(74, 79, 1.5, DOT);
  const halfCut = rot(ellipse(64, 68, 22, 11.5, W), -12, 64, 68);
  return whole + halfBelly + halfCut;
})();

const PATATINE = (() => {
  // French fries in a paper box
  const fries = [[28, 30, -10], [36, 18, -4], [44, 26, 0], [50, 14, 3], [57, 22, 6], [64, 18, 9], [71, 30, 14]]
    .map(([x, top, a]) => rot(rect(x - 3.6, top, 7.2, 56 - top + 10, 1, W), a, x, 66)).join('');
  const box = path(['M', [22, 48], 'Q', [50, 60], [78, 48], 'L', [70, G], 'L', [30, G], 'Z'], W);
  return fries + box + path(['M', [40, 72], 'Q', [50, 78], [60, 72]]);
})();

const BISCOTTO = (() => {
  const c = [50, 54], R = 34, a1 = -75, a2 = -20;
  const p1 = pt(...c, R, a1), p2 = pt(...c, R, a2);
  const m1 = pt(...c, R - 9, -60), m2 = pt(...c, R - 9, -36);
  const body = path(['M', p2, 'A', `${R} ${R} 0 1 1 ${r1(p1[0])} ${r1(p1[1])}`,
    'Q', pt(...c, R - 13, -72), m1, 'Q', pt(...c, R - 4, -48), m2, 'Q', pt(...c, R - 13, -24), p2, 'Z'], W);
  const chips = [[36, 40], [56, 46], [34, 62], [50, 70], [66, 64], [44, 52], [64, 80 - 4]].map(([x, y], i) =>
    path(['M', [x - 3.5, y + 2], 'Q', [x - 3, y - 3.5], [x + 0.5, y - 3], 'Q', [x + 4, y - 2], [x + 3.5, y + 2], 'Q', [x, y + 4], [x - 3.5, y + 2], 'Z'], DOT)).join('');
  const crumbs = circle(84, 26, 2, DOT) + circle(88, 34, 1.6, DOT);
  return body + chips + crumbs;
})();

const YOGURT = (() => {
  const s = rot(spoon(62, 10, 44, 14), 20, 62, 40);
  const pot = path(['M', [26, 40], 'L', [74, 40], 'L', [66, G], 'L', [34, G], 'Z'], W);
  const rim = rect(22, 34, 56, 8, 3, W);
  const label = line(28, 51, 72, 51) + line(32, 81, 68, 81);
  // twin cherry icon on the label (clearly fruit yogurt, never mistaken for a heart)
  const cherry = path(['M', [44, 68], 'Q', [47, 58], [51, 57], 'Q', [54, 60], [56, 68]])
    + circle(43.5, 71, 4.4, K) + circle(56.5, 71.5, 4.4, K);
  return s + pot + rim + label + cherry;
})();

const GELATO = (() => {
  const cone = path(['M', [32, 50], 'L', [68, 50], 'L', [50, G], 'Z'], W);
  const hatch = line(38, 56, 56, 80) + line(48, 54, 61, 70) + line(62, 56, 44, 80) + line(52, 54, 39, 70);
  const top = circle(50, 24, 14, W);
  const scoop = path(['M', [28, 52], 'C', [22, 44], [26, 30], [40, 30], 'C', [46, 26], [56, 26], [60, 30], 'C', [74, 30], [78, 44], [72, 52],
    'Q', [66, 50], [62, 56], 'Q', [58, 62], [55, 54], 'Q', [48, 50], [42, 54], 'Q', [34, 50], [28, 52], 'Z'], W);
  return cone + hatch + top + scoop;
})();

const TORTA = (() => {
  const plateL = ellipse(50, 86, 42, 7, W);
  const body = path(['M', [16, 48], 'L', [16, 80], 'Q', [50, 92], [84, 80], 'L', [84, 48], 'Z'], W);
  const layer = path(['M', [16, 66], 'Q', [50, 76], [84, 66]]);
  const top = ellipse(50, 48, 34, 10, W);
  const drips = path(['M', [16, 50], 'Q', [16, 60], [21, 60], 'Q', [26, 60], [26, 54], 'Q', [32, 64], [38, 57], 'Q', [44, 66], [50, 58], 'Q', [56, 66], [62, 57], 'Q', [68, 64], [74, 54], 'Q', [74, 60], [79, 60], 'Q', [84, 60], [84, 50]]);
  const cherry = circle(50, 34, 7, K) + path(['M', [51, 28], 'Q', [53, 18], [60, 14]]) + circle(47.5, 32, 1.6, 'fill="#fff" stroke="none"');
  return plateL + body + layer + top + drips + cherry;
})();

const CIOCCOLATO = (() => {
  const bar = rect(22, 16, 56, 70, 3, W);
  const sq = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) sq.push(rect(28 + c * 23, 22 + r * 21, 19, 17, 2));
  const wrap = path(['M', [18, 62], 'L', [26, 56], 'L', [34, 62], 'L', [42, 56], 'L', [50, 62], 'L', [58, 56], 'L', [66, 62], 'L', [74, 56], 'L', [82, 62], 'L', [82, G], 'L', [18, G], 'Z'], W);
  return bar + sq.join('') + wrap + line(26, 76, 74, 76);
})();

const CARAMELLA = (() => {
  const ends = path(['M', [30, 52], 'L', [7, 34], 'Q', [12, 52], [7, 70], 'Z'], W) + path(['M', [70, 52], 'L', [93, 34], 'Q', [88, 52], [93, 70], 'Z'], W)
    + line(16, 44, 28, 52) + line(16, 60, 28, 52) + line(84, 44, 72, 52) + line(84, 60, 72, 52);
  const sweet = ellipse(50, 52, 25, 20, W);
  const stripes = path(['M', [36, 37], 'Q', [43, 52], [36, 67]]) + path(['M', [50, 32], 'Q', [57, 52], [50, 72]]) + path(['M', [64, 37], 'Q', [71, 52], [64, 67]]);
  return ends + sweet + stripes;
})();

const MERENDA = (() => {
  // clean 2D juice brick (clearly a drink carton with drop & bent straw) + simplified crisp panino
  const straw = path(['M', [26, 38], 'L', [26, 26], 'L', [36, 21]]);
  const brick = rect(11, 38, 28, G - 38, 2.5, W) + line(11, 45, 39, 45) + drop(25, 69, 15);
  // simplified panino sitting cleanly on the right
  const bunBot = path(['M', [45, 79], 'L', [90, 79], 'Q', [90, G], [80, G], 'L', [55, G], 'Q', [45, G], [45, 79], 'Z'], W);
  const filling = path(['M', [43, 74], 'Q', [51, 68], [59, 74], 'T', [75, 74], 'T', [91, 74]]);
  const bunTop = path(['M', [45, 70], 'C', [45, 50], [90, 50], [90, 70], 'Z'], W);
  return straw + brick + bunBot + filling + bunTop;
})();

const COLAZIONE = mug(10, 44, 42, G) + steam(21, 35, 16, 3.5) + steam(32, 33, 18, 3.5) + croissant(71, 81, 0.72);

const PRANZO = mealSet(71) + sun(50, 31, 8.5);

const CENA = mealSet(71) + moon(50, 31, 11.5);

const PIATTO = ellipse(50, 66, 44, 20, W) + ellipse(50, 64, 29, 11.5) + path(['M', [24, 80], 'Q', [50, 90], [76, 80]]);

const BICCHIERE = glass(50, 18, 27, G);

const TAZZA = mug(18, 40, 70, G);

const CUCCHIAIO = rot(spoon(50, 10, 82, 26), 25, 50, 50);
const FORCHETTA = rot(fork(50, 10, 82, 22), 25, 50, 50);
const COLTELLO = rot(knife(50, 10, 82, 19), 25, 50, 50);

const CANNUCCIA = (() => {
  const pts = [[38, 85], [38, 38], [44, 27], [62, 16]];
  const t = tube(pts, 9);
  // accordion ridges on the bend: short lines across the tube, perpendicular to it
  const [a, b] = [pts[1], pts[2]], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const ridges = [0.15, 0.5, 0.85].map(k => {
    const cx = a[0] + dx * k, cy = a[1] + dy * k;
    return line(cx - nx * 5.5, cy - ny * 5.5, cx + nx * 5.5, cy + ny * 5.5, 'stroke-width="2.5"');
  }).join('');
  const stripes = [48, 62, 76].map(y => line(33.5, y, 42.5, y - 7)).join('');
  return t + stripes + ridges;
})();

const BIBERON = (() => {
  const teat = path(['M', [38, 38], 'C', [38, 28], [46, 28], [46, 22], 'Q', [46, 12], [50, 12], 'Q', [54, 12], [54, 22], 'C', [54, 28], [62, 28], [62, 38], 'Z'], W);
  const ring = rect(30, 36, 40, 11, 3, W);
  const body = path(['M', [33, 47], 'L', [67, 47], 'L', [67, 84], 'Q', [67, G], [59, G], 'L', [41, G], 'Q', [33, G], [33, 84], 'Z'], W);
  const marks = [58, 68, 78].map((y, i) => line(33, y, i === 1 ? 46 : 42, y)).join('');
  const milk = path(['M', [33, 62], 'Q', [41, 59], [50, 62], 'T', [67, 62]]);
  return teat + ring + body + marks + milk;
})();

const CIBO = (() => {
  // a plate with different foods: bread loaf and apple
  const dish = ellipse(50, 80, 44, 12, W);
  const loaf = path(['M', [40, 80], 'C', [38, 52], [54, 40], [66, 40], 'C', [80, 40], [92, 54], [90, 80], 'Z'], W)
    + path(['M', [58, 56], 'Q', [62, 50], [66, 46]]) + path(['M', [70, 60], 'Q', [74, 54], [78, 50]]) + path(['M', [80, 66], 'Q', [83, 61], [86, 58]]);
  return dish + loaf + apple(32, 58, 22);
})();

// extras
const PANINO = sandwich(50, 58, 38);

const POLLO = (() => {
  // roast chicken drumstick: smooth plump meat teardrop tapering cleanly onto a double-knuckle bone
  const bone = tube([[56, 60], [76, 80]], 6)
    + circle(81, 75, 5.6, W) + circle(73, 83, 5.6, W)
    + polyline([[56, 60], [77, 81]], 'stroke="#fff" stroke-width="6"');
  const meat = path([
    'M', [60, 64],
    'C', [55, 68], [46, 68], [36, 64],
    'C', [18, 56], [12, 36], [22, 22],
    'C', [32, 10], [54, 15], [63, 33],
    'C', [68, 44], [67, 57], [60, 64], 'Z',
  ], W);
  const shine = path(['M', [23, 39], 'Q', [24, 27], [34, 23]]);
  return bone + meat + shine;
})();

const POMODORO = tomato(50, 56, 36);

const UVA = (() => {
  const g = [[38, 34], [52, 34], [66, 34], [31, 47], [45, 47], [59, 47], [73, 47], [38, 60], [52, 60], [66, 60], [45, 73], [59, 73], [52, 86 - 1]]
    .map(([x, y]) => circle(x, y, 7.4, W)).join('');
  const stem = path(['M', [52, 28], 'Q', [52, 18], [46, 12]]);
  const lf = path(['M', [54, 24], 'Q', [62, 12], [76, 14], 'Q', [72, 26], [54, 24], 'Z'], W);
  return stem + lf + g;
})();

const BUDINO = (() => {
  const dish = ellipse(50, 86, 40, 7, W);
  const body = path(['M', [24, 84], 'Q', [22, 60], [30, 40], 'L', [70, 40], 'Q', [78, 60], [76, 84], 'Q', [50, 90], [24, 84], 'Z'], W);
  const caramel = path(['M', [30, 40], 'L', [70, 40], 'Q', [72, 46], [72, 52], 'Q', [68, 56], [66, 50], 'Q', [62, 54], [58, 48], 'Q', [54, 58], [48, 50], 'Q', [42, 54], [38, 48], 'Q', [33, 56], [29, 50], 'Q', [28, 46], [30, 40], 'Z'], K);
  const topE = ellipse(50, 40, 20, 5, K);
  return dish + body + caramel + topE + motionLines(50, 62, { kind: 'shake', w: 36, n: 1 });
})();

const GHIACCIOLO = (() => {
  // classic 2-flute popsicle with a clean melting drop falling off the right corner
  const stick = rect(43, 68, 14, 24, 6.5, W);
  const ice = path(['M', [30, 70], 'L', [30, 30], 'C', [30, 12], [70, 12], [70, 30], 'L', [70, 70], 'Q', [70, 73], [66, 73], 'L', [34, 73], 'Q', [30, 73], [30, 70], 'Z'], W);
  const flutes = line(43, 28, 43, 58) + line(57, 28, 57, 58);
  const melt = drop(70, 84, 12);
  return stick + ice + flutes + melt;
})();

// ───────────────────────────── entries ─────────────────────────────

const N = (id, lemma, gender, svg, extra = {}) => ({ id, lemma, pos: 'noun', category: 'food', gender, svg, ...extra });

export default [
  N('acqua', 'acqua', 'f', ACQUA, { countable: false, tags: ['bere', 'sete', 'bicchiere d\'acqua'] }),
  N('latte', 'latte', 'm', LATTE, { countable: false, tags: ['bere', 'colazione'] }),
  N('succo', 'succo', 'm', SUCCO, { plural: 'succhi', synonyms: ['succhino'], tags: ['succo di frutta', 'bere', 'spremuta'] }),
  N('te', 'tè', 'm', TE, { invariable: true, synonyms: ['thè'], tags: ['tisana', 'camomilla', 'bere'] }),
  N('pane', 'pane', 'm', PANE, { countable: false, synonyms: ['pagnotta'], tags: ['fetta', 'filone'] }),
  N('pasta', 'pasta', 'f', PASTA, { countable: false, synonyms: ['pastina', 'pastasciutta'], tags: ['spaghetti', 'maccheroni', 'penne', 'primo'] }),
  N('pizza', 'pizza', 'f', PIZZA, { plural: 'pizze', tags: ['pizzetta'] }),
  N('riso', 'riso', 'm', RISO, { countable: false, synonyms: ['risotto'], tags: ['primo'] }),
  N('minestra', 'minestra', 'f', MINESTRA, { plural: 'minestre', synonyms: ['minestrina', 'zuppa'], tags: ['minestrone', 'primo'] }),
  N('brodo', 'brodo', 'm', BRODO, { plural: 'brodi', tags: ['pentola', 'caldo'] }),
  N('carne', 'carne', 'f', CARNE, { countable: false, synonyms: ['bistecca'], tags: ['fettina', 'secondo'] }),
  N('pesce', 'pesce', 'm', PESCE, { plural: 'pesci', tags: ['secondo'] }),
  N('uovo', 'uovo', 'm', UOVO, { plural: 'uova', tags: ['frittata'] }),
  N('formaggio', 'formaggio', 'm', FORMAGGIO, { plural: 'formaggi', tags: ['mozzarella', 'parmigiano', 'formaggino'] }),
  N('prosciutto', 'prosciutto', 'm', PROSCIUTTO, { plural: 'prosciutti', tags: ['prosciutto cotto', 'prosciutto crudo', 'affettato'] }),
  N('mela', 'mela', 'f', MELA, { plural: 'mele', tags: ['frutta'] }),
  N('banana', 'banana', 'f', BANANA, { plural: 'banane', tags: ['frutta'] }),
  N('pera', 'pera', 'f', PERA, { plural: 'pere', tags: ['frutta'] }),
  N('arancia', 'arancia', 'f', ARANCIA, { plural: 'arance', tags: ['frutta', 'spremuta', 'mandarino'] }),
  N('fragola', 'fragola', 'f', FRAGOLA, { plural: 'fragole', tags: ['frutta'] }),
  N('frutta', 'frutta', 'f', FRUTTA, { countable: false, tags: ['macedonia'] }),
  N('verdura', 'verdura', 'f', VERDURA, { countable: false, synonyms: ['verdure'], tags: ['contorno', 'broccolo', 'ortaggi'] }),
  N('carota', 'carota', 'f', CAROTA, { plural: 'carote', tags: ['verdura'] }),
  N('patata', 'patata', 'f', PATATA, { plural: 'patate', tags: ['verdura', 'purè'] }),
  N('patatina', 'patatina', 'f', PATATINE, { plural: 'patatine', tags: ['patatine fritte', 'chips'] }),
  N('biscotto', 'biscotto', 'm', BISCOTTO, { plural: 'biscotti', synonyms: ['biscottino'], tags: ['colazione', 'merenda'] }),
  N('yogurt', 'yogurt', 'm', YOGURT, { invariable: true, synonyms: ['yoghurt', 'iogurt'], tags: ['merenda'] }),
  N('gelato', 'gelato', 'm', GELATO, { plural: 'gelati', tags: ['cono', 'dolce'] }),
  N('torta', 'torta', 'f', TORTA, { plural: 'torte', synonyms: ['crostata'], tags: ['dolce', 'compleanno'] }),
  N('cioccolato', 'cioccolato', 'm', CIOCCOLATO, { countable: false, synonyms: ['cioccolata'], tags: ['cioccolatino', 'dolce', 'tavoletta'] }),
  N('caramella', 'caramella', 'f', CARAMELLA, { plural: 'caramelle', tags: ['dolce', 'lecca-lecca'] }),
  N('merenda', 'merenda', 'f', MERENDA, { plural: 'merende', tags: ['spuntino', 'merendina'] }),
  N('colazione', 'colazione', 'f', COLAZIONE, { plural: 'colazioni', tags: ['mattina', 'cornetto', 'brioche'] }),
  N('pranzo', 'pranzo', 'm', PRANZO, { plural: 'pranzi', tags: ['mezzogiorno', 'pasto', 'mangiare'] }),
  N('cena', 'cena', 'f', CENA, { plural: 'cene', tags: ['sera', 'pasto', 'mangiare'] }),
  N('piatto', 'piatto', 'm', PIATTO, { plural: 'piatti', synonyms: ['piattino'], tags: ['stoviglie'] }),
  N('bicchiere', 'bicchiere', 'm', BICCHIERE, { plural: 'bicchieri', synonyms: ['bicchierino'], tags: ['bere'] }),
  N('tazza', 'tazza', 'f', TAZZA, { plural: 'tazze', synonyms: ['tazzina'], tags: ['bere'] }),
  N('cucchiaio', 'cucchiaio', 'm', CUCCHIAIO, { plural: 'cucchiai', synonyms: ['cucchiaino'], tags: ['posate'] }),
  N('forchetta', 'forchetta', 'f', FORCHETTA, { plural: 'forchette', tags: ['posate'] }),
  N('coltello', 'coltello', 'm', COLTELLO, { plural: 'coltelli', tags: ['posate', 'tagliare'] }),
  N('cannuccia', 'cannuccia', 'f', CANNUCCIA, { plural: 'cannucce', tags: ['bere'] }),
  N('biberon', 'biberon', 'm', BIBERON, { invariable: true, tags: ['latte', 'neonato', 'bottiglia'] }),
  N('cibo', 'cibo', 'm', CIBO, { plural: 'cibi', tags: ['mangiare', 'pasto', 'pappa'] }),
  // extra words useful on a paediatric ward
  N('panino', 'panino', 'm', PANINO, { plural: 'panini', synonyms: ['tramezzino'], tags: ['merenda', 'toast'] }),
  N('pollo', 'pollo', 'm', POLLO, { plural: 'polli', tags: ['coscia', 'secondo', 'carne'] }),
  N('pomodoro', 'pomodoro', 'm', POMODORO, { plural: 'pomodori', tags: ['verdura', 'insalata', 'sugo'] }),
  N('uva', 'uva', 'f', UVA, { countable: false, tags: ['frutta', 'acino', 'grappolo'] }),
  N('budino', 'budino', 'm', BUDINO, { plural: 'budini', tags: ['dolce', 'crema', 'dessert'] }),
  N('ghiacciolo', 'ghiacciolo', 'm', GHIACCIOLO, { plural: 'ghiaccioli', tags: ['gelato', 'freddo'] }),
];
