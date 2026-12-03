// Category "fantasy" (Fantasia): fairy-tale characters, friendly creatures,
// magical objects & places, and sky/space symbols for stories and pretend play.
// Every drawing is original B&W line art built with the shared kit (./kit.js),
// keeping every creature friendly and smiling for children aged 4–12.
import {
  GROUND, STROKE, r1, path, circle, ellipse, line, polyline, rect,
  person, personPoints, head, hair, motionLines, thoughtBubble,
  star, sparkle, cross,
} from './kit.js';

const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';
const DEG = Math.PI / 180;

// ─────────────────────────── local helpers ───────────────────────────

/** Closed polygon through points. */
const poly = (pts, attrs = W) => path(['M', ...pts.flatMap((p, i) => (i ? ['L', p] : [p])), 'Z'], attrs);

/** Rotate markup around (cx, cy). */
const rot = (svg, a, cx, cy) => `<g transform="rotate(${r1(a)} ${r1(cx)} ${r1(cy)})">${svg}</g>`;

/** Local (u, v) axis mapper anchored at (ox, oy), rotated by deg degrees. */
function axis(ox, oy, deg) {
  const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG);
  return ([u, v]) => [ox + u * c - v * s, oy + u * s + v * c];
}
const mapS = (m, segs) => segs.map(s => (typeof s === 'string' ? s : m(s)));

/** Outlined limb tube (matches kit.js). */
function tube(pts, w) {
  return polyline(pts, `stroke-width="${r1(w + 2 * STROKE)}"`) + polyline(pts, `stroke="#fff" stroke-width="${r1(w)}"`);
}

/** Round hand dot (matches kit.js) so a hand grips over a prop. */
const handDot = (x, y, scale = 0.86, child = false) =>
  tube([[x, y], [x + 0.05, y]], Math.max(2.2, (child ? 3.6 : 4) * scale) * 1.45);

/** 5-point royal crown centred horizontally at cx, base at by, width w, height h. */
function crown5(cx, by, w, h, { jewels = true, bandDots = true } = {}) {
  const hw = w / 2;
  const bandH = h * 0.25;
  const pts = [
    [cx - hw * 0.86, by],
    [cx - hw, by - h * 0.82],
    [cx - hw * 0.56, by - h * 0.44],
    [cx - hw * 0.36, by - h * 0.94],
    [cx - hw * 0.16, by - h * 0.48],
    [cx, by - h],
    [cx + hw * 0.16, by - h * 0.48],
    [cx + hw * 0.36, by - h * 0.94],
    [cx + hw * 0.56, by - h * 0.44],
    [cx + hw, by - h * 0.82],
    [cx + hw * 0.86, by],
  ];
  let s = poly(pts, W);
  s += line(cx - hw * 0.88, by - bandH, cx + hw * 0.88, by - bandH);
  if (jewels) {
    const jr = Math.max(1.8, w * 0.052);
    for (const [tx, ty] of [pts[1], pts[3], pts[5], pts[7], pts[9]]) {
      s += circle(tx, ty - jr * 0.5, jr, K);
    }
  }
  if (bandDots) {
    const dr = Math.max(1.4, w * 0.042);
    for (const dx of [-hw * 0.48, 0, hw * 0.48]) {
      s += circle(cx + dx, by - bandH * 0.48, dr, DOT);
    }
  }
  return s;
}

/** Small 3-point crown / tiara centred horizontally at cx, base at by, width w, height h. */
function crown3(cx, by, w, h, { jewels = false } = {}) {
  const hw = w / 2;
  const pts = [
    [cx - hw * 0.88, by],
    [cx - hw, by - h * 0.78],
    [cx - hw * 0.44, by - h * 0.38],
    [cx, by - h],
    [cx + hw * 0.44, by - h * 0.38],
    [cx + hw, by - h * 0.78],
    [cx + hw * 0.88, by],
  ];
  let s = poly(pts, W);
  if (jewels) {
    const jr = Math.max(1.4, w * 0.07);
    s += circle(cx, by - h - jr * 0.4, jr, K);
  }
  return s;
}

/** Flat-bottomed puffy cloud, bottom centre at (cx, by), width w, height h. */
function flatCloud(cx, by, w, h) {
  const hw = w / 2;
  return path([
    'M', [cx - hw * 0.76, by],
    'C', [cx - hw * 1.06, by], [cx - hw * 1.04, by - h * 0.56], [cx - hw * 0.64, by - h * 0.56],
    'C', [cx - hw * 0.64, by - h * 0.96], [cx - hw * 0.18, by - h * 1.05], [cx - hw * 0.04, by - h * 0.82],
    'C', [cx + hw * 0.14, by - h * 1.08], [cx + hw * 0.62, by - h * 0.96], [cx + hw * 0.62, by - h * 0.56],
    'C', [cx + hw * 1.04, by - h * 0.56], [cx + hw * 1.06, by], [cx + hw * 0.76, by],
    'Z',
  ], W);
}

/** Upright straw broom with handle from (x, topY) to bristles at GROUND. */
function broom(x, topY, botY = GROUND) {
  const headY = botY - 22;
  let s = line(x, topY, x, headY + 2);
  // flared straw head
  s += path([
    'M', [x - 5, headY], 'L', [x + 5, headY],
    'L', [x + 12, botY], 'Q', [x, botY - 3], [x - 12, botY], 'Z',
  ], W);
  // binding band + bristle strokes
  s += rect(x - 6, headY - 2, 12, 4.5, 1.5, K);
  s += line(x - 4.5, headY + 6, x - 6.5, botY - 1) + line(x, headY + 6, x, botY - 1) + line(x + 4.5, headY + 6, x + 6.5, botY - 1);
  return s;
}

/** Symmetric pairs of rounded teardrop fairy wings behind shoulders at (cx, cy). */
function fairyWings(cx, cy, s = 1) {
  let out = '';
  for (const dir of [-1, 1]) {
    // lower smaller teardrop lobe
    out += path([
      'M', [cx + dir * 4 * s, cy + 4 * s],
      'C', [cx + dir * 18 * s, cy + 4 * s], [cx + dir * 28 * s, cy + 13 * s], [cx + dir * 23 * s, cy + 20 * s],
      'C', [cx + dir * 18 * s, cy + 26 * s], [cx + dir * 8 * s, cy + 17 * s], [cx + dir * 4 * s, cy + 10 * s], 'Z',
    ], W);
    // upper larger teardrop lobe (~16x18 units protruding clearly beyond shoulders)
    out += path([
      'M', [cx + dir * 4 * s, cy - 2 * s],
      'C', [cx + dir * 16 * s, cy - 20 * s], [cx + dir * 34 * s, cy - 15 * s], [cx + dir * 30 * s, cy + 1 * s],
      'C', [cx + dir * 27 * s, cy + 8 * s], [cx + dir * 13 * s, cy + 7 * s], [cx + dir * 4 * s, cy + 3 * s], 'Z',
    ], W);
  }
  return out;
}

/** Smooth wave line from x1 to x2 at y, n crests, amplitude amp. */
function wave(x1, x2, y, n = 4, amp = 3.5) {
  const step = (x2 - x1) / n;
  const segs = ['M', [x1, y]];
  for (let i = 0; i < n; i++) {
    const sx = x1 + i * step;
    segs.push('Q', [sx + step * 0.25, y - amp], [sx + step * 0.5, y]);
    segs.push('Q', [sx + step * 0.75, y + amp], [sx + step, y]);
  }
  return path(segs);
}

/** Crescent moon matching verbs_more.js S.sognare (filled black). */
function dreamMoon(cx, cy, r = 10) {
  const k = r / 10;
  return path([
    'M', [cx - 2 * k, cy - 9.5 * k],
    'A', `${r1(10 * k)} ${r1(10 * k)} 0 1 0`, [cx + 2 * k, cy + 9.5 * k],
    'A', `${r1(7.5 * k)} ${r1(7.5 * k)} 0 1 1`, [cx - 2 * k, cy - 9.5 * k], 'Z',
  ], K);
}

// ─────────────────────────── drawings ───────────────────────────

const ART = {};
const ART_F = {};

// --- Characters (pos: 'person') -------------------------------------------

// 1. fata: woman, long hair, skirt, symmetric pairs of fairy wings on BOTH sides, short wand with star tip
ART.fata = (() => {
  const o = { x: 39, scale: 0.86, facing: 'right', hair: 'long', extra: 'skirt', arms: ['offer', 'down'], expr: 'very-happy' };
  const p = personPoints(o);
  const hx = p.hand.front.x, hy = p.hand.front.y;
  const wx = hx + 16, wy = hy - 19;
  return fairyWings(p.chest.x, p.chest.y - 2, 0.9) +
    person(o) +
    line(hx, hy, wx, wy) +
    star(wx, wy, 8.5) +
    handDot(hx, hy, o.scale) +
    sparkle(wx - 7, wy - 15, 4.6) + sparkle(wx + 5, wy + 15, 4.4);
})();

// 2. mago / maga: tall pointed white hat with 2 crisp black stars inside cone, long robe, beard (m) / long hair (f), wand
function drawMago(fem) {
  const o = {
    x: 37, scale: 0.8, facing: 'right',
    hair: fem ? 'long' : 'short',
    extra: fem ? [] : ['beard'],
    arms: ['offer', 'down'],
    expr: 'happy',
  };
  const p = personPoints(o);
  const { x: cx, y: cy, r } = p.head;
  const s = p.scale;
  // crisp solid star without extra stroke bloat so small hat stars stay cleanly inside cone
  const hatStar = (sx, sy, sr) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (-90 + i * 36) * DEG;
      const rr = i % 2 ? sr * 0.44 : sr;
      pts.push([sx + Math.cos(a) * rr, sy + Math.sin(a) * rr]);
    }
    return poly(pts, DOT);
  };
  // long wizard robe covering torso & legs down near feet
  const shY = p.chest.y - 8 * s;
  const robe = path([
    'M', [cx - 11 * s, shY], 'L', [cx + 11 * s, shY],
    'L', [cx + 17 * s, GROUND - 4], 'Q', [cx, GROUND - 1], [cx - 17 * s, GROUND - 4], 'Z',
  ], W) + line(cx - 12 * s, p.hip.y - 3 * s, cx + 12 * s, p.hip.y - 3 * s);
  // tall pointed wizard hat (white-filled cone with 2 crisp well-spaced black stars fully inside)
  const by = cy - 0.68 * r;
  const tipY = 5.5;
  const hatH = by - tipY;
  const hat = path([
    'M', [cx - 1.56 * r, by + 0.08 * r],
    'L', [cx, tipY],
    'L', [cx + 1.56 * r, by + 0.08 * r],
    'Q', [cx, by - 0.25 * r], [cx - 1.56 * r, by + 0.08 * r], 'Z',
  ], W) +
    hatStar(cx - 4.0, by - hatH * 0.29, 3.7) +
    hatStar(cx + 1.8, by - hatH * 0.57, 3.1);
  const hx = p.hand.front.x, hy = p.hand.front.y;
  const wx = hx + 16, wy = hy - 15;
  return person({ ...o, prop: robe }) +
    hat +
    line(hx, hy, wx, wy) +
    star(wx, wy, 7.5, { filled: true }) +
    handDot(hx, hy, s) +
    sparkle(wx - 11, wy - 12, 5);
}
ART.mago = drawMago(false);
ART_F.mago = drawMago(true);

// 3. strega: friendly young smiling witch, wide-brim bent-tip hat (no stars), upright broom beside her
ART.strega = (() => {
  const o = { x: 36, scale: 0.84, facing: 'right', hair: 'long', extra: 'skirt', arms: ['out', 'down'], expr: 'very-happy' };
  const p = personPoints(o);
  const { x: cx, y: cy, r } = p.head;
  const bx = p.hand.front.x + 2;
  // wide-brim witch hat with bent/crooked tip (raised slightly above brows so smiling face breathes)
  const by = cy - 0.76 * r;
  const brim = path([
    'M', [cx - 1.98 * r, by + 0.16 * r],
    'Q', [cx, by - 0.34 * r], [cx + 1.98 * r, by + 0.16 * r],
    'Q', [cx, by + 0.3 * r], [cx - 1.98 * r, by + 0.16 * r], 'Z',
  ], K);
  const cone = path([
    'M', [cx - 1.02 * r, by],
    'Q', [cx - 0.78 * r, cy - 1.95 * r], [cx - 0.15 * r, cy - 2.45 * r],
    'Q', [cx + 0.42 * r, cy - 2.75 * r], [cx + 1.38 * r, cy - 1.98 * r],
    'Q', [cx + 0.65 * r, cy - 1.72 * r], [cx + 0.94 * r, by], 'Z',
  ], K);
  const band = path(['M', [cx - 0.96 * r, by - 0.14 * r], 'Q', [cx, by - 0.34 * r], [cx + 0.92 * r, by - 0.14 * r]], 'stroke="#fff" stroke-width="2.6"');
  return broom(bx, 24, GROUND) +
    person(o) +
    handDot(p.hand.front.x, p.hand.front.y, o.scale) +
    cone + brim + band;
})();

// 4. principe / principessa: young proportions, SMALL 3-point crown; short cape (m) / bell gown (f)
function drawPrincipe(fem) {
  const o = {
    x: 50, child: true, scale: 0.98,
    hair: fem ? 'long' : 'short',
    arms: fem ? ['hips', 'hips'] : ['down', 'down'],
    expr: 'happy',
  };
  const p = personPoints(o);
  const { x: cx, y: cy, r } = p.head;
  const s = p.scale;
  const shY = p.chest.y - 6 * s;
  let back = '', front = '';
  if (fem) {
    // long princess bell gown from waist down to near feet
    const waistY = p.hip.y - 5 * s;
    front = path([
      'M', [cx - 8.5 * s, waistY], 'L', [cx + 8.5 * s, waistY],
      'C', [cx + 16 * s, waistY + 8 * s], [cx + 21 * s, GROUND - 8], [cx + 20 * s, GROUND - 3],
      'Q', [cx, GROUND + 1], [cx - 20 * s, GROUND - 3],
      'C', [cx - 21 * s, GROUND - 8], [cx - 16 * s, waistY + 8 * s], [cx - 8.5 * s, waistY], 'Z',
    ], W) + line(cx - 9 * s, waistY, cx + 9 * s, waistY);
  } else {
    // short royal cape flaring cleanly behind shoulders + clasp dot at collar
    back = path([
      'M', [cx - 12 * s, shY + 2], 'L', [cx + 12 * s, shY + 2],
      'L', [cx + 24 * s, p.hip.y + 9 * s], 'Q', [cx, p.hip.y + 13 * s], [cx - 24 * s, p.hip.y + 9 * s], 'Z',
    ], W);
    front = circle(cx, shY + 3.5 * s, 2.3, K);
  }
  // small 3-point crown / tiara (clearly smaller than re's big 5-point crown)
  const cr = crown3(cx, cy - 0.88 * r, r * 1.25, r * 0.72, { jewels: true });
  return back + person({ ...o, prop: front }) + cr;
}
ART.principe = drawPrincipe(false);
ART_F.principe = drawPrincipe(true);

// 5. re / regina: adult, BIG 5-point crown, beard (m), long cape with dotted ermine trim / long dress (f)
function drawRe(fem) {
  const o = {
    x: 50, scale: 0.83,
    hair: fem ? 'long' : 'short',
    extra: fem ? [] : ['beard'],
    arms: 'down',
    expr: 'happy',
  };
  const p = personPoints(o);
  const { x: cx, y: cy, r } = p.head;
  const s = p.scale;
  const shY = p.chest.y - 8 * s;
  // long royal cape behind figure with dotted ermine hem trim
  const cape = path([
    'M', [cx - 13 * s, shY + 2], 'L', [cx + 13 * s, shY + 2],
    'L', [cx + 29 * s, GROUND - 3], 'Q', [cx, GROUND + 1], [cx - 29 * s, GROUND - 3], 'Z',
  ], W) +
    [-21, -13, 13, 21].map(dx => circle(cx + dx * s, GROUND - 8, 1.8, DOT)).join('') +
    [-19, 19].map(dx => circle(cx + dx * s, GROUND - 18, 1.8, DOT)).join('');
  // long royal dress for regina
  const dress = fem
    ? path([
      'M', [cx - 10 * s, p.hip.y - 5 * s], 'L', [cx + 10 * s, p.hip.y - 5 * s],
      'L', [cx + 16 * s, GROUND - 3], 'Q', [cx, GROUND], [cx - 16 * s, GROUND - 3], 'Z',
    ], W)
    : '';
  // BIG 5-point crown: wide & tall, safely inside y>=7 while clearly larger than principe's
  const cr = crown5(cx, cy - 0.66 * r, 34, 16.5, { jewels: true, bandDots: true });
  return cape + person({ ...o, prop: dress }) + cr;
}
ART.re = drawRe(false);
ART_F.re = drawRe(true);

// 6. cavaliere: child-proportioned knight, round helmet with visor UP + smiling face + plume, shield on front arm
ART.cavaliere = (() => {
  const o = { x: 39, child: true, scale: 0.96, facing: 'right', arms: ['offer', 'down'], hair: 'none', expr: 'happy' };
  const p = personPoints(o);
  const { x: cx, y: cy, r } = p.head;
  const s = p.scale;
  // plume flowing from helmet top-left
  const plume = path([
    'M', [cx - 0.1 * r, cy - 1.15 * r],
    'C', [cx - 0.9 * r, cy - 2.0 * r], [cx - 2.0 * r, cy - 1.4 * r], [cx - 1.85 * r, cy - 0.5 * r],
    'C', [cx - 1.35 * r, cy - 0.75 * r], [cx - 0.8 * r, cy - 1.15 * r], [cx - 0.25 * r, cy - 0.95 * r], 'Z',
  ], K);
  // round helmet shell covering top/back + raised visor bar above face
  const helmet = path([
    'M', [cx - 1.12 * r, cy + 0.55 * r],
    'C', [cx - 1.24 * r, cy - 1.42 * r], [cx + 1.2 * r, cy - 1.42 * r], [cx + 1.08 * r, cy - 0.22 * r],
    'Q', [cx + 0.2 * r, cy - 0.52 * r], [cx - 0.62 * r, cy - 0.22 * r],
    'L', [cx - 0.62 * r, cy + 0.55 * r], 'Z',
  ], W);
  const visor = path([
    'M', [cx - 0.7 * r, cy - 0.55 * r],
    'Q', [cx + 0.4 * r, cy - 1.25 * r], [cx + 1.38 * r, cy - 0.65 * r],
    'Q', [cx + 0.45 * r, cy - 0.55 * r], [cx - 0.7 * r, cy - 0.55 * r], 'Z',
  ], W);
  const armour = line(p.chest.x - 8 * s, p.chest.y + 4 * s, p.chest.x + 8 * s, p.chest.y + 4 * s);
  // heater shield cleanly overlapping front hand (star emblem, NEVER a cross)
  const sx = 72, sy = 60;
  const shield = path([
    'M', [sx - 14.5, sy - 16], 'L', [sx + 14.5, sy - 16],
    'L', [sx + 14.5, sy - 2], 'Q', [sx + 14.5, sy + 13], [sx, sy + 20],
    'Q', [sx - 14.5, sy + 13], [sx - 14.5, sy - 2], 'Z',
  ], W) + star(sx, sy - 1, 7.5, { filled: true });
  return plume + person({ ...o, prop: armour }) + helmet + visor + shield;
})();

// 7. pirata (m / f): smiling child pirate, tricorn hat, eye patch, striped shirt, spyglass (no sword/hook)
function drawPirata(fem) {
  const o = {
    x: 42, child: true, scale: 0.96, facing: 'right',
    hair: fem ? 'none' : 'short',
    arms: ['offer', 'down'],
    expr: 'happy',
  };
  const p = personPoints(o);
  const { x: cx, y: cy, r } = p.head;
  const s = p.scale;
  // bold flowing ponytail for pirata [f], clearly visible below the left hat brim
  const fHair = fem
    ? path([
      'M', [cx - 0.85 * r, cy - 0.1 * r],
      'C', [cx - 1.85 * r, cy - 0.25 * r], [cx - 2.1 * r, cy + 0.9 * r], [cx - 1.45 * r, cy + 1.55 * r],
      'C', [cx - 1.05 * r, cy + 1.05 * r], [cx - 0.95 * r, cy + 0.45 * r], [cx - 0.72 * r, cy + 0.15 * r], 'Z',
    ], K)
    : '';
  // striped pirate shirt lines across torso
  const stripes = [-4, 2, 8].map(dy => line(p.chest.x - 10 * s, p.chest.y + dy * s, p.chest.x + 10 * s, p.chest.y + dy * s)).join('');
  // tricorn pirate hat (distinct turned-up brim)
  const by = cy - 0.56 * r;
  const hat = path([
    'M', [cx - 1.65 * r, by - 0.1 * r],
    'Q', [cx - 1.0 * r, cy - 1.68 * r], [cx, cy - 1.78 * r],
    'Q', [cx + 1.0 * r, cy - 1.68 * r], [cx + 1.65 * r, by - 0.1 * r],
    'Q', [cx + 0.85 * r, by + 0.24 * r], [cx, by - 0.12 * r],
    'Q', [cx - 0.85 * r, by + 0.24 * r], [cx - 1.65 * r, by - 0.1 * r], 'Z',
  ], K) + circle(cx, cy - 1.18 * r, 2.2, 'fill="#fff" stroke="none"');
  // eye patch on the back eye; strap angles cleanly up to temple/hat so mouth stays 100% clear
  const ex = cx - 0.22 * r, ey = cy - 0.04 * r;
  const patch = path(['M', [cx - 0.95 * r, cy - 0.28 * r], 'L', [ex, ey], 'L', [cx + 0.82 * r, cy - 0.46 * r]], 'stroke-width="2.2"') +
    ellipse(ex, ey, 0.25 * r, 0.21 * r, K);
  // spyglass held in front hand pointing up-right
  const hx = p.hand.front.x, hy = p.hand.front.y;
  const m = axis(hx + 2, hy - 1, -24);
  const spyglass = path(mapS(m, [
    'M', [-4, -3.2], 'L', [19, -6], 'L', [19, 6], 'L', [-4, 3.2], 'Z',
  ]), W) + path(mapS(m, ['M', [6, -4.3], 'L', [6, 4.3], 'M', [13, -5.2], 'L', [13, 5.2]]));
  return fHair + person({ ...o, prop: stripes }) + hat + patch + spyglass + handDot(hx, hy, s, true);
}
ART.pirata = drawPirata(false);
ART_F.pirata = drawPirata(true);

// 8. supereroe / supereroina: child in flying pose (fist raised clearly above head), flowing horizontal cape from both shoulders, thin domino mask, star on chest, motionLines
function drawSupereroe(fem) {
  const o = {
    x: 56, y: 94, child: true, scale: 1.05, facing: 'right',
    legs: 'run',
    arms: ['up', 'swingback'],
    hair: fem ? 'ponytail' : 'short',
    expr: 'happy',
  };
  const p = personPoints(o);
  const { x: cx, y: cy, r } = p.head;
  const s = p.scale;
  const shY = p.chest.y - 6.5 * s;
  // flowing fabric cape attached to BOTH shoulders, streaming horizontally to the left in smooth wavy folds (tip at x~17)
  const cape = path([
    'M', [cx + 11 * s, shY + 1],
    'Q', [cx - 8 * s, shY - 2], [36, 49],
    'Q', [26, 46], [17, 49],
    'Q', [20, 56], [18, 62],
    'Q', [28, 66], [40, 62],
    'Q', [cx - 8 * s, p.hip.y - 4 * s], [cx - 3 * s, p.chest.y + 8 * s], 'Z',
  ], W) +
    path(['M', [43, 56], 'Q', [32, 53], [22, 57]], 'stroke-width="2.4"');
  // smoothly replace the short child 'up' forearm so one clean arm punches straight up above the head (fist safely inside x<=82)
  const fistX = cx + 19.5 * s, fistY = Math.max(15, p.top - 3.5);
  const armW = 3.6 * s;
  const armFix = circle(p.hand.front.x, p.hand.front.y, 7.2, 'fill="#fff" stroke="none"') +
    tube([[p.elbow.front.x, p.elbow.front.y], [fistX, fistY]], armW) +
    polyline([[cx + 12.2 * s, shY + 6.5 * s], [p.elbow.front.x, p.elbow.front.y], [fistX, fistY]], `stroke="#fff" stroke-width="${r1(armW)}"`) +
    handDot(fistX, fistY, s, true);
  // thin domino eye-mask (~0.28r tall, no stroke bloat) with clear white forehead gap below hair & large white eye holes
  const ey = cy - 0.04 * r, fx = cx + 0.14 * r;
  const domino = path([
    'M', [fx - 0.78 * r, ey - 0.14 * r],
    'Q', [fx - 0.36 * r, ey - 0.22 * r], [fx, ey - 0.1 * r],
    'Q', [fx + 0.36 * r, ey - 0.22 * r], [fx + 0.78 * r, ey - 0.14 * r],
    'Q', [fx + 0.84 * r, ey + 0.15 * r], [fx + 0.36 * r, ey + 0.17 * r],
    'Q', [fx, ey + 0.07 * r], [fx - 0.36 * r, ey + 0.17 * r],
    'Q', [fx - 0.84 * r, ey + 0.15 * r], [fx - 0.78 * r, ey - 0.14 * r], 'Z',
  ], DOT) +
    ellipse(fx - 0.35 * r, ey, 0.22 * r, 0.13 * r, 'fill="#fff" stroke="none"') +
    ellipse(fx + 0.35 * r, ey, 0.22 * r, 0.13 * r, 'fill="#fff" stroke="none"') +
    circle(fx - 0.33 * r, ey, 0.075 * r, DOT) +
    circle(fx + 0.37 * r, ey, 0.075 * r, DOT);
  // simple star emblem on chest
  const emblem = star(p.chest.x + 1, p.chest.y + 2, 4.6, { filled: true });
  // motion lines strictly to the left of the cape (clear gap from tip at x~17), well below y=20
  const motion = motionLines(12.5, 54, { dir: 'left', n: 3, len: 6.5, gap: 7 });
  return motion + cape + person({ ...o, prop: emblem }) + armFix + domino;
}
ART.supereroe = drawSupereroe(false);
ART_F.supereroe = drawSupereroe(true);

// 9. gigante / gigantessa: gentle smiling big adult filling full height next to a TINY crisp house at their feet
function drawGigante(fem) {
  const o = {
    x: 33, y: GROUND, scale: 1.02, facing: 'right',
    hair: fem ? 'long' : 'curly',
    extra: fem ? 'skirt' : [],
    arms: ['wave', 'down'],
    expr: 'happy',
  };
  // clean miniature house (airier than kit house at w=18 so interior stays crisp white at 56px)
  const hx = 78, hw = 11, wallH = 11, roofH = 10;
  const tinyHouse = path(['M', [hx - hw * 0.78, GROUND - wallH], 'L', [hx - hw * 0.78, GROUND], 'L', [hx + hw * 0.78, GROUND], 'L', [hx + hw * 0.78, GROUND - wallH], 'Z'], W) +
    path(['M', [hx - hw - 1.5, GROUND - wallH + 1.5], 'L', [hx, GROUND - wallH - roofH], 'L', [hx + hw + 1.5, GROUND - wallH + 1.5], 'Z'], W) +
    rect(hx - 2.4, GROUND - 6.5, 4.8, 6.5, 0.8, K);
  return person(o) + tinyHouse;
}
ART.gigante = drawGigante(false);
ART_F.gigante = drawGigante(true);

// 10. folletto: small sprite with pointy ears, leaf-shaped pointed hat, pointed shoes, cheeky grin, sparkle
ART.folletto = (() => {
  const o = { x: 45, y: GROUND, child: true, scale: 0.88, arms: ['wave', 'hip'], hair: 'short', expr: 'very-happy' };
  const p = personPoints(o);
  const { x: cx, y: cy, r } = p.head;
  const s = p.scale;
  // pointy elf ears sticking out cleanly
  const ears = path([
    'M', [cx - 0.9 * r, cy - 0.14 * r], 'L', [cx - 1.72 * r, cy - 0.42 * r], 'L', [cx - 0.85 * r, cy + 0.25 * r], 'Z',
    'M', [cx + 0.9 * r, cy - 0.14 * r], 'L', [cx + 1.72 * r, cy - 0.42 * r], 'L', [cx + 0.85 * r, cy + 0.25 * r], 'Z',
  ], W);
  // cleaner leaf-shaped pointed cap with smooth upturned band and curving leaf tip
  const by = cy - 0.62 * r;
  const hat = path([
    'M', [cx - 1.12 * r, by + 0.08 * r],
    'Q', [cx - 0.88 * r, cy - 2.05 * r], [cx + 0.55 * r, cy - 2.38 * r],
    'Q', [cx + 1.38 * r, cy - 2.28 * r], [cx + 1.62 * r, cy - 1.65 * r],
    'Q', [cx + 0.92 * r, cy - 1.6 * r], [cx + 1.12 * r, by + 0.08 * r],
    'Q', [cx, by - 0.28 * r], [cx - 1.12 * r, by + 0.08 * r], 'Z',
  ], W) + path(['M', [cx - 0.32 * r, by - 0.55 * r], 'Q', [cx + 0.4 * r, cy - 1.65 * r], [cx + 1.2 * r, cy - 1.85 * r]]);
  // pointed curled elf shoes at feet
  const fy = GROUND - 2.5;
  const shoes = path([
    'M', [cx - 9 * s, fy], 'Q', [cx - 17 * s, fy + 1], [cx - 18 * s, fy - 6 * s],
    'M', [cx + 9 * s, fy], 'Q', [cx + 17 * s, fy + 1], [cx + 18 * s, fy - 6 * s],
  ]);
  // zig-zag leaf tunic hem
  const tunic = path([
    'M', [cx - 10 * s, p.hip.y - 2 * s], 'L', [cx - 5 * s, p.hip.y + 4 * s],
    'L', [cx, p.hip.y - 1 * s], 'L', [cx + 5 * s, p.hip.y + 4 * s], 'L', [cx + 10 * s, p.hip.y - 2 * s],
  ], W);
  return ears + person({ ...o, prop: tunic }) + hat + shoes + sparkle(79, 28, 7);
})();

// 11. gnomo: short round figure with big WHITE beard, very TALL cone hat, and dotted mushroom beside him
ART.gnomo = (() => {
  let s = '';
  const gx = 34;
  // taller dotted-cap mushroom on the right (standing on GROUND)
  s += path(['M', [69, 65], 'L', [67, GROUND], 'L', [81, GROUND], 'L', [79, 65], 'Z'], W);
  s += path(['M', [57, 67], 'C', [57, 48], [91, 48], [91, 67], 'Z'], W);
  s += circle(66, 60, 2.7, K) + circle(74.5, 54.5, 3.1, K) + circle(83, 60.5, 2.5, K);
  // short round gnome boots & stubby body on GROUND
  s += ellipse(gx - 8, GROUND - 4, 6.5, 4.2, K) + ellipse(gx + 8, GROUND - 4, 6.5, 4.2, K);
  s += tube([[gx - 12, 63], [gx - 19, 73]], 3.8) + tube([[gx + 12, 63], [gx + 19, 73]], 3.8);
  s += path([
    'M', [gx - 14, 58], 'C', [gx - 18, 70], [gx - 16, 85], [gx - 11, 88],
    'L', [gx + 11, 88], 'C', [gx + 16, 85], [gx + 18, 70], [gx + 14, 58], 'Z',
  ], W);
  s += line(gx - 14, 77, gx + 14, 77) + rect(gx - 3.5, 74.5, 7, 5, 1, W);
  // friendly gnome head
  s += circle(gx, 49, 12.5, W);
  // big fluffy WHITE beard covering chin & chest
  s += path([
    'M', [gx - 12, 51],
    'C', [gx - 17, 61], [gx - 11, 75], [gx, 77],
    'C', [gx + 11, 75], [gx + 17, 61], [gx + 12, 51],
    'Q', [gx + 6, 56], [gx, 56], 'Q', [gx - 6, 56], [gx - 12, 51], 'Z',
  ], W);
  // happy eyes, button nose, cheerful smile with clear breathing room
  s += circle(gx - 4.6, 44.5, 1.8, DOT) + circle(gx + 4.6, 44.5, 1.8, DOT);
  s += circle(gx, 48.8, 2.7, W);
  s += path(['M', [gx - 4.2, 53.8], 'Q', [gx, 57.2], [gx + 4.2, 53.8]], 'stroke-width="2.6"');
  // very TALL pointed cone hat rising high above head
  s += path([
    'M', [gx - 13.5, 41], 'L', [gx, 9], 'L', [gx + 13.5, 41],
    'Q', [gx, 37], [gx - 13.5, 41], 'Z',
  ], W);
  return s;
})();

// 12. sirena: woman's head & torso with long hair, fish tail with forked fin, sitting on a rock + 2 wave lines
ART.sirena = (() => {
  let s = '';
  // smooth rounded rock sitting cleanly underneath her hip/tail bend
  s += path(['M', [11, 86], 'Q', [13, 66], [30, 66], 'Q', [45, 66], [49, 86], 'Z'], W);
  // long back hair behind head/shoulders
  const h = hair({ x: 35, y: 26, r: 12, style: 'long', side: 1 });
  s += h.back;
  // friendly waving arms
  s += tube([[28, 44], [19, 44], [15, 36]], 3.6) + tube([[43, 44], [52, 46], [58, 39]], 3.6);
  // torso curving gracefully into fish tail
  s += path([
    'M', [27, 40], 'Q', [35, 38], [43, 40],
    'L', [44, 56], 'C', [56, 56], [68, 62], [75, 52],
    'C', [79, 64], [74, 78], [52, 78],
    'C', [34, 78], [26, 70], [27, 56], 'Z',
  ], W);
  // forked fish tail fin at tip
  s += path([
    'M', [74, 54],
    'C', [73, 40], [82, 34], [91, 38],
    'Q', [85, 46], [82, 51],
    'Q', [87, 55], [92, 62],
    'C', [82, 66], [74, 62], [74, 54], 'Z',
  ], W);
  // waist seam + scale arcs
  s += path(['M', [27, 56], 'Q', [36, 61], [44, 56]]);
  s += path(['M', [44, 67], 'Q', [49, 71], [54, 67]]) + path(['M', [56, 68], 'Q', [61, 72], [66, 67]]);
  // friendly woman head
  s += head({ x: 35, y: 26, r: 12, expr: 'very-happy', hair: 'long', look: 0.1 });
  // 2 small wave lines at the bottom
  s += wave(10, 90, 86, 4, 3) + wave(22, 82, 92, 3, 2.5);
  return s;
})();

// 13. alieno / aliena: cute round alien with 2 ball-tipped antennae, 3 eyes, smile, small waving body (NOT boxy robot)
function drawAlieno(fem) {
  let s = '';
  // 2 curved antennae with balls on top
  s += path(['M', [40, 24], 'Q', [33, 14], [28, 13]]) + circle(27, 13, 4, K);
  s += path(['M', [60, 24], 'Q', [67, 14], [72, 13]]) + circle(73, 13, 4, K);
  // small waving tube arms & rounded legs on GROUND
  s += tube([[38, 63], [24, 58], [20, 47]], 3.8) + tube([[62, 63], [76, 58], [80, 47]], 3.8);
  s += tube([[43, 76], [41, 89], [36, 89]], 4.4) + tube([[57, 76], [59, 89], [64, 89]], 4.4);
  // small smooth pear-shaped body (zero boxes/rivets)
  s += path([
    'M', [42, 57], 'Q', [36, 68], [39, 77], 'Q', [50, 82], [61, 77], 'Q', [64, 68], [58, 57], 'Z',
  ], W);
  // big smooth oval alien head
  s += ellipse(50, 40, 23, 18, W);
  // 3 friendly oval eyes in gentle arc + wide happy smile
  s += ellipse(39, 39, 3.6, 4.6, K) + ellipse(50, 34, 3.4, 4.2, K) + ellipse(61, 39, 3.6, 4.6, K);
  s += circle(38, 37.5, 1.1, 'fill="#fff" stroke="none"') +
    circle(49, 32.8, 1.0, 'fill="#fff" stroke="none"') +
    circle(60, 37.5, 1.1, 'fill="#fff" stroke="none"');
  s += path(['M', [41, 48], 'Q', [50, 55], [59, 48]]);
  // feminine variant: crisp bow placed cleanly at base/mid of right antenna (no collision with ball tip)
  if (fem) {
    const bx = 64, by = 22;
    const wing = path([
      'M', [bx, by], 'L', [bx - 8, by - 5.5], 'L', [bx - 8, by + 5.5], 'Z',
      'M', [bx, by], 'L', [bx + 8, by - 5.5], 'L', [bx + 8, by + 5.5], 'Z',
    ], W);
    s += rot(wing + circle(bx, by, 2.3, K), 28, bx, by);
  }
  return s;
}
ART.alieno = drawAlieno(false);
ART_F.alieno = drawAlieno(true);

// 14. fantasma: cute sheet-ghost, rounded dome, wavy 3-scallop bottom edge, 2 oval eyes, smile, little arms out, outline only
ART.fantasma = (() => {
  const body = path([
    'M', [24, 52],
    'C', [12, 46], [11, 36], [22, 38],
    'C', [24, 21], [35, 14], [50, 14],
    'C', [65, 14], [76, 21], [78, 38],
    'C', [89, 36], [88, 46], [76, 52],
    'L', [76, 82],
    'Q', [67, 90], [59, 82],
    'Q', [50, 90], [41, 82],
    'Q', [33, 90], [24, 82], 'Z',
  ], W);
  const eyes = ellipse(41, 38, 4.2, 5.8, K) + ellipse(59, 38, 4.2, 5.8, K);
  const mouth = path(['M', [43, 52], 'Q', [50, 59], [57, 52]]);
  return body + eyes + mouth;
})();

// 15. mostro: funny round furry blob (zig-zag fur outline), big friendly eye, wide grin with 2 crisp tiny square teeth, stubby arms & legs
ART.mostro = (() => {
  let s = tube([[24, 54], [13, 47]], 5.5) + tube([[76, 54], [87, 47]], 5.5);
  s += tube([[39, 76], [37, 89], [32, 89]], 6) + tube([[61, 76], [63, 89], [68, 89]], 6);
  const cx = 50, cy = 50, n = 16, rOut = 32, rIn = 26;
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (-90 + i * 180 / n) * DEG;
    const rr = i % 2 === 0 ? rOut : rIn;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  s += poly(pts, W);
  s += circle(50, 40, 11.5, W) + circle(52, 40, 5.2, K) + circle(53.5, 38, 1.8, 'fill="#fff" stroke="none"');
  // wide joyful grin with 2 clearly separated tiny square teeth
  s += path(['M', [33, 58], 'Q', [50, 74], [67, 58], 'Q', [50, 62], [33, 58], 'Z'], K);
  s += rect(41.5, 59.5, 5.2, 5, 0.7, 'fill="#fff" stroke="currentColor" stroke-width="1.8"') +
    rect(53.3, 59.5, 5.2, 5, 0.7, 'fill="#fff" stroke="currentColor" stroke-width="1.8"');
  return s;
})();

// 16. Babbo Natale: bearded adult with large scalloped WHITE beard & white moustache, floppy pom-pom hat, belt, sack of presents
ART.babbo_natale = (() => {
  const o = { x: 37, y: GROUND, scale: 0.88, facing: 'right', hair: 'none', arms: ['offer', 'down'], expr: 'none' };
  const p = personPoints(o);
  const { x: cx, y: cy, r } = p.head;
  const s = p.scale;
  const fx = cx + 0.12 * r;
  // sack of presents beside him on the right with a clean wrapped gift peeking out
  const giftPeek = rect(67, 29, 15, 13, 1.5, W) + line(74.5, 29, 74.5, 42) +
    path(['M', [74.5, 29], 'Q', [68.5, 21.5], [70.5, 29], 'M', [74.5, 29], 'Q', [80.5, 21.5], [78.5, 29]]);
  const sack = giftPeek + path([
    'M', [64, 42], 'Q', [58, 56], [58, 72], 'Q', [58, 88], [74, 88],
    'Q', [90, 88], [90, 70], 'Q', [90, 54], [82, 42], 'Z',
  ], W) + line(63, 45, 83, 45);
  // wide Santa belt with buckle on coat torso
  const coatBelt = line(p.chest.x - 12 * s, p.hip.y - 3 * s, p.chest.x + 12 * s, p.hip.y - 3 * s, 'stroke-width="5.5"') +
    rect(p.chest.x - 4 * s, p.hip.y - 6 * s, 8 * s, 6 * s, 1, W);
  // large scalloped WHITE Santa beard hanging from cheeks down over upper chest to y~54 (3 bold rounded lobes)
  const beard = path([
    'M', [cx - 1.02 * r, cy + 0.12 * r],
    'C', [cx - 1.46 * r, cy + 0.9 * r], [cx - 1.38 * r, cy + 1.78 * r], [cx - 0.62 * r, cy + 1.8 * r],
    'Q', [cx, cy + 2.38 * r], [cx + 0.62 * r, cy + 1.8 * r],
    'C', [cx + 1.38 * r, cy + 1.78 * r], [cx + 1.46 * r, cy + 0.9 * r], [cx + 1.02 * r, cy + 0.12 * r],
    'Q', [cx + 0.55 * r, cy + 0.38 * r], [fx, cy + 0.34 * r],
    'Q', [cx - 0.55 * r, cy + 0.38 * r], [cx - 1.02 * r, cy + 0.12 * r], 'Z',
  ], W);
  // friendly dot eyes + white curled moustache + small gentle smile (no black mouth)
  const faceMarks = circle(fx - 0.36 * r, cy - 0.13 * r, 1.8, DOT) +
    circle(fx + 0.36 * r, cy - 0.13 * r, 1.8, DOT) +
    path(['M', [fx - 0.3 * r, cy + 0.74 * r], 'Q', [fx, cy + 0.98 * r], [fx + 0.3 * r, cy + 0.74 * r]], 'stroke-width="2.4"') +
    path([
      'M', [fx, cy + 0.34 * r],
      'Q', [fx - 0.36 * r, cy + 0.18 * r], [fx - 0.78 * r, cy + 0.44 * r],
      'Q', [fx - 0.56 * r, cy + 0.72 * r], [fx, cy + 0.52 * r],
      'Q', [fx + 0.56 * r, cy + 0.72 * r], [fx + 0.78 * r, cy + 0.44 * r],
      'Q', [fx + 0.36 * r, cy + 0.18 * r], [fx, cy + 0.34 * r], 'Z',
    ], `${W} stroke-width="2.4"`);
  // floppy Santa hat with white fur brim & pom-pom
  const by = cy - 0.58 * r;
  const hat = path([
    'M', [cx - 1.05 * r, by],
    'C', [cx - 0.8 * r, cy - 2.1 * r], [cx + 0.5 * r, cy - 2.2 * r], [cx + 1.35 * r, cy - 1.2 * r],
    'Q', [cx + 1.05 * r, cy - 0.9 * r], [cx + 1.05 * r, by], 'Z',
  ], K) +
    rect(cx - 1.15 * r, by - 0.22 * r, 2.3 * r, 0.48 * r, 0.24 * r, W) +
    circle(cx + 1.55 * r, cy - 1.15 * r, 0.38 * r, W);
  return sack + person({ ...o, prop: coatBelt }) + handDot(p.hand.front.x, p.hand.front.y, s) + beard + faceMarks + hat;
})();

// 17. Befana: kind old woman with triangular kerchief knotted under chin (open face), wide triangular patched shawl, broom + stocking directly on handle
ART.befana = (() => {
  const o = { x: 35, y: GROUND, scale: 0.86, facing: 'right', hair: 'none', extra: 'skirt', arms: ['out', 'down'], expr: 'happy' };
  const p = personPoints(o);
  const { x: cx, y: cy, r } = p.head;
  const s = p.scale;
  const bx = p.hand.front.x + 2;
  // triangular kerchief (pointed triangular peak on top, straighter sloping sides covering hair to jaw)
  const kerchiefBack = path([
    'M', [cx, cy - 1.66 * r],
    'L', [cx - 1.46 * r, cy + 0.25 * r],
    'Q', [cx - 1.2 * r, cy + 0.92 * r], [cx, cy + 1.15 * r],
    'Q', [cx + 1.2 * r, cy + 0.92 * r], [cx + 1.46 * r, cy + 0.25 * r],
    'Z',
  ], W);
  // open-forehead kerchief side edges meeting in a soft peak at top of hairline (NO closed ring) + crisp knot & dangling ends under chin
  const kerchiefFront = path([
    'M', [cx - 1.22 * r, cy + 0.42 * r],
    'Q', [cx - 0.92 * r, cy - 0.52 * r], [cx, cy - 0.92 * r],
    'Q', [cx + 0.92 * r, cy - 0.52 * r], [cx + 1.16 * r, cy + 0.38 * r],
  ], 'stroke-width="2.8"') +
    circle(cx + 0.05 * r, cy + 1.14 * r, 0.25 * r, W) +
    path([
      'M', [cx - 0.08 * r, cy + 1.32 * r], 'L', [cx - 0.48 * r, cy + 1.72 * r],
      'M', [cx + 0.18 * r, cy + 1.32 * r], 'L', [cx + 0.58 * r, cy + 1.72 * r],
    ], 'stroke-width="2.8"');
  // wide triangular shawl draped over BOTH shoulders, pointing to waist, with 1 small square patch on left side
  const shY = p.chest.y - 7 * s;
  const shawl = path([
    'M', [cx - 16.5 * s, shY + 5 * s],
    'Q', [cx - 15 * s, shY - 1 * s], [cx - 6 * s, shY - 1 * s],
    'L', [cx + 6 * s, shY - 1 * s],
    'Q', [cx + 15 * s, shY - 1 * s], [cx + 16.5 * s, shY + 5 * s],
    'L', [cx, p.hip.y + 3 * s], 'Z',
  ], W) + rect(cx - 9.8 * s, shY + 8.5 * s, 5.2 * s, 5.2 * s, 0.8, W);
  // stocking (calza) hanging directly from near the top of the broom handle (no crossbar)
  const calza = path([
    'M', [bx + 1, 29], 'L', [bx + 13, 29], 'L', [bx + 13, 46],
    'L', [bx + 20, 51], 'Q', [bx + 23, 57], [bx + 17, 60],
    'L', [bx + 5, 56], 'Q', [bx + 1, 53], [bx + 1, 47], 'Z',
  ], W) + rect(bx - 0.5, 26, 15, 5, 1.5, W);
  return kerchiefBack + broom(bx, 20, GROUND) + calza + person({ ...o, prop: shawl }) + kerchiefFront + handDot(p.hand.front.x, p.hand.front.y, s);
})();

// --- Creatures (pos: 'noun', tags include 'animale') ----------------------

// 18. drago: simplified chubby SMILING little dragon sitting, ONE clear bat wing, oval striped belly patch, arm above belly, blunt horns, curled spade tail, 3 smoke puffs
ART.drago = (() => {
  let s = '';
  // curled tail wrapping around bottom/left, ending in small heart/spade joined directly to the tail line
  s += path([
    'M', [33, 84], 'C', [19, 89], [9, 81], [13, 71],
    'Q', [16, 65], [20, 69], 'C', [18, 76], [23, 80], [33, 79], 'Z',
  ], W);
  s += path([
    'M', [14, 68], 'C', [8, 67], [8, 60], [13, 60],
    'L', [14.5, 56], 'L', [17, 60], 'C', [22, 61], [20, 68], [14, 68], 'Z',
  ], K);
  // ONE clear white-filled bat wing behind back: 3 rounded scallops on lower edge & 2 ribs
  s += path([
    'M', [39, 51], 'C', [30, 32], [18, 25], [10, 32],
    'Q', [17, 38], [18, 46],
    'Q', [24, 47], [26, 54],
    'Q', [32, 54], [38, 60], 'Z',
  ], W);
  s += line(36, 50, 18, 46, 'stroke-width="2.6"') + line(36, 52, 26, 54, 'stroke-width="2.6"');
  // 2 short blunt horns (rounded cones, not pointy ears), clear of top-right corner
  s += path(['M', [47, 26], 'Q', [44, 15], [49, 16], 'Q', [53, 17], [53, 25], 'Z'], W);
  s += path(['M', [56, 25], 'Q', [57, 14], [62, 16], 'Q', [65, 18], [62, 26], 'Z'], W);
  // chubby seated round dragon body + neck + friendly round snout
  s += path([
    'M', [30, 72], 'C', [30, 54], [41, 45], [47, 39],
    'C', [46, 29], [52, 23], [61, 24], 'L', [71, 27],
    'Q', [78, 29], [77, 36], 'Q', [76, 43], [67, 43],
    'L', [59, 43], 'C', [68, 52], [72, 65], [68, 79],
    'C', [64, 89], [53, 91], [41, 91], 'C', [31, 91], [30, 82], [30, 72], 'Z',
  ], W);
  // large oval belly patch centred on the front holding 3 horizontal stripes
  s += path([
    'M', [51, 56], 'C', [63, 55], [70, 64], [68, 77],
    'C', [66, 86], [56, 89], [48, 86], 'C', [43, 80], [44, 62], [51, 56], 'Z',
  ], W);
  s += line(47, 65, 67, 65, 'stroke-width="2.6"') +
    line(46, 73, 68, 73, 'stroke-width="2.6"') +
    line(48, 81, 65, 81, 'stroke-width="2.6"');
  // stubby arm as a small curve ABOVE the belly (never crossing stripes)
  s += path(['M', [52, 48], 'Q', [63, 47], [68, 51], 'Q', [69, 55], [63, 55], 'Q', [56, 54], [51, 53]], W);
  // sitting tucked hind leg on GROUND
  s += path(['M', [36, 74], 'Q', [32, 90], [48, 91], 'L', [54, 91], 'Q', [54, 85], [47, 85], 'Q', [46, 77], [41, 74]], W);
  // friendly eye, nostril, smiling mouth + 3 small smoke circles in front of nose (all strictly below y=18!)
  s += circle(58, 31, 2.4, DOT) + circle(72, 32, 1.4, DOT);
  s += path(['M', [60, 38], 'Q', [66, 41.5], [73, 37.5]]);
  s += circle(80, 34, 1.9, W) + circle(85, 30, 2.5, W) + circle(89, 24, 3.0, W);
  return s;
})();

// 19. unicorno: sturdy horse in side view facing right, bold wider SPIRAL HORN (x<=80), flowing curly mane & tail, happy smile, sparkle left of horn
ART.unicorno = (() => {
  let s = '';
  // flowing curly tail
  s += path([
    'M', [19, 55], 'C', [8, 53], [6, 65], [11, 72],
    'C', [7, 77], [10, 86], [17, 83],
    'C', [15, 76], [18, 68], [22, 64], 'Z',
  ], W) + path(['M', [12, 64], 'Q', [16, 66], [14, 73]]);
  // far sturdy legs standing on GROUND
  s += rect(27, 66, 6, 25, 2, W) + rect(53, 66, 6, 25, 2, W);
  // flowing wavy mane along arched neck
  s += path([
    'M', [51, 29], 'C', [38, 28], [37, 38], [44, 41],
    'C', [37, 43], [37, 51], [46, 52], 'L', [53, 50], 'Z',
  ], W);
  // robust horse body, arched neck & friendly head facing right
  s += path([
    'M', [19, 59], 'C', [19, 47], [34, 47], [48, 47],
    'C', [52, 39], [54, 30], [59, 28], 'Q', [64, 25], [70, 29],
    'L', [82, 37], 'Q', [86, 40], [83, 45], 'Q', [80, 48], [74, 46],
    'L', [65, 43], 'C', [65, 52], [65, 60], [63, 66],
    'Q', [60, 72], [50, 72], 'Q', [39, 71], [30, 72], 'Q', [18, 72], [19, 59], 'Z',
  ], W);
  // near sturdy legs standing on GROUND + hooves
  s += rect(21, 67, 6.5, 25, 2, W) + rect(47, 67, 6.5, 25, 2, W);
  s += line(21, 87, 27.5, 87) + line(47, 87, 53.5, 87);
  // small pointed ear angled cleanly back
  s += poly([[57, 29], [56, 21], [62, 27]], W);
  // bold wider SPIRAL HORN (base ~8 units, tip at (79, 14) so x<=80) with 3 crisp diagonal twist lines
  s += poly([[63, 29], [79, 14], [70.5, 34.5]], W);
  s += line(65.5, 27.5, 72, 30.8, 'stroke-width="2.3"') +
    line(69.5, 23.5, 74.5, 26.2, 'stroke-width="2.3"') +
    line(73.2, 19.6, 76.7, 21.5, 'stroke-width="2.3"');
  // happy closed-eye smile + nostril + smile
  s += path(['M', [67, 35], 'Q', [70, 32], [73, 35]]) +
    circle(80, 40, 1.4, DOT) +
    path(['M', [75, 44.5], 'Q', [79, 46], [82, 43]]);
  // small magic sparkle floating cleanly in open sky to the left of ear & horn
  s += sparkle(45, 20, 5.2);
  return s;
})();

// --- Fairy-tale objects and places (pos: 'noun') --------------------------

// 20. castello: front view, 2 round towers with cone roofs & flags (both flying right, well clear of corners), crenellated wall, portcullis gate on GROUND
ART.castello = (() => {
  let s = '';
  // both flags blowing gently right, well clear of top-left/top-right corners
  s += line(27, 27, 27, 16) + poly([[27, 16], [36, 19], [27, 22]], K);
  s += line(73, 27, 73, 16) + poly([[73, 16], [82, 19], [73, 22]], K);
  // crenellated middle wall
  s += path([
    'M', [35, 53], 'L', [35, 45], 'L', [42, 45], 'L', [42, 51],
    'L', [46, 51], 'L', [46, 45], 'L', [54, 45], 'L', [54, 51],
    'L', [58, 51], 'L', [58, 45], 'L', [65, 45], 'L', [65, 53],
    'L', [65, GROUND], 'L', [35, GROUND], 'Z',
  ], W);
  // two side towers + conical roofs
  s += rect(17, 45, 20, GROUND - 45, 1, W) + rect(63, 45, 20, GROUND - 45, 1, W);
  s += poly([[14, 46], [27, 25], [40, 46]], W) + poly([[60, 46], [73, 25], [86, 46]], W);
  // small arched tower windows
  s += path(['M', [24, 63], 'L', [24, 56], 'A', '3 3 0 0 1', [30, 56], 'L', [30, 63], 'Z'], K);
  s += path(['M', [70, 63], 'L', [70, 56], 'A', '3 3 0 0 1', [76, 56], 'L', [76, 63], 'Z'], K);
  // arched gate with portcullis grid
  s += path(['M', [41, GROUND], 'L', [41, 72], 'A', '9 9 0 0 1', [59, 72], 'L', [59, GROUND], 'Z'], W);
  s += line(47, 64, 47, GROUND) + line(53, 64, 53, GROUND) + line(41, 74, 59, 74) + line(41, 83, 59, 83);
  return s;
})();

// 21. corona: big 5-point crown, front view, round jewel on each point, band with 3 jewels (same family as re)
ART.corona = crown5(50, 77, 78, 48, { jewels: true, bandDots: true });

// 22. trono: tall front-view throne with arched back topped by small crown, armrests, cushion seat on GROUND (distinct from sedia)
ART.trono = (() => {
  let s = '';
  // small crown atop throne back
  s += crown3(50, 22, 22, 11, { jewels: true });
  // sturdy legs on GROUND
  s += rect(22, 70, 8, GROUND - 70, 1.5, W) + rect(70, 70, 8, GROUND - 70, 1.5, W);
  // tall arched backrest
  s += path([
    'M', [26, 62], 'L', [26, 36], 'C', [26, 20], [74, 20], [74, 36], 'L', [74, 62], 'Z',
  ], W);
  // inner velvet panel outline on backrest
  s += path([
    'M', [33, 58], 'L', [33, 38], 'C', [33, 28], [67, 28], [67, 38], 'L', [67, 58], 'Z',
  ], W);
  // plush cushion seat
  s += path(['M', [22, 62], 'Q', [50, 56], [78, 62], 'L', [78, 72], 'L', [22, 72], 'Z'], W);
  // ornate armrests on left and right
  s += path(['M', [16, 52], 'Q', [16, 47], [22, 47], 'Q', [28, 47], [28, 53], 'L', [28, 72], 'L', [20, 72], 'L', [20, 56], 'Q', [16, 56], [16, 52], 'Z'], W);
  s += path(['M', [84, 52], 'Q', [84, 47], [78, 47], 'Q', [72, 47], [72, 53], 'L', [72, 72], 'L', [80, 72], 'L', [80, 56], 'Q', [84, 56], [84, 52], 'Z'], W);
  return s;
})();

// 23. bacchetta_magica: diagonal stick (lower-left to upper-right) + big 5-point star at tip + 3 sparkles
ART.bacchetta_magica = (() => {
  const m = axis(44, 56, -45);
  const stick = path(mapS(m, ['M', [-38, -3.5], 'L', [26, -3.5], 'L', [26, 3.5], 'L', [-38, 3.5], 'Z']), W);
  return stick +
    star(66, 34, 18) +
    sparkle(42, 23, 7) + sparkle(82, 56, 6.5) + sparkle(54, 64, 5);
})();

// 24. magia: upside-down magician's TOP HAT (outline only, white fill, hat-band line), short straight burst rays & free-floating stars + sparkle
ART.magia = (() => {
  let s = '';
  // upside-down cylindrical crown (narrower than brim, slightly flared downward, white fill)
  s += path(['M', [34, 57], 'L', [29, 86], 'Q', [50, 91], [71, 86], 'L', [66, 57], 'Z'], W);
  // single horizontal hat-band line near the brim
  s += path(['M', [33, 66], 'Q', [50, 70], [67, 66]]);
  // flat wide brim ellipse at the top + crisp open top rim outline
  s += ellipse(50, 56.5, 29, 6.5, W) + ellipse(50, 56.5, 17, 2.8, W);
  // 4 short straight burst rays fanning out of the opening (clearly detached from brim & stars)
  s += line(36, 47.5, 31, 42.5) + line(45.5, 46, 43.5, 40) + line(54.5, 46, 56.5, 40) + line(64, 47.5, 69, 42.5);
  // 2 stars + 1 sparkle floating free above in a fan
  s += star(34, 28, 9) + star(66, 29, 8) + sparkle(50, 21, 6);
  return s;
})();

// 25. pozione: round-bottomed flask with cork, wavy liquid + 2 bubbles inside, 2 rising bubbles + sparkle (distinct from bottiglia/sciroppo)
ART.pozione = (() => {
  let s = '';
  // rising bubbles & sparkle above/beside neck
  s += circle(54, 14, 3.5, W) + circle(65, 22, 4.5, W) + sparkle(32, 24, 6);
  // tapered cork stopper
  s += poly([[43, 21], [57, 21], [55, 32], [45, 32]], W);
  // round-bottomed alchemy flask (bulb + slim neck)
  s += path([
    'M', [43, 32], 'L', [43, 45],
    'C', [28, 49], [23, 62], [25, 74],
    'C', [27, 85], [37, 91], [50, 91],
    'C', [63, 91], [73, 85], [75, 74],
    'C', [77, 62], [72, 49], [57, 45],
    'L', [57, 32], 'Z',
  ], W);
  // flared lip
  s += rect(39, 29, 22, 5.5, 2.5, W);
  // wavy liquid inside + 2 bubble circles
  s += path(['M', [26, 68], 'Q', [38, 63], [50, 68], 'Q', [62, 73], [74, 68]]);
  s += circle(41, 78, 3.6, W) + circle(56, 81, 2.8, W);
  return s;
})();

// 26. spada: TOY wooden sword, nearly vertical (~22° off vertical, tip around (66,12)) so plural copies sit side by side, blunt rounded tip, crossguard, pommel, 2 wood-grain lines
ART.spada = (() => {
  const m = axis(50, 51, -68), M = (segs, a = W) => path(mapS(m, segs), a);
  let s = '';
  // blunt rounded wooden blade
  s += M(['M', [-14, -7.5], 'L', [32, -7.5], 'Q', [43, -7.5], [43, 0], 'Q', [43, 7.5], [32, 7.5], 'L', [-14, 7.5], 'Z'], W);
  // 2 wood-grain lines on the blade so it reads unmistakably as wooden toy
  s += M(['M', [-4, -3], 'Q', [11, -4.5], [27, -2.5]], '');
  s += M(['M', [3, 3], 'Q', [18, 4.5], [33, 2.5]], '');
  // chunky wooden grip + round pommel
  s += M(['M', [-36, -5], 'L', [-15, -5], 'L', [-15, 5], 'L', [-36, 5], 'Z'], W);
  s += circle(...m([-39, 0]), 6.2, W);
  // thick rounded wooden crossguard
  s += M(['M', [-19, -19], 'Q', [-19, -23], [-14.5, -23], 'Q', [-10, -23], [-10, -19],
    'L', [-10, 19], 'Q', [-10, 23], [-14.5, 23], 'Q', [-19, 23], [-19, 19], 'Z'], W);
  return s;
})();

// 27. scudo: heater shield (flat top, pointed bottom) with big bold star emblem (NEVER a cross)
ART.scudo = (() => {
  let s = path([
    'M', [16, 16], 'Q', [50, 11], [84, 16],
    'L', [84, 48], 'C', [84, 72], [68, 84], [50, 91],
    'C', [32, 84], [16, 72], [16, 48], 'Z',
  ], W);
  // inner shield rim
  s += path([
    'M', [23, 23], 'Q', [50, 19], [77, 23],
    'L', [77, 47], 'C', [77, 67], [64, 77], [50, 83],
    'C', [36, 77], [23, 67], [23, 47], 'Z',
  ], W);
  s += star(50, 49, 17, { filled: true });
  return s;
})();

// 28. mantello: cape with stand-up curved collar & rounded shoulders, flaring in 3 folds, tied with a bow at the neck (distinct from a skirt!)
ART.mantello = (() => {
  // high curved collar rising behind the open neck
  let s = path(['M', [31, 27], 'Q', [30, 14], [50, 13], 'Q', [70, 14], [69, 27], 'Q', [50, 22], [31, 27], 'Z'], W);
  // sweeping shoulder yoke & billowing cape flaring into 3 folds
  s += path([
    'M', [31, 25], 'Q', [20, 30], [18, 42], 'L', [11, 82],
    'Q', [24, 91], [37, 83], 'Q', [50, 91], [63, 83], 'Q', [76, 91], [89, 82],
    'L', [82, 42], 'Q', [80, 30], [69, 25], 'Q', [50, 35], [31, 25], 'Z',
  ], W);
  // two graceful drape folds + open neck ribbon bow
  s += path(['M', [41, 35], 'Q', [39, 58], [37, 83]]) + path(['M', [59, 35], 'Q', [61, 58], [63, 83]]);
  s += path([
    'M', [50, 29], 'L', [39, 23], 'L', [39, 34], 'Z',
    'M', [50, 29], 'L', [61, 23], 'L', [61, 34], 'Z',
  ], K) + path(['M', [48, 31], 'L', [43, 41], 'M', [52, 31], 'L', [57, 41]]);
  return s;
})();

// 29. tesoro: open treasure chest with domed lid & metal bands, piled & spilling round coins, 2 sparkles
ART.tesoro = (() => {
  let s = '';
  // 2 sparkles floating cleanly above the domed lid
  s += sparkle(23, 16, 5.5) + sparkle(72, 16, 5.5);
  // open domed lid behind chest
  s += path([
    'M', [11, 52], 'L', [11, 36], 'C', [11, 19], [81, 19], [81, 36], 'L', [81, 52], 'Z',
  ], W);
  // lid metal bands
  s += line(28, 23, 28, 52) + line(64, 23, 64, 52);
  // 6 bold overlapping round coins overflowing the chest opening
  for (const [cx, cy] of [[27, 48], [39, 42], [53, 42], [65, 48], [35, 51], [57, 51]]) {
    s += circle(cx, cy, 6.8, W);
  }
  // front chest body
  s += rect(11, 53, 70, 35, 2, W);
  s += line(28, 53, 28, 88) + line(64, 53, 64, 88);
  // central lock plate + keyhole
  s += rect(39, 56, 14, 14, 2, W) + circle(46, 62, 2.3, DOT) + line(46, 64, 46, 67);
  // 2 spilled coins nestled neatly beside the bottom-right of the chest
  s += circle(82, 87.5, 4.6, W) + circle(89.5, 89, 4.2, W);
  return s;
})();

// 30. mappa_del_tesoro: parchment scroll with curled ends, winding dashed path to bold X, small mountain mark (distinct from folded vehicles/mappa)
ART.mappa_del_tesoro = (() => {
  let s = '';
  // main unrolled parchment sheet
  s += rect(18, 22, 64, 56, 2, W);
  // left & right rolled scroll cylinders
  s += path(['M', [18, 22], 'L', [13, 22], 'Q', [8, 22], [8, 28], 'L', [8, 72], 'Q', [8, 78], [14, 78], 'L', [18, 78], 'Z'], W);
  s += ellipse(13, 22, 5, 3.5, W) + ellipse(13, 78, 5, 3.5, W);
  s += path(['M', [82, 22], 'L', [87, 22], 'Q', [92, 22], [92, 28], 'L', [92, 72], 'Q', [92, 78], [86, 78], 'L', [82, 78], 'Z'], W);
  s += ellipse(87, 22, 5, 3.5, W) + ellipse(87, 78, 5, 3.5, W);
  // tiny mountain mark top-left of parchment
  s += polyline([[25, 42], [32, 31], [38, 40], [43, 33], [49, 42]]);
  // dashed winding path across scroll to bold X
  s += path(['M', [27, 65], 'Q', [37, 50], [48, 58], 'Q', [56, 64], [61, 52]], 'stroke-dasharray="5 5"');
  // bold X treasure mark on right
  s += cross(69, 46, 15, { bold: true });
  return s;
})();

// 31. nave_dei_pirati: side view wooden ship with curved hull, 2 square sails, flag with star (NO skull), waves at y≈88
ART.nave_dei_pirati = (() => {
  let s = '';
  // two masts
  s += line(36, 62, 36, 20) + line(62, 62, 62, 14);
  // crisp white flag with bold black star on mainmast (NO skull, stays clear of top-right corner!)
  s += poly([[62, 16], [81, 21.5], [62, 28]], W) + star(68.5, 22, 4.4, { filled: true });
  // 2 billowing square sails (distinct from vehicles/nave which has no sails)
  s += path(['M', [24, 28], 'Q', [38, 25], [47, 28], 'Q', [51, 41], [47, 54], 'Q', [36, 51], [24, 54], 'Q', [28, 41], [24, 28], 'Z'], W);
  s += path(['M', [51, 31], 'Q', [64, 28], [74, 31], 'Q', [78, 43], [74, 55], 'Q', [63, 52], [51, 55], 'Q', [55, 43], [51, 31], 'Z'], W);
  // wooden curved hull with raised stern & bowsprit
  s += line(82, 62, 92, 54);
  s += path([
    'M', [12, 56], 'L', [28, 56], 'L', [31, 63], 'L', [68, 63], 'L', [72, 58], 'L', [86, 58],
    'C', [84, 76], [74, 85], [64, 86], 'L', [28, 86], 'C', [18, 85], [13, 74], [12, 56], 'Z',
  ], W);
  // portholes along hull
  s += circle(37, 73, 3.2, W) + circle(50, 73, 3.2, W) + circle(63, 73, 3.2, W);
  // waves at waterline y≈88
  s += wave(8, 92, 88, 5, 3.2);
  return s;
})();

// 32. astronave: flying saucer — wide flat ellipse body, cockpit dome with round window, 3 rim light dots, 2 short motionLines (distinct from razzo)
ART.astronave = (() => {
  let s = '';
  // 2 short motion lines trailing left + 1 tiny star
  s += motionLines(19, 44, { dir: 'left', n: 2, len: 11, gap: 8 });
  s += star(79, 25, 5.5, { filled: true });
  // small lower hull cap
  s += path(['M', [34, 67], 'Q', [52, 77], [70, 67]], W);
  // glass cockpit dome on top + round window
  s += path(['M', [31, 50], 'C', [31, 25], [73, 25], [73, 50], 'Z'], W);
  s += circle(52, 39, 7, W);
  // wide flat saucer ellipse body
  s += ellipse(52, 56, 37, 13, W);
  // rim line + 3 light dots on the rim
  s += path(['M', [16, 56], 'Q', [52, 64], [88, 56]]);
  s += circle(32, 57.5, 3.2, K) + circle(52, 60, 3.2, K) + circle(72, 57.5, 3.2, K);
  return s;
})();

// 33. carrozza: fairy-tale pumpkin coach, round ribbed body, curved window, small crown on top, 2 airy spoked wheels on GROUND
ART.carrozza = (() => {
  let s = '';
  // small royal crown on top of coach
  s += crown3(50, 27, 20, 10, { jewels: true });
  // chassis bar
  s += path(['M', [16, 75], 'Q', [50, 81], [84, 75]]);
  // round pumpkin-shaped carriage body
  s += ellipse(50, 52, 30, 25, W);
  // curved pumpkin ribs
  s += path(['M', [38, 29], 'Q', [28, 52], [38, 75]]) + path(['M', [62, 29], 'Q', [72, 52], [62, 75]]);
  // arched coach window in centre
  s += path(['M', [41, 58], 'L', [41, 44], 'A', '9 9 0 0 1', [59, 44], 'L', [59, 58], 'Z'], W);
  // 2 big airy spoked wheels (6 spokes at lighter stroke so they stay open at 56px)
  for (const wx of [27, 73]) {
    s += circle(wx, 77, 14, W);
    for (let i = 0; i < 3; i++) {
      const a = (i * 60) * DEG;
      s += line(wx - Math.cos(a) * 14, 77 - Math.sin(a) * 14, wx + Math.cos(a) * 14, 77 + Math.sin(a) * 14, 'stroke-width="2.4"');
    }
    s += circle(wx, 77, 3.6, K);
  }
  return s;
})();

// 34. lampada_magica: low oil lamp with long spout & curled handle, swirl of magic smoke + 2 well-spaced sparkles (distinct from table lampada)
ART.lampada_magica = (() => {
  let s = '';
  // rising magic smoke swirl from spout (x=82, y=56)
  s += path(['M', [81, 53], 'C', [88, 42], [66, 38], [62, 28], 'C', [58, 19], [72, 13], [80, 19]]);
  s += sparkle(47, 24, 6.5) + sparkle(84, 34, 5.2);
  // pedestal base on GROUND
  s += path(['M', [32, 88], 'Q', [36, 80], [45, 79], 'L', [53, 79], 'Q', [62, 80], [66, 88], 'Z'], W);
  // curled handle on the left
  s += path(['M', [30, 62], 'C', [13, 56], [10, 74], [24, 75], 'Q', [28, 75], [30, 71]]);
  // low boat-shaped lamp bowl + long upturned spout pointing right
  s += path([
    'M', [28, 63], 'Q', [49, 59], [68, 62],
    'Q', [78, 62], [85, 55], 'Q', [82, 70], [66, 76],
    'Q', [50, 82], [34, 76], 'Q', [27, 72], [28, 63], 'Z',
  ], W);
  // domed lid + finial knob
  s += path(['M', [38, 61], 'Q', [49, 49], [60, 61], 'Z'], W) + circle(49, 50, 3, K);
  return s;
})();

// 35. tappeto_volante: flatter 3/4-view parallelogram rug with gentle single wave, 4 tassels on each short end, diamond centre, motionLines & 2 clouds below
ART.tappeto_volante = (() => {
  let s = '';
  // motion lines behind left end
  s += motionLines(19, 34, { dir: 'left', n: 2, len: 11, gap: 6 });
  // 2 small puffy clouds just below the carpet
  s += flatCloud(32, 79, 28, 14) + flatCloud(70, 77, 26, 13);
  // flatter 3/4-view flying carpet parallelogram with gentle single wave along its length
  s += path([
    'M', [22, 42], 'Q', [42, 37], [55, 41], 'Q', [69, 45], [86, 40],
    'L', [79, 55], 'Q', [62, 60], [48, 56], 'Q', [35, 52], [16, 57], 'Z',
  ], W);
  // diamond motif in the centre
  s += poly([[51, 43.5], [63, 48.5], [50, 53.5], [38, 48.5]], W);
  // 4 clear short tassels on each short end
  for (const t of [0.12, 0.38, 0.64, 0.9]) {
    const lx = 22 - 6 * t, ly = 42 + 15 * t;
    const rx = 86 - 7 * t, ry = 40 + 15 * t;
    s += line(lx, ly, lx - 5.5, ly + 1, 'stroke-width="2.6"') +
      line(rx, ry, rx + 5.5, ry - 1, 'stroke-width="2.6"');
  }
  return s;
})();

// 36. favola: OPEN book (things.js libro style) with a little fairytale castle silhouette & 2 stars rising out of the pages
ART.favola = (() => {
  let s = '';
  // little fairytale castle rising out of the open pages
  s += line(36, 26, 36, 17) + poly([[36, 17], [44, 20], [36, 23]], K);
  s += line(64, 26, 64, 17) + poly([[64, 17], [72, 20], [64, 23]], K);
  s += rect(41, 38, 18, 22, 0, W);
  s += rect(31, 34, 11, 26, 0, W) + rect(58, 34, 11, 26, 0, W);
  s += poly([[29, 34], [36.5, 23], [44, 34]], W) + poly([[56, 34], [63.5, 23], [71, 34]], W);
  s += path(['M', [46, 56], 'L', [46, 47], 'A', '4 4 0 0 1', [54, 47], 'L', [54, 56], 'Z'], K);
  // 2 stars flanking the castle
  s += star(20, 33, 6.5, { filled: true }) + star(80, 33, 6.5, { filled: true });
  // open book at bottom half (matches things.js libro curves, airy 1 line per page)
  s += path(['M', [10, 60], 'L', [10, 88], 'Q', [30, 84], [50, 91], 'Q', [70, 84], [90, 88], 'L', [90, 60]]);
  s += path(['M', [50, 58], 'Q', [34, 50], [14, 55], 'L', [14, 83], 'Q', [34, 78], [50, 86], 'Z'], W);
  s += path(['M', [50, 58], 'Q', [66, 50], [86, 55], 'L', [86, 83], 'Q', [66, 78], [50, 86], 'Z'], W);
  s += path(['M', [22, 70], 'Q', [33, 67], [43, 72]]) + path(['M', [57, 72], 'Q', [67, 67], [78, 70]]);
  return s;
})();

// 37. desiderio: child's head & shoulders with closed happy eyes, joined hands raised under chin, wishing on a shooting star (upper right)
ART.desiderio = (() => {
  let s = '';
  // bold shooting star at upper right (below y=18 corner)
  s += path(['M', [69, 32], 'Q', [58, 36], [49, 43]]) + path(['M', [73, 39], 'Q', [63, 43], [56, 49]]);
  s += star(77, 27, 10.5) + sparkle(61, 21, 5);
  // child's shoulders
  s += path(['M', [12, 92], 'Q', [14, 68], [34, 68], 'Q', [54, 68], [56, 92], 'Z'], W);
  // child's head (r=16 at x=34, y=49) with closed happy eyes & hopeful smile
  s += head({ x: 34, y: 49, r: 16, expr: 'none', hair: 'short' });
  s += path(['M', [26, 47.5], 'Q', [29.5, 43.5], [33, 47.5]]) +
    path(['M', [37, 47.5], 'Q', [40.5, 43.5], [44, 47.5]]) +
    path(['M', [30, 56], 'Q', [35, 60.5], [40, 56]]);
  // forearms rising symmetrically to two joined praying/wishing hands cleanly under the chin
  s += tube([[20, 91], [27, 81], [35, 76]], 4.2) + tube([[49, 91], [43, 81], [37, 76]], 4.2);
  s += path(['M', [31, 79], 'Q', [31, 66], [36, 65], 'Q', [41, 66], [41, 79], 'Q', [36, 82], [31, 79], 'Z'], W) +
    line(36, 66, 36, 78);
  return s;
})();

// 38. sogno: ONLY the dream cloud of verbs_more.js S.sognare (thoughtBubble + crescent moon + star + sparkle + trail down-left)
ART.sogno = thoughtBubble(55, 42, 76, 52, { tail: 'left' }) +
  dreamMoon(46, 42, 11.5) +
  star(68, 41, 9, { filled: true }) +
  sparkle(56, 28, 4.8);

// --- Sky and space (pos: 'noun') ------------------------------------------

// 39. stella: one big 5-point star centred, outline only (matches sole/luna family)
ART.stella = star(50, 52, 36);

// 40. stella_cadente: star at upper right + 3 trailing curved streak lines to lower left + 2 tiny sparkles
ART.stella_cadente = (() => {
  let s = '';
  // 3 trailing curved streak lines sweeping down-left
  s += path(['M', [56, 30], 'Q', [34, 42], [14, 62]]);
  s += path(['M', [60, 42], 'Q', [38, 56], [16, 79]]);
  s += path(['M', [66, 52], 'Q', [48, 66], [30, 86]]);
  // bold star at upper right (away from corner)
  s += star(70, 32, 18);
  // 2 tiny sparkles near trail
  s += sparkle(38, 33, 5.5) + sparkle(54, 72, 5);
  return s;
})();

// 41. arcobaleno: B&W ONLY — 4 concentric spaced arcs ending in 2 small clouds at bottom-left and bottom-right
ART.arcobaleno = (() => {
  const cy = 72;
  let s = '';
  for (const r of [38, 30, 22, 14]) {
    s += path(['M', [50 - r, cy], 'A', `${r} ${r} 0 0 1`, [50 + r, cy]]);
  }
  s += flatCloud(22, 82, 28, 17) + flatCloud(78, 82, 28, 17);
  return s;
})();

// 42. nuvola: one big puffy cloud with 4 bumps on top and a FLAT bottom line, no rain, no trail circles
ART.nuvola = flatCloud(50, 74, 78, 48);

// 43. pianeta: ringed planet (Saturn-style), back ring masked by planet with fill="#fff", front ring over, 2 small stars
ART.pianeta = (() => {
  const cx = 50, cy = 52, R = 22, rx = 40, ry = 12, ang = -22;
  // back arc of tilted ring
  const backRing = rot(path(['M', [cx - rx, cy], 'A', `${rx} ${ry} 0 0 1`, [cx + rx, cy]]), ang, cx, cy);
  // front arc of tilted ring
  const frontRing = rot(path(['M', [cx - rx, cy], 'A', `${rx} ${ry} 0 0 0`, [cx + rx, cy]]), ang, cx, cy);
  return backRing +
    circle(cx, cy, R, W) +
    frontRing +
    star(22, 24, 6, { filled: true }) +
    star(79, 79, 5.5, { filled: true });
})();

// 44. ala: classic angel/bird wing with lower-left root, arched leading edge (clear of top-right corner), 3 clear stepped rows of U-shaped feathers
ART.ala = (() => {
  let s = '';
  // Row 3 (back): 5 long primary feathers getting longer toward the upper-right tip
  s += path([
    'M', [19, 73],
    'C', [17, 46], [38, 22], [69, 21],
    'Q', [86, 20], [89, 27], 'Q', [90, 34], [73, 38],
    'Q', [87, 41], [84, 48], 'Q', [81, 55], [65, 54],
    'Q', [77, 59], [72, 65], 'Q', [67, 71], [54, 68],
    'Q', [63, 74], [57, 79], 'Q', [51, 83], [40, 78],
    'Q', [45, 85], [36, 87], 'Q', [24, 87], [19, 73], 'Z',
  ], W);
  // crisp feather separations between primaries
  s += line(57, 39, 73, 38, 'stroke-width="2.8"') +
    line(51, 53, 65, 54, 'stroke-width="2.8"') +
    line(42, 66, 54, 68, 'stroke-width="2.8"') +
    line(33, 74, 40, 78, 'stroke-width="2.8"');
  // Row 2 (middle): 4 medium U-shaped scalloped feathers overlapping the base of the primaries
  s += path([
    'M', [19, 72],
    'C', [17, 46], [38, 22], [69, 21],
    'Q', [69, 32], [60, 35],
    'Q', [62, 46], [51, 48],
    'Q', [52, 58], [41, 60],
    'Q', [42, 70], [31, 70],
    'Q', [24, 75], [19, 72], 'Z',
  ], W);
  // Row 1 (front): small rounded coverts hugging the leading arch, cleanly clear of the root
  s += path([
    'M', [20, 62],
    'C', [20, 42], [38, 22], [58, 22],
    'Q', [55, 31], [47, 33],
    'Q', [46, 43], [37, 45],
    'Q', [36, 54], [27, 56],
    'Q', [23, 62], [20, 62], 'Z',
  ], W);
  return s;
})();

// ─────────────────────────── entries ───────────────────────────

const P = (id, lemma, gender, meta = {}) => ({
  id, lemma, pos: 'person', category: 'fantasy', gender, svg: ART[id],
  ...(ART_F[id] ? { variants: [{ when: { gender: 'f' }, svg: ART_F[id] }] } : {}),
  ...meta,
});

const N = (id, lemma, gender, meta = {}) => ({
  id, lemma, pos: 'noun', category: 'fantasy', gender, svg: ART[id],
  ...meta,
});

export default [
  // characters
  P('fata', 'fata', 'f', { plural: 'fate', synonyms: ['fatina'], tags: ['magia', 'fiaba', 'ali'] }),
  P('mago', 'mago', 'm', { plural: 'maghi', feminine: 'maga', feminine_plural: 'maghe', tags: ['magia', 'stregone', 'fiaba'] }),
  P('strega', 'strega', 'f', { plural: 'streghe', synonyms: ['streghetta'], tags: ['magia', 'fiaba', 'scopa', 'halloween'] }),
  P('principe', 'principe', 'm', { plural: 'principi', feminine: 'principessa', feminine_plural: 'principesse', tags: ['fiaba', 'castello', 'corona'] }),
  P('re', 're', 'm', { invariable: true, feminine: 'regina', feminine_plural: 'regine', tags: ['fiaba', 'castello', 'corona', 'trono'] }),
  P('cavaliere', 'cavaliere', 'm', { plural: 'cavalieri', tags: ['castello', 'armatura', 'fiaba', 'scudo'] }),
  P('pirata', 'pirata', 'm', { plural: 'pirati', feminine: 'pirata', feminine_plural: 'pirate', tags: ['piratessa', 'nave', 'tesoro', 'mare'] }),
  P('supereroe', 'supereroe', 'm', { plural: 'supereroi', feminine: 'supereroina', feminine_plural: 'supereroine', synonyms: ['eroe'], tags: ['coraggio', 'forte', 'mantello', 'superpotere'] }),
  P('gigante', 'gigante', 'm', { plural: 'giganti', feminine: 'gigantessa', feminine_plural: 'gigantesse', tags: ['grande', 'fiaba'] }),
  P('folletto', 'folletto', 'm', { plural: 'folletti', synonyms: ['elfo'], tags: ['fiaba', 'bosco', 'piccolo'] }),
  P('gnomo', 'gnomo', 'm', { plural: 'gnomi', tags: ['fiaba', 'bosco', 'giardino', 'fungo'] }),
  P('sirena', 'sirena', 'f', { plural: 'sirene', tags: ['mare', 'fiaba', 'pesce'] }),
  P('alieno', 'alieno', 'm', { plural: 'alieni', feminine: 'aliena', feminine_plural: 'aliene', synonyms: ['marziano', 'extraterrestre'], tags: ['spazio', 'astronave', 'pianeta'] }),
  P('fantasma', 'fantasma', 'm', { plural: 'fantasmi', synonyms: ['fantasmino'], tags: ['halloween', 'lenzuolo', 'gioco'] }),
  P('mostro', 'mostro', 'm', { plural: 'mostri', synonyms: ['mostriciattolo'], tags: ['paura', 'gioco'] }),
  P('babbo_natale', 'Babbo Natale', 'm', { invariable: true, tags: ['natale', 'regali', 'renne', 'slitta'] }),
  P('befana', 'Befana', 'f', { plural: 'befane', tags: ['epifania', 'calza', '6 gennaio', 'scopa'] }),

  // friendly creatures
  N('drago', 'drago', 'm', { plural: 'draghi', synonyms: ['draghetto'], tags: ['animale', 'fiaba', 'castello', 'ali'] }),
  N('unicorno', 'unicorno', 'm', { plural: 'unicorni', tags: ['animale', 'fiaba', 'cavallo', 'arcobaleno'] }),

  // fairy-tale objects & places
  N('castello', 'castello', 'm', { plural: 'castelli', tags: ['fiaba', 're', 'principessa', 'castello di sabbia'] }),
  N('corona', 'corona', 'f', { plural: 'corone', tags: ['re', 'regina', 'principessa', 'travestimento'] }),
  N('trono', 'trono', 'm', { plural: 'troni', tags: ['re', 'regina', 'castello', 'sedere'] }),
  N('bacchetta_magica', 'bacchetta magica', 'f', { plural: 'bacchette magiche', synonyms: ['bacchetta'], tags: ['magia', 'fata', 'mago', 'incantesimo'] }),
  N('magia', 'magia', 'f', { plural: 'magie', tags: ['incantesimo', 'magico', 'mago', 'trucco'] }),
  N('pozione', 'pozione', 'f', { plural: 'pozioni', tags: ['pozione magica', 'magia', 'medicina', 'mago'] }),
  N('spada', 'spada', 'f', { plural: 'spade', tags: ['giocattolo', 'cavaliere', 'spada di legno', 'gioco'] }),
  N('scudo', 'scudo', 'm', { plural: 'scudi', tags: ['cavaliere', 'proteggere', 'coraggio'] }),
  N('mantello', 'mantello', 'm', { plural: 'mantelli', tags: ['supereroe', 'mago', 'travestimento', 'vestiti'] }),
  N('tesoro', 'tesoro', 'm', { plural: 'tesori', synonyms: ['forziere'], tags: ['pirata', 'caccia al tesoro', 'monete', 'gioco'] }),
  N('mappa_del_tesoro', 'mappa del tesoro', 'f', { plural: 'mappe del tesoro', tags: ['mappa', 'pirata', 'tesoro', 'caccia al tesoro'] }),
  N('nave_dei_pirati', 'nave dei pirati', 'f', { plural: 'navi dei pirati', tags: ['veliero', 'pirata', 'mare', 'nave'] }),
  N('astronave', 'astronave', 'f', { plural: 'astronavi', synonyms: ['navicella'], tags: ['spazio', 'alieno', 'disco volante', 'ufo', 'razzo'] }),
  N('carrozza', 'carrozza', 'f', { plural: 'carrozze', tags: ['principessa', 'fiaba', 'cavallo', 'cenerentola'] }),
  N('lampada_magica', 'lampada magica', 'f', { plural: 'lampade magiche', tags: ['genio', 'genio della lampada', 'desiderio', 'magia'] }),
  N('tappeto_volante', 'tappeto volante', 'm', { plural: 'tappeti volanti', tags: ['volare', 'magia', 'fiaba'] }),
  N('favola', 'favola', 'f', { plural: 'favole', synonyms: ['fiaba', 'favoletta', 'storia', 'storiella'], tags: ["c'era una volta", 'libro', 'leggere', 'raccontare'] }),
  N('desiderio', 'desiderio', 'm', { plural: 'desideri', tags: ['stella cadente', 'compleanno', 'sperare', 'sogno'] }),
  N('sogno', 'sogno', 'm', { plural: 'sogni', tags: ['dormire', 'notte', 'sognare', 'brutto sogno', 'incubo'] }),

  // sky & space
  N('stella', 'stella', 'f', { plural: 'stelle', synonyms: ['stellina'], tags: ['cielo', 'notte', 'brava'] }),
  N('stella_cadente', 'stella cadente', 'f', { plural: 'stelle cadenti', tags: ['desiderio', 'cielo', 'notte'] }),
  N('arcobaleno', 'arcobaleno', 'm', { plural: 'arcobaleni', tags: ['cielo', 'pioggia', 'colori', 'andrà tutto bene'] }),
  N('nuvola', 'nuvola', 'f', { plural: 'nuvole', synonyms: ['nuvoletta'], tags: ['cielo', 'tempo', 'pioggia'] }),
  N('pianeta', 'pianeta', 'm', { plural: 'pianeti', tags: ['spazio', 'cielo', 'terra', 'saturno'] }),
  N('ala', 'ala', 'f', { plural: 'ali', tags: ['volare', 'uccello', 'fata', 'angelo', 'aereo'] }),
];
