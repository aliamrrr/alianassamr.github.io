import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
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

// Common joints keep both silhouettes aligned at the feet and the beak.
function Bird({ swift }) {
  return (
    <div className="ink-bird">
      <svg viewBox="0 0 64 48">
        <g className="feathers">
          <path d="M22 35l-1 7h-5m14-8 1 8h-5" fill="none" />
          {swift ? (
            <>
              <path className="fan" fill="currentColor" d="M34 28Q48 25 61 14L50 29L62 36L35 33Z" />
              <path d="M6 27Q11 19 18 18C29 16 32 27 47 28Q30 46 12 33Z" />
              <path fill="currentColor" d="M2 27L9 24Q17 12 28 21L41 27L23 29Q15 25 2 27Z" />
              <path d="M19 30Q16 34 12 32" stroke="var(--ink-color)" />
              <path className="pinion" d="M24 28Q32 17 51 18L41 24H46Q34 34 26 32" />
              <path d="M31 27L39 23M34 29L40 26" strokeWidth="1.25" />
            </>
          ) : (
            <>
              <path className="fan" fill="currentColor" d="M37 24l21-10-6 10 5 1-16 7Z" />
              <path d="M8 24Q9 9 23 10Q38 11 44 31C32 45 9 40 8 24Z" />
              <path fill="currentColor" d="M3 23L9 21Q14 5 28 12L33 17Q23 19 20 24L12 26Z" />
              <path d="M19 11L17 6M22 11L24 5M14 30L18 29" fill="none" />
              <path className="pinion" d="M25 25Q32 17 48 28L44 29L47 33Q31 38 25 28Z" />
              <path d="M31 28l9 3M35 26l5 2" strokeWidth="1.5" />
            </>
          )}
          <circle
            className="bird-eye"
            cx="16"
            cy={swift ? 22 : 18}
            r="1.95"
            stroke="none"
            fill="var(--plumage)"
          />
        </g>
        <path
          className="tweet"
          d="M3 17l-5-3m9-1L5 8M2 21H-4"
          stroke="var(--ink-color)"
          fill="none"
        />
      </svg>
    </div>
  );
}

export function Birds({ page, hidden }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!hidden && !reduced) return startFlock(ref.current);
  }, [hidden, reduced, page]);
  if (hidden || reduced) return null;
  return (
    <div className={'flock' + (page === 'fun' ? ' nocturnal' : '')} aria-hidden="true" ref={ref}>
      <Bird swift />
      <Bird />
    </div>
  );
}
