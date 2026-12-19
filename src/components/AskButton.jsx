import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { avatarInk } from './PointerTrail';

const inks = Object.values(avatarInk);
const random = (max) => Math.floor(Math.random() * max);
export default function AskButton({ onClick }) {
  const field = useRef(null);
  const timer = useRef(),
    opening = useRef();
  const reduced = useReducedMotion();
  function stop() {
    clearInterval(timer.current);
  }
  useEffect(() => {
    const cancel = () => {
      stop();
      clearTimeout(opening.current);
    };
    window.addEventListener('hashchange', cancel);
    return () => {
      cancel();
      window.removeEventListener('hashchange', cancel);
    };
  }, []);
  function scatter(click = false) {
    if (reduced) return;
    const { width, height } = field.current.getBoundingClientRect();
    const step = Math.max(4, Math.round(height / 7));
    const cols = Math.floor(width / step);
    if (!cols) return;
    let cells = [];
    function pick() {
      if (!cells.length) cells = Array.from({ length: cols * 7 }, (_, i) => i);
      const id = cells.splice(random(cells.length), 1)[0];
      return [id % cols, Math.floor(id / cols)];
    }
    for (const [index, pixel] of [...field.current.children].entries()) {
      for (const a of pixel.getAnimations()) a.cancel();
      const row = index % 4;
      const cell = () => {
        const [x, y] = pick();
        return {
          transform: 'translate(' + x * step + 'px,' + y * step + 'px)',
          opacity: y === 0 || y === 6 || x === 0 || x === cols - 1 ? 1 : 0.28,
        };
      };
      const end = cell();
      pixel.style.background = inks[row];
      pixel.style.width = step + 'px';
      pixel.animate(
        [
          { transform: 'translate(0,' + (row * height) / 4 + 'px)', opacity: 1 },
          { ...cell(), offset: 0.36 },
          { ...end, offset: 0.7 },
          { ...end, opacity: 0, transform: end.transform + ' scale(.1)' },
        ],
        {
          duration: click ? 430 : 580 + random(190),
          delay: random(click ? 30 : 155),
          easing: 'cubic-bezier(.25,.68,.39,1)',
        },
      );
    }
  }
  function start() {
    stop();
    scatter();
    if (!reduced) timer.current = setInterval(() => scatter(), 910);
  }
  return (
    <button
      className="ask-link"
      aria-label="Ask AliLLM"
      onMouseEnter={start}
      onMouseLeave={stop}
      onBlur={stop}
      onFocus={(e) => {
        if (e.currentTarget.matches(':focus-visible')) start();
      }}
      onClick={() => {
        stop();
        clearTimeout(opening.current);
        if (reduced) return onClick();
        scatter(true);
        opening.current = setTimeout(onClick, 220);
      }}
    >
      <span className="spark-field" ref={field} aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
      <svg width="26" height="25" viewBox="0 0 26 25" aria-hidden="true">
        <path d="M12 1C4 1 1 4 1 11q0 7 7 9v4l6-4C28 20 29 1 12 1Z" fill="#20201f" />
        <path d="M7 10v2m5-2v2m5-2v2" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className="ask-name">Ask AliLLM</span>
    </button>
  );
}
