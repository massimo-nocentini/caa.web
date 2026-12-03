// Category "adverbs" (Avverbi): place & direction, time & frequency, degree &
// inclusion, and manner / attitude adverbs for children (4-12) in hospital.
// Every drawing is original B&W line art built on kit.js, matching the visual
// conventions of social.js (calendar, clock, focal black ball, pointers),
// feelings.js (transparent quantity jar, badges) and things.js (sky panel +
// 'oggi' triangle for stamattina / stasera / stanotte).
import {
  GROUND, r1, path, circle, ellipse, line, polyline, rect,
  person, personPoints, head, hand, arrow, curvedArrow, motionLines,
  speechBubble, star, drop, drops, sparkle, check, cross, plusSign, chair,
} from './kit.js';

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const sw = w => `stroke-width="${w}"`;
const CAT = 'adverbs';

// ─────────────────────────── local helpers ───────────────────────────

/** Solid black focal ball (matches social.js spatial family). */
const ball = (x, y, r = 10) => circle(x, y, r, K);

/** Downward solid pointer triangle (matches social.js prima/dopo). */
const pointerDown = (x, y, s = 16) =>
  path(['M', [x - s / 2, y], 'L', [x + s / 2, y], 'L', [x, y + s * 0.78], 'Z'], K);

/** Upward 'oggi' triangle at bottom centre (matches social/oggi & things/stanotte). */
const todayTri = (x = 50, y = 92) =>
  path(['M', [x - 8, y], 'L', [x + 8, y], 'L', [x, y - 11], 'Z'], K);

/** Bold exclamation mark (stroke + dot) centred at (x, y). */
function excl(x, y, size = 26) {
  const w = r1(Math.max(4.5, size * 0.16));
  return line(x, y - size * 0.5, x, y + size * 0.14, sw(w)) +
    circle(x, y + size * 0.42, Math.max(2.4, size * 0.095), DOT);
}

/** Outlined block arrow: dir = 'up' | 'down' | 'right' | 'left'. */
function blockArrow(cx, cy, dir, { len = 64, shaftW = 16, headW = 42, headL = 26, fill = W } = {}) {
  const h = len / 2, sw2 = shaftW / 2, hw2 = headW / 2, neck = h - headL;
  const pts = [
    [-h, -sw2], [neck, -sw2], [neck, -hw2], [h, 0], [neck, hw2], [neck, sw2], [-h, sw2],
  ];
  const rot = { right: 0, down: 90, left: 180, up: -90 }[dir] || 0;
  const a = rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const M = ([lx, ly]) => [cx + c * lx - s * ly, cy + s * lx + c * ly];
  return path(['M', M(pts[0]), ...pts.slice(1).flatMap(p => ['L', M(p)]), 'Z'], fill);
}

/** Circular arc arrow (centre x,y, radius r, angles in deg clockwise). */
function arcArrow(x, y, r, a0, a1, size = 9) {
  const P = a => [x + Math.cos(a * Math.PI / 180) * r, y + Math.sin(a * Math.PI / 180) * r];
  const end = P(a1), t = (a1 + 90) * Math.PI / 180;
  const h = da => [end[0] + Math.cos(t + Math.PI + da) * size, end[1] + Math.sin(t + Math.PI + da) * size];
  const large = ((a1 - a0 + 360) % 360) > 180 ? 1 : 0;
  return path(['M', P(a0), 'A', `${r1(r)} ${r1(r)} 0 ${large} 1`, end]) + polyline([h(0.58), end, h(-0.58)]);
}

/** Wall calendar frame (exact geometry of social.js). */
function calendarFrame(x0 = 8, y0 = 20, w = 84, h = 54) {
  return rect(x0, y0, w, h, 7, W) + line(x0, y0 + 13, x0 + w, y0 + 13) +
    rect(x0 + w * 0.26 - 3, y0 - 8, 6, 15, 3, W) + rect(x0 + w * 0.74 - 3, y0 - 8, 6, 15, 3, W);
}

/** 5-day calendar strip (index 2 = today bold; mark = filled day). */
function dayStrip5(mark) {
  const o = [calendarFrame(8, 19, 84, 49)];
  const w = 11.4, gap = 3.5, x0 = 14.5, y = 41, hh = 19;
  for (let i = 0; i < 5; i++) {
    const cx = x0 + i * (w + gap);
    if (i === mark) o.push(rect(cx, y, w, hh, 2.5, K));
    else o.push(rect(cx, y, w, hh, 2.5, i === 2 ? sw(4.6) : ''));
  }
  return o.join('');
}

/** Bold double-head horizontal arrow (<<── or ──>>) matching social.js ieri/domani. */
function doubleArrow(x1, x2, y, size = 8.5) {
  const dir = x2 > x1 ? 1 : -1;
  const head = hx => polyline([[hx - dir * size, y - size * 0.72], [hx, y], [hx - dir * size, y + size * 0.72]]);
  return `<g ${sw(4.8)}>` + line(x1, y, x2, y) + head(x2) + head(x2 - dir * 13) + '</g>';
}

/** 2x3 calendar grid (exact geometry of social.js sempre) with boolean mask[6]. */
function gridCalMask(mask) {
  const o = [calendarFrame(8, 20, 84, 66)];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    o.push(rect(16 + c * 24, 41 + r * 21, 20, 16, 3.5, mask[r * 3 + c] ? K : ''));
  }
  return o.join('');
}

/** Simple clock face with 4 cardinal ticks. */
function clockFace(x, y, r, { h = null, m = null } = {}) {
  const o = [circle(x, y, r, W)];
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    o.push(line(x + c * r * 0.72, y + s * r * 0.72, x + c * r * 0.87, y + s * r * 0.87));
  }
  if (h !== null && m !== null) {
    const ha = (h / 12) * 2 * Math.PI - Math.PI / 2;
    const ma = (m / 12) * 2 * Math.PI - Math.PI / 2;
    o.push(polyline([
      [x + Math.cos(ha) * r * 0.44, y + Math.sin(ha) * r * 0.44],
      [x, y],
      [x + Math.cos(ma) * r * 0.64, y + Math.sin(ma) * r * 0.64],
    ]));
  }
  o.push(circle(x, y, 2.6, DOT));
  return o.join('');
}

/** Clock pie-wedge sector from angle a0 to a1 (deg, 0 = 12 o'clock, clockwise). */
function clockWedge(cx, cy, r, a0, a1) {
  const P = deg => {
    const t = (deg - 90) * Math.PI / 180;
    return [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
  };
  return path(['M', [cx, cy], 'L', P(a0), 'A', `${r1(r)} ${r1(r)} 0 0 1`, P(a1), 'Z'], K);
}

/** Transparent quantity jar (matches feelings.js molto/poco/troppo/niente). */
function jar(x0, x1, top, bottom) {
  return path(['M', [x0 - 4, top], 'L', [x0, top], 'L', [x0, bottom - 8], 'Q', [x0, bottom], [x0 + 8, bottom],
    'L', [x1 - 8, bottom], 'Q', [x1, bottom], [x1, bottom - 8], 'L', [x1, top], 'L', [x1 + 4, top]]);
}

/** White-backed round check badge. */
function checkBadge(x, y, r = 15) {
  return circle(x, y, r, W) + check(x, y + 1, r * 1.15, { bold: true });
}

/** Seated child on a side-view chair facing right with cap visor (unmistakable front vs back!). */
function seatedFacingRight(x, scale = 0.88) {
  const o = { x, scale, child: true, legs: 'sit', facing: 'right', expr: 'happy', hair: 'short', look: 0.22 };
  const p = personPoints(o);
  const c = chair({
    x: (p.seat.back + p.seat.knee.x) / 2,
    seat: p.seat.y,
    depth: Math.abs(p.seat.knee.x - p.seat.back),
    back: 30,
    facing: 'right',
  });
  return c + person(o) + visorRight(p);
}

/** Forward-pointing baseball cap visor added on a person facing right. */
function visorRight(p) {
  const h = p.head, y = h.y - h.r * 0.34;
  return path(['M', [h.x + h.r * 0.65, y], 'L', [h.x + h.r * 1.55, y + 1.5]], sw(4.2));
}

/** Four-leaf clover (quadrifoglio) with heart-notched leaves centred at (cx, cy). */
function clover(cx, cy, s = 17) {
  const o = [];
  // curved stem
  o.push(path(['M', [cx, cy + 2], 'Q', [cx - 3, cy + s * 1.2], [cx - s * 0.65, cy + s * 1.65]]));
  for (const deg of [-45, 45, 135, 225]) {
    const a = deg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), nx = -sn, ny = c;
    const p = (u, v) => [cx + c * u * s + nx * v * s, cy + sn * u * s + ny * v * s];
    // heart-shaped leaf: wide rounded twin lobes with a clear outer notch
    o.push(path([
      'M', [cx, cy],
      'C', p(0.28, -0.62), p(0.95, -0.62), p(1.02, -0.22),
      'C', p(1.06, -0.02), p(0.82, 0), p(0.76, 0),
      'C', p(0.82, 0), p(1.06, 0.02), p(1.02, 0.22),
      'C', p(0.95, 0.62), p(0.28, 0.62), [cx, cy], 'Z',
    ], W));
  }
  o.push(circle(cx, cy, 2.2, DOT));
  return o.join('');
}

/** Small rain cloud centred at (cx, cy). */
function smallCloud(cx, cy, k = 1) {
  const P = (x, y) => [cx + x * k, cy + y * k];
  return path([
    'M', P(-18, 9), 'Q', P(-25, 9), P(-24, 1), 'Q', P(-23, -7), P(-14, -6),
    'Q', P(-11, -16), P(0, -15), 'Q', P(11, -16), P(14, -7),
    'Q', P(24, -6), P(24, 2), 'Q', P(24, 9), P(16, 9), 'Z',
  ], W);
}

// ─────────────────────────── drawings ───────────────────────────

const S = {};

// ── 1. Place & direction ──

// qui (here): child on left gesturing right beside their feet + bold downward arrow onto big spot
S.qui = (() => {
  const o = { x: 28, scale: 0.96, child: true, facing: 'right', arms: ['offer', 'down'], expr: 'happy', hair: 'short', look: 0.22 };
  return ellipse(72, 88, 17, 4.5, W) + ball(72, 85, 6.8) +
    `<g ${sw(4.5)}>` + arrow(72, 36, 72, 72, { size: 9 }) + '</g>' +
    person(o);
})();

// lì (there): smaller child on far left pointing across a wide gap to a distant spot on the far right
S.li = (() => {
  const o = { x: 20, scale: 0.86, child: true, facing: 'right', arms: ['point', 'down'], expr: 'happy', hair: 'short', look: 0.25 };
  const p = personPoints(o);
  return ellipse(84, 88, 10, 3.2, W) + ball(84, 85, 5.2) +
    pointerDown(84, 62, 13) +
    line(p.hand.front.x + 8, p.hand.front.y, 74, 66, 'stroke-dasharray="5 5"') +
    person(o);
})();

// su (adverb: upwards): big bold upward block arrow rising from a baseline
S.avv_su = line(18, 89, 82, 89) + blockArrow(50, 48, 'up', { len: 66, shaftW: 18, headW: 44, headL: 28, fill: W });

// giù (adverb: downwards): exact mirror — big bold downward block arrow towards the baseline
S.giu = line(18, 89, 82, 89) + blockArrow(50, 48, 'down', { len: 66, shaftW: 18, headW: 44, headL: 28, fill: W });

// davanti (in front): child sitting on a side-view chair facing right; solid ball right in front of knees
S.davanti = line(8, GROUND, 92, GROUND) +
  seatedFacingRight(30, 0.88) +
  ball(77, 81, 10) + pointerDown(77, 48, 15);

// dietro (behind): exact pair — same seated child facing right; solid ball behind the chair backrest
S.dietro = line(8, GROUND, 92, GROUND) +
  seatedFacingRight(62, 0.88) +
  ball(20, 81, 10) + pointerDown(20, 48, 15);

// avanti (forward): walking child facing right (with visor) + big bold block arrow pointing forward
S.avanti = (() => {
  const o = { x: 24, scale: 0.9, child: true, facing: 'right', legs: 'walk', arms: ['swing', 'swingback'], expr: 'happy', hair: 'short', look: 0.25 };
  return person(o) + visorRight(personPoints(o)) +
    blockArrow(73, 52, 'right', { len: 38, shaftW: 14, headW: 32, headL: 18, fill: W });
})();

// indietro (backward): same child clearly facing RIGHT (cap visor + walking pose)
// while a big bold block arrow points LEFT behind their back (clean margin on right)
S.indietro = (() => {
  const o = { x: 68, scale: 0.9, child: true, facing: 'right', legs: 'walk', arms: ['swing', 'swingback'], expr: 'surprised', hair: 'short', look: 0.26 };
  return person(o) + visorRight(personPoints(o)) +
    blockArrow(25, 52, 'left', { len: 36, shaftW: 14, headW: 32, headL: 18, fill: W });
})();

// intorno (around): spatial reference box encircled by two orbiting curved arrows
S.intorno = rect(37, 37, 26, 26, 4, W) +
  arcArrow(50, 50, 37, 195, 345, 9) + arcArrow(50, 50, 37, 15, 165, 9);

// dappertutto (everywhere): central ring radiating 6 arrows out to solid balls in every direction
S.dappertutto = (() => {
  const o = [circle(50, 50, 7, W)];
  for (let i = 0; i < 6; i++) {
    const a = (i * 60 - 90) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    o.push(arrow(50 + c * 11, 50 + s * 11, 50 + c * 25, 50 + s * 25, { size: 5.8 }));
    o.push(ball(50 + c * 36, 50 + s * 36, 6.2));
  }
  return o.join('');
})();

// ── 2. Time & frequency ──

// l'altro ieri (day before yesterday): 5-day calendar strip (index 0 filled, 2 = today bold)
// + bold double-head left arrow <<── underneath (extends social/ieri's single ←)
S.altro_ieri = dayStrip5(0) + doubleArrow(68, 16, 82);

// dopodomani (day after tomorrow): exact mirror — index 4 filled + bold ──>> underneath
S.dopodomani = dayStrip5(4) + doubleArrow(32, 84, 82);

// stamattina (this morning): sky panel (matching things/stanotte) with rising sun +
// upward arrow + the 'oggi' triangle underneath
S.stamattina = (() => {
  const o = [rect(15, 10, 70, 61, 9, W)];
  const sx = 43, sy = 55, sr = 13;
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + Math.PI * (i + 0.5) / 5, c = Math.cos(a), s = Math.sin(a);
    o.push(line(sx + c * (sr + 3.5), sy + s * (sr + 3.5), sx + c * (sr + 8.5), sy + s * (sr + 8.5)));
  }
  o.push(path(['M', [sx - sr, sy], 'A', `${sr} ${sr} 0 0 1`, [sx + sr, sy], 'Z'], W));
  o.push(line(17, sy, 83, sy));
  o.push(arrow(73, 47, 73, 23, { size: 6.8 }));
  o.push(todayTri());
  return o.join('');
})();

// stasera (this evening): twilight sky panel (matching stamattina & stanotte) with
// setting sun + downward arrow + first evening star + 'oggi' triangle underneath
S.stasera = (() => {
  const o = [rect(15, 10, 70, 61, 9, W)];
  o.push(path(['M', [15, 55], 'L', [85, 55], 'L', [85, 62], 'Q', [85, 71], [76, 71], 'L', [24, 71], 'Q', [15, 71], [15, 62], 'Z'], K));
  const sx = 43, sy = 55, sr = 13.5;
  o.push(path(['M', [sx - sr, sy], 'A', `${sr} ${sr} 0 0 1`, [sx + sr, sy], 'Z'], W));
  o.push(arrow(43, 19, 43, 35, { size: 6.2 }));
  o.push(star(71, 27, 7, { filled: true }));
  o.push(todayTri());
  return o.join('');
})();

// spesso (often): 4 of 6 calendar boxes filled (between qualche volta 2/6 and sempre 6/6)
S.spesso = gridCalMask([1, 1, 0, 1, 0, 1]);

// qualche volta (sometimes): 2 of 6 calendar boxes filled
S.qualche_volta = gridCalMask([1, 0, 0, 0, 0, 1]);

// già (already): clock with a bold completed checkmark badge at bottom-right
S.gia = clockFace(42, 44, 29, { h: 10, m: 2 }) + checkBadge(73, 73, 17);

// appena (just now): clock face with a small filled slice JUST BEFORE 12 (10..12) + short arc into 12
S.appena = (() => {
  const cx = 50, cy = 57, r = 29;
  return clockFace(cx, cy, r) +
    clockWedge(cx, cy, r * 0.72, 300, 360) +
    line(cx, cy, cx, cy - r * 0.8, sw(4)) +
    arcArrow(cx, cy, r + 8, 215, 267, 7.5);
})();

// fra poco (soon): exact pair with appena — small filled slice JUST AFTER 12 (12..2) + short arc forward
S.fra_poco = (() => {
  const cx = 50, cy = 57, r = 29;
  return clockFace(cx, cy, r) +
    clockWedge(cx, cy, r * 0.72, 0, 60) +
    line(cx, cy, cx, cy - r * 0.8, sw(4)) +
    arcArrow(cx, cy, r + 8, 273, 325, 7.5);
})();

// finalmente (finally!): jubilant child with both arms raised + sparkle + finished hourglass
S.finalmente = (() => {
  const o = { x: 32, scale: 0.96, child: true, arms: 'up', expr: 'very-happy', hair: 'ponytail' };
  // finished hourglass on the right: clean wide bulbs, bottom sand pile clearly separated from walls
  const hx = 78, top = 36, bot = 90, mid = 63, hw = 13;
  const hg = line(hx - hw - 2, top, hx + hw + 2, top) +
    line(hx - hw - 2, bot, hx + hw + 2, bot) +
    path(['M', [hx - hw, top], 'C', [hx - hw, mid - 5], [hx - 2.5, mid - 2], [hx, mid],
      'C', [hx - 2.5, mid + 2], [hx - hw, mid + 5], [hx - hw, bot], 'L', [hx + hw, bot],
      'C', [hx + hw, mid + 5], [hx + 2.5, mid + 2], [hx, mid],
      'C', [hx + 2.5, mid - 2], [hx + hw, mid - 5], [hx + hw, top], 'Z'], W) +
    path(['M', [hx - hw + 4, bot - 3], 'L', [hx + hw - 4, bot - 3], 'L', [hx, mid + 11], 'Z'], K);
  return hg + person(o) + sparkle(57, 22, 6.5);
})();

// ── 3. Degree, quantity & inclusion ──

// tanto (so much): joyful child spreading arms wide open with bold outward arrows on both sides
S.tanto = (() => {
  const o = { x: 50, scale: 0.92, child: true, arms: 'out', expr: 'very-happy', hair: 'curly' };
  return person(o) +
    `<g ${sw(4)}>` + arrow(21, 50, 7, 50, { size: 7.5 }) + arrow(79, 50, 93, 50, { size: 7.5 }) + '</g>';
})();

// abbastanza (enough): quantity jar filled neatly to a clear dashed level line + check badge
S.abbastanza = (() => {
  const pts = [
    [25, 81], [39, 81], [53, 81],
    [32, 69.5], [46, 69.5],
    [25, 58], [39, 58], [53, 58],
  ];
  return jar(16, 62, 26, 90) +
    pts.map(([x, y]) => circle(x, y, 5.5, W)).join('') +
    line(12, 48, 66, 48, 'stroke-dasharray="4 4"') +
    checkBadge(79, 48, 14);
})();

// quasi (almost): child reaching up as high as possible, with a clear empty gap
// between the outstretched fingertips and a star just out of reach ("ci arrivo quasi!")
S.quasi = (() => {
  const o = { x: 32, scale: 0.88, child: true, facing: 'right', arms: ['reach', 'down'], expr: 'surprised', hair: 'short', look: 0.18 };
  const p = personPoints(o);
  const sx = r1(p.hand.front.x + 19), sy = r1(p.hand.front.y - 20);
  // short effort-reach arrow in the air beside the arm (never touching hand or star, so it never reads as a wand)
  return person(o) +
    star(sx, sy, 10.5, { filled: true }) +
    arrow(p.hand.front.x + 14, p.hand.front.y + 8, sx + 4, sy + 18, { size: 6 });
})();

// anche (also / too): two balls inside a tray + '+' and a curved arrow adding a third ball
S.anche = rect(8, 42, 46, 44, 10, W) +
  ball(21, 64, 8.5) + ball(41, 64, 8.5) +
  ball(82, 64, 8.5) +
  curvedArrow(82, 50, 56, 40, { bend: -0.35, size: 8 }) +
  plusSign(75, 24, 15, { bold: true });

// neanche (not even): exact pair with anche — an EMPTY tray on left (faint dashed empty spot)
// and a single ball cleanly crossed out in B&W on the right ("not even ONE!")
S.neanche = rect(8, 42, 44, 44, 10, W) +
  circle(30, 64, 8, 'stroke-dasharray="3.5 3.5" stroke-width="2.4"') +
  ball(76, 64, 10) +
  `<g stroke="#fff" stroke-width="6.5">` + cross(76, 64, 30) + '</g>' +
  `<g ${sw(4)}>` + cross(76, 64, 30) + '</g>';

// soltanto (only): 3 circles — 2 faint dashed on the sides and ONLY ONE solid ball in the middle
S.soltanto = (() => {
  const y = 66;
  return `<g stroke-dasharray="4 4" stroke-width="2.6">` +
    circle(18, y, 8.5, W) + circle(82, y, 8.5, W) + '</g>' +
    circle(50, y, 16, W) + ball(50, y, 10) + pointerDown(50, 24, 17);
})();

// invece (instead): circle and square swapping places via two bold curved arrows
S.invece = ball(22, 52, 12) + rect(66, 40, 24, 24, 4, W) +
  curvedArrow(26, 30, 74, 30, { bend: -0.35, size: 9 }) +
  curvedArrow(74, 74, 26, 74, { bend: -0.35, size: 9 });

// così (like this): pointing hand demonstrating a crisp star with two light sparkles
S.cosi = hand({ x: 28, y: 54, size: 48, kind: 'point' }) +
  star(75, 48, 15, { filled: false }) +
  sparkle(75, 22, 5.5) + sparkle(88, 66, 5);

// ── 4. Manner, epistemic & attitude ──

// velocemente (quickly): leaping hare/rabbit with swept-back ears & speed lines
// (pairs directly with feelings/piano = snail!)
S.velocemente = (() => {
  const o = [];
  o.push(motionLines(24, 44, { dir: 'left', n: 3, len: 18, gap: 9 }));
  // back leg kicking out behind + fluffy round tail
  o.push(path(['M', [36, 62], 'Q', [24, 68], [18, 76], 'Q', [24, 80], [34, 74], 'L', [46, 66]], W));
  o.push(circle(31, 56, 5.5, W));
  // front leg reaching forward
  o.push(path(['M', [68, 56], 'Q', [80, 60], [88, 68], 'Q', [84, 74], [74, 68], 'L', [62, 62]], W));
  // stretched leaping body
  o.push(path(['M', [33, 56], 'Q', [40, 42], [58, 42], 'Q', [72, 42], [75, 52],
    'Q', [74, 64], [56, 65], 'Q', [36, 66], [33, 56], 'Z'], W));
  // long swept-back ears
  o.push(path(['M', [69, 36], 'Q', [56, 22], [44, 24], 'Q', [50, 34], [66, 40], 'Z'], W));
  o.push(path(['M', [72, 34], 'Q', [62, 16], [50, 16], 'Q', [55, 28], [70, 38], 'Z'], W));
  // head + eye + tiny nose
  o.push(ellipse(77, 42, 11, 9, W));
  o.push(circle(80, 40, 2.2, DOT));
  o.push(circle(88, 42, 1.8, DOT));
  // ground dash beneath leap
  o.push(line(18, 88, 86, 88, 'stroke-dasharray="8 8"'));
  return o.join('');
})();

// proprio (really / right on target): concentric bullseye hit dead-centre by a feathered dart
S.proprio = circle(44, 56, 32, W) + circle(44, 56, 20, W) + circle(44, 56, 8, K) +
  `<g ${sw(4)}>` + arrow(85, 19, 49, 51, { size: 9, filled: true }) + '</g>' +
  // V-shaped arrow feathers sweeping back toward top-right (pointing into the bullseye)
  polyline([[79, 15], [79, 24], [88, 24]]) +
  polyline([[85, 11], [85, 19], [93, 19]]) +
  sparkle(16, 24, 6.5) + sparkle(82, 76, 6);

// davvero (really / truly): speech bubble with bold check + exclamation mark
S.davvero = speechBubble(50, 44, 80, 56, { tail: 'left' }) +
  `<g ${sw(5)}>` + check(37, 44, 25) + '</g>' + excl(67, 44, 28);

// sicuramente (for sure / definitely): strong shield with a bold checkmark inside
S.sicuramente = path([
  'M', [50, 12], 'L', [82, 23], 'L', [82, 50],
  'C', [82, 71], [68, 83], [50, 91],
  'C', [32, 83], [18, 71], [18, 50], 'L', [18, 23], 'Z',
], W) + check(50, 51, 34, { bold: true });

// per fortuna (luckily): happy relieved face + four-leaf clover (quadrifoglio)
S.per_fortuna = head({ x: 30, y: 68, r: 21, expr: 'very-happy' }) +
  clover(71, 33, 16.5) + sparkle(84, 72, 6);

// purtroppo (unfortunately): paired with per_fortuna — sad face + gloomy rain cloud
S.purtroppo = head({ x: 32, y: 66, r: 22, expr: 'sad' }) +
  smallCloud(70, 28, 0.9) +
  drops(70, 50, { n: 3, size: 11, spread: 12, filled: true });

// all'improvviso (suddenly): crisp star popping on a spring out of an open box + big '!'
S.improvviso = (() => {
  const o = [];
  // box + lid flipped open to the left
  o.push(rect(22, 64, 40, 26, 3, W));
  o.push(path(['M', [22, 64], 'L', [9, 46], 'L', [15, 41], 'L', [28, 59], 'Z'], W));
  // clean 3-zig spring rising from the box
  o.push(polyline([[42, 64], [35, 57], [49, 51], [37, 45], [44, 40]]));
  // bold star popping out + 3 crisp pop rays + big '!'
  o.push(star(44, 29, 12.5, { filled: false }));
  o.push(line(26, 20, 21, 15), line(62, 20, 67, 15), line(44, 12, 44, 7));
  o.push(excl(82, 44, 34));
  return o.join('');
})();

// per sbaglio (by mistake / oops): surprised child beside a tipped-over spilling cup
S.per_sbaglio = (() => {
  const o = { x: 24, scale: 0.94, child: true, facing: 'right', arms: ['chin', 'down'], expr: 'surprised', hair: 'short', look: 0.24 };
  // tipped-over cup lying on its side at bottom right
  const cup = path(['M', [52, 68], 'L', [76, 73], 'L', [73, 89], 'L', [49, 86], 'Z'], W) +
    ellipse(74.5, 81, 3.6, 8, W);
  // spill puddle + splash drops
  const spill = ellipse(84, 89.5, 9, 3.2, K) +
    drop(85, 70, 8.5, { filled: true }) + drop(90, 80, 7, { filled: true });
  return spill + cup + excl(73, 38, 25) + person(o);
})();

// ─────────────────────────── entries ───────────────────────────

const e = (id, lemma, more = {}) => {
  if (!S[id]) throw new Error(`adverbs: missing drawing for ${id}`);
  return { id, lemma, pos: 'adv', category: CAT, svg: S[id], ...more };
};

export default [
  // Place & direction
  e('qui', 'qui', { synonyms: ['qua'], tags: ['posto', 'dove', 'vicino'] }),
  e('li', 'lì', { synonyms: ['là'], tags: ['posto', 'dove', 'lontano'] }),
  e('avv_su', 'su', { synonyms: ['in su', "all'insù"], tags: ['alto', 'sopra', 'salire'] }),
  e('giu', 'giù', { synonyms: ['in giù', 'in basso'], tags: ['basso', 'sotto', 'scendere'] }),
  e('davanti', 'davanti', { synonyms: ['di fronte'], tags: ['posto', 'primo', 'faccia'] }),
  e('dietro', 'dietro', { tags: ['posto', 'schiena', 'dopo'] }),
  e('avanti', 'avanti', { synonyms: ['in avanti'], tags: ['dritto', 'andare', 'continuare'] }),
  e('indietro', 'indietro', { synonyms: ["all'indietro"], tags: ['tornare', 'dietro'] }),
  e('intorno', 'intorno', { synonyms: ['attorno'], tags: ['giro', 'cerchio', 'posto'] }),
  e('dappertutto', 'dappertutto', { synonyms: ['ovunque'], tags: ['posto', 'tutto'] }),

  // Time & frequency
  e('altro_ieri', "l'altro ieri", { tags: ['tempo', 'giorno', 'ieri', 'passato'] }),
  e('dopodomani', 'dopodomani', { tags: ['tempo', 'giorno', 'domani', 'futuro'] }),
  e('stamattina', 'stamattina', { synonyms: ['stamani'], tags: ['tempo', 'mattina', 'oggi'] }),
  e('stasera', 'stasera', { tags: ['tempo', 'sera', 'oggi'] }),
  e('spesso', 'spesso', { synonyms: ['tante volte'], tags: ['tempo', 'frequenza'] }),
  e('qualche_volta', 'qualche volta', { synonyms: ['a volte', 'ogni tanto'], tags: ['tempo', 'frequenza'] }),
  e('gia', 'già', { tags: ['tempo', 'fatto', 'finito', 'prima'] }),
  e('appena', 'appena', { tags: ['tempo', 'poco fa', 'subito'] }),
  e('fra_poco', 'fra poco', { synonyms: ['tra poco'], tags: ['tempo', 'presto', 'aspettare'] }),
  e('finalmente', 'finalmente', { tags: ['tempo', 'evviva', 'sollievo', 'fine'] }),

  // Degree, quantity & inclusion
  e('tanto', 'tanto', { synonyms: ['tantissimo'], tags: ['molto', 'quantità', 'grande'] }),
  e('abbastanza', 'abbastanza', { tags: ['quantità', 'giusto', 'sufficiente'] }),
  e('quasi', 'quasi', { tags: ['vicino', 'manca poco', 'quantità'] }),
  e('anche', 'anche', { synonyms: ['pure'], tags: ['più', 'aggiungere', 'insieme'] }),
  e('neanche', 'neanche', { synonyms: ['nemmeno', 'neppure'], tags: ['no', 'niente', 'mai'] }),
  e('soltanto', 'soltanto', { synonyms: ['solamente'], tags: ['solo', 'unico', 'uno'] }),
  e('invece', 'invece', { tags: ['cambiare', 'diverso', 'scambio'] }),
  e('cosi', 'così', { tags: ['modo', 'esempio', 'come'] }),

  // Manner, epistemic & attitude
  e('velocemente', 'velocemente', { synonyms: ['in fretta', 'rapidamente'], tags: ['veloce', 'presto', 'correre'] }),
  e('proprio', 'proprio', { tags: ['davvero', 'esatto', 'preciso'] }),
  e('davvero', 'davvero', { synonyms: ['veramente', 'sul serio'], tags: ['vero', 'certo', 'sì'] }),
  e('sicuramente', 'sicuramente', { synonyms: ['certamente', 'di sicuro'], tags: ['certo', 'sì', 'promessa'] }),
  e('per_fortuna', 'per fortuna', { synonyms: ['fortunatamente'], tags: ['bene', 'fortuna', 'sollievo'] }),
  e('purtroppo', 'purtroppo', { tags: ['male', 'peccato', 'triste', 'dispiace'] }),
  e('improvviso', "all'improvviso", { synonyms: ['improvvisamente', 'di colpo'], tags: ['sorpresa', 'subito'] }),
  e('per_sbaglio', 'per sbaglio', { synonyms: ['per caso'], tags: ['errore', 'scusa', 'incidente'] }),
];
