import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { funItems } from '../data/content';
import { asset } from '../utils/asset';
import { href } from '../hooks/useRoute';
import Art from './Artifacts';
import Preview from './Preview';

const side = (slug) => funItems.find((item) => item.href === href.project(slug));
const extra = (name) => funItems.find((item) => item.title === name);
const job = (slug, title, description, art) => ({
  title,
  description,
  art,
  href: href.project(slug),
});
const works = [
  side('zoo-ops'),
  job(
    'atos',
    'Atos',
    'Real-time vehicle detection on a Jetson Nano, with 14× faster inference.',
    3,
  ),
  { ...extra('This portfolio + AliLLM'), title: 'AliLLM', href: href.home },
  side('codmai'),
  { ...side('sma3ni'), wave: true },
  { ...side('catchball'), title: 'CatchBall' },
  {
    ...job(
      'rbfa',
      'Royal Belgian FA',
      'Match footage turned into tactical insights for Belgium’s national team.',
    ),
    src: asset('/media/rbfa-tactical-frame.jpg'),
  },
  job(
    'alten',
    'ALTEN Labs',
    'Teaching language models to read complex tables in sustainability reports.',
    1,
  ),
  side('taible'),
  job(
    'sopra',
    'Sopra Steria Next',
    'LLM evaluation, platform monitoring and AI workflows for clients.',
    0,
  ),
  extra('Mbappé sentiment'),
  { ...extra('Next Radio'), radio: true },
];

function Cover({ item }) {
  if (item.art != null)
    return (
      <div className={'print print-' + item.art}>
        <Art i={item.art} />
        {item.art === 0 && <b>AI Evals</b>}
      </div>
    );
  if (item.wave)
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
  return <img alt="" src={item.poster || item.src} draggable="false" />;
}

// Animate only transforms, without rendering React or measuring layout on each frame.
function useReel(ref, paused) {
  const phase = useRef(0);
  useEffect(() => {
    const stage = ref.current,
      frames = [...stage.children];
    let raf, previous;
    function paint(time) {
      if (previous !== undefined) phase.current += Math.min(50, time - previous) * 0.000095;
      previous = time;
      frames.forEach((frame, i) => {
        const angle = phase.current + (2 * Math.PI * i) / frames.length;
        const x = Math.cos(angle),
          y = Math.sin(angle);
        frame.style.transform = 'translate3d(' + x * 50 + '%, ' + (y - 0.5 * x) * 50 + '%, 0)';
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
  const selected = works[active];
  useReel(ref, reduced || still || !!selected || !!preview);
  const scroll = () =>
    document
      .getElementById('experience')
      .scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
  return (
    <section className="cinema" aria-label="Selected works">
      <h1 className="reel-title">
        <span key={active}>{selected?.title || 'Selected works'}</span>
      </h1>
      <div
        ref={ref}
        className={'reel' + (selected ? ' inspecting' : '')}
        onMouseLeave={() => setActive(null)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setActive(null);
        }}
      >
        {works.map((item, i) => {
          const Tag = item.href ? 'a' : 'button';
          return (
            <div className={'exposure' + (active === i ? ' lit' : '')} key={item.title}>
              <Tag
                className={'negative' + (item.radio ? ' radio' : '')}
                aria-label={item.title}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                {...(item.href ? { href: item.href } : { onClick: () => setPreview(item) })}
              >
                <Cover item={item} />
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
        <button className="jobs-link" onClick={scroll}>
          Experience ↓
        </button>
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
