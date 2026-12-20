import { directRepair } from './repairDirector.js';

// All geometry is in viewport pixels. A repair returns the two places where
// the birds hold the object. The flight model supplies the actual beak tips.
const { sin, cos, PI, min, max } = Math;
const clamp = (t) => max(0, min(1, t));
const point = (x, y) => ({ x, y });
const xy = (p) => p.x + ' ' + p.y;
const rad = (a) => (a * PI) / 180;
const swing = (p, x, y, angle) =>
  point(p.x + x * cos(angle) - y * sin(angle), p.y + x * sin(angle) + y * cos(angle));
const pair = (p, x, angle = 0) => [-1, 1].map((s) => swing(p, s * x, 0, angle));
const smooth = (t) => t * t * (3 - 2 * t);
const rise = (t, a, b) => smooth(clamp((t - a) / (b - a)));
const bump = (t, a, b) => sin(PI * clamp((t - a) / (b - a))) ** 2;
const midpoint = ([a, b]) => point((a.x + b.x) / 2, (a.y + b.y) / 2);

// A short first tug, slight backslide, then a stronger coordinated heave.
export function lift(t) {
  return 0.34 * rise(t, 0, 0.32) - 0.085 * rise(t, 0.32, 0.44) + 0.745 * rise(t, 0.44, 1);
}

// The same timing curve drives the object and the effort at each beak.
function effort(t, plan) {
  const { method, leader, direction, strength } = plan;
  const u = clamp(t);
  const wave = sin(PI * u);
  const snap = bump(t, 0.7, 1);
  const beat = sin(6 * PI * u);
  let carry = lift(t);
  let swing = 0;
  let bounce = 0;
  let tension = [1, 1];
  switch (method) {
    case 'lever':
      carry = 0.13 * rise(t, 0, 0.4) + 0.87 * rise(t, 0.32, 0.88) - 0.055 * bump(t, 0.85, 1);
      swing = 0.65 * wave;
      tension[leader] = 0.25;
      tension[1 - leader] = 1 + 0.8 * bump(t, 0.25, 0.8);
      break;
    case 'relay':
      carry = 0.3 * rise(t, 0, 0.24) + 0.4 * rise(t, 0.32, 0.6) + 0.3 * rise(t, 0.7, 1);
      tension = [1 + 0.69 * beat, 1 - 0.69 * beat];
      if (leader) tension.reverse();
      swing = 0.38 * beat;
      break;
    case 'cradle':
      carry = rise(t, 0, 1);
      bounce = -0.95 * wave;
      swing = sin(2 * PI * u);
      tension = [1.32 - 0.55 * wave, 1.32 - 0.55 * wave];
      break;
    case 'spring':
      carry = rise(t, 0.35, 0.77) - 0.085 * bump(t, 0.74, 1);
      bounce = 0.46 * bump(t, 0, 0.36) - 1.2 * bump(t, 0.36, 0.78) + 0.17 * snap;
      tension.fill(0.6 + 1.3 * bump(t, 0.03, 0.5));
      break;
    case 'press':
      carry = 0.43 * rise(t, 0, 0.36) + 0.57 * rise(t, 0.42, 0.87);
      tension.fill(0.15 + 0.19 * snap);
      swing = 0.35 * sin(2 * PI * u);
      break;
  }
  return { carry, tension, dx: swing * direction * strength, dy: bounce * strength };
}

function crest(el, { fall, carry, t, dx, dy, plan }) {
  const loose = fall * (1 - carry);
  const size = el.offsetWidth;
  const angle = rad(plan.direction * loose * (32 + 5 * sin(9 * t)) + dx * 8);
  el.style.rotate = angle + 'rad';
  el.style.translate = size * 0.12 * dx + 'px ' + size * (0.16 * loose + 0.13 * dy) + 'px';
  const box = el.getBoundingClientRect();
  const center = point(box.left + box.width / 2, box.top + box.height / 2);
  const grips = [-1, 1].map((side) => swing(center, side * size * 0.34, -size * 0.39, angle));
  return { grips, accent: '#a71943', spread: 12, height: 24, mark: midpoint(grips) };
}

function greeting(el, { fall, carry, t, plan, dx, dy }) {
  const r = el.parentElement.getBoundingClientRect();
  const pivot = point(r.left + r.width * 0.5, r.top + r.height * 0.84);
  const angle = rad(
    (58 + 24 * plan.strength) * fall * (1 - carry) +
      dx * 8 +
      dy * 5 +
      7 * bump(t, -0.69, -0.38) -
      5 * bump(t, 0.91, 1.12),
  );
  el.style.rotate = angle + 'rad';
  const h = r.height;
  const grips = [
    swing(pivot, 0, -(plan.method === 'lever' ? 0.245 : 0.36) * h, angle),
    swing(pivot, 0.036 * h, -0.6 * h, angle),
  ];
  // Two independent attachments on the rotating stem.
  return {
    grips,
    accent: '#fa267d',
    spread: min(h * 0.31, 29),
    height: min(h * 0.48, 50),
    mark: swing(pivot, 0, -0.74 * h, angle),
  };
}
function period(el, { fall, carry, t, dx, dy, plan }) {
  const size = el.offsetHeight;
  const bounced = fall - 0.14 * bump(t, -0.73, -0.42) - 0.04 * bump(t, -0.42, -0.19);
  const x =
    min((1 + plan.strength * 0.22) * size, innerWidth * 0.124) *
      (1 - carry) *
      rise(t, -1.16, -0.25) +
    dx * size * 0.3;
  const y =
    dy * size * 0.24 +
    min(max(0.78 * size, 53), 58) * bounced * (1 - carry) -
    size * 0.18 * bump(t, 0.38, 0.99);
  el.style.translate = x + 'px ' + y + 'px';
  const r = el.getBoundingClientRect();
  const p = point(r.left + r.width * 0.5, r.top + r.height * 0.79);
  const radius = size * 0.053;
  return {
    grips: pair(p, radius),
    accent: '#fa5025',
    spread: 16,
    height: 26,
    line:
      'M' +
      xy(point(p.x - radius, p.y)) +
      'q' +
      radius +
      ' ' +
      radius * 1.9 +
      ' ' +
      2 * radius +
      ' 0',
  };
}

function photograph(el, { fall, carry, t, dx, dy, plan }) {
  // Hold one end of the torn strip while pulling the other one level.
  const loose = fall * (1 - carry);
  const tilt = plan.direction * loose * (21 * plan.strength + 4 * sin(10 * t)) + 8 * dx;
  el.style.transformOrigin = plan.direction > 0 ? '0 50%' : '100% 50%';
  el.style.transform = 'translateY(' + (loose * 26 + dy * 42) + '%) rotate(' + tilt + 'deg)';
  const r = el.getBoundingClientRect();
  const center = point(r.left + r.width / 2, r.top + r.height / 2);
  const grips = pair(center, el.offsetWidth * 0.44, rad(-3 + tilt));
  return { grips, accent: '#986029', spread: 7, height: 16, direct: true, mark: grips[1] };
}

function network(el, { fall, carry, t, dx, dy, plan }) {
  // Convert SVG coordinates through the actual moving and rotating toy.
  const loose = fall * (1 - carry);
  const x = dx * 28 + loose * (plan.direction * 12 + 8 * sin(t * 7)),
    y = dy * 21 + loose * 66 * plan.strength;
  el.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
  const matrix = el.getScreenCTM();
  if (!matrix) return null;
  const grips = [43, 55].map((x) => new DOMPoint(x, 43).matrixTransform(matrix));
  return { grips, accent: '#bb7910', spread: min(56, innerWidth * 0.095), height: 36 };
}

function tile(el, { fall, carry, t, dx, dy, plan }) {
  const size = el.offsetWidth;
  const loose = fall * (1 - carry);
  const turn = rad(
    plan.direction * (80 * loose + 13 * sin(PI * carry * 3) * loose) +
      dx * 22 -
      5 * bump(t, 0.91, 1.12),
  );
  const direction = el.classList.contains('mint') ? 1 : -1;
  const offset = innerWidth <= 900 ? 1.65 : 0.62;
  el.style.translate =
    (direction * loose * offset + dx * 0.33) * size +
    'px ' +
    -size * (loose * 0.64 - dy * 0.5 + 0.41 * bump(t, 0.05, 0.97)) +
    'px';
  el.style.rotate = turn + 'rad';
  const r = el.getBoundingClientRect();
  const p = point(r.left + r.width / 2, r.top + r.height / 2);
  const corners = [-1, 1].map((s) => swing(p, s * size * 0.46, -size * 0.46, turn));
  return { grips: corners, accent: '#23201c', spread: 14, height: 26 };
}

function seam(el, { fall, carry, t, dx, dy, plan }) {
  // The two torn edges of the Journal panel are drawn together and stitched.
  const r = el.getBoundingClientRect();
  const middle = point(r.left + r.width * 0.5, r.top + 0.5);
  const half = min(74, r.width * 0.21);
  const loose = fall * (1 - carry);
  const grips = pair(
    point(middle.x + dx * 14, middle.y - loose * 21 + dy * 10),
    half * 0.55 * loose + 1.5,
    rad(plan.direction * loose * 12 + dx * 20),
  );
  const line = grips
    .map((p, i) => {
      const start = middle.x + (i ? half : -half);
      return (
        'M' +
        start +
        ' ' +
        middle.y +
        'Q' +
        (p.x + start) * 0.5 +
        ' ' +
        (middle.y - loose * 2) +
        ' ' +
        xy(p)
      );
    })
    .join(' ');
  const stitched = rise(t, 0.8, 1.03) * 6;
  return {
    grips,
    accent: '#266a96',
    spread: 11,
    height: 16,
    line:
      line +
      (stitched > 0 ? 'M' + xy(middle) + 'l' + stitched + ' -4m0 8l-' + 2 * stitched + ' -8' : ''),
  };
}

const jobs = [
  ['crest', '.challenge-banner img', crest],
  ['period', '.work-period', period],
  ['photo', '.mount-tape', photograph],
  ['hub', '.relic .network-hub', network],
  ['seam', '.sampler', seam],
  ['hello', '.rescue .sign', greeting],
  ['block', '.loose.orange', tile],
  ['block', '.loose.mint', tile],
];
function available(el, kind) {
  if (!el?.isConnected || el.closest('.held')) return false;
  if (kind !== 'hub') return true;
  const ball = el.closest('.sky')?.dataset.ball;
  return !ball || ball === 'home';
}
function eligible(el, kind, top) {
  if (!available(el, kind)) return false;
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const margin = 32;
  return (
    r.width > 0 &&
    x > margin &&
    x < innerWidth - margin &&
    r.top > top + (kind === 'block' ? 90 : 3) &&
    r.top < innerHeight - (kind === 'seam' ? 65 : min(r.height, 110) + 32)
  );
}

// Stretch a single spring between moving endpoints. Coil count stays fixed
// throughout a lift so the turns compress instead of popping in and out.
function springPath(a, b) {
  const x = b.x - a.x,
    y = b.y - a.y;
  const length = Math.hypot(x, y);
  const amplitude = min(2.6, length * 0.08) / max(length, 1);
  let d = 'M' + xy(a);
  for (let i = 0; i < 13; i++) {
    const u = 0.18 + (0.64 * i) / 12;
    const v = (i === 0 || i === 12 ? 0 : i % 2 ? 1 : -1) * amplitude;
    d += 'L' + xy(point(a.x + x * u - y * v, a.y + y * u + x * v));
  }
  return d + 'L' + xy(b);
}

const releaseTime = 440;
export function beginRepair(root, flock, job, el, now, plan) {
  const [kind, , pose] = job;
  const { method, approach: duration, workTime } = plan;
  const birds = plan.swap ? [...flock].reverse() : flock;
  root.dataset.method = method;
  const [stitch, left, right, marks] = root.querySelectorAll('.rigging path');
  const thread = [left, right];
  const start = now;
  let state;
  root.dataset.repair = kind;
  el.dataset.mending = kind;
  function measure(ms) {
    const t = (ms - duration) / workTime;
    const fall = rise(ms, 90, 615);
    const movement = effort(t, plan);
    const geometry = pose(el, { fall, t, plan, ...movement });
    if (!geometry) return null;
    const { grips, spread, height, accent, line = '', mark = midpoint(grips), direct } = geometry;
    const pull = rise(t, -0.08, 0.14) + 0.46 * bump(t, 0.12, 0.32) + 0.64 * bump(t, 0.44, 0.81);
    const drop = rise(t, 1.015, 1.18);
    const positions = grips.map((p, i) => {
      const dir = i ? 1 : -1;
      const flutter = sin(ms * 0.012 + i * 2.7 + plan.phase);
      const force = movement.tension[i] * plan.strength;
      const reach = method === 'press' ? 0.07 : 0.4;
      const outward = spread * (reach + 0.6 * pull * force) + drop * 13;
      const x = p.x + dir * outward;
      // Clear the top of the O while bracing the fallen punctuation.
      const brace = kind === 'hello' && !i ? grips[0].x - grips[1].x : 0;
      let y =
        p.y - height * (reach + 0.61 * pull * force) + min(0, brace) - drop * 18 + flutter * 1.9;
      // Leave space for the O, the Work heading and the challenge status.
      if (kind === 'hello' && !i) y = min(y, mark.y + min(0, brace) * 1.9 - 10);
      if (kind === 'period' && !i && innerWidth < 640)
        y = max(y, p.y + 16 - 12 * (1 - movement.carry));
      if (kind === 'crest' && i && innerWidth < 760) y = min(y, grips[0].y - 13, p.y - 30);
      return point(max(37, min(innerWidth - 37, x)), max(28, y));
    });
    return { t, grips, positions, accent, line, mark, direct };
  }
  state = measure(0);
  birds.forEach((b, i) => {
    b.departing = false;
    b.anchor = el;
    b.lost = false;
    const direction = i ? -1 : 1;
    b.fly(
      () => {
        const p = state.positions[i];
        return point(p.x - direction * 37 * b.scale, p.y + 26 * b.scale);
      },
      now,
      { ...plan.flights[i], face: direction },
    );
  });
  function advance(now) {
    const ms = now - start;
    if (!available(el, kind) || ms > duration + workTime + releaseTime) return false;
    const next = measure(ms);
    if (!next) return false;
    state = next;
    return state.mark.y > 10 && state.mark.y < innerHeight + 25;
  }
  function draw() {
    const { t, accent, line, grips, mark, direct } = state;
    const blink = bump(t, 0.96, 1.24);
    const ties = rise(t, -0.14, -0.02) * (1 - rise(t, 1.02, 1.19));
    stitch.style.stroke = accent;
    const [a, b] = grips;
    const center = midpoint(grips);
    const cradle =
      method === 'cradle' && ties > 0 && kind !== 'seam'
        ? 'M' + xy(a) + 'Q' + center.x + ' ' + (center.y + 12 * ties) + ' ' + xy(b)
        : '';
    stitch.setAttribute('d', line + cradle);
    for (let i = 0; i < 2; i++) {
      const b = birds[i],
        p = grips[i];
      const bill = point(b.x + b.bill.x, b.y + b.bill.y);
      const mid = midpoint([bill, p]);
      const slack = (1 - rise(t, -0.1, 0.14) + 0.52 * bump(t, 0.31, 0.48) + rise(t, 1, 1.18)) * 8;
      const brace = method === 'lever' && plan.leader === i;
      const handle = method === 'press' || brace;
      const cord =
        method === 'spring'
          ? springPath(bill, p)
          : 'M' + xy(bill) + 'Q' + mid.x + ' ' + (mid.y + (handle ? 0 : slack)) + ' ' + xy(p);
      const loop = direct || handle ? '' : 'm-1.6 0a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0';
      const style = thread[i].style;
      style.opacity = ties;
      style.stroke = method === 'cradle' ? accent : '';
      style.strokeWidth = handle ? 2.35 : method === 'spring' ? 1.15 : 1.35;
      style.strokeDasharray = method === 'relay' ? '4 2' : '';
      style.strokeDashoffset = method === 'relay' ? -24 * clamp(t) : 0;
      thread[i].setAttribute('d', cord + loop);
    }
    marks.style.stroke = accent;
    marks.style.opacity = blink;
    marks.setAttribute(
      'd',
      [-0.88, 0, 0.88]
        .map((a) => {
          const radius = 7 + rise(t, 0.95, 1.24) * 10;
          return 'M' + xy(swing(mark, 0, -radius, a)) + 'l' + 6 * sin(a) + ' ' + -6 * cos(a);
        })
        .join(' '),
    );
  }
  function clear() {
    for (const path of [left, right, marks, stitch]) path.removeAttribute('d');
    if (kind === 'hub') el.removeAttribute('transform');
    for (const key of ['rotate', 'translate', 'transform-origin', 'transform'])
      el.style.removeProperty(key);
    delete el.dataset.mending;
    delete root.dataset.repair;
    delete root.dataset.method;
    for (const b of birds) {
      b.anchor = null;
      b.landed = false;
    }
  }
  return { advance, draw, clear, kind, el };
}

// One brief intervention per visit. Hello and the club crest are replayable.
// The queue is re-evaluated after lazy loading, scrolling and resizing.
export function repairQueue(root, birds, choose = directRepair) {
  const completed = new Map();
  let nextCheck = 0;
  return function request(now, replay) {
    if (!replay && (now < nextCheck || document.querySelector('main > .loading'))) return null;
    nextCheck = now + 350;
    const top = document.querySelector('.topline')?.getBoundingClientRect().bottom || 65;
    for (const job of jobs) {
      const [kind, selector] = job;
      if (replay && kind !== replay) continue;
      const el = document.querySelector(selector);
      // A return visit after scrolling away can trigger a different rescue.
      // Never restart just because someone stayed to read the page.
      if (!replay && completed.has(kind)) {
        const previous = completed.get(kind);
        if (!previous.left && el) {
          const box = el.getBoundingClientRect();
          previous.left = box.bottom < 0 || box.top > innerHeight;
        }
        if (!previous.left || now < previous.after) continue;
      }
      if (!eligible(el, kind, top)) continue;
      if (kind === 'block' && !completed.has('hello')) continue;
      completed.set(kind, { left: false, after: now + 12000 + Math.random() * 8000 });
      nextCheck = now + 5100 + Math.random() * 2200;
      return beginRepair(root, birds, job, el, now, choose(kind));
    }
    return null;
  };
}
