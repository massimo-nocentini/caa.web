// Rasterise icons/icon.svg into the PNG sizes used by the manifest and iOS.
// Usage: node icons/make-icons.mjs   (dev only; needs @resvg/resvg-js)
import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const dir = path.dirname(new URL(import.meta.url).pathname);
const svg = fs.readFileSync(path.join(dir, 'icon.svg'), 'utf8');
const png = (source, size) => new Resvg(source, { fitTo: { mode: 'width', value: size } }).render().asPng();

for (const size of [180, 192, 512]) fs.writeFileSync(path.join(dir, `icon-${size}.png`), png(svg, size));

// Maskable: full-bleed background, artwork shrunk into the 80% safe zone.
const art = svg.match(/<g id="art">[\s\S]*<\/g>\s*<\/svg>/)[0].replace(/<\/svg>$/, '');
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#2b6a89"/>` +
  `<g transform="translate(256 256) scale(.9) translate(-256 -260)">${art}</g></svg>`;
fs.writeFileSync(path.join(dir, 'icon-maskable-512.png'), png(maskable, 512));
console.log('icons written');
