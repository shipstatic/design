// Draws public/, the files every site serves as they are, from Charlie and the logo: `pnpm draw`, after a change to
// either. Needs rsvg-convert. The link preview, public/share.png, is a picture with words in it, made with
// the brand's other pictures: it is copied here, never drawn.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { appIcon, favicon, lockup } from '../logo.js';
import { INK, W } from '../sheep.js';

const PUBLIC = join(import.meta.dirname, '../public');
const WOOL = '#FFF6ED';

/** Every SVG in public/, by its path there. A test holds the files to these. */
export const drawings = {
  'favicon.svg': favicon(),
  'logo.svg': appIcon(1024, 'app'),
  'assets/img/shipstatic-small.svg': lockup(32, INK, 'logo'),
  'assets/img/shipstatic-small-white.svg': lockup(32, W, 'logo'),
  'assets/img/shipstatic-small-wool.svg': lockup(32, W, 'logo').replaceAll(W, WOOL),
};

const png = (svg, px) => execFileSync('rsvg-convert', ['-w', px, '-h', px], { input: svg });

/** An ICO of one PNG a size: a 16-byte entry for each, then the pictures. */
function ico(sizes) {
  const pictures = sizes.map((px) => png(favicon(px), px));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  for (const [i, px] of sizes.entries()) {
    const entry = 6 + 16 * i;
    head.writeUInt8(px, entry);
    head.writeUInt8(px, entry + 1);
    head.writeUInt16LE(1, entry + 4);
    head.writeUInt16LE(32, entry + 6);
    head.writeUInt32LE(pictures[i].length, entry + 8);
    head.writeUInt32LE(offset, entry + 12);
    offset += pictures[i].length;
  }
  return Buffer.concat([head, ...pictures]);
}

if (process.argv[1] === import.meta.filename) {
  const write = (file, content) => writeFileSync(join(PUBLIC, file), content);
  for (const [file, svg] of Object.entries(drawings)) write(file, `${svg}\n`);
  write('logo.png', png(drawings['logo.svg'], 512));
  write('apple-touch-icon.png', png(drawings['logo.svg'], 180));
  write('favicon.ico', ico([16, 32, 48]));
}
