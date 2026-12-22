// ============================================================
// sheep.js • the ShipStatic sheep
// The one definition of the character: its construction (wool, body, head, eyes), how it moves, its expressions, its
// states and the way it notices you. Everything here draws; nothing here writes words or touches the page, so the
// character sheets, the brand pages, the logo and the favicon all draw the same sheep.
//
// Two sizes, one sheep. The large sheep has pupils; the small sheep has solid eyes, because under 160 px a pupil is
// a speck. Everything else is identical, so the two can swap at any moment. Every drawing takes the size it is drawn
// at: sizeFor(px) applies the 160 px line. A page sets the size it uses when none is given (large if it says nothing):
//   <script>var SHEEP_SIZE = 'small';</script><script src="sheep.js"></script>
//
// What a page uses, each returning SVG contents for the frame: viewBox -FRAME -FRAME 2×FRAME 2×FRAME (-65 -65 130 130):
//   sheep(id, o, size)          one frame, from a description of the body, wool and head (rest if o is empty)
//   perform(id, t, act, size)   an act at time t: the rig adds the overlap, the weight and the springs
//   STATES[i].draw(t, id, size), publish(t, id, size), and with demoSource or pointerSource(): noticeAct(source) (it
//   notices you), chargeAct(source) (you can rub it), rubAct(source) (both); chargeOf(source, t) for a charge gauge
//   X (the expressions), and the construction constants for diagrams
//   logoMark(id, attrs)         the logo's sheep: the small sheep at rest, as an <svg> in the tightest square around it
// id keeps the mask and clip ids unique on the page.
// ============================================================
const SIZE_LINE = 160;
const sizeFor = (px) => (px >= SIZE_LINE ? 'large' : 'small');
const PAGE_SIZE = globalThis.SHEEP_SIZE === 'small' ? 'small' : 'large';
let PUPILS = PAGE_SIZE === 'large';   // the size being drawn right now
function sized(size, draw) {
  if (!size) return draw();
  const was = PUPILS; PUPILS = size !== 'small';
  try { return draw(); } finally { PUPILS = was; }
}

// ============================================================
// BASICS
// ============================================================
const INK = '#211E1C', W = '#FFFFFF', CORAL = '#FF7F6B';   // the color system: Ink line, face and pupils; White fleece, eyes and catchlight
const TAU = Math.PI * 2, PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const frac = (x) => x - Math.floor(x);
const f2 = (v) => v.toFixed(2);
const P = (r, th) => [r * Math.cos(th), r * Math.sin(th)];
const hash = (i) => frac(Math.sin(i * 12.9898 + 4.1) * 43758.5453);
function rng(seed) { let s = (Math.imul(seed | 0, 2654435761) >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const pathOf = (pts) => pts.map(([x, y], i) => (i ? 'L' : 'M') + f2(x) + ' ' + f2(y)).join('') + 'Z';

const LINE = 3.0;                 // the one line weight: the wool's outline
const MARK_W = 0.85 * LINE / 1.8; // the zigzags, drawn a little finer than the line
const FRAME = 65;                 // every drawing fits within ±FRAME, the zap's spark included, at any angle

// ============================================================
// THE WOOL: rounded humps at rest; when charged it swells a little and splits into pointed fibers
// ============================================================
const HARM = (() => { const r = rng(14); return [3, 5, 8, 11, 17].map((k) => ({ k, ph: r() * TAU, w: (r() - 0.5) * 4 })); })();
const noise = (th, t) => (HARM.reduce((v, { k, ph, w }) => v + Math.sin(k * th + ph + w * t), 0) / HARM.length) * 1.6;
function hump(u, p = 0) { const c = 2 * u - 1, round = Math.sqrt(Math.max(0, 1 - c * c)), tri = 1 - Math.abs(c); return p <= 1 ? lerp(round, tri, p) : lerp(tri, tri * tri * tri, Math.min(1, p - 1)); }
const SEED = 3, JW = 0.14, JH = 0.16, JR = 0.6;
const WS = Array.from({ length: 12 }, (_, i) => 1 + JW * (hash(SEED * 13.1 + i) * 2 - 1)), WSUM = WS.reduce((a, b) => a + b, 0);
const BOUNDS = [0]; WS.forEach((w) => BOUNDS.push(BOUNDS[BOUNDS.length - 1] + w / WSUM));
const HA = Array.from({ length: 12 }, (_, i) => 1 + JH * (hash(SEED * 7.7 + i + 40) * 2 - 1));
const PH = [hash(SEED * 3.3) * TAU, hash(SEED * 5.9) * TAU];
// The sheep sits on two humps: one dip is at the bottom, between them, and the opposite dip is at the top, above the head.
// They are six humps apart, half the wool, each set as close to the vertical as the hand-drawn widths allow.
const ORIENT = (BOUNDS[1] + BOUNDS[7] - 0.5) / 2;
function humpAt(a) { const x = frac(a + ORIENT); let i = 0; while (i < 11 && x >= BOUNDS[i + 1]) i++; return { i, u: (x - BOUNDS[i]) / (BOUNDS[i + 1] - BOUNDS[i]) }; }
const SWELL = 1.5;   // how much the body itself grows when charged; the fibers do the rest
function woolR(th, sL) {
  const { i, u } = humpAt((th + PI / 2) / TAU);
  const wob = JR * (0.6 * Math.sin(2 * th + PH[0]) + 0.4 * Math.sin(3 * th + PH[1]));
  const r = 32 + wob + SWELL * sL + 6 * HA[i] * (1 - 0.55 * sL) * hump(u, 0.4 * sL);
  const x = u * 3, idx = i * 3 + Math.min(2, Math.floor(x));
  return r + 9 * sL * (0.45 + 0.9 * hash(idx)) * hump(frac(x), 1 + 0.9 * sL);
}
// The hem. The legs are there, short ones, but the wool is so long that it hides them. When the sheep walks, the
// bottom of the wool moves with them: the left and right halves of the hem take turns, one lifting and swinging
// forward (a foot stepping), the other planted and sliding back (the foot on the ground as the body passes over it).
const HEM = { x: 2.3, y: 2.5, press: 0.8, side: 0.5, spread: 0.42 };
function foot(ph) {   // one hidden foot through its cycle: planted and sliding back, then lifted and swinging forward
  if (ph < 0.5) { const u = ph / 0.5; return { x: 1 - 2 * u, lift: 0, press: (1 - u) ** 3 }; }
  const u = (ph - 0.5) / 0.5; return { x: -1 + 2 * smooth(u), lift: Math.sin(PI * u), press: 0 };
}
function hemShift(th, [l, r], dir) {
  const wl = Math.exp(-(((th - PI / 2 - HEM.side) / HEM.spread) ** 2)), wr = Math.exp(-(((th - PI / 2 + HEM.side) / HEM.spread) ** 2));
  return [dir * HEM.x * (wl * l.x + wr * r.x), wl * (HEM.press * l.press - HEM.y * l.lift) + wr * (HEM.press * r.press - HEM.y * r.lift)];
}
// The outline for any moment. sL: the charge (0 rounded humps → 1 swollen fibers); frizz: the crackle while it charges;
// tremble: the shiver while it holds the charge; feet: the two hidden feet while it walks, which move the hem.
function woolPath({ sL = 0, frizz = 0, tremble = 0, t = 0, feet = null, dir = 1 } = {}) {
  const fr = Math.floor(t * 12), N = frizz > 0.001 ? 144 : 288, pts = [];
  for (let i = 0; i < N; i++) {
    const th = -PI / 2 + (TAU * i) / N;
    let r = woolR(th, sL);
    if (tremble) r += tremble * noise(th, t * 0.8);
    if (frizz > 0.001) { const h = hash(i * 3.1 + fr * 17.7); r += i % 4 === 0 ? frizz * (2.5 + h * 4.5) : frizz * h * 1.2; }
    const [x, y] = P(r, th), [dx, dy] = feet ? hemShift(th, feet, dir) : [0, 0];
    pts.push([x + dx, y + dy]);
  }
  // Safari strokes a path this long in pieces: round ends close the seams between them, and change nothing elsewhere.
  return `<path d="${pathOf(pts)}" fill="${W}" stroke="${INK}" stroke-width="${LINE}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const REST_WOOL = woolPath();
function zig(th, r0, flip, sc = 0.8) {
  const dx = Math.cos(th), dy = Math.sin(th), hx = -dy, hy = dx;
  let z = ''; for (let k = 0; k <= 3; k++) { const rr = r0 + k * 2.7 * sc, l = (k % 2 ? 2.3 : -2.3) * sc * (flip ? -1 : 1); z += (k ? 'L' : 'M') + f2(dx * rr + hx * l) + ' ' + f2(dy * rr + hy * l); }
  return `<path d="${z}" stroke="${INK}" stroke-width="${f2(MARK_W)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const MARK_ANG = [30, 90, 150, 210, 270, 330].map((d) => (d * PI) / 180);
function spark(ang, sc, swell = 1) { let m = 0; for (let k = -12; k <= 12; k++) m = Math.max(m, woolR(ang + k * 0.0125, swell)); return zig(ang, m + 1.6 + 3, false, sc); }

// The publish timeline (9.1 s): rest • electrify • swell • charged (4.5 s; sparks leak out, usually two) • zap • after.
const PERIOD = 9.1, CH_START = 2.9, CH_END = 7.4, CRACK = 0.18;
const SCHED = {};
function crackles(cycle) {
  if (SCHED[cycle]) return SCHED[cycle];
  const out = []; let at = CH_START + 0.3, prev = -9;
  for (let k = 0; ; k++) {
    at += (k ? CRACK : 0) + 1.0 + 0.5 * hash(cycle * 11.3 + k);
    if (at > CH_END - 0.45) break;
    let ang = hash(cycle * 5.7 + k * 3.1) * TAU;
    if (Math.abs(Math.atan2(Math.sin(ang - prev), Math.cos(ang - prev))) < 0.9) ang += PI * 0.8;
    out.push({ at, ang }); prev = ang;
  }
  return (SCHED[cycle] = out);
}
// The build, by how charged Charlie is (level, 0 to 1): the fibers rise, a beat, then the wool swells. The publish
// animation takes 2.1 s over it (the fibers over the first 1.0 s, the swell over the last 0.9 s) and fills it with time;
// Rub Charlie fills it with your hand, and a publish screen can fill it with the upload's real progress. One look,
// whatever fills it.
const BUILD = { rise: 1.0, swell: 1.2, len: 2.1 };   // in the publish animation's seconds: the fibers' rise, the swell's start, the whole build
function built(level) {
  const u = clamp(level) * BUILD.len, e1 = smooth(u / BUILD.rise);
  if (u < BUILD.swell) return { phase: 'electrify', e1, e2: 0, sL: 0, charge: 1 };
  const e2 = Math.pow(clamp((u - BUILD.swell) / (BUILD.len - BUILD.swell)), 1.5);
  return { phase: 'swell', e1: 1, e2, sL: smooth(e2), charge: 1 };
}
// The release, by the time since the zap: the spark flies (toward ang) as the wool lets go, a bounce, then after.
function released(since, ang) {
  const big = since < 0.18 ? ang : null, jolt = since < 0.07;
  if (since < 0.03) return { phase: 'zap', since, sL: 1, big, jolt };
  if (since < 0.31) { const k = (since - 0.03) / 0.28; return { phase: 'zap', since, sL: 1 - k * k, big, jolt }; }
  if (since < 0.56) return { phase: 'zap', since, bounce: 0.035 * Math.sin(((since - 0.31) / 0.25) * PI) };
  return { phase: since < 1.5 ? 'after' : 'rest', since };
}
function timeline(T, t, cycle = 0) {
  const S = { e1: 0, e2: 0, sL: 0, charge: 0, phase: 'rest', t, T };
  if (T < 0.8) return S;
  if (T < CH_START) return { ...S, ...built((T - 0.8) / BUILD.len) };
  if (T < CH_END) {
    const c = crackles(cycle).find((c) => T >= c.at && T < c.at + CRACK);
    return { ...S, phase: 'charged', e1: 1, e2: 1, sL: 1, charge: 1, crack: c ? c.ang : null, flinch: c && T < c.at + 0.05 };
  }
  return { ...S, ...released(T - CH_END, hash(cycle * 4.1 + 2) * TAU) };
}
// The wool for any timeline state: { back: zigzags behind, body: the wool path, front: sparks }
function chargedWool(S) {
  const fr = Math.floor(S.t * 12);
  const frizz = S.e1 * (1 - smooth(S.e2 * 1.4)) * (S.phase === 'zap' ? 0 : 1);
  const body = woolPath({ sL: S.sL, frizz, tremble: S.charge ? 1.6 * S.sL : 0, t: S.t });
  let back = '';
  if (S.e1 > 0 && S.phase !== 'zap') {
    const op = smooth(S.e1 * 2.5) * (1 - smooth((S.e2 - 0.25) / 0.6));
    if (op > 0.01) back = `<g opacity="${op.toFixed(2)}">${MARK_ANG.map((a, k) => zig(a + (hash(k + fr * 3) - 0.5) * 0.08, 42, (fr + k) % 2 === 0)).join('')}</g>`;
  }
  let front = '';
  if (S.crack != null) front = spark(S.crack, 0.8);
  if (S.big != null) front = spark(S.big, 1.6);                     // the zap: twice a leak crackle, small, small, big
  return { back, body, front };
}

// ============================================================
// THE BODY: how the sheep sits on the ground. It never rotates as a whole (the wool is a circle, so turning it would
// show nothing): it breathes, lifts off the ground and lands back on it, and squashes onto it keeping its volume. Breath
// and squash are anchored at the ground, so the sheep never floats. Only the wool squashes: it is soft and the head is
// not, so the head rides on the body, going where the middle of the body goes, and never changes shape.
// ============================================================
const GROUND = Math.max(...Array.from({ length: 720 }, (_, i) => { const th = (i / 720) * TAU; return P(woolR(th, 0), th)[1]; }));
function bodyTf({ lift = 0, squash = 0, breathe = 0, shake = [0, 0] } = {}) {
  const sy = (1 + breathe) * (1 - squash), sx = (1 + breathe) / (1 - squash);
  return `translate(${f2(shake[0])} ${f2(GROUND - lift + shake[1])}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 ${f2(-GROUND)})`;
}
// Where the body puts the middle of the sheep, after its lift, squash, breath and shake: where the head rides.
const bodyAt = (b = {}, br = b.breathe || 0) => { const sy = (1 + br) * (1 - (b.squash || 0)), s = b.shake || [0, 0]; return [s[0], GROUND * (1 - sy) - (b.lift || 0) + s[1]]; };
// Working: the wool rolls 36° a second, and the eyes follow one hump across 80° of it.
const ROLL = { speed: 36, track: 80 };
// The whole sheep. o: { body, wool (an outline from woolPath), turn (degrees the wool rolls; Working only), head,
// back and front (what sits behind and in front of it) }
function sheep(id, o = {}, size) { return sized(size, () => drawSheep(id, o)); }
function drawSheep(id, o) {
  const wool = o.turn ? `<g transform="rotate(${f2(o.turn)})">${o.wool || REST_WOOL}</g>` : o.wool || REST_WOOL;
  const [hx, hy] = bodyAt(o.body);
  return (o.back || '') + `<g transform="${bodyTf(o.body)}">${wool}</g><g transform="translate(${f2(hx)} ${f2(hy)})">${head(id, o.head)}</g>` + (o.front || '');
}

// ============================================================
// THE HEAD: an Ink oval, two ears and the forehead wool, which cuts into the face
// ============================================================
// HEAD_BASE places the head so its visible dark part (below the forehead wool) sits just below the middle of the wool:
// tucked into the fleece, but not sunk in it.
const HS = 1.1, HEAD_BASE = -1.7, HEAD_PIVOT = [0, 2], EAR_REST = 23, EAR_TOP = 3.35;
const FACE = [[0, -16.2], [6.4, -16.2], [13.2, -11.2], [14.4, 0]];
const HEAD_FACE = 'M0 -16.2 C6.4 -16.2 13.2 -11.2 14.4 0 C14.4 9.6 8.2 16.9 0 16.9 C-8.2 16.9 -14.4 9.6 -14.4 0 C-13.2 -11.2 -6.4 -16.2 0 -16.2 Z';
const EAR = 'M-9 0 C-8 -1.9 -5.2 -3 -2 -3.1 C2.6 -3.7 6.1 -2.6 8.2 -1.1 C9.2 -0.5 9.2 0.5 8.2 1.1 C6.1 2.6 2.6 3.7 -2 3.1 C-5.2 3 -8 1.9 -9 0 Z';
const EYES = { x: 6.0, y: 3.4, r: 2.75 };
// charge (0 → 1) does to the forehead wool what it does to the body: the humps turn into pointed fibers, and the
// tuft lifts a little off the face.
function fringeShape(charge = 0) {
  const w = 10.6, arch = 2.2, hr = 0.27, mid = 1.2;
  const low = -6 + LINE / 2;
  const WSf = [w, w * mid, w], HF = [1.12, 0.97, 0.94], SK = [0.16, 0.03, -0.1];
  const half = WSf.reduce((a, b) => a + b, 0) / 2;
  const R = (half * half) / (2 * arch);
  const C = low - hr * WSf[1] * HF[1] - R;
  const lift = 1.2 * charge, N = charge > 0.001 ? 48 : 24;
  const lean = (u, a) => u + a * u * (1 - u) * 2;
  const arc = (u, k) => { const c = 2 * u - 1, rho = (1 + k * k) / (2 * k); return (Math.sqrt(Math.max(0, rho * rho - c * c)) - (rho - k)) / k; };
  let x0 = -half; const starts = WSf.map((ww) => { const s0 = x0; x0 += ww; return s0; });
  let edge = '';
  for (let i = 2; i >= 0; i--) for (let k = 0; k <= N; k++) {
    const u = 1 - k / N, phi = (starts[i] + u * WSf[i]) / R, h = hr * WSf[i] * HF[i], x = u * 2;
    const fiber = charge > 0.001 ? 2 * charge * (0.6 + 0.7 * hash(i * 3 + Math.min(1, Math.floor(x)) + 50)) * hump(frac(x), charge) : 0;
    const r = R - lift + h * ((1 - 0.55 * charge) * arc(lean(u, SK[i]), 2 * hr * HF[i]) + fiber);
    edge += (edge ? 'L' : 'M') + f2(r * Math.sin(phi)) + ' ' + f2(C + r * Math.cos(phi));
  }
  const xe = (R - lift) * Math.sin(half / R), ye = C + (R - lift) * Math.cos(half / R);
  return { fill: `M${f2(-xe)} -60 H${f2(xe)} V${f2(ye)} L` + edge.slice(1) + ' Z', edge, end: [xe, ye] };
}
const FRINGE = fringeShape();
function faceXAt(y) {
  const bz = (t, i) => (1 - t) ** 3 * FACE[0][i] + 3 * (1 - t) ** 2 * t * FACE[1][i] + 3 * (1 - t) * t * t * FACE[2][i] + t ** 3 * FACE[3][i];
  let lo = 0, hi = 1; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (bz(m, 1) < y) lo = m; else hi = m; }
  return bz((lo + hi) / 2, 0);
}
const EAR_PIVOT = (() => {
  const E = FRINGE.end, th = (EAR_REST * PI) / 180, d = [Math.cos(th), Math.sin(th)], nrm = [-Math.sin(th), Math.cos(th)], off = EAR_TOP * HS;
  const at = (t) => [E[0] + t * d[0] + off * nrm[0], E[1] + t * d[1] + off * nrm[1]];
  const gap = (t) => { const q = at(t); return q[0] - HS * faceXAt(Math.min(-0.01, q[1] / HS)); };
  let lo = -20, hi = 2; for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2; if (gap(m) > 0) hi = m; else lo = m; }
  return at((lo + hi) / 2);
})();
const headTf = (p) => `translate(${f2(p.x || 0)} ${f2(HEAD_BASE + (p.y || 0))}) rotate(${f2(p.rot || 0)} ${HEAD_PIVOT[0]} ${HEAD_PIVOT[1]}) scale(${f2(p.sx || 1)} 1)`;
// Each ear swings round the middle of its base, a little below the end of the forehead wool, so a lifted ear comes
// out of the cheek and never from under the wool (where it would read as a horn).
const EAR_DROP = 1.8;
const EAR_AT = (() => { const y = EAR_PIVOT[1] + EAR_DROP; return [HS * faceXAt(y / HS), y]; })();
const earTf = (k, a = 0) => `translate(${f2((k * EAR_AT[0]) / HS)} ${f2(EAR_AT[1] / HS)}) scale(${k} 1) rotate(${f2(EAR_REST + a)})`;

// ============================================================
// THE EYE: a white eye, an Ink pupil and one catchlight, closed by two Ink lids: the cheek from below and the upper
// lid from above. Local head units (inside scale(HS)); k = -1 left, 1 right. It is one drawing with dials, so every
// expression eases into every other:
//   open    1 → 0      the blink: the upper lid comes down, on top of lid
//   wide    0 → 1      the white grows to 1.2× (surprise); the pupil keeps its size
//   squint  0 → 1      the cheek rises: PLEASED part of the way, joy all the way. With no mouth, it is the smile.
//                      One value for both eyes, or [left, right]: the wink is one cheek all the way up.
//   lid     0 → 1      the upper lid held down: heavy part of the way (sleepy); all the way it is closed (asleep)
//   slope   0 → 1      the upper lid tilts, inner corner up and outer corner down: worried
//   gaze    [x, y]     where the pupils look, -1..1
//   pin     1 → PIN    the pupils shrink (shock: only in the half-second after the zap)
// The pupil sits 10% low and 7% toward the nose, so the sheep looks at you. It is clipped to the white, so the blink
// and the lids cut it cleanly. The catchlight is counter-rotated against the head: the light is always top-left.
// Closed is one drawing, wherever it comes from. The one other eye is the cross: dead.
// ============================================================
const PUP = { s: 0.72, low: 0.1, inward: 0.07, glint: 0.2 };
const PLEASED = 0.6, PIN = 0.65, SLOPE = 0.5;
function pupil(k, cx, cy, rw, o) {
  const r = EYES.r, pin = o.pin || 1, rp = r * PUP.s * pin, g = o.gaze || [0, 0], travel = Math.max(0, rw - rp) * 0.9;
  let px = -k * PUP.inward * r + g[0] * travel, py = PUP.low * r + g[1] * travel;
  const lim = Math.max(0, rw - rp - 0.1), d = Math.hypot(px, py);
  if (d > lim) { px *= lim / d; py *= lim / d; }
  const roll = o.roll || 0; px *= 1 - roll; py = lerp(py, -0.9 * r, roll);   // closing, the pupil rolls up under the lid
  const a = (-(o.lightRot || 0) * PI) / 180, l = -0.45 * rp;
  const gx = l * Math.cos(a) - l * Math.sin(a), gy = l * Math.sin(a) + l * Math.cos(a);
  return `<circle cx="${f2(cx + px)}" cy="${f2(cy + py)}" r="${f2(rp)}" fill="${INK}"/>`
    + `<circle cx="${f2(cx + px + gx)}" cy="${f2(cy + py + gy)}" r="${f2(r * PUP.glint * (pin < 1 ? 0.7 : 1))}" fill="${W}"/>`;
}
// The upper lid does all the closing: a blink is the lid coming down and going back up, on top of however far it is
// held down. Closed is one drawing wherever it comes from (a blink, sleep, nodding off): the lid's edge meets the bottom
// of the eye and leaves a thin crescent of white, the joy's arch turned over. On its way down the lid bows into that curve, and
// the pupil rolls up out of sight, as eyes do when they close.
const CLOSED = 0.52;   // the closed eye's thickness, and the cross's line, as a share of the eye
// type: 'open' (the eye with its dials) or 'x' (dead)
function eye(type, k, o = {}) {
  const cx = k * EYES.x, cy = EYES.y, r = EYES.r;
  if (type === 'x') {
    const a = r * 0.78;
    return `<path d="M${f2(cx - a)} ${f2(cy - a)} L${f2(cx + a)} ${f2(cy + a)} M${f2(cx + a)} ${f2(cy - a)} L${f2(cx - a)} ${f2(cy + a)}" fill="none" stroke="${W}" stroke-width="${f2(r * CLOSED)}" stroke-linecap="round"/>`;
  }
  const L = 1 - (1 - clamp(o.lid || 0)) * (o.open == null ? 1 : o.open), slope = o.slope || 0;   // how far the upper lid is down
  const rw = r * (1 + 0.2 * (o.wide || 0)), q = (Array.isArray(o.squint) ? o.squint[k < 0 ? 0 : 1] : o.squint) || 0;
  const shape = `<ellipse cx="${f2(cx)}" cy="${f2(cy)}" rx="${f2(rw)}" ry="${f2(rw)}"/>`, cid = `ec-${o.id}-${k < 0 ? 'l' : 'r'}`;
  let lids = '';
  if (L > 0.001 || slope > 0.001) {   // the upper lid: straight while it is held part way, bowing into the closed curve below that
    const bow = smooth((L - 0.5) / 0.5), d = slope * SLOPE * r, top = cy - rw - r, pts = [];
    for (let i = 0; i <= 24; i++) {
      const u = -1.2 + (2.4 * i) / 24, bottom = cy + rw * Math.sqrt(Math.max(0, 1 - u * u));
      const y = Math.min(lerp(cy - rw + 2 * rw * L + (d * u) / 1.2, bottom - 2 * rw * (1 - L), bow), bottom - r * CLOSED * Math.sqrt(Math.max(0, 1 - u * u)));
      pts.push(`${f2(cx + k * u * rw)} ${f2(y)}`);
    }
    lids += `<path d="M${pts.join(' L')} L${f2(cx + k * 1.2 * rw)} ${f2(top)} L${f2(cx - k * 1.2 * rw)} ${f2(top)} Z" fill="${INK}"/>`;
  }
  if (q > 0.001) lids += `<circle cx="${f2(cx)}" cy="${f2(cy + r * lerp(2.4, 0.5, q))}" r="${f2(r * 1.05)}" fill="${INK}"/>`;   // the cheek
  const roll = smooth((L - 0.4) / 0.35);
  return shape.replace('/>', ` fill="${W}"/>`) + (PUPILS ? `<clipPath id="${cid}">${shape}</clipPath><g clip-path="url(#${cid})">${pupil(k, cx, cy, rw, { ...o, roll })}</g>` : '') + lids;
}
// head(id, { pose: {x, y, rot, sx, earL, earR}, eyes: 'open' | 'x' | [left, right], ...the eye's dials, charge, extra })
// The catchlight is counter-rotated against the head's tilt, so the light always comes from the top-left.
const REST = { y: 0, rot: 0, earL: -5, earR: -5 };   // the resting pose: the ears 18° below level
// Playing dead: keeled over to one side. The head lolls and slides down, the ears go limp, and the body settles a
// little under its own weight.
const DEAD = { x: -5, y: 3.8, rot: -35, earL: 15, earR: 5 }, SETTLE = 0.06;
function head(id, o = {}) {
  const pose = { ...REST, ...(o.pose || {}) }, ex = Array.isArray(o.eyes) ? o.eyes : [o.eyes || 'open', o.eyes || 'open'];
  const eo = { ...o, id, lightRot: pose.rot };
  const parts = `<g transform="scale(${HS})">`
    + `<g transform="${earTf(-1, pose.earL)}"><path d="${EAR}" fill="${INK}"/></g>`
    + `<g transform="${earTf(1, pose.earR)}"><path d="${EAR}" fill="${INK}"/></g>`
    + `<path d="${HEAD_FACE}" fill="${INK}"/></g>`;
  const eyes = `<g transform="scale(${HS})">${eye(ex[0], -1, eo)}${eye(ex[1], 1, eo)}</g>`;
  const box = 'maskUnits="userSpaceOnUse" x="-70" y="-70" width="140" height="140"';
  const F = o.charge > 0.001 ? fringeShape(o.charge) : FRINGE;
  const mask = `<mask id="hm-${id}" ${box}><rect x="-70" y="-70" width="140" height="140" fill="#fff"/><path d="${F.fill}" fill="#000"/>`
    + `<path d="${F.edge}" fill="none" stroke="#fff" stroke-width="${LINE}" stroke-linecap="round" stroke-linejoin="round"/></mask>`;
  return `<g transform="${headTf(pose)}"><defs>${mask}</defs><g mask="url(#hm-${id})">${parts}</g>${eyes}${o.extra || ''}</g>`;
}

// ============================================================
// THE FEELINGS, defined once. Each is a face (the eye's dials) and a pose (offsets from rest); the states blend
// between them and the expression sheet shows them as they are.
// The head and the ears carry what the eyes feel, so the whole sheep agrees with its face: joy lifts them a little,
// surprise lifts them more, worry and sleep let them drop. carry() turns a face into that head height and those ears.
// ============================================================
const EARS = { up: -26, perk: -14, rest: REST.earL, droop: 17 };
function carry(f = {}) {
  const sq = Array.isArray(f.squint) ? f.squint : [f.squint || 0, f.squint || 0];
  const wide = f.wide || 0, down = Math.max(f.slope || 0, Math.sqrt(clamp(f.lid || 0)));   // heavy lids pull the head down early
  const ear = (q) => (EARS.perk - EARS.rest) * q + (EARS.up - EARS.rest) * wide + (EARS.droop - EARS.rest) * down;
  return { y: (-0.6 * (sq[0] + sq[1])) / 2 - 1.6 * wide + 1.6 * down, earL: ear(sq[0]), earR: ear(sq[1]) };
}
// One turn for everything. The head turns on the ball: by an angle a (positive to the right) the face slides R×sin a
// toward that side and narrows to cos a, the near ear lifts and the far ear drops. The walk is a turn of 28°; a glance
// is a smaller one, toward what it looks at, with a little tilt into it. The small sheep has no pupils, so its head
// does all the looking and turns further. Expressions that glance work it out as they are drawn, at the size drawn.
const TURN = { r: 15, near: -12.8, far: 8.5 };
const turned = (deg, p = {}) => {
  const a = (deg * PI) / 180, s = Math.sin(a), near = TURN.near * Math.abs(s), far = TURN.far * Math.abs(s);
  return { ...p, x: (p.x || 0) + TURN.r * s, sx: (p.sx || 1) * Math.cos(a), earL: (p.earL || 0) + (s < 0 ? near : far), earR: (p.earR || 0) + (s > 0 ? near : far) };
};
const GLANCE = { large: { deg: 12, rot: 4 }, small: { deg: 20, rot: 7 } };
const glance = (k, p = {}) => { const g = PUPILS ? GLANCE.large : GLANCE.small; return turned(g.deg * k, { ...p, rot: (p.rot || 0) + g.rot * k }); };
const X = {
  open: { face: {} },
  pleased: { face: { squint: PLEASED } },
  joy: { face: { squint: 1 } },
  wide: { face: { wide: 1, gaze: [0.7, -0.6] }, get pose() { return glance(0.7); } },
  looking: { face: { gaze: [0.9, 0.25] }, get pose() { return glance(1); } },
  worried: { face: { lid: 0.3, slope: 1, gaze: [0, 0.15] }, pose: { rot: -5 } },
  sleepy: { face: { lid: 0.45 } },
  asleep: { face: { lid: 1 }, pose: { rot: 7 } },
  whoa: { face: { wide: 1, pin: PIN } },
  wink: { face: { squint: [1, 0.3] }, pose: { rot: -7 } },
  fond: { face: { lid: 0.55, squint: 0.3 }, pose: { rot: 4 } },
  sorry: { face: { lid: 0.25, slope: 0.6, gaze: [-0.6, 0.45] }, get pose() { return glance(-0.5); }, body: { squash: 0.025 } },
  peek: { face: { eyes: ['x', 'open'], gaze: [0.1, 0.05] }, pose: { ...DEAD, earR: DEAD.earR - 22 }, body: { squash: SETTLE } },
  dead: { face: { eyes: 'x' }, pose: DEAD, body: { squash: SETTLE } },
};

// ============================================================
// MOTION: every state is a performance. act(t, all) says what the sheep does at time t:
//   { face, pose, body, breath, charge, shiver, wool, turn, back, front }   (face, pose and body are enough when all is false)
// perform() plays every state the same way:
//   • the eyes and the body act now; the head follows a beat later and the ears last (overlap), each ear on its own
//     spring and the left a little ahead of the right (drag, follow-through, no twins)
//   • the head is carried by the body, a beat late: it sinks as the body takes off and arrives after it lands
//     (follow-through), softly limited so it never leaves the wool
//   • the head and the ears carry what the eyes feel (carry)
//   • every living state breathes, so the sheep is never a still picture (the moving hold)
// Idle states are short scripts of single beats with blinks in between. Reactions start and end at rest, so the
// product can play any of them once and hand back to Happy.
// ============================================================
const LAG = { head: 0.07, ears: 0.11 }, FOLLOW = 2.5;
// The ears have weight: each hangs on a spring, so it swings past where it is going and settles back (drag and
// follow-through). They feel the body move: when it takes off they drag down, while it falls they float up and when
// it lands they flop. The left ear leads the right by two frames, so they never move as twins.
const EAR_SPRING = { hz: 4.5, damp: 0.4, dt: 1 / 120, span: 0.35, weight: 0.04 }, TWIN = 4;
const KERNEL = (() => {   // the spring's response, sampled: how much each past moment pulls on the ear now
  const w = TAU * EAR_SPRING.hz, z = EAR_SPRING.damp, wd = w * Math.sqrt(1 - z * z), n = Math.round(EAR_SPRING.span / EAR_SPRING.dt);
  const k = Array.from({ length: n }, (_, i) => { const tau = (i + 0.5) * EAR_SPRING.dt; return Math.exp(-z * w * tau) * Math.sin(wd * tau); });
  const sum = k.reduce((a, b) => a + b, 0);
  return k.map((v) => v / sum);
})();
const buzz = (t) => 2.2 * Math.sin(t * 31) + 1.4 * Math.sin(t * 47);   // the charge's shiver, too fast for the spring
const BREATH = { calm: [4.2, 0.006], quick: [2.4, 0.005], sleep: [5.2, 0.014, 0.35, 0.2] };   // [seconds, depth, in, pause]
const breath = (t, per, inhale = 0.4, pause = 0) => {   // -1 empty → 1 full: in, a longer out, and (asleep) a pause
  const p = frac(t / per), out = 1 - inhale - pause;
  return p < inhale ? -Math.cos((PI * p) / inhale) : p < inhale + out ? Math.cos((PI * (p - inhale)) / out) : -1;
};
const breathAt = (t, b) => (b ? b[1] * breath(t, b[0], b[2], b[3]) : 0);
function perform(id, t, act, size) { return sized(size, () => performAt(id, t, act)); }
function performAt(id, t, act) {
  const a = act(t, true), h = act(t - LAG.head);
  const br = breathAt(t, a.breath), now = bodyAt(a.body, br), then = bodyAt(h.body, breathAt(t - LAG.head, h.breath));
  const soft = (v) => FOLLOW * Math.tanh(v / FOLLOW), hp = h.pose || {}, hc = carry(h.face);
  // where the ears want to be, and how high the body is, at each moment the spring remembers
  const want = (x) => { const o = act(x), c = carry(o.face), p = o.pose || {}, b = o.body || {}; return [c.earL + (p.earL || 0), c.earR + (p.earR || 0), -(b.lift || 0)]; };
  const dt = EAR_SPRING.dt, past = Array.from({ length: KERNEL.length + TWIN + 2 }, (_, i) => want(t - LAG.ears - (i - 1) * dt));
  const fling = (i) => 30 * Math.tanh((-EAR_SPRING.weight * (past[i][2] - 2 * past[i + 1][2] + past[i + 2][2])) / (dt * dt) / 30);   // the body's acceleration, felt by the ears
  let earL = 0, earR = 0;
  KERNEL.forEach((w, i) => { earL += w * (past[i + 1][0] + fling(i)); earR += w * (past[i + 1 + TWIN][1] + fling(i + TWIN)); });
  const sh = a.shiver || 0;
  const pose = {
    x: (hp.x || 0) + soft(then[0] - now[0]), y: (hp.y || 0) + hc.y + soft(then[1] - now[1]), sx: hp.sx || 1, rot: hp.rot || 0,
    earL: EARS.rest + earL + sh * buzz(t), earR: EARS.rest + earR + sh * buzz(t - TWIN * EAR_SPRING.dt),
  };
  return sheep(id, { body: { ...(a.body || {}), breathe: br }, wool: a.wool, turn: a.turn, back: a.back, front: a.front, head: { ...(a.face || {}), pose, charge: a.charge } });
}
const loop = (t, per) => frac(t / per) * per;
const ease = (x, a, b) => smooth((x - a) / (b - a));   // even: drifts, the wool's timeline, sneaky moves
// Fast out, slow in: a move leaves quickly and takes its time to arrive. Every move toward a pose uses it.
const arrive = (x, a, b) => { const u = clamp((x - a) / (b - a)); return smooth(1 - (1 - u) * (1 - u)); };
const pulse = (x, a, b, c, d) => arrive(x, a, b) * (1 - arrive(x, c, d));   // moves in over a→b, holds, moves back over c→d
// One blink: the lid comes down in 0.06 s and goes back up in 0.1 s. Idle blinks come at irregular moments, about
// every few seconds, and now and then twice in a row.
const BLINK = { down: 0.06, up: 0.1 };
const blinkAt = (x, at) => { const k = x - at; return k < 0 || k > BLINK.down + BLINK.up ? 1 : k < BLINK.down ? 1 - k / BLINK.down : (k - BLINK.down) / BLINK.up; };
// The slow blink: down slowly, a moment closed, up slowly. Cats give it to the people they trust, and people answer
// it; here it means the same: it is fond of you. Only ever given while looking at you.
const SLOW = { down: 0.22, hold: 0.14, up: 0.34 };
const slowBlinkAt = (x, at) => {
  const k = x - at;
  if (k < 0 || k > SLOW.down + SLOW.hold + SLOW.up) return 1;
  return k < SLOW.down ? 1 - smooth(k / SLOW.down) : k < SLOW.down + SLOW.hold ? 0 : smooth((k - SLOW.down - SLOW.hold) / SLOW.up);
};
const blink = (t, seed, every = 3.8) => {
  const n = Math.floor(t / every); let v = 1;
  for (let m = n - 1; m <= n; m++) {
    const at = m * every + 0.3 + hash(seed * 7.3 + m * 1.7) * (every - 0.8);
    v = Math.min(v, blinkAt(t, at));
    if (hash(seed * 3.1 + m * 2.3) > 0.8) v = Math.min(v, blinkAt(t, at + 0.24));
  }
  return v;
};
// An ear flick at a given moment: up fast, back a little slower. Negative angles are up.
const flickAt = (x, at, amt = 16) => { const k = x - at; return k < 0 || k > 0.34 ? 0 : -amt * Math.sin((PI / 2) * (k < 0.1 ? k / 0.1 : 1 - (k - 0.1) / 0.24)); };
const DROP = 'M0 -3.2 C1.9 -0.6 2.3 1.3 0 2.4 C-2.3 1.3 -1.9 -0.6 0 -3.2 Z';
const Z = (x, y, s, op) => `<path d="M${f2(x - 1.6 * s)} ${f2(y - 1.6 * s)} H${f2(x + 1.6 * s)} L${f2(x - 1.6 * s)} ${f2(y + 1.6 * s)} H${f2(x + 1.6 * s)}" fill="none" stroke="${INK}" stroke-width="${f2(MARK_W)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op.toFixed(2)}"/>`;

// ============================================================
// PUBLISHING: the static timeline, with the face kept quiet until the zap.
// notice (the pupils jump up to the wool) → watch → one blink, and it looks back at you, pleased → a still hold while
// sparks leak out → zap: a reflex blink → the take (wide, pin pupils) → settle → "heh", held into the next rest.
// ============================================================
function publishEyes(T, t, S) {
  const E = { gaze: [0, 0], open: 1, wide: 0, squint: 0, pin: 1 };
  if (T < 0.85) { E.open = blink(t, 3); if (t >= PERIOD) E.squint = PLEASED * (1 - arrive(T, 0.15, 0.38)); return E; }
  if (T < CH_START) { E.gaze = [0, -0.9]; return E; }
  if (S.phase === 'charged') {
    const k = T - CH_START;
    E.open = blinkAt(T, CH_START);
    E.gaze = k < 0.06 ? [0, -0.9] : [0, 0];
    E.squint = PLEASED * arrive(k, 0.1, 0.45);
    return E;
  }
  return takeEyes(S.since);
}
// The take, by the time since the zap: a reflex blink → wide, pin pupils → settle → "heh".
function takeEyes(s) {
  const E = { gaze: [0, 0], open: 1, wide: 0, squint: 0, pin: 1 };
  if (s < 0.08) { E.open = 0.1; return E; }
  if (s < 0.5) { E.wide = 1; E.pin = PIN; return E; }
  if (s < 0.9) { const k = arrive(s, 0.5, 0.9); E.wide = 1 - k; E.pin = lerp(PIN, 1, k); return E; }
  E.squint = PLEASED * arrive(s, 0.9, 1.2);
  return E;
}
// The ears with the charge: they rise with the fibers and stand up as the wool swells; the zap's jolt throws them up.
const fibersEar = (S) => (EARS.up - EARS.rest) * S.sL + (EARS.perk - EARS.rest) * S.e1 * (1 - S.sL);
const joltEar = (since) => -10 * (1 - arrive(since, 0, 0.3));
const joltY = (since) => -0.6 * (1 - clamp(since / 0.3));
function publishAct(t, all) {
  const T = loop(t, PERIOD), S = timeline(T, t, Math.floor(t / PERIOD)), fr = Math.floor(t * 12), j = S.jolt ? 3 : S.flinch ? 1.2 : 0;
  let ear = fibersEar(S), y = -0.6 * arrive(T, 0.85, 1.5), rot = 0;   // the ears rise with the fibers; the head lifts toward the wool
  const shiver = S.phase === 'charged' ? ease(T, CH_START, CH_START + 0.3) : 0;   // shivering with the charge: the head, and the ears in perform()
  rot = 0.6 * Math.sin(t * 23) * shiver;
  if (S.phase === 'zap') { y = joltY(S.since); ear += joltEar(S.since); }
  if (S.phase === 'after' || (S.phase === 'rest' && S.since != null)) y = 0;
  const out = {
    breath: [BREATH.calm[0], BREATH.calm[1] * (1 - S.e1)], charge: S.sL, shiver,   // it holds its breath while it charges
    face: publishEyes(T, t, S), pose: { y, rot, earL: ear, earR: ear },
    body: { shake: [(hash(fr) - 0.5) * j, (hash(fr + 9) - 0.5) * j], squash: S.bounce || 0 },
  };
  if (!all) return out;
  const w = chargedWool(S);
  return { ...out, back: w.back, wool: w.body, front: w.front };
}
const publish = (t, id, size) => ({ svg: perform(id, t, publishAct, size), phase: timeline(loop(t, PERIOD), t, Math.floor(t / PERIOD)).phase });
// The walk: a trot, two steps per cycle. Each step: contact → down (it lands and squashes) → up (it rises on the
// push-off) → it falls into the next contact, while the hem steps with the hidden feet. The rig carries the head a
// beat late, and it moves a little further than the body; it nods into each landing. The ears answer the landing and
// the push-off. The head is turned 28° toward where it is going, and every fourth stride it looks back over its
// shoulder at you, come on, then blinks and faces forward again.
const WALK = { cycle: 0.9, lift: 2, squash: 0.05, stretch: 0.015, head: 1.3, turn: 28 };
const bell = (x, w) => { const d = x - Math.round(x); return Math.exp(-((d / w) ** 2)); };
function stepHeight(s) {   // s = 0 at contact; 0 just after landing, 1 at the top of the push-off
  if (s < 0.15) return 0.35 * (1 - s / 0.15) ** 2;
  if (s < 0.6) return smooth((s - 0.15) / 0.45);
  const u = (s - 0.6) / 0.4; return 1 - 0.65 * u * u;   // falling into the next contact
}
const stepSquash = (s) => WALK.squash * bell(s - 0.15, 0.11) - WALK.stretch * bell(s - 0.6, 0.15);
const stepY = (s) => -WALK.lift * stepHeight(s) + GROUND * stepSquash(s);   // where the middle of the body is
const walkAct = (dir, lookBack = true) => (t, all) => {
  const c = frac(t / WALK.cycle), s = frac(2 * c), nod = bell(s - 0.1, 0.14);
  const lb = lookBack ? loop(t, 4 * WALK.cycle) : 0, back = pulse(lb, 2.0, 2.2, 2.7, 3.0), atYou = lb >= 2.0 && lb < 2.7;   // every fourth stride it looks back at you, unless a scene directs its look
  const out = {
    body: { lift: WALK.lift * stepHeight(s), squash: stepSquash(s) },
    pose: turned(dir * WALK.turn * (1 - 0.8 * back), { x: dir * 0.5 * stepHeight(s), y: (WALK.head - 1) * stepY(s), rot: dir * (1.5 + 3 * nod) }),
    face: { gaze: atYou ? [-dir * 0.1, 0] : [dir * 0.85, 0.05], open: Math.min(blink(t, dir > 0 ? 13 : 14), blinkAt(lb, 2.7)) },
  };
  return all ? { ...out, wool: woolPath({ feet: [foot(c), foot(frac(c + 0.5))], dir }) } : out;
};
const firstSpark = crackles(0)[0].at;

// ============================================================
// THE STATES: each is a function of time → SVG contents. id keeps mask and clip ids unique.
// ============================================================
const STATES = [
  {
    id: 'happy', name: 'Happy', when: 'Default • wherever Charlie appears and nothing is happening',
    key: 8.2,
    // A 12-second loop of single beats, blinks in between: an ear • a glance away and back • a pleased squint • the other ear.
    // The glance goes to the other side each time round.
    act: (t) => {
      const p = loop(t, 12), side = Math.floor(t / 12) % 2 ? 1 : -1, sq = pulse(p, 7.4, 7.6, 8.7, 9.0), look = p > 4.5 && p < 5.8 ? 1 : 0, turn = pulse(p, 4.5, 4.9, 5.8, 6.2);
      return {
        breath: BREATH.calm,
        face: { squint: PLEASED * sq, gaze: [0.85 * side * look, -0.1 * look], open: sq > 0.02 ? 1 : Math.min(blink(t, 2), slowBlinkAt(p, 5.95)) },
        pose: glance(side * turn, { rot: 5 * sq, earL: flickAt(p, 10.3), earR: flickAt(p, 2.4) }),
      };
    },
  },
  {
    id: 'publish', name: 'Publishing', when: 'The main one • hitting publish',
    key: 5.2,
    act: publishAct,
  },
  {
    id: 'working', name: 'Working', when: 'Uploading, building, checking their address',
    key: 1.0,
    // Like watching a train go by: a slow follow of one hump across the top, at the wool's own speed, then a quick
    // jump back for the next. It blinks rarely, as you do when you concentrate, and only on the jump back.
    act: (t) => {
      const follow = ROLL.track / ROLL.speed, per = follow + 0.12, n = Math.floor(t / per), p = t - n * per;
      const g = p < follow ? lerp(-0.65, 0.65, p / follow) : lerp(0.65, -0.65, smooth((p - follow) / 0.12));
      return {
        breath: BREATH.calm, turn: (t * ROLL.speed) % 360,
        face: { gaze: [g, -0.75], open: n % 3 === 2 ? blinkAt(p, follow - 0.04) : 1 },
        pose: glance(0.6 * g, { y: -0.3, earL: EARS.perk - EARS.rest, earR: EARS.perk - EARS.rest }),
      };
    },
  },
  {
    id: 'worried', name: 'Worried', when: 'Needs you • DNS not verified, payment failed, nearly out of space',
    key: 0.6,
    // A 5.2-second loop: looking at you • a check on the problem, below • back to you • a shift of weight.
    act: (t, all) => {
      const p = loop(t, 5.2), check = p > 2.0 && p < 2.8 ? 1 : 0, head = pulse(p, 2.0, 2.3, 2.8, 3.1), shift = pulse(p, 3.8, 4.0, 4.6, 4.9);
      let drop = '';
      if (all) {   // a sweat drop forms, hangs and runs
        const ph = frac(t / 5.2 + 0.35), fall = clamp((ph - 0.25) / 0.4), op = ease(ph, 0, 0.08) * (1 - ease(ph, 0.55, 0.65));
        if (op > 0.01) drop = `<path d="${DROP}" transform="translate(17.5 ${f2(-6 + 6 * fall * fall)}) scale(${f2(1.05 * (0.4 + 0.6 * ease(ph, 0, 0.15)))})" fill="${W}" stroke="${INK}" stroke-width="${f2(MARK_W)}" stroke-linejoin="round" opacity="${op.toFixed(2)}"/>`;
      }
      return {
        breath: BREATH.quick, body: { shake: [0.7 * shift, 0], squash: 0.012 * shift },
        face: { ...X.worried.face, gaze: check ? [0.65, 0.55] : X.worried.face.gaze, open: Math.min(blink(t, 6, 2.4), blinkAt(p, 2.8)), extra: drop },
        pose: glance(0.8 * head, { y: 0.5 * head, rot: X.worried.pose.rot - 2 * shift, earL: flickAt(p, 0.9, -8) }),
      };
    },
  },
  {
    id: 'sorry', name: 'Sheepish', when: 'Sorry • our fault: an outage, our error page, a publish that failed on our side',
    key: 2.4,
    // A 6.4-second loop: looking away, ashamed • a glance up at you • it holds your eye, a slow blink • away again.
    act: (t) => {
      const p = loop(t, 6.4), at = p >= 1.6 && p < 3.6, back = pulse(p, 1.6, 1.95, 3.6, 4.2), F = X.sorry.face;
      return {
        breath: BREATH.calm, body: X.sorry.body,
        face: { ...F, gaze: at ? [0.05, -0.2] : F.gaze, open: Math.min(blinkAt(p, 1.5), slowBlinkAt(p, 2.45), blink(t, 11, 6)) },
        pose: glance(-0.5 * (1 - 0.75 * back)),
      };
    },
  },
  {
    id: 'live', name: 'Live!', when: 'Celebrating • first publish, link copied, their own address connected',
    key: 0.4,
    // Cheeks up • crouch • hop (stretched, round at the top, stretched) • land and squash • hold the joy • open.
    act: (t) => {
      const p = loop(t, 2.6), A = 0.2, L = 0.72, u = clamp((p - A) / (L - A)), air = p >= A && p < L;
      const crouch = p < A ? Math.sin((PI * p) / A) : 0, landing = p >= L && p < L + 0.24, k = (p - L) / 0.24, land = landing ? Math.sin(PI * k) : 0;
      const stretch = air ? 0.04 * Math.min(Math.abs(2 * u - 1), u / 0.08) : landing ? 0.04 * (1 - ease(k, 0, 0.3)) : 0;   // it stretches out of the crouch and lands stretched, then squashes
      const joy = arrive(p, 0, 0.14) * (1 - arrive(p, 1.55, 1.85));
      return {
        breath: BREATH.calm,
        body: { lift: air ? 44 * u * (1 - u) : 0, squash: 0.07 * crouch + 0.08 * land - stretch },
        face: { squint: joy, open: joy > 0.02 ? 1 : blink(t, 8) },
      };
    },
  },
  {
    id: 'sleeping', name: 'Sleeping', when: 'Nothing happening • empty state, paused site, quiet hours',
    key: 2.6,
    act: (t, all) => {
      const per = BREATH.sleep[0];
      let zs = '';
      if (all) {   // one z on each out-breath, drifting up for two breaths
        const n = Math.floor(t / per);
        for (let k = 0; k < 2; k++) { const ph = (t - (n - k) * per - BREATH.sleep[2] * per) / (2 * per); if (ph > 0 && ph < 1) zs += Z(26 + 9 * ph, -26 - 16 * ph, 0.8 + 0.9 * ph, Math.sin(ph * PI)); }
      }
      return { breath: BREATH.sleep, face: X.asleep.face, pose: { ...X.asleep.pose, earL: flickAt(loop(t, 15), 9.5, 10) }, front: zs };
    },
  },
  {
    id: 'dead', name: 'Playing dead', when: 'Gone • our own 404, a deleted site',
    key: 0.3,
    // Holding its breath. The peek eases open (sneaky), checks the room, finds you looking, snaps shut (caught) and flops back.
    act: (t) => {
      const ph = frac(t / 5.2), lid = ease(ph, 0.7, 0.8) * (1 - ease(ph, 0.905, 0.915)), ear = ease(ph, 0.68, 0.8) * (1 - ease(ph, 0.91, 0.94));
      return {
        body: { squash: SETTLE + 0.02 * pulse(ph, 0.915, 0.93, 0.94, 0.99) },
        face: { eyes: ['x', lid > 0.25 ? 'open' : 'x'], open: lid, gaze: ph < 0.84 ? [0.75, -0.3] : X.peek.face.gaze },
        pose: { ...DEAD, earR: DEAD.earR - 22 * ear },
      };
    },
  },
  {
    id: 'oh', name: 'Oh!', when: 'Something new • a notification, a first visitor, an update',
    key: 1.3,
    // A double take: see it • blink • dip • pop • hold • back to you • settle.
    act: (t) => {
      const p = loop(t, 3.4), look = p >= 0.6 && p < 1.8 ? 1 : 0, turn = pulse(p, 0.6, 0.9, 1.8, 2.2);
      const dip = pulse(p, 0.92, 1.0, 1.0, 1.06), pop = arrive(p, 1.0, 1.1) * (1 - arrive(p, 1.85, 2.35));
      return {
        breath: BREATH.calm, body: { squash: 0.03 * dip - 0.03 * pulse(p, 1.0, 1.05, 1.05, 1.2) },
        face: { wide: pop, gaze: look ? X.wide.face.gaze : [0, 0], open: Math.min(blinkAt(p, 0.84), blinkAt(p, 1.8)) },
        pose: glance(0.7 * turn, { y: 0.8 * dip }),
      };
    },
  },
  {
    id: 'wink', name: 'Wink', when: 'Just between us • a tip, a shortcut, a hidden feature',
    key: 1.0,
    act: (t) => {
      const p = loop(t, 3.6), w = arrive(p, 0.6, 0.72) * (1 - arrive(p, 1.35, 1.55)), sq = X.wink.face.squint;   // quick in, held, eased out
      return { breath: BREATH.calm, face: { squint: [sq[0] * w, sq[1] * w], open: w > 0.02 ? 1 : blink(t, 9) }, pose: { rot: X.wink.pose.rot * w } };
    },
  },
  {
    id: 'walk-left', name: 'Walking left', when: 'Going back • undo, previous step, back to your sites',
    key: 0.28,
    act: walkAct(-1),
  },
  {
    id: 'walk-right', name: 'Walking right', when: 'On the way • next step, onboarding, moving a site or a domain',
    key: 0.28,
    act: walkAct(1),
  },
].map((s) => ({ ...s, draw: (t, id, size) => perform(id, t, s.act, size) }));

// ============================================================
// IT NOTICES YOU: the attention layer for the big sheep. It rests looking at you; when your hand (the pointer) moves,
// it notices: the pupils jump to it, the ears perk, a blink, and the head turns after the pupils. It follows while you
// move and, once you stop, it comes back to you, pupils first, with a slow blink. Eye contact is home: it never keeps
// staring at the pointer once you are done with it. Only for the big sheep in big places, never for every small sheep
// in a list, where it would be a distraction.
// A source says where the pointer is (sheep units, from the middle of the sheep) and when it last moved:
//   { pos(t), lastMove(t), start(t) }   start: when this round of moving began, after at least NOTICE.rest of stillness
// ============================================================
const NOTICE = { still: 0.9, rest: 6, reach: 45, turn: 70 };
function attention(t, src) {
  const m = src.lastMove(t);
  if (m == null || t - m > NOTICE.rest) return { phase: 'rest' };
  const p = src.pos(t), since = t - src.start(t), still = t - m;
  if (since < 0.45) return { phase: 'notice', since, p };
  if (still < NOTICE.still) return { phase: 'follow', since, p };
  return { phase: 'back', since: still - NOTICE.still, p };
}
// What noticing does at time t: the face, and how far the head turns toward the pointer (k, -1 to 1), lifts (y) and
// perks its ears (ear). noticeAct draws just that; rubAct draws it with the charge on top.
const resting = (t) => ({ face: { open: blink(t, 21) }, k: 0, y: 0, ear: 0 });   // at rest, looking at you
function attend(t, src) {
  const A = attention(t, src);
  if (A.phase === 'rest') return resting(t);
  const [px, py] = A.p, k = clamp(px / NOTICE.turn, -1, 1), lift = clamp(py / 60, -1, 1), perk = EARS.perk - EARS.rest;
  const gaze = [clamp(px / NOTICE.reach, -1, 1), clamp((py - (HEAD_BASE + HS * EYES.y)) / NOTICE.reach, -1, 1)];
  if (A.phase === 'notice') {
    const s = A.since, oh = pulse(s, 0, 0.06, 0.2, 0.45), turn = arrive(s, 0.06, 0.45);
    return { face: { gaze, wide: 0.4 * oh, open: blinkAt(s, 0.1) }, k: k * turn, y: 0.8 * lift * turn, ear: perk * arrive(s, 0, 0.15) };
  }
  if (A.phase === 'follow') return { face: { gaze, open: blink(t, 22, 3) }, k, y: 0.8 * lift, ear: perk };
  const s = A.since, home = 1 - arrive(s, 0.05, 0.5);
  return {
    face: { squint: 0.35 * pulse(s, 0.55, 0.9, 2.4, 3.0), open: Math.min(slowBlinkAt(s, 0.35), s > 3.2 ? blink(t, 21) : 1) },
    k: k * home, y: 0.8 * lift * home, ear: perk * (1 - arrive(s, 0.3, 0.9)),
  };
}
const hand = (src, t) => { const [x, y] = src.pos(t); return `<path d="M0 0 L0 9.4 L2.5 7.1 L4.3 11 L6 10.3 L4.2 6.5 L7.6 6.5 Z" transform="translate(${f2(x)} ${f2(y)})" fill="${W}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>`; };
const noticeAct = (src) => (t, all) => {
  const L = attend(t, src), out = { breath: BREATH.calm, face: L.face, pose: glance(L.k, { y: L.y, earL: L.ear, earR: L.ear }) };
  if (all && src.ghost) out.front = hand(src, t);
  return out;
};

// ============================================================
// RUB CHARLIE: the ritual, never announced. Rub the big Charlie and Charlie takes the charge, the way a balloon does.
// Your hand is on Charlie while the pointer is over the wool, or a finger is on it. Rubbing is moving it there back and
// forth, or round and round: it starts at the first turn, so a hand passing over, at any speed, shows nothing; it is
// found, not shown. Every stroke adds to the charge and the charge leaks away all the time: about 2 s of rubbing fills
// it, and it drains if you stop. The charge is the publish animation's own build (built()): the fibers rise, the wool
// swells, and Charlie enjoys it. Full, Charlie holds the charge for as long as your hand stays on: shivering, sparks
// leaking, eyes on you (uh-oh). Take your hand off (off the wool, off the page, or lift the finger) and Charlie lets
// go: the zap, the spark flying at your hand, then the take and the "heh". Below full, taking your hand off does
// nothing: the charge drains.
// The charge is a layer: rubAct(source) puts it on a Charlie noticing you (the home page's), chargeAct(source) on a
// Charlie at rest, looking at you. Without a charge, rubAct is noticeAct, frame for frame.
//   on: your hand is on Charlie this close to the middle, in sheep units (the wool at its fullest) • leg: a turn is
//   coming back half this far from a stroke at least this long (a pass never comes back; a twitch is too small) •
//   speed: strokes this fast or faster charge at the full rate • gain, leak: charge gained a second while rubbing,
//   lost a second all the time • gap: a pause longer than this ends the rub • leaks: from this level, sparks leak out
//   • go: off Charlie this long is letting go (a stroke that overshoots and comes straight back isn't) • back: after
//   the zap, the face goes back between these times; then rubbing counts again
// ============================================================
const RUB = { on: 45, leg: 8, speed: 160, gain: 0.9, leak: 0.4, gap: 0.25, leaks: 0.85, go: 0.2, back: [2.0, 2.6] };
// How charged Charlie is at time t: { level } as you rub (0 to 1: what the wool shows, and what a gauge shows);
// { level: 1, hold } once full, for as long as your hand stays on; { level, since } once Charlie lets go, falling to 0 as
// the wool settles. at: when Charlie was full, or let go.
function chargeOf(src, t) {
  const full = src.fullAt ? src.fullAt(t) : null;
  if (full != null) {
    const go = src.letGo(full, t);
    if (go == null) return { level: 1, hold: t - full, at: full };
    if (t - go < RUB.back[1]) return { level: released(t - go).sL || 0, since: t - go, at: go };
  }
  return { level: src.charge ? src.charge(t) : 0 };
}
// Nearly full, a spark leaks out now and then, as in the publish animation's charged hold.
function leakAt(t) {
  const k = Math.floor(t / 0.9), at = k * 0.9 + 0.4 * hash(k * 7.3);
  return t >= at && t < at + CRACK ? { ang: hash(k * 3.1 + 1) * TAU, flinch: t < at + 0.05 } : null;
}
// One face easing into another (u: 0 is a, 1 is b); a dial a face leaves out is at rest.
const mixFace = (a, b, u) => ({
  gaze: [0, 1].map((i) => lerp((a.gaze || [0, 0])[i], (b.gaze || [0, 0])[i], u)),
  open: lerp(a.open ?? 1, b.open ?? 1, u), wide: lerp(a.wide || 0, b.wide || 0, u),
  squint: lerp(a.squint || 0, b.squint || 0, u), pin: lerp(a.pin ?? 1, b.pin ?? 1, u),
});
const charging = (look) => (src) => (t, all) => {
  const L = look(t, src), C = chargeOf(src, t), after = C.since != null, level = after ? 0 : C.level;
  const S = { e1: 0, e2: 0, sL: 0, charge: 0, t, ...(after ? released(C.since, Math.atan2(src.pos(C.at)[1], src.pos(C.at)[0])) : built(level)) };
  if (!after && level >= RUB.leaks) { const l = leakAt(t); if (l) { S.crack = l.ang; S.flinch = l.flinch; } }
  // the face: Charlie enjoys the rub; full, holds the charge looking at you (uh-oh); after the zap, the take, then back
  const pleased = { ...L.face, squint: Math.max(L.face.squint || 0, PLEASED * arrive(level, 0.05, 0.45)) };
  let face = pleased, toYou = 0;                             // toYou: how far the head has come round from your hand to you
  if (C.hold != null) { toYou = arrive(C.hold, 0, 0.3); face = mixFace(pleased, { wide: 0.35, open: blink(t, 23, 2.6) }, arrive(C.hold, 0, 0.15)); }
  if (after) { toYou = 1 - arrive(C.since, RUB.back[0], RUB.back[1]); face = mixFace(pleased, takeEyes(C.since), toYou); }
  // the head: turned toward your hand, lifting with the fibers; the ears rise with the charge; a shiver when nearly full
  const y = L.y * (1 - toYou) + (after ? joltY(C.since) : -0.6 * S.e1);
  const ear = Math.min(L.ear * (1 - toYou), fibersEar(S) + (after ? joltEar(C.since) : 0));
  const shiver = C.hold != null ? 1 : after ? 0 : ease(level, RUB.leaks, 1), fr = Math.floor(t * 12), j = S.jolt ? 3 : S.flinch ? 1.2 : 0;
  const out = {
    breath: [BREATH.calm[0], BREATH.calm[1] * (1 - S.e1)], charge: S.sL, shiver,   // a held breath while charging
    face, pose: glance(L.k * (1 - toYou), { y, rot: 0.6 * Math.sin(t * 23) * shiver, earL: ear, earR: ear }),
    body: { shake: [(hash(fr) - 0.5) * j, (hash(fr + 9) - 0.5) * j], squash: S.bounce || 0 },
  };
  if (!all) return out;
  const w = chargedWool(S);
  return { ...out, back: w.back, wool: w.body, front: w.front + (src.ghost ? hand(src, t) : '') };
};
const rubAct = charging(attend), chargeAct = charging(resting);

// The demo: a 14-second loop. Still until 2 s, then a hand goes once round the sheep (3.5 s) and stops where it began.
const DEMO = { period: 14, from: 2, to: 5.5 };
const demoSource = {
  ghost: true,
  pos(t) { const T = clamp(loop(t, DEMO.period), DEMO.from, DEMO.to), a = (TAU * (T - DEMO.from)) / (DEMO.to - DEMO.from); return [50 * Math.cos(a), 5 - 38 * Math.sin(a)]; },
  lastMove(t) { const T = loop(t, DEMO.period); return T >= DEMO.from && T <= DEMO.to ? t : T > DEMO.to ? t - (T - DEMO.to) : t - T - (DEMO.period - DEMO.to); },
  start(t) { const T = loop(t, DEMO.period); return T >= DEMO.from ? t - T + DEMO.from : t - T - DEMO.period + DEMO.from; },
};
// Your pointer: every move is kept with the time it happened, whether your hand was on Charlie, the stroke it is on
// (from start, furthest at peak), whether it has turned yet (rubbing), and the charge it left Charlie at; and every
// time Charlie was full. add(t, x, y): the pointer moved. leave(t): the hand left, off the page or a finger lifted.
function pointerSource() {
  const moves = [], starts = [], fulls = [];
  const before = (arr, t, key) => { let lo = 0, hi = arr.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (key(arr[m]) <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
  const latest = () => moves[moves.length - 1];
  const src = {
    ghost: false,
    add(t, x, y) { const m = latest(); if (!m || t - m.t > NOTICE.rest) starts.push(t); keep(t, x, y, Math.hypot(x, y) < RUB.on); },
    leave(t) { const m = latest(); if (m && m.on) keep(t, m.x, m.y, false); },
    pos(t) { const i = before(moves, t, (m) => m.t); return i < 0 ? [0, 60] : [moves[i].x, moves[i].y]; },
    lastMove(t) { const i = before(moves, t, (m) => m.t); return i < 0 ? null : moves[i].t; },
    start(t) { const i = before(starts, t, (x) => x); return i < 0 ? t : starts[i]; },
    charge(t) { const i = before(moves, t, (m) => m.t); return i < 0 ? 0 : Math.max(0, moves[i].c - RUB.leak * (t - moves[i].t)); },
    fullAt(t) { const i = before(fulls, t, (x) => x); return i < 0 ? null : fulls[i]; },
    letGo(full, t) {   // when Charlie, full at time full, lets go: your hand off for RUB.go (null while it is on)
      let off = null;
      for (let i = before(moves, full, (m) => m.t) + 1; i < moves.length && moves[i].t <= t; i++) {
        if (off != null && moves[i].t - off >= RUB.go) break;
        off = moves[i].on ? null : off ?? moves[i].t;
      }
      return off != null && t - off >= RUB.go ? off + RUB.go : null;
    },
  };
  function keep(t, x, y, on) {
    const last = latest(), going = on && last && last.on && t - last.t < RUB.gap;   // the same rub, still going
    let start = [x, y], peak = [x, y], rubbing = false;
    if (going) {
      ({ start, peak, rubbing } = last);
      const far = Math.hypot(x - start[0], y - start[1]), furthest = Math.hypot(peak[0] - start[0], peak[1] - start[1]);
      if (far > furthest) peak = [x, y];
      else if (furthest - far >= RUB.leg / 2) { rubbing ||= furthest >= RUB.leg; start = peak; peak = [x, y]; }   // a turn
    }
    let c = last ? Math.max(0, last.c - RUB.leak * (t - last.t)) : 0;
    if (chargeOf(src, t).at != null) c = 0;                  // full, or just let go: the charge is spoken for
    else if (rubbing) c += RUB.gain * Math.min(t - last.t, Math.hypot(x - last.x, y - last.y) / RUB.speed);
    if (c >= 1) { c = 0; fulls.push(t); }
    moves.push({ t, x, y, on, start, peak, rubbing, c }); if (moves.length > 4000) moves.splice(0, 2000);
  }
  return src;
}

// ============================================================
// THE LOGO MARK: the small sheep at rest, in the tightest square around its wool (the outline included), centered on
// the wool's real edges. The logo, the favicon and every lockup use this one drawing at every size: it never takes a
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

// In Node (scripts/build.js), the same sheep as a module.
if (typeof module === 'object') module.exports = { sizeFor, sheep, perform, head, woolR, woolPath, STATES, X, P, TAU, LINE, INK, W, CORAL, f2, FRAME, LOGO_BOX, logoMark };
