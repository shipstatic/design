# @shipstatic/design

ShipStatic's design in one package: the look for Tailwind CSS v4 (colors, roles, type and pieces), Charlie the sheep,
the icons, the logo and the fonts. It is made for ShipStatic's own sites.

```bash
pnpm add @shipstatic/design
```

| File | What it is |
|---|---|
| `@shipstatic/design` | The look, one stylesheet for Tailwind CSS v4 |
| `@shipstatic/design/sheep.js` | Charlie, drawn: every expression, state and move, as SVG |
| `@shipstatic/design/charlie.js` | Charlie on a page: painted on a canvas, noticing you, resting when nobody is there |
| `@shipstatic/design/logo.js` | The logo, drawn: the word and the sheep, at any height and in any of its colors |
| `@shipstatic/design/icons.js` | The icons: `icon(id, px)` returns an `<svg>` |
| `@shipstatic/design/fonts.css` | The two fonts, declared: Fraunces for the headlines, DM Mono for addresses |
| `@shipstatic/design/fonts/…` | Their files, as woff2, with their licenses |
| `@shipstatic/design/public/…` | The files every site serves as they are: the favicons, the app icon, the logo and the link preview |

The scripts are standard JavaScript modules: `import` the names you need, and a bundler leaves out the rest.

## The look

```css
@import "tailwindcss";
@import "@shipstatic/design";
@import "@shipstatic/design/fonts.css";
```

It brings Tailwind's typography plugin with it.

The roles use the names component kits read (`background`, `card`, `primary`, `secondary`, `muted`, `accent`,
`destructive`, `border`, `input`, `ring`), so a kit built on them takes the look from this import alone. Tailwind's own
colors and shadows are cleared: only the brand's draw.

| Class | What it is |
|---|---|
| `ground-wool`, `ground-coral`, `dark` | A band and the roles inside it: Wool, Coral, Ink |
| `btn` with `btn-primary` or `btn-secondary`, `btn-sm`, `btn-icon` | A pill button, 48 px or 36 px |
| `link`, `address`, `address-hero` | A link in a sentence, an address, the link as the hero |
| `prose` | A long page written in Markdown: the typography plugin's `prose` in the roles, with our headings and link, and code, tables and quotes as cards |
| `status` with `status-live`, `status-pending`, `status-failed`, `status-offline` | A status label |
| `card`, `panel`, `drop` | A surface, one outlined by the pen, the drop zone |
| `field` | A text field, a pill; on a text area, a card's corners |
| `headline-hero`, `headline-page`, `headline-section` | A headline, by its slot |
| `charge` (`on` while charging) | The charge gauge, under a Charlie you can rub |

A site may read the roles and set `--pen-width` on its root (the outline, 2 px; 1.5 px in an app). The `--ship-*`
variables are the file's own: never set one. Write each class whole, in a script too: Tailwind finds a class only by its
complete name.

The families are `font-headline`, `font-sans` and `font-mono`. A bundler such as Vite finds the font files by itself; a
site built with Tailwind's CLI copies `fonts/` beside its compiled stylesheet.

## The files a site serves

`public/` is laid out as a site serves it, so a build copies the whole folder to the site's root: `/favicon.ico`,
`/favicon.svg`, `/apple-touch-icon.png`, `/logo.svg`, `/logo.png`, `/share.png` and `/assets/img/shipstatic-small.svg`
(with `-white` and `-wool`).

A page links the favicon as the ICO alone, with its sizes, and never the SVG beside it: a browser that finds an SVG draws
every size from it, and the one made for a tab is never seen. `FAVICON.md` in the repository says how it is drawn.

```html
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
```

## Charlie

A canvas says where Charlie stands, and one import puts Charlie there:

```html
<canvas id="charlie" class="size-60 touch-pan-y"></canvas>
```

```js
import '@shipstatic/design/charlie.js';
```

The page tells Charlie what happened, and Charlie decides how to show it:

```js
document.dispatchEvent(new CustomEvent('charlie', { detail: 'start' }));
```

The moments are listed at the top of `charlie.js`. Charlie moves on a budget: 30 drawings a second, and none while it is
out of sight, in a hidden tab, or alone for 30 seconds.

## License

The stylesheet is MIT. Charlie, the logo and the icons are ShipStatic's own, all rights reserved; most of the icons are
changed from [Lucide](https://lucide.dev)'s, whose notice is kept. The fonts are under the SIL Open Font License.
`LICENSE` has the terms.
