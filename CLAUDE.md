# CLAUDE.md

Claude Code instructions for this package.

## Package Identity

`@shipstatic/design` is ShipStatic's design as files a site uses. The brand book decides; this package is the one home
of what it decided, and no site keeps a copy in its repository: its build takes the files from here.

| File | What it owns |
|---|---|
| `index.css` | The look for Tailwind CSS v4, as one stylesheet, imported right after Tailwind |
| `sheep.js` | The character: its construction, expressions, states and moves, as SVG. It draws, and never touches a page |
| `logo.js` | The logo: the word as outlines, the sheep beside it, the app icon. It draws, as `sheep.js` does |
| `charlie.js` | Charlie on a page: the canvas, the pointer, the moments, and when to draw |
| `icons.js` | The icon set |
| `*.d.ts` | The types of the three that draw: only the names a site uses. A TypeScript site needs them to import one |
| `fonts.css`, `fonts/` | The two fonts a site serves: their declarations, their files and their licenses |
| `FAVICON.md` | The favicon's full design: the drawing for each size, how a page links it, what was refused |
| `public/` | The files every site serves as they are, laid out as a site serves them: the favicons, the app icon, the logo, the link preview |

**Files as written, with no build step**: what is reviewed and tested is what ships. **It never ships React or any
framework code**: the sites that use it run different frameworks and versions, and each owns its components.

**The scripts are standard JavaScript modules.** Node, a bundler and a browser read the same file, nothing lands on a
page's globals, and a bundler leaves out what a site doesn't import. Only `charlie.js` does something by being imported,
so `sideEffects` in `package.json` names it. Refused: a second, bundled copy for a script tag, and a package of
Charlie's own, which would give one design two versions to keep together.

**Three licenses, one `LICENSE`:** the stylesheet is MIT, Charlie, the logo and the icons are all rights
reserved, the fonts are OFL. It also carries Lucide's notice, which its drawings need. A new file goes under one of
them there.

**Maturity:** pre-release, on `beta`.

## Charlie on a page

- **Charlie is painted on a canvas, never put in the page.** Markup swapped in every frame makes the browser lay the
  page out and look again for what is under the pointer, so the cursor flickers over a link anywhere on the page.
  Refused, each measured: CSS containment and an iframe (neither stops it), an `<img>` (costs more), and a second
  renderer that draws the shapes on the canvas (saves little, and is one more thing to keep like the SVG).
- **Charlie moves on a budget:** 30 drawings a second on any screen, none out of sight or alone for 30 seconds, and
  always through an upload. A drawing too many looks the same, so `tests/charlie.test.js` counts them.
- **Charlie decides when to draw; the page only says what happened,** with a `charlie` event. No pause and resume: one
  missed resume would leave Charlie frozen.
- **Without Charlie, the page still works:** nothing a site does waits on `charlie.js`.

## What the stylesheet holds

**Tailwind source, never compiled here.** The site's own Tailwind compiles it: `@theme` is what creates `bg-coral` and
`rounded-xl` in the site, `initial` can clear Tailwind's palette only beside it, and a site emits only what its pages
use. `tailwindcss` ships its own `theme.css` the same way, and shadcn its `tailwind.css`.

**It brings the typography plugin** (`@plugin`, a dependency of this package), since `prose` is built on it: a site
installs and names nothing more.

Five parts, in this order (the file's header lists them):

| Part | Form | Holds |
|---|---|---|
| The dark variant | `@custom-variant` | `dark:` is the `dark` class, Tailwind's documented form `(&:where(.dark, .dark *))` |
| The palette | `@theme` | The brand's five colors by their own names (`coral`, `raddle`, `ink`, `wool`, `white`), the quiet ones as one scale (`ink-200` to `ink-800`, Ink thinned toward Wool), Coral's two tints (`coral-100`, `coral-900`), the four status colors with their steps, the three font families, the corner scale. Tailwind's colors, faces and shadows are cleared with `initial` |
| The roles | `@theme inline` | The names component kits read (shadcn's), plus the pen, the link, the Tint and the two hovers, each pointing at a variable the grounds set |
| The grounds | `@layer base` | Three grounds, Wool (`:root`, `ground-wool`), Coral (`ground-coral`) and Ink (`.dark`), set the roles; focus rings, selected words, the browser's own controls; borders |
| The pieces | `@utility` | `btn`, `link`, `address`, `status`, `card`, `panel`, `drop`, `field`, the headlines, `prose` (a long page: the typography plugin's, in the roles, with our headings, link and cards), Charlie's `charge` gauge |

- **The roles are inline,** so `bg-card` compiles to `var(--card)` and follows the ground it sits in. CSS written by
  hand reads a role the same way, `var(--card)`; `var(--color-card)` would hold the root's value inside every ground.
- **A piece a page names with one class is a `@utility`,** as Tailwind's own packages ship theirs: a site emits only
  the pieces its pages use, a variant works on any of them (`md:btn-sm`), and a plain utility beside one still
  overrides it, since Tailwind orders utilities by how many properties they set. So a component that uses a piece
  carries no utility that restyles it.
- **A piece's states and children nest inside it** (`&:focus`, `&.on`, `& > b`), as in Tailwind's own packages, so
  the file has no components layer. A site's Tailwind finds a piece only by its whole name, so a script that writes
  one writes the name whole, as Tailwind's docs require.
- **Each ground tells the browser its theme, and only that** (`color-scheme: only light`, `only dark`), so a browser that
  darkens pages by itself leaves the colors alone, and its scrollbars match. A site never sets it again.
- **A Coral ground resets the roles to light,** so role classes are right inside one; `dark:` is for the rare color
  outside the roles, and never used on Coral.
- **The file names the classes the icons carry** (`@source inline`): Tailwind doesn't read an installed package, so
  without that line a site's loader would stand still.
- **The two themes are one system, with Ink and Wool swapped.** Ink does the words, the action and the pen in light,
  and Wool does them on Ink; the secondary is the hairline in both; a hover moves as far in both; the Tint and the
  status labels are thinned toward Wool in light and toward Ink in dark. A palette step never names a job: the roles
  pick steps.
- **The variables are of three kinds.** The roles are the contract: shadcn's names plus `pen`, `link`, `tint`,
  `pen-width` and the two hovers; the grounds set them, every piece reads them, and a site may read them or set
  `pen-width` on its root, which no ground resets. A piece's input is set on the element by the script that draws it
  (`--level` on the charge gauge); `prose` sets the typography plugin's own `--tw-prose-` ones. Every other variable is the file's own and carries `--ship-`, as Tailwind's carry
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
  the arrow; a press shows on every device (`:active`), a hover only where there is one; a disabled button is at half
  opacity; selected words are Ink on Coral; a checkbox, a radio and a slider take the
  action's color (`accent-color`); a text area grows with its words.

## The icons

**The set follows Lucide's rules, so an icon works at any size:** a 24-unit grid with 1 unit of padding, one line
that scales with the icon, straight lines on whole numbers, and 4 units from one line's middle to the next. The line is
2.25 units, a little heavier than Lucide's 2: it sits better beside a button's words at 600, and at 16 px it is 1.5 px,
the product's pen. A site resizes an icon with CSS, or changes its line, and nothing falls out of step. Refused: 2.5,
which doubles the gaps too small to see at 14 px, and a line that gets heavier as the icon gets smaller, which makes
small icons louder than the words beside them.

**What is ours is the shape:** corners of 4 or 5 units on a large box, and our own drawing where we have an idea of our
own (`online`, `agent`, `deployment`). Everything else starts from Lucide's drawing, which is also where a missing icon comes from.

## What belongs here

**A file belongs here when more than one site shows it, or will.** What one page needs (its layout, its measure, a
page's own animation) stays in that site; app code that isn't the look (copying, the theme switch, a check's loader)
does too. `fonts.css` is apart from `index.css` because the brand book serves Fraunces whole, to show its axes, and
declares it itself.

## Changing it

A change to a value, a role, a piece, Charlie or an icon is a change to the brand first: the brand decides, then this
package changes, with its test. Never add a color, a shadow or a piece the brand hasn't decided.

**`public/` is drawn, never edited:** `pnpm draw` makes it from `logo.js`, and a test holds its SVGs to the code. The
link preview, `share.png`, is the one picture made elsewhere and copied in. **Every site copies the folder whole,** so a
file added there is served by all of them (`logo.svg` and `logo.png` are there for www's published addresses).

**A change here reaches every site that uses the package.** Move all their pins to the new version together, so no two
sites wear different looks. `prose` styles classes each site's own Markdown writes (`.code`, `.table-card`,
`.anchor`): a renamed or added one is a change in every site too.

## Tests

`tests/files.test.js` holds the files beside the stylesheet to it: the families, Charlie's colors, and `public/` to the
code that draws it. `tests/charlie.test.js` runs `charlie.js` on a page and counts Charlie's drawings;
`tests/icons.test.js` loads the scripts by the package's name, as a site does.

`tests/theme.test.js` compiles the stylesheet with Tailwind's own CLI, from a page that imports the package by name
as a site does, and asserts the compiled rules. It then resolves each theme's roles to the colors they end on and
measures every pair a person reads, in light and in dark: words and labels at 4.5:1 or more, the pen at 3:1 against a
card, a visible hover on both kinds of button, and a label apart from the Tint. Write each expected value and threshold
as a literal, never read from the stylesheet.

```bash
pnpm test:ci        # the suite
pnpm lint           # Biome
pnpm check:package  # publint, against what ships
pnpm draw           # public/, from the code; needs rsvg-convert
```

## Releasing

Bump `version` in `package.json` and push. A prerelease version publishes to `beta` from `development`; a stable
version publishes to `latest` from `main`. `ci.yml` is the trusted publisher: never rename it.

## Tooling

Biome, Tailwind and the CLI are exact-pinned. `biome.jsonc` carries two marked deviations: `sheep.js`,
`logo.js` and `icons.js` are left out, to keep their hand layout, and the CSS parser reads Tailwind's directives. Biome lints the
grounds and does not read inside a `@utility`, so a piece's declarations are held by the suite's compiled rules.
