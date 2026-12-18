// The stylesheet as a site uses it: compiled by Tailwind's own CLI from a page that imports the package by name,
// exactly as a site does, so the exports map, the theme and every class are held to what ships.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = [
  'bg-coral bg-blue-500 text-zinc-900 shadow-sm shadow-lg drop-shadow-md',
  'bg-card bg-primary text-muted-foreground border-border ring-ring bg-destructive text-destructive-foreground',
  'rounded-md rounded-xl font-headline font-mono dark:bg-ink',
  'btn btn-sm btn-primary btn-secondary card panel drop field status status-live link address address-hero',
  'charge',
].join(' ');

let site;
let css;

beforeAll(() => {
  site = mkdtempSync(join(tmpdir(), 'shipstatic-tailwind-'));
  mkdirSync(join(site, 'node_modules', '@shipstatic'), { recursive: true });
  symlinkSync(ROOT, join(site, 'node_modules', '@shipstatic', 'tailwind'));
  symlinkSync(join(ROOT, 'node_modules', 'tailwindcss'), join(site, 'node_modules', 'tailwindcss'));
  writeFileSync(join(site, 'page.html'), `<div class="${PAGE}"></div>`);
  writeFileSync(
    join(site, 'app.css'),
    '@import "tailwindcss" source(none);\n@import "@shipstatic/tailwind";\n@source "./page.html";\n',
  );
  execFileSync(
    join(ROOT, 'node_modules', '.bin', 'tailwindcss'),
    ['-i', 'app.css', '-o', 'out.css'],
    {
      cwd: site,
      stdio: 'pipe',
    },
  );
  css = readFileSync(join(site, 'out.css'), 'utf8');
});

afterAll(() => rmSync(site, { recursive: true, force: true }));

// A compiled rule by its selector, nested blocks included; null when Tailwind emitted none.
const rule = (selector) => {
  const at = css.indexOf(`${selector} {`);
  if (at < 0) return null;
  let depth = 0;
  for (let i = css.indexOf('{', at); i < css.length; i++) {
    if (css[i] === '{') depth++;
    if (css[i] === '}' && --depth === 0) return css.slice(at, i + 1);
  }
  return null;
};

// The layer a compiled rule sits in: the nearest `@layer` block opened before it.
const layerOf = (at) => css.slice(css.lastIndexOf('@layer ', at)).match(/^@layer (\w+)/)[1];

describe('the palette', () => {
  it('holds the brand colors at their values', () => {
    expect(css).toContain('--color-coral: #ff7f6b;');
    expect(css).toContain('--color-raddle: #c2412f;');
    expect(css).toContain('--color-ink: #211e1c;');
    expect(css).toContain('--color-wool: #fff6ed;');
    expect(rule('.bg-coral')).toContain('background-color: var(--color-coral);');
  });

  it('draws nothing for a color, a shadow or a face the brand does not have', () => {
    expect(rule('.bg-blue-500')).toBeNull();
    expect(rule('.text-zinc-900')).toBeNull();
    expect(rule('.shadow-sm')).toBeNull();
    expect(rule('.shadow-lg')).toBeNull();
    expect(rule('.drop-shadow-md')).toBeNull();
    expect(css).not.toContain('--font-serif');
  });
});

describe('the roles', () => {
  it('read the role where a class is used, so a ground or the dark theme changes it', () => {
    expect(rule('.bg-card')).toContain('background-color: var(--card);');
    expect(rule('.bg-primary')).toContain('background-color: var(--primary);');
    expect(rule('.text-muted-foreground')).toContain('color: var(--muted-foreground);');
    expect(rule('.text-destructive-foreground')).toContain('color: var(--color-white);');
  });

  it('turn the action Wool on Ink', () => {
    expect(css).toMatch(/\.dark \{[^}]*--primary: var\(--color-wool\);/);
  });

  it('keep words Ink on Coral', () => {
    expect(css).toMatch(/\n\s*\.ground-coral \{[^}]*--muted-foreground: var\(--color-ink\);/);
  });

  it('leave the pen’s width to the site: set once on the root, and never by a ground', () => {
    expect(css).toMatch(/\n\s*:root \{\s*--pen-width: 2px;\s*\}/);
    expect(css.match(/--pen-width: /g)).toHaveLength(1);
  });
});

describe('the page', () => {
  it('takes its font from Tailwind’s own default, pointed at the brand’s sans', () => {
    expect(css).toContain('--default-font-family: var(--font-sans);');
    expect(css).not.toMatch(/\n\s*body \{[^}]*font-family/);
  });
});

describe('the corners', () => {
  it('put a field at 10 px and a card at 16 px on the scale kits read', () => {
    expect(css).toContain('--radius-md: 0.625rem;');
    expect(css).toContain('--radius-xl: 1rem;');
    expect(rule('.card')).toContain('border-radius: var(--radius-xl);');
    expect(rule('.field')).toContain('border-radius: var(--radius-md);');
  });
});

describe('the pieces', () => {
  it('are utilities, so a site emits only the ones its pages use', () => {
    expect(layerOf(css.indexOf('.btn {'))).toBe('utilities');
    expect(layerOf(css.indexOf('.card {'))).toBe('utilities');
    expect(rule('.headline-hero')).toBeNull();
    expect(rule('.btn-icon')).toBeNull();
  });

  it('nest their states and children, so the file has no components layer', () => {
    const source = readFileSync(join(ROOT, 'index.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(source).not.toContain('@layer components');
    expect(css).not.toContain('@layer components');
    expect(rule('.field')).toContain('&:focus {');
    expect(rule('.field')).not.toContain('focus-visible');
    expect(rule('.charge')).toContain('&.on {');
    expect(rule('.charge')).toContain('& > b {');
    expect(layerOf(css.indexOf('.charge {'))).toBe('utilities');
    expect(rule('.charlie')).toBeNull();
  });

  it('leave to Tailwind what its base already does', () => {
    expect(rule('.btn')).not.toMatch(/\bborder:/);
  });

  it('give way to a plain utility beside them', () => {
    expect(css.indexOf('.rounded-md {')).toBeGreaterThan(css.indexOf('.btn {'));
  });

  it('make a button a pill that changes color on hover', () => {
    expect(rule('.btn')).toContain('border-radius: 9999px;');
    expect(css).toMatch(
      /\.btn-primary \{\s*background-color: var\(--primary\);\s*color: var\(--primary-foreground\);\s*&:hover \{\s*@media \(hover: hover\) \{\s*background-color: var\(--primary-hover\);/,
    );
  });

  it('move with Tailwind’s default transition, so a site’s own timing applies', () => {
    expect(css).toContain('--default-transition-duration: 150ms;');
    expect(rule('.btn')).toContain('transition-duration: var(--default-transition-duration);');
    expect(rule('.btn')).toContain(
      'transition-timing-function: var(--default-transition-timing-function);',
    );
  });

  it('give the secondary inside a card the ground’s color', () => {
    expect(rule('.card')).toContain('--secondary: var(--ship-secondary-in-card);');
    expect(rule('.panel')).toContain('--secondary: var(--ship-secondary-in-card);');
  });

  it('set an address at its ground’s weight: 500 on Ink, and 400 again on Coral', () => {
    expect(rule('.address')).toContain('font-weight: var(--ship-address-weight);');
    expect(rule('.address')).not.toContain('.dark');
    expect(rule('.address-hero')).not.toContain('.dark');
    expect(css).toMatch(/:root, \.ground-coral \{[^}]*--ship-address-weight: 400;/);
    expect(css).toMatch(/\n\s*\.dark \{[^}]*--ship-address-weight: 500;/);
  });
});

describe('the variables', () => {
  // The contract, written out: the roles a site may read (and pen-width, which it may set), and the one piece input.
  const ROLES = [
    'background',
    'foreground',
    'card',
    'muted-foreground',
    'border',
    'pen',
    'pen-width',
    'link',
    'primary',
    'primary-hover',
    'primary-foreground',
    'secondary',
    'secondary-hover',
    'level',
  ];

  it('are a role, a piece’s input, or the file’s own under --ship-, wherever one is set or read', () => {
    const source = readFileSync(join(ROOT, 'index.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const outsideTheme = source.replace(/@theme[^{]*\{[^}]*\}/g, '');
    const set = [...outsideTheme.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]);
    const read = [...source.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1]);
    // Read, not set: the palette's own tokens, and Tailwind's defaults.
    const THEME = /^--(color|font|radius|default)-/;
    expect(set.length).toBeGreaterThan(0);
    for (const name of [...set, ...read]) {
      if (
        name.startsWith('--ship-') ||
        (read.includes(name) && !set.includes(name) && THEME.test(name))
      )
        continue;
      expect(ROLES, `${name} is neither a role, a piece’s input nor --ship-`).toContain(
        name.slice(2),
      );
    }
  });
});

describe('dark:', () => {
  it('is the dark class, in the form Tailwind documents', () => {
    expect(css).toContain(':where(.dark, .dark *)');
    expect(css).not.toContain('ground-coral, .ground-coral *');
  });
});
