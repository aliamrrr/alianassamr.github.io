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

function greeting(el, { fall, carry, t }) {
  const r = el.parentElement.getBoundingClientRect();
  const pivot = point(r.left + r.width * 0.5, r.top + r.height * 0.84);
  const angle = rad(82 * fall * (1 - carry) + 7 * bump(t, -0.69, -0.38) - 5 * bump(t, 0.91, 1.12));
  el.style.rotate = angle + 'rad';
  const h = r.height;
  const grips = [swing(pivot, 0, -0.36 * h, angle), swing(pivot, 0.036 * h, -0.6 * h, angle)];
  // The swallow braces the middle while the sparrow lifts the far end.
  return {
    grips,
    accent: '#fa267d',
    spread: min(h * 0.31, 29),
    height: min(h * 0.48, 50),
    mark: swing(pivot, 0, -0.74 * h, angle),
  };
}
function period(el, { fall, carry, t }) {
  const size = el.offsetHeight;
  const bounced = fall - 0.14 * bump(t, -0.73, -0.42) - 0.04 * bump(t, -0.42, -0.19);
  const x = min(1.16 * size, innerWidth * 0.124) * (1 - carry) * rise(t, -1.16, -0.25);
  const y =
    min(max(0.78 * size, 53), 58) * bounced * (1 - carry) - size * 0.18 * bump(t, 0.38, 0.99);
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

function photograph(el, { fall, carry, t }) {
  // Hold one end of the torn strip while pulling the other one level.
  const loose = fall * (1 - carry);
  const tilt = loose * (23 + 4 * sin(10 * t));
  el.style.transformOrigin = '0 50%';
  el.style.transform = 'translateY(' + loose * 26 + '%) rotate(' + tilt + 'deg)';
  const r = el.getBoundingClientRect();
  const center = point(r.left + r.width / 2, r.top + r.height / 2);
  const grips = pair(center, el.offsetWidth * 0.44, rad(-3 + tilt));
  return { grips, accent: '#986029', spread: 7, height: 16, direct: true, mark: grips[1] };
}

function network(el, { fall, carry, t }) {
  // Convert SVG coordinates through the actual moving and rotating toy.
  const loose = fall * (1 - carry);
  const dx = loose * (4 + 8 * sin(t * 7)),
    dy = loose * 51;
  el.setAttribute('transform', 'translate(' + dx + ' ' + dy + ')');
  const matrix = el.getScreenCTM();
  if (!matrix) return null;
  const grips = [43, 55].map((x) => new DOMPoint(x, 43).matrixTransform(matrix));
  return { grips, accent: '#bb7910', spread: min(56, innerWidth * 0.095), height: 36 };
}

function tile(el, { fall, carry, t }) {
  const size = el.offsetWidth;
  const loose = fall * (1 - carry);
  const turn = rad(90 * loose + 13 * sin(PI * carry * 3) * loose - 5 * bump(t, 0.91, 1.12));
  const direction = el.classList.contains('mint') ? 1 : -1;
  const offset = innerWidth <= 900 ? 1.65 : 0.62;
  el.style.translate =
    direction * size * loose * offset +
    'px ' +
    -size * (loose * 0.64 + 0.41 * bump(t, 0.05, 0.97)) +
    'px';
  el.style.rotate = turn + 'rad';
  const r = el.getBoundingClientRect();
  const p = point(r.left + r.width / 2, r.top + r.height / 2);
  const corners = [-1, 1].map((s) => swing(p, s * size * 0.46, -size * 0.46, turn));
  return { grips: corners, accent: '#23201c', spread: 14, height: 26 };
}

function seam(el, { fall, carry, t }) {
  // The two torn edges of the Journal panel are drawn together and stitched.
  const r = el.getBoundingClientRect();
  const middle = point(r.left + r.width * 0.5, r.top + 0.5);
  const half = min(74, r.width * 0.21);
  const loose = fall * (1 - carry);
  const grips = pair(point(middle.x, middle.y - loose * 21), half * 0.55 * loose + 1.5);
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

const duration = 1600,
  workTime = 1750,
  releaseTime = 520;
export function beginRepair(root, birds, job, el, now) {
  const [kind, , pose] = job;
  const [stitch, left, right, marks] = root.querySelectorAll('.rigging path');
  const thread = [left, right];
  const start = now;
  let state;
  root.dataset.repair = kind;
  el.dataset.mending = kind;
  function measure(ms) {
    const t = (ms - duration) / workTime;
    const fall = rise(ms, 90, 615);
    const carry = lift(t);
    const geometry = pose(el, { fall, carry, t });
    if (!geometry) return null;
    const { grips, spread, height, accent, line = '', mark = midpoint(grips), direct } = geometry;
    const pull = rise(t, -0.08, 0.14) + 0.46 * bump(t, 0.12, 0.32) + 0.64 * bump(t, 0.44, 0.81);
    const drop = rise(t, 1.015, 1.18);
    const positions = grips.map((p, i) => {
      const dir = i ? 1 : -1;
      const flutter = sin(ms * 0.012 + i * 2.7);
      const outward = spread * (0.43 + 0.57 * pull) + drop * 13;
      const x = p.x + dir * outward;
      // Clear the top of the O while bracing the fallen punctuation.
      const brace = kind === 'hello' && !i ? grips[0].x - grips[1].x : 0;
      const y = p.y - height * (0.39 + 0.61 * pull) + min(0, brace) - drop * 18 + flutter * 1.9;
      return point(max(37, min(innerWidth - 37, x)), y);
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
      { duration: i ? 1140 : 1070, delay: i ? 80 : 0, face: direction, arc: i ? 0.68 : 0.88 },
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
    stitch.setAttribute('d', line);
    for (let i = 0; i < 2; i++) {
      const b = birds[i],
        p = grips[i];
      const bill = point(b.x + b.bill.x, b.y + b.bill.y);
      const mid = midpoint([bill, p]);
      const slack = (1 - rise(t, -0.1, 0.14) + 0.52 * bump(t, 0.31, 0.48) + rise(t, 1, 1.18)) * 8;
      thread[i].style.opacity = ties;
      thread[i].setAttribute(
        'd',
        'M' +
          xy(bill) +
          'Q' +
          mid.x +
          ' ' +
          (mid.y + slack) +
          ' ' +
          xy(p) +
          (direct ? '' : 'm-1.6 0a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0'),
      );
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
    for (const b of birds) {
      b.anchor = null;
      b.landed = false;
    }
  }
  return { advance, draw, clear, kind, el };
}

// One brief intervention per visible object. The greeting is replayable.
// The queue is re-evaluated after lazy loading, scrolling and resizing.
export function repairQueue(root, birds) {
  const completed = new Set();
  let nextCheck = 0;
  return function request(now, replay) {
    if (!replay && (now < nextCheck || document.querySelector('main > .loading'))) return null;
    nextCheck = now + 350;
    const top = document.querySelector('.topline')?.getBoundingClientRect().bottom || 65;
    for (const job of jobs) {
      const [kind, selector] = job;
      if (replay ? kind !== 'hello' : completed.has(kind)) continue;
      const el = document.querySelector(selector);
      if (!eligible(el, kind, top)) continue;
      if (kind === 'block' && !completed.has('hello')) continue;
      completed.add(kind);
      nextCheck = now + 6500;
      return beginRepair(root, birds, job, el, now);
    }
    return null;
  };
}
