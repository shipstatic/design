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

it('draws one line at every size, so an icon resized by a site keeps its look', () => {
  for (const px of [10, 14, 16, 20, 24, 48])
    expect(icon('copy', px)).toContain('stroke-width="2.25"');
  for (const id of Object.keys(ICONS)) expect(ICONS[id].d.join(''), id).not.toContain('stroke');
});

/** Every point an icon's line starts, turns or ends at, and the edges of its boxes and circles. */
function points(markup) {
  const found = [];
  for (const [, tag, attributes] of markup.matchAll(/<(\w+) ([^>]*)\/>/g)) {
    const at = Object.fromEntries(
      [...attributes.matchAll(/(\w+)="([^"]*)"/g)].map(([, k, v]) => [k, v]),
    );
    if (tag === 'rect') found.push([+at.x, +at.y], [+at.x + +at.width, +at.y + +at.height]);
    if (tag === 'circle')
      found.push([+at.cx - +at.r, +at.cy - +at.r], [+at.cx + +at.r, +at.cy + +at.r]);
    if (tag !== 'path') continue;
    const takes = { M: 2, L: 2, H: 1, V: 1, C: 6, A: 7, Z: 0 };
    let [x, y] = [0, 0];
    let start = [0, 0];
    for (const [, letter, rest] of at.d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
      const kind = letter.toUpperCase();
      expect(takes, at.d).toHaveProperty(kind);
      const from = letter === kind ? [0, 0] : null;
      const numbers = (rest.match(/-?(?:\d*\.\d+|\d+)/g) ?? []).map(Number);
      if (kind === 'Z') [x, y] = start;
      expect(takes[kind] ? numbers.length % takes[kind] : numbers.length, at.d).toBe(0);
      for (let i = 0; i < numbers.length; i += takes[kind]) {
        const step = numbers.slice(i, i + takes[kind]);
        const [ox, oy] = from ?? [x, y];
        if (kind === 'H') x = ox + step[0];
        else if (kind === 'V') y = oy + step[0];
        else [x, y] = [ox + step.at(-2), oy + step.at(-1)];
        if (kind === 'M' && i === 0) start = [x, y];
        found.push([x, y]);
      }
    }
  }
  return found;
}

it('keeps every icon inside its padding', () => {
  expect(points('<path d="M4 5h3v-2l1 1z"/>')).toEqual([
    [4, 5],
    [7, 5],
    [7, 3],
    [8, 4],
  ]);
  for (const id of Object.keys(ICONS)) {
    for (const value of points(ICONS[id].d.join('')).flat()) {
      expect(value, id).toBeGreaterThanOrEqual(1.99);
      expect(value, id).toBeLessThanOrEqual(22.01);
    }
  }
});

it("ships Lucide's notice with the drawings that come from it", () => {
  expect(readFileSync('LICENSE', 'utf8')).toContain('Lucide Contributors 2022');
});
