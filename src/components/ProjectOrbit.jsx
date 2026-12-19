import { useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { funItems } from '../data/content';

const hues = ['#b64822', '#235ec4', '#34733e', '#8050b4'];
const short = {
  'This portfolio + AliLLM': 'AliLLM',
  'Mbappé sentiment': 'Mbappé',
  'RL × robotics': 'CatchBall',
  'Huawei Tech Arena': 'Huawei',
  'Airbus Digital Challenge': 'Airbus',
};
const names = funItems.map((item) => short[item.title] || item.title);
// Alternate photography and interfaces as they cross the foreground.
const order = [
  'Zoo Ops',
  'RL × robotics',
  'Airbus Digital Challenge',
  'CodmAI',
  'Mbappé sentiment',
  'Huawei Tech Arena',
  'This portfolio + AliLLM',
  'Taible',
  'Next Radio',
  'Sma3ni',
];
const reel = funItems
  .map((_, i) => i)
  .sort((a, b) => order.indexOf(funItems[a].title) - order.indexOf(funItems[b].title));
const marks = { 'Zoo Ops': 0, CodmAI: 1, Taible: 3 };
function Flag({ label, hue }) {
  return (
    <span aria-hidden="true" className="orbit-tag" style={{ '--hue': hues[hue] }}>
      <svg width="23" height="24" viewBox="0 0 23 24">
        <path
          d="M1.5 1.5 21 12l-9 1.5L8.7 22Z"
          fill="currentColor"
          stroke="white"
          strokeLinejoin="round"
          strokeWidth="1.7"
        />
      </svg>
      <span>{label}</span>
    </span>
  );
}

export default function ProjectOrbit({ open, blocked }) {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false),
    [active, setActive] = useState(null);
  const stage = useRef(null),
    phase = useRef(0);
  const stopped = blocked || paused || active !== null || reduced;
  useLayoutEffect(() => {
    const root = stage.current,
      cards = [...root.querySelectorAll('.orbit-slot')];
    const flags = cards.map((card) => card.querySelector('.orbit-tag'));
    let w = root.clientWidth,
      h = root.clientHeight;
    let frame,
      then = 0,
      visible = true;
    const draw = () => {
      const portrait = w / h < 1.17;
      const rx = w * (portrait ? 0.339 : 0.387),
        ry = h * (portrait ? 0.388 : 0.342);
      cards.forEach((card, j) => {
        const angle = (2 * Math.PI * j) / cards.length + phase.current + 2.6;
        const x = Math.cos(angle),
          z = Math.sin(angle);
        const scale = portrait ? 0.94 + 0.065 * z : 0.91 + 0.14 * z;
        card.style.transform =
          'translate3d(' +
          rx * x +
          'px,' +
          (ry * z - h * x * (portrait ? 0.052 : 0.098)) +
          'px,0) translate(-50%,-50%) scale(' +
          scale +
          ')';
        card.style.zIndex = Math.round(100 + z * 85);
        const flag = flags[j];
        if (flag) {
          const side = x > 0 ? -1 : 1;
          let up = z > 0 ? -1 : 1;
          // When passing close to the headline, tuck the name against
          // the outer edge and point the nib back towards the image.
          const flank = Math.abs(x) > 0.72;
          const shallow = w / h > 1.82;
          const outward = portrait && flank;
          if (outward) up = z > 0 ? 1 : -1;
          flag.style.left = 50 + side * (outward ? -32 : portrait ? 15 : Math.abs(x) * 38) + '%';
          flag.style.top = 50 + up * (outward ? 32 : flank ? 9 : shallow ? -5 : 30) + '%';
          flag.style.setProperty('--dx', side);
          flag.style.setProperty('--dy', up);
          flag.style.setProperty('--zoom', 1 / scale);
        }
      });
    };
    function step(t) {
      if (!visible || stopped) return;
      if (then) phase.current += (Math.min(t - then, 48) * 2 * Math.PI) / 105000;
      then = t;
      draw();
      frame = requestAnimationFrame(step);
    }
    draw();
    const resize = new ResizeObserver(([entry]) => {
      w = entry.contentRect.width;
      h = entry.contentRect.height;
      draw();
    });
    resize.observe(root);
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      then = 0;
      if (visible && !stopped) frame = requestAnimationFrame(step);
    });
    watcher.observe(root);
    return () => {
      resize.disconnect();
      watcher.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [stopped, active]);

  return (
    <section className="fun-show" aria-label="Explore projects">
      <div ref={stage} className={'fun-orbit' + (active !== null ? ' inspecting' : '')}>
        <div className="orbit-core">
          <h1 className={active !== null ? 'resting' : ''}>
            Just for<span>Fun</span>
            <svg viewBox="0 0 260 30" aria-hidden="true">
              <path d="M4 23C70 6 172 1 255 12Q148 7 63 26" />
            </svg>
          </h1>
          {active !== null && (
            <div key={active} className="orbit-focus">
              <strong>{names[active]}</strong>
              <p>{funItems[active].description}</p>
            </div>
          )}
        </div>
        {reel.map((i, j) => {
          const item = funItems[i],
            Tag = item.href ? 'a' : 'button';
          return (
            <div
              key={item.title}
              className={'orbit-slot' + (active === i ? ' picked' : '')}
              style={{ '--delay': j * 31 + 'ms' }}
            >
              <Tag
                className="orbit-shot"
                aria-label={item.title}
                {...(item.href ? { href: item.href } : { onClick: () => open(item) })}
                onFocus={(e) => {
                  if (e.currentTarget.matches(':focus-visible')) setActive(i);
                }}
                onBlur={() => setActive(null)}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setActive(i);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse') setActive(null);
                }}
              >
                <img
                  draggable={false}
                  src={item.poster || item.src}
                  alt=""
                  className={'scene-' + names[i].toLowerCase()}
                />
              </Tag>
              {(marks[item.title] != null || active === i) && (
                <Flag label={names[i]} hue={marks[item.title] ?? j % 4} />
              )}
            </div>
          );
        })}
      </div>
      <div className="orbit-actions">
        <a
          href="#project-index"
          onClick={(e) => {
            e.preventDefault();
            const node = document.getElementById('project-index');
            node.querySelector('button').focus({ preventScroll: true });
            node.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
          }}
        >
          View all {funItems.length} projects{' '}
          <svg
            width="16"
            height="20"
            viewBox="0 0 16 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="M8 2v15M2 11l6 6 6-6" />
          </svg>
        </a>
        {!reduced && (
          <button
            aria-label={paused ? 'Play orbit' : 'Pause orbit'}
            onClick={() => setPaused((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
              <path d={paused ? 'M4 2L16 9 4 16Z' : 'M4 3H7V15H4ZM11 3H14V15H11Z'} />
            </svg>
          </button>
        )}
      </div>
    </section>
  );
}
