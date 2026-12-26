// The files beside the stylesheet: each reaches a site by its name, and agrees with the look.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import { favicon } from '@shipstatic/design/logo.js';
import { CORAL, INK, W } from '@shipstatic/design/sheep.js';
import { expect, it } from 'vitest';
import { drawings } from '../scripts/draw.js';

const read = (name) =>
  readFileSync(fileURLToPath(import.meta.resolve(`@shipstatic/design/${name}`)));
const look = readFileSync('index.css', 'utf8');

it('fonts.css declares only the families the look names, from files that are here', () => {
  const css = read('fonts.css').toString();
  const files = [...css.matchAll(/url\("\.\/(.+?)"\)/g)].map((match) => match[1]);
  expect(files).toEqual([
    'fonts/Fraunces-Headline.woff2',
    'fonts/DMMono-Regular.woff2',
    'fonts/DMMono-Medium.woff2',
  ]);
  for (const file of files) expect(existsSync(file)).toBe(true);
  for (const [, family] of css.matchAll(/font-family: ("[^"]+")/g)) expect(look).toContain(family);
});

it('Charlie is drawn in the look’s own colors', () => {
  expect([INK, W, CORAL]).toEqual(['#211E1C', '#FFFFFF', '#FF7F6B']);
  expect(look).toContain('--color-ink: #211e1c;');
  expect(look).toContain('--color-white: #ffffff;');
  expect(look).toContain('--color-coral: #ff7f6b;');
});

it('public/ is what every site serves, at the addresses it serves them', () => {
  const files = readdirSync('public', { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name !== '.DS_Store')
    .map((entry) => `${entry.parentPath}/${entry.name}`.replace('public/', ''));
  expect(files.sort()).toEqual([
    'apple-touch-icon.png',
    'assets/img/shipstatic-small-white.svg',
    'assets/img/shipstatic-small-wool.svg',
    'assets/img/shipstatic-small.svg',
    'favicon.ico',
    'favicon.svg',
    'logo.png',
    'logo.svg',
    'share.png',
  ]);
});

it('its SVGs are what Charlie and the logo draw today: `pnpm draw` after a change to either', () => {
  expect(Object.keys(drawings)).toHaveLength(5);
  for (const [file, svg] of Object.entries(drawings))
    expect(read(`public/${file}`).toString(), file).toBe(`${svg}\n`);
});

it('its pictures have the sizes a site declares', () => {
  const size = (name) => {
    const png = read(`public/${name}`);
    return [png.readUInt32BE(16), png.readUInt32BE(20)];
  };
  expect(size('apple-touch-icon.png')).toEqual([180, 180]);
  expect(size('logo.png')).toEqual([512, 512]);
  expect(size('share.png')).toEqual([1200, 630]);
});

/** The pixels of an 8-bit RGBA PNG, as `[r, g, b, a]` at (x, y). */
function pixels(png) {
  const data = [];
  for (let at = 8; at < png.length; at += png.readUInt32BE(at) + 12)
    if (png.toString('latin1', at + 4, at + 8) === 'IDAT')
      data.push(png.subarray(at + 8, at + 8 + png.readUInt32BE(at)));
  const raw = inflateSync(Buffer.concat(data));
  const row = png.readUInt32BE(16) * 4;
  const out = Buffer.alloc(row * png.readUInt32BE(20));
  for (let i = 0; i < out.length; i++) {
    const y = Math.floor(i / row);
    const left = i % row > 3 ? out[i - 4] : 0;
    const up = y ? out[i - row] : 0;
    const corner = i % row > 3 && y ? out[i - row - 4] : 0;
    const nearest = [left, up, corner].reduce((best, value) =>
      Math.abs(left + up - corner - value) < Math.abs(left + up - corner - best) ? value : best,
    );
    const filter = raw[y * (row + 1)];
    out[i] = raw[i + y + 1] + [0, left, up, (left + up) >> 1, nearest][filter];
  }
  return (x, y) => [...out.subarray(y * row + x * 4, y * row + x * 4 + 4)];
}

it('the favicon holds one picture a size, and the one for a tab has the face placed by hand', () => {
  const ico = read('public/favicon.ico');
  const pictures = [0, 1, 2].map((i) => {
    const [length, offset] = [ico.readUInt32LE(14 + 16 * i), ico.readUInt32LE(18 + 16 * i)];
    return ico.subarray(offset, offset + length);
  });
  expect(ico.readUInt16LE(4)).toBe(3);
  expect([ico[6], ico[22], ico[38]]).toEqual([16, 32, 48]);
  expect(pictures.map((png) => png.readUInt32BE(16))).toEqual([16, 32, 48]);

  const white = [255, 255, 255, 255];
  const ink = [33, 30, 28, 255];
  const at = pixels(pictures[0]);
  expect([at(6, 8), at(9, 8)], 'the eyes').toEqual([white, white]);
  expect([at(5, 8), at(7, 8), at(8, 8), at(10, 8)], 'around them').toEqual([ink, ink, ink, ink]);
  expect([at(3, 7), at(12, 7)], 'the ears’ tips').toEqual([ink, ink]);
  expect([at(5, 10), at(10, 10), at(7, 11), at(4, 10)], 'the jaw, and white beside it').toEqual([
    ink,
    ink,
    ink,
    white,
  ]);
  expect(at(0, 0)[3], 'the corner').toBe(0);
  // On a retina screen each eye is four whole pixels, the same on both sides.
  const retina = pixels(pictures[1]);
  for (const x of [12, 13, 18, 19]) for (const y of [16, 17]) expect(retina(x, y)).toEqual(white);
});

it('the favicon is hand-placed at 16 and the vector at every other size', () => {
  expect(favicon(16)).toContain('<rect x="6" y="8" width="1" height="1" fill="#FFFFFF"/>');
  expect(favicon()).not.toContain('<rect x="6"');
  expect(favicon()).toBe(favicon(48));
  expect(favicon()).toContain('stroke-width="3.8"');
  expect(favicon(), 'the wool').toContain('translate(8 8) scale(0.20378)');
  expect(favicon(), 'the head, 1.12 times').toContain('translate(8 8.5) scale(0.22823)');
  for (const cx of ['-5.97', '5.97'])
    expect(favicon()).toContain(
      `<ellipse cx="${cx}" cy="3.40" rx="3.19" ry="3.19" fill="#FFFFFF"/>`,
    );
});
