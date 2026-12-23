// Draws public/, the files every site serves as they are, from Charlie and the logo: `pnpm draw`, after a change to
// either. Needs rsvg-convert and magick. The link preview, public/share.png, is a picture with words in it, made with
// the brand's other pictures: it is copied here, never drawn.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { appIcon, lockup, logoMark } from '../logo.js';
import { INK, W } from '../sheep.js';

const PUBLIC = join(import.meta.dirname, '../public');
const WOOL = '#FFF6ED';

/** Every SVG in public/, by its path there. A test holds the files to these. */
export const drawings = {
  'favicon.svg': logoMark('fav', 'xmlns="http://www.w3.org/2000/svg"'),
  'logo.svg': appIcon(1024, 'app'),
  'assets/img/shipstatic-small.svg': lockup(32, INK, 'logo'),
  'assets/img/shipstatic-small-white.svg': lockup(32, W, 'logo'),
  'assets/img/shipstatic-small-wool.svg': lockup(32, W, 'logo').replaceAll(W, WOOL),
};

if (process.argv[1] === import.meta.filename) {
  for (const [file, svg] of Object.entries(drawings)) writeFileSync(join(PUBLIC, file), `${svg}\n`);
  const png = (svg, px, to) =>
    execFileSync('rsvg-convert', ['-w', px, '-h', px, join(PUBLIC, svg), '-o', to]);
  png('logo.svg', 512, join(PUBLIC, 'logo.png'));
  png('logo.svg', 180, join(PUBLIC, 'apple-touch-icon.png'));
  const layers = mkdtempSync(join(tmpdir(), 'favicon-'));
  const sizes = [16, 32, 48].map((px) => [px, join(layers, `${px}.png`)]);
  for (const [px, to] of sizes) png('favicon.svg', px, to);
  execFileSync('magick', [...sizes.map(([, to]) => to), join(PUBLIC, 'favicon.ico')]);
  rmSync(layers, { recursive: true });
}
