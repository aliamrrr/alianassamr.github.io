import { useEffect, useRef } from 'react';

// Ink is confined to the paper. Keep native scrolling, selection and button events.
export default function PixelPaper() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current,
      board = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const live = new Map(),
      fixed = [];
    const style = getComputedStyle(board);
    const accent = style.getPropertyValue('--pencil').trim(),
      gold = style.getPropertyValue('--marker').trim();
    let w,
      h,
      unit,
      prev,
      frame,
      guide = 0,
      visited = false,
      inside = false;
    const noise = (a, b) => {
      const n = Math.sin(a * 172.84 + b * 73.26) * 12653.75;
      return n - Math.floor(n);
    };
    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      unit = w < 550 ? 10 : w < 960 ? 12 : 16;
      const dpi = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpi);
      canvas.height = Math.round(h * dpi);
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      canvas.style.setProperty('--pitch', unit + 'px');
      fixed.length = 0;
      live.clear();
      prev = null;
      const specks = [
        [0.034, 0.46, accent],
        [0.29, 0.085, gold],
        [0.65, 0.18, accent],
        [0.76, 0.91, gold],
        [0.94, 0.63, accent],
      ];
      for (const [x, y, color] of specks)
        fixed.push([Math.floor((w * x) / unit), Math.floor((h * y) / unit), color]);
      schedule();
    }
    function schedule() {
      if (!frame && inside) frame = requestAnimationFrame(render);
    }
    function dab(x, y, now, radius) {
      const u = Math.floor(x / unit),
        v = Math.floor(y / unit);
      for (let j = -radius; j <= radius; j++)
        for (let i = -radius; i <= radius; i++) {
          const col = u + i,
            row = v + j,
            d = Math.hypot(i, j),
            rnd = noise(col, row);
          if (
            col < 0 ||
            row < 0 ||
            col * unit >= w ||
            row * unit >= h ||
            d > radius + 0.2 ||
            (d > radius - 0.75 && rnd < 0.55)
          )
            continue;
          const k = row * 10000 + col,
            old = live.get(k);
          if (old && old.distance < d && now - old.born < 115) continue;
          const color = rnd > 0.79 && d > 1 ? gold : accent;
          const strength = (1 - (0.74 * d) / radius) * (0.28 + 0.56 * noise(row + 2, col));
          live.set(k, {
            col,
            row,
            distance: d,
            born: now,
            life: 650 + 540 * noise(row, col),
            color,
            strength,
          });
        }
    }
    function ink(x, y, now) {
      const length = prev ? Math.hypot(x - prev.x, y - prev.y) : 0;
      const steps = Math.max(1, Math.ceil(length / (unit * 0.68)));
      if (steps > 1 && now - prev.t < 140) {
        for (let n = 1; n < steps; n++)
          dab(prev.x + ((x - prev.x) * n) / steps, prev.y + ((y - prev.y) * n) / steps, now, 2);
      }
      dab(x, y, now, 2);
      prev = { x, y, t: now };
    }
    function tile(col, row, color, alpha) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(col * unit + 1, row * unit + 1, unit - 1, unit - 1);
    }
    function render(now) {
      frame = 0;
      if (!inside) return;
      ctx.clearRect(0, 0, w, h);
      for (const [x, y, c] of fixed) tile(x, y, c, 0.38);
      if (guide) {
        const t = Math.max(0, (now - guide) / 1350);
        if (t >= 1 || reduced.matches) {
          guide = 0;
          prev = null;
        } else if (now > guide) {
          const x = w * (0.78 - 0.24 * t),
            y = h * (0.123 + 0.052 * Math.sin(t * 4.1));
          ink(x, y, now);
        }
      }
      for (const [k, p] of live) {
        const age = (now - p.born) / p.life;
        if (age >= 1) {
          live.delete(k);
          continue;
        }
        tile(p.col, p.row, p.color, p.strength * (1 - age) ** 1.35);
      }
      if (live.size || guide) schedule();
    }
    function event(e) {
      if (!inside || reduced.matches || e.isPrimary === false) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left,
        y = e.clientY - r.top;
      const now = performance.now();
      if (guide) {
        guide = 0;
        prev = null;
      }
      if (e.type === 'pointerdown') {
        prev = null;
        dab(x, y, now, 4);
      }
      ink(x, y, now);
      schedule();
    }
    function end() {
      prev = null;
    }
    function focus(e) {
      if (!e.target.matches('button:focus-visible') || reduced.matches) return;
      const b = e.target.getBoundingClientRect(),
        c = canvas.getBoundingClientRect();
      dab(b.x + b.width / 2 - c.x, b.y + b.height * 0.4 - c.y, performance.now(), 4);
      schedule();
    }
    function change() {
      if (reduced.matches) {
        guide = 0;
        live.clear();
        prev = null;
        schedule();
      }
    }
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      inside = entry.isIntersecting;
      if (!inside) {
        prev = null;
        live.clear();
        guide = 0;
        return;
      }
      if (!visited && !reduced.matches) {
        guide = performance.now() + 350;
        visited = true;
      }
      schedule();
    });
    resize();
    io.observe(board);
    const events = {
      pointermove: event,
      pointerdown: event,
      pointerleave: end,
      pointercancel: end,
      pointerup: end,
      focusin: focus,
    };
    for (const [key, fn] of Object.entries(events))
      board.addEventListener(key, fn, { passive: true });
    reduced.addEventListener('change', change);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      reduced.removeEventListener('change', change);
      for (const [key, fn] of Object.entries(events)) board.removeEventListener(key, fn);
    };
  }, []);
  return <canvas ref={ref} className="pixel-paper" aria-hidden="true" />;
}
