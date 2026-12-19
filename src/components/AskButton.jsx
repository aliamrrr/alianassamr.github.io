import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const palette = ['#70eac2', '#c9b4f8', '#7bdaf1', '#f580b6', '#d1ef77', '#f8b886', '#f18e88'];
const rows = 5;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// One continuous field. A moving, stepped edge clips both the mosaic and a
// second ink colour for the label, so no letter disappears into a pale tile.
function mosaic(button) {
  const canvas = button.querySelector('canvas'),
    ctx = canvas.getContext('2d');
  let frame,
    last = 0,
    mode = 'idle',
    row = 2,
    x = 0,
    seed = 0,
    age = 0,
    columns = 0;
  const edges = Array(rows).fill(1);
  const phases = Array.from({ length: rows }, () => Math.random() * Math.PI * 2);
  let tiles;
  function measure() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(button.clientWidth * dpr);
    canvas.height = Math.round(button.clientHeight * dpr);
    columns = Math.ceil(canvas.width / (canvas.height / rows));
    tiles = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: columns }, (_, c) =>
        c ? (c * 3 + r + Math.floor(Math.random() * 3)) % palette.length : r,
      ),
    );
    paint();
  }
  function paint() {
    const step = canvas.height / rows,
      outline = ['0 0'];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let r = 0; r < rows; r++) {
      const n = clamp(Math.round(edges[r]), 1, columns);
      const y = Math.round(r * step);
      for (let c = 0; c < n; c++) {
        ctx.fillStyle = palette[tiles[r][c]];
        ctx.fillRect(
          Math.round(c * step),
          y,
          Math.round((c + 1) * step) - Math.round(c * step),
          Math.round((r + 1) * step) - y,
        );
      }
      const edge = (100 * Math.round(n * step)) / canvas.width + '%';
      outline.push(edge + ' ' + r * 20 + '%', edge + ' ' + (r + 1) * 20 + '%');
    }
    button.style.setProperty('--mosaic', 'polygon(' + outline.join(',') + ',0 100%)');
  }
  function tick(now) {
    const dt = clamp(now - last, 1, 45);
    last = now;
    age += dt;
    const wave = mode === 'activate';
    const hovering = mode === 'hover';
    const slice = Math.floor(now / 128);
    for (let r = 0; r < rows; r++) {
      const distance = Math.abs(row - r);
      const noise = Math.sin(now * 0.009 + phases[r]) * 0.86 + Math.sin(now * 0.015 + r * 2) * 0.48;
      const crest = Math.max(0, 1 - distance / 3);
      const target = wave
        ? 1 + (columns + 1) * clamp((age - distance * 15) / 138, 0, 1)
        : hovering
          ? clamp(1.7 + (2.6 + 2.7 * x) * crest + noise, 1, columns * 0.6)
          : 1;
      edges[r] += (target - edges[r]) * (1 - Math.exp(-dt / (wave ? 21 : hovering ? 62 : 77)));
      if (slice !== seed && hovering && Math.random() < 0.66) {
        const index = Math.floor(Math.random() * Math.min(columns, Math.ceil(edges[r])));
        tiles[r][index] = (tiles[r][index] + 1 + Math.floor(Math.random() * 5)) % palette.length;
      }
    }
    seed = slice;
    const done = mode === 'idle' && edges.every((e) => e < 1.1);
    if (done) tiles.forEach((cells, i) => (cells[0] = i));
    paint();
    if (done) frame = null;
    else frame = requestAnimationFrame(tick);
  }
  function set(next) {
    if (mode !== next) {
      age = 0;
      mode = next;
    }
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  const observer = new ResizeObserver(measure);
  observer.observe(button);
  measure();
  return {
    hover(event) {
      if (mode === 'activate') return;
      if (event?.clientX != null) {
        const b = button.getBoundingClientRect();
        row = clamp(((event.clientY - b.y) * rows) / b.height - 0.5, 0, 4);
        x = clamp((event.clientX - b.x) / b.width, 0, 1);
      }
      set('hover');
    },
    leave() {
      if (mode !== 'activate') set('idle');
    },
    click() {
      set('activate');
    },
    reset() {
      set('idle');
    },
    destroy() {
      observer.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
export default function AskButton({ onClick }) {
  const ref = useRef(null),
    graphics = useRef(null),
    timer = useRef();
  const reduced = useReducedMotion();
  useEffect(() => {
    const display = mosaic(ref.current);
    graphics.current = display;
    const cancel = () => {
      clearTimeout(timer.current);
      display.reset();
    };
    window.addEventListener('hashchange', cancel);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener('hashchange', cancel);
      display.destroy();
    };
  }, []);
  function stop() {
    graphics.current?.leave();
  }
  function activate() {
    if (reduced) return onClick();
    clearTimeout(timer.current);
    graphics.current.click();
    timer.current = setTimeout(() => {
      onClick();
      graphics.current.reset();
    }, 235);
  }
  return (
    <button
      ref={ref}
      className="ask-link"
      aria-label="Ask AliLLM"
      onPointerMove={(e) => {
        if (!reduced && e.pointerType !== 'touch') graphics.current.hover(e);
      }}
      onPointerEnter={(e) => {
        if (!reduced && e.pointerType !== 'touch') graphics.current.hover(e);
      }}
      onFocus={(e) => {
        if (!reduced && e.currentTarget.matches(':focus-visible')) graphics.current.hover();
      }}
      onPointerLeave={stop}
      onBlur={stop}
      onClick={activate}
    >
      <canvas className="mosaic" aria-hidden="true" />
      <svg width="26" height="25" viewBox="0 0 26 25" aria-hidden="true">
        <path d="M12 1C4 1 1 4 1 11q0 7 7 9v4l6-4C28 20 29 1 12 1Z" fill="#20201f" />
        <path d="M7 10v2m5-2v2m5-2v2" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className="ask-name">Ask AliLLM</span>
    </button>
  );
}
