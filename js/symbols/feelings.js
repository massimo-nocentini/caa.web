// Category "feelings" (Come mi sento): emotions, body sensations, qualities
// (adjectives), quantities and a few adverbs/interjections.
// Every drawing is original line art built with the shared kit (./kit.js).
// Grammar markers (plural copies, tense arrows, red negation bar) are added by
// js/render/symbol.js — never drawn here.
import {
  GROUND, person, personPoints, head, hand, arrow, curvedArrow, motionLines,
  thoughtBubble, drop, star, sparkle, questionMark, check, cross, plusSign, zzz,
  heart, r1, path, circle, ellipse, line, polyline, rect,
} from './kit.js';

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const CAT = 'feelings';

// ─────────────────────────── local helpers ───────────────────────────

/** Bold exclamation mark (stroke + dot), centred at x, size = height. */
function excl(x, y, size = 30) {
  const sw = r1(Math.max(4.5, size * 0.16));
  return line(x, y - size * 0.5, x, y + size * 0.16, `stroke-width="${sw}"`) +
    circle(x, y + size * 0.42, Math.max(2.6, size * 0.09), DOT);
}

/** Outlined tube (black wide stroke + white narrower stroke) along points. */
function tube(pts, w) {
  return polyline(pts, `stroke-width="${r1(w + 7)}"`) + polyline(pts, `stroke="#fff" stroke-width="${r1(w)}"`);
}

/** Vertical thermometer: bulb centre (x, by), tube top at `top`, mercury up to `level`. */
function thermometer(x, top, by, level, k = 1) {
  const o = [];
  o.push(rect(x - 6.5 * k, top, 13 * k, by - top, 6.5 * k, W));
  o.push(circle(x, by, 11 * k, W));
  o.push(circle(x, by, 6 * k, DOT));
  o.push(rect(x - 2.6 * k, level, 5.2 * k, by - level, 2.6 * k, DOT));
  if (k === 1) for (let i = 0; i < 4; i++) { const ty = top + 10 + i * ((by - top - 22) / 3); o.push(line(x + 10, ty, x + 15, ty)); }
  return o.join('');
}

/** Speech bubble with a short tail pointing down-left (towards a face). */
function speechBubble2(x, y, w, h) {
  const a = w / 2, b = h / 2, rr = Math.min(a, b) * 0.9;
  return path(['M', [x - a + rr, y - b], 'L', [x + a - rr, y - b], 'Q', [x + a, y - b], [x + a, y], 'Q', [x + a, y + b], [x + a - rr, y + b],
    'L', [x - a * 0.3, y + b], 'L', [x - a * 0.75, y + b + 9], 'L', [x - a * 0.65, y + b - 1], 'Q', [x - a, y + b], [x - a, y], 'Q', [x - a, y - b], [x - a + rr, y - b], 'Z'], W);
}

/** Sun: disc + rays. */
function sun(x, y, r = 12) {
  const o = [circle(x, y, r, W)];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
    o.push(line(x + c * (r + 5), y + s * (r + 5), x + c * (r + 11), y + s * (r + 11)));
  }
  return o.join('');
}

/** Snowflake: 3 crossing bars with small V tips. */
function snowflake(x, y, r = 18) {
  const o = [];
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a);
    o.push(line(x, y, x + c * r, y + s * r));
    const bx = x + c * r * 0.62, by = y + s * r * 0.62;
    for (const d of [-1, 1]) {
      const b = a + d * Math.PI / 4;
      o.push(line(bx, by, bx + Math.cos(b) * r * 0.32, by + Math.sin(b) * r * 0.32));
    }
  }
  return o.join('');
}

/** Transparent jar (open top with a lip) between x0..x1, top..bottom. */
function jar(x0, x1, top, bottom) {
  return path(['M', [x0 - 4, top], 'L', [x0, top], 'L', [x0, bottom - 8], 'Q', [x0, bottom], [x0 + 8, bottom],
    'L', [x1 - 8, bottom], 'Q', [x1, bottom], [x1, bottom - 8], 'L', [x1, top], 'L', [x1 + 4, top]]);
}

/** Balls (white circles) at the given centres. */
const balls = (pts, r = 5.6) => pts.map(([x, y]) => circle(x, y, r, W)).join('');

/** Simple T-shirt centred on x, top (neck) at y. */
function shirt(x = 50, y = 22, w = 64, h = 64) {
  const a = w / 2, b = a * 0.62, sl = h * 0.36;
  return path(['M', [x - 9, y], 'Q', [x, y + 9], [x + 9, y], 'L', [x + b, y + 2], 'L', [x + a, y + sl * 0.55], 'L', [x + a - 10, y + sl],
    'L', [x + b, y + sl - 6], 'L', [x + b, y + h], 'L', [x - b, y + h], 'L', [x - b, y + sl - 6], 'L', [x - a + 10, y + sl],
    'L', [x - a, y + sl * 0.55], 'L', [x - b, y + 2], 'Z'], W);
}

/** Flower in a pot; wilt=true makes the head droop. */
function flower(x = 50, wilt = false) {
  const o = [];
  const potTop = 72;
  if (!wilt) {
    o.push(path(['M', [x, potTop], 'L', [x, 38]]));
    o.push(path(['M', [x, 62], 'Q', [x + 14, 60], [x + 16, 50], 'Q', [x + 4, 50], [x, 62], 'Z'], W));
    o.push(path(['M', [x, 66], 'Q', [x - 14, 64], [x - 16, 54], 'Q', [x - 4, 54], [x, 66], 'Z'], W));
    const cy = 32;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 3;
      o.push(circle(x + Math.cos(a) * 11, cy + Math.sin(a) * 11, 7.5, W));
    }
    o.push(circle(x, cy, 7, W), circle(x, cy, 3.2, DOT));
  } else {
    // drooping stem bent over like a hook, the daisy hanging face-down with
    // only a few petals left, two limp leaves, fallen petals on the ground
    o.push(path(['M', [x, potTop], 'L', [x, 42], 'Q', [x, 22], [x + 18, 22], 'Q', [x + 32, 22], [x + 33, 38]]));
    for (const s of [-1, 1]) o.push(path(['M', [x, 52], 'Q', [x + s * 7, 52], [x + s * 13, 64], 'Q', [x + s * 3, 62], [x, 52], 'Z'], W));
    const cx = x + 33, cy = 46;
    for (const a of [0.2, 0.5, 0.8]) o.push(ellipse(cx + Math.cos(Math.PI * a) * 9, cy + Math.sin(Math.PI * a) * 10, 5, 6.5, W));
    o.push(circle(cx, cy, 6.5, W), circle(cx, cy, 2.8, DOT));
    o.push(ellipse(x + 30, GROUND - 3, 5.5, 3, W), ellipse(x + 46, GROUND - 4, 3, 5.5, W));
  }
  o.push(path(['M', [x - 15, potTop], 'L', [x + 15, potTop], 'L', [x + 11, GROUND], 'L', [x - 11, GROUND], 'Z'], W));
  o.push(line(x - 17, potTop, x + 17, potTop));
  return o.join('');
}

/** Fly seen from above: black head + oval body, two white wings spread sideways (thin line keeps it light). */
function fly(x, y, s = 1.2) {
  const wing = d => path(['M', [x + d * 1 * s, y - 1 * s], 'C', [x + d * 8 * s, y - 9 * s], [x + d * 15 * s, y - 4 * s], [x + d * 2.5 * s, y + 1.5 * s], 'Z'], W);
  return `<g stroke-width="2.4">${wing(-1)}${wing(1)}</g>` + ellipse(x, y + 2 * s, 3.2 * s, 4.6 * s, DOT) + circle(x, y - 4 * s, 2.2 * s, DOT);
}

/** Wavy vertical "stink" line rising from (x, y) for h units. */
function stink(x, y, h = 20) {
  const q = h / 4;
  return path(['M', [x, y], 'Q', [x - 4, y - q], [x, y - 2 * q], 'T', [x, y - 4 * q]]);
}

/** Small cloud puff (steam) centred at (x,y). */
function puff(x, y, s = 1) {
  const p = (dx, dy) => [x + dx * s, y + dy * s];
  return path(['M', p(-9, 4), 'Q', p(-13, 4), p(-12, -1), 'Q', p(-11, -6), p(-5, -5), 'Q', p(-3, -10), p(3, -9),
    'Q', p(9, -9), p(9, -3), 'Q', p(13, -2), p(12, 3), 'Q', p(11, 6), p(7, 5), 'Z'], W);
}

/** Thumb hand (up or down). */
function thumb(x, y, size, down = false) {
  return down ? hand({ x, y, size, kind: 'thumb', rot: 180, flip: true }) : hand({ x, y, size, kind: 'thumb' });
}

/** Rocket pointing right, centred at (x, y); k scales the coordinates (never the line). */
function rocket(x, y, k = 1) {
  const m = ([a, b]) => [x + a * k, y + b * k];
  const P = (segs, a) => path(segs.map(s => (typeof s === 'string' ? s : m(s))), a);
  return [
    // jagged flame, fins (behind the body), body with a pointed nose, porthole
    P(['M', [-24, -6], 'L', [-32, -9], 'L', [-30, -3], 'L', [-40, 0], 'L', [-30, 3], 'L', [-32, 9], 'L', [-24, 6]], W),
    P(['M', [-8, -9], 'L', [-20, -21], 'L', [-26, -21], 'L', [-22, -9], 'Z'], W),
    P(['M', [-8, 9], 'L', [-20, 21], 'L', [-26, 21], 'L', [-22, 9], 'Z'], W),
    P(['M', [-24, -10], 'L', [12, -10], 'Q', [30, -10], [40, 0], 'Q', [30, 10], [12, 10], 'L', [-24, 10], 'Z'], W),
    P(['M', [18, -9], 'Q', [22, 0], [18, 9]]),
    circle(...m([4, 0]), 4.5 * k, W),
  ].join('');
}

/** Snail facing right, sitting on the ground. */
function snail(x = 50) {
  const g = GROUND - 1.75, o = [];
  // foot + head + antennae
  o.push(path(['M', [x - 32, g], 'L', [x + 26, g], 'Q', [x + 34, g], [x + 34, g - 8], 'L', [x + 34, g - 18], 'Q', [x + 34, g - 26], [x + 26, g - 26],
    'Q', [x + 18, g - 26], [x + 18, g - 18], 'L', [x + 18, g - 10], 'L', [x - 26, g - 8], 'Q', [x - 32, g - 6], [x - 32, g], 'Z'], W));
  o.push(line(x + 23, g - 25, x + 18, g - 40), line(x + 30, g - 25, x + 34, g - 40));
  o.push(circle(x + 18, g - 40, 2.6, DOT), circle(x + 34, g - 40, 2.6, DOT));
  o.push(circle(x + 28, g - 17, 1.9, DOT));
  // shell with spiral
  const cx = x - 4, cy = g - 30;
  o.push(circle(cx, cy, 22, W));
  o.push(path(['M', [cx + 1, cy + 1], 'Q', [cx + 6, cy - 3], [cx + 1, cy - 7], 'Q', [cx - 7, cy - 9], [cx - 9, cy + 1], 'Q', [cx - 9, cy + 12], [cx + 3, cy + 13],
    'Q', [cx + 16, cy + 11], [cx + 16, cy - 2]]));
  return o.join('');
}

/** "Equal" or "not equal" sign at (x,y). */
function equals(x, y, w = 18, not = false) {
  const sw = 'stroke-width="5"';
  return line(x - w / 2, y - 6, x + w / 2, y - 6, sw) + line(x - w / 2, y + 6, x + w / 2, y + 6, sw) +
    (not ? line(x + 6, y - 14, x - 6, y + 14, sw) : '');
}

// ─────────────────────────── drawings ───────────────────────────

const S = {};

// --- emotions (big faces, one extra cue each) ---
S.felice = head({ x: 50, y: 48, r: 36, expr: 'very-happy' }) + sparkle(17, 84, 7) + sparkle(83, 84, 7);
S.triste = head({ x: 50, y: 52, r: 37, expr: 'sad' }) + drop(30, 66, 11, { filled: true });
S.arrabbiato = (() => {
  // angry face with steam puffs blowing out of both sides of the head
  const hx = 50, hy = 58, r = 27;
  // "fumo dalle orecchie": a puff at ear level on each side, plus two short motion strokes
  const steam = s => puff(hx + s * (r + 7.5), hy - 22, 0.62) + line(hx + s * (r - 1), hy - 9, hx + s * (r + 4.5), hy - 14) + line(hx + s * (r + 2.5), hy - 1, hx + s * (r + 9), hy - 3);
  return head({ x: hx, y: hy, r, expr: 'angry' }) + steam(-1) + steam(1);
})();
S.spaventato = head({ x: 50, y: 54, r: 31, expr: 'scared' }) + motionLines(50, 54, { kind: 'shake', w: 36, n: 2 });
S.calmo = (() => {
  // child sitting cross-legged calmly with hands resting on knees + gentle slow waves
  const legPath = d => path(['M', [50 - d * 7, 74], 'Q', [50 - d * 24, 78], [50 - d * 22, 85], 'Q', [50 - d * 19, 89], [50 + d * 2, 87]], 'stroke-width="13"');
  const legPathW = d => path(['M', [50 - d * 7, 74], 'Q', [50 - d * 24, 78], [50 - d * 22, 85], 'Q', [50 - d * 19, 89], [50 + d * 2, 87]], 'stroke="#fff" stroke-width="6"');
  const legs = legPath(1) + legPath(-1) + legPathW(1) + legPathW(-1);
  const armPts = [[[39, 55], [30, 66], [30, 77]], [[61, 55], [70, 66], [70, 77]]];
  const handDots = [[30, 77], [70, 77]];
  const arms = armPts.map(p => polyline(p, 'stroke-width="11"')).join('') +
    handDots.map(([x, y]) => polyline([[x, y], [x + 0.1, y]], 'stroke-width="13"')).join('') +
    armPts.map(p => polyline(p, 'stroke="#fff" stroke-width="4"')).join('') +
    handDots.map(([x, y]) => polyline([[x, y], [x + 0.1, y]], 'stroke="#fff" stroke-width="6"')).join('');
  const torso = path(['M', [39, 75], 'L', [37, 56], 'Q', [37, 51], [43, 51], 'L', [57, 51], 'Q', [63, 51], [63, 56], 'L', [61, 75], 'Z'], W);
  const wave = (x, y, s) => path(['M', [x, y], 'Q', [x + s * 6, y - 4], [x + s * 12, y], 'Q', [x + s * 15, y + 2], [x + s * 18, y]]);
  return line(18, GROUND, 82, GROUND) + legs + torso + arms + head({ x: 50, y: 31, r: 16.5, expr: 'calm', hair: 'short' }) +
    wave(8, 34, 1) + wave(10, 46, 1) + wave(92, 34, -1) + wave(90, 46, -1);
})();
S.stanco = (() => {
  // tired face + nearly empty battery
  const bx = 32, by = 80;
  return head({ x: 50, y: 42, r: 30, expr: 'tired' }) +
    rect(bx, by, 34, 13, 3, W) + rect(bx + 34, by + 3.5, 4, 6, 1, K) + rect(bx + 4, by + 3.5, 6, 6, 1, DOT);
})();
S.annoiato = (() => {
  // bored face + a speech bubble holding only "..." (nothing to do)
  const o = [head({ x: 42, y: 60, r: 31, expr: 'bored' })];
  o.push(speechBubble2(72, 26, 36, 20));
  for (const dx of [-9, 0, 9]) o.push(circle(72 + dx, 26, 2.8, DOT));
  return o.join('');
})();
S.preoccupato = (() => {
  // worried face thinking a tangled scribble ("i pensieri aggrovigliati")
  const bx = 70, by = 24;
  const knot = path(['M', [bx - 13, by + 4], 'C', [bx - 12, by - 9], [bx - 3, by - 9], [bx - 4, by], 'C', [bx - 5, by + 8], [bx - 14, by + 4], [bx - 8, by - 3],
    'C', [bx - 2, by - 10], [bx + 8, by - 8], [bx + 5, by + 2], 'C', [bx + 3, by + 9], [bx - 5, by + 6], [bx + 1, by - 2],
    'C', [bx + 6, by - 8], [bx + 15, by - 4], [bx + 13, by + 5]], 'stroke-width="3"');
  return head({ x: 34, y: 66, r: 27, expr: 'worried' }) + thoughtBubble(bx, by, 40, 30, { tail: 'left' }) + knot;
})();
S.sorpreso = head({ x: 44, y: 54, r: 33, expr: 'surprised' }) + excl(86, 46, 34);
S.confuso = head({ x: 44, y: 56, r: 33, expr: 'confused' }) + questionMark(84, 38, 30);
S.schifo = (() => {
  // "bleah" face turned away from a stinky sock (stink lines + a fly)
  const o = [head({ x: 34, y: 42, r: 28, expr: 'disgusted', look: -0.1 })];
  o.push(path(['M', [70, 56], 'L', [86, 56], 'L', [86, 80], 'Q', [86, 91], [75, 91], 'L', [60, 91], 'Q', [52, 91], [52, 84], 'Q', [52, 77], [60, 77], 'L', [70, 77], 'Z'], W));
  o.push(line(70, 62, 86, 62));
  o.push(stink(70, 48, 18), stink(78, 46, 22), stink(86, 48, 18));
  o.push(fly(68, 17, 1.3));
  return o.join('');
})();
S.timido = (() => {
  // a blushing child peeking out from behind the edge of a door: half of the
  // face and the fingertips gripping the door edge are all we see
  const o = [head({ x: 44, y: 46, r: 30, expr: 'shy', look: -0.16, hair: 'short' })];
  o.push(rect(56, 6, 34, 88, 2, W), rect(64, 16, 18, 28, 1), rect(64, 56, 18, 28, 1));
  for (let i = 0; i < 4; i++) o.push(rect(50, 66 + i * 6.2, 11, 6.2, 3.1, W));
  return o.join('');
})();
S.coraggioso = (() => {
  const o = { child: true, scale: 1.18, arms: 'hips', expr: 'happy', hair: 'short' };
  const p = personPoints(o);
  const y0 = p.chest.y - 8, y1 = p.ground - 14;
  const cape = path(['M', [38, y0], 'Q', [26, y1 - 18], [16, y1], 'Q', [24, y1 - 4], [30, y1 + 2], 'Q', [40, y1 - 4], [50, y1],
    'Q', [60, y1 - 4], [70, y1 + 2], 'Q', [76, y1 - 4], [84, y1], 'Q', [74, y1 - 18], [62, y0], 'Z'], W);
  return cape + person(o) + star(p.chest.x, p.chest.y + 4, 7, { filled: true });
})();
S.paura = (() => {
  // scared child with both hands raised clearly beside the cheeks + trembling lines
  const legPts = [[[45, 72], [44, 88], [40, 88]], [[55, 72], [56, 88], [60, 88]]];
  const legs = legPts.map(p => polyline(p, 'stroke-width="12"')).join('') +
    legPts.map(p => polyline(p, 'stroke="#fff" stroke-width="5"')).join('');
  const armPts = [[[38, 53], [24, 60], [29, 43]], [[62, 53], [76, 60], [71, 43]]];
  const handDots = [[29, 43], [71, 43]];
  const arms = armPts.map(p => polyline(p, 'stroke-width="11"')).join('') +
    handDots.map(([x, y]) => polyline([[x, y], [x + 0.1, y]], 'stroke-width="13.5"')).join('') +
    armPts.map(p => polyline(p, 'stroke="#fff" stroke-width="4"')).join('') +
    handDots.map(([x, y]) => polyline([[x, y], [x + 0.1, y]], 'stroke="#fff" stroke-width="6.5"')).join('');
  const torso = path(['M', [39, 73], 'L', [37, 54], 'Q', [37, 49], [43, 49], 'L', [57, 49], 'Q', [63, 49], [63, 54], 'L', [61, 73], 'Z'], W);
  return legs + torso + head({ x: 50, y: 30, r: 15.5, expr: 'scared', hair: 'curly' }) + arms +
    motionLines(50, 30, { kind: 'shake', w: 28, n: 2 }) + motionLines(50, 74, { kind: 'shake', w: 20, n: 1 });
})();
S.malato = (() => {
  // sick child propped up in bed under a cozy folded blanket (distinct from febbre & benda)
  const o = [];
  // bed headboard and side posts
  o.push(rect(12, 16, 76, 70, 10, W));
  o.push(line(17, 86, 17, GROUND), line(83, 86, 83, GROUND));
  // wide fluffy pillow behind head (sweat drop stays cleanly inside the white pillow)
  o.push(path(['M', [19, 63], 'Q', [16, 36], [28, 30], 'Q', [50, 26], [72, 30], 'Q', [84, 36], [81, 63], 'Z'], W));
  // sick child's head (large and readable)
  o.push(head({ x: 50, y: 46, r: 18.5, expr: 'sick', hair: 'short' }));
  // cozy blanket pulled up to chin/shoulders with clean folded cuff
  o.push(rect(12, 64, 76, 22, 5, W));
  o.push(line(12, 72, 88, 72));
  return o.join('');
})();

// --- body sensations (nouns) ---
S.fame = (() => {
  // a face that wants food (sad brows, open mouth, drool) above an EMPTY
  // plate with fork and knife: "the plate is empty and I want to eat"
  const hx = 50, hy = 30, r = 23;
  const o = [head({ x: hx, y: hy, r, expr: 'none' })];
  const ey = hy - 1;
  o.push(path(['M', [hx - 14, ey - 6], 'Q', [hx - 9, ey - 8], [hx - 5, ey - 11]]), path(['M', [hx + 14, ey - 6], 'Q', [hx + 9, ey - 8], [hx + 5, ey - 11]]));
  o.push(circle(hx - 8, ey, 2.4, DOT), circle(hx + 8, ey, 2.4, DOT));
  o.push(ellipse(hx, hy + 11, 6.5, 5, K), drop(hx + 9, hy + 19, 7, { filled: true }));
  const px = 50, py = 73;
  o.push(ellipse(px, py, 22, 16, W), ellipse(px, py, 13, 9));
  // fork (left) and knife (right)
  o.push(line(17, 62, 17, 91), path(['M', [12, 56], 'L', [12, 64], 'Q', [17, 70], [22, 64], 'L', [22, 56]]), line(17, 56, 17, 63));
  o.push(path(['M', [83, 91], 'L', [83, 56], 'Q', [90, 62], [89, 75], 'L', [83, 75]]));
  return o.join('');
})();
S.sete = (() => {
  // thirsty face with tongue out + glass of water
  const hx = 36, hy = 46, r = 26;
  const o = [head({ x: hx, y: hy, r, expr: 'none' })];
  const ey = hy - 1, my = hy + 11;
  o.push(`<g stroke-width="3">`,
    path(['M', [hx - 14, ey - 9], 'Q', [hx - 9, ey - 10], [hx - 4, ey - 12]]), path(['M', [hx + 14, ey - 9], 'Q', [hx + 9, ey - 10], [hx + 4, ey - 12]]),
    '</g>',
    circle(hx - 9, ey, 2.6, DOT), circle(hx + 9, ey, 2.6, DOT),
    ellipse(hx, my, 8, 5, K),
    path(['M', [hx - 5.5, my + 3], 'L', [hx - 5.5, my + 11], 'Q', [hx, my + 18], [hx + 5.5, my + 11], 'L', [hx + 5.5, my + 3]], W),
    line(hx, my + 6, hx, my + 11, 'stroke-width="2"'));
  // glass
  const gx0 = 64, gx1 = 88, gt = 46, gb = 90;
  o.push(path(['M', [gx0, gt], 'L', [gx0 + 3, gb], 'L', [gx1 - 3, gb], 'L', [gx1, gt]]));
  o.push(path(['M', [gx0 + 1.4, 62], 'Q', [gx0 + 7, 59], [76, 62], 'T', [gx1 - 1.4, 62]]));
  o.push(drop(76, 30, 13, { filled: true }));
  return o.join('');
})();
S.sonno = (() => {
  // sleepy face nestled on a wide plump pillow with pinched corners + ZZZ rising
  const pillow = path(['M', [10, 62], 'Q', [24, 65], [44, 65], 'Q', [64, 65], [78, 62],
    'Q', [74, 75], [78, 89], 'Q', [62, 86], [44, 86], 'Q', [24, 86], [10, 89], 'Q', [14, 75], [10, 62], 'Z'], W);
  return pillow + head({ x: 43, y: 57, r: 24, expr: 'sleepy' }) + zzz(64, 38, 25);
})();
S.nausea = (() => {
  // "I'm going to throw up": squeezed eyes, puffed cheeks, a hand pressed
  // over the mouth, cold sweat
  const hx = 48, hy = 46, r = 35, ey = hy - 3;
  const o = [head({ x: hx, y: hy, r, expr: 'none' })];
  o.push(path(['M', [hx - 23, ey - 11], 'Q', [hx - 16, ey - 13], [hx - 9, ey - 18]]), path(['M', [hx + 23, ey - 11], 'Q', [hx + 16, ey - 13], [hx + 9, ey - 18]]));
  o.push(polyline([[hx - 20, ey - 5], [hx - 10, ey], [hx - 20, ey + 5]]), polyline([[hx + 20, ey - 5], [hx + 10, ey], [hx + 20, ey + 5]]));
  o.push(hand({ x: hx + 7, y: hy + 23, size: 38, rot: -90 }));
  o.push(drop(hx + 38, hy - 12, 10), drop(hx - 38, hy - 4, 8));
  return o.join('');
})();
S.prurito = (() => {
  // a forearm with itchy spots; a hand above scratches it with its fingertips
  const o = [];
  o.push(tube([[18, 80], [84, 70]], 17));
  for (const [x, y] of [[24, 78], [30, 82], [60, 74], [72, 71], [66, 77], [33, 75]]) o.push(circle(x, y, 2.3, DOT));
  o.push(hand({ x: 42, y: 36, size: 52, rot: 180 }));
  // scratching: little zigzags on both sides of the fingertips
  const zz = (x, y, s) => polyline([[x, y - 9], [x + s * 5, y - 4], [x, y + 1], [x + s * 5, y + 6]], 'stroke-width="3"');
  o.push(zz(20, 56, -1), zz(13, 56, -1), zz(64, 56, 1), zz(71, 56, 1));
  return o.join('');
})();

// --- qualities (adjectives) ---
S.grande = circle(50, 58, 24, W) + arrow(78, 58, 93, 58, { size: 7 }) + arrow(22, 58, 7, 58, { size: 7 }) +
  arrow(50, 30, 50, 14, { size: 7 }) + line(8, 90, 92, 90);
S.piccolo = circle(50, 82, 8, W) + arrow(10, 82, 32, 82, { size: 7 }) + arrow(90, 82, 68, 82, { size: 7 }) +
  arrow(50, 40, 50, 64, { size: 7 }) + line(8, 92, 92, 92);
S.buono = head({ x: 40, y: 54, r: 29, expr: 'happy' }) + heart(78, 30, 24, { filled: true }) + sparkle(79, 68, 7);
S.cattivo = (() => {
  // playful, non-scary "monello / naughty": grumpy child kicking over a tower of blocks
  const o = [line(14, GROUND, 86, GROUND)];
  // child at x=30, facing right, left leg planted, right leg kicking forward into the tower
  const legPts = [[[26, 68], [24, 88], [28, 88]], [[34, 68], [54, 74], [57, 70]]];
  o.push(legPts.map(p => polyline(p, 'stroke-width="11.5"')).join('') +
    legPts.map(p => polyline(p, 'stroke="#fff" stroke-width="4.5"')).join(''));
  const armPts = [[[22, 53], [14, 60], [21, 66]], [[38, 53], [46, 58], [39, 65]]];
  const torso = path(['M', [21, 69], 'L', [19, 53], 'Q', [19, 48], [25, 48], 'L', [35, 48], 'Q', [41, 48], [41, 53], 'L', [39, 69], 'Z'], W);
  o.push(armPts.map(p => polyline(p, 'stroke-width="10"')).join('') +
    armPts.map(p => polyline(p, 'stroke="#fff" stroke-width="3.5"')).join(''));
  o.push(torso, head({ x: 30, y: 31, r: 14.5, expr: 'angry', hair: 'short', look: 0.14 }));
  // block tower being knocked over right where the foot kicks
  o.push(rect(59, GROUND - 15, 15, 15, 2, W));
  o.push(path(['M', [65, 62], 'L', [79, 65], 'L', [76, 79], 'L', [62, 76], 'Z'], W));
  o.push(path(['M', [74, 41], 'L', [87, 36], 'L', [92, 49], 'L', [79, 54], 'Z'], W));
  // crisp little motion lines showing the blocks flying
  o.push(path(['M', [59, 53], 'Q', [64, 45], [70, 42]]), path(['M', [63, 58], 'Q', [67, 52], [72, 49]]));
  return o.join('');
})();
S.bello = flower(50) + sparkle(18, 36, 8) + sparkle(82, 40, 7) + sparkle(80, 66, 5);
S.brutto = flower(40, true) + fly(18, 30, 1.3);
S.nuovo = shirt(46, 22, 66, 62) + (() => {
  // price tag hanging from the sleeve + sparkles
  return line(76, 36, 82, 50) + path(['M', [76, 50], 'L', [88, 50], 'L', [90, 66], 'L', [82, 72], 'L', [74, 66], 'Z'], W) + circle(82, 56, 2, DOT);
})() + sparkle(14, 74, 7) + sparkle(46, 54, 8);
S.vecchio = shirt(50, 22, 66, 62) + (() => {
  const o = [];
  o.push(rect(54, 54, 16, 16, 1, W));
  o.push(path(['M', [57, 57], 'L', [67, 67]], 'stroke-dasharray="2 4"'));
  o.push(ellipse(38, 46, 3.5, 2.5, K), ellipse(42, 70, 2.5, 3.5, K));
  // ragged hem
  o.push(path(['M', [30, 84], 'L', [34, 88], 'L', [38, 84], 'L', [42, 88], 'L', [46, 84]], W));
  return o.join('');
})();
S.pulito = hand({ x: 46, y: 54, size: 66 }) + sparkle(80, 32, 9) + sparkle(16, 30, 7) + sparkle(82, 70, 6);
S.sporco = hand({ x: 46, y: 54, size: 66 }) + (() => {
  const blob = (x, y, s) => path(['M', [x - 4 * s, y - 2 * s], 'Q', [x - 3 * s, y - 5 * s], [x, y - 4 * s], 'Q', [x + 4 * s, y - 5 * s], [x + 4 * s, y - 1 * s],
    'Q', [x + 5 * s, y + 3 * s], [x + 1 * s, y + 4 * s], 'Q', [x - 4 * s, y + 5 * s], [x - 4 * s, y - 2 * s], 'Z'], DOT);
  return blob(44, 58, 1.3) + blob(36, 36, 0.9) + blob(56, 70, 0.8) + blob(54, 42, 0.7) + fly(79, 28, 1.2) + fly(80, 64, 1.2);
})();
S.bagnato = (() => {
  const o = { child: true, scale: 1.12, arms: 'down', expr: 'surprised', hair: 'short' };
  const p = personPoints(o);
  const hx = p.head.x, hy = p.head.y, hr = p.head.r;
  const D = (x, y, s = 9) => drop(x, y, s, { filled: true });
  return ellipse(50, GROUND - 1, 38, 4.5) + person(o) +
    // dripping from both sides of the hair and from the hands
    D(hx - hr - 9, hy - 8, 8) + D(hx + hr + 9, hy - 8, 8) +
    D(hx - hr - 9, hy + 6) + D(hx + hr + 9, hy + 6) + D(hx - hr - 13, hy + 22, 8) + D(hx + hr + 13, hy + 22, 8) +
    D(p.hand.back.x - 2, p.hand.back.y + 9, 7) + D(p.hand.front.x + 2, p.hand.front.y + 9, 7);
})();
S.forte = (() => {
  const o = { child: true, scale: 1.12, arms: 'up', expr: 'very-happy', hair: 'short' };
  const p = personPoints(o);
  const y = Math.min(p.hand.front.y, p.hand.back.y) - 1;
  const bar = line(10, y, 90, y) + rect(8, y - 13, 9, 26, 3, W) + rect(83, y - 13, 9, 26, 3, W) + rect(17, y - 9, 6, 18, 2, W) + rect(77, y - 9, 6, 18, 2, W);
  return person({ ...o, prop: bar });
})();
S.caldo = thermometer(34, 18, 78, 26) + sun(70, 44, 12) + path(['M', [62, 80], 'Q', [58, 74], [62, 68]]) + path(['M', [72, 82], 'Q', [68, 76], [72, 70]]) + path(['M', [82, 80], 'Q', [78, 74], [82, 68]]);
S.freddo = thermometer(34, 18, 78, 66) + snowflake(70, 50, 20);
S.veloce = rocket(54, 50, 1.0) + line(6, 40, 12, 40) + line(6, 60, 12, 60) + line(8, 30, 20, 30) + line(8, 70, 20, 70);
S.uguale = star(20, 52, 15) + star(80, 52, 15) + equals(50, 52);
S.diverso = star(20, 52, 15) + heart(80, 52, 30) + equals(50, 52, 18, true);
S.rumoroso = (() => {
  const o = { child: true, scale: 1.12, arms: ['ear', 'ear'], expr: 'pain', hair: 'short' };
  const p = personPoints(o);
  // jagged noise bolts radiating outside the covered ears
  const bolt = (x, y, s, dy) => polyline([[x, y + dy * 0.2], [x + s * 4, y - 3 + dy * 0.5], [x + s * 2, y + 1 + dy * 0.6], [x + s * 9, y + dy]], 'stroke-width="3.2"');
  const hy = p.head.y;
  return person(o) + [-1, 1].map(s => bolt(50 + s * 27, hy, s, -12) + bolt(50 + s * 29, hy + 4, s, 0) + bolt(50 + s * 27, hy + 8, s, 12)).join('');
})();
S.silenzioso = (() => {
  // wide-eyed friendly face going "shhh!" with a crisp vertical index finger on the lips
  const hx = 50, hy = 42, r = 31;
  const o = [head({ x: hx, y: hy, r, expr: 'none' })];
  const ey = hy - 3;
  // attentive open eyes + soft brows + small round "shhh" o-mouth
  o.push(circle(hx - 11.5, ey, 3.3, DOT), circle(hx + 11.5, ey, 3.3, DOT));
  o.push(path(['M', [hx - 17, ey - 10], 'Q', [hx - 11.5, ey - 13], [hx - 6, ey - 10]]),
    path(['M', [hx + 6, ey - 10], 'Q', [hx + 11.5, ey - 13], [hx + 17, ey - 10]]));
  o.push(ellipse(hx, hy + 13, 4.2, 5, W));
  // clean shushing hand: folded palm & curled fingers underneath, vertical index finger cleanly on top
  o.push(path(['M', [hx - 9, 92], 'L', [hx - 9, 77], 'Q', [hx - 11, 71], [hx - 5, 70], 'L', [hx + 9, 70],
    'Q', [hx + 15, 70], [hx + 15, 76], 'L', [hx + 13, 86], 'Q', [hx + 11, 90], [hx + 7, 90], 'L', [hx + 7, 92]], W));
  // two tidy curled fingers beside the index finger
  o.push(rect(hx + 4, 69, 11, 7.8, 3.8, W), rect(hx + 4, 76.8, 9.8, 7.6, 3.7, W));
  // rounded tucked thumb on the left
  o.push(rect(hx - 10.5, 72, 7.5, 11, 3.7, W));
  // vertical index finger drawn LAST so it sits cleanly over the lips and hand
  o.push(rect(hx - 4.4, 47, 8.8, 29, 4.4, W));
  return o.join('');
})();
S.solo = (() => {
  // one child; the places of the others are only dashed outlines (nobody there)
  const o = { child: true, scale: 1.1, expr: 'sad', hair: 'short' };
  const ghost = x => circle(x, 52, 8) + path(['M', [x - 9, 90], 'L', [x - 9, 72], 'Q', [x - 9, 64], [x, 64], 'Q', [x + 9, 64], [x + 9, 72], 'L', [x + 9, 90]]);
  return `<g stroke-dasharray="5 5" stroke-width="2.6">` + ghost(14) + ghost(86) + '</g>' + person(o);
})();
S.pronto = (() => {
  // "Pronti, partenza, via!": eager child poised in sprint-ready stance behind a starting line + flag
  const o = [];
  // ground, dashed start line (x=66) & starting flag post (x=76) with clean separation
  o.push(line(8, GROUND, 92, GROUND));
  o.push(line(66, 56, 66, GROUND, 'stroke-dasharray="5 5"'));
  o.push(line(76, 22, 76, GROUND));
  o.push(path(['M', [76, 22], 'Q', [84, 20], [92, 24], 'L', [92, 38], 'Q', [84, 34], [76, 36], 'Z'], W));
  // runner child poised to spring forward (outlined tube limbs in kit style)
  const legPts = [[[30, 68], [20, 79], [14, 88], [18, 88]], [[39, 68], [50, 73], [46, 88], [51, 88]]];
  o.push(legPts.map(p => polyline(p, 'stroke-width="12"')).join('') +
    legPts.map(p => polyline(p, 'stroke="#fff" stroke-width="5"')).join(''));
  const backArm = polyline([[30, 53], [19, 56], [14, 49]], 'stroke-width="10.5"') +
    polyline([[30, 53], [19, 56], [14, 49]], 'stroke="#fff" stroke-width="3.5"');
  const torso = path(['M', [27, 69], 'L', [32, 49], 'Q', [34, 45], [40, 46], 'L', [48, 48], 'Q', [52, 50], [50, 55], 'L', [43, 70], 'Z'], W);
  const frontArm = polyline([[43, 54], [49, 62], [58, 55]], 'stroke-width="10.5"') +
    polyline([[43, 54], [49, 62], [58, 55]], 'stroke="#fff" stroke-width="3.5"');
  o.push(backArm, torso, head({ x: 43, y: 31, r: 14, expr: 'very-happy', hair: 'ponytail', look: 0.16, side: 1 }), frontArm);
  return o.join('');
})();

// --- adverbs, quantities, interjections ---
// bene / male: well-being states in the hairless face family (thumbs belong to va_bene),
// each paired with a bold round badge: check = bene, cross = male
const badge = (x, y, mark) => circle(x, y, 15.5, W) + (mark === 'check' ? check(x, y + 1, 17, { bold: true }) : cross(x, y, 13, { bold: true }));
S.bene = head({ x: 42, y: 48, r: 31, expr: 'happy' }) + badge(76, 74, 'check');
S.male_avv = head({ x: 42, y: 48, r: 31, expr: 'worried' }) + badge(76, 74, 'cross');
S.meglio = thumb(40, 48, 58) + arrow(80, 78, 80, 26, { size: 9 });
S.peggio = thumb(40, 54, 58, true) + arrow(80, 26, 80, 78, { size: 9 });
S.cosi_cosi = (() => {
  // "meh / so-so" face + horizontal palm-down wobbling hand + curved up/down wobble arrow
  const hx = 34, hy = 35, r = 23;
  const o = [head({ x: hx, y: hy, r, expr: 'none' })];
  const ey = hy - 2;
  o.push(circle(hx - 8, ey, 2.7, DOT), circle(hx + 8, ey, 2.7, DOT));
  o.push(line(hx - 12.5, ey - 8, hx - 3.5, ey - 8), path(['M', [hx + 3.5, ey - 8], 'Q', [hx + 8, ey - 11], [hx + 12.5, ey - 8]]));
  o.push(line(hx - 7.5, hy + 10.5, hx + 7.5, hy + 6.5));
  // clean palm-down hand seen from the side (tilted gently, subtle tucked thumb underneath)
  o.push(path(['M', [20, 74], 'L', [37, 71], 'Q', [45, 66], [56, 67], 'L', [71, 69], 'Q', [76, 70], [75.5, 74.5],
    'Q', [75, 78.5], [69, 78.5], 'L', [55, 78.5], 'Q', [51, 84], [44, 83.5], 'Q', [39, 83], [36, 82], 'L', [20, 83]], W));
  // one crisp curved vertical wobble arrow beside the fingertips (arcs outward along the rocking motion)
  o.push(curvedArrow(82, 57, 82, 89, { bend: 0.34, head: 'both', size: 7 }));
  return o.join('');
})();
S.piano_avv = snail(50);
S.piu = (() => {
  // concrete growth: 1 block -> upward arrow + bold '+' -> 4 stacked blocks
  const o = [line(8, GROUND, 92, GROUND)];
  o.push(rect(14, 75, 19, 17, 2.5, W));
  for (let i = 0; i < 4; i++) o.push(rect(65, 75 - i * 17, 19, 17, 2.5, W));
  o.push(arrow(37, 72, 59, 44, { size: 9 }));
  o.push(plusSign(34, 34, 22, { bold: true }));
  return o.join('');
})();
S.meno = (() => {
  // concrete decrease: 4 stacked blocks -> downward arrow + bold '-' -> 1 block
  const o = [line(8, GROUND, 92, GROUND)];
  for (let i = 0; i < 4; i++) o.push(rect(16, 75 - i * 17, 19, 17, 2.5, W));
  o.push(rect(67, 75, 19, 17, 2.5, W));
  o.push(arrow(41, 44, 63, 72, { size: 9 }));
  o.push(line(55, 34, 77, 34, 'stroke-width="5.5"'));
  return o.join('');
})();
S.molto = jar(24, 76, 30, 90) + balls([
  [33, 81], [50, 81], [67, 81],
  [41.5, 67], [58.5, 67],
  [33, 53], [50, 53], [67, 53],
  [41.5, 39], [58.5, 39]], 6.8);
S.poco = jar(24, 76, 30, 90) + balls([[42, 81], [58, 81]], 6.8);
S.troppo = jar(26, 74, 44, 90) + balls([
  [34.5, 81.5], [50, 81.5], [65.5, 81.5],
  [42, 69], [58, 69],
  [34.5, 56.5], [50, 56.5], [65.5, 56.5],
  [42, 44], [58, 44],
  [35, 32], [50, 32], [65, 32],
  [42.5, 20.5], [57.5, 20.5]], 6.2) +
  balls([[14, 62], [86, 66]], 6.0) + path(['M', [24, 38], 'Q', [15, 42], [14, 52]]) + path(['M', [76, 42], 'Q', [86, 46], [86, 56]]);
S.niente = jar(28, 72, 30, 90);
S.tutto = (() => {
  // sweeping circular arrow embracing 4 distinct shapes ("prende tutto dentro!")
  const cx = 50, cy = 52, r = 40;
  // nearly complete circle (gap at top-left before arrowhead pointing right at top)
  const loop = path(['M', [cx - 10, cy - r + 1.3], 'A', `${r} ${r} 0 1 0`, [cx + 4, cy - r + 0.2]]);
  const tip = polyline([[cx - 4, cy - r - 6], [cx + 5, cy - r + 0.2], [cx - 3, cy - r + 6.5]]);
  return loop + tip +
    star(36, 40, 10.5) +
    heart(64, 41, 19, { filled: true }) +
    rect(28, 57, 16, 16, 2.5, W) +
    circle(64, 65, 8.5, W);
})();
// 'ancora' and 'basta' are drawn by social.js (same lemma, same meaning): not duplicated here.

// ─────────────────────────── entries ───────────────────────────

// sentirsi — "how do I feel?": a child with hands on the tummy thinking of a happy and a sad face
S.sentirsi = (() => {
  const o = { x: 26, child: true, scale: 0.96, arms: 'hands-on-belly', expr: 'neutral', hair: 'short' };
  return person(o) + thoughtBubble(68, 35, 54, 38, { tail: 'left' }) +
    head({ x: 57, y: 35, r: 9.8, expr: 'happy' }) + head({ x: 79, y: 35, r: 9.8, expr: 'sad' });
})();

// comodo — a child relaxing back on a big soft sofa (front view), calm face, arms
// resting cozily ON the plush armrests, clear dangling legs & feet above the floor
S.comodo = (() => {
  const o = [];
  // backrest cushion
  o.push(rect(16, 22, 68, 44, 11, W));
  // sofa legs
  o.push(line(15, 78, 14, GROUND), line(85, 78, 86, GROUND));
  // child torso & calm head centered at x=50
  o.push(path(['M', [39, 65], 'L', [37, 50], 'Q', [37, 46], [42, 46], 'L', [58, 46], 'Q', [63, 46], [63, 50], 'L', [61, 65], 'Z'], W));
  o.push(head({ x: 50, y: 34, r: 12.5, expr: 'calm', hair: 'short' }));
  // plush seat cushion
  o.push(rect(18, 63, 64, 15, 6, W));
  // dangling legs & little shoes in front of seat cushion
  const shins = [[[43, 74], [43, 86]], [[57, 74], [57, 86]]];
  o.push(shins.map(p => polyline(p, 'stroke-width="11"')).join('') +
    shins.map(p => polyline(p, 'stroke="#fff" stroke-width="4"')).join(''));
  o.push(ellipse(41.5, 88.5, 5, 3, W), ellipse(58.5, 88.5, 5, 3, W));
  // plush armrests (safely inside 8..92)
  o.push(rect(8, 50, 15, 28, 7, W), rect(77, 50, 15, 28, 7, W));
  // relaxed arms with gently dipped elbows resting cozily ON TOP of the armrests
  const armPts = [[[38, 52], [30, 57], [17, 51]], [[62, 52], [70, 57], [83, 51]]];
  o.push(armPts.map(p => polyline(p, 'stroke-width="10.5"')).join('') +
    armPts.map(p => polyline(p, 'stroke="#fff" stroke-width="3.5"')).join(''));
  return o.join('');
})();

// gentile — a child gives a flower to a friend, a heart between them
S.gentile = (() => {
  const flower = (x, y, s) => [0, 72, 144, 216, 288].map(a => {
    const t = (a - 90) * Math.PI / 180;
    return circle(r1(x + Math.cos(t) * s * 0.55), r1(y + Math.sin(t) * s * 0.55), r1(s * 0.42), W);
  }).join('') + circle(x, y, r1(s * 0.36), K);
  const a = { x: 28, scale: 0.86, child: true, facing: 'right', arms: 'offer', hair: 'short', expr: 'very-happy' };
  const b = { x: 74, scale: 0.86, child: true, facing: 'left', hair: 'curly', expr: 'very-happy' };
  const pa = personPoints(a);
  const fx = r1(pa.hand.front.x + 3), fy = pa.hand.front.y;
  return person(b) + person({ ...a, prop: line(fx, fy, fx + 4, fy - 16) }) + flower(fx + 4, fy - 22, 9) + heart(52, 20, 13, { filled: true });
})();

/** Adjective forms helper (masc sing lemma + explicit forms). */
const adj = (ms, fs, mp, fp) => ({ ms, fs, mp, fp });

const ENTRIES = [
  // emotions (adjectives)
  { id: 'felice', lemma: 'felice', pos: 'adj', gender: 'm', synonyms: ['contento'], tags: ['allegro', 'gioia', 'emozioni'] },
  { id: 'triste', lemma: 'triste', pos: 'adj', gender: 'm', forms: adj('triste', 'triste', 'tristi', 'tristi'), tags: ['tristezza', 'emozioni'] },
  { id: 'arrabbiato', lemma: 'arrabbiato', pos: 'adj', gender: 'm', forms: adj('arrabbiato', 'arrabbiata', 'arrabbiati', 'arrabbiate'), tags: ['rabbia', 'emozioni'] },
  { id: 'spaventato', lemma: 'spaventato', pos: 'adj', gender: 'm', forms: adj('spaventato', 'spaventata', 'spaventati', 'spaventate'), tags: ['paura', 'emozioni'] },
  { id: 'calmo', lemma: 'calmo', pos: 'adj', gender: 'm', synonyms: ['tranquillo'], tags: ['rilassato', 'emozioni'] },
  { id: 'stanco', lemma: 'stanco', pos: 'adj', gender: 'm', forms: adj('stanco', 'stanca', 'stanchi', 'stanche'), tags: ['stanchezza'] },
  { id: 'annoiato', lemma: 'annoiato', pos: 'adj', gender: 'm', forms: adj('annoiato', 'annoiata', 'annoiati', 'annoiate'), tags: ['noia', 'emozioni'] },
  { id: 'preoccupato', lemma: 'preoccupato', pos: 'adj', gender: 'm', forms: adj('preoccupato', 'preoccupata', 'preoccupati', 'preoccupate'), tags: ['ansia', 'emozioni'] },
  { id: 'sorpreso', lemma: 'sorpreso', pos: 'adj', gender: 'm', forms: adj('sorpreso', 'sorpresa', 'sorpresi', 'sorprese'), tags: ['stupito', 'emozioni'] },
  { id: 'confuso', lemma: 'confuso', pos: 'adj', gender: 'm', forms: adj('confuso', 'confusa', 'confusi', 'confuse'), tags: ['non capisco', 'emozioni'] },
  { id: 'coraggioso', lemma: 'coraggioso', pos: 'adj', gender: 'm', forms: adj('coraggioso', 'coraggiosa', 'coraggiosi', 'coraggiose'), tags: ['coraggio', 'eroe'] },
  { id: 'timido', lemma: 'timido', pos: 'adj', gender: 'm', forms: adj('timido', 'timida', 'timidi', 'timide'), tags: ['vergogna', 'emozioni'] },
  { id: 'malato', lemma: 'malato', pos: 'adj', gender: 'm', forms: adj('malato', 'malata', 'malati', 'malate'), tags: ['febbre', 'ospedale'] },

  // sensations (nouns: "ho paura", "ho fame", …)
  { id: 'paura', lemma: 'paura', pos: 'noun', gender: 'f', countable: false, tags: ['spavento', 'emozioni'] },
  { id: 'fame', lemma: 'fame', pos: 'noun', gender: 'f', countable: false, tags: ['mangiare', 'cibo'] },
  { id: 'sete', lemma: 'sete', pos: 'noun', gender: 'f', countable: false, tags: ['bere', 'acqua'] },
  { id: 'sonno', lemma: 'sonno', pos: 'noun', gender: 'm', countable: false, tags: ['dormire', 'stanco'] },
  { id: 'nausea', lemma: 'nausea', pos: 'noun', gender: 'f', countable: false, tags: ['vomito', 'mal di pancia'] },
  { id: 'prurito', lemma: 'prurito', pos: 'noun', gender: 'm', countable: false, tags: ['grattare', 'pelle'] },
  { id: 'schifo', lemma: 'schifo', pos: 'noun', gender: 'm', countable: false, tags: ['disgusto', 'bleah'] },

  // qualities
  { id: 'grande', lemma: 'grande', pos: 'adj', gender: 'm', forms: adj('grande', 'grande', 'grandi', 'grandi'), tags: ['grosso'] },
  { id: 'piccolo', lemma: 'piccolo', pos: 'adj', gender: 'm', forms: adj('piccolo', 'piccola', 'piccoli', 'piccole'), tags: ['piccino'] },
  { id: 'buono', lemma: 'buono', pos: 'adj', gender: 'm', forms: adj('buono', 'buona', 'buoni', 'buone'), tags: ['bravo', 'gentile'] },
  { id: 'cattivo', lemma: 'cattivo', pos: 'adj', gender: 'm', forms: adj('cattivo', 'cattiva', 'cattivi', 'cattive'), tags: ['monello'] },
  { id: 'bello', lemma: 'bello', pos: 'adj', gender: 'm', forms: adj('bello', 'bella', 'belli', 'belle'), tags: ['carino'] },
  { id: 'brutto', lemma: 'brutto', pos: 'adj', gender: 'm', forms: adj('brutto', 'brutta', 'brutti', 'brutte') },
  { id: 'nuovo', lemma: 'nuovo', pos: 'adj', gender: 'm', forms: adj('nuovo', 'nuova', 'nuovi', 'nuove') },
  { id: 'vecchio', lemma: 'vecchio', pos: 'adj', gender: 'm', forms: adj('vecchio', 'vecchia', 'vecchi', 'vecchie'), tags: ['usato'] },
  { id: 'pulito', lemma: 'pulito', pos: 'adj', gender: 'm', forms: adj('pulito', 'pulita', 'puliti', 'pulite'), tags: ['igiene'] },
  { id: 'sporco', lemma: 'sporco', pos: 'adj', gender: 'm', forms: adj('sporco', 'sporca', 'sporchi', 'sporche'), tags: ['igiene'] },
  { id: 'bagnato', lemma: 'bagnato', pos: 'adj', gender: 'm', forms: adj('bagnato', 'bagnata', 'bagnati', 'bagnate'), tags: ['acqua'] },
  { id: 'forte', lemma: 'forte', pos: 'adj', gender: 'm', forms: adj('forte', 'forte', 'forti', 'forti'), tags: ['forza'] },
  { id: 'caldo', lemma: 'caldo', pos: 'adj', gender: 'm', forms: adj('caldo', 'calda', 'caldi', 'calde'), tags: ['ho caldo', 'sole'] },
  { id: 'freddo', lemma: 'freddo', pos: 'adj', gender: 'm', forms: adj('freddo', 'fredda', 'freddi', 'fredde'), tags: ['ho freddo', 'neve'] },
  { id: 'veloce', lemma: 'veloce', pos: 'adj', gender: 'm', forms: adj('veloce', 'veloce', 'veloci', 'veloci'), tags: ['presto'] },
  { id: 'uguale', lemma: 'uguale', pos: 'adj', gender: 'm', forms: adj('uguale', 'uguale', 'uguali', 'uguali'), tags: ['stesso'] },
  { id: 'diverso', lemma: 'diverso', pos: 'adj', gender: 'm', forms: adj('diverso', 'diversa', 'diversi', 'diverse'), tags: ['differente'] },
  { id: 'rumoroso', lemma: 'rumoroso', pos: 'adj', gender: 'm', forms: adj('rumoroso', 'rumorosa', 'rumorosi', 'rumorose'), tags: ['rumore', 'chiasso'] },
  { id: 'silenzioso', lemma: 'silenzioso', pos: 'adj', gender: 'm', forms: adj('silenzioso', 'silenziosa', 'silenziosi', 'silenziose'), tags: ['silenzio', 'zitto'] },
  { id: 'solo', lemma: 'solo', pos: 'adj', gender: 'm', forms: adj('solo', 'sola', 'soli', 'sole'), tags: ['da solo'] },
  { id: 'pronto', lemma: 'pronto', pos: 'adj', gender: 'm', forms: adj('pronto', 'pronta', 'pronti', 'pronte') },

  // adverbs, quantities, interjections
  { id: 'bene', lemma: 'bene', pos: 'adv', tags: ['ok', 'sto bene'] },
  { id: 'male_avv', lemma: 'male', pos: 'adv', tags: ['sto male'] },
  { id: 'meglio', lemma: 'meglio', pos: 'adv', tags: ['sto meglio'] },
  { id: 'peggio', lemma: 'peggio', pos: 'adv', tags: ['sto peggio'] },
  { id: 'cosi_cosi', lemma: 'così così', pos: 'adv', tags: ['insomma'] },
  { id: 'piano_avv', lemma: 'piano', pos: 'adv', synonyms: ['lentamente'], tags: ['lento', 'adagio'] },
  { id: 'piu', lemma: 'più', pos: 'adv', tags: ['ancora di più'] },
  { id: 'meno', lemma: 'meno', pos: 'adv' },
  { id: 'molto', lemma: 'molto', pos: 'adj', gender: 'm', forms: adj('molto', 'molta', 'molti', 'molte'), synonyms: [], tags: ['tanto'] },
  { id: 'poco', lemma: 'poco', pos: 'adj', gender: 'm', forms: adj('poco', 'poca', 'pochi', 'poche'), tags: ['un po\''] },
  { id: 'troppo', lemma: 'troppo', pos: 'adj', gender: 'm', forms: adj('troppo', 'troppa', 'troppi', 'troppe') },
  { id: 'tutto', lemma: 'tutto', pos: 'adj', gender: 'm', forms: adj('tutto', 'tutta', 'tutti', 'tutte') },
  { id: 'niente', lemma: 'niente', pos: 'pronoun', synonyms: ['nulla'] },
  { id: 'comodo', lemma: 'comodo', pos: 'adj', gender: 'm', tags: ['comoda', 'morbido', 'rilassato', 'divano'] },
  { id: 'gentile', lemma: 'gentile', pos: 'adj', gender: 'm', forms: adj('gentile', 'gentile', 'gentili', 'gentili'), synonyms: ['carino'], tags: ['buono', 'bravo'] },
  // "mi sento bene/male": the reflexive twin of verbs/sentire (ear). The grammar prefers this entry
  // after a clitic of the verb's own person (rule R14).
  { id: 'sentirsi', lemma: 'sentire', pos: 'verb', reflexive: true, aux: 'essere', synonyms: ['sentirsi'], tags: ['come mi sento', 'come stai', 'emozioni'] },
];

export default ENTRIES.map(e => {
  if (!S[e.id]) throw new Error(`feelings: missing drawing for ${e.id}`);
  const out = { ...e, category: CAT, svg: S[e.id] };
  if (out.synonyms && !out.synonyms.length) delete out.synonyms;
  return out;
});
