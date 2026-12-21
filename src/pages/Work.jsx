import { useEffect, useRef, useState } from 'react';
import { asset } from '../utils/asset';
import { href } from '../hooks/useRoute';
import { profile, getProject } from '../data/content';
import WorkSound from '../components/WorkSound';
import TableQA from '../components/TableQA';

import Art from '../components/Artifacts';
const dot = (x, y, r = 3) => <circle cx={x} cy={y} r={r} fill="currentColor" stroke="none" />;
const symbols = {
  monitor: <path d="M5 7H43V34H5ZM24 35V41M14 41H34M10 24H16L21 15L27 27L32 20H38" />,
  agent: (
    <>
      <circle cx="11" cy="24" r="6" />
      <path d="M17 24h17M25 24L35 12M25 24L35 36" />
      <circle cx="38" cy="10" r="4" />
      <circle cx="38" cy="24" r="4" />
      <circle cx="38" cy="38" r="4" />
    </>
  ),
  test: <path d="M10 9h28v33H10zM18 5h12v7H18zM16 22l3 3 6-7M16 33l3 3 6-7M30 22h3M30 33h3" />,
  alerts: (
    <path d="M7 35H41L37 29V19A13 13 0 0 0 11 19V29ZM20 40Q24 46 28 40M24 2V6M4 19Q4 11 9 6M44 19Q44 11 39 6" />
  ),
  table: <path d="M6 10h36v28H6zM6 19.3h36M6 28.6h36M18 10v28M30 10v28" />,
  row: (
    <>
      <path d="M6 19.3h36v9.3H6z" fill="currentColor" />
      <path d="M6 10h36v28H6zM18 10v28M30 10v28" />
    </>
  ),
  col: (
    <>
      <path d="M18 10h12v28H18z" fill="currentColor" />
      <path d="M6 10h36v28H6zM6 19.3h36M6 28.6h36" />
    </>
  ),
  check: (
    <>
      <circle cx="24" cy="24" r="17" />
      <path d="M15 25l6 6 12-14" />
    </>
  ),
  film: (
    <>
      <path d="M5 10h38v28H5zM5 16h38M5 32h38M12 10v6M20 10v6M28 10v6M36 10v6M12 32v6M20 32v6M28 32v6M36 32v6" />
      <path d="M21 20l8 4-8 4z" fill="currentColor" />
    </>
  ),
  player: (
    <>
      <path d="M7 15V7h8M33 7h8v8M41 33v8h-8M15 41H7v-8M24 20v10M24 30l-5 8M24 30l5 8M16 24h16" />
      {dot(24, 14, 4)}
    </>
  ),
  line: (
    <>
      <path d="M7 31L18 26L30 27L41 32" />
      <path d="M7 14h34" strokeDasharray="4 5" />
      {dot(7, 31)}
      {dot(18, 26)}
      {dot(30, 27)}
      {dot(41, 32)}
    </>
  ),
  board: (
    <path d="M6 7h36v27H6zM15 43l5-9M33 43l-5-9M12 14l6 6M18 14l-6 6M17 28c9 0 8-11 17-11M30 13l4 4-4 4" />
  ),
  detect: (
    <>
      <path d="M5 15V6h10M33 6h10v9M5 33v9h10M43 33v9H33M11 30v-7l5-9h16l5 9v7zM11 23h26M15 30v4m18-4v4" />
      {dot(16, 26, 1.5)}
      {dot(32, 26, 1.5)}
    </>
  ),
  nano: (
    <>
      <rect x="10" y="10" width="28" height="28" />
      <path d="M17 17H31V31H17Z" />
      {[16, 24, 32].map((x) => (
        <path key={x} d={`M${x} 4v6m0 28v6M4 ${x}h6m28 0h6`} />
      ))}
    </>
  ),
  fast: (
    <>
      <path d="M6 36a20 20 0 1 1 36 0ZM24 29l11-12M10 19l3 2M24 10v4M14 13l3 4" />
      {dot(24, 29, 3.8)}
    </>
  ),
  relay: (
    <>
      <path d="M17 32a11 11 0 0 1 0-16M31 16a11 11 0 0 1 0 16M11 38a19 19 0 0 1 0-28M37 10a19 19 0 0 1 0 28M24 24v18" />
      {dot(24, 24, 4)}
    </>
  ),
};
const Symbol = ({ id }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.1"
    strokeLinejoin="round"
    strokeLinecap="round"
    aria-hidden="true"
  >
    {symbols[id]}
  </svg>
);

const jobs = [
  {
    slug: 'sopra',
    name: 'Sopra Steria Next',
    date: 'Now',
    role: 'AI Engineer',
    facts: [
      ['Since', 'October 2025'],
      ['Where', 'Nantes'],
      ['Team', 'AI × SmartOps'],
    ],
    story: getProject('sopra').summary,
    made: [
      ['test', 'Evaluate LLMs with Ragas'],
      ['monitor', 'Monitor platforms in Grafana'],
      ['alerts', 'Set usage alerts'],
      ['agent', 'Automate workflows'],
    ],
  },
  {
    slug: 'alten',
    name: 'ALTEN Labs',
    date: '2025',
    role: 'AI Research Intern, LLMs over tables',
    facts: [
      ['When', 'April to September 2025'],
      ['Where', 'Rennes'],
      ['With', 'Pierpaolo Goffredo, PhD'],
    ],
    story:
      'I studied how language models answer questions about the tables in sustainability reports, and how to check that the answer is right.',
    made: [
      ['table', 'Take a table'],
      ['row', 'Keep the right row'],
      ['col', 'Keep the right columns'],
      ['check', 'Check the answer'],
    ],
    media: 'table',
  },
  {
    slug: 'rbfa',
    name: 'Royal Belgian FA',
    date: '2025',
    role: 'AI Research Intern, computer vision',
    facts: [
      ['When', 'December 2024 to March 2025'],
      ['Where', 'Remote'],
      ['With', 'Max Goldsmith'],
    ],
    story:
      'I used computer vision to reconstruct defensive lines from match footage. The Belgian national team’s staff used these visuals to prepare for matches.',
    made: [
      ['film', 'Take match footage'],
      ['player', 'Find the players'],
      ['line', 'Draw the defensive line'],
      ['board', 'Prepare the next match'],
    ],
    media: '/media/rbfa-tactical-frame.jpg',
  },
  {
    slug: 'atos',
    name: 'Atos',
    date: '2024',
    role: 'AI Engineer Intern',
    facts: [
      ['When', 'June – September 2024 · 4 months'],
      ['Where', 'Bordeaux, Nouvelle-Aquitaine, France'],
      ['Mode', 'On-site'],
    ],
    story:
      'I built and integrated a vehicle detection model on a Jetson Nano, sending detections to an Intelligent Transport System in real time. With TensorRT, precision calibration and changes to the model architecture, I made inference 14× faster.',
    made: [
      ['detect', 'Detect vehicles'],
      ['nano', 'Run on Jetson Nano'],
      ['fast', 'Optimize with TensorRT'],
      ['relay', 'Send data to the ITS'],
    ],
  },
];

const logos = [
  '/sopra steria next logo.png',
  '/alten logo.svg',
  '/rbfa logo.png',
  '/atos-blue.png',
];
function CompanyLogo({ i }) {
  return <img className={'brand-art mark-' + i} src={asset(logos[i])} alt="" draggable="false" />;
}
const dates = ['Oct 2025 – Now', 'Apr – Sep 2025', 'Dec 2024 – Mar 2025', 'Jun – Sep 2024'];
const focus = ['AI evaluation & automation', 'Language models', 'Computer vision', 'Embedded AI'];
const colors = ['#f6531b', '#255bcf', '#b12f37', '#068fe9'];
const order = [3, 2, 1, 0];
const curve =
  'M-10 87 C68 40 95 70 150 70C215 70 288 132 320 79C343 33 267 37 301 78C337 126 391 43 450 43C561 43 582 135 750 90C828 69 863 29 906 70C942 108 871 123 887 75C898 42 1001 51 1050 51C1115 51 1161 78 1210 34';

function Thread({ target, reading }) {
  const rail = useRef(null),
    rider = useRef(null),
    position = useRef(0.515);
  useEffect(() => {
    if (reading) return;
    const line = rail.current,
      length = line.getTotalLength(),
      skater = rider.current;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const point = (t) => line.getPointAtLength(length * t);
    const start = position.current,
      since = performance.now();
    const goal = target ?? 0.515;
    const duration = 360 + Math.abs(goal - start) * 900;
    let frame;
    function roll(now) {
      const elapsed = now - since;
      const progress = reduced.matches ? 1 : Math.min(1, elapsed / duration);
      const idle = target === null && !reduced.matches && progress === 1;
      const t =
        start +
        ((goal - start) * (1 - Math.cos(progress * Math.PI))) / 2 +
        (idle ? 0.017 * Math.sin((elapsed - duration) * 0.0018) : 0);
      position.current = t;
      const a = point(t - 0.017),
        b = point(t + 0.017);
      const tilt = (Math.atan2((b.y - a.y) * 1.25, b.x - a.x) * 180) / Math.PI;
      skater.setAttribute(
        'transform',
        'translate(' + (a.x + b.x) / 2 + ' ' + (a.y + b.y) * 0.625 + ') rotate(' + tilt + ')',
      );
      if (progress < 1 || idle) frame = requestAnimationFrame(roll);
    }
    roll(since);
    return () => cancelAnimationFrame(frame);
  }, [target, reading]);
  return (
    <svg
      className="thread"
      viewBox="0 0 1200 187.5"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <g transform="scale(1 1.25)">
        <path
          ref={rail}
          d={curve}
          stroke="#212122"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={curve}
          pathLength="1"
          stroke="#1596ff"
          strokeDasharray=".21 1"
          strokeDashoffset="-.365"
          strokeWidth="2.8"
          vectorEffect="non-scaling-stroke"
        />
      </g>
      {!reading && (
        <g ref={rider}>
          <image href={asset('/scenes/skate.svg')} x="-77" y="-101.6" width="137" height="104.7" />
        </g>
      )}
    </svg>
  );
}

export default function Work() {
  const [active, setActive] = useState(null),
    [target, aim] = useState(null);
  const title = useRef(null),
    source = useRef(null);
  const job = jobs[active],
    p = job && getProject(job.slug);
  function close() {
    setActive(null);
    requestAnimationFrame(() => source.current?.focus({ preventScroll: true }));
  }
  useEffect(() => {
    if (active === null) return;
    title.current.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
    function keys(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') setActive((i) => (i + 3) % 4);
      if (e.key === 'ArrowLeft') setActive((i) => (i + 1) % 4);
    }
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, [active]);
  return (
    <section className={'journey' + (job ? ' reading' : '')}>
      <header hidden={!!job}>
        <h1>
          Wor<i>k</i>
          <span className="work-period">.</span>
        </h1>
        <div className="work-actions">
          <WorkSound reading={!!job} />
          <a
            className="script-link"
            target="_blank"
            rel="noopener noreferrer"
            href={profile.resume}
          >
            Full résumé
          </a>
        </div>
      </header>
      {job && (
        <article className="role-scene" key={active} aria-live="polite">
          <button className="dismiss" onClick={close} aria-label="Close experience">
            Close　×
          </button>
          <div className="role-copy">
            <CompanyLogo i={active} />
            <div className="role-meta">
              {dates[active]}　/　{job.facts[1][1]}
            </div>
            <h1 ref={title} tabIndex={-1}>
              {job.role}
            </h1>
            <p>
              {active === 3 ? (
                <>
                  I built a vehicle detector on a Jetson Nano and sent detections to a traffic
                  management system in real time. Tuning the model and calibrating precision in
                  TensorRT made inference <strong>14× faster.</strong>
                </>
              ) : (
                job.story
              )}
            </p>
            {p?.clickable && (
              <a className="script-link" href={href.project(job.slug)}>
                {active === 0 ? 'Explore my role' : 'Read the case study'}
              </a>
            )}
            <details>
              <summary>More details</summary>
              <p>{job.facts.map(([k, v]) => v).join(' · ')}</p>
              <ol>
                {job.made.map(([id, text]) => (
                  <li key={id}>
                    <Symbol id={id} />
                    {text}
                  </li>
                ))}
              </ol>
              {p?.quote && (
                <blockquote>
                  “{p.quote.text}” <cite>{p.quote.by}</cite>
                </blockquote>
              )}
            </details>
          </div>
          <div className="role-art">
            {active === 3 ? (
              <img
                className="speed-car"
                src={asset('/scenes/vehicle.svg')}
                alt="Vehicle detection on the Jetson Nano"
              />
            ) : job.media === 'table' ? (
              <TableQA variant="case" />
            ) : job.media ? (
              <img src={asset(job.media)} alt="Defensive lines reconstructed from match footage" />
            ) : (
              <Art i={active} />
            )}
          </div>
        </article>
      )}
      <div className="track" onPointerLeave={() => aim(null)}>
        <Thread target={target} reading={!!job} />
        {order.map((i, k) => (
          <button
            type="button"
            className="stop"
            key={i}
            style={{
              '--level': [70, 43, 90, 51][k],
              '--tilt': '0deg',
              '--time': -k * 1.35 + 's',
              '--accent': colors[i],
            }}
            aria-pressed={i === active}
            onPointerEnter={() => aim([0.074, 0.34, 0.515, 0.845][k])}
            onFocus={() => aim([0.074, 0.34, 0.515, 0.845][k])}
            onBlur={() => aim(null)}
            onClick={(e) => {
              source.current = e.currentTarget;
              aim(null);
              setActive(i);
            }}
          >
            <span className="souvenir">
              <CompanyLogo i={i} />
            </span>
            <span className="junction" aria-hidden="true" />
            <span className="caption">
              <span>{dates[i]}</span>
              <strong>{jobs[i].name}</strong>
              <span>{focus[i]}</span>
            </span>
          </button>
        ))}
      </div>
      {!job && <p className="explore">Select a stop to explore</p>}
    </section>
  );
}
