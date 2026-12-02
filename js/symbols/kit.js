/**
 * Quaderno CAA — shared drawing kit ("art direction" for every symbol).
 *
 * Every function returns INNER SVG markup (a string) for the 0..100 viewBox
 * wrapped by base.js (`fill="none" stroke="currentColor" stroke-width="3.5"`,
 * round caps and joins). Nothing here touches the DOM, so it runs in Node too.
 *
 * ─────────────────────────────── STYLE GUIDE ───────────────────────────────
 * 1. LINE. One line weight: the inherited 3.5. Never scale with
 *    `transform="scale()"` (it would thin/thicken the line); every helper
 *    takes x/y/size/scale and computes coordinates instead. The only other
 *    widths are produced internally (limb "tubes", small faces) and are
 *    designed so the *visible* outline is still 3.5.
 * 2. FILLS. Only black (`fill="currentColor"`) for small solid masses (hair,
 *    pupils, open mouths, wheels' hubs) and white (`fill="#fff"`) to mask what
 *    is behind a shape. No colour, no grey, no gradients, no text (single
 *    glyphs like "H" or "?" are drawn as strokes).
 * 3. PEOPLE. Always use person()/head(). Round head, floating slightly above
 *    rounded white torso (no neck line), limbs are outlined "tubes", hands
 *    are the rounded tube ends (no fingers, except pointing/palm).
 *      - adult  (scale 1): 84 units tall, head radius 13, shoulders 29 wide.
 *      - child  (scale 1): 68 units tall, head radius 14.5 → a child next to
 *        an adult at the SAME scale is automatically the right size.
 *      - a lone person filling a symbol: adult scale 1, child scale 1.2
 *        (x:50, y:GROUND).
 *      - person + object: person scale ~0.8 at x≈30-34, object on the right
 *        half (x 58..92); the person faces the object (`facing:'right'`).
 *        Use personPoints(sameOpts) to get the exact hand/head/seat points
 *        and put objects there (pass them as `prop` to draw them under the
 *        front hand so the hand "grips" them).
 *      - two people: scale 0.78-0.85, x = 30 and 70, facing each other
 *        ('right' then 'left'); adult+child: adult at 32, child at 72, same
 *        scale (~0.92). Three or more: group() (children scale ~0.78).
 *      - lying (bed, sleep, ill): bed({patient:{expr:'sick', child:true}}) or
 *        person({legs:'lie', y: mattressY}) — the head goes left when facing 'right'.
 *      - see the composition examples at the end of `preview` (ex_*).
 * 4. GROUND. Feet, chair legs, wheels, house bases… sit on GROUND = 92 (path
 *    coordinate of a ground-touching line). Keep everything inside ~6..94;
 *    leave the top-left / top-right corners (x<18 or x>82 with y<18) as
 *    light as possible: the renderer puts tense arrows there.
 * 5. FACES are friendly and simple: dot eyes, one-line mouth. Expressions
 *    use eyebrows + mouth + one "emanata" mark (tears, sweat, zzz, pain marks)
 *    at most. Big feeling faces: head({x:50, y:50, r:38, expr}).
 * 6. ACTION/GRAMMAR. Motion = motionLines(), sound = soundWaves(), speech =
 *    speechBubble(), direction = arrow()/curvedArrow(). Do NOT draw tense
 *    arrows, plural copies or red bars: render.js adds those.
 * 7. NO borrowed imagery: no red-cross emblem (protected), no logos, nothing
 *    traced from Widgit/ARASAAC/PCS/Mulberry. Hospital = hospitalSign() ('H').
 *
 * ──────────────────────────────── SIGNATURES ────────────────────────────────
 *   GROUND = 92, STROKE = 3.5, EXPRESSIONS, ARM_POSES, LEG_POSES, HAIR_STYLES, EXTRAS
 *   person({x=50, y=GROUND, scale=1, child=false, arms='down', legs='stand',
 *           expr='happy', hair='short', extra=[], facing='front', prop='', look})
 *   personPoints(sameOpts) → {head:{x,y,r}, hand:{front,back}, chest, belly,
 *                              hip, top, ground, seat?, feet}
 *   head({x=50, y=50, r=38, expr='happy', hair='none', extra=[], look=0, side=1})
 *   face({x=50, y=50, r=38, expr='happy', look=0})      (white circle + features)
 *   features({x, y, r, expr, look}) · hair({x, y, r, style, side}) → {back, front}
 *     extras on heads: cap glasses beard moustache mask bow; on bodies: coat skirt
 *     pyjamas stethoscope. `extra` accepts an array or a space-separated string.
 *     arms: a pose name or [frontArm, backArm] using the single-arm names
 *     down up out wave point reach hold hug belly hip head mouth ear chin eyes
 *     cross shrug stop swing swingback offer.
 *   hand({x=50, y=50, size=60, kind='open'|'point'|'thumb'|'fist'|'palmup', rot=0, flip=false})
 *   arrow(x1, y1, x2, y2, {head='end'|'both'|'none', size=9, filled=false})
 *   curvedArrow(x1, y1, x2, y2, {bend=0.35, head='end', size=9})
 *   motionLines(x, y, {dir='left', n=3, len=14, gap=7, kind='speed'|'shake'|'swish', w=20})
 *   soundWaves(x, y, {angle=0, n=3, size=16, spread=80})
 *   speechBubble(x, y, w, h, {tail='left'|'right'|'none'})   (x,y = centre)
 *   thoughtBubble(x, y, w, h, {tail='left'|'right'})
 *   heart(x, y, size, {filled}) · star(x, y, r, {n=5, inner=0.45, filled})
 *   drop(x, y, size, {rot, filled}) · drops(x, y, {n=3, size=10, spread=16, filled})
 *   painMarks(x, y, {r=10, n=3, len=10, angle=-90, spread=120})
 *   zzz(x, y, size=24)  (bottom-left at x,y; ≈1.1·size wide, 0.85·size tall) · sparkle(x, y, size=10) · questionMark(x, y, size=40, {bold})
 *   cross(x, y, size=20, {bold}) · check(x, y, size=20, {bold}) · plusSign(x, y, size=20, {circle})
 *   house(x, y=GROUND, w=60, h=56) · bed({x=50, y=GROUND, w=86, rails=true, patient, blanket, facing})
 *   bedPoints({x, y, w}) → {top (mattress line), left, right, headX, k}
 *   chair({x, y=GROUND, seat, depth=22, facing='right', back=26})
 *     sitting person on a chair:  const o = {legs:'sit', facing:'right', x:44}; const p = personPoints(o);
 *       svg = chair({x: (p.seat.back + p.seat.knee.x) / 2, seat: p.seat.y,
 *                    depth: Math.abs(p.seat.knee.x - p.seat.back)}) + person(o);
 *       (p.seat = {x, y: seat top, back: x of the chair back, knee:{x,y}})
 *   hospitalSign(x, y, size=40)
 *   group(n, draw(i, {x, y, i, n}) → svg, {x=50, y=GROUND, w=84, order='ltr'|'center'})
 *   primitives: r1(v), path(segs, attrs), circle(x, y, r, attrs), ellipse(x, y, rx, ry, attrs),
 *     line(x1, y1, x2, y2, attrs), polyline([[x,y]...], attrs), rect(x, y, w, h, rx, attrs)
 *     (pass W-style attrs as strings: 'fill="#fff"', 'fill="currentColor"').
 */

export const GROUND = 92;
export const STROKE = 3.5;

// ─────────────────────────── primitives ───────────────────────────

/** Round to 1 decimal (no -0). */
export const r1 = v => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? 0 : r; };
const P = p => `${r1(p[0])} ${r1(p[1])}`;
const W = 'fill="#fff"';
const K = 'fill="currentColor"';
const DOT = 'fill="currentColor" stroke="none"';

/** path(['M',[x,y],'L',[x,y],'Q',[cx,cy],[x,y],'Z'], attrs) */
export function path(segs, attrs = '') {
  return `<path d="${segs.map(s => (typeof s === 'string' ? s : P(s))).join(' ')}"${attrs ? ' ' + attrs : ''}/>`;
}
export function circle(x, y, r, attrs = '') {
  return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"${attrs ? ' ' + attrs : ''}/>`;
}
export function ellipse(x, y, rx, ry, attrs = '') {
  return `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}"${attrs ? ' ' + attrs : ''}/>`;
}
export function line(x1, y1, x2, y2, attrs = '') {
  return `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"${attrs ? ' ' + attrs : ''}/>`;
}
export function polyline(pts, attrs = '') {
  return `<polyline points="${pts.map(p => `${r1(p[0])},${r1(p[1])}`).join(' ')}"${attrs ? ' ' + attrs : ''}/>`;
}
export function rect(x, y, w, h, rx = 0, attrs = '') {
  return `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${rx ? ` rx="${r1(rx)}"` : ''}${attrs ? ' ' + attrs : ''}/>`;
}

/** Point mapper: local (lx,ly) → global, with scale, rotation (deg) and horizontal flip. */
function mapper({ x = 0, y = 0, s = 1, rot = 0, flip = false } = {}) {
  const a = rot * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), f = flip ? -1 : 1;
  return ([lx, ly]) => [x + s * (c * f * lx - sn * ly), y + s * (sn * f * lx + c * ly)];
}
/** Map every [x,y] of a segment list. */
const mapSegs = (m, segs) => segs.map(s => (typeof s === 'string' ? s : m(s)));

/** Outlined "tube" along points: black pass + white pass (visible outline = STROKE). */
function tubes(list) {
  // list: [{pts, w}] → all black passes first, then all white passes (they merge)
  const k = list.map(t => polyline(t.pts, `stroke-width="${r1(t.w + 2 * STROKE)}"`)).join('');
  const w = list.map(t => polyline(t.pts, `stroke="#fff" stroke-width="${r1(t.w)}"`)).join('');
  return k + w;
}

// ─────────────────────────── faces & heads ───────────────────────────

export const EXPRESSIONS = ['neutral', 'happy', 'very-happy', 'laughing', 'calm', 'sad', 'crying', 'angry',
  'scared', 'surprised', 'worried', 'tired', 'sleepy', 'sick', 'pain', 'bored', 'confused', 'disgusted', 'shy', 'none'];

/** Facial features only (eyes, brows, mouth, emanata) for a head of radius r at (x,y). */
export function features({ x = 50, y = 50, r = 38, expr = 'happy', look = 0 } = {}) {
  if (expr === 'none') return '';
  const cx = x + look * r, ey = y - 0.04 * r, my = y + 0.42 * r, dx = 0.36 * r;
  const er = Math.max(1.35, 0.1 * r);
  const fw = Math.min(STROKE, Math.max(2, r * 0.2));
  const E = [cx - dx, cx + dx];
  const o = [];
  const dotEyes = (yy = ey, rr = er) => E.forEach(e => o.push(circle(e, yy, rr, DOT)));
  const closedHappy = () => E.forEach(e => o.push(path(['M', [e - 0.13 * r, ey + 0.05 * r], 'Q', [e, ey - 0.16 * r], [e + 0.13 * r, ey + 0.05 * r]])));
  const closedDown = () => E.forEach(e => o.push(path(['M', [e - 0.13 * r, ey - 0.02 * r], 'Q', [e, ey + 0.13 * r], [e + 0.13 * r, ey - 0.02 * r]])));
  const halfLid = () => E.forEach(e => {
    o.push(path(['M', [e - er * 1.05, ey], 'A', `${r1(er * 1.05)} ${r1(er * 1.05)} 0 0 0`, [e + er * 1.05, ey], 'Z'], DOT));
    o.push(line(e - 0.15 * r, ey, e + 0.15 * r, ey));
  });
  const bigEyes = () => E.forEach(e => {
    o.push(circle(e, ey, Math.max(2.4, 0.15 * r), W));
    o.push(circle(e, ey + 0.02 * r, Math.max(1, 0.06 * r), DOT));
  });
  const squeeze = () => {
    o.push(polyline([[E[0] - 0.13 * r, ey - 0.1 * r], [E[0] + 0.1 * r, ey], [E[0] - 0.13 * r, ey + 0.1 * r]]));
    o.push(polyline([[E[1] + 0.13 * r, ey - 0.1 * r], [E[1] - 0.1 * r, ey], [E[1] + 0.13 * r, ey + 0.1 * r]]));
  };
  // brows: kind 'sad' (inner ends up), 'angry' (inner ends down), 'up' (raised arcs), 'flat'
  const brows = kind => E.forEach((e, i) => {
    const s = i ? 1 : -1, by = ey - 0.3 * r, inX = e - s * 0.1 * r, outX = e + s * 0.16 * r;
    if (kind === 'sad') o.push(path(['M', [outX, by + 0.02 * r], 'Q', [e, by], [inX, by - 0.1 * r]]));
    else if (kind === 'angry') o.push(path(['M', [outX, by - 0.08 * r], 'Q', [e, by - 0.06 * r], [inX, by + 0.06 * r]]));
    else if (kind === 'up') o.push(path(['M', [e - 0.14 * r, by - 0.04 * r], 'Q', [e, by - 0.16 * r], [e + 0.14 * r, by - 0.04 * r]]));
    else if (kind === 'flat') o.push(line(e - 0.13 * r, by, e + 0.13 * r, by));
  });
  const mw = 0.3 * r;
  const smile = (w = mw, d = 0.2) => o.push(path(['M', [cx - w, my - 0.06 * r], 'Q', [cx, my + d * r], [cx + w, my - 0.06 * r]]));
  const frown = (w = mw * 0.85) => o.push(path(['M', [cx - w, my + 0.08 * r], 'Q', [cx, my - 0.14 * r], [cx + w, my + 0.08 * r]]));
  const flat = (w = 0.2 * r, tilt = 0) => o.push(line(cx - w, my + tilt * r, cx + w, my - tilt * r));
  const wavy = (w = 0.3 * r) => o.push(path(['M', [cx - w, my], 'Q', [cx - w * 0.66, my - 0.09 * r], [cx - w * 0.33, my], 'T', [cx, my], 'T', [cx + w * 0.33, my], 'T', [cx + w * 0.66, my], 'T', [cx + w, my]]));
  const openSmile = (w = 0.34 * r, d = 0.42) => o.push(path(['M', [cx - w, my - 0.1 * r], 'Q', [cx, my - 0.02 * r], [cx + w, my - 0.1 * r], 'Q', [cx + w * 0.7, my + d * r], [cx, my + d * r], 'Q', [cx - w * 0.7, my + d * r], [cx - w, my - 0.1 * r], 'Z'], K));
  const openFrown = (w = 0.26 * r) => o.push(path(['M', [cx - w, my + 0.16 * r], 'Q', [cx, my - 0.26 * r], [cx + w, my + 0.16 * r], 'Z'], K));
  const oMouth = (rx = 0.1 * r, ry = 0.13 * r, fill = W) => o.push(ellipse(cx, my + 0.02 * r, rx, ry, fill));
  const tearsOn = () => E.forEach((e, i) => o.push(drop(e + (i ? 0.08 : -0.08) * r, ey + 0.3 * r, Math.max(5, 0.22 * r), { filled: true })));
  const sweat = () => o.push(drop(cx + 0.72 * r, y - 0.45 * r, Math.max(5, 0.2 * r), { filled: false }));
  const blush = () => E.forEach((e, i) => { const bx = e + (i ? 0.16 : -0.16) * r; for (let k = -1; k <= 1; k++) o.push(line(bx + k * 0.08 * r - 0.03 * r, ey + 0.3 * r, bx + k * 0.08 * r + 0.03 * r, ey + 0.2 * r)); });

  switch (expr) {
    case 'neutral': dotEyes(); flat(); break;
    case 'happy': dotEyes(); smile(); break;
    case 'very-happy': dotEyes(); openSmile(0.32 * r, 0.34); break;
    case 'laughing': closedHappy(); openSmile(0.38 * r, 0.46); break;
    case 'calm': closedDown(); smile(0.2 * r, 0.12); break;
    case 'sad': brows('sad'); dotEyes(); frown(); break;
    case 'crying': brows('sad'); closedDown(); openFrown(); tearsOn(); break;
    case 'angry': brows('angry'); dotEyes(); frown(0.28 * r); break;
    case 'scared': brows('sad'); bigEyes(); wavy(0.3 * r); sweat(); break;
    case 'surprised': brows('up'); bigEyes(); oMouth(0.11 * r, 0.15 * r); break;
    case 'worried': brows('sad'); dotEyes(); wavy(0.22 * r); break;
    case 'tired': halfLid(); flat(0.15 * r); break;
    case 'sleepy': closedDown(); oMouth(0.07 * r, 0.09 * r, DOT); break;
    case 'sick': brows('sad'); halfLid(); wavy(0.3 * r); sweat(); break;
    case 'pain': brows('sad'); squeeze(); o.push(rect(cx - 0.28 * r, my - 0.09 * r, 0.56 * r, 0.2 * r, 0.08 * r, W), line(cx - 0.26 * r, my + 0.01 * r, cx + 0.26 * r, my + 0.01 * r)); break;
    case 'bored': brows('flat'); halfLid(); flat(0.14 * r, 0.03); break;
    case 'confused': o.push(path(['M', [E[0] - 0.14 * r, ey - 0.36 * r], 'Q', [E[0], ey - 0.48 * r], [E[0] + 0.14 * r, ey - 0.34 * r]])); o.push(line(E[1] - 0.13 * r, ey - 0.27 * r, E[1] + 0.13 * r, ey - 0.27 * r)); dotEyes(); wavy(0.18 * r); break;
    case 'disgusted': brows('angry'); halfLid(); frown(0.26 * r); o.push(path(['M', [cx - 0.1 * r, my + 0.02 * r], 'Q', [cx, my + 0.32 * r], [cx + 0.1 * r, my + 0.02 * r]], W)); break;
    case 'shy': dotEyes(ey + 0.06 * r); smile(0.16 * r, 0.12); blush(); break;
    default: dotEyes(); smile();
  }
  const s = o.join('');
  return s && fw < STROKE ? `<g stroke-width="${r1(fw)}">${s}</g>` : s;
}

/** Head circle (white) + facial features. */
export function face({ x = 50, y = 50, r = 38, expr = 'happy', look = 0 } = {}) {
  return circle(x, y, r, W) + features({ x, y, r, expr, look });
}

export const HAIR_STYLES = ['short', 'long', 'ponytail', 'curly', 'pigtails', 'bald', 'none'];

/** Hair as {back, front}: back is drawn before the head (behind), front after. side = +1/-1 (where the ponytail is NOT). */
export function hair({ x = 50, y = 50, r = 38, style = 'short', side = 1 } = {}) {
  const cx = x, cy = y, out = { back: '', front: '' };
  // cap with outer edge hugging the skull and a soft fringe; `part` shifts the fringe peak
  const cap = (part = 0.25, low = 0.22) => path([
    'M', [cx - 1.04 * r, cy - low * r],
    'C', [cx - 1.1 * r, cy - 1.42 * r], [cx + 1.1 * r, cy - 1.42 * r], [cx + 1.04 * r, cy - low * r],
    'Q', [cx + 0.75 * r, cy - 0.5 * r], [cx + part * r, cy - 0.56 * r],
    'Q', [cx - 0.55 * r, cy - 0.62 * r], [cx - 1.04 * r, cy - low * r], 'Z'], K);
  switch (style) {
    case 'short': out.front = cap(); break;
    case 'long':
      out.back = path(['M', [cx - 1.08 * r, cy + 0.1 * r], 'C', [cx - 1.25 * r, cy - 1.5 * r], [cx + 1.25 * r, cy - 1.5 * r], [cx + 1.08 * r, cy + 0.1 * r],
        'L', [cx + 1.12 * r, cy + 1.05 * r], 'Q', [cx + 0.9 * r, cy + 1.2 * r], [cx + 0.62 * r, cy + 1.0 * r], 'L', [cx - 0.62 * r, cy + 1.0 * r],
        'Q', [cx - 0.9 * r, cy + 1.2 * r], [cx - 1.12 * r, cy + 1.05 * r], 'Z'], K);
      out.front = path(['M', [cx - 1.04 * r, cy - 0.05 * r], 'C', [cx - 1.1 * r, cy - 1.42 * r], [cx + 1.1 * r, cy - 1.42 * r], [cx + 1.04 * r, cy - 0.05 * r],
        'Q', [cx + 0.6 * r, cy - 0.35 * r], [cx + 0.05 * r, cy - 0.68 * r], 'Q', [cx - 0.6 * r, cy - 0.35 * r], [cx - 1.04 * r, cy - 0.05 * r], 'Z'], K);
      break;
    case 'ponytail': {
      const bx = cx - side * 0.95 * r;
      out.back = path(['M', [bx, cy - 0.75 * r], 'C', [bx - side * 0.75 * r, cy - 0.85 * r], [bx - side * 0.75 * r, cy + 0.4 * r], [bx - side * 0.35 * r, cy + 0.85 * r],
        'C', [bx - side * 0.1 * r, cy + 0.3 * r], [bx + side * 0.1 * r, cy - 0.2 * r], [bx, cy - 0.75 * r], 'Z'], K);
      out.front = cap(0.1 * side, 0.2);
      break;
    }
    case 'pigtails':
      out.back = [-1, 1].map(s => ellipse(cx + s * 1.12 * r, cy - 0.15 * r, 0.3 * r, 0.42 * r, K)).join('');
      out.front = cap(0, 0.2);
      break;
    case 'curly': {
      const bumps = [];
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI * (1.02 + 0.96 * i / 8);
        bumps.push(circle(cx + Math.cos(a) * 0.98 * r, cy + Math.sin(a) * 0.98 * r, 0.3 * r, `${K} stroke="none"`));
      }
      out.front = cap(0.2, 0.3) + bumps.join('');
      break;
    }
    case 'bald':
      out.front = [-1, 1].map(s => path(['M', [cx + s * 1.0 * r, cy + 0.1 * r], 'Q', [cx + s * 1.12 * r, cy - 0.3 * r], [cx + s * 0.86 * r, cy - 0.55 * r], 'Q', [cx + s * 0.86 * r, cy - 0.1 * r], [cx + s * 1.0 * r, cy + 0.1 * r], 'Z'], K)).join('');
      break;
    default: break;
  }
  return out;
}

export const EXTRAS = ['coat', 'cap', 'glasses', 'beard', 'moustache', 'skirt', 'pyjamas', 'mask', 'stethoscope', 'bow'];
const HEAD_EXTRAS = ['cap', 'glasses', 'beard', 'moustache', 'mask', 'bow'];

/** Head accessories drawn over the face. */
function headExtras(list, { x: cx, y: cy, r, look = 0 }) {
  const o = [], fx = cx + look * r;
  const fw = Math.min(STROKE, Math.max(2, r * 0.2));
  if (list.includes('beard')) o.push(path(['M', [cx - 0.98 * r, cy + 0.1 * r], 'Q', [cx - 0.92 * r, cy + 1.15 * r], [cx, cy + 1.12 * r], 'Q', [cx + 0.92 * r, cy + 1.15 * r], [cx + 0.98 * r, cy + 0.1 * r],
    'Q', [cx + 0.6 * r, cy + 0.42 * r], [fx + 0.3 * r, cy + 0.66 * r], 'Q', [fx, cy + 0.74 * r], [fx - 0.3 * r, cy + 0.66 * r], 'Q', [cx - 0.6 * r, cy + 0.42 * r], [cx - 0.98 * r, cy + 0.1 * r], 'Z'], K));
  if (list.includes('moustache') || list.includes('beard')) o.push(path(['M', [fx - 0.34 * r, cy + 0.36 * r], 'Q', [fx - 0.2 * r, cy + 0.18 * r], [fx, cy + 0.27 * r], 'Q', [fx + 0.2 * r, cy + 0.18 * r], [fx + 0.34 * r, cy + 0.36 * r], 'Q', [fx, cy + 0.36 * r], [fx - 0.34 * r, cy + 0.36 * r], 'Z'], `${K} stroke-width="${r1(fw * 0.6)}"`));
  if (list.includes('mask')) {
    o.push(line(cx - 0.98 * r, cy - 0.05 * r, fx - 0.55 * r, cy + 0.2 * r), line(cx + 0.98 * r, cy - 0.05 * r, fx + 0.55 * r, cy + 0.2 * r));
    o.push(path(['M', [fx - 0.6 * r, cy + 0.18 * r], 'Q', [fx, cy + 0.1 * r], [fx + 0.6 * r, cy + 0.18 * r], 'L', [fx + 0.52 * r, cy + 0.62 * r], 'Q', [fx, cy + 0.86 * r], [fx - 0.52 * r, cy + 0.62 * r], 'Z'], W));
    if (r > 14) o.push(line(fx - 0.34 * r, cy + 0.38 * r, fx + 0.34 * r, cy + 0.38 * r), line(fx - 0.3 * r, cy + 0.56 * r, fx + 0.3 * r, cy + 0.56 * r));
  }
  if (list.includes('glasses')) {
    const gr = 0.25 * r, gy = cy - 0.04 * r, gw = r < 20 ? ` stroke-width="${r1(Math.max(1.4, r * 0.12))}"` : '';
    o.push(`<g${gw}>` + circle(fx - 0.37 * r, gy, gr) + circle(fx + 0.37 * r, gy, gr) + line(fx - 0.12 * r, gy, fx + 0.12 * r, gy) + '</g>');
  }
  if (list.includes('cap')) {
    o.push(path(['M', [cx - 1.06 * r, cy - 0.25 * r], 'C', [cx - 1.2 * r, cy - 1.55 * r], [cx + 1.2 * r, cy - 1.55 * r], [cx + 1.06 * r, cy - 0.25 * r],
      'Q', [cx, cy - 0.55 * r], [cx - 1.06 * r, cy - 0.25 * r], 'Z'], W));
    o.push(path(['M', [cx - 0.92 * r, cy - 0.62 * r], 'Q', [cx, cy - 0.88 * r], [cx + 0.92 * r, cy - 0.62 * r]]));
  }
  if (list.includes('bow')) {
    const bx = cx + 0.62 * r, by = cy - 0.92 * r, b = 0.3 * r;
    o.push(path(['M', [bx, by], 'L', [bx - b, by - b * 0.7], 'L', [bx - b, by + b * 0.7], 'Z', 'M', [bx, by], 'L', [bx + b, by - b * 0.7], 'L', [bx + b, by + b * 0.7], 'Z'], W), circle(bx, by, b * 0.25, K));
  }
  const s = o.join('');
  return s && fw < STROKE ? `<g stroke-width="${r1(fw)}">${s}</g>` : s;
}

const asList = v => (Array.isArray(v) ? v : v ? String(v).split(/[\s,]+/) : []);

/** A complete head: back hair, face, front hair, accessories. side: which side the ponytail goes away from. */
export function head({ x = 50, y = 50, r = 38, expr = 'happy', hair: style = 'none', extra = [], look = 0, side = 1 } = {}) {
  const ex = asList(extra);
  const h = hair({ x, y, r, style: ex.includes('cap') && style !== 'long' && style !== 'ponytail' ? 'none' : style, side });
  return h.back + face({ x, y, r, expr, look }) + (ex.includes('cap') ? '' : h.front) + headExtras(ex, { x, y, r, look });
}

// ─────────────────────────── people ───────────────────────────

const BODY = {
  //        height  head r  shoulder y hip y  shoulder ½w  hip ½w  arm len  arm w  leg w
  adult: { H: 84, r: 13, sh: -55, hip: -28, sw: 14.5, hw: 12, L: 26, wa: 4, wl: 5.5 },
  child: { H: 68, r: 14.5, sh: -37, hip: -17.5, sw: 12, hw: 10, L: 19.5, wa: 3.6, wl: 4.8 },
};

export const ARM_POSES = ['down', 'up', 'out', 'wave', 'point', 'hug', 'hold', 'reach', 'hands-on-belly',
  'hips', 'head', 'mouth', 'ear', 'chin', 'eyes', 'cross', 'shrug', 'stop', 'swing', 'offer', 'give'];
export const LEG_POSES = ['stand', 'walk', 'run', 'sit', 'lie', 'jump'];

// full-pose name → [front arm, back arm] (front = facing side)
const POSE_PAIRS = {
  down: ['down', 'down'], up: ['up', 'up'], out: ['out', 'out'], wave: ['wave', 'down'], point: ['point', 'down'],
  hug: ['hug', 'hug'], hold: ['hold', 'hold'], reach: ['reach', 'down'], 'hands-on-belly': ['belly', 'belly'], belly: ['belly', 'belly'],
  hips: ['hip', 'hip'], head: ['head', 'head'], mouth: ['mouth', 'down'], ear: ['ear', 'down'], chin: ['chin', 'down'], think: ['chin', 'down'],
  eyes: ['eyes', 'eyes'], cross: ['cross', 'cross'], shrug: ['shrug', 'shrug'], stop: ['stop', 'down'], swing: ['swing', 'swingback'],
  offer: ['offer', 'down'], give: ['offer', 'offer'],
};

/** One arm, for the side +1 (mirrored by the caller): {e: elbow, h: hand, front: drawn over body/head, tip}. */
function armGeom(name, b, hc) {
  const S = [b.sw - 4.5, b.sh + 5.5], L = b.L, r = b.r;
  const A = (ex, ey, hx, hy, front = false, tip = null) => ({ S, e: [ex, ey], h: [hx, hy], front, tip });
  const s0 = S[0], s1 = S[1];
  switch (name) {
    case 'up': return A(Math.max(s0 + L * 0.3, r + 3), s1 - L * 0.42, Math.max(s0 + L * 0.42, r + 7), s1 - L * 0.9);
    case 'out': return A(s0 + L * 0.5, s1 + L * 0.1, s0 + L * 0.98, s1 + L * 0.14);
    case 'wave': return A(s0 + L * 0.55, s1 + L * 0.14, s0 + L * 0.66, s1 - L * 0.36, false, 'wave');
    case 'point': return A(s0 + L * 0.5, s1 + L * 0.06, s0 + L * 0.92, s1 + L * 0.02, false, 'finger');
    case 'reach': return A(s0 + L * 0.36, s1 - L * 0.34, s0 + L * 0.7, s1 - L * 0.68);
    case 'hold': return A(s0 + L * 0.3, s1 + L * 0.52, b.sw * 0.45, s1 + L * 0.6, true);
    case 'hug': return A(s0 + L * 0.34, s1 + L * 0.42, -b.sw * 0.3, s1 + L * 0.4, true);
    case 'belly': return A(s0 + L * 0.44, s1 + L * 0.48, b.sw * 0.3, b.hip - 6, true);
    case 'hip': return A(s0 + L * 0.5, s1 + L * 0.38, b.hw + 1.5, b.hip - 3, true);
    case 'head': return A(s0 + L * 0.62, s1 - L * 0.22, r * 0.9, hc - r * 0.5, true);
    case 'mouth': return A(s0 + L * 0.42, s1 + L * 0.42, r * 0.12, hc + r * 0.62, true);
    case 'ear': return A(s0 + L * 0.62, s1 + L * 0.02, r * 1.02, hc + r * 0.1, true);
    case 'chin': return A(s0 + L * 0.34, s1 + L * 0.48, r * 0.3, hc + r * 1.02, true);
    case 'eyes': return A(s0 + L * 0.52, s1 + L * 0.22, r * 0.38, hc, true);
    case 'cross': return A(s0 + L * 0.28, s1 + L * 0.44, -b.sw * 0.5, s1 + L * 0.2, true);
    case 'shrug': return A(s0 + L * 0.36, s1 + L * 0.44, s0 + L * 0.82, s1 + L * 0.12);
    case 'stop': return A(s0 + L * 0.56, s1 + L * 0.14, s0 + L * 0.82, s1 - L * 0.24, false, 'palm');
    case 'swing': return A(s0 + L * 0.42, s1 + L * 0.34, s0 + L * 0.78, s1 + L * 0.08);
    case 'swingback': return A(s0 + L * 0.26, s1 + L * 0.42, s0 + L * 0.5, s1 + L * 0.86);
    case 'offer': return A(s0 + L * 0.4, s1 + L * 0.42, s0 + L * 0.88, s1 + L * 0.36);
    default: return A(s0 + 2.5, s1 + L * 0.5, s0 + 4, s1 + L * 0.97); // down
  }
}

/** Build the whole figure geometry once (used by person() and personPoints()). */
function build(o = {}) {
  const {
    x = 50, y = GROUND, scale = 1, child = false, arms = 'down', legs = 'stand', facing = 'front',
  } = o;
  const s = Math.max(0.15, +scale || 1);
  const b = BODY[child ? 'child' : 'adult'];
  const lie = legs === 'lie';
  const dir = facing === 'left' ? -1 : 1;
  const profile = facing !== 'front' || ['walk', 'run', 'sit'].includes(legs);
  const wa = Math.max(2.2, b.wa * s) / s, wl = Math.max(2.6, b.wl * s) / s; // local widths
  const footY = -(wl / 2 + 1.75 / s);
  const Lg = -b.hip;
  let up = 0, lift = 0; // up: extra offset for upper body (sit); lift: whole figure (jump)
  const hc = -(b.H - b.r);

  // legs (local coords, side +1 = facing side)
  const hipJ = b.hip - 3;
  const legPts = [];
  const toe = 3.5;
  if (legs === 'walk') {
    legPts.push([[-2.5, hipJ], [-Lg * 0.16, b.hip + Lg * 0.5], [-Lg * 0.42, footY - 1.5], [-Lg * 0.42 + toe, footY - 0.8]]);
    legPts.push([[2.5, hipJ], [Lg * 0.42, footY], [Lg * 0.42 + toe, footY]]);
  } else if (legs === 'run') {
    legPts.push([[-2, hipJ], [-Lg * 0.14, b.hip + Lg * 0.62], [-Lg * 0.6, b.hip + Lg * 0.46], [-Lg * 0.6 - toe * 0.4, b.hip + Lg * 0.46 + toe]]);
    legPts.push([[2, hipJ], [Lg * 0.46, b.hip + Lg * 0.34], [Lg * 0.34, b.hip + Lg * 0.8], [Lg * 0.34 + toe, b.hip + Lg * 0.8]]);
    lift = -3;
  } else if (legs === 'sit') {
    const kneeY = footY - Lg * 0.5;
    up = kneeY - b.hip;
    const kx = Lg * 0.55;
    legPts.push([[-1, kneeY - 1], [kx - 2.5, kneeY], [kx - 2.5, footY], [kx - 2.5 + toe, footY]]);
    legPts.push([[1, kneeY - 1], [kx, kneeY], [kx, footY], [kx + toe, footY]]);
  } else if (legs === 'jump') {
    for (const sd of [-1, 1]) legPts.push([[sd * b.hw * 0.4, hipJ], [sd * Lg * 0.5, b.hip + Lg * 0.42], [sd * Lg * 0.32, b.hip + Lg * 0.84], [sd * (Lg * 0.32 + toe), b.hip + Lg * 0.84]]);
    lift = -7;
  } else {
    const st = lie ? 0.3 : 0.48;
    for (const sd of [-1, 1]) {
      const ax = sd * b.hw * (st + 0.06);
      const tx = profile && !lie ? ax + toe : ax + sd * toe;
      legPts.push([[sd * b.hw * st, hipJ], [ax, footY], [tx, footY]]);
    }
  }

  // arms
  let pair = Array.isArray(arms) ? arms : POSE_PAIRS[arms] || ['down', 'down'];
  if (!Array.isArray(arms) && arms === 'down' && legs === 'run') pair = ['swing', 'swingback'];
  const armList = pair.map((nm, i) => {
    const side = i === 0 ? 1 : -1; // front arm on the facing side
    const g = armGeom(nm, b, hc);
    const mx = p => [p[0] * side, p[1]];
    return { side, name: nm, S: mx(g.S), e: mx(g.e), h: mx(g.h), front: g.front, tip: g.tip };
  });

  // local → global mapping
  let G, rot = 0, gx = 0, gy = 0;
  if (lie) {
    rot = dir > 0 ? -90 : 90;
    // rotation of (a,b): -90 → (b,-a); +90 → (-b,a)
    gx = x + dir * (b.H * s) / 2; gy = y - (b.sw + 1.5) * s;
    G = ([lx, ly], upper = true) => {
      const a = lx * s, bb = (ly + (upper ? up : 0)) * s;
      return dir > 0 ? [gx + bb, gy - a] : [gx - bb, gy + a];
    };
  } else {
    G = ([lx, ly], upper = true) => [x + dir * lx * s, y + (ly + lift + (upper ? up : 0)) * s];
  }
  const GL = p => G(p, false); // legs are not shifted by `up`
  return { o, s, b, dir, lie, rot, profile, wa, wl, up, lift, hc, legPts, armList, G, GL, legs };
}

/** Key points of a figure (same options as person()). Use them to place objects. */
export function personPoints(opts = {}) {
  const g = build(opts), { b, G, GL, armList, s } = g;
  const front = armList[0], back = armList[1];
  const hcG = G([0, g.hc]);
  const pt = p => ({ x: r1(p[0]), y: r1(p[1]) });
  const res = {
    head: { x: r1(hcG[0]), y: r1(hcG[1]), r: r1(b.r * s) },
    hand: { front: pt(G(front.h)), back: pt(G(back.h)) },
    elbow: { front: pt(G(front.e)), back: pt(G(back.e)) },
    chest: pt(G([0, b.sh + (b.hip - b.sh) * 0.35])),
    belly: pt(G([0, b.hip - 6])),
    hip: pt(G([0, b.hip])),
    top: r1(g.lie ? Math.min(hcG[1] - b.r * s, G([b.sw, b.sh])[1]) : G([0, -b.H])[1]),
    ground: r1(g.lie ? (opts.y ?? GROUND) : GL([0, 0])[1]),
    feet: pt(GL([0, g.legPts[0][g.legPts[0].length - 1][1]])),
    scale: s,
  };
  if (g.legs === 'sit') {
    const hipG = G([0, b.hip]);
    const knee = GL(g.legPts[1][1]);
    res.seat = { x: r1(hipG[0]), y: r1(hipG[1] + (g.wl / 2) * s + 1.75), knee: pt(knee), back: r1(hipG[0] - g.dir * (b.hw + 5) * s) };
  }
  return res;
}

/**
 * A full-body person. (x, y) is the point between the feet on the ground
 * (for legs:'lie' it is the centre of the mattress line under the body).
 * arms: a pose name (ARM_POSES) or [frontArm, backArm] single-arm names.
 */
export function person(opts = {}) {
  const g = build(opts);
  const { b, s, G, GL, dir, lie, wa, wl, armList, legPts } = g;
  const { expr = 'happy', hair: hairStyle = 'short', extra = [], prop = '', facing = 'front' } = opts;
  const ex = asList(extra);
  const look = opts.look ?? (lie ? 0 : facing === 'front' ? 0 : 0.14);
  const out = [];

  // head geometry (in global coords); for lying figures the head group is rotated
  const hcG = G([0, g.hc]);
  const hr = b.r * s;
  const hairSide = facing === 'front' ? 1 : 1; // ponytail goes behind (opposite to the look)
  const headParts = (() => {
    const capOn = ex.includes('cap');
    const st = capOn && !['long', 'ponytail'].includes(hairStyle) ? 'none' : hairStyle;
    const hh = hair({ x: hcG[0], y: hcG[1], r: hr, style: st, side: lie ? 1 : dir * hairSide });
    // `look` is expressed in the figure's own frame; mirrored figures look the other way
    const lk = lie ? 0 : look * dir;
    return {
      back: hh.back,
      front: face({ x: hcG[0], y: hcG[1], r: hr, expr, look: lk }) + (capOn ? '' : hh.front) + headExtras(ex, { x: hcG[0], y: hcG[1], r: hr, look: lk }),
    };
  })();
  const rotG = str => (lie && str ? `<g transform="rotate(${g.rot} ${r1(hcG[0])} ${r1(hcG[1])})">${str}</g>` : str);

  // 1. back hair
  out.push(rotG(headParts.back));

  // 2. arms behind the body (whole arm, or the upper arm for "front" poses)
  const armTube = a => {
    const pts = a.front ? [a.S, a.e] : [a.S, a.e, a.h];
    return { pts: pts.map(p => G(p)), w: wa * s };
  };
  const handDot = a => ({ pts: [G(a.h), G([a.h[0] + 0.05, a.h[1]])], w: wa * s * 1.45 });
  const tipTubes = a => {
    if (a.tip === 'finger') return [{ pts: [G(a.h), G([a.h[0] + a.side * b.L * 0.26, a.h[1] - 0.5])], w: wa * s * 0.62 }];
    if (a.tip === 'palm') return [{ pts: [G(a.h), G([a.h[0] + a.side * 1.5, a.h[1] - 5])], w: wa * s * 1.9 }];
    return [];
  };
  out.push(tubes(armList.flatMap(a => (a.front ? [armTube(a)] : [armTube(a), handDot(a), ...tipTubes(a)]))));

  // 3. legs
  out.push(tubes(legPts.map(pts => ({ pts: pts.map(GL), w: wl * s }))));

  // 4. torso / clothes
  const sh = b.sh, hip = b.hip, sw = b.sw, hw = b.hw, Lg = -hip;
  const seated = g.legs === 'sit' || lie;
  const T = segs => path(mapSegs(G, segs), W);
  if (ex.includes('skirt') && !seated) {
    out.push(T(['M', [-hw + 1, hip - 5], 'L', [hw - 1, hip - 5], 'L', [hw + 5, hip + Lg * 0.38], 'Q', [0, hip + Lg * 0.46], [-hw - 5, hip + Lg * 0.38], 'Z']));
  }
  const bottom = ex.includes('coat') && !seated ? hip + Lg * 0.45 : hip;
  const bw = ex.includes('coat') && !seated ? hw + 3.5 : hw;
  const torso = ['M', [-bw, bottom - 2], 'L', [-sw, sh + 6], 'Q', [-sw, sh], [-sw + 6, sh], 'L', [sw - 6, sh], 'Q', [sw, sh], [sw, sh + 6],
    'L', [bw, bottom - 2], 'Q', [bw, bottom], [bw - 2, bottom], 'L', [-bw + 2, bottom], 'Q', [-bw, bottom], [-bw, bottom - 2], 'Z'];
  out.push(T(torso));
  const det = [];
  if (ex.includes('coat')) {
    det.push(path(mapSegs(G, ['M', [-6, sh], 'L', [0, sh + 12], 'L', [6, sh]])));
    det.push(path(mapSegs(G, ['M', [0, sh + 12], 'L', [0, bottom]])));
    if (s > 0.55) det.push(path(mapSegs(G, ['M', [-sw + 3, hip - 7], 'L', [-sw + 8.5, hip - 7]])));
  }
  if (ex.includes('pyjamas')) {
    det.push(path(mapSegs(G, ['M', [-6, sh], 'L', [-1.5, sh + 5], 'M', [6, sh], 'L', [1.5, sh + 5]])));
    for (let i = 0; i < 3; i++) det.push(circle(...G([0, sh + 10 + i * (hip - sh - 13) / 2]), Math.max(1.1, 1.4 * s), DOT));
  }
  if (ex.includes('stethoscope')) {
    det.push(path(mapSegs(G, ['M', [-5.5, sh + 0.5], 'Q', [-6.5, sh + 13], [-1, sh + 15], 'Q', [4, sh + 15.5], [4.5, sh + 8]])));
    det.push(circle(...G([4.5, sh + 7]), Math.max(2, 2.6 * s), W));
  }
  out.push(det.join(''));

  // 5. prop (objects held: drawn under the front hands)
  if (prop) out.push(prop);

  // 6. head
  out.push(rotG(headParts.front));

  // 7. forearms in front of body and head
  const fr = armList.filter(a => a.front);
  if (fr.length) out.push(tubes(fr.flatMap(a => [{ pts: [G(a.e), G(a.h)], w: wa * s }, handDot(a), ...tipTubes(a)])));

  // 8. little action marks
  for (const a of armList) {
    if (a.tip === 'wave') {
      const h = G(a.h), d = dir * a.side;
      const rr = 7 * s;
      out.push(path(['M', [h[0] + d * rr * 1.1, h[1] - rr * 0.9], 'Q', [h[0] + d * rr * 1.6, h[1] - rr * 0.1], [h[0] + d * rr * 1.1, h[1] + rr * 0.7]]));
      out.push(path(['M', [h[0] - d * rr * 1.1, h[1] - rr * 0.9], 'Q', [h[0] - d * rr * 1.6, h[1] - rr * 0.1], [h[0] - d * rr * 1.1, h[1] + rr * 0.7]]));
    }
  }
  return out.filter(Boolean).join('');
}

// ─────────────────────────── hands ───────────────────────────

/** Finger outline (open at the base): from base to tip with width w (cubic rounded tip). */
function fingerSegs(x0, y0, x1, y1, w, first) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, h = w / 2, k = w * 0.66;
  const bl = [x0 - nx * h, y0 - ny * h], tl = [x1 - nx * h, y1 - ny * h], tr = [x1 + nx * h, y1 + ny * h], br = [x0 + nx * h, y0 + ny * h];
  return [first ? 'M' : 'L', bl, 'L', tl, 'C', [tl[0] + ux * k, tl[1] + uy * k], [tr[0] + ux * k, tr[1] + uy * k], tr, 'L', br];
}

/**
 * A big hand. kind: 'open' (palm, fingers up), 'point' (index to the right),
 * 'thumb' (thumbs-up), 'fist', 'palmup' (offering, seen from the side).
 * size ≈ height; rot in degrees (clockwise); flip mirrors (left hand).
 */
export function hand({ x = 50, y = 50, size = 60, kind = 'open', rot = 0, flip = false } = {}) {
  const m = mapper({ x, y, s: size / 60, rot, flip });
  const M = segs => path(mapSegs(m, segs), W);
  if (kind === 'point') {
    // fist with index finger to the right; local box ~ 60 wide
    const s = [...fingerSegs(-2, -10, 26, -10, 9, true).slice(0, -2), 'L', [-2, -5.5],
      'Q', [9, -5.5], [9, 0], 'Q', [9, 5], [2, 5], 'Q', [8, 5.5], [8, 10], 'Q', [8, 14.5], [1, 14.5], 'Q', [6, 15], [5, 19], 'Q', [4, 23], [-4, 22.5],
      'L', [-14, 22], 'Q', [-24, 20], [-24, 8], 'L', [-24, -6], 'Q', [-22, -14.5], [-10, -14.5], 'Z'];
    return M(s) + path(mapSegs(m, ['M', [-24, -6], 'L', [-34, -6], 'M', [-24, 16], 'L', [-34, 16]])) +
      path(mapSegs(m, ['M', [-15, -3], 'Q', [-5, -2], [-3, 6]]));
  }
  if (kind === 'thumb' || kind === 'fist') {
    const body = ['M', [-16, -6], 'L', [10, -6], 'Q', [19, -6], [19, 0], 'Q', [19, 5], [12, 5], 'Q', [19, 5.5], [19, 10.5], 'Q', [19, 15], [12, 15],
      'Q', [18, 15.5], [18, 20], 'Q', [18, 24.5], [11, 24.5], 'Q', [16, 25.5], [15, 29], 'Q', [14, 32.5], [8, 32.5], 'L', [-10, 32.5],
      'Q', [-18, 32.5], [-18, 24], 'L', [-18, -2], 'Q', [-18, -6], [-16, -6], 'Z'];
    let s = M(body);
    if (kind === 'thumb') s += M([...fingerSegs(-13, 0, -8, -20, 12, true), 'Q', [-4, -4], [2, -6], 'Z']);
    else s += path(mapSegs(m, ['M', [-18, 4], 'Q', [-4, 2], [2, 6]]));
    return s + path(mapSegs(m, ['M', [-18, 32], 'L', [-18, 40], 'M', [8, 32.5], 'L', [8, 40]]));
  }
  if (kind === 'palmup') {
    // flat hand seen from the side, palm up, fingers to the right (offering)
    const s = ['M', [-30, -1], 'L', [-17, -1], 'Q', [-15, -9], [-10, -10], 'Q', [-5, -11], [-5, -7], 'Q', [-5, -3], [0, -3],
      'L', [27, -3], 'Q', [33, -3], [33, 2], 'Q', [33, 7], [27, 7], 'L', [0, 8.5], 'Q', [-8, 13], [-18, 12], 'L', [-30, 12]];
    return M(s) + path(mapSegs(m, ['M', [4, 2.2], 'L', [25, 2.2]]));
  }
  // open palm, fingers up, thumb on the left
  const segs = [...fingerSegs(-14.5, 12, -25, -4, 8.4, true), 'L', [-12.5, 0],
    ...fingerSegs(-11, -4, -12, -27, 7.6, false),
    ...fingerSegs(-3.6, -5, -3.6, -31, 7.6, false),
    ...fingerSegs(3.8, -5, 4.4, -29, 7.6, false),
    ...fingerSegs(11, -3, 12.5, -21, 7.2, false),
    'L', [14.6, 10], 'Q', [14, 22], [6, 25], 'L', [6, 32], 'M', [-10, 32], 'L', [-10, 24], 'Q', [-14, 21], [-17.4, 14.8]];
  return path(mapSegs(m, segs), W) + path(mapSegs(m, ['M', [-10, 24.5], 'L', [6, 24.5]]), 'stroke="none"');
}

// ─────────────────────────── arrows & motion ───────────────────────────

function head2(x, y, ang, size, filled) {
  const a1 = ang + Math.PI * 0.82, a2 = ang - Math.PI * 0.82;
  const p1 = [x + Math.cos(a1) * size, y + Math.sin(a1) * size], p2 = [x + Math.cos(a2) * size, y + Math.sin(a2) * size];
  return filled ? path(['M', p1, 'L', [x, y], 'L', p2, 'Z'], K) : polyline([p1, [x, y], p2]);
}

/** Straight arrow from (x1,y1) to (x2,y2). */
export function arrow(x1, y1, x2, y2, { head = 'end', size = 9, filled = false } = {}) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  let s = line(x1, y1, x2, y2);
  if (head === 'end' || head === 'both') s += head2(x2, y2, ang, size, filled);
  if (head === 'start' || head === 'both') s += head2(x1, y1, ang + Math.PI, size, filled);
  return s;
}

/** Curved arrow (quadratic). bend > 0 bulges to the left of the direction of travel. */
export function curvedArrow(x1, y1, x2, y2, { bend = 0.35, head = 'end', size = 9, filled = false } = {}) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
  const c = [mx + dy * bend, my - dx * bend];
  let s = path(['M', [x1, y1], 'Q', c, [x2, y2]]);
  if (head === 'end' || head === 'both') s += head2(x2, y2, Math.atan2(y2 - c[1], x2 - c[0]), size, filled);
  if (head === 'start' || head === 'both') s += head2(x1, y1, Math.atan2(y1 - c[1], x1 - c[0]), size, filled);
  return s;
}

const DIRS = { left: 180, right: 0, up: -90, down: 90 };
/**
 * Motion marks. kind 'speed': n parallel lines starting at (x,y) and trailing towards `dir`
 * (put them BEHIND a moving thing); 'shake': ( ) brackets around (x,y) at half-width w;
 * 'swish': curved arcs trailing towards `dir`.
 */
export function motionLines(x, y, { dir = 'left', n = 3, len = 14, gap = 7, kind = 'speed', w = 20 } = {}) {
  const a = (typeof dir === 'number' ? dir : DIRS[dir] ?? 180) * Math.PI / 180;
  const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
  const o = [];
  if (kind === 'shake') {
    for (const sd of [-1, 1]) for (let i = 0; i < Math.min(n, 2); i++) {
      const d = w + i * 6, h = 7 + i * 3;
      const cx = x + sd * d;
      o.push(path(['M', [cx, y - h], 'Q', [cx + sd * 4, y], [cx, y + h]]));
    }
    return o.join('');
  }
  for (let i = 0; i < n; i++) {
    const off = (i - (n - 1) / 2) * gap, l = len * (i % 2 ? 0.7 : 1);
    const sx = x + nx * off, sy = y + ny * off;
    if (kind === 'swish') o.push(path(['M', [sx, sy], 'Q', [sx + ux * l * 0.5 + nx * l * 0.25, sy + uy * l * 0.5 + ny * l * 0.25], [sx + ux * l, sy + uy * l]]));
    else o.push(line(sx, sy, sx + ux * l, sy + uy * l));
  }
  return o.join('');
}

/** Sound waves: n concentric arcs around (x,y), opening towards `angle` (deg, 0 = right). */
export function soundWaves(x, y, { angle = 0, n = 3, size = 16, spread = 80 } = {}) {
  const o = [], a0 = (angle - spread / 2) * Math.PI / 180, a1 = (angle + spread / 2) * Math.PI / 180;
  for (let i = 1; i <= n; i++) {
    const r = size * i / n;
    o.push(path(['M', [x + Math.cos(a0) * r, y + Math.sin(a0) * r], 'A', `${r1(r)} ${r1(r)} 0 0 1`, [x + Math.cos(a1) * r, y + Math.sin(a1) * r]]));
  }
  return o.join('');
}

// ─────────────────────────── bubbles & marks ───────────────────────────

/** Speech bubble centred at (x,y), w×h, white filled, tail at the bottom. */
export function speechBubble(x, y, w, h, { tail = 'left' } = {}) {
  const a = w / 2, b = h / 2, rr = Math.min(a, b) * 0.8;
  const segs = ['M', [x - a + rr, y - b], 'L', [x + a - rr, y - b], 'Q', [x + a, y - b], [x + a, y - b + rr], 'L', [x + a, y + b - rr], 'Q', [x + a, y + b], [x + a - rr, y + b]];
  if (tail === 'left') segs.push('L', [x - a * 0.12, y + b], 'L', [x - a * 0.62, y + b + h * 0.36], 'L', [x - a * 0.42, y + b]);
  else if (tail === 'right') segs.push('L', [x + a * 0.42, y + b], 'L', [x + a * 0.62, y + b + h * 0.36], 'L', [x + a * 0.12, y + b]);
  segs.push('L', [x - a + rr, y + b], 'Q', [x - a, y + b], [x - a, y + b - rr], 'L', [x - a, y - b + rr], 'Q', [x - a, y - b], [x - a + rr, y - b], 'Z');
  return path(segs, W);
}

/** Thought bubble (cloud) centred at (x,y) with two small circles towards the tail side. */
export function thoughtBubble(x, y, w, h, { tail = 'left', bumps = 9 } = {}) {
  const a = w / 2 * 0.86, b = h / 2 * 0.8, segs = [];
  const P0 = t => [x + Math.cos(t) * a, y + Math.sin(t) * b];
  for (let i = 0; i <= bumps; i++) {
    const t = 2 * Math.PI * i / bumps - Math.PI / 2;
    if (i === 0) { segs.push('M', P0(t)); continue; }
    const tm = t - Math.PI / bumps;
    segs.push('Q', [x + Math.cos(tm) * a * 1.32, y + Math.sin(tm) * b * 1.36], P0(t));
  }
  segs.push('Z');
  const sd = tail === 'right' ? 1 : -1;
  return path(segs, W) + circle(x + sd * a * 0.62, y + b + h * 0.2, Math.max(2.5, h * 0.08), W) + circle(x + sd * a * 0.92, y + b + h * 0.38, Math.max(1.5, h * 0.045), W);
}

/** Heart centred at (x,y), size ≈ width. */
export function heart(x, y, size = 30, { filled = false } = {}) {
  const m = mapper({ x, y, s: size });
  return path(mapSegs(m, ['M', [0, 0.4], 'C', [-0.22, 0.24], [-0.52, 0.04], [-0.52, -0.18], 'C', [-0.52, -0.4], [-0.34, -0.5], [-0.2, -0.5],
    'C', [-0.1, -0.5], [-0.02, -0.44], [0, -0.32], 'C', [0.02, -0.44], [0.1, -0.5], [0.2, -0.5], 'C', [0.34, -0.5], [0.52, -0.4], [0.52, -0.18],
    'C', [0.52, 0.04], [0.22, 0.24], [0, 0.4], 'Z']), filled ? K : W);
}

/** Star centred at (x,y), outer radius r. */
export function star(x, y, r = 14, { n = 5, inner = 0.46, filled = false } = {}) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const t = -Math.PI / 2 + Math.PI * i / n, rr = i % 2 ? r * inner : r;
    pts.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr]);
  }
  return path(['M', ...pts.flatMap((p, i) => (i ? ['L', p] : [p])), 'Z'], filled ? K : W);
}

/** One drop (tip up), centred at (x,y), size ≈ height. rot rotates around its centre. */
export function drop(x, y, size = 12, { rot = 0, filled = false } = {}) {
  const m = mapper({ x, y, s: size, rot });
  return path(mapSegs(m, ['M', [0, -0.58], 'C', [0.12, -0.36], [0.36, -0.14], [0.36, 0.1], 'C', [0.36, 0.32], [0.2, 0.44], [0, 0.44],
    'C', [-0.2, 0.44], [-0.36, 0.32], [-0.36, 0.1], 'C', [-0.36, -0.14], [-0.12, -0.36], [0, -0.58], 'Z']), filled ? K : W);
}

/** A small cluster of drops (water, rain, sweat). */
export function drops(x, y, { n = 3, size = 11, spread = 16, filled = false } = {}) {
  const o = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1) - 0.5;
    o.push(drop(x + t * spread * 2, y + (i % 2 ? size * 0.7 : 0), size, { filled }));
  }
  return o.join('');
}

/** "Ouch" marks: n short zig-zags radiating from (x,y) at distance r, centred on `angle` (deg). */
export function painMarks(x, y, { r = 10, n = 3, len = 10, angle = -90, spread = 120 } = {}) {
  const o = [];
  for (let i = 0; i < n; i++) {
    const t = (angle + (n === 1 ? 0 : -spread / 2 + spread * i / (n - 1))) * Math.PI / 180;
    const ux = Math.cos(t), uy = Math.sin(t), nx = -uy, ny = ux, w = len * 0.22;
    const s0 = [x + ux * r, y + uy * r];
    const at = (k, side) => [s0[0] + ux * len * k + nx * w * side, s0[1] + uy * len * k + ny * w * side];
    o.push(polyline([s0, at(0.33, 1), at(0.66, -1), at(1, 0)]));
  }
  return o.join('');
}

/** Three growing Z letters (sleep), starting bottom-left at (x,y). */
export function zzz(x, y, size = 24) {
  const o = [];
  let zx = x, zy = y;
  for (const k of [0.26, 0.34, 0.44]) {
    const z = size * k;
    o.push(polyline([[zx, zy - z], [zx + z, zy - z], [zx, zy], [zx + z, zy]], `stroke-width="${r1(Math.min(STROKE, Math.max(2.4, z * 0.22)))}"`));
    zx += z * 1.2; zy -= z * 0.6;
  }
  return o.join('');
}

/** Four-point sparkle. */
export function sparkle(x, y, size = 10) {
  const s = size, k = s * 0.18;
  return path(['M', [x, y - s], 'Q', [x + k, y - k], [x + s, y], 'Q', [x + k, y + k], [x, y + s], 'Q', [x - k, y + k], [x - s, y], 'Q', [x - k, y - k], [x, y - s], 'Z'], W);
}

const boldW = (bold, size) => (bold ? ` stroke-width="${r1(Math.max(STROKE, size * 0.13))}"` : '');

/** Question mark drawn with strokes (size = height). */
export function questionMark(x, y, size = 40, { bold = true } = {}) {
  const m = mapper({ x, y, s: size });
  return path(mapSegs(m, ['M', [-0.24, -0.24], 'C', [-0.24, -0.54], [0.26, -0.56], [0.26, -0.26], 'C', [0.26, -0.06], [0, -0.04], [0, 0.16]]), boldW(bold, size).trim()) +
    circle(x, y + size * 0.4, Math.max(2.2, size * 0.075), DOT);
}

export function cross(x, y, size = 20, { bold = false } = {}) {
  const h = size / 2;
  return path(['M', [x - h, y - h], 'L', [x + h, y + h], 'M', [x + h, y - h], 'L', [x - h, y + h]], boldW(bold, size).trim());
}
export function check(x, y, size = 20, { bold = false } = {}) {
  return polyline([[x - size * 0.45, y], [x - size * 0.12, y + size * 0.34], [x + size * 0.48, y - size * 0.38]], boldW(bold, size).trim());
}
export function plusSign(x, y, size = 20, { circle: ring = false, bold = false } = {}) {
  const h = size / 2;
  return (ring ? circle(x, y, h * 1.45, W) : '') + path(['M', [x - h, y], 'L', [x + h, y], 'M', [x, y - h], 'L', [x, y + h]], boldW(bold, size).trim());
}

// ─────────────────────────── places & furniture ───────────────────────────

/** House outline standing on (x,y) (bottom centre). */
export function house(x, y = GROUND, w = 60, h = 56) {
  const a = w / 2, wa = a * 0.78, ey = y - h * 0.56;
  return path(['M', [x - wa, ey + 2], 'L', [x - wa, y], 'L', [x + wa, y], 'L', [x + wa, ey + 2]], W) +
    path(['M', [x - a, ey + 4], 'L', [x, y - h], 'L', [x + a, ey + 4]], W) +
    path(['M', [x - wa * 0.62, y], 'L', [x - wa * 0.62, y - h * 0.3], 'Q', [x - wa * 0.62, y - h * 0.36], [x - wa * 0.38, y - h * 0.36],
      'Q', [x - wa * 0.14, y - h * 0.36], [x - wa * 0.14, y - h * 0.3], 'L', [x - wa * 0.14, y]]) +
    rect(x + wa * 0.16, y - h * 0.38, wa * 0.48, h * 0.18, 1.5);
}

/** Bed metrics shared by bed() and designers (k = w/86). */
export function bedPoints({ x = 50, y = GROUND, w = 86 } = {}) {
  const k = w / 86, left = x - w / 2, right = x + w / 2;
  return { k, left, right, top: r1(y - 30 * k), headX: r1(left + 16 * k), y };
}

/**
 * Hospital bed seen from the side, standing on (x, y), headboard on the left.
 * patient: true or person() options (lying figure), blanket (default true with patient), rails (default true).
 */
export function bed({ x = 50, y = GROUND, w = 86, rails = true, patient = null, blanket = undefined, facing = 'right' } = {}) {
  const { k, left, right } = bedPoints({ x, y, w });
  const mt = y - 30 * k;
  const flip = facing === 'left';
  const X = v => (flip ? 2 * x - v : v); // mirror around x for a headboard on the right
  const o = [];
  // wheels & legs
  for (const wx of [left + 10 * k, right - 10 * k]) {
    o.push(line(X(wx), y - 8 * k, X(wx), mt + 8 * k), circle(X(wx), y - 3.6 * k, 3.6 * k, W));
  }
  // frame
  o.push(rect(Math.min(X(left + 3 * k), X(right - 3 * k)), mt + 6 * k, w - 6 * k, 5 * k, 2 * k, W));
  // head- and footboard
  const hb = [left + 1.5 * k, mt - 26 * k, 7 * k, 38 * k], fb = [right - 8.5 * k, mt - 14 * k, 7 * k, 26 * k];
  for (const [bx, by, bw, bh] of [hb, fb]) o.push(rect(flip ? 2 * x - bx - bw : bx, by, bw, bh, 3 * k, W));
  // mattress
  o.push(rect(Math.min(X(left + 8 * k), X(right - 8 * k)), mt, w - 16 * k, 7 * k, 3 * k, W));
  // pillow
  o.push(path(['M', [X(left + 10 * k), mt + 1], 'Q', [X(left + 9 * k), mt - 8 * k], [X(left + 18 * k), mt - 8 * k], 'L', [X(left + 26 * k), mt - 7.5 * k],
    'Q', [X(left + 30 * k), mt - 4 * k], [X(left + 27 * k), mt + 1], 'Z'], W));
  if (patient) {
    const po = typeof patient === 'object' ? patient : {};
    const bd = BODY[po.child ? 'child' : 'adult'];
    const sc = po.scale ?? (po.child ? 0.86 : 0.72) * k;
    const ph = bd.H * sc;
    const headTop = left + 9 * k;
    const px = headTop + ph / 2;
    o.push(person({ expr: 'neutral', ...po, legs: 'lie', facing: flip ? 'left' : 'right', x: X(px), y: mt - 0.5, scale: sc }));
    if (blanket !== false) {
      const bx0 = headTop + bd.r * 2 * sc + 1.5 * k, bx1 = right - 8.5 * k, bt = mt - bd.sw * 2 * sc - 7;
      o.push(path(['M', [X(bx0), mt + 5 * k], 'L', [X(bx0), bt + 3], 'Q', [X(bx0), bt], [X(bx0 + 4), bt],
        'C', [X(bx0 + (bx1 - bx0) * 0.5), bt - 1], [X(bx1 - 10 * k), bt + 6 * k], [X(bx1 - 4 * k), bt + 7 * k],
        'Q', [X(bx1), bt + 8 * k], [X(bx1), bt + 13 * k], 'L', [X(bx1), mt + 5 * k], 'Z'], W));
      o.push(line(X(bx0 + 7 * k), bt + 1.5, X(bx0 + 7 * k), mt + 2 * k));
    }
  }
  if (rails) {
    const r0 = left + 44 * k, r1x = left + 70 * k, ry = mt - 10 * k;
    o.push(line(X(r0), ry, X(r1x), ry));
    for (let i = 0; i < 4; i++) { const rx = r0 + (r1x - r0) * i / 3; o.push(line(X(rx), ry, X(rx), mt + (i % 3 ? -1 : 6) * k)); }
  }
  return o.join('');
}

/** Side-view chair standing on (x,y). seat = y of the seat top; back on the side opposite to `facing`. */
export function chair({ x = 50, y = GROUND, seat = y - 24, depth = 22, facing = 'right', back = 26 } = {}) {
  const d = facing === 'left' ? -1 : 1, bx = x - d * depth / 2, fx = x + d * depth / 2;
  return line(bx, seat - back, bx, y) + line(fx, seat, fx, y) + line(bx, seat, fx, seat) +
    line(bx, seat - back * 0.55, bx, seat - back * 0.55);
}

/** Hospital sign: rounded square with a bold 'H' (never a red-cross emblem). */
export function hospitalSign(x, y, size = 40) {
  const h = size / 2, sw = `stroke-width="${r1(Math.max(STROKE, size * 0.11))}"`;
  return rect(x - h, y - h, size, size, size * 0.2, W) +
    path(['M', [x - h * 0.42, y - h * 0.55], 'L', [x - h * 0.42, y + h * 0.55], 'M', [x + h * 0.42, y - h * 0.55], 'L', [x + h * 0.42, y + h * 0.55],
      'M', [x - h * 0.42, y], 'L', [x + h * 0.42, y]], sw);
}

/**
 * Row of n things (usually people) spread over width w, centred on x.
 * draw(i, {x, y, i, n}) returns markup. order 'center' draws the middle one last (on top).
 */
export function group(n, draw, { x = 50, y = GROUND, w = 84, order = 'ltr' } = {}) {
  const idx = [...Array(Math.max(0, n | 0)).keys()];
  if (order === 'center') idx.sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
  return idx.map(i => draw(i, { x: x - w / 2 + w * (i + 0.5) / n, y, i, n })).join('');
}

// ─────────────────────────── preview gallery ───────────────────────────

const cell = (id, lemma, svg) => ({ id, lemma, svg });
const G0 = GROUND;

export const preview = [
  // people: poses
  cell('p_down', 'adulto', person({})),
  cell('p_child', 'bambino ×1.2', person({ child: true, scale: 1.2, hair: 'curly' })),
  cell('p_girl', 'bambina', person({ child: true, scale: 1.2, hair: 'pigtails', extra: 'skirt bow', expr: 'very-happy' })),
  cell('p_up', 'up', person({ arms: 'up', expr: 'very-happy', hair: 'ponytail' })),
  cell('p_out', 'out', person({ arms: 'out', hair: 'long', extra: 'skirt' })),
  cell('p_wave', 'wave', person({ arms: 'wave', child: true, scale: 1.2, facing: 'right' })),
  cell('p_point', 'point', person({ arms: 'point', facing: 'right' })),
  cell('p_hug', 'hug', person({ arms: 'hug', expr: 'calm', hair: 'long' })),
  cell('p_hold', 'hold+prop', person({ arms: 'hold', child: true, scale: 1.2, prop: (() => { const p = personPoints({ arms: 'hold', child: true, scale: 1.2 }); return heart(p.chest.x, p.hand.front.y - 3, 20); })() })),
  cell('p_reach', 'reach', person({ arms: 'reach', facing: 'right', hair: 'curly' })),
  cell('p_belly', 'belly', person({ arms: 'hands-on-belly', expr: 'pain', extra: 'pyjamas', child: true, scale: 1.2 })),
  cell('p_hips', 'hips', person({ arms: 'hips', expr: 'angry' })),
  cell('p_head', 'head', person({ arms: 'head', expr: 'pain', child: true, scale: 1.2, extra: 'pyjamas' })),
  cell('p_mouth', 'mouth', person({ arms: 'mouth', expr: 'neutral', facing: 'right', child: true, scale: 1.2 })),
  cell('p_ear', 'ear', person({ arms: 'ear', expr: 'surprised', facing: 'right' }) + soundWaves(84, 30, { angle: 180, size: 14 })),
  cell('p_chin', 'chin', person({ arms: 'chin', expr: 'confused', facing: 'right' }) + questionMark(80, 22, 24)),
  cell('p_eyes', 'eyes', person({ arms: 'eyes', expr: 'none', child: true, scale: 1.2, hair: 'ponytail' })),
  cell('p_cross', 'cross', person({ arms: 'cross', expr: 'bored', extra: 'glasses beard', hair: 'bald' })),
  cell('p_shrug', 'shrug', person({ arms: 'shrug', expr: 'confused' })),
  cell('p_stop', 'stop', person({ arms: 'stop', expr: 'angry', facing: 'right' })),
  cell('p_offer', 'give', person({ arms: 'give', facing: 'right', expr: 'happy', hair: 'long' })),
  // legs
  cell('l_walk', 'walk', person({ legs: 'walk', facing: 'right' }) + motionLines(22, 50, { dir: 'left' })),
  cell('l_run', 'run', person({ legs: 'run', facing: 'right', child: true, scale: 1.2, expr: 'very-happy' }) + motionLines(18, 52, { dir: 'left', len: 12 })),
  cell('l_jump', 'jump', person({ legs: 'jump', arms: 'up', child: true, scale: 1.2, expr: 'laughing' })),
  cell('l_sit', 'sit+chair', (() => { const o = { legs: 'sit', facing: 'right', x: 44 }; const p = personPoints(o); return chair({ x: (p.seat.back + p.seat.knee.x) / 2, seat: p.seat.y, depth: Math.abs(p.seat.knee.x - p.seat.back) }) + person(o); })()),
  cell('l_lie', 'lie', person({ legs: 'lie', x: 50, y: 70, expr: 'sleepy' }) + line(8, 72, 92, 72)),
  cell('bed_patient', 'paziente', bed({ patient: { expr: 'sick', child: true, hair: 'short' } }) + zzz(70, 30, 22)),
  // roles
  cell('r_doctor', 'dottore', person({ extra: 'coat stethoscope glasses', hair: 'short' })),
  cell('r_doctor2', 'dottoressa', person({ extra: 'coat stethoscope', hair: 'ponytail', arms: 'wave', facing: 'right' })),
  cell('r_nurse', 'infermiere', person({ extra: 'coat cap mask', arms: 'hold' })),
  cell('r_grandpa', 'nonno', person({ hair: 'bald', extra: 'glasses moustache', expr: 'happy' })),
  cell('r_two', 'mamma+bambino', person({ x: 32, scale: 0.92, facing: 'right', hair: 'long', extra: 'skirt' }) + person({ x: 72, scale: 0.92, child: true, facing: 'left', arms: 'wave' })),
  cell('r_group', 'gruppo', group(3, (i, p) => person({ ...p, scale: 0.78, child: true, hair: ['ponytail', 'short', 'curly'][i], expr: 'happy' }), { order: 'center' })),
  // faces
  ...EXPRESSIONS.filter(e => e !== 'none').map(e => cell('f_' + e, e, head({ x: 50, y: 52, r: 36, expr: e, hair: e === 'shy' ? 'pigtails' : 'none' }))),
  cell('h_hair', 'capelli', ['short', 'long', 'ponytail', 'curly', 'pigtails', 'bald'].map((h, i) => head({ x: 20 + (i % 3) * 30, y: i < 3 ? 30 : 74, r: 11, hair: h })).join('')),
  cell('h_extra', 'accessori', [['glasses'], ['beard'], ['mask'], ['cap'], ['moustache', 'glasses'], ['bow']].map((e, i) => head({ x: 20 + (i % 3) * 30, y: i < 3 ? 30 : 74, r: 11, hair: i === 5 ? 'long' : 'short', extra: e })).join('')),
  // hands
  cell('hand_open', 'mano', hand({ x: 52, y: 50, size: 70 })),
  cell('hand_point', 'indicare', hand({ x: 54, y: 46, size: 64, kind: 'point' })),
  cell('hand_thumb', 'pollice su', hand({ x: 52, y: 44, size: 64, kind: 'thumb' })),
  cell('hand_palmup', 'dare', hand({ x: 46, y: 60, size: 70, kind: 'palmup' }) + circle(62, 46, 10, W)),
  // signs & marks
  cell('m_arrows', 'frecce', arrow(14, 30, 86, 30) + arrow(14, 52, 86, 52, { head: 'both' }) + arrow(14, 76, 86, 76, { filled: true })),
  cell('m_curved', 'curva', curvedArrow(20, 70, 80, 70, { bend: 0.5 }) + curvedArrow(76, 30, 24, 30, { bend: 0.3 })),
  cell('m_motion', 'movimento', motionLines(50, 30, { dir: 'left', len: 30 }) + motionLines(50, 72, { kind: 'shake', w: 18 }) + circle(50, 72, 10, W)),
  cell('m_sound', 'suono', soundWaves(28, 50, { size: 40, spread: 90 }) + circle(24, 50, 5, DOT)),
  cell('m_speech', 'fumetto', speechBubble(50, 44, 76, 50)),
  cell('m_thought', 'pensiero', thoughtBubble(56, 40, 74, 52)),
  cell('m_heart_star', 'cuore stella', heart(30, 34, 36) + heart(72, 34, 30, { filled: true }) + star(30, 72, 18) + star(72, 72, 16, { filled: true })),
  cell('m_drops', 'gocce', drops(50, 40, { n: 3, size: 20, spread: 22 }) + drop(50, 78, 22, { filled: true })),
  cell('m_pain', 'dolore', painMarks(50, 56, { r: 12, len: 16, spread: 140 }) + circle(50, 60, 8, DOT)),
  cell('m_zzz', 'zzz', zzz(18, 72, 60)),
  cell('m_sparkle', 'brillare', sparkle(42, 54, 26) + sparkle(76, 26, 12) + sparkle(78, 78, 9)),
  cell('m_q', 'domanda', questionMark(50, 50, 70)),
  cell('m_signs', 'sì no più', check(28, 30, 30, { bold: true }) + cross(72, 30, 26, { bold: true }) + plusSign(50, 72, 22, { circle: true })),
  cell('o_house', 'casa', house(50, G0, 76, 72)),
  cell('o_bed', 'letto', bed({})),
  cell('o_h', 'ospedale', hospitalSign(50, 48, 64)),
  // composition examples for designers
  cell('ex_give', 'dare (persona+oggetto)', (() => {
    const o = { x: 32, scale: 0.85, facing: 'right', arms: 'offer', child: true, hair: 'ponytail' };
    const p = personPoints(o);
    return person(o) + circle(p.hand.front.x + 8, p.hand.front.y - 9, 8, W) + arrow(60, 40, 84, 40, { size: 7 });
  })()),
  cell('ex_talk', 'parlare (due persone)', person({ x: 30, scale: 0.8, facing: 'right' }) + person({ x: 72, scale: 0.8, facing: 'left', child: true, arms: 'wave' }) + speechBubble(50, 13, 30, 15, { tail: 'left' })),
  cell('ex_sit', 'aspettare (seduto)', (() => {
    const o = { legs: 'sit', facing: 'right', x: 36, expr: 'bored', child: true, scale: 1.1 };
    const p = personPoints(o);
    return chair({ x: (p.seat.back + p.seat.knee.x) / 2, seat: p.seat.y, depth: Math.abs(p.seat.knee.x - p.seat.back), back: 30 }) + person(o) + thoughtBubble(80, 20, 28, 20, { tail: 'left' });
  })()),
  cell('ex_hurt', 'mal di pancia', person({ arms: 'hands-on-belly', expr: 'pain', child: true, scale: 1.15, extra: 'pyjamas' }) + painMarks(50, 66, { r: 25, angle: 0, spread: 50, n: 2 }) + painMarks(50, 66, { r: 25, angle: 180, spread: 50, n: 2 })),
];
