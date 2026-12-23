// The files beside the stylesheet: each reaches a site by its name, and agrees with the look.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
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
