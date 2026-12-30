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
  'headline-page headline-section bg-tint bg-ink-200 bg-coral-100',
  'charge prose',
].join(' ');

let site;
let css;

beforeAll(() => {
  site = mkdtempSync(join(tmpdir(), 'shipstatic-tailwind-'));
  mkdirSync(join(site, 'node_modules', '@shipstatic'), { recursive: true });
  symlinkSync(ROOT, join(site, 'node_modules', '@shipstatic', 'design'));
  symlinkSync(join(ROOT, 'node_modules', 'tailwindcss'), join(site, 'node_modules', 'tailwindcss'));
  writeFileSync(join(site, 'page.html'), `<div class="${PAGE}"></div>`);
  writeFileSync(
    join(site, 'app.css'),
    '@import "tailwindcss" source(none);\n@import "@shipstatic/design";\n@source "./page.html";\n',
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

describe('what the browser is told', () => {
  // Without it, Chrome on Android darkens a light page by itself: white words on Coral, and Charlie's line gone.
  it('is one theme and only that, on every ground', () => {
    expect(css).toMatch(/:root, \.ground-wool, \.ground-coral \{\s*color-scheme: only light;/);
    expect(css).toMatch(/\n\s*\.dark, \.dark \.ground-wool \{\s*color-scheme: only dark;/);
  });
});

describe('the palette', () => {
  it('holds the brand colors at their values', () => {
    expect(css).toContain('--color-coral: #ff7f6b;');
    expect(css).toContain('--color-raddle: #c2412f;');
    expect(css).toContain('--color-ink: #211e1c;');
    expect(css).toContain('--color-wool: #fff6ed;');
    expect(rule('.bg-coral')).toContain('background-color: var(--color-coral);');
  });

  it('holds the quiet colors as one scale: Ink, thinned toward Wool', () => {
    expect(css).toContain('--color-ink-200: #eadfd3;');
    expect(css).toContain('--color-ink-800: #2e2926;');
    expect(css).toContain('--color-coral-100: #ffeee7;');
    expect(css).not.toMatch(/--color-(line|body|mute|pill-hover|ink-hover|dark-card|dark-mute):/);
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

  it('turn the action, the words and the pen Wool on Ink: the light theme with Ink and Wool swapped', () => {
    expect(css).toMatch(/\.dark, \.dark \.ground-wool \{[^}]*--primary: var\(--color-wool\);/);
    expect(css).toMatch(/\.dark, \.dark \.ground-wool \{[^}]*--foreground: var\(--color-wool\);/);
    expect(css).toMatch(/:root, \.ground-wool, \.ground-coral \{[^}]*--pen: var\(--primary\);/);
    expect(css).toMatch(/\n\s*\.dark, \.dark \.ground-wool \{[^}]*--pen: var\(--primary\);/);
  });

  it('make the Tint a role that turns with the theme', () => {
    expect(rule('.bg-tint')).toContain('background-color: var(--tint);');
    expect(css).toMatch(
      /\n\s*\.dark, \.dark \.ground-wool \{[^}]*--tint: var\(--color-coral-900\);/,
    );
  });

  it('keep three grounds: Wool, Coral and Ink', () => {
    expect(css).not.toContain('ground-white');
  });

  it('give the browser’s own controls and selected words the brand’s colors', () => {
    expect(css).toMatch(/\n\s*body, \.ground-wool, \.dark \{[^}]*accent-color: var\(--primary\);/);
    expect(css).toMatch(
      /::selection \{\s*background-color: var\(--color-coral\);\s*color: var\(--color-ink\);/,
    );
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
  it('are two: round for anything one line high, 16 px for anything that holds things', () => {
    expect(css).toContain('--radius-xl: 1rem;');
    for (const piece of ['.btn', '.status', '.field'])
      expect(rule(piece)).toContain('border-radius: 9999px;');
    for (const piece of ['.card', '.panel', '.drop'])
      expect(rule(piece)).toContain('border-radius: var(--radius-xl);');
    expect(rule('.field')).toMatch(/&:is\(textarea\) \{[^}]*border-radius: var\(--radius-xl\);/);
  });
});

describe('the measures', () => {
  it('give a field a button’s height, so the two share a row', () => {
    expect(rule('.field')).toContain('height: 3rem;');
    expect(rule('.btn')).toContain('height: var(--ship-btn-height, 3rem);');
  });

  it('give a card, a panel and the drop zone one inset, with the pen drawn inside it', () => {
    expect(rule('.card')).toContain('padding: 1.5rem;');
    expect(rule('.drop')).toContain('padding: 1.5rem;');
    expect(rule('.panel')).toContain('padding: calc(1.5rem - var(--pen-width));');
  });

  it('grow the three headlines together with the screen, from 360 px to 1280 px', () => {
    expect(rule('.headline-page')).toContain(
      'font-size: clamp(1.875rem, 1.508rem + 1.63vw, 2.8125rem);',
    );
    expect(rule('.headline-section')).toContain(
      'font-size: clamp(1.625rem, 1.429rem + 0.87vw, 2.125rem);',
    );
    expect(rule('.headline-page')).not.toContain('@media');
    const source = readFileSync(join(ROOT, 'index.css'), 'utf8');
    expect(source).toContain('font-size: clamp(2.125rem, 1.489rem + 2.826vw, 3.75rem);');
  });
});

describe('the pieces', () => {
  it('are utilities, so a site emits only the ones its pages use', () => {
    expect(layerOf(css.indexOf('.btn {'))).toBe('utilities');
    expect(layerOf(css.indexOf('.card {'))).toBe('utilities');
    expect(rule('.headline-hero')).toBeNull();
    expect(rule('.headline-page')).not.toBeNull();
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

  it('make the secondary the hairline, in both themes, wherever it sits', () => {
    expect(css).toMatch(
      /:root, \.ground-wool, \.ground-coral \{[^}]*--secondary: var\(--border\);/,
    );
    expect(css).toMatch(/\n\s*\.dark, \.dark \.ground-wool \{[^}]*--secondary: var\(--border\);/);
    for (const piece of ['.card', '.panel', '.drop'])
      expect(rule(piece)).not.toContain('--secondary');
  });

  it('show a press on every device, and a button that can’t be pressed yet at half opacity', () => {
    expect(rule('.btn-primary')).toMatch(/&:active \{\s*background-color: var\(--primary-hover\);/);
    expect(rule('.btn-secondary')).toMatch(
      /&:active \{\s*background-color: var\(--secondary-hover\);/,
    );
    expect(rule('.btn')).toMatch(
      /&:disabled, &\[aria-disabled="true"\] \{\s*opacity: 0\.5;\s*pointer-events: none;/,
    );
  });

  it('show the hand on everything you can click, from the base, and the arrow on what can’t be pressed', () => {
    const at = css.search(/:is\(\s*button,\s*select,/);
    expect(at).toBeGreaterThan(-1);
    expect(layerOf(at)).toBe('base');
    const hand = css.slice(at, css.indexOf('}', at) + 1);
    for (const part of [
      'summary',
      '[type="submit"]',
      '[type="checkbox"]',
      '[type="radio"]',
      '[role="button"]',
      '[role="option"]',
      '[role^="menuitem"]',
      ':not(:disabled, [aria-disabled="true"])',
      ':not(:disabled)::file-selector-button',
      'cursor: pointer;',
    ]) {
      expect(hand).toContain(part);
    }
    expect(rule('.btn')).not.toContain('cursor');
  });

  it('let a text area grow with its words, with no grip', () => {
    expect(rule('.field')).toMatch(
      /&:is\(textarea\) \{[^}]*field-sizing: content;\s*resize: none;/,
    );
  });

  it('give an address on a link the link color, underlined on hover', () => {
    expect(rule('.address')).toMatch(/&:is\(a\) \{\s*color: var\(--link\);/);
  });

  it('draw the charge gauge with the pen', () => {
    expect(rule('.charge')).toContain('border: 2px solid var(--pen);');
    expect(rule('.charge')).toContain('background: var(--pen);');
  });

  it('fill the charge gauge without laying the page out', () => {
    const fill = rule('.charge').split('& > b {')[1];
    expect(fill).toContain('clip-path: inset(0 calc((1 - var(--level)) * 100%) 0 0 round 9999px);');
    expect(fill).not.toContain('width:');
  });

  it('turn a label with the theme, through the file’s own variables', () => {
    expect(rule('.status-live')).toContain('background-color: var(--ship-live-bg);');
    expect(css).toMatch(
      /\n\s*\.dark, \.dark \.ground-wool \{[^}]*--ship-live-bg: var\(--color-live-900\);/,
    );
  });

  it('set an address at its ground’s weight: 500 on Ink, and 400 again on Coral', () => {
    expect(rule('.address')).toContain('font-weight: var(--ship-address-weight);');
    expect(rule('.address')).not.toContain('.dark');
    expect(rule('.address-hero')).not.toContain('.dark');
    expect(css).toMatch(/:root, \.ground-wool, \.ground-coral \{[^}]*--ship-address-weight: 400;/);
    expect(css).toMatch(/\n\s*\.dark, \.dark \.ground-wool \{[^}]*--ship-address-weight: 500;/);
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
    'tint',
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
        name.startsWith('--tw-prose-') ||
        (read.includes(name) && !set.includes(name) && THEME.test(name))
      )
        continue;
      expect(ROLES, `${name} is neither a role, a piece’s input nor --ship-`).toContain(
        name.slice(2),
      );
    }
  });
});

describe('long words', () => {
  // The compiled `prose`, in order: the typography plugin's, which this package brings, and the file's own two blocks.
  const proses = () => [...css.matchAll(/^ {2}\.prose \{\n([\s\S]*?)^ {2}\}/gm)].map((m) => m[1]);
  const colors = () => proses().findLast((prose) => prose.includes('--tw-prose-body:'));
  const doc = () => proses().find((prose) => prose.includes('& .table-card {'));
  const piece = (selector) => {
    const at = doc().indexOf(`& ${selector} {`);
    return at < 0 ? null : doc().slice(at, doc().indexOf('\n    }', at)).replace(/\s+/g, ' ');
  };

  it('bring the typography plugin, and win over its colors', () => {
    expect(css).toContain('color: var(--tw-prose-body);');
    expect(css.match(/--tw-prose-body: [^;]+;/g).at(-1)).toBe(
      '--tw-prose-body: var(--foreground);',
    );
    expect(css).toContain('--tw-prose-kbd:');
  });

  it('take every color from a role, so one class reads right in both themes', () => {
    expect(colors()).toContain('--tw-prose-body: var(--foreground);');
    expect(colors()).toContain('--tw-prose-links: var(--link);');
    expect(colors()).toContain('--tw-prose-pre-bg: var(--card);');
    expect(colors()).not.toContain('var(--color-');
  });

  it('set a link as every other link, and leave one with a look of its own alone', () => {
    const link = colors().replace(/\s+/g, ' ').split('& a:not([class]) {')[1];
    expect(link).toContain('color: var(--link); text-decoration-line: underline;');
    expect(link).toContain('text-underline-offset: 3px;');
    expect(link).toContain('font-weight: inherit;');
  });

  it('set a section as a headline, and what is under it in the system font at 16 px', () => {
    expect(piece('h2')).toContain('font-family: var(--font-headline);');
    expect(piece('h3')).toContain('font-size: 1rem;');
    expect(piece('h3')).not.toContain('font-family');
  });

  it('put code, a table and a quote on a card', () => {
    for (const surface of ['.code', '.table-card', 'blockquote'])
      expect(piece(surface)).toContain('background-color: var(--card);');
  });

  it('break a long address, rather than widen the page', () => {
    expect(doc()).toMatch(/^\s*overflow-wrap: break-word;/);
  });

  it('draw code inside a quote on the ground again', () => {
    expect(piece('blockquote')).toContain('& .code { background-color: var(--background);');
  });

  it('set code at its ground’s weight, like an address', () => {
    expect(piece('code')).toContain('font-weight: var(--ship-address-weight);');
  });
});

describe('dark:', () => {
  it('is the dark class, in the form Tailwind documents', () => {
    expect(css).toContain(':where(.dark, .dark *)');
    expect(css).not.toContain('ground-coral, .ground-coral *');
  });
});

// Each theme's roles, resolved from the stylesheet to the colors they end on, so every pair a person reads can be
// measured: words and labels at 4.5:1 or more, the pen at 3:1, and the light and dark themes alike.
describe('the contrast, in both themes', () => {
  const source = readFileSync(join(ROOT, 'index.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const block = (selector) => {
    const at = source.indexOf(`${selector} {`);
    return Object.fromEntries(
      [...source.slice(at, source.indexOf('}', at)).matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)].map(
        (m) => [m[1], m[2].trim()],
      ),
    );
  };
  const palette = Object.fromEntries(
    [...source.matchAll(/(--color-[a-z0-9-]+):\s*(#[0-9a-f]{6}|var\(--color-[a-z0-9-]+\));/g)].map(
      (m) => [m[1], m[2]],
    ),
  );
  const light = block(':root,\n  .ground-wool,\n  .ground-coral');
  const theme = { light, dark: { ...light, ...block('  .dark') } };
  const hex = (t, value) => {
    for (let v = value, n = 0; n < 9; n++) {
      if (v.startsWith('#')) return v;
      const name = v.match(/var\((--[a-z0-9-]+)\)/)[1];
      v = theme[t][name] ?? palette[name];
    }
    throw new Error(`${value} does not resolve`);
  };
  const lum = (h) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = Number.parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (t, a, b) => {
    const [x, y] = [lum(hex(t, `var(${a})`)), lum(hex(t, `var(${b})`))];
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const WORDS = [
    ['--foreground', '--background'],
    ['--foreground', '--card'],
    ['--foreground', '--tint'],
    ['--muted-foreground', '--background'],
    ['--muted-foreground', '--card'],
    ['--link', '--background'],
    ['--link', '--card'],
    ['--link', '--tint'],
    ['--primary-foreground', '--primary'],
    ['--primary-foreground', '--primary-hover'],
    ['--foreground', '--secondary'],
    ['--foreground', '--secondary-hover'],
    ['--ship-live', '--ship-live-bg'],
    ['--ship-pending', '--ship-pending-bg'],
    ['--ship-failed', '--ship-failed-bg'],
    ['--ship-offline', '--ship-offline-bg'],
  ];

  for (const t of ['light', 'dark']) {
    it(`reads every word and label at 4.5:1 or more, ${t}`, () => {
      for (const [a, b] of WORDS)
        expect(ratio(t, a, b), `${a} on ${b}`).toBeGreaterThanOrEqual(4.5);
    });

    it(`draws the pen at 3:1 or more against a card, ${t}`, () => {
      expect(ratio(t, '--pen', '--card')).toBeGreaterThanOrEqual(3);
    });

    it(`shows a hover on both kinds of button, and a label apart from the Tint, ${t}`, () => {
      expect(ratio(t, '--primary', '--primary-hover')).toBeGreaterThanOrEqual(1.3);
      expect(ratio(t, '--secondary', '--secondary-hover')).toBeGreaterThanOrEqual(1.3);
      expect(ratio(t, '--secondary', '--card')).toBeGreaterThanOrEqual(1.2);
      expect(ratio(t, '--ship-failed-bg', '--tint')).toBeGreaterThanOrEqual(1.1);
    });
  }
});
