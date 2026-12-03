// Category "tools": tools found at home and at work, work places and shop/work objects.
// Original black & white line art on viewBox 0 0 100 100, built with the shared kit.
import {
  GROUND, STROKE, r1, path, circle, ellipse, line, polyline, rect,
  drop, star, heart,
} from './kit.js';

// ─────────────────────────── local helpers ───────────────────────────

const G = GROUND;
const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const DEG = Math.PI / 180;

/** Closed polygon through points. */
const poly = (pts, attrs = W) => path(['M', ...pts.flatMap((p, i) => (i ? ['L', p] : [p])), 'Z'], attrs);

/** Rotate markup around (cx, cy) — the only transform allowed by the style guide. */
const rot = (svg, deg, cx, cy) => `<g transform="rotate(${r1(deg)} ${r1(cx)} ${r1(cy)})">${svg}</g>`;

/** Thinner detail strokes for small internal markings. */
const thin = (svg, w = 2.4) => `<g stroke-width="${r1(w)}">${svg}</g>`;

/** Local (u, v) axis mapper anchored at (ox, oy), rotated by deg degrees. */
function axis(ox, oy, deg) {
  const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG);
  return ([u, v]) => [ox + u * c - v * s, oy + u * s + v * c];
}
const mapS = (m, segs) => segs.map(s => (typeof s === 'string' ? s : m(s)));

/** Stroke-drawn € glyph centred at (x, y) with half-height r (matches verbs_more/euroCoin). */
function euroGlyph(x, y, r = 9, sw = null) {
  const e = path(['M', [x + r * 0.44, y - r * 0.48], 'C', [x - r * 0.48, y - r * 0.62], [x - r * 0.48, y + r * 0.62], [x + r * 0.44, y + r * 0.48]]) +
    line(x - r * 0.5, y - r * 0.16, x + r * 0.2, y - r * 0.16) +
    line(x - r * 0.5, y + r * 0.16, x + r * 0.2, y + r * 0.16);
  const w = sw ?? Math.max(2.2, r * 0.22);
  return w < STROKE ? thin(e, w) : e;
}

/**
 * Shared shop-front facade for negozio, farmacia and panetteria.
 * Flat roof on GROUND, scalloped awning, left door and roomy right display window.
 */
function shopFront(x, w, { top = 30, windowContent = '', doorContent = '', fascia = '' } = {}) {
  const fasciaH = 8.5;
  const awY = top + fasciaH;
  const awBot = awY + 10;
  // main wall + flat fascia band
  let s = rect(x, top, w, G - top, 2, W);
  s += rect(x - 2, top, w + 4, fasciaH, 2, W);
  if (fascia) s += fascia;
  // left door
  const dx = x + w * 0.08, dw = w * 0.27, dy = awBot + 5;
  s += rect(dx, dy, dw, G - dy, 1.5, W);
  s += rect(dx + 2.8, dy + 4, dw - 5.6, (G - dy) * 0.44, 1, W);
  s += circle(dx + dw - 3.5, dy + (G - dy) * 0.63, 1.8, DOT);
  if (doorContent) s += doorContent;
  // roomy right display window
  const wx = x + w * 0.43, ww = w * 0.48, wy = awBot + 5, wh = G - wy - 8;
  s += rect(wx, wy, ww, wh, 1.5, W);
  if (windowContent) s += windowContent;
  s += line(wx - 2.5, wy + wh, wx + ww + 2.5, wy + wh);
  // scalloped awning (4 bold scallops across width)
  const n = 4, sw = (w + 4) / n, ax0 = x - 2;
  const aw = ['M', [ax0, awY], 'L', [ax0 + w + 4, awY], 'L', [ax0 + w + 4, awBot - 2]];
  for (let i = n - 1; i >= 0; i--) {
    const sx0 = ax0 + i * sw, sx1 = sx0 + sw;
    aw.push('Q', [(sx0 + sx1) / 2, awBot + 4.5], [sx0, awBot - 2]);
  }
  aw.push('Z');
  s += path(aw, W);
  for (let i = 1; i < n; i++) s += line(ax0 + i * sw, awY, ax0 + i * sw, awBot - 1.5);
  s += line(6, G, 94, G);
  return s;
}

/** Small gear/cog centred at (cx, cy), outer radius R, n teeth (7 teeth stays crisp at 56px). */
function gear(cx, cy, R = 15, n = 7) {
  const rIn = R * 0.7, segs = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i * 360 / n - 90) * DEG;
    const step = (360 / n) * DEG;
    const p1 = [cx + Math.cos(a0 + step * 0.14) * rIn, cy + Math.sin(a0 + step * 0.14) * rIn];
    const p2 = [cx + Math.cos(a0 + step * 0.24) * R, cy + Math.sin(a0 + step * 0.24) * R];
    const p3 = [cx + Math.cos(a0 + step * 0.56) * R, cy + Math.sin(a0 + step * 0.56) * R];
    const p4 = [cx + Math.cos(a0 + step * 0.66) * rIn, cy + Math.sin(a0 + step * 0.66) * rIn];
    if (i === 0) segs.push('M', p1);
    else segs.push('L', p1);
    segs.push('L', p2, 'L', p3, 'L', p4);
  }
  segs.push('Z');
  return path(segs, W) + circle(cx, cy, R * 0.34, W);
}

/** Small scored bread loaf (consistent with food/pane) centred at (cx, cy), width w. */
function miniLoaf(cx, cy, w = 24, h = 13) {
  const a = w / 2, b = h / 2;
  return path(['M', [cx - a, cy + b], 'C', [cx - a, cy - b * 1.2], [cx + a, cy - b * 1.2], [cx + a, cy + b], 'Z'], W) +
    thin(line(cx - a * 0.45, cy - b * 0.45, cx - a * 0.2, cy + b * 0.15) +
      line(cx - a * 0.05, cy - b * 0.55, cx + a * 0.2, cy + b * 0.1) +
      line(cx + a * 0.35, cy - b * 0.4, cx + a * 0.55, cy + b * 0.2), 2.3);
}

// ─────────────────────────── symbols ───────────────────────────

const S = {};

// === A. Attrezzi (tools) ===

// 1. attrezzo — closed toolbox with plain arched handle, latch, and T-hammer + screwdriver peeking out cleanly
S.attrezzo = (() => {
  // clear T-shaped hammer peeking out on top-left (angled slightly outwards, >=4u clear of carry handle)
  const hm = axis(25, 31.5, -18), HM = (segs, a = W) => path(mapS(hm, segs), a);
  let s = HM(['M', [-3, 0], 'L', [-3, 21], 'L', [3, 21], 'L', [3, 0], 'Z']);
  s += HM(['M', [-8, -8], 'L', [8, -8], 'L', [8, 0], 'L', [-8, 0], 'Z']);
  // rounded screwdriver handle peeking cleanly on top-right (>=4u clear of carry handle)
  const sm = axis(74.5, 33, 18), SM = (segs, a = W) => path(mapS(sm, segs), a);
  s += SM(['M', [-2.8, 2], 'L', [-2.8, 18], 'L', [2.8, 18], 'L', [2.8, 2], 'Z']);
  s += SM(['M', [-6.5, -10], 'Q', [-6.5, -16], [0, -16], 'Q', [6.5, -16], [6.5, -10], 'L', [5.5, 3], 'L', [-5.5, 3], 'Z']);
  s += SM(['M', [0, -11.5], 'L', [0, -1]], '');
  // plain arched top carry handle (no grip sleeve)
  s += path(['M', [41, 45], 'L', [41, 32], 'Q', [41, 26], [47, 26], 'L', [53, 26], 'Q', [59, 26], [59, 32], 'L', [59, 45]]);
  // rectangular toolbox body + hinged lid seam + metal latch clasp
  s += rect(14, 45, 72, 44, 4, W);
  s += line(14, 59, 86, 59);
  s += rect(43, 53, 14, 14, 2.5, W) + circle(50, 62, 2, DOT);
  s += line(22, 78, 78, 78);
  return s;
})();

// 2. martello — chunky T-shaped claw hammer tilted '/' with rectangular striking end, short curved V-notch claw, grip & impact lines
S.martello = (() => {
  const m = axis(52, 51, 34), M = (segs, a = W) => path(mapS(m, segs), a);
  // wooden handle extending down-left
  let s = M(['M', [-5, -10.5], 'L', [5, -10.5], 'L', [6.5, 41], 'Q', [6.5, 46], [0, 46], 'Q', [-6.5, 46], [-6.5, 41], 'Z']);
  // grip lines near bottom of handle
  s += M(['M', [-5.2, 24], 'L', [5.2, 24], 'M', [-5.7, 31], 'L', [5.7, 31], 'M', [-5.8, 38], 'L', [5.8, 38]], '');
  // chunky T-shaped head: 12x16.5 rectangular striking block on left, thick square neck, short curved V-notch claw ending at y=-10
  s += M([
    'M', [-25, -26.5], 'L', [-13, -26.5], 'L', [-11.5, -24.5], 'L', [7, -24.5],
    'Q', [18, -24.5], [26, -18.5], 'L', [16.5, -15], 'L', [23.5, -10],
    'Q', [15, -10.5], [7, -10.5], 'L', [-11.5, -10.5], 'L', [-13, -10], 'L', [-25, -10], 'Z',
  ]);
  // 2 small impact lines at striking face (safely clear of top-left corner)
  s += M(['M', [-31, -22], 'L', [-37, -25], 'M', [-31, -15], 'L', [-38, -15]], '');
  return s;
})();

// 3. chiodo — one big slightly tilted nail with wide flat head, thick shaft & visible sharp point piercing a board
S.chiodo = (() => {
  // 3/4 wooden board at the bottom (top plane + front edge so the nail pierces INTO the wood)
  let s = poly([[14, 68], [86, 68], [92, 78], [8, 78]]);
  s += rect(8, 78, 84, 12, 1.5, W);
  s += thin(path(['M', [16, 84], 'Q', [30, 81], [44, 84]]) + path(['M', [60, 85], 'Q', [73, 82], [84, 84]]), 2.2);
  // small wood-entry oval & impact marks on the top board face
  s += ellipse(43, 73, 6.5, 2.2, K);
  s += thin(line(30, 64, 24, 60) + line(56, 64, 62, 60), 2.5);
  // big sturdy nail tilted slightly, shaft tapering to a sharp point entering the wood at (43, 72)
  const m = axis(50, 43.5, 17), M = (segs, a = W) => path(mapS(m, segs), a);
  s += M(['M', [-6.5, -23], 'L', [6.5, -23], 'L', [6.5, 13], 'L', [0, 30], 'L', [-6.5, 13], 'Z']);
  // wide flat head (flange disc/rect)
  s += M(['M', [-20, -31], 'L', [20, -31], 'Q', [22, -31], [22, -27], 'Q', [22, -23], [20, -23], 'L', [-20, -23], 'Q', [-22, -23], [-22, -27], 'Q', [-22, -31], [-20, -31], 'Z']);
  return s;
})();

// 4. cacciavite — screwdriver tilted '\' with clearly fat bulbous grooved handle, thin shaft & crisp flat tip
S.cacciavite = (() => {
  const m = axis(50, 50, 45), M = (segs, a = W) => path(mapS(m, segs), a);
  // long thin metal shaft + clean chisel flat-head tip at top-left (-u)
  let s = M(['M', [-38, -4.5], 'L', [-29, -2.6], 'L', [1, -2.6], 'L', [1, 2.6], 'L', [-29, 2.6], 'L', [-38, 4.5], 'Z']);
  // collar ferrule
  s += M(['M', [0, -6.5], 'L', [6, -6.5], 'L', [6, 6.5], 'L', [0, 6.5], 'Z'], K);
  // unmistakably fat bulbous handle with 2 bold grip grooves (stays airy at 56px)
  s += M(['M', [6, -10], 'C', [12, -15], [26, -15], [37, -13], 'Q', [46, -11], [46, 0], 'Q', [46, 11], [37, 13], 'C', [26, 15], [12, 15], [6, 10], 'Z']);
  s += M(['M', [15, -5.5], 'L', [37, -5.5], 'M', [15, 5.5], 'L', [37, 5.5]], '');
  return s;
})();

// 5. vite — big upright screw with slotted domed head and bold zig-zag spiral threads to point
S.vite = (() => {
  // threaded shank with protruding zig-zag edges down to sharp tip
  let s = path([
    'M', [39, 32], 'L', [36, 39], 'L', [40, 43], 'L', [36, 50], 'L', [40, 54],
    'L', [36, 61], 'L', [40, 65], 'L', [38, 72], 'L', [50, 89],
    'L', [62, 72], 'L', [60, 65], 'L', [64, 61], 'L', [60, 54],
    'L', [64, 50], 'L', [60, 43], 'L', [64, 39], 'L', [61, 32], 'Z',
  ], W);
  // bold diagonal thread ridges across shank
  for (const y of [41, 52, 63, 73]) s += line(38, y + 3, 62, y - 3);
  // domed screw head with crisp centre slot
  s += path([
    'M', [24, 32], 'C', [24, 17], [34, 13], [46.5, 13], 'L', [46.5, 22], 'L', [53.5, 22], 'L', [53.5, 13],
    'C', [66, 13], [76, 17], [76, 32], 'Z',
  ], W);
  return s;
})();

// 6. chiave_inglese — open-end wrench tilted '/' with bold U-jaw & box ring end (distinct from chiave)
S.chiave_inglese = (() => {
  const m = axis(50, 50, -45), M = (segs, a = W) => path(mapS(m, segs), a);
  let s = M([
    'M', [-25, -6.5], 'L', [16, -6.5],
    'C', [20, -17], [33, -19], [44, -12], 'L', [44, -7], 'L', [28, -7], 'L', [26, 0], 'L', [28, 7], 'L', [44, 7], 'L', [44, 12],
    'C', [33, 19], [20, 17], [16, 6.5], 'L', [-25, 6.5],
    'C', [-29, 14.5], [-44, 14.5], [-44, 0], 'C', [-44, -14.5], [-29, -14.5], [-25, -6.5], 'Z',
  ]);
  s += circle(...m([-34.5, 0]), 5.4, W);
  s += M(['M', [-18, 0], 'L', [11, 0]], '');
  return s;
})();

// 7. pinza — combination pliers slightly open: curved chunky blunt jaws, pivot, long handles with grip sleeves (NO finger loops)
S.pinza = (() => {
  // chunky curved combination jaws at top (blunt tips + clean oval pipe-grip gap)
  let s = path([
    'M', [45, 44], 'C', [34, 38], [32, 24], [37, 13], 'L', [44, 14],
    'L', [45, 24], 'Q', [41, 29], [46, 35], 'L', [50, 42], 'Z',
  ], W);
  s += path([
    'M', [55, 44], 'C', [66, 38], [68, 24], [63, 13], 'L', [56, 14],
    'L', [55, 24], 'Q', [59, 29], [54, 35], 'L', [50, 42], 'Z',
  ], W);
  // two long curved handles with distinct grip sleeves (no loops!)
  s += path(['M', [45, 44], 'L', [53, 47], 'Q', [41, 68], [38, 86], 'Q', [36, 91], [31, 90], 'Q', [27, 88], [29, 82], 'Q', [33, 62], [45, 44], 'Z'], W);
  s += path(['M', [55, 44], 'L', [47, 47], 'Q', [59, 68], [62, 86], 'Q', [64, 91], [69, 90], 'Q', [73, 88], [71, 82], 'Q', [67, 62], [55, 44], 'Z'], W);
  // grip sleeve collar lines
  s += line(36, 58, 45, 61) + line(64, 58, 55, 61);
  // bold pivot joint
  s += circle(50, 44, 6, W) + circle(50, 44, 2.2, DOT);
  return s;
})();

// 8. sega — hand saw slightly tilted, trapezoid blade with 6 bold uniform teeth & ergonomic D-handle on left
S.sega = (() => {
  const m = axis(52, 52, -16), M = (segs, a = W) => path(mapS(m, segs), a);
  // tapered saw blade with 6 bold, clean triangular teeth along the bottom edge
  const tx0 = 42, tx1 = -18, teeth = 6, step = (tx0 - tx1) / teeth;
  const blade = ['M', [-19, -13], 'L', [tx0, -7], 'L', [tx0, 7]];
  for (let i = 0; i < teeth; i++) {
    const xR = tx0 - i * step, xM = xR - step * 0.5, xL = xR - step;
    blade.push('L', [xM, 15.5], 'L', [xL, 8]);
  }
  blade.push('Z');
  let s = M(blade);
  // ergonomic rounded D-handle on the left
  s += M(['M', [-18, -16], 'L', [-34, -16], 'Q', [-43, -16], [-43, -6], 'L', [-41, 13], 'Q', [-40, 20], [-32, 20], 'L', [-18, 17], 'Z']);
  // inner grip opening
  s += M(['M', [-26, -9], 'L', [-33, -9], 'Q', [-36, -9], [-36, -5], 'L', [-34, 9], 'Q', [-34, 12], [-31, 12], 'L', [-26, 11], 'Z']);
  // handle bolts
  s += circle(...m([-22, -7]), 2, DOT) + circle(...m([-22, 8]), 2, DOT);
  return s;
})();

// 9. trapano — cordless drill in side view: angled pistol grip, trigger, battery, motor, chuck, spiral bit + spin arcs
S.trapano = (() => {
  // clean bold drill bit + 3 spiral slashes + 2 well-spaced spin arcs
  let s = line(64, 37, 91, 37);
  s += line(70, 34, 73, 40) + line(78, 34, 81, 40) + line(86, 34, 89, 40);
  s += thin(path(['M', [71, 25], 'Q', [79, 21], [87, 26]]) + path(['M', [71, 49], 'Q', [79, 53], [87, 48]]), 2.4);
  // stepped chuck
  s += rect(52, 31, 13, 12, 2, W) + line(58, 31, 58, 43);
  // trigger
  s += path(['M', [39, 50], 'L', [46, 50], 'Q', [47, 57], [41, 59], 'L', [37, 57], 'Z'], W);
  // ergonomic angled pistol grip
  s += path(['M', [22, 48], 'L', [38, 48], 'L', [33, 75], 'L', [17, 75], 'Z'], W);
  // battery block at bottom of grip
  s += rect(11, 74, 31, 14, 3, W) + line(11, 81, 42, 81);
  // motor body + vent lines
  s += path(['M', [12, 30], 'Q', [12, 24], [20, 24], 'L', [48, 24], 'Q', [53, 24], [53, 30], 'L', [53, 44], 'Q', [53, 50], [48, 50], 'L', [18, 50], 'Q', [12, 50], [12, 44], 'Z'], W);
  s += line(19, 32, 31, 32) + line(19, 38, 31, 38) + line(19, 44, 31, 44);
  return s;
})();

// 10. metro — tape measure: rounded-square case + round centre + pulled tape with 5 crisp ticks & end hook
S.metro = (() => {
  // pulled tape extending right with 5 well-spaced ticks & metal L-hook
  let s = rect(46, 61, 42, 18, 1, W);
  for (let i = 0; i < 5; i++) {
    const x = 54 + i * 7.2;
    s += line(x, 61, x, i % 2 === 0 ? 71 : 67.5);
  }
  s += polyline([[88, 61], [91, 61], [91, 84]]);
  // top thumb-lock button on case
  s += rect(26, 26, 14, 7, 2.5, K);
  // rounded-square case
  s += rect(10, 32, 44, 47, 11, W);
  // circular hub centre
  s += circle(32, 55.5, 13, W) + circle(32, 55.5, 4.5, K);
  return s;
})();

// 11. scala (id: scala_a_pioli) — A-frame stepladder standing on GROUND with 4 clear rungs & top platform
S.scala_a_pioli = (() => {
  let s = line(8, G, 92, G);
  // rear leg support & spreader bar
  s += line(59, 22, 83, G) + line(45, 58, 70, 58);
  // front ladder rails
  s += line(35, 22, 15, G) + line(54, 22, 42, G);
  // 4 clear steps/rungs
  for (const t of [0.22, 0.42, 0.62, 0.82]) {
    const lx = 35 + (15 - 35) * t, rx = 54 + (42 - 54) * t, y = 22 + (G - 22) * t;
    s += line(lx, y, rx, y);
  }
  // top platform slab
  s += rect(30, 15, 34, 7.5, 3, W);
  return s;
})();

// 12. torcia — horizontal flashlight on left with cylinder body, switch, wider head & 3 crisp light rays right
S.torcia = (() => {
  // 3 bold light rays pointing right (kept clear of x>=94 and top-right corner)
  let s = line(64, 38, 89, 27) + line(65, 51, 91, 51) + line(64, 64, 89, 75);
  // switch on top of body
  s += rect(23, 35, 12, 6, 2, K);
  // cylindrical body
  s += rect(9, 41, 35, 20, 4, W);
  s += line(17, 41, 17, 61);
  // flared wider reflector head
  s += path(['M', [44, 41], 'L', [55, 31], 'L', [60, 31], 'L', [60, 71], 'L', [55, 71], 'L', [44, 61], 'Z'], W);
  s += line(55, 31, 55, 71);
  return s;
})();

// 13. batteria — big horizontal AA battery with + nub on right, dark - cap on left, drawn + and -
S.batteria = (() => {
  let s = rect(82, 41, 9, 18, 2.5, W);
  s += rect(10, 30, 73, 40, 6, W);
  s += path(['M', [16, 30], 'L', [30, 30], 'L', [30, 70], 'L', [16, 70], 'Q', [10, 70], [10, 64], 'L', [10, 36], 'Q', [10, 30], [16, 30], 'Z'], K);
  s += line(60, 30, 60, 70);
  s += line(15, 50, 25, 50, 'stroke="#fff"');
  s += line(66, 50, 77, 50) + line(71.5, 44.5, 71.5, 55.5);
  return s;
})();

// 14. lucchetto — closed padlock with thick arched shackle, rounded body & black keyhole
S.lucchetto = (() => {
  let s = path(['M', [30, 46], 'L', [30, 31], 'C', [30, 12], [70, 12], [70, 31], 'L', [70, 46]], 'stroke-width="11"') +
    path(['M', [30, 46], 'L', [30, 31], 'C', [30, 12], [70, 12], [70, 31], 'L', [70, 46]], 'stroke="#fff" stroke-width="4"');
  s += rect(19, 44, 62, 46, 9, W);
  s += circle(50, 62, 6.2, K) + poly([[46.5, 65], [53.5, 65], [55.5, 78], [44.5, 78]], K);
  return s;
})();

// 15. corda — flat coiled rope (3 concentric decreasing loops) with diagonal twist marks & long frayed free tail
S.corda = (() => {
  const loops = [
    { cx: 43, cy: 42, rx: 32, ry: 22, marks: 6 },
    { cx: 43, cy: 41.5, rx: 22.5, ry: 14.5, marks: 5 },
    { cx: 43, cy: 41, rx: 13.5, ry: 7.5, marks: 5 },
  ];
  const tailSegs = ['M', [43, 64], 'C', [56, 64], [59, 77], [73, 81], 'Q', [80, 84], [85, 86]];
  const twist = (x, y) => line(x - 2.0, y + 2.3, x + 2.0, y - 2.3, 'stroke-width="2.3"');
  let s = '';
  // inner & middle coils first (well-spaced so rings never merge into a dark mass at 56px)
  for (const { cx, cy, rx, ry, marks } of [loops[2], loops[1]]) {
    s += ellipse(cx, cy, rx, ry, 'stroke-width="7.8"') + ellipse(cx, cy, rx, ry, 'stroke="#fff" stroke-width="2.7"');
    for (let i = 0; i < marks; i++) {
      const a = (i * 360 / marks + 26) * DEG;
      s += twist(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
    }
  }
  // outer loop + seamless long free tail
  const o = loops[0];
  s += ellipse(o.cx, o.cy, o.rx, o.ry, 'stroke-width="7.8"') + path(tailSegs, 'stroke-width="7.8"');
  s += ellipse(o.cx, o.cy, o.rx, o.ry, 'stroke="#fff" stroke-width="2.7"') + path(tailSegs, 'stroke="#fff" stroke-width="2.7"');
  for (let i = 0; i < o.marks; i++) {
    const a = (i * 360 / o.marks + 18) * DEG;
    if (Math.abs(a - 90 * DEG) < 22 * DEG) continue; // keep tail exit clean
    s += twist(o.cx + Math.cos(a) * o.rx, o.cy + Math.sin(a) * o.ry);
  }
  // consistent diagonal twist marks along the free tail
  for (const [tx, ty] of [[54, 68], [62, 75], [71, 80], [80, 84]]) {
    s += twist(tx, ty);
  }
  // frayed 3-strand rope tip
  s += thin(line(86, 84.5, 92.5, 81) + line(86.5, 86, 93.5, 86) + line(86, 87.5, 92, 91), 2.3);
  return s;
})();

// 16. carriola — wheelbarrow on GROUND: deep trapezoid tray, soil mound, front wheel, rear leg & twin handles
S.carriola = (() => {
  let s = line(6, G, 94, G);
  // rear support leg touching GROUND
  s += polyline([[54, 65], [61, G], [67, G]]);
  // far upper handle peeking parallel above main handle (matched rounded grip)
  s += line(65, 50, 91, 37) + line(82, 41.5, 91, 37, 'stroke-width="5.5"');
  // main chassis bar & handle extending back-right with grip sleeve
  s += line(23, 81, 89, 47) + line(78, 52.5, 89, 47, 'stroke-width="6.2"');
  // soil mound peeking over tray
  s += path(['M', [21, 39], 'Q', [30, 26], [42, 30], 'Q', [54, 24], [64, 39], 'Z'], W);
  // deep trapezoid tray with top lip
  s += poly([[14, 38], [68, 38], [61, 66], [28, 66]]);
  s += line(12, 38, 70, 38);
  // front wheel with black hub
  s += circle(22, 81, 10.5, W) + circle(22, 81, 3.8, K);
  return s;
})();

// 17. pala — full-size garden shovel with D-grip, long shaft & clearly pointed blade driven into earth mound
S.pala = (() => {
  let s = line(8, G, 92, G);
  // D-grip handle at top
  s += path(['M', [39, 13], 'L', [61, 13], 'Q', [65, 13], [65, 18], 'L', [61, 25], 'Q', [58, 28], [50, 28], 'Q', [42, 28], [39, 25], 'L', [35, 18], 'Q', [35, 13], [39, 13], 'Z'], W);
  s += line(41, 18, 59, 18);
  // long sturdy shaft
  s += rect(46.5, 28, 7, 23, 1, W);
  // big pointed spade blade with flat top foot-rest shoulders (clearly tapering toward point before entering soil!)
  s += path(['M', [31, 51], 'L', [69, 51], 'L', [68, 63], 'C', [67, 74], [58, 82], [50, 88], 'C', [42, 82], [33, 74], [32, 63], 'Z'], W);
  s += line(50, 51, 50, 68);
  // lower earth mound on GROUND so the blade taper is clearly visible
  s += path(['M', [19, G], 'Q', [28, 78], [41, 82], 'Q', [50, 77], [59, 82], 'Q', [72, 78], [81, G], 'Z'], W);
  s += circle(34, 87, 1.8, DOT) + circle(50, 86, 1.8, DOT) + circle(66, 87, 1.8, DOT);
  return s;
})();

// 18. rastrello — garden rake tilted '/' with V-neck brace, horizontal head, 6 tines & 2 leaves on GROUND
S.rastrello = (() => {
  let s = line(8, G, 92, G);
  // sturdy white-filled handle tilted '/' (kept clear of top-right corner)
  const m = axis(56, 40, -52), M = (segs, a = W) => path(mapS(m, segs), a);
  s += M(['M', [-30, -3], 'L', [31, -3], 'Q', [34, -3], [34, 0], 'Q', [34, 3], [31, 3], 'L', [-30, 3], 'Z']);
  // classic triangular rake brace connecting handle to head bar
  s += polyline([[23, 68], [44, 55], [49, 68]]);
  // horizontal head bar & 6 clean tines pointing down
  s += line(12, 68, 60, 68);
  for (let i = 0; i < 6; i++) {
    const x = 14 + i * 8.8;
    s += line(x, 68, x, 85);
  }
  // 2 crisp leaves on the ground on the right
  const leaf = (x, y, a) => rot(path(['M', [x - 8, y], 'Q', [x, y - 6], [x + 8, y], 'Q', [x, y + 6], [x - 8, y], 'Z'], W), a, x, y);
  s += leaf(71, 86, -20) + leaf(84, 87, 15);
  return s;
})();

// 19. annaffiatoio — watering can cleanly spaced from falling drops & cute sprout on GROUND
S.annaffiatoio = (() => {
  let s = line(8, G, 92, G);
  // small earth mound & 2-leaf sprout on bottom-right
  s += path(['M', [67, G], 'Q', [79, 82], [91, G], 'Z'], W);
  s += line(79, 85, 79, 71);
  s += path(['M', [79, 77], 'Q', [70, 71], [69, 78], 'Q', [74, 81], [79, 77], 'Z'], W);
  s += path(['M', [79, 74], 'Q', [88, 68], [89, 75], 'Q', [84, 78], [79, 74], 'Z'], W);
  // 3 cleanly spaced water drops falling onto the sprout (clear gap from spout & sprout)
  s += drop(70, 52, 8.5, { filled: true }) + drop(82, 50, 8.5, { filled: true }) + drop(76, 62, 8.5, { filled: true });
  // watering can shifted slightly left & up for generous breathing room
  const can = (() => {
    let c = path(['M', [17, 32], 'C', [5, 32], [5, 59], [18, 59]]);
    c += path(['M', [20, 30], 'C', [22, 16], [45, 16], [45, 30]]);
    c += poly([[43, 52], [62, 34], [65, 38], [45, 60]]);
    c += poly([[59, 30], [69, 41], [65, 43], [57, 34]]);
    c += path(['M', [18, 30], 'L', [45, 30], 'L', [49, 63], 'L', [14, 63], 'Z'], W);
    c += line(18, 38, 46, 38);
    return c;
  })();
  s += rot(can, 15, 36, 46);
  return s;
})();

// 20. nastro_adesivo — roll of tape (clean 3D cylinder ring with white hole) + peeling strip with bold torn zig-zag
S.nastro_adesivo = (() => {
  // peeling strip off bottom tangent with 3 bold zig-zag torn teeth
  let s = path(['M', [36, 61], 'L', [90, 61], 'L', [84, 67], 'L', [90, 72.5], 'L', [84, 78], 'L', [36, 78], 'Z'], W);
  // clean 3D outer side depth (back circle shifted left by 6px)
  s += path(['M', [40, 24], 'L', [33, 24], 'A', '27 27 0 0 0', [33, 78], 'L', [40, 78], 'Z'], W);
  // front face of tape roll (thick ring, hollow white centre)
  s += circle(40, 51, 27, W);
  s += circle(40, 51, 13, W);
  // inner cylinder core wall visible on the RIGHT side of the hole (matching the left-shifted back!)
  s += path(['M', [43, 38.5], 'A', '11 12.5 0 0 0', [43, 63.5]]);
  return s;
})();

// 21. calamita — horseshoe U-magnet with black tips + attraction lines + crisp nail & clean paper clip
S.calamita = (() => {
  // slightly more compact U-magnet so objects on right have room to read sharply at 56px
  let s = path([
    'M', [54, 22], 'L', [35, 22], 'C', [16, 22], [10, 34], [10, 50], 'C', [10, 66], [16, 78], [35, 78], 'L', [54, 78],
    'L', [54, 63], 'L', [35, 63], 'C', [27, 63], [25, 57], [25, 50], 'C', [25, 43], [27, 37], [35, 37], 'L', [54, 37], 'Z',
  ], W);
  // solid black pole tips
  s += rect(42, 22, 12, 15, 0, K) + rect(42, 63, 12, 15, 0, K);
  // crisp attraction lines
  s += thin(line(59, 26, 68, 24) + line(59, 33, 68, 35) + line(59, 67, 68, 65) + line(59, 74, 68, 76), 2.5);
  // bold little nail at top-right (pointing left toward pole)
  s += line(73, 29.5, 89, 29.5) + line(89, 24.5, 89, 34.5);
  // clean roomy paper clip at bottom-right (stays airy at 56px)
  s += thin(path(['M', [74, 64], 'L', [87, 64], 'Q', [92, 64], [92, 71], 'Q', [92, 78], [87, 78], 'L', [75, 78], 'Q', [71, 78], [71, 74], 'Q', [71, 70.5], [75, 70.5], 'L', [86, 70.5]]), 2.6);
  return s;
})();

// 22. casco (id: casco_cantiere) — construction hard hat in 3/4 side view: tall dome, raised ridge, wrap-around brim & shine
S.casco_cantiere = (() => {
  let s = path(['M', [15, 66], 'C', [15, 33], [30, 22], [50, 22], 'C', [70, 22], [85, 33], [85, 66], 'Z'], W);
  // raised central protective ridge
  s += path(['M', [42, 65], 'L', [43, 21], 'Q', [50, 17], [57, 21], 'L', [58, 65]], W);
  // hard-shell shine arcs
  s += thin(path(['M', [24, 52], 'Q', [26, 38], [34, 33]]) + path(['M', [76, 52], 'Q', [74, 38], [66, 33]]), 2.4);
  // wrap-around rigid brim with subtle front peak on right
  s += path(['M', [11, 66], 'Q', [50, 62], [90, 67], 'Q', [93, 73], [86, 75], 'Q', [50, 72], [13, 74], 'Q', [8, 72], [11, 66], 'Z'], W);
  return s;
})();

// 23. bilancia — bathroom scale: rounded-square platform, clear dial window & needle, 2 unified footprints
S.bilancia = (() => {
  let s = rect(13, 15, 74, 74, 11, W);
  // roomy dial window at top-centre with ticks & bold needle
  s += path(['M', [28, 35], 'Q', [50, 20], [72, 35], 'L', [67, 43], 'Q', [50, 33], [33, 43], 'Z'], W);
  s += thin(line(38, 30, 40, 33) + line(62, 30, 60, 33), 2.2);
  s += line(50, 39, 55, 28) + circle(50, 39, 2, DOT);
  // two unified bean-shaped footprints (instant "step here" cue)
  const foot = (cx, flip) => {
    const f = flip ? -1 : 1;
    const sole = path([
      'M', [cx - f * 3, 51],
      'C', [cx + f * 6, 49], [cx + f * 9, 58], [cx + f * 5, 66],
      'C', [cx + f * 3, 70], [cx + f * 5, 75], [cx + f * 3, 80],
      'C', [cx + f * 1, 84], [cx - f * 6, 84], [cx - f * 7, 78],
      'C', [cx - f * 8, 72], [cx - f * 5, 66], [cx - f * 7, 59],
      'C', [cx - f * 8, 54], [cx - f * 6, 51], [cx - f * 3, 51], 'Z',
    ], W);
    const toes = circle(cx + f * 4.2, 47, 2, DOT) + circle(cx, 45.8, 1.8, DOT) + circle(cx - f * 4, 47.5, 1.6, DOT);
    return sole + toes;
  };
  s += foot(34, false) + foot(66, true);
  return s;
})();

// === B. Posti di lavoro (work places) ===

// 24. lavoro — closed briefcase with top handle, centre clasp & crisp 7-tooth gear
S.lavoro = (() => {
  let s = path(['M', [34, 34], 'L', [34, 24], 'Q', [34, 20], [38, 20], 'L', [50, 20], 'Q', [54, 20], [54, 24], 'L', [54, 34]]);
  s += rect(10, 34, 68, 50, 5, W);
  s += path(['M', [10, 52], 'Q', [44, 57], [78, 52]]);
  s += rect(39, 49, 10, 11, 2, W) + circle(44, 55, 1.8, DOT);
  s += gear(75, 73, 16, 7);
  return s;
})();

// 25. ufficio — office corner: desk with drawers, desktop monitor + separate keyboard, and swivel chair on castors
S.ufficio = (() => {
  let s = line(6, G, 94, G);
  // desk on right-centre with drawer pedestal
  s += rect(35, 57, 55, 6, 1.5, W);
  s += line(39, 63, 39, G);
  s += rect(69, 63, 19, G - 63, 1, W) + line(69, 73, 88, 73) + line(69, 82.5, 88, 82.5);
  s += line(75.5, 68, 81.5, 68) + line(75.5, 78, 81.5, 78) + line(75.5, 87.5, 81.5, 87.5);
  // desktop monitor on stand resting flush on the desk surface (cleanly separated from keyboard)
  s += rect(54, 21, 34, 24, 2.5, W) + rect(67, 45, 8, 12, 0, W);
  // distinct keyboard sitting cleanly in front-left on the desk
  s += poly([[37, 57], [40, 52], [55, 52], [57, 57]]);
  // swivel office chair on left with backrest, seat, stem & 3 castors
  s += rect(12, 40, 10, 23, 3.5, W);
  s += rect(13, 66, 23, 6.5, 3, W);
  s += line(24.5, 72.5, 24.5, 85) + polyline([[14, 89], [24.5, 84], [35, 89]]);
  s += circle(14, 90, 2, DOT) + circle(24.5, 90, 2, DOT) + circle(35, 90, 2, DOT);
  return s;
})();

// 26. negozio — generic shopFront: box & bottle in roomy window, hanging horizontal rectangular sign on door
S.negozio = (() => {
  const win = rect(50, 68, 12, 14, 1.5, W) + line(56, 68, 56, 82) +
    path(['M', [66.5, 82], 'L', [66.5, 68], 'L', [69, 64], 'L', [69, 60], 'L', [72.5, 60], 'L', [72.5, 64], 'L', [75, 68], 'L', [75, 82], 'Z'], W);
  const doorSign = thin(
    polyline([[27.6, 63.5], [30.6, 59.3], [33.6, 63.5]]) +
    rect(26, 63.5, 9.2, 5.8, 1.2, W),
    1.9,
  );
  return shopFront(16, 68, { top: 28, windowContent: win, doorContent: doorSign });
})();

// 27. supermercato — wider lower building with sliding glass doors & crisp shopping-cart icon on fascia
S.supermercato = (() => {
  let s = line(6, G, 94, G);
  // wide low building body
  s += rect(8, 45, 84, G - 45, 2, W);
  // wide upper fascia sign band with crisp small cart icon (ample bottom clearance for wheels)
  s += rect(19, 20, 62, 25, 3, W);
  const cart = thin(
    polyline([[37, 26], [41.5, 26], [44.5, 36], [58.5, 36], [61.5, 28], [42.5, 28]]) +
    circle(47, 40.2, 2, DOT) + circle(56.5, 40.2, 2, DOT),
    2.4,
  );
  s += cart;
  // large central sliding glass doors with glass shine lines
  s += rect(34, 55, 32, G - 55, 1.5, W) + line(50, 55, 50, G);
  s += thin(line(38, 67, 44, 61) + line(55, 69, 61, 63), 2.2);
  // flanking display windows
  s += rect(13, 57, 15, 18, 1.5, W) + rect(72, 57, 15, 18, 1.5, W);
  s += thin(line(13, 67, 28, 67) + line(72, 67, 87, 67), 2.2);
  return s;
})();

// 28. farmacia — shopFront + projecting square flag-sign with roomy hollow Greek cross + bottle & pill box
S.farmacia = (() => {
  const win = rect(37.5, 68, 9, 14, 1.5, W) + rect(39.8, 63, 4.4, 5, 0.5, W) +
    rect(50, 73, 10.5, 9, 1.2, W) + thin(line(55.2, 73, 55.2, 82), 2);
  let s = shopFront(8, 60, { top: 30, windowContent: win });
  // projecting square flag-sign on right wall (safely inside x<=93, below y=18)
  s += line(68, 30, 71, 30) + line(68, 42, 71, 42);
  s += rect(71, 24, 22, 24, 3, W);
  // crisp hollow Greek cross (pharmacy style — NOT hospital 'H')
  s += thin(path([
    'M', [79.5, 28], 'L', [84.5, 28], 'L', [84.5, 33.5], 'L', [89.5, 33.5], 'L', [89.5, 38.5],
    'L', [84.5, 38.5], 'L', [84.5, 44], 'L', [79.5, 44], 'L', [79.5, 38.5],
    'L', [74.5, 38.5], 'L', [74.5, 33.5], 'L', [79.5, 33.5], 'Z',
  ], W), 2.3);
  return s;
})();

// 29. cantiere — uncluttered building site: stepped brick wall (left), striped barrier (mid), bold cone (right) & clean crane
S.cantiere = (() => {
  let s = line(6, G, 94, G);
  // clean minimal tower crane silhouette anchored neatly behind the brick wall (no collision with barrier!)
  s += thin(line(35, 22, 35, 68) + line(18, 24, 74, 24) + polyline([[22, 24], [35, 16], [56, 24]]) +
    line(66, 24, 66, 41) + path(['M', [66, 41], 'Q', [69, 44], [65, 47]]), 2.8);
  // bold half-built brick wall (3 big clear courses on left, clean separation from barrier)
  s += path(['M', [8, G], 'L', [8, 46], 'L', [22, 46], 'L', [22, 62], 'L', [32, 62], 'L', [32, 77], 'L', [39, 77], 'L', [39, G], 'Z'], W);
  s += line(8, 62, 22, 62) + line(8, 77, 32, 77);
  s += line(16, 46, 16, 62) + line(22, 62, 22, 77) + line(15, 77, 15, G) + line(28, 77, 28, G);
  // clean striped construction barrier in middle (clear gaps on both sides)
  s += line(47, 79, 47, G) + line(65, 79, 65, G);
  s += rect(44, 68, 24, 11, 1.5, W);
  s += line(49, 79, 55, 68) + line(57, 79, 63, 68);
  // bold tall traffic cone with stripe band on right
  s += poly([[73, G], [80, 52], [86, 52], [93, G]]);
  s += line(77, 67, 89, 67) + line(75.5, 78, 90.5, 78);
  return s;
})();

// 30. fabbrica — saw-tooth roof (3 teeth), windows, tall chimney & smoke drifting left (away from top-right)
S.fabbrica = (() => {
  let s = line(6, G, 94, G);
  s += path(['M', [71, 25], 'Q', [66, 17], [74, 15], 'Q', [80, 14], [81, 21], 'Q', [80, 26], [71, 25], 'Z'], W);
  s += circle(56, 19, 6, W) + circle(42, 16, 4.5, W);
  s += poly([[73, 30], [83, 30], [86, G], [70, G]]);
  s += line(73, 37, 83, 37);
  s += path(['M', [12, G], 'L', [12, 44], 'L', [32, 55], 'L', [32, 44], 'L', [52, 55], 'L', [52, 44], 'L', [72, 55], 'L', [72, G], 'Z'], W);
  for (const x of [19, 36, 53]) s += rect(x, 60, 11, 9.5, 1, W);
  s += rect(34, 77, 16, G - 77, 1, W);
  return s;
})();

// 31. ristorante — table with scalloped tablecloth, plate + low cutlery beside rim, and two proper profile chairs
S.ristorante = (() => {
  let s = line(6, G, 94, G);
  // two proper dining chairs in profile facing the table (backrest outline with top rail, thick seat slab, two legs & rung on GROUND)
  const sideChair = (flip) => {
    const X = x => (flip ? 100 - x : x);
    const R = (x, y, w, h, rx) => rect(flip ? 100 - x - w : x, y, w, h, rx, W);
    // continuous sturdy back post & leg, sleek ergonomic backrest rail, thick seat slab, front leg & stretcher
    return path(['M', [X(9.5), 39], 'L', [X(11.5), 65], 'L', [X(11.5), G]]) +
      line(X(23.5), 70.5, X(23.5), G) +
      thin(line(X(11.5), 83, X(23.5), 83), 2.5) +
      path(['M', [X(8.5), 39], 'L', [X(13.5), 39], 'L', [X(14.5), 57], 'L', [X(9.5), 57], 'Z'], W) +
      R(9.5, 65, 16, 5.8, 2.2);
  };
  s += sideChair(false) + sideChair(true);
  // table legs
  s += line(33, 69, 33, G) + line(67, 69, 67, G);
  // table with scalloped tablecloth
  s += path([
    'M', [26, 54], 'L', [74, 54], 'L', [74, 69],
    'Q', [68, 74.5], [62, 69], 'Q', [56, 74.5], [50, 69], 'Q', [44, 74.5], [38, 69], 'Q', [32, 74.5], [26, 69], 'Z',
  ], W);
  // plate sitting neatly on the table + crisp low fork & knife (10u tall) right next to plate rim
  s += ellipse(50, 48.5, 11.5, 4.8, W) + thin(ellipse(50, 48.5, 6.8, 2.1), 2);
  // fork on left beside plate rim (10u tall, vertical so tines stay razor-sharp at 56px)
  s += thin(
    line(32, 51.5, 32, 41.5) +
    polyline([[29, 41.5], [29, 46], [35, 46], [35, 41.5]]),
    2.2,
  );
  // knife on right beside plate rim (10u tall, blade facing inward toward plate)
  s += thin(
    line(68.5, 51.5, 68.5, 41.5) +
    path(['M', [68.5, 41.5], 'Q', [64.8, 42.5], [64.8, 47.5], 'L', [68.5, 47.5], 'Z'], W),
    2.2,
  );
  return s;
})();

// 32. bar — bar counter + one tall stool + generous espresso cup with steam & crescent croissant on counter
S.bar = (() => {
  let s = line(6, G, 94, G);
  // bar counter (lowered slightly so cup & croissant read boldly at 56px)
  s += rect(10, 56, 54, G - 56, 1.5, W) + rect(8, 51, 58, 6, 2, W);
  s += rect(16, 63, 42, 21, 2, W);
  // tall bar stool on right
  s += line(75, 64, 71, G) + line(85, 64, 89, G) + line(72.5, 80, 87.5, 80);
  s += rect(69, 57, 22, 7, 3.5, W);
  // bolder espresso cup on saucer + steam (left of counter)
  s += line(12, 50, 35, 50);
  s += path(['M', [15, 36], 'L', [31, 36], 'Q', [30, 49], [23, 49], 'Q', [16, 49], [15, 36], 'Z'], W);
  s += path(['M', [31, 38], 'Q', [36.5, 38], [36.5, 42.5], 'Q', [36.5, 46], [30, 46]]);
  s += thin(path(['M', [20, 30], 'Q', [18, 25], [20, 20]]) + path(['M', [26.5, 30], 'Q', [28.5, 25], [26.5, 20]]), 2.4);
  // real crescent croissant lying on counter: curved banana body, pointed downturned tips, clear open arch underneath & 2 curved seams
  s += path([
    'M', [39, 49.5],
    'C', [39.5, 42], [43, 37.5], [47.5, 36.8],
    'C', [50, 33.2], [55, 33.2], [57.5, 36.8],
    'C', [62, 37.5], [65.5, 42], [66, 49.5],
    'Q', [63, 47.5], [60, 44.5],
    'Q', [52.5, 40.5], [45, 44.5],
    'Q', [42, 47.5], [39, 49.5], 'Z',
  ], W);
  s += thin(
    path(['M', [47.5, 36.8], 'Q', [45.5, 40.8], [47.5, 43.8]]) +
    path(['M', [57.5, 36.8], 'Q', [59.5, 40.8], [57.5, 43.8]]),
    2.1,
  );
  return s;
})();

// 33. mercato — free-standing market stall: airy striped canopy on two poles over open table with crates of fruit
S.mercato = (() => {
  let s = line(6, G, 94, G);
  // two slim support poles (open air — no building wall)
  s += line(18, 32, 18, G) + line(82, 32, 82, G);
  // two crates filled with round fruits sitting on the stall table
  for (const cx of [33, 67]) {
    s += circle(cx - 7, 54, 5.2, W) + circle(cx + 7, 54, 5.2, W) + circle(cx, 50.5, 5.6, W);
    s += rect(cx - 14, 56, 28, 12, 1.5, W) + thin(line(cx - 14, 62, cx + 14, 62), 2.2);
  }
  // stall table counter (open underneath)
  s += rect(10, 68, 80, 9, 2, W);
  // striped scalloped canopy raised slightly for generous open space
  s += path([
    'M', [16, 15], 'L', [84, 15], 'L', [90, 31],
    'Q', [82.5, 38], [75, 31], 'Q', [67.5, 38], [60, 31], 'Q', [52.5, 38], [45, 31],
    'Q', [37.5, 38], [30, 31], 'Q', [22.5, 38], [15, 31], 'L', [10, 31], 'Z',
  ], W);
  s += line(31, 15, 30, 31) + line(46, 15, 45, 31) + line(61, 15, 60, 31) + line(75, 15, 75, 31);
  return s;
})();

// 34. panetteria — shopFront + bold bread-loaf sign + separated baguette & round loaf in roomy display window
S.panetteria = (() => {
  const win = rot(rect(50, 61, 6, 20, 3, W) + thin(line(50.5, 67, 55.5, 65) + line(50.5, 73, 55.5, 71), 2), 18, 53, 71) +
    miniLoaf(69.5, 77, 15.5, 10);
  const sign = line(41, 28, 41, 34) + line(59, 28, 59, 34) + miniLoaf(50, 21.5, 34, 15);
  return sign + shopFront(16, 68, { top: 32, windowContent: win });
})();

// 35. biblioteca — 3-shelf bookcase with chunky varied standing books and 2 leaning books (crisp at 56px)
S.biblioteca = (() => {
  let s = rect(16, 14, 68, 78, 3, W);
  s += line(16, 40, 84, 40) + line(16, 66, 84, 66);
  // top shelf (4 chunky standing + 1 leaning)
  s += rect(21, 20, 11, 20, 1, W) + rect(32, 24, 10, 16, 1, W) + rect(42, 19, 11, 21, 1, W) +
    rot(rect(60, 21, 10, 19, 1, W), -22, 62, 38);
  // middle shelf (5 chunky varied books)
  s += rect(21, 46, 11, 20, 1, W) + rect(32, 50, 10, 16, 1, W) + rect(42, 45, 12, 21, 1, W) +
    rect(54, 48, 11, 18, 1, W) + rect(65, 46, 12, 20, 1, W);
  // bottom shelf (3 standing + 1 leaning + 1 standing)
  s += rect(21, 71, 11, 21, 1, W) + rect(32, 75, 11, 17, 1, W) +
    rot(rect(50, 72, 10, 20, 1, W), 20, 52, 90) + rect(67, 72, 11, 20, 1, W);
  s += line(10, G, 90, G);
  return s;
})();

// 36. asilo — low wide nursery school with playful scalloped wavy roof, painted smiling sun on facade & slide on right
S.asilo = (() => {
  let s = line(6, G, 94, G);
  // small slide attached to right side
  s += path(['M', [65, 58], 'Q', [73, 58], [77, 68], 'L', [85, 85], 'Q', [87, 89], [92, 89], 'L', [92, G], 'L', [82, G], 'L', [72, 70], 'Q', [69, 65], [65, 65], 'Z'], W);
  // low wide single-storey building with gentle wavy 3-scallop roof at y 39..43.5 spanning x 10..65
  s += path([
    'M', [10, G], 'L', [10, 43.5],
    'Q', [19.2, 35.5], [28.3, 43.5],
    'Q', [37.5, 35.5], [46.7, 43.5],
    'Q', [55.8, 35.5], [65, 43.5],
    'L', [65, G], 'Z',
  ], W);
  // cheerful smiling sun painted on facade wall below the roofline
  const sx = 37.5, sy = 55.5, sr = 6.8;
  s += thin(circle(sx, sy, sr, W), 2.2);
  for (let i = 0; i < 8; i++) {
    const a = (i * 45) * DEG;
    s += thin(line(sx + Math.cos(a) * (sr + 2), sy + Math.sin(a) * (sr + 2), sx + Math.cos(a) * (sr + 4.0), sy + Math.sin(a) * (sr + 4.0)), 2);
  }
  s += circle(sx - 2.3, sy - 1.1, 1.05, DOT) + circle(sx + 2.3, sy - 1.1, 1.05, DOT) +
    thin(path(['M', [sx - 2.6, sy + 1.5], 'Q', [sx, sy + 3.8], [sx + 2.6, sy + 1.5]]), 1.5);
  // friendly arched door & small window
  s += path(['M', [16, G], 'L', [16, 76], 'Q', [16, 69.5], [23.5, 69.5], 'Q', [31, 69.5], [31, 76], 'L', [31, G], 'Z'], W);
  s += rect(43, 70, 14, 11.5, 2, W) + thin(line(50, 70, 50, 81.5), 2.2);
  return s;
})();

// === C. Oggetti di lavoro e del negozio (work and shop objects) ===

// 37. penna — click ballpoint pen tilted '/' (centred cleanly away from top-right corner) + handwriting squiggle
S.penna = (() => {
  let s = path(['M', [21, 84], 'Q', [29, 77], [35, 84], 'T', [49, 84], 'T', [65, 83], 'T', [80, 83]]);
  const m = axis(47, 50, -45), M = (segs, a = W) => path(mapS(m, segs), a);
  s += M(['M', [33, -3.5], 'L', [40, -3.5], 'Q', [42, -3.5], [42, 0], 'Q', [42, 3.5], [40, 3.5], 'L', [33, 3.5], 'Z'], K);
  s += M(['M', [-22, -6], 'L', [33, -6], 'L', [33, 6], 'L', [-22, 6], 'Z']);
  s += M(['M', [27, -6], 'L', [27, -11.5], 'L', [6, -11.5]], '');
  s += circle(...m([5, -11.5]), 2.2, DOT);
  s += M(['M', [-22, -6], 'L', [-37, -1.2], 'L', [-37, 1.2], 'L', [-22, 6], 'Z']);
  s += circle(...m([-39, 0]), 2, DOT);
  return s;
})();

// 38. foglio — single sheet of paper slightly tilted with bottom-right dog-ear fold & text lines
S.foglio = (() => {
  const sheet =
    path(['M', [20, 14], 'L', [80, 14], 'L', [80, 68], 'L', [62, 86], 'L', [20, 86], 'Z'], W) +
    path(['M', [62, 86], 'L', [62, 68], 'L', [80, 68], 'Z'], W) +
    line(30, 30, 70, 30) + line(30, 43, 70, 43) + line(30, 56, 70, 56) + line(30, 69, 52, 69);
  return rot(sheet, -6, 50, 50);
})();

// 39. soldi — one banknote with oval centre & € glyph behind a clean perspective stack of 3 coins
S.soldi = (() => {
  // banknote in upper-left/back
  const bill = rect(10, 22, 66, 38, 3, W) + rect(15, 27, 56, 28, 1.5, W) +
    ellipse(43, 41, 12, 11, W) + euroGlyph(43, 41, 8.5, 2.4);
  // cohesive perspective stack of 3 coins in front-right (double rim matches moneta, crisp at 56px)
  let coins = '';
  for (const cy of [79, 71, 63]) {
    coins += path(['M', [55, cy], 'L', [55, cy + 7.5], 'A', '17.5 6.8 0 0 0', [90, cy + 7.5], 'L', [90, cy], 'Z'], W);
  }
  coins += ellipse(72.5, 63, 17.5, 7, W) + thin(ellipse(72.5, 63, 11.5, 3.8), 2.2);
  return bill + coins;
})();

// 40. moneta — one big coin with double rim in slight perspective & € glyph (matches verbs_more)
S.moneta = (() => {
  let s = ellipse(54, 52, 32, 34, W);
  // edge reeding ticks neatly within the 3D thickness crescent
  s += thin(line(81, 41, 85, 42) + line(82, 52, 86, 53) + line(79, 63, 83, 64) + line(72, 73, 76, 74), 2.3);
  s += ellipse(47, 49, 32, 34, W);
  s += thin(ellipse(47, 49, 24, 26), 2.6);
  s += euroGlyph(47, 49, 18, 3.5);
  return s;
})();

// 41. lettera — closed envelope with V-flap and clean square perforated postage stamp in top-right (below y=18)
S.lettera = (() => {
  let s = rect(10, 26, 80, 52, 4, W);
  s += thin(line(12, 76, 39, 49) + line(88, 76, 61, 49), 2.4);
  s += polyline([[11, 27], [50, 56], [89, 27]]);
  // crisp square postage stamp with clean perforated edge notches (below y=18)
  s += thin(path([
    'M', [66, 31], 'L', [71, 31], 'Q', [73, 33], [75, 31], 'L', [76, 31], 'Q', [78, 33], [80, 31], 'L', [84, 31],
    'L', [84, 36], 'Q', [82, 38], [84, 40], 'L', [84, 42], 'Q', [82, 44], [84, 46], 'L', [84, 48],
    'L', [80, 48], 'Q', [78, 46], [76, 48], 'L', [75, 48], 'Q', [73, 46], [71, 48], 'L', [66, 48],
    'L', [66, 46], 'Q', [68, 44], [66, 42], 'L', [66, 40], 'Q', [68, 38], [66, 36], 'Z',
  ], W), 2.4);
  s += thin(heart(75, 40, 7.8, { filled: true }), 1.2);
  return s;
})();

// 42. timbro — rubber stamp pressing onto a crisp perspective sheet with inked star impression & 2 impact marks
S.timbro = (() => {
  // clean 4-corner perspective paper sheet
  let s = poly([[8, 86], [22, 62], [92, 62], [78, 86]]);
  // inked star impression stamped on right half of paper
  s += star(65, 74, 9.5, { filled: true });
  // 2 crisp impact marks around stamp base
  s += thin(line(10, 67, 15, 64) + line(57, 67, 62, 64), 2.5);
  // rubber stamp on left: knob handle, neck, wooden base & black rubber pad resting on paper
  s += path(['M', [31, 35], 'Q', [31, 48], [26, 55], 'L', [46, 55], 'Q', [41, 48], [41, 35], 'Z'], W);
  s += circle(36, 25, 11.5, W);
  s += rect(16, 54, 40, 12, 3, W);
  s += rect(19, 66, 34, 6, 1, K);
  return s;
})();

// 43. cassa — cash register: crisp 3x3 keypad, display on post, serrated receipt & open cash drawer with 2 coins
S.cassa = (() => {
  // curling receipt with torn zig-zag top edge peeking out top-left (clear of top-left corner)
  let s = path(['M', [21, 40], 'L', [21, 23], 'L', [24.5, 20], 'L', [28, 23], 'L', [31.5, 20], 'L', [35, 23], 'L', [35, 40], 'Z'], W);
  s += thin(line(24.5, 28, 31.5, 28) + line(24.5, 33.5, 30, 33.5), 2);
  // display screen on a short post at top-right
  s += rect(56, 32, 6, 8, 0, W) + rect(44, 17, 30, 16, 2.5, W) + line(50, 25, 68, 25);
  // main sloped body with crisp 3x3 keypad (stroke-none DOT squares stay distinct at 56px)
  s += path(['M', [16, 66], 'L', [20, 40], 'L', [76, 40], 'L', [80, 66], 'Z'], W);
  for (const r of [0, 1, 2]) for (const c of [0, 1, 2]) {
    s += rect(28 + c * 15, 44.5 + r * 6.8, 9, 4.2, 1.2, DOT);
  }
  // open cash drawer pulled slightly forward at bottom with 2 coins & bill compartment
  s += poly([[14, 66], [82, 66], [88, 88], [8, 88]]);
  s += rect(16, 70, 64, 14, 1.5, W);
  s += line(50, 70, 50, 84);
  s += circle(28, 77, 4.6, W) + circle(40, 77, 4.6, W);
  s += thin(line(56, 74.5, 74, 74.5) + line(56, 79.5, 74, 79.5), 2.2);
  return s;
})();

// 44. carrello — shopping trolley in side view on GROUND with grid basket, wheels & loaf/bottle peeking out
S.carrello = (() => {
  let s = line(6, G, 94, G);
  // bottle & scored loaf peeking cleanly out of basket (below y=18)
  s += path(['M', [36, 38], 'L', [36, 26], 'L', [39, 22], 'L', [39, 19], 'L', [45, 19], 'L', [45, 22], 'L', [48, 26], 'L', [48, 38], 'Z'], W);
  s += miniLoaf(67, 34, 24, 15);
  // push handle & rear frame down to chassis
  s += polyline([[10, 24], [20, 24], [30, 68], [26, 78], [80, 78]]);
  // trapezoid wire basket with grid lines
  s += poly([[23, 37], [88, 37], [81, 66], [30, 66]]);
  s += line(26.5, 52, 84.5, 52);
  s += line(42, 37, 45, 66) + line(58, 37, 58, 66) + line(73, 37, 70, 66);
  // 2 wheels with black hubs on GROUND
  s += circle(35, 85, 6.5, W) + circle(35, 85, 2.2, DOT);
  s += circle(73, 85, 6.5, W) + circle(73, 85, 2.2, DOT);
  return s;
})();

// 45. compito — open exercise book with lines, crisp mini-house ("compiti per casa") & bold pencil across
S.compito = (() => {
  let s = rect(10, 25, 76, 63, 3, W) + line(48, 25, 48, 88);
  // writing lines on left page
  for (const y of [38, 48, 58, 68, 78]) s += line(17, y, 41, y);
  // crisp simplified mini-house outline in upper corner of right page (reads cleanly at 56px, below y=18)
  s += thin(
    path(['M', [58, 40], 'L', [58, 51], 'L', [76, 51], 'L', [76, 40]], W) +
    polyline([[55, 41], [67, 31], [79, 41]]) +
    rect(64.5, 44, 5, 7, 0.5, W),
    2.5,
  );
  // writing lines below house on right page
  s += line(55, 61, 79, 61) + line(55, 71, 72, 71) + line(55, 81, 66, 81);
  // bold pencil lying diagonally across lower-right
  const m = axis(74, 70, -42), M = (segs, a = W) => path(mapS(m, segs), a);
  s += M(['M', [-14, -4.2], 'L', [18, -4.2], 'L', [18, 4.2], 'L', [-14, 4.2], 'Z']);
  s += M(['M', [-14, -4.2], 'L', [-24, 0], 'L', [-14, 4.2], 'Z']);
  s += M(['M', [-20, -1.7], 'L', [-24, 0], 'L', [-20, 1.7], 'Z'], K);
  s += M(['M', [18, -4.2], 'L', [24, -4.2], 'Q', [26, 0], [24, 4.2], 'L', [18, 4.2], 'Z']);
  return s;
})();

// ─────────────────────────── entries ───────────────────────────

const N = (id, lemma, gender, extra = {}) => ({ id, lemma, pos: 'noun', category: 'tools', gender, svg: S[id], ...extra });

export default [
  // A. Attrezzi (tools)
  N('attrezzo', 'attrezzo', 'm', { plural: 'attrezzi', tags: ['attrezzi', 'cassetta degli attrezzi', 'aggiustare', 'lavoro'] }),
  N('martello', 'martello', 'm', { plural: 'martelli', synonyms: ['martelletto'], tags: ['chiodo', 'battere', 'aggiustare'] }),
  N('chiodo', 'chiodo', 'm', { plural: 'chiodi', tags: ['martello', 'muro'] }),
  N('cacciavite', 'cacciavite', 'm', { invariable: true, tags: ['cacciaviti', 'vite', 'avvitare', 'aggiustare'] }),
  N('vite', 'vite', 'f', { plural: 'viti', tags: ['cacciavite', 'avvitare', 'bullone'] }),
  N('chiave_inglese', 'chiave inglese', 'f', { plural: 'chiavi inglesi', tags: ['attrezzo', 'bullone', 'aggiustare', 'meccanico'] }),
  N('pinza', 'pinza', 'f', { plural: 'pinze', countable: false, synonyms: ['tenaglia'], tags: ['pinze', 'stringere', 'attrezzo'] }),
  N('sega', 'sega', 'f', { plural: 'seghe', tags: ['seghetto', 'tagliare', 'legno', 'falegname'] }),
  N('trapano', 'trapano', 'm', { plural: 'trapani', tags: ['buco', 'muro', 'attrezzo'] }),
  N('metro', 'metro', 'm', { plural: 'metri', synonyms: ['metro a nastro'], tags: ['misurare', 'lungo', 'centimetri'] }),
  N('scala_a_pioli', 'scala a pioli', 'f', { plural: 'scale a pioli', synonyms: ['scala a libretto'], tags: ['scala', 'scaletta', 'salire', 'pittore', 'pompiere'] }),
  N('torcia', 'torcia', 'f', { plural: 'torce', tags: ['pila', 'torcia elettrica', 'luce', 'buio', 'notte'] }),
  N('batteria', 'batteria', 'f', { plural: 'batterie', synonyms: ['pila'], tags: ['pile', 'carica', 'scarico', 'gioco'] }),
  N('lucchetto', 'lucchetto', 'm', { plural: 'lucchetti', tags: ['chiudere', 'chiave', 'bicicletta'] }),
  N('corda', 'corda', 'f', { plural: 'corde', synonyms: ['fune'], tags: ['legare', 'tirare', 'saltare la corda'] }),
  N('carriola', 'carriola', 'f', { plural: 'carriole', tags: ['giardino', 'cantiere', 'terra', 'spingere'] }),
  N('pala', 'pala', 'f', { plural: 'pale', tags: ['badile', 'scavare', 'terra', 'giardino', 'neve'] }),
  N('rastrello', 'rastrello', 'm', { plural: 'rastrelli', tags: ['giardino', 'foglie', 'prato'] }),
  N('annaffiatoio', 'annaffiatoio', 'm', { plural: 'annaffiatoi', synonyms: ['innaffiatoio'], tags: ['annaffiare', 'acqua', 'fiori', 'piante', 'giardino'] }),
  N('nastro_adesivo', 'nastro adesivo', 'm', { plural: 'nastri adesivi', synonyms: ['scotch'], tags: ['attaccare', 'incollare', 'carta'] }),
  N('calamita', 'calamita', 'f', { plural: 'calamite', tags: ['magnete', 'attaccare', 'frigorifero', 'gioco'] }),
  N('casco_cantiere', 'casco da cantiere', 'm', { plural: 'caschi da cantiere', synonyms: ['elmetto'], tags: ['casco', 'testa', 'cantiere', 'muratore', 'proteggere'] }),
  N('bilancia', 'bilancia', 'f', { plural: 'bilance', tags: ['pesare', 'peso', 'chili', 'ospedale', 'negozio'] }),

  // B. Posti di lavoro (work places)
  N('lavoro', 'lavoro', 'm', { plural: 'lavori', tags: ['lavorare', 'ufficio', 'mamma', 'papà'] }),
  N('ufficio', 'ufficio', 'm', { plural: 'uffici', tags: ['lavoro', 'scrivania', 'computer'] }),
  N('negozio', 'negozio', 'm', { plural: 'negozi', tags: ['comprare', 'pagare', 'spesa', 'vetrina'] }),
  N('supermercato', 'supermercato', 'm', { plural: 'supermercati', tags: ['spesa', 'fare la spesa', 'comprare', 'carrello'] }),
  N('farmacia', 'farmacia', 'f', { plural: 'farmacie', tags: ['medicina', 'farmacista', 'sciroppo'] }),
  N('cantiere', 'cantiere', 'm', { plural: 'cantieri', tags: ['costruire', 'muratore', 'gru', 'ruspa', 'lavori'] }),
  N('fabbrica', 'fabbrica', 'f', { plural: 'fabbriche', tags: ['lavoro', 'operaio', 'industria'] }),
  N('ristorante', 'ristorante', 'm', { plural: 'ristoranti', tags: ['pizzeria', 'trattoria', 'mangiare fuori', 'cameriere', 'cuoco'] }),
  N('bar', 'bar', 'm', { plural: 'bar', invariable: true, tags: ['caffè', 'cornetto', 'colazione', 'barista'] }),
  N('mercato', 'mercato', 'm', { plural: 'mercati', tags: ['bancarella', 'frutta', 'verdura', 'comprare'] }),
  N('panetteria', 'panetteria', 'f', { plural: 'panetterie', tags: ['panificio', 'fornaio', 'forno', 'pane'] }),
  N('biblioteca', 'biblioteca', 'f', { plural: 'biblioteche', tags: ['libri', 'leggere', 'prestito'] }),
  N('asilo', 'asilo', 'm', { plural: 'asili', synonyms: ['asilo nido'], tags: ['scuola materna', 'scuola dell infanzia', 'nido', 'maestra', 'bambini'] }),

  // C. Oggetti di lavoro e del negozio (work and shop objects)
  N('penna', 'penna', 'f', { plural: 'penne', synonyms: ['biro'], tags: ['scrivere', 'scuola', 'ufficio'] }),
  N('foglio', 'foglio', 'm', { plural: 'fogli', tags: ['carta', 'scrivere', 'disegnare'] }),
  N('soldi', 'soldi', 'm', { plural: 'soldi', invariable: true, countable: false, synonyms: ['denaro'], tags: ['euro', 'monete', 'banconota', 'pagare', 'comprare'] }),
  N('moneta', 'moneta', 'f', { plural: 'monete', synonyms: ['monetina'], tags: ['euro', 'centesimo', 'salvadanaio', 'soldi'] }),
  N('lettera', 'lettera', 'f', { plural: 'lettere', tags: ['busta', 'posta', 'postino', 'francobollo', 'scrivere'] }),
  N('timbro', 'timbro', 'm', { plural: 'timbri', synonyms: ['timbrino'], tags: ['timbrare', 'ufficio', 'posta', 'gioco'] }),
  N('cassa', 'cassa', 'f', { plural: 'casse', tags: ['registratore di cassa', 'cassiere', 'pagare', 'negozio', 'scontrino'] }),
  N('carrello', 'carrello', 'm', { plural: 'carrelli', tags: ['spesa', 'supermercato', 'spingere'] }),
  N('compito', 'compito', 'm', { plural: 'compiti', tags: ['compiti', 'compiti per casa', 'scuola', 'studiare', 'scrivere'] }),
];
