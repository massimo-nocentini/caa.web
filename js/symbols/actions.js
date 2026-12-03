// Category "actions" (Azioni): everyday physical actions of a child in hospital.
// Every drawing is original line art built with the shared kit (./kit.js), in the
// 0..100 viewBox, black & white, inherited stroke 3.5. Grammar markers (tense
// arrows, negation bar) are added by js/render/symbol.js, never drawn here.
import {
  GROUND, STROKE, r1, path, circle, ellipse, line, polyline, rect,
  person, personPoints, head, hand, arrow, curvedArrow, motionLines, soundWaves,
  heart, drop, zzz, sparkle, house, bed, bedPoints, chair,
} from './kit.js';

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';

// ─────────────────────────── local helpers ───────────────────────────

/** Rotate markup around (x, y) — rotation is the only transform the style allows. */
const rotate = (svg, a, x, y) => `<g transform="rotate(${r1(a)} ${r1(x)} ${r1(y)})">${svg}</g>`;

/** Map local points (object drawn along +x) to global: origin (x,y), angle a (deg). */
function place(pts, x, y, a = 0) {
  const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  return pts.map(([lx, ly]) => [x + c * lx - s * ly, y + s * lx + c * ly]);
}
/** Closed polygon path from points. */
const poly = (pts, attrs = W) => path(['M', ...pts.flatMap((p, i) => (i ? ['L', p] : [p])), 'Z'], attrs);

/** Outlined limb "tube" (same recipe as the kit: black pass + white pass). */
function tube(pts, w) {
  return polyline(pts, `stroke-width="${r1(w + 2 * STROKE)}"`) + polyline(pts, `stroke="#fff" stroke-width="${r1(w)}"`);
}
/** Arm width of a figure (same formula as the kit). */
const armW = o => Math.max(2.2, (o.child ? 3.6 : 4) * (o.scale ?? 1));
/** A hand (round tube end) at (x,y) for a figure with options o: redraw it over held objects. */
const handDot = (x, y, o) => tube([[x, y], [x + 0.05, y]], armW(o) * 1.45);

/** Pencil with the tip at (x,y), body going towards angle a (deg), length len, width w. */
function pencil(x, y, a, len = 40, w = 8) {
  const h = w / 2;
  const body = place([[9, -h], [len, -h], [len, h], [9, h]], x, y, a);
  const cone = place([[0, 0], [9, -h], [9, h]], x, y, a);
  const lead = place([[0, 0], [3.2, -h * 0.36], [3.2, h * 0.36]], x, y, a);
  const band = place([[len - 7, -h], [len - 7, h]], x, y, a);
  return poly(body) + poly(cone) + poly(lead, K) + line(...band[0], ...band[1]);
}

/** Music note (quaver) with its head at (x,y), size ≈ height. */
function note(x, y, size = 22) {
  const s = size;
  return rotate(ellipse(x, y, s * 0.24, s * 0.17, K), -22, x, y) +
    line(x + s * 0.21, y - s * 0.06, x + s * 0.21, y - s * 0.86) +
    path(['M', [x + s * 0.21, y - s * 0.86], 'Q', [x + s * 0.26, y - s * 0.6], [x + s * 0.56, y - s * 0.48]]);
}
/** Two beamed notes, heads at (x,y) and (x+dx, y). */
function notes2(x, y, size = 22, dx = 18) {
  const s = size;
  return rotate(ellipse(x, y, s * 0.24, s * 0.17, K), -22, x, y) + rotate(ellipse(x + dx, y - 4, s * 0.24, s * 0.17, K), -22, x + dx, y - 4) +
    line(x + s * 0.21, y - s * 0.06, x + s * 0.21, y - s * 0.86) + line(x + dx + s * 0.21, y - 4 - s * 0.06, x + dx + s * 0.21, y - 4 - s * 0.86) +
    poly([[x + s * 0.21, y - s * 0.86], [x + dx + s * 0.21, y - 4 - s * 0.86], [x + dx + s * 0.21, y - 4 - s * 0.66], [x + s * 0.21, y - s * 0.66]], K);
}

/** Ball with two seams. */
const ball = (x, y, r) => circle(x, y, r, W) +
  path(['M', [x - r * 0.95, y - r * 0.25], 'Q', [x, y + r * 0.3], [x + r * 0.95, y - r * 0.25]]) +
  path(['M', [x - r * 0.3, y - r * 0.95], 'Q', [x + r * 0.25, y], [x - r * 0.3, y + r * 0.95]]);

/** Round cough puff (union of three circles, outline only on the outside), centred at (x,y), size s. */
function puff(x, y, s) {
  const c = [[x - s * 0.42, y + s * 0.1, s * 0.36], [x + s * 0.02, y - s * 0.12, s * 0.46], [x + s * 0.44, y + s * 0.12, s * 0.34]];
  return c.map(([a, b, r]) => circle(a, b, r)).join('') + c.map(([a, b, r]) => circle(a, b, r - STROKE / 2, 'fill="#fff" stroke="none"')).join('');
}

/** Toy block (square with a small mark: 'dot' | 'star' | 'bar'). */
function block(x, y, s, mark = 'dot') {
  let m = '';
  if (mark === 'dot') m = circle(x + s / 2, y + s / 2, s * 0.13, DOT);
  else if (mark === 'bar') m = line(x + s * 0.3, y + s / 2, x + s * 0.7, y + s / 2);
  else if (mark === 'tri') m = poly([[x + s / 2, y + s * 0.28], [x + s * 0.72, y + s * 0.7], [x + s * 0.28, y + s * 0.7]], 'fill="none"');
  return rect(x, y, s, s, 2.5, W) + m;
}

/** Open book seen from the front, centred at (x,y), width w. */
function openBook(x, y, w = 34, h = 22) {
  const a = w / 2;
  const pages = path(['M', [x, y - h / 2 + 3], 'Q', [x - a * 0.5, y - h / 2 - 2], [x - a, y - h / 2 + 1], 'L', [x - a, y + h / 2], 'Q', [x - a * 0.5, y + h / 2 - 3], [x, y + h / 2 + 2],
    'Q', [x + a * 0.5, y + h / 2 - 3], [x + a, y + h / 2], 'L', [x + a, y - h / 2 + 1], 'Q', [x + a * 0.5, y - h / 2 - 2], [x, y - h / 2 + 3], 'Z'], W);
  return pages + line(x, y - h / 2 + 3, x, y + h / 2 + 2);
}

/** Door frame (x0..x0+w, top y0 → ground) with an open leaf hinged on side 'left'|'right'. */
function door(x0, y0, w, { hinge = 'left', y = GROUND } = {}) {
  const x1 = x0 + w, hx = hinge === 'left' ? x0 : x1, d = hinge === 'left' ? 1 : -1, lw = w * 0.24;
  const frame = path(['M', [x0, y], 'L', [x0, y0], 'L', [x1, y0], 'L', [x1, y]]);
  const inside = rect(x0, y0, w, y - y0, 0, K);
  const leaf = poly([[hx, y0], [hx - d * lw, y0 + 6], [hx - d * lw, y + 2], [hx, y]]);
  const knob = circle(hx - d * lw * 0.78, (y0 + y) / 2 + 4, 1.8, DOT);
  return inside + frame + leaf + knob + line(6, y, 94, y);
}

/** Staircase profile rising to the right ('up') or falling to the right ('down'). */
function stairs({ dir = 'up', n = 4, x0 = 8, x1 = 92, top = 40, y = GROUND } = {}) {
  const sw = (x1 - x0) / n, rise = (y - top) / n, pts = [];
  if (dir === 'up') {
    pts.push([x0, y]);
    for (let i = 0; i < n; i++) { pts.push([x0 + i * sw, y - (i + 1) * rise], [x0 + (i + 1) * sw, y - (i + 1) * rise]); }
    pts.push([x1, y]);
  } else {
    pts.push([x0, y]);
    for (let i = 0; i < n; i++) { pts.push([x0 + i * sw, y - (n - i) * rise], [x0 + (i + 1) * sw, y - (n - i) * rise]); }
    pts.push([x1, y]);
  }
  return poly(pts);
}

/** Mouth-close-up head: kit head with custom features. */
function bigHead(x, y, r, { hair = 'short', expr = 'none', extra = [] } = {}) {
  return head({ x, y, r, expr, hair, extra });
}
const eyesSqueezed = (x, y, r) => {
  const ey = y - 0.04 * r, dx = 0.36 * r, E = [x - dx, x + dx];
  return polyline([[E[0] - 0.13 * r, ey - 0.1 * r], [E[0] + 0.1 * r, ey], [E[0] - 0.13 * r, ey + 0.1 * r]]) +
    polyline([[E[1] + 0.13 * r, ey - 0.1 * r], [E[1] - 0.1 * r, ey], [E[1] + 0.13 * r, ey + 0.1 * r]]);
};
const eyesHalf = (x, y, r) => {
  const ey = y - 0.04 * r, dx = 0.36 * r, er = 0.1 * r;
  return [x - dx, x + dx].map(e => path(['M', [e - er * 1.05, ey], 'A', `${r1(er * 1.05)} ${r1(er * 1.05)} 0 0 0`, [e + er * 1.05, ey], 'Z'], DOT) + line(e - 0.15 * r, ey, e + 0.15 * r, ey)).join('');
};
const eyesClosed = (x, y, r) => {
  const ey = y - 0.04 * r, dx = 0.36 * r;
  return [x - dx, x + dx].map(e => path(['M', [e - 0.13 * r, ey - 0.02 * r], 'Q', [e, ey + 0.13 * r], [e + 0.13 * r, ey - 0.02 * r]])).join('');
};
const browsSad = (x, y, r) => {
  const ey = y - 0.04 * r, dx = 0.36 * r;
  return [x - dx, x + dx].map((e, i) => { const s = i ? 1 : -1, by = ey - 0.3 * r; return path(['M', [e + s * 0.16 * r, by + 0.02 * r], 'Q', [e, by], [e - s * 0.1 * r, by - 0.1 * r]]); }).join('');
};
const browsAngry = (x, y, r) => {
  const ey = y - 0.04 * r, dx = 0.36 * r;
  return [x - dx, x + dx].map((e, i) => { const s = i ? 1 : -1, by = ey - 0.3 * r; return path(['M', [e + s * 0.16 * r, by - 0.08 * r], 'Q', [e, by - 0.06 * r], [e - s * 0.1 * r, by + 0.06 * r]]); }).join('');
};

/** Rotate a point (x,y) by a degrees around (cx,cy) — matches SVG rotate(). */
function rotPt(x, y, a, cx, cy) {
  const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  return [cx + c * (x - cx) - s * (y - cy), cy + s * (x - cx) + c * (y - cy)];
}

/** Arrow with a white halo, so it stays readable over black areas (dark doorway). */
function haloArrow(x1, y1, x2, y2, size = 8) {
  const a = arrow(x1, y1, x2, y2, { size });
  return `<g stroke="#fff" stroke-width="${r1(STROKE + 5)}">${a}</g>` + a;
}

/** Wavy "air" arrow from (x1,y1) to (x2,y2): n waves of amplitude amp, open arrow head. */
function wavyArrow(x1, y1, x2, y2, { n = 2, amp = 3.5, size = 7 } = {}) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const body = L - size * 0.6, seg = body / (n * 2), s = ['M', [x1, y1]];
  for (let i = 0; i < n * 2; i++) {
    const k = (i + 0.5) * seg, sd = i % 2 ? -1 : 1, e = (i + 1) * seg;
    s.push('Q', [x1 + ux * k + nx * amp * 2 * sd, y1 + uy * k + ny * amp * 2 * sd], [x1 + ux * e, y1 + uy * e]);
  }
  s.push('L', [x2, y2]);
  const ang = Math.atan2(dy, dx), h = a => [x2 + Math.cos(a) * size, y2 + Math.sin(a) * size];
  return path(s) + polyline([h(ang + Math.PI * 0.8), [x2, y2], h(ang - Math.PI * 0.8)]);
}

/** Smartphone centred at (x,y), w×h, rotated a degrees. */
function phone(x, y, w = 14, h = 26, a = 0) {
  return rotate(rect(x - w / 2, y - h / 2, w, h, 3.5, W) + rect(x - w / 2 + 3.5, y - h / 2 + 5, w - 7, h - 12, 1, 'stroke-width="2"') +
    circle(x, y + h / 2 - 3.6, 1.2, DOT), a, x, y);
}

// ─────────────────────────── drawings ───────────────────────────

const S = {};

// mangiare: big head, open mouth, spoon going in; bowl below
S.mangiare = (() => {
  const x = 40, y = 40, r = 27;
  const a = 42; // spoon direction from bowl to handle (deg)
  const bx = 55, by = 56;
  const t = a * Math.PI / 180, ux = Math.cos(t), uy = Math.sin(t);
  const spoon = tube([[bx + ux * 6, by + uy * 6], [bx + ux * 36, by + uy * 36]], 2.2) +
    rotate(ellipse(bx, by, 8, 5, W), a, bx, by) + rotate(ellipse(bx - 1, by, 4, 2.2, DOT), a, bx, by);
  const bowl = path(['M', [8, 76], 'L', [40, 76], 'Q', [39, 91], [24, 91], 'Q', [9, 91], [8, 76], 'Z'], W) +
    path(['M', [14, 76], 'Q', [24, 70], [34, 76]], K);
  return head({ x, y, r, expr: 'very-happy', hair: 'short' }) + bowl + spoon;
})();

// bere: big head drinking from a glass with a bendy straw
S.bere = (() => {
  const x = 38, y = 42, r = 27, my = y + 0.42 * r;
  const glass = path(['M', [60, 56], 'L', [86, 56], 'L', [82, 91], 'L', [64, 91], 'Z'], W) +
    path(['M', [62, 66], 'Q', [67, 63], [73, 66], 'T', [84, 66]]) +
    line(66, 72, 66, 84);
  const straw = tube([[76, 84], [76, 46], [x + 8, my]], 2.6);
  return head({ x, y, r, expr: 'calm', hair: 'curly' }) + glass + straw;
})();

// dormire: child asleep in bed, big zzz
S.dormire = bed({ rails: false, patient: { expr: 'sleepy', child: true, hair: 'short' } }) + zzz(30, 40, 30);

// svegliare / svegliarsi: child sitting up in bed stretching, sun rising
S.svegliare = (() => {
  const bp = bedPoints({});
  const o = { child: true, scale: 0.8, legs: 'sit', facing: 'right', arms: 'up', expr: 'very-happy', hair: 'curly', x: 32, y: bp.top + 1 };
  const p = personPoints(o);
  const blanket = path(['M', [p.hip.x - 4, bp.top + 4], 'L', [p.hip.x - 4, p.seat.y - 4], 'Q', [p.hip.x, p.seat.y - 8], [p.hip.x + 8, p.seat.y - 7],
    'L', [bp.right - 12, p.seat.y - 6], 'Q', [bp.right - 9, p.seat.y - 5], [bp.right - 9, p.seat.y], 'L', [bp.right - 9, bp.top + 4], 'Z'], W);
  const sun = circle(78, 30, 6.5, W) + [0, 45, 90, 135, 180, 225, 270, 315].map(d => {
    const t = d * Math.PI / 180; return line(78 + Math.cos(t) * 10, 30 + Math.sin(t) * 10, 78 + Math.cos(t) * 13.5, 30 + Math.sin(t) * 13.5);
  }).join('');
  return sun + bed({ rails: false }) + person(o) + blanket;
})();

// lavare / lavarsi: two hands rubbing under the running tap, soap bubbles
S.lavare = (() => {
  // (fixed: the hands crossed at ±24° and their fingers tangled into a scribble;
  // now two open hands side by side, gently tilted, under the tap)
  const tap = tube([[24, 20], [42, 20], [48, 23], [50, 29]], 7) + rect(29, 10, 12, 5, 2.5, W) + line(35, 15, 35, 17);
  const water = line(47, 36, 47, 44) + line(53, 36, 53, 46);
  const hands = hand({ x: 41, y: 70, size: 44, rot: 12 }) + hand({ x: 59, y: 70, size: 44, rot: -12, flip: true });
  const bubbles = circle(82, 58, 6, W) + circle(88, 74, 4, W) + circle(17, 60, 5.5, W) + circle(12, 75, 3.5, W) + circle(76, 42, 3.5, W);
  return tap + water + hands + bubbles;
})();

// vestire / vestirsi: child reaching up to pull a T-shirt down over their head,
// with the child's full happy face and eyes completely unobstructed below the hem
S.vestire = (() => {
  const o = { child: true, scale: 0.76, y: GROUND, arms: 'up', expr: 'very-happy', hair: 'short' };
  const p = personPoints(o);
  // clear T-shirt hovering cleanly above the head (hem at y=36, hair top at y=39)
  const cx = 50, cy = 22, k = 0.92, P = (a, b) => [cx + a * k, cy + b * k];
  const shirt = path([
    'M', P(-7, -14), 'L', P(-14, -14), 'L', P(-22, -6), 'L', P(-16, 1),
    'L', P(-12, -3), 'L', P(-12, 14), 'L', P(12, 14), 'L', P(12, -3),
    'L', P(16, 1), 'L', P(22, -6), 'L', P(14, -14), 'L', P(7, -14),
    'Q', P(0, -8), P(-7, -14), 'Z',
  ], W) + path(['M', P(-7, -14), 'Q', P(0, -5), P(7, -14)]);
  const arr = arrow(14, 24, 14, 58, { size: 7 }) + arrow(86, 24, 86, 58, { size: 7 });
  // draw hands grabbing the shirt hem on top of the shirt corners
  const grips = handDot(p.hand.front.x, p.hand.front.y, o) + handDot(p.hand.back.x, p.hand.back.y, o);
  return person(o) + shirt + grips + arr;
})();

// giocare: happy child with ball and toy blocks
S.giocare = (() => {
  const o = { child: true, scale: 1.0, x: 32, facing: 'right', arms: ['offer', 'up'], expr: 'very-happy', hair: 'pigtails' };
  return block(58, 72, 20, 'dot') + block(78, 72, 14, 'bar') + block(62, 52, 20, 'tri') + person(o) + ball(82, 48, 9);
})();

// leggere: child holding an open book
S.leggere = (() => {
  const o = { child: true, scale: 1.2, arms: 'hold', expr: 'happy', hair: 'short' };
  const p = personPoints(o);
  const bx = 50, by = p.hand.front.y - 6;
  const book = openBook(bx, by, 40, 24) + line(bx - 15, by - 4, bx - 5, by - 3) + line(bx - 15, by + 2, bx - 5, by + 3) + line(bx + 5, by - 3, bx + 15, by - 4) + line(bx + 5, by + 3, bx + 15, by + 2);
  return person({ ...o, prop: book });
})();

// scrivere: sheet with handwriting and a pencil
S.scrivere = (() => {
  const sheet = rect(10, 24, 58, 68, 3, W);
  const loops = (x, y, n) => {
    const s = ['M', [x, y]];
    for (let i = 0; i < n; i++) s.push('C', [x + i * 9 + 7, y - 2], [x + i * 9 + 7, y - 10], [x + i * 9 + 3, y - 10], 'C', [x + i * 9, y - 10], [x + i * 9 + 2, y], [x + i * 9 + 9, y]);
    return path(s);
  };
  return sheet + loops(17, 46, 5) + loops(17, 64, 4) + pencil(56, 64, -52, 46, 9);
})();

// disegnare: sheet with a drawing (sun + flower) and a pencil
S.disegnare = (() => {
  const sheet = rect(8, 24, 62, 68, 3, W);
  const sun = circle(24, 40, 6) + [0, 60, 120, 180, 240, 300].map(d => { const t = d * Math.PI / 180; return line(24 + Math.cos(t) * 9, 40 + Math.sin(t) * 9, 24 + Math.cos(t) * 12, 40 + Math.sin(t) * 12); }).join('');
  const flower = line(46, 84, 46, 60) + [0, 72, 144, 216, 288].map(d => { const t = (d - 90) * Math.PI / 180; return circle(46 + Math.cos(t) * 6, 54 + Math.sin(t) * 6, 4); }).join('') +
    path(['M', [46, 76], 'Q', [38, 70], [36, 74], 'Q', [40, 79], [46, 76]]);
  return sheet + sun + flower + pencil(58, 76, -52, 46, 9);
})();

// colorare: sheet of paper with a big heart half-filled with clean crayon strokes
// and a clear crayon at the tip of the colouring
S.colorare = (() => {
  const hx = 40, hy = 58, sz = 46;
  const sheet = path(['M', [8, 20], 'L', [60, 20], 'L', [72, 32], 'L', [72, 92], 'L', [8, 92], 'Z'], W) +
    polyline([[60, 20], [60, 32], [72, 32]]);
  // crisp crayon zig-zag strokes well inside the lower half of the heart
  const hatch = polyline([
    [35, 70], [44, 69], [28, 63], [48, 62], [23, 56], [51, 55], [24, 49], [46, 49],
  ], 'stroke-width="2.8"');
  const crayon = (() => {
    const a = -42, x = 50, y = 49;
    const h = 6, len = 42;
    const body = place([[11, -h], [len, -h], [len, h], [11, h]], x, y, a);
    const cone = place([[0, -1.6], [11, -h], [11, h], [0, 1.6]], x, y, a);
    const b1 = place([[17, -h], [17, h]], x, y, a);
    const b2 = place([[34, -h], [34, h]], x, y, a);
    const mid = place([[22, 0], [29, 0]], x, y, a);
    return poly(body) + poly(cone, K) + line(...b1[0], ...b1[1]) + line(...b2[0], ...b2[1]) + line(...mid[0], ...mid[1]);
  })();
  return sheet + heart(hx, hy, sz) + hatch + crayon;
})();

// cantare: child singing, notes flying out
S.cantare = (() => {
  const o = { child: true, scale: 1.12, x: 36, facing: 'right', arms: ['out', 'down'], expr: 'very-happy', hair: 'long' };
  const p = personPoints(o);
  return person(o) + note(72, 34, 24) + notes2(66, 66, 20, 16) + soundWaves(p.head.x + p.head.r * 0.6, p.head.y + p.head.r * 0.45, { angle: -15, size: 10, n: 2, spread: 70 });
})();

// ballare: child dancing with arms up, swirls and a note
S.ballare = (() => {
  const o = { child: true, scale: 1.12, x: 46, facing: 'right', arms: ['up', 'hip'], legs: 'run', expr: 'laughing', hair: 'pigtails', extra: 'skirt' };
  // (fixed: the swish marks sat on the back hand and looked like a claw)
  return person(o) + motionLines(20, 80, { kind: 'swish', dir: 'up', n: 2, len: 14, gap: 7 }) + motionLines(80, 80, { kind: 'swish', dir: 'up', n: 2, len: 14, gap: 7 }) + note(78, 44, 22);
})();

// ridere: laughing face shaking with laughter
S.ridere = head({ x: 50, y: 50, r: 31, expr: 'laughing', hair: 'short' }) + motionLines(50, 50, { kind: 'shake', w: 36, n: 2 });

// sorridere: warm bright smile with rosy cheek ticks (distinct from body/capello)
S.sorridere = (() => {
  const x = 52, y = 52, r = 32, ey = y - 0.06 * r, my = y + 0.36 * r, w = 0.42 * r;
  const cheek = sd => [-3.5, 1.5].map(dx => line(x + sd * 0.56 * r + dx - 1.2, y + 0.24 * r + 2, x + sd * 0.56 * r + dx + 1.2, y + 0.24 * r - 2)).join('');
  return head({ x, y, r, expr: 'none', hair: 'ponytail', side: 1 }) +
    [x - 0.36 * r, x + 0.36 * r].map(e => circle(e, ey, 3.4, DOT)).join('') +
    path(['M', [x - w, my - 4], 'Q', [x, my + 0.36 * r], [x + w, my - 4]]) +
    `<g stroke-width="2.4">${cheek(-1) + cheek(1)}</g>`;
})();

// piangere: crying face, tears falling
S.piangere = (() => {
  const x = 50, y = 46, r = 31;
  return head({ x, y, r, expr: 'crying', hair: 'curly' }) + drop(34, 86, 9, { filled: true }) + drop(66, 84, 9, { filled: true }) + drop(28, 78, 7, { filled: true }) + drop(72, 76, 7, { filled: true });
})();

// respirare: calm face with two smooth flowing air arrows (inhale in, exhale out)
S.respirare = (() => {
  const x = 32, y = 52, r = 25;
  const nose = path(['M', [x + 5, y + 1], 'Q', [x + 10, y + 8], [x + 4, y + 8]]);
  const airIn = path(['M', [90, 36], 'C', [80, 30], [72, 46], [62, 42]]) + polyline([[69, 37], [62, 42], [68, 48]]);
  const airOut = path(['M', [62, 62], 'C', [72, 56], [80, 72], [90, 66]]) + polyline([[83, 61], [90, 66], [84, 72]]);
  return head({ x, y, r, expr: 'calm', hair: 'short', look: 0.14 }) + nose + airIn + airOut;
})();

// tossire: coughing face, cough puffs bursting from the mouth
// (redrawn as a close-up: the full figure's arm-to-mouth pose was a thin stick and the
// cough marks were tiny; a fist at the mouth was tried but read as a cup. Pairs with
// starnutire: cough = puffs, sneeze = droplets)
S.tossire = (() => {
  const x = 34, y = 48, r = 27, my = y + 0.42 * r;
  const face = head({ x, y, r, expr: 'none', hair: 'short' }) + browsSad(x, y, r) + eyesSqueezed(x, y, r) +
    rotate(ellipse(x + 3, my + 1, 0.26 * r, 0.14 * r, K), -8, x + 3, my + 1);
  const puffs = puff(77, 36, 22) + puff(78, 72, 18) + line(x + r + 3, my - 6, x + r + 9, my - 11) + line(x + r + 4, my + 1, x + r + 11, my + 1) + line(x + r + 3, my + 8, x + r + 9, my + 13);
  return face + puffs;
})();

// starnutire: sneezing face with a spray of droplets
// (cleaned: the burst marks and dots overlapped into a smudge; the spray is now an
// orderly cone of droplets fanning out from the mouth)
S.starnutire = (() => {
  const x = 36, y = 48, r = 28, my = y + 0.42 * r;
  const face = head({ x, y, r, expr: 'none', hair: 'short' }) + browsSad(x, y, r) + eyesSqueezed(x, y, r) +
    ellipse(x, my + 1, 0.22 * r, 0.16 * r, K);
  const ox = x + 0.3 * r, oy = my + 1, spray = [];
  [[15, 2.6, [-22, 4, 30]], [25, 2.8, [-30, -8, 14, 36]], [36, 3, [-32, -14, 4, 22, 40]]].forEach(([R, rr, angs]) =>
    angs.forEach(d => { const t = d * Math.PI / 180; spray.push(circle(ox + 12 + Math.cos(t) * R, oy + Math.sin(t) * R, rr, DOT)); }));
  return face + spray.join('');
})();

// vomitare: sick face throwing up into a basin
S.vomitare = (() => {
  const x = 40, y = 30, r = 22, my = y + 0.42 * r;
  const face = head({ x, y, r, expr: 'none', hair: 'short' }) + browsSad(x, y, r) + eyesSqueezed(x, y, r) + ellipse(x, my + 1, 0.22 * r, 0.16 * r, K);
  const stream = path(['M', [x - 4, my + 3], 'Q', [x - 6, my + 20], [x + 2, my + 30], 'L', [x + 14, my + 32], 'Q', [x + 6, my + 18], [x + 4, my + 3], 'Z'], W) +
    drop(x + 18, my + 22, 7) + drop(x - 10, my + 26, 6);
  const basin = path(['M', [16, 74], 'L', [80, 74], 'Q', [74, 92], [48, 92], 'Q', [22, 92], [16, 74], 'Z'], W);
  return face + stream + basin;
})();

// camminare: child walking briskly with swinging arms
S.camminare = line(14, GROUND, 86, GROUND) +
  person({ child: true, scale: 1.18, x: 54, legs: 'walk', arms: 'swing', facing: 'right', hair: 'short' }) +
  motionLines(22, 54, { dir: 'left', len: 12 });

// correre: child running fast
S.correre = person({ child: true, scale: 1.15, x: 54, legs: 'run', facing: 'right', expr: 'very-happy', hair: 'ponytail' }) + motionLines(20, 50, { dir: 'left', len: 14, n: 3 });

// saltare: child high in the air above the ground line, upward arrow to the side
S.saltare = (() => {
  const o = { child: true, scale: 0.88, legs: 'jump', arms: 'up', expr: 'laughing', hair: 'curly', x: 42, y: 76 };
  return line(12, GROUND, 72, GROUND) + person(o) + arrow(84, 84, 84, 40, { size: 8 });
})();

// sedere / sedersi: child sitting down on a chair
// (redrawn: the kit stick-chair disappeared behind the body; this chair has a solid
// backrest, a seat slab and long legs, drawn first so the child sits on top of it;
// the child's feet dangle, as they do on a grown-up chair)
S.sedere = (() => {
  const o = { child: true, scale: 1.1, legs: 'sit', facing: 'right', x: 44, y: 80, hair: 'short', expr: 'happy' };
  const p = personPoints(o);
  const bx = p.seat.back - 3, sy = p.seat.y, kx = p.seat.knee.x + 2;
  const ch = rect(bx - 7, sy - 42, 9, 46, 4, W) + line(bx - 2.5, sy + 6, bx - 4, GROUND) + line(kx - 3, sy + 6, kx - 1.5, GROUND) +
    rect(bx - 7, sy, kx - bx + 7, 7, 3, W);
  return ch + person(o) + arrow(84, 26, 84, 58, { size: 8 });
})();

// sdraiare / sdraiarsi: child lying down on a mat, eyes open
S.sdraiare = (() => {
  const mat = rect(8, 80, 84, 8, 4, W);
  return mat + person({ child: true, scale: 1.08, legs: 'lie', x: 50, y: 80, expr: 'happy', hair: 'short' }) + arrow(50, 24, 50, 52, { size: 8 });
})();

// alzare / alzarsi: child standing upright in front of the same sturdy chair as sedere, arrow up
S.alzare = (() => {
  const bx = 18, sy = 64, kx = 36;
  const ch = rect(bx - 6, sy - 38, 9, 42, 4, W) + line(bx - 1.5, sy + 6, bx - 3, GROUND) + line(kx - 2, sy + 6, kx - 0.5, GROUND) +
    rect(bx - 6, sy, kx - bx + 8, 7, 3, W);
  return ch + person({ child: true, scale: 1.08, x: 56, facing: 'right', arms: 'down', expr: 'very-happy', hair: 'short' }) +
    arrow(86, 72, 86, 30, { size: 8 });
})();

// abbracciare: adult and child hugging cleanly (separated heads & legs, continuous wrapping arms)
S.abbracciare = (() => {
  const s = 0.88;
  // adult on left (x=34), child on right (x=60), torsos & legs cleanly distinct
  const aLegs = tube([[29, 65], [28, GROUND - 4.2], [31, GROUND - 4.2]], 4.8) +
    tube([[39, 65], [40, GROUND - 4.2], [43, GROUND - 4.2]], 4.8);
  const cLegs = tube([[55, 74], [54, GROUND - 3.8], [51, GROUND - 3.8]], 4.2) +
    tube([[65, 74], [66, GROUND - 3.8], [63, GROUND - 3.8]], 4.2);
  const aTorso = rect(22, 44, 24, 24, 6, W);
  const cTorso = rect(50, 58, 20, 19, 5, W);
  const aHead = head({ x: 34, y: 29.5, r: 11.4, expr: 'calm', hair: 'long', look: 0.14 });
  const cHead = head({ x: 60, y: 45, r: 12.6, expr: 'calm', hair: 'short', look: -0.14 });
  // continuous hugging arms drawn cleanly in front of the embrace
  const aArm = tube([[26, 49], [36, 61], [63, 62]], 3.6) + handDot(63, 62, { scale: s });
  const cArm = tube([[66, 63], [56, 72], [36, 70]], 3.2) + handDot(36, 70, { child: true, scale: s });
  return aLegs + cLegs + aTorso + cTorso + aHead + cHead + aArm + cArm + heart(62, 20, 16, { filled: true });
})();

// baciare: a child kissing a grown-up's cheek, little hearts
// (redrawn: two calm faces side by side did not show a kiss; now the left face
// has puckered lips touching the right face's cheek)
S.baciare = (() => {
  const a = { x: 34, y: 52, r: 24 }, b = { x: 70, y: 58, r: 22 };
  const kisser = head({ ...a, expr: 'none', hair: 'short' }) + eyesClosed(a.x, a.y, a.r) +
    ellipse(a.x + a.r - 3, a.y + 11, 3.4, 4.6, K);
  const kissed = head({ ...b, expr: 'very-happy', hair: 'long' });
  return kissed + kisser + heart(52, 20, 15, { filled: true }) + heart(70, 22, 10);
})();

// accarezzare: warm gentle hand softly stroking a calm smiling child's head, little heart
S.accarezzare = (() => {
  const hx = 42, hy = 66, r = 24;
  // warm palm-down hand gently curved over the crown of the head (clear thumb & fingertips)
  const caressHand = path([
    'M', [90, 29], 'L', [71, 29], 'Q', [60, 26], [48, 30], 'L', [35, 34.5],
    'Q', [30, 36.5], [31.5, 41.5], 'Q', [33.5, 45.5], [40, 44], 'L', [55, 41],
    'Q', [57, 48.5], [64, 48], 'Q', [69, 47], [69, 41.5], 'L', [90, 41.5],
  ], W) + path(['M', [38, 39.5], 'Q', [46, 37.5], [53, 37]]);
  const strokeArc = curvedArrow(30, 19, 62, 17, { head: 'both', bend: 0.28, size: 6 });
  return head({ x: hx, y: hy, r, expr: 'calm', hair: 'short' }) + caressHand + strokeArc + heart(16, 31, 14, { filled: true });
})();

// tornare a casa: child walking back home, U-turn arrow
S.tornare = (() => {
  const h = house(24, GROUND, 36, 40);
  const o = { child: true, scale: 0.95, x: 68, legs: 'walk', facing: 'left', hair: 'short' };
  const u = path(['M', [86, 54], 'L', [86, 30], 'Q', [86, 20], [76, 20], 'L', [48, 20]]) + polyline([[54, 14], [48, 20], [54, 26]]);
  return h + person(o) + u;
})();

// entrare / uscire (redrawn: the two were mirror images with the same arrow above,
// impossible to tell apart). Now the arrow crosses the threshold at chest height:
// entrare → the arrow head goes INTO the dark doorway; uscire → the arrow starts
// inside the doorway and comes OUT towards the child walking away.
S.entrare = door(56, 22, 30, { hinge: 'right' }) + person({ child: true, scale: 0.95, x: 26, legs: 'walk', facing: 'right', hair: 'short' }) +
  haloArrow(41, 56, 76, 56, 9);

S.uscire = door(14, 22, 30, { hinge: 'left' }) + person({ child: true, scale: 0.95, x: 76, legs: 'walk', facing: 'right', hair: 'short' }) +
  haloArrow(24, 56, 61, 56, 9);

// salire: child going up the stairs
S.salire = (() => {
  const st = stairs({ dir: 'up', n: 4, x0: 8, x1: 92, top: 44 });
  return st + person({ child: true, scale: 0.8, x: 44, y: 68, legs: 'walk', facing: 'right', hair: 'short' }) + arrow(56, 30, 76, 12, { size: 7 });
})();

// scendere: child going down the stairs
S.scendere = (() => {
  const st = stairs({ dir: 'down', n: 4, x0: 8, x1: 92, top: 44 });
  return st + person({ child: true, scale: 0.8, x: 54, y: 68, legs: 'walk', facing: 'right', hair: 'short' }) + arrow(68, 26, 86, 46, { size: 7 });
})();

// cadere: child slipping backward dynamically (bent legs up, arms out, clean outward fall arrow)
S.cadere = (() => {
  const o = { child: true, scale: 0.95 };
  const legs = tube([[36, 73], [22, 67], [13, 77], [10, 74]], 4.6) +
    tube([[40, 69], [25, 57], [14, 54], [13, 50]], 4.6);
  const arms = tube([[46, 58], [35, 48], [26, 39]], 3.6) + handDot(26, 39, o) +
    tube([[52, 63], [62, 72], [69, 83]], 3.6) + handDot(69, 83, o);
  const torso = rotate(rect(34, 54, 21, 23, 6.5, W), 40, 44, 66);
  const hd = rotate(head({ x: 56, y: 45, r: 13.5, expr: 'surprised', hair: 'short' }), 20, 56, 45);
  const fallArrow = curvedArrow(66, 22, 86, 62, { bend: 0.3, size: 8 });
  return line(6, GROUND, 94, GROUND) + arms + legs + torso + hd + fallArrow;
})();

// toccare: index finger touching a ball (contact marks)
S.toccare = (() => {
  const tx = 37.5 + 29.9, ty = 56 - 9.3, R = 13;
  const marks = [-62, -112, 62, 112].map(d => { const t = d * Math.PI / 180; return line(tx + 2 + Math.cos(t) * 7, ty + Math.sin(t) * 7, tx + 2 + Math.cos(t) * 13, ty + Math.sin(t) * 13); }).join('');
  return hand({ x: 37.5, y: 56, size: 56, kind: 'point' }) + ball(tx + R + 1, ty, R) + marks;
})();

// rompere: a plate broken in two with a crack
// (cleaned: an inner rim makes it read as a plate, the shards are irregular chips
// instead of arrow-like triangles, and two "snap" lines replace the star in the crack)
S.rompere = (() => {
  const cx = 50, cy = 56, R = 32;
  const crack = [[50, 24], [45, 36], [54, 46], [45, 58], [54, 70], [50, 88]];
  const half = (s, dx, rot) => {
    const sh = crack.map(([x, y]) => [x + dx, y]);
    const back = sh.slice(0, -1).reverse().flatMap(p => ['L', p]);
    const rim = path(['M', [45.3 + dx, 35.5], 'A', `21 21 0 ${s < 0 ? '1 0' : '0 1'}`, [52.4 + dx, 76.9]]);
    return rotate(path(['M', sh[0], 'A', `${R} ${R} 0 0 ${s < 0 ? 0 : 1}`, sh[sh.length - 1], ...back, 'Z'], W) + rim, rot, cx + dx, cy);
  };
  const snap = line(41, 17, 37, 11) + line(50, 15, 50, 9) + line(59, 17, 63, 11);
  return half(-1, -6, -8) + half(1, 6, 8) + snap + poly([[14, 88], [20, 85], [24, 89], [18, 92]]) + poly([[78, 89], [84, 86], [87, 91], [81, 93]]);
})();

// curare: placing a band-aid gently onto a child's arm with a heart of care above
// (distinct from mangiare [head+spoon], hospital/visita [doctor+child], hospital/cura [heart+band-aid])
S.curare = (() => {
  // calm child's forearm + simple hand on the lower half
  const arm = path([
    'M', [12, 68], 'L', [68, 68], 'Q', [74, 62], [79, 64], 'Q', [82, 66], [79, 70],
    'L', [86, 70], 'Q', [92, 70], [92, 76], 'Q', [92, 82], [85, 82], 'L', [12, 82], 'Z',
  ], W) + rect(8, 65, 11, 20, 2.5, W);
  // iconic band-aid descending onto the forearm
  const bx = 48, by = 52;
  const bandaid = rotate(
    rect(bx - 16, by - 6.5, 32, 13, 6.5, W) +
    rect(bx - 5.5, by - 6.5, 11, 13, 0, W) +
    circle(bx - 10.5, by - 2, 1.2, DOT) + circle(bx - 10.5, by + 2, 1.2, DOT) +
    circle(bx + 10.5, by - 2, 1.2, DOT) + circle(bx + 10.5, by + 2, 1.2, DOT),
    -8, bx, by,
  );
  const placeArr = arrow(25, 42, 25, 62, { size: 6 });
  return arm + bandaid + placeArr + heart(48, 24, 18, { filled: true });
})();

// guarire: from sick to well
S.guarire = (() => head({ x: 22, y: 54, r: 15, expr: 'sick', hair: 'short' }) + arrow(42, 54, 58, 54, { size: 7 }) +
  head({ x: 76, y: 54, r: 17, expr: 'very-happy', hair: 'short' }) + sparkle(88, 33, 5) + sparkle(62, 30, 4))();

// misurare: child next to a height rod
S.misurare = (() => {
  const o = { child: true, scale: 1.1, x: 42, hair: 'short', expr: 'happy' };
  const p = personPoints(o);
  const top = p.head.y - p.head.r - 1;
  const rod = rect(70, 14, 10, 78, 2, W) + [24, 34, 44, 54, 64, 74, 84].map((yy, i) => line(70, yy, 70 + (i % 2 ? 4 : 6), yy)).join('');
  return rod + person(o) + line(p.head.x, top, 70, top) + arrow(88, top + 2, 88, 90, { head: 'both', size: 6 });
})();

// pulire: wiping a table with a cloth, sparkles
S.pulire = (() => {
  const o = { child: true, scale: 1.0, x: 28, facing: 'right', arms: ['offer', 'down'], hair: 'ponytail' };
  const p = personPoints(o);
  const ty = p.hand.front.y + 5;
  const table = rect(46, ty, 47, 5, 1.5, W) + line(52, ty + 5, 52, 92) + line(87, ty + 5, 87, 92);
  // (cleaned: the swish lines ran across the cloth and turned it into a scribble;
  // now a plain folded cloth under the hand, a back-and-forth arrow above it and
  // sparkles on the clean part of the table)
  const hx = p.hand.front.x, cloth = rect(hx - 7, ty - 7, 20, 7, 2.5, W) + line(hx + 5, ty - 7, hx + 7, ty);
  const wipe = curvedArrow(hx - 6, ty - 15, hx + 16, ty - 15, { head: 'both', bend: 0.25, size: 5 });
  return table + person({ ...o, prop: cloth }) + wipe + sparkle(78, ty - 13, 6) + sparkle(89, ty - 22, 4);
})();

// telefonare: child talking on a phone
// (redrawn phone: a clear smartphone with a screen, held upright against the ear)
S.telefonare = (() => {
  const o = { child: true, scale: 1.15, x: 40, facing: 'right', arms: ['ear', 'down'], expr: 'very-happy', hair: 'long' };
  const p = personPoints(o);
  const hx = p.hand.front.x, hy = p.hand.front.y;
  return person({ ...o, prop: phone(hx + 3, hy - 3, 14, 26, 14) }) + soundWaves(hx + 11, hy - 6, { angle: -25, size: 16, n: 3, spread: 70 });
})();

// riposare: child relaxing in an armchair, eyes closed
S.riposare = (() => {
  const o = { child: true, scale: 1.2, legs: 'sit', facing: 'right', x: 50, y: 88, arms: 'hands-on-belly', expr: 'calm', hair: 'long' };
  const p = personPoints(o);
  const bx = p.seat.back, sy = p.seat.y;
  const back = rotate(rect(bx - 10, sy - 50, 13, 56, 6, W), -10, bx, sy);
  const seat = rect(bx - 6, sy, p.seat.knee.x - bx + 12, 7, 3, W) + line(bx - 2, sy + 7, bx - 4, 92) + line(p.seat.knee.x + 4, sy + 7, p.seat.knee.x + 6, 92);
  return back + person(o) + seat;
})();

// soffiare: puffed-cheek face blowing smooth wind curls onto a friendly rounded pinwheel
S.soffiare = (() => {
  const x = 24, y = 52, r = 19, ey = y - 0.04 * r, my = y + 0.42 * r;
  const blowFace = head({ x, y, r, expr: 'none', hair: 'short' }) +
    circle(x - 0.14 * r, ey, 2.2, DOT) + circle(x + 0.52 * r, ey, 2.2, DOT) +
    path(['M', [x + 1, my - 4], 'Q', [x - 2.5, my], [x + 1, my + 4]]) +
    circle(x + 7.5, my, 2.8, W);
  // smooth storybook wind curls with clean breathing room before the pinwheel
  const wind = path(['M', [45, 56], 'L', [55, 53.5], 'Q', [60, 52], [59, 48], 'Q', [57.5, 45], [54.5, 47]]) +
    path(['M', [45, 63], 'L', [56, 64], 'Q', [61, 64.5], [60, 69], 'Q', [58.5, 72], [55.5, 70]]);
  // friendly rounded-vane pinwheel (girandola) with clockwise spin arc arching over it
  const px = 79, py = 50, R = 13.5;
  const vane = d => rotate(
    path(['M', [px, py], 'Q', [px + R * 0.42, py - R * 0.96], [px + R, py - R * 0.22], 'Q', [px + R * 0.62, py + R * 0.24], [px, py], 'Z'], W),
    d, px, py,
  );
  const pin = line(px, py + 4, px, GROUND) + [0, 90, 180, 270].map(vane).join('') + circle(px, py, 2.6, DOT);
  const spin = curvedArrow(69, 29, 89, 29, { bend: 0.35, size: 5 });
  return blowFace + wind + pin + spin;
})();

// sbadigliare: sleepy yawning face with closed eyes, wide yawn mouth, clean raised hand & small Z
S.sbadigliare = (() => {
  const x = 44, y = 52, r = 28, my = y + 0.4 * r;
  const yawnFace = head({ x, y, r, expr: 'none', hair: 'curly' }) + browsSad(x, y, r) + eyesClosed(x, y, r) +
    ellipse(x, my + 2, 0.22 * r, 0.3 * r, K);
  // clean simplified child's hand raised politely near the mouth (no cramped tiny fingers)
  const politeHand = rotate(
    path([
      'M', [73, 91], 'L', [73, 81], 'Q', [68, 79], [67, 73], 'L', [65, 66], 'Q', [64.5, 62], [68, 62],
      'Q', [70.5, 62], [71.5, 66], 'L', [72, 60], 'Q', [72.5, 56], [76, 56], 'Q', [79, 56], [79.5, 61],
      'L', [80.5, 59], 'Q', [83.5, 59], [84, 63], 'L', [84.5, 73], 'Q', [84.5, 79], [80, 81], 'L', [80, 91],
    ], W),
    -18, 76, 76,
  );
  const z = polyline([[74, 24], [84, 24], [74, 34], [84, 34]], 'stroke-width="3"');
  return yawnFace + politeHand + z;
})();

// pettinare / pettinarsi: comb going through long hair
S.pettinare = (() => {
  const x = 42, y = 54, r = 26;
  const comb = (() => {
    const cx = 70, cy = 24, a = 30;
    const back = poly(place([[-18, -4], [18, -4], [18, 4], [-18, 4]], cx, cy, a));
    const teeth = [];
    for (let i = -15; i <= 15; i += 5) { const [p0, p1] = place([[i, 4], [i, 12]], cx, cy, a); teeth.push(line(...p0, ...p1)); }
    return teeth.join('') + back;
  })();
  return head({ x, y, r, expr: 'happy', hair: 'long' }) + comb + motionLines(84, 44, { kind: 'swish', dir: 'down', n: 2, len: 14, gap: 6 });
})();

// gridare / urlare: shouting face with loud waves
S.gridare = (() => {
  const x = 38, y = 50, r = 28, my = y + 0.42 * r;
  return head({ x, y, r, expr: 'none', hair: 'short' }) + browsAngry(x, y, r) +
    [x - 0.36 * r, x + 0.36 * r].map(e => circle(e, y - 0.04 * r, 2.8, DOT)).join('') +
    ellipse(x, my + 1, 0.28 * r, 0.22 * r, K) + soundWaves(x + r + 2, my - 4, { angle: 0, size: 26, n: 3, spread: 80 });
})();

// lanciare: child throwing a ball far away
S.lanciare = (() => {
  const o = { child: true, scale: 1.05, x: 30, facing: 'right', arms: ['reach', 'swingback'], legs: 'walk', expr: 'very-happy', hair: 'short' };
  const p = personPoints(o);
  const traj = path(['M', [p.hand.front.x + 6, p.hand.front.y - 6], 'Q', [60, 8], [74, 30]], 'stroke-dasharray="1 7"');
  return person(o) + traj + ball(80, 42, 10);
})();

// spingere: child pushing a big box
// (redrawn: 'give' sent the back arm backwards and the hands never touched the box;
// now the child leans into the box with the front hand flat on it)
S.spingere = (() => {
  const lean = 16, fx = 30, fy = GROUND - 3;
  const o = { child: true, scale: 1.05, x: fx, y: fy, facing: 'right', arms: ['offer', 'down'], legs: 'walk', expr: 'neutral', hair: 'short' };
  const p = personPoints(o);
  const [hx, hy] = rotPt(p.hand.front.x, p.hand.front.y, lean, fx, fy);
  const bx = hx + 1.5, top = Math.round(hy - 16), mid = (bx + 92) / 2;
  const box = rect(bx, top, 92 - bx, GROUND - top, 3, W) + line(bx, top + 9, 92, top + 9) + rect(mid - 3, top, 6, 16, 0, W);
  return line(6, GROUND, 94, GROUND) + box + rotate(person(o), lean, fx, fy) + arrow(bx + 4, top - 12, 90, top - 12, { size: 8 });
})();

// nascondere / nascondersi: child hiding behind a box, peeking
S.nascondere = (() => {
  const x = 50, y = 52, r = 20;
  const box = rect(12, 58, 76, 34, 3, W) + line(12, 70, 88, 70);
  const o = { child: true, scale: 1 };
  return head({ x, y, r, expr: 'happy', hair: 'short', look: 0.22 }) + box + handDot(x - 18, 58, o) + handDot(x + 18, 58, o);
})();

// tagliare: natural kid-friendly scissors slicing into a splitting sheet of paper
S.tagliare = (() => {
  const px = 42, py = 50;
  // sheet of paper splitting open into a V-notch matching the open blades, dashed cut line ahead
  const paper = path([
    'M', [56, 22], 'L', [92, 22], 'L', [92, 78], 'L', [56, 78],
    'L', [56, 60], 'L', [71, 50], 'L', [56, 40], 'Z',
  ], W) + line(75, 50, 88, 50, 'stroke-dasharray="3 4"');
  // smooth blades with straight cutting edge and gently curved outer spine
  const blade = (a, flip) => {
    const s = flip ? -1 : 1;
    const pts = place([[0, 0], [34, 0], [28, s * 6.5], [0, s * 5]], px, py, a);
    return path(['M', pts[0], 'L', pts[1], 'Q', pts[2], pts[3], 'Z'], W);
  };
  // smooth handle shanks flowing into aligned oval finger rings
  const handle = a => {
    const [s0, s1, c] = place([[0, 0], [-14, 0], [-23, 0]], px, py, a);
    return line(...s0, ...s1) + rotate(ellipse(c[0], c[1], 9.5, 6.5, W), a, c[0], c[1]);
  };
  return paper + handle(-25) + handle(25) + blade(13, false) + blade(-13, true) + circle(px, py, 2.5, DOT);
})();

// ─────────────────────────── entries ───────────────────────────

const V = (id, extra = {}) => ({ id, lemma: id, pos: 'verb', category: 'actions', aux: 'avere', svg: S[id], ...extra });

export default [
  V('mangiare', { tags: ['cibo', 'pranzo', 'cena', 'pappa'] }),
  V('bere', { pp: 'bevuto', tags: ['acqua', 'sete'] }),
  V('dormire', { synonyms: ['addormentarsi'], tags: ['letto', 'notte', 'sonno', 'nanna'] }),
  V('svegliare', { reflexive: true, synonyms: ['svegliarsi'], tags: ['mattina', 'sveglia'] }),
  V('lavare', { reflexive: true, synonyms: ['lavarsi'], tags: ['mani', 'sapone', 'acqua', 'igiene'] }),
  V('vestire', { reflexive: true, synonyms: ['vestirsi'], tags: ['vestiti', 'maglietta'] }),
  V('giocare', { tags: ['gioco', 'giochi', 'palla'] }),
  V('leggere', { pp: 'letto', tags: ['libro', 'storia'] }),
  V('scrivere', { pp: 'scritto', tags: ['matita', 'foglio', 'penna'] }),
  V('disegnare', { tags: ['disegno', 'matita', 'foglio'] }),
  V('colorare', { tags: ['colori', 'pennarelli', 'pastelli'] }),
  V('cantare', { tags: ['canzone', 'musica'] }),
  V('ballare', { synonyms: ['danzare'], tags: ['musica', 'danza'] }),
  V('ridere', { pp: 'riso', tags: ['risata'] }),
  V('sorridere', { pp: 'sorriso', tags: ['sorriso'] }),
  V('piangere', { pp: 'pianto', tags: ['lacrime', 'triste'] }),
  V('respirare', { tags: ['aria', 'respiro', 'polmoni', 'fiato'] }),
  V('tossire', { isc: true, tags: ['tosse'] }),
  V('starnutire', { isc: true, tags: ['starnuto', 'raffreddore', 'naso'] }),
  V('vomitare', { tags: ['nausea', 'vomito', 'stomaco'] }),
  V('camminare', { tags: ['passeggiare', 'piedi'] }),
  V('correre', { pp: 'corso', tags: ['corsa'] }),
  V('saltare', { tags: ['salto'] }),
  V('sedere', { aux: 'essere', reflexive: true, synonyms: ['sedersi'], tags: ['sedia', 'seduto'] }),
  V('sdraiare', { reflexive: true, synonyms: ['sdraiarsi'], tags: ['sdraiato', 'letto'] }),
  V('alzare', { reflexive: true, synonyms: ['alzarsi'], tags: ['in piedi'] }),
  V('abbracciare', { tags: ['abbraccio', 'affetto'] }),
  V('baciare', { tags: ['bacio', 'bacino', 'affetto'] }),
  V('accarezzare', { synonyms: ['coccolare'], tags: ['carezza', 'coccole'] }),
  // multiword lemma (like 'fare male'): "torno a casa", "sono tornata a casa" match this
  // house symbol as one cell, while plain "tornare" keeps the generic verbs.js symbol
  { ...V('tornare'), id: 'tornare_casa', lemma: 'tornare a casa', aux: 'essere', synonyms: ['ritornare a casa', 'andare a casa'], tags: ['casa', 'ritorno', 'dimissione'] },
  V('uscire', { aux: 'essere', tags: ['fuori', 'porta'] }),
  V('entrare', { aux: 'essere', tags: ['dentro', 'porta'] }),
  V('salire', { aux: 'essere', tags: ['scale', 'su'] }),
  V('scendere', { aux: 'essere', pp: 'sceso', tags: ['scale', 'giù'] }),
  V('cadere', { aux: 'essere', tags: ['caduta', 'inciampare'] }),
  V('toccare', { tags: ['dito', 'mano'] }),
  V('rompere', { pp: 'rotto', tags: ['rotto'] }),
  V('curare', { synonyms: ['medicare'], tags: ['cura', 'dottore', 'medicina'] }),
  V('guarire', { aux: 'essere', isc: true, tags: ['guarito', 'stare bene'] }),
  V('misurare', { tags: ['altezza', 'febbre', 'pressione', 'peso'] }),
  V('pulire', { isc: true, tags: ['pulito', 'straccio'] }),
  V('telefonare', { tags: ['telefono', 'cellulare', 'chiamata'] }),
  V('riposare', { reflexive: true, synonyms: ['riposarsi'], tags: ['riposo', 'relax', 'poltrona'] }),
  V('soffiare', { tags: ['aria', 'girandola', 'naso'] }),
  V('sbadigliare', { tags: ['sbadiglio', 'sonno', 'stanco'] }),
  V('pettinare', { reflexive: true, synonyms: ['pettinarsi'], tags: ['pettine', 'capelli'] }),
  V('gridare', { synonyms: ['urlare', 'strillare'], tags: ['grido', 'urlo', 'forte'] }),
  V('lanciare', { tags: ['palla', 'tirare'] }),
  V('spingere', { pp: 'spinto', tags: ['spinta'] }),
  V('nascondere', { pp: 'nascosto', reflexive: true, synonyms: ['nascondersi'], tags: ['nascondino'] }),
  V('tagliare', { tags: ['forbici', 'carta'] }),
];
