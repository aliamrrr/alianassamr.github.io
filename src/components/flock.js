import { Flyer, birdScale } from './flight';
import { repairQueue } from './repairs';
import { perches } from './perches';

const random = (list) => list[Math.floor(Math.random() * list.length)];
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function startFlock(root) {
  const birds = Array.from(
    root.querySelectorAll('canvas'),
    (canvas, i) =>
      new Flyer(
        canvas,
        i === 0,
        birdScale(),
        i ? innerWidth + 55 : -55,
        Math.max(145, innerHeight * (i ? 0.46 : 0.31)),
      ),
  );
  let frame,
    last = performance.now(),
    next = last + 375,
    repair,
    attention,
    focus,
    focusAt,
    paused = false;
  const request = repairQueue(root, birds);
  let dangerUntil = 0,
    flightReady = last + 325,
    recall = 0;

  // Never freeze a bird in the air if the last usable surface went away.
  function depart(b, now, i) {
    if (!b.anchor && !b.plan) return;
    if (!b.anchor && b.departing) return;
    b.departing = true;
    b.anchor = null;
    b.fly(() => ({ x: i ? innerWidth + 90 : -90, y: Math.max(90, innerHeight * 0.28) }), now);
  }
  function visit(b, spot, now, i, face) {
    if (!spot) return depart(b, now, i);
    b.departing = false;
    if (b.anchor === spot.el && b.landed && distance(spot, b) < 9) return;
    b.anchor = spot.el;
    let lastPoint = spot;
    b.fly(
      () => {
        if (spot.el.isConnected && !spot.el.closest('.held') && spot.el.getClientRects().length) {
          const point = spot.read();
          if (point && Number.isFinite(point.x + point.y)) return (lastPoint = point);
        }
        b.lost = true;
        return lastPoint;
      },
      now,
      { delay: i * 165, face },
    );
  }
  function tour(now, { target, near } = {}) {
    const spots = perches();
    const local = target ? spots.filter((s) => target.contains(s.el)) : spots;
    if (target && !local.length) return;
    const pick = (pool, b) => {
      if (near) return pool.sort((a, c) => distance(a, near) - distance(c, near))[0];
      const fresh = pool.filter((s) => s.el !== b.anchor);
      return random(fresh.length ? fresh : pool);
    };
    const first = target ? local[0] : pick(local, birds[0]);
    const gap = birdScale() * 88;
    const available = spots.filter((p) => distance(first, p) > gap);
    const same = available.find((p) => p.el === first.el);
    const second = (target || Math.random() < 0.42) && same ? same : pick(available, birds[1]);
    const face = first && second ? (first.x < second.x ? 1 : -1) : 1;
    visit(birds[0], first, now, 0, face);
    visit(birds[1], second, now, 1, -face);
    next = now + (!first ? 440 : target ? 3900 : near ? 3200 : 4200 + Math.random() * 3700);
  }
  function watch(event) {
    if (repair || paused || event.pointerType === 'touch') return;
    const el = event.target.closest('.brick,.stop,.keepsake,.relic,.cast-grid button');
    if (el && el.contains(event.relatedTarget)) return;
    focus = el;
    focusAt = performance.now() + 220;
  }
  function notice(event) {
    const now = performance.now();
    attention = { x: event.clientX, y: event.clientY };
    if (repair || paused || now < dangerUntil || !birds.every((b) => b.landed)) return;
    if (!birds.some((b) => Math.hypot(b.x - attention.x, b.y - attention.y - 10) < 25)) return;
    dangerUntil = now + 1600;
    focus = null;
    tour(now);
  }
  function call(event) {
    if (repair || paused || event.target.closest('button,a,dialog,input,textarea,.relic,.pull'))
      return;
    const now = performance.now();
    if (now < recall) return;
    recall = now + 680;
    tour(now, { near: { x: event.clientX, y: event.clientY } });
  }
  function finish() {
    repair?.clear();
    repair = null;
    next = 0;
  }
  function replay(event) {
    if (paused) return;
    const trigger = event.target.closest('.rescue,.replay-crest');
    if (!trigger) return;
    finish();
    focus = null;
    repair = request(performance.now(), trigger.matches('.rescue') ? 'hello' : 'crest');
  }
  function resize() {
    if (repair) finish();
    birds.forEach((b) => b.resize(birdScale()));
    next = performance.now() + 180;
  }
  function scroll() {
    focus = null;
    flightReady = performance.now() + 220;
    next = flightReady;
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const dt = Math.max(0.001, Math.min(0.045, (now - last) / 1000));
    last = now;
    const suspend = !!document.querySelector('dialog[open]');
    if (suspend !== paused) {
      if (suspend) finish();
      paused = suspend;
      root.hidden = paused;
      if (!paused) next = 0;
    }
    if (paused) return;
    if (repair && !repair.advance(now)) finish();
    if (!repair && now > flightReady && !focus) {
      repair = request(now);
      if (repair) focus = null;
    }
    if (!repair) {
      if (focus && now > focusAt && now > flightReady) {
        if (focus.isConnected) {
          tour(now, { target: focus });
          flightReady = now + 920;
        }
        focus = null;
      }
      if (now > next || birds.some((b) => b.lost || (b.anchor && !b.anchor.isConnected))) {
        for (const b of birds) {
          if (b.lost || (b.anchor && !b.anchor.isConnected)) b.landed = false;
          b.lost = false;
        }
        tour(now);
      }
    }
    birds.forEach((b, i) => {
      if (!b.plan) return;
      b.render(now, dt, {
        attention: repair ? null : attention,
        listen: !!i && birds[0].landed,
        hover: !!repair,
      });
    });
    repair?.draw();
  }
  const events = {
    pointerover: watch,
    pointermove: notice,
    pointerdown: call,
    click: replay,
    resize,
    scroll,
  };
  for (const [name, fn] of Object.entries(events))
    window.addEventListener(name, fn, { passive: true });
  frame = requestAnimationFrame(tick);
  return () => {
    finish();
    cancelAnimationFrame(frame);
    // React can reuse the overlay on navigation while a dialog is closing.
    root.hidden = false;
    for (const [name, fn] of Object.entries(events)) window.removeEventListener(name, fn);
  };
}
