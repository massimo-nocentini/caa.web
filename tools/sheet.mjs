// Contact sheet: rasterise every symbol of one or more symbol modules to a PNG
// (pure Node, no browser needed: uses @resvg/resvg-js).
// Usage: node tools/sheet.mjs js/symbols/people.js [more.js ...] --out out/people.png [--size 120] [--cols 8]
// A module must `export default` an array of entries ({id, lemma, pos, svg}),
// or export `preview` = [{id, svg}] (used by kit.js to preview its helpers).
// Optional: --render  → draw through js/render/symbol.js (grammar markers), with
//           --features '{"number":"pl"}' applied to every entry.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
let out = 'out/sheet.png', size = 120, cols = 8, useRender = false, features = {};
const mods = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') out = args[++i];
  else if (args[i] === '--size') size = +args[++i];
  else if (args[i] === '--cols') cols = +args[++i];
  else if (args[i] === '--render') useRender = true;
  else if (args[i] === '--features') features = JSON.parse(args[++i]);
  else mods.push(args[i]);
}
if (!mods.length) { console.error('usage: node tools/sheet.mjs <module.js...> --out out/x.png'); process.exit(2); }

const { SYMBOL_ATTRS, escapeXml } = await import(pathToFileURL(path.join(root, 'js/symbols/base.js')));
let renderSymbol = null;
if (useRender) ({ renderSymbol } = await import(pathToFileURL(path.join(root, 'js/render/symbol.js'))));

const cell = size + 20, labelH = 34;
const parts = []; let y = 10, count = 0; const problems = [];
for (const m of mods) {
  const mod = await import(pathToFileURL(path.resolve(root, m)));
  const base = mod.default || mod.preview || [];
  // Gender/number variants get their own cell right after the base drawing.
  const list = base.flatMap(e => [e, ...(Array.isArray(e.variants) ? e.variants.map(v => ({
    ...e, svg: v.svg, variants: undefined,
    lemma: `${e.lemma} [${Object.values(v.when || {}).join(' ')}]`,
  })) : [])]);
  parts.push(`<text x="10" y="${y + 18}" font-size="18" font-weight="bold" fill="#000">${escapeXml(m)} (${list.length})</text>`);
  y += 30;
  list.forEach((e, i) => {
    const cx = 10 + (i % cols) * cell, cy = y + Math.floor(i / cols) * (cell + labelH);
    if (!e.svg || typeof e.svg !== 'string') problems.push(`${e.id}: missing svg`);
    let inner;
    if (renderSymbol) {
      const s = renderSymbol(e, features, { size });
      inner = `<g transform="translate(${cx + 10},${cy + 10})">${s}</g>`;
    } else {
      inner = `<svg x="${cx + 10}" y="${cy + 10}" width="${size}" height="${size}" viewBox="0 0 100 100" ${SYMBOL_ATTRS} color="#000">${e.svg}</svg>`;
    }
    parts.push(`<rect x="${cx}" y="${cy}" width="${cell - 6}" height="${cell + labelH - 6}" rx="8" fill="#fff" stroke="#bbb"/>`, inner,
      `<text x="${cx + (cell - 6) / 2}" y="${cy + size + 30}" font-size="14" text-anchor="middle" fill="#000">${escapeXml(e.lemma || e.id)}</text>`);
    count++;
  });
  y += Math.ceil(list.length / cols) * (cell + labelH) + 10;
}
const W = 20 + cols * cell, H = y + 10;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#f4f4f4"/>${parts.join('')}</svg>`;
fs.mkdirSync(path.dirname(path.resolve(root, out)), { recursive: true });
let png;
try { png = new Resvg(svg, { font: { loadSystemFonts: true, defaultFontFamily: 'DejaVu Sans' } }).render().asPng(); }
catch (err) { console.error('SVG PARSE ERROR (a symbol has invalid markup):', err.message); process.exit(1); }
fs.writeFileSync(path.resolve(root, out), png);
if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; }
console.log(`wrote ${out}: ${count} symbols`);
