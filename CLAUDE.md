# CLAUDE.md

Claude Code instructions for this package.

## Package Identity

`@shipstatic/tailwind` is ShipStatic's look for Tailwind CSS v4, as one stylesheet: `index.css`. A site imports it
right after Tailwind and adds only its layout:

```css
@import "tailwindcss";
@import "@shipstatic/tailwind";
```

**It is CSS and nothing else.** No components, no JavaScript, no fonts. A site's components (a React kit, templates)
own behavior and structure, and take their look from this file: the roles for everything, the classes for the pieces
the brand defines. **It never ships React or any framework code**: the sites that use it run different frameworks and
versions, and each owns its components.

**Maturity:** pre-release, on `beta`. **Branches:** `development` publishes prereleases to `beta`; a stable version
publishes to `latest` from `main` only.

## What the file holds

**Tailwind source, never compiled here.** The site's own Tailwind compiles it: `@theme` is what creates `bg-coral` and
`rounded-xl` in the site, `initial` can clear Tailwind's palette only beside it, and a site emits only what its pages
use. So the file in the tarball is the file reviewed and tested, with no build step, as `tailwindcss` ships its own
`theme.css` and shadcn its `tailwind.css`.

Five parts, in this order (the file's header lists them):

| Part | Form | Holds |
|---|---|---|
| The dark variant | `@custom-variant` | `dark:` is the `dark` class, Tailwind's documented form `(&:where(.dark, .dark *))` |
| The palette | `@theme` | The brand's five colors by their own names (`coral`, `raddle`, `ink`, `wool`, `white`), the quiet ones as one scale (`ink-200` to `ink-800`, Ink thinned toward Wool), Coral's two tints (`coral-100`, `coral-900`), the four status colors with their steps, the three font families, the corner scale. Tailwind's colors, faces and shadows are cleared with `initial` |
| The roles | `@theme inline` | The names component kits read (shadcn's), plus the pen, the link, the Tint and the two hovers, each pointing at a variable the grounds set |
| The grounds | `@layer base` | Three grounds, Wool (`:root`, `ground-wool`), Coral (`ground-coral`) and Ink (`.dark`), set the roles; focus rings, selected words, the browser's own controls; borders |
| The pieces | `@utility` | `btn`, `link`, `address`, `status`, `card`, `panel`, `drop`, `field`, the headlines, `charlie` and its `charge` gauge |

- **The roles are inline,** so `bg-card` compiles to `var(--card)` and follows the ground it sits in. CSS written by
  hand reads a role the same way, `var(--card)`; `var(--color-card)` would hold the root's value inside every ground.
- **A piece a page names with one class is a `@utility`,** as Tailwind's own packages ship theirs: a site emits only
  the pieces its pages use, a variant works on any of them (`md:btn-sm`), and a plain utility beside one still
  overrides it, since Tailwind orders utilities by how many properties they set. So a component that uses a piece
  carries no utility that restyles it.
- **A piece's states and children nest inside it** (`&:focus`, `&.on`, `& > b`), as in Tailwind's own packages, so
  the file has no components layer. A site's Tailwind finds a piece only by its whole name, so a script that writes
  one writes the name whole, as Tailwind's docs require.
- **A Coral ground resets the roles to light,** so role classes are right inside one; `dark:` is for the rare color
  outside the roles, and never used on Coral.
- **The two themes are one system, with Ink and Wool swapped.** Ink does the words, the action and the pen in light,
  and Wool does them on Ink; the secondary is the hairline in both; a hover moves as far in both; the Tint and the
  status labels are thinned toward Wool in light and toward Ink in dark. A palette step never names a job: the roles
  pick steps.
- **The variables are of three kinds.** The roles are the contract: shadcn's names plus `pen`, `link`, `tint`,
  `pen-width` and the two hovers; the grounds set them, every piece reads them, and a site may read them or set
  `pen-width` on its root, which no ground resets. A piece's input is set on the element by the script that draws it
  (`--level` on the charge gauge). Every other variable is the file's own and carries `--ship-`, as Tailwind's carry
  `--tw-`: a site never sets one. A test holds every variable the file sets or reads to one of the three.
- **What Tailwind already does stays Tailwind's:** the page font is its `--default-font-family`, pointed at the
  brand's sans; a button moves with its `--default-transition-duration` and timing function, and takes its
  `border: 0` from Tailwind's base; and the brand's icons carry Tailwind's own `shrink-0` and `animate-spin`, so the
  file holds no icon rule.
- **Two corners, one inset, one type scale.** Anything one line high (a button, a label, a field) is fully round;
  anything that holds things (a card, a panel, the drop zone, a text area) is `rounded-xl`, 16 px; the rest of the
  scale is for a kit's own insides. A card, a panel and the drop zone share a 24 px inset, the panel's pen drawn
  inside it. A field is a button's 48 px. The three headlines grow together from 360 px to 1280 px, with `clamp()`.
- **The browser owns no state:** everything you can click shows the hand, a link from the browser and the rest from
  the base (a button, an input that is one, a file picker's button, a summary), while one that can't be pressed keeps
  the arrow; a press
  shows on every device (`:active`), a hover only where there is one; a
  disabled button is at half opacity; selected words are Ink on Coral; a checkbox, a radio and a slider take the
  action's color (`accent-color`); a text area grows with its words.

## Changing it

A change to a value, a role or a piece is a change to the brand first: the brand decides, then this file changes,
with its test. Never add a color, a shadow or a piece the brand hasn't decided.

## Tests

`tests/theme.test.js` compiles the stylesheet with Tailwind's own CLI, from a page that imports the package by name
as a site does, and asserts the compiled rules: the palette's values, what is cleared, the roles and the three
grounds, the corners, the measures and the headline scale, that a piece is emitted only when a page uses it and gives
way to a utility beside it, the states, an address's weight on each ground, Tailwind's own font, transition and
border, the hand on everything you can click, the pen's width, the nested states with no components layer, the three kinds of variable, and the dark
variant. It then resolves each theme's roles to the colors they end on and measures every pair a person reads: words
and labels at 4.5:1 or more, the pen at 3:1 against a card, a visible hover on both kinds of button, and a label
apart from the Tint, in light and in dark. Each expected value and threshold is written as a literal.

```bash
pnpm test:ci        # the suite
pnpm lint           # Biome
pnpm check:package  # publint, against what ships
```

## Releasing

Bump `version` in `package.json` and push. A prerelease version publishes to `beta` from `development`; a stable
version publishes to `latest` from `main`. `ci.yml` is the trusted publisher: never rename it.

## Tooling

Biome, Tailwind and the CLI are exact-pinned. `biome.jsonc` carries one marked deviation: the CSS parser reads
Tailwind's directives. Biome lints the grounds and does not read inside a `@utility`, so a piece's declarations are
held by the suite's compiled rules.
