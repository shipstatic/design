// The files beside the stylesheet: each reaches a site by its name, and agrees with the look.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, it } from 'vitest';

const require = createRequire(import.meta.url);

it('fonts.css declares only the families the look names, from files that are here', () => {
  const css = readFileSync(require.resolve('@shipstatic/design/fonts.css'), 'utf8');
  const files = [...css.matchAll(/url\("\.\/(.+?)"\)/g)].map((match) => match[1]);
  expect(files).toEqual([
    'fonts/Fraunces-Headline.woff2',
    'fonts/DMMono-Regular.woff2',
    'fonts/DMMono-Medium.woff2',
  ]);
  for (const file of files) expect(existsSync(file)).toBe(true);
  const look = readFileSync('index.css', 'utf8');
  for (const [, family] of css.matchAll(/font-family: ("[^"]+")/g)) expect(look).toContain(family);
});

it('Charlie is drawn in the look’s own colors', () => {
  const { INK, W, CORAL } = require('@shipstatic/design/sheep.js');
  const look = readFileSync('index.css', 'utf8');
  expect([INK, W, CORAL]).toEqual(['#211E1C', '#FFFFFF', '#FF7F6B']);
  expect(look).toContain('--color-ink: #211e1c;');
  expect(look).toContain('--color-white: #ffffff;');
  expect(look).toContain('--color-coral: #ff7f6b;');
});

it('the pictures every site serves are here, under their names', () => {
  for (const name of [
    'favicon.ico',
    'favicon.svg',
    'apple-touch-icon.png',
    'app-icon.svg',
    'app-icon-512.png',
    'shipstatic-small.svg',
    'shipstatic-small-white.svg',
    'shipstatic-small-wool.svg',
    'shipstatic-white.svg',
    'og-shipstatic.png',
  ]) {
    expect(existsSync(require.resolve(`@shipstatic/design/images/${name}`))).toBe(true);
  }
});
