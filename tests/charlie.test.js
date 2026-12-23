// @vitest-environment jsdom
// Charlie's budget (charlie.js): when it draws, and when it doesn't. A drawing too many looks the same on
// the screen and costs battery, so it is counted here. How Charlie looks is the brand's (sheep.js), not tested here.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { woolPath } from '../sheep.js';

let drawings;
let top; // where Charlie's canvas is, from the top of the window
let paints;

// The script as a page loads it, on a page with Charlie's canvas. A picture is ready at once.
const load = async ({ reducedMotion = false } = {}) => {
  // This Charlie's own list: one from an earlier test still listens to the page.
  const own = [];
  drawings = own;
  class Picture {
    complete = true;
    naturalWidth = 240;
    set src(svg) {
      own.push(decodeURIComponent(svg));
      this.onload();
    }
  }
  vi.stubGlobal('Image', Picture);
  vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }));
  vi.resetModules();
  await import('../charlie.js');
};

/** How many drawings Charlie makes while this many seconds go by. */
const drawingsIn = (seconds) => {
  const before = drawings.length;
  vi.advanceTimersByTime(seconds * 1000);
  return drawings.length - before;
};
const tell = (moment) => document.dispatchEvent(new CustomEvent('charlie', { detail: moment }));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['performance', 'setTimeout', 'requestAnimationFrame'] });
  top = 100;
  paints = vi.fn();
  document.body.innerHTML =
    '<button data-aim></button><canvas id="charlie"></canvas><div id="charge"></div>';
  const canvas = document.getElementById('charlie');
  canvas.getContext = () => ({ clearRect() {}, drawImage: paints });
  canvas.getBoundingClientRect = () => ({
    top,
    bottom: top + 240,
    left: 0,
    width: 240,
    height: 240,
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const aBudget = (count) => {
  expect(count).toBeGreaterThan(25);
  expect(count).toBeLessThanOrEqual(32);
};

it('draws about 30 times a second, and paints every drawing', async () => {
  await load();
  aBudget(drawingsIn(1));
  expect(paints).toHaveBeenCalledTimes(drawings.length);
});

it('never puts its drawing in the page', async () => {
  await load();
  drawingsIn(1);
  expect(drawings[0]).toContain('<svg');
  expect(document.querySelector('svg')).toBeNull();
});

it('draws nothing while it is scrolled out of sight', async () => {
  await load();
  drawingsIn(1);
  top = -241;
  expect(drawingsIn(5)).toBe(0);
  top = innerHeight + 1;
  expect(drawingsIn(5)).toBe(0);
  top = 100;
  paints = vi.fn();
  aBudget(drawingsIn(1));
});

it.each(['pointermove', 'pointerdown', 'keydown', 'scroll'])(
  'holds still after 30 seconds alone, until a %s',
  async (sign) => {
    await load();
    aBudget(drawingsIn(29) / 29);
    drawingsIn(2);
    expect(drawingsIn(60)).toBe(0);
    dispatchEvent(Object.assign(new Event(sign), { clientX: 0, clientY: 0 }));
    aBudget(drawingsIn(1));
  },
);

it('holds still with a hand left on a picker', async () => {
  await load();
  document.querySelector('button').focus();
  tell('aim');
  drawingsIn(31);
  expect(drawingsIn(60)).toBe(0);
});

it('moves through an upload however long it takes, and rests after it', async () => {
  await load();
  tell('start');
  drawingsIn(120);
  aBudget(drawingsIn(1));
  tell('done');
  aBudget(drawingsIn(1));
  drawingsIn(60);
  expect(drawingsIn(60)).toBe(0);
});

it('draws once for each moment with reduced motion', async () => {
  await load({ reducedMotion: true });
  expect(drawings).toHaveLength(1);
  tell('start');
  expect(drawings).toHaveLength(2);
  expect(drawingsIn(60)).toBe(0);
});

it('the wool is closed in Safari too: it strokes a long path in pieces, and round ends close the seams', () => {
  for (const wool of [woolPath(), woolPath({ sL: 1, frizz: 1, t: 1 })])
    expect(wool).toContain('stroke-linecap="round"');
});
