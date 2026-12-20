import { useState } from 'react';
import { socials } from '../data/content';
import '../styles/challenge.css';

const stages = [
  {
    label: 'Set Transformer',
    caption:
      'Each frame has 46 player slots and one ball. A Set Transformer masks unused slots and pools the players by team into a 128-dimensional representation.',
  },
  {
    label: 'Temporal model',
    caption:
      'A temporal convolutional network looks roughly 20 seconds either side of a frame. Nine residual blocks use increasing dilations to connect a short touch to the surrounding play.',
  },
  {
    label: 'Decoding',
    caption:
      'The model scores possession states and changes of team. A four-state Viterbi decoder uses changing transition costs to choose a consistent sequence across frames.',
  },
];

const blue = '#064b9e',
  red = '#b01b46';
const range = (n) => Array.from({ length: n }, (_, i) => i);

function Pitch() {
  const players = [
    [14, 59],
    [36, 21],
    [32, 50],
    [34, 77],
    [41, 98],
    [64, 29],
    [64, 66],
    [73, 84],
    [86, 42],
    [94, 61],
    [97, 91],
  ];
  return (
    <g transform="translate(9 31)">
      <g fill="none" stroke="#89929c" strokeWidth="1.3">
        <path d="M0 0H190V118H0ZM95 0V118M0 27H25V91H0M190 27H165V91H190M0 44H9V74H0M190 44H181V74H190" />
        <circle cx="95" cy="59" r="17" />
      </g>
      {players.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4.25" fill={blue} />
      ))}
      {players.map(([x, y], i) => (
        <circle key={i} cx={190 - x} cy={119 - y + (i % 3) * 3} r="4.25" fill={red} />
      ))}
      <circle cx="71" cy="32" r="4.6" fill="#ffce27" stroke="#181820" strokeWidth="1.8" />
      <path d="M201 59H227m-6 -5 6 5-6 5" stroke="currentColor" fill="none" strokeWidth="2" />
      {range(14).map((row) =>
        range(7).map((col) => (
          <rect
            key={row + '-' + col}
            x={238 + col * 8}
            y={3 + row * 8}
            width="7.5"
            height="7.5"
            fill={(row + col) % 3 ? blue : red}
            opacity={row === 5 || row === 10 ? 0.035 : 0.14 + ((row * 43 + col * 37) % 11) * 0.07}
          />
        )),
      )}
    </g>
  );
}

// One receptive field, with the last four dilation levels shown.
function Temporal() {
  const pos = (row, i) => [160 + ((i - 2 ** row / 2 + 0.5) * 276) / 2 ** row, 16 + row * 37];
  return (
    <g>
      {range(5).map((row) => (
        <g key={row}>
          <path d={'M12 ' + (16 + row * 37) + 'h296'} stroke="#b5bdcc" strokeDasharray="2 4" />
          {range(2 ** row).map((i) => {
            const [x, y] = pos(row, i);
            return (
              <g key={i}>
                {row < 4 &&
                  [0, 1].map((side) => {
                    const [a, b] = pos(row + 1, i * 2 + side);
                    return (
                      <line
                        key={side}
                        x1={x}
                        y1={y}
                        x2={a}
                        y2={b}
                        stroke={blue}
                        strokeWidth="1.4"
                      />
                    );
                  })}
                <circle cx={x} cy={y} r="4.2" fill={blue} />
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
}

function Decoding() {
  const sequence = [0, 0, 2, 1, 1, 0];
  const coord = (i, state) => [147 + i * 31, 24 + state * 44];
  return (
    <g>
      <path fill={blue} d="M12 26H117V84H12Z" />
      <path fill={red} d="M78 26H94L100 84H84Z" />
      <path
        fill="#e1edff"
        stroke={blue}
        strokeWidth="2"
        d="M12 151H24C34 151 31 111 38 111S44 151 52 151H70C78 151 76 101 83 101S88 141 94 141S98 120 102 120S106 151 117 151Z"
      />
      {sequence.map((_, i) =>
        range(4).map((s) => {
          const [x, y] = coord(i, s);
          return (
            <g key={i + '-' + s}>
              {i > 0 &&
                range(4).map((prev) => {
                  const [a, b] = coord(i - 1, prev);
                  return (
                    <line
                      key={prev}
                      x1={a}
                      y1={b}
                      x2={x}
                      y2={y}
                      stroke="#dadee4"
                      strokeWidth=".8"
                    />
                  );
                })}
              <circle cx={x} cy={y} r="3" fill="#c6cbd3" />
            </g>
          );
        }),
      )}
      <polyline
        points={sequence.map((s, i) => coord(i, s).join(',')).join(' ')}
        fill="none"
        stroke="#15171c"
        strokeWidth="2.8"
      />
      {sequence.map((s, i) => (
        <circle
          key={i}
          cx={coord(i, s)[0]}
          cy={coord(i, s)[1]}
          r="5"
          fill={[blue, red, '#7c8797'][s]}
        />
      ))}
    </g>
  );
}

const diagrams = [Pitch, Temporal, Decoding];
function Link({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export default function Challenge({ project }) {
  const [selected, select] = useState(0);
  return (
    <div className="challenge">
      <div className="challenge-banner">
        <button
          type="button"
          className="replay-crest"
          aria-label="Replay the FC Barcelona crest repair"
        >
          <img src={project.media.src} alt="FC Barcelona" />
        </button>
        <div>
          <p>Innovation Challenge ongoing</p>
          <strong>We’re cooking something!</strong>
        </div>
      </div>
      <div className="project-measure">
        <section className="project-section">
          <h2>One Barça fan, two Madrid fans.</h2>
          <div className="prose">
            <p>
              I teamed up with{' '}
              <Link href="https://www.linkedin.com/in/mehdi-berrada-b685b1286/">Mehdi Berrada</Link>{' '}
              and{' '}
              <Link href="https://www.linkedin.com/in/adnane-el-yazid-226176241/fr/">
                Adnane El Yazid
              </Link>{' '}
              for my favourite hackathon so far.
            </p>
            <p>
              We ranked <strong>7th out of 759 teams</strong>. The{' '}
              <Link href="https://www.linkedin.com/company/barca-innovation-hub/">
                Barça Innovation Hub
              </Link>{' '}
              selected 20 teams for the Innovation Challenge, and Team DIMACodm is one of them.
            </p>
          </div>
        </section>
        <section className="project-section">
          <h2>Who has the ball?</h2>
          <p className="prose">
            A pass leaves one player’s foot before it reaches the next. Who has possession in
            between? We use player and ball tracking to follow possession across a match.
          </p>
        </section>
      </div>
      <figure className="challenge-model">
        <div role="group" aria-label="Explore the model, step by step">
          {diagrams.map((Diagram, i) => (
            <button
              type="button"
              key={stages[i].label}
              aria-pressed={i === selected}
              onClick={() => select(i)}
            >
              <svg viewBox="0 0 320 180" aria-hidden="true">
                <Diagram />
              </svg>
              <span>
                <small>0{i + 1}</small> {stages[i].label}
              </span>
            </button>
          ))}
        </div>
        <figcaption aria-live="polite">{stages[selected].caption}</figcaption>
      </figure>
      <div className="project-measure prose">
        <p>
          Curious about our approach?{' '}
          <Link href={socials.find((s) => s.label === 'LinkedIn').href}>DM me on LinkedIn ↗︎</Link>
        </p>
      </div>
    </div>
  );
}
