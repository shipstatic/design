# The favicon

The favicon is the logo's sheep, corrected for its size: the same Charlie, never a second character. It exists because
the logo can't be shrunk to a browser tab. This file holds its full design. The drawing is `favicon()` in `logo.js`,
and `pnpm draw` makes the files.

## What goes wrong when the logo shrinks

A tab gives an icon 16 × 16 pixels, or 32 × 32 on a retina screen. The logo's sheep, scaled to 16:

| Part | At 16 px | What a person sees |
|---|---|---|
| The outline | 0.6 px wide | Never Ink: a gray ring that fades on a light tab |
| The eyes | 1.25 px wide, off the pixel grid | One clear and one smeared, so Charlie winks |
| The ears and the forehead | About 1 px high | One flat bar, with no droop |

## The drawing for each size

| Size | Where it shows | The drawing |
|---|---|---|
| **16** | A tab on a normal screen | Charlie's own wool, with the face placed pixel by pixel (`FACE16`) |
| **32** | A tab on a retina screen | The vector |
| **48** | Larger places, such as a shortcut | The vector |

**The vector** is the logo's sheep with five corrections and nothing else:

- The wool fills the square and is centered in it.
- The face sits on the pixel grid: each eye is centered on one pixel of 16, 1.5 px either side of the middle.
- The head is bigger: 1.12 times the logo's, in the same wool. The face is what a person recognizes.
- The eyes are bigger: 0.8 px in radius at 16, where the logo's would be 0.6.
- The outline is firmer: 3.8 sheep units, where the logo's is 3.

**At 16** the wool is the same, with an outline of 4.2, and the face is `FACE16`: each eye is one white pixel, and the
ears' tips sit one row below the brow, which is the droop. The jaw is long, with crisp sides: gray pixels down the
cheeks look like a smear.

**Soft wool, sharp face.** The wool is left to the renderer, because its soft edge is what makes it read as wool. The
face is placed by hand, because its eyes have to match exactly.

## What must hold

1. **It is the same Charlie,** corrected for size: the 12 uneven humps, the calm, the mood.
2. **The eyes come first:** two, matching, clear at 16.
3. **An unbroken ring of white wool around the face.** A small face in a lot of wool is the likeness, so neither the
   head nor the outline grows into it. On a dark tab the white is all there is to see: the outline disappears.
4. **It stands on nothing:** no square or circle behind it, so it works on light and dark tabs alike.
5. **It is judged at its real size,** on a light and a dark tab, at 1x and at 2x. Zoomed in, a sharper drawing always
   looks better, and is often less like Charlie.

The logo, the app icon and the avatars keep the logo's own drawing. Under 24 px in a page, use `logoMark`.

## The files

- **`public/favicon.ico`** holds the three sizes, each as a PNG. It is the favicon.
- **`public/favicon.svg`** is the vector, for a place that asks for an SVG. No page links it as its icon.

## How a page links it

```html
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
```

**The ICO alone, never the SVG beside it.** What browsers do, measured in Chrome 159 and Firefox 161 on macOS:

| The page links | Chrome | Firefox |
|---|---|---|
| The ICO alone | Keeps our 16 and our 32 as they are | Loads the ICO |
| The ICO with `sizes="32x32"`, and the SVG | Draws both sizes from the SVG | Loads the SVG |
| The ICO with its three sizes, and the SVG | Keeps our 16 and our 32 | Loads the SVG |

Safari 26.2, with the ICO alone, was checked by eye in a real tab, and looks right; which size it picks was not
measured. Not checked: Windows at 125% or 150%, where a tab's icon is 20 or 24 px.

## Refused

- **The logo scaled down:** the first table.
- **A second drawing of the sheep,** with 10 even humps, a heavier outline and longer ears: sharper, and no longer
  Charlie. Even humps look like a cookie cutter, and long ears look tired.
- **A head of 1.25 times or more:** the ears reach the outline and split the wool into a cap and a beard. At 1.4 the
  face is a dark mask, and on a dark tab the sheep starts to disappear.
- **Much bigger eyes** (a masked robber), **deep humps** (a daisy), **a deeper forehead** (angry eyebrows), **ears that hang
  down** (a dog).
- **The wool placed by hand at 16:** a blocky clover.
- **One SVG that changes its drawing with a media query:** Chrome doesn't apply it to a tab's icon, and inside an image
  no browser tells a retina screen from a normal one.

## Changing it

Change the numbers or `FACE16` in `logo.js`, run `pnpm draw`, and look at it at its real size, as above. The tests hold
the SVG to the code, and the ICO to its three sizes and to the pixels of the face. A change to Charlie's wool or face in
`sheep.js` reaches the vector by itself; `FACE16` has to be looked at again by hand.
