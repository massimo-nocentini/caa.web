import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Resvg } from '@resvg/resvg-js';
import {
  renderSymbol, renderUnknown, renderNumber, POS_COLORS, NEG_RED, VIEW,
  wantsPlural, wantsTense, wantsNegation, symbolAssetKey, symbolAssetUrl,
} from '../js/render/symbol.js';
import { POS } from '../js/symbols/base.js';

const ball = { id: 'palla', lemma: 'palla', pos: 'noun', gender: 'f', svg: '<circle cx="50" cy="50" r="40"/>' };
const water = { id: 'acqua', lemma: 'acqua', pos: 'noun', gender: 'f', countable: false, svg: '<path d="M50 10L80 70A30 30 0 0 1 20 70Z"/>' };
const eat = { id: 'mangiare', lemma: 'mangiare', pos: 'verb', svg: '<path d="M20 20L80 80"/>' };
const no = { id: 'no', lemma: 'no', pos: 'neg', svg: '<circle cx="50" cy="50" r="30"/>' };
const count = (s, sub) => s.split(sub).length - 1;

/** Rasterise to make sure the markup is valid SVG. */
function rasterOk(svg) {
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 64 } }).render().asPng();
  assert.ok(png.length > 100);
}

test('basic symbol: full svg with enlarged viewBox, title and handwritten WebP image', () => {
  const s = renderSymbol(ball);
  assert.match(s, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.ok(s.includes(`viewBox="${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}"`));
  assert.ok(VIEW.x < 0 && VIEW.y < 0 && VIEW.x + VIEW.w > 100 && VIEW.y + VIEW.h > 100, 'room for markers');
  assert.ok(s.includes('stroke="currentColor"'));
  assert.ok(s.includes('<title>palla</title>'));
  assert.ok(s.includes('width="100" height="100"'));
  assert.equal(count(s, 'href="assets/symbols/palla.webp"'), 1);
  assert.equal(symbolAssetKey(ball), 'palla');
  assert.equal(symbolAssetKey(ball, { when: { gender: 'f', number: 'pl' } }), 'palla__gender_f__number_pl');
  assert.equal(symbolAssetUrl(ball), 'assets/symbols/palla.webp');
  rasterOk(s);
});

test('options: size, null size, empty title is decorative, title is escaped', () => {
  assert.ok(renderSymbol(ball, {}, { size: 48 }).includes('width="48" height="48"'));
  assert.ok(!/^<svg[^>]* width=/.test(renderSymbol(ball, {}, { size: null })));
  const deco = renderSymbol(ball, {}, { title: '' });
  assert.ok(deco.includes('aria-hidden="true"') && !deco.includes('<title>'));
  const evil = renderSymbol(ball, {}, { title: '<b>"x" & y</b>' });
  assert.ok(evil.includes('&lt;b&gt;&quot;x&quot; &amp; y&lt;/b&gt;'));
  assert.ok(!evil.includes('<b>'));
});

test('plural: two overlapped copies (back and front with halo class) for countable nouns/persons only', () => {
  const s = renderSymbol(ball, { number: 'pl' });
  assert.ok(s.includes('m-plural') && s.includes('is-pl'));
  assert.ok(s.includes('m-plural-back') && s.includes('m-plural-front'));
  assert.equal(count(s, 'href="assets/symbols/palla.webp"'), 2, 'back copy + front copy');
  rasterOk(s);
  assert.ok(renderSymbol({ ...ball, pos: 'person' }, { number: 'pl' }).includes('m-plural'));
  assert.ok(!renderSymbol(water, { number: 'pl' }).includes('m-plural'), 'mass noun');
  assert.ok(!renderSymbol(eat, { number: 'pl' }).includes('m-plural'), 'verbs never');
  assert.ok(!renderSymbol(ball, { number: 'pl' }, { markers: false }).includes('m-plural'));
  assert.equal(wantsPlural(ball, { number: 'sg' }), false);
});

test('tense arrows on verbs: past left (top-left), future right (top-right)', () => {
  const past = renderSymbol(eat, { tense: 'past' });
  const fut = renderSymbol(eat, { tense: 'fut' });
  assert.ok(past.includes('m-past') && !past.includes('m-fut'));
  assert.ok(fut.includes('m-fut') && !fut.includes('m-past'));
  // arrow head x: past points to the left margin (negative x), future to the right margin (> 100)
  assert.match(past, /M-\d+ -\d+L/);
  assert.match(fut, /M10\d -\d+L/);
  assert.ok(!renderSymbol(eat, { tense: 'pres' }).includes('m-past'));
  assert.ok(!renderSymbol(ball, { tense: 'past' }).includes('m-past'), 'nouns have no tense');
  assert.equal(wantsTense(eat, { tense: null }), null);
  rasterOk(past); rasterOk(fut);
});

test('negation: red diagonal bar on top, not on words that are the negation', () => {
  const s = renderSymbol(eat, { negated: true, tense: 'past' });
  assert.ok(s.includes('m-neg') && s.includes(NEG_RED));
  assert.ok(s.indexOf('m-neg') > s.indexOf('m-past'), 'bar drawn last (on top)');
  assert.ok(s.includes('M93 7L7 93'), 'top-right → bottom-left');
  assert.ok(!renderSymbol(no, { negated: true }).includes('m-neg'));
  assert.equal(wantsNegation(ball, {}), false);
  const all = renderSymbol(ball, { number: 'pl', negated: true });
  assert.ok(all.includes('m-plural') && all.includes('m-neg'));
  rasterOk(all);
});

test('POS colours: every POS has border + bg; optional background inside the svg', () => {
  for (const pos of POS) {
    assert.ok(POS_COLORS[pos], pos);
    assert.match(POS_COLORS[pos].border, /^#[0-9a-f]{6}$/i);
    assert.match(POS_COLORS[pos].bg, /^#[0-9a-f]{6}$/i);
  }
  assert.equal(POS_COLORS.neg.border, NEG_RED);
  assert.ok(!renderSymbol(ball).includes('m-pos'));
  const c = renderSymbol(ball, {}, { posColor: true });
  assert.ok(c.includes('m-pos') && c.includes(POS_COLORS.noun.bg));
  rasterOk(c);
});

test('unknown words: dashed box with the first letter; numbers with counting dots', () => {
  const u = renderUnknown('ospedale');
  assert.ok(u.includes('stroke-dasharray') && u.includes('>O</text>') && u.includes('<title>ospedale</title>'));
  assert.ok(renderUnknown("l'altalena").includes('>L</text>'));
  assert.ok(renderUnknown('').includes('>?</text>'));
  assert.ok(renderUnknown('<x>').includes('>X</text>'));
  assert.ok(renderUnknown('&').includes('>?</text>'));
  rasterOk(u);
  const three = renderNumber('3');
  assert.equal(count(three, '<circle'), 3);
  assert.equal(count(renderNumber('7'), '<circle'), 7);
  assert.equal(count(renderNumber('42'), '<circle'), 0);
  rasterOk(three);
});

test('robust with missing data', () => {
  assert.doesNotThrow(() => renderSymbol({ id: 'x', lemma: 'x', pos: 'noun' }, null));
  assert.doesNotThrow(() => renderSymbol(null, { number: 'pl' }));
});
