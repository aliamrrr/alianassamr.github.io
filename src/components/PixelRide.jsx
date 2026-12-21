import { useEffect, useRef } from 'react';
const blue = '#1697ff',
  orange = '#ff7012',
  yellow = '#ffbd00',
  ink = '#171624';
const colors = {
  k: ink,
  w: '#fffdf8',
  b: '#1388ff',
  a: '#8cdeff',
  d: '#103986',
  n: '#633213',
  o: '#ff7925',
  y: '#ffcb23',
  h: '#fff5a8',
  s: '#f7a16d',
  p: '#ff509a',
  g: '#009867',
  m: '#76f5b5',
  r: '#ed3c24',
  v: '#913fac',
  l: '#a8a6c4',
};
function painter(c) {
  function r(x, y, w, h, t) {
    c.fillStyle = t;
    c.fillRect(x, y, w, h);
  }
  function sprite(s, x, y, z = 1, palette = {}) {
    s.split('\n').forEach((row, j) => {
      [...row].forEach((v, i) => {
        const t = palette[v] || colors[v];
        if (t) r(x + i * z, y + j * z, z + 0.04, z + 0.04, t);
      });
    });
  }
  function stroke(x, y, x2, y2, t, w = 1) {
    const n = Math.max(Math.abs(x - x2), Math.abs(y - y2), 1);
    for (let i = 0; i <= n; i++)
      r(Math.round(x + ((x2 - x) * i) / n), Math.round(y + ((y2 - y) * i) / n), w, w, t);
  }
  return { r, sprite, stroke };
}
const cyclist =
  '......kkkkk...\n.....kkkkkkk..\n.....kkssks...\n.....kksssss..\n......ssnnn...\n...kkkkks.....\n..kkkkkkk.....\n.kkkkk.kk.....\nkkkkk...kk....\nkkkk.....kk...\nbbbb......ss..';
const cat = 'k...k..\nkk.kk..\nkkkkk..\nkkwkwk.\n.kkkk..\nkkkkkk.';
function drawBike(ctx, phase, effort, stunt) {
  const { r, stroke, sprite } = painter(ctx);
  for (const x of [-10, 10]) {
    for (let a = 0; a < 6.28; a += 0.08)
      r(x + Math.round(5 * Math.cos(a)), -6 + Math.round(5 * Math.sin(a)), 1.12, 1.12, ink);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + phase * 1.6;
      stroke(x, -6, x + 3.6 * Math.cos(a), -6 + 3.6 * Math.sin(a), '#b6b5c5');
    }
  }
  for (const [x, y, a, b] of [
    [-10, -6, -5, -15],
    [-10, -6, 0, -6],
    [-5, -15, 0, -6],
    [-5, -14, 7, -14],
    [0, -6, 7, -14],
  ])
    stroke(x, y, a, b, orange);
  stroke(7, -17, 10, -6, ink);
  r(5, -18, 6, 1.5, ink);
  r(-7, -17, 6, 1.5, ink);
  sprite(cat, -14, -21);
  r(-15, -15, 8, 2, orange);
  r(-14, -13, 7, 1, yellow);
  stroke(-14, -16, -16, -18, ink);
  r(-16, -19 + Math.round(Math.sin(phase)), 1, 2, ink);
  const hip = -18 - Math.round(effort * 2);
  function leg(s, col) {
    const footX = Math.round(s * 3 * Math.cos(phase)),
      footY = -7 + Math.round(3 * s * Math.sin(phase));
    const knee = footX + 3 + Math.round(stunt * 3);
    stroke(-4, hip, knee, hip + 3, col, 2);
    stroke(knee, hip + 3, footX, footY, col, 2);
    r(footX, footY, 4, 1.7, ink);
  }
  leg(-1, '#0648ab');
  sprite(cyclist, -4, hip - 10);
  stroke(6, hip, 7, -18, '#ffb075');
  leg(1, blue);
}
const clamp = (v) => Math.max(0, Math.min(1, v));
function animate(canvas, paint) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const c = canvas.getContext('2d');
  let active = false,
    raf,
    time = 0,
    last;
  function tick(now) {
    if (last) time += Math.min(0.045, (now - last) / 1000);
    last = now;
    c.resetTransform();
    c.clearRect(0, 0, canvas.width, canvas.height);
    paint(c, motion.matches ? 0 : time);
    if (active && !motion.matches) raf = requestAnimationFrame(tick);
  }
  function reset() {
    cancelAnimationFrame(raf);
    last = 0;
    if (active) tick(performance.now());
  }
  const io = new IntersectionObserver(([e]) => {
    active = e.isIntersecting;
    reset();
  });
  io.observe(canvas);
  motion.addEventListener('change', reset);
  return () => {
    io.disconnect();
    cancelAnimationFrame(raf);
    motion.removeEventListener('change', reset);
  };
}
export function Ride({ curve, reading }) {
  const ref = useRef(null),
    rail = useRef(null);
  useEffect(() => {
    const canvas = ref.current,
      path = rail.current,
      track = canvas.parentElement;
    // Store the running surface once. Across a loop, stay on its upper branch.
    const length = path.getTotalLength(),
      ground = [];
    for (let d = 0; d <= length; d += 0.35) {
      const p = path.getPointAtLength(d),
        x = Math.round(p.x);
      ground[x] = Math.min(ground[x] ?? Infinity, p.y * 1.25);
    }
    // Ease over the crossover of each loop without snapping to a different branch.
    for (const [a, b, apex] of [[255, 355, 60], [848, 943, 68]]) {
      for (let x = a + 1; x < b; x++) {
        const f = (x - a) / (b - a);
        ground[x] = (1 - f) * ground[a] + f * ground[b] - apex * Math.sin(Math.PI * f) ** 2;
      }
    }
    const height = (x) => ground[Math.round(Math.max(0, Math.min(1200, x)))];
    let stops = [],
      mobile = false;
    function measure() {
      mobile = innerWidth <= 760;
      const box = track.getBoundingClientRect(),
        scale = 1200 / box.width;
      const top = path.ownerSVGElement.getBoundingClientRect().top;
      stops = [...track.querySelectorAll('.stop')].map((el, i) => {
        const logo = el.querySelector('img').getBoundingClientRect();
        const radius = reading ? 12 : Math.min(83, logo.width * scale * 0.5);
        return {
          x: 150 + 300 * i,
          ceiling: reading ? height(150 + 300 * i) - 20 : (logo.top - top) * scale - 10,
          radius,
        };
      });
    }
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    track.querySelectorAll('.souvenir img').forEach((el) => ro.observe(el));
    measure();
    const stop = animate(canvas, (c, t) => {
      c.scale(2, 2);
      c.translate(0, 285);
      const s = mobile ? 6.2 : reading ? 1.95 : 2.55;
      const distance = t * (mobile ? 142 : reading ? 94 : 104) + 626;
      const lap = Math.floor((distance + 90) / 1380),
        x = ((distance + 90) % 1380) - 90;
      const road = (u) => (mobile ? 42 + 15 * Math.sin(u / 157) : height(u));
      if (mobile) {
        c.beginPath();
        for (let i = 0; i <= 1200; i += 4) c.lineTo(i, road(i));
        c.lineWidth = 4;
        c.strokeStyle = ink;
        c.stroke();
      }
      const n = Math.max(0, Math.min(3, Math.floor(x / 300))),
        obstacle = stops[n];
      const off = x - obstacle.x;
      const span = mobile ? 143 : reading ? 101 : 140;
      const progress = clamp(0.5 + off / (2 * span));
      const airborne = 4 * progress * (1 - progress);
      const trick = (lap + n) % 4;
      const spin = clamp((progress - 0.25) * 2);
      const wheel = 10 * s;
      const left = road(x - wheel),
        right = road(x + wheel);
      const slope = Math.atan2(right - left, 2 * wheel);
      const base = (left + right) / 2;
      const peak = mobile ? 102 : reading ? 75 : Math.max(125, road(obstacle.x) - obstacle.ceiling + 46);
      const safety = mobile || reading ? 0 : clamp((obstacle.radius + 55 - Math.abs(off)) / 29);
      const lift = Math.max(peak * airborne, (base - obstacle.ceiling + 21) * safety);
      const turn =
        (trick === 0 ? -1 : trick === 2 ? 1 : 0) * Math.PI * 2 * spin * spin * (3 - 2 * spin);
      const tilt =
        (1 - airborne) * slope +
        turn +
        Math.sin(2 * Math.PI * progress) * [0.18, -0.82, -0.22, -0.5][trick];
      const y = base - lift;
      if (airborne > 0.03) {
        for (let j = 1; j <= 6; j++) {
          const a = t * 3 + j * 1.37,
            f = a % 1,
            size = (1 - f) * 7 + 1;
          c.fillStyle = [blue, orange, yellow, '#ff247b'][j % 4];
          c.globalAlpha = airborne * (1 - f);
          c.fillRect(x - 14 * s - f * 58, y - 12 * s + Math.sin(a * 3) * 11 + f * 35, size, size);
        }
        c.globalAlpha = 1;
      }
      c.translate(x, y - 13 * s);
      c.rotate(tilt);
      c.scale(s, s);
      if (trick === 3) c.scale(Math.cos(2 * Math.PI * spin), 1);
      c.translate(0, 13);
      drawBike(c, distance / (s * 9), airborne, trick === 1 ? airborne : 0);
    });
    return () => {
      stop();
      ro.disconnect();
    };
  }, [reading]);
  return (
    <>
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
            className="travel"
            stroke="#1596ff"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      </svg>
      <canvas className="pixel-ride" width="2400" height="960" ref={ref} aria-hidden="true" />
    </>
  );
}
const plane =
  '........bb........\n.......dbbbb....or\n.........dbbbb.brr\n..abbbbbbbbbbbbbd.\n.abbwbbwbbwbbwbbd.\ndbbbbbbbbbbbbbd...\n..ddddddbbbd......\n.......dbbbb......\n..........dbbb....\n............dd....';
function city(c, t) {
  const { sprite, r } = painter(c);
  function mono(text, x, y, size, align, color) {
    c.fillStyle = color;
    c.font = 'bold ' + size + 'px monospace';
    c.fillText(text, x, y);
  }
  const navy = '#15294d',
    shade = '#a6d9fc',
    ice = '#dff5ff',
    white = '#fffcf8';
  const cloud =
    '.....aaaaa........\n....awwwwwaa......\n.aaawwwwwwwwaaaa..\nawwwwwwwwwwwwwwwa.\n.aaaaaaaaaaaaaaaaa';
  const tree =
    '.....kkk.....\n...kkmmmk....\n..kmmmgmgkk..\n.kmmmgmmggk..\n.kmgmggggggk.\nkmggggkgggggk\nkggkgkggggggk\n.kggkkgkgkgk.\n..kkkgkkgkk..\n.....kkk.....\n.....ksk.....\n.....knk.....\n.....knk.....\n.....knk.....';
  const car =
    '.......kkkkkkkkkkk........\n......kwwwwkkwwaakk.......\n.....kwwaaakkwaaaddk......\n....kaaaaddkkadddddk......\n.kkkkddddddkkddddddkkkkkk.\nkyyyyyyyyyyyyyyyyyyyyyyyyk\nkrroonyyyyyyynnyyyyyyywhhk\nkoookkkkooyyyooyyykkkkohhk\nkooklllkkooooooooklllkkoook\n.kkklwlkkkkkkkkkkklwlk kkk.\n...klllk.........klllk....\n....kkk...........kkk.....';
  sprite(cloud, 86, 9, 1, { a: shade, w: ice });
  sprite(cloud, 11, 30, 0.8, { a: shade, w: ice });
  sprite(plane, 115 - ((t * 12 + 63) % 130), 6, 1.05);
  for (const [x, w, h] of [
    [6, 13, 16],
    [19, 12, 25],
    [31, 8, 31],
    [39, 18, 18],
    [57, 8, 27],
    [65, 12, 21],
    [77, 5, 14],
    [88, 10, 26],
    [98, 12, 34],
    [110, 7, 22],
    [117, 9, 12],
  ]) {
    r(x, 58 - h, w, h, ice);
    r(x + w - 3, 58 - h, 3, h, shade);
    for (let xx = x + 2; xx < x + w - 3; xx += 3)
      for (let y = 60 - h; y < 56; y += 4) r(xx, y, 1, 2, shade);
  }
  for (const x of [25, 75]) {
    r(x, 25, 3, 33, navy);
    r(x, 24, 3, 3, orange);
    r(x + 1, 19, 1, 5, navy);
  }
  for (let i = 0; i < 50; i++) {
    let y = 27 + Math.round(15 * (1 - ((i - 25) / 25) ** 2));
    r(26 + i, y, 1, 1.2, navy);
    if (i % 4 === 0) r(26 + i, y, 1, 48 - y, navy);
  }
  r(14, 48, 84, 2, navy);
  r(14, 50, 84, 1, blue);
  r(2, 56, 123, 2, '#83ecab');
  r(0, 58, 128, 1, navy);
  r(0, 59, 128, 12, '#273b60');
  for (let i = 4; i < 128; i += 14) r(i, 66, 8, 1, '#fff');
  r(0, 71, 128, 2, navy);
  r(10, 73, 109, 1, shade);
  sprite(tree, 7, 40, 1.3);
  sprite(tree, 112, 42, 1.15);
  sprite(tree, 102, 46, 0.86);
  c.save();
  c.translate(Math.sin(t * 1.6) * 11, 0);
  sprite(car, 41, 46, 1.5);
  r(37, 42, 47, 24, '#0e8bff0b');
  c.strokeStyle = '#0085ef';
  c.lineWidth = 0.5;
  c.strokeRect(37, 42, 47, 24);
  for (let x of [37, 84]) for (let y of [42, 66]) r(x - 0.5, y - 0.5, 1.1, 1.1, blue);
  r(37, 36, 22, 6, '#0071cd');
  mono('VEHICLE', 39, 40.5, 3.5, 'left', '#fff');
  c.restore();
  r(97 - ((t * 16) % 13), 60, 10, 2, orange);
  r(92, 56, 2, 2, orange);
  r(85, 62, 7, 1, yellow);
}

function project(c, t, i) {
  const { r, stroke, sprite } = painter(c);
  const navy = '#102044',
    paper = '#e0f3ff',
    white = '#ffffff',
    lime = '#1dd68a',
    red = '#f34152';
  const ball = '..kkk..\n.kwwwk.\nkwkkkwk\nkwkkkwk\nkwkwkwk\n.kwwwk.\n..kkk..';
  const computer =
    '..kkkkkkkkkkkkkkkkkk..\n..kwwwwwwwwwwwwwwwwk..\n..kwkkkkkkkkkkkkkkwk..\n..kwkkkkkkkkkkkkkkwk..\n..kwkkkkkkkkkkkkkkwk..\n..kwkkkkkkkkkkkkkkwk..\n..kwkkkkkkkkkkkkkkwk..\n..kwkkkkkkkkkkkkkkwk..\n..kwkkkkkkkkkkkkkkwk..\n..kwwwwwwwwwwwwwwwwk..\n..kkkkkkkkkkkkkkkkkk..\n.kawawawawawawawawaak.\nkwwwwwwwaaaaaawwwwwwwk\n.kkkkkkkkkkkkkkkkkkkk.';
  if (i === 2) {
    r(4, 4, 120, 70, navy);
    for (let col = 0; col < 10; col++)
      r(5 + 11.8 * col, 5, 11.9, 68, col % 2 ? '#62d396' : '#70dea4');
    r(64, 5, 0.65, 68, white);
    c.strokeStyle = white;
    c.lineWidth = 0.6;
    c.strokeRect(5, 22, 17, 34);
    c.strokeRect(102, 22, 21, 34);
    c.beginPath();
    c.arc(64, 39, 11, 0, Math.PI * 2);
    c.stroke();
    let last;
    for (let a = 0; a < 9; a++) {
      let x = Math.round(32 + 4 * Math.sin(t * 1.5 + a) + (a > 3 ? 22 + a * 4 : 0)),
        y = 14 + (a % 4) * 16;
      if (a > 3) y += Math.round(Math.sin(a + t) * 3);
      if (a > 0 && a < 4) stroke(last[0], last[1], x, y, white);
      last = [x, y];
      r(x - 1, y - 4, 3, 3, ink);
      r(x - 2, y - 1, 5, 4, a > 3 ? blue : red);
      r(x - 1, y + 3, 1, 2, ink);
      r(x + 1, y + 3, 1, 2, ink);
      if (a < 4) c.strokeRect(x - 4, y - 6, 9, 13);
    }
    sprite(ball, 54 + 9 * Math.sin(t * 2), 35 + 17 * Math.cos(t * 1.8), 0.9);
    return;
  }
  sprite(computer, 8, 7, 4.9);
  if (i === 1) {
    for (let row = 0; row < 5; row++)
      for (let j = 0; j < 5; j++) {
        const sel = row === Math.floor(t) % 5 || j === 2;
        r(30 + 14 * j, 23 + 5 * row, 12, 4, sel ? yellow : paper);
        r(31 + 14 * j, 24 + 5 * row, 3 + ((j + row) % 6), 1, navy);
      }
    const x = 66 + 14 * Math.sin(t),
      y = 35 + 6 * Math.cos(t);
    stroke(x + 8, y + 7, x + 18, y + 17, navy, 4);
    c.beginPath();
    c.arc(x, y, 12, 0, Math.PI * 2);
    c.fillStyle = '#ffeb7477';
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.stroke();
  } else {
    for (let j = 0; j < 33; j++) {
      const h = 4 + Math.round(6 + 6 * Math.sin(j / 4 - t * 3) + 2 * Math.cos(j - t));
      r(31 + 2 * j, 46 - h, 1.4, h, j % 5 === 0 ? orange : blue);
    }
    for (let j = 0; j < 66; j++) {
      const y = 26 + Math.round(4 * Math.sin(j * 0.21 - t * 3));
      r(31 + j, y, 1.2, 2, lime);
    }
    r(88, 10, 21, 16, orange);
    r(97, 12, 3, 8, white);
    r(97, 22, 3, 2, white);
  }
}
export function PixelScene({ index }) {
  const ref = useRef(null);
  useEffect(
    () =>
      animate(ref.current, (ctx, t) => {
        ctx.scale(7, 7);
        if (index === 3) city(ctx, t);
        else project(ctx, t, index);
      }),
    [index],
  );
  return (
    <canvas
      width="896"
      height="546"
      role="img"
      aria-label={
        [
          'AI platform monitoring',
          'Language models over tables',
          'Football tracking',
          'Vehicle detection',
        ][index]
      }
      ref={ref}
    />
  );
}
