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
// The cable and both rollers use this same continuous curve. Coordinates are
// in a 1200-unit-wide world. Each stop sits at the centre of its grid column.
const stations = [70, 43, 90, 51];
const mobileHeights = [32, 14, 45, 28];
const gap = 300;
function cable(x, mobile) {
  const section = Math.max(0, Math.min(2, Math.floor((x - 150) / gap)));
  const u = (x - 150) / gap - section;
  const h = (i) => mobile ? mobileHeights[i] : stations[i] * 1.25;
  if (u < 0) return h(0) - 25 * u;
  if (u > 1) return h(3) + 32 * (u - 1);
  // A light catenary, with a rounded saddle near the supports.
  const blend = u * u * (3 - 2 * u);
  return h(section) * (1 - blend) + h(section + 1) * blend + 12 * Math.sin(Math.PI * u) ** 2;
}

function route(t) {
  // A reversible tram. Ease through zero velocity and acceleration before
  // changing direction, with enough dwell time to let the cabin settle.
  const interval = 3.65, run = 2.95;
  const leg = Math.floor(t / interval) % 6;
  const u = Math.min(1, (t % interval) / run);
  const direction = leg < 3 ? 1 : -1;
  const from = leg < 3 ? leg : 6 - leg;
  const travel = u ** 3 * (10 + u * (-15 + u * 6));
  return {
    x: 150 + gap * (from + direction * travel),
    acceleration: direction * gap * 60 * u * (1 - u) * (1 - 2 * u) / (run * run),
  };
}

function drawCabin(ctx, t) {
  const { r, sprite, stroke } = painter(ctx);
  // Split steel hanger, roof cap and rubber glazing.
  stroke(0, 0, 0, 5, ink, 2);
  stroke(0, 4, -5, 9, ink, 2);
  stroke(1, 4, 6, 9, ink, 2);
  r(-10, 8, 21, 2, ink);
  r(-12, 10, 25, 16, ink);
  r(-10, 26, 21, 2, ink);
  r(-8, 28, 17, 1, ink);
  r(-10, 9, 21, 2, '#1388ff');
  r(-8, 9, 13, 1, '#81e2ff');
  r(-11, 12, 23, 8, '#b8eeff');
  r(-11, 12, 23, 1, '#76c0ec');
  r(-11, 19, 23, 1, '#86c6ea');
  // The passenger blinks and the cat peeks over the sill.
  sprite('..kkkkk..\n.kkkkkkk.\n.kkssss..\n.ksksksk.\n..ssssss.\n...nnns..\n..oooooo.\n.oyooooyo', -10, 12);
  if (t % 4.3 > 4.13) r(-7, 15, 5, 1, '#f7a16d');
  ctx.save();
  ctx.beginPath();
  ctx.rect(2, 12, 10, 8);
  ctx.clip();
  sprite('k....k.\nkk..kk.\nkkkkkk.\nkwkkwk.\nkkkkkk.\n.kkkk..\nkkkkkk.', 4, 13 + Math.round(2 - 2 * Math.cos(t * 1.45)));
  ctx.restore();
  r(0, 11, 2, 10, ink);
  r(-11, 21, 23, 5, '#1388ff');
  r(-11, 21, 23, 1, '#90daff');
  r(-10, 26, 21, 1, '#15479e');
  r(9, 22, 3, 4, '#0764c7');
  r(-11, 23, 5, 1, '#fff');
  r(-11, 24, 3, 1, '#fff');
  r(7, 23, 5, 1, '#fff');
  r(9, 24, 3, 1, '#fff');
  r(-2, 22, 5, 3, ink);
  r(-1, 23, 3, 1, yellow);
}

function drawGrip(ctx, x, mobile, unit) {
  const y = cable(x, mobile);
  const radius = 2.25 * unit;
  // Resolve each sheave independently on its own tangent. Even on a
  // changing slope the wheel rim is exactly one radius from the axle.
  for (const sign of [-1, 1]) {
    const contact = x + sign * 5 * unit;
    const theta = Math.atan((cable(contact + 0.1, mobile) - cable(contact - 0.1, mobile)) / 0.2);
    const cx = contact + radius * Math.sin(theta);
    const cy = cable(contact, mobile) - radius * Math.cos(theta);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.65 * unit;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y + 3 * unit);
    ctx.stroke();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(x / radius);
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = '#d4e5ef';
    ctx.fillRect(-radius * .62, -unit * .38, 1.24 * radius, unit * .76);
    ctx.restore();
  }
}

export function Ride({curve, reading}) {
  const ref = useRef(null);
  useEffect(() => {
    if (reading) return;
    let previous = 0, angle = 0, speed = 0;
    const mobile = matchMedia('(max-width: 760px)');
    return animate(ref.current, (c, t) => {
      const narrow = mobile.matches;
      const unit = narrow ? 5.2 : 2.18;
      const {x, acceleration} = route(t);
      const y = cable(x, narrow);
      // Small-angle pendulum with viscous damping. Inertia opposes the
      // trolley at departure, then carries the cabin forward under braking.
      if (t === 0) angle = speed = 0;
      const dt = Math.max(0, t - previous);
      previous = t;
      speed += (-31 * Math.sin(angle) - 3.1 * speed + acceleration / 68) * dt;
      angle += speed * dt;

      c.scale(2,2);
      c.translate(0, 18);
      c.beginPath();
      for (let i = 0; i <= 1200; i++) c.lineTo(i, cable(i, narrow));
      c.strokeStyle = ink;
      c.lineWidth = narrow ? 4.5 : 2;
      c.stroke();
      if (narrow) {
        for (let i = 0; i < 4; i++) {
          const ax = 150 + i * gap;
          c.fillStyle = ink;
          c.fillRect(ax - 15, cable(ax, true) - 15, 30, 30);
          c.fillStyle = ['#068fe9', '#b12f37', '#255bcf', '#f6531b'][i];
          c.fillRect(ax - 9, cable(ax, true) - 9, 18, 18);
        }
      }
      drawGrip(c, x, narrow, unit);
      c.translate(x, y + 2.5 * unit);
      c.rotate(angle);
      c.scale(unit, unit);
      drawCabin(c,t);
    });
  }, [reading]);
  if (!reading) return <canvas className="pixel-ride" width="2400" height="500" ref={ref} aria-hidden="true" />;
  return (
    <svg className="thread" viewBox="0 0 1200 187.5" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <g transform="scale(1 1.25)">
        <path d={curve} stroke="#212122" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        <path d={curve} pathLength="1" className="travel" stroke="#1596ff" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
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
