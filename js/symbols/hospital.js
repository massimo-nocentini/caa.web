// Hospital category: places, objects and procedures a child meets in a ward.
// Every drawing is original line art built with the shared kit (./kit.js),
// on the 0..100 viewBox, ground at y = 92. No colour, no text (single glyphs only).
import {
  STROKE, r1, path, circle, ellipse, line, polyline, rect,
  person, personPoints, head, hand, arrow, motionLines, soundWaves,
  heart, star, drop, painMarks, zzz, sparkle, check, plusSign, house, bed, chair, hospitalSign,
} from './kit.js';

// ───────────────────────── local helpers ─────────────────────────
const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';

/** Wrap markup in a group with extra attributes. */
const g = (attrs, s) => `<g ${attrs}>${s}</g>`;
/** Thinner detail strokes (small marks inside objects). */
const thin = (s, w = 2.5) => g(`stroke-width="${w}"`, s);
/** Rotate markup around (cx, cy): the only transform the style allows. */
const rot = (deg, cx, cy, s) => `<g transform="rotate(${deg} ${r1(cx)} ${r1(cy)})">${s}</g>`;
/** Outlined "tube" (black pass + white pass) like the kit's limbs: visible outline = STROKE. */
const tube = (pts, w) => polyline(pts, `stroke-width="${r1(w + 2 * STROKE)}"`) + polyline(pts, `stroke="#fff" stroke-width="${r1(w)}"`);
/** Outlined curved tube along a path `d`. */
const ctube = (segs, w) => path(segs, `stroke-width="${r1(w + 2 * STROKE)}"`) + path(segs, `stroke="#fff" stroke-width="${r1(w)}"`);

/**
 * Syringe drawn horizontally with the needle tip at (x, y) pointing LEFT,
 * total length `len` (needle 22%, barrel 48%, plunger 30%), barrel height h.
 * `fill` 0..1 = how much of the barrel holds liquid (black).
 */
function syringeH(x, y, len = 80, h = 20, { fill = 0.45 } = {}) {
  const k = len / 80;
  const hubX = x + 16 * k, barX = hubX + 6 * k, barEnd = barX + 36 * k, plEnd = barEnd + 20 * k;
  const t = h / 2, o = [];
  // plunger rod + thumb pad (behind the barrel end)
  o.push(line(barEnd - 6 * k, y, plEnd, y), line(plEnd, y - t * 0.95, plEnd, y + t * 0.95));
  // needle + hub
  o.push(thin(line(x, y, hubX, y), 2.6));
  o.push(rect(hubX, y - t * 0.38, barX - hubX, t * 0.76, 1.2, W));
  // barrel
  o.push(rect(barX, y - t, barEnd - barX, h, 3, W));
  const liq = (barEnd - barX - 6 * k) * fill;
  if (liq > 0) o.push(rect(barX + 2.5, y - t + 2.5, liq, h - 5, 1.5, DOT));
  // plunger seal
  o.push(rect(barX + liq + 2.5, y - t + 2.5, 4 * k, h - 5, 1, DOT));
  // finger flange
  o.push(line(barEnd, y - t - 6 * k, barEnd, y + t + 6 * k));
  // graduation ticks
  const ticks = [];
  for (let i = 1; i <= 4; i++) { const tx = barX + (barEnd - barX) * i / 5; ticks.push(line(tx, y - t, tx, y - t + (i % 2 ? 5 : 8) * k)); }
  o.push(thin(ticks.join(''), 2.2));
  return o.join('');
}

/**
 * A forearm seen from the side, horizontal, from x0 to the wrist at x1, ending in a simple
 * hand, palm up, fingers together pointing right and the thumb raised (rounded, kit-like;
 * the kit's open hand rotated 90° was unreadable at this size).
 */
function forearm(x0, x1, y, w = 15) {
  const t = w / 2 + STROKE / 2;
  const hand = path(['M', [x1 - 2, y - t], 'L', [x1 + 6, y - t], 'Q', [x1 + 9, y - t - 9], [x1 + 14, y - t - 10],
    'Q', [x1 + 19, y - t - 10], [x1 + 17, y - t - 4], 'Q', [x1 + 16, y - t + 1], [x1 + 20, y - t + 1],
    'L', [x1 + 28, y - t + 2], 'Q', [x1 + 35, y - t + 2], [x1 + 35, y + 1], 'Q', [x1 + 35, y + t - 1], [x1 + 28, y + t - 1],
    'L', [x1 + 6, y + t], 'L', [x1 - 2, y + t]], W);
  return tube([[x0, y], [x1, y]], w) + hand + thin(line(x1 + 20, y - 1, x1 + 31, y - 1), 2.2);
}

/** Shirt sleeve end (the forearm comes out of it), left edge at x0, centred on y. */
function sleeve(x0, y, w = 15) {
  return rect(x0, y - w * 0.85, 12, w * 1.7, 3, W) + line(x0 + 8, y - w * 0.85, x0 + 8, y + w * 0.85);
}

/** Small bell glyph centred at (x, y), size ≈ width. */
function bellGlyph(x, y, s = 20) {
  const k = s / 20;
  return path(['M', [x - 9 * k, y + 6 * k], 'Q', [x - 6 * k, y + 3 * k], [x - 6.5 * k, y - 2 * k], 'Q', [x - 6.5 * k, y - 9 * k], [x, y - 9 * k],
    'Q', [x + 6.5 * k, y - 9 * k], [x + 6.5 * k, y - 2 * k], 'Q', [x + 6 * k, y + 3 * k], [x + 9 * k, y + 6 * k], 'Z'], W) +
    circle(x, y + 8.5 * k, 2.4 * k, DOT);
}

/** Toy cube (2.5D) with the bottom-left front corner at (x, y), front size s. */
function cube(x, y, s) {
  const d = s * 0.32;
  return path(['M', [x, y - s], 'L', [x + d, y - s - d], 'L', [x + s + d, y - s - d], 'L', [x + s + d, y - d], 'L', [x + s, y], 'Z'], W) +
    rect(x, y - s, s, s, 0, W) + line(x + s, y - s, x + s + d, y - s - d);
}

/** Blanket over a lying figure: shoulders at x0, feet at x1, mattress line mt; taller at the chest, lower at the feet. */
function blanket(x0, x1, mt, top, feetTop) {
  return path(['M', [x0, mt + 1], 'L', [x0, top + 4], 'Q', [x0, top], [x0 + 5, top],
    'C', [x0 + (x1 - x0) * 0.45, top], [x1 - 14, feetTop], [x1 - 5, feetTop], 'Q', [x1, feetTop], [x1, feetTop + 5], 'L', [x1, mt + 1], 'Z'], W) +
    line(x0 + 7, top + 1.5, x0 + 7, mt - 1);
}

/**
 * Lying patient seen from the side: head resting on the left (rotated like the kit's lying figures)
 * and the body as a blanket hump. x0 = left edge of the head, x1 = feet, mt = mattress line, r = head radius.
 */
function lyingPatient({ x0, x1, mt, r = 13, expr = 'neutral', hair = 'short' }) {
  const hx = x0 + r, hy = mt - r - 2;
  return rot(-90, hx, hy, head({ x: hx, y: hy, r, expr, hair })) +
    blanket(hx + r + 1, x1, mt, mt - 1.75 * r, mt - 0.95 * r);
}

// ───────────────────────── drawings ─────────────────────────

const svgOspedale = (() => {
  const o = [];
  // side wings
  o.push(rect(10, 46, 80, 46, 2, W));
  // central tower
  o.push(rect(31, 22, 38, 70, 2, W));
  // windows on the wings
  for (const wx of [16, 73]) for (const wy of [54, 70]) o.push(rect(wx, wy, 11, 9, 1.5));
  // double door
  o.push(path(['M', [41, 92], 'L', [41, 76], 'L', [59, 76], 'L', [59, 92]]), line(50, 76, 50, 92));
  // H sign on the tower
  o.push(hospitalSign(50, 44, 26));
  return o.join('');
})();

const svgStanza = (() => {
  // hospital room elevation standing solidly on y = 92: open walls + ceiling,
  // window on upper-left, neatly spaced bed below it, and door cleanly on the right
  const o = [];
  o.push(path(['M', [10, 92], 'L', [10, 14], 'L', [90, 14], 'L', [90, 92]], W));
  o.push(line(6, 92, 94, 92));
  // window (upper-left)
  o.push(rect(18, 22, 24, 20, 2, W), line(30, 22, 30, 42), line(18, 32, 42, 32));
  // door (right, clear gap from the bed)
  o.push(rect(67, 42, 17, 50, 1.5, W), circle(71, 68, 2, DOT));
  // hospital bed standing on the floor line, centred cleanly between wall and door
  o.push(bed({ x: 39, y: 92, w: 44, rails: false }));
  return o.join('');
})();

const svgLetto = bed({ x: 50, w: 88 });

const svgMedicina = (() => {
  const o = [];
  // bottle
  o.push(rect(22, 30, 36, 60, 6, W));
  o.push(rect(26, 16, 28, 14, 3, W));
  o.push(thin(line(30, 16, 30, 30) + line(36, 16, 36, 30) + line(42, 16, 42, 30) + line(48, 16, 48, 30), 2.2));
  // label with a plus
  o.push(rect(27, 44, 26, 28, 2, W), plusSign(40, 58, 13, { bold: true }));
  // capsule + round tablet in front
  o.push(rot(-35, 74, 64, path(['M', [66, 57], 'L', [82, 57], 'A', '7 7 0 0 1', [82, 71], 'L', [66, 71], 'A', '7 7 0 0 1', [66, 57], 'Z'], W) +
    path(['M', [74, 57], 'L', [82, 57], 'A', '7 7 0 0 1', [82, 71], 'L', [74, 71], 'Z'], K)));
  o.push(ellipse(76, 85, 11, 5.5, W), line(70, 85, 82, 85));
  return o.join('');
})();

const svgPastiglia = (() => {
  // one big capsule + one round tablet with score line
  const o = [];
  o.push(rot(-40, 40, 42, path(['M', [26, 30], 'L', [54, 30], 'A', '12 12 0 0 1', [54, 54], 'L', [26, 54], 'A', '12 12 0 0 1', [26, 30], 'Z'], W) +
    path(['M', [40, 30], 'L', [54, 30], 'A', '12 12 0 0 1', [54, 54], 'L', [40, 54], 'Z'], K)));
  // tablet: top face + thickness
  o.push(path(['M', [48, 72], 'L', [48, 77], 'A', '22 10 0 0 0', [92, 77], 'L', [92, 72]], W));
  o.push(ellipse(70, 72, 22, 10, W), line(58, 72, 82, 72));
  return o.join('');
})();

const svgSciroppo = (() => {
  const o = [];
  // bottle (left, behind)
  o.push(path(['M', [14, 90], 'L', [14, 46], 'Q', [14, 38], [22, 36], 'L', [22, 26], 'L', [36, 26], 'L', [36, 36], 'Q', [44, 38], [44, 46], 'L', [44, 90], 'Z'], W));
  o.push(rect(19, 16, 20, 11, 2, W));
  o.push(path(['M', [14, 62], 'L', [44, 62], 'L', [44, 88], 'Q', [44, 90], [42, 90], 'L', [16, 90], 'Q', [14, 90], [14, 88], 'Z'], DOT));
  // spoon with syrup (right), and a drop falling
  o.push(tube([[48, 84], [74, 58]], 5));
  o.push(rot(-45, 80, 50, ellipse(80, 50, 15, 10, W) + ellipse(80, 50, 9, 5, DOT)));
  o.push(drop(84, 76, 11, { filled: true }));
  return o.join('');
})();

const svgSiringa = rot(-38, 50, 50, syringeH(8, 50, 84, 22));

const svgAgo = (() => {
  // detachable hypodermic needle oriented top-left → bottom-right (+35° so it never hides
  // under the -45° red negation bar and stands apart from siringa/termometro):
  // compact Luer hub + slender steel needle tapering to a sharp bevel point + tiny gleam
  const inner = [
    // compact Luer hub on the left (open back flange + slim barrel + tapered nose cone)
    rect(12, 42, 5.5, 16, 1.8, W),
    rect(17.5, 44.5, 13, 11, 1.8, W),
    path(['M', [30.5, 45.5], 'L', [39, 48.2], 'L', [39, 51.8], 'L', [30.5, 54.5], 'Z'], W),
    // long, slender steel needle shaft ending in a razor-sharp bevel tip (no bulky arrowhead)
    line(39, 50, 80, 50),
    path(['M', [77, 48.2], 'L', [90, 50], 'L', [77, 51.8], 'Z'], `${K} stroke-width="1.2"`),
  ].join('');
  // rotated +35° around (50, 50): hub near (22, 31), sharp tip near (82, 72)
  return rot(35, 50, 50, inner) + sparkle(86, 61, 6.5);
})();

const svgTermometro = (() => {
  const inner = [
    rect(26, 41, 66, 18, 9, W),
    circle(20, 50, 12, W), circle(20, 50, 7, DOT),
    rect(20, 47.5, 40, 5, 2.5, DOT),
    thin([38, 46, 54, 62, 70, 78].map((x, i) => line(x, 41, x, i % 2 ? 45 : 48)).join(''), 2.2),
  ].join('');
  return rot(-42, 52, 50, inner);
})();

const svgFebbre = (() => {
  const o = [];
  const hx = 46, hy = 58, r = 30;
  // heat waves over the head
  for (const x of [32, 46, 60]) o.push(path(['M', [x, 22], 'Q', [x - 4, 18.5], [x, 15], 'T', [x, 8]]));
  o.push(head({ x: hx, y: hy, r, expr: 'sick', hair: 'short' }));
  // thermometer in the mouth
  const mx = hx + 2, my = hy + 0.42 * r;
  o.push(rot(22, mx, my, rect(mx + 2, my - 4.5, 36, 9, 4.5, W) + circle(mx + 2, my, 4.5, DOT) + rect(mx + 2, my - 1.3, 16, 2.6, 1.3, DOT)));
  return o.join('');
})();

const svgFlebo = (() => {
  const o = [];
  // stand with wheels
  o.push(line(34, 12, 34, 84), line(18, 86, 50, 86));
  o.push(circle(20, 89, 3, W), circle(48, 89, 3, W));
  o.push(line(34, 12, 62, 12), line(62, 12, 62, 17));
  // bag
  o.push(path(['M', [50, 20], 'Q', [50, 17], [54, 17], 'L', [70, 17], 'Q', [74, 17], [74, 20], 'L', [74, 42], 'Q', [74, 48], [66, 49], 'L', [58, 49], 'Q', [50, 48], [50, 42], 'Z'], W));
  o.push(path(['M', [50, 30], 'L', [74, 30], 'L', [74, 42], 'Q', [74, 48], [66, 49], 'L', [58, 49], 'Q', [50, 48], [50, 42], 'Z'], DOT));
  // drip chamber
  o.push(line(62, 49, 62, 53), rect(57, 53, 10, 13, 2.5, W), drop(62, 60.5, 5.5, { filled: true }));
  // tube
  o.push(path(['M', [62, 66], 'C', [62, 82], [86, 72], [84, 90]]));
  return o.join('');
})();

const svgCerotto = (() => {
  const inner = [
    rect(8, 34, 84, 32, 16, W),
    rect(36, 37, 28, 26, 4, W),
  ];
  const dots = [];
  for (const dx of [16, 24, 76, 84]) for (const dy of [44, 56]) dots.push(circle(dx, dy, 1.6, DOT));
  return rot(-32, 50, 50, inner.join('') + dots.join(''));
})();

const svgBenda = (() => {
  // child's head with a bandage wrapped around the forehead, knot and tails on the side
  const x = 45, y = 56, r = 33;
  const o = [head({ x, y, r, expr: 'happy', hair: 'short' })];
  o.push(path(['M', [x - 0.6 * r, y - 0.8 * r], 'Q', [x, y - 0.6 * r], [x + 0.6 * r, y - 0.8 * r],
    'A', `${r} ${r} 0 0 1`, [x + 0.954 * r, y - 0.3 * r], 'Q', [x, y - 0.1 * r], [x - 0.954 * r, y - 0.3 * r],
    'A', `${r} ${r} 0 0 1`, [x - 0.6 * r, y - 0.8 * r], 'Z'], W));
  o.push(thin(line(x - 0.45 * r, y - 0.72 * r, x - 0.15 * r, y - 0.24 * r) + line(x + 0.05 * r, y - 0.7 * r, x + 0.35 * r, y - 0.24 * r), 2.4));
  // knot + two tails
  const kx = x + 0.98 * r, ky = y - 0.52 * r;
  o.push(path(['M', [kx, ky], 'L', [kx + 10, ky - 9], 'L', [kx + 13, ky - 3], 'Z'], W), path(['M', [kx, ky], 'L', [kx + 12, ky + 4], 'L', [kx + 9, ky + 10], 'Z'], W));
  o.push(circle(kx, ky, 4, W));
  return o.join('');
})();

const svgGesso = (() => {
  // close-up of a bent arm in a chunky white L-shaped plaster cast: natural short-sleeve
  // shoulder at top-left, clearly separated thumb + fingers emerging on the right (never reads
  // as a boot), and a warm signed heart doodle on the cast
  const o = [];
  // short shirt sleeve + bare upper arm entering the top of the cast
  o.push(tube([[27, 22], [27, 37]], 11));
  o.push(path(['M', [14, 13], 'Q', [27, 10], [40, 14], 'L', [38, 26], 'L', [16, 26], 'Z'], W));
  // clear open thumb + 3 distinct rounded fingers emerging from the right wrist opening (x <= 91)
  o.push(path([
    'M', [63, 60], 'L', [69, 60],
    // raised thumb
    'Q', [70, 48], [76, 48], 'Q', [80, 48], [79, 55], 'L', [78, 59],
    // index finger
    'L', [87, 58], 'Q', [91, 58], [91, 61.8], 'Q', [91, 65.5], [87, 65.5], 'L', [79, 65.5],
    // middle finger
    'L', [88, 66.5], 'Q', [91.5, 66.5], [91.5, 70], 'Q', [91.5, 73.2], [88, 73.2], 'L', [79, 73.2],
    // ring/pinky finger
    'L', [84, 74.2], 'Q', [87.5, 74.7], [87, 78], 'Q', [86.5, 81], [81, 81], 'L', [63, 80], 'Z',
  ], W));
  // chunky L-shaped plaster cast wrapping upper arm, elbow and forearm
  o.push(path([
    'M', [15, 36], 'L', [39, 36], 'L', [39, 55], 'Q', [39, 58], [42, 58], 'L', [65, 58],
    'Q', [68, 58], [68, 61], 'L', [68, 79], 'Q', [68, 82], [65, 82], 'L', [27, 82],
    'Q', [15, 82], [15, 70], 'Z',
  ], W));
  // soft padded rims at both ends of the cast
  o.push(rect(13, 33, 28, 6.5, 3.2, W), rect(63, 56, 6.5, 28, 3.2, W));
  // friendly signed doodle on the forearm cast + light plaster wrap line
  o.push(heart(50, 70, 12.5));
  o.push(thin(path(['M', [19, 48], 'Q', [27, 50], [35, 48]]), 2.2));
  return o.join('');
})();

const svgAmbulanza = (() => {
  const o = [];
  // siren + light rays
  o.push(path(['M', [28, 32], 'L', [28, 26], 'Q', [34, 18], [40, 26], 'L', [40, 32]], W));
  o.push(line(34, 14, 34, 9), line(24, 19, 20, 15), line(44, 19, 48, 15));
  // box
  o.push(rect(8, 32, 58, 48, 4, W));
  // cab
  o.push(path(['M', [64, 80], 'L', [64, 44], 'L', [79, 44], 'Q', [84, 44], [87, 52], 'L', [92, 64], 'L', [92, 78], 'Q', [92, 80], [90, 80], 'Z'], W));
  o.push(path(['M', [69, 49], 'L', [79, 49], 'L', [84, 61], 'L', [69, 61], 'Z']));
  // stripe and plus
  o.push(line(8, 70, 92, 70));
  o.push(plusSign(36, 52, 18, { bold: true }));
  // wheels
  for (const wx of [24, 76]) o.push(circle(wx, 82, 9, W), circle(wx, 82, 3, DOT));
  return o.join('');
})();

const svgSediaRotelle = (() => {
  const o = [];
  // big wheel
  o.push(circle(40, 67, 23, W), thin(circle(40, 67, 17.5), 2.2), circle(40, 67, 3.5, DOT));
  // frame: back + handle, seat, armrest, leg rest, footplate
  o.push(polyline([[12, 22], [24, 22], [30, 60]]));
  o.push(rect(26, 54, 36, 7, 3, W));
  o.push(polyline([[30, 40], [56, 40], [58, 54]]));
  o.push(polyline([[60, 60], [68, 82], [80, 82]]));
  // front caster
  o.push(line(66, 61, 70, 82), circle(72, 87, 4.5, W));
  return o.join('');
})();

const svgStampella = (() => {
  // underarm crutch (A-shape): padded top, two rails, hand grip, single foot
  const inner = [
    line(36, 18, 47, 70), line(62, 18, 53, 70),
    path(['M', [47, 70], 'L', [53, 70]]),
    tube([[50, 70], [50, 86]], 4),
    rect(45.5, 84, 9, 8, 2.5, K),
    rect(31, 10, 36, 9, 4.5, W),
    tube([[40, 44], [58, 44]], 4),
  ].join('');
  return rot(12, 50, 90, inner);
})();

const svgBarella = (() => {
  const o = [];
  // frame and wheels
  o.push(line(26, 66, 26, 84), line(74, 66, 74, 84), line(18, 84, 82, 84));
  for (const wx of [20, 80]) o.push(circle(wx, 88, 3.5, W));
  // flat top with push handle (no head/footboard: not a bed)
  o.push(rect(14, 60, 74, 7, 3, W), polyline([[88, 63], [92, 63], [92, 52]]));
  o.push(lyingPatient({ x0: 16, x1: 86, mt: 60, r: 13 }));
  o.push(motionLines(14, 75, { dir: 'left', n: 3, len: 6, gap: 6 }));
  return o.join('');
})();

const svgRadiografia = (() => {
  const o = [];
  // film (black) clipped to a lightbox clip
  o.push(rect(16, 16, 68, 76, 5, K));
  o.push(rect(42, 9, 16, 10, 2, W));
  // white bones: spine, collarbones, ribs
  const bones = [];
  bones.push(line(50, 26, 50, 84));
  bones.push(path(['M', [48, 30], 'Q', [36, 26], [26, 30]]), path(['M', [52, 30], 'Q', [64, 26], [74, 30]]));
  for (const [y, w] of [[38, 22], [48, 24], [58, 23], [68, 20]]) {
    bones.push(path(['M', [48, y], 'Q', [50 - w, y - 5], [50 - w, y + 6]]), path(['M', [52, y], 'Q', [50 + w, y - 5], [50 + w, y + 6]]));
  }
  o.push(g('stroke="#fff" stroke-width="3.2"', bones.join('')));
  return o.join('');
})();

const svgEcografia = (() => {
  const o = [];
  // monitor
  o.push(rect(14, 20, 56, 42, 4, W), line(42, 62, 42, 70), line(30, 71, 54, 71));
  // ultrasound fan on screen
  o.push(path(['M', [42, 25], 'L', [24, 54], 'Q', [42, 60], [60, 54], 'Z'], K));
  o.push(g('stroke="#fff" stroke-width="2"', path(['M', [32, 44], 'Q', [42, 48], [52, 44]]) + circle(43, 50, 2.5)));
  // cable + probe (handle with a wide flat head)
  o.push(path(['M', [70, 40], 'C', [84, 40], [84, 52], [80, 62]]));
  o.push(rot(22, 80, 76, rect(76, 62, 8, 16, 3, W) + path(['M', [72, 78], 'L', [88, 78], 'L', [87, 86], 'Q', [80, 90], [73, 86], 'Z'], W)));
  return o.join('');
})();

const svgPrelievo = (() => {
  // blood test (bold 3-part composition readable at 48px):
  // forearm safely inside x >= 7 at bottom-left, one big upright test tube with dark blood
  // + falling drop on upper-right, and a clean needle + smooth curved tube with flow arrow
  const o = [];
  o.push(forearm(17, 49, 80, 14), rect(7, 70, 11, 20, 3, W));
  // crisp needle entering the inner elbow + smooth flexible tube curving into the top of the test tube
  o.push(thin(line(31, 72, 38, 61), 2.8));
  o.push(path(['M', [38, 61], 'Q', [41, 24], [64, 21]]));
  // bold upward-right flow arrow in the open space under the curve
  o.push(thin(arrow(45, 52, 57, 40, { size: 6.5 }), 2.6));
  // big upright test tube well clear of the thumb (cap + clear upper half with falling drop + dark blood)
  o.push(path(['M', [66, 17], 'L', [66, 44], 'A', '10 10 0 0 0', [86, 44], 'L', [86, 17], 'Z'], W));
  o.push(path(['M', [66, 35], 'L', [66, 44], 'A', '10 10 0 0 0', [86, 44], 'L', [86, 35], 'Z'], K));
  o.push(drop(76, 26, 7.5, { filled: true }));
  o.push(rect(64, 10, 24, 8, 2.5, K));
  return o.join('');
})();

const svgPuntura = (() => {
  const o = { child: true, scale: 1.08, x: 34, expr: 'neutral', hair: 'short' };
  const p = personPoints(o);
  // syringe tip touching the outer upper arm, staying safely inside x <= 92
  const tx = p.elbow.front.x + 2, ty = p.elbow.front.y - 8;
  return person(o) + rot(-30, tx, ty, syringeH(tx, ty, 46, 15, { fill: 0.5 }));
})();

const svgEsame = (() => {
  // medical check-up chart: clipboard with bold medical '+' header + 2 roomy checked items,
  // inspected by a clean magnifying glass (kept safely inside 6..94)
  const o = [];
  o.push(rect(14, 16, 54, 74, 4, W));
  o.push(rect(30, 9, 22, 11, 3, W));
  // bold medical plus at top of chart (marks it clearly as a medical exam, not homework)
  o.push(plusSign(41, 34, 15, { bold: true }));
  // two bold check rows
  for (const y of [54, 71]) o.push(check(25, y, 11), line(35, y, 56, y));
  // magnifying glass
  o.push(tube([[79, 77], [88, 86]], 5));
  o.push(circle(69, 67, 14.5, W), thin(path(['M', [61, 63], 'Q', [63, 58], [68, 57]]), 2.4));
  return o.join('');
})();

const svgOperazione = (() => {
  const o = [];
  // operating lamp with short light rays
  o.push(line(50, 8, 50, 13));
  o.push(path(['M', [30, 28], 'Q', [30, 13], [50, 13], 'Q', [70, 13], [70, 28], 'Z'], W));
  for (const x of [40, 50, 60]) o.push(circle(x, 24, 2.8, DOT));
  o.push(thin(line(36, 33, 33, 38) + line(50, 33, 50, 38) + line(64, 33, 67, 38), 2.4));
  // table on a pedestal
  o.push(rect(10, 72, 80, 6, 2, W), rect(44, 78, 12, 10, 0, W), line(32, 90, 68, 90));
  // patient asleep under a sheet
  o.push(lyingPatient({ x0: 12, x1: 88, mt: 72, r: 13, expr: 'sleepy' }));
  return o.join('');
})();

const svgAnestesia = (() => {
  // sleeping child's face with a round mask over nose and mouth; one hose curves cleanly
  // inside the box (no edge clipping) and "zzz" says "you will sleep".
  const o = [];
  const hx = 42, hy = 45, r = 29;
  o.push(head({ x: hx, y: hy, r, expr: 'calm', hair: 'short' }));
  // elastic strap from the mask to the sides of the head
  o.push(thin(line(hx - r + 1, hy + 5, hx - 12, hy + 12) + line(hx + r - 1, hy + 5, hx + 12, hy + 12), 2.6));
  // mask: cushion + cone, covering the smile drawn by 'calm'
  o.push(path(['M', [hx - 14, hy + 13], 'Q', [hx, hy + 4], [hx + 14, hy + 13], 'Q', [hx + 14, hy + 25], [hx, hy + 27], 'Q', [hx - 14, hy + 25], [hx - 14, hy + 13], 'Z'], W));
  o.push(rect(hx - 4.5, hy + 27, 9, 5.5, 2, W));
  // hose curving cleanly down-right, ending safely inside 6..94
  o.push(ctube(['M', [hx, hy + 33], 'L', [hx, 80], 'Q', [hx, 88], [hx + 10, 88], 'L', [86, 88]], 4.5));
  o.push(zzz(69, 32, 20));
  return o.join('');
})();

const svgMascherina = (() => {
  const o = [];
  // ear loops
  o.push(path(['M', [24, 38], 'C', [4, 34], [4, 70], [26, 64]]), path(['M', [76, 38], 'C', [96, 34], [96, 70], [74, 64]]));
  // mask body with pleats
  o.push(path(['M', [22, 36], 'Q', [50, 26], [78, 36], 'L', [76, 64], 'Q', [50, 80], [24, 64], 'Z'], W));
  o.push(thin(path(['M', [26, 44], 'Q', [50, 37], [74, 44]]) + path(['M', [26, 53], 'Q', [50, 47], [74, 53]]) + path(['M', [27, 61], 'Q', [50, 58], [73, 61]]), 2.4));
  return o.join('');
})();

// guanto: ONE bold medical glove (never doubled in singular, so plural 'guanti' renders
// cleanly as a pair!) with a flared gauntlet cuff, rolled bead rim, and a bold '+' emblem
// on the palm so it cannot be confused with body/mano or body/polso.
const svgGuanto = (() => {
  const x = 51, y = 40;
  const wy = y + 20, by = y + 48;
  // flared medical cuff drawn over the wrist
  const cuff = path([
    'M', [x - 13, wy], 'L', [x - 20, by], 'Q', [x - 2, by + 4], [x + 15, by], 'L', [x + 9, wy],
    'Q', [x - 2, wy + 2.5], [x - 13, wy], 'Z',
  ], W);
  // rolled rubber bead rim at the bottom edge of the cuff
  const rim = path([
    'M', [x - 21, by - 5.5], 'Q', [x - 2, by - 1.5], [x + 16, by - 5.5],
    'Q', [x + 18, by - 2], [x + 15, by + 1.5], 'Q', [x - 2, by + 5.5], [x - 20, by + 1.5],
    'Q', [x - 23, by - 2], [x - 21, by - 5.5], 'Z',
  ], W);
  return rot(-10, 50, 50,
    hand({ x, y, size: 58, kind: 'open' }) +
    cuff + rim +
    plusSign(x - 1, y + 8, 12, { bold: true }));
})();

const svgStetoscopio = (() => {
  const o = [];
  // binaural arms + earpieces
  o.push(path(['M', [32, 12], 'Q', [26, 38], [46, 50]]), path(['M', [68, 12], 'Q', [74, 38], [54, 50]]));
  o.push(circle(32, 11, 3.5, DOT), circle(68, 11, 3.5, DOT));
  // tube down to the chest piece
  o.push(ctube(['M', [50, 50], 'L', [50, 66], 'Q', [50, 88], [66, 86], 'Q', [78, 84], [76, 74]], 3));
  o.push(circle(76, 64, 11, W), circle(76, 64, 4.5, W));
  return o.join('');
})();

const svgPressione = (() => {
  // blood pressure: bent arm emerging from a short t-shirt sleeve, wide cuff wrapped clearly
  // around the UPPER arm (never looks like a wristwatch), graceful U-tube to a big round dial
  const o = [];
  // bent arm: upper arm down on left, elbow at bottom-left, forearm resting along bottom + simple hand
  o.push(tube([[24, 22], [24, 77], [58, 77]], 13));
  // natural short t-shirt sleeve at top of the upper arm (no floating sausage cap)
  o.push(path(['M', [11, 13], 'Q', [24, 10], [37, 14], 'L', [35, 25], 'L', [13, 25], 'Z'], W));
  o.push(path([
    'M', [56, 69], 'L', [63, 69], 'Q', [66, 61], [71, 61], 'Q', [75, 61], [74, 66], 'Q', [73, 70], [77, 70],
    'L', [84, 71], 'Q', [90, 71], [90, 77], 'Q', [90, 84], [84, 84], 'L', [56, 85],
  ], W));
  o.push(thin(line(75, 77, 86, 77), 2.2));
  // wide upper-arm pressure cuff with bold wrap stripes
  o.push(rect(11, 31, 26, 27, 5, W));
  o.push(thin(line(11, 39, 37, 39) + line(11, 50, 37, 50), 2.5));
  // graceful U-curved rubber hose from the cuff to the bottom of the dial
  o.push(path(['M', [37, 50], 'Q', [49, 61], [63, 52]]));
  // big clear pressure dial gauge in the open upper-right space
  const gx = 69, gy = 33, gr = 20;
  o.push(circle(gx, gy, gr, W));
  const ticks = [];
  for (let i = 0; i < 7; i++) { const a = (-210 + i * 40) * Math.PI / 180; ticks.push(line(gx + Math.cos(a) * 13, gy + Math.sin(a) * 13, gx + Math.cos(a) * 16.5, gy + Math.sin(a) * 16.5)); }
  o.push(thin(ticks.join(''), 2.4), line(gx, gy, gx + 10, gy - 8), circle(gx, gy, 3.2, DOT));
  return o.join('');
})();

const svgSaturimetro = (() => {
  // fingertip pulse oximeter: pointing hand safely inside x >= 7, index finger clearly entering
  // a single cohesive clip-on oximeter housing displaying a bold pulse spike + heart above
  const o = [];
  o.push(hand({ x: 35, y: 61, size: 49, kind: 'point' }));
  // cohesive clothespin-like oximeter clip clamped onto the fingertip
  o.push(rect(50, 35, 40, 30, 7, W));
  // clamp mouth line on the left showing the upper/lower jaws gripping the finger
  o.push(line(50, 57, 65, 57));
  // clean display window on top face with ONE bold, readable heartbeat pulse spike
  o.push(rect(56, 39, 28, 13, 2.5, W));
  o.push(thin(polyline([[58, 46.5], [64, 46.5], [67, 41], [71, 50], [74, 45.5], [82, 45.5]]), 2.4));
  // friendly heart floating cleanly above the clip
  o.push(heart(70, 21, 14, { filled: true }));
  return o.join('');
})();

const svgOssigeno = (() => {
  const o = [];
  // cylinder
  o.push(path(['M', [24, 92], 'L', [24, 38], 'Q', [24, 24], [38, 24], 'Q', [52, 24], [52, 38], 'L', [52, 92], 'Z'], W));
  o.push(rect(33, 14, 10, 10, 1.5, W), line(28, 12, 48, 12));
  // "O2" drawn with strokes
  o.push(circle(34, 58, 6.5));
  o.push(thin(path(['M', [43, 58], 'Q', [43, 54], [46.5, 54], 'Q', [50, 54], [49.5, 58], 'L', [43, 65], 'L', [50, 65]]), 2.6));
  // tube to a small mask
  o.push(path(['M', [43, 18], 'Q', [70, 14], [72, 46]]));
  o.push(path(['M', [62, 50], 'Q', [72, 42], [82, 50], 'L', [80, 62], 'Q', [72, 68], [64, 62], 'Z'], W));
  return o.join('');
})();

const svgCampanello = (() => {
  const o = [];
  // cord
  o.push(path(['M', [50, 76], 'C', [50, 90], [30, 84], [30, 92]]));
  // handset with a big button
  o.push(rect(32, 20, 36, 56, 14, W));
  o.push(circle(50, 42, 13, W), bellGlyph(50, 41, 15));
  o.push(rect(42, 62, 16, 6, 3, W));
  o.push(soundWaves(50, 42, { angle: 180, size: 36, n: 2, spread: 70 }) + soundWaves(50, 42, { angle: 0, size: 36, n: 2, spread: 70 }));
  return o.join('');
})();

const svgVisita = (() => {
  // doctor genuinely examining the child: doctor's outstretched hand holds the stethoscope
  // chestpiece directly on the child's chest, with the tube looping smoothly from the doctor's collar
  const doc = { x: 30, scale: 0.88, facing: 'right', extra: 'coat', arms: ['offer', 'down'], hair: 'short' };
  const kid = { x: 70, scale: 0.92, child: true, facing: 'left', expr: 'happy', hair: 'ponytail' };
  const pd = personPoints(doc);
  const pk = personPoints(kid);
  // chestpiece placed right where the doctor's hand reaches the child's chest
  const cx = pk.chest.x - 5, cy = pk.chest.y;
  const collarX = pd.chest.x + 2, collarY = pd.chest.y - 6;
  const steth = thin(path(['M', [collarX - 6, collarY - 4], 'Q', [collarX - 4, collarY + 8], [collarX + 3, collarY + 8],
    'C', [collarX + 12, collarY + 9], [cx - 10, cy + 12], [cx, cy]]), 2.8) +
    circle(cx, cy, 4.8, W) + circle(cx, cy, 1.5, DOT);
  return person(kid) + person(doc) + steth;
})();

const svgMale = (() => {
  // bigger face, plain short hair (curly hair turned into a black blot at small sizes)
  return head({ x: 50, y: 53, r: 30, expr: 'pain', hair: 'short' }) +
    painMarks(50, 53, { r: 35, angle: 0, spread: 70, n: 3, len: 8 }) +
    painMarks(50, 53, { r: 35, angle: 180, spread: 70, n: 3, len: 8 });
})();

const svgLudoteca = (() => {
  const o = [];
  // blocks tower (left)
  o.push(cube(6, 92, 20), cube(28, 92, 20), cube(17, 69, 20));
  // letter A on the top block
  o.push(thin(polyline([[21.5, 65], [27, 52], [32.5, 65]]) + line(23.5, 60.5, 30.5, 60.5), 2.6));
  // teddy bear sitting (right)
  const bx = 72;
  o.push(circle(bx - 10, 40, 5.5, W), circle(bx + 10, 40, 5.5, W));
  o.push(ellipse(bx - 13, 84, 6, 6, W), ellipse(bx + 13, 84, 6, 6, W));
  o.push(ellipse(bx, 74, 14, 15, W));
  o.push(ellipse(bx - 14, 68, 5, 8, W), ellipse(bx + 14, 68, 5, 8, W));
  o.push(circle(bx, 50, 13, W), ellipse(bx, 55, 5.5, 4, W), circle(bx, 53.5, 1.8, DOT));
  o.push(circle(bx - 5, 46, 1.8, DOT), circle(bx + 5, 46, 1.8, DOT));
  return o.join('');
})();

const svgAscensore = (() => {
  const o = [];
  o.push(rect(18, 26, 64, 66, 2, W));
  o.push(rect(25, 33, 50, 59, 0, W), line(50, 33, 50, 92));
  // up/down indicator above the doors
  o.push(rect(36, 8, 28, 14, 3, W));
  o.push(path(['M', [39, 18], 'L', [44, 11], 'L', [49, 18], 'Z'], K), path(['M', [51, 11], 'L', [56, 18], 'L', [61, 11], 'Z'], K));
  // call buttons
  o.push(circle(88, 56, 2.5, DOT), circle(88, 64, 2.5, DOT));
  return o.join('');
})();

const svgSalaAttesa = (() => {
  // hospital waiting room: a row of 3 connected chairs (lower backrest so the wall above is
  // completely open), child waiting on the left seat, and a crisp wall clock with plenty of air
  const o = { legs: 'sit', facing: 'right', x: 23, y: 86, expr: 'bored', child: true, scale: 0.94 };
  const p = personPoints(o);
  const seat = p.seat.y, depth = Math.abs(p.seat.knee.x - p.seat.back) + 2;
  const parts = [];
  // connecting bench bar under the 3 waiting-room chairs
  parts.push(line(14, seat + 5, 86, seat + 5));
  parts.push(chair({ x: (p.seat.back + p.seat.knee.x) / 2 + 1, seat, depth, back: 22 }));
  parts.push(person(o));
  for (const cx of [56, 79]) parts.push(chair({ x: cx, seat, depth: 16, back: 22 }));
  // wall clock hung cleanly in the open wall space above the empty chairs (no collision)
  parts.push(circle(68, 26, 13, W), polyline([[68, 18], [68, 26], [74, 29]]));
  return parts.join('');
})();

const svgCrema = (() => {
  // medicine cream tube (plus on the label, to tell it from toothpaste) with a dab of cream
  const inner = [
    rect(10, 34, 8, 32, 1.5, W),
    path(['M', [18, 34], 'L', [56, 38], 'Q', [66, 40], [68, 44], 'L', [68, 56], 'Q', [66, 60], [56, 62], 'L', [18, 66], 'Z'], W),
    thin(line(13, 34, 13, 66) + line(16, 34, 16, 66), 1.8),
    rect(68, 45, 7, 10, 1, W),
    plusSign(40, 50, 13, { bold: true }),
  ].join('');
  // nozzle tilted down-right; the squeezed cream falls into a little swirled heap
  // (the old round blob next to the nozzle read as a bone)
  const heap = path(['M', [64, 89], 'Q', [58, 89], [60, 83], 'Q', [62, 78], [68, 78], 'Q', [64, 72], [71, 70],
    'Q', [76, 69], [78, 71], 'Q', [74, 66], [78, 63], 'Q', [80, 68], [84, 70], 'Q', [89, 73], [86, 77],
    'Q', [93, 79], [91, 84], 'Q', [90, 89], [84, 89], 'Z'], W) +
    thin(path(['M', [63, 83], 'Q', [74, 81], [86, 82]]) + path(['M', [70, 75], 'Q', [76, 73], [82, 74]]), 2.4);
  return rot(16, 40, 40, inner) + heap;
})();

const svgVaccino = (() => {
  const o = [];
  // vial
  o.push(rect(12, 62, 26, 28, 5, W), rect(17, 54, 16, 8, 1, W), rect(14, 48, 22, 7, 2, K));
  o.push(path(['M', [12, 73], 'L', [38, 73], 'L', [38, 85], 'Q', [38, 90], [33, 90], 'L', [17, 90], 'Q', [12, 90], [12, 85], 'Z'], K));
  // syringe going into the vial cap
  o.push(rot(-34, 25, 46, syringeH(25, 46, 54, 16)));
  return o.join('');
})();

const svgCura = (() => {
  // "medical care / treatment that helps you heal": a big friendly heart with a bold medical '+'
  // inside, gently cradled by two warm symmetric cupping hands below, with small sparkles
  const o = [];
  o.push(heart(50, 42, 54));
  o.push(plusSign(50, 40, 18, { bold: true }));
  // two warm symmetric cupping hands curving around the lower sides of the heart into clean wrists
  o.push(path(['M', [14, 64], 'Q', [12, 78], [26, 86], 'L', [42, 90], 'Q', [46, 90], [46, 85],
    'Q', [46, 81], [41, 80], 'L', [30, 77], 'Q', [22, 74], [20, 63], 'Q', [17, 59], [14, 64], 'Z'], W));
  o.push(path(['M', [86, 64], 'Q', [88, 78], [74, 86], 'L', [58, 90], 'Q', [54, 90], [54, 85],
    'Q', [54, 81], [59, 80], 'L', [70, 77], 'Q', [78, 74], [80, 63], 'Q', [83, 59], [86, 64], 'Z'], W));
  o.push(sparkle(16, 22, 6.5), sparkle(84, 22, 6.5));
  return o.join('');
})();

const svgDimissione = (() => {
  // "going home": from the hospital (H building, small) along a big arrow to a big house
  const o = [];
  o.push(rect(8, 46, 28, 44, 2, W), hospitalSign(22, 62, 20), rect(17, 78, 10, 12, 1, W));
  o.push(arrow(40, 66, 52, 66, { size: 7 }));
  o.push(house(74, 90, 38, 50));
  return o.join('');
})();

const svgTac = (() => {
  // CT scanner: a big upright ring (seen at an angle, with depth) on the right; the child lies on
  // the table with the face visible on the left and slides feet-first into the hole.
  const o = [];
  const cx = 64, cy = 52, rx = 17, ry = 36, hrx = 8, hry = 16, d = 10;
  // back rim of the ring (gives it depth) + base
  o.push(ellipse(cx + d, cy, rx, ry, W), rect(cx - 6, 84, 24, 8, 2, W));
  o.push(path(['M', [cx, cy - ry], 'L', [cx + d, cy - ry]]), path(['M', [cx, cy + ry], 'L', [cx + d, cy + ry]]));
  // table on a pedestal + the lying child (body goes into the hole)
  o.push(rect(8, 62, 64, 6, 2, W), rect(24, 68, 12, 22, 0, W), line(14, 91, 46, 91));
  o.push(lyingPatient({ x0: 8, x1: cx + 2, mt: 62, r: 12, expr: 'calm' }));
  // front face of the ring: a donut (evenodd) — through the hole we still see blanket and table
  o.push(path(['M', [cx, cy - ry], 'A', `${rx} ${ry} 0 1 1`, [cx, cy + ry], 'A', `${rx} ${ry} 0 1 1`, [cx, cy - ry], 'Z',
    'M', [cx, cy - hry], 'A', `${hrx} ${hry} 0 1 0`, [cx, cy + hry], 'A', `${hrx} ${hry} 0 1 0`, [cx, cy - hry], 'Z'], 'fill="#fff" fill-rule="evenodd"'));
  return o.join('');
})();

const svgAerosol = (() => {
  // awake child with nebuliser mask + cup, bold readable mist puffs floating into the open
  // upper-right space, and a clean compressor machine below-right (clearly distinct from 'anestesia')
  const o = [];
  const hx = 36, hy = 38, r = 24;
  o.push(head({ x: hx, y: hy, r, expr: 'neutral', hair: 'short' }));
  const my = hy + 0.36 * r;
  o.push(thin(line(hx - r, hy + 2, hx - 11, my - 2) + line(hx + r, hy + 2, hx + 11, my - 2), 2.5));
  o.push(path(['M', [hx - 11, my - 5], 'Q', [hx, my - 13], [hx + 11, my - 5], 'L', [hx + 8.5, my + 9], 'Q', [hx, my + 12], [hx - 8.5, my + 9], 'Z'], W));
  // nebuliser cup under the mask
  o.push(rect(hx - 5.5, my + 11, 11, 12, 3, W));
  // smooth tube to the nebuliser machine
  o.push(path(['M', [hx, my + 23], 'Q', [hx, 84], [58, 80]]));
  // nebuliser compressor box with handle and bold power button
  o.push(path(['M', [67, 70], 'L', [67, 64], 'Q', [67, 61], [70, 61], 'L', [79, 61], 'Q', [82, 61], [82, 64], 'L', [82, 70]]));
  o.push(rect(58, 70, 32, 20, 3.5, W), circle(81, 80, 4, W), thin(line(64, 77, 72, 77) + line(64, 83, 72, 83), 2.4));
  // bold mist puffs clearly rising on the right
  const puff = (x, y, k) => path(['M', [x - 7 * k, y + 3.5 * k], 'A', `${r1(4.5 * k)} ${r1(4.5 * k)} 0 0 1`, [x - 3.5 * k, y - 3.5 * k],
    'A', `${r1(5.5 * k)} ${r1(5.5 * k)} 0 0 1`, [x + 5.5 * k, y - 3.5 * k], 'A', `${r1(4.5 * k)} ${r1(4.5 * k)} 0 0 1`, [x + 7 * k, y + 3.5 * k], 'Z'], W);
  o.push(puff(71, 45, 1.22), puff(82, 28, 0.98));
  return o.join('');
})();

// ───────────────────────── entries ─────────────────────────

// mal di testa / mal di pancia: a child in pyjamas holding the sore spot, pain marks around it
const svgMalDiTesta = (() => {
  // both hands holding the temples, pain marks radiating cleanly above the crown (no collision
  // with the raised arms and safely inside y >= 8 with free top corners)
  const o = { x: 50, child: true, scale: 1.04, arms: 'head', expr: 'pain', hair: 'short', extra: 'pyjamas' };
  const p = personPoints(o);
  return person(o) + painMarks(p.head.x, p.head.y, { r: p.head.r + 4.5, n: 3, len: 8, angle: -90, spread: 64 });
})();
const svgMalDiPancia = (() => {
  const o = { x: 50, child: true, scale: 1.2, arms: 'hands-on-belly', expr: 'pain', hair: 'short', extra: 'pyjamas' };
  const p = personPoints(o);
  return person(o) + painMarks(p.belly.x, p.belly.y, { r: 20, n: 3, len: 8, angle: 0, spread: 60 }) +
    painMarks(p.belly.x, p.belly.y, { r: 20, n: 3, len: 8, angle: 180, spread: 60 });
})();

// analisi: three test tubes (dark sample, black cap) in a rack, plus a magnifier
const svgAnalisi = (() => {
  const tube = (x, top, h, level) => {
    const w = 12, b = top + h;
    return path(['M', [x - w / 2, top], 'L', [x - w / 2, b - w / 2], 'A', [w / 2, w / 2], '0 0 0', [x + w / 2, b - w / 2], 'L', [x + w / 2, top]], W) +
      path(['M', [x - w / 2 + 1.75, level], 'L', [x - w / 2 + 1.75, b - w / 2], 'A', [w / 2 - 1.75, w / 2 - 1.75], '0 0 0', [x + w / 2 - 1.75, b - w / 2], 'L', [x + w / 2 - 1.75, level], 'Z'], 'fill="currentColor" stroke="none"') +
      rect(x - w / 2 - 2, top - 7, w + 4, 8, 2, K);
  };
  const xs = [24, 44, 64];
  return xs.map((x, i) => tube(x, 24, 58, [50, 42, 56][i])).join('') +
    rect(10, 64, 68, 9, 2, W) + line(16, 73, 16, 92) + line(72, 73, 72, 92) + line(10, 92, 78, 92) +
    circle(80, 38, 11, W) + line(88, 46, 94, 54, 'stroke-width="6"');
})();

const N = (id, lemma, gender, svg, extra = {}) => ({ id, lemma, pos: 'noun', category: 'hospital', gender, svg, ...extra });

export default [
  N('ospedale', 'ospedale', 'm', svgOspedale, { tags: ['ospedale', 'clinica'] }),
  N('stanza', 'stanza', 'f', svgStanza, { synonyms: ['camera'], tags: ['ospedale', 'reparto'] }),
  N('letto', 'letto', 'm', svgLetto, { tags: ['ospedale', 'dormire'] }),
  N('medicina', 'medicina', 'f', svgMedicina, { tags: ['ospedale', 'farmaco', 'medicinale'] }),
  N('pastiglia', 'pastiglia', 'f', svgPastiglia, { synonyms: ['pillola', 'compressa'], tags: ['ospedale', 'medicina'] }),
  N('sciroppo', 'sciroppo', 'm', svgSciroppo, { tags: ['ospedale', 'medicina'] }),
  N('puntura', 'puntura', 'f', svgPuntura, { synonyms: ['iniezione'], tags: ['ospedale'] }),
  N('siringa', 'siringa', 'f', svgSiringa, { plural: 'siringhe', tags: ['ospedale', 'puntura'] }),
  N('ago', 'ago', 'm', svgAgo, { plural: 'aghi', tags: ['ospedale'] }),
  N('termometro', 'termometro', 'm', svgTermometro, { tags: ['ospedale', 'febbre'] }),
  N('febbre', 'febbre', 'f', svgFebbre, { countable: false, tags: ['ospedale', 'caldo'] }),
  N('flebo', 'flebo', 'f', svgFlebo, { invariable: true, tags: ['ospedale', 'fleboclisi'] }),
  N('cerotto', 'cerotto', 'm', svgCerotto, { tags: ['ospedale'] }),
  N('benda', 'benda', 'f', svgBenda, { synonyms: ['garza', 'fascia'], tags: ['ospedale'] }),
  N('gesso', 'gesso', 'm', svgGesso, { tags: ['ospedale', 'frattura', 'rotto'] }),
  N('ambulanza', 'ambulanza', 'f', svgAmbulanza, { tags: ['ospedale'] }),
  N('sedia_a_rotelle', 'sedia a rotelle', 'f', svgSediaRotelle, { plural: 'sedie a rotelle', tags: ['ospedale', 'carrozzina'] }),
  N('stampella', 'stampella', 'f', svgStampella, { synonyms: ['gruccia'], tags: ['ospedale'] }),
  N('barella', 'barella', 'f', svgBarella, { tags: ['ospedale'] }),
  N('radiografia', 'radiografia', 'f', svgRadiografia, { synonyms: ['lastra'], tags: ['ospedale', 'raggi'] }),
  N('ecografia', 'ecografia', 'f', svgEcografia, { tags: ['ospedale', 'eco'] }),
  N('prelievo', 'prelievo', 'm', svgPrelievo, { tags: ['ospedale', 'sangue', 'analisi'] }),
  N('esame', 'esame', 'm', svgEsame, { tags: ['ospedale', 'analisi', 'controllo'] }),
  N('operazione', 'operazione', 'f', svgOperazione, { tags: ['ospedale', 'chirurgia', 'intervento'] }),
  // same drawing as 'operazione', separate entry because the gender differs (l'intervento, gli interventi)
  N('intervento', 'intervento', 'm', svgOperazione, { tags: ['ospedale', 'chirurgia', 'operazione'] }),
  N('anestesia', 'anestesia', 'f', svgAnestesia, { tags: ['ospedale', 'dormire', 'operazione'] }),
  N('mascherina', 'mascherina', 'f', svgMascherina, { tags: ['ospedale'] }),
  N('guanto', 'guanto', 'm', svgGuanto, { tags: ['ospedale'] }),
  N('stetoscopio', 'stetoscopio', 'm', svgStetoscopio, { plural: 'stetoscopi', tags: ['ospedale', 'dottore'] }),
  N('pressione', 'pressione', 'f', svgPressione, { countable: false, tags: ['ospedale', 'misurare'] }),
  N('saturimetro', 'saturimetro', 'm', svgSaturimetro, { tags: ['ospedale', 'saturazione', 'ossimetro', 'dito'] }),
  N('ossigeno', 'ossigeno', 'm', svgOssigeno, { countable: false, tags: ['ospedale', 'respirare'] }),
  N('campanello', 'campanello', 'm', svgCampanello, { tags: ['ospedale', 'chiamare', 'infermiera'] }),
  N('visita', 'visita', 'f', svgVisita, { tags: ['ospedale', 'dottore', 'controllo'] }),
  N('male_dolore', 'male', 'm', svgMale, { synonyms: ['dolore', 'mal'], tags: ['ospedale', 'fare male', 'ahi'] }),
  N('ludoteca', 'ludoteca', 'f', svgLudoteca, { plural: 'ludoteche', tags: ['ospedale', 'giocare', 'giochi'] }),
  N('ascensore', 'ascensore', 'm', svgAscensore, { tags: ['ospedale'] }),
  N('sala_d_attesa', "sala d'attesa", 'f', svgSalaAttesa, { plural: "sale d'attesa", tags: ['ospedale', 'aspettare', "sala d'aspetto"] }),
  N('crema', 'crema', 'f', svgCrema, { synonyms: ['pomata'], tags: ['ospedale'] }),
  N('vaccino', 'vaccino', 'm', svgVaccino, { tags: ['ospedale', 'puntura'] }),
  N('cura', 'cura', 'f', svgCura, { synonyms: ['terapia'], tags: ['ospedale', 'medicina'] }),
  N('dimissione', 'dimissione', 'f', svgDimissione, { tags: ['ospedale', 'tornare a casa', 'dimesso'] }),
  N('tac', 'tac', 'f', svgTac, { invariable: true, tags: ['ospedale', 'risonanza', 'tomografia'] }),
  N('aerosol', 'aerosol', 'm', svgAerosol, { invariable: true, tags: ['ospedale', 'respirare'] }),
  N('mal_di_testa', 'mal di testa', 'm', svgMalDiTesta, { countable: false, invariable: true, synonyms: ['male alla testa'], tags: ['ospedale', 'dolore', 'testa', 'emicrania'] }),
  N('mal_di_pancia', 'mal di pancia', 'm', svgMalDiPancia, { countable: false, invariable: true, synonyms: ['male alla pancia', 'mal di stomaco'], tags: ['ospedale', 'dolore', 'pancia'] }),
  N('analisi', 'analisi', 'f', svgAnalisi, { invariable: true, tags: ['ospedale', 'sangue', 'esame', 'provette', 'laboratorio'] }),
  // the verb shares the drawing of 'visita' ("il dottore mi ha visitato")
  { id: 'visitare', lemma: 'visitare', pos: 'verb', category: 'hospital', aux: 'avere', svg: svgVisita, tags: ['ospedale', 'dottore', 'controllare'] },
];
