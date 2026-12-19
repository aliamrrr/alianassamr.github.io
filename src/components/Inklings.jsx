import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Flyer, birdScale } from './flight';
import { startFlock } from './flock';
import '../styles/birds.css';

export function Greeting() {
  const root = useRef(null);
  const [take, replay] = useState(0);
  useEffect(() => {
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          replay((t) => t + 1);
          watch.disconnect();
        }
      },
      { threshold: 0.7 },
    );
    watch.observe(root.current);
    return () => watch.disconnect();
  }, []);
  return (
    <button
      ref={root}
      aria-label="Hello! Replay the rescue"
      className="rescue"
      onClick={() => replay((t) => t + 1)}
    >
      Hello
      <span key={take} className={take ? 'story play' : 'story'}>
        <span className="sign">!</span>
      </span>
    </button>
  );
}

// The courier is mounted in the project link itself. This keeps the feet,
// bill and paper in the same frame of reference, including while zooming.
export function Courier({ paused, label, swallow = false }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const pause = useRef(paused);
  pause.current = paused;
  useEffect(() => {
    const holder = ref.current,
      canvas = holder.querySelector('canvas'),
      note = holder.querySelector('.pick-note');
    const side = swallow ? -1 : 1;
    const bird = new Flyer(
      canvas,
      swallow,
      birdScale(),
      side * Math.min(innerWidth * 0.36, 380),
      -Math.min(innerHeight * 0.18, 155),
    );
    const stance = () => ({ x: 0, y: 0 });
    let frame,
      previous = performance.now(),
      time = 0,
      angle = -12 * side,
      velocity = 0,
      resting = false;
    bird.fly(stance, 0, {
      duration: swallow ? 1770 : 1450,
      face: -side,
      arc: swallow ? 0.32 : 0.55,
    });
    function paint(now) {
      const fixed = reduced || pause.current;
      const dt = Math.max(0.001, Math.min(0.045, (now - previous) / 1000));
      previous = now;
      if (!fixed) time += dt * 1000;
      if (fixed && !resting) time = Math.max(time, bird.plan.end + 450);
      if (!resting || !fixed) {
        bird.render(time, dt, { carrying: true, still: fixed });
        const { x, y } = bird.bill;
        const progress = Math.min(1, Math.max(0, (time - bird.plan.end + 100) / 360));
        // A folded scrap opens from the exact tip of the beak, then settles.
        const unfold = progress * progress * (3 - 2 * progress);
        const target =
          side *
          (fixed
            ? 4
            : 4 + (1 - unfold) * (Math.sin(time * 0.023) * 8 - 21) + Math.sin(time * 0.003) * 1.25);
        velocity += ((target - angle) * 117 - velocity * 13) * dt;
        angle = fixed ? 4 * side : angle + velocity * dt;
        note.style.transform =
          'translate3d(' +
          (bird.x + x + side) +
          'px,' +
          (bird.y + y) +
          'px,0) rotate(' +
          angle +
          'deg) scale(' +
          (0.16 + 0.84 * unfold) +
          ',' +
          (0.55 + 0.45 * unfold) +
          ')';
        note.firstElementChild.style.opacity = unfold;
        const arrived = unfold === 1 ? 'yes' : 'no';
        if (holder.dataset.arrived !== arrived) holder.dataset.arrived = arrived;
        resting = fixed;
      }
      if (!reduced) frame = requestAnimationFrame(paint);
    }
    function resize() {
      bird.resize(birdScale());
      resting = false;
      if (reduced) paint(performance.now());
    }
    paint(previous);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [reduced, swallow]);
  return (
    <span className={swallow ? 'courier swallow' : 'courier'} ref={ref} aria-hidden="true">
      <canvas className="ink-bird" />
      <span className="pick-note">
        <span>
          {label}
          <i />
        </span>
      </span>
    </span>
  );
}

export function Birds({ page, hidden }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  // Both birds live inside their own links while the gallery is mounted.
  const touring = page !== 'fun' && !hidden && !reduced;
  useEffect(() => {
    if (touring) return startFlock(ref.current);
  }, [touring, page]);
  if (!touring) return null;
  return (
    <div className="flock" aria-hidden="true" ref={ref}>
      <canvas className="ink-bird" />
      <canvas className="ink-bird" />
    </div>
  );
}
