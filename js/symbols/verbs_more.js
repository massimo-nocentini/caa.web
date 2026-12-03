// Additional high-frequency verbs for children in hospital.
// Every drawing is original line art built on the shared kit (./kit.js),
// viewBox 0 0 100 100, black & white, inherited stroke 3.5.
// Grammar metadata (aux, isc, pp, reflexive, synonyms) feeds js/grammar/it.js.
import {
  GROUND, STROKE, r1, path, circle, ellipse, line, polyline, rect,
  person, personPoints, head, hand, arrow, curvedArrow, motionLines,
  speechBubble, thoughtBubble, heart, star, drop, painMarks, sparkle,
  questionMark, cross,
} from './kit.js';

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';

// ─────────────────────────── local helpers ───────────────────────────

/** Rotate markup around (x, y) — rotation is the only transform the style allows. */
const rotate = (svg, a, x, y) => `<g transform="rotate(${r1(a)} ${r1(x)} ${r1(y)})">${svg}</g>`;

/** Closed polygon path from points. */
const poly = (pts, attrs = W) => path(['M', ...pts.flatMap((p, i) => (i ? ['L', p] : [p])), 'Z'], attrs);

/** Outlined "tube" matching kit limbs: black pass + white pass. */
function tube(pts, w) {
  return polyline(pts, `stroke-width="${r1(w + 2 * STROKE)}"`) + polyline(pts, `stroke="#fff" stroke-width="${r1(w)}"`);
}

/** Open book seen from the front, centred at (x, y). */
function openBook(x, y, w = 44, h = 20) {
  const a = w / 2;
  const pages = path([
    'M', [x, y - h / 2 + 3], 'Q', [x - a * 0.5, y - h / 2 - 2], [x - a, y - h / 2 + 1],
    'L', [x - a, y + h / 2], 'Q', [x - a * 0.5, y + h / 2 - 3], [x, y + h / 2 + 2],
    'Q', [x + a * 0.5, y + h / 2 - 3], [x + a, y + h / 2],
    'L', [x + a, y - h / 2 + 1], 'Q', [x + a * 0.5, y - h / 2 - 2], [x, y - h / 2 + 3], 'Z',
  ], W);
  return pages + line(x, y - h / 2 + 3, x, y + h / 2 + 2);
}

/** Small lit lightbulb centred at (x, y), size = glass diameter. */
function miniBulb(x, y, size = 15) {
  const r = size / 2;
  let s = path([
    'M', [x - r * 0.44, y + r * 0.78],
    'C', [x - r * 0.5, y + r * 0.35], [x - r, y + r * 0.15], [x - r, y - r * 0.18],
    'C', [x - r, y - r * 1.18], [x + r, y - r * 1.18], [x + r, y - r * 0.18],
    'C', [x + r, y + r * 0.15], [x + r * 0.5, y + r * 0.35], [x + r * 0.44, y + r * 0.78], 'Z',
  ], W) + line(x - r * 0.42, y + r * 1.08, x + r * 0.42, y + r * 1.08);
  for (const a of [-145, -90, -35]) {
    const t = a * Math.PI / 180;
    s += line(x + Math.cos(t) * r * 1.32, y - r * 0.15 + Math.sin(t) * r * 1.32,
      x + Math.cos(t) * r * 1.72, y - r * 0.15 + Math.sin(t) * r * 1.72);
  }
  return s;
}

/** Exclamation mark drawn with strokes (size = height). */
function exclamation(x, y, size = 20) {
  const sw = `stroke-width="${r1(Math.max(STROKE, size * 0.15))}"`;
  return line(x, y - size * 0.48, x, y + size * 0.14, sw) + circle(x, y + size * 0.42, Math.max(2, size * 0.09), DOT);
}

/** Stroke digit 1, 2, or 3 centred at (x, y) with height h. */
function digit(n, x, y, h = 16) {
  const a = h / 2, w = h * 0.36;
  if (n === 1) return polyline([[x - w * 0.65, y - a * 0.55], [x, y - a], [x, y + a]]) + line(x - w * 0.7, y + a, x + w * 0.7, y + a);
  if (n === 2) return path(['M', [x - w, y - a * 0.55], 'C', [x - w, y - a * 1.1], [x + w, y - a * 1.1], [x + w, y - a * 0.45],
    'C', [x + w, y + a * 0.1], [x - w, y + a * 0.45], [x - w, y + a], 'L', [x + w, y + a]]);
  return path(['M', [x - w * 0.85, y - a * 0.7], 'C', [x - w * 0.4, y - a * 1.1], [x + w, y - a * 1.05], [x + w, y - a * 0.42],
    'C', [x + w, y - a * 0.05], [x + w * 0.3, y], [x - w * 0.2, y],
    'C', [x + w * 0.4, y], [x + w, y + a * 0.1], [x + w, y + a * 0.52],
    'C', [x + w, y + a * 1.08], [x - w * 0.5, y + a * 1.1], [x - w * 0.9, y + a * 0.7]]);
}

/** Wrapped gift box centred at (x, y) with width w and height h. */
function giftBox(x, y, w = 22, h = 20) {
  const l = x - w / 2, t = y - h / 2;
  const bow = path(['M', [x, t], 'C', [x - w * 0.38, t - h * 0.48], [x - w * 0.42, t - h * 0.05], [x, t],
    'C', [x + w * 0.42, t - h * 0.05], [x + w * 0.38, t - h * 0.48], [x, t]], W);
  return bow + rect(l, t, w, h, 2, W) + line(x, t, x, t + h) + line(l, y, l + w, y);
}

/** Simple Euro coin centred at (x, y), radius r (drawn with strokes, no <text>). */
function euroCoin(x, y, r = 11) {
  const e = path(['M', [x + r * 0.42, y - r * 0.44], 'C', [x - r * 0.48, y - r * 0.58], [x - r * 0.48, y + r * 0.58], [x + r * 0.42, y + r * 0.44]]) +
    line(x - r * 0.48, y - r * 0.14, x + r * 0.18, y - r * 0.14) +
    line(x - r * 0.48, y + r * 0.14, x + r * 0.18, y + r * 0.14);
  return circle(x, y, r, W) + `<g stroke-width="${r1(Math.max(2.2, r * 0.2))}">${e}</g>`;
}

/** Soap bubble / foam circle centred at (x, y). */
const foam = (x, y, r = 6) => circle(x, y, r, W);

// ─────────────────────────── drawings ───────────────────────────

const S = {};

// preferire — happy child reaching eagerly for the starred choice with a big heart, ignoring the plain box below
S.preferire = (() => {
  const o = { x: 24, child: true, scale: 0.94, facing: 'right', arms: ['reach', 'down'], hair: 'ponytail', expr: 'very-happy' };
  const preferred = star(61, 34, 11) + heart(84, 32, 15, { filled: true });
  const other = rect(60, 68, 17, 17, 2.5, W);
  return person(o) + preferred + other;
})();

// amare — happy child reaching lovingly to a huge bold heart, little hearts floating above
S.amare = (() => {
  const o = { x: 28, child: true, scale: 1.0, facing: 'right', arms: ['offer', 'down'], expr: 'very-happy', hair: 'short' };
  return person(o) + heart(72, 56, 36, { filled: true }) + heart(58, 25, 13) + heart(80, 26, 11, { filled: true });
})();

// odiare — angry child pushing away from a cleanly separated crossed-out heart
S.odiare = (() => {
  const o = { x: 23, child: true, scale: 0.94, facing: 'right', arms: ['stop', 'down'], expr: 'angry', hair: 'curly' };
  const hx = 76, hy = 52;
  const h = heart(hx, hy, 28) + `<g stroke="#fff" stroke-width="7.5">${cross(hx, hy, 28)}</g>` + cross(hx, hy, 28, { bold: true });
  return person(o) + h;
})();

// volere bene — parent and child holding a big shared heart cleanly between them
S.volere_bene = (() => {
  const a = { x: 21, scale: 0.82, facing: 'right', arms: ['offer', 'down'], hair: 'long', expr: 'very-happy' };
  const c = { x: 79, child: true, scale: 0.90, facing: 'left', arms: ['offer', 'down'], hair: 'short', expr: 'very-happy' };
  return person(a) + person(c) + heart(50, 51, 22, { filled: true }) + heart(50, 24, 12);
})();

// sognare — child's head resting calmly on a pillow with a dream cloud (moon + stars)
S.sognare = (() => {
  const pillow = path(['M', [8, 88], 'Q', [8, 72], [20, 72], 'L', [42, 72], 'Q', [54, 72], [54, 88], 'Q', [54, 92], [44, 92], 'L', [18, 92], 'Q', [8, 92], [8, 88], 'Z'], W);
  const sleeper = head({ x: 30, y: 66, r: 17, expr: 'calm', hair: 'short' });
  const cloud = thoughtBubble(63, 35, 50, 34, { tail: 'left' });
  const moon = path(['M', [57, 25], 'A', '10 10 0 1 0', [61, 44], 'A', '7.5 7.5 0 1 1', [57, 25], 'Z'], K);
  return pillow + sleeper + cloud + moon + star(73, 33, 7, { filled: true }) + sparkle(50, 31, 4);
})();

// nuotare — child swimming horizontally through wavy water
S.nuotare = (() => {
  const water1 = path(['M', [6, 66], 'Q', [17, 58], [28, 66], 'T', [50, 66], 'T', [72, 66], 'T', [94, 66]]);
  const water2 = path(['M', [8, 82], 'Q', [19, 74], [30, 82], 'T', [52, 82], 'T', [74, 82], 'T', [92, 82]]);
  const backArm = tube([[46, 56], [38, 38], [50, 32]], 4.2);
  const body = path(['M', [22, 62], 'Q', [42, 50], [64, 58], 'L', [62, 66], 'L', [22, 66], 'Z'], W);
  const frontArm = tube([[58, 56], [76, 56], [90, 60]], 4.2);
  const kick = tube([[24, 62], [12, 54]], 4.4) + motionLines(14, 42, { dir: 'left', n: 2, len: 8, gap: 6 });
  const hd = head({ x: 68, y: 42, r: 14, expr: 'very-happy', hair: 'short', look: 0.22 });
  return kick + backArm + body + frontArm + hd + water1 + water2;
})();

// guidare — smiling child (head + shoulders) behind a big steering wheel, hands at 9 & 3 o'clock
S.guidare = (() => {
  const cx = 50, cy = 68, R = 22;
  const shoulders = path(['M', [28, 70], 'Q', [30, 48], [50, 48], 'Q', [70, 48], [72, 70], 'Z'], W);
  const hd = head({ x: 50, y: 30, r: 16, expr: 'very-happy', hair: 'short' });
  const wheel = circle(cx, cy, R, W) + circle(cx, cy, R - 5.5, W) +
    line(cx - R + 5.5, cy, cx - 5, cy) + line(cx + 5, cy, cx + R - 5.5, cy) + line(cx, cy + 5, cx, cy + R - 5.5) +
    circle(cx, cy, 5.5, W);
  const hands = ellipse(cx - R + 1, cy - 2, 5.5, 7, W) + ellipse(cx + R - 1, cy - 2, 5.5, 7, W);
  const turnL = curvedArrow(14, 52, 20, 38, { bend: -0.3, size: 6 });
  const turnR = curvedArrow(80, 38, 86, 52, { bend: -0.3, size: 6 });
  return shoulders + hd + wheel + hands + turnL + turnR;
})();

// cucinare — child with chef hat stirring a steaming pot with a wooden spoon
S.cucinare = (() => {
  const o = { x: 26, child: true, scale: 0.90, facing: 'right', arms: ['offer', 'down'], hair: 'ponytail', expr: 'very-happy' };
  const p = personPoints(o);
  const hx = p.head.x, hy = p.head.y - p.head.r;
  const hat = path([
    'M', [hx - 9, hy + 2], 'L', [hx - 9, hy - 4],
    'C', [hx - 14, hy - 6], [hx - 13, hy - 14], [hx - 5, hy - 13],
    'C', [hx - 3, hy - 18], [hx + 5, hy - 18], [hx + 6, hy - 13],
    'C', [hx + 13, hy - 14], [hx + 14, hy - 6], [hx + 9, hy - 4],
    'L', [hx + 9, hy + 2], 'Z',
  ], W);
  const pot = rect(58, 62, 30, 26, 4, W) + line(53, 67, 58, 67) + line(88, 67, 93, 67) + line(56, 62, 90, 62) +
    line(56, GROUND, 92, GROUND);
  const spoon = line(p.hand.front.x - 1, p.hand.front.y - 2, 72, 62, 'stroke-width="4"');
  const steam = [66, 73, 81].map(sx => path(['M', [sx, 53], 'Q', [sx - 3, 45], [sx, 39], 'Q', [sx + 3, 33], [sx, 27]])).join('');
  return steam + pot + person({ ...o, prop: spoon }) + hat;
})();

// comprare — happy child handing over a euro coin and getting a shopping bag
S.comprare = (() => {
  const o = { x: 22, child: true, scale: 0.92, facing: 'right', arms: ['offer', 'down'], hair: 'short', expr: 'happy' };
  const p = personPoints(o);
  const coin = euroCoin(p.hand.front.x + 5, p.hand.front.y - 12, 9.5);
  const bag = path(['M', [71, 56], 'C', [71, 44], [85, 44], [85, 56]]) +
    rect(65, 56, 26, 32, 3, W) + line(65, 64, 91, 64);
  const giveCoin = curvedArrow(49, 31, 76, 33, { bend: 0.35, size: 6 });
  return person(o) + coin + bag + giveCoin;
})();

// pagare — palm-up hand giving a banknote and euro coin, bold outward arrow (clear of top-right tense arrow)
S.pagare = (() => {
  const h = hand({ x: 34, y: 74, size: 54, kind: 'palmup' });
  const bill = rotate(rect(24, 34, 34, 20, 2.5, W) + circle(41, 44, 5, W), -8, 41, 44);
  const coin = euroCoin(62, 54, 10);
  const arr = arrow(68, 36, 92, 36, { size: 8, filled: true });
  return bill + coin + h + arr;
})();

// regalare — child offering a wrapped gift box to another happy child, curved arrow above
S.regalare = (() => {
  const c1 = { x: 20, child: true, scale: 0.84, facing: 'right', arms: ['offer', 'down'], hair: 'curly', expr: 'very-happy' };
  const c2 = { x: 80, child: true, scale: 0.84, facing: 'left', arms: ['reach', 'down'], hair: 'pigtails', expr: 'surprised' };
  return person(c1) + person(c2) + giftBox(50, 62, 20, 18) +
    curvedArrow(34, 24, 66, 24, { bend: 0.35, size: 7 });
})();

// mostrare — child holding up a framed star picture for another child to look at (clear sight line)
S.mostrare = (() => {
  const c1 = { x: 20, child: true, scale: 0.84, facing: 'right', arms: ['offer', 'down'], hair: 'short', expr: 'happy' };
  const c2 = { x: 82, child: true, scale: 0.84, facing: 'left', arms: 'down', hair: 'long', expr: 'very-happy', look: 0.25 };
  const p2 = personPoints(c2);
  const card = rect(34, 42, 20, 24, 2.5, W) + star(44, 54, 6.5, { filled: true });
  const sight = line(p2.head.x - 13, p2.head.y + 1, 57, 52, 'stroke-dasharray="2.5 4.5"');
  return person(c1) + person(c2) + card + sight;
})();

// perdere — sad shrugging child next to a missing (dashed) ball with a question mark
S.perdere = (() => {
  const o = { x: 28, child: true, scale: 0.96, facing: 'right', arms: 'shrug', hair: 'short', expr: 'sad' };
  const ghost = circle(77, 76, 13, 'stroke-dasharray="4 5"');
  const trail = path(['M', [54, 66], 'Q', [64, 56], [72, 62]], 'stroke-dasharray="2 5"');
  return person(o) + ghost + trail + questionMark(77, 34, 26);
})();

// vincere — joyful child raising arms beside a big trophy cup with star & sparkles
S.vincere = (() => {
  const o = { x: 26, child: true, scale: 0.94, arms: 'up', hair: 'curly', expr: 'laughing' };
  const tx = 74;
  const handles = path(['M', [tx - 12, 42], 'C', [tx - 20, 42], [tx - 20, 58], [tx - 10, 58]]) +
    path(['M', [tx + 12, 42], 'C', [tx + 20, 42], [tx + 20, 58], [tx + 10, 58]]);
  const cup = path(['M', [tx - 12, 36], 'L', [tx + 12, 36], 'L', [tx + 10, 62], 'Q', [tx, 70], [tx - 10, 62], 'Z'], W) +
    line(tx, 68, tx, 82) + rect(tx - 11, 82, 22, 8, 2, W) + star(tx, 50, 6.5, { filled: true });
  return person(o) + handles + cup + sparkle(54, 24, 6) + sparkle(88, 26, 6);
})();

// costruire — child building a stepped wall of interlocking studded bricks with downward arrow
S.costruire = (() => {
  const o = { x: 24, child: true, scale: 0.94, facing: 'right', arms: ['reach', 'down'], hair: 'short', expr: 'happy' };
  const brick = (x, y, w, h) => rect(x + w * 0.16, y - 3.5, w * 0.24, 4, 1, W) +
    rect(x + w * 0.6, y - 3.5, w * 0.24, 4, 1, W) + rect(x, y, w, h, 2, W);
  const wall = brick(48, 78, 22, 14) + brick(70, 78, 22, 14) +
    brick(56, 64, 28, 14) + brick(58, 28, 24, 12);
  return wall + arrow(70, 44, 70, 58, { size: 6 }) + person(o);
})();

// incollare — tipped glue bottle squeezing a crisp drop onto a star on a sheet of paper
S.incollare = (() => {
  const sheet = path(['M', [10, 68], 'L', [76, 62], 'L', [90, 90], 'L', [22, 92], 'Z'], W);
  const st = star(38, 78, 9);
  const bottle = rotate(
    rect(55, 14, 20, 28, 4, W) + line(55, 24, 75, 24) + line(55, 35, 75, 35) +
    path(['M', [59, 42], 'L', [71, 42], 'L', [67, 54], 'L', [63, 54], 'Z'], K),
    36, 65, 42,
  );
  return sheet + st + drop(48, 66, 10) + bottle;
})();

// contare — happy child pointing at bold rising numerals 1, 2, 3
S.contare = (() => {
  const o = { x: 24, child: true, scale: 0.96, facing: 'right', arms: ['point', 'down'], hair: 'pigtails', expr: 'happy' };
  const b1 = circle(56, 72, 11, W) + digit(1, 56, 72, 12);
  const b2 = circle(70, 50, 11, W) + digit(2, 70, 50, 12);
  const b3 = circle(84, 28, 11, W) + digit(3, 84, 28, 12);
  return person(o) + b1 + b2 + b3;
})();

// imparare — open book at bottom-right with a bold curved arrow sweeping knowledge up into the child's head
S.imparare = (() => {
  const hd = head({ x: 32, y: 40, r: 22, expr: 'very-happy', hair: 'short', look: 0.2 });
  const bk = openBook(66, 78, 46, 20) + line(48, 76, 60, 77) + line(72, 77, 84, 76);
  const arr = curvedArrow(74, 62, 58, 34, { bend: -0.35, size: 8, filled: true });
  return bk + hd + arr + sparkle(76, 24, 6) + sparkle(20, 74, 5);
})();

// insegnare — adult pointing to a blackboard (1+1) with an attentive child watching
S.insegnare = (() => {
  const board = rect(38, 16, 44, 27, 3, W) +
    `<g stroke-width="2.6">${digit(1, 49, 29.5, 11.5) + line(56.5, 29.5, 63.5, 29.5) + line(60, 26, 60, 33) + digit(1, 71, 29.5, 11.5)}</g>`;
  const teacher = { x: 20, scale: 0.82, facing: 'right', arms: ['reach', 'down'], hair: 'short', extra: 'glasses', expr: 'happy' };
  const pT = personPoints(teacher);
  const pointer = line(pT.hand.front.x + 1, pT.hand.front.y, 44, 34);
  const pupil = { x: 80, child: true, scale: 0.80, facing: 'left', arms: 'down', hair: 'ponytail', expr: 'very-happy' };
  return board + pointer + person(teacher) + person(pupil);
})();

// studiare — child seated at a desk with open book and study lamp
S.studiare = (() => {
  const o = { x: 27, child: true, scale: 0.90, legs: 'sit', facing: 'right', arms: ['offer', 'down'], hair: 'curly', expr: 'calm' };
  const p = personPoints(o);
  const bx = p.seat.back - 2, sy = p.seat.y;
  const ch = line(bx, sy - 26, bx, GROUND) + line(bx, sy, p.seat.knee.x, sy);
  const deskY = 67;
  const desk = rect(46, deskY, 45, 5, 1.5, W) + line(52, deskY + 5, 52, GROUND) + line(86, deskY + 5, 86, GROUND);
  const bk = openBook(66, deskY - 6, 30, 14);
  const lamp = polyline([[86, deskY], [88, 34], [74, 30]]) +
    path(['M', [68, 33], 'L', [75, 25], 'L', [80, 36], 'Z'], K) +
    line(66, 40, 63, 46) + line(72, 41, 71, 47);
  return ch + desk + lamp + bk + person(o);
})();

// spiegare — adult talking to a child with a bright lightbulb inside a roomy speech bubble
S.spiegare = (() => {
  const a = { x: 21, scale: 0.80, facing: 'right', arms: ['offer', 'down'], hair: 'long', expr: 'happy' };
  const c = { x: 79, child: true, scale: 0.84, facing: 'left', arms: 'down', hair: 'short', expr: 'very-happy' };
  const bub = speechBubble(51, 25, 42, 30, { tail: 'left' }) + miniBulb(51, 26, 14);
  return person(a) + person(c) + bub;
})();

// annusare — calm child face (short hair, clean space) sniffing a flower with wavy scent lines
S.annusare = (() => {
  const x = 29, y = 48, r = 22;
  const nose = path(['M', [x + 11, y - 1], 'Q', [x + 16, y + 6], [x + 10, y + 8]]);
  const hd = head({ x, y, r, expr: 'calm', hair: 'short', look: 0.25 }) + nose;
  const fx = 78, fy = 60;
  const petals = [0, 72, 144, 216, 288].map(d => {
    const t = (d - 90) * Math.PI / 180;
    return circle(fx + Math.cos(t) * 9, fy + Math.sin(t) * 9, 5.2, W);
  }).join('');
  const flower = line(fx, fy + 8, fx, GROUND) + path(['M', [fx, 82], 'Q', [fx - 10, 76], [fx - 12, 82], 'Q', [fx - 6, 86], [fx, 82]], W) +
    petals + circle(fx, fy, 4.8, K);
  const scent = path(['M', [69, 44], 'Q', [64, 36], [58, 40], 'Q', [52, 44], [48, 37]]) +
    path(['M', [78, 40], 'Q', [72, 29], [64, 33], 'Q', [57, 37], [53, 29]]);
  return flower + hd + scent;
})();

// assaggiare — happy curious child sticking out tongue to taste a small scoop on a spoon
S.assaggiare = (() => {
  const x = 33, y = 44, r = 24, my = y + 0.42 * r;
  const hd = head({ x, y, r, expr: 'none', hair: 'curly', look: 0.22 }) +
    [x - 0.22 * r, x + 0.44 * r].map(e => circle(e, y - 0.04 * r, 2.7, DOT)).join('') +
    path(['M', [x - 0.14 * r, my - 1], 'Q', [x + 0.16 * r, my + 5], [x + 0.44 * r, my - 1]]) +
    path(['M', [x + 0.12 * r, my + 2], 'Q', [x + 0.36 * r, my + 13], [x + 0.62 * r, my + 6], 'Q', [x + 0.44 * r, my], [x + 0.12 * r, my + 2]], W);
  const spX = 63, spY = my + 11;
  const spoon = line(spX + 9, spY + 4, 90, spY + 18) + rotate(ellipse(spX, spY, 10, 5.5, W), 24, spX, spY) +
    circle(spX - 2, spY - 3.5, 3, W);
  return hd + spoon + sparkle(76, 28, 6);
})();

// masticare — happy face chewing cleanly with bold upper & lower teeth and curved jaw motion lines
S.masticare = (() => {
  const x = 50, y = 48, r = 30;
  const ey = y - 0.14 * r, dx = 0.34 * r;
  const happyEyes = [x - dx, x + dx].map(e => path(['M', [e - 4.5, ey + 2], 'Q', [e, ey - 4], [e + 4.5, ey + 2]])).join('');
  const hd = head({ x, y, r, expr: 'none', hair: 'short' }) + happyEyes;
  const my = y + 0.36 * r;
  // clean open mouth (dark interior) with crisp white upper & lower teeth biting
  const mouth = rect(x - 14, my - 8, 28, 16, 7, K) +
    rect(x - 10, my - 8, 6.5, 5.5, 1.5, W) + rect(x - 3.2, my - 8, 6.5, 5.5, 1.5, W) + rect(x + 3.5, my - 8, 6.5, 5.5, 1.5, W) +
    rect(x - 10, my + 2.5, 6.5, 5.5, 1.5, W) + rect(x - 3.2, my + 2.5, 6.5, 5.5, 1.5, W) + rect(x + 3.5, my + 2.5, 6.5, 5.5, 1.5, W);
  const chewL = path(['M', [13, 52], 'Q', [8, 62], [15, 72]]) + polyline([[10, 69], [15, 72], [17, 66]]);
  const chewR = path(['M', [87, 52], 'Q', [92, 62], [85, 72]]) + polyline([[83, 66], [85, 72], [90, 69]]);
  return hd + mouth + chewL + chewR;
})();

// inghiottire — smooth child-like side profile with a pill going down the throat + bold downward arrow
S.inghiottire = (() => {
  const prof = path([
    'M', [22, 92], 'L', [22, 68], 'C', [14, 56], [16, 20], [39, 18],
    'C', [56, 18], [60, 30], [60, 40], 'Q', [66, 46], [60, 50],
    'L', [60, 58], 'Q', [59, 67], [48, 69], 'L', [48, 92],
  ], W);
  const hairCap = path(['M', [17, 45], 'C', [16, 20], [45, 14], [56, 25], 'Q', [40, 24], [30, 34], 'Q', [24, 41], [17, 45], 'Z'], K);
  const eyeDot = circle(48, 38, 2.5, DOT);
  const throat = path(['M', [58, 56], 'Q', [38, 58], [35, 72], 'L', [35, 91]]);
  const pill = ellipse(35, 76, 5.2, 6.8, W) + ellipse(35, 78, 3, 2.6, DOT);
  const arr = arrow(78, 34, 78, 84, { size: 9, filled: true });
  return prof + hairCap + eyeDot + throat + pill + arr;
})();

// sputare — disgusted child face spitting drops outward in a clear arc
S.sputare = (() => {
  const x = 29, y = 46, r = 23, my = y + 0.42 * r;
  const ey = y - 0.04 * r, dx = 0.34 * r;
  const brows = path(['M', [x - dx - 4, ey - 8], 'L', [x - dx + 4, ey - 5]]) +
    path(['M', [x + dx + 4, ey - 8], 'L', [x + dx - 4, ey - 5]]);
  const eyes = circle(x - dx + 3, ey, 2.5, DOT) + circle(x + dx + 3, ey, 2.5, DOT);
  const mouth = circle(x + 9, my, 3.6, K);
  const spit = drop(62, 54, 11, { rot: -70, filled: true }) +
    drop(76, 63, 12, { rot: -45, filled: true }) +
    drop(84, 79, 12, { rot: -20, filled: true }) +
    path(['M', [47, 54], 'Q', [54, 52], [56, 53]], 'stroke-dasharray="2 5"');
  return head({ x, y, r, expr: 'none', hair: 'short' }) + brows + eyes + mouth + spit;
})();

// sanguinare — horizontal forearm with a small cut and blood drops dripping down
S.sanguinare = (() => {
  const arm = path([
    'M', [8, 30], 'L', [62, 30], 'L', [76, 26], 'Q', [82, 26], [80, 32], 'L', [72, 35],
    'L', [88, 36], 'Q', [92, 39], [88, 43], 'L', [86, 48], 'Q', [82, 52], [74, 51], 'L', [8, 51],
  ], W);
  const cut = polyline([[38, 42], [44, 38], [50, 44], [56, 40]]);
  const drips = drop(46, 62, 13, { filled: true }) + drop(38, 80, 12, { filled: true }) + drop(56, 78, 11, { filled: true });
  return arm + cut + drips;
})();

// bruciare — bold flickering flame with a hand pulling back and pain marks
S.bruciare = (() => {
  const flame = path([
    'M', [68, 88], 'C', [48, 88], [46, 66], [56, 52],
    'C', [56, 60], [60, 60], [62, 50],
    'C', [62, 36], [70, 24], [74, 18],
    'C', [74, 32], [84, 42], [86, 56],
    'C', [90, 72], [84, 88], [68, 88], 'Z',
  ], W) + path([
    'M', [68, 86], 'C', [60, 86], [59, 74], [65, 65],
    'C', [68, 60], [72, 66], [74, 72],
    'C', [77, 80], [74, 86], [68, 86], 'Z',
  ], K);
  const h = hand({ x: 26, y: 58, size: 42, kind: 'open', rot: -18 });
  const pm = painMarks(48, 44, { r: 6, n: 3, len: 8, angle: -135, spread: 90 });
  return flame + h + pm;
})();

// pungere — finger pricked by a sharp thorn on a leafy plant stem with pain marks
S.pungere = (() => {
  const h = hand({ x: 30, y: 56, size: 52, kind: 'point' });
  const tipX = 53, tipY = 47;
  const stem = path(['M', [80, 90], 'Q', [72, 60], [78, 24]]) +
    poly([[75, 48], [tipX + 2, tipY], [74, 56]], K) +
    poly([[76, 68], [65, 64], [75, 74]], K) +
    path(['M', [77, 40], 'Q', [89, 32], [92, 42], 'Q', [85, 48], [77, 40]], W);
  const pm = painMarks(tipX, tipY, { r: 6, n: 3, len: 9, angle: -90, spread: 120 });
  return stem + h + pm;
})();

// grattare — worried child reaching across with one hand to scratch the other arm, back-and-forth arrow
S.grattare = (() => {
  const o = { x: 30, child: true, scale: 1.0, facing: 'right', arms: ['offer', 'cross'], expr: 'worried', hair: 'short' };
  const p = personPoints(o);
  const fx = p.hand.front.x, fy = p.hand.front.y;
  const motion = curvedArrow(fx - 4, fy - 16, fx + 20, fy - 16, { head: 'both', bend: 0.25, size: 6 });
  const itch = path(['M', [fx - 4, fy + 8], 'Q', [fx - 1, fy + 12], [fx - 4, fy + 16]]) +
    path(['M', [fx + 4, fy + 8], 'Q', [fx + 7, fy + 12], [fx + 4, fy + 16]]);
  const ticks = line(fx - 4, fy - 7, fx - 1, fy - 3) + line(fx + 2, fy - 7, fx + 5, fy - 3);
  return person(o) + motion + ticks + itch;
})();

// gonfiare — puffed child head blowing up a classic shiny balloon with clean outward expansion arrows
S.gonfiare = (() => {
  const x = 25, y = 55, r = 20;
  const hd = head({ x, y, r, expr: 'none', hair: 'short' }) +
    [x - 0.3 * r, x + 0.34 * r].map(e => path(['M', [e - 3, y - 2], 'Q', [e, y + 2], [e + 3, y - 2]])).join('') +
    circle(x + 14, y + 5, 3, W);
  const bal = path([
    'M', [51, 56], 'C', [56, 38], [84, 30], [88, 52],
    'C', [92, 72], [62, 76], [51, 56], 'Z',
  ], W) + poly([[52, 56], [46, 53], [46, 60]]) +
    path(['M', [64, 44], 'Q', [72, 40], [78, 45]]);
  const exp = arrow(78, 30, 86, 20, { size: 6 }) + arrow(83, 73, 91, 82, { size: 6 });
  return bal + hd + exp;
})();

// sbagliare — worried child with hand on head beside a paper marked with a bold X
S.sbagliare = (() => {
  const o = { x: 28, child: true, scale: 0.96, facing: 'right', arms: ['head', 'down'], expr: 'worried', hair: 'short' };
  const sheet = rect(56, 32, 34, 46, 3, W) + cross(73, 55, 20, { bold: true });
  return person(o) + sheet;
})();

// ringraziare — happy child with hands on chest thanking an adult with a heart speech bubble
S.ringraziare = (() => {
  const c = { x: 24, child: true, scale: 0.90, facing: 'right', arms: 'hug', hair: 'ponytail', expr: 'very-happy' };
  const a = { x: 77, scale: 0.82, facing: 'left', arms: 'down', hair: 'short', expr: 'happy' };
  const bub = speechBubble(48, 22, 32, 22, { tail: 'left' }) + heart(48, 22, 13, { filled: true });
  return person(c) + person(a) + bub;
})();

// salutare — two happy children spaced cleanly waving hello/goodbye to each other
S.salutare = person({ x: 22, child: true, scale: 0.84, facing: 'right', arms: 'wave', hair: 'short', expr: 'very-happy' }) +
  person({ x: 78, child: true, scale: 0.84, facing: 'left', arms: 'wave', hair: 'pigtails', expr: 'very-happy' });

// litigare — two angry children pointing at each other with a clean gap under a lightning bolt
S.litigare = (() => {
  const c1 = { x: 21, child: true, scale: 0.84, facing: 'right', arms: ['point', 'hip'], hair: 'short', expr: 'angry' };
  const c2 = { x: 79, child: true, scale: 0.84, facing: 'left', arms: ['point', 'hip'], hair: 'curly', expr: 'angry' };
  const bolt = poly([[52, 16], [44, 34], [51, 34], [46, 52], [58, 30], [50, 30]], K);
  return person(c1) + person(c2) + bolt;
})();

// mancare — sad child thinking of a missing (dashed) person + heart in a roomy thought bubble
S.mancare = (() => {
  const o = { x: 24, child: true, scale: 0.94, facing: 'right', arms: 'hug', hair: 'short', expr: 'sad' };
  const bub = thoughtBubble(68, 30, 52, 38, { tail: 'left', bumps: 10 });
  const ghost = '<g stroke-dasharray="4 3" stroke-width="2.6">' +
    circle(61, 24, 4.8) + path(['M', [55, 40], 'Q', [55, 31], [61, 31], 'Q', [67, 31], [67, 40]]) + '</g>';
  return person(o) + bub + ghost + heart(78, 30, 10, { filled: true });
})();

// servire — earnest child with open hand, bold circled "!" (need) and object arrowed to hand
S.servire = (() => {
  const o = { x: 22, child: true, scale: 0.92, facing: 'right', arms: ['offer', 'down'], hair: 'ponytail', expr: 'neutral' };
  const p = personPoints(o);
  const badge = circle(68, 28, 13, W) + exclamation(68, 28, 15);
  const obj = rect(75, 57, 17, 17, 2.5, W);
  const arr = arrow(71, p.hand.front.y, p.hand.front.x + 5, p.hand.front.y, { size: 7, filled: true });
  return person(o) + badge + obj + arr;
})();

// partire — child carrying a suitcase walking away, clean motion lines behind and bold arrow right
S.partire = (() => {
  const o = { x: 38, child: true, scale: 0.90, legs: 'walk', facing: 'right', arms: ['offer', 'down'], hair: 'short', expr: 'happy' };
  const p = personPoints(o);
  const bx = p.hand.front.x + 4, by = p.hand.front.y + 3;
  const suitcase = path(['M', [bx - 4, by], 'L', [bx - 4, by - 4], 'L', [bx + 4, by - 4], 'L', [bx + 4, by]]) +
    rect(bx - 9, by, 18, 14, 2.5, W) + line(bx - 3.5, by, bx - 3.5, by + 14) + line(bx + 3.5, by, bx + 3.5, by + 14);
  return motionLines(18, 56, { dir: 'left', n: 3, len: 10, gap: 6 }) + person(o) + suitcase +
    arrow(68, 40, 92, 40, { size: 9, filled: true });
})();

// nascere — cute baby chick hatching out of a cracked egg with sparkles
S.nascere = (() => {
  const chickHead = circle(50, 50, 15, W) +
    circle(44.5, 47, 2.2, DOT) + circle(55.5, 47, 2.2, DOT) +
    poly([[47, 52], [53, 52], [50, 58]], K) +
    path(['M', [35, 54], 'Q', [25, 48], [29, 60]]) +
    path(['M', [65, 54], 'Q', [75, 48], [71, 60]]);
  const shellBot = path([
    'M', [26, 63], 'L', [35, 71], 'L', [43, 61], 'L', [50, 71], 'L', [57, 61], 'L', [65, 71], 'L', [74, 63],
    'C', [74, 83], [64, 92], [50, 92], 'C', [36, 92], [26, 83], [26, 63], 'Z',
  ], W);
  const shellTop = rotate(path([
    'M', [34, 30], 'C', [36, 15], [64, 15], [66, 30], 'L', [58, 26], 'L', [50, 32], 'L', [42, 26], 'Z',
  ], W), -22, 48, 24);
  return chickHead + shellBot + shellTop + sparkle(82, 30, 7) + sparkle(20, 34, 6);
})();

// crescere — small child growing into a taller person, bold rising diagonal arrow
S.crescere = (() => {
  const small = person({ x: 24, child: true, scale: 0.62, facing: 'right', hair: 'short', expr: 'happy' });
  const tall = person({ x: 72, child: false, scale: 0.96, facing: 'right', hair: 'short', expr: 'very-happy' });
  const arr = arrow(22, 42, 52, 18, { size: 8, filled: true });
  return small + tall + arr;
})();

// fare la doccia — happy child arms up under a spraying overhead showerhead with bubbles
S.fare_la_doccia = (() => {
  const o = { x: 38, child: true, scale: 0.92, arms: 'up', hair: 'short', expr: 'very-happy' };
  const pipe = polyline([[92, 18], [74, 18], [68, 24]]);
  const headSpr = rotate(path(['M', [58, 23], 'Q', [68, 15], [78, 23], 'L', [81, 30], 'L', [55, 30], 'Z'], W), 32, 68, 25);
  const spray = line(57, 35, 50, 48, 'stroke-dasharray="3 4"') +
    line(65, 39, 61, 56, 'stroke-dasharray="3 4"') +
    line(73, 37, 74, 54, 'stroke-dasharray="3 4"');
  const bubs = foam(82, 68, 5.5) + foam(86, 82, 4) + foam(15, 72, 4.5);
  return pipe + headSpr + spray + person(o) + bubs;
})();

// fare il bagno — happy child sitting in a bubbly bathtub with a crisp rubber duck on the right
S.fare_il_bagno = (() => {
  const hd = head({ x: 35, y: 38, r: 16, expr: 'very-happy', hair: 'curly' });
  const arm = tube([[46, 51], [54, 40]], 3.6);
  const tub = path([
    'M', [12, 56], 'L', [88, 56], 'L', [84, 78], 'Q', [82, 86], [70, 86], 'L', [30, 86], 'Q', [18, 86], [16, 78], 'Z',
  ], W) + line(8, 56, 92, 56) + line(24, 86, 22, 92) + line(76, 86, 78, 92);
  const bubbles = foam(22, 54, 6) + foam(59, 54, 5.5) + foam(18, 36, 4) + foam(60, 32, 4);
  const duck = ellipse(76, 49, 7.5, 4.8, W) + circle(71, 42, 4.4, W) + poly([[67, 42], [63.5, 43], [67, 44.5]], K) + circle(70.5, 41.5, 1.1, DOT);
  return hd + arm + duck + tub + bubbles;
})();

// spazzolare — close-up smiling child brushing clean teeth with toothbrush and foam bubbles
S.spazzolare = (() => {
  const x = 34, y = 48, r = 26;
  const hd = head({ x, y, r, expr: 'none', hair: 'short' }) +
    [x - 0.34 * r, x + 0.34 * r].map(e => circle(e, y - 0.1 * r, 2.8, DOT)).join('');
  const my = y + 0.36 * r;
  const teeth = rect(x - 12, my - 6, 24, 12, 5, W) + line(x - 11, my, x + 11, my) +
    line(x - 4, my - 6, x - 4, my + 6) + line(x + 4, my - 6, x + 4, my + 6);
  const brush = line(53, my + 2, 92, my + 11) + rect(50, my - 6, 15, 7, 2, W) +
    line(54, my - 6, 54, my + 1) + line(58, my - 6, 58, my + 1) + line(62, my - 6, 62, my + 1);
  return hd + teeth + brush + foam(70, 37, 5) + foam(80, 45, 3.8) + sparkle(76, 24, 6);
})();

// ─────────────────────────── entries ───────────────────────────

const V = (id, lemma, meta = {}) => ({ id, lemma, pos: 'verb', category: 'verbs', aux: 'avere', ...meta, svg: S[id] });

export default [
  V('preferire', 'preferire', { isc: true, tags: ['scegliere', 'piacere', 'meglio'] }),
  V('amare', 'amare', { tags: ['amore', 'cuore', 'affetto'] }),
  V('odiare', 'odiare', { tags: ['antipatico', 'arrabbiato', 'non piace'] }),
  V('volere_bene', 'volere bene', { pp: 'voluto', tags: ['affetto', 'amore', 'cuore', 'mamma'] }),
  V('sognare', 'sognare', { tags: ['sogno', 'notte', 'dormire'] }),
  V('nuotare', 'nuotare', { tags: ['piscina', 'mare', 'acqua'] }),
  V('guidare', 'guidare', { tags: ['macchina', 'auto', 'volante'] }),
  V('cucinare', 'cucinare', { tags: ['cucina', 'pentola', 'cuoco', 'cibo'] }),
  V('comprare', 'comprare', { tags: ['negozio', 'soldi', 'spesa'] }),
  V('pagare', 'pagare', { tags: ['soldi', 'euro', 'monete', 'comprare'] }),
  V('regalare', 'regalare', { tags: ['regalo', 'pacco', 'compleanno'] }),
  V('mostrare', 'mostrare', { tags: ['far vedere', 'vedere', 'indicare'] }),
  V('perdere', 'perdere', { pp: 'perso', synonyms: ['perdersi'], tags: ['perso', 'scomparire', 'sconfitta'] }),
  V('vincere', 'vincere', { pp: 'vinto', tags: ['vittoria', 'coppa', 'primo', 'premio'] }),
  V('costruire', 'costruire', { isc: true, tags: ['mattoncini', 'torre', 'lego'] }),
  V('incollare', 'incollare', { tags: ['colla', 'attaccare', 'carta'] }),
  V('contare', 'contare', { tags: ['numeri', 'uno due tre', 'matematica'] }),
  V('imparare', 'imparare', { tags: ['scuola', 'studiare', 'capire', 'sapere'] }),
  V('insegnare', 'insegnare', { tags: ['maestro', 'scuola', 'lavagna', 'lezione'] }),
  V('studiare', 'studiare', { tags: ['scuola', 'compiti', 'libro'] }),
  V('spiegare', 'spiegare', { tags: ['dire', 'parlare', 'capire', 'raccontare'] }),
  V('annusare', 'annusare', { synonyms: ['odorare', 'fiutare'], tags: ['odore', 'profumo', 'naso', 'fiore'] }),
  V('assaggiare', 'assaggiare', { tags: ['gusto', 'mangiare', 'cibo', 'provare'] }),
  V('masticare', 'masticare', { tags: ['denti', 'bocca', 'mangiare', 'cibo'] }),
  V('inghiottire', 'inghiottire', { isc: true, synonyms: ['deglutire'], tags: ['gola', 'bere', 'medicina', 'pastiglia'] }),
  V('sputare', 'sputare', { tags: ['bocca', 'saliva', 'schifo'] }),
  V('sanguinare', 'sanguinare', { tags: ['sangue', 'ferita', 'taglio', 'cerotto'] }),
  V('bruciare', 'bruciare', { synonyms: ['bruciarsi', 'scottare', 'scottarsi'], tags: ['fuoco', 'caldo', 'dolore'] }),
  V('pungere', 'pungere', { pp: 'punto', synonyms: ['pungersi'], tags: ['spina', 'puntura', 'ago', 'dolore'] }),
  V('grattare', 'grattare', { reflexive: true, synonyms: ['grattarsi'], tags: ['prurito', 'unghie', 'pelle'] }),
  V('gonfiare', 'gonfiare', { synonyms: ['gonfiarsi'], tags: ['palloncino', 'aria', 'soffiare'] }),
  V('sbagliare', 'sbagliare', { synonyms: ['sbagliarsi'], tags: ['errore', 'sbaglio'] }),
  V('ringraziare', 'ringraziare', { tags: ['grazie', 'gentile', 'regalo'] }),
  V('salutare', 'salutare', { tags: ['ciao', 'arrivederci', 'mano'] }),
  V('litigare', 'litigare', { tags: ['rabbia', 'arrabbiato', 'bisticciare', 'discutere'] }),
  V('mancare', 'mancare', { aux: 'essere', tags: ['nostalgia', 'solo', 'mamma', 'casa'] }),
  V('servire', 'servire', { aux: 'essere', tags: ['bisogno', 'utile', 'occorrere'] }),
  V('partire', 'partire', { aux: 'essere', tags: ['viaggio', 'valigia', 'partenza'] }),
  V('nascere', 'nascere', { aux: 'essere', pp: 'nato', tags: ['nascita', 'pulcino', 'uovo', 'neonato'] }),
  V('crescere', 'crescere', { aux: 'essere', pp: 'cresciuto', tags: ['grande', 'alto', 'diventare grande'] }),
  V('fare_la_doccia', 'fare la doccia', { pp: 'fatto', synonyms: ['farsi la doccia'], tags: ['doccia', 'lavarsi', 'bagno', 'acqua'] }),
  V('fare_il_bagno', 'fare il bagno', { pp: 'fatto', synonyms: ['farsi il bagno'], tags: ['vasca', 'bagno', 'lavarsi', 'acqua'] }),
  V('spazzolare', 'spazzolare', { reflexive: true, synonyms: ['spazzolarsi'], tags: ['denti', 'spazzolino', 'dentifricio', 'lavare i denti', 'igiene'] }),
];
