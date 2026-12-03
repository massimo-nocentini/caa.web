// Category "people" (Persone — estensione): jobs and roles at home, work,
// school, hospital and play, plus family and social roles.
// Every drawing is original B&W line art built with the shared kit (./kit.js).
import {
  GROUND, STROKE, r1, path, circle, ellipse, line, polyline, rect,
  person, personPoints, head, hair, hand, arrow, motionLines, soundWaves,
  speechBubble, heart, star, drop, sparkle, bed, bedPoints, chair,
} from './kit.js';

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const DEG = Math.PI / 180;

// ─────────────────────────── local helpers ───────────────────────────

/** Rotate markup around (cx, cy). */
const rot = (svg, a, cx, cy) => `<g transform="rotate(${r1(a)} ${r1(cx)} ${r1(cy)})">${svg}</g>`;

/** Closed polygon path from points. */
const poly = (pts, attrs = W) => path(['M', ...pts.flatMap((p, i) => (i ? ['L', p] : [p])), 'Z'], attrs);

/** Local (u, v) axis mapper anchored at (ox, oy), rotated by deg degrees. */
function axis(ox, oy, deg) {
  const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG);
  return ([u, v]) => [ox + u * c - v * s, oy + u * s + v * c];
}
const mapS = (m, segs) => segs.map(s => (typeof s === 'string' ? s : m(s)));

/** Outlined limb tube (matches kit.js). */
function tube(pts, w) {
  return polyline(pts, `stroke-width="${r1(w + 2 * STROKE)}"`) + polyline(pts, `stroke="#fff" stroke-width="${r1(w)}"`);
}

/** Smooth curved outlined limb tube along SVG path segments. */
function curvedTube(segs, w) {
  return path(segs, `stroke-width="${r1(w + 2 * STROKE)}"`) + path(segs, `stroke="#fff" stroke-width="${r1(w)}"`);
}

/** Round hand dot (matches kit.js) so a hand can grip over a prop handle. */
const handDot = (x, y, scale = 0.86, child = false) =>
  tube([[x, y], [x + 0.05, y]], Math.max(2.2, (child ? 3.6 : 4) * scale) * 1.45);

/** Small filled down-arrow ("one of two" convention), tip at (x, y). */
function downArrow(x, y) {
  return arrow(x, Math.max(6, y - 11.5), x, y, { size: 7.5, filled: true });
}

/** Walking cane from hand (x, y) to GROUND, hook towards `dir`. */
function cane(x, y, dir = 1) {
  return path(['M', [x - dir * 7, y + 2], 'Q', [x - dir * 7, y - 5], [x, y - 5], 'Q', [x + dir * 4, y - 5], [x + dir * 4, y + 2], 'L', [x + dir * 4, GROUND]]);
}

/** Crescent moon: outer circle (cx, cy, R) minus inner circle (ix, iy, r). */
function crescent(cx, cy, R, ix, iy, r, attrs = W) {
  const dx = ix - cx, dy = iy - cy, d = Math.hypot(dx, dy);
  const a = (R * R - r * r + d * d) / (2 * d), h = Math.sqrt(Math.max(0, R * R - a * a));
  const mx = cx + a * dx / d, my = cy + a * dy / d;
  const p1 = [mx + h * dy / d, my - h * dx / d], p2 = [mx - h * dy / d, my + h * dx / d];
  return path(['M', p1, 'A', `${r1(R)} ${r1(R)} 0 1 0`, p2, 'A', `${r1(r)} ${r1(r)} 0 0 1`, p1, 'Z'], attrs);
}

/** Wavy steam line going up from (x, y), height h. */
const steam = (x, y, h = 15, amp = 3) =>
  path(['M', [x, y], 'Q', [x - amp, y - h / 4], [x, y - h / 2], 'T', [x, y - h]]);

/** Single music note (quaver), head at (x, y). */
function note(x, y, size = 18) {
  const s = size;
  return rot(ellipse(x, y, s * 0.25, s * 0.18, K), -22, x, y) +
    line(x + s * 0.22, y - s * 0.06, x + s * 0.22, y - s * 0.88) +
    path(['M', [x + s * 0.22, y - s * 0.88], 'Q', [x + s * 0.3, y - s * 0.6], [x + s * 0.58, y - s * 0.48]]);
}

/** Two beamed music notes, heads at (x, y) and (x + dx, y - 4). */
function notes2(x, y, size = 17, dx = 13) {
  const s = size;
  return rot(ellipse(x, y, s * 0.25, s * 0.18, K), -22, x, y) +
    rot(ellipse(x + dx, y - 4, s * 0.25, s * 0.18, K), -22, x + dx, y - 4) +
    line(x + s * 0.22, y - s * 0.06, x + s * 0.22, y - s * 0.88) +
    line(x + dx + s * 0.22, y - 4 - s * 0.06, x + dx + s * 0.22, y - 4 - s * 0.88) +
    poly([[x + s * 0.22, y - s * 0.88], [x + dx + s * 0.22, y - 4 - s * 0.88],
      [x + dx + s * 0.22, y - 4 - s * 0.68], [x + s * 0.22, y - s * 0.68]], K);
}

/** Crisp whistle protruding from mouth (mx, my) to the right + soundWaves. */
function mouthWhistle(mx, my, waveAngle = -16, waveDy = -1) {
  const body = path([
    'M', [mx, my - 1.4], 'L', [mx + 6.5, my - 1.4],
    'A', '3.6 3.6 0 1 1', [mx + 4.5, my + 2.4],
    'L', [mx, my + 1.4], 'Z',
  ], W);
  const pea = circle(mx + 6.8, my + 1.4, 1.3, DOT);
  return body + pea + soundWaves(mx + 13, my + waveDy, { angle: waveAngle, n: 2, size: 11, spread: 64 });
}

// ─────────────────────────── headgear helpers ───────────────────────────

/** Firefighter helmet on head {x, y, r}: dome, raised centre ridge, long sloping back brim, plain shield outline. */
function fireHelmet({ x, y, r }, dir = 1) {
  const by = y - 0.44 * r;
  // raised centre crest/ridge arching over the dome
  const ridge = path([
    'M', [x - dir * 0.68 * r, y - 1.15 * r],
    'C', [x - dir * 0.45 * r, y - 1.85 * r], [x + dir * 0.45 * r, y - 1.85 * r], [x + dir * 0.62 * r, y - 1.1 * r], 'Z',
  ], W);
  // dome + long sloping back brim reaching neck + short front visor
  const dome = path([
    'M', [x - dir * 1.52 * r, y + 0.34 * r],
    'Q', [x - dir * 1.12 * r, y - 0.08 * r], [x - dir * 1.04 * r, by - 0.1 * r],
    'C', [x - dir * 1.04 * r, y - 1.56 * r], [x + dir * 1.02 * r, y - 1.56 * r], [x + dir * 1.04 * r, by - 0.06 * r],
    'L', [x + dir * 1.44 * r, by + 0.08 * r],
    'Q', [x + dir * 0.25 * r, by - 0.14 * r], [x - dir * 0.9 * r, by + 0.22 * r],
    'Q', [x - dir * 1.18 * r, y + 0.34 * r], [x - dir * 1.52 * r, y + 0.34 * r], 'Z',
  ], W);
  // plain white-filled shield outline on the front (not filled black)
  const shield = path([
    'M', [x + dir * 0.14 * r, by - 0.78 * r],
    'L', [x + dir * 0.82 * r, by - 0.78 * r],
    'L', [x + dir * 0.76 * r, by - 0.2 * r],
    'L', [x + dir * 0.48 * r, by - 0.02 * r],
    'L', [x + dir * 0.2 * r, by - 0.2 * r], 'Z',
  ], `${W} stroke-width="2.0"`);
  return ridge + dome + shield;
}

/** Peaked cap (front view) with solid black visor and optional badge ('star' | 'wings' | 'none'). */
function peakedCapFront({ x, y, r }, badge = 'star') {
  const by = y - 0.56 * r;
  const crown = path([
    'M', [x - 1.05 * r, by],
    'L', [x - 1.28 * r, y - 1.35 * r],
    'Q', [x, y - 1.78 * r], [x + 1.28 * r, y - 1.35 * r],
    'L', [x + 1.05 * r, by], 'Z',
  ], W);
  const visor = path([
    'M', [x - 1.15 * r, by],
    'Q', [x, by - 0.22 * r], [x + 1.15 * r, by],
    'Q', [x, by + 0.38 * r], [x - 1.15 * r, by], 'Z',
  ], K);
  let b = '';
  if (badge === 'star') b = star(x, y - 1.08 * r, 0.34 * r, { filled: true });
  else if (badge === 'wings') {
    const cy = y - 1.08 * r;
    b = path(['M', [x - 0.62 * r, cy - 0.16 * r], 'L', [x, cy + 0.08 * r], 'L', [x + 0.62 * r, cy - 0.16 * r]], 'stroke-width="2.4"') +
      circle(x, cy, 0.14 * r, K);
  }
  return crown + visor + b;
}

/** Peaked cap (side/3-4 facing dir = +1 right) with visor and optional wing badge. */
function visorCap({ x, y, r }, { dir = 1, tall = false, wings = false, darkVisor = true } = {}) {
  const by = y - 0.48 * r;
  const topY = tall ? y - 1.65 * r : y - 1.48 * r;
  const crown = tall
    ? path([
      'M', [x - dir * 1.02 * r, by],
      'L', [x - dir * 1.15 * r, y - 1.3 * r],
      'Q', [x + dir * 0.1 * r, topY], [x + dir * 1.25 * r, y - 1.25 * r],
      'L', [x + dir * 1.02 * r, by], 'Z',
    ], W)
    : path([
      'M', [x - dir * 1.02 * r, by],
      'C', [x - dir * 1.06 * r, topY], [x + dir * 1.04 * r, topY], [x + dir * 1.02 * r, by], 'Z',
    ], W);
  const visor = path([
    'M', [x - dir * 0.96 * r, by],
    'L', [x + dir * 1.56 * r, by + 0.04 * r],
    'Q', [x + dir * 1.35 * r, by + 0.34 * r], [x + dir * 0.45 * r, by + 0.22 * r],
    'L', [x - dir * 0.96 * r, by + 0.06 * r], 'Z',
  ], darkVisor ? K : W);
  const b = wings
    ? path(['M', [x + dir * 0.05 * r, y - 0.98 * r], 'L', [x + dir * 0.42 * r, y - 0.85 * r], 'L', [x + dir * 0.8 * r, y - 1.02 * r]], 'stroke-width="2.3"') +
      circle(x + dir * 0.42 * r, y - 0.9 * r, 0.13 * r, K)
    : '';
  return crown + visor + b;
}

/** White rounded dome helmet/cap for vigile (no star badge). */
function vigileHelmet({ x, y, r }, dir = 1) {
  const by = y - 0.45 * r;
  const dome = path([
    'M', [x - dir * 1.06 * r, by],
    'C', [x - dir * 1.1 * r, y - 1.65 * r], [x + dir * 1.1 * r, y - 1.65 * r], [x + dir * 1.06 * r, by], 'Z',
  ], W);
  const band = path(['M', [x - dir * 1.04 * r, by - 0.26 * r], 'Q', [x, by - 0.38 * r], [x + dir * 1.04 * r, by - 0.26 * r]], 'stroke-width="3.2"');
  const peak = path(['M', [x + dir * 0.1 * r, by], 'L', [x + dir * 1.44 * r, by + 0.12 * r], 'Q', [x + dir * 0.9 * r, by + 0.32 * r], [x + dir * 0.1 * r, by + 0.1 * r], 'Z'], W);
  return dome + band + peak;
}

/** Tall puffy chef's hat (3 bumps + band). */
function chefHat({ x, y, r }) {
  const by = y - 0.56 * r;
  const puffs = path([
    'M', [x - 0.92 * r, by - 0.38 * r],
    'C', [x - 1.48 * r, by - 0.6 * r], [x - 1.38 * r, by - 1.48 * r], [x - 0.56 * r, by - 1.32 * r],
    'C', [x - 0.42 * r, by - 1.98 * r], [x + 0.42 * r, by - 1.98 * r], [x + 0.56 * r, by - 1.32 * r],
    'C', [x + 1.38 * r, by - 1.48 * r], [x + 1.48 * r, by - 0.6 * r], [x + 0.92 * r, by - 0.38 * r], 'Z',
  ], W);
  const band = rect(x - 0.94 * r, by - 0.44 * r, 1.88 * r, 0.48 * r, 0.12 * r, W);
  return puffs + band;
}

/** Small low round cap for pizzaiolo / baker. */
function roundCap({ x, y, r }, flat = false) {
  const by = y - 0.48 * r;
  const h = flat ? 0.68 * r : 0.95 * r;
  return path([
    'M', [x - 1.06 * r, by],
    'C', [x - 1.12 * r, by - h], [x + 1.12 * r, by - h], [x + 1.06 * r, by],
    'Q', [x, by - 0.18 * r], [x - 1.06 * r, by], 'Z',
  ], W) + path(['M', [x - 1.0 * r, by - 0.22 * r], 'Q', [x, by - 0.36 * r], [x + 1.0 * r, by - 0.22 * r]]);
}

/** Hard hat (safety helmet with bold top ridge). */
function hardHat({ x, y, r }, dir = 1) {
  const by = y - 0.45 * r;
  const dome = path([
    'M', [x - 1.08 * r, by],
    'C', [x - 1.12 * r, y - 1.56 * r], [x + 1.12 * r, y - 1.56 * r], [x + 1.08 * r, by], 'Z',
  ], W);
  const ridge = path([
    'M', [x - 0.26 * r, by - 0.2 * r],
    'L', [x - 0.22 * r, y - 1.58 * r],
    'Q', [x, y - 1.72 * r], [x + 0.22 * r, y - 1.58 * r],
    'L', [x + 0.26 * r, by - 0.2 * r], 'Z',
  ], W);
  const brim = path(['M', [x - dir * 1.12 * r, by], 'L', [x + dir * 1.48 * r, by + 0.04 * r]], 'stroke-width="4"');
  return dome + ridge + brim;
}

/** Wide straw hat (contadino). */
function strawHat({ x, y, r }) {
  const by = y - 0.52 * r;
  const crown = path([
    'M', [x - 0.92 * r, by],
    'C', [x - 0.85 * r, y - 1.65 * r], [x + 0.85 * r, y - 1.65 * r], [x + 0.92 * r, by], 'Z',
  ], W);
  const band = path(['M', [x - 0.9 * r, by - 0.26 * r], 'Q', [x, by - 0.38 * r], [x + 0.9 * r, by - 0.26 * r]], 'stroke-width="3.2"');
  const brim = path([
    'M', [x - 1.9 * r, by + 0.14 * r],
    'Q', [x, by - 0.24 * r], [x + 1.9 * r, by + 0.14 * r],
    'Q', [x, by + 0.34 * r], [x - 1.9 * r, by + 0.14 * r], 'Z',
  ], W);
  return brim + crown + band;
}

/** Safari pith hat (esploratore): dome crown + wide all-around ellipse brim. */
function safariHat({ x, y, r }) {
  const by = y - 0.54 * r;
  const brim = ellipse(x, by + 0.06 * r, 1.62 * r, 0.34 * r, W);
  const crown = path([
    'M', [x - 0.94 * r, by],
    'C', [x - 0.96 * r, y - 1.66 * r], [x + 0.96 * r, y - 1.66 * r], [x + 0.94 * r, by],
    'Q', [x, by + 0.16 * r], [x - 0.94 * r, by], 'Z',
  ], W);
  const band = path(['M', [x - 0.92 * r, by - 0.24 * r], 'Q', [x, by - 0.08 * r], [x + 0.92 * r, by - 0.24 * r]], 'stroke-width="2.6"');
  return brim + crown + band;
}

/** Artist's soft tilted beret (pittore). */
function beret({ x, y, r }) {
  const by = y - 0.56 * r;
  const body = path([
    'M', [x - 1.1 * r, by + 0.08 * r],
    'C', [x - 1.58 * r, by - 0.45 * r], [x - 0.65 * r, y - 1.65 * r], [x + 0.35 * r, y - 1.48 * r],
    'C', [x + 1.15 * r, y - 1.32 * r], [x + 1.24 * r, by - 0.2 * r], [x + 0.95 * r, by + 0.06 * r],
    'Q', [x, by - 0.18 * r], [x - 1.1 * r, by + 0.08 * r], 'Z',
  ], K);
  const stem = line(x - 0.15 * r, y - 1.45 * r, x - 0.32 * r, y - 1.78 * r);
  return body + stem;
}

// ─────────────────────────── clothing helpers ───────────────────────────

/** Two horizontal reflective bands across an adult's torso (p = personPoints). */
function reflectiveBands(p, vest = false) {
  const s = p.scale, cx = p.chest.x;
  const hw = 11.5 * s;
  const y1 = p.chest.y + 1 * s, y2 = p.hip.y - 6.5 * s;
  const v = vest ? path(['M', [cx - 6 * s, p.chest.y - 9 * s], 'L', [cx, p.chest.y - 2 * s], 'L', [cx + 6 * s, p.chest.y - 9 * s]]) : '';
  return v +
    rect(cx - hw, y1 - 2 * s, hw * 2, 4 * s, 0, K) +
    rect(cx - hw + 0.5 * s, y2 - 2 * s, (hw - 0.5 * s) * 2, 4 * s, 0, K);
}

/** Apron over an adult torso (bib + waist band + lower apron panel). */
function apron(p) {
  const s = p.scale, cx = p.chest.x;
  const shY = p.chest.y - 9 * s, wy = p.hip.y - 4 * s, botY = p.hip.y + 8 * s;
  const hw = 11 * s;
  return line(cx - 5.5 * s, shY, cx - 5.5 * s, wy) +
    line(cx + 5.5 * s, shY, cx + 5.5 * s, wy) +
    rect(cx - hw, wy, hw * 2, botY - wy, 1.5, W) +
    line(cx - hw, wy, cx + hw, wy);
}

/** Adult bib overalls (meccanico). */
function adultOveralls(p) {
  const s = p.scale, cx = p.chest.x;
  const shY = p.chest.y - 9.5 * s, bibY = p.chest.y - 0.5 * s;
  const hw = 11.5 * s;
  return line(cx - 6 * s, shY, cx - 6 * s, bibY) +
    line(cx + 6 * s, shY, cx + 6 * s, bibY) +
    line(cx - hw, bibY, cx + hw, bibY) +
    circle(cx - 6 * s, bibY + 3.2 * s, 1.5 * s, DOT) +
    circle(cx + 6 * s, bibY + 3.2 * s, 1.5 * s, DOT);
}

/** Crisp black bow tie at collar. */
function bowTie(p) {
  const s = p.scale, cx = p.chest.x, cy = p.chest.y - 7 * s, b = 5.4 * s;
  return path(['M', [cx, cy], 'L', [cx - b, cy - b * 0.55], 'L', [cx - b, cy + b * 0.55], 'Z',
    'M', [cx, cy], 'L', [cx + b, cy - b * 0.55], 'L', [cx + b, cy + b * 0.55], 'Z'], K);
}

/** Prominent backpack worn on a walking child's back (matches things.js zaino). */
function wornBackpack(p, dir = 1) {
  const s = p.scale;
  const w = 15 * s, h = 23 * s;
  const x0 = dir > 0 ? p.chest.x - 10 * s - w : p.chest.x + 10 * s;
  const by = p.chest.y - 9 * s;
  return path(['M', [x0 + w * 0.35, by], 'Q', [x0 + w * 0.5, by - 4.5 * s], [x0 + w * 0.72, by]]) +
    rect(x0, by, w, h, 5 * s, W) +
    rect(x0 + (dir > 0 ? -1.5 * s : 2.5 * s), by + h * 0.45, w * 0.85, h * 0.44, 2.5 * s, W);
}

// ─────────────────────────── shared object props ───────────────────────────

/** Simple dog sitting on a table (same friendly style as things.js 'cane', facing left). */
function sittingDog(cx, tableY) {
  const y = tableY;
  const tail = path(['M', [cx + 11, y - 8], 'Q', [cx + 19, y - 11], [cx + 17, y - 19]]);
  const body = path([
    'M', [cx - 9, y], 'L', [cx + 11, y], 'Q', [cx + 15, y - 10], [cx + 9, y - 18],
    'L', [cx - 4, y - 21], 'Q', [cx - 10, y - 14], [cx - 9, y], 'Z',
  ], W);
  const leg = line(cx - 4.5, y - 11, cx - 4.5, y) + path(['M', [cx - 9, y], 'L', [cx - 12, y]]);
  const hx = cx - 5, hy = y - 27;
  const hd = circle(hx, hy, 8, W) +
    path(['M', [hx - 5.5, hy - 2], 'L', [hx - 12, hy], 'Q', [hx - 15, hy + 2], [hx - 14, hy + 6], 'Q', [hx - 12, hy + 8.5], [hx - 6.5, hy + 7.5]], W) +
    circle(hx - 13, hy + 2.5, 1.9, DOT) + circle(hx - 2, hy - 2, 1.6, DOT) +
    path(['M', [hx + 2, hy - 5.5], 'Q', [hx + 8.5, hy - 4], [hx + 7.5, hy + 6.5], 'Q', [hx + 4, hy + 8.5], [hx + 1, hy + 3], 'Z'], K);
  return tail + body + leg + hd;
}

/** Molar tooth shape (matches body.js 'dente'), centred at (cx, cy), scale k. */
function tooth(cx, cy, k = 0.54) {
  const P = (x, y) => [cx + (x - 50) * k, cy + (y - 54) * k];
  return path(['M', P(50, 22), 'C', P(62, 12), P(82, 16), P(80, 36), 'C', P(79, 50), P(74, 56), P(72, 66),
    'L', P(68, 86), 'Q', P(66, 92), P(62, 86), 'L', P(56, 66), 'Q', P(50, 60), P(44, 66), 'L', P(38, 86), 'Q', P(34, 92), P(32, 86),
    'L', P(28, 66), 'C', P(26, 56), P(21, 50), P(20, 36), 'C', P(18, 16), P(38, 12), P(50, 22), 'Z'], W) +
    path(['M', P(30, 34), 'Q', P(31, 26), P(38, 24)]);
}

/** Football (matches things.js 'pallone') centred at (cx, cy), radius R. */
function football(cx, cy, R = 11.5) {
  const P = (r, a) => [cx + Math.cos(a * DEG) * r, cy + Math.sin(a * DEG) * r];
  let s = circle(cx, cy, R, W);
  const pent = [0, 1, 2, 3, 4].map(k => P(R * 0.34, -90 + 72 * k));
  s += poly(pent, K);
  for (let k = 0; k < 5; k++) {
    const a = -90 + 72 * k;
    s += line(...P(R * 0.34, a), ...P(R * 0.88, a));
  }
  return s;
}

/** Open scissors (matches things.js 'forbice'): two ring handles + two straight crossing blades, pivot at (px, py). */
function smallScissors(px, py, ang = 18, len = 18) {
  const half = (side) => {
    const a = ang + side * 26;
    const m = axis(px, py, a);
    // straight tapered blade from handle side through pivot to sharp tip
    const blade = path(mapS(m, ['M', [-5, side * 1.4], 'L', [len, 0], 'L', [0, -side * 2.2], 'L', [-5, -side * 1.6], 'Z']), W);
    // open circular/oval ring handle on the back side
    const [rx, ry] = m([-10.5, side * 2.0]);
    const ring = rot(ellipse(rx, ry, 5.2, 4.0, W), a, rx, ry);
    return ring + blade;
  };
  return half(-1) + half(1) + circle(px, py, 1.6, DOT);
}

/** Open picture book centred at (x, y). */
function openBook(x, y, w = 24, h = 15) {
  const a = w / 2;
  return path(['M', [x, y - h / 2 + 2], 'Q', [x - a * 0.5, y - h / 2 - 2], [x - a, y - h / 2 + 1], 'L', [x - a, y + h / 2],
    'Q', [x - a * 0.5, y + h / 2 - 2], [x, y + h / 2 + 2], 'Q', [x + a * 0.5, y + h / 2 - 2], [x + a, y + h / 2],
    'L', [x + a, y - h / 2 + 1], 'Q', [x + a * 0.5, y - h / 2 - 2], [x, y - h / 2 + 2], 'Z'], W) +
    line(x, y - h / 2 + 2, x, y + h / 2 + 2);
}

// ─────────────────────────── drawings ───────────────────────────

const ART = {};
const ART_F = {};
const ART_PL = {};
const ART_FPL = {};

// 1. pompiere / pompiera: helmet (ridge + long back brim + shield outline) + hose spraying water lines & drops
const drawPompiere = (f = false) => {
  const o = { x: 25, scale: 0.84, facing: 'right', arms: ['offer', 'down'], hair: f ? 'ponytail' : 'none', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const hose = path(['M', [35, GROUND - 2], 'Q', [46, GROUND - 2], [48, 74], 'Q', [49, 63], [h.x, h.y + 1]], 'stroke-width="6.5"') +
    path(['M', [35, GROUND - 2], 'Q', [46, GROUND - 2], [48, 74], 'Q', [49, 63], [h.x, h.y + 1]], 'stroke="#fff" stroke-width="2"');
  const nozzle = path(['M', [h.x - 1, h.y - 3], 'L', [h.x + 8.5, h.y - 4.8], 'L', [h.x + 8.5, h.y + 4.8], 'L', [h.x - 1, h.y + 3], 'Z'], K);
  // fan of 3 short straight spray lines leaving the nozzle + 3 small kit drops at their ends (inside x<=92)
  const nx = h.x + 12, ny = h.y;
  const fan = '<g stroke-width="2.8">' +
    line(nx, ny - 3, nx + 9, ny - 8.5) +
    line(nx, ny, nx + 10.5, ny) +
    line(nx, ny + 3, nx + 9, ny + 8.5) +
    '</g>';
  const waterDrops = '<g stroke-width="2.6">' +
    drop(nx + 14.5, ny - 10.5, 7.6, { filled: false }) +
    drop(nx + 18, ny, 7.6, { filled: false }) +
    drop(nx + 14.5, ny + 10.5, 7.6, { filled: false }) +
    '</g>';
  return hose + person({ ...o, prop: nozzle }) + reflectiveBands(p) + fireHelmet(p.head, 1) + fan + waterDrops;
};
ART.pompiere = drawPompiere(false);
ART_F.pompiere = drawPompiere(true);

// 2. poliziotto / poliziotta: peaked cap with visor + star badge, chest star badge, friendly wave
const drawPoliziotto = (f = false) => {
  const o = { x: 46, scale: 0.88, facing: 'front', arms: ['wave', 'down'], hair: f ? 'long' : 'none', expr: 'happy' };
  const p = personPoints(o);
  const badge = star(p.chest.x - 3.2, p.chest.y - 1, 5.2, { filled: true });
  return person(o) + badge + peakedCapFront(p.head, 'star');
};
ART.poliziotto = drawPoliziotto(false);
ART_F.poliziotto = drawPoliziotto(true);

// 3. vigile / vigilessa: raised back arm with open stop palm, whistle in mouth (no hand) + soundWaves, white helmet, zebra stripes
const drawVigile = (f = false) => {
  const o = { x: 50, y: 81.5, scale: 0.78, facing: 'right', arms: ['down', 'up'], hair: f ? 'ponytail' : 'none', expr: 'happy' };
  const p = personPoints(o), hd = p.head, hb = p.hand.back;
  // 3 perspective zebra crossing stripes clearly below shoes (kept inside y<=93.5)
  const zebra = poly([[12, 91.5], [21, 85], [31, 85], [25, 91.5]], K) +
    poly([[39, 91.5], [43, 85], [57, 85], [61, 91.5]], K) +
    poly([[75, 91.5], [69, 85], [79, 85], [88, 91.5]], K);
  // clear open stop palm at the raised back hand (no overlapping kit palm blob, well away from mouth & ponytail)
  const stopPalm = `<g stroke-width="2.4">${hand({ x: hb.x - 1, y: hb.y - 3, size: 22, kind: 'open', flip: true })}</g>`;
  // small filled oval whistle in mouth with no hand + soundWaves going up-right
  const mx = hd.x + hd.r * 0.88, my = hd.y + hd.r * 0.36;
  const whistle = ellipse(mx + 3.2, my, 4.2, 2.6, K) +
    soundWaves(mx + 10, my - 3, { angle: -24, n: 3, size: 14, spread: 68 });
  return zebra + person(o) + stopPalm + vigileHelmet(hd, 1) + whistle;
};
ART.vigile = drawVigile(false);
ART_F.vigile = drawVigile(true);

// 4. cuoco / cuoca: tall chef's hat, apron, wooden spoon over steaming pot sitting on a stove counter
const drawCuoco = (f = false) => {
  const o = { x: 28, scale: 0.82, facing: 'right', arms: ['offer', 'down'], hair: f ? 'ponytail' : 'none', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const potTop = 58, stoveY = 78;
  const stove = rect(52, stoveY, 40, GROUND - stoveY, 1.5, W) + line(50, stoveY, 94, stoveY) +
    circle(64, stoveY + 7, 2.2, DOT) + circle(80, stoveY + 7, 2.2, DOT);
  const ladle = line(h.x - 1, h.y + 1, 70, potTop - 1) + ellipse(71, potTop, 4.5, 2.8, K);
  const pot = rect(53, potTop + 3, 6, 4.5, 2, W) + rect(85, potTop + 3, 6, 4.5, 2, W) +
    path(['M', [57, potTop], 'L', [87, potTop], 'L', [87, stoveY - 4], 'Q', [87, stoveY], [81, stoveY], 'L', [63, stoveY], 'Q', [57, stoveY], [57, stoveY - 4], 'Z'], W) +
    line(55, potTop, 89, potTop);
  const st = steam(63, potTop - 7, 14, 3) + steam(72, potTop - 10, 16, 3) + steam(81, potTop - 7, 14, 3);
  return st + stove + person({ ...o, prop: ladle }) + apron(p) + pot + chefHat(p.head);
};
ART.cuoco = drawCuoco(false);
ART_F.cuoco = drawCuoco(true);

// 5. pizzaiolo / pizzaiola: small round cap, apron, long-handled pizza peel pushing pizza into wide wood-fired dome oven
const drawPizzaiolo = (f = false) => {
  const o = { x: 24, scale: 0.80, facing: 'right', arms: ['hold', 'down'], hair: f ? 'ponytail' : 'none', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  // wide low wood-fired dome oven on right (x=59..92, base 33x14, dome 33x24, short chimney stub, small black arched mouth)
  const chimney = rect(71.5, 44, 8, 12, 1.5, W) + line(69.5, 44, 81.5, 44);
  const ovenBase = rect(59, 78, 33, 14, 1.5, W);
  const ovenDome = path(['M', [59, 78], 'A', '16.5 24 0 0 1', [92, 78], 'Z'], W);
  const ovenMouth = path(['M', [63, 78], 'L', [63, 70], 'A', '6.8 6.5 0 0 1', [76.6, 70], 'L', [76.6, 78], 'Z'], K);
  const oven = chimney + ovenBase + ovenDome + ovenMouth;
  // long straight peel handle from hand to flat round blade carrying pizza toward the oven mouth
  const py = 70;
  const peel = line(h.x - 4, h.y + 1, 45, py) + ellipse(54.5, py, 11.5, 6.2, W);
  const pizza = ellipse(54.5, py - 1.4, 9.2, 4.6, W) +
    circle(49.8, py - 1.5, 1.5, DOT) + circle(54.5, py - 3.2, 1.5, DOT) + circle(59.2, py - 1.2, 1.5, DOT) + circle(53.8, py + 0.6, 1.4, DOT);
  return oven + person(o) + apron(p) + peel + pizza + handDot(h.x, h.y, o.scale) + roundCap(p.head, true);
};
ART.pizzaiolo = drawPizzaiolo(false);
ART_F.pizzaiolo = drawPizzaiolo(true);

// 6. panettiere / panettiera: low baker's cap, apron, tray with flatter scored oval loaf (food.js pane style) & leaning scored baguette
const drawPanettiere = (f = false) => {
  const o = { x: 26.5, scale: 0.85, facing: 'right', arms: ['offer', 'down'], hair: f ? 'ponytail' : 'none', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const ty = h.y + 7;
  // leaning diagonal baguette with 3 crisp slashes rising cleanly against the loaf
  const baguette = rot(
    path(['M', [69, ty - 18], 'C', [69, ty - 25], [98, ty - 25], [98, ty - 18], 'C', [98, ty - 11], [69, ty - 11], [69, ty - 18], 'Z'], W) +
    '<g stroke-width="2.6">' +
    line(75, ty - 23, 78, ty - 14) + line(82, ty - 23, 85, ty - 14) + line(89, ty - 23, 92, ty - 14) +
    '</g>',
    -50, 77, ty - 14,
  );
  // flatter oval loaf with 3 diagonal score marks across the top (distinct from cloche)
  const loaf = path(['M', [46.5, ty], 'C', [45.5, ty - 10], [52.5, ty - 14], [62, ty - 14], 'C', [71.5, ty - 14], [78.5, ty - 10], [77.5, ty], 'Z'], W) +
    '<g stroke-width="2.5">' +
    path(['M', [52.5, ty - 12], 'Q', [55, ty - 8.5], [57.5, ty - 5.5]]) +
    path(['M', [59.5, ty - 12.5], 'Q', [62, ty - 9], [64.5, ty - 5.5]]) +
    path(['M', [67, ty - 12], 'Q', [69.5, ty - 8.5], [72, ty - 5.5]]) +
    '</g>';
  const tray = path(['M', [44.5, ty], 'L', [92, ty], 'L', [87, ty + 7.5], 'L', [49.5, ty + 7.5], 'Z'], W);
  return person({ ...o, prop: baguette + loaf + tray }) + apron(p) + roundCap(p.head, false);
};
ART.panettiere = drawPanettiere(false);
ART_F.panettiere = drawPanettiere(true);

// 7. cameriere / cameriera: bow tie, folded cloth draped over back arm (x>=8), front hand high carrying tray + glass + cloche
const drawCameriere = (f = false) => {
  const o = { x: 42, scale: 0.84, facing: 'right', arms: ['reach', 'offer'], hair: f ? 'ponytail' : 'short', expr: 'happy' };
  const p = personPoints(o), hf = p.hand.front, hb = p.hand.back;
  const ty = hf.y - 2, tx0 = hf.x + 3;
  const tray = line(tx0 - 16, ty, tx0 + 20, ty);
  // glass (left on tray, clear of head) + covered dish cloche (right on tray)
  const glass = path(['M', [tx0 - 12.5, ty - 13], 'L', [tx0 - 5.5, ty - 13], 'L', [tx0 - 6.5, ty - 5], 'L', [tx0 - 11.5, ty - 5], 'Z'], W) +
    line(tx0 - 9, ty - 5, tx0 - 9, ty) + line(tx0 - 11.5, ty, tx0 - 6.5, ty);
  const cloche = circle(tx0 + 8.5, ty - 13.5, 2.1, K) +
    path(['M', [tx0 - 1, ty], 'A', '9.5 10.5 0 0 1', [tx0 + 18, ty], 'Z'], W);
  // folded cloth draped over back forearm: two short parallel white-filled flaps hanging ~10 units below the arm (no closed box)
  const twx = (p.elbow.back.x + hb.x) / 2, twy = (p.elbow.back.y + hb.y) / 2;
  const towel = path([
    'M', [twx - 4.5, twy + 9.5], 'L', [twx - 4.2, twy - 2], 'Q', [twx - 3.5, twy - 4.8], [twx + 0.5, twy - 4.8],
    'Q', [twx + 4.5, twy - 4.8], [twx + 4.8, twy - 1.5], 'L', [twx + 5, twy + 10.5],
    'L', [twx + 0.5, twy + 10.5], 'L', [twx + 0.5, twy + 9.5], 'Z',
  ], 'fill="#fff" stroke="none"') +
    '<g stroke-width="2.8">' +
    path(['M', [twx - 4.5, twy + 9.5], 'L', [twx - 4.2, twy - 2], 'Q', [twx - 3.5, twy - 4.8], [twx + 0.5, twy - 4.8],
      'Q', [twx + 4.5, twy - 4.8], [twx + 4.8, twy - 1.5], 'L', [twx + 5, twy + 10.5]]) +
    line(twx + 0.3, twy - 1.5, twx + 0.3, twy + 10.2) +
    '</g>';
  return person(o) + bowTie(p) + towel + glass + cloche + tray;
};
ART.cameriere = drawCameriere(false);
ART_F.cameriere = drawCameriere(true);

// 8. cassiere / cassiera: behind counter with clean bold cash register (keypad, display, receipt) & 2 coins
const drawCassiere = (f = false) => {
  const o = { x: 26, scale: 0.88, facing: 'right', arms: ['offer', 'down'], hair: f ? 'long' : 'short', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const cy = 66;
  const counter = rect(8, cy, 84, GROUND - cy, 2, W) + line(6, cy, 94, cy);
  // crisp cash register on right half of counter; cashier's real hand touches left edge of keypad
  const receipt = path(['M', [56, 44], 'L', [56, 22], 'Q', [60, 19], [64, 22], 'Q', [67, 25], [70, 22], 'L', [70, 44], 'Z'], W) +
    line(59, 29, 67, 29) + line(59, 35, 65, 35);
  const display = rect(74, 29, 14, 11, 2, W) + line(81, 40, 81, 44);
  const regBody = path(['M', [51, cy], 'L', [55, 43], 'L', [86, 43], 'L', [90, cy], 'Z'], W) +
    line(52, cy - 7, 89, cy - 7) + circle(71, cy - 3.5, 1.8, DOT);
  const keys = [[62, 49], [71, 49], [80, 49], [61, 55], [70, 55], [79, 55]].map(([x, y]) => circle(x, y, 1.7, DOT)).join('');
  // 2 clear coins on counter
  const coins = circle(37, cy - 4, 3.8, W) + circle(44, cy - 4, 3.8, W);
  return person(o) + counter + receipt + display + regBody + keys + handDot(h.x, h.y, o.scale) + coins;
};
ART.cassiere = drawCassiere(false);
ART_F.cassiere = drawCassiere(true);

// 9. commesso / commessa: behind counter, shelf of jars/boxes behind, handing shopping bag ABOVE counter
const drawCommesso = (f = false) => {
  const o = { x: 27, scale: 0.86, facing: 'right', arms: ['out', 'down'], hair: f ? 'long' : 'short', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const cy = 68;
  // shop shelf cleanly above counter on right wall
  const shelf = line(54, 31, 92, 31) +
    rect(57, 17, 9, 14, 1.5, W) +
    rect(69, 20, 8, 11, 2, W) +
    rect(80, 16, 10, 15, 1.5, W);
  const counter = rect(8, cy, 84, GROUND - cy, 2, W) + line(6, cy, 94, cy);
  // shopping bag sitting cleanly ON/ABOVE counter, real front hand holding its arched handle
  const bx = 68, topY = 48;
  const bag = path(['M', [bx - 6.5, topY], 'C', [bx - 6.5, topY - 11], [bx + 6.5, topY - 11], [bx + 6.5, topY]]) +
    rect(bx - 13, topY, 26, cy - topY, 2.5, W) + line(bx - 13, topY + 6, bx + 13, topY + 6);
  return shelf + person(o) + counter + bag + handDot(h.x, h.y, o.scale);
};
ART.commesso = drawCommesso(false);
ART_F.commesso = drawCommesso(true);

// 10. postino / postina: cap, shoulder mailbag with strap across chest, holding out envelope
const drawPostino = (f = false) => {
  const o = { x: 34, scale: 0.86, facing: 'right', legs: 'walk', arms: ['offer', 'down'], hair: f ? 'ponytail' : 'none', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const bag = rect(p.hip.x - 19, p.hip.y - 4, 17, 16, 3, W) +
    path(['M', [p.hip.x - 19, p.hip.y - 1], 'L', [p.hip.x - 10.5, p.hip.y + 4], 'L', [p.hip.x - 2, p.hip.y - 1]]);
  const strap = line(p.chest.x + 8, p.chest.y - 9, p.hip.x - 8, p.hip.y - 1);
  const env = rect(h.x + 1, h.y - 11, 25, 17, 2, W) +
    polyline([[h.x + 2, h.y - 10], [h.x + 13.5, h.y - 1.5], [h.x + 25, h.y - 10]]);
  return bag + person({ ...o, prop: env }) + strap + visorCap(p.head, { dir: 1 });
};
ART.postino = drawPostino(false);
ART_F.postino = drawPostino(true);

// 11. autista (m/f): seen from front behind a large steering wheel under a big windscreen, cap on head
const drawAutista = (f = false) => {
  const wind = path([
    'M', [12, 86], 'L', [12, 32], 'Q', [12, 14], [28, 14], 'L', [72, 14], 'Q', [88, 14], [88, 32], 'L', [88, 86], 'Z',
  ], W);
  const dash = line(12, 74, 88, 74);
  const hr = 13.5, hx = 50, hy = 39;
  const shoulders = path(['M', [24, 74], 'Q', [25, 55], [38, 54], 'L', [62, 54], 'Q', [75, 55], [76, 74], 'Z'], W);
  const hd = head({ x: hx, y: hy, r: hr, expr: 'happy', hair: f ? 'long' : 'none' });
  const cap = peakedCapFront({ x: hx, y: hy, r: hr }, 'none');
  const wx = 50, wy = 71, wr = 18;
  const wheel = circle(wx, wy, wr, W) + circle(wx, wy, wr - 4.5, W) +
    line(wx - wr + 4, wy, wx + wr - 4, wy) + line(wx, wy, wx, wy + wr - 4) +
    circle(wx, wy, 4.5, K);
  const hands = circle(wx - wr, wy - 2, 4.5, W) + circle(wx + wr, wy - 2, 4.5, W);
  return wind + shoulders + hd + cap + dash + wheel + hands;
};
ART.autista = drawAutista(false);
ART_F.autista = drawAutista(true);

// 12. pilota (m/f): pilot's cap (visor + wing badge), holding small aeroplane, cloud behind
const drawPilota = (f = false) => {
  const o = { x: 28, scale: 0.86, facing: 'right', arms: ['offer', 'down'], hair: f ? 'ponytail' : 'none', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  // soft cloud well separated on upper right
  const cloud = path([
    'M', [61, 31], 'Q', [56, 31], [57, 26], 'Q', [58, 20], [65, 21], 'Q', [69, 15], [77, 17],
    'Q', [84, 17], [85, 23], 'Q', [91, 24], [90, 29], 'Q', [89, 32], [83, 31], 'Z',
  ], W);
  const ax = h.x + 15, ay = h.y - 5;
  const plane = rot(
    path(['M', [ax - 15, ay - 2.5], 'L', [ax + 12, ay - 2.5], 'Q', [ax + 18, ay], [ax + 12, ay + 3], 'L', [ax - 15, ay + 3], 'Z'], W) +
    path(['M', [ax - 15, ay - 2], 'L', [ax - 18, ay - 10], 'L', [ax - 10, ay - 2], 'Z'], W) +
    path(['M', [ax - 4, ay - 2.5], 'L', [ax - 1, ay - 13], 'L', [ax + 5, ay - 2.5], 'Z'], W) +
    path(['M', [ax - 4, ay + 2.5], 'L', [ax - 1, ay + 13], 'L', [ax + 5, ay + 2.5], 'Z'], W),
    -16, ax, ay,
  );
  return cloud + person({ ...o, prop: plane }) + visorCap(p.head, { dir: 1, tall: true, wings: true });
};
ART.pilota = drawPilota(false);
ART_F.pilota = drawPilota(true);

// 13. astronauta (m/f): puffy spacesuit, round glass helmet with reflection, backpack, stars + crescent
const drawAstronauta = (f = false) => {
  const o = { x: 46, scale: 0.84, facing: 'front', arms: ['wave', 'down'], hair: f ? 'long' : 'short', expr: 'happy' };
  const p = personPoints(o), hd = p.head;
  const pack = rect(p.chest.x - 18, p.chest.y - 12, 36, 30, 5, W);
  const panel = rect(p.chest.x - 6.5, p.chest.y - 2, 13, 9, 2, W) +
    circle(p.chest.x - 2.5, p.chest.y + 2.5, 1.3, DOT) + circle(p.chest.x + 2.5, p.chest.y + 2.5, 1.3, DOT);
  const hr = hd.r * 1.5;
  const helmet = circle(hd.x, hd.y, hr, 'fill="none"') +
    path(['M', [hd.x - hr * 0.62, hd.y - hr * 0.36], 'Q', [hd.x - hr * 0.45, hd.y - hr * 0.66], [hd.x - hr * 0.14, hd.y - hr * 0.7]]);
  // stars cleanly clear of the waving hand
  const space = crescent(15, 31, 8.2, 19, 28, 7, W) +
    star(84, 24, 5.5, { filled: true }) + star(84, 62, 5, { filled: true });
  return space + pack + person(o) + panel + helmet;
};
ART.astronauta = drawAstronauta(false);
ART_F.astronauta = drawAstronauta(true);

// 14. meccanico / meccanica: overalls, big open-ended wrench held up, car wheel leaning beside them
const drawMeccanico = (f = false) => {
  const o = { x: 28, scale: 0.86, facing: 'right', arms: ['offer', 'down'], hair: f ? 'ponytail' : 'short', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const m = axis(h.x - 1, h.y + 3, -62), M = segs => path(mapS(m, segs), W);
  const wrench = M([
    'M', [-4, -3.5], 'L', [22, -3.5], 'Q', [26, -10], [34, -8.5], 'L', [34, -3.5],
    'L', [28, -3.5], 'L', [28, 3.5], 'L', [34, 3.5], 'L', [34, 8.5],
    'Q', [26, 10], [22, 3.5], 'L', [-4, 3.5], 'Q', [-8, 0], [-4, -3.5], 'Z',
  ]);
  const wheel = circle(74, GROUND - 16, 16, W) + circle(74, GROUND - 16, 9, W) + circle(74, GROUND - 16, 4, K);
  return wheel + person({ ...o, prop: wrench }) + handDot(h.x, h.y, o.scale) + adultOveralls(p);
};
ART.meccanico = drawMeccanico(false);
ART_F.meccanico = drawMeccanico(true);

// 15. idraulico / idraulica: cap, clear L-shaped pipe bending left to tap spout + round handle + 2 drops, wrench gripping vertical pipe below drops
const drawIdraulico = (f = false) => {
  const o = { x: 25.5, scale: 0.83, facing: 'right', arms: ['offer', 'down'], hair: f ? 'ponytail' : 'none', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  // L-shaped pipe coming out of GROUND at x~86, rising to y~40, bending left to tap spout at x~70
  const pipe = path([
    'M', [90, GROUND], 'L', [90, 45], 'Q', [90, 36], [81, 36], 'L', [70, 36],
    'L', [70, 45], 'L', [76, 45], 'L', [76, 42], 'L', [83, 42], 'L', [83, GROUND], 'Z',
  ], W) +
    // small round tap handle on top
    line(82, 36, 82, 29) + circle(82, 26, 4.2, W) +
    // two drops falling freely below the spout
    drop(72.5, 53, 8, { filled: true }) + drop(72.5, 63, 8, { filled: true });
  // pipe wrench held in front hand, angled gently down-right so jaw grips vertical pipe cleanly below the drops
  const m = axis(h.x, h.y + 1, 29), M = (segs, a = W) => path(mapS(m, segs), a);
  const wrench = M([
    'M', [-3, -2.8], 'L', [23, -2.8], 'L', [23, -7.8], 'L', [32, -7.8], 'L', [32, -2.8],
    'L', [27, -2.8], 'L', [27, 2.8], 'L', [32, 2.8], 'L', [32, 7.8], 'L', [23, 7.8],
    'L', [23, 2.8], 'L', [-3, 2.8], 'Z',
  ]);
  return pipe + person({ ...o, prop: wrench }) + handDot(h.x, h.y, o.scale) + visorCap(p.head, { dir: 1 });
};
ART.idraulico = drawIdraulico(false);
ART_F.idraulico = drawIdraulico(true);

// 16. muratore (m only): safety hard hat, trowel cleanly above brick wall (3 rows of offset bricks)
ART.muratore = (() => {
  const o = { x: 26, scale: 0.86, facing: 'right', arms: ['offer', 'down'], hair: 'none', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const trowel = line(h.x - 1, h.y - 2, h.x + 6, h.y - 4) +
    poly([[h.x + 6, h.y - 4], [h.x + 23, h.y - 4], [h.x + 14, h.y - 11]]);
  const bx = 54, bw = 38, rh = 8.5, topY = GROUND - 3 * rh;
  const wall = rect(bx, topY, bw, 3 * rh, 1, W) +
    line(bx, topY + rh, bx + bw, topY + rh) + line(bx, topY + 2 * rh, bx + bw, topY + 2 * rh) +
    line(bx + 13, topY, bx + 13, topY + rh) + line(bx + 26, topY, bx + 26, topY + rh) +
    line(bx + 19, topY + rh, bx + 19, topY + 2 * rh) +
    line(bx + 13, topY + 2 * rh, bx + 13, GROUND) + line(bx + 26, topY + 2 * rh, bx + 26, GROUND);
  return wall + person({ ...o, prop: trowel }) + handDot(h.x, h.y, o.scale) + hardHat(p.head, 1);
})();

// 17. falegname (m only): apron, handsaw (closed D-handle + tapered blade + bottom teeth) crossing plank on A-trestle + 3 sawdust dots
ART.falegname = (() => {
  const o = { x: 25, scale: 0.83, facing: 'right', arms: ['offer', 'down'], hair: 'short', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const py = 65;
  // A-shaped trestle with two splayed legs and crossbar
  const trestle = line(68, py + 7, 58, GROUND) + line(81, py + 7, 91, GROUND) + line(62, 82, 87, 82);
  // clear horizontal plank resting on trestle (35x7)
  const plank = rect(56.5, py, 35, 7, 1.2, W);
  // handsaw angled down-right crossing the plank: closed D-handle + tapered trapezoidal blade (~25 long) + 4 crisp bottom teeth
  const m = axis(h.x, h.y - 3, 29), M = (segs, a = W) => path(mapS(m, segs), a);
  const handle = M(['M', [-4, -5.5], 'L', [3, -5.5], 'Q', [6.5, -5.5], [6.5, 0], 'Q', [6.5, 5.5], [3, 5.5], 'L', [-4, 5.5], 'Z']) +
    M(['M', [-1.5, -2.5], 'L', [2, -2.5], 'Q', [3.5, -2.5], [3.5, 0], 'Q', [3.5, 2.5], [2, 2.5], 'L', [-1.5, 2.5], 'Z'], `${W} stroke-width="2"`);
  const blade = M([
    'M', [5.5, -4.6], 'L', [30, -2.2], 'L', [30, 2.6],
    'L', [25.5, 5.4], 'L', [22, 2.6], 'L', [17.5, 5.6], 'L', [14, 2.8],
    'L', [9.5, 5.6], 'L', [5.5, 3.8], 'Z',
  ]);
  // 3 small solid sawdust dots falling cleanly inside the trestle below the cut
  const dust = circle(67, 76, 1.9, DOT) + circle(73, 79, 1.8, DOT) + circle(69, 87, 1.8, DOT);
  return trestle + plank + dust + person({ ...o, prop: blade + handle }) + handDot(h.x, h.y, o.scale) + apron(p);
})();

// 18. contadino / contadina: wide straw hat, pitchfork gripped in hand, 3 sprouting plants in furrow line
const drawContadino = (f = false) => {
  const o = { x: 28, scale: 0.86, facing: 'right', arms: ['offer', 'down'], hair: f ? 'long' : 'none', extra: f ? 'skirt' : '', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const fx = h.x + 3;
  const fork = line(fx, 35, fx, GROUND) +
    path(['M', [fx - 9, 19], 'L', [fx - 9, 31], 'Q', [fx - 9, 37], [fx, 37], 'Q', [fx + 9, 37], [fx + 9, 31], 'L', [fx + 9, 19]]) +
    line(fx, 18, fx, 37);
  const sprout = (x) => line(x, GROUND, x, GROUND - 11) +
    path(['M', [x, GROUND - 7], 'Q', [x - 5, GROUND - 12], [x - 7, GROUND - 9]]) +
    path(['M', [x, GROUND - 8], 'Q', [x + 5, GROUND - 13], [x + 7, GROUND - 10]]);
  const field = line(54, GROUND, 94, GROUND) + sprout(64) + sprout(77) + sprout(89);
  return field + person({ ...o, prop: fork }) + handDot(h.x, h.y, o.scale) + strawHat(p.head);
};
ART.contadino = drawContadino(false);
ART_F.contadino = drawContadino(true);

// 19. giardiniere / giardiniera: cap, elevated watering can pouring drops cleanly onto 2 tulips/flowers
const drawGiardiniere = (f = false) => {
  const o = { x: 24, scale: 0.86, facing: 'right', arms: ['offer', 'down'], hair: f ? 'ponytail' : 'none', extra: f ? 'skirt' : '', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const cx = h.x + 11, cy = h.y - 5;
  const can = rot(
    path(['M', [cx - 9, cy - 5], 'Q', [cx - 17, cy - 5], [cx - 17, cy + 2], 'Q', [cx - 17, cy + 8], [cx - 9, cy + 7]]) +
    rect(cx - 9, cy - 8, 17, 15, 2.5, W) +
    path(['M', [cx + 8, cy + 3], 'L', [cx + 21, cy - 6], 'L', [cx + 23, cy - 2], 'L', [cx + 8, cy + 7], 'Z'], W),
    28, cx, cy,
  );
  const water = drop(75, 58, 8.5, { filled: true }) + drop(83, 62, 8.5, { filled: true });
  // 2 clean tulip flowers (matching things.js giardino) with generous air above them
  const tulip = (x, topY) => line(x, GROUND, x, topY + 6) +
    path(['M', [x, topY + 6], 'C', [x - 7, topY + 5], [x - 7.5, topY - 2], [x - 5, topY - 6],
      'L', [x - 2, topY - 2], 'L', [x, topY - 7], 'L', [x + 2, topY - 2], 'L', [x + 5, topY - 6],
      'C', [x + 7.5, topY - 2], [x + 7, topY + 5], [x, topY + 6], 'Z'], W);
  const garden = line(56, GROUND, 94, GROUND) + tulip(67, 77) + tulip(86, 76);
  return garden + water + person({ ...o, prop: can }) + visorCap(p.head, { dir: 1 });
};
ART.giardiniere = drawGiardiniere(false);
ART_F.giardiniere = drawGiardiniere(true);

// 20. spazzino / spazzina: vest with 2 reflective bands, street broom + clean swish lines, wheeled bin
const drawSpazzino = (f = false) => {
  const o = { x: 24, scale: 0.86, facing: 'right', arms: ['offer', 'down'], hair: f ? 'ponytail' : 'short', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const broom = line(h.x - 2, h.y - 8, 56, 82) +
    path(['M', [47, 82], 'L', [65, 82], 'L', [67, GROUND], 'L', [45, GROUND], 'Z'], W) +
    line(52, 86, 52, GROUND) + line(56, 86, 56, GROUND) + line(60, 86, 60, GROUND);
  const swish = motionLines(42, 86, { kind: 'swish', dir: 'left', n: 2, len: 9, gap: 5 });
  const bin = path(['M', [73, 54], 'L', [91, 54], 'L', [89, 86], 'L', [75, 86], 'Z'], W) +
    rect(71, 49, 22, 5.5, 2, W) + line(71, 51, 67, 51) +
    circle(76, GROUND - 5, 5, W) + circle(76, GROUND - 5, 1.8, DOT);
  return bin + swish + person({ ...o, prop: broom }) + handDot(h.x, h.y, o.scale) + reflectiveBands(p, true);
};
ART.spazzino = drawSpazzino(false);
ART_F.spazzino = drawSpazzino(true);

// 21. parrucchiere / parrucchiera: standing behind child on visible salon stool, crisp open scissors above hair + comb well inside x>=8
const drawParrucchiere = (f = false) => {
  const a = { x: 31, scale: 0.84, facing: 'right', arms: ['reach', 'down'], hair: f ? 'long' : 'short', extra: f ? 'skirt' : '', expr: 'happy' };
  // child seated on a raised salon stool (y=79) so the stool seat + two legs down to GROUND=92 are unmistakably visible
  const c = { x: 74, y: 79, scale: 0.74, child: true, legs: 'sit', facing: 'right', hair: 'curly', expr: 'happy' };
  const pa = personPoints(a), pc = personPoints(c);
  // visible salon stool (thick seat slab + two splayed sturdy legs to GROUND)
  const sx0 = pc.seat.back - 3, sx1 = pc.seat.knee.x + 3, sy = pc.seat.y;
  const stool = line(sx0 + 3, sy + 2, sx0 + 1, GROUND) + line(sx1 - 3, sy + 2, sx1 - 1, GROUND) +
    rect(sx0, sy - 1.5, sx1 - sx0, 4.2, 1.8, W);
  // open scissors (two ring handles + two straight crossing blades) just above child's hair
  const scis = smallScissors(pa.hand.front.x + 11.5, pa.hand.front.y - 4, 24, 17.5);
  // comb held cleanly in back hand well inside x>=8
  const hb = pa.hand.back;
  const cx0 = Math.max(15, hb.x - 3);
  const comb = rect(cx0, hb.y - 8, 4.2, 16, 1.5, W) +
    line(cx0, hb.y - 6, cx0 - 5.5, hb.y - 6) +
    line(cx0, hb.y - 2, cx0 - 5.5, hb.y - 2) +
    line(cx0, hb.y + 2, cx0 - 5.5, hb.y + 2) +
    line(cx0, hb.y + 6, cx0 - 5.5, hb.y + 6);
  return stool + person(c) + comb + person(a) + scis;
};
ART.parrucchiere = drawParrucchiere(false);
ART_F.parrucchiere = drawParrucchiere(true);

// 22. veterinario / veterinaria: doctor coat + stethoscope listening to dog sitting on table
const drawVeterinario = (f = false) => {
  const o = { x: 25, scale: 0.86, facing: 'right', arms: ['offer', 'down'], hair: f ? 'long' : 'short', extra: 'coat stethoscope', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const ty = 66;
  const table = rect(50, ty, 42, 5.5, 1.5, W) + line(55, ty + 5.5, 55, GROUND) + line(87, ty + 5.5, 87, GROUND);
  const dog = sittingDog(75, ty);
  const listen = path(['M', [p.chest.x + 4, p.chest.y + 4], 'Q', [h.x + 4, h.y + 10], [63, ty - 11]]) +
    circle(64, ty - 11, 3.2, W);
  return table + dog + person(o) + listen;
};
ART.veterinario = drawVeterinario(false);
ART_F.veterinario = drawVeterinario(true);

// 23. pediatra (m/f): standing doctor (coat + stethoscope on neck) holding a happy baby/toddler in arms + small teddy bear at feet
const drawPediatra = (f = false) => {
  const doc = { x: 34, scale: 0.9, facing: 'right', arms: ['hold', 'down'], hair: f ? 'long' : 'short', extra: 'coat stethoscope', expr: 'happy' };
  const pd = personPoints(doc);
  // toddler/baby cradled on the right at chest height (head r=8.8), stethoscope stays clearly on doctor's neck
  const bx = 54, by = 43, br = 8.8;
  const babyBody = path([
    'M', [bx - 7.5, by + br - 0.5], 'Q', [bx - 9, by + br + 12], [bx - 4, by + br + 16],
    'L', [bx + 6, by + br + 16], 'Q', [bx + 10, by + br + 12], [bx + 7.5, by + br - 0.5], 'Z',
  ], W);
  const babyLegs = tube([[bx - 3, by + br + 15], [bx - 5, by + br + 21]], 3.0) +
    tube([[bx + 4, by + br + 15], [bx + 7, by + br + 21]], 3.0);
  const babyHead = head({ x: bx, y: by, r: br, expr: 'happy', hair: 'curly', look: -0.1 });
  // cradling front forearm wrapping securely underneath/across baby's lower body (clean single arm, no extra stub)
  const cradleArm = tube([[pd.elbow.front.x - 1, pd.elbow.front.y], [bx - 1, by + br + 12.5], [bx + 8, by + br + 9]], 3.4) +
    handDot(bx + 8, by + br + 9, 0.85);
  // small friendly sitting teddy bear at the feet on the right (x=79, sitting on GROUND=92)
  const tx = 79, ty = GROUND;
  const bear = circle(tx - 6.5, ty - 24.5, 3.4, W) + circle(tx + 6.5, ty - 24.5, 3.4, W) +
    ellipse(tx, ty - 8.5, 7.6, 8.2, W) +
    circle(tx - 6.5, ty - 3.5, 3.4, W) + circle(tx + 6.5, ty - 3.5, 3.4, W) +
    circle(tx, ty - 19, 7.0, W) +
    circle(tx - 2.4, ty - 20.4, 1.2, DOT) + circle(tx + 2.4, ty - 20.4, 1.2, DOT) +
    ellipse(tx, ty - 17, 1.8, 1.3, DOT);
  return bear + person(doc) + babyLegs + babyBody + babyHead + cradleArm;
};
ART.pediatra = drawPediatra(false);
ART_F.pediatra = drawPediatra(true);

// 24. dentista (m/f): coat + mask + dental mirror cleanly clear of big molar tooth with sparkle
const drawDentista = (f = false) => {
  const o = { x: 25, scale: 0.86, facing: 'right', arms: ['offer', 'down'], hair: f ? 'long' : 'short', extra: 'coat mask', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const mirror = line(h.x - 1, h.y + 3, h.x + 8, h.y - 10) + circle(h.x + 10.5, h.y - 13, 4, W);
  const bigTooth = tooth(79, 63, 0.54) + sparkle(88, 36, 7);
  return bigTooth + person({ ...o, prop: mirror });
};
ART.dentista = drawDentista(false);
ART_F.dentista = drawDentista(true);

// 25. farmacista (m/f): coat behind counter handing medicine bottle across, shelf of bottles behind (NO cross)
const drawFarmacista = (f = false) => {
  const o = { x: 26, scale: 0.86, facing: 'right', arms: ['offer', 'down'], hair: f ? 'long' : 'short', extra: 'coat', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const cy = 66;
  const bottle = (x, botY, w = 8, bh = 13) =>
    rect(x + w * 0.2, botY - bh - 3.5, w * 0.6, 3.5, 1, K) +
    rect(x, botY - bh, w, bh, 2, W) + line(x, botY - bh * 0.55, x + w, botY - bh * 0.55);
  const shelf = line(54, 34, 92, 34) + bottle(56, 34, 8, 12) + bottle(69, 34, 9, 15) + bottle(83, 34, 7.5, 11);
  const counter = rect(8, cy, 84, GROUND - cy, 2, W) + line(6, cy, 94, cy);
  const med = bottle(h.x + 7, cy - 1, 11, 17) + rect(h.x + 21, cy - 11, 13, 11, 2, W);
  return shelf + person(o) + counter + med + handDot(h.x + 1, h.y, o.scale);
};
ART.farmacista = drawFarmacista(false);
ART_F.farmacista = drawFarmacista(true);

// 26. logopedista (m/f): adult & child at table; adult's open 'o' mouth + side pointing hand + tiny speechBubble, tilted AAC picture board
const drawLogopedista = (f = false) => {
  const a = { x: 23, scale: 0.76, legs: 'sit', facing: 'right', arms: ['reach', 'down'], hair: f ? 'long' : 'short', expr: 'none' };
  const c = { x: 77, scale: 0.76, child: true, legs: 'sit', facing: 'left', arms: 'down', hair: 'short', expr: 'happy' };
  const pa = personPoints(a), pc = personPoints(c), hd = pa.head;
  const chA = chair({ x: (pa.seat.back + pa.seat.knee.x) / 2, seat: pa.seat.y, depth: Math.abs(pa.seat.knee.x - pa.seat.back), facing: 'right', back: 19 });
  const chC = chair({ x: (pc.seat.back + pc.seat.knee.x) / 2, seat: pc.seat.y, depth: Math.abs(pc.seat.knee.x - pc.seat.back), facing: 'left', back: 15 });
  // friendly dot eyes + clear open 'o' mouth on adult
  const fx = hd.x + 0.14 * hd.r, ey = hd.y - 0.04 * hd.r, my = hd.y + 0.42 * hd.r, dx = 0.36 * hd.r;
  const adultFace = circle(fx - dx, ey, 1.4, DOT) + circle(fx + dx, ey, 1.4, DOT) +
    ellipse(fx, my, 2.0, 2.5, `${W} stroke-width="2.1"`);
  // hand at the end of the raised front arm beside the face, pointing left at the mouth (no arm across the face!)
  const ptrHand = `<g stroke-width="2.2">${hand({ x: pa.hand.front.x - 1.5, y: pa.hand.front.y + 1.5, size: 17, kind: 'point', flip: true })}</g>`;
  // tiny speechBubble above adult & child
  const bubble = speechBubble(51, 21, 22, 13, { tail: 'left' });
  const ty = 72;
  const table = line(36, ty, 64, ty) + line(40, ty, 40, GROUND) + line(60, ty, 60, GROUND);
  // tilted 2x2 AAC picture board on the table facing the child, with 4 crisp mini glyphs (circle, heart, star, dot)
  const boardBack = line(40, ty, 43, ty - 10);
  const aac = path(['M', [42, ty], 'L', [46, ty - 18], 'L', [64, ty - 18], 'L', [60, ty], 'Z'], W) +
    '<g stroke-width="1.8">' +
    line(55, ty - 18, 51, ty) + line(44, ty - 9, 62, ty - 9) +
    '</g>' +
    circle(49.2, ty - 13.5, 2.1, `${W} stroke-width="1.7"`) +
    heart(58.2, ty - 13.5, 4.8, { filled: true }) +
    star(47.2, ty - 4.5, 2.5, { filled: true }) +
    circle(55.8, ty - 4.5, 1.9, DOT);
  return chA + chC + person(a) + adultFace + ptrHand + bubble + person(c) + table + boardBack + aac;
};
ART.logopedista = drawLogopedista(false);
ART_F.logopedista = drawLogopedista(true);

// 27. educatore / educatrice: adult & child at low table building a 3-block tower together, both smiling
const drawEducatore = (f = false) => {
  const a = { x: 19, scale: 0.8, legs: 'sit', facing: 'right', arms: ['offer', 'down'], hair: f ? 'long' : 'short', expr: 'happy' };
  const c = { x: 81, scale: 0.8, child: true, legs: 'sit', facing: 'left', arms: ['offer', 'down'], hair: 'curly', expr: 'very-happy' };
  const pa = personPoints(a), pc = personPoints(c);
  const chA = chair({ x: (pa.seat.back + pa.seat.knee.x) / 2, seat: pa.seat.y, depth: Math.abs(pa.seat.knee.x - pa.seat.back), facing: 'right', back: 20 });
  const chC = chair({ x: (pc.seat.back + pc.seat.knee.x) / 2, seat: pc.seat.y, depth: Math.abs(pc.seat.knee.x - pc.seat.back), facing: 'left', back: 16 });
  const ty = 70;
  const table = line(34, ty, 66, ty) + line(38, ty, 38, GROUND) + line(62, ty, 62, GROUND);
  // chunky 3-block tower (wider blocks, slight playful offset)
  const bw = 12, bh = 9.5;
  const blocks = rect(50 - bw / 2, ty - bh, bw, bh, 1.5, W) +
    rect(49 - bw / 2, ty - 2 * bh, bw, bh, 1.5, W) +
    rect(51 - bw / 2, ty - 3 * bh, bw, bh, 1.5, W);
  return chA + chC + table + blocks + person(a) + person(c);
};
ART.educatore = drawEducatore(false);
ART_F.educatore = drawEducatore(true);

// 28. paziente (m/f): child in hospital pyjamas sitting up in bed with neat wrist ID band (nothing protruding)
const drawPaziente = (f = false) => {
  const bp = bedPoints({});
  const o = { child: true, scale: 0.82, legs: 'sit', facing: 'right', arms: ['out', 'down'], expr: 'happy', hair: f ? 'pigtails' : 'short', extra: 'pyjamas', x: 34, y: bp.top + 1 };
  const p = personPoints(o);
  const blanket = path(['M', [p.hip.x - 4, bp.top + 4], 'L', [p.hip.x - 4, p.seat.y - 3], 'Q', [p.hip.x, p.seat.y - 7], [p.hip.x + 8, p.seat.y - 6],
    'L', [bp.right - 12, p.seat.y - 5], 'Q', [bp.right - 9, p.seat.y - 4], [bp.right - 9, p.seat.y + 1], 'L', [bp.right - 9, bp.top + 4], 'Z'], W);
  // thin band wrapped neatly around the wrist (two short parallel strokes across arm tube + one small filled rectangle, nothing protruding)
  const wx = p.hand.front.x - 5.5, wy = p.hand.front.y;
  const idBand = line(wx - 2.6, wy - 4.0, wx - 2.6, wy + 4.0, 'stroke-width="2.4"') +
    line(wx + 2.6, wy - 4.0, wx + 2.6, wy + 4.0, 'stroke-width="2.4"') +
    rect(wx - 1.8, wy - 2.2, 3.6, 4.4, 0.5, 'fill="currentColor" stroke="none"');
  return bed({ rails: true }) + person(o) + blanket + idBand;
};
ART.paziente = drawPaziente(false);
ART_F.paziente = drawPaziente(true);

// 29. scienziato / scienziata: lab coat + safety goggles, holding up round flask with 3 bubbles + sparkle
const drawScienziato = (f = false) => {
  const o = { x: 30, scale: 0.86, facing: 'right', arms: ['offer', 'down'], hair: f ? 'ponytail' : 'curly', extra: 'coat glasses', expr: 'happy' };
  const p = personPoints(o), h = p.hand.front;
  const fx = h.x + 11, fy = h.y + 1;
  const flask = path(['M', [fx - 3.5, fy - 19], 'L', [fx - 3.5, fy - 10], 'A', '10.5 10.5 0 1 0', [fx + 3.5, fy - 10], 'L', [fx + 3.5, fy - 19], 'Z'], W) +
    line(fx - 5.5, fy - 19, fx + 5.5, fy - 19) +
    path(['M', [fx - 9, fy + 2], 'Q', [fx, fy - 1], [fx + 9, fy + 2]]);
  const bubbles = circle(fx - 2, fy - 26, 2.6, W) + circle(fx + 5, fy - 32, 3.4, W) + circle(fx - 5, fy - 37, 2.2, W);
  return person({ ...o, prop: flask }) + bubbles + sparkle(fx + 16, fy - 24, 6);
};
ART.scienziato = drawScienziato(false);
ART_F.scienziato = drawScienziato(true);

// 30. esploratore / esploratrice: wide-brim safari hat, backpack, binoculars at eyes, small unfolded map with fold line, dashed path & X
const drawEsploratore = (f = false) => {
  const o = { x: 52, scale: 0.85, facing: 'right', arms: ['reach', 'down'], hair: f ? 'ponytail' : 'none', expr: 'happy' };
  const p = personPoints(o), hd = p.head, hf = p.hand.front, hb = p.hand.back;
  // backpack behind back + strap across chest
  const pack = rect(p.chest.x - 20, p.chest.y - 10, 12, 22, 4, W);
  const strap = line(p.chest.x - 7, p.chest.y - 9, p.chest.x - 7, p.hip.y - 2);
  // side-profile binoculars held cleanly at eye level by the raised front hand
  const bx = hd.x + hd.r * 0.72, by = hd.y + 0.04 * hd.r;
  const bino = path(['M', [bx, by - 3.5], 'L', [bx + 18, by - 5.8], 'L', [bx + 18, by + 5.8], 'L', [bx, by + 3.5], 'Z'], W) +
    line(bx + 11.5, by - 5, bx + 11.5, by + 5) +
    ellipse(bx + 18, by, 2.5, 5.8, W);
  // small unfolded map held cleanly in back hand: folded 2-panel rectangle + fold line + dashed trail + small X
  const mw = 23, mh = 18, mx = hb.x - mw + 2, my = hb.y - 4;
  const map = path([
    'M', [mx, my + 2], 'L', [mx + mw / 2, my], 'L', [mx + mw, my + 2],
    'L', [mx + mw, my + mh], 'L', [mx + mw / 2, my + mh - 2], 'L', [mx, my + mh], 'Z',
  ], W) +
    line(mx + mw / 2, my, mx + mw / 2, my + mh - 2, 'stroke-width="2.1"') +
    '<g stroke-width="2.1">' +
    path(['M', [mx + 3.5, my + 13.5], 'Q', [mx + 7, my + 10], [mx + 9.5, my + 9.5]], 'stroke-dasharray="2.5 2.5"') +
    path(['M', [mx + 14.5, my + 8.5], 'L', [mx + 19.5, my + 13.5], 'M', [mx + 19.5, my + 8.5], 'L', [mx + 14.5, my + 13.5]]) +
    '</g>';
  return pack + person(o) + strap + map + handDot(hb.x, hb.y, o.scale) + bino + handDot(hf.x, hf.y, o.scale) + safariHat(hd);
};
ART.esploratore = drawEsploratore(false);
ART_F.esploratore = drawEsploratore(true);

// 31. pittore / pittrice: beret, palette with 3 dots inside left margin, brush, canvas on 3-legged easel with sun
const drawPittore = (f = false) => {
  const o = { x: 30, scale: 0.84, facing: 'right', arms: ['offer', 'swingback'], hair: f ? 'long' : 'none', extra: f ? 'skirt' : '', expr: 'happy' };
  const p = personPoints(o), hf = p.hand.front, hb = p.hand.back;
  const easel = line(76, 20, 64, GROUND) + line(76, 20, 88, GROUND) + line(76, 58, 76, GROUND) +
    rect(60, 26, 32, 30, 2, W) + line(57, 56, 94, 56);
  const sunC = circle(76, 41, 5.5, W) +
    [0, 60, 120, 180, 240, 300].map(a => line(76 + Math.cos(a * DEG) * 8, 41 + Math.sin(a * DEG) * 8, 76 + Math.cos(a * DEG) * 10.5, 41 + Math.sin(a * DEG) * 10.5)).join('');
  // clear teardrop brush in front hand touching canvas
  const brush = line(hf.x - 2, hf.y + 4, hf.x + 11, hf.y - 7) +
    path(['M', [hf.x + 9, hf.y - 8], 'Q', [hf.x + 15, hf.y - 12], [hf.x + 18, hf.y - 11], 'Q', [hf.x + 16, hf.y - 5], [hf.x + 12, hf.y - 4], 'Z'], K);
  // painter's palette well inside left margin with 3 dots + thumb hole
  const px = Math.max(16, hb.x - 2), py = hb.y - 1;
  const pal = ellipse(px, py, 9.5, 7.5, W) +
    circle(px - 4.5, py - 2, 1.7, DOT) + circle(px + 0.5, py - 3, 1.7, DOT) + circle(px + 4.5, py + 0.5, 1.7, DOT);
  return easel + sunC + person({ ...o, prop: brush }) + pal + beret(p.head);
};
ART.pittore = drawPittore(false);
ART_F.pittore = drawPittore(true);

// 32. cantante (m/f): adult holding filled-head microphone on thicker handle in front of open mouth + 2 music notes
const drawCantante = (f = false) => {
  const o = { x: 31, scale: 0.88, facing: 'right', arms: ['offer', 'down'], hair: f ? 'long' : 'short', extra: f ? 'skirt' : '', expr: 'very-happy' };
  const p = personPoints(o), h = p.hand.front, hd = p.head;
  // filled black ball microphone head (r~5) on a short thicker tapered handle
  const mx = hd.x + hd.r + 7, my = hd.y + hd.r * 0.44;
  const micHandle = path([
    'M', [mx - 2.6, my + 3.5], 'L', [mx + 2.6, my + 4.5],
    'L', [h.x + 2.5, h.y + 4.5], 'L', [h.x - 1.8, h.y + 3.2], 'Z',
  ], W);
  const micHead = circle(mx, my, 4.9, K);
  return person({ ...o, prop: micHandle + micHead }) + handDot(h.x, h.y, o.scale) + note(72, 33, 19) + notes2(74, 62, 17, 13);
};
ART.cantante = drawCantante(false);
ART_F.cantante = drawCantante(true);

// 33. musicista (m/f): adult playing clean uncluttered violin under chin with diagonal bow + 2 music notes
const drawMusicista = (f = false) => {
  const o = { x: 34, scale: 0.88, facing: 'right', arms: ['offer', 'down'], hair: f ? 'long' : 'short', extra: f ? 'skirt' : '', expr: 'happy' };
  const p = personPoints(o), hd = p.head, hf = p.hand.front;
  const vx = hd.x + 11, vy = hd.y + hd.r + 4;
  const violin = rot(
    path([
      'M', [vx - 11, vy - 4], 'C', [vx - 11, vy - 10], [vx - 2, vy - 10], [vx, vy - 5],
      'C', [vx + 3, vy - 9], [vx + 11, vy - 8], [vx + 11, vy],
      'C', [vx + 11, vy + 8], [vx + 3, vy + 9], [vx, vy + 5],
      'C', [vx - 2, vy + 10], [vx - 11, vy + 10], [vx - 11, vy + 4], 'Z',
    ], W) + line(vx + 11, vy, vx + 25, vy) + circle(vx + 26, vy, 2, K),
    15, vx, vy,
  );
  const bow = line(vx - 4, vy + 19, vx + 16, vy - 14);
  return person({ ...o, prop: violin + bow }) + handDot(hf.x, hf.y, o.scale) + note(80, 34, 18) + note(85, 58, 17);
};
ART.musicista = drawMusicista(false);
ART_F.musicista = drawMusicista(true);

// 34. ballerino / ballerina: dancer on tiptoe, smooth curved ballet-fifth arms (all ink y>=8), lifted leg, swish lines, tutu on f
const drawBallerino = (f = false) => {
  const cx = 50, s = 0.85;
  // smooth rounded ballet fifth-position arcs rising from shoulders and meeting above head (all ink >= y=8)
  const arms = curvedTube(['M', [cx - 9.5, 48.5], 'C', [cx - 24, 38.5], [cx - 20, 14.5], [cx - 1.5, 13.5]], 3.5) +
    curvedTube(['M', [cx + 9.5, 48.5], 'C', [cx + 24, 38.5], [cx + 20, 14.5], [cx + 1.5, 13.5]], 3.5);
  // standing tiptoe leg ends at GROUND - 5.5 so outer stroke touches GROUND=92 cleanly (<= 93.5)
  const legs = tube([[cx - 3, 67], [cx - 3, GROUND - 5.5]], 4.6) +
    tube([[cx + 4, 66], [cx + 18, 70], [cx + 27, 63]], 4.4);
  const torso = path([
    'M', [cx - 10, 46], 'Q', [cx, 45], [cx + 10, 46], 'L', [cx + 8, 67], 'L', [cx - 8, 67], 'Z',
  ], W);
  const tutu = f
    ? path([
      'M', [cx - 9, 63], 'L', [cx + 9, 63], 'L', [cx + 24, 70],
      'L', [cx + 16, 74], 'L', [cx + 9, 70], 'L', [cx, 75], 'L', [cx - 9, 70], 'L', [cx - 16, 74], 'L', [cx - 24, 70], 'Z',
    ], W)
    : '';
  // ballet bun tucked cleanly below the arm arch with crisp air gap
  const bun = f ? circle(cx, 24, 3.6, K) : '';
  const hd = head({ x: cx, y: 35.5, r: 10.8 * s, expr: 'happy', hair: 'short' });
  const swish = motionLines(17, 59, { kind: 'swish', dir: 'down', n: 2, len: 13, gap: 6 }) +
    motionLines(83, 51, { kind: 'swish', dir: 'up', n: 2, len: 13, gap: 6 });
  return swish + bun + arms + legs + torso + tutu + hd;
};
ART.ballerino = drawBallerino(false);
ART_F.ballerino = drawBallerino(true);

// 35. calciatore / calciatrice: jersey with crisp '9', shorts + sock stripes, kicking football + staggered speed motionLines
const drawCalciatore = (f = false) => {
  const o = { x: 33, scale: 0.85, facing: 'right', legs: 'run', arms: 'swing', hair: f ? 'ponytail' : 'short', expr: 'very-happy' };
  const p = personPoints(o);
  const cx = p.chest.x + 1, cy = p.chest.y;
  const digit9 = '<g stroke-width="2.3">' +
    circle(cx, cy - 2.6, 3.1, W) +
    path(['M', [cx + 3.1, cy - 2.6], 'L', [cx + 3.1, cy + 3.2], 'Q', [cx + 3.1, cy + 6.2], [cx - 2.4, cy + 6.2]]) +
    '</g>';
  const shorts = line(p.hip.x - 10, p.hip.y - 3, p.hip.x + 10, p.hip.y - 3);
  // football sock stripe cleanly on the front shin
  const socks = line(41, 82, 46.5, 82, 'stroke-width="2.4"');
  const ball = football(79, GROUND - 12, 11.5);
  // 3 staggered speed lines (6/10/6) behind ball, slightly above ball centre (never reads as '=')
  const ml = '<g stroke-width="2.6">' +
    motionLines(64, GROUND - 16.5, { kind: 'speed', dir: 'left', n: 3, len: 6, gap: 5 }) +
    line(64, GROUND - 16.5, 54, GROUND - 16.5) +
    '</g>';
  return ml + person(o) + digit9 + shorts + socks + ball;
};
ART.calciatore = drawCalciatore(false);
ART_F.calciatore = drawCalciatore(true);

// 36. allenatore / allenatrice: tracksuit, whistle on cord at mouth + soundWaves, clipboard in back hand, pointing
const drawAllenatore = (f = false) => {
  const o = { x: 45, scale: 0.86, facing: 'right', arms: ['point', 'swingback'], hair: f ? 'ponytail' : 'short', expr: 'happy' };
  const p = personPoints(o), hd = p.head, hb = p.hand.back;
  const suit = line(p.chest.x, p.chest.y - 9, p.chest.x, p.hip.y - 1) +
    path(['M', [p.chest.x - 5, p.chest.y - 9], 'L', [p.chest.x, p.chest.y - 4], 'L', [p.chest.x + 5, p.chest.y - 9]]);
  const mx = hd.x + hd.r * 0.82, my = hd.y + hd.r * 0.4;
  const cord = path(['M', [p.chest.x + 2, p.chest.y - 8], 'Q', [mx + 1, my + 8], [mx + 4, my + 2]]);
  const cx = Math.max(10, hb.x - 15);
  const clip = rect(cx, hb.y - 12, 15, 20, 2, W) +
    rect(cx + 4.5, hb.y - 14.5, 6, 4, 1, K) +
    line(cx + 3, hb.y - 5, cx + 12, hb.y - 5) + line(cx + 3, hb.y, cx + 11, hb.y) + line(cx + 3, hb.y + 5, cx + 10, hb.y + 5);
  return clip + person(o) + suit + cord + mouthWhistle(mx, my);
};
ART.allenatore = drawAllenatore(false);
ART_F.allenatore = drawAllenatore(true);

// 37. figlio / figlia (+ plural variants): kinship tree — 2 parent heads joined by line, vertical line down to 1 or 2 children
const drawFiglio = (f = false, pl = false) => {
  const dad = { x: 30, y: 20, r: 9.2 };
  const mum = { x: 70, y: 20, r: 9.2 };
  const parents = head({ ...dad, expr: 'happy', hair: 'short', extra: 'beard' }) +
    head({ ...mum, expr: 'happy', hair: 'long' });
  if (!pl) {
    const c = { x: 50, scale: 0.76, child: true, hair: f ? 'pigtails' : 'short', extra: f ? 'skirt' : '', expr: 'very-happy' };
    const hc = personPoints(c).head;
    const tree = line(dad.x + dad.r, dad.y, mum.x - mum.r, mum.y) +
      line(50, dad.y, 50, hc.y - hc.r - 3.5);
    return tree + parents + person(c);
  }
  const c1 = { x: 28, scale: 0.65, child: true, hair: f ? 'pigtails' : 'short', extra: f ? 'skirt' : '', expr: 'very-happy' };
  const c2 = { x: 72, scale: 0.65, child: true, hair: f ? 'long' : 'curly', extra: f ? 'skirt' : '', expr: 'very-happy' };
  const h1 = personPoints(c1).head, h2 = personPoints(c2).head;
  const top = h1.y - h1.r - 3.5, mid = 35.5;
  const tree = line(dad.x + dad.r, dad.y, mum.x - mum.r, mum.y) +
    line(50, dad.y, 50, mid) +
    polyline([[h1.x, top], [h1.x, mid], [h2.x, mid], [h2.x, top]]);
  return tree + parents + person(c1) + person(c2);
};
ART.figlio = drawFiglio(false, false);
ART_F.figlio = drawFiglio(true, false);
ART_PL.figlio = drawFiglio(false, true);
ART_FPL.figlio = drawFiglio(true, true);

// 38. nipote (m/f + plural variants): kinship tree — 2 grandparent heads (nonno + nonna) joined by line, down to 1 or 2 children with outlined heart off chest
const drawNipote = (f = false, pl = false) => {
  const nonno = { x: 28, y: 20, r: 9.2 };
  const nonna = { x: 72, y: 20, r: 9.2 };
  const nonnaBun = circle(nonna.x + 0.82 * nonna.r, nonna.y - 0.72 * nonna.r, 0.42 * nonna.r, W);
  const nonnaWhiteHair = hair({ ...nonna, style: 'short', side: 1 }).front.replace(K, W);
  const grandparents = head({ ...nonno, expr: 'happy', hair: 'bald', extra: 'glasses moustache' }) +
    nonnaBun + head({ ...nonna, expr: 'happy', hair: 'none', extra: 'glasses' }) + nonnaWhiteHair;
  if (!pl) {
    const c = { x: 48, scale: 0.75, child: true, facing: 'right', arms: ['offer', 'down'], hair: f ? 'pigtails' : 'short', extra: f ? 'skirt' : '', expr: 'very-happy' };
    const pc = personPoints(c);
    const tree = line(nonno.x + nonno.r, nonno.y, nonna.x - nonna.r, nonna.y) +
      line(48, nonno.y, 48, pc.head.y - pc.head.r - 3.5);
    // outlined white-filled heart held cleanly out to the right at x~68 (never on the chest)
    const hrt = heart(pc.hand.front.x + 2, pc.hand.front.y - 7, 15, { filled: false });
    return tree + grandparents + person({ ...c, prop: hrt });
  }
  const c1 = { x: 27, scale: 0.64, child: true, facing: 'right', arms: ['offer', 'down'], hair: f ? 'pigtails' : 'short', extra: f ? 'skirt' : '', expr: 'very-happy' };
  const c2 = { x: 73, scale: 0.64, child: true, facing: 'left', arms: ['offer', 'down'], hair: f ? 'long' : 'curly', extra: f ? 'skirt' : '', expr: 'very-happy' };
  const h1 = personPoints(c1).head, h2 = personPoints(c2).head;
  const top = h1.y - h1.r - 3.5, mid = 35.5;
  const tree = line(nonno.x + nonno.r, nonno.y, nonna.x - nonna.r, nonna.y) +
    line(50, nonno.y, 50, mid) +
    polyline([[h1.x, top], [h1.x, mid], [h2.x, mid], [h2.x, top]]);
  const hrt = heart(50, 65, 14, { filled: false });
  return tree + grandparents + person(c1) + person(c2) + hrt;
};
ART.nipote = drawNipote(false, false);
ART_F.nipote = drawNipote(true, false);
ART_PL.nipote = drawNipote(false, true);
ART_FPL.nipote = drawNipote(true, true);

// 39. gemello / gemella (+ plural variants): two identical children mirrored, bold matching chest band, arrow on right for sg
const drawGemello = (f = false, pl = false) => {
  const common = { scale: 0.86, child: true, hair: f ? 'pigtails' : 'short', extra: f ? 'skirt' : '', expr: 'very-happy' };
  const a = { ...common, x: 30, facing: 'right' };
  const b = { ...common, x: 70, facing: 'left' };
  const pa = personPoints(a), pb = personPoints(b);
  const band = p => rect(p.chest.x - 9.5 * p.scale, p.chest.y - 1, 19 * p.scale, 4, 0, K);
  const arr = pl ? '' : downArrow(pb.head.x, pb.head.y - pb.head.r - 6);
  return person(a) + band(pa) + person(b) + band(pb) + arr;
};
ART.gemello = drawGemello(false, false);
ART_F.gemello = drawGemello(true, false);
ART_PL.gemello = drawGemello(false, true);
ART_FPL.gemello = drawGemello(true, true);

// 40. compagno / compagna (+ plural variants): two children with prominent backpacks walking side by side
const drawCompagno = (f = false, pl = false) => {
  const a = { x: 28, scale: 0.79, child: true, legs: 'walk', arms: 'swing', facing: 'right', hair: f ? 'ponytail' : 'short', extra: f ? 'skirt' : '', expr: 'happy' };
  const b = { x: 73, scale: 0.79, child: true, legs: 'walk', arms: 'swing', facing: 'right', hair: f ? 'long' : 'curly', extra: f ? 'skirt' : '', expr: 'happy' };
  const pa = personPoints(a), pb = personPoints(b);
  const strap = p => line(p.chest.x - 4 * p.scale, p.chest.y - 6 * p.scale, p.chest.x - 4 * p.scale, p.hip.y - 2);
  const arr = pl ? '' : downArrow(pb.head.x, pb.head.y - pb.head.r - 6);
  return wornBackpack(pa, 1) + person(a) + strap(pa) + wornBackpack(pb, 1) + person(b) + strap(pb) + arr;
};
ART.compagno = drawCompagno(false, false);
ART_F.compagno = drawCompagno(true, false);
ART_PL.compagno = drawCompagno(false, true);
ART_FPL.compagno = drawCompagno(true, true);

// 41. maschio / femmina (+ plural variants): boy + girl side by side; plural shows 2 boys + 1 girl (or 2 girls + 1 boy) with arrows inside x 25..75
const drawMaschio = (f = false, pl = false) => {
  const shortsOf = (pb) => line(pb.hip.x - 9 * pb.scale, pb.hip.y - 3, pb.hip.x + 9 * pb.scale, pb.hip.y - 3) +
    line(pb.hip.x - 8 * pb.scale, pb.hip.y + 6, pb.hip.x - 1 * pb.scale, pb.hip.y + 6) +
    line(pb.hip.x + 1 * pb.scale, pb.hip.y + 6, pb.hip.x + 8 * pb.scale, pb.hip.y + 6);
  if (!pl) {
    const boy = { x: 30, scale: 0.88, child: true, hair: 'short', expr: 'happy' };
    const girl = { x: 70, scale: 0.88, child: true, hair: 'pigtails', extra: 'skirt', expr: 'happy' };
    const pb = personPoints(boy), pg = personPoints(girl);
    const target = f ? pg.head : pb.head;
    return person(boy) + shortsOf(pb) + person(girl) + downArrow(target.x, target.y - target.r - 6);
  }
  const sc = 0.68;
  if (!f) {
    // 2 boys (x=24, x=50) + 1 girl (x=77), arrows over both boys inside x 25..75
    const b1 = { x: 24, scale: sc, child: true, hair: 'short', expr: 'happy' };
    const b2 = { x: 50, scale: sc, child: true, hair: 'curly', expr: 'happy' };
    const g1 = { x: 77, scale: sc, child: true, hair: 'pigtails', extra: 'skirt', expr: 'happy' };
    const p1 = personPoints(b1), p2 = personPoints(b2);
    return person(b1) + shortsOf(p1) + person(b2) + shortsOf(p2) + person(g1) +
      downArrow(25, p1.head.y - p1.head.r - 5) +
      downArrow(p2.head.x, p2.head.y - p2.head.r - 5);
  }
  // 1 boy (x=23) + 2 girls (x=50, x=76), arrows over both girls inside x 25..75
  const b1 = { x: 23, scale: sc, child: true, hair: 'short', expr: 'happy' };
  const g1 = { x: 50, scale: sc, child: true, hair: 'pigtails', extra: 'skirt', expr: 'happy' };
  const g2 = { x: 76, scale: sc, child: true, hair: 'long', extra: 'skirt', expr: 'happy' };
  const pb = personPoints(b1), pg1 = personPoints(g1), pg2 = personPoints(g2);
  return person(b1) + shortsOf(pb) + person(g1) + person(g2) +
    downArrow(pg1.head.x, pg1.head.y - pg1.head.r - 5) +
    downArrow(75, pg2.head.y - pg2.head.r - 5);
};
ART.maschio = drawMaschio(false, false);
ART_F.maschio = drawMaschio(true, false);
ART_PL.maschio = drawMaschio(false, true);
ART_FPL.maschio = drawMaschio(true, true);

// 42. adulto / adulta (+ plural variants): tall adult(s) next to small child, down-arrow(s) over the adult(s)
const drawAdulto = (f = false, pl = false) => {
  if (!pl) {
    const a = { x: 32, scale: 0.8, facing: 'right', hair: f ? 'long' : 'short', extra: f ? 'skirt' : '', expr: 'happy' };
    const c = { x: 72, scale: 0.8, child: true, facing: 'left', arms: 'wave', hair: 'curly', expr: 'happy' };
    const pa = personPoints(a);
    return person(a) + person(c) + downArrow(pa.head.x, pa.head.y - pa.head.r - 5);
  }
  const sc = 0.74;
  const a1 = { x: 23.5, scale: sc, facing: 'right', hair: f ? 'long' : 'short', extra: f ? 'skirt' : '', expr: 'happy' };
  const a2 = { x: 50.5, scale: sc, facing: 'right', hair: f ? 'ponytail' : 'long', extra: 'skirt', expr: 'happy' };
  const c = { x: 80, scale: sc, child: true, facing: 'left', arms: 'wave', hair: 'curly', expr: 'happy' };
  const p1 = personPoints(a1), p2 = personPoints(a2);
  return person(a1) + person(a2) + person(c) +
    downArrow(p1.head.x, p1.head.y - p1.head.r - 4.5) +
    downArrow(p2.head.x, p2.head.y - p2.head.r - 4.5);
};
ART.adulto = drawAdulto(false, false);
ART_F.adulto = drawAdulto(true, false);
ART_PL.adulto = drawAdulto(false, true);
ART_FPL.adulto = drawAdulto(true, true);

// 43. anziano / anziana: both feet flat on GROUND=92, slightly bent knees, stooped upper body (shoulders ~8u ahead of hips), cane ahead of feet
const drawAnziano = (f = false) => {
  const s = 0.88, wl = 5.5 * s, wa = 4 * s, dx = 3;
  const footY = GROUND - (wl / 2 + 1.75); // exact kit.js ground-touching centerline
  // vertical legs with slightly bent knees, both feet flat on GROUND=92
  const legs = tube([[31 + dx, 66], [34 + dx, 77], [32 + dx, footY], [36 + dx, footY]], wl) +
    tube([[39 + dx, 66], [43 + dx, 77], [41 + dx, footY], [45 + dx, footY]], wl);
  // back arm hanging slightly behind curved back + front arm reaching forward to cane
  const backArm = tube([[35 + dx, 47], [31 + dx, 57], [33 + dx, 66]], wa) + handDot(33 + dx, 66, s);
  const frontArm = tube([[49 + dx, 47], [56 + dx, 56], [64 + dx, 59]], wa) + handDot(64 + dx, 59, s);
  // optional skirt for female variant
  const skirt = f
    ? path(['M', [27 + dx, 62], 'L', [44 + dx, 62], 'L', [49 + dx, 77], 'Q', [36 + dx, 79.5], [23 + dx, 77], 'Z'], W)
    : '';
  // stooped torso: hips centred at x~38, shoulders forward at x~47 (+9 units) with visibly curved back
  const torso = path([
    'M', [25 + dx, 65], 'Q', [24 + dx, 49], [35 + dx, 41], 'L', [47 + dx, 41],
    'Q', [54 + dx, 42], [53 + dx, 49], 'L', [46 + dx, 65], 'Q', [45 + dx, 67], [42 + dx, 67],
    'L', [28 + dx, 67], 'Q', [25 + dx, 67], [25 + dx, 65], 'Z',
  ], W);
  // head lowered forward of shoulders
  const hx = 50 + dx, hy = 29, hr = 11.4;
  let headMarkup = '';
  if (!f) {
    // bald head + 2 soft rounded white-hair tufts at the sides (clear of glasses) + glasses
    const tufts = path(['M', [hx - hr + 0.5, hy - 0.5], 'Q', [hx - hr - 3.8, hy - 2.5], [hx - hr - 1.5, hy - 6.2], 'Q', [hx - hr + 1.5, hy - 6.2], [hx - hr + 1.5, hy - 2.5], 'Z'], W) +
      path(['M', [hx + hr - 0.5, hy - 1.5], 'Q', [hx + hr + 3.2, hy - 3.2], [hx + hr + 1.2, hy - 6.5], 'Q', [hx + hr - 1.5, hy - 6.2], [hx + hr - 1.2, hy - 3], 'Z'], W);
    headMarkup = head({ x: hx, y: hy, r: hr, expr: 'happy', hair: 'none', extra: 'glasses', look: 0.14 }) + tufts;
  } else {
    const bun = circle(hx - 0.85 * hr, hy - 0.7 * hr, 0.42 * hr, W);
    const whiteHair = path([
      'M', [hx - 1.04 * hr, hy - 0.18 * hr],
      'Q', [hx - 1.2 * hr, hy - 0.88 * hr], [hx - 0.56 * hr, hy - 1.02 * hr],
      'Q', [hx, hy - 1.28 * hr], [hx + 0.56 * hr, hy - 1.02 * hr],
      'Q', [hx + 1.2 * hr, hy - 0.88 * hr], [hx + 1.04 * hr, hy - 0.18 * hr],
      'Q', [hx + 0.55 * hr, hy - 0.52 * hr], [hx, hy - 0.46 * hr],
      'Q', [hx - 0.55 * hr, hy - 0.52 * hr], [hx - 1.04 * hr, hy - 0.18 * hr], 'Z',
    ], W);
    headMarkup = bun + head({ x: hx, y: hy, r: hr, expr: 'happy', hair: 'none', extra: 'glasses', look: 0.14 }) + whiteHair;
  }
  return backArm + legs + skirt + torso + frontArm + headMarkup + cane(65 + dx, 59, 1);
};
ART.anziano = drawAnziano(false);
ART_F.anziano = drawAnziano(true);

// 44. babysitter (f only): simplified sofa (seat line + back outline), prominent white-filled open book at chest height, child with calm smile
ART.babysitter = (() => {
  const sofa = path(['M', [10, 74], 'L', [10, 52], 'Q', [10, 46], [16, 46], 'L', [84, 46], 'Q', [90, 46], [90, 52], 'L', [90, 74]], W) +
    line(8, 74, 92, 74) + line(15, 74, 15, GROUND) + line(85, 74, 85, GROUND);
  const a = { x: 26, y: 92, scale: 0.82, legs: 'sit', facing: 'right', arms: ['offer', 'down'], hair: 'ponytail', expr: 'happy' };
  const c = { x: 75, y: 92, scale: 0.78, child: true, legs: 'sit', facing: 'left', arms: ['down', 'down'], hair: 'short', expr: 'happy' };
  const pa = personPoints(a);
  // large prominent open book (~25 wide), white-filled to mask sofa lines behind, adult's front hand tucked cleanly beneath its spine
  const bkY = pa.chest.y + 1.5;
  const bk = openBook(51, bkY, 25, 16);
  return sofa + person(a) + person(c) + bk + handDot(51, bkY + 9, a.scale);
})();

// ─────────────────────────── entries ───────────────────────────

const P = (id, lemma, pos, meta = {}) => {
  const variants = [];
  if (ART_F[id]) variants.push({ when: { gender: 'f' }, svg: ART_F[id] });
  if (ART_PL[id]) variants.push({ when: { number: 'pl' }, svg: ART_PL[id], plural: 'drawn' });
  if (ART_FPL[id]) variants.push({ when: { gender: 'f', number: 'pl' }, svg: ART_FPL[id], plural: 'drawn' });
  return {
    id, lemma, pos, category: 'people', svg: ART[id],
    ...(variants.length ? { variants } : {}),
    ...meta,
  };
};

export default [
  P('pompiere', 'pompiere', 'person', { gender: 'm', plural: 'pompieri', feminine: 'pompiera', feminine_plural: 'pompiere', synonyms: ['vigile del fuoco'], tags: ['fuoco', 'camion dei pompieri', 'incendio', 'aiuto'] }),
  P('poliziotto', 'poliziotto', 'person', { gender: 'm', plural: 'poliziotti', feminine: 'poliziotta', feminine_plural: 'poliziotte', synonyms: ['carabiniere', 'agente di polizia'], tags: ['polizia', 'sicurezza', 'aiuto'] }),
  P('vigile', 'vigile', 'person', { gender: 'm', plural: 'vigili', feminine: 'vigilessa', feminine_plural: 'vigilesse', tags: ['vigile urbano', 'polizia locale', 'strada', 'semaforo', 'fischietto'] }),
  P('cuoco', 'cuoco', 'person', { gender: 'm', plural: 'cuochi', feminine: 'cuoca', feminine_plural: 'cuoche', synonyms: ['chef'], tags: ['cucina', 'cucinare', 'ristorante'] }),
  P('pizzaiolo', 'pizzaiolo', 'person', { gender: 'm', plural: 'pizzaioli', feminine: 'pizzaiola', feminine_plural: 'pizzaiole', tags: ['pizza', 'forno', 'pizzeria'] }),
  P('panettiere', 'panettiere', 'person', { gender: 'm', plural: 'panettieri', feminine: 'panettiera', feminine_plural: 'panettiere', synonyms: ['fornaio'], tags: ['pane', 'panetteria', 'forno'] }),
  P('cameriere', 'cameriere', 'person', { gender: 'm', plural: 'camerieri', feminine: 'cameriera', feminine_plural: 'cameriere', tags: ['ristorante', 'bar', 'servire', 'vassoio'] }),
  P('cassiere', 'cassiere', 'person', { gender: 'm', plural: 'cassieri', feminine: 'cassiera', feminine_plural: 'cassiere', tags: ['cassa', 'supermercato', 'pagare', 'soldi', 'scontrino'] }),
  P('commesso', 'commesso', 'person', { gender: 'm', plural: 'commessi', feminine: 'commessa', feminine_plural: 'commesse', synonyms: ['negoziante'], tags: ['negozio', 'comprare', 'giocare al negozio'] }),
  P('postino', 'postino', 'person', { gender: 'm', plural: 'postini', feminine: 'postina', feminine_plural: 'postine', tags: ['posta', 'lettera', 'pacco'] }),
  P('autista', 'autista', 'person', { gender: 'm', plural: 'autisti', feminine: 'autista', feminine_plural: 'autiste', synonyms: ['conducente'], tags: ['autobus', 'guidare', 'ambulanza', 'taxi'] }),
  P('pilota', 'pilota', 'person', { gender: 'm', plural: 'piloti', feminine: 'pilota', feminine_plural: 'pilote', tags: ['aereo', 'volare', 'aeroporto'] }),
  P('astronauta', 'astronauta', 'person', { gender: 'm', plural: 'astronauti', feminine: 'astronauta', feminine_plural: 'astronaute', tags: ['spazio', 'razzo', 'stelle', 'luna'] }),
  P('meccanico', 'meccanico', 'person', { gender: 'm', plural: 'meccanici', feminine: 'meccanica', feminine_plural: 'meccaniche', tags: ['officina', 'macchina', 'aggiustare', 'chiave inglese'] }),
  P('idraulico', 'idraulico', 'person', { gender: 'm', plural: 'idraulici', feminine: 'idraulica', feminine_plural: 'idrauliche', tags: ['tubo', 'rubinetto', 'acqua', 'aggiustare'] }),
  P('muratore', 'muratore', 'person', { gender: 'm', plural: 'muratori', tags: ['cantiere', 'mattoni', 'casa', 'costruire'] }),
  P('falegname', 'falegname', 'person', { gender: 'm', plural: 'falegnami', tags: ['legno', 'sega', 'martello', 'tavolo'] }),
  P('contadino', 'contadino', 'person', { gender: 'm', plural: 'contadini', feminine: 'contadina', feminine_plural: 'contadine', synonyms: ['agricoltore'], tags: ['fattoria', 'campagna', 'orto', 'trattore'] }),
  P('giardiniere', 'giardiniere', 'person', { gender: 'm', plural: 'giardinieri', feminine: 'giardiniera', feminine_plural: 'giardiniere', tags: ['giardino', 'fiori', 'annaffiare', 'piante'] }),
  P('spazzino', 'spazzino', 'person', { gender: 'm', plural: 'spazzini', feminine: 'spazzina', feminine_plural: 'spazzine', synonyms: ['netturbino'], tags: ['strada', 'spazzatura', 'pulire', 'scopa'] }),
  P('parrucchiere', 'parrucchiere', 'person', { gender: 'm', plural: 'parrucchieri', feminine: 'parrucchiera', feminine_plural: 'parrucchiere', synonyms: ['barbiere'], tags: ['capelli', 'tagliare', 'pettine', 'forbici'] }),
  P('veterinario', 'veterinario', 'person', { gender: 'm', plural: 'veterinari', feminine: 'veterinaria', feminine_plural: 'veterinarie', tags: ['animali', 'cane', 'gatto', 'curare'] }),
  P('pediatra', 'pediatra', 'person', { gender: 'm', plural: 'pediatri', feminine: 'pediatra', feminine_plural: 'pediatre', tags: ['dottore', 'medico', 'bambini', 'visita', 'ospedale'] }),
  P('dentista', 'dentista', 'person', { gender: 'm', plural: 'dentisti', feminine: 'dentista', feminine_plural: 'dentiste', tags: ['denti', 'bocca', 'visita'] }),
  P('farmacista', 'farmacista', 'person', { gender: 'm', plural: 'farmacisti', feminine: 'farmacista', feminine_plural: 'farmaciste', tags: ['farmacia', 'medicine', 'sciroppo', 'pastiglie'] }),
  P('logopedista', 'logopedista', 'person', { gender: 'm', plural: 'logopedisti', feminine: 'logopedista', feminine_plural: 'logopediste', tags: ['parlare', 'parole', 'comunicazione', 'CAA', 'ospedale'] }),
  P('educatore', 'educatore', 'person', { gender: 'm', plural: 'educatori', feminine: 'educatrice', feminine_plural: 'educatrici', tags: ['ludoteca', 'gioco', 'scuola', 'ospedale'] }),
  P('paziente', 'paziente', 'person', { gender: 'm', plural: 'pazienti', feminine: 'paziente', feminine_plural: 'pazienti', tags: ['ospedale', 'malato', 'ricoverato', 'letto'] }),
  P('scienziato', 'scienziato', 'person', { gender: 'm', plural: 'scienziati', feminine: 'scienziata', feminine_plural: 'scienziate', tags: ['esperimento', 'laboratorio', 'scienza', 'provetta'] }),
  P('esploratore', 'esploratore', 'person', { gender: 'm', plural: 'esploratori', feminine: 'esploratrice', feminine_plural: 'esploratrici', tags: ['avventura', 'esplorare', 'mappa', 'binocolo'] }),
  P('pittore', 'pittore', 'person', { gender: 'm', plural: 'pittori', feminine: 'pittrice', feminine_plural: 'pittrici', tags: ['dipingere', 'pennello', 'quadro', 'artista', 'arte'] }),
  P('cantante', 'cantante', 'person', { gender: 'm', plural: 'cantanti', feminine: 'cantante', feminine_plural: 'cantanti', tags: ['cantare', 'canzone', 'microfono', 'musica'] }),
  P('musicista', 'musicista', 'person', { gender: 'm', plural: 'musicisti', feminine: 'musicista', feminine_plural: 'musiciste', tags: ['musica', 'suonare', 'strumento', 'concerto'] }),
  P('ballerino', 'ballerino', 'person', { gender: 'm', plural: 'ballerini', feminine: 'ballerina', feminine_plural: 'ballerine', tags: ['danza', 'ballare', 'ballo'] }),
  P('calciatore', 'calciatore', 'person', { gender: 'm', plural: 'calciatori', feminine: 'calciatrice', feminine_plural: 'calciatrici', tags: ['calcio', 'pallone', 'squadra', 'partita', 'sport'] }),
  P('allenatore', 'allenatore', 'person', { gender: 'm', plural: 'allenatori', feminine: 'allenatrice', feminine_plural: 'allenatrici', synonyms: ['mister'], tags: ['sport', 'squadra', 'calcio', 'nuoto', 'danza'] }),
  P('figlio', 'figlio', 'person', { gender: 'm', plural: 'figli', feminine: 'figlia', feminine_plural: 'figlie', tags: ['famiglia', 'mamma', 'papà', 'bambino'] }),
  P('nipote', 'nipote', 'person', { gender: 'm', plural: 'nipoti', feminine: 'nipote', feminine_plural: 'nipoti', synonyms: ['nipotino'], tags: ['famiglia', 'nonno', 'nonna', 'zio'] }),
  P('gemello', 'gemello', 'person', { gender: 'm', plural: 'gemelli', feminine: 'gemella', feminine_plural: 'gemelle', tags: ['fratello', 'sorella', 'uguale', 'famiglia'] }),
  P('compagno', 'compagno', 'person', { gender: 'm', plural: 'compagni', feminine: 'compagna', feminine_plural: 'compagne', synonyms: ['compagno di classe', 'compagno di scuola', 'compagno di stanza'], tags: ['scuola', 'classe', 'amico', 'ospedale'] }),
  P('maschio', 'maschio', 'person', { gender: 'm', plural: 'maschi', feminine: 'femmina', feminine_plural: 'femmine', tags: ['ragazzo', 'bambino', 'genere'] }),
  P('adulto', 'adulto', 'person', { gender: 'm', plural: 'adulti', feminine: 'adulta', feminine_plural: 'adulte', tags: ['persona', 'uomo', 'donna', 'grande', 'i grandi'] }),
  P('anziano', 'anziano', 'person', { gender: 'm', plural: 'anziani', feminine: 'anziana', feminine_plural: 'anziane', tags: ['vecchio', 'nonno', 'nonna'] }),
  P('babysitter', 'babysitter', 'person', { gender: 'f', invariable: true, synonyms: ['baby sitter', 'tata'], tags: ['bambini', 'casa', 'giocare', 'mamma'] }),
];
