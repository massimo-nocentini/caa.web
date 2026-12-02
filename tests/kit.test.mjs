// Tests for the shared drawing kit (js/symbols/kit.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../js/symbols/kit.js';

// Same forbidden-markup rule the registry applies to every symbol.
const FORBIDDEN = /<\s*(svg|script|style|title|foreignObject|image|use)\b|\bon\w+\s*=|\bid\s*=|xlink:|href\s*=/i;

function ok(svg, label) {
  assert.equal(typeof svg, 'string', `${label}: not a string`);
  assert.ok(svg.trim().length > 0, `${label}: empty`);
  assert.ok(!/NaN|undefined|Infinity|null|\[object/.test(svg), `${label}: bad value in ${svg.slice(0, 200)}`);
  assert.ok(!FORBIDDEN.test(svg), `${label}: forbidden markup`);
  // numbers rounded to at most 1 decimal
  const long = svg.match(/\d+\.\d{2,}/);
  assert.ok(!long, `${label}: unrounded number ${long && long[0]}`);
  // balanced tags (all kit elements are self-closing except <g>)
  const open = (svg.match(/<g[\s>]/g) || []).length, close = (svg.match(/<\/g>/g) || []).length;
  assert.equal(open, close, `${label}: unbalanced <g>`);
}

test('person: every arm pose × leg pose × facing × child', () => {
  for (const arms of K.ARM_POSES) for (const legs of K.LEG_POSES) for (const facing of ['front', 'left', 'right']) for (const child of [false, true]) {
    ok(K.person({ arms, legs, facing, child }), `person ${arms}/${legs}/${facing}/${child}`);
  }
});

test('person: expressions, hair, extras, scales', () => {
  for (const expr of K.EXPRESSIONS) for (const hair of K.HAIR_STYLES) {
    ok(K.person({ expr, hair }), `person ${expr}/${hair}`);
  }
  for (const extra of K.EXTRAS) for (const legs of ['stand', 'sit', 'lie']) {
    ok(K.person({ extra, legs }), `extra ${extra}/${legs}`);
    ok(K.person({ extra: [extra, 'glasses'], legs, child: true, scale: 0.5 }), `extra list ${extra}/${legs}`);
  }
  for (const scale of [0.3, 0.5, 0.8, 1, 1.2, 'x', 0, -1]) ok(K.person({ scale, arms: 'wave' }), `scale ${scale}`);
  ok(K.person({ arms: ['point', 'hip'], facing: 'left' }), 'custom arm pair');
  ok(K.person({ arms: 'nonexistent', legs: 'nonexistent', expr: 'nonexistent', hair: 'nonexistent' }), 'unknown names fall back');
  ok(K.person(), 'no options');
  ok(K.person({ arms: 'hold', prop: K.heart(50, 50, 20) }), 'prop');
});

test('person: stays inside the cell at default placement', () => {
  for (const arms of K.ARM_POSES) for (const legs of ['stand', 'walk', 'run', 'sit', 'jump']) {
    const nums = K.person({ arms, legs }).match(/-?\d+(\.\d+)?/g).map(Number);
    for (const n of nums) assert.ok(n > -40 && n < 140, `${arms}/${legs}: coordinate ${n} far outside`);
  }
});

test('personPoints: consistent and finite', () => {
  for (const arms of K.ARM_POSES) for (const legs of K.LEG_POSES) for (const facing of ['front', 'left', 'right']) {
    const p = K.personPoints({ arms, legs, facing, x: 40, scale: 0.8 });
    const flat = JSON.stringify(p);
    assert.ok(!/null|NaN/.test(flat), `${arms}/${legs}/${facing}: ${flat}`);
    if (legs !== 'lie') {
      assert.ok(p.top < p.head.y && p.head.y < p.chest.y && p.chest.y < p.ground, `${arms}/${legs}: vertical order`);
    }
    if (legs === 'sit') assert.ok(p.seat && p.seat.y < p.ground, 'seat above ground');
  }
  const p = K.personPoints({});
  assert.equal(p.ground, K.GROUND);
  assert.ok(Math.abs(p.top - (K.GROUND - 84)) < 0.5, 'adult is 84 tall');
  const c = K.personPoints({ child: true });
  assert.ok(Math.abs(c.top - (K.GROUND - 68)) < 0.5, 'child is 68 tall');
  const L = K.personPoints({ arms: 'point', facing: 'left' }), R = K.personPoints({ arms: 'point', facing: 'right' });
  assert.ok(L.hand.front.x < 50 && R.hand.front.x > 50, 'facing mirrors the pointing hand');
});

test('faces and heads', () => {
  for (const expr of K.EXPRESSIONS) for (const r of [6, 11, 20, 38]) for (const look of [-0.2, 0, 0.2]) {
    ok(K.face({ r, expr, look }), `face ${expr}/${r}`);
    if (expr !== 'none') ok(K.features({ r, expr }), `features ${expr}`);
  }
  for (const hair of K.HAIR_STYLES) for (const extra of [[], ['cap'], ['glasses', 'beard'], ['mask', 'cap'], 'bow moustache']) {
    ok(K.head({ hair, extra, expr: 'happy', side: -1 }), `head ${hair}/${extra}`);
  }
  const h = K.hair({ style: 'long' });
  assert.ok(h.back && h.front, 'long hair has back and front parts');
});

test('hands', () => {
  for (const kind of ['open', 'point', 'thumb', 'fist', 'palmup', 'other']) for (const rot of [0, 90, -45]) for (const flip of [false, true]) {
    ok(K.hand({ kind, rot, flip, size: 40 }), `hand ${kind}/${rot}/${flip}`);
  }
});

test('arrows, motion and sound', () => {
  for (const head of ['end', 'start', 'both', 'none']) for (const filled of [false, true]) {
    ok(K.arrow(10, 20, 80, 70, { head, filled }), `arrow ${head}`);
    ok(K.curvedArrow(10, 80, 90, 80, { head, filled, bend: -0.4 }), `curvedArrow ${head}`);
  }
  ok(K.arrow(50, 50, 50, 50), 'zero-length arrow');
  for (const kind of ['speed', 'shake', 'swish']) for (const dir of ['left', 'right', 'up', 'down', 45]) {
    ok(K.motionLines(50, 50, { kind, dir, n: 4 }), `motion ${kind}/${dir}`);
  }
  for (const angle of [0, 90, 180, -45]) ok(K.soundWaves(30, 50, { angle, n: 2 }), `sound ${angle}`);
});

test('bubbles, marks and signs', () => {
  for (const tail of ['left', 'right', 'none']) {
    ok(K.speechBubble(50, 40, 70, 40, { tail }), `speech ${tail}`);
    ok(K.thoughtBubble(50, 40, 70, 40, { tail }), `thought ${tail}`);
  }
  for (const filled of [false, true]) {
    ok(K.heart(50, 50, 30, { filled }), 'heart');
    ok(K.star(50, 50, 20, { filled, n: 6 }), 'star');
    ok(K.drop(50, 50, 20, { filled, rot: 30 }), 'drop');
    ok(K.drops(50, 50, { n: 1, filled }), 'drops 1');
  }
  ok(K.drops(50, 50, { n: 5 }), 'drops 5');
  for (const n of [1, 3, 5]) ok(K.painMarks(50, 50, { n, angle: 0 }), `pain ${n}`);
  ok(K.zzz(20, 70, 50), 'zzz');
  ok(K.sparkle(50, 50, 20), 'sparkle');
  for (const bold of [false, true]) {
    ok(K.questionMark(50, 50, 60, { bold }), 'question');
    ok(K.cross(50, 50, 30, { bold }), 'cross');
    ok(K.check(50, 50, 30, { bold }), 'check');
    ok(K.plusSign(50, 50, 30, { bold, circle: true }), 'plus');
  }
  ok(K.hospitalSign(50, 50, 60), 'hospital sign');
  assert.ok(!/fill="(red|#f00|#ff0000)"/i.test(K.hospitalSign(50, 50, 60)), 'no red cross');
});

test('places, furniture and groups', () => {
  ok(K.house(50, 92, 70, 60), 'house');
  for (const facing of ['left', 'right']) for (const patient of [null, true, { child: true, expr: 'sick' }]) for (const rails of [true, false]) {
    ok(K.bed({ facing, patient, rails, w: 70 }), `bed ${facing}/${!!patient}/${rails}`);
  }
  ok(K.bed({ patient: true, blanket: false }), 'bed without blanket');
  const bp = K.bedPoints({});
  assert.ok(bp.top < K.GROUND && bp.left < bp.right, 'bedPoints');
  for (const facing of ['left', 'right']) ok(K.chair({ facing }), `chair ${facing}`);
  for (const n of [1, 2, 3, 4]) for (const order of ['ltr', 'center']) {
    const s = K.group(n, (i, p) => K.person({ ...p, scale: 0.6, child: true }), { order });
    ok(s, `group ${n}/${order}`);
  }
  assert.equal(K.group(0, () => 'x'), '');
  const xs = [];
  K.group(3, (i, p) => { xs[i] = p.x; return ''; }, { x: 50, w: 90 });
  assert.deepEqual(xs, [20, 50, 80]);
});

test('primitives round to 1 decimal', () => {
  assert.equal(K.r1(1.26), 1.3);
  assert.equal(K.r1(-0.04), 0);
  assert.ok(!Object.is(K.r1(-0.04), -0));
  assert.equal(K.path(['M', [1.234, 5.678], 'L', [2, 3], 'Z']), '<path d="M 1.2 5.7 L 2 3 Z"/>');
});

test('preview gallery', () => {
  assert.ok(Array.isArray(K.preview) && K.preview.length >= 40);
  const ids = new Set();
  for (const c of K.preview) {
    assert.ok(c.id && c.lemma, 'cell has id and lemma');
    assert.ok(!ids.has(c.id), `duplicate preview id ${c.id}`);
    ids.add(c.id);
    ok(c.svg, `preview ${c.id}`);
  }
});
