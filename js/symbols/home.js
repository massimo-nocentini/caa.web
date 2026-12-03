// Category "home": rooms and parts of the house, furniture and fixtures,
// bathroom, kitchen & household machines, kitchen utensils and cleaning.
// Original B&W line art on viewBox 0 0 100 100 built with ./kit.js.
import {
  GROUND, r1, path, circle, ellipse, line, polyline, rect,
  head, hand, arrow, drop, star,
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

/** Rotate markup around (cx, cy). */
const rot = (svg, a, cx, cy) => `<g transform="rotate(${r1(a)} ${r1(cx)} ${r1(cy)})">${svg}</g>`;

/** Thin roof-shaped room outline (pentagon: walls + pitched roof + floor at y=92, no chimney/door/windows). */
function roomOutline() {
  return path(
    ['M', [50, 9], 'L', [92, 34], 'L', [92, GROUND], 'L', [8, GROUND], 'L', [8, 34], 'Z'],
    'fill="#fff" stroke-width="2.5"',
  );
}

/** Six-arm snowflake centred at (cx, cy) with arm radius r (matches objects.js borsa del ghiaccio). */
function snowflake(cx, cy, r = 10) {
  let s = '';
  for (let i = 0; i < 6; i++) {
    const a = (-90 + 60 * i) * DEG;
    const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    s += line(cx, cy, cx + ux * r, cy + uy * r);
    const bx = cx + ux * r * 0.62, by = cy + uy * r * 0.62, bl = r * 0.3;
    s += polyline([
      [bx + (ux * 0.6 + nx * 0.8) * bl, by + (uy * 0.6 + ny * 0.8) * bl],
      [bx, by],
      [bx + (ux * 0.6 - nx * 0.8) * bl, by + (uy * 0.6 - ny * 0.8) * bl],
    ]);
  }
  return `<g stroke-width="2.4">${s}</g>`;
}

/** Vertical wavy line rising from (x, y) by height h (shared heat/steam motif). */
const wavyV = (x, y, h = 16, amp = 3.5) =>
  path(['M', [x, y], 'Q', [x - amp, y - h * 0.25], [x, y - h * 0.5], 'Q', [x + amp, y - h * 0.75], [x, y - h]]);

/** Horizontal wavy line flowing right from (x, y) by length len (shared air motif). */
const wavyH = (x, y, len = 22, amp = 3.2) =>
  path(['M', [x, y], 'Q', [x + len * 0.25, y - amp], [x + len * 0.5, y], 'Q', [x + len * 0.75, y + amp], [x + len, y]]);

// ─────────────────────────── symbols ───────────────────────────

const S = {};

// --- A. Rooms and parts of the house ---------------------------------------

// 1. cucina: room outline with cooker (oven window + 2 burner rings + pot) & wall cabinet above
S.cucina = (() => {
  let s = roomOutline();
  // short wall cabinet cleanly below the pitched roof
  s += rect(34, 28, 32, 12, 1.5, W) + line(50, 28, 50, 40) + circle(45.5, 34, 1.5, DOT) + circle(54.5, 34, 1.5, DOT);
  // 2 burner rings sitting cleanly on top of the cooker
  s += rect(30, 52, 18, 3.5, 1.5, K) + rect(54, 52, 16, 3.5, 1.5, K);
  // cooking pot with 2 handles resting on the left burner
  s += line(28, 47, 32, 47) + line(46, 47, 50, 47);
  s += rect(31, 44, 16, 9, 2, W);
  // freestanding cooker on the floor
  s += rect(25, 55, 50, 37, 2, W);
  // control strip with 3 small knob dots
  s += line(25, 63, 75, 63) + circle(36, 59, 1.8, DOT) + circle(50, 59, 1.8, DOT) + circle(64, 59, 1.8, DOT);
  // oven handle bar + oven door window
  s += line(37, 68, 63, 68) + rect(33, 73, 34, 14, 2, W);
  return s;
})();

// 2. salotto: room outline with 3-seat front sofa, small TV on low stand & rug line
S.salotto = (() => {
  let s = roomOutline();
  // flat rug on the floor in front
  s += poly([[18, 86], [82, 86], [86, GROUND], [14, GROUND]]);
  // 3-seat sofa on the left
  s += rect(15, 53, 41, 18, 4, W); // backrest
  s += line(28.5, 53, 28.5, 70) + line(42.5, 53, 42.5, 70); // 3 back cushions
  s += rect(13, 63, 5.5, 19, 2.5, W) + rect(52.5, 63, 5.5, 19, 2.5, W); // armrests
  s += rect(18, 70, 35, 12, 1.5, W); // seat + base
  s += line(17, 82, 17, 86) + line(54, 82, 54, 86);
  // small TV on low stand on the right
  s += rect(62, 74, 24, 12, 1.5, W) + line(74, 74, 74, 86);
  s += line(74, 50, 68, 42) + line(74, 50, 80, 42);
  s += rect(62, 50, 24, 19, 2.5, W) + rect(66, 54, 16, 11, 1.5, W);
  s += line(74, 69, 74, 74);
  return s;
})();

// 3. cameretta: room outline with home bed (wooden headboard, NO rails), teddy on pillow & wall star
S.cameretta = (() => {
  let s = roomOutline();
  // star on the wall under the roof
  s += star(66, 37, 8);
  // wooden legs standing on floor
  s += rect(19, 82, 5, 10, 1, W) + rect(76, 82, 5, 10, 1, W);
  // home wooden headboard (rounded arch on left) & low footboard (right) — no rails
  s += path(['M', [17, 82], 'L', [17, 53], 'Q', [17, 46], [23, 46], 'Q', [28, 46], [28, 53], 'L', [28, 82], 'Z'], W);
  s += rect(74, 65, 8, 17, 2.5, W);
  // pillow on left
  s += rect(28, 63, 21, 10, 5, W);
  // cute small teddy sitting cleanly on the pillow (separated from headboard)
  s += circle(34.5, 45.5, 3.2, W) + circle(45.5, 45.5, 3.2, W); // ears
  s += ellipse(40, 60, 6.5, 4.8, W); // body
  s += circle(40, 51, 6.6, W); // head
  s += circle(37.6, 50, 1.3, DOT) + circle(42.4, 50, 1.3, DOT) + circle(40, 53.2, 1.5, DOT);
  // continuous wooden bed frame & mattress
  s += rect(24, 73, 53, 10, 2, W);
  // cozy draped blanket over right half
  s += path(['M', [47, 73], 'L', [47, 64], 'Q', [61, 61], [76, 65], 'L', [76, 80], 'L', [47, 80], 'Z'], W);
  return s;
})();

// 4. scala: 5 bold indoor steps rising to the right with a diagonal handrail & balusters (no person)
S.scala = (() => {
  const x0 = 11, x1 = 88, y0 = GROUND, top = 36, n = 5;
  const sw = (x1 - x0) / n, sh = (y0 - top) / n;
  // diagonal handrail ending cleanly at the top post above the top step (y>=20, x<=82)
  const railY = x => y0 - ((x - x0) / (x1 - x0)) * (y0 - top) - 18;
  let s = '';
  for (const bx of [19, 50, 80]) {
    const stepIdx = Math.min(n - 1, Math.floor((bx - x0) / sw));
    const stepY = y0 - (stepIdx + 1) * sh;
    s += line(bx, railY(bx), bx, stepY);
  }
  s += line(16, railY(16), 80, railY(80));
  // bold 5-step staircase polygon
  const pts = [[x0, y0]];
  for (let i = 0; i < n; i++) {
    pts.push([x0 + i * sw, y0 - (i + 1) * sh], [x0 + (i + 1) * sw, y0 - (i + 1) * sh]);
  }
  pts.push([x1, y0]);
  s += poly(pts, W);
  s += line(7, GROUND, 93, GROUND);
  return s;
})();

// 5. balcone: façade wall from top to ground, French window, elevated jutting balcony slab, brackets, railing & flower pot
S.balcone = (() => {
  // building façade wall running from top to ground (clean blank wall under the raised slab)
  let s = rect(19, 12, 62, GROUND - 12, 0, W);
  // French window/door going down to the balcony slab (slightly left of flower pot for clean separation)
  s += rect(30, 18, 34, 47, 1.5, W);
  s += line(47, 18, 47, 65) + line(30, 33, 64, 33);
  // 2 triangular brackets under the raised slab (nothing on the ground line under the slab)
  s += poly([[15, 72], [27, 72], [27, 83]], W) + poly([[85, 72], [73, 72], [73, 83]], W);
  // open airy railing bars + top handrail
  for (const x of [14, 24, 34, 44, 54, 86]) s += line(x, 47, x, 65);
  s += rect(10, 43, 80, 4.5, 1.5, W);
  // flower pot on the right side of the slab + simple bold flower blooming clearly above railing
  s += line(75, 36, 75, 51);
  for (const [dx, dy] of [[0, -4.5], [4.5, -1], [2.8, 4], [-2.8, 4], [-4.5, -1]]) s += circle(75 + dx, 31 + dy, 2.8, W);
  s += circle(75, 31, 2.2, K);
  s += poly([[68, 53], [82, 53], [80, 65], [70, 65]], W);
  s += rect(66, 50, 18, 4, 1.5, W);
  // elevated balcony slab jutting out past the façade wall at mid-height
  s += rect(10, 65, 80, 7, 2, W);
  return s;
})();

// 6. muro (and alias parete): running-bond brick wall, 4 crisp rows on ground
S.muro = (() => {
  const x0 = 10, x1 = 90, top = 30, bot = GROUND, rows = 4;
  const rh = (bot - top) / rows;
  let s = rect(x0, top, x1 - x0, bot - top, 1.5, W);
  for (let r = 1; r < rows; r++) s += line(x0, top + r * rh, x1, top + r * rh);
  for (let r = 0; r < rows; r++) {
    const yA = top + r * rh, yB = yA + rh;
    const joints = r % 2 === 0 ? [36.5, 63.5] : [23, 50, 77];
    for (const jx of joints) s += line(jx, yA, jx, yB);
  }
  s += line(6, GROUND, 94, GROUND);
  return s;
})();

// 7. pavimento: perspective tiled floor with a small ball lying on it ("per terra")
S.pavimento = (() => {
  const topY = 48, botY = GROUND;
  const tl = 23, tr = 77, bl = 7, br = 93;
  let s = poly([[tl, topY], [tr, topY], [br, botY], [bl, botY]], W);
  // converging vertical tile lines (3 interior dividers → 4 columns)
  for (const t of [0.25, 0.5, 0.75]) {
    s += line(tl + (tr - tl) * t, topY, bl + (br - bl) * t, botY);
  }
  // perspective horizontal tile rows (wider near the viewer)
  for (const f of [0.26, 0.58]) {
    const y = topY + (botY - topY) * f;
    const lx = tl + (bl - tl) * f, rx = tr + (br - tr) * f;
    s += line(lx, y, rx, y);
  }
  // bold beach-ball resting firmly on the middle tiles, top breaking the horizon cleanly
  const bx = 58, by = 50, br0 = 14;
  s += ellipse(bx, by + br0 + 1, 9, 2.3, K); // crisp contact shadow on tile
  s += circle(bx, by, br0, W);
  s += path(['M', [bx, by - br0], 'Q', [bx - 4.5, by], [bx, by + br0], 'Q', [bx + 4.5, by], [bx, by - br0], 'Z'], K);
  s += path(['M', [bx, by - br0], 'Q', [bx - 12, by - 2], [bx - 9, by + 10]]) +
    path(['M', [bx, by - br0], 'Q', [bx + 12, by - 2], [bx + 9, by + 10]]);
  return s;
})();

// --- B. Furniture and fixtures ---------------------------------------------

// 8. divano: chunky 3-seat sofa from the front
S.divano = (() => {
  // short wooden feet
  let s = rect(14, 82, 8, 10, 1.5, W) + rect(78, 82, 8, 10, 1.5, W);
  // 3 plush back cushions
  s += rect(18, 28, 22, 32, 7, W) + rect(39, 28, 22, 32, 7, W) + rect(60, 28, 22, 32, 7, W);
  // 3 seat cushions
  s += rect(19, 55, 21, 16, 4, W) + rect(39.5, 55, 21, 16, 4, W) + rect(60, 55, 21, 16, 4, W);
  // chunky front base rail
  s += rect(11, 70, 78, 13, 3, W);
  // thick rounded armrests on left & right
  s += rect(8, 45, 13, 38, 6, W) + rect(79, 45, 13, 38, 6, W);
  return s;
})();

// 9. poltrona: ONE wide armchair (single seat, high back, round armrests)
S.poltrona = (() => {
  // short feet
  let s = rect(24, 82, 8, 10, 1.5, W) + rect(68, 82, 8, 10, 1.5, W);
  // tall single rounded backrest (no dot "eyes")
  s += path(['M', [24, 62], 'L', [24, 27], 'Q', [24, 15], [38, 15], 'L', [62, 15], 'Q', [76, 15], [76, 27], 'L', [76, 62], 'Z'], W);
  // soft inner padded backrest contour
  s += path(['M', [34, 26], 'Q', [50, 22], [66, 26]]);
  // single plush seat cushion + base
  s += rect(26, 56, 48, 15, 5, W);
  s += rect(20, 70, 60, 13, 3, W);
  // thick round rolled armrests
  s += path(['M', [14, 52], 'Q', [14, 43], [22, 43], 'Q', [30, 43], [30, 52], 'L', [30, 83], 'L', [16, 83], 'L', [16, 58], 'Q', [14, 56], [14, 52], 'Z'], W);
  s += path(['M', [86, 52], 'Q', [86, 43], [78, 43], 'Q', [70, 43], [70, 52], 'L', [70, 83], 'L', [84, 83], 'L', [84, 58], 'Q', [86, 56], [86, 52], 'Z'], W);
  return s;
})();

// 10. comodino: bedside cabinet (drawer + knob, lamp + alarm clock on top, unmistakable bed edge on left)
S.comodino = (() => {
  // unmistakable bed edge running off the left margin, resting on one short leg on GROUND
  let s = rect(24, 80, 6, 12, 1, W); // short bed leg on ground line
  // plump pillow resting on the mattress
  s += path(['M', [7, 58], 'Q', [7, 45], [19, 45], 'Q', [29, 45], [30, 53], 'Q', [30, 58], [26, 58], 'Z'], W);
  // mattress block running off the left margin (top aligned with cabinet top at y=58, crisp vertical spacing)
  s += path(['M', [6, 58], 'L', [31, 58], 'Q', [35, 58], [35, 62], 'L', [35, 80], 'L', [6, 80]], W);
  // blanket edge draped over the front of the mattress with a clean cuff fold line (generous 7px+ gaps)
  s += path(['M', [6, 58], 'L', [27, 58], 'Q', [35, 58], [35, 66], 'L', [35, 73], 'L', [6, 73]], W);
  s += line(6, 65.5, 34, 65.5);
  // small alarm clock on top-left of comodino
  s += circle(54, 46, 7.2, W) + circle(48, 38.8, 2.8, W) + circle(60, 38.8, 2.8, W);
  s += line(54, 46, 54, 42) + line(54, 46, 57, 47.5);
  // classic bedside lamp on top-right of comodino
  s += line(78, 41, 78, 54) + line(72, 54, 84, 54);
  s += poly([[71, 26], [85, 26], [89, 41], [67, 41]]);
  // bedside cabinet body & legs
  s += rect(46, 85, 6, 7, 1, W) + rect(79, 85, 6, 7, 1, W);
  s += rect(43, 58, 45, 28, 2, W);
  s += rect(40, 54, 51, 5, 1.5, W); // top lip
  // one prominent drawer + knob
  s += rect(48, 63, 35, 12, 1.5, W) + circle(65.5, 69, 2.4, DOT);
  // lower shelf line
  s += line(48, 81, 83, 81);
  return s;
})();

// 11. scrivania: desk with right drawer block, open exercise book & pencil holder on top
S.scrivania = (() => {
  // open exercise book on top-left
  let s = path(['M', [14, 46], 'L', [21, 32], 'L', [38, 34], 'L', [55, 32], 'L', [60, 46], 'Z'], W);
  s += line(38, 34, 38, 46) + line(23, 39, 34, 40) + line(42, 40, 53, 39);
  // pencil holder cup on top-right with 2 clear pencils
  s += path(['M', [69, 31], 'L', [66, 21], 'L', [69, 17], 'L', [72, 21], 'L', [73, 31]], W);
  s += path(['M', [76, 31], 'L', [79, 20], 'L', [83, 17], 'L', [83, 22], 'L', [80, 31]], W);
  s += rect(67, 30, 15, 16, 2, W);
  // desk legs & right drawer pedestal
  s += rect(12, 53, 8, 39, 1.5, W); // left leg
  s += rect(56, 53, 32, 39, 1.5, W); // right drawer block
  s += line(56, 66, 88, 66) + line(56, 79, 88, 79); // 3 drawers
  s += circle(72, 59.5, 2, DOT) + circle(72, 72.5, 2, DOT) + circle(72, 85.5, 2, DOT);
  // desktop slab
  s += rect(8, 46, 84, 7.5, 1.5, W);
  return s;
})();

// 12. cassetto: straight-on 2-drawer chest with top drawer pulled straight forward & T-shirt hanging over edge
S.cassetto = (() => {
  // chest feet on ground & straight-on carcass
  let s = rect(21, 87, 8, 5, 1, W) + rect(71, 87, 8, 5, 1, W);
  s += rect(16, 13, 68, 75, 3, W);
  // lower closed drawer
  s += rect(23, 66, 54, 16, 1.5, W) + circle(50, 74, 2.6, DOT);
  // pulled-out top drawer: open interior trapezoid linking chest slot to larger front face (no black fill)
  s += poly([[23, 21], [77, 21], [88, 38], [12, 38]], W);
  // crisp interior back-wall corners stopping cleanly at the inner floor crease (y=30)
  s += line(23, 21, 23, 30, 'stroke-width="2.2"') + line(77, 21, 77, 30, 'stroke-width="2.2"');
  s += line(23, 30, 77, 30, 'stroke-width="2.2"');
  // pulled-out drawer front face (larger & lower than the chest slot) + big central knob
  s += rect(12, 38, 76, 21, 2, W);
  s += circle(50, 48.5, 4.2, K);
  // recognisable T-shirt (neck notch + two short sleeves) hanging softly over the left front rim
  const tshirt = path([
    'M', [24, 25], 'Q', [29, 30], [34, 25],
    'L', [43, 29], 'L', [41, 37.5], 'L', [36.5, 36],
    'L', [36.5, 50], 'Q', [29, 52], [21.5, 50], 'L', [21.5, 36],
    'L', [17, 37.5], 'L', [15, 29], 'Z',
  ], W);
  s += rot(tshirt, -6, 29, 38);
  return s;
})();

// 13. tappeto: rectangular rug in perspective with fringe at both short ends & border pattern
S.tappeto = (() => {
  // fringe strokes on left and right slanted short ends
  let s = '';
  for (let i = 0; i < 5; i++) {
    const t = (i + 0.5) / 5;
    const ly = 30 + t * 44, lx = 24 - t * 10;
    const rx = 76 + t * 10;
    s += line(lx - 7, ly, lx, ly) + line(rx, ly, rx + 7, ly);
  }
  // main rug trapezoid
  s += poly([[24, 30], [76, 30], [86, 74], [14, 74]], W);
  // inner frame border
  s += poly([[30, 38], [70, 38], [77, 66], [23, 66]], W);
  // crisp central diamond motif
  s += poly([[50, 43], [63, 52], [50, 61], [37, 52]], W);
  return s;
})();

// 14. culla: baby cradle on curved rockers with arched hood, tiny sleeping baby head & blanket
S.culla = (() => {
  // curved rockers resting on ground
  let s = path(['M', [14, 83], 'Q', [50, 96], [86, 83]]);
  s += line(28, 77, 28, 87) + line(72, 77, 72, 87);
  // roomy arched folding hood on the left (clean white interior behind baby head)
  s += path(['M', [16, 56], 'C', [14, 22], [39, 16], [53, 28], 'L', [48, 56], 'Z'], W);
  // sleeping baby head (calm closed eyes, neonato curl)
  s += head({ x: 37, y: 45, r: 11.5, expr: 'calm', hair: 'none' });
  s += path(['M', [35, 34.5], 'Q', [34, 30], [38.5, 30], 'Q', [41, 31.5], [38.5, 33.5]]);
  // cradle basket body
  s += path(['M', [16, 55], 'L', [84, 55], 'L', [78, 77], 'Q', [76, 81], [70, 81], 'L', [30, 81], 'Q', [24, 81], [22, 77], 'Z'], W);
  // cozy tucked blanket over the right side of the cradle rim
  s += path(['M', [48, 55], 'Q', [56, 49], [67, 51], 'Q', [78, 53], [82, 55], 'L', [80, 67], 'Q', [64, 70], [48, 67], 'Z'], W);
  s += line(54, 55, 54, 67);
  return s;
})();

// 15. tapparella: window frame with half-down roller shutter slats, pull strap & double up/down arrow
S.tapparella = (() => {
  // window frame
  let s = rect(12, 16, 52, 68, 2, W);
  // bottom open glass pane (center vertical bar + diagonal glass shine)
  s += line(38, 52, 38, 84) + line(20, 73, 30, 62) + line(46, 73, 56, 62);
  // top half: roller shutter half down with bold horizontal slats
  s += rect(12, 16, 52, 36, 1.5, W);
  for (const y of [25, 34, 43]) s += line(12, y, 64, y);
  // window sill
  s += rect(8, 84, 60, 6, 2, W);
  // pull strap cleanly separated from sill + strap box
  s += line(75, 20, 75, 74) + rect(71.5, 70, 7, 11, 1.5, W);
  // bold double up/down arrow on the right
  s += arrow(88, 26, 88, 74, { head: 'both', size: 7 });
  return s;
})();

// 16. interruttore: square wall plate, rocker switch, pointing finger pressing it & small light rays
S.interruttore = (() => {
  // small light rays above the switch (kept clear of top corners)
  let s = line(34, 12, 34, 18) + line(21, 16, 25, 21) + line(47, 16, 43, 21);
  // square wall plate
  s += rect(10, 26, 48, 56, 5, W);
  // rocker switch button in center with pressed-in top tilt shadow
  s += rect(25, 39, 18, 30, 2, W);
  s += rect(25, 39, 18, 11, 1.5, K);
  s += line(25, 54, 43, 54);
  // pointing hand from the right pressing squarely onto the rocker (stays cleanly inside x<=92)
  s += hand({ x: 67, y: 63, size: 40, kind: 'point', flip: true, rot: -4 });
  return s;
})();

// 17. presa: round wall socket (Italian 3-hole) + plug with cable approaching from right (NO hand)
S.presa = (() => {
  // wall plate + recessed round socket well
  let s = rect(8, 26, 44, 48, 6, W);
  s += circle(30, 50, 16, W);
  // 3 horizontal Italian socket holes
  s += circle(21.5, 50, 2.7, DOT) + circle(30, 50, 2.7, DOT) + circle(38.5, 50, 2.7, DOT);
  // approaching plug from the right (crisp gap from socket plate): prongs + plug body + cable
  s += line(58, 44, 68, 44) + line(58, 56, 68, 56);
  s += path(['M', [68, 37], 'L', [78, 37], 'Q', [86, 37], [86, 50], 'Q', [86, 63], [78, 63], 'L', [68, 63], 'Z'], W);
  // cable curving cleanly down and around
  s += path(['M', [86, 50], 'C', [94, 50], [94, 78], [76, 82], 'C', [64, 84], [62, 88], [62, 92]]);
  return s;
})();

// --- C. Bathroom -----------------------------------------------------------

// 18. lavandino: wall-hung washbasin from front, curved tap with drop, plug chain (NO mirror/toilet)
S.lavandino = (() => {
  // wall-hung J-trap drain pipe underneath
  let s = path(['M', [44, 72], 'L', [44, 86], 'Q', [44, 92], [51, 92], 'Q', [58, 92], [58, 86], 'L', [58, 82], 'L', [74, 82]]);
  // curved tap + handle knob behind basin
  s += line(36, 34, 36, 41) + line(31, 34, 41, 34);
  s += path(['M', [50, 41], 'L', [50, 21], 'Q', [50, 14], [58, 14], 'Q', [64, 14], [64, 22]]);
  // falling water drop
  s += drop(64, 33, 10.5, { filled: true });
  // wide basin bowl + generous 3/4 open rim ellipse showing hollow interior
  s += path(['M', [13, 47], 'L', [87, 47], 'Q', [84, 75], [50, 75], 'Q', [16, 75], [13, 47], 'Z'], W);
  s += ellipse(50, 47, 38, 8.5, W);
  // plug chain curving neatly INSIDE the basin rim to the drain plug
  s += path(['M', [24, 44], 'Q', [34, 51], [47, 50]], 'stroke-width="2.2"');
  s += ellipse(50, 50, 4.5, 2.2, K);
  return s;
})();

// 19. rubinetto: big close-up tap (handle on top, curved spout) + 2 drops falling (NO basin/hands)
S.rubinetto = (() => {
  // wall plate on left
  let s = rect(10, 27, 10, 36, 2, W);
  // T-handle valve on top
  s += rect(35, 22, 10, 14, 1, W);
  s += rect(22, 14, 36, 9, 4.5, W);
  // chunky tap body & curved spout
  s += path(['M', [20, 35], 'L', [58, 35], 'Q', [76, 35], [76, 53], 'L', [76, 61],
    'L', [60, 61], 'L', [60, 54], 'Q', [60, 50], [54, 50], 'L', [20, 50], 'Z'], W);
  // spout nozzle collar
  s += rect(58, 59, 20, 5.5, 2, W);
  // 2 bold water drops falling
  s += drop(68, 74, 12.5, { filled: true }) + drop(68, 88, 10, { filled: true });
  return s;
})();

// 20. doccia: showerhead on L-pipe spraying fan lines & drops into tray, half-drawn curtain (NO person)
S.doccia = (() => {
  // shower curtain rod + half-drawn curtain on left
  let s = line(12, 22, 46, 22);
  s += path(['M', [14, 24], 'L', [35, 24], 'Q', [32, 46], [26, 62], 'Q', [32, 72], [32, 82], 'L', [14, 82], 'Z'], W);
  s += path(['M', [23, 24], 'Q', [21, 48], [20, 82]]);
  for (const rx of [18, 25, 32]) s += circle(rx, 22.5, 2.3, W);
  // L-shaped shower pipe on right wall
  s += polyline([[84, 80], [84, 20], [64, 20], [59, 26]]);
  // shower head cone
  s += rot(path(['M', [51, 25], 'Q', [59, 19], [67, 25], 'L', [70, 32], 'L', [48, 32], 'Z'], W), 28, 59, 26);
  // spray fan lines & drops
  s += line(50, 38, 43, 56, 'stroke-dasharray="3.5 4.5"') +
    line(57, 40, 55, 62, 'stroke-dasharray="3.5 4.5"') +
    line(64, 38, 67, 56, 'stroke-dasharray="3.5 4.5"');
  s += drop(45, 69, 9, { filled: true }) + drop(58, 72, 9, { filled: true }) + drop(70, 67, 9, { filled: true });
  // perspective shower tray on ground
  s += poly([[16, 80], [84, 80], [90, 90], [10, 90]], W);
  s += line(10, 90, 90, 90);
  s += ellipse(56, 85, 5, 2, K);
  return s;
})();

// 21. vasca_da_bagno: empty claw-foot bathtub in side view with foam bubbles & tap (NO child/duck)
S.vasca_da_bagno = (() => {
  // bath tap with small handle cross on right end
  let s = path(['M', [80, 50], 'L', [80, 34], 'Q', [80, 27], [72, 27], 'Q', [68, 27], [68, 33]]);
  s += line(75, 40, 85, 40);
  // 4 foam bubbles above the rim
  s += circle(32, 46, 7.5, W) + circle(45, 43, 9, W) + circle(57, 47, 6.5, W) + circle(24, 34, 4.5, W);
  // clean solid ball-and-claw feet resting on GROUND
  s += path(['M', [24, 80], 'Q', [24, 88], [19, 91], 'L', [26, 91], 'Q', [30, 88], [31, 82], 'Z'], W);
  s += path(['M', [76, 80], 'Q', [76, 88], [81, 91], 'L', [74, 91], 'Q', [70, 88], [69, 82], 'Z'], W);
  // tub body (higher reclined left back)
  s += path(['M', [14, 46], 'Q', [22, 46], [28, 51], 'L', [86, 51], 'L', [82, 74], 'Q', [80, 83], [68, 83],
    'L', [32, 83], 'Q', [19, 83], [16, 71], 'L', [14, 46], 'Z'], W);
  // rolled top rim
  s += path(['M', [11, 46], 'Q', [21, 46], [28, 51], 'L', [89, 51]]);
  return s;
})();

// 22. water: toilet ALONE in 3/4 side view (tank + flush button, lid up, seat, bowl)
S.water = (() => {
  // flush button seated cleanly on tank lid
  let s = rect(23, 11.5, 11, 5, 2, K);
  // water tank + lid
  s += rect(17, 19, 23, 39, 3, W) + rect(14, 16, 29, 5.5, 2, W);
  // raised toilet lid leaning open against the tank
  s += rot(rect(41, 24, 6.5, 31, 3, W), -8, 44, 54);
  // bowl & pedestal sitting on ground
  s += path(['M', [36, 58], 'L', [82, 58], 'C', [82, 72], [72, 78], [62, 79],
    'L', [64, GROUND], 'L', [34, GROUND], 'L', [38, 76], 'L', [36, 58], 'Z'], W);
  // seat rim
  s += rect(35, 53, 49, 6.5, 3.2, W);
  return s;
})();

// 23. vasino: child's potty seen from the side (squat plump body, tall curved backrest, thin top rim, front splash-guard spout)
S.vasino = (() => {
  // squat, toy-like moulded potty silhouette: tall curved backrest on left flowing into low rounded pot body on ground
  let s = path([
    'M', [14, 86], 'Q', [12, 68], [14, 52], 'Q', [15, 37], [25, 37], 'Q', [35, 37], [39, 55],
    'L', [76, 55], 'Q', [82, 55], [84, 65], 'Q', [86, 78], [84, 86], 'Q', [82, 91], [74, 91],
    'L', [23, 91], 'Q', [15, 91], [14, 86], 'Z',
  ], W);
  // subtle backrest ergonomic inner curve stopping cleanly at the rim
  s += path(['M', [21, 46], 'Q', [26, 46], [28, 55]]);
  // wide rim as a thin ellipse on top (clearly side view, meeting backrest cleanly)
  s += ellipse(54, 58, 26, 5.2, W);
  // raised rounded toddler front splash-guard / spout lip blending smoothly into the front-right rim
  s += path(['M', [66, 54], 'Q', [73, 46], [81, 53], 'Q', [84, 57], [80, 60], 'Q', [73, 60], [66, 57]], W);
  // clean moulded base foot line
  s += line(18, 84, 80, 84);
  return s;
})();

// 24. carta_igienica: toilet roll on wall holder with hanging perforated sheet
S.carta_igienica = (() => {
  // wall holder bar behind the roll with neat end caps
  let s = line(14, 34, 78, 34) + rect(10, 28, 6, 12, 1.5, K) + circle(78, 34, 2.5, K);
  // hanging sheet going down from front of roll (with perforation dashes)
  s += path(['M', [36, 44], 'L', [74, 44], 'L', [74, 88], 'Q', [64, 85], [55, 89], 'Q', [45, 92], [36, 88], 'Z'], W);
  s += line(40, 68, 70, 68, 'stroke-dasharray="4 5"');
  // cylindrical roll body
  s += path(['M', [28, 17], 'L', [66, 17], 'A', '10 17 0 0 1', [66, 51], 'L', [28, 51], 'Z'], W);
  // left oval end face & dark cardboard core
  s += ellipse(28, 34, 10, 17, W) + ellipse(28, 34, 4.2, 7, K);
  return s;
})();

// 25. spugna: thick 3D squishy sponge block (top + front + side faces, scrub top stripe, 9 irregular pores, water drops)
S.spugna = (() => {
  // top face in perspective (slightly wavy, squishy outline)
  let s = path([
    'M', [13, 38], 'Q', [19, 27], [28, 20], 'Q', [56, 17], [84, 21],
    'Q', [80, 31], [72, 39], 'Q', [42, 41], [13, 38], 'Z',
  ], W);
  // right side face (squishy vertical edges)
  s += path([
    'M', [72, 39], 'Q', [80, 31], [84, 21], 'Q', [87, 35], [84, 49],
    'Q', [78, 59], [71, 68], 'Q', [73, 53], [72, 39], 'Z',
  ], W);
  // front face (thick squishy sponge body)
  s += path([
    'M', [13, 38], 'Q', [42, 41], [72, 39], 'Q', [74, 53], [71, 68],
    'Q', [42, 71], [13, 67], 'Q', [10, 52], [13, 38], 'Z',
  ], W);
  // thin scrub-layer stripe along the top of front and right side
  s += path(['M', [13, 46], 'Q', [42, 49], [72, 47], 'Q', [79, 39], [85, 29]]);
  // 9 crisp irregular sponge holes of varied sizes (cleanly legible even at 56px)
  s += ellipse(41, 28, 4.5, 2.3) + ellipse(62, 28, 3.2, 1.9) + circle(52, 34, 1.9, DOT);
  s += circle(24, 57, 4) + circle(39, 61, 2.2, DOT) + circle(54, 56, 4.3) + circle(64, 62, 2, DOT) + circle(36, 52, 1.8, DOT);
  s += ellipse(78, 51, 2.1, 3.3);
  // 3 water drops squeezed out underneath (no soap bubbles — distinct from sapone)
  s += drop(28, 82, 11, { filled: true }) + drop(48, 86, 13, { filled: true }) + drop(66, 81, 10, { filled: true });
  return s;
})();

// --- D. Kitchen and household machines -------------------------------------

// 26. frigorifero (and alias frigo): tall 2-door fridge, 2 handles, snowflake on upper freezer door
S.frigorifero = (() => {
  let s = rect(25, 87, 9, 5, 1.5, W) + rect(66, 87, 9, 5, 1.5, W);
  s += rect(21, 13, 58, 75, 5, W);
  // freezer / fridge divider line
  s += line(21, 41, 79, 41);
  // 2 vertical handles on left
  s += line(29, 21, 29, 34) + line(29, 49, 29, 69);
  // 6-arm snowflake on freezer door
  s += snowflake(55, 27, 9.5);
  return s;
})();

// 27. forno: built-in oven front with big window, cake on tray, handle bar, 2 knobs & wavy heat
S.forno = (() => {
  let s = rect(14, 16, 72, 76, 4, W);
  // top control strip + 2 knobs + small timer slot
  s += line(14, 30, 86, 30);
  s += circle(26, 23, 4.2, W) + circle(74, 23, 4.2, W);
  s += line(26, 23, 28.5, 20.5) + line(74, 23, 76.5, 20.5);
  s += rect(41, 20, 18, 6, 2, W);
  // oven door handle bar
  s += rect(24, 35, 52, 4.5, 2, K);
  // big roomy oven window
  s += rect(21, 44, 58, 41, 4, W);
  // 2 bold wavy heat lines above the cake
  s += wavyV(38, 59, 10, 2.5) + wavyV(62, 59, 10, 2.5);
  // baking tray + bold cake with frosting wave & cherry inside window
  s += line(25, 80, 75, 80);
  s += rect(34, 67, 32, 13, 3, W);
  s += path(['M', [34, 72.5], 'Q', [40, 75.5], [45, 71.5], 'Q', [50, 75.5], [55, 71.5], 'Q', [60, 75.5], [66, 72.5]]);
  s += circle(50, 64, 2.8, K);
  return s;
})();

// 28. microonde: wide box on counter, door window with bowl inside, narrow right keypad & dial
S.microonde = (() => {
  // counter ground line & feet
  let s = line(6, GROUND, 94, GROUND);
  s += rect(15, 86, 10, 6, 1.5, W) + rect(75, 86, 10, 6, 1.5, W);
  // wide landscape body
  s += rect(8, 34, 84, 52, 4, W);
  // rectangular door window on left
  s += rect(15, 41, 47, 38, 3, W);
  // bowl + 2 small heat waves inside window
  s += path(['M', [24, 64], 'L', [53, 64], 'Q', [51, 75], [38.5, 75], 'Q', [26, 75], [24, 64], 'Z'], W);
  s += wavyV(33, 59, 11, 2.2) + wavyV(44, 59, 11, 2.2);
  // vertical door handle
  s += line(67, 45, 67, 75);
  // narrow right keypad column: dots + dial
  for (const y of [45, 53]) for (const x of [75.5, 84]) s += circle(x, y, 2.3, DOT);
  s += circle(80, 69, 6, W) + line(80, 69, 83, 65.5);
  return s;
})();

// 29. fornello: perspective cooktop with 2 rings (pan on left, crown of flames on right) + front knobs
S.fornello = (() => {
  // cooktop top surface in perspective & front knob panel
  let s = poly([[18, 52], [82, 52], [92, 74], [8, 74]], W);
  s += rect(8, 74, 84, 16, 2, W);
  // 4 clean control knobs on front edge
  for (const kx of [23, 41, 59, 77]) s += circle(kx, 82, 3.8, W) + line(kx, 82, kx, 79);
  // left burner ring + saucepan sitting on it
  s += ellipse(34, 63, 14, 5.5, W);
  s += line(11, 51, 23, 53); // pan handle
  s += path(['M', [22, 46], 'L', [46, 46], 'L', [45, 61], 'Q', [34, 64], [23, 61], 'Z'], W);
  s += ellipse(34, 46, 12, 3.5, W);
  // right burner ring + crown of 3 bold well-separated flames (safety cue)
  s += ellipse(68, 63, 14, 5.5, W) + ellipse(68, 63, 6.5, 2.4, K);
  const flame = (cx, yBot, h, w) => path([
    'M', [cx, yBot],
    'C', [cx - w, yBot - h * 0.22], [cx - w * 0.78, yBot - h * 0.72], [cx, yBot - h],
    'C', [cx + w * 0.78, yBot - h * 0.72], [cx + w, yBot - h * 0.22], [cx, yBot], 'Z',
  ], W);
  s += flame(56, 58, 18, 5) + flame(80, 58, 18, 5) + flame(68, 56, 26, 7.5);
  return s;
})();

// 30. lavatrice: front-loading washer, porthole with T-shirt & swirling water, control strip & spin arcs
S.lavatrice = (() => {
  let s = rect(16, 16, 68, 76, 4, W);
  // top control strip
  s += line(16, 31, 84, 31);
  s += rect(21, 20, 17, 7, 1.5, W); // detergent drawer
  s += circle(52, 23.5, 4.6, W) + line(52, 23.5, 55, 21); // dial
  s += circle(68, 23.5, 2.2, DOT) + circle(76, 23.5, 2.2, DOT);
  // big round porthole door (generous room for spin arcs in corners)
  s += circle(50, 61, 20, W) + circle(50, 61, 14.5, W);
  // small T-shirt tumbling inside the porthole
  const shirt = path([
    'M', [45.5, 50], 'Q', [50, 53], [54.5, 50], 'L', [60, 53], 'L', [58, 57.5], 'L', [55.5, 56],
    'L', [55.5, 65], 'L', [44.5, 65], 'L', [44.5, 56], 'L', [42, 57.5], 'L', [40, 53], 'Z',
  ], W);
  s += rot(shirt, -14, 50, 57);
  // swirling water wave across lower half of porthole
  s += path(['M', [36, 65], 'Q', [43, 61.5], [50, 65], 'Q', [57, 68.5], [64, 65]]);
  // 2 crisp spin motion arcs in the roomy top-left & bottom-right corners around the porthole
  s += path(['M', [23, 52], 'A', '27 27 0 0 1', [32, 38]]) +
    path(['M', [77, 70], 'A', '27 27 0 0 1', [68, 84]]);
  return s;
})();

// 31. lavastoviglie: open folded-down door with pulled-out rack showing 3 upright plates & glass
S.lavastoviglie = (() => {
  // upright machine body
  let s = rect(16, 14, 68, 56, 3, W);
  // top control strip
  s += line(16, 26, 84, 26);
  s += rect(38, 18, 24, 4, 1.5, K) + circle(25, 20, 2, DOT) + circle(75, 20, 2, DOT);
  // open interior cavity
  s += rect(22, 26, 56, 44, 0, W);
  // folded-down open door resting forward on ground
  s += poly([[16, 70], [84, 70], [92, GROUND], [8, GROUND]], W);
  // pulled-out wire rack resting on the open door
  s += path(['M', [22, 65], 'L', [78, 65], 'L', [82, 82], 'L', [18, 82], 'Z'], W);
  // 3 upright circular plates seen in crisp 3/4 side view (distinct dish rims, not eggs)
  for (const px of [30, 41, 52]) {
    s += ellipse(px, 59, 6.5, 16, W);
  }
  s += path(['M', [51, 49], 'A', '3.5 10 0 0 0', [51, 69]]); // inner well arc on front plate
  // 1 drinking glass on the right side of the rack
  s += poly([[64, 52], [76, 52], [74, 74], [66, 74]], W);
  s += ellipse(70, 52, 6, 2.2, W);
  // front wire bar of the rack holding dishes in place
  s += line(20, 76, 80, 76);
  return s;
})();

// 32. aspirapolvere: canister vacuum on wheels, curving hose, wand, floor nozzle sucking dust dots
S.aspirapolvere = (() => {
  // smooth curving flexible hose arching into wand handle & rigid wand
  let s = path(['M', [38, 62], 'C', [40, 22], [60, 17], [64, 34], 'L', [70, 83]]);
  // floor nozzle head sitting on ground (shifted slightly left for generous dust room)
  s += poly([[58, 83], [77, 83], [80, GROUND], [55, GROUND]], W);
  // canister body on wheels
  s += path(['M', [9, 82], 'L', [9, 68], 'C', [9, 53], [22, 48], [35, 54], 'C', [43, 58], [46, 68], [46, 82], 'Z'], W);
  s += path(['M', [17, 51], 'Q', [24, 44], [31, 51]]); // carry handle
  s += circle(18, 82, 9.5, W) + circle(18, 82, 3, DOT); // big rear wheel
  s += circle(40, 86, 5.5, W); // front wheel
  // 3 crisp dust dots + suction lines toward nozzle
  s += circle(90, 88, 2.3, DOT) + circle(91, 79, 2.1, DOT) + circle(86, 72, 2, DOT);
  s += line(80, 79, 85, 76) + line(81, 86, 86, 85);
  return s;
})();

// 33. ferro_da_stiro: classic side-view iron (flat pointed sole plate, low wedge body, separate open arched handle, 2 short steam wisps)
S.ferro_da_stiro = (() => {
  // cord stub trailing behind
  let s = path(['M', [17, 68], 'Q', [8, 68], [8, 79], 'Q', [8, 88], [16, 88]]);
  // separate open arched handle loop (wide-open curved empty space between handle and body, no rectangular window)
  s += path([
    'M', [21, 58], 'C', [21, 37], [28, 32], [44, 32], 'C', [60, 32], [67, 42], [72, 62],
    'L', [63, 60], 'C', [59, 46], [54, 40], [44, 40], 'C', [33, 40], [29, 45], [29, 58], 'Z',
  ], W);
  // low streamlined wedge body sitting on the sole plate (no wheel-like dial)
  s += path([
    'M', [16, 78], 'L', [19, 58], 'L', [52, 58], 'C', [66, 58], [80, 66], [90, 78], 'Z',
  ], W);
  // flat sole plate with clearly pointed nose to the right
  s += path(['M', [14, 78], 'L', [92, 78], 'Q', [89, 85], [78, 85], 'L', [14, 85], 'Z'], W);
  // 2 short steam wisps rising from the front (tops cleanly below y≈20)
  s += wavyV(74, 46, 20, 3) + wavyV(84, 54, 18, 3);
  return s;
})();

// 34. asciugacapelli: chunky hair dryer in profile (round barrel, vent grille, handle, cord, wavy air)
S.asciugacapelli = (() => {
  // curving cord at bottom of handle
  let s = path(['M', [31, 82], 'C', [30, 92], [16, 93], [12, 85]]);
  // chunky rounded handle
  s += path(['M', [25, 55], 'L', [40, 55], 'L', [36, 82], 'Q', [35, 86], [30, 86], 'Q', [24, 86], [24, 81], 'Z'], W);
  // round chunky barrel tapering to nozzle
  s += path([
    'M', [27, 27], 'C', [13, 27], [10, 37], [10, 44], 'C', [10, 51], [13, 61], [27, 61],
    'L', [59, 53], 'L', [59, 35], 'Z',
  ], W);
  // tapered concentrator nozzle tip
  s += poly([[59, 33], [67, 35], [67, 53], [59, 55]], W);
  // rear circular vent grille (prevents gun reading!)
  s += circle(25, 44, 8.5, W) + line(19, 41, 31, 41) + line(19, 47, 31, 47);
  // 3 wavy horizontal air lines blowing right
  s += wavyH(72, 33, 20, 2.8) + wavyH(73, 44, 20, 2.8) + wavyH(72, 55, 20, 2.8);
  return s;
})();

// 35. frullatore: countertop blender (tapered jug, lid, handle, motor base with 2 buttons, blades & fruit swirl)
S.frullatore = (() => {
  // curved jug handle on right
  let s = path(['M', [67, 30], 'Q', [84, 30], [83, 45], 'Q', [82, 58], [63, 58]], 'stroke-width="8.5"') +
    path(['M', [67, 30], 'Q', [84, 30], [83, 45], 'Q', [82, 58], [63, 58]], 'stroke="#fff" stroke-width="2"');
  // motor base standing on ground
  s += poly([[28, 68], [68, 68], [74, GROUND], [22, GROUND]], W);
  s += circle(41, 80, 3.8, K) + circle(55, 80, 3.8, W);
  // tapered glass jug
  s += poly([[23, 22], [73, 22], [65, 68], [31, 68]], W);
  // lid & center cap knob
  s += rect(41, 10, 14, 6.5, 2, W) + rect(20, 16, 56, 7, 3, W);
  // sleek low twin-blade propeller on center hub (never reads as a bowtie!)
  s += line(38, 61, 58, 59) + circle(48, 60, 3, K);
  // swirling liquid S-wave + asymmetric fruit pieces (zero face pareidolia!)
  s += path(['M', [29, 44], 'Q', [38, 37], [48, 44], 'Q', [58, 51], [67, 44]]);
  s += path(['M', [36, 53], 'Q', [48, 49], [58, 54]]);
  s += circle(57, 32, 3.5, W) + rect(37, 30, 6.5, 6.5, 2, W);
  return s;
})();

// --- E. Kitchen utensils ---------------------------------------------------

// 36. pentola: tall cooking pot WITH domed lid & knob, 2 side handles, empty, no steam (distinct from brodo)
S.pentola = (() => {
  // 2 arched side handles
  let s = path(['M', [21, 47], 'Q', [10, 47], [10, 54], 'Q', [10, 60], [21, 60]]) +
    path(['M', [79, 47], 'Q', [90, 47], [90, 54], 'Q', [90, 60], [79, 60]]);
  // tall pot body
  s += path(['M', [21, 39], 'L', [79, 39], 'L', [79, 82], 'Q', [79, 90], [70, 90],
    'L', [30, 90], 'Q', [21, 90], [21, 82], 'Z'], W);
  // subtle vertical shine on pot side
  s += line(31, 50, 31, 78);
  // lid handle arch + domed lid sitting snugly on top
  s += path(['M', [42, 24], 'Q', [42, 14], [50, 14], 'Q', [58, 14], [58, 24]]);
  s += path(['M', [17, 39], 'Q', [20, 23], [50, 23], 'Q', [80, 23], [83, 39], 'Z'], W);
  return s;
})();

// 37. padella: frying pan from 3/4 above with long handle to the right & fried egg inside
S.padella = (() => {
  // long handle extending right with hanging hole
  let s = path(['M', [64, 51], 'L', [89, 47], 'Q', [94, 47], [94, 52], 'Q', [94, 57], [89, 57], 'L', [64, 60], 'Z'], W);
  s += circle(88, 52, 2.2, DOT);
  // frying pan outer depth wall
  s += path(['M', [10, 53], 'L', [10, 62], 'A', '29 21 0 0 0', [68, 62], 'L', [68, 53], 'Z'], W);
  // single clean pan rim so the fried egg pops cleanly at 56px
  s += ellipse(39, 53, 29, 21, W);
  // fried egg inside (generous organic egg white + bold yolk)
  s += path(['M', [22, 50], 'Q', [21, 39], [34, 39], 'Q', [44, 36], [52, 43], 'Q', [60, 49], [55, 59],
    'Q', [48, 68], [35, 65], 'Q', [20, 66], [19, 56], 'Q', [18, 52], [22, 50], 'Z'], W);
  s += circle(39, 52, 8.5, W) + circle(37, 50, 2, DOT);
  return s;
})();

// 38. ciotola: deep EMPTY bowl at slight top angle (inner ellipse shows inside, foot ring, no food/spoon)
S.ciotola = (() => {
  // small foot ring at bottom
  let s = rect(34, 80, 32, 9, 2, W);
  // deep rounded bowl body
  s += path(['M', [12, 42], 'L', [88, 42], 'C', [87, 70], [72, 83], [50, 83], 'C', [28, 83], [13, 70], [12, 42], 'Z'], W);
  // open rim + inner hollow depth ellipse
  s += ellipse(50, 42, 38, 12, W);
  s += path(['M', [22, 45], 'Q', [50, 36], [78, 45]]);
  return s;
})();

// 39. vassoio: rectangular tray in perspective with bold raised rim & cut-out handles, separated cloche, plate & glass
S.vassoio = (() => {
  // bold arched side handles with clear cut-out space on left & right
  let s = path(['M', [15, 59], 'Q', [6, 59], [6, 69], 'Q', [6, 78], [11, 78]], 'stroke-width="4.5"') +
    path(['M', [85, 59], 'Q', [94, 59], [94, 69], 'Q', [94, 78], [89, 78]], 'stroke-width="4.5"');
  // bold tray surface & raised front rim
  s += poly([[16, 53], [84, 53], [91, 83], [9, 83]], W);
  s += rect(9, 83, 82, 7, 1.5, W);
  // 1. cloche on the LEFT: plate + dome + knob attached cleanly to top centre of dome
  s += ellipse(28, 67, 13, 5, W);
  s += circle(28, 48.5, 3.4, W);
  s += path(['M', [17.5, 65], 'A', '10.5 13 0 0 1', [38.5, 65], 'Q', [28, 68.5], [17.5, 65], 'Z'], W);
  // 2. flat plate ellipse in the MIDDLE-FRONT (crisp open white center, clearly separated)
  s += ellipse(56, 75, 12, 4.6, W);
  // 3. drinking glass on the RIGHT (clearly separated)
  s += poly([[71, 41], [82, 41], [80, 65], [73, 65]], W) + ellipse(76.5, 41, 5.5, 2, W);
  return s;
})();

// 40. tovagliolo: flat folded cloth napkin (wide low triangle with doubled edge & turned-back corner flap) + fork across it
S.tovagliolo = (() => {
  // wide low flat napkin (bottom ply, base at y=83, apex at y=44 — soft cloth curves, never a tent or road sign)
  let s = path([
    'M', [8, 80], 'Q', [26, 60], [45, 45], 'Q', [47, 43.5], [49, 45], 'Q', [67, 60], [84, 80],
    'Q', [85, 83], [82, 83], 'L', [10, 83], 'Q', [7, 83], [8, 80], 'Z',
  ], W);
  // top folded ply offset clearly above the long front edge (doubled cloth edge) with turned-back corner flap on bottom-right
  s += path([
    'M', [13, 74], 'Q', [28, 58], [45, 45], 'Q', [47, 43.5], [49, 45], 'Q', [63, 56], [75, 67],
    'L', [67, 75], 'L', [15, 75], 'Q', [12, 75], [13, 74], 'Z',
  ], W);
  // bold, unobstructed turned-back cloth corner flap at bottom-right
  s += path(['M', [75, 67], 'Q', [68, 67], [60, 70], 'L', [67, 75], 'Z'], W);
  // clear 3-tine fork laid across the napkin (tines cleanly over cloth, handle sticking out past the right edge)
  const m = axis(56, 57, -6), M = (segs, a = W) => path(mapS(m, segs), a);
  // white mask behind fork tines so cloth lines don't cut through them
  s += M(['M', [-27, -8.5], 'L', [-5, -8.5], 'L', [-5, 8.5], 'L', [-27, 8.5], 'Z'], 'fill="#fff" stroke="none"');
  // fork handle extending cleanly past the right cloth edge
  s += M(['M', [-5, -2.5], 'L', [32, -3.5], 'Q', [36, -3.5], [36, 0], 'Q', [36, 3.5], [32, 3.5], 'L', [-5, 2.5], 'Z']);
  // 3 bold, well-spaced tines resting over the left half of the napkin
  s += M(['M', [-25, -7.5], 'L', [-12, -7.5], 'Q', [-5, -7.5], [-5, 0], 'Q', [-5, 7.5], [-12, 7.5], 'L', [-25, 7.5]], '');
  s += M(['M', [-25, 0], 'L', [-5, 0]], '');
  return s;
})();

// --- F. Cleaning -----------------------------------------------------------

// 41. scopa: upright broom (long handle + wide bristle head) beside a small dustpan with 3 dust dots
S.scopa = (() => {
  // broom handle
  let s = rect(26, 12, 6, 48, 3, W);
  // flared broom shoulder & bristle head standing on ground
  s += path(['M', [20, 57], 'L', [38, 57], 'L', [48, GROUND], 'L', [10, GROUND], 'Z'], W);
  s += line(17, 67, 41, 67); // binding band
  s += line(20, 67, 18, GROUND) + line(29, 67, 29, GROUND) + line(38, 67, 40, GROUND);
  // dustpan beside it on the right + 3 clean dust dots entering the scoop
  s += path(['M', [85, 74], 'L', [92, 59]], 'stroke-width="5"'); // dustpan handle
  s += poly([[59, GROUND], [66, 74], [86, 74], [86, GROUND]], W);
  s += circle(54, 89, 2.2, DOT) + circle(61, 82, 2.1, DOT) + circle(73, 85, 2.2, DOT);
  return s;
})();

// 42. secchio: cleaning bucket with wire bail arc over rim, side lugs, water waves & mop strands leaning up-left
S.secchio = (() => {
  // thin wire bail arc arching cleanly OVER the rim (fixed to 2 side lugs)
  let s = path(['M', [25, 49], 'C', [25, 19], [81, 19], [81, 49]], 'stroke-width="2.5"');
  s += rect(48, 24.5, 12, 4.5, 2.2, W); // top bail grip
  // mop handle leaning steeply up-and-LEFT (ending around x=33, y=18 — clear of both top corners)
  s += line(50, 42, 33, 18, 'stroke-width="5.2"');
  // tapered bucket body resting on ground
  s += poly([[26, 49], [80, 49], [72, GROUND], [34, GROUND]], W);
  // top rim ellipse & water wave inside
  s += ellipse(53, 49, 27, 6.5, W);
  s += path(['M', [31, 50], 'Q', [42, 47], [53, 50], 'Q', [64, 53], [74, 50]]);
  // 2 small lugs fixing the wire bail to the sides of the rim
  s += circle(25, 49, 3, W) + circle(81, 49, 3, W);
  // recognisable mop head: handle-aligned collar + 4 naturally drooping yarn strands hanging over the rim
  s += path(['M', [42, 46], 'Q', [47, 36], [57, 39], 'Q', [65, 44], [66, 58], 'L', [42, 58], 'Z'], 'fill="#fff" stroke="none"');
  s += rot(rect(44.5, 38.5, 11, 5.5, 2, W), -34, 50, 41);
  s += path(['M', [46, 44], 'Q', [42, 51], [43, 59]]) +
    path(['M', [50, 44], 'Q', [48, 53], [49, 62]]) +
    path(['M', [54, 43], 'Q', [56, 53], [57, 62]]) +
    path(['M', [56, 41], 'Q', [63, 48], [65, 57]]);
  return s;
})();

// 43. spazzatura: tied rubbish bag (knotted sack) + small 3-petal banana peel beside it (no overlap)
S.spazzatura = (() => {
  // knotted top fan of rubbish bag (shifted slightly left for generous space beside it)
  let s = path(['M', [30, 31], 'L', [22, 17], 'Q', [30, 15], [34, 20], 'Q', [39, 14], [46, 18], 'L', [38, 31], 'Z'], W);
  // plump tied rubbish sack sitting on ground
  s += path([
    'M', [28, 32], 'C', [14, 38], [8, 56], [10, 76], 'C', [11, 88], [20, GROUND], [34, GROUND],
    'C', [48, GROUND], [57, 88], [58, 76], 'C', [60, 56], [54, 38], [40, 32], 'Z',
  ], W);
  // tied cinch band + 2 soft bag creases
  s += rect(26, 29, 16, 6, 3, W);
  s += path(['M', [20, 54], 'Q', [18, 66], [22, 76]]) + path(['M', [42, 46], 'Q', [47, 58], [45, 72]]);
  // small classic 3-petal banana peel lying on ground line to the right (zero overlap with bag, clean splayed petals)
  s += path(['M', [77, 73], 'L', [78, 67], 'L', [81, 67], 'L', [81, 73], 'Z'], K); // stem
  s += path(['M', [78, 73], 'C', [69, 75], [64, 82], [63, 91], 'Q', [69, 92], [73, 86], 'Q', [75, 81], [78, 78], 'Z'], W); // left floppy petal
  s += path(['M', [80, 73], 'C', [88, 75], [93, 82], [94, 91], 'Q', [88, 92], [84, 86], 'Q', [82, 81], [80, 78], 'Z'], W); // right floppy petal
  s += path(['M', [76.5, 76], 'Q', [74, 85], [79, 92], 'Q', [84, 85], [81.5, 76], 'Z'], W); // center front petal
  return s;
})();

// ─────────────────────────── entries ───────────────────────────

const N = (id, lemma, gender, extra = {}) => ({ id, lemma, pos: 'noun', category: 'home', gender, svg: S[id], ...extra });

export default [
  // A. Rooms and parts of the house
  N('cucina', 'cucina', 'f', { tags: ['cucinare', 'mangiare', 'fornelli', 'forno'] }),
  N('salotto', 'salotto', 'm', { synonyms: ['soggiorno'], tags: ['divano', 'televisione', 'sala', 'riposare', 'sedersi'] }),
  N('cameretta', 'cameretta', 'f', { synonyms: ['camera da letto'], tags: ['dormire', 'letto', 'giochi', 'casa'] }),
  N('scala', 'scala', 'f', { synonyms: ['scaletta'], tags: ['scale', 'salire', 'scendere', 'gradini'] }),
  N('balcone', 'balcone', 'm', { synonyms: ['terrazzo'], tags: ['terrazza', 'fuori', 'aria', 'aprire'] }),
  N('muro', 'muro', 'm', { tags: ['parete', 'mattoni', 'casa'] }),
  N('parete', 'parete', 'f', { svg: S.muro, tags: ['muro', 'casa'] }),
  N('pavimento', 'pavimento', 'm', { tags: ['terra', 'per terra', 'piastrelle', 'camminare', 'pulire'] }),

  // B. Furniture and fixtures
  N('divano', 'divano', 'm', { synonyms: ['sofà'], tags: ['sedersi', 'salotto', 'riposare'] }),
  N('poltrona', 'poltrona', 'f', { synonyms: ['poltroncina'], tags: ['sedersi', 'riposare', 'salotto'] }),
  N('comodino', 'comodino', 'm', { tags: ['letto', 'cassetto', 'lampada', 'dormire'] }),
  N('scrivania', 'scrivania', 'f', { tags: ['compiti', 'studiare', 'scrivere', 'disegnare'] }),
  N('cassetto', 'cassetto', 'm', { tags: ['aprire', 'chiudere', 'mettere via', 'cassettiera'] }),
  N('tappeto', 'tappeto', 'm', { synonyms: ['tappetino'], tags: ['pavimento', 'giocare', 'tappeto volante'] }),
  N('culla', 'culla', 'f', { tags: ['neonato', 'bebè', 'dormire', 'lettino'] }),
  N('tapparella', 'tapparella', 'f', { synonyms: ['persiana'], tags: ['alzare', 'abbassare', 'luce', 'buio', 'finestra'] }),
  N('interruttore', 'interruttore', 'm', { tags: ['accendere', 'spegnere', 'luce'] }),
  N('presa', 'presa', 'f', { tags: ['corrente', 'elettricità', 'spina', 'attaccare', 'caricare'] }),

  // C. Bathroom
  N('lavandino', 'lavandino', 'm', { synonyms: ['lavabo'], tags: ['lavarsi', 'mani', 'acqua', 'bagno'] }),
  N('rubinetto', 'rubinetto', 'm', { tags: ['acqua', 'aprire', 'chiudere', 'lavarsi'] }),
  N('doccia', 'doccia', 'f', { tags: ['lavarsi', 'acqua', 'fare la doccia', 'bagno'] }),
  N('vasca_da_bagno', 'vasca da bagno', 'f', { plural: 'vasche da bagno', synonyms: ['vasca'], tags: ['bagno', 'fare il bagno', 'acqua', 'schiuma'] }),
  N('water', 'water', 'm', { invariable: true, synonyms: ['wc'], tags: ['pipì', 'cacca', 'bagno', 'tazza', 'gabinetto'] }),
  N('vasino', 'vasino', 'm', { tags: ['pipì', 'cacca', 'bambino', 'bagno'] }),
  N('carta_igienica', 'carta igienica', 'f', { plural: 'carte igieniche', countable: false, tags: ['bagno', 'rotolo', 'pulirsi'] }),
  N('spugna', 'spugna', 'f', { tags: ['lavare', 'bagno', 'sapone', 'pulire'] }),

  // D. Kitchen and household machines
  // 'frigo' is a synonym (invariable plural from NOUN_IRR in js/grammar/it.js: i frigo)
  N('frigorifero', 'frigorifero', 'm', { synonyms: ['frigo'], tags: ['freddo', 'cibo', 'cucina', 'ghiaccio', 'aprire', 'chiudere'] }),
  N('forno', 'forno', 'm', { tags: ['cuocere', 'pizza', 'torta', 'caldo', 'cucina', 'accendere', 'spegnere'] }),
  N('microonde', 'microonde', 'm', { invariable: true, synonyms: ['forno a microonde'], tags: ['scaldare', 'caldo', 'cucina', 'accendere', 'spegnere'] }),
  N('fornello', 'fornello', 'm', { synonyms: ['piano cottura'], tags: ['fuoco', 'gas', 'cucinare', 'caldo', 'scottarsi', 'accendere', 'spegnere'] }),
  N('lavatrice', 'lavatrice', 'f', { tags: ['lavare', 'panni', 'vestiti', 'bucato', 'accendere', 'spegnere'] }),
  N('lavastoviglie', 'lavastoviglie', 'f', { invariable: true, tags: ['piatti', 'lavare', 'cucina', 'accendere', 'spegnere'] }),
  N('aspirapolvere', 'aspirapolvere', 'm', { invariable: true, tags: ['pulire', 'polvere', 'rumore', 'rumoroso', 'accendere', 'spegnere'] }),
  N('ferro_da_stiro', 'ferro da stiro', 'm', { plural: 'ferri da stiro', tags: ['stirare', 'vestiti', 'caldo', 'accendere', 'spegnere'] }),
  N('asciugacapelli', 'asciugacapelli', 'm', { invariable: true, synonyms: ['phon', 'fon'], tags: ['capelli', 'asciugare', 'aria', 'caldo', 'accendere', 'spegnere'] }),
  N('frullatore', 'frullatore', 'm', { tags: ['frullato', 'frullino', 'cucina', 'frutta', 'accendere', 'spegnere'] }),

  // E. Kitchen utensils
  N('pentola', 'pentola', 'f', { tags: ['cucinare', 'pentolino', 'cucina', 'fornello'] }),
  N('padella', 'padella', 'f', { tags: ['friggere', 'cucinare', 'uovo', 'frittata', 'fornello'] }),
  N('ciotola', 'ciotola', 'f', { synonyms: ['scodella'], tags: ['latte', 'cereali', 'mangiare', 'cucina'] }),
  N('vassoio', 'vassoio', 'm', { tags: ['pasto', 'pranzo', 'cena', 'portare', 'cucina'] }),
  N('tovagliolo', 'tovagliolo', 'm', { synonyms: ['tovagliolino'], tags: ['pulirsi', 'bocca', 'tavola', 'apparecchiare'] }),

  // F. Cleaning
  N('scopa', 'scopa', 'f', { tags: ['spazzare', 'pulire', 'paletta', 'pavimento'] }),
  N('secchio', 'secchio', 'm', { tags: ['acqua', 'pulire', 'lavare per terra', 'secchiello', 'pavimento'] }),
  N('spazzatura', 'spazzatura', 'f', { countable: false, synonyms: ['immondizia'], tags: ['rifiuti', 'buttare', 'pattumiera', 'sporco', 'pulire'] }),
];
