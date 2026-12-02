// Social words, questions, time words, small words (prepositions, conjunctions,
// articles) and numbers 1..10. Original line pictograms built on kit.js.
// Layout conventions used in this file:
//  * questions: the concept on the left half (x 6..60) + a big bold "?" on the right;
//  * time words: a shared calendar (ieri/oggi/domani/sempre/mai) or clock (quando/presto/tardi);
//  * spatial prepositions: a table (su/sopra/sotto), an open glass jar (in/dentro/fuori)
//    or a box (di/vicino/lontano) with a solid black ball as the focal point;
//  * courtesy words share one family: grazie (happy child + heart in a speech bubble),
//    scusa (sad child + broken heart in a bubble), prego (mirrored child, open palm, smile in a bubble);
//  * numbers: stroke-drawn digit on top, counting dots below (rows of 5).
import {
  GROUND, r1, path, circle, ellipse, line, polyline, rect,
  person, personPoints, head, hand, arrow, curvedArrow, motionLines,
  speechBubble, heart, star, painMarks, zzz, questionMark, cross, check,
} from './kit.js';

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const sw = w => `stroke-width="${w}"`;

// ─────────────────────────── local helpers ───────────────────────────

/** Solid black ball: the focal "thing" of preposition/conjunction diagrams. */
const ball = (x, y, r = 9) => circle(x, y, r, K);

/** Big question mark used by every question word (right half of the symbol). */
const bigQ = (x = 77, y = 47) => questionMark(x, y, 56);

/** Clock face with 4 ticks and two hands (h, m in clock units). */
function clock(x, y, r, { h = 10, m = 2, bells = false } = {}) {
  const o = [];
  if (bells) {
    for (const sd of [-1, 1]) {
      const a = (-90 + sd * 42) * Math.PI / 180, bx = x + Math.cos(a) * (r + 3), by = y + Math.sin(a) * (r + 3);
      o.push(path(['M', [bx - sd * 9, by + 3], 'Q', [bx - sd * 6, by - 9], [bx + sd * 5, by - 5], 'Z'], K));
    }
    o.push(line(x - r * 0.55, y + r * 0.83, x - r * 0.75, y + r * 1.12), line(x + r * 0.55, y + r * 0.83, x + r * 0.75, y + r * 1.12));
  }
  o.push(circle(x, y, r, W));
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    o.push(line(x + c * r * 0.72, y + s * r * 0.72, x + c * r * 0.86, y + s * r * 0.86));
  }
  const ha = (h / 12) * 2 * Math.PI - Math.PI / 2, ma = (m / 12) * 2 * Math.PI - Math.PI / 2;
  o.push(polyline([[x + Math.cos(ha) * r * 0.42, y + Math.sin(ha) * r * 0.42], [x, y], [x + Math.cos(ma) * r * 0.62, y + Math.sin(ma) * r * 0.62]]));
  o.push(circle(x, y, 2.4, DOT));
  return o.join('');
}

/** Wall calendar: body + header band + two rings. Returns markup. */
function calendarFrame(x0 = 10, y0 = 22, w = 80, h = 62) {
  return rect(x0, y0, w, h, 7, W) + line(x0, y0 + 13, x0 + w, y0 + 13) +
    rect(x0 + w * 0.26 - 3, y0 - 8, 6, 15, 3, W) + rect(x0 + w * 0.74 - 3, y0 - 8, 6, 15, 3, W);
}

/** Three day boxes (yesterday · today · tomorrow); `mark` is 0, 1 or 2 (filled box). */
function dayStrip(mark, { today = true } = {}) {
  const o = [calendarFrame(8, 20, 84, 54)];
  const xs = [15, 39, 63], y = 42, w = 22, hh = 24;
  xs.forEach((cx, i) => {
    if (i === mark) o.push(rect(cx, y, w, hh, 4, K));
    else o.push(rect(cx, y, w, hh, 4, i === 1 && today ? sw(5) : ''));
  });
  return o.join('');
}

/** Two-row grid calendar for sempre / mai. */
function gridCal(filled) {
  const o = [calendarFrame(8, 20, 84, 66)];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    o.push(rect(16 + c * 24, 41 + r * 21, 20, 16, 3.5, filled ? K : ''));
  }
  return o.join('');
}

/** Simple side-view table (top at y = top). */
function table(top = 52, x0 = 18, x1 = 82) {
  return line(x0 + 8, top + 3, x0 + 8, GROUND) + line(x1 - 8, top + 3, x1 - 8, GROUND) + rect(x0, top, x1 - x0, 7, 3, W);
}

/**
 * Open glass jar (container for in/dentro/fuori): elliptical open mouth on top,
 * rounded shoulders and body. (x0, y0) = left end of the mouth, w × h overall.
 */
function jar(x0, y0, w, h) {
  const nk = 5;
  return ellipse(x0 + w / 2, y0 + 4, w / 2 - nk, 5, W) +
    path(['M', [x0 + nk + 2, y0 + 8], 'Q', [x0, y0 + 10], [x0, y0 + 22], 'L', [x0, y0 + h - 8], 'Q', [x0, y0 + h], [x0 + 8, y0 + h],
      'L', [x0 + w - 8, y0 + h], 'Q', [x0 + w, y0 + h], [x0 + w, y0 + h - 8], 'L', [x0 + w, y0 + 22], 'Q', [x0 + w, y0 + 10], [x0 + w - nk - 2, y0 + 8]]);
}

/** Heart outline with a zig-zag crack (mi dispiace / scusa). */
const brokenHeart = (x, y, s) => heart(x, y, s) +
  polyline([[x - s * 0.04, y - s * 0.36], [x + s * 0.1, y - s * 0.12], [x - s * 0.1, y + s * 0.06], [x + s * 0.06, y + s * 0.3]]);

/** Solid pointer triangle (tip down) marking the item meant by prima/dopo. */
const pointer = (x, y, s = 18) => path(['M', [x - s / 2, y], 'L', [x + s / 2, y], 'L', [x, y + s * 0.8], 'Z'], K);

/** Closed cube (for "cosa"). */
function cube(x, y, s) {
  const d = s * 0.32;
  return path(['M', [x, y + d], 'L', [x + d, y], 'L', [x + s + d, y], 'L', [x + s + d, y + s], 'L', [x + s, y + s + d], 'L', [x, y + s + d], 'Z'], W) +
    polyline([[x, y + d], [x + s, y + d], [x + s + d, y]]) + line(x + s, y + d, x + s, y + s + d);
}

/** Stroke digits (handwritten "stampatello"), unit box 0..1 × 0..1 (y down). */
const DIGITS = {
  0: [['E']],
  1: [['M', [0.2, 0.24], 'L', [0.6, 0], 'L', [0.6, 1], 'M', [0.28, 1], 'L', [0.92, 1]]],
  2: [['M', [0.08, 0.26], 'C', [0.1, -0.08], [0.92, -0.1], [0.9, 0.28], 'C', [0.88, 0.5], [0.4, 0.7], [0.08, 1], 'L', [0.95, 1]]],
  3: [['M', [0.1, 0.14], 'C', [0.3, -0.06], [0.9, -0.04], [0.86, 0.24], 'C', [0.83, 0.44], [0.62, 0.47], [0.38, 0.47],
    'M', [0.38, 0.47], 'C', [0.7, 0.47], [0.96, 0.58], [0.92, 0.78], 'C', [0.87, 1.06], [0.3, 1.06], [0.06, 0.86]]],
  4: [['M', [0.7, 1], 'L', [0.7, 0], 'L', [0.04, 0.68], 'L', [0.98, 0.68]]],
  5: [['M', [0.88, 0], 'L', [0.2, 0], 'L', [0.13, 0.44], 'C', [0.4, 0.32], [0.94, 0.36], [0.92, 0.7], 'C', [0.9, 1.06], [0.3, 1.06], [0.06, 0.86]]],
  6: [['M', [0.84, 0.08], 'C', [0.5, -0.08], [0.14, 0.12], [0.14, 0.66]], ['C6']],
  7: [['M', [0.04, 0], 'L', [0.96, 0], 'L', [0.36, 1]]],
  8: [['C8']],
  9: [['C9'], ['M', [0.86, 0.34], 'C', [0.86, 0.82], [0.62, 1], [0.16, 0.96]]],
};
function digit(d, x, y, w, h) {
  const m = p => [x + p[0] * w, y + p[1] * h];
  return DIGITS[d].map(seg => {
    if (seg[0] === 'E') return ellipse(x + w / 2, y + h / 2, w * 0.44, h / 2);
    if (seg[0] === 'C6') return ellipse(x + w * 0.5, y + h * 0.68, w * 0.36, h * 0.32);
    if (seg[0] === 'C9') return ellipse(x + w * 0.5, y + h * 0.32, w * 0.36, h * 0.32);
    if (seg[0] === 'C8') return ellipse(x + w / 2, y + h * 0.25, w * 0.32, h * 0.25) + ellipse(x + w / 2, y + h * 0.73, w * 0.4, h * 0.27);
    return path(seg.map(s => (typeof s === 'string' ? s : m(s))));
  }).join('');
}

/** A die face (rounded square) with n pips (1..6), top-left (x, y), side sz. */
function die(x, y, sz, n) {
  const P = {
    1: [[0.5, 0.5]], 2: [[0.27, 0.27], [0.73, 0.73]], 3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
    4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
    5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
    6: [[0.28, 0.22], [0.72, 0.22], [0.28, 0.5], [0.72, 0.5], [0.28, 0.78], [0.72, 0.78]],
  }[n];
  return rect(x, y, sz, sz, sz * 0.2, W) + P.map(([a, b]) => circle(x + a * sz, y + b * sz, sz * 0.105, DOT)).join('');
}

/** Number symbol: big stroke digit(s) on top + dice below (1..6 one die, 7..10 = 5 + n-5). */
function numberSym(n) {
  const ds = String(n).split('');
  const h = 32, w = 21, gap = 7, total = ds.length * w + (ds.length - 1) * gap;
  let s = `<g ${sw(6)}>` + ds.map((d, i) => digit(+d, 50 - total / 2 + i * (w + gap), 8, w, h)).join('') + '</g>';
  if (n <= 6) s += die(28, 48, 44, n);
  else s += die(9, 52, 38, 5) + die(53, 52, 38, n - 5);
  return s;
}

/** Map pin (where). */
function pin(x, y, r) {
  return ellipse(x, y + r * 2.3, r * 0.9, r * 0.22) +
    path(['M', [x, y + r * 2.25], 'C', [x - r * 0.5, y + r * 1.4], [x - r, y + r * 0.8], [x - r, y], 'A', `${r1(r)} ${r1(r)} 0 1 1`, [x + r, y],
      'C', [x + r, y + r * 0.8], [x + r * 0.5, y + r * 1.4], [x, y + r * 2.25], 'Z'], W) + circle(x, y, r * 0.38, K);
}

/** Gear (how / come). */
function gear(x, y, R, n = 8) {
  const pts = [];
  const rIn = R * 0.74, tw = Math.PI / n * 0.48;
  for (let i = 0; i < n; i++) {
    const a = 2 * Math.PI * i / n;
    pts.push([a - Math.PI / n + tw * 0.2, rIn], [a - tw, rIn], [a - tw * 0.7, R], [a + tw * 0.7, R], [a + tw, rIn]);
  }
  const P = ([a, r]) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
  return path(['M', P(pts[0]), ...pts.slice(1).flatMap(p => ['L', P(p)]), 'Z'], W) + circle(x, y, R * 0.3, W);
}

/** Snail (slow → late), x,y = back end of the foot on the ground. */
function snail(x, y, k = 1) {
  const P = (a, b) => [x + a * k, y + b * k];
  const R = 17 * k, cx = x + 22 * k, cy = y - 20 * k;
  // spiral of the shell (three arcs shrinking towards the centre)
  const spiral = path(['M', [cx + R * 0.62, cy + R * 0.1], 'A', `${r1(R * 0.62)} ${r1(R * 0.62)} 0 1 0`, [cx - R * 0.1, cy + R * 0.62],
    'A', `${r1(R * 0.42)} ${r1(R * 0.42)} 0 0 0`, [cx + R * 0.3, cy - R * 0.2], 'A', `${r1(R * 0.2)} ${r1(R * 0.2)} 0 0 0`, [cx, cy + R * 0.1]]);
  return path(['M', P(0, 0), 'L', P(44, 0), 'Q', P(52, 0), P(51, -8), 'L', P(48, -22), 'Q', P(45, -27), P(41, -22), 'L', P(36, -8)], W) +
    line(...P(46, -24), ...P(43, -34)) + line(...P(49, -23), ...P(54, -32)) + circle(...P(43, -35), 2.2, DOT) + circle(...P(54.5, -33), 2.2, DOT) +
    circle(cx, cy, R, W) + spiral;
}

/** Lightning bolt (subito). */
function bolt(x, y, s) {
  const p = ([a, b]) => [x + a * s, y + b * s];
  return path(['M', p([0.12, -0.5]), 'L', p([-0.28, 0.06]), 'L', p([0.0, 0.06]), 'L', p([-0.14, 0.5]), 'L', p([0.3, -0.12]), 'L', p([0.02, -0.12]), 'L', p([0.2, -0.5]), 'Z'], K);
}

/** Crescent moon with a sleepy face. */
function moon(cx, cy, R) {
  // outer circle (cx,cy,R) minus inner circle (cx+dx, cy-dy, R*0.86)
  const ix = cx + R * 0.52, iy = cy - R * 0.28, ir = R * 0.84;
  const d = Math.hypot(ix - cx, iy - cy);
  const a = (R * R - ir * ir + d * d) / (2 * d), hgt = Math.sqrt(R * R - a * a);
  const ux = (ix - cx) / d, uy = (iy - cy) / d;
  const px = cx + ux * a, py = cy + uy * a;
  const p1 = [px - uy * hgt, py + ux * hgt], p2 = [px + uy * hgt, py - ux * hgt];
  return path(['M', p2, 'A', `${r1(R)} ${r1(R)} 0 1 0`, p1, 'A', `${r1(ir)} ${r1(ir)} 0 0 1`, p2, 'Z'], W) +
    path(['M', [cx - R * 0.62, cy - R * 0.02], 'Q', [cx - R * 0.5, cy + R * 0.1], [cx - R * 0.38, cy + R * 0.02]]) +
    path(['M', [cx - R * 0.58, cy + R * 0.34], 'Q', [cx - R * 0.42, cy + R * 0.46], [cx - R * 0.24, cy + R * 0.4]]);
}

/** Rising sun with a smile (buongiorno). */
function risingSun(x, y, r) {
  const o = [];
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + Math.PI * (i + 0.5) / 7, c = Math.cos(a), s = Math.sin(a);
    o.push(line(x + c * (r + 7), y + s * (r + 7), x + c * (r + 17), y + s * (r + 17)));
  }
  o.push(path(['M', [x - r, y], 'A', `${r} ${r} 0 0 1`, [x + r, y], 'Z'], W));
  o.push(circle(x - r * 0.36, y - r * 0.5, 2.8, DOT), circle(x + r * 0.36, y - r * 0.5, 2.8, DOT));
  o.push(path(['M', [x - r * 0.34, y - r * 0.24], 'Q', [x, y + r * 0.02], [x + r * 0.34, y - r * 0.24]]));
  o.push(line(6, y, 94, y));
  return o.join('');
}

/** Circular arc (centre x,y, radius r) from angle a0 to a1 (deg, clockwise) with an arrow head at a1. */
function arcArrow(x, y, r, a0, a1, size = 10) {
  const P = a => [x + Math.cos(a * Math.PI / 180) * r, y + Math.sin(a * Math.PI / 180) * r];
  const end = P(a1), t = (a1 + 90) * Math.PI / 180; // tangent direction (clockwise)
  const h = (da) => [end[0] + Math.cos(t + Math.PI + da) * size, end[1] + Math.sin(t + Math.PI + da) * size];
  return path(['M', P(a0), 'A', `${r} ${r} 0 0 1`, end]) + polyline([h(0.6), end, h(-0.6)]);
}

/** Exclamation mark drawn with strokes (aiuto). */
const bang = (x, y, h) => line(x, y, x, y + h * 0.66, sw(5)) + circle(x, y + h * 0.92, 3.2, DOT);

// ─────────────────────────── symbols ───────────────────────────

const e = (id, lemma, pos, svg, more = {}) => ({ id, lemma, pos, category: 'social', svg, ...more });

const childFront = { child: true, scale: 1.2, x: 50 };

// con — preposition family (ball + square, like di/e/vicino): the two things are
// chained together (link · edge-on link · link), i.e. "tied to each other".
const conSvg = (() => {
  const y = 50;
  return rect(20, y - 7, 28, 14, 7) + rect(51, y - 7, 28, 14, 7) +   // two flat links
    rect(44.5, y - 13, 10, 26, 5, W) +                                  // the edge-on link threading them
    ball(16, y, 11) + rect(73, y - 11, 20, 22, 3, W);
})();

/** Jagged "shout" burst centred at (x,y): n spikes between radii r (inner) and R (outer). */
function burst(x, y, R, r, n = 12, rot = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const t = (rot + 180 * i / n) * Math.PI / 180, rr = i % 2 ? r : R;
    pts.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr]);
  }
  return path(['M', ...pts.flatMap((p, i) => (i ? ['L', p] : [p])), 'Z'], W);
}

// grazie / scusa: same child, same pose (hand on the heart), opposite feelings
const courtesyChild = expr => ({ x: 30, scale: 1.08, child: true, facing: 'right', arms: ['hug', 'down'], expr, hair: 'curly' });

// insieme — two children holding hands inside one dashed circle
const svgInsieme = (() => {
  const s = 0.86;
  const a = { x: 36, scale: s, child: true, arms: ['out', 'down'], hair: 'short', expr: 'very-happy' };
  const pa = personPoints(a);
  const unit = personPoints({ child: true, arms: ['out', 'down'], x: 0, scale: s });
  const b = { x: r1(pa.hand.front.x + unit.hand.front.x + 2), scale: s, child: true, arms: ['down', 'out'], hair: 'ponytail', extra: 'skirt', expr: 'very-happy' };
  return ellipse(50, 55, 42, 40, 'stroke-dasharray="7 7"') + person(b) + person(a);
})();

const entries = [
  // ── yes / no / not ──
  e('si', 'sì', 'interj', check(50, 52, 74, { bold: true }), { tags: ['risposta', 'giusto'] }),
  e('no', 'no', 'interj', cross(50, 50, 58, { bold: true }), { tags: ['risposta'] }),
  e('non', 'non', 'neg',
    circle(50, 50, 36, sw(9)) + line(25, 25, 75, 75, sw(9)),
    { tags: ['negazione', 'divieto'] }),

  // ── social words ──
  e('ciao', 'ciao', 'interj',
    person({ ...childFront, arms: 'wave', expr: 'very-happy', hair: 'short' }),
    { synonyms: ['salve', 'arrivederci'], tags: ['saluto', 'saluti'] }),
  e('grazie', 'grazie', 'interj',
    person(courtesyChild('very-happy')) + speechBubble(72, 26, 40, 32, { tail: 'left' }) + heart(72, 26, 20, { filled: true }),
    { synonyms: ['grazie mille'], tags: ['ringraziare', 'gentile'] }),
  e('per_favore', 'per favore', 'interj',
    // child with both hands joined under the chin (the "please" gesture)
    person({ ...childFront, arms: ['chin', 'chin'], expr: 'happy', hair: 'ponytail' }),
    { synonyms: ['per piacere', 'per cortesia'], tags: ['chiedere', 'gentile'] }),
  e('prego', 'prego', 'interj',
    (() => {
      // answers grazie: the same courtesy child, mirrored, with an open-palm "after you"
      // gesture and a smile in the speech bubble ("di niente!")
      const o = { x: 70, scale: 1.08, child: true, facing: 'left', arms: ['offer', 'down'], expr: 'very-happy', hair: 'curly' };
      const bx = 30, by = 26;
      return person(o) + speechBubble(bx, by, 40, 32, { tail: 'right' }) +
        circle(bx - 7, by - 4, 2.6, DOT) + circle(bx + 7, by - 4, 2.6, DOT) +
        path(['M', [bx - 10, by + 3], 'Q', [bx, by + 12], [bx + 10, by + 3]]);
    })(),
    { tags: ['gentile', 'di niente'] }),
  e('scusa', 'scusa', 'interj',
    person({ ...courtesyChild('sad'), hair: 'pigtails' }) + speechBubble(72, 26, 40, 32, { tail: 'left' }) + brokenHeart(72, 26, 22),
    { synonyms: ['scusi', 'scusate', 'scusami', 'mi dispiace'], tags: ['chiedere scusa', 'dispiacere'] }),
  e('aiuto', 'aiuto', 'interj',
    (() => {
      // a child calling for help: both arms raised high, open "O" mouth, one shout
      // burst with "!" (calling out, not panic). Friendly dot eyes like every face.
      const o = { x: 34, child: true, scale: 1.1, facing: 'right', arms: ['up', 'up'], expr: 'none', hair: 'short', extra: 'pyjamas', look: 0.12 };
      const p = personPoints(o), h = p.head, cx = h.x + h.r * 0.12;
      const face = circle(cx - h.r * 0.34, h.y - h.r * 0.04, 2, DOT) + circle(cx + h.r * 0.34, h.y - h.r * 0.04, 2, DOT) +
        ellipse(cx, h.y + h.r * 0.46, h.r * 0.16, h.r * 0.2, K);
      return burst(76, 56, 17, 12, 10) + bang(76, 47.5, 18) + person(o) + face;
    })(),
    { tags: ['emergenza', 'chiamare', 'soccorso'] }),
  e('buongiorno', 'buongiorno', 'interj',
    risingSun(50, 72, 26),
    { synonyms: ['buon giorno', 'buondì'], tags: ['saluto', 'mattina'] }),
  e('buonanotte', 'buonanotte', 'interj',
    moon(40, 52, 32) + star(80, 24, 9) + star(86, 50, 5) + zzz(64, 90, 26),
    { synonyms: ['buona notte'], tags: ['saluto', 'notte', 'dormire'] }),
  // an adjective ("è brava", "sono bravi"), so it agrees like any adjective; also used alone as praise
  e('bravo', 'bravo', 'adj',
    hand({ x: 37, y: 52, size: 54, rot: 22 }) + hand({ x: 63, y: 52, size: 54, rot: -22, flip: true }) +
    line(46, 14, 44, 7) + line(54, 14, 56, 7) + line(38, 18, 32, 12) + line(62, 18, 68, 12),
    { gender: 'm', synonyms: ['bravissimo'], tags: ['applauso', 'complimenti'] }),
  e('va_bene', 'va bene', 'interj',
    hand({ x: 50, y: 44, size: 68, kind: 'thumb' }),
    { synonyms: ['ok', 'okay', 'benissimo'], tags: ['d\'accordo', 'tutto bene'] }),
  e('basta', 'basta', 'interj',
    // STOP: the open palm inside a bold octagon (the plain hand is body/mano)
    path(['M', ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => {
      const t = (22.5 + 45 * i) * Math.PI / 180, pt = [50 + Math.cos(t) * 42, 50 + Math.sin(t) * 42];
      return i ? ['L', pt] : [pt];
    }), 'Z'], `${W} ${sw(6.5)}`) + hand({ x: 50, y: 52, size: 50 }),
    { synonyms: ['stop'], tags: ['fermo', 'smettere'] }),
  e('ahi', 'ahi', 'interj',
    // an exclamation, not the pain face (that is male_dolore): a small face down-left
    // shouting a big jagged burst with a lightning bolt in it
    burst(58, 43, 30, 20, 11, -70) + bolt(58, 43, 29) +
    head({ x: 25, y: 74, r: 17, expr: 'pain', hair: 'short' }),
    { synonyms: ['ahia', 'ahio'], tags: ['male', 'dolore'] }),

  // ── questions ──
  e('chi', 'chi', 'question',
    person({ x: 32, scale: 0.9, expr: 'neutral', hair: 'short' }) + bigQ(),
    { tags: ['domanda', 'persona'] }),
  e('cosa', 'cosa', 'question',
    cube(8, 34, 36) + bigQ(),
    { synonyms: ['che cosa'], tags: ['domanda', 'oggetto'] }),
  e('dove', 'dove', 'question',
    pin(32, 36, 21) + bigQ(),
    { synonyms: ["dov'"], tags: ['domanda', 'posto'] }),
  e('quando', 'quando', 'question',
    clock(32, 52, 25) + bigQ(),
    { tags: ['domanda', 'tempo', 'ora'] }),
  e('perche', 'perché', 'question',
    person({ x: 30, scale: 1, child: true, arms: ['chin', 'down'], expr: 'neutral', look: 0.25, hair: 'curly' }) + bigQ(),
    { synonyms: ['perche', 'perchè'], tags: ['domanda', 'motivo'] }),
  e('come', 'come', 'question',
    gear(32, 52, 24) + bigQ(),
    { synonyms: ["com'"], tags: ['domanda', 'modo'] }),
  e('quanto', 'quanto', 'question',
    [[20, 72], [34, 72], [48, 72], [27, 58], [41, 58], [34, 44]].map(([x, y]) => circle(x, y, 6.5, DOT)).join('') + bigQ(),
    { synonyms: ['quanta', 'quanti', 'quante'], tags: ['domanda', 'numero', 'quantità'] }),
  e('quale', 'quale', 'question',
    // two choices and a finger pointing at them
    ball(16, 30, 10) + rect(31, 20, 20, 20, 3) + hand({ x: 31, y: 72, size: 38, kind: 'point', rot: -90 }) + bigQ(80, 47),
    { synonyms: ['quali', "qual"], tags: ['domanda', 'scegliere'] }),

  // ── time ──
  e('ieri', 'ieri', 'adv', dayStrip(0) + `<g ${sw(5)}>` + arrow(62, 87, 18, 87, { size: 9 }) + '</g>', { tags: ['tempo', 'giorno', 'prima'] }),
  e('oggi', 'oggi', 'adv', dayStrip(1) + path(['M', [42, 92], 'L', [58, 92], 'L', [50, 81], 'Z'], K), { tags: ['tempo', 'giorno', 'adesso'] }),
  e('domani', 'domani', 'adv', dayStrip(2) + `<g ${sw(5)}>` + arrow(38, 87, 82, 87, { size: 9 }) + '</g>', { tags: ['tempo', 'giorno', 'dopo'] }),
  e('adesso', 'adesso', 'adv',
    clock(50, 40, 25) + path(['M', [40, 72], 'L', [60, 72], 'L', [50, 86], 'Z'], K) + line(26, 90, 74, 90),
    { synonyms: ['ora'], tags: ['tempo', 'subito'] }),
  e('dopo', 'dopo', 'adv',
    circle(22, 60, 15) + arrow(42, 60, 56, 60, { size: 8 }) + ball(76, 60, 15) + pointer(76, 22),
    { synonyms: ['poi', 'più tardi'], tags: ['tempo', 'dopo'] }),
  e('prima', 'prima', 'adv',
    ball(24, 60, 15) + arrow(44, 60, 58, 60, { size: 8 }) + circle(78, 60, 15) + pointer(24, 22),
    { tags: ['tempo', 'inizio'] }),
  e('sempre', 'sempre', 'adv', gridCal(true), { tags: ['tempo', 'ogni giorno'] }),
  // never: an empty calendar crossed out (sempre = every day filled)
  e('mai', 'mai', 'adv', calendarFrame(8, 20, 84, 66) + `<g ${sw(8)}>` + cross(50, 61, 34) + '</g>', { tags: ['tempo', 'nessuna volta'] }),
  e('presto', 'presto', 'adv',
    clock(56, 52, 28) + motionLines(24, 52, { dir: 'left', len: 16, n: 3, gap: 10 }),
    { tags: ['tempo', 'veloce', 'fra poco'] }),
  e('tardi', 'tardi', 'adv',
    clock(76, 24, 16) + snail(8, 90, 1.1),
    { tags: ['tempo', 'lento', 'ritardo'] }),
  e('subito', 'subito', 'adv',
    bolt(54, 50, 76) + motionLines(24, 34, { dir: 'left', len: 14, n: 2, gap: 9 }) + motionLines(30, 66, { dir: 'left', len: 14, n: 2, gap: 9 }),
    { tags: ['tempo', 'veloce', 'adesso'] }),
  e('ancora', 'ancora', 'adv',
    arcArrow(50, 50, 30, 200, 330) + arcArrow(50, 50, 30, 20, 150),
    { synonyms: ['di nuovo'], tags: ['ripetere', 'altro', 'più'] }),
  e('forse', 'forse', 'adv',
    person({ x: 50, scale: 1, arms: 'shrug', expr: 'confused', hair: 'long' }),
    { tags: ['non so', 'dubbio'] }),

  // ── prepositions ──
  e('di', 'di', 'prep',
    rect(14, 34, 40, 40, 4, W) + line(54, 54, 70, 54) + circle(78, 54, 9, K),
    { tags: ['di chi', 'appartiene'] }),
  e('a', 'a', 'prep',
    arrow(8, 50, 48, 50, { size: 10 }) + circle(72, 50, 20, W) + circle(72, 50, 8, K),
    { synonyms: ['ad'], tags: ['verso', 'arrivare'] }),
  e('da', 'da', 'prep',
    ball(22, 50, 12) + arrow(42, 50, 90, 50, { size: 10 }),
    { tags: ['partire', 'provenienza'] }),
  e('in', 'in', 'prep',
    jar(24, 40, 52, 52) + ball(50, 70, 11) + arrow(50, 6, 50, 32, { size: 9 }),
    { tags: ['dentro'] }),
  e('dentro', 'dentro', 'prep',
    jar(24, 22, 52, 70) + ball(50, 66, 13),
    { tags: ['in'] }),
  e('fuori', 'fuori', 'prep',
    jar(8, 42, 36, 50) + ball(80, 81, 11) + curvedArrow(26, 34, 76, 62, { bend: 0.45, size: 9 }),
    { tags: ['esterno', 'uscire'] }),
  e('con', 'con', 'prep', conSvg, { tags: ['insieme', 'compagnia'] }),
  e('su', 'su', 'prep', table(56) + ball(50, 46, 10), { tags: ['sopra'] }),
  e('sopra', 'sopra', 'prep', table(62) + ball(50, 18, 11) + line(50, 34, 50, 54, 'stroke-dasharray="2 7"'), { tags: ['su', 'in alto'] }),
  e('sotto', 'sotto', 'prep', table(36) + ball(50, 80, 10), { tags: ['giù', 'in basso'] }),
  e('per', 'per', 'prep',
    (() => {
      const g = rect(10, 50, 30, 28, 3, W) + rect(7, 42, 36, 10, 3, W) + line(25, 42, 25, 78) +
        path(['M', [25, 42], 'C', [16, 30], [12, 40], [25, 42], 'C', [38, 40], [34, 30], [25, 42]]);
      return g + arrow(46, 62, 60, 62, { size: 7 }) + person({ x: 76, scale: 0.84, child: true, facing: 'left', expr: 'very-happy', hair: 'pigtails', arms: 'up' });
    })(),
    { tags: ['regalo', 'a te'] }),
  e('vicino', 'vicino', 'prep',
    rect(18, 50, 34, 38, 4, W) + ball(64, 78, 10),
    { synonyms: ['vicina', 'vicini', 'vicine', 'accanto'], tags: ['accanto', 'presso'] }),
  e('lontano', 'lontano', 'prep',
    rect(8, 56, 26, 32, 4, W) + ball(84, 78, 9) + arrow(40, 46, 82, 46, { head: 'both', size: 8 }),
    { synonyms: ['lontana', 'lontani', 'lontane'], tags: ['distante'] }),

  e('insieme', 'insieme', 'adv', svgInsieme, { tags: ['con', 'noi', 'tutti insieme'] }),

  // ── conjunctions ──
  e('e', 'e', 'conj',
    ball(20, 50, 12) + line(42, 50, 58, 50, sw(6)) + line(50, 42, 50, 58, sw(6)) + rect(68, 38, 24, 24, 3),
    { synonyms: ['ed'], tags: ['anche', 'insieme'] }),
  e('o', 'o', 'conj',
    ball(22, 24, 11) + rect(67, 13, 22, 22, 3) + path(['M', [50, 88], 'L', [50, 64]]) + arrow(50, 64, 28, 44, { size: 8 }) + arrow(50, 64, 72, 44, { size: 8 }),
    { synonyms: ['oppure'], tags: ['scegliere'] }),
  e('ma', 'ma', 'conj',
    // the way ahead is blocked by a wall, so the path turns: "but…"
    path(['M', [8, 72], 'L', [44, 72], 'Q', [58, 72], [58, 56], 'L', [58, 22]]) + polyline([[49, 31], [58, 20], [67, 31]]) + rect(72, 14, 12, 78, 2, K),
    { tags: ['però'] }),
  e('se', 'se', 'conj',
    path(['M', [30, 22], 'L', [54, 50], 'L', [30, 78], 'L', [6, 50], 'Z'], W) + questionMark(30, 50, 30, { bold: false }) + arrow(58, 50, 90, 50, { size: 9 }),
    { tags: ['condizione', 'forse'] }),

  // ── articles (text-only by default) ──
  e('il', 'il', 'art', circle(50, 50, 12, K), { synonyms: ['lo', 'la', 'i', 'gli', 'le', "l'"], noSymbol: true }),
  e('un', 'un', 'art', circle(50, 50, 12), { synonyms: ['una', "un'"], noSymbol: true }),

  // ── numbers ──
  ...['uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci'].map((w, i) =>
    e(w, w, 'number', numberSym(i + 1), { tags: ['numero', String(i + 1)] })),
];

export default entries;
