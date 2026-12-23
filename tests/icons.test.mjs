// The icon set as a site's build and a script load it: by name, from a bundle or from Node.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, it } from 'vitest';

const { ICONS, icon } = createRequire(import.meta.url)('@shipstatic/design/icons.js');

it('draws every icon in the color of the words around it, and holds its size in a row', () => {
  expect(Object.keys(ICONS)).toContain('copy');
  for (const id of Object.keys(ICONS)) {
    expect(icon(id, 16)).toMatch(/^<svg [^>]*width="16"/);
    expect(icon(id, 16)).toContain('currentColor');
    expect(icon(id, 16)).toContain('shrink-0');
  }
});

it("joins a site's classes to the icon's own", () => {
  expect(icon('copy', 16, 'mt-px hidden')).toMatch(/^<svg class="shrink-0 mt-px hidden" /);
  expect(icon('loader', 16, 'mt-px')).toMatch(/^<svg class="shrink-0 animate-spin mt-px" /);
  expect(icon('copy', 16)).toMatch(/^<svg class="shrink-0" /);
});

it('has every class its icons carry named in the stylesheet, where a site finds it', () => {
  const carried = new Set(
    Object.keys(ICONS).flatMap((id) =>
      icon(id, 16)
        .match(/class="([^"]*)"/)[1]
        .split(' '),
    ),
  );
  expect([...carried].sort()).toEqual(['animate-spin', 'shrink-0']);
  expect(readFileSync('index.css', 'utf8')).toContain('@source inline("shrink-0 animate-spin");');
});

it('gives the drawing of Charlie by name too', () => {
  const { sheep, STATES } = createRequire(import.meta.url)('@shipstatic/design/sheep.js');
  expect(sheep('test', {}, 'small')).toContain('<path');
  expect(STATES.map((state) => state.id)).toContain('live');
});
