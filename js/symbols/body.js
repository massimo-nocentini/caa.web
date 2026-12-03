// Body parts ("Corpo"). Every drawing is original line art for the 0..100 viewBox.
//
// Visual system of this category (so a child can point to "where it hurts"):
//  * CONTEXT is drawn with a thin line (T = 2.5): a body map figure, a bust,
//    a big face, a leg or a hand.
//  * The PART is the focal point: filled solid black, or drawn with the
//    standard bold line, sometimes with a small solid arrow pointing at it.
//  * Body map (full figure), bust (head + shoulders) and big face are three
//    fixed templates, so all body symbols share the same proportions.
import {
  STROKE, r1, path, circle, ellipse, line, polyline, rect,
  arrow, hand, heart, drop,
} from './kit.js';

const T = 2.5;                       // thin context line
const K = 'fill="currentColor"';     // solid black
const W = 'fill="#fff"';             // white mask
const KN = 'fill="currentColor" stroke="none"';
const thin = s => `<g stroke-width="${T}">${s}</g>`;
const bold = s => `<g stroke-width="${STROKE + 1}">${s}</g>`;

/** Outlined tubes along polylines (black pass then white pass) with outline t. */
function tubes(list, t = T) {
  const k = list.map(o => polyline(o.pts, `stroke-width="${r1(o.w + 2 * t)}"`)).join('');
  const w = list.map(o => polyline(o.pts, `stroke="#fff" stroke-width="${r1(o.w)}"`)).join('');
  return k + w;
}
/** A solid black tube (highlighted limb), outline = standard stroke. */
const solid = (pts, w) => polyline(pts, `stroke-width="${r1(w + 2 * STROKE)}"`);
/** Small solid arrow pointing at (x2,y2). */
const pointer = (x1, y1, x2, y2) => `<g stroke-width="${STROKE + 0.5}">${arrow(x1, y1, x2, y2, { size: 8, filled: true })}</g>`;
/** Mirror an x coordinate around the vertical axis x = 50. */
const mx = x => 100 - x;
const mirrorPts = pts => pts.map(([x, y]) => [mx(x), y]);

// ───────────────────────── template 1: body map (full figure) ─────────────────────────
// Front view by default; `back:true` = seen from behind (head covered by hair, no face).
const BM = {
  head: { x: 50, y: 16.5, r: 10.5 },
  neck: [[50, 24], [50, 33]], neckW: 7.5,
  arm: [[35, 36], [26.5, 47.5], [22.5, 59]], armW: 6,
  hand: [21.6, 63.6], handW: 10,
  leg: [[43.5, 57], [42.2, 73.5], [41.2, 85.5]], legW: 8,
  foot: [[41.2, 88.4], [35, 88.9]], footW: 5.6,
};
const legL = BM.leg, legR = mirrorPts(BM.leg);
const armL = BM.arm, armR = mirrorPts(BM.arm);
// torso outline (shoulders y 32, hips y 61)
const TORSO = ['M', [44, 32], 'L', [37.5, 32], 'Q', [30.6, 32.4], [30.8, 39.5], 'L', [34, 57.6], 'Q', [34.6, 61], [38.4, 61],
  'L', [61.6, 61], 'Q', [65.4, 61], [66, 57.6], 'L', [69.2, 39.5], 'Q', [69.4, 32.4], [62.5, 32], 'L', [56, 32], 'Z'];
/** x of the left torso side at height y (for regions that follow the outline). */
const torsoX = y => (y < 39.5 ? 30.8 : 30.8 + (y - 39.5) / 18.1 * 3.2);

function bodyMap({ back = false, lw = T, expr = true, face = true, arm = armL, handAt = BM.hand } = {}) {
  const limbs = [
    { pts: arm, w: BM.armW }, { pts: armR, w: BM.armW },
    { pts: [handAt, [handAt[0] + 0.05, handAt[1]]], w: BM.handW },
    { pts: [[mx(BM.hand[0]), BM.hand[1]], [mx(BM.hand[0]) - 0.05, BM.hand[1]]], w: BM.handW },
    { pts: legL, w: BM.legW }, { pts: legR, w: BM.legW },
    { pts: [legL[2], ...BM.foot], w: BM.footW }, { pts: [legR[2], ...mirrorPts(BM.foot)], w: BM.footW },
    { pts: BM.neck, w: BM.neckW },
  ];
  const { x, y, r } = BM.head;
  let headS = circle(x, y, r, W);
  if (back) {
    headS = circle(x - r + 0.5, y + 1, 2.6, W) + circle(x + r - 0.5, y + 1, 2.6, W) + circle(x, y, r, W) +
      path(['M', [x - r, y + 2], 'A', `${r} ${r} 0 1 1`, [x + r, y + 2], 'Q', [x, y + r * 0.9], [x - r, y + 2], 'Z'], K);
  } else if (face) headS += circle(x - 3.7, y - 0.5, 1.5, KN) + circle(x + 3.7, y - 0.5, 1.5, KN) + (expr ? path(['M', [x - 3.6, y + 3.6], 'Q', [x, y + 6.2], [x + 3.6, y + 3.6]], 'stroke-width="2"') : '');
  return `<g stroke-width="${lw}">` + tubes(limbs, lw) + path(TORSO, W) + headS + '</g>';
}
// highlight pieces on the body map
const BMH = {
  armL: () => solid(armL, BM.armW),
  legL: () => solid(legL, BM.legW),
  joint: (x, y, r = 6) => circle(x, y, r + 2.2, 'fill="#fff" stroke="none"') + circle(x, y, r, KN),
};

// ───────────────────────── template 2: bust (head + shoulders) ─────────────────────────
const BU = { hx: 50, hy: 24, hr: 15 };
const BUST = ['M', [43, 46], 'L', [33, 46.6], 'Q', [16, 47.6], [15, 64], 'L', [14.5, 92], 'L', [85.5, 92], 'L', [85, 64],
  'Q', [84, 47.6], [67, 46.6], 'L', [57, 46], 'Z'];
function bust({ lw = T, mouth = 'smile', headBold = false, hairS = '' } = {}) {
  const { hx, hy, hr } = BU;
  const neck = rect(43.5, 34, 13, 14, 0, W);
  const seams = line(26, 66, 26.5, 92) + line(74, 66, 73.5, 92);
  let face = circle(hx - 5.4, hy, 1.9, KN) + circle(hx + 5.4, hy, 1.9, KN);
  if (mouth === 'smile') face += path(['M', [hx - 5, hy + 6], 'Q', [hx, hy + 9.5], [hx + 5, hy + 6]]);
  const headC = headBold ? `<g stroke-width="${STROKE + 1.5}">${circle(hx, hy, hr, W)}</g>` : circle(hx, hy, hr, W);
  return `<g stroke-width="${lw}">` + neck + path(BUST, W) + seams + headC + hairS + face + '</g>';
}

/**
 * Thin "/" hatch lines filling the region where inside(x, y) is true (within the
 * bbox [x0, y0, x1, y1]): the B&W way to tint an AREA of the body (cheek, forehead).
 */
function hatch(inside, [x0, y0, x1, y1], gap = 5.5, w = 2.2) {
  const segs = [];
  for (let c = x0 + y0 + gap / 2; c < x1 + y1; c += gap) {
    let seg = null;
    for (let x = x0; x <= x1 + 1e-9; x += 0.25) {
      const y = c - x, ok = y >= y0 && y <= y1 && inside(x, y);
      if (ok) { if (seg) { seg[2] = x; seg[3] = y; } else seg = [x, y, x, y]; } else if (seg) { segs.push(seg); seg = null; }
    }
    if (seg) segs.push(seg);
  }
  return `<g stroke-width="${w}">` + segs.filter(q => Math.hypot(q[2] - q[0], q[3] - q[1]) > 2).map(q => line(r1(q[0]), r1(q[1]), r1(q[2]), r1(q[3]))).join('') + '</g>';
}

// ───────────────────────── template 2b: close bust (big head, long neck, cropped shoulders) ─────────────────────────
// Used where the head or the neck is the subject (testa, collo): zoomed in compared with `bust`.
const CB = { hx: 50, hy: 27, hr: 19, nx0: 41, nx1: 59, ny0: 40, ny1: 74 };
const CB_SHOULDERS = ['M', [CB.nx0, 70], 'L', [30, 70.6], 'Q', [11, 72], [10, 86], 'L', [9.6, 94], 'L', [90.4, 94], 'L', [90, 86],
  'Q', [89, 72], [70, 70.6], 'L', [CB.nx1, 70], 'Z'];
function closeBust({ lw = T, headBold = false, hairS = '', neckS = null } = {}) {
  const { hx, hy, hr, nx0, nx1, ny0, ny1 } = CB;
  const neck = neckS ?? rect(nx0, ny0, nx1 - nx0, ny1 - ny0, 0, W);
  const face = circle(hx - 6.5, hy + 1, 2.2, KN) + circle(hx + 6.5, hy + 1, 2.2, KN) +
    path(['M', [hx - 6, hy + 8], 'Q', [hx, hy + 12], [hx + 6, hy + 8]]);
  const headC = headBold ? `<g stroke-width="${STROKE + 1.5}">${circle(hx, hy, hr, W)}</g>` : circle(hx, hy, hr, W);
  return `<g stroke-width="${lw}">` + neck + path(CB_SHOULDERS, W) + '</g>' + `<g stroke-width="${lw}">` + headC + hairS + face + '</g>';
}

// ───────────────────────── template 3: big face ─────────────────────────
const F = { x: 50, y: 52, r: 36 };
/** Big thin face; `skip` lists features drawn elsewhere in bold. */
function bigFace({ skip = [], hairS = '', lw = T } = {}) {
  const { x, y, r } = F, o = [];
  o.push(circle(x - r + 1, y + 3, 6.5, W), circle(x + r - 1, y + 3, 6.5, W)); // ears
  o.push(circle(x, y, r, W));
  if (hairS) o.push(hairS);
  if (!skip.includes('eyes')) o.push(circle(x - 13, y - 5, 3.2, KN), circle(x + 13, y - 5, 3.2, KN));
  if (!skip.includes('brows')) o.push(path(['M', [x - 19, y - 15], 'Q', [x - 13, y - 18.5], [x - 7, y - 15]]), path(['M', [x + 7, y - 15], 'Q', [x + 13, y - 18.5], [x + 19, y - 15]]));
  if (!skip.includes('nose')) o.push(path(['M', [x - 3.5, y + 7], 'Q', [x, y + 9.5], [x + 3.5, y + 7]]));
  if (!skip.includes('mouth')) o.push(path(['M', [x - 10, y + 17], 'Q', [x, y + 23], [x + 10, y + 17]]));
  return `<g stroke-width="${lw}">${o.join('')}</g>`;
}

// ───────────────────────── template 4: lower leg + foot (side view) ─────────────────────────
const FOOT = ['M', [36, 8], 'L', [36.5, 62], 'Q', [27, 70], [28.5, 81], 'Q', [30, 91], [40, 91], 'L', [83, 91],
  'Q', [92.5, 91], [92, 84.5], 'Q', [91.5, 78.5], [83, 77], 'L', [67, 72.5], 'Q', [57, 69], [55.5, 58], 'L', [56, 8]];
const TOES = path(['M', [83, 77], 'Q', [79, 81], [81, 85]]) + path(['M', [75.5, 75], 'Q', [72, 78.5], [73.5, 82]]);

// ───────────────────────── individual drawings ─────────────────────────

/** Small solid arrow with white halo so it reads crisply even when crossing a thin context line. */
const haloPointer = (x1, y1, x2, y2) =>
  `<g stroke="#fff" stroke-width="${STROKE + 4.5}">${line(x1, y1, x2, y2)}</g>` + pointer(x1, y1, x2, y2);

const svgTesta = (() => {
  // Natural bust proportions (normal neck, big bold head) shifted slightly left so the pointer sits cleanly on the right
  const hx = 43, hy = 34, hr = 21.5;
  const neck = rect(hx - 6.5, 51, 13, 17, 0, W);
  const sh = path(['M', [hx - 6.5, 65], 'L', [22, 65.8], 'Q', [10, 67], [9, 82], 'L', [8.5, 93], 'L', [77.5, 93], 'L', [77, 82],
    'Q', [76, 67], [64, 65.8], 'L', [hx + 6.5, 65], 'Z'], W);
  const ears = circle(hx - hr + 0.5, hy + 2, 4, W) + circle(hx + hr - 0.5, hy + 2, 4, W);
  const face = circle(hx - 7.5, hy - 1, 2.4, KN) + circle(hx + 7.5, hy - 1, 2.4, KN) +
    path(['M', [hx - 6.5, hy + 7.5], 'Q', [hx, hy + 12.5], [hx + 6.5, hy + 7.5]]);
  return thin(neck + sh + ears) + `<g stroke-width="${STROKE + 1.5}">${circle(hx, hy, hr, W)}</g>` +
    thin(face) + pointer(94, hy, hx + hr + 5, hy);
})();

const svgFaccia = (() => {
  const { x, y, r } = F;
  const o = [];
  o.push(circle(x - r + 1, y + 3, 6.5, W), circle(x + r - 1, y + 3, 6.5, W), circle(x, y, r, W));
  o.push(circle(x - 13, y - 5, 3.6, KN), circle(x + 13, y - 5, 3.6, KN));
  o.push(path(['M', [x - 19, y - 15], 'Q', [x - 13, y - 19], [x - 7, y - 15]]), path(['M', [x + 7, y - 15], 'Q', [x + 13, y - 19], [x + 19, y - 15]]));
  o.push(path(['M', [x, y - 4], 'L', [x - 4, y + 7], 'Q', [x, y + 9.5], [x + 3.5, y + 7]]));
  o.push(path(['M', [x - 11, y + 16], 'Q', [x, y + 24], [x + 11, y + 16]]));
  return o.join('');
})();

const svgCapelli = (() => {
  const x = 50, y = 56, r = 30;
  const back = path(['M', [x - r - 6, y + 6], 'C', [x - r - 12, y - r * 1.9], [x + r + 12, y - r * 1.9], [x + r + 6, y + 6],
    'L', [x + r + 8, y + 32], 'Q', [x + r - 2, y + 38], [x + r - 10, y + 30], 'L', [x - r + 10, y + 30], 'Q', [x - r + 2, y + 38], [x - r - 8, y + 32], 'Z'], K);
  const face = thin(circle(x, y, r, W) + circle(x - 10, y + 2, 2.6, KN) + circle(x + 10, y + 2, 2.6, KN) + path(['M', [x - 8, y + 14], 'Q', [x, y + 19], [x + 8, y + 14]]));
  const fringe = path(['M', [x - r - 1, y + 2], 'C', [x - r - 2, y - r * 1.4], [x + r + 2, y - r * 1.4], [x + r + 1, y + 2],
    'Q', [x + 20, y - 18], [x + 6, y - 14], 'Q', [x - 2, y - 22], [x - 10, y - 13], 'Q', [x - 24, y - 16], [x - r - 1, y + 2], 'Z'], K);
  // a few white strands so the black mass reads as hair
  const strands = `<g stroke="#fff" stroke-width="2">${path(['M', [x - 20, y - 22], 'Q', [x - 10, y - 30], [x + 2, y - 30]])}${path(['M', [x + 10, y - 27], 'Q', [x + 20, y - 22], [x + 25, y - 12]])}</g>`;
  return back + face + fringe + strands;
})();

const svgOcchio = (() => {
  const o = [];
  o.push(path(['M', [10, 54], 'Q', [50, 14], [90, 54], 'Q', [50, 90], [10, 54], 'Z'], W));
  o.push(circle(50, 54, 17, W), circle(50, 54, 8.5, KN), circle(54.5, 49.5, 3, 'fill="#fff" stroke="none"'));
  // lashes on the upper lid
  for (const [a, b] of [[[26, 38], [21, 30]], [[38, 32], [35.5, 23]], [[50, 30], [50, 21]], [[62, 32], [64.5, 23]], [[74, 38], [79, 30]]]) o.push(line(a[0], a[1], b[0], b[1]));
  return o.join('');
})();

const svgOrecchio = (() => {
  // big ear seen from the side, with a thin hint of the cheek and hair
  const outer = path(['M', [44, 30], 'C', [50, 10], [86, 12], [82, 46], 'C', [80, 62], [68, 64], [66, 76],
    'C', [64, 88], [48, 90], [44, 80], 'Q', [40, 70], [42, 56], 'Z'], W);
  const inner = path(['M', [52, 34], 'C', [58, 24], [74, 28], [72, 44], 'C', [70, 54], [60, 54], [58, 62]]) +
    path(['M', [56, 46], 'Q', [62, 44], [62, 52]]);
  return `<g transform="translate(-13 0)">${outer + inner}</g>`;
})();

const svgNaso = (() => {
  // a round, friendly bulb nose in bold (narrow bridge, round tip, small nostrils)
  const { x, y } = F;
  const nose = path(['M', [x - 2.5, y - 13], 'L', [x - 5.5, y + 2], 'C', [x - 14, y + 5], [x - 12, y + 16], [x, y + 15],
    'C', [x + 12, y + 16], [x + 14, y + 5], [x + 5.5, y + 2], 'L', [x + 2.5, y - 13]], W);
  const nostrils = ellipse(x - 4.2, y + 11, 1.8, 1.3, KN) + ellipse(x + 4.2, y + 11, 1.8, 1.3, KN);
  return bigFace({ skip: ['nose', 'mouth'] }) + thin(path(['M', [x - 8, y + 23], 'Q', [x, y + 27], [x + 8, y + 23]])) + bold(nose) + nostrils;
})();

const svgBocca = (() => {
  const { x, y } = F;
  const m = path(['M', [x - 17, y + 12], 'Q', [x, y + 8], [x + 17, y + 12], 'Q', [x + 13, y + 30], [x, y + 30], 'Q', [x - 13, y + 30], [x - 17, y + 12], 'Z'], K);
  const teeth = path(['M', [x - 12, y + 11], 'Q', [x, y + 9], [x + 12, y + 11], 'L', [x + 11, y + 15], 'Q', [x, y + 14], [x - 11, y + 15], 'Z'], 'fill="#fff" stroke="none"');
  return bigFace({ skip: ['mouth'] }) + bold(m) + teeth;
})();

const svgDente = (() => {
  const t = path(['M', [50, 22], 'C', [62, 12], [82, 16], [80, 36], 'C', [79, 50], [74, 56], [72, 66],
    'L', [68, 86], 'Q', [66, 92], [62, 86], 'L', [56, 66], 'Q', [50, 60], [44, 66], 'L', [38, 86], 'Q', [34, 92], [32, 86],
    'L', [28, 66], 'C', [26, 56], [21, 50], [20, 36], 'C', [18, 16], [38, 12], [50, 22], 'Z'], W);
  const shine = path(['M', [30, 34], 'Q', [31, 26], [38, 24]]);
  return t + shine;
})();

const svgLingua = (() => {
  const { x, y } = F;
  const mouth = path(['M', [x - 15, y + 12], 'Q', [x, y + 9], [x + 15, y + 12], 'Q', [x + 10, y + 22], [x, y + 22], 'Q', [x - 10, y + 22], [x - 15, y + 12], 'Z'], K);
  const tongue = path(['M', [x - 10, y + 15], 'L', [x - 10, y + 32], 'Q', [x - 10, y + 44], [x, y + 44], 'Q', [x + 10, y + 44], [x + 10, y + 32], 'L', [x + 10, y + 15], 'Z'], W);
  const mid = line(x, y + 22, x, y + 33);
  return bigFace({ skip: ['mouth'] }) + mouth + bold(tongue) + mid;
})();

// neck: zoomed bust, the long neck filled black
const svgCollo = closeBust({ neckS: `<g stroke-width="${STROKE}">${rect(CB.nx0, CB.ny0, CB.nx1 - CB.nx0, CB.ny1 - CB.ny0, 0, K)}</g>` }) +
  pointer(93, 56, 66, 56);

// throat: head in profile with the mouth open; the throat is the black channel
// that goes from the back of the mouth down the neck
const svgGola = (() => {
  const head = path(['M', [36, 95], 'L', [35, 70], 'C', [22, 64], [14, 50], [15, 35], 'C', [16, 16], [32, 6], [50, 6],
    'C', [66, 6], [77, 16], [77, 29], 'L', [79, 35], 'L', [86, 44], 'Q', [87.5, 47.5], [83, 48], 'L', [78, 48.5],
    'L', [78, 51.5], 'L', [66, 55.5], 'L', [78, 60], 'Q', [79, 68], [71, 70], 'Q', [64, 71], [63, 76], 'L', [64, 95]], W);
  const hairS = path(['M', [76, 22], 'C', [72, 6], [44, 0], [26, 12], 'C', [14, 21], [12, 38], [18, 52], 'Q', [24, 40], [29, 32],
    'Q', [48, 22], [76, 22], 'Z'], K);
  const ear = thin(ellipse(41, 43, 5.5, 8, W) + path(['M', [40, 39], 'Q', [44, 41], [41, 46]]));
  const eye = circle(66, 31, 2.4, KN);
  const pipe = path(['M', [67, 55.5], 'Q', [53, 56], [50.5, 68], 'L', [50, 95]], 'stroke-width="7.5"');
  return thin(head) + hairS + ear + eye + pipe + pointer(94, 84, 70, 84);
})();

const svgSpalla = bust({}) + path(['M', [42, 46.2], 'L', [33, 46.6], 'Q', [16, 47.6], [15, 64], 'L', [15, 70], 'L', [26, 70],
  'L', [26, 65], 'Q', [27.5, 54], [42, 53], 'Z'], K);

const svgPetto = (() => {
  // Bust shifted slightly left with an anatomical upper-chest highlight (open diagonal hatching, never a black hole) + pointer
  const dx = -5, cx = 50 + dx;
  const zone = path(['M', [cx - 20.5, 53], 'Q', [cx - 10, 50.5], [cx, 53.5], 'Q', [cx + 10, 50.5], [cx + 20.5, 53],
    'Q', [cx + 21.5, 64], [cx + 18, 73.5], 'Q', [cx, 77], [cx - 18, 73.5], 'Q', [cx - 21.5, 64], [cx - 20.5, 53], 'Z'], W);
  const inside = (x, y) => Math.abs(x - cx) < 19.2 - Math.max(0, y - 62) * 0.16 && y > 53.5 && y < 74 - 0.006 * (x - cx) ** 2;
  return `<g transform="translate(${dx} 0)">${bust({})}</g>` + zone +
    hatch(inside, [cx - 21, 52, cx + 21, 76], 9.2, 2.3) + haloPointer(95, 63, cx + 23.5, 63);
})();

const svgCuore = bust({}) + heart(59, 65, 25, { filled: true });

const svgPolmone = (() => {
  const lungL = ['M', [47, 56], 'Q', [44, 52], [38, 53], 'Q', [29, 56], [28, 70], 'Q', [27, 84], [34, 85], 'Q', [44, 86], [46, 78], 'Z'];
  const lungs = path(lungL, K) + path(lungL.map(v => (typeof v === 'string' ? v : [mx(v[0]), v[1]])), K);
  const trachea = `<g stroke-width="${STROKE + 0.5}">${polyline([[50, 38], [50, 58]])}${polyline([[50, 57], [44, 62]])}${polyline([[50, 57], [56, 62]])}</g>`;
  return bust({}) + lungs + trachea;
})();

const svgBraccio = bodyMap() + BMH.armL() + thin(circle(BM.hand[0], BM.hand[1], BM.handW / 2, W));
const ARM_HIP = [[35, 36], [20.5, 46.5], [30.5, 56.5]];
const svgGomito = (() => {
  const dx = 11;
  const ex = ARM_HIP[1][0] + dx, ey = ARM_HIP[1][1];
  return `<g transform="translate(${dx} 0)">${bodyMap({ arm: ARM_HIP, handAt: [33, 59] })}</g>` +
    BMH.joint(ex, ey, 6) + pointer(6, ey, ex - 10, ey);
})();
const svgGamba = bodyMap() + BMH.legL() + thin(tubes([{ pts: [legL[2], ...BM.foot], w: BM.footW }]));
const svgGinocchio = (() => {
  const dx = 6;
  const kx = legL[1][0] + dx, ky = legL[1][1];
  return `<g transform="translate(${dx} 0)">${bodyMap()}</g>` +
    BMH.joint(kx, ky, 6.2) + pointer(9, ky, kx - 11, ky);
})();
const svgPancia = (() => {
  // Mid-length front body (head + chest + rounded belly + hips/upper thighs, arms angled gently out)
  // so the tummy is generous, clear at 56px, and clearly BELOW the chest (petto) and ABOVE the legs
  const cx = 44;
  const head = circle(cx, 17, 10.5, W) + circle(cx - 3.6, 16.5, 1.5, KN) + circle(cx + 3.6, 16.5, 1.5, KN) +
    path(['M', [cx - 3.5, 20.5], 'Q', [cx, 23], [cx + 3.5, 20.5]], 'stroke-width="2"');
  const neck = rect(cx - 4.5, 25, 9, 9, 0, W);
  const arms = tubes([
    { pts: [[cx - 16, 36], [cx - 25.5, 45.5], [cx - 28.5, 54]], w: 6.2 },
    { pts: [[cx + 16, 36], [cx + 25.5, 45.5], [cx + 28.5, 54]], w: 6.2 },
    { pts: [[cx - 29, 55.5], [cx - 28.95, 55.5]], w: 8.6 },
    { pts: [[cx + 29, 55.5], [cx + 28.95, 55.5]], w: 8.6 },
  ], T);
  const legs = path(['M', [cx - 17, 74], 'L', [cx - 17.5, 92], 'L', [cx - 3, 92], 'L', [cx - 3, 79], 'L', [cx + 3, 79],
    'L', [cx + 3, 92], 'L', [cx + 17.5, 92], 'L', [cx + 17, 74], 'Z'], W);
  const torso = path(['M', [cx - 13, 32], 'Q', [cx - 20, 32.5], [cx - 20, 41], 'L', [cx - 19, 64],
    'Q', [cx - 19, 76], [cx - 11, 76], 'L', [cx + 11, 76], 'Q', [cx + 19, 76], [cx + 19, 64],
    'L', [cx + 20, 41], 'Q', [cx + 20, 32.5], [cx + 13, 32], 'Z'], W);
  // generous rounded tummy highlight on the lower torso (open hatching, no cluttered dot inside)
  const by = 60.5, rx = 16, ry = 12;
  const inside = (x, y) => ((x - cx) / (rx - 1.8)) ** 2 + ((y - by) / (ry - 1.8)) ** 2 < 1;
  return thin(neck + arms + legs + torso + head) + ellipse(cx, by, rx, ry, W) +
    hatch(inside, [cx - rx, by - ry, cx + rx, by + ry], 8.6, 2.3) + haloPointer(94, by, cx + rx + 4, by);
})();
const svgStomaco = (() => {
  const pipe = path(['M', [48.5, 44], 'Q', [49, 54], [53, 60]], `stroke-width="${STROKE + 1.5}"`);
  const bag = path(['M', [50, 57], 'C', [58, 52], [72, 54], [73, 66], 'C', [74, 80], [62, 88], [50, 87], 'C', [38, 86], [33, 80], [37, 75],
    'C', [41, 71], [46, 77], [53, 74], 'C', [60, 71], [58, 64], [50, 57], 'Z'], K);
  return bust({}) + pipe + bag;
})();
const svgSchiena = (() => {
  // Back-view body map (shifted slightly left) with clean open-hatched back zone (not a black vest) + pointer
  const dx = -5;
  const x0 = 50 + dx;
  const zone = path(['M', [x0 - 14.5, 36], 'Q', [x0, 34.5], [x0 + 14.5, 36], 'L', [x0 + 12.5, 55.5], 'Q', [x0, 57], [x0 - 12.5, 55.5], 'Z'], W);
  const inside = (x, y) => {
    const hw = 13.5 - (y - 36) / 19.5 * 2;
    return y > 37 && y < 54.5 && Math.abs(x - x0) < hw - 1.5;
  };
  return `<g transform="translate(${dx} 0)">${bodyMap({ back: true })}</g>` +
    zone + hatch(inside, [x0 - 15, 35, x0 + 15, 57], 8.8, 2.2) +
    haloPointer(94, 46, x0 + 18.5, 46);
})();
const svgSedere = (() => {
  // Friendly chunky standing figure in side profile (facing right, matching kit/bodyMap weight):
  // rounded rear bottom curve clearly highlighted with open hatching + bold pointer (never black shorts)
  const head = circle(62, 17, 11.5, W) +
    path(['M', [51, 16], 'C', [50.5, 6], [67, 4], [72, 12], 'Q', [63, 10.5], [56, 15], 'Q', [54, 21.5], [51, 16], 'Z'], K) +
    circle(67.2, 16.5, 1.7, KN) + path(['M', [67, 22], 'Q', [70.5, 22.8], [72, 20.5]], 'stroke-width="2"');
  const neck = rect(58, 26, 8, 8, 0, W);
  const leg = path(['M', [54.5, 62], 'L', [54.5, 88.5], 'Q', [54.5, 92], [58, 92], 'L', [74, 92], 'Q', [77.5, 92], [77.5, 88.5],
    'Q', [77.5, 85.5], [71, 85], 'L', [67.5, 84], 'L', [67.5, 62], 'Z'], W);
  const body = path(['M', [54, 32], 'L', [66.5, 32], 'Q', [71.5, 33], [71.5, 41], 'L', [70.5, 57], 'Q', [70, 66.5], [66, 68],
    'L', [52, 68], 'C', [42, 68], [41, 53], [49, 49.5], 'L', [50, 39], 'Q', [50.5, 32], [54, 32], 'Z'], W);
  const arm = tubes([{ pts: [[63, 38.5], [65, 49], [67, 58]], w: 5.8 }], T);
  const butt = path(['M', [52.5, 50], 'C', [42, 52], [41.5, 68], [53, 68.5], 'Q', [61, 67.5], [60, 58.5], 'Q', [59.5, 50.5], [52.5, 50], 'Z'], W);
  const inside = (x, y) => ((x - 51.5) / 7.2) ** 2 + ((y - 59.5) / 7.8) ** 2 < 1;
  return thin(neck + leg + body + arm + head) + butt + hatch(inside, [42, 50, 62, 70], 7.8, 2.2) +
    pointer(10, 59.5, 37, 59.5);
})();

const svgPiede = bold(path(FOOT, W)) + TOES;
const svgCaviglia = thin(path(FOOT, W)) + thin(TOES) + circle(46, 66, 8.5, KN);

const svgMano = hand({ x: 50, y: 50, size: 74, kind: 'open' });
const svgDito = (() => {
  const s = 74 / 60, hx = 50, hy = 50;
  const ix = [hx - 11 * s, hy - 4 * s], it = [hx - 12 * s, hy - 27 * s];
  return thin(hand({ x: hx, y: hy, size: 74, kind: 'open' })) + polyline([ix, it], `stroke-width="${r1(7.6 * s + STROKE)}"`);
})();
const svgUnghia = (() => {
  const finger = tubes([{ pts: [[50, 96], [50, 30]], w: 34 }]);
  const nail = path(['M', [38, 48], 'L', [38, 30], 'Q', [38, 18], [50, 18], 'Q', [62, 18], [62, 30], 'L', [62, 48], 'Q', [50, 53], [38, 48], 'Z'], W);
  const knuckle = thin(path(['M', [40, 72], 'Q', [50, 76], [60, 72]]));
  return finger + knuckle + bold(nail) + path(['M', [56, 26], 'L', [56, 40]]);
})();
// wrist: hand + forearm, the wrist marked by a black band
// polso: forearm lying across the symbol with the hand to the right (thin context),
// the wrist joint marked by a solid black band and pointed at, like testa/collo.
// (Upright open palms are mano / basta / guanto: keep this one horizontal.)
const svgPolso = (() => {
  const hx = 62, hy = 66, sz = 54, k = sz / 60;
  const wx = hx - 32 * k, wy0 = hy - 10 * k, wy1 = hy + 6 * k;          // wrist ends of the kit hand (rot 90)
  const fore = path(['M', [6, wy0 - 3], 'L', [wx, wy0], 'M', [6, wy1 + 3], 'L', [wx, wy1]]);
  const band = rect(wx - 4, wy0 - 3.5, 9, wy1 - wy0 + 7, 2.5, K);
  return thin(fore + hand({ x: hx, y: hy, size: sz, kind: 'open', rot: 90 })) + band + pointer(wx + 0.5, 18, wx + 0.5, wy0 - 7);
})();

const svgPelle = (() => {
  // Natural side-view pinching hand (LIS/ASL gesture for "skin") coming gently from upper-left
  // to lift a smooth soft fold of skin on the back of a clean forearm + hand
  const foreBottom = path(['M', [6, 86], 'L', [46, 83]]);
  const h = hand({ x: 70, y: 76, size: 44, kind: 'open', rot: 90 });
  // Smooth continuous upper forearm skin surface with the lifted fold in bold
  const skinMask = path(['M', [6, 68.5], 'L', [22, 68.5], 'Q', [31, 68], [35.5, 55.5], 'Q', [39.5, 48.5], [43.5, 55.5],
    'Q', [48, 68], [58, 68.5], 'L', [58, 72], 'L', [6, 72], 'Z'], 'fill="#fff" stroke="none"');
  const skinFold = path(['M', [6, 68], 'L', [22, 68], 'Q', [31, 67.5], [35.5, 55.5], 'Q', [39.5, 49], [43.5, 55.5],
    'Q', [48, 67.5], [56, 68]]);
  const foreTopRight = path(['M', [55, 68], 'L', [62, 68]]);
  // Natural angled hand from upper-left: smooth wrist, opposable thumb (left), arching index finger (right),
  // and curled back-finger bump so it unmistakably reads as a friendly cartoon hand
  const curled = path(['M', [45, 23], 'Q', [56.5, 24], [58.5, 32], 'Q', [59.5, 39], [52, 41], 'L', [46, 37]], W);
  const pinchHand = path([
    'M', [19, 18], 'Q', [21, 25], [21, 31], 'Q', [20, 42], [25.5, 50.5], 'Q', [29.5, 56], [34.5, 55.5],
    'Q', [37.5, 55], [37, 51.5], 'Q', [36, 48], [31.5, 44.5], 'Q', [30.5, 39.5], [34.5, 36],
    'Q', [41, 34.5], [45.5, 39.5], 'Q', [47.5, 44], [43, 49.5], 'Q', [41, 52.5], [44, 55.5],
    'Q', [48.5, 57], [52, 49.5], 'Q', [55.5, 40.5], [51.5, 30.5], 'Q', [47.5, 23], [37.5, 18.5], 'L', [34, 15],
  ], W);
  const knuckleLine = path(['M', [49, 32], 'Q', [54.5, 33], [54.5, 37]]);
  return thin(foreBottom + foreTopRight + h + curled + pinchHand + knuckleLine) + skinMask + bold(skinFold);
})();
const svgOsso = `<g transform="rotate(-30 50 50)">${path(['M', [28, 43], 'L', [72, 43], 'A', '9 9 0 1 1', [82, 50], 'A', '9 9 0 1 1', [72, 57],
  'L', [28, 57], 'A', '9 9 0 1 1', [18, 50], 'A', '9 9 0 1 1', [28, 43], 'Z'], W)}</g>`;
const svgSangue = (() => {
  const big = drop(46, 54, 66, { filled: true });
  const shine = `<g stroke="#fff" stroke-width="3">${path(['M', [36, 54], 'Q', [35, 64], [42, 69]])}</g>`;
  return big + shine + drop(76, 76, 22, { filled: true });
})();
const svgPipi = (() => {
  // toilet seen from the side, drops falling into the bowl
  const tank = rect(13, 30, 19, 30, 3, W);
  const bowl = path(['M', [26, 58], 'L', [84, 58], 'Q', [84, 72], [68, 77], 'L', [64, 79], 'L', [66, 92], 'L', [36, 92], 'L', [38, 79], 'Q', [26, 74], [26, 58], 'Z'], W);
  const lid = line(26, 58, 85, 58) + thin(line(30, 64, 80, 64));
  const ds = drop(70, 16, 12) + drop(66, 32, 12) + drop(62, 47, 10);
  return tank + bowl + lid + ds;
})();
const svgCacca = (() => {
  const s = path(['M', [18, 88], 'Q', [10, 88], [12, 80], 'Q', [14, 72], [26, 72], 'Q', [22, 64], [30, 60], 'Q', [34, 58], [38, 59],
    'Q', [36, 50], [44, 46], 'Q', [50, 43], [54, 36], 'Q', [62, 44], [60, 50], 'Q', [70, 52], [68, 60], 'Q', [78, 60], [76, 72],
    'Q', [90, 72], [88, 82], 'Q', [87, 88], [80, 88], 'Z'], W);
  const folds = path(['M', [28, 74], 'Q', [50, 80], [74, 73]]) + path(['M', [38, 60], 'Q', [52, 64], [66, 60]]);
  const stink = thin(path(['M', [22, 52], 'Q', [18, 46], [22, 40], 'Q', [26, 34], [22, 28]]) + path(['M', [80, 52], 'Q', [76, 46], [80, 40], 'Q', [84, 34], [80, 28]]));
  return s + folds + stink;
})();
const svgCorpo = bodyMap({ lw: STROKE });
const svgOmbelico = (() => {
  // Friendly zoomed tummy between a lifted t-shirt hem above and shorts waistband below,
  // with a large, unmistakable swirl belly button + pointer (no awkward nipple dots or tiny speck)
  const dx = -5, cx = 50 + dx;
  const torso = path(['M', [cx - 27, 22], 'Q', [cx - 24, 44], [cx - 23, 56], 'Q', [cx - 24, 65], [cx - 26, 72],
    'L', [cx + 26, 72], 'Q', [cx + 24, 65], [cx + 23, 56], 'Q', [cx + 24, 44], [cx + 27, 22], 'Z'], W);
  // lifted t-shirt hem at the top (so it immediately reads as a child's tummy)
  const shirt = path(['M', [cx - 32, 7], 'L', [cx - 29, 25], 'Q', [cx, 16], [cx + 29, 25], 'L', [cx + 32, 7]], W);
  // shorts/pants waistband at the bottom
  const shorts = path(['M', [cx - 26, 71], 'L', [cx + 26, 71], 'L', [cx + 29, 93], 'L', [cx - 29, 93], 'Z'], W) +
    line(cx - 27, 78, cx + 27, 78) + line(cx, 78, cx, 93);
  // big bold unmistakable belly button (outer dimple + clean inner swirl, crisp at 56px)
  const outer = ellipse(cx, 49, 8.5, 9.5, W);
  const swirl = path(['M', [cx - 3.5, 47.5], 'C', [cx - 3.5, 43.5], [cx + 4, 43.5], [cx + 4, 49], 'C', [cx + 4, 54], [cx - 2.5, 54.5], [cx - 1.5, 50]]);
  return thin(torso + shirt + shorts) + bold(outer) + swirl + pointer(94, 49, cx + 14, 49);
})();
const svgCervello = (() => {
  const headS = thin(circle(50, 54, 38, W) + circle(37, 68, 2.6, KN) + circle(63, 68, 2.6, KN) + path(['M', [43, 78], 'Q', [50, 82], [57, 78]]));
  const brain = path(['M', [22, 50], 'Q', [16, 40], [24, 32], 'Q', [25, 20], [38, 19], 'Q', [50, 10], [62, 19], 'Q', [75, 20], [76, 32],
    'Q', [84, 40], [78, 50], 'Q', [74, 59], [62, 57], 'Q', [50, 62], [38, 57], 'Q', [26, 59], [22, 50], 'Z'], W);
  const folds = path(['M', [50, 17], 'L', [50, 58]]) + path(['M', [30, 34], 'Q', [37, 28], [41, 35], 'Q', [44, 42], [36, 46]]) +
    path(['M', [70, 34], 'Q', [63, 28], [59, 35], 'Q', [56, 42], [64, 46]]) + thin(path(['M', [27, 48], 'Q', [32, 52], [40, 50]]) + path(['M', [73, 48], 'Q', [68, 52], [60, 50]]));
  return headS + brain + folds;
})();
// extra words
const svgLabbro = (() => {
  const up = path(['M', [12, 52], 'Q', [26, 34], [40, 36], 'Q', [46, 37], [50, 41], 'Q', [54, 37], [60, 36], 'Q', [74, 34], [88, 52], 'Q', [50, 50], [12, 52], 'Z'], W);
  const lo = path(['M', [12, 52], 'Q', [50, 54], [88, 52], 'Q', [74, 74], [50, 74], 'Q', [26, 74], [12, 52], 'Z'], W);
  return lo + up;
})();
const svgGuancia = (() => {
  // Big friendly face shifted slightly left; bold open-hatched oval on the right cheek + crisp pointer
  const x = 44, y = 52, r = 34;
  const o = [circle(x - r + 1, y + 3, 6, W), circle(x + r - 1, y + 3, 6, W), circle(x, y, r, W),
    circle(x - 12, y - 5, 3, KN), circle(x + 12, y - 5, 3, KN),
    path(['M', [x - 18, y - 14], 'Q', [x - 12, y - 17.5], [x - 6, y - 14]]),
    path(['M', [x + 6, y - 14], 'Q', [x + 12, y - 17.5], [x + 18, y - 14]]),
    path(['M', [x - 3, y + 6.5], 'Q', [x, y + 9], [x + 3, y + 6.5]]),
    path(['M', [x - 8, y + 16.5], 'Q', [x, y + 22], [x + 8, y + 16.5]])];
  const cx = x + 18.5, cy = y + 6.5, rx = 9.5, ry = 7;
  const inside = (px, py) => ((px - cx) / (rx - 2)) ** 2 + ((py - cy) / (ry - 2)) ** 2 < 1;
  return thin(o.join('')) + ellipse(cx, cy, rx, ry, W) +
    hatch(inside, [cx - rx, cy - ry, cx + rx, cy + ry], 8.2, 2.1) +
    haloPointer(95, cy, cx + rx + 3, cy);
})();
const svgFronte = (() => {
  // Big friendly face shifted slightly left with lowered features (generous forehead space, no competing black hair),
  // clean open-hatched forehead band + crisp pointer
  const x = 44, y = 53, r = 34;
  const browY = y - 1;
  const o = [circle(x - r + 1, y + 6, 6, W), circle(x + r - 1, y + 6, 6, W), circle(x, y, r, W),
    circle(x - 12, y + 7.5, 3, KN), circle(x + 12, y + 7.5, 3, KN),
    path(['M', [x - 18, browY], 'Q', [x - 12, browY - 3.5], [x - 6, browY]]),
    path(['M', [x + 6, browY], 'Q', [x + 12, browY - 3.5], [x + 18, browY]]),
    path(['M', [x - 3, y + 15.5], 'Q', [x, y + 18], [x + 3, y + 15.5]]),
    path(['M', [x - 9, y + 23.5], 'Q', [x, y + 28], [x + 9, y + 23.5]])];
  const fcx = x, fcy = y - 16, rx = 19, ry = 7;
  const band = ellipse(fcx, fcy, rx, ry, W);
  const inside = (px, py) => ((px - fcx) / (rx - 2.2)) ** 2 + ((py - fcy) / (ry - 2)) ** 2 < 1;
  return thin(o.join('')) + band +
    hatch(inside, [fcx - rx, fcy - ry, fcx + rx, fcy + ry], 8.6, 2.2) +
    haloPointer(95, fcy, fcx + rx + 3, fcy);
})();

// ───────────────────────── entries ─────────────────────────
const N = (id, lemma, gender, svg, more = {}) => ({ id, lemma, pos: 'noun', category: 'body', gender, svg, tags: ['corpo'], ...more });

export default [
  N('corpo', 'corpo', 'm', svgCorpo),
  N('testa', 'testa', 'f', svgTesta, { synonyms: ['testolina'], tags: ['corpo', 'mal di testa'] }),
  N('faccia', 'faccia', 'f', svgFaccia, { plural: 'facce' }),
  N('capello', 'capello', 'm', svgCapelli, { plural: 'capelli', countable: false, tags: ['corpo', 'capelli', 'pettinare'] }),
  N('cervello', 'cervello', 'm', svgCervello, { plural: 'cervelli' }),
  N('occhio', 'occhio', 'm', svgOcchio, { plural: 'occhi', synonyms: ['occhietto'] }),
  N('orecchio', 'orecchio', 'm', svgOrecchio, { plural: 'orecchie', tags: ['corpo', 'sentire', 'orecchie'] }),
  N('naso', 'naso', 'm', svgNaso, { plural: 'nasi', synonyms: ['nasino'] }),
  N('bocca', 'bocca', 'f', svgBocca, { plural: 'bocche' }),
  N('labbro', 'labbro', 'm', svgLabbro, { plural: 'labbra' }),
  N('dente', 'dente', 'm', svgDente, { plural: 'denti', synonyms: ['dentino'] }),
  N('lingua', 'lingua', 'f', svgLingua, { plural: 'lingue' }),
  N('fronte', 'fronte', 'f', svgFronte, { plural: 'fronti', tags: ['corpo', 'febbre'] }),
  N('guancia', 'guancia', 'f', svgGuancia, { plural: 'guance', synonyms: ['guanciotta'] }),
  N('collo', 'collo', 'm', svgCollo, { plural: 'colli' }),
  N('gola', 'gola', 'f', svgGola, { plural: 'gole', tags: ['corpo', 'mal di gola', 'tosse'] }),
  N('spalla', 'spalla', 'f', svgSpalla, { plural: 'spalle' }),
  N('petto', 'petto', 'm', svgPetto, { plural: 'petti' }),
  N('cuore', 'cuore', 'm', svgCuore, { plural: 'cuori', synonyms: ['cuoricino'] }),
  N('polmone', 'polmone', 'm', svgPolmone, { plural: 'polmoni', tags: ['corpo', 'respirare', 'fiato'] }),
  N('stomaco', 'stomaco', 'm', svgStomaco, { plural: 'stomaci', tags: ['corpo', 'mal di stomaco', 'vomito'] }),
  N('pancia', 'pancia', 'f', svgPancia, { plural: 'pance', synonyms: ['pancina'], tags: ['corpo', 'mal di pancia'] }),
  N('ombelico', 'ombelico', 'm', svgOmbelico, { plural: 'ombelichi' }),
  N('schiena', 'schiena', 'f', svgSchiena, { plural: 'schiene' }),
  N('body_sedere', 'sedere', 'm', svgSedere, { plural: 'sederi', synonyms: ['culetto'] }),
  N('braccio', 'braccio', 'm', svgBraccio, { plural: 'braccia' }),
  N('gomito', 'gomito', 'm', svgGomito, { plural: 'gomiti' }),
  N('polso', 'polso', 'm', svgPolso, { plural: 'polsi', tags: ['corpo', 'braccialetto'] }),
  N('mano', 'mano', 'f', svgMano, { plural: 'mani', synonyms: ['manina'] }),
  N('dito', 'dito', 'm', svgDito, { plural: 'dita', synonyms: ['ditino'] }),
  N('unghia', 'unghia', 'f', svgUnghia, { plural: 'unghie' }),
  N('gamba', 'gamba', 'f', svgGamba, { plural: 'gambe' }),
  N('ginocchio', 'ginocchio', 'm', svgGinocchio, { plural: 'ginocchia' }),
  N('caviglia', 'caviglia', 'f', svgCaviglia, { plural: 'caviglie' }),
  N('piede', 'piede', 'm', svgPiede, { plural: 'piedi', synonyms: ['piedino'] }),
  N('pelle', 'pelle', 'f', svgPelle, { plural: 'pelli' }),
  N('osso', 'osso', 'm', svgOsso, { plural: 'ossa' }),
  N('sangue', 'sangue', 'm', svgSangue, { countable: false, tags: ['corpo', 'prelievo', 'ferita'] }),
  N('pipi', 'pipì', 'f', svgPipi, { invariable: true, countable: false, synonyms: ['urina'], tags: ['corpo', 'bagno', 'gabinetto'] }),
  N('cacca', 'cacca', 'f', svgCacca, { countable: false, synonyms: ['popò'], tags: ['corpo', 'bagno', 'gabinetto'] }),
];
