# @shipstatic/tailwind

ShipStatic's look for Tailwind CSS v4: the brand's colors, roles, faces and corners, and the classes for its buttons,
labels, cards, panels, drop zone and fields.

```bash
pnpm add @shipstatic/tailwind
```

```css
@import "tailwindcss";
@import "@shipstatic/tailwind";
```

The roles use the names component kits read (`background`, `card`, `primary`, `secondary`, `muted`, `accent`,
`destructive`, `border`, `input`, `ring`), so a kit built on them takes the look from this import alone. Tailwind's own
colors and shadows are cleared: only the brand's draw.

| Class | What it is |
|---|---|
| `ground-wool`, `ground-coral`, `dark` | A band and the roles inside it: Wool, Coral, Ink |
| `btn` with `btn-primary` or `btn-secondary`, `btn-sm`, `btn-icon` | A pill button, 48 px or 36 px |
| `link`, `address`, `address-hero` | A link in a sentence, an address, the link as the hero |
| `status` with `status-live`, `status-pending`, `status-failed`, `status-offline` | A status label |
| `card`, `panel`, `drop` | A surface, one outlined by the pen, the drop zone |
| `field` | A text field, a pill; on a text area, a card's corners |
| `headline-hero`, `headline-page`, `headline-section` | A headline, by its slot |
| `charlie`, `charge` (`on` while charging) | A Charlie you can rub, and its charge gauge |

A site may read the roles and set `--pen-width` on its root (the outline, 2 px; 1.5 px in an app). The `--ship-*`
variables are the file's own: never set one. Write each class whole, in a script too: Tailwind finds a class only by its
complete name.

Fonts are not included: a site serves Fraunces and DM Mono itself and declares their faces; this file names the
families (`font-headline`, `font-sans`, `font-mono`).
