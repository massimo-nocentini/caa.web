// Category "objects": everyday objects useful for a child in hospital and at home
// (home & furniture, personal care, clothes, toys & games, school & arts,
// electronics & hospital comfort). Original B&W line art on viewBox 0 0 100 100.
import {
  GROUND, r1, path, circle, ellipse, line, polyline, rect,
  drop, star, heart, soundWaves, speechBubble,
} from './kit.js';

// ─────────────────────────── local helpers ───────────────────────────

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const DEG = Math.PI / 180;

/** Closed polygon through points. */
const poly = (pts, attrs = W) => path(['M', ...pts.flatMap((p, i) => (i ? ['L', p] : [p])), 'Z'], attrs);

/** Local (u, v) axis mapper anchored at (ox, oy), rotated by deg degrees. */
function axis(ox, oy, deg) {
  const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG);
  return ([u, v]) => [ox + u * c - v * s, oy + u * s + v * c];
}
const mapS = (m, segs) => segs.map(s => (typeof s === 'string' ? s : m(s)));

/** Six-arm snowflake centred at (cx, cy) with arm radius r. */
function snowflake(cx, cy, r = 16) {
  let s = '';
  for (let i = 0; i < 6; i++) {
    const a = (-90 + 60 * i) * DEG;
    const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    s += line(cx, cy, cx + ux * r, cy + uy * r);
    const bx = cx + ux * r * 0.62, by = cy + uy * r * 0.62, bl = r * 0.28;
    s += polyline([
      [bx + (ux * 0.6 + nx * 0.8) * bl, by + (uy * 0.6 + ny * 0.8) * bl],
      [bx, by],
      [bx + (ux * 0.6 - nx * 0.8) * bl, by + (uy * 0.6 - ny * 0.8) * bl],
    ]);
  }
  return s;
}

// ─────────────────────────── symbols ───────────────────────────

const S = {};

// --- home, furniture & bags ------------------------------------------------

// key: round bow on left, shaft right, two distinct teeth
S.chiave = (() => {
  let s = path(['M', [44, 44], 'L', [86, 44], 'Q', [91, 44], [91, 50], 'Q', [91, 56], [86, 56],
    'L', [85, 56], 'L', [85, 72], 'L', [77, 72], 'L', [77, 56],
    'L', [70, 56], 'L', [70, 68], 'L', [62, 68], 'L', [62, 56], 'L', [44, 56], 'Z'], W);
  s += line(48, 50, 82, 50);
  s += circle(29, 50, 20, W) + circle(24, 50, 6.5, W);
  return s;
})();

// handbag: wide body, twin arched handles, front flap & clasp (distinct from zaino)
S.borsa = (() => {
  let s = path(['M', [36, 44], 'C', [36, 20], [64, 20], [64, 44]]);
  s += path(['M', [42, 44], 'C', [42, 27], [58, 27], [58, 44]]);
  s += path(['M', [19, 43], 'L', [81, 43], 'L', [88, 84], 'Q', [88, 90], [81, 90], 'L', [19, 90], 'Q', [12, 90], [12, 84], 'Z'], W);
  s += path(['M', [18, 46], 'Q', [50, 66], [82, 46]]);
  s += rect(44, 52, 12, 12, 3, W) + circle(50, 58, 2.2, DOT);
  return s;
})();

// sturdy wooden chair in crisp side profile facing right (distinct from sedia a rotelle)
S.sedia = (() => {
  // far legs (cleanly inset behind seat, slightly shorter for depth)
  let s = rect(35, 60, 6.5, 26, 1.5, W) + rect(61, 60, 6.5, 26, 1.5, W);
  // stretcher rung between legs
  s += line(31, 76, 72, 76);
  // backrest & near back leg (gentle ergonomic curve, one continuous sturdy wooden post)
  s += path(['M', [22, 16], 'Q', [22, 13], [26, 13], 'L', [29, 13], 'Q', [32, 13], [32, 17],
    'L', [34, 52], 'L', [34, 91], 'L', [26, 91], 'L', [26, 54], 'Z'], W);
  // slight curved backrest pad hugging the upper post
  s += path(['M', [22, 18], 'Q', [20, 28], [23, 39], 'L', [33, 39], 'Q', [35, 28], [32, 18], 'Z'], W);
  // thick horizontal seat slab with rounded front edge
  s += rect(25, 52, 53, 9, 3.5, W);
  // near front leg to ground
  s += rect(69, 61, 8, 30, 1.5, W);
  return s;
})();

// table in clean 3/4 view
S.tavolo = (() => {
  // back legs (shorter in perspective)
  let s = rect(24, 52, 6.5, 30, 1.5, W) + rect(69.5, 52, 6.5, 30, 1.5, W);
  // tabletop & front apron
  s += poly([[20, 32], [80, 32], [92, 47], [8, 47]]);
  s += rect(8, 47, 84, 7, 1.5, W);
  // front legs to ground
  s += rect(14, 54, 7, 38, 1.5, W) + rect(79, 54, 7, 38, 1.5, W);
  return s;
})();

// wardrobe: double doors with twin knobs, crown top, bottom drawer & feet (distinct from porta)
S.armadio = (() => {
  let s = rect(22, 85, 8, 7, 1.5, W) + rect(70, 85, 8, 7, 1.5, W);
  s += rect(18, 18, 64, 68, 2, W);
  s += rect(14, 13, 72, 6.5, 2, W);
  // doors & bottom drawer
  s += line(18, 69, 82, 69) + line(50, 19.5, 50, 69);
  s += rect(23, 25, 17, 38, 2, W) + rect(60, 25, 17, 38, 2, W);
  s += circle(44.5, 46, 2.5, DOT) + circle(55.5, 46, 2.5, DOT);
  s += line(42, 77.5, 58, 77.5);
  return s;
})();

// bedside table lamp (distinct from luce bulb)
S.lampada = (() => {
  let s = rect(46, 52, 8, 30, 1, W);
  s += path(['M', [28, 90], 'Q', [30, 78], [50, 78], 'Q', [70, 78], [72, 90], 'Z'], W);
  // pull chain
  s += line(62, 54, 62, 67) + circle(62, 69, 3, K);
  // shade & top finial
  s += circle(50, 17, 3, W);
  s += poly([[31, 20], [69, 20], [82, 54], [18, 54]]);
  // subtle warm glow marks on sides (below top corners)
  s += line(14, 34, 8, 32) + line(12, 45, 7, 46) + line(86, 34, 92, 32) + line(88, 45, 93, 46);
  return s;
})();

// hand mirror (oval frame + glass shine + handle)
S.specchio = (() => {
  let s = path(['M', [44, 62], 'L', [42, 85], 'Q', [42, 92], [50, 92], 'Q', [58, 92], [58, 85], 'L', [56, 62], 'Z'], W);
  s += circle(50, 84, 2.4, DOT);
  s += ellipse(50, 39, 25, 28, W) + ellipse(50, 39, 18.5, 21.5, W);
  s += line(39, 37, 48, 25) + line(42, 47, 58, 28) + line(52, 50, 60, 40);
  return s;
})();

// curtains on a ringed rod with tiebacks (no window panes — distinct from finestra)
S.tenda = (() => {
  // rod + finials
  let s = line(10, 18, 90, 18) + circle(9, 18, 3.5, K) + circle(91, 18, 3.5, K);
  // left & right draped curtains
  s += path(['M', [14, 21], 'L', [46, 21], 'Q', [42, 42], [29, 54], 'Q', [40, 70], [42, 90], 'L', [14, 90], 'Z'], W);
  s += path(['M', [86, 21], 'L', [54, 21], 'Q', [58, 42], [71, 54], 'Q', [60, 70], [58, 90], 'L', [86, 90], 'Z'], W);
  // one clean soft vertical fold line per curtain (airy at 56px)
  s += path(['M', [28, 21], 'Q', [26, 40], [21, 54], 'Q', [27, 70], [28, 90]]);
  s += path(['M', [72, 21], 'Q', [74, 40], [79, 54], 'Q', [73, 70], [72, 90]]);
  // tiebacks
  s += rect(12, 51, 19, 6, 3, W) + rect(69, 51, 19, 6, 3, W);
  // curtain rings along rod
  for (const x of [19, 30, 41, 59, 70, 81]) s += circle(x, 19.5, 3, W);
  return s;
})();

// wastebasket with crumpled paper balls
S.cestino = (() => {
  // angular crumpled paper ball peeking out of top
  let s = poly([[34, 30], [37, 17], [47, 13], [56, 17], [65, 15], [68, 24], [64, 30]]);
  s += polyline([[42, 22], [49, 25], [56, 19]]) + line(49, 25, 51, 30);
  // bin body & rim
  s += poly([[22, 36], [78, 36], [71, 90], [29, 90]]);
  s += rect(17, 29, 66, 8, 3, W);
  s += line(36, 44, 39, 82) + line(50, 44, 50, 82) + line(64, 44, 61, 82);
  return s;
})();

// open cardboard box with 4 flaps (distinct from regalo)
S.scatola = (() => {
  // back interior diamond + back-left & back-right flaps
  let s = poly([[50, 28], [18, 42], [50, 56], [82, 42]]);
  s += line(50, 28, 50, 54);
  s += poly([[18, 42], [50, 28], [41, 17], [9, 31]]);
  s += poly([[50, 28], [82, 42], [91, 31], [59, 17]]);
  // front walls
  s += poly([[18, 42], [50, 56], [50, 90], [18, 76]]);
  s += poly([[82, 42], [50, 56], [50, 90], [82, 76]]);
  // front-left & front-right open flaps
  s += poly([[18, 42], [50, 56], [42, 68], [10, 54]]);
  s += poly([[50, 56], [82, 42], [90, 54], [58, 68]]);
  return s;
})();

// desk fan
S.ventilatore = (() => {
  let s = rect(45, 68, 10, 14, 0, W);
  s += path(['M', [24, 91], 'Q', [26, 80], [50, 80], 'Q', [74, 80], [76, 91], 'Z'], W);
  s += circle(44, 86.5, 2, DOT) + circle(56, 86.5, 2, DOT);
  // cage
  s += circle(50, 42, 29, W);
  // 3 fuller curved blades
  for (let i = 0; i < 3; i++) {
    const m = axis(50, 42, -90 + i * 120);
    s += path(mapS(m, ['M', [0, 0], 'C', [8, -12], [24, -12], [24, 0], 'C', [24, 11], [10, 8], [0, 0], 'Z']), W);
  }
  s += circle(50, 42, 5.8, K);
  return s;
})();

// --- personal care & hygiene -----------------------------------------------

// comb: sleek curved spine & long evenly-spaced teeth, gently tilted '\' (distinct from brush)
S.pettine = (() => {
  const m = axis(50, 50, 22), M = (segs, a = W) => path(mapS(m, segs), a);
  let s = '';
  for (let i = 0; i < 9; i++) {
    const u = -36 + i * 9;
    s += M(['M', [u, -4], 'L', [u, 22]], '');
  }
  s += M(['M', [-42, -4], 'Q', [-42, -16], [-28, -16], 'L', [28, -16], 'Q', [42, -16], [42, -4], 'Z'], W);
  return s;
})();

// hairbrush in side profile: handle + domed back + 5 bold ball-tipped bristle pins
S.spazzola = (() => {
  let s = '';
  for (const [x, top] of [[45, 30], [54, 25], [64, 23], [74, 25], [83, 30]]) {
    s += line(x, 52, x, top) + circle(x, top, 3.2, DOT);
  }
  // cushion pad
  s += path(['M', [40, 54], 'Q', [64, 42], [88, 54], 'Z'], W);
  // handle + domed back
  s += path(['M', [10, 62], 'Q', [10, 56], [17, 56], 'L', [38, 56], 'Q', [40, 52], [44, 52], 'L', [86, 52], 'Q', [91, 52], [90, 60],
    'Q', [88, 75], [64, 75], 'Q', [45, 75], [38, 66], 'L', [17, 68], 'Q', [10, 68], [10, 62], 'Z'], W);
  s += circle(18, 62, 2.4, DOT);
  return s;
})();

// tissue pulled high out of a tissue box
S.fazzoletto = (() => {
  // box in clean 3/4 view
  let s = poly([[14, 58], [26, 46], [74, 46], [86, 58]]);
  s += rect(14, 58, 72, 30, 3, W);
  s += ellipse(50, 52, 16, 4, K);
  // billowing soft tissue rising out of the slot
  s += path(['M', [38, 52], 'C', [24, 40], [22, 22], [35, 16], 'Q', [45, 24], [54, 14],
    'Q', [68, 17], [71, 31], 'C', [71, 41], [65, 45], [61, 52], 'Z'], W);
  s += path(['M', [45, 50], 'Q', [42, 36], [46, 25]]) + path(['M', [55, 50], 'Q', [58, 36], [56, 24]]);
  return s;
})();

// wet wipe pouch: clean crimped pillow-pack + single wipe sheet emerging + water drops (distinct from fazzoletto)
S.salvietta = (() => {
  // crimped sealed ends
  let s = polyline([[16, 52], [9, 57], [14, 63], [9, 69], [14, 75], [9, 81], [16, 85]]);
  s += polyline([[84, 52], [91, 57], [86, 63], [91, 69], [86, 75], [91, 81], [84, 85]]);
  // pouch body
  s += rect(15, 49, 70, 39, 8, W);
  // clean oval dispenser slot on top
  s += ellipse(45, 55, 17, 6, W);
  // crisp soft wavy wet-wipe sheet emerging cleanly
  s += path(['M', [36, 55], 'L', [34, 26], 'Q', [40, 21], [46, 25], 'Q', [52, 29], [58, 24], 'L', [55, 55], 'Z'], W);
  s += path(['M', [41, 37], 'Q', [46, 35], [51, 37]]);
  // water drops on upper right for "wet"
  s += drop(76, 27, 14, { filled: true }) + drop(87, 40, 10, { filled: true });
  return s;
})();

// water bottle (distinct from borraccia & biberon)
S.bottiglia = (() => {
  let s = rect(41, 10, 18, 9, 2, W) + line(46, 10, 46, 19) + line(54, 10, 54, 19);
  s += path(['M', [43, 19], 'L', [43, 27], 'C', [43, 34], [30, 37], [30, 48], 'L', [30, 85],
    'Q', [30, 91], [38, 91], 'L', [62, 91], 'Q', [70, 91], [70, 85], 'L', [70, 48],
    'C', [70, 37], [57, 34], [57, 27], 'L', [57, 19], 'Z'], W);
  s += rect(30, 51, 40, 25, 0, W);
  s += drop(50, 64, 16, { filled: true });
  return s;
})();

// kids' sports canteen / water flask with carry loop & flip spout (distinct from bottiglia)
S.borraccia = (() => {
  // carry loop on left-top & flip drinking spout on right-top (cleanly separated)
  let s = path(['M', [36, 23], 'C', [34, 10], [52, 10], [50, 23]]);
  s += path(['M', [56, 22], 'L', [68, 12], 'L', [74, 17], 'L', [63, 27], 'Z'], W);
  // chunky screw cap
  s += rect(33, 22, 34, 11, 3, W);
  // sturdy metal flask body
  s += rect(25, 33, 50, 58, 13, W);
  s += line(25, 46, 75, 46) + line(25, 77, 75, 77);
  s += star(50, 61.5, 10, { filled: true });
  return s;
})();

// crisp bedsheet: clean top-down bed with plain pillow + smooth white sheet turned down & corner peeled back
// (no patchwork like coperta, no hospital rails/wheels like letto)
S.lenzuolo = (() => {
  // simple rectangular mattress outline
  let s = rect(18, 14, 64, 76, 5, W);
  // subtle plain pillow at top for immediate "bed" context
  s += rect(27, 20, 46, 15, 6, W);
  // crisp smooth white sheet covering the lower 2/3, with wide turned-down top cuff and folded corner
  s += path(['M', [18, 42], 'L', [82, 42], 'L', [82, 85], 'Q', [82, 90], [77, 90], 'L', [23, 90], 'Q', [18, 90], [18, 85], 'Z'], W);
  // wide crisp turned-down sheet cuff across the top of the sheet
  s += rect(18, 42, 64, 12, 0, W);
  // dramatic lifted & folded-back top-right corner of the sheet showing its thin crisp fabric
  s += path(['M', [54, 42], 'L', [82, 42], 'L', [82, 70], 'Z'], W);
  s += path(['M', [54, 42], 'L', [82, 70], 'Q', [64, 72], [56, 64], 'Q', [51, 56], [54, 42], 'Z'], W);
  // subtle smooth fabric hem fold near bottom
  s += path(['M', [26, 78], 'Q', [46, 81], [66, 78]]);
  return s;
})();

// --- clothes & weather -----------------------------------------------------

// open umbrella
S.ombrello = (() => {
  let s = line(50, 12, 50, 18);
  s += path(['M', [50, 48], 'L', [50, 82], 'Q', [50, 91], [41, 91], 'Q', [33, 91], [33, 83]]);
  s += path(['M', [10, 53], 'C', [10, 24], [30, 17], [50, 17], 'C', [70, 17], [90, 24], [90, 53],
    'Q', [77, 45], [64, 53], 'Q', [50, 45], [36, 53], 'Q', [23, 45], [10, 53], 'Z'], W);
  s += path(['M', [50, 17], 'Q', [36, 31], [36, 52]]) + path(['M', [50, 17], 'Q', [64, 31], [64, 52]]);
  return s;
})();

// baseball cap (side profile, visor pointing right)
S.cappello = (() => {
  let s = circle(42, 26, 4, W);
  s += path(['M', [13, 66], 'C', [12, 36], [28, 27], [43, 27], 'C', [60, 27], [71, 39], [72, 58], 'L', [13, 66], 'Z'], W);
  s += path(['M', [13, 64], 'L', [66, 57], 'Q', [82, 56], [91, 64], 'Q', [89, 71], [74, 70], 'L', [15, 70], 'Q', [12, 69], [13, 64], 'Z'], W);
  s += path(['M', [42, 27], 'Q', [49, 44], [46, 60]]) + circle(30, 44, 2.2, DOT);
  return s;
})();

// winter jacket with collar, long sleeves, zipper & pockets (distinct from maglietta & pigiama)
S.giacca = (() => {
  let s = path(['M', [36, 17], 'L', [21, 24], 'L', [9, 65], 'L', [21, 69], 'L', [29, 45],
    'L', [29, 88], 'L', [71, 88], 'L', [71, 45],
    'L', [79, 69], 'L', [91, 65], 'L', [79, 24], 'L', [64, 17], 'Q', [50, 23], [36, 17], 'Z'], W);
  // collar lapels
  s += path(['M', [36, 17], 'L', [41, 32], 'L', [50, 26], 'L', [59, 32], 'L', [64, 17]]);
  // zipper + pull + cuffs + hem + pockets
  s += line(50, 26, 50, 88) + rect(47, 35, 6, 8, 1.5, K);
  s += line(11, 59, 23, 63) + line(89, 59, 77, 63) + line(29, 81, 71, 81);
  s += line(35, 62, 43, 73) + line(65, 62, 57, 73);
  return s;
})();

// winter scarf: natural draped neck wrap + twin striped hanging ends with fringe
S.sciarpa = (() => {
  // right shorter end behind
  let s = path(['M', [54, 38], 'L', [72, 38], 'L', [75, 76], 'L', [55, 76], 'Z'], W);
  s += line(55, 62, 74, 62) + line(55, 69, 74.5, 69);
  for (const x of [58, 65, 72]) s += line(x, 76, x, 84);
  // left longer end draped in front
  s += path(['M', [28, 36], 'L', [52, 38], 'L', [50, 84], 'L', [25, 84], 'Z'], W);
  s += line(26, 67, 50.5, 67) + line(25.5, 75, 50, 75);
  for (const x of [29, 37.5, 46]) s += line(x, 84, x, 92);
  // natural cozy wrapped neck fold
  s += path(['M', [23, 25], 'Q', [50, 14], [77, 25], 'Q', [80, 35], [72, 42],
    'Q', [50, 47], [28, 42], 'Q', [20, 35], [23, 25], 'Z'], W);
  // diagonal wrap-over tuck fold
  s += path(['M', [30, 41], 'Q', [50, 32], [73, 25]]) + path(['M', [35, 25], 'Q', [50, 29], [64, 24]]);
  return s;
})();

// trousers
S.pantaloni = (() => {
  let s = path(['M', [24, 14], 'L', [76, 14], 'L', [79, 90], 'L', [57, 90], 'L', [50, 47], 'L', [43, 90], 'L', [21, 90], 'Z'], W);
  s += line(24, 24, 76, 24) + circle(50, 19, 2.2, DOT);
  s += path(['M', [50, 24], 'L', [50, 40], 'Q', [50, 45], [45, 45]]);
  s += path(['M', [24, 36], 'Q', [34, 35], [36, 24]]) + path(['M', [76, 36], 'Q', [66, 35], [64, 24]]);
  return s;
})();

// briefs / underpants (elastic waistband + Y-seam, NO side tabs — distinct from pannolino)
S.mutande = (() => {
  let s = path(['M', [17, 28], 'L', [83, 28], 'L', [83, 44], 'C', [68, 48], [62, 62], [60, 79],
    'Q', [50, 83], [40, 79], 'C', [38, 62], [32, 48], [17, 44], 'Z'], W);
  // ribbed elastic waistband
  s += rect(17, 24, 66, 11, 2, W);
  for (const x of [28, 39, 50, 61, 72]) s += line(x, 24, x, 35);
  // leg trim + front seam
  s += path(['M', [41, 43], 'Q', [45, 58], [46, 75]]) + path(['M', [59, 43], 'Q', [55, 58], [54, 75]]);
  return s;
})();

// --- toys & games ----------------------------------------------------------

// 3D cube die (1, 2, 3 pips)
S.dado = (() => {
  let s = poly([[50, 14], [84, 32], [50, 50], [16, 32]]);
  s += poly([[16, 32], [50, 50], [50, 88], [16, 70]]);
  s += poly([[84, 32], [50, 50], [50, 88], [84, 70]]);
  // top: 1
  s += ellipse(50, 32, 5.2, 3.2, DOT);
  // left: 2
  s += circle(27, 48, 3.6, DOT) + circle(39, 71, 3.6, DOT);
  // right: 3
  s += circle(60, 73, 3.5, DOT) + circle(67, 60, 3.5, DOT) + circle(74, 47, 3.5, DOT);
  return s;
})();

// playing card: Ace of Hearts (stroke-drawn 'A' + centre & corner hearts)
S.carta_da_gioco = (() => {
  let s = rect(22, 12, 56, 76, 6, W);
  // bold centre heart
  s += heart(50, 53, 28, { filled: true });
  // small top-left 'A' (strokes) & corner heart
  s += polyline([[29, 30], [33, 19], [37, 30]]) + line(30.5, 26.5, 35.5, 26.5);
  s += heart(33, 38, 8.5, { filled: true });
  // bottom-right corner heart
  s += heart(67, 75, 8.5, { filled: true });
  return s;
})();

// play-dough: squat open tub with popped lid + flattened wavy dough slab with star imprint & clay ball
S.plastilina = (() => {
  // popped-off lid tilted behind-left of the tub
  const lm = axis(30, 24, -22);
  let s = path(mapS(lm, ['M', [-20, -4], 'L', [20, -4], 'L', [20, 4], 'L', [-20, 4], 'Z']), W);
  // squat wide play-dough tub with clean centred label box
  s += poly([[16, 39], [56, 39], [53, 72], [19, 72]]);
  s += rect(13, 34, 46, 7, 3, W) + rect(24, 48, 24, 13, 2, W);
  // flattened wavy blob/slab of play-dough rolled out in front-right with a star cutout pressed in
  s += path(['M', [36, 78], 'C', [34, 65], [48, 56], [62, 58], 'C', [76, 56], [90, 64], [89, 76],
    'C', [88, 88], [72, 91], [58, 88], 'C', [46, 91], [37, 86], [36, 78], 'Z'], W);
  s += star(62, 73, 10, { filled: true });
  // little rolled clay ball next to tub
  s += circle(77, 43, 9.5, W) + path(['M', [72, 40], 'Q', [74, 37], [78, 37]]);
  return s;
})();

// bubble wand helper (reused by singular & plural variants of bolla di sapone)
const bubbleWand = () => {
  const m = axis(30, 56, 46);
  return path(mapS(m, ['M', [14, -3], 'L', [52, -3], 'Q', [56, -3], [56, 0], 'Q', [56, 3], [52, 3], 'L', [14, 3], 'Z']), W) +
    path(mapS(m, ['M', [-14, 0], 'A', '14 10 0 1 0', [14, 0], 'A', '14 10 0 1 0', [-14, 0], 'Z']), W) +
    path(mapS(m, ['M', [-8, 0], 'A', '8 5 0 1 0', [8, 0], 'A', '8 5 0 1 0', [-8, 0], 'Z']), W);
};

// soap bubble (singular): bubble wand + one big glossy floating bubble
S.bolla_di_sapone = bubbleWand() +
  circle(62, 34, 19, W) + path(['M', [51, 29], 'Q', [54, 21], [63, 20]]);

// soap bubbles (plural variant): one wand + cluster of four floating glossy bubbles (no tangled double wand)
S.bolle_di_sapone = bubbleWand() +
  circle(64, 31, 15, W) + path(['M', [56, 27], 'Q', [58, 21], [64, 20]]) +
  circle(38, 25, 9.5, W) + path(['M', [34, 22], 'Q', [35, 19], [38, 19]]) +
  circle(80, 52, 8.5, W) + path(['M', [77, 49], 'Q', [78, 47], [81, 46]]) +
  circle(54, 55, 6, W);

// kite: diamond with cross spars + flowing tail with bowties
S.aquilone = (() => {
  // flowing tail string
  let s = path(['M', [47, 62], 'C', [36, 72], [44, 80], [32, 85], 'C', [22, 89], [18, 86], [12, 91]]);
  // bowties along tail
  const bow = (x, y, ang) => {
    const m = axis(x, y, ang);
    return path(mapS(m, ['M', [0, 0], 'L', [-7, -4.5], 'L', [-7, 4.5], 'Z', 'M', [0, 0], 'L', [7, -4.5], 'L', [7, 4.5], 'Z']), K);
  };
  s += bow(39, 73, 25) + bow(24, 87, -15);
  // kite diamond & cross spars
  s += poly([[63, 12], [85, 39], [47, 62], [25, 35]]);
  s += line(63, 12, 47, 62) + line(25, 35, 85, 39);
  return s;
})();

// toy steam locomotive facing right on ground rail
S.trenino = (() => {
  // steam puffs (kept clear of top-left corner)
  let s = path(['M', [60, 24], 'Q', [54, 15], [64, 14], 'Q', [72, 11], [75, 19], 'Q', [76, 25], [68, 25], 'Z'], W);
  s += circle(44, 19, 5.5, W);
  // funnel, steam dome, cab, boiler, cowcatcher
  s += poly([[64, 48], [61, 30], [77, 30], [74, 48]]);
  s += path(['M', [48, 48], 'A', '6 6 0 0 1', [60, 48]], W);
  s += rect(15, 33, 28, 45, 3, W) + rect(11, 27, 36, 7, 3, W) + rect(22, 40, 14, 14, 2, W);
  s += rect(43, 47, 38, 31, 3, W);
  s += poly([[81, 66], [92, 78], [81, 78]]);
  // wheels & connecting rod on track
  s += line(8, 90, 92, 90);
  s += circle(27, 79, 11, W) + circle(27, 79, 3.2, DOT);
  s += circle(53, 82, 8, W) + circle(53, 82, 2.5, DOT);
  s += circle(73, 82, 8, W) + circle(73, 82, 2.5, DOT);
  s += line(53, 82, 73, 82);
  return s;
})();

// retro toy robot standing on ground
S.robot = (() => {
  // antenna
  let s = line(50, 20, 50, 12) + circle(50, 10, 3.5, K);
  // arms & pincer claws
  s += polyline([[28, 52], [16, 52], [16, 67]]) + path(['M', [11, 72], 'A', '5 5 0 1 1', [21, 72]]);
  s += polyline([[72, 52], [84, 52], [84, 67]]) + path(['M', [79, 72], 'A', '5 5 0 1 1', [89, 72]]);
  // legs & boots
  s += rect(34, 73, 12, 13, 2, W) + rect(54, 73, 12, 13, 2, W);
  s += rect(30, 84, 17, 7, 3, W) + rect(53, 84, 17, 7, 3, W);
  // torso + control panel
  s += rect(45, 42, 10, 6, 0, W) + rect(28, 47, 44, 27, 4, W);
  s += rect(35, 53, 30, 14, 2, W) + circle(42, 60, 2.5, DOT) + circle(50, 60, 2.5, DOT) + circle(58, 60, 2.5, DOT);
  // head + ears + eyes + grid mouth
  s += rect(25, 27, 6, 8, 1.5, K) + rect(69, 27, 6, 8, 1.5, K);
  s += rect(31, 20, 38, 22, 5, W);
  s += circle(41, 29, 3, DOT) + circle(59, 29, 3, DOT);
  s += rect(39, 35, 22, 4.5, 1.5, W) + line(46, 35, 46, 39.5) + line(54, 35, 54, 39.5);
  return s;
})();

// friendly cartoon dinosaur standing in side profile facing right
S.dinosauro = (() => {
  // bold back dorsal plates (drawn behind body)
  let s = poly([[50, 24], [39, 19], [45, 33]]) +
    poly([[46, 35], [33, 33], [41, 46]]) +
    poly([[39, 48], [26, 47], [34, 59]]) +
    poly([[29, 61], [17, 58], [23, 70]]);
  // far leg
  s += path(['M', [56, 72], 'L', [57, 89], 'L', [68, 89], 'Q', [70, 84], [64, 83], 'L', [63, 72], 'Z'], W);
  // main body, tail, upright neck & friendly head
  s += path(['M', [10, 76], 'Q', [22, 72], [32, 60], 'C', [39, 50], [45, 40], [48, 28],
    'C', [50, 17], [60, 15], [70, 18], 'L', [82, 21], 'Q', [89, 23], [88, 30], 'Q', [87, 37], [78, 37],
    'L', [66, 37], 'Q', [65, 46], [68, 56], 'C', [70, 68], [63, 78], [46, 78],
    'C', [32, 78], [20, 82], [10, 76], 'Z'], W);
  // near leg
  s += path(['M', [39, 72], 'L', [39, 90], 'L', [52, 90], 'Q', [54, 85], [48, 84], 'L', [48, 72], 'Z'], W);
  // tiny arm
  s += path(['M', [65, 51], 'L', [76, 53], 'Q', [78, 56], [74, 58], 'L', [66, 57]]);
  // face details & belly spots
  s += circle(64, 24, 2.6, DOT) + circle(82, 25, 1.5, DOT) + path(['M', [70, 32], 'Q', [76, 35], [82, 31]]);
  s += circle(48, 60, 3.2, W) + circle(56, 65, 2.5, W);
  return s;
})();

// comic book page with panels, speech bubble & action star burst (distinct from libro & disegno)
S.fumetto = (() => {
  let s = rect(14, 14, 72, 76, 3, W);
  s += line(14, 50, 86, 50) + line(47, 14, 47, 50);
  // top-left panel: smiling comic character
  s += circle(30.5, 33, 9.5, W) + circle(27.5, 31.5, 1.6, DOT) + circle(33.5, 31.5, 1.6, DOT) +
    path(['M', [27.5, 36], 'Q', [30.5, 39], [33.5, 36]]);
  // top-right panel: speech bubble with lines
  s += speechBubble(67, 29, 27, 17, { tail: 'left' }) + line(59, 26, 75, 26) + line(59, 32, 71, 32);
  // bottom panel: wide comic POW/zap starburst + crisp '!'
  s += star(50, 70, 17, { n: 8, inner: 0.64 });
  s += line(50, 62, 50, 71) + circle(50, 76.5, 2.1, DOT);
  return s;
})();

// peel-off sticker with curled bottom-right corner & star
S.adesivo = (() => {
  // sleek dark shadow crescent behind peeled corner
  let s = path(['M', [46, 85], 'A', '35 35 0 0 0', [85, 46], 'L', [46, 85], 'Z'], K);
  // main circular sticker missing the peeled corner
  s += path(['M', [85, 46], 'A', '35 35 0 1 0', [46, 85], 'Z'], W);
  // star on the sticker
  s += star(42, 43, 15, { filled: true });
  // generous white curled-up peel flap folding over the sticker
  s += path(['M', [46, 85], 'Q', [45, 50], [85, 46], 'Q', [68, 69], [46, 85], 'Z'], W);
  return s;
})();

// --- school, arts & music --------------------------------------------------

// squeeze glue bottle (Vinavil-style) tilted '\' with pointed nozzle & glue drop/puddle (top-left corner kept clear)
S.colla = (() => {
  // glue puddle on the ground at bottom-right
  let s = path(['M', [44, 87], 'Q', [56, 81], [68, 84], 'Q', [82, 82], [86, 88], 'Q', [72, 92], [58, 90], 'Q', [46, 92], [44, 87], 'Z'], W);
  const m = axis(58, 59, -124), M = (segs, a = W) => path(mapS(m, segs), a);
  // pointed conical nozzle tip + dark collar ring
  s += M(['M', [-15, 0], 'L', [2, -7], 'L', [2, 7], 'Z'], W);
  s += M(['M', [2, -8.5], 'L', [8.5, -8.5], 'L', [8.5, 8.5], 'L', [2, 8.5], 'Z'], K);
  // chunky bottle shoulders & body (kept cleanly right of x=18 in top area)
  s += M(['M', [8.5, -8.5], 'Q', [15, -17], [23, -17], 'L', [48, -17], 'Q', [54, -17], [54, -11], 'L', [54, 11], 'Q', [54, 17], [48, 17], 'L', [23, 17], 'Q', [15, 17], [8.5, 8.5], 'Z'], W);
  // clean label band
  s += M(['M', [24, -17], 'L', [24, 17], 'M', [43, -17], 'L', [43, 17]], '');
  // bold glue drop falling from nozzle tip into puddle
  s += drop(68, 75, 13.5, { filled: true });
  return s;
})();

// two-tone bevelled school eraser tilted '\' + rubbed-out line
S.gomma = (() => {
  // rubbed-out dashed pencil stroke underneath
  let s = line(14, 85, 25, 85) + line(33, 85, 44, 85) + circle(53, 85, 2, DOT) + circle(62, 87, 1.8, DOT);
  const m = axis(50, 47, 32), M = (segs, a = W) => path(mapS(m, segs), a);
  // full 3D block outline
  s += M(['M', [-34, -15], 'L', [28, -15], 'L', [36, -4], 'L', [36, 13], 'L', [-26, 13], 'L', [-34, 2], 'Z'], W);
  // solid black rear sleeve (clean, no cluttered interior lines)
  s += M(['M', [-34, -15], 'L', [0, -15], 'L', [8, -4], 'L', [8, 13], 'L', [-26, 13], 'L', [-34, 2], 'Z'], K);
  // crisp 3D inner edges on white front rubber half
  s += M(['M', [0, -15], 'L', [8, -4], 'L', [36, -4], 'M', [8, -4], 'L', [8, 13]], '');
  return s;
})();

// straight ruler tilted '\' with clear cm ticks (corners kept clear)
S.righello = (() => {
  const m = axis(50, 52, 26), M = (segs, a = W) => path(mapS(m, segs), a);
  let s = M(['M', [-43, -12], 'L', [43, -12], 'L', [43, 12], 'L', [-43, 12], 'Z'], W);
  for (let i = 0; i <= 8; i++) {
    const u = -36 + i * 9, len = i % 2 === 0 ? 10 : 6;
    s += M(['M', [u, -12], 'L', [u, -12 + len]], '');
  }
  s += circle(...m([35, 3]), 2.6, DOT);
  return s;
})();

// wedge pencil sharpener with a short pencil stub entering the hole & curling shaving
S.temperino = (() => {
  // curling pencil shaving rising from the top blade
  const curl = ['M', [36, 46], 'C', [26, 29], [36, 15], [49, 17], 'C', [60, 19], [58, 32], [47, 32],
    'C', [40, 32], [40, 24], [46, 24]];
  let s = path(curl, 'stroke-width="9"') + path(curl, 'stroke="#fff" stroke-width="2.8"');
  // 3/4 sharpener body
  s += poly([[10, 54], [26, 44], [69, 48], [53, 58]]); // top face
  s += poly([[10, 54], [53, 58], [53, 86], [10, 81]]); // front face
  s += poly([[53, 58], [69, 48], [69, 76], [53, 86]]); // right face with hole
  // angled blade slit & screw on top
  s += line(22, 50, 55, 53) + circle(36, 50, 2.4, DOT);
  // dark pencil hole
  s += ellipse(61, 67, 4.5, 7.5, K);
  // short pencil stub with ferrule & rounded eraser entering the sharpener hole
  s += path(['M', [61, 61], 'L', [86, 61], 'Q', [92, 61], [92, 67], 'Q', [92, 73], [86, 73], 'L', [61, 73], 'Z'], W);
  s += line(63, 67, 79, 67) + rect(79, 61, 6, 12, 0, W);
  return s;
})();

// artist's paintbrush tilted '\' + paint stroke (distinct from matita & pennarello)
S.pennello = (() => {
  const m = axis(76, 74, -135), M = (segs, a = W) => path(mapS(m, segs), a);
  // wavy paint stroke at bottom-right
  let s = path(['M', [78, 82], 'Q', [64, 92], [48, 86], 'Q', [36, 82], [26, 89]], 'stroke-width="6"');
  // sculpted wooden handle
  s += M(['M', [36, -6], 'L', [76, -4], 'Q', [82, 0], [76, 4], 'L', [36, 6], 'Z'], W);
  // metallic ferrule
  s += M(['M', [22, -7.5], 'L', [36, -6.5], 'L', [36, 6.5], 'L', [22, 7.5], 'Z'], W);
  s += M(['M', [29, -7], 'L', [29, 7]], '');
  // plump teardrop bristle tuft + paint-dipped tip
  s += M(['M', [22, -7.5], 'C', [10, -10], [4, -4], [-4, 0], 'C', [4, 4], [10, 10], [22, 7.5], 'Z'], W);
  s += M(['M', [8, -6.5], 'C', [4, -3.5], [1, -1.5], [-4, 0], 'C', [1, 1.5], [4, 3.5], [8, 6.5], 'Q', [11, 0], [8, -6.5], 'Z'], K);
  return s;
})();

// acoustic guitar (clean airy neck & bold figure-8 body)
S.chitarra = (() => {
  // tuning pegs
  let s = line(38, 13, 44, 13) + line(38, 19, 44, 19) + line(56, 13, 62, 13) + line(56, 19, 62, 19);
  // headstock & wider clean neck
  s += rect(43, 10, 14, 12, 2, W) + rect(45, 22, 10, 26, 0, W);
  s += line(45, 30, 55, 30) + line(45, 38, 55, 38);
  // figure-8 body
  s += path(['M', [44, 44], 'C', [31, 44], [27, 54], [34, 61], 'C', [24, 68], [24, 90], [50, 90],
    'C', [76, 90], [76, 68], [66, 61], 'C', [73, 54], [69, 44], [56, 44], 'Z'], W);
  // sound hole & bridge
  s += circle(50, 58, 7.5, K);
  s += rect(40, 75, 20, 5, 1.5, K);
  return s;
})();

// drum with zig-zag cords & crossed drumsticks
S.tamburo = (() => {
  // body cylinder
  let s = path(['M', [17, 45], 'L', [17, 77], 'A', '33 12 0 0 0', [83, 77], 'L', [83, 45], 'Z'], W);
  // zig-zag tension cords
  s += polyline([[17, 50], [28, 84], [39, 56], [50, 88], [61, 56], [72, 84], [83, 50]]);
  // drumhead ellipse
  s += ellipse(50, 45, 33, 12, W);
  // crossed drumsticks
  s += line(20, 17, 61, 44) + circle(61, 44, 4.2, K);
  s += line(80, 17, 39, 44) + circle(39, 44, 4.2, K);
  return s;
})();

// --- electronics & hospital comfort ----------------------------------------

// TV remote control (distinct from telefono)
S.telecomando = (() => {
  // infrared waves straight up from centre (corners clear)
  let s = soundWaves(50, 22, { angle: -90, n: 2, size: 12, spread: 70 });
  s += rect(31, 24, 38, 68, 8, W);
  s += circle(41, 34, 4, K) + circle(59, 34, 2.5, DOT);
  // circular D-pad
  s += circle(50, 52, 10, W) + circle(50, 52, 3.5, DOT);
  // 3×2 button grid
  for (const y of [70, 80]) for (const x of [40, 50, 60]) s += circle(x, y, 2.5, DOT);
  return s;
})();

// charger: wall plug with lightning bolt + curving cable + USB tip
S.caricabatterie = (() => {
  // wall prongs on left (clean margin from edge)
  let s = line(10, 37, 21, 37) + line(10, 51, 21, 51);
  // curving cord
  s += path(['M', [49, 44], 'C', [63, 44], [53, 86], [70, 86], 'C', [84, 86], [84, 70], [84, 58]]);
  // plug adapter cube + lightning bolt
  s += rect(21, 26, 28, 36, 5, W);
  s += poly([[38, 31], [28, 45], [35, 45], [32, 57], [43, 42], [36, 42]], K);
  // USB connector tip
  s += rect(80, 33, 8, 9, 1, W) + rect(77, 42, 14, 16, 2.5, W);
  return s;
})();

// open laptop computer (distinct from tablet & televisione)
S.computer = (() => {
  let s = rect(18, 18, 64, 44, 4, W) + rect(24, 24, 52, 32, 1.5, W);
  s += path(['M', [18, 62], 'L', [82, 62], 'L', [92, 84], 'Q', [92, 88], [86, 88], 'L', [14, 88], 'Q', [8, 88], [8, 84], 'Z'], W);
  s += line(23, 69, 77, 69) + line(19, 75, 81, 75);
  s += rect(41, 80, 18, 5.5, 1.5, W);
  return s;
})();

// twin-bell alarm clock (distinct from orologio)
S.sveglia = (() => {
  // feet & bell-support stems drawn BEHIND bells and clock face
  let s = line(34, 80, 27, 90) + line(66, 80, 73, 90);
  s += line(28, 31, 42, 45) + line(72, 31, 58, 45);
  // top hammer
  s += line(50, 29, 50, 19) + line(44, 19, 56, 19);
  // twin bells on top of stems
  const bell = (cx, cy, ang) => {
    const m = axis(cx, cy, ang);
    return path(mapS(m, ['M', [-12, 4], 'A', '12 12 0 0 1', [12, 4], 'Z']), W);
  };
  s += bell(26, 29, -38) + bell(74, 29, 38);
  // subtle shake arcs beside bells (away from corners)
  s += path(['M', [11, 26], 'Q', [8, 34], [12, 41]]) + path(['M', [89, 26], 'Q', [92, 34], [88, 41]]);
  // main clock face
  s += circle(50, 56, 27, W);
  for (const [x1, y1, x2, y2] of [[50, 33, 50, 37], [50, 75, 50, 79], [27, 56, 31, 56], [69, 56, 73, 56]]) s += line(x1, y1, x2, y2);
  s += line(50, 56, 50, 40) + line(50, 56, 62, 62) + circle(50, 56, 3, DOT);
  return s;
})();

// ice bag: pleated cloth bag + screw cap + bold 6-arm snowflake
S.borsa_del_ghiaccio = (() => {
  let s = rect(37, 13, 26, 11, 3, W) + line(44, 13, 44, 24) + line(56, 13, 56, 24);
  s += rect(41, 24, 18, 6, 2, W);
  s += path(['M', [41, 30], 'C', [22, 34], [14, 52], [16, 70], 'C', [18, 85], [32, 90], [50, 90],
    'C', [68, 90], [82, 85], [84, 70], 'C', [86, 52], [78, 34], [59, 30], 'Z'], W);
  // pleated neck folds
  s += path(['M', [43, 31], 'Q', [35, 38], [30, 44]]) + path(['M', [57, 31], 'Q', [65, 38], [70, 44]]);
  s += snowflake(50, 62, 16);
  return s;
})();

// hot-water bottle: funnel neck + rubber bottle + wavy heat curls
S.borsa_dell_acqua_calda = (() => {
  let s = rect(43, 10, 14, 5, 2, K);
  s += poly([[37, 15], [63, 15], [58, 28], [42, 28]]);
  s += rect(41, 28, 18, 6, 2, W);
  s += rect(23, 34, 54, 56, 15, W);
  // 3 wavy heat curls inside the bottle (visual twin to snowflake on ice bag)
  for (const x of [38, 50, 62]) {
    s += path(['M', [x, 76], 'Q', [x - 5, 68], [x, 62], 'Q', [x + 5, 56], [x, 48]]);
  }
  return s;
})();

// --- baby & toddler items --------------------------------------------------

// baby stroller facing right on ground (clean X-frame, distinct from sedia a rotelle)
S.passeggino = (() => {
  // crisp X-frame struts
  let s = line(39, 66, 28, 83) + line(39, 66, 73, 83) + line(65, 66, 28, 83);
  // push handle
  s += path(['M', [12, 26], 'L', [21, 26], 'Q', [28, 26], [31, 35], 'L', [39, 66]]);
  // folding sun canopy hood
  s += path(['M', [36, 48], 'L', [36, 20], 'C', [55, 20], [67, 32], [67, 48], 'Z'], W);
  s += line(36, 48, 56, 28);
  // seat & footrest
  s += path(['M', [35, 48], 'L', [67, 48], 'L', [72, 60], 'L', [84, 60], 'L', [84, 68], 'L', [38, 68], 'Z'], W);
  // two small stroller wheels
  s += circle(28, 83, 8.5, W) + circle(28, 83, 2.5, DOT);
  s += circle(73, 83, 8.5, W) + circle(73, 83, 2.5, DOT);
  return s;
})();

// baby bib: wide friendly apron with open neck straps & cute tie bow at top
S.bavaglino = (() => {
  // wide U-shaped apron with OPEN top neck straps (clearly a bib, not an egg/padlock)
  let s = path(['M', [37, 16], 'C', [24, 20], [17, 35], [18, 56], 'C', [19, 80], [33, 91], [50, 91],
    'C', [67, 91], [81, 80], [82, 56], 'C', [83, 35], [76, 20], [63, 16],
    'Q', [58, 19], [60, 25], 'A', '12 12 0 1 1', [40, 25], 'Q', [42, 19], [37, 16], 'Z'], W);
  // little tie bow closing the top of the straps
  s += path(['M', [50, 16], 'L', [42, 11], 'L', [42, 20], 'Z', 'M', [50, 16], 'L', [58, 11], 'L', [58, 20], 'Z'], K);
  // curved crumb-catcher pocket + cute heart with generous breathing room
  s += path(['M', [20, 71], 'Q', [50, 81], [80, 71]]);
  s += heart(50, 58, 14, { filled: true });
  return s;
})();

// baby pacifier (clean airy separation between nipple, wide butterfly guard & pull-ring)
S.ciuccio = (() => {
  // pull-ring hanging cleanly below the central button with unobstructed circular opening
  let s = circle(50, 73, 15.5, W) + circle(50, 73, 9.5, W);
  // bulbous nipple pointing up
  s += path(['M', [43, 39], 'C', [41, 31], [37, 23], [40, 15], 'C', [43, 9], [57, 9], [60, 15], 'C', [63, 23], [59, 31], [57, 39], 'Z'], W);
  // butterfly mouth shield + ventilation holes + central knob
  s += path(['M', [14, 46], 'C', [14, 36], [30, 36], [39, 39], 'L', [61, 39], 'C', [70, 36], [86, 36], [86, 46],
    'C', [86, 56], [70, 57], [61, 53], 'L', [39, 53], 'C', [30, 57], [14, 56], [14, 46], 'Z'], W);
  s += ellipse(26, 46.5, 3.8, 2.3, K) + ellipse(74, 46.5, 3.8, 2.3, K);
  s += circle(50, 50, 7.5, W);
  return s;
})();

// ─────────────────────────── entries ───────────────────────────

const N = (id, lemma, gender, extra = {}) => ({ id, lemma, pos: 'noun', category: 'objects', gender, svg: S[id], ...extra });

export default [
  // home, furniture & bags
  N('chiave', 'chiave', 'f', { tags: ['aprire', 'chiudere', 'porta', 'casa'] }),
  N('borsa', 'borsa', 'f', { synonyms: ['borsetta'], tags: ['portare', 'zaino', 'spesa'] }),
  N('sedia', 'sedia', 'f', { synonyms: ['seggiola'], tags: ['sedere', 'sedersi', 'tavolo', 'stanza'] }),
  N('tavolo', 'tavolo', 'm', { synonyms: ['tavolino'], tags: ['mangiare', 'scrivere', 'sedia', 'stanza'] }),
  N('armadio', 'armadio', 'm', { synonyms: ['guardaroba'], tags: ['vestiti', 'stanza', 'aprire', 'chiudere'] }),
  N('lampada', 'lampada', 'f', { tags: ['luce', 'accendere', 'spegnere', 'letto', 'comodino'] }),
  N('specchio', 'specchio', 'm', { tags: ['guardare', 'faccia', 'bagno', 'riflesso'] }),
  N('tenda', 'tenda', 'f', { tags: ['finestra', 'buio', 'sole', 'stanza', 'aprire', 'chiudere'] }),
  N('cestino', 'cestino', 'm', { tags: ['pattumiera', 'spazzatura', 'buttare', 'carta'] }),
  N('scatola', 'scatola', 'f', { tags: ['scatolone', 'pacco', 'mettere', 'dentro', 'giochi'] }),
  N('ventilatore', 'ventilatore', 'm', { tags: ['caldo', 'aria', 'vento', 'accendere', 'spegnere', 'estate'] }),

  // personal care & hygiene
  N('pettine', 'pettine', 'm', { tags: ['capelli', 'pettinare', 'bagno'] }),
  N('spazzola', 'spazzola', 'f', { tags: ['capelli', 'pettinare', 'bagno'] }),
  N('fazzoletto', 'fazzoletto', 'm', { synonyms: ['fazzolettino'], tags: ['naso', 'soffiare', 'raffreddore', 'carta'] }),
  N('salvietta', 'salvietta', 'f', { synonyms: ['salviettina'], tags: ['pulire', 'mani', 'faccia', 'bagno', 'umida'] }),
  N('bottiglia', 'bottiglia', 'f', { synonyms: ['bottiglietta'], tags: ['acqua', 'bere'] }),
  N('borraccia', 'borraccia', 'f', { plural: 'borracce', tags: ['acqua', 'bere', 'scuola', 'zaino'] }),
  N('lenzuolo', 'lenzuolo', 'm', { plural: 'lenzuola', tags: ['letto', 'dormire', 'coperta', 'stanza'] }),

  // clothes & weather
  N('ombrello', 'ombrello', 'm', { tags: ['pioggia', 'acqua', 'fuori', 'aprire'] }),
  N('cappello', 'cappello', 'm', { synonyms: ['berretto', 'cappellino'], tags: ['testa', 'vestiti', 'sole', 'freddo'] }),
  N('giacca', 'giacca', 'f', { plural: 'giacche', tags: ['giubbotto', 'cappotto', 'vestiti', 'freddo', 'uscire'] }),
  N('sciarpa', 'sciarpa', 'f', { tags: ['collo', 'freddo', 'vestiti', 'inverno'] }),
  // pair nouns (like occhiali): recognise sg & pl, never double the symbol
  N('pantaloni', 'pantaloni', 'm', { plural: 'pantaloni', invariable: true, countable: false, synonyms: ['pantalone'], tags: ['vestiti', 'vestirsi'] }),
  N('mutande', 'mutande', 'f', { plural: 'mutande', invariable: true, countable: false, synonyms: ['mutandine', 'mutanda'], tags: ['vestiti', 'bagno', 'cambiare'] }),

  // toys & games
  N('dado', 'dado', 'm', { tags: ['gioco', 'giocare', 'numero', 'scatola'] }),
  N('carta_da_gioco', 'carta da gioco', 'f', { plural: 'carte da gioco', synonyms: ['carta'], tags: ['carte', 'gioco', 'giocare', 'mazzo'] }),
  N('plastilina', 'plastilina', 'f', { countable: false, tags: ['modellare', 'giocare', 'mani', 'pasta modellabile'] }),
  N('bolla_di_sapone', 'bolla di sapone', 'f', {
    plural: 'bolle di sapone',
    variants: [{ when: { number: 'pl' }, plural: 'drawn', svg: S.bolle_di_sapone }],
    tags: ['bolle', 'soffiare', 'giocare', 'sapone'],
  }),
  N('aquilone', 'aquilone', 'm', { tags: ['volare', 'vento', 'parco', 'giocare', 'cielo'] }),
  N('trenino', 'trenino', 'm', { synonyms: ['treno'], tags: ['giocare', 'giocattolo', 'viaggiare', 'binari'] }),
  N('robot', 'robot', 'm', { invariable: true, tags: ['giocattolo', 'giocare', 'macchina'] }),
  N('dinosauro', 'dinosauro', 'm', { tags: ['giocattolo', 'animale', 'giocare'] }),
  N('fumetto', 'fumetto', 'm', { tags: ['leggere', 'libro', 'storia', 'disegno'] }),
  N('adesivo', 'adesivo', 'm', { tags: ['sticker', 'figurina', 'attaccare', 'stella'] }),

  // school, arts & music
  N('colla', 'colla', 'f', { tags: ['attaccare', 'scuola', 'disegnare', 'forbici'] }),
  N('gomma', 'gomma', 'f', { tags: ['cancellare', 'matita', 'scuola', 'scrivere'] }),
  N('righello', 'righello', 'm', { tags: ['misurare', 'scuola', 'disegnare', 'linea'] }),
  N('temperino', 'temperino', 'm', { tags: ['temperamatite', 'matita', 'scuola'] }),
  N('pennello', 'pennello', 'm', { tags: ['dipingere', 'colorare', 'disegnare', 'colore'] }),
  N('chitarra', 'chitarra', 'f', { tags: ['musica', 'suonare', 'canzone', 'strumento'] }),
  N('tamburo', 'tamburo', 'm', { tags: ['musica', 'suonare', 'rumore', 'strumento'] }),

  // electronics & hospital comfort
  N('telecomando', 'telecomando', 'm', { tags: ['tv', 'televisione', 'accendere', 'spegnere', 'canale'] }),
  N('caricabatterie', 'caricabatterie', 'm', { invariable: true, tags: ['caricatore', 'telefono', 'tablet', 'batteria', 'presa', 'spina'] }),
  N('computer', 'computer', 'm', { invariable: true, tags: ['pc', 'portatile', 'schermo', 'giocare', 'scuola', 'scrivere'] }),
  N('sveglia', 'sveglia', 'f', { tags: ['ora', 'svegliare', 'svegliarsi', 'mattina', 'orologio', 'suonare'] }),
  N('borsa_del_ghiaccio', 'borsa del ghiaccio', 'f', { plural: 'borse del ghiaccio', tags: ['ghiaccio', 'freddo', 'male', 'febbre', 'testa', 'ospedale'] }),
  N('borsa_dell_acqua_calda', "borsa dell'acqua calda", 'f', { plural: "borse dell'acqua calda", tags: ['caldo', 'acqua', 'pancia', 'mal di pancia', 'letto', 'ospedale'] }),

  // baby & toddler items
  N('passeggino', 'passeggino', 'm', { tags: ['neonato', 'bimbo', 'fuori', 'camminare', 'ruote'] }),
  N('bavaglino', 'bavaglino', 'm', { tags: ['mangiare', 'neonato', 'bimbo', 'sporco', 'collo'] }),
  N('ciuccio', 'ciuccio', 'm', { plural: 'ciucci', synonyms: ['succhiotto', 'succhietto'], tags: ['neonato', 'bimbo', 'bocca', 'dormire'] }),
];
