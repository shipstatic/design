// Charlie on a page: how it moves, who it notices and when it rests. Drawn only from `sheep.js`, loaded before this
// file, which defines `perform`, `rubAct`, `noticeAct`, `publishAct`, `pointerSource`, `chargeOf`, `STATES`, `BREATH`,
// `FRAME` and the publish timeline's `PERIOD`, `CH_START` and `CH_END`. With reduced motion, each moment holds its key
// frame.
//
//   <canvas id="charlie"></canvas>              where Charlie stands, square, sized by the page; it may come and go
//   <div id="charge" class="charge"><b></b></div>   the charge gauge, if the page has one
//   data-aim                                    on a button Charlie looks at while a hand or the keyboard is on it
//
// At rest it is Rub Charlie, never announced. The page tells it what is happening with a `charlie` event on the
// document, whose detail is the moment:
//   aim        a hand or the keyboard is on a `data-aim` button: Charlie looks at it, holding its breath
//   rest       the hand left it
//   hold       files are held over the page: Charlie holds its breath
//   start      files are picked: Charlie takes the charge, for at least 1.5 seconds
//              (once: a later step of the same upload keeps the charge going)
//   done       the site is online: the zap, then Live! once, then back to rest
//   needs-you  something the person can fix: Worried, until the next moment
//   our-fault  something broke on our side: Sheepish, until the next moment
//   reset      back to the start
(() => {
  // Where Charlie stands now, if anywhere yet.
  const place = () => document.getElementById('charlie');

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t0 = performance.now() / 1000;
  const clock = () => performance.now() / 1000 - t0;

  // Where a point on the page is, in sheep units from Charlie's middle.
  const toSheep = (x, y) => {
    const r = place()?.getBoundingClientRect();
    if (!r) return [0, 0];
    return [((x - r.left) / r.width - 0.5) * 2 * FRAME, ((y - r.top) / r.height - 0.5) * 2 * FRAME];
  };

  // Rub Charlie: the pointer, wherever it is on the page.
  const you = pointerSource();
  const rub = rubAct(you);
  const move = (e) => you.add(clock(), ...toSheep(e.clientX, e.clientY));
  const leave = () => you.leave(clock());
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerdown', move, { passive: true });
  document.addEventListener('pointerout', (e) => {
    if (!e.relatedTarget) leave();
  });
  addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse') leave();
  });
  addEventListener('pointercancel', leave);

  // Aiming: a source that is always at the button and always moving, so
  // Charlie follows it for as long as the hand stays there.
  let aim = null;
  const aimAt = (button, since) => {
    const r = button.getBoundingClientRect();
    const at = () => toSheep(r.left + r.width / 2, r.top + r.height / 2);
    return { ghost: false, pos: at, lastMove: (t) => t, start: () => since };
  };
  const holdingBreath = (act) => (t, all) => ({ ...act(t, all), breath: [BREATH.calm[0], 0] });
  const aiming = (src) => holdingBreath(noticeAct(src));
  const held = holdingBreath(rub);

  // Publishing runs on the brand's publish timeline. The build starts this
  // far before the charge, so it takes at least 1.5 seconds; the charged hold
  // loops between HOLD's ends until the site is online; then the timeline
  // plays on from just before the zap.
  const ENTER = CH_START - 1.5;
  const HOLD = [CH_START + 0.6, CH_END - 0.4];
  const ZAP_FROM = CH_END - 0.25;
  const state = (id) => STATES.find((s) => s.id === id);
  const live = state('live');

  // What Charlie is doing: { mode, at } and, while publishing, when the site
  // came online (online).
  let now = { mode: 'rest', at: 0 };
  const publishT = (t) => {
    const s = t - now.at + ENTER;
    if (now.online == null)
      return s < HOLD[1] ? s : HOLD[0] + ((s - HOLD[0]) % (HOLD[1] - HOLD[0]));
    return ZAP_FROM + (t - now.online);
  };

  // When someone was last here: a hand, a key, a scroll, or a moment.
  let seen = 0;
  const here = () => {
    seen = clock();
  };
  for (const sign of ['pointermove', 'pointerdown', 'keydown', 'scroll'])
    addEventListener(sign, here, { passive: true });
  // After 30 seconds with nobody here Charlie holds still, eyes open, until
  // someone is; never during an upload, which moves until it is over.
  const alone = () => now.mode !== 'publish' && clock() - seen > 30;
  let resting = false; // whether the last drawing is that still one

  document.addEventListener('charlie', (e) => {
    here();
    const t = clock();
    const moment = e.detail;
    // The picker the hand is over, or the one the keyboard is on.
    const picker =
      document.querySelector('[data-aim]:hover') ?? document.activeElement?.closest('[data-aim]');
    if (moment === 'aim' && now.mode === 'rest' && picker) {
      aim = aiming(aimAt(picker, t));
      now = { mode: 'aim', at: t };
    } else if (moment === 'rest' && now.mode === 'aim') now = { mode: 'rest', at: t };
    else if (moment === 'hold') now = { mode: 'hold', at: t };
    else if (moment === 'start' && !(now.mode === 'publish' && now.online == null))
      now = { mode: 'publish', at: t };
    else if (moment === 'done') {
      // Online: the zap waits for the charge to be built, never rushed.
      if (now.mode !== 'publish') now = { mode: 'publish', at: t };
      now.online = Math.max(t, now.at + (CH_START - ENTER));
    } else if (moment === 'needs-you') now = { mode: 'worried', at: t };
    else if (moment === 'our-fault') now = { mode: 'sorry', at: t };
    else if (moment === 'reset') now = { mode: 'rest', at: t };
    // Charlie may stand on a new canvas now, which starts with the picture at
    // hand, so it is never empty.
    paint();
    draw();
  });

  // One frame: the drawing for this moment, and the gauge as charged as
  // Charlie is while you rub.
  const frame = (t) => {
    const posed = still || resting;
    if (now.mode === 'aim' && !resting) return perform('home', t, aim);
    if (now.mode === 'hold') return perform('home', posed ? 1 : t, held);
    if (now.mode === 'worried' || now.mode === 'sorry') {
      const s = state(now.mode);
      return s.draw(posed ? s.key : t - now.at, 'home');
    }
    if (now.mode === 'publish') {
      if (posed)
        return state(now.online == null ? 'publish' : 'live').draw(
          now.online == null ? CH_START + 1 : live.key,
          'home',
        );
      const T = publishT(t);
      if (T < PERIOD) return perform('home', T, publishAct);
      // The zap is done: Live! once, then back to rest.
      const s = T - PERIOD;
      if (s < 2.6) return live.draw(s, 'home');
      now = { mode: 'rest', at: t };
    }
    return perform('home', posed ? 1 : t, rub);
  };

  // Each frame is a picture painted on the canvas, never markup put in the
  // page. New markup makes the browser lay the page out again and look again
  // for what is under the pointer, 60 or 120 times a second, and the cursor
  // flickers over a link anywhere on the page. No CSS containment stops that;
  // a canvas has nothing to lay out.
  const picture = new Image();
  const paint = () => {
    const canvas = place();
    if (!canvas || !picture.complete) return;
    const side = picture.naturalWidth;
    if (canvas.width !== side || canvas.height !== side) canvas.width = canvas.height = side;
    const pen = canvas.getContext('2d');
    pen.clearRect(0, 0, side, side);
    pen.drawImage(picture, 0, 0);
  };
  picture.onload = paint;
  const svg = (drawing, side) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="${-FRAME} ${-FRAME} ${2 * FRAME} ${2 * FRAME}">${drawing}</svg>`;

  const draw = () => {
    resting = alone();
    const t = clock();
    const canvas = place();
    const gauge = document.getElementById('charge');
    if (canvas) {
      const side = Math.round(canvas.clientWidth * devicePixelRatio);
      picture.src = `data:image/svg+xml,${encodeURIComponent(svg(frame(t), side))}`;
    }
    if (gauge) {
      const c = chargeOf(you, t);
      const rubbing = !resting && now.mode === 'rest' && (c.level > 0.01 || c.hold != null);
      gauge.style.setProperty('--level', c.level.toFixed(3));
      gauge.classList.toggle('on', rubbing);
      gauge.setAttribute('aria-valuenow', String(Math.round(c.level * 100)));
    }
  };

  const onScreen = () => {
    const r = place()?.getBoundingClientRect();
    return r && r.bottom > 0 && r.top < innerHeight;
  };

  // Charlie is on a page that may stay open all day, so it moves on a budget:
  // 30 drawings a second, on a screen of any speed, and none while it is
  // scrolled out of sight or already holds still. (In a hidden tab the browser
  // stops the frames itself.)
  const PAUSE = 25; // and the wait for the screen's next frame makes it 33 ms
  const play = () => {
    if (picture.complete && onScreen() && !(resting && alone())) draw();
    setTimeout(requestAnimationFrame, PAUSE, play);
  };
  if (still) draw();
  else play();
})();
