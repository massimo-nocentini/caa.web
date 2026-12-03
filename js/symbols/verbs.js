// Verbs: high-frequency (core) verbs for children in hospital.
// Every drawing is original line art built on the shared kit (./kit.js).
// Grammar metadata (aux, isc, pp, synonyms) feeds js/grammar/it.js.
import {
  GROUND, STROKE, r1, path, circle, ellipse, line, polyline, rect,
  person, personPoints, head, hand, arrow, curvedArrow, motionLines, soundWaves,
  speechBubble, thoughtBubble, heart, star, painMarks, sparkle, questionMark, check,
  chair,
} from './kit.js';

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';

// ─────────────────────────── local helpers ───────────────────────────

/** Outlined tube (same look as kit limbs): black pass + white pass. */
function tube(pts, w) {
  return polyline(pts, `stroke-width="${r1(w + 2 * STROKE)}"`) + polyline(pts, `stroke="#fff" stroke-width="${r1(w)}"`);
}

/** Ball with a seam, centred at (x,y). */
function ball(x, y, r) {
  return circle(x, y, r, W) + path(['M', [x - r * 0.95, y - r * 0.25], 'Q', [x, y + r * 0.45], [x + r * 0.95, y - r * 0.25]]);
}

/** Open cardboard box standing on (x, y) (bottom centre). */
function box(x, y, w, h, { open = false } = {}) {
  const a = w / 2;
  let s = rect(x - a, y - h, w, h, 2, W);
  if (open) {
    s += path(['M', [x - a, y - h], 'L', [x - a - w * 0.22, y - h - h * 0.38]]) +
      path(['M', [x + a, y - h], 'L', [x + a + w * 0.22, y - h - h * 0.38]]);
  } else {
    s += line(x - a, y - h + h * 0.28, x + a, y - h + h * 0.28);
  }
  return s;
}

/** Light bulb centred on the glass at (x, y); size ≈ glass diameter. */
function bulb(x, y, size, { rays = true } = {}) {
  const r = size / 2;
  const s = path(['M', [x - r * 0.5, y + r * 0.82], 'C', [x - r * 0.55, y + r * 0.4], [x - r * 1.02, y + r * 0.2], [x - r, y - r * 0.15],
    'C', [x - r, y - r * 1.22], [x + r, y - r * 1.22], [x + r, y - r * 0.15],
    'C', [x + r * 1.02, y + r * 0.2], [x + r * 0.55, y + r * 0.4], [x + r * 0.5, y + r * 0.82], 'Z'], W) +
    rect(x - r * 0.5, y + r * 0.82, r, r * 0.55, 1.5, W) + line(x - r * 0.5, y + r * 1.1, x + r * 0.5, y + r * 1.1);
  if (!rays) return s;
  const o = [];
  for (const a of [-150, -115, -90, -65, -30]) {
    const t = a * Math.PI / 180, r0 = r * 1.3, r2 = r * 1.75;
    o.push(line(x + Math.cos(t) * r0, y - r * 0.2 + Math.sin(t) * r0, x + Math.cos(t) * r2, y - r * 0.2 + Math.sin(t) * r2));
  }
  return s + o.join('');
}

/** Round wall clock. */
function clock(x, y, r) {
  const o = [circle(x, y, r, W)];
  for (let i = 0; i < 12; i += 3) {
    const t = i * Math.PI / 6;
    o.push(line(x + Math.sin(t) * r * 0.72, y - Math.cos(t) * r * 0.72, x + Math.sin(t) * r * 0.86, y - Math.cos(t) * r * 0.86));
  }
  o.push(polyline([[x, y - r * 0.55], [x, y], [x + r * 0.42, y + r * 0.18]]));
  return o.join('');
}

/** Magnifying glass: lens centred at (x,y), handle towards the bottom-right (or -left). */
function magnifier(x, y, r, { inner = '', side = 1 } = {}) {
  const t = Math.PI / 4, hx = x + side * Math.cos(t) * r, hy = y + Math.sin(t) * r;
  return tube([[hx, hy], [hx + side * r * 0.75, hy + r * 0.75]], 5) + circle(x, y, r, W) + inner;
}

/** Big almond eye with pupil looking `look` (-1..1). */
function eye(x, y, w, { look = 0 } = {}) {
  const a = w / 2, h = w * 0.3;
  return path(['M', [x - a, y], 'Q', [x, y - h * 1.9], [x + a, y], 'Q', [x, y + h * 1.9], [x - a, y], 'Z'], W) +
    circle(x + look * a * 0.3, y, h * 0.85, W) + circle(x + look * a * 0.36, y, h * 0.42, DOT);
}

/** Ear seen from the side (opening on the right), centred at (x, y), height h. */
function ear(x, y, h) {
  const k = h / 2;
  return path(['M', [x - k * 0.3, y + k], 'C', [x - k * 0.8, y + k * 0.6], [x - k * 0.75, y - k], [x, y - k],
    'C', [x + k * 0.7, y - k], [x + k * 0.85, y - k * 0.2], [x + k * 0.45, y + k * 0.25],
    'C', [x + k * 0.2, y + k * 0.5], [x + k * 0.25, y + k], [x - k * 0.3, y + k], 'Z'], W) +
    path(['M', [x - k * 0.2, y + k * 0.25], 'C', [x - k * 0.45, y - k * 0.4], [x + k * 0.35, y - k * 0.6], [x + k * 0.3, y - k * 0.05]]);
}

/** Exclamation mark (size = height). */
function exclamation(x, y, size) {
  const sw = `stroke-width="${r1(Math.max(STROKE, size * 0.14))}"`;
  return line(x, y - size * 0.5, x, y + size * 0.18, sw) + circle(x, y + size * 0.44, Math.max(2.4, size * 0.085), DOT);
}

/** Equals sign. */
function equals(x, y, w) {
  const sw = `stroke-width="${r1(Math.max(STROKE, w * 0.16))}"`;
  return line(x - w / 2, y - w * 0.22, x + w / 2, y - w * 0.22, sw) + line(x - w / 2, y + w * 0.22, x + w / 2, y + w * 0.22, sw);
}

/** Flag on a pole standing on (x, y); checkered = finish flag. */
function flag(x, y, { h = 62, fw = 30, fh = 22, checkered = false } = {}) {
  const top = y - h;
  let s = line(x, y, x, top);
  s += rect(x, top, fw, fh, 1.5, W);
  if (checkered) {
    const cw = fw / 3, ch = fh / 2;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) s += rect(x + i * cw, top + j * ch, cw, ch, 0, DOT);
    s += rect(x, top, fw, fh, 1.5);
  }
  return s;
}

/** Simple door frame with the door (closed, or swung open towards the viewer). */
function door(x, y, { w = 34, h = 62, open = 0 } = {}) {
  const l = x - w / 2, t = y - h;
  let s = rect(l, t, w, h, 1.5, W);
  if (!open) {
    s += circle(l + w * 0.8, y - h * 0.45, 2.2, DOT);
    return s;
  }
  // dark doorway + door leaf as a parallelogram hinged on the left
  s += rect(l + 3.5, t + 3.5, w - 7, h - 3.5, 0, DOT);
  const d = w * 0.55 * open;
  s += path(['M', [l, t], 'L', [l - d, t + 6], 'L', [l - d, y + 2], 'L', [l, y], 'Z'], W);
  s += circle(l - d * 0.78, y - h * 0.45, 2, DOT);
  return s;
}

/** Table lamp standing on (x, y). */
function lamp(x, y, { on = true } = {}) {
  let s = path(['M', [x - 14, y], 'Q', [x - 14, y - 6], [x, y - 6], 'Q', [x + 14, y - 6], [x + 14, y], 'Z'], W);
  s += line(x, y - 6, x, y - 34);
  s += path(['M', [x - 12, y - 56], 'L', [x + 12, y - 56], 'L', [x + 20, y - 34], 'L', [x - 20, y - 34], 'Z'], W);
  if (on) {
    s += line(x - 22, y - 28, x - 30, y - 20) + line(x + 22, y - 28, x + 30, y - 20) + line(x, y - 30, x, y - 22);
    s += line(x - 24, y - 60, x - 31, y - 66) + line(x + 24, y - 60, x + 31, y - 66) + line(x, y - 62, x, y - 70);
  } else {
    s += path(['M', [x - 20, y - 34], 'L', [x + 20, y - 34], 'L', [x + 12, y - 56], 'L', [x - 12, y - 56], 'Z'], K);
  }
  return s;
}

/** Puzzle piece (square with one knob on top and one on the right), centred at (x, y). */
function puzzle(x, y, a) {
  const h = a / 2, k = a * 0.16;
  return path(['M', [x - h, y - h], 'L', [x - k, y - h], 'C', [x - k * 1.6, y - h - k * 2], [x + k * 1.6, y - h - k * 2], [x + k, y - h], 'L', [x + h, y - h],
    'L', [x + h, y - k], 'C', [x + h + k * 2, y - k * 1.6], [x + h + k * 2, y + k * 1.6], [x + h, y + k], 'L', [x + h, y + h], 'L', [x - h, y + h], 'Z'], W);
}

/** Circular "again" arrow centred at (x, y). */
function loopArrow(x, y, r, { size = 8 } = {}) {
  const a0 = -60 * Math.PI / 180, a1 = 240 * Math.PI / 180;
  const p0 = [x + Math.cos(a0) * r, y + Math.sin(a0) * r], p1 = [x + Math.cos(a1) * r, y + Math.sin(a1) * r];
  const tang = a1 + Math.PI / 2;
  const hh = [[p1[0] + Math.cos(tang + Math.PI * 0.82) * size, p1[1] + Math.sin(tang + Math.PI * 0.82) * size],
    p1, [p1[0] + Math.cos(tang - Math.PI * 0.82) * size, p1[1] + Math.sin(tang - Math.PI * 0.82) * size]];
  return path(['M', p0, 'A', `${r1(r)} ${r1(r)} 0 1 1`, p1]) + polyline(hh);
}

/** Dashed line of sight. */
const sight = (x1, y1, x2, y2) => line(x1, y1, x2, y2, 'stroke-dasharray="2 6"');

/** Sitting person on a chair (o needs legs:'sit'). */
function seated(o, extra = {}) {
  const p = personPoints(o);
  return chair({ x: (p.seat.back + p.seat.knee.x) / 2, seat: p.seat.y, depth: Math.abs(p.seat.knee.x - p.seat.back), ...extra }) + person(o);
}

// ─────────────────────────── drawings ───────────────────────────

const S = {};

// essere — a child and an "=" sign: "I am …"
S.essere = person({ x: 34, child: true, scale: 1.15, hair: 'short' }) + equals(76, 54, 26);

// avere — a person hugging a teddy bear close ("it is mine")
S.avere = (() => {
  const o = { x: 50, scale: 0.96, arms: 'hold', hair: 'ponytail', expr: 'very-happy' };
  const p = personPoints(o);
  const cx = 50, by = p.hand.front.y + 3, hy = by - 14.5;
  const teddy = ellipse(cx, by, 10.5, 8.5, W) +
    circle(cx - 7, hy - 6, 3.6, W) + circle(cx + 7, hy - 6, 3.6, W) + circle(cx, hy, 8.2, W) +
    circle(cx - 2.8, hy - 1.2, 1.3, DOT) + circle(cx + 2.8, hy - 1.2, 1.3, DOT) + circle(cx, hy + 2.4, 1.5, DOT);
  return person({ ...o, prop: teddy });
})();

// volere — a child reaching for a ball, with a small heart (desire)
S.volere = (() => {
  const o = { x: 30, child: true, scale: 1.05, facing: 'right', arms: ['reach', 'down'], hair: 'curly', expr: 'happy' };
  const p = personPoints(o);
  return person(o) + ball(p.hand.front.x + 18, p.hand.front.y - 4, 12) + heart(78, 66, 16, { filled: true });
})();

// potere — "I can / I may": child walking toward a clean, wide-open gate with a bold check
S.potere = (() => {
  const top = 46, bot = GROUND;
  const post = x => rect(x - 3, top, 6, bot - top, 2, W);
  // clean open gate leaves with no crowded inner bars, leaving a wide open gap in the middle
  const leaf = (x0, x1) => path(['M', [x0, top + 6], 'L', [x1, top + 12], 'L', [x1, bot - 8], 'L', [x0, bot - 3], 'Z'], W);
  return line(6, GROUND, 94, GROUND) + leaf(51, 61) + leaf(87, 77) + post(48) + post(90) +
    person({ x: 22, child: true, scale: 0.96, legs: 'walk', facing: 'right', hair: 'short', expr: 'very-happy' }) +
    check(69, 25, 28, { bold: true });
})();

// dovere — calm adult pointing cleanly with generous breathing room before a bold "!"
S.dovere = person({ x: 25, scale: 0.9, facing: 'right', arms: ['point', 'down'], expr: 'neutral', hair: 'short' }) +
  exclamation(82, 50, 44);

// andare — walking away, arrow forward
S.andare = person({ x: 36, child: true, scale: 1.1, legs: 'walk', facing: 'right', hair: 'short' }) +
  motionLines(14, 52, { dir: 'left', len: 10 }) + arrow(62, 54, 90, 54, { size: 9 });

// venire — a child beckons, an adult walks towards the child
S.venire = person({ x: 22, child: true, scale: 0.95, facing: 'right', arms: ['wave', 'down'], hair: 'pigtails', expr: 'very-happy' }) +
  person({ x: 74, scale: 0.84, legs: 'walk', facing: 'left', hair: 'short' }) +
  arrow(62, 22, 40, 22, { size: 8 });

// fare — a child placing a block onto a tower with a clear curved placement arrow
S.fare = (() => {
  const o = { x: 24, child: true, scale: 1.0, facing: 'right', arms: ['reach', 'down'], hair: 'short', expr: 'happy' };
  const p = personPoints(o);
  const bx = 79;
  return rect(bx - 11, GROUND - 16, 22, 16, 2, W) + rect(bx - 11, GROUND - 32, 22, 16, 2, W) +
    person({ ...o, prop: rect(p.hand.front.x - 1, p.hand.front.y - 12, 18, 15, 2, W) }) +
    curvedArrow(66, 39, bx, GROUND - 37, { bend: -0.38, size: 7.5 }) + sparkle(86, 25, 6.5);
})();

// stare — standing still on a spot (planted feet, arrows to the ground)
S.stare = ellipse(50, GROUND - 1, 30, 4.5) + person({ child: true, scale: 1.15, hair: 'curly', expr: 'calm' }) +
  arrow(16, 60, 16, 84, { size: 7 }) + arrow(84, 60, 84, 84, { size: 7 });

// dare — one person gives a ball to another
S.dare = (() => {
  const o = { x: 24, scale: 0.84, facing: 'right', arms: 'offer', hair: 'short' };
  const p = personPoints(o);
  return person({ x: 76, child: true, scale: 0.9, facing: 'left', arms: 'offer', hair: 'curly' }) + person(o) +
    ball(p.hand.front.x + 5, p.hand.front.y - 8, 7.5) + arrow(40, 24, 62, 24, { size: 7 });
})();

// prendere — the ball moves from its old (dashed) place into the child's hand
S.prendere = (() => {
  const o = { x: 27, child: true, scale: 1.0, facing: 'right', arms: ['offer', 'down'], hair: 'ponytail' };
  const p = personPoints(o);
  const bx = p.hand.front.x + 6, by = p.hand.front.y - 9;
  return circle(84, by, 9, 'stroke-dasharray="3 5"') + arrow(73, by, bx + 13, by, { size: 6 }) + person(o) + ball(bx, by, 9);
})();

// mettere — put a ball into a box (arrow down)
S.mettere = (() => {
  const o = { x: 26, scale: 0.85, facing: 'right', arms: ['offer', 'down'], hair: 'short' };
  return box(72, GROUND, 32, 24, { open: true }) + person(o) + ball(70, 42, 9) + arrow(70, 55, 70, 76, { size: 8 });
})();

// togliere — take a ball out of a box (arrow up)
S.togliere = box(72, GROUND, 32, 24, { open: true }) + ball(72, 32, 9) + arrow(72, 76, 72, 46, { size: 8 }) +
  person({ x: 28, child: true, scale: 1.0, facing: 'right', arms: ['reach', 'down'], hair: 'curly' });

// dire — profile head with a speech bubble
S.dire = person({ x: 30, scale: 0.85, facing: 'right', hair: 'long', arms: 'down' }) +
  speechBubble(70, 30, 38, 26, { tail: 'left' }) + [60, 70, 80].map(x => circle(x, 30, 2.6, DOT)).join('');

// parlare — two people talking, each with a speech bubble
S.parlare = (() => {
  const dots = (x, y) => [-7, 0, 7].map(d => circle(x + d, y, 2.3, DOT)).join('');
  return person({ x: 24, scale: 0.72, facing: 'right', hair: 'short' }) + person({ x: 76, scale: 0.72, facing: 'left', hair: 'long', extra: 'skirt' }) +
    speechBubble(30, 18, 32, 18, { tail: 'left' }) + dots(30, 18) + speechBubble(70, 18, 32, 18, { tail: 'right' }) + dots(70, 18);
})();

// ascoltare — eyes closed, hand cupped behind the ear; sound arrives cleanly from a speaker facing left
S.ascoltare = (() => {
  const o = { x: 28, child: true, scale: 1.05, facing: 'right', arms: ['ear', 'down'], hair: 'short', expr: 'calm' };
  const h = personPoints(o).head, y = h.y;
  const speaker = path(['M', [78, y - 13], 'L', [86, y - 5.5], 'L', [93, y - 5.5], 'L', [93, y + 5.5], 'L', [86, y + 5.5], 'L', [78, y + 13], 'Z'], W);
  return person(o) + speaker + soundWaves(77, y, { angle: 180, n: 2, size: 17, spread: 64 });
})();

// sentire — a big ear catching sound
S.sentire = ear(36, 52, 56) + soundWaves(92, 50, { angle: 180, size: 30, spread: 70 });

// guardare — a child looking at a star along a clean, unobstructed sight line
S.guardare = (() => {
  const o = { x: 22, child: true, scale: 1.05, facing: 'right', hair: 'ponytail', look: 0.3 };
  const p = personPoints(o);
  return person(o) + sight(p.head.x + 19, p.head.y, 65, p.head.y) + star(81, p.head.y, 12);
})();

// vedere — an eye on the left projecting sight rays outward (distinct from body/occhio)
S.vedere = eye(31, 52, 46, { look: 0.55 }) +
  `<g stroke-dasharray="5 6">${line(57, 44, 89, 28) + line(59, 52, 92, 52) + line(57, 60, 89, 76)}</g>`;

// aspettare — a child sitting comfortably on a chair, chin in hand, watching the clock
S.aspettare = (() => {
  const o = { legs: 'sit', facing: 'right', x: 30, y: GROUND - 5, child: true, scale: 1.0, arms: ['chin', 'down'], expr: 'bored', hair: 'short', look: 0.45 };
  const p = personPoints(o);
  const bx = p.seat.back - 2, fx = p.seat.knee.x - 4.5;
  const seat = chair({ x: (bx + fx) / 2, y: GROUND, seat: p.seat.y + 1, depth: fx - bx, facing: 'right', back: 28 });
  return seat + person(o) + clock(75, 31, 17);
})();

// aiutare — a big helping hand holds up a happy child
S.aiutare = hand({ x: 46, y: 76, size: 74, kind: 'palmup' }) +
  person({ x: 56, y: 74, child: true, scale: 0.82, arms: 'up', hair: 'short', expr: 'very-happy' });

// chiamare — calling out with clear open voice & sound waves to a friend who turns round
S.chiamare = (() => {
  const o = { x: 21, child: true, scale: 0.96, facing: 'right', arms: ['offer', 'down'], hair: 'short', expr: 'very-happy' };
  const h = personPoints(o).head, wy = h.y + 4, wx = h.x + h.r + 2;
  const far = { x: 83, child: true, scale: 0.76, facing: 'left', arms: 'down', hair: 'curly', expr: 'happy', look: -0.2 };
  return person(o) + soundWaves(wx, wy, { angle: 0, n: 2, size: 14, spread: 64 }) +
    arrow(wx + 18, wy, 66, wy, { size: 6.5 }) + person(far);
})();

// sapere — a happy head with a glowing light bulb (kept clear of the top-right tense corner)
S.sapere = head({ x: 37, y: 63, r: 25, expr: 'happy', hair: 'short' }) + bulb(75, 40, 20);

// capire — a head with a check in a thought bubble
S.capire = head({ x: 36, y: 64, r: 25, expr: 'very-happy', hair: 'curly' }) + thoughtBubble(66, 30, 40, 30, { tail: 'left' }) + check(66, 29, 20, { bold: true });

// piacere — thumbs up + heart
S.piacere = hand({ x: 42, y: 52, size: 62, kind: 'thumb' }) + heart(74, 30, 22, { filled: true });

// cercare — magnifying glass with a question mark
S.cercare = person({ x: 28, child: true, scale: 1.05, facing: 'right', hair: 'short', expr: 'neutral' }) +
  magnifier(68, 40, 16, { inner: questionMark(68, 40, 22) });

// trovare — magnifying glass on a star + sparkles
S.trovare = person({ x: 28, child: true, scale: 1.05, facing: 'right', hair: 'short', expr: 'very-happy' }) +
  magnifier(68, 40, 16, { inner: star(68, 40, 9, { filled: true }) }) + sparkle(88, 26, 6) + sparkle(46, 18, 5);

// aprire — door swung open
S.aprire = door(68, GROUND, { open: 1 }) + curvedArrow(40, 22, 12, 46, { bend: 0.3, size: 8 });

// chiudere — door leaf mid-swing shutting into the frame (closing dark slit + bold sweep arrow)
S.chiudere = (() => {
  const l = 50, t = 28, w = 34, h = GROUND - t;
  const frame = rect(l, t, w, h, 1.5, W) + rect(l + 3.5, t + 3.5, w - 7, h - 3.5, 0, DOT);
  // door leaf swung mostly shut across the doorway, leaving a narrow closing dark slit on the right
  const leaf = path(['M', [l, t], 'L', [l + 22, t + 5], 'L', [l + 22, GROUND + 1], 'L', [l, GROUND], 'Z'], W) +
    circle(l + 16.5, t + h * 0.52, 2.2, DOT);
  return frame + leaf + curvedArrow(13, 44, 46, 58, { bend: -0.32, size: 9 });
})();

// accendere — lamp on (rays)
S.accendere = lamp(50, GROUND, { on: true });

// spegnere — lamp off (dark shade)
S.spegnere = lamp(50, GROUND, { on: false });

// finire — arrow arriving at a checkered flag
S.finire = arrow(10, 70, 52, 70, { size: 9 }) + flag(62, GROUND, { checkered: true });

// cominciare — plain flag, arrow leaving it
S.cominciare = flag(18, GROUND) + arrow(36, 70, 88, 70, { size: 9 });

// provare — trying to fit a large puzzle piece into a matching board cutout, with "?"
S.provare = (() => {
  const cy = 63, a = 24, k = 4.2;
  // puzzle board on the right with a matching socket on its left edge
  const board = path([
    'M', [62, cy - 17], 'L', [91, cy - 17], 'L', [91, cy + 17], 'L', [62, cy + 17],
    'L', [62, cy + k], 'C', [62 + k * 2, cy + k * 1.6], [62 + k * 2, cy - k * 1.6], [62, cy - k], 'Z',
  ], W);
  // single clean puzzle piece on the left with knob pointing right toward the socket
  const x = 20, h = a / 2;
  const piece = path([
    'M', [x - h, cy - h], 'L', [x + h, cy - h], 'L', [x + h, cy - k],
    'C', [x + h + k * 2, cy - k * 1.6], [x + h + k * 2, cy + k * 1.6], [x + h, cy + k],
    'L', [x + h, cy + h], 'L', [x - h, cy + h], 'Z',
  ], W);
  return board + piece + arrow(43, cy, 58, cy, { size: 7.5 }) + questionMark(49, 26, 26);
})();

// scegliere — a crisp pointing hand chooses one of two friendly options (filled star vs hollow heart)
S.scegliere = star(30, 29, 13, { filled: true }) + heart(74, 30, 24, { filled: false }) +
  hand({ x: 36.7, y: 72, size: 40, kind: 'point', rot: -90 });

// pensare — hand on the chin + thought bubble
S.pensare = person({ x: 36, child: true, scale: 1.05, arms: 'chin', hair: 'short', expr: 'neutral', look: 0.5 }) +
  thoughtBubble(74, 22, 32, 24, { tail: 'left' });

// ricordare — a head with a spacious thought bubble and a bold curved recall arrow inside
S.ricordare = (() => {
  const cx = 67, cy = 29;
  const recall = curvedArrow(76, 33, 58, 30, { bend: -0.58, size: 7.5, filled: true });
  return head({ x: 33, y: 65, r: 24, expr: 'calm', hair: 'long' }) + thoughtBubble(cx, cy, 48, 36, { tail: 'left' }) + recall;
})();

// fare male — it hurts: child holding the arm with pain marks
S.fare_male = person({ child: true, scale: 1.2, arms: ['cross', 'down'], expr: 'pain', hair: 'short', extra: 'pyjamas' }) +
  painMarks(32, 56, { r: 8, n: 3, len: 9, angle: 180, spread: 100 });

// portare — walking while carrying a box
S.portare = (() => {
  const o = { x: 40, scale: 0.95, facing: 'right', legs: 'walk', arms: 'hold', hair: 'short' };
  const p = personPoints(o);
  return person({ ...o, prop: box(p.hand.front.x + 6, p.hand.front.y + 10, 30, 26) }) + motionLines(14, 50, { dir: 'left', len: 10 });
})();

// chiedere — a speech bubble with a question mark
S.chiedere = person({ x: 30, child: true, scale: 1.05, facing: 'right', hair: 'pigtails', arms: ['offer', 'down'] }) +
  speechBubble(70, 30, 34, 30, { tail: 'left' }) + questionMark(70, 28, 22);

// rispondere — an incoming "?" bubble on the left, a happy child answering clearly on the right
S.rispondere = (() => {
  const dots = (x, y) => [-9, 0, 9].map(d => circle(x + d, y, 2.7, DOT)).join('');
  // reply bubble with tail on the right pointing up-right toward the answering child's mouth
  const reply = path([
    'M', [19, 53], 'L', [45, 53], 'Q', [51, 53], [51, 58],
    'L', [60, 49], 'L', [51, 65], 'L', [51, 69],
    'Q', [51, 76], [45, 76], 'L', [19, 76], 'Q', [12, 76], [12, 69],
    'L', [12, 60], 'Q', [12, 53], [19, 53], 'Z',
  ], W);
  return speechBubble(26, 27, 32, 22, { tail: 'left' }) + questionMark(26, 26.5, 16.5) +
    reply + dots(31.5, 64.5) +
    person({ x: 76, child: true, scale: 1.0, facing: 'left', arms: 'down', hair: 'curly', expr: 'very-happy' });
})();

// tornare — U-turn arrow and walking back
S.tornare = person({ x: 30, child: true, scale: 1.05, legs: 'walk', facing: 'left', hair: 'short' }) +
  path(['M', [52, 30], 'L', [70, 30], 'A', '14 14 0 0 1', [70, 58], 'L', [58, 58]]) + arrow(60, 58, 50, 58, { size: 8 });

// ripetere — loop arrow around a speech bubble
S.ripetere = speechBubble(50, 46, 40, 26, { tail: 'left' }) + loopArrow(50, 48, 36, { size: 9 });

// ─────────────────────────── entries ───────────────────────────

// arrivare — a child arrives on the spot (dotted path ends with an arrow), arms up: "here I am!"
S.arrivare = (() => {
  const o = { x: 70, child: true, scale: 1.0, arms: 'up', legs: 'stand', expr: 'very-happy', hair: 'short' };
  return ellipse(70, GROUND, 20, 4.5, W) + person(o) +
    path(['M', [8, 78], 'L', [44, 78]], 'stroke-dasharray="1 8"') + arrow(30, 78, 48, 78, { size: 9, filled: true }) +
    sparkle(90, 34, 8) + sparkle(46, 30, 7);
})();

// girare — dizzy ("mi gira la testa"): swirling eyes, wobbly mouth, stars circling over the head
S.girare = (() => {
  const x = 50, y = 62, r = 29, oy = 20;
  const swirl = (cx, cy, s) => path(['M', [cx, cy], 'm', [-s * 0.15, 0],
    'a', [s * 0.15, s * 0.15], '0 1 1', [s * 0.3, 0], 'a', [s * 0.3, s * 0.3], '0 1 1', [-s * 0.6, 0], 'a', [s * 0.45, s * 0.45], '0 1 1', [s * 0.9, 0]], 'stroke-width="2.6"');
  return path(['M', [x - 34, oy], 'A', [34, 9], '0 0 1', [x + 34, oy]], 'stroke-dasharray="5 6"') +
    head({ x, y, r, expr: 'none', hair: 'short' }) + swirl(x - 11, y + 1, 17) + swirl(x + 11, y + 1, 17) +
    path(['M', [x - 9, y + 16], 'Q', [x - 4.5, y + 12], [x, y + 16], 'Q', [x + 4.5, y + 20], [x + 9, y + 16]]) +
    path(['M', [x - 34, oy], 'A', [34, 9], '0 0 0', [x + 34, oy]], 'stroke-dasharray="5 6"') +
    star(x - 22, oy + 7, 6, { filled: true }) + star(x + 8, oy + 9, 6, { filled: true }) + star(x + 30, oy + 4, 5.5, { filled: true });
})();

const V = (id, lemma, meta = {}) => ({ id, lemma, pos: 'verb', category: 'verbs', aux: 'avere', ...meta, svg: S[id] });

export default [
  V('essere', 'essere', { aux: 'essere', pp: 'stato', tags: ['sono', 'è'] }),
  V('avere', 'avere', { pp: 'avuto', tags: ['ho', 'possedere'] }),
  V('volere', 'volere', { pp: 'voluto', tags: ['voglio', 'desiderare'] }),
  V('potere', 'potere', { pp: 'potuto', tags: ['posso', 'riuscire'] }),
  V('dovere', 'dovere', { pp: 'dovuto', tags: ['devo', 'bisogna'] }),
  V('andare', 'andare', { aux: 'essere', pp: 'andato' }),
  V('venire', 'venire', { aux: 'essere', pp: 'venuto' }),
  V('fare', 'fare', { pp: 'fatto' }),
  V('stare', 'stare', { aux: 'essere', pp: 'stato', tags: ['restare'] }),
  V('dare', 'dare', { pp: 'dato' }),
  V('prendere', 'prendere', { pp: 'preso' }),
  V('mettere', 'mettere', { pp: 'messo' }),
  V('dire', 'dire', { pp: 'detto' }),
  V('parlare', 'parlare'),
  V('ascoltare', 'ascoltare'),
  V('guardare', 'guardare'),
  V('vedere', 'vedere', { pp: 'visto' }),
  V('sentire', 'sentire', { tags: ['udire', 'orecchio'] }),
  V('aspettare', 'aspettare', { tags: ['attendere', 'attesa'] }),
  V('aiutare', 'aiutare', { tags: ['aiuto'] }),
  V('chiamare', 'chiamare', { tags: ['campanello'] }),
  V('sapere', 'sapere', { pp: 'saputo' }),
  V('capire', 'capire', { isc: true, tags: ['comprendere'] }),
  V('piacere', 'piacere', { aux: 'essere', pp: 'piaciuto', tags: ['mi piace'] }),
  V('cercare', 'cercare'),
  V('trovare', 'trovare'),
  V('aprire', 'aprire', { pp: 'aperto' }),
  V('chiudere', 'chiudere', { pp: 'chiuso' }),
  V('accendere', 'accendere', { pp: 'acceso', tags: ['luce'] }),
  V('spegnere', 'spegnere', { pp: 'spento', tags: ['luce'] }),
  V('finire', 'finire', { isc: true, tags: ['basta', 'fine'] }),
  V('cominciare', 'cominciare', { synonyms: ['iniziare'], tags: ['inizio'] }),
  V('provare', 'provare', { tags: ['tentare'] }),
  V('scegliere', 'scegliere', { pp: 'scelto' }),
  V('pensare', 'pensare'),
  V('ricordare', 'ricordare', { tags: ['ricordarsi', 'memoria'] }),
  V('fare_male', 'fare male', { pp: 'fatto', tags: ['dolore', 'male'] }),
  V('portare', 'portare'),
  V('togliere', 'togliere', { pp: 'tolto', tags: ['levare'] }),
  V('chiedere', 'chiedere', { pp: 'chiesto', tags: ['domandare', 'domanda'] }),
  V('rispondere', 'rispondere', { pp: 'risposto' }),
  V('tornare', 'tornare', { aux: 'essere', synonyms: ['ritornare'] }),
  V('ripetere', 'ripetere', { tags: ['ancora'] }),
  V('arrivare', 'arrivare', { aux: 'essere', tags: ['venire', 'eccomi'] }),
  // the drawing is the intransitive "mi gira la testa" (dizzy): passato prossimo with essere
  V('girare', 'girare', { aux: 'essere', tags: ['girare la testa', 'gira la testa', 'capogiro', 'vertigini'] }),
];
