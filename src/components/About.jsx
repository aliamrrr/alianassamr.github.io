import { useState, useEffect, useRef } from 'react';
import { asset } from '../utils/asset';
import { makeIllustration } from './birdArt';
import PixelPaper from './PixelPaper';
import { Token } from './Collage';

const intro = {
  title: 'A bit about me',
  photo: 'portrait.jpg',
  alt: 'Ali Anass Amradouch',
  text: (
    <>
      I grew up in <b>Meknès, Morocco</b> and now live in <b>Nantes, France</b>. I’m an AI engineer
      at Sopra Steria Next.
    </>
  ),
};
const memories = [
  {
    id: 4,
    name: 'Morocco',
    title: 'Where I grew up',
    token: 4,
    text: (
      <>
        I’m from <b>Meknès, Morocco.</b> That blue and green arch floating above my name is Bab
        Mansour, one of the gates of my hometown.
      </>
    ),
  },
  {
    id: 'eiffel',
    name: 'France',
    title: 'From Meknès to Nantes',
    token: 16,
    text: (
      <>
        I grew up in Meknès and now live in <b>Nantes, France.</b> One thing I brought with me from
        Morocco is my love of mint tea.
      </>
    ),
  },
  {
    id: 'embedding',
    name: 'Curiosity',
    title: 'Always curious',
    photo: 'devoxx-morocco.jpg',
    alt: 'Devoxx Morocco',
    text: (
      <>
        I keep up with <b>AI research</b> by reading papers and trying new models. I’m especially
        curious about how they represent meaning.
      </>
    ),
  },
  {
    id: 11,
    name: 'Hackathons',
    title: 'Give me a weekend',
    photo: 'paris-ai-hackathon.jpg',
    alt: 'At the Paris AI Hackathon',
    text: (
      <>
        I love <b>hackathons.</b> My favourite part is when a wild idea turns into something the
        whole team can finally try.
      </>
    ),
  },
  {
    id: 0,
    name: 'Football',
    title: 'A little obsessed',
    photo: 'stadium-allianz-arena.jpg',
    alt: 'A match day in Munich',
    text: (
      <>
        I like football. <b>A lot.</b> I’ll watch the match, then watch it again to see what
        happened away from the ball.
      </>
    ),
  },
];

// Illustration, memory, coordinates on a 1336 × 698 board, size, paper and angle.
const tiles = [
  [4, 0, 96, 109, 94, 'mint', 0],
  [16, 0, 190, 203, 67, 'sand', 0],
  ['tower', 1, 325, 52, 76, 'sea', 5],
  [1, 2, 576, 84, 51, '', 10],
  ['brain', 2, 818, 60, 69, 'mint', 0],
  [9, 3, 1081, 92, 90, 'rose', 0],
  ['cmd', 2, 1011, 182, 70, 'sea', 0],
  ['love', 4, 1218, 265, 61, '', 7],
  [0, 4, 1125, 400, 94, 'mint', 0],
  [10, 4, 1054, 494, 71, 'sea', 0],
  ['trophy', 3, 837, 564, 83, 'rose', -6],
  ['zap', 2, 696, 504, 56, '', 7],
  [11, 3, 469, 569, 83, 'sand', 0],
  [6, 1, 293, 510, 68, 'mint', 4],
  [5, 1, 91, 403, 86, 'sea', -4],
  ['star', 3, 177, 497, 63, 'rose', 6],
];
const symbols = [4, 'tower', 'brain', 'trophy', 0];

function Emblem({ art }) {
  return typeof art === 'number' ? (
    <Token id={art} />
  ) : (
    <img alt="" draggable="false" src={asset('/scenes/' + art + '.svg')} />
  );
}

// The beak stays at the tile corner even as the wings and body change pose.
function Carrier({ right }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current,
      draw = makeIllustration(canvas, right, 0.69);
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let frame;
    function paint(t) {
      const phase = t * 0.029 + (right ? 1.4 : 0);
      const tip = draw({
        dir: right ? -1 : 1,
        bodyY: 0,
        turn: 0,
        open: 1,
        tuck: 1,
        glide: 0.16,
        tail: 0,
        phase: still.matches ? 4.7 : phase,
        look: 0,
        eye: 1,
        brake: 0,
        chirp: 0,
        pitch: -6,
        bank: 0,
      });
      canvas.style.transform = 'translate(' + (-48.3 - tip.x) + 'px,' + (-60.72 - tip.y) + 'px)';
      if (!still.matches) frame = requestAnimationFrame(paint);
    }
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) paint(performance.now());
    });
    io.observe(canvas);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [right]);
  return <canvas aria-hidden="true" ref={ref} className={right ? 'porter right' : 'porter'} />;
}

export default function About() {
  const [active, show] = useState(null);
  const board = useRef(null),
    close = useRef(null),
    origin = useRef(null),
    timer = useRef();
  const item = memories[active] ?? intro;
  const open = active !== null;
  const cancel = () => clearTimeout(timer.current);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const io = new IntersectionObserver(([entry]) =>
      board.current?.classList.toggle('has-carriers', entry.isIntersecting),
    );
    io.observe(board.current);
    return () => {
      io.disconnect();
      board.current?.classList.remove('has-carriers');
    };
  }, [open]);
  function select(i, el, focus) {
    cancel();
    origin.current = el;
    show(i);
    if (focus) requestAnimationFrame(() => close.current?.focus({ preventScroll: true }));
  }
  function reset() {
    cancel();
    show(null);
    requestAnimationFrame(() => origin.current?.focus({ preventScroll: true }));
  }
  return (
    <section
      className="keepsakes"
      tabIndex="-1"
      id="about"
      aria-label="About me"
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') reset();
      }}
    >
      <div ref={board} className={'paperboard album' + (open ? ' assembled' : '')}>
        <PixelPaper />
        <div className="patches">
          {tiles.map(([art, id, x, y, size, bg, angle], i) => {
            const col = i % 4,
              row = Math.floor(i / 4);
            return (
              <button
                type="button"
                className={'patch ' + bg}
                key={art}
                aria-label={memories[id].name}
                disabled={open}
                aria-hidden={open}
                style={{
                  '--x': x / 13.36 + '%',
                  '--y': y / 6.98 + '%',
                  '--w': size / 13.36 + '%',
                  '--spin': angle + 'deg',
                  '--col': col,
                  '--row': row,
                  '--piece': 'url(' + asset('/scenes/green.svg') + ')',
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse' && !open) {
                    const el = e.currentTarget;
                    cancel();
                    timer.current = setTimeout(() => select(id, el, false), 380);
                  }
                }}
                onPointerLeave={cancel}
                onClick={(e) => select(id, e.currentTarget, true)}
              >
                <span className="patch-icon">
                  <Emblem art={art} />
                </span>
              </button>
            );
          })}
          {open && (
            <div className="delivery" key={active} aria-hidden="true">
              <Emblem art={symbols[active]} />
              <Carrier />
              <Carrier right />
            </div>
          )}
          {open &&
            [11, 'cmd', 9, 'zap'].map((a, i) => (
              <div key={a} className={'orbit-piece op' + i} aria-hidden="true">
                <Emblem art={a} />
              </div>
            ))}
        </div>
        <div className="memory" key={item.title} aria-live="polite">
          <div className="snapshot">
            {item.photo ? (
              <img alt={item.alt} loading="lazy" src={asset('/media/' + item.photo)} />
            ) : (
              <Token id={item.token} />
            )}
            <span className="mount-tape" />
          </div>
          <div className="personal">
            <h2>
              {item.title}
              <span>.</span>
            </h2>
            <p>{item.text}</p>
          </div>
        </div>
        {open && (
          <>
            <button ref={close} className="show-all" onClick={reset}>
              Show all　×
            </button>
            <div className="mem-nav">
              <button aria-label="Previous memory" onClick={() => show((active + 4) % 5)}>
                ←
              </button>
              0{active + 1} / 05
              <button aria-label="Next memory" onClick={() => show((active + 1) % 5)}>
                →
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
