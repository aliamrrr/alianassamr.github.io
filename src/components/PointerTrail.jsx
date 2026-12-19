import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const lifetime = 155;
const maxPoints = 20;
export default function PointerTrail() {
  const line = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const fine = matchMedia('(hover:hover) and (pointer:fine)');
    const path = line.current;
    const points = [];
    let raf;
    function clear() {
      cancelAnimationFrame(raf);
      raf = null;
      points.length = 0;
      path.removeAttribute('d');
    }
    function draw(now) {
      raf = null;
      while (points.length && now - points[0].t > lifetime) points.shift();
      if (!points.length) return clear();
      path.setAttribute('d', 'M' + points.map(({ x, y }) => x + ' ' + y).join(' L'));
      path.style.opacity = 0.55 * Math.min(1, (points.at(-1).t + lifetime - now) / lifetime);
      raf = requestAnimationFrame(draw);
    }
    function trace(e) {
      if (!fine.matches || e.pointerType !== 'mouse' || e.target.closest('dialog,input,textarea'))
        return clear();
      const { clientX: x, clientY: y } = e;
      const last = points.at(-1);
      if (last && Math.hypot(x - last.x, y - last.y) > 120) points.length = 0;
      points.push({ x, y, t: performance.now() });
      if (points.length > maxPoints) points.shift();
      if (!raf) raf = requestAnimationFrame(draw);
    }
    window.addEventListener('pointermove', trace, { passive: true });
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('pointermove', trace);
      window.removeEventListener('blur', clear);
      clear();
    };
  }, [reduce]);
  return (
    <svg className="pointer-thread" aria-hidden="true">
      <path ref={line} />
    </svg>
  );
}
