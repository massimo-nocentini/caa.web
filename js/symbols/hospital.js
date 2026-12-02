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
  // the child's hospital room seen from the doorway: back wall with a window and a door,
  // the floor line, and the bed standing on it (the old perspective box was too abstract)
  const o = [];
  o.push(rect(8, 10, 84, 82, 3, W), line(8, 84, 92, 84));
  o.push(rect(16, 18, 26, 21, 2, W), line(29, 18, 29, 39), line(16, 28.5, 42, 28.5));
  o.push(rect(71, 32, 15, 52, 1.5, W), circle(75, 60, 1.8, DOT));
  o.push(bed({ x: 40, y: 84, w: 58, rails: false }));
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
  // hypodermic needle without a syringe: long needle with a bevelled point, a cone that
  // narrows towards the needle and a chunky ribbed hub (so it cannot read as a lamp or a pin);
  // a drop hangs from the sharp tip.
  const inner = [
    line(16, 50, 58, 50),
    path(['M', [14, 50], 'L', [24, 46], 'L', [24, 50], 'Z'], K),
    path(['M', [57, 47.5], 'L', [64, 42], 'L', [64, 58], 'L', [57, 52.5], 'Z'], W),
    rect(64, 38, 24, 24, 4, W),
    thin(line(72, 38, 72, 62) + line(80, 38, 80, 62), 2.6),
  ].join('');
  // tip after the rotation ≈ (23.2, 72.5)
  return rot(-38, 50, 50, inner) + drop(22, 84, 10, { filled: true }) + sparkle(14, 64, 7);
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
  // close-up: raised forearm in a big white cast (with a child's doodles); the fingers and the
  // thumb come out of the top, like a real arm cast.
  const o = [];
  o.push(hand({ x: 50, y: 36, size: 56, kind: 'open' }));
  o.push(rect(30, 50, 40, 42, 8, W));
  // padded rim of the cast around the palm
  o.push(rect(28, 45, 44, 10, 5, W));
  o.push(heart(50, 68, 15), star(41, 84, 5.5), star(59, 83, 4.5));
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
  // blood test: forearm lying across the bottom, a small needle in the inner elbow and a
  // big upright test tube already half full of (black) blood. No tourniquet: less clutter.
  const o = [];
  o.push(forearm(14, 56, 76, 16), sleeve(6, 76, 16));
  // needle + hub (butterfly wings) entering the arm from above
  o.push(thin(line(36, 70, 42, 62), 2.8));
  o.push(rot(-52, 45, 58, rect(40, 54.5, 11, 7, 2, W)));
  // thin tube from the needle up to the test tube
  o.push(path(['M', [49, 54], 'Q', [56, 46], [56, 36]]));
  // test tube with blood
  o.push(path(['M', [48, 16], 'L', [48, 30], 'A', '8 8 0 0 0', [64, 30], 'L', [64, 16]], W));
  o.push(path(['M', [48, 21], 'L', [48, 30], 'A', '8 8 0 0 0', [64, 30], 'L', [64, 21], 'Z'], K));
  o.push(rect(46, 9, 20, 7, 2.5, K));
  o.push(drop(78, 30, 13, { filled: true }));
  return o.join('');
})();

const svgPuntura = (() => {
  const o = { child: true, scale: 1.12, x: 38, expr: 'neutral', hair: 'short' };
  const p = personPoints(o);
  // syringe tip touching the upper arm (front arm, viewer's right)
  const tx = p.elbow.front.x + 2.5, ty = p.elbow.front.y - 8;
  // (the old pain marks landed on the torso and read as a stain: removed)
  return person(o) + rot(-40, tx, ty, syringeH(tx, ty, 54, 16, { fill: 0.5 }));
})();

const svgEsame = (() => {
  const o = [];
  o.push(rect(16, 16, 52, 74, 4, W));
  o.push(rect(32, 10, 20, 10, 3, W));
  for (const y of [34, 50, 66]) o.push(check(25, y, 10), line(34, y, 58, y));
  // magnifying glass
  o.push(tube([[80, 80], [90, 90]], 5));
  o.push(circle(70, 70, 14, W), thin(path(['M', [62, 66], 'Q', [64, 61], [69, 60]]), 2.4));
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
  // sleeping child's face with a round mask over nose and mouth; one hose goes straight down
  // (no loop around the chin) and "zzz" says "you will sleep".
  const o = [];
  const hx = 44, hy = 46, r = 31;
  o.push(head({ x: hx, y: hy, r, expr: 'calm', hair: 'short' }));
  // elastic strap from the mask to the sides of the head
  o.push(thin(line(hx - r + 1, hy + 6, hx - 13, hy + 13) + line(hx + r - 1, hy + 6, hx + 13, hy + 13), 2.6));
  // mask: cushion + cone, covering the smile drawn by 'calm'
  o.push(path(['M', [hx - 15, hy + 14], 'Q', [hx, hy + 4], [hx + 15, hy + 14], 'Q', [hx + 15, hy + 27], [hx, hy + 29], 'Q', [hx - 15, hy + 27], [hx - 15, hy + 14], 'Z'], W));
  o.push(rect(hx - 5, hy + 29, 10, 6, 2, W));
  // hose down to the bottom edge
  o.push(ctube(['M', [hx, hy + 36], 'L', [hx, 82], 'Q', [hx, 90], [hx + 10, 90], 'L', [92, 90]], 5));
  o.push(zzz(72, 32, 20));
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

// guanto: a PAIR of medical gloves (one behind the other), each with a long flared
// cuff and a rolled rim, and a dotted seam inside the fingers: it must not read as
// the bare hand of body/mano or the wrist of body/polso
const svgGuanto = (() => {
  const glove = (x, y, k) => {
    // hand part (kit open hand), then the flared cuff drawn OVER the wrist, then the rolled rim
    const wy = y + 18 * k, by = y + 48 * k;
    const cuff = path(['M', [x - 12.5 * k, wy], 'L', [x - 20 * k, by], 'Q', [x - 3 * k, by + 5 * k], [x + 14 * k, by], 'L', [x + 9 * k, wy],
      'Q', [x - 2 * k, wy + 3 * k], [x - 12.5 * k, wy], 'Z'], W);
    const rim = path(['M', [x - 19 * k, by - 7 * k], 'Q', [x - 3 * k, by - 2 * k], [x + 13.5 * k, by - 7 * k]]);
    const dots = (x0, y0, x1, y1) => line(x0, y0, x1, y1, 'stroke-dasharray="0.1 5"');
    const seam = thin(dots(x - 3.6 * k, y - 24 * k, x - 3.6 * k, y - 9 * k) + dots(x + 4.2 * k, y - 22 * k, x + 4.2 * k, y - 9 * k) +
      dots(x - 11.5 * k, y - 19 * k, x - 11 * k, y - 7 * k), 2.6);
    return hand({ x, y, size: 60 * k, kind: 'open' }) + seam + cuff + rim;
  };
  return rot(-14, 34, 50, glove(34, 40, 0.78)) + rot(8, 63, 50, glove(63, 44, 0.86));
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
  // blood pressure: arm with a wide cuff, one tube up to a big round dial. The pump bulb was
  // dropped (children mostly see automatic cuffs, and it cluttered the picture).
  const o = [];
  o.push(forearm(14, 56, 76, 15), sleeve(6, 76, 15));
  o.push(rect(20, 61, 30, 30, 6, W), thin(line(27, 61, 27, 91) + line(43, 61, 43, 91), 2.4));
  // tube from the cuff to the dial
  o.push(path(['M', [35, 61], 'Q', [34, 38], [44, 33]]));
  // dial
  const gx = 64, gy = 32, gr = 21;
  o.push(circle(gx, gy, gr, W));
  const ticks = [];
  for (let i = 0; i < 7; i++) { const a = (-210 + i * 40) * Math.PI / 180; ticks.push(line(gx + Math.cos(a) * 14, gy + Math.sin(a) * 14, gx + Math.cos(a) * 17, gy + Math.sin(a) * 17)); }
  o.push(thin(ticks.join(''), 2.4), line(gx, gy, gx + 10, gy - 9), circle(gx, gy, 3.2, DOT));
  return o.join('');
})();

const svgSaturimetro = (() => {
  const o = [];
  o.push(hand({ x: 38, y: 58, size: 54, kind: 'point' }));
  // clip on the fingertip with a small pulse screen
  o.push(rect(52, 37, 32, 24, 6, W), line(52, 49, 84, 49));
  o.push(rect(57, 25, 22, 12, 2.5, W));
  o.push(thin(polyline([[59, 32], [64, 32], [66, 27], [69, 35], [71, 31], [77, 31]]), 2));
  o.push(heart(88, 28, 10, { filled: true }));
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
  const doc = { x: 30, scale: 0.9, facing: 'right', extra: 'coat stethoscope', arms: ['offer', 'down'], hair: 'short' };
  const kid = { x: 73, scale: 0.92, child: true, facing: 'left', expr: 'happy', hair: 'ponytail' };
  const pd = personPoints(doc);
  const h = pd.hand.front;
  return person(kid) + person(doc) + circle(h.x + 3, h.y + 2, 4.5, W);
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
  // a child waiting on a real (tall) chair, feet dangling, next to a row of empty chairs,
  // with a wall clock: "the room where we wait". The kit's sitting child sits on a very low
  // seat, so the figure is lifted (y < GROUND) and the chair legs reach the floor.
  const o = { legs: 'sit', facing: 'right', x: 24, y: 80, expr: 'bored', child: true, scale: 1 };
  const p = personPoints(o);
  const seat = p.seat.y, depth = Math.abs(p.seat.knee.x - p.seat.back) + 2;
  const parts = [];
  parts.push(chair({ x: (p.seat.back + p.seat.knee.x) / 2 + 1, seat, depth, back: 34 }));
  parts.push(person(o));
  for (const cx of [62, 84]) parts.push(chair({ x: cx, seat, depth: 17, back: 34 }));
  // wall clock above the empty chairs
  parts.push(circle(73, 24, 12, W), polyline([[73, 17], [73, 24], [79, 27]]));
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
  // "the treatment that makes you better": a big heart with a plaster across it, and a sparkle
  // (the previous palm-up hand read as a flat flipper)
  const o = [heart(50, 54, 66)];
  o.push(rot(-35, 50, 54, rect(25, 44, 50, 20, 10, W) + rect(42, 45, 16, 18, 3, W) +
    [31, 37, 63, 69].map(x => circle(x, 50, 1.4, DOT) + circle(x, 58, 1.4, DOT)).join('')));
  o.push(sparkle(86, 18, 8), sparkle(13, 20, 5.5));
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
  const o = [];
  const hx = 45, hy = 44, r = 26;
  // awake child (eyes open, unlike 'anestesia'; pigtails looked like headphones at small size)
  o.push(head({ x: hx, y: hy, r, expr: 'neutral', hair: 'short' }));
  const my = hy + 0.36 * r;
  o.push(thin(line(hx - r, hy + 2, hx - 11, my - 2) + line(hx + r, hy + 2, hx + 11, my - 2), 2.6));
  o.push(path(['M', [hx - 12, my - 5], 'Q', [hx, my - 14], [hx + 12, my - 5], 'L', [hx + 9, my + 9], 'Q', [hx, my + 13], [hx - 9, my + 9], 'Z'], W));
  // nebuliser cup under the mask
  o.push(rect(hx - 6, my + 12, 12, 12, 3, W));
  // tube to the machine
  o.push(path(['M', [hx, my + 24], 'Q', [hx, 92], [66, 86]]));
  // the nebuliser machine: a box with a carrying handle and a knob (not a phone)
  o.push(path(['M', [70, 76], 'L', [70, 70], 'Q', [70, 67], [73, 67], 'L', [83, 67], 'Q', [86, 67], [86, 70], 'L', [86, 76]]));
  o.push(rect(62, 76, 30, 16, 3, W), circle(84, 84, 3.5, W), thin(line(68, 81, 76, 81) + line(68, 86, 76, 86), 2.2));
  // mist puffs escaping beside the mask (the cue that tells aerosol from anaesthesia)
  const puff = (x, y, k) => path(['M', [x - 6 * k, y + 3 * k], 'A', `${r1(4 * k)} ${r1(4 * k)} 0 0 1`, [x - 3 * k, y - 3 * k],
    'A', `${r1(5 * k)} ${r1(5 * k)} 0 0 1`, [x + 5 * k, y - 3 * k], 'A', `${r1(4 * k)} ${r1(4 * k)} 0 0 1`, [x + 6 * k, y + 3 * k], 'Z'], W);
  o.push(thin(puff(hx + 25, my + 2, 1.3) + puff(hx + 36, my - 10, 1), 2.6));
  return o.join('');
})();

// ───────────────────────── entries ─────────────────────────

// mal di testa / mal di pancia: a child in pyjamas holding the sore spot, pain marks around it
const svgMalDiTesta = (() => {
  const o = { x: 50, child: true, scale: 1.2, arms: ['head', 'down'], expr: 'pain', hair: 'short', extra: 'pyjamas' };
  const p = personPoints(o);
  // pain marks on both sides of the head (not above it: the top edge stays free)
  return person(o) + painMarks(p.head.x, p.head.y, { r: p.head.r + 5, n: 3, len: 8, angle: 192, spread: 54 }) +
    painMarks(p.head.x, p.head.y, { r: p.head.r + 5, n: 3, len: 8, angle: -12, spread: 54 });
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
