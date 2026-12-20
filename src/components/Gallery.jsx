import { useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { funItems } from '../data/content';
import { Courier } from './Inklings';
import Preview from './Preview';

const picks = {
  '#/work/catchball': { label: 'My pick', description: 'My pick. Read the CatchBall case study.' },
  '#/work/zoo-ops': {
    label: 'Mine too!',
    description: 'Mine too! Explore Zoo Ops.',
    swallow: true,
  },
};

function Cover({ item }) {
  if (item.cover === 'dimacodm')
    return (
      <div className="team-print" aria-hidden="true">
        <img src={item.src} alt="" draggable="false" />
        <span>Team <strong>DIMACodm</strong></span>
        <small>{item.title}</small>
      </div>
    );
  if (item.title === 'Sma3ni')
    return (
      <div className="soundprint">
        <svg viewBox="0 0 300 200" aria-hidden="true">
          {Array.from({ length: 43 }, (_, i) => (
            <path
              key={i}
              d={`M-12 ${70 + i * 2} C90 ${-188 + i * 10} 190 ${368 - i * 9} 312 ${65 + i * 2}`}
            />
          ))}
        </svg>
        <b>Sma3ni</b>
      </div>
    );
  return <img className={item.fit} alt="" src={item.poster || item.src} draggable="false" />;
}

// Animate only transforms, without rendering React or measuring layout on each frame.
function useReel(ref, paused) {
  const phase = useRef(0);
  useLayoutEffect(() => {
    const stage = ref.current,
      frames = [...stage.children];
    let raf, previous;
    const tilt = () =>
      innerHeight < 591 && innerWidth > innerHeight ? 0.17 : innerWidth < 380 ? 0.24 : 0.5;
    function paint(time) {
      if (previous !== undefined) phase.current += Math.min(50, time - previous) * 0.000095;
      previous = time;
      const slope = tilt();
      frames.forEach((frame, i) => {
        const angle = phase.current + (2 * Math.PI * i) / frames.length;
        const x = Math.cos(angle),
          y = Math.sin(angle);
        frame.style.transform = 'translate3d(' + x * 50 + '%, ' + (y - slope * x) * 50 + '%, 0)';
      });
      if (!paused) raf = requestAnimationFrame(paint);
    }
    function stop() {
      cancelAnimationFrame(raf);
      previous = undefined;
    }
    paint(0);
    stop();
    if (paused) return;
    const observer = new IntersectionObserver(([entry]) => {
      stop();
      if (entry.isIntersecting) raf = requestAnimationFrame(paint);
    });
    observer.observe(stage);
    return () => {
      stop();
      observer.disconnect();
    };
  }, [ref, paused]);
}

export default function Gallery() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(null);
  const [preview, setPreview] = useState(null);
  const [still, setStill] = useState(false);
  const selected = funItems[active];
  useReel(ref, reduced || still || !!selected || !!preview);
  return (
    <section className="cinema" data-paused={still} aria-label="Just for fun">
      <h1 className="reel-title">
        <span key={active}>{selected?.title || 'Just for fun'}</span>
      </h1>
      <div
        ref={ref}
        className={'reel' + (selected ? ' inspecting' : '')}
        onMouseLeave={() => setActive(null)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setActive(null);
        }}
      >
        {funItems.map((item, i) => {
          const featured = picks[item.href];
          const Tag = item.href ? 'a' : 'button';
          return (
            <div
              className={'exposure' + (featured ? ' featured' : '') + (active === i ? ' lit' : '')}
              key={item.title}
            >
              <Tag
                className={'negative' + (item.title === 'Next Radio' ? ' radio' : '')}
                aria-label={item.title}
                aria-description={featured?.description}
                onPointerDown={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                {...(item.href ? { href: item.href } : { onClick: () => setPreview(item) })}
              >
                {featured ? (
                  <>
                    <span className="pick-photo">
                      <Cover item={item} />
                    </span>
                    <Courier
                      paused={still || !!preview}
                      label={featured.label}
                      swallow={featured.swallow}
                    />
                  </>
                ) : (
                  <Cover item={item} />
                )}
              </Tag>
            </div>
          );
        })}
      </div>
      <div className="reel-info">
        <div>
          <p>
            Hover to preview
            <br />
            Click to explore
          </p>
          <p className="touch-copy">Tap to explore</p>
          {!reduced && (
            <button onClick={() => setStill((v) => !v)}>{still ? 'Play' : 'Pause'}</button>
          )}
        </div>

        <p key={active} className="reel-caption">
          {selected?.description}
        </p>
      </div>
      <Preview
        popup={preview}
        close={() => {
          setPreview(null);
          setActive(null);
        }}
      />
    </section>
  );
}
