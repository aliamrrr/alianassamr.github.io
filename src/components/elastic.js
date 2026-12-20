import { Cord } from './cord.js';
import { edge, support, collision } from './outlines.js';

const limit = (v, a, b) => Math.max(a, Math.min(v, b));
// Relative weights for the cutouts, independent of screen size.
const masses = {
  0: 1,
  eiffel: 1.12,
  4: 1.55,
  9: 2.55,
  10: 1.95,
  11: 0.42,
  14: 0.48,
  16: 0.8,
  postgres: 0.74,
  embedding: 0.32,
  branch: 0.16,
  nodes: 0.24,
  note: 0.13,
  ball: 0.88,
};

export function startScene(stage, items, { dropped, onChange }) {
  const els = [...stage.querySelectorAll('.relic')],
    rope = stage.querySelector('.filament'),
    hit = stage.querySelector('.pull'),
    curve = stage.querySelector('.strand'),
    dotEl = stage.querySelector('.dot-ball'),
    skin = dotEl.querySelector('.skin'),
    hint = stage.querySelector('.ball-note'),
    socket = stage.querySelector('.axis'),
    stem = stage.querySelector('.bang .stem'),
    aimLine = stage.querySelector('.aim'),
    shock = stage.querySelector('.shock'),
    letters = [...stage.querySelectorAll('.ltr')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cord = new Cord();
  const normal = { x: 0, y: 0 };
  const lineAt = (x) => cord.heightAt(x);
  let drawnPath = '';
  let w,
    h,
    rest,
    bodies = [],
    drag = null,
    mode = false,
    frameId,
    stamp = 0,
    remain = 0,
    age = 0,
    visible = true,
    quiet = 0;
  // The dot of the exclamation mark. home: in the headline. fall / loose / wind / fly: on the stage.
  const ball = {
    supports: new Map(),
    el: dotEl,
    ball: true,
    id: 'ball',
    i: 99,
    state: 'home',
    x: 0,
    y: 0,
    a: 0,
    vx: 0,
    vy: 0,
    spin: 0,
    r: 20,
    d: 46,
    d0: 20,
    size: 46,
    grow: 0,
    fall: true,
    when: 0,
  };
  const lean = { a: 0, v: 0 };
  let wave = null;
  function shape() {
    const width = stage.clientWidth,
      height = stage.clientHeight;
    if (!width || !height || (width === w && height === h)) return;
    w = width;
    h = height;
    rest = h - Math.min(84, Math.max(58, h * 0.098));
    rope.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    const dots = rope.querySelectorAll('circle');
    dots[1].setAttribute('cx', w - 4);
    for (const dot of dots) dot.setAttribute('cy', rest);
    cord.resize(w, rest, h - rest);
    drawnPath = '';
    ball.d = innerWidth < 720 ? 40 : 50;
    ball.r = ball.size = ball.d * 0.5;
    const saved = new Map(bodies.filter((p) => p.parked).map((p) => [p.i, p.parked]));
    drag = null;
    bodies = els.flatMap((el, i) => {
      const [label, id, desktop, phone, angle, radius] = items[i];
      const small = innerWidth < 720;
      const pos = small ? phone : desktop;
      el.hidden = !pos;
      if (!pos) return [];
      const [u, v, d] = pos;
      const size = Math.round(Math.min((w * d) / 100, (rest * d) / (small ? 142 : 46)));
      const r = size * radius;
      el.style.width = size + 'px';
      const parked = saved.get(i);
      const x = limit(w * (parked?.x ?? u / 100), size * 0.51, w - size * 0.51),
        y = limit(rest * (parked?.y ?? v / 100), size * 0.52, rest - size * 0.55);
      return [
        {
          supports: new Map(),
          el,
          id,
          i,
          x,
          y,
          r,
          size,
          parked,
          x0: x,
          y0: y,
          angle,
          a: angle,
          vx: 0,
          vy: 0,
          spin: 0,
          fall: mode,
          when: 0,
        },
      ];
    });
    if (ball.state !== 'home') {
      ball.supports.clear();
      ball.grounded = false;
      setState('loose');
      ball.grow = 1;
      ball.x = limit(ball.x, ball.r, w - ball.r);
      ball.y = Math.min(ball.y, rest - ball.r);
      bodies.push(ball);
    }
    paint();
    wake();
  }
  function paint() {
    for (const p of bodies)
      if (!p.ball) {
        if (p.drawX === p.x && p.drawY === p.y && p.drawAngle === p.a) continue;
        p.drawX = p.x;
        p.drawY = p.y;
        p.drawAngle = p.a;
        p.el.style.transform =
          'translate3d(' +
          (p.x - p.size / 2).toFixed(2) +
          'px,' +
          (p.y - p.size / 2).toFixed(2) +
          'px,0) rotate(' +
          p.a.toFixed(2) +
          'deg)';
      }
    if (cord.moving || drag || mode || !drawnPath || quiet < 100) {
      const d = cord.path();
      if (d !== drawnPath) {
        curve.setAttribute('d', d);
        hit.setAttribute('d', d);
        drawnPath = d;
      }
    }
    paintBall();
  }
  function paintBall() {
    const out = ball.state !== 'home';
    if (Math.abs(lean.a) + Math.abs(lean.v) > 0.02 || lean.on) {
      lean.on = Math.abs(lean.a) + Math.abs(lean.v) > 0.02;
      stem.style.setProperty('--tilt', lean.a.toFixed(2) + 'deg');
    }
    if (wave) {
      shock.setAttribute('cx', wave.x);
      shock.setAttribute('cy', wave.y);
      shock.setAttribute('r', Math.max(0, wave.r));
      shock.style.opacity = Math.max(0, 1 - wave.r / wave.far) * 0.9;
    }
    if (!out) return;
    const size = ball.d0 + (ball.d - ball.d0) * ball.grow,
      fast = Math.hypot(ball.vx, ball.vy),
      stretch = ball.state === 'wind' || drag?.p === ball ? 0 : Math.min(0.24, fast * 0.011);
    const dir = Math.atan2(ball.vy, ball.vx),
      tense = pullPower();
    dotEl.style.transform =
      'translate3d(' +
      (ball.x - ball.d / 2).toFixed(2) +
      'px,' +
      (ball.y - ball.d / 2).toFixed(2) +
      'px,0) scale(' +
      (size / ball.d).toFixed(3) +
      ') rotate(' +
      dir.toFixed(3) +
      'rad) scale(' +
      (1 + stretch).toFixed(3) +
      ',' +
      (1 - stretch * 0.7).toFixed(3) +
      ') rotate(' +
      (-dir).toFixed(3) +
      'rad) scale(' +
      (1 + tense * 0.12).toFixed(3) +
      ',' +
      (1 - tense * 0.13).toFixed(3) +
      ')';
    skin.style.transform = 'rotate(' + ball.a.toFixed(1) + 'deg)';
    hint.classList.toggle('leftward', ball.x > w / 2);
    hint.style.transform =
      'translate3d(' +
      ball.x.toFixed(1) +
      'px,' +
      Math.max(rest, lineAt(ball.x)).toFixed(1) +
      'px,0)';
    // Dotted flight path, the same parabola the ball will follow.
    const armed = tense >= SHOT;
    stage.classList.toggle('armed', armed);
    rope.style.setProperty('--tense', tense.toFixed(3));
    if (tense > 0.04) {
      const s = socketAt();
      const dots = [];
      for (let u = 0; u <= 1.001; u += 0.05) {
        const reach = armed ? 1 : (tense / SHOT) * 0.6;
        const k = u * reach;
        dots.push(
          (ball.x + (s.x - ball.x) * k).toFixed(1) +
            ' ' +
            (ball.y + (s.y - ball.y) * (1 - (1 - k) * (1 - k))).toFixed(1),
        );
      }
      aimLine.setAttribute('d', 'M' + dots.join('L'));
      aimLine.style.opacity = Math.min(1, tense * 3);
    } else aimLine.style.opacity = 0;
  }
  const SHOT = 0.38,
    SLACK = 40;

  function socketAt() {
    const a = socket.getBoundingClientRect(),
      b = stage.getBoundingClientRect();
    return { x: a.left + a.width / 2 - b.left, y: a.top + a.height / 2 - b.top, d: a.width };
  }
  // How far the ball has been drawn down into the line, from 0 to 1.
  function pullPower() {
    if (ball.state !== 'wind' && drag?.p !== ball) return 0;
    const from = ball.state === 'wind' ? ball.from : drag.base;
    return limit((ball.y - from) / Math.max(30, h + SLACK - ball.r - from), 0, 1);
  }
  function setState(v) {
    if (ball.state === v) return;
    ball.state = v;
    stage.dataset.ball = v;
    dotEl.hidden = v === 'home';
    onChange(v !== 'home');
  }
  // Objects change regime when the ring reaches them, letters hop on the way.
  function ripple(x, y, falls) {
    const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
    wave = reduced.matches ? null : { x, y, r: 0, far };
    if (!wave) shock.style.opacity = 0;
    mode = falls;
    for (const p of bodies)
      if (!p.ball)
        ((p.when = reduced.matches
          ? age + 1
          : age + Math.max(1, (Math.hypot(p.x - x, p.y - y) - p.r) / PACE)),
          (p.next = falls));
    if (!reduced.matches) {
      const box = stage.getBoundingClientRect();
      for (const l of letters) {
        const b = l.getBoundingClientRect(),
          dx = b.left + b.width / 2 - box.left - x,
          dy = b.top + b.height / 2 - box.top - y;
        const hop = falls ? 9 : -26 * Math.max(0.35, 1 - Math.abs(dx) / w);
        l.animate(
          [
            { top: '0px' },
            { top: hop + 'px', offset: 0.28, easing: 'cubic-bezier(.3,0,.3,1)' },
            { top: -hop * 0.28 + 'px', offset: 0.62 },
            { top: '0px' },
          ],
          {
            duration: 640,
            delay: ((Math.hypot(dx, dy) / PACE) * 1000) / 60,
            easing: 'cubic-bezier(.2,.8,.3,1)',
          },
        );
      }
    }
    wake();
  }
  const PACE = 19;
  function switchBody(p) {
    p.when = 0;
    p.fall = p.next;
    p.grounded = false;
    if (p === drag?.p) return;
    if (p.fall) {
      p.spin = (p.i % 2 ? 1 : -1) * 1.5;
      p.vx += Math.cos(p.i) * 1.5;
      p.vy += reduced.matches ? 0 : -2.4 - 1.4 * Math.sin(p.i * 2.9);
    } else {
      p.a = (((p.a % 360) + 540) % 360) - 180;
      if (!reduced.matches) {
        p.vy = -9 - 3 * Math.abs(Math.sin(p.i * 1.7));
        p.vx += (p.x0 - p.x) * 0.012;
        p.spin = (p.i % 2 ? 1 : -1) * 3;
      }
    }
  }
  function drop(from = { x: 0, y: 0 }) {
    if (ball.state !== 'home') return;
    const s = socketAt();
    Object.assign(ball, {
      x: s.x + from.x,
      y: s.y + from.y,
      d0: s.d,
      grow: 0,
      a: 0,
      vx: limit(-from.x * 0.05, -2, 2),
      vy: limit(-from.y * 0.06, -7, 0),
      spin: 2.4,
      hits: 0,
      fall: true,
    });
    bodies.push(ball);
    lean.v += from.x ? Math.sign(from.x) * -2.4 : 1.8;
    setState('fall');
    if (reduced.matches) {
      ball.grow = 1;
      ball.y = rest - ball.r;
      ball.vx = ball.vy = 0;
      setState('loose');
      ripple(ball.x, rest, true);
    }
    wake();
  }
  // Called by a click: draw the line back, then shoot.
  function wind() {
    if (ball.state !== 'loose') return;
    if (reduced.matches) {
      dock(socketAt());
      return;
    }
    ball.vx = ball.vy = ball.spin = 0;
    ball.from = ball.y;
    ball.t = 0;
    setState('wind');
    wake();
  }
  function shoot(power) {
    const s = socketAt();
    cord.impulse(ball.x, -8 * power, 12);
    for (const p of bodies)
      if (!p.ball && p.y + p.size * 0.5 > rest - 90) {
        const near = Math.max(0, 1 - Math.abs(p.x - ball.x) / (w * 0.3));
        p.vy -= near * 13 * power;
        p.vx += Math.sign(p.x - ball.x) * near * 4 * power;
        p.spin += Math.sign(p.x - ball.x) * near * 5;
      }
    if (power < SHOT) {
      ball.vy = (-power / SHOT) * 17;
      ball.vx = (s.x - ball.x) * 0.006;
      setState('loose');
      wake();
      return;
    }
    Object.assign(ball, {
      t: 0,
      sx: ball.x,
      sy: ball.y,
      ease: limit(Math.hypot(s.x - ball.x, s.y - ball.y) / 13, 26, 56),
    });
    ball.spin = (s.x < ball.x ? -1 : 1) * 13;
    setState('fly');
    wake();
  }
  function dock(s) {
    const i = bodies.indexOf(ball);
    if (i >= 0) bodies.splice(i, 1);
    if (!reduced.matches) lean.v += limit(ball.vx * 1.1, -9, 9) || 4;
    ball.vx = ball.vy = 0;
    aimLine.style.opacity = 0;
    stage.classList.remove('armed');
    rope.style.setProperty('--tense', 0);
    setState('home');
    ripple(s.x, s.y, false);
  }
  function stepBall() {
    lean.v = (lean.v - lean.a * 0.055) * 0.93;
    lean.a += lean.v;
    if (wave) {
      const before = wave.r;
      wave.r += PACE;
      if (before + wave.y < rest && wave.r + wave.y >= rest && !mode) cord.impulse(wave.x, -6, 8);
      if (wave.r > wave.far) {
        wave = null;
        shock.style.opacity = 0;
      }
    }
    for (const p of bodies) if (p.when && age >= p.when) switchBody(p);
    const s = ball.state;
    if (s === 'home') return;
    ball.grow +=
      ((s === 'fly' ? 1 - ball.t / ball.ease : 1) - ball.grow) * (s === 'fly' ? 0.5 : 0.085);
    if (s === 'fall') {
      ball.vy += 0.62;
      ball.x += ball.vx;
      ball.y += ball.vy;
      ball.a += ball.spin;
      for (const p of bodies)
        if (!p.ball && !p.fall) {
          const dx = p.x - ball.x,
            dy = p.y - ball.y;
          if (Math.hypot(dx, dy) < p.r + ball.r) {
            p.vx += Math.sign(dx || 1) * 1.1;
            p.spin += Math.sign(dx || 1) * 0.8;
          }
        }
      const floor = lineAt(ball.x) - ball.r;
      if (ball.y >= floor) {
        ball.y = floor;
        cord.impulse(ball.x, ball.hits ? 4 : 15);
        if (!ball.hits++) ripple(ball.x, rest, true);
        ball.vy *= -0.56;
        ball.vx = ball.x < w * 0.5 ? 1.6 : -1.6;
        if (ball.hits > 1) {
          setState('loose');
        }
      }
    } else if (s === 'wind') {
      const u = Math.min(1, ++ball.t / 17),
        deep = h + SLACK - 6 - ball.r;
      ball.y = ball.from + (deep - ball.from) * (1 - (1 - u) ** 3);
      if (ball.t > 23) shoot(0.9);
    } else if (s === 'fly') {
      const to = socketAt(),
        u = Math.min(1, ++ball.t / ball.ease),
        x = ball.sx + (to.x - ball.sx) * u,
        y = ball.sy + (to.y - ball.sy) * (1 - (1 - u) ** 2);
      ball.vx = x - ball.x;
      ball.vy = y - ball.y;
      ball.x = x;
      ball.y = y;
      ball.a += ball.spin;
      if (u >= 1) dock(to);
    } else if (s === 'loose' && drag?.p !== ball) {
      // A good throw counts too: the gap catches the ball as it goes past.
      if (ball.y > rest * 0.72) return;
      const to = socketAt();
      if (Math.hypot(to.x - ball.x, to.y - ball.y) < (innerWidth < 720 ? 34 : 46)) {
        Object.assign(ball, { t: 0, sx: ball.x, sy: ball.y, ease: 9 });
        setState('fly');
      }
    }
  }
  // Transfer the weight of stacked cutouts to the supporting bodies before
  // applying any loads. This list is tiny and does not change DOM order.
  function loadCord() {
    const resting = bodies
      .filter((p) => p.fall && !ghost(p) && drag?.p !== p)
      .sort((a, b) => a.y - b.y);
    for (const p of resting) p.weight = masses[p.id] ?? 1;
    for (let i = 0; i < resting.length; i++) {
      const p = resting[i];
      if (p.grounded) {
        cord.addLoad(p.contactX, p.weight);
        continue;
      }
      let total = 0;
      for (const [support, share] of p.supports) if (support.y > p.y) total += share;
      if (total > 0)
        for (const [support, share] of p.supports) {
          if (support.y > p.y) support.weight += (p.weight * share) / total;
        }
    }
  }
  function advanceCord() {
    const held = drag?.p;
    let grip = null;
    if (drag?.line) grip = drag;
    else if (pullPower() > 0) grip = { x: ball.x, y: ball.y + ball.r };
    else if (held?.fall && !held.ball && held.y + edge(held) > lineAt(held.x))
      grip = { x: held.x, y: held.y + edge(held) };
    if (mode) loadCord();
    if (grip || mode || cord.moving || quiet < 100 || wave) cord.advance(grip);
  }
  function step() {
    age++;
    advanceCord();
    stepBall();
    for (const p of bodies) {
      p.supports.clear();
      if (p === drag?.p || (p.ball && ball.state !== 'loose')) continue;
      p.wasGrounded = p.grounded;
      p.grounded = false;
      if (p.fall) {
        p.vy += 0.46;
        p.vx *= 0.994;
        p.spin *= 0.989;
      } else {
        const idle = reduced.matches ? 0 : 1;
        const tx = p.x0 + Math.cos(age * 0.012 + p.i * 3) * 4 * idle,
          ty = p.y0 + Math.sin(age * 0.018 + p.i * 4) * 6 * idle;
        p.vx = (p.vx + (tx - p.x) * 0.006) * 0.904;
        p.vy = (p.vy + (ty - p.y) * 0.006) * 0.904;
        p.spin = (p.spin + (p.angle + 2 * Math.cos(age * 0.015 + p.i) * idle - p.a) * 0.009) * 0.87;
      }
      p.x += p.vx;
      p.y += p.vy;
      p.a += p.spin;
      if (p.x < p.r || p.x > w - p.r) {
        p.x = limit(p.x, p.r, w - p.r);
        p.vx *= -0.78;
        p.spin *= 0.6;
      }
      if (p.y < edge(p, 180)) {
        p.y = edge(p, 180);
        p.vy = Math.abs(p.vy) * 0.7;
      }
    }
    for (let k = 0; k < (mode ? 6 : 2); k++) {
      for (let i = 0; i < bodies.length; i++) {
        const p = bodies[i];
        if (ghost(p)) continue;
        for (let j = i + 1; j < bodies.length; j++) {
          const q = bodies[j];
          if (ghost(q)) continue;
          const overlap = collision(p, q, normal);
          if (!overlap) continue;
          const { x: nx, y: ny } = normal;
          if (ny > 0.22) p.supports.set(q, ny);
          if (ny < -0.22) q.supports.set(p, -ny);
          const u = drag?.p === p ? 0 : 1 / (p.ball ? 1.5 : 1);
          const v = drag?.p === q ? 0 : 1 / (q.ball ? 1.5 : 1);
          if (!u && !v) continue;
          const move = overlap / (u + v),
            hit = Math.max(0, (((p.vx - q.vx) * nx + (p.vy - q.vy) * ny) * 1.58) / (u + v));
          p.x -= nx * move * u;
          p.y -= ny * move * u;
          q.x += nx * move * v;
          q.y += ny * move * v;
          p.vx -= hit * nx * u;
          p.vy -= hit * ny * u;
          q.vx += hit * nx * v;
          q.vy += hit * ny * v;
          // Static contacts must not convert gravity into angular velocity.
          if (hit > 2.6) {
            p.spin -= ny * hit * 0.17 * u;
            q.spin += ny * hit * 0.17 * v;
          } else if (p.fall && q.fall) {
            if (u) settle(p);
            if (v) settle(q);
          }
        }
      }
      for (const p of bodies) {
        if (p === drag?.p || ghost(p)) continue;
        p.x = limit(p.x, edge(p, -90) + 1, w - edge(p, 90) - 1);
        if (p.y + edge(p) < rest - 108) continue;
        const bottom = support(p, cord);
        if (p.y >= bottom || (p.wasGrounded && bottom - p.y < 1.8 && p.vy > -0.5)) {
          const speed = cord.speedAt(p.contactX);
          const impact = Math.max(0, p.vy - speed);
          const mass = masses[p.id] ?? 1;
          const slope = cord.slopeAt(p.contactX);
          const bounce = impact > 3.1 && !p.wasGrounded;
          if (bounce) cord.impulse(p.contactX, Math.min(9, impact * 0.27 * Math.sqrt(mass)), 3.8);
          p.y = bottom;
          p.grounded = !bounce;
          p.vy = bounce ? Math.min(-1, speed - impact * 0.47) : limit(speed, -2, 2);
          if (bounce || Math.abs(slope) > 0.63) {
            p.vx += limit(slope, -0.7, 0.7) * (bounce ? impact * 0.48 : 0.31);
          }
          if (p.ball) {
            p.vx *= 0.985;
            p.spin = (p.vx * 57.3) / p.r;
          } else {
            p.vx *= 0.966;
            p.spin = p.spin * 0.8 + p.vx * 0.11;
          }
          if (!bounce) settle(p);
        }
      }
    }
  }
  function settle(p) {
    p.spin *= 0.69;
    p.vx *= 0.91;
    if (Math.abs(p.vx) < 0.18) p.vx = 0;
    if (Math.abs(p.spin) < 0.16) p.spin = 0;
  }
  // The ball crosses the collection only while it is loose on the line.
  function ghost(p) {
    return p.ball && ball.state !== 'loose';
  }
  function frame(t) {
    frameId = 0;
    if (!visible || document.hidden) return;
    remain += Math.min(48, t - stamp);
    stamp = t;
    // Paint once per simulation update, even on 120/144 Hz displays.
    const advanced = remain >= 1000 / 60;
    while (remain >= 1000 / 60) {
      step();
      remain -= 1000 / 60;
    }
    if (advanced) {
      paint();
      quiet++;
      if (mode && !drag && !wave && ball.state === 'loose' && quiet > 120) {
        const canSleep =
          !cord.moving &&
          bodies.every(
            (p) =>
              !p.when && Math.abs(p.spin) < 0.02 && Math.abs(p.vx) < 0.05 && Math.abs(p.vy) < 0.55,
          );
        if (canSleep) return;
      }
    }
    if (
      quiet < (reduced.matches && !mode ? 120 : 420) ||
      drag ||
      wave ||
      !['home', 'loose'].includes(ball.state) ||
      (!mode && !reduced.matches)
    )
      frameId = requestAnimationFrame(frame);
  }
  function wake() {
    quiet = 0;
    if (!frameId && visible && !document.hidden) {
      stamp = performance.now();
      frameId = requestAnimationFrame(frame);
    }
  }
  function coords(e) {
    const rect = stage.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
  function down(e) {
    if (!e.isPrimary || e.button !== 0 || drag) return;
    const p = bodies.find((b) => b.el === e.target),
      line = e.target === hit;
    if ((!p && !line) || (p?.ball && ball.state !== 'loose')) return;
    if (line) e.preventDefault();
    const { x, y } = coords(e);
    e.target.setPointerCapture(e.pointerId);
    drag = {
      id: e.pointerId,
      p,
      line,
      base: p ? p.y : 0,
      x,
      y,
      ox: p ? p.x - x : 0,
      oy: p ? p.y - y : 0,
      time: e.timeStamp,
      moved: 0,
    };
    if (p) {
      p.supports.clear();
      p.grounded = false;
      p.el.classList.add('held');
      p.vx = p.vy = p.spin = 0;
    }
    wake();
  }
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const { x, y } = coords(e),
      { p } = drag,
      dt = Math.max(6, e.timeStamp - drag.time);
    drag.moved += Math.abs(x - drag.x) + Math.abs(y - drag.y);
    if (p) {
      const x1 = limit(x + drag.ox, edge(p, -90), w - edge(p, 90)),
        y1 = limit(y + drag.oy, edge(p, 180), lineAt(x1) - edge(p) + 12);
      if (p.ball) {
        // The line resists: the deeper the pull, the less it gives.
        const free = drag.base,
          raw = y + drag.oy,
          deep = h + SLACK - p.r - free;
        const y2 =
          raw > free ? free + deep * Math.tanh(((raw - free) / deep) * 1.15) : Math.max(p.r, raw);
        p.vx = limit(((x1 - p.x) * 16) / dt, -29, 29);
        p.vy = limit(((y2 - p.y) * 16) / dt, -30, 30);
        p.x = limit(x1, p.r, w - p.r);
        p.y = y2;
        p.a += p.vx * 2;
        Object.assign(drag, { x, y, time: e.timeStamp });
        return;
      }
      p.vx = limit(((x1 - p.x) * 16) / dt, -29, 29);
      p.vy = limit(((y1 - p.y) * 16) / dt, -30, 30);
      p.x = x1;
      p.y = y1;
      p.a += p.vx * 0.17;
    }
    Object.assign(drag, { x, y, time: e.timeStamp });
  }
  function toss(p) {
    p.vy = p.y < rest * 0.4 ? 10 : -18;
    p.vx = p.x < w / 2 ? 9 : -9;
    p.spin = p.vx * 0.68;
    wake();
  }
  function pluck(x, strength) {
    cord.impulse(x, -8);
    for (const p of bodies)
      if (p.y + p.r > rest - 80) {
        const gain = Math.max(0, 1 - (Math.abs(p.x - x) / w) * 2);
        p.vy -= gain * strength;
        p.vx += ((p.x - x) / w) * 8 * gain;
        p.spin = (p.x < x ? -1 : 1) * gain * 6;
      }
    wake();
  }
  function end(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const { p, moved, x, y, time } = drag;
    if (p) {
      p.el.classList.remove('held');
      if (p.ball) {
        const power = pullPower();
        drag = null;
        if (moved < 6) wind();
        else if (power > 0.04) shoot(power);
        else if (e.timeStamp - time > 90) p.vx = p.vy = 0;
        wake();
        return;
      }
      if (moved < 6) toss(p);
      else {
        if (e.timeStamp - time > 90) p.vx = p.vy = 0;
        if (!p.fall) {
          // Keep the new centre when floating. Quick flicks carry on a little.
          park(p, p.x, p.y);
          if (Math.hypot(p.vx, p.vy) < 8) {
            p.vx *= 0.16;
            p.vy *= 0.16;
          }
        }
        p.spin = p.vx * 0.46;
      }
    } else pluck(x, Math.min(26, 12 + Math.abs(y - rest) * 0.25));
    drag = null;
    wake();
  }
  function park(p, x, y) {
    p.x0 = limit(x, p.size * 0.51, w - p.size * 0.51);
    p.y0 = limit(y, p.size * 0.51, rest - p.size * 0.51);
    p.parked = { x: p.x0 / w, y: p.y0 / rest };
  }
  function key(e) {
    if (e.detail !== 0) return;
    const p = bodies.find((b) => b.el === e.target);
    if (p?.ball) wind();
    else if (p) toss(p);
  }
  function lineKey(e) {
    const p = bodies.find((b) => b.el === e.target);
    if (
      p &&
      !p.ball &&
      !mode &&
      ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)
    ) {
      e.preventDefault();
      const d = e.shiftKey ? 48 : 16;
      park(
        p,
        p.x0 + d * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')),
        p.y0 + d * ((e.key === 'ArrowDown') - (e.key === 'ArrowUp')),
      );
      wake();
    }
    if (e.target === hit && ['Enter', ' '].includes(e.key)) {
      e.preventDefault();
      pluck(w * 0.5, 23);
    }
  }
  const events = {
    pointerdown: down,
    pointermove: move,
    pointerup: end,
    pointercancel: end,
    lostpointercapture: end,
    click: key,
    keydown: lineKey,
  };
  for (const [k, v] of Object.entries(events)) stage.addEventListener(k, v);
  const resize = new ResizeObserver(shape);
  resize.observe(stage);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  view.observe(stage);
  document.addEventListener('visibilitychange', wake);
  shape();
  if (dropped.current) drop();
  return {
    drop,
    recall: wind,
    lean(v) {
      lean.a = v;
      lean.v = 0;
    },
    stop() {
      view.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frameId);
      for (const [k, v] of Object.entries(events)) stage.removeEventListener(k, v);
      document.removeEventListener('visibilitychange', wake);
    },
  };
}
