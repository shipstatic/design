// ============================================================
// logo.js • the ShipStatic logo: the sheep, the word, and the two together
// The word is drawn, not set: Fraunces (weight 500, SOFT 100, WONK 1) at one optical size, 48, at every size, as
// outlines, kerned pair by pair so the white between every two letters is the same. Sizes are the logo's height in px,
// which is the sheep's height: 2.25 cap heights. Each returns a whole <svg>.
//
//   import { lockup, logoMark } from '@shipstatic/design/logo.js';
//
//   lockup(px, ink, id)   the logo, px tall: the sheep, one word space, the word, centered optically. ink is the word's
//                         color: INK on Coral, Wool and White; W (white) on Ink. The sheep never changes. id keeps the
//                         sheep's ids unique on the page (one is made up if not given).
//   stacked(px, ink, id)  the stacked logo, for square spaces: the sheep px tall, centered above the word. The word's
//                         cap height is a third of the sheep (LOGO.stack), the gap between them 0.6 cap heights.
//   logoMark(id, attrs)   the sheep alone, in the tightest square around it: any place under 24 px
//   favicon(px, id)       the logo's sheep corrected for a browser tab: at 16 its face is placed pixel by pixel; at any
//                         other size, 32 when none is given, the vector. The reasons: FAVICON.md
//   appIcon(px, id)       the sheep alone on a full Coral square, which every platform rounds by itself
//   lockupGeometry(px)    where everything sits, in px, for construction drawings
// Below LOGO.small px tall the word takes its small spacing; below LOGO.minimum px, use logoMark() alone.
// ============================================================
import { CORAL, EYES, f2, head, HEAD_BASE, HS, INK, LINE, P, sheep, sized, TAU, W, woolPath, woolR } from './sheep.js';

// ============================================================
// THE LOGO MARK: the small sheep at rest, in the tightest square around its wool (the outline included), centered on
// the wool's real edges. The logo and every lockup use this one drawing at every size: it never takes a
// state and never gets pupils.
// ============================================================
const LOGO_BOX = (() => {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let k = 0; k < 3600; k++) {
    const th = (k / 3600) * TAU, [x, y] = P(woolR(th, 0), th);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const half = Math.max(x1 - x0, y1 - y0) / 2 + LINE / 2 + 0.1;
  return { x: (x0 + x1) / 2 - half, y: (y0 + y1) / 2 - half, size: 2 * half };
})();
const logoMark = (id, attrs = '') =>
  `<svg viewBox="${f2(LOGO_BOX.x)} ${f2(LOGO_BOX.y)} ${f2(LOGO_BOX.size)} ${f2(LOGO_BOX.size)}" ${attrs}>${sheep(id, {}, 'small')}</svg>`;

// ============================================================
// THE FAVICON: the same sheep, corrected for its size (FAVICON.md). Drawn on a square of 16 units, one a pixel in a tab:
// the wool fills the square, each eye is centered on a pixel, and the head, the eyes and the outline are a little bigger.
// ============================================================
const FAVICON = { head: 1.12, line: 3.8, line16: 4.2, eye: { x: 1.5, y: 8.5, r: 0.8 } };   // the head against the logo's, lines in sheep units (the logo's is LINE), the eye in pixels
// The face at 16 px, from row 5: the left half, mirrored. # is Ink, 1 to 9 Ink in tenths over the wool, o an eye.
const FACE16 = [
  '     321',   // the forehead wool
  '   3###8',   // the brow, dipping in the middle
  '   #6###',   // the ears' tips, a row lower: the droop
  '     #o#',
  '     ###',
  '     ###',
  '     6##',
  '      58',   // the chin
];
function favicon(px = 32, id = 'fav') {
  const small = px === 16, line = small ? FAVICON.line16 : FAVICON.line, { x, y, r } = FAVICON.eye;
  const mid = LOGO_BOX.size / 2, k = 8 / (mid - LINE / 2 + line / 2);   // sheep units to pixels
  const wool = `<g transform="translate(8 8) scale(${k.toFixed(5)}) translate(${f2(-LOGO_BOX.x - mid)} ${f2(-LOGO_BOX.y - mid)})">${woolPath().replace(`stroke-width="${LINE}"`, `stroke-width="${line}"`)}</g>`;
  const pixel = (c, col, row) => (c === ' ' ? '' : `<rect x="${col}" y="${row + 5}" width="1" height="1" fill="${c === 'o' ? W : INK}"${c > '0' && c <= '9' ? ` fill-opacity="0.${c}"` : ''}/>`);
  const face = () => `<g shape-rendering="crispEdges">${FACE16.map((half, row) => [...half, ...[...half].reverse()].map((c, col) => pixel(c, col, row)).join('')).join('')}</g>`;
  const drawn = () => {
    const grown = k * FAVICON.head, at = f2(x / grown / HS), wide = f2(r / grown / HS), was = f2(EYES.r);
    const eyes = sized('small', () => head(id)).replaceAll(`cx="-${f2(EYES.x)}"`, `cx="-${at}"`).replaceAll(`cx="${f2(EYES.x)}"`, `cx="${at}"`).replaceAll(`rx="${was}" ry="${was}"`, `rx="${wide}" ry="${wide}"`);
    return `<g transform="translate(8 ${y}) scale(${grown.toFixed(5)}) translate(0 ${f2(-HEAD_BASE - HS * EYES.y)})">${eyes}</g>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">${wool}${small ? face() : drawn()}</svg>`;
}

// The mark takes 0.68 of the square, so its wool stays clear of the roundest corner a platform cuts.
const appIcon = (px, id) => {
  const mark = px * 0.68, at = (px - mark) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${px} ${px}" width="${px}" height="${px}"><rect width="${px}" height="${px}" fill="${CORAL}"/>${logoMark(id, `x="${at}" y="${at}" width="${mark}" height="${mark}"`)}</svg>`;
};

// ============================================================
// THE WORD, AND THE LOGO
// ============================================================
// The word's outlines, written by the brand's own tool from the font: never edit this line by hand.
const WORDMARK = {"font":"Fraunces","axes":{"wght":500,"SOFT":100,"WONK":1,"opsz":48},"upem":2000,"cap":1400,"xh":930,"space":424,"white":{"large":0.113,"small":0.14},"glyphs":[{"char":"S","adv":1178,"ink":[93,-31,1101,1427],"d":"M632 -30Q551 -30 493 -14Q435 2 398 18Q361 34 343 34Q325 34 314 25Q303 15 294 2Q285 -11 274 -21Q264 -31 247 -31Q218 -31 203 -14Q187 2 179 38L113 309Q107 337 118 357Q129 377 155 384Q182 391 203 381Q225 370 244 337Q288 257 345 205Q403 153 472 127Q541 102 617 102Q722 102 782 156Q842 210 843 291Q843 345 820 390Q796 434 732 475Q668 516 547 558Q377 612 278 682Q179 752 136 839Q93 925 93 1028Q93 1144 148 1234Q203 1324 302 1375Q401 1426 532 1426Q617 1426 676 1409Q735 1391 773 1373Q812 1356 836 1356Q857 1356 868 1373Q878 1391 890 1409Q902 1427 927 1427Q955 1427 972 1408Q989 1390 1004 1341L1090 1061Q1101 1027 1089 1004Q1077 980 1047 972Q1021 965 1000 976Q978 987 963 1016Q914 1111 849 1172Q784 1233 710 1262Q636 1291 558 1291Q458 1291 397 1234Q337 1176 337 1091Q337 1032 365 983Q392 934 456 892Q520 850 630 810Q803 751 901 683Q999 614 1040 532Q1080 450 1080 350Q1079 245 1026 158Q973 72 874 21Q774 -30 632 -30Z"},{"char":"h","adv":1218,"ink":[58,0,1201,1480],"d":"M431 1417V199Q431 159 441 141Q451 124 472 116L505 105Q541 87 541 54Q541 0 484 0H136Q107 0 91 14Q74 28 74 54Q74 74 85 88Q96 101 116 111L149 121Q169 128 180 145Q191 162 191 199V1218Q191 1252 181 1266Q170 1280 151 1285L98 1288Q80 1295 69 1307Q58 1319 58 1338Q58 1358 72 1373Q85 1388 114 1398L270 1453Q303 1466 327 1473Q351 1480 373 1480Q400 1480 416 1463Q431 1446 431 1417ZM402 647 349 708 396 752Q504 855 594 903Q684 951 766 951Q883 951 949 877Q1014 803 1029 673L1085 199Q1089 162 1098 145Q1107 128 1127 121L1159 111Q1179 100 1190 87Q1201 74 1201 54Q1201 28 1185 14Q1168 0 1139 0H789Q732 0 732 54Q732 87 768 105L801 116Q822 124 834 141Q846 159 842 198L792 608Q781 695 747 737Q712 779 645 779Q601 779 551 757Q500 735 441 682L402 647Z"},{"char":"i","adv":598,"ink":[59,0,548,1389],"d":"M432 881V199Q432 162 443 145Q454 128 474 121L506 111Q526 101 537 88Q548 74 548 54Q548 28 532 14Q516 0 486 0H137Q108 0 92 14Q75 28 75 54Q75 74 86 88Q97 101 117 111L150 121Q170 128 181 145Q192 162 192 199V682Q192 716 181 730Q171 744 152 749L99 753Q81 760 70 772Q59 783 59 802Q59 822 73 837Q86 852 115 862L271 918Q304 930 328 937Q352 945 374 945Q401 945 417 927Q432 910 432 881ZM288 1109Q216 1109 172 1148Q128 1187 128 1250Q128 1312 172 1351Q216 1389 288 1389Q362 1389 406 1351Q451 1312 451 1250Q451 1187 406 1148Q362 1109 288 1109Z"},{"char":"p","adv":1193,"ink":[42,-467,1122,951],"d":"M405 881V769L415 743V-267Q415 -305 426 -322Q437 -339 457 -346L508 -356Q528 -365 539 -378Q550 -392 550 -413Q550 -438 534 -452Q518 -467 488 -467H120Q91 -467 74 -452Q58 -438 58 -413Q58 -392 69 -379Q80 -366 100 -356L133 -346Q153 -338 164 -322Q174 -305 174 -267V682Q174 716 164 730Q154 744 135 749L82 753Q63 760 53 772Q42 783 42 802Q42 822 55 837Q69 851 97 862L243 917Q276 930 301 937Q325 945 346 945Q374 945 390 927Q405 910 405 881ZM359 623 319 692Q393 813 496 882Q598 951 720 951Q837 951 928 891Q1019 832 1071 727Q1122 622 1122 485Q1122 328 1061 214Q999 100 895 38Q790 -24 660 -24Q543 -24 450 35Q356 94 301 199L363 293Q411 200 478 155Q545 110 620 110Q691 110 748 151Q805 192 838 270Q871 348 871 459Q871 570 838 646Q805 722 748 762Q691 801 618 801Q538 801 472 755Q407 709 359 623Z"},{"char":"S","adv":1178,"ink":[93,-31,1101,1427],"d":"M632 -30Q551 -30 493 -14Q435 2 398 18Q361 34 343 34Q325 34 314 25Q303 15 294 2Q285 -11 274 -21Q264 -31 247 -31Q218 -31 203 -14Q187 2 179 38L113 309Q107 337 118 357Q129 377 155 384Q182 391 203 381Q225 370 244 337Q288 257 345 205Q403 153 472 127Q541 102 617 102Q722 102 782 156Q842 210 843 291Q843 345 820 390Q796 434 732 475Q668 516 547 558Q377 612 278 682Q179 752 136 839Q93 925 93 1028Q93 1144 148 1234Q203 1324 302 1375Q401 1426 532 1426Q617 1426 676 1409Q735 1391 773 1373Q812 1356 836 1356Q857 1356 868 1373Q878 1391 890 1409Q902 1427 927 1427Q955 1427 972 1408Q989 1390 1004 1341L1090 1061Q1101 1027 1089 1004Q1077 980 1047 972Q1021 965 1000 976Q978 987 963 1016Q914 1111 849 1172Q784 1233 710 1262Q636 1291 558 1291Q458 1291 397 1234Q337 1176 337 1091Q337 1032 365 983Q392 934 456 892Q520 850 630 810Q803 751 901 683Q999 614 1040 532Q1080 450 1080 350Q1079 245 1026 158Q973 72 874 21Q774 -30 632 -30Z"},{"char":"t","adv":732,"ink":[31,-19,684,1165],"d":"M115 812 72 820Q52 828 42 842Q31 856 31 876Q31 899 48 915Q65 930 91 930H138Q161 930 179 942Q196 955 212 987L265 1105Q281 1132 304 1148Q327 1165 348 1165Q375 1165 392 1148Q408 1131 408 1100V281Q408 220 436 188Q463 155 512 155Q540 155 560 164Q581 174 596 186Q612 199 624 208Q637 217 650 216Q665 216 674 203Q684 190 682 167Q680 119 645 76Q610 34 553 7Q495 -19 426 -19Q305 -19 236 43Q168 106 168 233V734Q168 770 155 787Q142 804 115 812ZM304 804V930H624Q653 930 669 918Q684 906 684 881Q684 848 655 826Q626 804 559 804H304Z"},{"char":"a","adv":1067,"ink":[83,-24,1037,949],"d":"M674 125V158L654 176V700Q654 772 614 810Q574 849 504 849Q441 849 407 823Q372 798 372 760V699Q372 644 338 615Q303 586 239 586Q183 586 155 614Q126 641 126 688Q126 753 177 813Q228 873 326 911Q425 949 568 949Q731 949 812 876Q893 802 893 678V180Q893 159 903 146Q914 132 935 132Q949 132 958 137Q967 141 973 147Q979 153 985 157Q991 161 1000 161Q1017 161 1027 149Q1037 137 1037 117Q1037 83 1015 51Q992 18 952 -3Q912 -24 857 -24Q778 -24 726 16Q674 56 674 125ZM83 209Q83 333 194 410Q305 487 493 487Q551 487 605 478Q659 469 698 454L676 369Q639 383 600 391Q561 400 516 400Q430 400 380 360Q329 321 329 253Q329 186 371 151Q412 116 475 116Q539 116 595 146Q652 175 691 227L715 149Q658 67 565 21Q471 -24 365 -24Q239 -24 161 39Q83 102 83 209Z"},{"char":"t","adv":732,"ink":[31,-19,684,1165],"d":"M115 812 72 820Q52 828 42 842Q31 856 31 876Q31 899 48 915Q65 930 91 930H138Q161 930 179 942Q196 955 212 987L265 1105Q281 1132 304 1148Q327 1165 348 1165Q375 1165 392 1148Q408 1131 408 1100V281Q408 220 436 188Q463 155 512 155Q540 155 560 164Q581 174 596 186Q612 199 624 208Q637 217 650 216Q665 216 674 203Q684 190 682 167Q680 119 645 76Q610 34 553 7Q495 -19 426 -19Q305 -19 236 43Q168 106 168 233V734Q168 770 155 787Q142 804 115 812ZM304 804V930H624Q653 930 669 918Q684 906 684 881Q684 848 655 826Q626 804 559 804H304Z"},{"char":"i","adv":598,"ink":[59,0,548,1389],"d":"M432 881V199Q432 162 443 145Q454 128 474 121L506 111Q526 101 537 88Q548 74 548 54Q548 28 532 14Q516 0 486 0H137Q108 0 92 14Q75 28 75 54Q75 74 86 88Q97 101 117 111L150 121Q170 128 181 145Q192 162 192 199V682Q192 716 181 730Q171 744 152 749L99 753Q81 760 70 772Q59 783 59 802Q59 822 73 837Q86 852 115 862L271 918Q304 930 328 937Q352 945 374 945Q401 945 417 927Q432 910 432 881ZM288 1109Q216 1109 172 1148Q128 1187 128 1250Q128 1312 172 1351Q216 1389 288 1389Q362 1389 406 1351Q451 1312 451 1250Q451 1187 406 1148Q362 1109 288 1109Z"},{"char":"c","adv":999,"ink":[71,-24,945,951],"d":"M935 682Q935 627 900 591Q865 555 807 555Q750 555 720 588Q691 620 691 672V700Q691 756 647 791Q604 826 528 826Q460 826 406 789Q352 752 321 684Q290 617 290 524Q290 407 332 325Q374 244 446 202Q518 161 610 161Q706 161 767 200Q828 238 862 293Q878 311 889 318Q899 325 911 325Q928 325 936 313Q945 300 944 277Q941 199 890 130Q838 61 749 19Q659 -24 541 -24Q402 -24 296 36Q190 96 130 202Q71 308 71 448Q71 591 131 705Q192 819 302 885Q412 951 560 951Q676 951 760 913Q844 876 889 815Q935 754 935 682Z"}],"kern":{"large":[-126,-71,-85,-88,-102,-79,-76,-84,-61],"small":[-72,-17,-31,-34,-48,-25,-22,-30,-7]}};

const LOGO = {
  mark: 2.25,     // the sheep's height, in cap heights: as big to the eye as a square twice the capitals
  center: 0.44,   // the sheep's center, in cap heights above the baseline: between the word's ink (0.40) and its capitals (0.50)
  small: 48,      // px tall: below this, the word's small spacing (small type needs more air)
  minimum: 24,    // px tall: below this, the sheep alone
  stack: { mark: 3, gap: 0.6 },   // the stacked logo: the sheep 3 cap heights tall, 0.6 cap heights above the capitals
};

function lockupGeometry(px) {
  const k = px / (LOGO.mark * WORDMARK.cap);   // font units to px
  const kern = px < LOGO.small ? WORDMARK.kern.small : WORDMARK.kern.large;
  const G = WORDMARK.glyphs, cap = WORDMARK.cap * k, base = px / 2 + LOGO.center * cap, wordX = px + WORDMARK.space * k;
  let x = 0;
  const at = G.map((g, i) => { const o = x; x += g.adv + (kern[i] || 0); return o; });
  const top = Math.min(0, base - Math.max(...G.map((g) => g.ink[3])) * k), bottom = Math.max(px, base - Math.min(...G.map((g) => g.ink[1])) * k);
  return {
    k, fs: WORDMARK.upem * k, cap, xh: WORDMARK.xh * k, gap: WORDMARK.space * k, center: px / 2, base, wordX, at,
    width: wordX + (at[G.length - 1] + G[G.length - 1].ink[2]) * k, top, height: bottom - top,
  };
}

let LOCKUP_N = 0;
function lockup(px, ink = INK, id = 'lockup' + ++LOCKUP_N) {
  const g = lockupGeometry(px);
  const word = WORDMARK.glyphs.map((gl, i) => `<path transform="translate(${g.at[i]} 0)" d="${gl.d}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${f2(g.top)} ${f2(g.width)} ${f2(g.height)}" width="${f2(g.width)}" height="${f2(g.height)}">`
    + logoMark(id, `x="0" y="0" width="${f2(px)}" height="${f2(px)}"`)
    + `<g transform="translate(${f2(g.wordX)} ${f2(g.base)}) scale(${g.k.toFixed(6)} ${(-g.k).toFixed(6)})" fill="${ink}">${word}</g></svg>`;
}

// The stacked logo: the same sheep and word, the sheep centered over the word's ink, the large spacing always.
let STACK_N = 0;
function stacked(px, ink = INK, id = 'stacked' + ++STACK_N) {
  const cap = px / LOGO.stack.mark, k = cap / WORDMARK.cap, G = WORDMARK.glyphs, kern = WORDMARK.kern.large;
  let x = 0;
  const at = G.map((g, i) => { const o = x; x += g.adv + (kern[i] || 0); return o; });
  const x0 = G[0].ink[0] * k, x1 = (at[G.length - 1] + G[G.length - 1].ink[2]) * k;            // the word's ink, left to right
  const top = Math.max(...G.map((g) => g.ink[3])) * k, bottom = -Math.min(...G.map((g) => g.ink[1])) * k;
  const width = Math.max(x1 - x0, px), wordX = (width - (x1 - x0)) / 2 - x0, base = px + LOGO.stack.gap * cap + cap;
  const height = base + bottom, word = G.map((gl, i) => `<path transform="translate(${at[i]} 0)" d="${gl.d}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${f2(Math.min(0, base - top))} ${f2(width)} ${f2(height - Math.min(0, base - top))}" width="${f2(width)}" height="${f2(height - Math.min(0, base - top))}">`
    + logoMark(id, `x="${f2((width - px) / 2)}" y="0" width="${f2(px)}" height="${f2(px)}"`)
    + `<g transform="translate(${f2(wordX)} ${f2(base)}) scale(${k.toFixed(6)} ${(-k).toFixed(6)})" fill="${ink}">${word}</g></svg>`;
}

export { appIcon, favicon, LOGO, LOGO_BOX, lockup, lockupGeometry, logoMark, stacked, WORDMARK };
