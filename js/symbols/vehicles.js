// Category "vehicles": real and toy vehicles, road & travel things, travel places
// and holiday places. Original black & white line art on viewBox 0 0 100 100,
// built with the shared kit (./kit.js) to match the symbol family.
import {
  GROUND, STROKE, r1, path, circle, ellipse, line, polyline, rect,
  person, curvedArrow, motionLines, star, drop,
} from './kit.js';

// ─────────────────────────── local helpers ───────────────────────────

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const DEG = Math.PI / 180;

const poly = (pts, attrs = W) => path(['M', ...pts.flatMap((p, i) => (i ? ['L', p] : [p])), 'Z'], attrs);
const thin = (s, w = 2.6) => `<g stroke-width="${w}">${s}</g>`;
const rot = (deg, cx, cy, s) => `<g transform="rotate(${deg} ${r1(cx)} ${r1(cy)})">${s}</g>`;
const ground = (x0 = 6, x1 = 94) => line(x0, GROUND, x1, GROUND);

function axis(ox, oy, deg) {
  const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG);
  return ([u, v]) => [ox + u * c - v * s, oy + u * s + v * c];
}
const mapS = (m, segs) => segs.map(s => (typeof s === 'string' ? s : m(s)));

/** Standard vehicle wheel: white outer circle + solid black hub (matches ambulanza/trenino). */
function wheel(x, y, r = 9, hub = Math.max(2.6, r * 0.34)) {
  return circle(x, y, r, W) + circle(x, y, hub, DOT);
}

/** Crawler tracks for bulldozer / excavator, standing on y = GROUND. */
function tracks(x, y, w, h = 15, n = 4) {
  const r = h / 2;
  let s = rect(x, y, w, h, r, W);
  const rx0 = x + r + 1, rx1 = x + w - r - 1;
  for (let i = 0; i < n; i++) {
    const cx = n === 1 ? (rx0 + rx1) / 2 : rx0 + (rx1 - rx0) * i / (n - 1);
    s += circle(cx, y + r, Math.min(3, r * 0.42), W);
  }
  return s;
}

/** Car silhouette copied locally from things.js car() so taxi & polizia match macchina. */
function car(gy = GROUND, { extraBody = '', roof = '' } = {}) {
  const o = gy - 92;
  const Y = v => v + o;
  const body = path([
    'M', [8, Y(80)], 'L', [8, Y(66)], 'Q', [8, Y(59)], [16, Y(58)], 'L', [28, Y(57)],
    'L', [38, Y(42)], 'Q', [41, Y(38)], [47, Y(38)], 'L', [66, Y(38)], 'Q', [71, Y(38)], [74, Y(42)],
    'L', [83, Y(56)], 'L', [88, Y(58)], 'Q', [93, Y(60)], [93, Y(66)], 'L', [93, Y(80)], 'Z',
  ], W);
  const win = path(['M', [33, Y(57)], 'L', [41, Y(44)], 'Q', [42, Y(43)], [45, Y(43)], 'L', [55, Y(43)], 'L', [55, Y(57)], 'Z'], W) +
    path(['M', [60, Y(43)], 'L', [67, Y(43)], 'Q', [70, Y(43)], [71, Y(45)], 'L', [78, Y(57)], 'L', [60, Y(57)], 'Z'], W);
  const wheels = [27, 74].map(wx => circle(wx, Y(81), 10.5, W) + circle(wx, Y(81), 3.5, W)).join('');
  return roof + body + win + extraBody + rect(86, Y(63), 5, 4, 1.5, DOT) + wheels;
}

/** Siren rays matching hospital.js ambulanza. */
function sirenRays(cx, cy, r0 = 7, r1r = 12) {
  return line(cx, cy - r0, cx, cy - r1r) +
    line(cx - r0 * 0.9, cy - r0 * 0.55, cx - r1r * 0.9, cy - r1r * 0.55 - 2) +
    line(cx + r0 * 0.9, cy - r0 * 0.55, cx + r1r * 0.9, cy - r1r * 0.55 - 2);
}

/** Sea wave matching things.js mare (quadratic waves, period 22). */
function wave(y, a = 7, close = false, x0 = 6, x1 = 94) {
  const P = 22;
  const g = ['M', [x0, y]];
  for (let x = x0; x < x1 - 1; x += P) {
    const step = Math.min(P, x1 - x);
    g.push('Q', [x + step / 4, y - a], [x + step / 2, y], 'Q', [x + 3 * step / 4, y + a], [x + step, y]);
  }
  return close ? path([...g, 'L', [x1, GROUND], 'L', [x0, GROUND], 'Z'], W) : path(g);
}

/** Small rounded smoke puff centred at (x, y). */
function puff(x, y, k = 1) {
  return path([
    'M', [x - 7 * k, y + 3 * k],
    'A', `${r1(4.2 * k)} ${r1(4.2 * k)} 0 0 1`, [x - 3 * k, y - 3.2 * k],
    'A', `${r1(5 * k)} ${r1(5 * k)} 0 0 1`, [x + 5 * k, y - 3 * k],
    'A', `${r1(4.2 * k)} ${r1(4.2 * k)} 0 0 1`, [x + 7 * k, y + 3 * k], 'Z',
  ], W);
}

/** Bumpy round tree crown (copied locally from things.js). */
function bumpy(x, y, a, b, n = 8, k = 1.28, start = -90) {
  const segs = [];
  for (let i = 0; i <= n; i++) {
    const t = (start + 360 * i / n) * DEG;
    const p = [x + Math.cos(t) * a, y + Math.sin(t) * b];
    if (i === 0) { segs.push('M', p); continue; }
    const tm = t - Math.PI / n;
    segs.push('Q', [x + Math.cos(tm) * a * k, y + Math.sin(tm) * b * k], p);
  }
  segs.push('Z');
  return path(segs, W);
}

/** Layered triangular pine tree standing at (x, gy). */
function pine(x, gy, h = 50, w = 28) {
  const tw = Math.max(4, w * 0.22);
  const top = gy - h;
  const t1 = top + h * 0.34, t2 = top + h * 0.6, t3 = gy - h * 0.16;
  const trunk = rect(x - tw / 2, t3 - 2, tw, gy - t3 + 2, 0, W);
  const foliage = poly([
    [x, top],
    [x + w * 0.34, t1], [x + w * 0.19, t1],
    [x + w * 0.44, t2], [x + w * 0.26, t2],
    [x + w * 0.5, t3], [x - w * 0.5, t3],
    [x - w * 0.26, t2], [x - w * 0.44, t2],
    [x - w * 0.19, t1], [x - w * 0.34, t1],
  ], W);
  return trunk + foliage;
}

// ─────────────────────────── symbols ───────────────────────────

const S = {};

// --- Sky (no ground line, motionLines for movement) ------------------------

// 1. aereo: airliner in side view facing right, 4 round windows, swept wing, tail fin, motionLines
S.aereo = (() => {
  let s = '';
  // far upper wing behind fuselage
  s += poly([[48, 43], [36, 27], [45, 27], [60, 43]]);
  // motion lines behind tail (clear of top-left corner)
  s += motionLines(14, 52, { dir: 'left', n: 3, len: 7, gap: 6 });
  // fuselage + tail fin as one clean silhouette
  s += path([
    'M', [21, 59], 'L', [15, 43], 'L', [18, 23], 'L', [28, 23], 'L', [35, 42],
    'L', [74, 42], 'Q', [92, 43], [93, 52], 'Q', [93, 60], [77, 60], 'L', [21, 59], 'Z',
  ], W);
  // cockpit window
  s += path(['M', [76, 42.5], 'L', [76, 50], 'L', [90, 50], 'Q', [85, 43.5], [76, 42.5], 'Z'], K);
  // 4 bold round cabin windows
  for (const wx of [38, 47.5, 57, 66.5]) s += circle(wx, 50.5, 2.7, DOT);
  // near swept wing drawn across lower fuselage
  s += path(['M', [48, 54], 'L', [65, 54], 'L', [46, 78], 'L', [36, 78], 'Z'], W);
  return s;
})();

// 2. elicottero: bubble cabin facing right, tail boom + tail rotor, flat main rotor with motion arcs, skids
S.elicottero = (() => {
  let s = '';
  // landing skids & struts
  s += line(52, 72, 50, 84) + line(72, 72, 74, 84);
  s += path(['M', [40, 84], 'L', [84, 84], 'Q', [90, 84], [92, 79]]);
  // main rotor mast + long flat blade + 2 curved motion arcs (well below y=18)
  s += line(62, 42, 62, 30) + line(26, 30, 92, 30);
  s += path(['M', [34, 24], 'Q', [45, 20], [56, 24]]) + path(['M', [68, 24], 'Q', [78, 20], [88, 24]]);
  // thin tail boom + tail fin
  s += path(['M', [44, 53], 'L', [14, 51], 'L', [12, 43], 'L', [19, 43], 'L', [22, 51], 'L', [44, 59], 'Z'], W);
  // small tail rotor circle with slanted diagonal blade (never resembles a plus sign)
  s += circle(14, 52, 6.5, W) + thin(line(10.5, 48.5, 17.5, 55.5), 2.5) + circle(14, 52, 1.8, DOT);
  // bubble cabin
  s += path([
    'M', [42, 59], 'C', [42, 45], [52, 40], [65, 40],
    'C', [81, 40], [90, 49], [90, 61], 'C', [90, 71], [80, 73], [65, 73],
    'C', [50, 73], [42, 69], [42, 59], 'Z',
  ], W);
  // big front wrap-around cabin window
  s += path(['M', [63, 45], 'C', [75, 45], [83, 50], [84, 59], 'L', [63, 59], 'Z'], W);
  return s;
})();

// 3. razzo: upright rocket, pointed nose, round porthole, 3 fins, bumpy flame, 2 stars
S.razzo = (() => {
  let s = '';
  // bumpy flame at the bottom
  s += path([
    'M', [42, 68], 'Q', [36, 77], [43, 82], 'Q', [46, 91], [50, 92],
    'Q', [54, 91], [57, 82], 'Q', [64, 77], [58, 68], 'Z',
  ], W);
  s += path(['M', [46, 70], 'Q', [45, 79], [50, 85], 'Q', [55, 79], [54, 70], 'Z'], K);
  // side fins
  s += path(['M', [38, 52], 'Q', [24, 58], [24, 73], 'L', [38, 67], 'Z'], W);
  s += path(['M', [62, 52], 'Q', [76, 58], [76, 73], 'L', [62, 67], 'Z'], W);
  // nozzle
  s += poly([[42, 66], [58, 66], [60, 71], [40, 71]]);
  // main rocket body + pointed nose cone
  s += path([
    'M', [50, 10], 'C', [60, 22], [64, 38], [62, 66],
    'L', [38, 66], 'C', [36, 38], [40, 22], [50, 10], 'Z',
  ], W);
  // nose cone seam
  s += path(['M', [41, 28], 'Q', [50, 31], [59, 28]]);
  // centre fin
  s += path(['M', [50, 56], 'L', [50, 72]], 'stroke-width="4.5"');
  // crisp round porthole with light reflection arc (cleaner at 56px)
  s += circle(50, 44, 7.8, W) + thin(path(['M', [46.5, 41.5], 'Q', [48, 39.5], [51, 39.5]]), 2.2);
  // two stars beside rocket (below y=20, clear of top corners)
  s += star(18, 34, 7) + star(82, 38, 6.5, { filled: true });
  return s;
})();

// --- Road vehicles (facing right, GROUND = 92) -----------------------------

// 4. autobus: long box, 4 square windows, folding door, big front windscreen, 2 wheels
S.autobus = (() => {
  let s = '';
  // bus body
  s += path([
    'M', [8, 81], 'L', [8, 38], 'Q', [8, 32], [14, 32], 'L', [84, 32],
    'Q', [90, 32], [91, 39], 'L', [93, 62], 'L', [93, 81], 'Z',
  ], W);
  // 4 wider square passenger windows
  for (const wx of [12.5, 25, 37.5, 50]) s += rect(wx, 39, 9.5, 16, 1.5, W);
  // tall folding door near front (clean vertical split only)
  s += rect(63, 39, 10, 41, 1.5, W) + thin(line(68, 39, 68, 80), 2.4);
  // big front windscreen
  s += path(['M', [77, 39], 'L', [88.5, 39], 'L', [90.5, 57], 'L', [77, 57], 'Z'], W);
  // side trim line + headlight
  s += line(8, 63, 63, 63) + rect(87, 67, 5, 4.5, 1.5, DOT);
  // 2 wheels + ground
  s += wheel(25, 82, 9.5) + wheel(79, 82, 9.5) + ground();
  return s;
})();

// 5. tram: symmetric rounded box, diamond pantograph to overhead wire (y=20), rails with sleepers
S.tram = (() => {
  let s = '';
  // overhead wire (x 20..80 at y=19, top corners light) + diamond pantograph
  s += line(20, 19, 80, 19);
  s += polyline([[45, 36], [38, 27.5], [50, 19], [62, 27.5], [55, 36]]);
  // symmetric rounded tram body
  s += rect(11, 36, 78, 40, 10, W);
  // 4 symmetric windows + lower stripe
  for (const wx of [18, 35, 52, 69]) s += rect(wx, 43, 13, 15, 2.5, W);
  s += line(11, 65, 89, 65);
  // small headlights at both symmetric ends
  s += circle(15, 70.5, 2.2, DOT) + circle(85, 70.5, 2.2, DOT);
  // bogie wheels cleanly between body and rail
  for (const wx of [25, 36, 64, 75]) s += circle(wx, 81.5, 4.8, W) + circle(wx, 81.5, 1.8, DOT);
  // two rails with sleepers on the ground
  s += line(6, 87, 94, 87) + line(6, 92, 94, 92);
  for (let x = 12; x <= 88; x += 12) s += line(x, 87, x - 3, 92);
  return s;
})();

// 6. metropolitana: front view of train coming out of dark arched tunnel + M sign on right
S.metropolitana = (() => {
  let s = '';
  // dark arched tunnel mouth (left-centre)
  s += path(['M', [7, 92], 'L', [7, 50], 'A', '29.5 29.5 0 0 1', [66, 50], 'L', [66, 92], 'Z'], K);
  // white diverging rails emerging below train
  s += line(26, 78, 18, 92, 'stroke="#fff"') + line(47, 78, 55, 92, 'stroke="#fff"');
  s += thin(line(22, 85, 51, 85, 'stroke="#fff"'), 2.4);
  // front view of metro train emerging from the dark mouth
  s += rect(17, 36, 39, 43, 9, W);
  // wide windscreen
  s += rect(22.5, 44, 28, 15, 3, W);
  // two clear round headlights + front coupler bar
  s += circle(26, 69, 3.8, K) + circle(47, 69, 3.8, K) + line(33, 69, 40, 69);
  // square M sign on a post at the right
  s += line(82, 55, 82, 92);
  s += rect(70, 32, 24, 24, 3.5, W);
  s += polyline([[75.5, 50], [75.5, 38], [82, 46], [88.5, 38], [88.5, 50]]);
  s += ground();
  return s;
})();

// 7. taxi: macchina silhouette + roof box sign + bold chequered band along doors (no text)
S.taxi = (() => {
  const roof = path(['M', [45, 38], 'L', [47, 27], 'L', [65, 27], 'L', [67, 38], 'Z'], W) +
    rect(53, 30.5, 6, 4.5, 1, DOT);
  // bold 2-row chequered band along doors (crisp 6px squares, super legible at 56px)
  let cheq = rect(14, 61, 66, 12, 0, W);
  const sz = 6;
  for (let i = 0; i < 11; i++) {
    const x = 14 + i * sz;
    const y = i % 2 === 0 ? 61 : 67;
    cheq += rect(x, y, sz, sz, 0, DOT);
  }
  return car(GROUND, { roof, extraBody: cheq }) + ground();
})();

// 8. camion: tall cargo box + clearly separate square cab, 3 wheels
S.camion = (() => {
  let s = '';
  // chassis bar
  s += rect(10, 74, 80, 7, 1.5, W);
  // big tall cargo box (left) — 5px clear separation from cab
  s += rect(8, 28, 52, 48, 3, W);
  s += thin(line(25, 28, 25, 76) + line(43, 28, 43, 76), 2.5);
  // separate square cab (right)
  s += path(['M', [65, 80], 'L', [65, 44], 'L', [84, 44], 'Q', [91, 44], [92, 52], 'L', [92, 80], 'Z'], W);
  s += path(['M', [71, 49], 'L', [85, 49], 'L', [87, 61], 'L', [71, 61], 'Z'], W);
  s += rect(86, 68, 5, 4, 1.5, DOT);
  // 3 wheels (2 at back, 1 at front)
  s += wheel(20, 82.5, 9) + wheel(41, 82.5, 9) + wheel(79, 82.5, 9) + ground();
  return s;
})();

// 9. furgone: one-piece tall delivery van, short sloping bonnet, cab window only, sliding door + parcel, 2 wheels
S.furgone = (() => {
  let s = '';
  // one-piece van silhouette
  s += path([
    'M', [8, 81], 'L', [8, 40], 'Q', [8, 34], [14, 34], 'L', [58, 34],
    'Q', [66, 34], [70, 41], 'L', [79, 55], 'L', [88, 57],
    'Q', [93, 59], [93, 66], 'L', [93, 81], 'Z',
  ], W);
  // cab window only
  s += path(['M', [58, 40], 'L', [65, 40], 'L', [74, 55], 'L', [58, 55], 'Z'], W);
  // sliding-door vertical line + handle
  s += line(52, 34, 52, 81) + line(44, 59, 48, 59);
  // unmistakable sealed parcel box icon on the side panel (box + bold dark packing tape strip)
  s += rect(16, 46, 22, 21, 2, W) + rect(24, 46, 6, 8, 0, K) + thin(line(20, 62, 27, 62), 2.2);
  s += rect(87, 65, 5, 4, 1.5, DOT);
  // 2 wheels
  s += wheel(26, 82, 9.5) + wheel(76, 82, 9.5) + ground();
  return s;
})();

// 10. camion_dei_pompieri: fire truck, siren rays, LADDER on roof, coiled hose spiral, 3 wheels, NO flames
S.camion_dei_pompieri = (() => {
  let s = '';
  // siren beacon on cab roof + rays (kept below y=18 at corner)
  s += path(['M', [71, 44], 'L', [71, 39], 'Q', [76, 33], [81, 39], 'L', [81, 44]], W);
  s += sirenRays(76, 34, 6, 11);
  // ladder resting on short brackets on the roof (2 rails + 5 clear rungs)
  s += line(16, 41, 16, 46) + line(56, 41, 56, 46);
  s += line(8, 31, 64, 31) + line(8, 41, 64, 41);
  for (const rx of [14, 25, 36, 47, 58]) s += line(rx, 31, rx, 41);
  // long body (left) + cab (right)
  s += rect(8, 46, 58, 34, 3, W);
  s += path(['M', [64, 80], 'L', [64, 44], 'L', [83, 44], 'Q', [90, 44], [92, 54], 'L', [92, 80], 'Z'], W);
  s += path(['M', [70, 49], 'L', [84, 49], 'L', [87, 61], 'L', [70, 61], 'Z'], W);
  // flat coiled fire hose (2 smooth turns, open centre, clean hose tail — never reads as an eye or arrow)
  s += thin(
    path([
      'M', [33.5, 67.5],
      'A', '3 3 0 0 1', [33.5, 61.5],
      'A', '5.5 5.5 0 0 1', [33.5, 72.5],
      'A', '8 8 0 0 1', [33.5, 56.5],
      'A', '9 9 0 0 1', [42.5, 65.5],
      'Q', [49, 66.5], [56, 63.5],
    ]),
    2.7
  );
  s += rect(86, 68, 5, 4, 1.5, DOT);
  // 3 wheels
  s += wheel(20, 82.5, 9) + wheel(42, 82.5, 9) + wheel(79, 82.5, 9) + ground();
  return s;
})();

// 11. macchina_della_polizia: macchina silhouette + light bar with rays + bold side band + shield badge
S.macchina_della_polizia = (() => {
  // light bar with two distinct lamps & rays on the roof
  const roof = rect(44, 30, 24, 8, 3, W) + rect(44, 30, 12, 8, 2.5, K) +
    sirenRays(56, 28, 5, 10);
  // bold dark side band + larger crisp white shield badge on door
  const extraBody = rect(10, 64, 81, 6.5, 1, DOT) +
    path(['M', [43.5, 58], 'L', [58.5, 58], 'L', [58.5, 67], 'Q', [58.5, 74], [51, 77], 'Q', [43.5, 74], [43.5, 67], 'Z'], W) +
    circle(51, 66.5, 2.5, DOT);
  return car(GROUND, { roof, extraBody }) + ground();
})();

// 12. camion_della_spazzatura: cab right, rounded-top compactor body with vertical ribs + dark hopper mouth + upright tipped wheelie bin, 3 wheels
S.camion_della_spazzatura = (() => {
  let s = '';
  // short lifting arm connecting rear hopper to wheelie bin
  s += line(25, 63, 18, 53);
  // upright wheelie bin tilted 15 deg over the rear hopper (stays below y=28 and inside x>=8)
  s += rot(15, 17, 43,
    poly([[11, 34], [23, 34], [21.5, 52], [12.5, 52]], W) +
    line(9.5, 34, 24.5, 34) +
    circle(12.5, 52.5, 2.6, DOT)
  );
  // rounded-top compactor body (x 23..68, y 39..80) with 2 vertical ribs
  s += path([
    'M', [23, 80], 'L', [23, 65], 'L', [31, 44],
    'Q', [48, 35], [68, 42], 'L', [68, 80], 'Z',
  ], W);
  // open hopper mouth at rear (left) end as a slanted dark wedge
  s += poly([[23, 65], [31, 44], [35, 61], [27, 69]], K);
  // 2 clean vertical structural ribs (no horizontal text-like lines)
  s += thin(line(44, 40.5, 44, 79) + line(56, 40, 56, 79), 2.5);
  // cab (right, x 68..92)
  s += path(['M', [68, 80], 'L', [68, 44], 'L', [84, 44], 'Q', [91, 44], [92, 53], 'L', [92, 80], 'Z'], W);
  s += path(['M', [74, 49], 'L', [85, 49], 'L', [87, 61], 'L', [74, 61], 'Z'], W);
  s += rect(86, 68, 5, 4, 1.5, DOT);
  // 3 wheels using wheel()
  s += wheel(31, 83, 8.5) + wheel(50, 83, 8.5) + wheel(80, 83, 8.5) + ground();
  return s;
})();

// --- Two wheels and ride-on toys -------------------------------------------

// 13. moto: motorbike facing right, big wheels, fuel tank, saddle, fork, headlight, exhaust
S.moto = (() => {
  let s = '';
  // two BIG wheels
  for (const wx of [23, 77]) {
    s += circle(wx, 75, 16.5, W) + thin(circle(wx, 75, 10), 2.5) + circle(wx, 75, 3.5, DOT);
  }
  // clean exhaust pipe angled smoothly from engine under saddle
  s += path(['M', [44, 72], 'L', [14, 65], 'L', [15, 60], 'L', [45, 67]], W);
  // inclined front fork + handlebar
  s += line(62, 32, 77, 75) + line(53, 32, 65, 32) + circle(53, 32, 2.5, DOT);
  // round headlight
  s += circle(74, 42, 5.5, W);
  // engine block
  s += rect(42, 56, 19, 16, 4, W) + thin(line(46, 62, 57, 62) + line(46, 67, 57, 67), 2.4);
  // rear fender + scooped saddle + teardrop fuel tank
  s += path(['M', [12, 59], 'Q', [23, 51], [35, 55]]);
  s += path(['M', [23, 51], 'Q', [35, 54], [46, 49], 'L', [46, 55], 'L', [25, 56], 'Z'], K);
  s += path(['M', [44, 51], 'Q', [48, 37], [62, 40], 'Q', [68, 43], [64, 53], 'L', [44, 53], 'Z'], W);
  s += ground();
  return s;
})();

// 14. motorino: step-through scooter, small wheels, flat floorboard, rounded rear, vertical front shield
S.motorino = (() => {
  let s = '';
  // small wheels
  s += wheel(25, 82, 9.5) + wheel(77, 82, 9.5);
  // front fork & fender
  s += line(70, 52, 77, 82) + path(['M', [68, 73], 'Q', [77, 67], [86, 73]], W);
  // step-through body: rounded rear cowl + flat low floorboard + vertical front shield
  s += path([
    'M', [12, 74], 'Q', [12, 55], [28, 54], 'L', [45, 54],
    'L', [45, 73], 'L', [65, 73], 'L', [69, 41], 'L', [76, 41],
    'L', [72, 78], 'L', [40, 78], 'Q', [26, 80], [12, 74], 'Z',
  ], W);
  // seat on rear body
  s += path(['M', [19, 54], 'Q', [19, 47], [28, 47], 'L', [45, 47], 'Q', [48, 47], [48, 54], 'Z'], K);
  // handlebar + round headlight on top of shield
  s += line(62, 36, 74, 36) + line(72, 36, 72, 42) + circle(78, 37, 5, W);
  s += ground();
  return s;
})();

// 15. monopattino: kick scooter, long low deck, 2 small wheels, stem, T handlebar (below y=20)
S.monopattino = (() => {
  let s = '';
  // rear brake fender
  s += path(['M', [14, 80], 'Q', [21, 72], [29, 78]]);
  // two small wheels
  s += wheel(21, 84, 7.5, 2.5) + wheel(79, 84, 7.5, 2.5);
  // long low horizontal deck
  s += rect(22, 77, 52, 6, 3, W);
  // stem angled slightly back + T handlebar with black grips (top well below y=20)
  s += line(77, 80, 66, 25);
  s += line(53, 25, 79, 25);
  s += rect(51, 22.5, 9, 5, 2.5, K) + rect(72, 22.5, 9, 5, 2.5, K);
  s += ground();
  return s;
})();

// 16. triciclo: big front wheel with straight crank + 2 crisp pedal blocks, 2 offset rear wheels, saddle, vertical fork + T handlebar
S.triciclo = (() => {
  let s = '';
  // far rear wheel behind near wheel (6.5px right, 3.5px up, white fill)
  s += circle(26.5, 79, 8.5, W);
  // frame bar from front fork to rear axle + upright seat post
  s += path(['M', [67, 49], 'Q', [46, 69], [20, 82]]);
  s += line(42, 66, 39, 48);
  // chunky child saddle clearly behind handlebar
  s += path(['M', [30, 46], 'L', [47, 46], 'Q', [48, 52], [41, 52], 'L', [34, 52], 'Q', [29, 52], [30, 46], 'Z'], K);
  // near rear wheel
  s += wheel(20, 82.5, 8.5, 2.8);
  // BIG clean front wheel
  s += circle(72, 71, 20.5, W);
  // nearly vertical front fork up to T handlebar at (66, 32) with crisp grips
  s += line(72, 71, 66, 32);
  s += line(57, 32, 75, 32);
  s += rect(54, 29.2, 7.5, 5.6, 2.6, DOT) + rect(70.5, 29.2, 7.5, 5.6, 2.6, DOT);
  // straight crank through front hub with two crisp filled pedal blocks (7.5x4, no heavy stroke bloat)
  s += thin(line(65.5, 79.5, 78.5, 62.5), 2.8);
  s += rect(61.5, 77.5, 7.5, 4, 1.5, DOT) + rect(75, 60.5, 7.5, 4, 1.5, DOT);
  s += circle(72, 71, 3.5, DOT);
  s += ground();
  return s;
})();

// --- Water (mare wave style, P = 22) ---------------------------------------

// 17. nave: big ship facing right, pointed bow, 2 decks with round portholes, 1 funnel + 2 smoke puffs, NO sail
S.nave = (() => {
  let s = '';
  // 2 small smoke puffs (clear of top-left corner)
  s += puff(33, 18, 0.85) + circle(22, 23, 4.2, W);
  // funnel with dark band
  s += poly([[40, 34], [43, 19], [54, 19], [56, 34]]);
  s += poly([[42, 24], [54.6, 24], [55.2, 28], [41.3, 28]], K);
  // upper deck (bridge)
  s += rect(30, 33, 36, 12, 2, W);
  s += rect(52, 36.5, 10, 5.5, 1, K);
  // lower deck with row of 4 bold round portholes
  s += rect(19, 45, 54, 13, 2, W);
  for (const px of [28, 40, 52, 64]) s += circle(px, 51.5, 2.9, DOT);
  // long hull with pointed bow facing right
  s += path(['M', [10, 57], 'L', [91, 57], 'L', [81, 76], 'L', [16, 76], 'Z'], W);
  // waves (mare style)
  s += wave(74, 7, true) + wave(86, 6, false);
  return s;
})();

// 18. barca: small open rowing boat, 2 plank lines, two oars in rowing position down into water, NO sail / NO X
S.barca = (() => {
  let s = '';
  // short handle stubs inside the boat (no crossing above hull)
  s += line(38, 46, 31, 53) + line(62, 46, 69, 53);
  // open rowing boat hull in side view
  s += path(['M', [19, 51], 'Q', [50, 55], [81, 51], 'L', [72, 74], 'L', [28, 74], 'Z'], W);
  // 2 plank lines along hull
  s += thin(path(['M', [22, 58.5], 'Q', [50, 61.5], [78, 58.5]]) + path(['M', [25, 66], 'Q', [50, 68], [75, 66]]), 2.4);
  // two oars in rowing position going diagonally down and outward from gunwale rowlocks into the water
  const oar = (rx, ry, deg) => {
    const m = axis(rx, ry, deg);
    return path(mapS(m, ['M', [0, 0], 'L', [16, 0]]), '') +
      path(mapS(m, ['M', [15, -2.6], 'L', [28, -3.2], 'Q', [31, 0], [28, 3.2], 'L', [15, 2.6], 'Z']), W) +
      circle(rx, ry, 2.3, DOT);
  };
  s += oar(31, 53, 138) + oar(69, 53, 42);
  // one clean wave line below (oar blade tips dip cleanly into water)
  s += wave(77, 6.5, true);
  return s;
})();

// 19. sottomarino: rounded oval sub, conning tower + periscope, 3 portholes, propeller, 3 bubbles, top wave
S.sottomarino = (() => {
  let s = '';
  // wave line near top (clear of top corners)
  s += wave(24, 4.5, false, 18, 82);
  // 3 rising bubbles
  s += circle(75, 44, 2.3, W) + circle(81, 36, 3.2, W) + circle(73, 31, 2, W);
  // periscope peeking above wave + conning tower
  s += polyline([[54, 40], [54, 22], [62, 22]]);
  s += path(['M', [44, 53], 'L', [46, 39], 'Q', [54, 36], [62, 39], 'L', [64, 53], 'Z'], W);
  // propeller at left (clear shaft spacing)
  s += line(12, 66, 24, 66);
  s += ellipse(11, 58, 3.2, 6.5, W) + ellipse(11, 74, 3.2, 6.5, W);
  // rounded oval submarine hull
  s += ellipse(56, 66, 32, 15.5, W);
  // 3 round portholes
  for (const px of [42, 56, 70]) s += circle(px, 66, 4.8, W);
  return s;
})();

// --- Farm and construction -------------------------------------------------

// 20. trattore: huge rear wheel with tread bumps, small front wheel, open cab roof, bonnet + exhaust puff
S.trattore = (() => {
  let s = '';
  // smoke puff drifting cleanly above exhaust pipe (clear of corners)
  s += puff(68, 22, 0.95);
  // vertical exhaust pipe
  s += line(75, 53, 75, 33) + line(75, 33, 71, 30);
  // open cab frame + roof above rear wheel
  s += line(18, 52, 18, 28) + line(48, 52, 48, 28) + rect(13, 24, 39, 5.5, 2.5, W);
  // steering wheel inside open cab
  s += line(46, 52, 41, 43) + line(37, 43, 45, 43);
  // engine bonnet + chassis
  s += path(['M', [42, 76], 'L', [42, 52], 'L', [84, 52], 'Q', [88, 52], [88, 57], 'L', [88, 76], 'Z'], W);
  s += thin(line(60, 58, 78, 58) + line(60, 64, 78, 64), 2.4);
  // mudguard arching over huge rear wheel
  s += path(['M', [12, 54], 'Q', [28, 44], [44, 54]]);
  // HUGE rear wheel (r=19.5) with chunky tread bumps
  const rx = 28, ry = 72.5, R = 19.5;
  for (let i = 0; i < 10; i++) {
    const a = (i * 36) * DEG;
    s += line(rx + Math.cos(a) * (R - 1), ry + Math.sin(a) * (R - 1), rx + Math.cos(a) * (R + 2.5), ry + Math.sin(a) * (R + 2.5));
  }
  s += circle(rx, ry, R, W) + circle(rx, ry, 10, W) + circle(rx, ry, 3.8, DOT);
  // small front wheel
  s += wheel(78, 82, 10, 3.2) + ground();
  return s;
})();

// 21. ruspa: bulldozer on crawler tracks, cab, crisp curved front blade pushing distinct heap of earth
S.ruspa = (() => {
  let s = '';
  // distinct mound of earth being pushed at bottom-right
  s += path(['M', [73, 92], 'Q', [76, 75], [84, 74], 'Q', [92, 75], [94, 92], 'Z'], W);
  s += circle(82, 84, 1.8, DOT) + circle(88, 86, 1.7, DOT);
  // heavy hydraulic push arm
  s += line(48, 71, 66, 76) + line(51, 61, 65, 65);
  // crisp C-curved bulldozer blade lowered to ground
  s += path(['M', [63, 53], 'Q', [72, 66], [71, 86], 'L', [76, 90], 'L', [65, 91], 'Q', [64, 71], [59, 55], 'Z'], W);
  // engine hood & cab
  s += rect(11, 54, 44, 23, 3, W);
  s += path(['M', [13, 54], 'L', [17, 34], 'L', [39, 34], 'L', [43, 54], 'Z'], W);
  s += path(['M', [20, 39], 'L', [36, 39], 'L', [38, 50], 'L', [18, 50], 'Z'], W);
  // exhaust stub
  s += line(49, 54, 49, 45);
  // crawler tracks on GROUND=92
  s += tracks(8, 76, 48, 16, 4) + ground();
  return s;
})();

// 22. escavatore: excavator on crawler tracks, cab, long bent arm + bold 3-toothed bucket digging earth
S.escavatore = (() => {
  let s = '';
  // earth clumps at digging spot
  s += path(['M', [60, 92], 'Q', [69, 84], [77, 86], 'Q', [85, 84], [93, 92], 'Z'], W);
  s += circle(70, 89, 1.8, DOT) + circle(83, 89, 1.7, DOT);
  // long bent articulated arm (boom up-right + stick down-right)
  s += poly([[37, 56], [62, 23], [69, 27], [44, 62]]);
  s += poly([[62, 23], [69, 27], [83, 62], [77, 64]]);
  s += circle(65, 26, 3.2, DOT);
  // bold curved digging bucket with 3 crisp unmistakable teeth
  s += path([
    'M', [78, 61], 'L', [89, 67], 'Q', [92, 79], [79, 83],
    'L', [69, 79], 'L', [74, 75], 'L', [68, 72], 'L', [74, 69], 'L', [69, 65], 'Z',
  ], W);
  // cab on turntable
  s += rect(19, 71, 22, 6, 1, W);
  s += path(['M', [10, 72], 'L', [10, 50], 'Q', [10, 44], [17, 44], 'L', [41, 44], 'L', [45, 58], 'L', [45, 72], 'Z'], W);
  s += path(['M', [26, 49], 'L', [39, 49], 'L', [41, 60], 'L', [26, 60], 'Z'], W);
  // crawler tracks (same helper as ruspa)
  s += tracks(8, 77, 43, 15, 3) + ground();
  return s;
})();

// 23. gru: tower crane, airy lattice tower + horizontal jib (y~23), counterweight, cable + hook + block
S.gru = (() => {
  let s = '';
  // guy cables from apex (x=33, y=14 — safely right of top-left corner)
  s += thin(line(33, 14, 16, 23) + line(33, 14, 78, 23), 2.4);
  // lattice vertical tower (x=28..38, y=23..86) with 4 clean airy zigzags
  s += line(28, 23, 28, 86) + line(38, 23, 38, 86);
  s += polyline([[28, 23], [33, 14], [38, 23]]);
  s += thin(polyline([[28, 34], [38, 47], [28, 60], [38, 73], [28, 85]]), 2.4);
  // base block
  s += rect(21, 85, 24, 7, 1.5, W);
  // horizontal lattice jib (y=23..31, x=12..88) with 5 airy diagonals
  s += rect(12, 23, 76, 8, 1, W);
  s += thin(polyline([[24, 31], [36, 23], [48, 31], [60, 23], [72, 31], [84, 23]]), 2.3);
  // counterweight block at short left end
  s += rect(10, 25, 11, 12, 1.5, K);
  // operator cab
  s += rect(38, 32, 9, 10, 1.5, W);
  // cable, J-hook, sling & lifted block at right
  s += line(76, 31, 76, 56);
  s += path(['M', [76, 56], 'Q', [82, 58], [80, 64], 'Q', [76, 68], [72, 64]]);
  s += thin(line(76, 66, 68, 73) + line(76, 66, 84, 73), 2.4);
  s += rect(66, 73, 20, 15, 2, W);
  s += ground();
  return s;
})();

// 24. betoniera: concrete mixer truck, cab right, tilted barrel drum with spiral stripes + bold curved rotation arrow, 3 wheels
S.betoniera = (() => {
  let s = '';
  // chassis
  s += rect(10, 74, 80, 7, 1.5, W);
  // tilted barrel-shaped mixer drum (clearly separated from cab)
  const m = axis(36, 53, 20), M = (segs, a = W) => path(mapS(m, segs), a);
  s += M(['M', [-25, -9], 'Q', [-8, -20], [16, -16], 'L', [25, -8], 'L', [25, 8], 'L', [16, 16], 'Q', [-8, 20], [-25, 9], 'Z'], W);
  // bold spiral stripes on drum
  s += M(['M', [-14, -14], 'Q', [-3, 0], [-14, 14]], '');
  s += M(['M', [0, -17], 'Q', [11, 0], [0, 17]], '');
  s += M(['M', [14, -14], 'Q', [21, 0], [14, 14]], '');
  // bold curved motion arrow arcing UPWARD cleanly over the mixing drum
  s += curvedArrow(21, 31, 56, 33, { bend: 0.42, size: 8.5 });
  // cab at right
  s += path(['M', [67, 80], 'L', [67, 44], 'L', [84, 44], 'Q', [91, 44], [92, 53], 'L', [92, 80], 'Z'], W);
  s += path(['M', [73, 49], 'L', [85, 49], 'L', [87, 61], 'L', [73, 61], 'Z'], W);
  s += rect(86, 68, 5, 4, 1.5, DOT);
  // 3 wheels
  s += wheel(20, 82.5, 9) + wheel(41, 82.5, 9) + wheel(79, 82.5, 9) + ground();
  return s;
})();

// --- Road and car things ---------------------------------------------------

// 25. strada: road in perspective converging cleanly, shrinking dashed centre line, upward-fanning grass tufts low beside edges
S.strada = (() => {
  let s = '';
  // road edges converging cleanly into the distance (no horizon cap cutting across top)
  s += line(21, 92, 44, 24) + line(79, 92, 56, 24) + ground();
  // shrinking centre dashes
  s += line(50, 29, 50, 34) + line(50, 41, 50, 49) + line(50, 57, 50, 69) + line(50, 77, 50, 90);
  // 3-blade upward-fanning grass tufts rooted low beside road edges (outward-arching blades, middle blade <= sides)
  const tuft = (x, y) =>
    path(['M', [x, y], 'Q', [x - 1.5, y - 6], [x - 6, y - 9.5]]) +
    line(x, y, x, y - 8.5) +
    path(['M', [x, y], 'Q', [x + 1.5, y - 6], [x + 6, y - 9.5]]);
  s += thin(tuft(12.5, 91) + tuft(87.5, 91), 2.5);
  return s;
})();

// 26. semaforo: traffic light on pole, 3 circles + neat hoods, TOP light black with short rays
S.semaforo = (() => {
  let s = '';
  // pole
  s += rect(46, 72, 8, 20, 0, W);
  // neat compact side visors beside the 3 lamps
  for (const vy of [26, 44, 62]) {
    s += path(['M', [33, vy - 5], 'L', [28, vy - 3], 'L', [33, vy + 1]]) +
      path(['M', [67, vy - 5], 'L', [72, vy - 3], 'L', [67, vy + 1]]);
  }
  // main rounded vertical housing
  s += rect(33, 13, 34, 62, 9, W);
  // top light filled black + crisp symmetric rays (below y=18 so corners clear)
  s += circle(50, 26, 7, K);
  s += line(23, 22, 16, 19) + line(23, 29, 16, 31) + line(77, 22, 84, 19) + line(77, 29, 84, 31);
  // middle & bottom lights
  s += circle(50, 44, 7, W) + circle(50, 62, 7, W);
  s += line(24, GROUND, 76, GROUND);
  return s;
})();

// 27. strisce_pedonali: road in light perspective with horizontal zebra bars + kit child walking clearly across
S.strisce_pedonali = (() => {
  let s = '';
  // road edges in light perspective (lower half so child's upper body stands in clear white space)
  s += line(10, 92, 28, 52) + line(90, 92, 72, 52);
  // 4 thick outlined horizontal zebra bars running ACROSS the road, shrinking toward top
  s += rect(32, 55, 36, 4.2, 1, W);
  s += rect(27.5, 64, 45, 5, 1, W);
  s += rect(22.5, 74, 55, 6, 1, W);
  s += rect(17, 85, 66, 7, 1, W);
  // kit child walking cleanly across with feet on bar #2 (one leg forward, one back, arms swinging)
  s += person({ x: 49, y: 66.5, scale: 0.62, child: true, legs: 'walk', arms: 'swing', facing: 'right', expr: 'happy', hair: 'short' });
  return s;
})();

// 28. ruota: ONE car wheel in front view, tyre with subtle tread notches, rim circle, 5 bolt dots around hub
S.ruota = (() => {
  const cx = 50, cy = 50;
  let s = '';
  // 12 subtle tyre tread notches around circumference
  for (let i = 0; i < 12; i++) {
    const a = (i * 30) * DEG;
    const x1 = cx + Math.cos(a) * 34, y1 = cy + Math.sin(a) * 34;
    const x2 = cx + Math.cos(a) * 38.8, y2 = cy + Math.sin(a) * 38.8;
    s += line(x1, y1, x2, y2, 'stroke-width="5.5"');
  }
  // bold black rubber tyre + white rim + inner rim ring + center hub
  s += circle(cx, cy, 36.5, K);
  s += circle(cx, cy, 22, W) + thin(circle(cx, cy, 17), 2.4) + circle(cx, cy, 6, W);
  // 5 bolt dots around hub
  for (let i = 0; i < 5; i++) {
    const a = (-90 + i * 72) * DEG;
    s += circle(cx + Math.cos(a) * 11.5, cy + Math.sin(a) * 11.5, 2.3, DOT);
  }
  return s;
})();

// 29. casco: bicycle/sport helmet side view, 3 vent slots, visor peak, clean chin strap + buckle
S.casco = (() => {
  let s = '';
  // clean U chin strap curving under chin + ear divider strap + crisp centered buckle
  s += path(['M', [34, 57], 'Q', [36, 86], [52, 86], 'Q', [64, 86], [64, 57]]);
  s += line(50, 57, 42, 74);
  s += rect(45, 79, 12, 8, 2, W);
  // aerodynamic helmet shell + visor peak at right
  s += path([
    'M', [14, 54], 'C', [13, 30], [32, 21], [54, 22],
    'C', [72, 23], [84, 34], [85, 51], 'L', [92, 55],
    'Q', [92, 60], [82, 59], 'L', [22, 59], 'Q', [14, 59], [14, 54], 'Z',
  ], W);
  // lower trim rim
  s += path(['M', [16, 53], 'Q', [50, 51], [85, 53]]);
  // 3 bold aerodynamic vent slots
  s += path(['M', [24, 42], 'Q', [30, 34], [39, 32], 'Q', [35, 40], [28, 44], 'Z'], K);
  s += path(['M', [44, 34], 'Q', [54, 31], [64, 35], 'Q', [56, 39], [46, 39], 'Z'], K);
  s += path(['M', [66, 40], 'Q', [74, 40], [79, 46], 'Q', [72, 47], [66, 44], 'Z'], K);
  return s;
})();

// 30. cintura_di_sicurezza: kit child sitting in car seat, happy face, bold diagonal belt + buckle
S.cintura_di_sicurezza = (() => {
  let s = '';
  // car seat headrest + clean padded backrest (no cramped inner vertical lines)
  s += rect(29, 12, 42, 18, 7, W);
  s += line(40, 30, 40, 35) + line(60, 30, 60, 35);
  s += rect(17, 34, 66, 56, 12, W);
  // happy kit child sitting in car seat
  s += person({ x: 50, y: 94, scale: 1.0, child: true, arms: 'down', legs: 'stand', expr: 'happy', hair: 'short' });
  // seat bottom cushion masking lower legs so child sits snugly
  s += rect(14, 79, 72, 13, 5, W);
  // bold diagonal seatbelt strap from left shoulder to right hip (keeps child's arm crisp!)
  s += poly([[37, 56], [42, 53], [63, 75], [58, 78]], K);
  // lap belt segment across waist
  s += rect(36, 74, 24, 5.5, 2, K);
  // prominent seatbelt buckle rectangle at right hip
  s += rect(57, 69, 14, 12, 2.5, W) + rect(61.5, 73, 5, 4, 1, K);
  return s;
})();

// 31. benzina: fuel pump with display window, clean hose + upright nozzle, kit drop next to it
S.benzina = (() => {
  let s = '';
  // clean U-loop hose from lower side of pump to nozzle handle
  s += path(['M', [58, 62], 'C', [68, 62], [68, 84], [76, 84], 'C', [84, 84], [84, 72], [81, 61]]);
  // classic upright fuel nozzle hooked cleanly on the right side
  s += path(['M', [68, 46], 'L', [76, 46], 'L', [84, 57], 'L', [78, 61], 'L', [72, 52], 'L', [65, 52], 'Z'], W);
  s += line(68, 48, 59, 42);
  // pump base + tall body + display window
  s += rect(14, 84, 48, 8, 2, W);
  s += rect(18, 18, 40, 66, 5, W);
  s += rect(24, 25, 28, 16, 2.5, W);
  s += thin(line(29, 33, 47, 33), 2.5);
  // small fuel panel on lower front
  s += rect(26, 49, 24, 24, 3, W) + drop(38, 61, 13, { filled: false });
  // bold kit drop next to pump (below y=18 at top-right)
  s += drop(81, 29, 17, { filled: true });
  s += ground();
  return s;
})();

// 32. ponte: curved arch bridge spanning sloped riverbanks, simple railing, waves ONLY between banks
S.ponte = (() => {
  let s = '';
  const qpt = (p0, c, p1, t) => {
    const u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
  };
  // curved railing above deck (5 posts)
  const r0 = [10, 52], rc = [50, 19], r1p = [90, 52];
  const d0 = [8, 62], dc = [50, 29], d1 = [92, 62];
  s += path(['M', r0, 'Q', rc, r1p]);
  for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) {
    const top = qpt(r0, rc, r1p, t), bot = qpt(d0, dc, d1, t);
    s += line(top[0], top[1], bot[0], bot[1]);
  }
  // thick curved arch bridge band spanning bank to bank (abutments anchored into banks)
  s += path(['M', d0, 'Q', dc, d1, 'L', [86, 75], 'Q', [50, 41], [14, 75], 'Z'], W);
  // sloped riverbanks meeting bridge ends cleanly on both sides
  s += path(['M', [6, 63], 'Q', [16, 68], [25, 89], 'L', [6, 89], 'Z'], 'fill="#fff" stroke="none"');
  s += path(['M', [94, 63], 'Q', [84, 68], [75, 89], 'L', [94, 89], 'Z'], 'fill="#fff" stroke="none"');
  s += path(['M', [6, 63], 'Q', [16, 68], [25, 89]]) + path(['M', [94, 63], 'Q', [84, 68], [75, 89]]);
  // waves ONLY between the banks under the arch (x 27..73), never over masonry
  s += wave(79, 4.5, false, 27, 73) + wave(88, 4, false, 29, 71);
  return s;
})();

// 33. galleria: single wide hill/mountain silhouette, stone tunnel portal + dark mouth, white outlined road widening forward with black dashes
S.galleria = (() => {
  let s = '';
  // single wide hill silhouette with gentle peak (base cleanly at y=74)
  s += path(['M', [6, 74], 'Q', [20, 40], [43, 21], 'Q', [50, 16], [57, 21], 'Q', [80, 40], [94, 74], 'Z'], W);
  // tunnel stone portal frame at hill base
  s += path(['M', [26, 74], 'L', [26, 54], 'A', '24 20 0 0 1', [74, 54], 'L', [74, 74], 'Z'], W);
  // dark semicircular tunnel mouth
  s += path(['M', [32, 74], 'L', [32, 55], 'A', '18 15 0 0 1', [68, 55], 'L', [68, 74], 'Z'], K);
  // outlined white road outside the tunnel widening toward viewer (cleanly aligned at y=74)
  s += poly([[32, 74], [68, 74], [85, 92], [15, 92]], 'fill="#fff" stroke="none"');
  s += line(32, 74, 15, 92) + line(68, 74, 85, 92) + line(15, 92, 85, 92);
  // black dashed centre line on white road
  s += line(50, 77.5, 50, 82) + line(50, 86.5, 50, 91);
  return s;
})();

// --- Travel places ---------------------------------------------------------

// 34. fermata: bus stop pole + round sign with crisp tiny bus pictogram, small shelter roof + bench
S.fermata = (() => {
  let s = '';
  // shelter posts + flat roof
  s += line(14, 42, 14, 92) + line(52, 42, 52, 92);
  s += rect(8, 35, 50, 7, 2.5, W);
  // bench inside shelter
  s += rect(19, 73, 28, 5, 1.5, W) + line(23, 78, 23, 92) + line(43, 78, 43, 92);
  // bus stop pole + round sign on right
  s += line(76, 48, 76, 92);
  s += circle(76, 34, 15, W);
  // crisp tiny bus side-view pictogram (2 bolder white windows readable at 56px)
  s += rect(66, 28, 20, 10, 2, K);
  s += rect(68.5, 30, 6, 4.2, 0.5, 'fill="#fff" stroke="none"') +
    rect(77, 30, 6.5, 4.2, 0.5, 'fill="#fff" stroke="none"');
  s += circle(70, 39.5, 2.5, DOT) + circle(82, 39.5, 2.5, DOT);
  s += ground();
  return s;
})();

// 35. stazione: compact canopy on 2 posts with hanging clock, single platform line, rails in perspective with 4 shrinking sleepers
S.stazione = (() => {
  let s = '';
  // platform posts + diagonal brackets
  s += line(24, 26, 24, 52) + line(76, 26, 76, 52);
  s += line(24, 33, 31, 26) + line(76, 33, 69, 26);
  // compact flat canopy roof (y 20..26)
  s += rect(14, 20, 72, 6, 2, W);
  // round hanging clock under canopy (crisp thin hands readable at 56px)
  s += line(50, 26, 50, 29);
  s += circle(50, 38.5, 9.5, W);
  s += thin(line(50, 38.5, 50, 33) + line(50, 38.5, 55, 40.5), 2.5) + circle(50, 38.5, 1.5, DOT);
  // single clean platform line (not a thick box)
  s += line(10, 52, 90, 52);
  // 4 shrinking sleepers in perspective (drawn behind rails)
  const sleepers = [
    [35, 65, 59],
    [30, 70, 67],
    [23, 77, 77],
    [15, 85, 89],
  ];
  for (const [x1, x2, y] of sleepers) s += thin(line(x1, y, x2, y), 2.8);
  // two rails converging in perspective from (20,92)/(80,92) cleanly up to platform line (42,52)/(58,52)
  s += line(20, 92, 42, 52) + line(80, 92, 58, 52);
  return s;
})();

// 36. aeroporto: control tower at left + small plane taking off diagonally from dashed runway at right
S.aeroporto = (() => {
  let s = '';
  // control tower antenna + cab + tapered stem (left)
  s += line(25, 26, 25, 19);
  s += poly([[19, 92], [21, 46], [29, 46], [31, 92]]);
  s += poly([[12, 31], [38, 31], [33, 46], [17, 46]]);
  s += rect(10, 26, 30, 5, 2, W);
  s += thin(line(21, 31, 22, 46) + line(29, 31, 28, 46), 2.4);
  // clean sleek plane taking off diagonally up-right (kept clear of top-right corner)
  const pm = axis(68, 47, -28), PM = (segs, a = W) => path(mapS(pm, segs), a);
  s += PM(['M', [-20, 3], 'L', [-22, -9], 'L', [-15, -9], 'L', [-10, -2], 'L', [14, -2], 'Q', [22, -2], [22, 2], 'Q', [21, 5], [13, 5], 'L', [-20, 3], 'Z'], W);
  s += PM(['M', [-2, 3], 'L', [7, 3], 'L', [-4, 16], 'L', [-10, 16], 'Z'], W);
  // dashed runway along bottom-right
  s += line(40, 82, 94, 82) + line(6, 92, 94, 92);
  s += line(46, 87, 56, 87) + line(64, 87, 74, 87) + line(82, 87, 91, 87);
  return s;
})();

// 37. porto: striped lighthouse on quay at left, single bollard, curved rope across open water gap to boat at right
S.porto = (() => {
  let s = '';
  // symmetric lighthouse rays (kept clear of top-left corner)
  s += line(33, 24, 40, 21) + line(34, 29, 41, 29) + line(12, 24, 7, 22) + line(11, 29, 6, 29);
  // lighthouse lantern dome & room
  s += path(['M', [16, 25], 'Q', [22, 17], [28, 25], 'Z'], K);
  s += rect(17, 25, 10, 9, 1, W);
  // striped lighthouse tower
  s += poly([[14, 68], [17, 34], [27, 34], [30, 68]], W);
  s += poly([[16.2, 42.5], [27.8, 42.5], [28.5, 49.5], [15.5, 49.5]], K);
  s += poly([[14.8, 56], [29.2, 56], [29.8, 63], [14.2, 63]], K);
  // clean horizontal quay block (x 6..49, y 68) + crisp single T-bollard near edge
  s += rect(6, 68, 43, 16, 1.5, W);
  s += line(44.5, 68, 44.5, 59) + line(41, 59, 48, 59);
  // one curved mooring rope clearing the quay corner and dipping cleanly across open water gap to boat's bow
  s += thin(path(['M', [45.5, 62], 'Q', [53, 73], [60.5, 71.5]]), 2.6);
  // small boat floating to the right with clear 11px gap (hull x 60..91)
  s += path(['M', [60, 71], 'L', [91, 71], 'L', [86, 83], 'L', [65, 83], 'Z'], W);
  s += rect(71, 62, 12, 9, 2, W) + circle(77, 66.5, 1.8, DOT);
  // clean water wave below
  s += wave(83, 5.5, true);
  return s;
})();

// --- Travel things ---------------------------------------------------------

// 38. valigia: upright suitcase, extended telescopic handle, top & side handles, 2 straps, 2 small wheels
S.valigia = (() => {
  let s = '';
  // extended telescopic handle + small top grab handle
  s += line(40, 32, 40, 14) + line(60, 32, 60, 14) + rect(36, 11, 28, 6, 3, W);
  s += path(['M', [45, 32], 'Q', [45, 27], [50, 27], 'Q', [55, 27], [55, 32]]);
  // side carry handle (right)
  s += path(['M', [76, 48], 'L', [81, 48], 'Q', [84, 48], [84, 52], 'L', [84, 64], 'Q', [84, 68], [81, 68], 'L', [76, 68]]);
  // 2 small wheels touching GROUND=92
  s += circle(33, 88, 4, K) + circle(67, 88, 4, K);
  // upright suitcase body
  s += rect(24, 32, 52, 52, 7, W);
  // 2 bold vertical straps with neat buckle bands
  s += rect(35, 32, 6, 52, 0, W) + rect(59, 32, 6, 52, 0, W);
  s += line(33, 56, 43, 56) + line(57, 56, 67, 56);
  s += ground(14, 86);
  return s;
})();

// 39. biglietto: horizontal ticket with 2 half-circle side notches, dashed perforation stub, punched hole, 2 lines
S.biglietto = (() => {
  let s = '';
  // horizontal ticket with semicircular notches on left and right edges
  s += path([
    'M', [10, 28], 'L', [90, 28], 'L', [90, 42],
    'A', '8 8 0 0 0', [90, 58], 'L', [90, 72],
    'L', [10, 72], 'L', [10, 58],
    'A', '8 8 0 0 0', [10, 42], 'Z',
  ], W);
  // dashed perforation line near right end (stub)
  for (const py of [32, 41, 50, 59, 68]) s += line(66, py, 66, py + 3.5);
  // punched hole in stub
  s += circle(76, 50, 3.8, W);
  // small decorative star + 2 short text-like lines on main body
  s += star(28, 50, 7, { filled: true });
  s += line(40, 44, 58, 44) + line(40, 55, 54, 55);
  return s;
})();

// 40. mappa: folded in 3 zig-zag panels, road lines with side branch, start pin on panel 1, target dot on panel 3 (no X)
S.mappa = (() => {
  let s = '';
  // 3 zig-zag folded panels
  s += poly([[10, 28], [36, 20], [36, 76], [10, 84]], W);
  s += poly([[36, 20], [64, 28], [64, 84], [36, 76]], W);
  s += poly([[64, 28], [90, 20], [90, 76], [64, 84]], W);
  // thin secondary side-road branch across panel 2 so it reads as a road map
  s += thin(path(['M', [44, 24], 'Q', [49, 43], [50, 55], 'Q', [51, 68], [47, 79]]), 2.4);
  // solid main route crossing the panels from start pin to destination target
  s += path(['M', [23, 55], 'Q', [30, 62], [36, 60], 'Q', [50, 56], [64, 48], 'Q', [70, 48], [75, 55]]);
  // small location pin at start (panel 1)
  s += path(['M', [23, 53], 'Q', [16, 45], [16, 39], 'A', '7 7 0 1 1', [30, 39], 'Q', [30, 45], [23, 53], 'Z'], K);
  s += circle(23, 39, 2.6, 'fill="#fff" stroke="none"');
  // round target destination dot on panel 3 (distinct from treasure-map X)
  s += circle(77, 56, 5.2, W) + circle(77, 56, 2.1, DOT);
  return s;
})();

// --- Holiday places --------------------------------------------------------

// 41. spiaggia: sandy ground + sand dots, umbrella staying below y=20 at right, upright bucket + separate upright spade, wave at left
S.spiaggia = (() => {
  let s = '';
  // upright spade standing separately in the sand (drawn before sand mound so blade is visibly pushed into sand)
  s += line(48, 55, 48, 70) + line(44, 55, 52, 55);
  s += path(['M', [44, 69], 'L', [52, 69], 'L', [51, 79], 'Q', [48, 82], [45, 79], 'Z'], W);
  // sandy beach mound on right/center
  s += path(['M', [20, 92], 'Q', [38, 74], [94, 76], 'L', [94, 92], 'Z'], W);
  // small wave edge at left (mare style)
  s += wave(85, 5.5, true, 6, 34);
  // sand texture dots
  for (const [dx, dy] of [[48, 86], [61, 84], [74, 87], [85, 83], [89, 88]]) s += circle(dx, dy, 1.5, DOT);
  // striped beach umbrella tilted gently left so canopy stays well below y=20 in top-right corner
  const um = axis(63, 41, -8), UM = (segs, a = W) => path(mapS(um, segs), a);
  s += path(mapS(um, ['M', [0, 0], 'L', [0, 40]]), '');
  s += UM(['M', [-23, 4], 'C', [-22, -13], [-9, -18], [0, -18], 'C', [9, -18], [22, -13], [23, 4], 'Z'], W);
  // bold dark centre stripe + short finial
  s += UM(['M', [-8, 4], 'Q', [-7, -12], [0, -18], 'Q', [7, -12], [8, 4], 'Z'], K);
  s += UM(['M', [0, -18], 'L', [0, -21]], '');
  // upright bucket with rim & handle arc on left of sand (clearly separate from spade)
  s += poly([[22.5, 67.5], [37.5, 67.5], [35, 81], [25, 81]], W);
  s += line(21.5, 67.5, 38.5, 67.5);
  s += path(['M', [24, 67.5], 'Q', [30, 59], [36, 67.5]]);
  return s;
})();

// 42. montagna: two peaks with zig-zag snow caps + one small pine tree cleanly at foot (no peak lines intersecting)
S.montagna = (() => {
  let s = '';
  // smaller peak behind-right (snow cap starts cleanly right of front peak slope)
  s += poly([[44, 92], [72, 32], [94, 92]], W);
  s += polyline([[65, 51], [69, 55], [73, 50], [77, 55], [81, 51]]);
  // main big peak front-left
  s += poly([[8, 92], [43, 17], [78, 92]], W);
  s += polyline([[31, 43], [37, 48], [43, 42], [49, 48], [55, 43]]);
  // small pine tree standing cleanly at the foot with white fill and zero peak lines crossing it
  s += pine(28, GROUND, 26, 16);
  s += ground();
  return s;
})();

// 43. citta: skyline of 4 buildings of different heights with window grids on ground
S.citta = (() => {
  let s = '';
  const win = (x, y) => rect(x, y, 4.5, 5.5, 0.5, DOT);
  // building 1 (left, medium)
  s += rect(10, 46, 18, 46, 1, W);
  for (const wy of [53, 64, 75]) s += win(13.5, wy) + win(20.5, wy);
  // building 2 (tall centre-left + spire)
  s += line(39, 13, 39, 20) + rect(28, 20, 22, 72, 1, W);
  for (const wy of [27, 39, 51, 63, 75]) s += win(32.5, wy) + win(41.5, wy);
  // building 3 (medium-tall centre-right)
  s += rect(50, 35, 22, 57, 1, W);
  for (const wy of [42, 53, 64, 75]) s += win(54.5, wy) + win(63.5, wy);
  // building 4 (shorter right)
  s += rect(72, 54, 18, 38, 1, W);
  for (const wy of [61, 73]) s += win(75.5, wy) + win(82.5, wy);
  s += ground();
  return s;
})();

// 44. bosco: 3 trees (left pine, centre round tree, right pine) with clear bases + clean mushroom in foreground gap
S.bosco = (() => {
  let s = '';
  // left tall pine
  s += pine(21, GROUND, 62, 27);
  // right pine (shifted slightly right so mushroom sits in completely clear white space)
  s += pine(81, GROUND, 58, 23);
  // centre round-crown tree (slight crown overlap, clear trunk spacing)
  s += rect(43.5, 53, 6.5, 39, 0, W) + bumpy(46.8, 36, 16, 15, 8, 1.26);
  // clean mushroom in clear foreground gap (centred x=60.5, cap width 15, stem 6, nothing crossing it)
  s += rect(57.5, 83, 6, 9, 1.5, W);
  s += path(['M', [53, 83.5], 'C', [53, 72], [68, 72], [68, 83.5], 'Z'], W);
  s += circle(57.8, 78.5, 1.7, DOT) + circle(63.4, 77.5, 1.7, DOT);
  s += ground();
  return s;
})();

// 45. isola: small sand hump + ONE curved palm tree (5 balanced leaves), waves all around
S.isola = (() => {
  let s = '';
  // small sand hump rising out of the water
  s += path(['M', [22, 80], 'Q', [50, 56], [78, 80], 'Z'], W);
  s += circle(38, 72, 1.5, DOT) + circle(58, 73, 1.5, DOT) + circle(48, 76, 1.4, DOT);
  // curved palm trunk
  s += path(['M', [44, 69], 'Q', [45, 50], [52, 34], 'L', [58, 35], 'Q', [53, 52], [53, 69], 'Z'], W);
  s += thin(line(46, 58, 52, 57) + line(47, 48, 54, 47), 2.2);
  // 5 balanced drooping palm leaves radiating from crown (55, 33)
  const leaf = (x1, y1, cx, cy, x2, y2, cx2, cy2) =>
    path(['M', [x1, y1], 'Q', [cx, cy], [x2, y2], 'Q', [cx2, cy2], [x1, y1], 'Z'], W);
  s += leaf(55, 33, 35, 20, 21, 36, 37, 29); // lower-left
  s += leaf(55, 33, 39, 13, 28, 22, 43, 24); // upper-left
  s += leaf(55, 33, 56, 12, 68, 16, 60, 23); // top-right
  s += leaf(55, 33, 75, 19, 86, 35, 70, 29); // right
  s += leaf(55, 33, 72, 34, 79, 49, 65, 42); // lower-right
  // 2 tiny coconuts tucked under crown
  s += circle(51, 37.5, 2.7, K) + circle(57.5, 38.5, 2.7, K);
  // waves all around (mare style)
  s += wave(78, 6, true) + wave(89, 5.5, false);
  return s;
})();

// ─────────────────────────── entries ───────────────────────────

const N = (id, lemma, gender, extra = {}) => ({ id, lemma, pos: 'noun', category: 'vehicles', gender, svg: S[id], ...extra });

export default [
  // Sky
  N('aereo', 'aereo', 'm', { synonyms: ['aeroplano'], tags: ['volare', 'viaggio', 'cielo', 'aeroporto'] }),
  N('elicottero', 'elicottero', 'm', { tags: ['volare', 'elisoccorso', 'cielo', 'pale'] }),
  N('razzo', 'razzo', 'm', { tags: ['spazio', 'astronauta', 'volare', 'stelle'] }),

  // Road vehicles
  N('autobus', 'autobus', 'm', { invariable: true, synonyms: ['bus', 'pullman'], tags: ['scuolabus', 'fermata', 'viaggio'] }),
  N('tram', 'tram', 'm', { invariable: true, tags: ['binari', 'città', 'fermata'] }),
  // 'metro' is also tools/metro (il metro, the tape measure): the article's gender picks "la metro"
  N('metropolitana', 'metropolitana', 'f', { synonyms: ['metrò', 'metro'], tags: ['sottoterra', 'città', 'galleria'] }),
  N('taxi', 'taxi', 'm', { invariable: true, synonyms: ['tassì'], tags: ['macchina', 'città', 'autista'] }),
  N('camion', 'camion', 'm', { invariable: true, synonyms: ['camioncino'], tags: ['autocarro', 'giocattolo', 'trasportare'] }),
  N('furgone', 'furgone', 'm', { synonyms: ['furgoncino'], tags: ['consegna', 'pacco', 'trasportare'] }),
  N('camion_dei_pompieri', 'camion dei pompieri', 'm', { plural: 'camion dei pompieri', invariable: true, tags: ['pompiere', 'pompieri', 'fuoco', 'autopompa', 'scala', 'sirena'] }),
  N('macchina_della_polizia', 'macchina della polizia', 'f', { plural: 'macchine della polizia', synonyms: ['auto della polizia'], tags: ['polizia', 'poliziotto', 'carabinieri', 'sirena', 'volante'] }),
  N('camion_della_spazzatura', 'camion della spazzatura', 'm', { plural: 'camion della spazzatura', invariable: true, synonyms: ['camion dei rifiuti'], tags: ['spazzatura', 'rifiuti', 'netturbino', 'cassonetto'] }),

  // Two wheels and ride-on toys
  N('moto', 'moto', 'f', { invariable: true, synonyms: ['motocicletta'], tags: ['motore', 'casco', 'guidare'] }),
  N('motorino', 'motorino', 'm', { synonyms: ['scooter'], tags: ['vespa', 'casco', 'motore'] }),
  N('monopattino', 'monopattino', 'm', { tags: ['giocare', 'spingere', 'parco', 'ruote'] }),
  N('triciclo', 'triciclo', 'm', { plural: 'tricicli', tags: ['giocare', 'pedalare', 'ruote', 'bimbo'] }),

  // Water
  N('nave', 'nave', 'f', { tags: ['traghetto', 'mare', 'viaggio', 'porto', 'pirati'] }),
  N('barca', 'barca', 'f', { plural: 'barche', synonyms: ['barchetta'], tags: ['remi', 'mare', 'lago', 'pescare'] }),
  N('sottomarino', 'sottomarino', 'm', { synonyms: ['sommergibile'], tags: ['mare', "sott'acqua", 'periscopio', 'pesci'] }),

  // Farm and construction
  N('trattore', 'trattore', 'm', { tags: ['fattoria', 'campagna', 'contadino', 'giocattolo'] }),
  N('ruspa', 'ruspa', 'f', { tags: ['cantiere', 'terra', 'pala', 'bulldozer', 'giocattolo'] }),
  N('escavatore', 'escavatore', 'm', { tags: ['scavare', 'cantiere', 'terra', 'braccio', 'giocattolo'] }),
  N('gru', 'gru', 'f', { invariable: true, tags: ['cantiere', 'sollevare', 'gancio', 'costruire'] }),
  N('betoniera', 'betoniera', 'f', { synonyms: ['autobetoniera'], tags: ['cemento', 'cantiere', 'girare'] }),

  // Road and car things
  N('strada', 'strada', 'f', { tags: ['via', 'macchina', 'attraversare', 'città'] }),
  N('semaforo', 'semaforo', 'm', { tags: ['rosso', 'verde', 'giallo', 'strada', 'attraversare'] }),
  N('strisce_pedonali', 'strisce pedonali', 'f', { plural: 'strisce pedonali', invariable: true, countable: false, synonyms: ['strisce', 'striscia pedonale'], tags: ['zebre', 'attraversare', 'strada', 'semaforo'] }),
  N('ruota', 'ruota', 'f', { tags: ['gomma', 'macchina', 'bicicletta', 'girare'] }),
  N('casco', 'casco', 'm', { plural: 'caschi', tags: ['bicicletta', 'moto', 'monopattino', 'testa', 'sicurezza'] }),
  N('cintura_di_sicurezza', 'cintura di sicurezza', 'f', { plural: 'cinture di sicurezza', synonyms: ['cintura'], tags: ['cintura', 'macchina', 'seggiolino', 'allacciare', 'sicurezza'] }),
  N('benzina', 'benzina', 'f', { countable: false, tags: ['distributore', 'benzinaio', 'carburante', 'gasolio'] }),
  N('ponte', 'ponte', 'm', { tags: ['fiume', 'attraversare', 'strada', 'costruire'] }),
  N('galleria', 'galleria', 'f', { tags: ['tunnel', 'montagna', 'buio', 'treno', 'strada'] }),

  // Travel places
  N('fermata', 'fermata', 'f', { synonyms: ["fermata dell'autobus"], tags: ['autobus', 'tram', 'aspettare', 'pensilina'] }),
  N('stazione', 'stazione', 'f', { tags: ['treno', 'binari', 'viaggio', 'partire'] }),
  N('aeroporto', 'aeroporto', 'm', { tags: ['aereo', 'viaggio', 'partire', 'volare'] }),
  N('porto', 'porto', 'm', { tags: ['nave', 'barca', 'mare', 'faro'] }),

  // Travel things
  N('valigia', 'valigia', 'f', { plural: 'valigie', tags: ['trolley', 'viaggio', 'partire', 'vacanza', 'dimissione'] }),
  N('biglietto', 'biglietto', 'm', { tags: ['autobus', 'treno', 'cinema', 'pagare', 'viaggio'] }),
  N('mappa', 'mappa', 'f', { synonyms: ['cartina'], tags: ['strada', 'viaggio', 'tesoro', 'dove'] }),

  // Holiday places
  N('spiaggia', 'spiaggia', 'f', { plural: 'spiagge', tags: ['mare', 'sabbia', 'vacanza', 'estate', 'ombrellone', 'secchiello'] }),
  N('montagna', 'montagna', 'f', { tags: ['neve', 'vacanza', 'sciare', 'camminare'] }),
  N('citta', 'città', 'f', { invariable: true, tags: ['palazzo', 'strada', 'case', 'paese'] }),
  N('bosco', 'bosco', 'm', { plural: 'boschi', tags: ['foresta', 'alberi', 'fiaba', 'funghi', 'natura'] }),
  N('isola', 'isola', 'f', { tags: ['mare', 'palma', 'pirati', 'tesoro', 'vacanza'] }),
];
