import { Flyer, birdScale } from './flight';
import { perches } from './perches';

const random = (list) => list[Math.floor(Math.random() * list.length)];
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function startFlock(root) {
  const birds = Array.from(
    root.children,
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
    next = last + 75,
    sign,
    attention,
    focus,
    focusAt,
    paused = false;
  let dangerUntil = 0,
    flightReady = 0,
    recall = 0;

  // Never freeze a bird in the air if the last usable surface went away.
  function depart(b, now, i) {
    if (!b.anchor) return;
    b.anchor = null;
    b.fly(() => ({ x: i ? innerWidth + 90 : -90, y: Math.max(90, innerHeight * 0.28) }), now);
  }
  function visit(b, spot, now, i, face) {
    if (!spot) return depart(b, now, i);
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
    if (sign || paused || event.pointerType === 'touch') return;
    const el = event.target.closest('.brick,.stop,.keepsake,.relic,.cast-grid button');
    if (el && el.contains(event.relatedTarget)) return;
    focus = el;
    focusAt = performance.now() + 220;
  }
  function notice(event) {
    const now = performance.now();
    attention = { x: event.clientX, y: event.clientY };
    if (sign || paused || now < dangerUntil || !birds.every((b) => b.landed)) return;
    if (!birds.some((b) => Math.hypot(b.x - attention.x, b.y - attention.y - 10) < 25)) return;
    dangerUntil = now + 1600;
    focus = null;
    tour(now);
  }
  function call(event) {
    if (sign || paused || event.target.closest('button,a,dialog,input,textarea,.relic,.pull'))
      return;
    const now = performance.now();
    if (now < recall) return;
    recall = now + 680;
    tour(now, { near: { x: event.clientX, y: event.clientY } });
  }
  // During the rescue, the swallow pulls the tip and the sparrow braces the
  // base. Their destinations are calculated from the actual rotating letter.
  function help(event) {
    if (event.animationName !== 'topple' || birds.length !== 2) return;
    const letter = event.target;
    sign = letter;
    focus = null;
    const now = performance.now();
    const tip = () => {
      const r = letter.parentElement.getBoundingClientRect();
      const a = ((parseFloat(getComputedStyle(letter).rotate) || 0) * Math.PI) / 180;
      return {
        x: r.x + r.width * 0.5 + Math.sin(a) * r.height * 0.69 - 36 * birds[0].scale,
        y: r.y + r.height * (0.84 - Math.cos(a) * 0.69) + 25 * birds[0].scale,
      };
    };
    const base = () => {
      const r = letter.parentElement.getBoundingClientRect();
      return {
        x: r.right + Math.max(r.height * 0.34, 36) + Math.max(0, tip().x - r.right) * 0.78,
        y: r.y + r.height * 0.95,
      };
    };
    birds.forEach((b) => {
      b.anchor = letter;
    });
    birds[0].fly(tip, now, { duration: 1250, face: 1, arc: 0.55 });
    birds[1].fly(base, now, { delay: 110, duration: 1020, face: -1, arc: 0.65 });
  }
  function release(event) {
    if (!sign || event.target !== sign) return;
    sign = null;
    next = 0;
  }
  function resize() {
    birds.forEach((b) => b.resize(birdScale()));
    next = performance.now() + 180;
  }
  function scroll() {
    focus = null;
    next = performance.now() + 220;
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const dt = Math.max(0.001, Math.min(0.045, (now - last) / 1000));
    last = now;
    if (sign && !sign.isConnected) {
      sign = null;
      next = 0;
    }
    const suspend = !!document.querySelector('dialog[open]');
    if (suspend !== paused) {
      paused = suspend;
      root.hidden = paused;
      if (!paused) next = 0;
    }
    if (paused) return;
    if (!sign) {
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
        attention: sign ? null : attention,
        listen: !!i && birds[0].landed,
        hover: !!sign,
      });
    });
  }
  const events = {
    pointerover: watch,
    pointermove: notice,
    pointerdown: call,
    animationstart: help,
    animationend: release,
    animationcancel: release,
    resize,
    scroll,
  };
  for (const [name, fn] of Object.entries(events))
    window.addEventListener(name, fn, { passive: true });
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    for (const [name, fn] of Object.entries(events)) window.removeEventListener(name, fn);
  };
}
