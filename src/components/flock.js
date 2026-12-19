import { Flyer, birdScale } from './flight';

const selectors =
  '.ltr,.paperboard,.snapshot,.negative,.brand-art,.journey h1,.hero-headline,.rescue,.brick,.cast-grid button,.case h1';
const visible = (el) => {
  const box = el.getBoundingClientRect();
  return box.width > 0 && box.top > 112 && box.top < innerHeight - 8 && !el.closest('.featured');
};
// Inline text rectangles include ascenders and leading. Measure the drawn ink
// once per glyph, then follow that location, even when the heading moves.
const glyphs = new WeakMap();
function glyphTop(el, rect) {
  const cached = glyphs.get(el);
  if (cached && cached.w === rect.width && cached.h === rect.height) return cached;
  const font = getComputedStyle(el);
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const size = Math.ceil(rect.height * 2);
  ctx.canvas.width = size;
  ctx.canvas.height = size;
  ctx.font = font.fontWeight + ' ' + font.fontSize + ' ' + font.fontFamily;
  const metrics = ctx.measureText(el.textContent);
  const baseline =
    (rect.height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) * 0.5;
  ctx.fillText(el.textContent, 0, baseline);
  const pixels = ctx.getImageData(0, 0, size, size).data;
  let first = -1,
    x = 0,
    n = 0;
  const columns = [];
  for (let y = 0; y < size && (first < 0 || y < first + 3); y++) {
    for (let col = 0; col < size; col++) {
      if (pixels[(size * y + col) * 4 + 3] < 128) continue;
      if (first < 0) first = y;
      columns[col] = (columns[col] || 0) + 1;
    }
  }
  // On a Y, the midpoint between its two tips would be thin air.
  let best = 0;
  for (let col = 0; col < columns.length; col++) {
    if (!columns[col]) continue;
    const start = col;
    while (columns[col]) col++;
    if (col - start > best) {
      best = col - start;
      x = (start + col) * 0.5;
      n = 1;
    }
  }
  const top = {
    x: n ? x : rect.width * 0.5,
    y: first < 0 ? rect.height * 0.19 : first,
    w: rect.width,
    h: rect.height,
  };
  glyphs.set(el, top);
  return top;
}
function perch(el, ratio) {
  const r = el.getBoundingClientRect();
  if (el.matches('.ltr')) {
    const ink = glyphTop(el, r);
    return { x: r.left + ink.x, y: r.top + ink.y };
  }
  const inset = el.matches('.ltr,.rescue,.hero-headline,.journey h1') ? 0.14 : 0;
  const x = Math.min(innerWidth - 22, Math.max(22, r.x + r.width * ratio));
  return { x, y: r.top + r.height * inset };
}
function pair(birds, target, now) {
  birds.forEach((b, i) => {
    const ratio = target.matches('.ltr') ? 0.5 : i ? 0.82 : 0.18;
    b.anchor = target;
    b.fly(() => perch(target, ratio), now, { delay: i * 165, face: i ? -1 : 1 });
  });
}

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
  const fun = root.classList.contains('nocturnal');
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
  function tour(now) {
    let spots = [...document.querySelectorAll(selectors)].filter(visible);
    if (!spots.length) {
      next = now + 270;
      return;
    }
    if (fun) {
      const featured = document.querySelector('.featured .negative')?.getBoundingClientRect();
      if (featured)
        spots = spots.filter((el) => {
          const p = perch(el, 0.5);
          return (
            Math.abs(p.x - featured.x - featured.width * 0.5) > featured.width * 0.72 ||
            Math.abs(p.y - featured.y) > 49
          );
        });
      if (!spots.length) {
        next = now + 300;
        return;
      }
    }
    const chosen = spots.find((el) => el.matches('.exposure.lit .negative'));
    if (chosen) {
      if (birds[0].anchor !== chosen) pair(birds, chosen, now);
      next = now + 6000;
      return;
    }
    const pick = (b) => {
      const fresh = spots.filter((el) => el !== b.anchor);
      const pool = fresh.length ? fresh : spots;
      return pool[Math.floor(Math.random() * pool.length)];
    };
    const lead = pick(birds[0]);
    if (lead.getBoundingClientRect().width > 106 && Math.random() < 0.42) {
      pair(birds, lead, now);
    } else {
      birds.forEach((b, i) => {
        const el = i ? pick(b) : lead;
        if (!el) return;
        const ratio = el.matches('.ltr') ? 0.5 : 0.23 + Math.random() * 0.54;
        const stop = () => perch(el, ratio);
        const { x, y } = stop();
        spots = spots.filter((other) => {
          const q = perch(other, 0.5);
          return other !== el && Math.hypot(x - q.x, y - q.y) > 62;
        });
        b.anchor = el;
        b.fly(stop, now, { delay: i * 190, face: x < innerWidth * 0.5 ? 1 : -1 });
      });
    }
    next = now + 4200 + Math.random() * 3700;
  }
  function watch(event) {
    if (sign || paused || event.pointerType === 'touch') return;
    const el = event.target.closest('.negative,.brick,.stop,.keepsake,.relic');
    if (el && el.contains(event.relatedTarget)) return;
    focus = el && visible(el) ? el : null;
    focusAt = performance.now() + 240;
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
    const x = Math.max(58, Math.min(innerWidth - 58, event.clientX));
    const y = Math.max(132, Math.min(innerHeight - 12, event.clientY + 2));
    birds.forEach((b, i) => {
      b.anchor = null;
      const nearby = [...document.querySelectorAll(selectors)]
        .filter(visible)
        .map((el) => ({ el, stop: perch(el, i ? 0.8 : 0.2) }))
        .sort(
          (a, b) => Math.hypot(a.stop.x - x, a.stop.y - y) - Math.hypot(b.stop.x - x, b.stop.y - y),
        );
      const target = nearby.find(
        ({ stop }) =>
          !i ||
          Math.hypot(stop.x - birds[0].plan?.getPoint().x, stop.y - birds[0].plan?.getPoint().y) >
            46,
      );
      if (target) {
        b.anchor = target.el;
        b.fly(() => perch(target.el, i ? 0.8 : 0.2), now, { delay: i * 196, face: i ? -1 : 1 });
      }
    });
    next = now + 3200;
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
        x: r.right + Math.max(r.height * 0.34, 25) + Math.max(0, tip().x - r.right) * 0.78,
        y: r.y + r.height * 0.89,
      };
    };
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
    const suspend = !!document.querySelector('dialog[open],.cinema[data-paused="true"]');
    if (suspend !== paused) {
      paused = suspend;
      root.hidden = paused;
      if (!paused) next = 0;
    }
    if (paused) return;
    if (!sign) {
      if (focus && now > focusAt && now > flightReady) {
        if (focus.isConnected && visible(focus)) {
          const target = focus.querySelector('.brand-art,.charm') || focus;
          pair(birds, target, now);
          next = now + 3900;
          flightReady = now + 920;
        }
        focus = null;
      }
      if (now > next) tour(now);
    }
    birds.forEach((b, i) => {
      if (!b.plan) return;
      // Keep a free-flying swallow away from the sparrow's address label.
      if (!sign && fun && b.landed && b.anchor?.matches('.negative') && !b.anchor.closest('.lit')) {
        const box = b.anchor.getBoundingClientRect();
        if (box.top < 108) next = Math.min(next, now + 55);
      }
      b.render(now, dt, {
        attention: sign ? null : attention,
        listen: !!i && birds[0].landed,
        hover: !!sign && !i,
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
