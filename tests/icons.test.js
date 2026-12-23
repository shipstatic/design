// The icon set as a site's build and a script load it: by name.
import { readFileSync } from 'node:fs';
import { ICONS, icon } from '@shipstatic/design/icons.js';
import { expect, it } from 'vitest';

it('draws every icon in the color of the words around it, and holds its size in a row', () => {
  expect(Object.keys(ICONS)).toContain('copy');
  for (const id of Object.keys(ICONS)) {
    expect(icon(id, 16)).toMatch(/^<svg [^>]*width="16"/);
    expect(icon(id, 16)).toContain('currentColor');
    expect(icon(id, 16)).toContain('shrink-0');
  }
});

it('has types that name exactly what the scripts give', async () => {
  const types = (file) => readFileSync(file, 'utf8');
  const named = [...types('icons.d.ts').matchAll(/^ {2}\| '([\w-]+)'/gm)].map((match) => match[1]);
  expect(named).toEqual(Object.keys(ICONS));
  for (const file of ['sheep', 'logo', 'icons']) {
    const script = await import(`@shipstatic/design/${file}.js`);
    const declared = [...types(`${file}.d.ts`).matchAll(/declare (?:const|function) (\w+)/g)];
    expect(declared.length).toBeGreaterThan(2);
    for (const [, name] of declared) expect(script, name).toHaveProperty(name);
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
