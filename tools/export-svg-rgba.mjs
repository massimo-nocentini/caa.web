// Render every symbol (base entries, gender/number variants, and pain faces)
// to 512x512 transparent RGBA PNGs with a -4..104 padded viewBox so handwritten
// wobble never clips strokes at the edges. Writes a catalog JSON alongside.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const outDir = path.resolve(process.argv[2] || path.join(root, 'out/svg-rgba'));
fs.mkdirSync(outDir, { recursive: true });

const { CATEGORIES } = await import(pathToFileURL(path.join(root, 'js/symbols/registry.js')));
const { SYMBOL_ATTRS } = await import(pathToFileURL(path.join(root, 'js/symbols/base.js')));
const { PAIN_FACES } = await import(pathToFileURL(path.join(root, 'js/symbols/pain.js')));

export function variantSuffix(when) {
  return Object.keys(when).sort().map(k => `${k}_${when[k]}`).join('__');
}

const catalog = [];
const seen = new Set();

function push(item) {
  if (seen.has(item.key)) throw new Error(`Duplicate symbol key: ${item.key}`);
  seen.add(item.key);
  catalog.push(item);
}

for (const cat of CATEGORIES) {
  for (const e of cat.entries) {
    push({
      key: e.id,
      id: e.id,
      category: cat.id,
      categoryLabel: cat.label,
      lemma: e.lemma,
      pos: e.pos,
      colorWord: !!e.colorWord,
      variant: null,
      svg: e.svg,
    });
    if (Array.isArray(e.variants)) {
      for (const v of e.variants) {
        const key = `${e.id}__${variantSuffix(v.when)}`;
        push({
          key,
          id: e.id,
          category: cat.id,
          categoryLabel: cat.label,
          lemma: `${e.lemma} [${Object.entries(v.when).map(([k, x]) => `${k}=${x}`).join(', ')}]`,
          pos: e.pos,
          colorWord: !!e.colorWord,
          variant: v.when,
          svg: v.svg,
        });
      }
    }
  }
}

for (const f of PAIN_FACES) {
  push({
    key: `pain_${f.value}`,
    id: `pain_${f.value}`,
    category: 'pain',
    categoryLabel: 'Scala del dolore',
    lemma: `${f.value} — ${f.label}`,
    pos: 'pain',
    colorWord: false,
    variant: null,
    svg: f.svg,
  });
}

// -6..106 viewBox matches <image x="-6" y="-6" width="112" height="112"/> in js/render/symbol.js
for (const item of catalog) {
  const pngPath = path.join(outDir, `${item.key}.png`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="-6 -6 112 112" ${SYMBOL_ATTRS} color="#000">${item.svg}</svg>`;
  const png = new Resvg(svg).render().asPng();
  fs.writeFileSync(pngPath, png);
  item.rgbaPath = pngPath;
  delete item.svg;
}

const manifestPath = path.join(outDir, '_catalog.json');
fs.writeFileSync(manifestPath, JSON.stringify(catalog, null, 2));
console.log(`Exported ${catalog.length} transparent RGBA SVGs to ${outDir}`);
