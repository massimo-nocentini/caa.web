// Category "people" (Persone): personal pronouns, family, hospital staff and
// other people a child meets in a paediatric ward. Every drawing is original,
// built from the shared kit (js/symbols/kit.js) so it matches the family style.
import {
  GROUND, r1, path, circle, ellipse, line, polyline, rect,
  person, personPoints, head, hair, hand, arrow, heart, group, speechBubble,
} from './kit.js';

const W = 'fill="#fff"';
const K = 'fill="currentColor"';

// ─────────────────────────── local helpers ───────────────────────────

/**
 * Two figures holding hands: `a` keeps its options, `b` (usually a child, front arm 'out')
 * is scaled and moved so that its front hand meets a's front hand.
 * Returns {svg, a, b} with the final options.
 */
function handInHand(a, b) {
  const pa = personPoints(a);
  const unit = personPoints({ ...b, x: 0, y: GROUND, scale: 1 });
  // hand height above ground at scale 1 → scale that matches a's hand height
  const sc = b.scale ?? (GROUND - pa.hand.front.y) / (GROUND - unit.hand.front.y);
  const u2 = personPoints({ ...b, x: 0, y: GROUND, scale: sc });
  const bb = { ...b, scale: r1(sc * 100) / 100, x: r1(pa.hand.front.x - u2.hand.front.x) };
  return { svg: person(b.behind ? bb : a) + person(b.behind ? a : bb), a, b: bb };
}

/** Wrapped present: box + ribbon + bow, bottom centre at (x, y). */
function gift(x, y, w) {
  const h = w * 0.78, lid = w * 0.22;
  return rect(x - w / 2, y - h, w, h, 2, W) + rect(x - w / 2 - 2, y - h - lid, w + 4, lid, 2, W) +
    line(x, y - h - lid, x, y) +
    path(['M', [x, y - h - lid], 'Q', [x - w * 0.42, y - h - lid - w * 0.42], [x - w * 0.12, y - h - lid - 1], 'Z',
      'M', [x, y - h - lid], 'Q', [x + w * 0.42, y - h - lid - w * 0.42], [x + w * 0.12, y - h - lid - 1], 'Z'], W);
}

/** Walking cane from the hand (x, y) to the ground, hook towards `dir`. */
function cane(x, y, dir = 1) {
  return path(['M', [x - dir * 7, y + 2], 'Q', [x - dir * 7, y - 5], [x, y - 5], 'Q', [x + dir * 4, y - 5], [x + dir * 4, y + 2], 'L', [x + dir * 4, GROUND]]);
}

/** Gentleman's hat (solid crown + brim) on a head {x, y, r}. */
function hat({ x, y, r }) {
  const by = y - 0.62 * r, top = y - 1.55 * r;
  return path(['M', [x - 0.78 * r, by], 'L', [x - 0.7 * r, top + 0.15 * r], 'Q', [x - 0.68 * r, top], [x - 0.45 * r, top],
    'Q', [x, top + 0.25 * r], [x + 0.45 * r, top], 'Q', [x + 0.68 * r, top], [x + 0.7 * r, top + 0.15 * r], 'L', [x + 0.78 * r, by], 'Z'], K) +
    path(['M', [x - 1.4 * r, by + 0.12 * r], 'Q', [x, by - 0.25 * r], [x + 1.4 * r, by + 0.12 * r]]);
}

/** Lady's hat on a head {x, y, r}: white rounded crown, black band, wide soft brim. */
function ladyHat({ x, y, r }) {
  const by = y - 0.6 * r;
  return path(['M', [x - 0.86 * r, by], 'C', [x - 0.95 * r, y - 2.15 * r], [x + 0.95 * r, y - 2.15 * r], [x + 0.86 * r, by], 'Z'], W) +
    path(['M', [x - 0.88 * r, by - 0.34 * r], 'Q', [x, by - 0.52 * r], [x + 0.88 * r, by - 0.34 * r]]) +
    circle(x + 0.55 * r, by - 0.55 * r, 0.2 * r, K) +
    path(['M', [x - 1.75 * r, by + 0.25 * r], 'Q', [x, by - 0.4 * r], [x + 1.75 * r, by + 0.25 * r]], W);
}

/** Tie on the chest of a front-facing figure (p = personPoints). */
function tie(p) {
  const s = p.scale, x = p.chest.x, y0 = p.chest.y - 9 * s;
  return path(['M', [x - 2.6 * s, y0], 'L', [x + 2.6 * s, y0], 'L', [x + 1.6 * s, y0 + 4 * s], 'Z'], K) +
    path(['M', [x - 1.6 * s, y0 + 4 * s], 'L', [x + 1.6 * s, y0 + 4 * s], 'L', [x + 3.4 * s, y0 + 17 * s], 'L', [x, y0 + 21 * s], 'L', [x - 3.4 * s, y0 + 17 * s], 'Z'], K);
}

/** Headphones over a head {x, y, r}. White halo keeps band and earcups crisp over dark hair. */
function headphones({ x, y, r }) {
  const band = ['M', [x - 1.12 * r, y + 0.05 * r], 'C', [x - 1.25 * r, y - 1.55 * r], [x + 1.25 * r, y - 1.55 * r], [x + 1.12 * r, y + 0.05 * r]];
  const ear = x0 => rect(x0, y - 0.32 * r, 0.42 * r, 0.75 * r, 0.18 * r, 'fill="#fff" stroke="#fff" stroke-width="5"') +
    rect(x0, y - 0.32 * r, 0.42 * r, 0.75 * r, 0.18 * r, K);
  return path(band, 'stroke="#fff" stroke-width="8"') + path(band) + ear(x - 1.38 * r) + ear(x + 0.96 * r);
}

/** Clown accessories on a head {x, y, r}: big round nose, cone hat with pompom. */
function clownHead({ x, y, r }) {
  const ax = x + 0.12 * r, ay = y - 2.0 * r; // apex
  const fw = `stroke-width="${r1(Math.min(3.5, Math.max(2, r * 0.21)))}"`;
  // own face (drawn on a head with expr 'none'): high dot eyes, big round nose, wide smile
  const face = [-1, 1].map(sd => circle(x + sd * 0.36 * r, y - 0.24 * r, Math.max(1.35, 0.1 * r), 'fill="currentColor" stroke="none"')).join('') +
    circle(x, y + 0.1 * r, 0.25 * r, 'fill="currentColor" stroke="none"') +
    path(['M', [x - 0.6 * r, y + 0.3 * r], 'Q', [x, y + 0.95 * r], [x + 0.6 * r, y + 0.3 * r]], fw);
  return face +
    path(['M', [x - 0.7 * r, y - 0.72 * r], 'L', [ax, ay], 'L', [x + 0.72 * r, y - 0.66 * r], 'Q', [x, y - 0.95 * r], [x - 0.7 * r, y - 0.72 * r], 'Z'], W) +
    path(['M', [x - 0.38 * r, y - 1.25 * r], 'Q', [x + 0.05 * r, y - 1.38 * r], [x + 0.44 * r, y - 1.22 * r]]) +
    circle(ax, ay - 0.1 * r, 0.24 * r, K);
}

/** Syringe pointing up, centred on (x, y), length l. */
function syringe(x, y, l = 26) {
  const w = l * 0.32, top = y - l / 2, bot = y + l / 2;
  return line(x, top - l * 0.28, x, top) + rect(x - w / 2, top, w, l * 0.62, 1.5, W) +
    line(x - w / 2, top + l * 0.22, x, top + l * 0.22) + line(x - w / 2, top + l * 0.4, x, top + l * 0.4) +
    line(x, top + l * 0.62, x, bot) + line(x - w * 0.6, bot, x + w * 0.6, bot) +
    line(x - w * 0.75, top + l * 0.62, x + w * 0.75, top + l * 0.62);
}

/** School board on an easel: letters A and B drawn with strokes. */
function board(x0, y0, x1, y1) {
  const cx = (x0 + x1) / 2, w = x1 - x0, h = y1 - y0;
  const ax = x0 + w * 0.3, bx = x0 + w * 0.62, ty = y0 + h * 0.25, by = y0 + h * 0.75, aw = w * 0.15;
  return line(x0 + 6, y1, x0 + 2, GROUND) + line(x1 - 6, y1, x1 - 2, GROUND) +
    rect(x0, y0, w, h, 3, W) +
    path(['M', [ax - aw, by], 'L', [ax, ty], 'L', [ax + aw, by], 'M', [ax - aw * 0.55, by - h * 0.18], 'L', [ax + aw * 0.55, by - h * 0.18]]) +
    path(['M', [bx, by], 'L', [bx, ty], 'L', [bx + aw * 0.7, ty], 'Q', [bx + aw * 1.4, ty], [bx + aw * 1.4, ty + h * 0.12], 'Q', [bx + aw * 1.4, y0 + h * 0.5], [bx + aw * 0.6, y0 + h * 0.5],
      'L', [bx, y0 + h * 0.5], 'M', [bx + aw * 0.6, y0 + h * 0.5], 'Q', [bx + aw * 1.6, y0 + h * 0.5], [bx + aw * 1.6, y0 + h * 0.63], 'Q', [bx + aw * 1.6, by], [bx + aw * 0.7, by], 'L', [bx, by]]);
}

/** Pointing hand (index to the right) used by third-person pronouns. */
const pointer = (x = 20, y = 52, size = 34) => hand({ x, y, size, kind: 'point' });

/** Simple roof over a group (famiglia). */
const roof = (x, y, w, h) => path(['M', [x - w / 2, y], 'L', [x, y - h], 'L', [x + w / 2, y]]);

/** Soft rounded armchair facing right, supporting a seated figure (p = personPoints). */
function armchair(p) {
  const bx = p.seat.back, sy = p.seat.y, fx = p.seat.knee.x - 2;
  const backTop = sy - 26, cushionH = 6.5;
  return path(['M', [bx - 4, sy + cushionH], 'L', [bx - 5, backTop + 5], 'Q', [bx - 5, backTop], [bx, backTop],
    'Q', [bx + 5, backTop], [bx + 5, backTop + 5], 'L', [bx + 5, sy], 'Z'], W) +
    rect(bx - 4, sy - 1, fx - bx + 5, cushionH + 1, 3.2, W) +
    line(bx - 1, sy + cushionH, bx - 2.5, GROUND) +
    line(fx - 5, sy + cushionH, fx - 4.5, GROUND);
}

/** Simple rounded stool/pouf under a seated child (p = personPoints, facing left). */
function stool(p) {
  const lx = p.seat.knee.x + 2, rx = p.seat.back + 0.5, sy = p.seat.y, h = 6;
  return rect(lx, sy - 1, rx - lx, h + 1, 3, W) +
    line(lx + 3, sy + h, lx + 2, GROUND) +
    line(rx - 3, sy + h, rx - 2, GROUND);
}

/** Adult shirt collar + waist belt on a front-facing figure (p = personPoints). */
function shirtAndBelt(p) {
  const s = p.scale, x = p.chest.x;
  const shY = p.chest.y - 9.5 * s;
  const beltY = p.hip.y - 5.5 * s;
  const hw = 12 * s;
  return path(['M', [x - 5.8 * s, shY], 'L', [x, shY + 7 * s], 'L', [x + 5.8 * s, shY]]) +
    line(x - hw + 1.5, beltY, x + hw - 1.5, beltY) +
    rect(x - 3 * s, beltY - 2.2 * s, 6 * s, 4.4 * s, 1, W);
}

/** Child bib overalls (salopette) straps + chest bib on a front-facing child (p = personPoints). */
function overalls(p) {
  const s = p.scale, x = p.chest.x;
  const shY = p.chest.y - 6.8 * s;
  const bibY = p.chest.y + 1.8 * s;
  const hw = 10 * s;
  return line(x - 5.2 * s, shY, x - 5.2 * s, bibY) +
    line(x + 5.2 * s, shY, x + 5.2 * s, bibY) +
    line(x - hw + 1.8, bibY, x + hw - 1.8, bibY) +
    circle(x - 5.2 * s, bibY + 3.6 * s, 1.45 * s, 'fill="currentColor" stroke="none"') +
    circle(x + 5.2 * s, bibY + 3.6 * s, 1.45 * s, 'fill="currentColor" stroke="none"');
}

/** Bold tilted ribbon bow for neonata, centred at (x, y) with half-width b. */
function babyBow(x, y, b = 10, rotDeg = 26) {
  const a = rotDeg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const M = ([lx, ly]) => [x + c * lx - s * ly, y + s * lx + c * ly];
  const wing = sd => ['M', M([0, 0]), 'L', M([sd * b, -b * 0.62]), 'Q', M([sd * b * 1.18, 0]), M([sd * b, b * 0.62]), 'Z'];
  const segs = [...wing(-1), ...wing(1)];
  return path(segs, 'fill="#fff" stroke="#fff" stroke-width="6.5"') + path(segs, K) +
    circle(x, y, b * 0.28, 'fill="#fff" stroke="currentColor" stroke-width="2.2"');
}

// ─────────────────────────── drawings ───────────────────────────

const ART = {};
const ART_F = {};

// io: a child with a hand warmly on their chest, and a bold straight arrow pointing straight to them
ART.io = (() => {
  const o = { x: 38, child: true, scale: 1.12, arms: ['down', 'hug'], expr: 'very-happy', hair: 'short' };
  const p = personPoints(o);
  return person(o) + arrow(89, p.chest.y, p.chest.x + 22, p.chest.y, { size: 11, filled: true });
})();

// tu: I (small, left) point at you (right, looking back at me)
ART.tu = (() => {
  const me = { x: 22, scale: 0.78, child: true, facing: 'right', arms: 'point', hair: 'short', expr: 'happy' };
  const you = { x: 72, scale: 1.0, child: true, facing: 'left', hair: 'curly', expr: 'happy' };
  return person(me) + person(you);
})();

// lui: pointing hand → a boy
ART.lui = pointer(25, 48, 32) + person({ x: 64, child: true, scale: 1.15, hair: 'short', expr: 'happy' });

// lei: pointing hand → a girl
ART.lei = pointer(25, 48, 32) + person({ x: 64, child: true, scale: 1.15, hair: 'pigtails', extra: 'skirt', expr: 'happy' });

// noi: me and my friends in a chain, holding hands
ART.noi = (() => {
  const s = 0.74, reach = personPoints({ child: true, arms: 'out', x: 0, scale: s }).hand.front.x * 0.78;
  const xs = [52 - 2 * reach, 52, 52 + 2 * reach];
  const arms = [['out', 'down'], ['out', 'out'], ['down', 'out']];
  const hairs = ['ponytail', 'short', 'curly'];
  return [0, 1, 2].map(i => person({ x: xs[i], scale: s, child: true, arms: arms[i], hair: hairs[i], extra: i === 0 ? 'skirt' : '', expr: 'very-happy' })).join('');
})();

// voi: I point at you two
ART.voi = (() => {
  const me = { x: 15, scale: 0.64, child: true, facing: 'right', arms: 'point', hair: 'short' };
  return person(me) + person({ x: 53, scale: 0.74, child: true, facing: 'left', hair: 'long', extra: 'skirt' }) +
    person({ x: 80, scale: 0.74, child: true, facing: 'left', hair: 'curly' });
})();

// loro: pointing hand → a boy and a girl
ART.loro = pointer(22, 46, 28) +
  person({ x: 53, child: true, scale: 0.76, hair: 'short' }) + person({ x: 80, child: true, scale: 0.76, hair: 'long', extra: 'skirt' });

// tutti: everybody — three grown-ups behind, two children in front, the outer arms raised
ART.tutti = [0, 1, 2].map(i => person({
  x: [21, 50, 79][i], scale: 0.66, hair: ['long', 'short', 'curly'][i], extra: i === 0 ? 'skirt' : '',
  arms: i === 0 ? ['down', 'up'] : i === 2 ? ['up', 'down'] : 'down', expr: 'very-happy',
})).join('') + [0, 1].map(i => person({
  x: [34.5, 65.5][i], scale: 0.58, child: true, hair: ['pigtails', 'short'][i], extra: i === 0 ? 'skirt' : '', expr: 'very-happy',
})).join('');

// gente: a crowd (back row of heads, front row of people)
ART.gente = [24, 42, 58, 76].map((x, i) => head({ x, y: 28, r: 9, hair: ['short', 'long', 'curly', 'short'][i], expr: 'neutral' })).join('') +
  group(3, (i, q) => person({ ...q, scale: 0.72, hair: ['ponytail', 'short', 'long'][i], extra: i === 2 ? 'skirt' : '', expr: 'neutral' }), { w: 84 });

// persona: one adult, no gender cues
ART.persona = person({ hair: 'none', expr: 'happy' });

// uomo / donna
ART.uomo = (() => {
  const o = { scale: 1.02, hair: 'short', expr: 'happy' };
  return person(o) + shirtAndBelt(personPoints(o));
})();
ART.donna = person({ hair: 'long', extra: 'skirt', expr: 'happy' });

// mamma: woman holding a child's hand
ART.mamma = handInHand({ x: 34, scale: 0.98, facing: 'right', hair: 'long', extra: 'skirt' },
  { child: true, facing: 'left', arms: ['out', 'down'], hair: 'short' }).svg;

// papà: bearded man holding a child's hand
ART.papa = handInHand({ x: 34, scale: 0.98, facing: 'right', hair: 'short', extra: 'beard' },
  { child: true, facing: 'left', arms: ['out', 'down'], hair: 'ponytail' }).svg;

// genitori: dad and mum holding hands
ART.genitori = handInHand({ x: 30, scale: 0.92, facing: 'right', hair: 'short', extra: 'beard' },
  { scale: 0.92, facing: 'left', arms: ['out', 'down'], hair: 'long', extra: 'skirt' }).svg + heart(50, 14, 14, { filled: true });

// famiglia: dad, mum and child under one roof
ART.famiglia = roof(50, 30, 88, 22) +
  person({ x: 24, scale: 0.72, hair: 'short', extra: 'beard' }) +
  person({ x: 76, scale: 0.72, hair: 'long', extra: 'skirt' }) +
  person({ x: 50, scale: 0.72, child: true, hair: 'short', arms: 'up', expr: 'very-happy' });

// fratello: a boy holding his little sibling's hand
ART.fratello = handInHand({ x: 32, scale: 1.05, child: true, facing: 'right', arms: ['out', 'down'], hair: 'short' },
  { child: true, facing: 'left', arms: ['reach', 'down'], hair: 'curly', expr: 'very-happy' }).svg;

// sorella: a girl holding her little sibling's hand
ART.sorella = handInHand({ x: 32, scale: 1.05, child: true, facing: 'right', arms: ['out', 'down'], hair: 'pigtails', extra: 'skirt' },
  { child: true, facing: 'left', arms: ['reach', 'down'], hair: 'curly', expr: 'very-happy' }).svg;

// nonno: grandpa with glasses, moustache and cane
ART.nonno = (() => {
  const o = { x: 44, hair: 'bald', extra: 'glasses moustache', facing: 'right', arms: ['out', 'down'], expr: 'happy' };
  const p = personPoints(o);
  return person(o) + cane(p.hand.front.x + 2, p.hand.front.y, 1);
})();

// nonna: grandma with white (outlined) hair in a bun, glasses, skirt and the same cane as nonno
ART.nonna = (() => {
  const o = { x: 44, scale: 0.94, hair: 'none', extra: 'glasses skirt', facing: 'right', arms: ['out', 'down'], expr: 'happy' };
  const p = personPoints(o), { x, y, r } = p.head;
  const bun = circle(x - 0.78 * r, y - 0.82 * r, 0.42 * r, W);
  const whiteHair = hair({ x, y, r, style: 'short', side: 1 }).front.replace(K, W);
  return bun + person(o) + whiteHair + cane(p.hand.front.x + 2, p.hand.front.y, 1);
})();

// bambino / bambina: visibly shorter child proportions with overalls (boy) or pigtails + skirt (girl)
ART.bambino = (() => {
  const o = { child: true, scale: 0.98, hair: 'short', expr: 'very-happy' };
  return person(o) + overalls(personPoints(o));
})();
ART_F.bambino = person({ child: true, scale: 0.98, hair: 'pigtails', extra: 'skirt', expr: 'very-happy' });

// neonato / neonata: swaddled baby with dummy (curl for boy, crisp bow for girl)
const drawNeonato = (f = false) => {
  const x = 50, y = 36, r = 17;
  // one cocoon: rounded hood around the head flowing into the wrapped body
  const cocoon = path(['M', [x, y - r - 9], 'C', [x + 22, y - r - 9], [x + 29, y - 4], [x + 27, y + 18], 'C', [x + 26, y + 40], [x + 20, GROUND], [x, GROUND],
    'C', [x - 20, GROUND], [x - 26, y + 40], [x - 27, y + 18], 'C', [x - 29, y - 4], [x - 22, y - r - 9], [x, y - r - 9], 'Z'], W);
  // the blanket's front flap: a soft V under the chin
  const flap = path(['M', [x - 25, y + 24], 'Q', [x - 6, y + 30], [x + 1, y + 46], 'M', [x + 25, y + 24], 'Q', [x + 8, y + 28], [x + 1, y + 46]]);
  const curl = path(['M', [x - 3, y - r + 2], 'Q', [x - 5, y - r - 5], [x + 2, y - r - 5], 'Q', [x + 6, y - r - 3], [x + 2, y - r]]);
  const dummy = circle(x, y + 9, 5.5, W) + circle(x, y + 9, 1.8, K);
  return cocoon + flap + head({ x, y, r, expr: 'calm', hair: 'none' }) + (f ? babyBow(x + 12.5, y - r - 1.5, 10, 28) : curl) + dummy;
};
ART.neonato = drawNeonato(false);
ART_F.neonato = drawNeonato(true);

// amico / amica: two children holding hands, with a heart (two boys / two girls)
const drawAmico = (f = false) =>
  handInHand(
    { x: 30, scale: 0.98, child: true, facing: 'right', hair: f ? 'ponytail' : 'short', extra: f ? 'skirt' : '', expr: 'very-happy' },
    { child: true, scale: 0.98, facing: 'left', arms: ['out', 'down'], hair: f ? 'long' : 'curly', extra: f ? 'skirt' : '', expr: 'very-happy' },
  ).svg + heart(50, 14, 14, { filled: true });
ART.amico = drawAmico(false);
ART_F.amico = drawAmico(true);

// dottore / dottoressa: white coat, stethoscope, glasses
ART.dottore = person({ extra: 'coat stethoscope glasses', hair: 'short', expr: 'happy' });
ART_F.dottore = person({ extra: 'coat stethoscope glasses', hair: 'long', expr: 'happy' });

// infermiere / infermiera: scrubs and cap, holding a syringe
const drawInfermiere = (f = false) => {
  const o = { x: 38, facing: 'right', arms: ['offer', 'down'], hair: f ? 'ponytail' : 'short', extra: 'pyjamas cap', expr: 'happy' };
  const p = personPoints(o);
  return person({ ...o, prop: syringe(p.hand.front.x + 1, p.hand.front.y - 7, 22) });
};
ART.infermiere = drawInfermiere(false);
ART_F.infermiere = drawInfermiere(true);

// maestro / maestra: teacher pointing at a board
const drawMaestro = (f = false) => {
  const o = { x: 26, scale: 0.88, facing: 'right', arms: 'point', hair: f ? 'long' : 'short', extra: f ? 'glasses skirt' : 'glasses' };
  return board(54, 18, 94, 58) + person(o);
};
ART.maestro = drawMaestro(false);
ART_F.maestro = drawMaestro(true);

// clown (clown di corsia): fluffy side tufts, big round nose, striped cone hat, ruff collar,
// big shoes, "ta-da" arms
ART.clown = (() => {
  const o = { arms: 'out', hair: 'none', expr: 'none', scale: 0.86 };
  const p = personPoints(o), f = p.feet, { x, y, r } = p.head;
  const tufts = [-1, 1].map(sd => [[0.92, -0.5], [1.2, -0.05], [1.02, 0.4]]
    .map(([dx, dy]) => circle(x + sd * dx * r, y + dy * r, 0.36 * r, K)).join('')).join('');
  const shoes = ellipse(f.x - 9, GROUND - 3.5, 9.5, 4.5, K) + ellipse(f.x + 9, GROUND - 3.5, 9.5, 4.5, K);
  const neck = y + r + 2.6;
  const ruff = [-2, -1, 0, 1, 2].map(i => circle(x + i * 4.6, neck + Math.abs(i) * 0.6, 3.1, W)).join('');
  return tufts + person(o) + shoes + ruff + clownHead(p.head);
})();

// volontario / volontaria: someone who gives a heart
const drawVolontario = (f = false) => {
  const o = { x: 36, facing: 'right', arms: ['offer', 'down'], hair: f ? 'ponytail' : 'short', extra: f ? 'skirt' : '', expr: 'very-happy' };
  const p = personPoints(o);
  return person({ ...o, prop: heart(p.hand.front.x + 9, p.hand.front.y - 9, 24, { filled: true }) });
};
ART.volontario = drawVolontario(false);
ART_F.volontario = drawVolontario(true);

// zio / zia: friendly adult with glasses offering a large wrapped present
const drawZio = (f = false) => {
  const o = { x: 30, scale: 0.96, facing: 'right', arms: ['offer', 'down'], hair: f ? 'long' : 'curly', extra: f ? 'glasses skirt' : 'glasses', expr: 'happy' };
  const p = personPoints(o);
  return person(o) + gift(p.hand.front.x + 8, p.hand.front.y + 1, 24);
};
ART.zio = drawZio(false);
ART_F.zio = drawZio(true);

// cugino / cugina: two children of the same age linked by a clear family tree under one grandparent
const drawCugino = (f = false) => {
  const a = { x: 25, scale: 0.65, child: true, facing: 'right', hair: f ? 'pigtails' : 'short', extra: f ? 'skirt' : '', expr: 'happy' };
  const b = { x: 75, scale: 0.65, child: true, facing: 'left', hair: f ? 'long' : 'curly', extra: f ? 'skirt' : '', expr: 'happy' };
  const ha = personPoints(a).head, hb = personPoints(b).head;
  const g = { x: 50, y: 20, r: 12 };
  const top = ha.y - ha.r - 3.5, mid = g.y + g.r + 6.5;
  const tree = polyline([[ha.x, top], [ha.x, mid], [hb.x, mid], [hb.x, top]]) + line(50, g.y + g.r, 50, mid);
  return tree + head({ ...g, expr: 'happy', hair: 'bald', extra: 'glasses moustache' }) + person(a) + person(b);
};
ART.cugino = drawCugino(false);
ART_F.cugino = drawCugino(true);

// ragazzo / ragazza: a teenager with headphones and a phone
const drawRagazzo = (f = false) => {
  const o = { x: 46, scale: 0.96, hair: f ? 'ponytail' : 'short', extra: f ? 'skirt' : '', expr: 'happy', facing: 'right', arms: ['offer', 'down'] };
  const p = personPoints(o), h = p.hand.front;
  return person({ ...o, prop: rect(h.x - 1, h.y - 15, 10, 17, 2.5, W) }) + headphones(p.head);
};
ART.ragazzo = drawRagazzo(false);
ART_F.ragazzo = drawRagazzo(true);

// signore: hat, moustache, tie
ART.signore = (() => {
  const o = { hair: 'none', extra: 'moustache', expr: 'happy', scale: 0.9 };
  const p = personPoints(o);
  return person(o) + hat(p.head) + tie(p);
})();

// signora: a lady with a brimmed hat and a handbag
ART.signora = (() => {
  const o = { hair: 'long', extra: 'skirt', expr: 'happy', scale: 0.86 };
  const p = personPoints(o), h = p.hand.front;
  const bag = path(['M', [h.x - 3, h.y + 7], 'Q', [h.x, h.y - 3], [h.x + 5, h.y + 7]]) + rect(h.x - 6, h.y + 6, 15, 12, 3, W);
  return person(o) + bag + ladyHat(p.head);
})();

// chirurgo: cap, mask, gown, clean hands up
ART.chirurgo = person({ arms: 'up', extra: 'coat cap mask', expr: 'calm' });

// psicologo / psicologa: warm eye-to-eye chat (cozy armchair + child on stool + heart speech bubble)
const drawPsicologo = (f = false) => {
  const o = { legs: 'sit', facing: 'right', x: 29, scale: 0.84, arms: ['offer', 'down'], hair: f ? 'long' : 'short', extra: 'glasses', expr: 'calm' };
  const c = { legs: 'sit', child: true, facing: 'left', x: 75, scale: 0.88, hair: 'short', expr: 'happy' };
  const p = personPoints(o), pc = personPoints(c);
  return armchair(p) + person(o) + stool(pc) + person(c) +
    speechBubble(53, 18, 30, 20, { tail: 'right' }) + heart(53, 18, 11, { filled: true });
};
ART.psicologo = drawPsicologo(false);
ART_F.psicologo = drawPsicologo(true);

// fisioterapista (m / f): therapist holding the hand of a joyful child straddling a big exercise ball
const drawFisioterapista = (f = false) => {
  const bx = 73, br = 16, ballTop = GROUND - 2 * br;
  const c0 = { child: true, legs: 'jump', facing: 'front', arms: ['up', 'out'], scale: 0.7, x: bx, hair: 'short', expr: 'very-happy' };
  const p0 = personPoints(c0);
  const c = { ...c0, y: GROUND - (p0.hip.y - (ballTop + 1)) };
  const ch = personPoints(c).hand.back;
  const ball = circle(bx, GROUND - br, br, W) +
    path(['M', [bx - br * 0.86, GROUND - br * 0.62], 'Q', [bx, GROUND - br * 0.22], [bx + br * 0.86, GROUND - br * 0.62]]);
  const a0 = { x: 0, scale: 0.9, facing: 'right', arms: ['offer', 'down'], hair: f ? 'ponytail' : 'short', extra: 'pyjamas', expr: 'happy' };
  const ah = personPoints(a0).hand.front;
  const a = { ...a0, x: r1(ch.x - ah.x) };
  return ball + person(c) + person(a);
};
ART.fisioterapista = drawFisioterapista(false);
ART_F.fisioterapista = drawFisioterapista(true);

// ─────────────────────────── entries ───────────────────────────

/** Ball with a curved seam, centre (x, y). */
const seamBall = (x, y, r) => circle(x, y, r, W) +
  path(['M', [x - r, y], 'Q', [x, y + r * 0.55], [x + r, y]]) +
  path(['M', [x - r * 0.15, y - r], 'Q', [x + r * 0.5, y], [x - r * 0.15, y + r]]);

// Possessives reuse the pronoun gestures (io / tu / lui / noi) and add the owned thing:
// a big ball standing on the ground beside its owner.
const groundBall = (x, r = 12) => seamBall(x, GROUND - r, r);

// mio: "me" (hand on chest + straight arrow to me) with my ball beside me
ART.mio = (() => {
  const o = { x: 34, child: true, scale: 1.08, arms: ['down', 'hug'], expr: 'very-happy', hair: 'short' };
  const p = personPoints(o);
  return person(o) + groundBall(76, 13) +
    arrow(88, 56, p.chest.x + 22, 56, { size: 10, filled: true });
})();

// tuo: I point at you, the ball is beside you
ART.tuo = (() => {
  const me = { x: 18, scale: 0.72, child: true, facing: 'right', arms: 'point', hair: 'short', expr: 'happy' };
  const you = { x: 60, scale: 0.98, child: true, facing: 'left', hair: 'curly', expr: 'happy' };
  return person(me) + person(you) + groundBall(84, 10);
})();

// suo: pointing hand → a child with the ball beside them
ART.suo = pointer(18, 46, 28) + person({ x: 54, child: true, scale: 1.05, hair: 'short', expr: 'happy' }) + groundBall(82, 11);

// nostro: two children facing each other, resting their hands cleanly on the shared ball
ART.nostro = (() => {
  const a = { x: 21, scale: 0.84, child: true, facing: 'right', arms: ['offer', 'down'], hair: 'short', expr: 'very-happy' };
  const b = { x: 79, scale: 0.84, child: true, facing: 'left', arms: ['offer', 'down'], hair: 'ponytail', extra: 'skirt', expr: 'very-happy' };
  return groundBall(50, 11.5) + person(a) + person(b);
})();

// bimbo / bimba is the colloquial bambino / bambina: same pictures
ART.bimbo = ART.bambino;
ART_F.bimbo = ART_F.bambino;

const P = (id, lemma, pos, meta = {}) => ({
  id, lemma, pos, category: 'people', svg: ART[id],
  ...(ART_F[id] ? { variants: [{ when: { gender: 'f' }, svg: ART_F[id] }] } : {}),
  ...meta,
});

export default [
  // personal pronouns
  P('io', 'io', 'pronoun', { synonyms: ['me', 'mi'], tags: ['me stesso', 'persona'] }),
  P('tu', 'tu', 'pronoun', { synonyms: ['te', 'ti'], tags: ['persona'] }),
  P('lui', 'lui', 'pronoun', { gender: 'm', tags: ['persona', 'egli'] }),
  P('lei', 'lei', 'pronoun', { gender: 'f', tags: ['persona', 'ella'] }),
  P('noi', 'noi', 'pronoun', { synonyms: ['ci'], tags: ['persone', 'insieme'] }),
  P('voi', 'voi', 'pronoun', { synonyms: ['vi'], tags: ['persone'] }),
  P('loro', 'loro', 'pronoun', { tags: ['persone'] }),
  // possessives (agree like adjectives: mio/mia/miei/mie)
  P('mio', 'mio', 'pronoun', { gender: 'm', forms: { ms: 'mio', fs: 'mia', mp: 'miei', fp: 'mie' }, tags: ['possessivo', 'mia', 'miei', 'mie'] }),
  P('tuo', 'tuo', 'pronoun', { gender: 'm', forms: { ms: 'tuo', fs: 'tua', mp: 'tuoi', fp: 'tue' }, tags: ['possessivo', 'tua', 'tuoi', 'tue'] }),
  P('suo', 'suo', 'pronoun', { gender: 'm', forms: { ms: 'suo', fs: 'sua', mp: 'suoi', fp: 'sue' }, tags: ['possessivo', 'sua', 'suoi', 'sue'] }),
  P('nostro', 'nostro', 'pronoun', { gender: 'm', forms: { ms: 'nostro', fs: 'nostra', mp: 'nostri', fp: 'nostre' }, tags: ['possessivo', 'nostra', 'nostri', 'nostre'] }),
  P('tutti', 'tutti', 'pronoun', { gender: 'm', forms: { ms: 'tutti', fs: 'tutte', mp: 'tutti', fp: 'tutte' }, tags: ['persone', 'ognuno'] }),

  // generic people
  P('persona', 'persona', 'person', { gender: 'f', plural: 'persone', tags: ['qualcuno'] }),
  P('gente', 'gente', 'person', { gender: 'f', countable: false, tags: ['persone', 'folla'] }),
  P('uomo', 'uomo', 'person', { gender: 'm', plural: 'uomini', tags: ['adulto', 'maschio'] }),
  P('donna', 'donna', 'person', { gender: 'f', plural: 'donne', tags: ['adulta', 'femmina'] }),
  P('bambino', 'bambino', 'person', { gender: 'm', plural: 'bambini', feminine: 'bambina', feminine_plural: 'bambine', tags: ['figlio', 'bimbo'] }),
  // own entry (same drawing) so that bimba / bimbe get their feminine forms too
  P('bimbo', 'bimbo', 'person', { gender: 'm', plural: 'bimbi', feminine: 'bimba', feminine_plural: 'bimbe', tags: ['bambino', 'figlio'] }),
  P('neonato', 'neonato', 'person', { gender: 'm', plural: 'neonati', feminine: 'neonata', feminine_plural: 'neonate', synonyms: ['bebè'], tags: ['piccolo'] }),
  P('ragazzo', 'ragazzo', 'person', { gender: 'm', plural: 'ragazzi', feminine: 'ragazza', feminine_plural: 'ragazze', tags: ['adolescente'] }),
  P('signore', 'signore', 'person', { gender: 'm', plural: 'signori', tags: ['adulto', 'uomo'] }),
  P('signora', 'signora', 'person', { gender: 'f', plural: 'signore', tags: ['adulta', 'donna'] }),

  // family
  P('mamma', 'mamma', 'person', { gender: 'f', plural: 'mamme', synonyms: ['madre'], tags: ['famiglia', 'genitore'] }),
  P('papa', 'papà', 'person', { gender: 'm', invariable: true, synonyms: ['babbo', 'padre'], tags: ['famiglia', 'genitore'] }),
  // lemma is the singular, but the drawing already shows two parents: countable:false keeps the plural marker off
  P('genitori', 'genitore', 'person', { gender: 'm', plural: 'genitori', countable: false, tags: ['famiglia', 'mamma', 'papà'] }),
  P('famiglia', 'famiglia', 'person', { gender: 'f', plural: 'famiglie', tags: ['casa', 'mamma', 'papà'] }),
  P('fratello', 'fratello', 'person', { gender: 'm', plural: 'fratelli', synonyms: ['fratellino'], tags: ['famiglia'] }),
  P('sorella', 'sorella', 'person', { gender: 'f', plural: 'sorelle', synonyms: ['sorellina'], tags: ['famiglia'] }),
  P('nonno', 'nonno', 'person', { gender: 'm', plural: 'nonni', tags: ['famiglia', 'anziano'] }),
  P('nonna', 'nonna', 'person', { gender: 'f', plural: 'nonne', tags: ['famiglia', 'anziana'] }),
  P('zio', 'zio', 'person', { gender: 'm', plural: 'zii', feminine: 'zia', feminine_plural: 'zie', tags: ['famiglia'] }),
  P('cugino', 'cugino', 'person', { gender: 'm', plural: 'cugini', feminine: 'cugina', feminine_plural: 'cugine', tags: ['famiglia'] }),
  P('amico', 'amico', 'person', { gender: 'm', plural: 'amici', feminine: 'amica', feminine_plural: 'amiche', tags: ['amicizia', 'gioco'] }),

  // hospital & school people
  P('dottore', 'dottore', 'person', { gender: 'm', plural: 'dottori', feminine: 'dottoressa', feminine_plural: 'dottoresse', synonyms: ['medico'], tags: ['ospedale', 'pediatra', 'visita'] }),
  P('infermiere', 'infermiere', 'person', { gender: 'm', plural: 'infermieri', feminine: 'infermiera', feminine_plural: 'infermiere', tags: ['ospedale', 'puntura'] }),
  P('chirurgo', 'chirurgo', 'person', { gender: 'm', plural: 'chirurghi', tags: ['ospedale', 'operazione', 'sala operatoria'] }),
  P('psicologo', 'psicologo', 'person', { gender: 'm', plural: 'psicologi', feminine: 'psicologa', feminine_plural: 'psicologhe', tags: ['ospedale', 'parlare', 'emozioni'] }),
  P('fisioterapista', 'fisioterapista', 'person', { gender: 'm', plural: 'fisioterapisti', feminine: 'fisioterapista', feminine_plural: 'fisioterapiste', tags: ['ospedale', 'esercizi', 'ginnastica'] }),
  P('maestro', 'maestro', 'person', { gender: 'm', plural: 'maestri', feminine: 'maestra', feminine_plural: 'maestre', synonyms: ['insegnante'], tags: ['scuola', 'scuola in ospedale'] }),
  P('clown', 'clown', 'person', { gender: 'm', invariable: true, synonyms: ['clown di corsia', 'pagliaccio'], tags: ['ospedale', 'ridere', 'gioco'] }),
  P('volontario', 'volontario', 'person', { gender: 'm', plural: 'volontari', feminine: 'volontaria', feminine_plural: 'volontarie', tags: ['ospedale', 'aiuto'] }),
];
