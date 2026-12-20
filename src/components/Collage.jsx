import { asset } from '../utils/asset';
import { Postgres } from './Souvenirs';
import { useLayoutEffect, useRef } from 'react';
import { startScene } from './elastic';

// Label, sprite, desktop and mobile centres & sizes, angle, collision radius.
const items = [
  ['Leather football', 0, [9, 15, 11.3], [13, 13, 22], -12, 0.43],
  ['Eiffel Tower', 'eiffel', [28, 22, 12.6], [38, 23, 23], 9, 0.39],
  ['Word embeddings', 'embedding', [61, 19, 13.8], [79, 19, 27], -4, 0.45],
  ['PostgreSQL trips table', 'postgres', [84, 16, 11], [15, 33, 23], 8, 0.47],
  ['Bab Mansour in Meknès', 4, [9, 51, 10.9], [15, 72, 22], -10, 0.41],
  ['Sticker MacBook', 9, [89, 52, 13.2], [82, 77, 25], -9, 0.47],
  ['Hackathon pass', 11, [23, 78, 10.5], [35, 84, 18], -17, 0.44],
  ['Munich stadium', 10, [46, 83, 13.5], [53, 71, 23], -4, 0.42],
  ['Mint tea', 16, [84, 83, 8.4], [61, 89, 13], 10, 0.43],
  ['Neural network', 'nodes', [66, 72, 6.9], [84, 36, 12], -8, 0.45],
  ['Return key', 14, [44, 12, 5.6], [52, 10, 11], -4, 0.49],
  ['Voice message', 'note', [18, 35, 5.5], [65, 30, 10], -11, 0.38],
  ['Git branches', 'branch', [73, 35, 3.8], [13, 88, 8], 13, 0.42],
];
// Illustrative embedding projection. The same geometry is reused in the profile.
const clouds = [
  [69, 94, 32, 14, -0.52, '#1c5ccd'],
  [157, 55, 34, 13, 0.44, '#ec4d19'],
  [132, 141, 34, 14, -0.34, '#058676'],
];
export function Embedding() {
  return (
    <svg
      className="diagram vectors"
      viewBox="0 0 220 202"
      aria-hidden="true"
      strokeLinejoin="round"
    >
      <g fill="none" stroke="#a4acb5" strokeWidth=".8" opacity=".8">
        {Array.from({ length: 6 }, (_, i) => (
          <path
            key={i}
            d={
              'M' +
              (15 + i * 19) +
              ' ' +
              (149 + i * 9) +
              'l92 -44M' +
              (15 + i * 18.4) +
              ' ' +
              (149 - i * 8.8) +
              'l95 45'
            }
          />
        ))}
      </g>
      <g stroke="#252932" fill="none" strokeWidth="2.1" strokeLinecap="round">
        <path d="M107 13V105L10 151M100 22L107 11L114 22M17 139L9 152L24 153M107 105L207 152L191 153M207 152L200 139" />
      </g>
      <g stroke="#50555b" strokeWidth="1.25" fill="none" strokeDasharray="4 4">
        <path d="M69 94V135L158 95V55M132 141V181L158 168M107 57L158 81" />
      </g>
      {clouds.map(([x, y, a, b, r, color], k) => (
        <g
          key={color}
          fill={color}
          transform={'translate(' + x + ' ' + y + ') rotate(' + r * 57.3 + ')'}
        >
          <ellipse
            rx={a + 6}
            ry={b + 6}
            fillOpacity=".06"
            stroke={color}
            strokeOpacity=".6"
            strokeDasharray="3 4"
          />
          {Array.from({ length: 33 }, (_, i) => {
            const t = i * 2.39996 + k,
              d = Math.sqrt(i / 32);
            return (
              <circle
                key={i}
                cx={a * Math.cos(t) * d}
                cy={b * Math.sin(t) * d}
                r={i % 4 === 0 ? 2.9 : 2.05}
                opacity={0.48 + (i % 6) * 0.1}
              />
            );
          })}
        </g>
      ))}
      <g className="direction" stroke="#171819" fill="none" strokeWidth="2.4" strokeLinecap="round">
        <path d="M107 105L158 55L144 58M158 55L155 69" />
        <circle cx="107" cy="105" r="3" fill="#171819" />
        <circle cx="158" cy="55" r="5" strokeWidth="2" fill="#fff" />
      </g>
      <g fill="#131623" fontFamily="Inter Variable" fontSize="18" fontWeight="700">
        <text x="156" y="22">
          v
          <tspan dy="4" fontSize="13">
            i
          </tspan>
        </text>
        <text x="4" y="173">
          e₁
        </text>
        <text x="197" y="173">
          e₂
        </text>
        <text x="78" y="23">
          e₃
        </text>
      </g>
    </svg>
  );
}
export function Token({ id }) {
  if (id === 'eiffel')
    return (
      <img
        data-cut="eiffel"
        src={asset('/avatars/eiffel.svg')}
        alt=""
        draggable="false"
        style={{ display: 'block', width: '100%', height: '100%' }}
      />
    );
  if (id === 'embedding') return <Embedding />;
  if (id === 'postgres') return <Postgres />;
  if (typeof id === 'number' && id >= 9) {
    const i = id - 9;
    return (
      <span
        aria-hidden="true"
        className="cut lab"
        data-cut={id}
        style={{ backgroundPosition: ((i % 4) * 100) / 3 + '% ' + Math.floor(i / 4) * 100 + '%' }}
      />
    );
  }
  if (id === 'branch')
    return (
      <svg
        className="diagram"
        viewBox="0 0 90 90"
        fill="white"
        stroke="#181d17"
        strokeWidth="4"
        strokeLinecap="round"
      >
        <path d="M20 14Q23 43 20 74M21 57C22 34 68 61 67 21" fill="none" />
        <circle cx="20" cy="14" r="9" />
        <circle cx="21" cy="74" r="9" fill="#fd8e46" />
        <circle cx="67" cy="22" r="9" fill="#fbdd52" />
      </svg>
    );
  if (id === 'nodes')
    return (
      <svg
        className="diagram"
        viewBox="0 0 104 90"
        stroke="#282c32"
        fill="#fff"
        strokeWidth="1.9"
        strokeLinejoin="round"
      >
        <path
          d="M11 22Q29 19 50 9L93 22L49 45L93 67L48 81L11 66L50 9L93 67M11 22L49 45L11 66M11 22L48 81L93 22"
          fill="none"
        />
        {[
          [11, 22],
          [11, 66],
          [50, 9],
          [48, 81],
          [93, 22],
          [93, 67],
          [49, 45],
        ].map(([x, y], i) => (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            className={i === 6 ? 'network-hub' : undefined}
            rx="6.8"
            ry="7.5"
            fill={i === 6 ? '#ffc93b' : i > 3 ? '#97d1ca' : '#fff'}
          />
        ))}
      </svg>
    );
  if (id === 'note')
    return (
      <svg
        className="diagram"
        viewBox="0 0 122 90"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="#0f735e"
        fill="none"
      >
        <path
          d="M7 26Q8 14 25 14L96 16Q116 16 115 34L113 50Q113 65 96 65L41 66L23 80L24 65Q5 65 6 49Z"
          fill="#e1f7e9"
          strokeWidth="3"
        />
        {[8, 21, 30, 13, 28, 21, 11, 26, 10].map((h, i) => (
          <path key={i} d={'M' + (26 + i * 8) + ' ' + (41 - h / 2) + 'v' + h} strokeWidth="4" />
        ))}
      </svg>
    );

  return (
    <span
      className="cut"
      data-cut={id}
      aria-hidden="true"
      style={{ backgroundPosition: (id % 3) * 50 + '% ' + Math.floor(id / 3) * 50 + '%' }}
    />
  );
}

// Five seams out of one pentagon: enough to read as a football, even at the size of a full stop.
const spoke = (i, r) => {
  const a = ((i * 72 - 90) * Math.PI) / 180;
  return [(50 + r * Math.cos(a)).toFixed(1), (50 + r * Math.sin(a)).toFixed(1)];
};
const patch = (i) =>
  [
    [-11, 36],
    [11, 36],
    [14, 60],
    [-14, 60],
  ]
    .map(([d, r]) => {
      const a = ((i * 72 - 90 + d * 1.25) * Math.PI) / 180;
      return (50 + r * Math.cos(a)).toFixed(1) + ' ' + (50 + r * Math.sin(a)).toFixed(1);
    })
    .join('L');
function Marble() {
  return (
    <svg className="marble" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill="#ff4b24" />
      <g className="skin" clipPath="url(#marble-edge)">
        <path
          d={'M' + [0, 1, 2, 3, 4].map((i) => spoke(i, 17).join(' ')).join('L') + 'Z'}
          fill="#a3210a"
        />
        <path d={[0, 1, 2, 3, 4].map((i) => 'M' + patch(i) + 'Z').join('')} fill="#a3210a" />
        <path
          d={[0, 1, 2, 3, 4]
            .map((i) => 'M' + spoke(i, 17).join(' ') + 'L' + spoke(i, 37).join(' '))
            .join('')}
          stroke="#a3210a"
          strokeWidth="3"
          fill="none"
        />
      </g>
      <circle cx="50" cy="50" r="50" fill="url(#marble-light)" />
    </svg>
  );
}

// The dot of the exclamation mark carries the gravity of the page. Pull it and let go:
// it falls, lands on the line, and everything else follows. It only comes back when you shoot it.
function GravityMark({ gravity, engine }) {
  const ref = useRef(null),
    gesture = useRef(null);
  function moveDot(x, y, k = 1) {
    ref.current.querySelector('.planet').style.transform =
      'translate3d(' + x + 'px,' + y + 'px,0) scale(' + k + ')';
  }
  function fire(x = 0, y = 0) {
    if (gravity) {
      engine.current.recall();
      return;
    }
    const box = ref.current.closest('.sky').getBoundingClientRect(),
      over = box.bottom + 48 - innerHeight; // room to draw the line back
    if (over > 1)
      window.scrollBy({
        top: over,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    engine.current.drop({ x, y });
    moveDot(0, 0);
  }
  function start(e) {
    if (!e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!gravity) e.currentTarget.classList.add('aiming');
    gesture.current = { x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0, dy: 0 };
  }
  function aim(e) {
    const g = gesture.current;
    if (!g || e.pointerId !== g.id || gravity) return;
    g.dx = Math.tanh((e.clientX - g.x) / 140) * 46;
    g.dy = Math.tanh((e.clientY - g.y) / 135) * 103;
    engine.current.lean(-g.dx * 0.25);
    const el = e.currentTarget;
    el.style.setProperty('--stretch', Math.max(0.7, 1 + g.dy * 0.003));
    el.querySelector('.tether').setAttribute(
      'd',
      'M0 0 Q' + g.dx * 0.15 + ' ' + g.dy * 0.76 + ' ' + g.dx + ' ' + g.dy,
    );
    moveDot(g.dx, g.dy, 1.08);
  }
  function release(e) {
    const g = gesture.current;
    if (!g || e.pointerId !== g.id) return;
    gesture.current = null;
    const el = e.currentTarget;
    el.classList.remove('aiming');
    el.style.removeProperty('--stretch');
    el.querySelector('.tether').removeAttribute('d');
    if (e.type === 'pointerup') fire(g.dx, g.dy);
    else moveDot(0, 0);
  }
  return (
    <button
      type="button"
      className="bang"
      ref={ref}
      aria-label="Gravity"
      aria-pressed={gravity}
      title={gravity ? 'Shoot the dot back' : 'Drop the dot'}
      onPointerDown={start}
      onPointerMove={aim}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onClick={(e) => {
        if (e.detail === 0) fire();
      }}
    >
      <svg className="stem" viewBox="0 0 266 716" aria-hidden="true">
        <path
          d="M114 486L75 73Q73 47 87.5 23.5Q102 0 133 0Q165 0 178.5 23.5Q192 47 190 73L151 486Z"
          fill="currentColor"
        />
      </svg>
      <span className="axis" aria-hidden="true">
        <svg className="trace">
          <path className="tether" />
        </svg>
        <svg className="gap" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" />
        </svg>
        <span className="planet">
          <Marble />
          <svg className="orbit-line" viewBox="0 0 64 64" fill="none">
            <g transform="rotate(-28 32 32)">
              <path
                d="M18 25C-7 29-3 43 32 42S73 28 46 25"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx="7" cy="37" r="3.9" fill="currentColor" />
            </g>
          </svg>
        </span>
      </span>
      <span className="ink-note" aria-hidden="true">
        <span>{gravity ? 'Aim here' : 'Drop it!'}</span>
        <svg
          viewBox="0 0 70 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 38C15 49 40 42 39 31C38 21 24 31 33 36C47 43 62 25 64 5M55 14L64 4L68 16" />
        </svg>
      </span>
    </button>
  );
}

const Letters = ({ children }) =>
  [...children].map((c, i) =>
    c === ' ' ? (
      ' '
    ) : (
      <span className="ltr" key={i}>
        {c}
      </span>
    ),
  );
export default function Collage({ gravity, toggle }) {
  const host = useRef(null),
    engine = useRef(null),
    dropped = useRef(gravity);
  useLayoutEffect(() => {
    engine.current = startScene(host.current, items, { dropped, onChange: toggle });
    return () => engine.current.stop();
  }, []);
  return (
    <section className="sky" ref={host} aria-label="Ali’s floating collection">
      <svg width="0" height="0" className="defs" aria-hidden="true">
        <defs>
          <clipPath id="marble-edge">
            <circle cx="50" cy="50" r="50" />
          </clipPath>
          <radialGradient id="marble-light" cx=".36" cy=".28" r=".82">
            <stop stopColor="#fff" stopOpacity=".5" />
            <stop offset=".22" stopColor="#fff" stopOpacity=".1" />
            <stop offset=".6" stopColor="#7d1300" stopOpacity="0" />
            <stop offset="1" stopColor="#5e0d00" stopOpacity=".5" />
          </radialGradient>
        </defs>
      </svg>
      <h1 aria-label="Yo! I’m Ali Anass">
        <Letters>Yo</Letters>
        <GravityMark gravity={gravity} engine={engine} /> <Letters>I’m</Letters> <br />
        <Letters>Ali Anass</Letters>
      </h1>
      {items.map(([name, id]) => (
        <button
          type="button"
          className="relic"
          key={name}
          title={name}
          aria-label={'Move or throw ' + name}
        >
          <Token id={id} />
        </button>
      ))}
      <svg className="filament" preserveAspectRatio="none">
        <path className="aim" />
        <path className="strand" />
        <circle cx="4" r="3.6" />
        <circle cx="99.65%" r="3.6" />
        <circle className="shock" r="0" />
        <path className="pull" tabIndex="0" role="button" aria-label="Pluck the elastic line" />
      </svg>
      <button
        type="button"
        className="dot-ball"
        hidden
        title="Pull me down, then let go"
        aria-label="Shoot the dot back to float the collection again"
      >
        <Marble />
      </button>
      <span className="ball-note" aria-hidden="true">
        <svg
          viewBox="0 0 44 40"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M41 33C23 37 12 26 13 5M5 14L13 4L21 13" />
        </svg>
        <span>Pull & release</span>
      </span>
    </section>
  );
}
