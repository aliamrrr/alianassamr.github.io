// All positions use viewport pixels. Birds never take focus or intercept a click.
const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
const perches =
  '.ltr, .paperboard, .snapshot, .negative, .brand-art, .journey h1, .hero-headline, .rescue, .brick, .cast-grid button, .case h1';
function inView(el) {
  const { width, top, bottom } = el.getBoundingClientRect();
  return width > 0 && top > 104 && top < innerHeight - 16 && bottom > 0;
}
function point(el, ratio) {
  const r = el.getBoundingClientRect();
  return {
    x: r.x + r.width * ratio,
    y: r.top + (el.matches('.ltr,.rescue') ? r.height * 0.14 : 0),
  };
}

export function startFlock(root) {
  const birds = Array.from(root.children, (el, index) => ({
    el,
    index,
    x: index ? innerWidth + 20 : -20,
    y: innerHeight * 0.35,
    dir: index ? -1 : 1,
    depart: 0,
    finish: 0,
    target: null,
  }));
  let frame,
    nextChoice = 0,
    rescue = null,
    lastMouse = 0,
    paused = false;
  const size = () => birds[0].el.offsetWidth;
  const bounds = ({ x, y }) => ({
    x: clamp(x, 22, innerWidth - 22),
    y: clamp(y, 48, innerHeight - 5),
  });
  function go(bird, destination, delay = 0, speed = 1) {
    const from = { x: bird.x, y: bird.y };
    const to = bounds(destination());
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    const depart = performance.now() + delay;
    const finish = depart + clamp(280 + distance * 1.12, 350, 1450) / speed;
    Object.assign(bird, {
      from,
      depart,
      finish,
      target: destination,
      arc: Math.min(32 + distance * 0.21, innerHeight * 0.23),
      dir: to.x > bird.x ? 1 : -1,
    });
  }
  function tour() {
    const spots = Array.from(document.querySelectorAll(perches)).filter(inView);
    const roll = () => spots.splice(Math.floor(Math.random() * spots.length), 1)[0];
    const lead = roll();
    birds.forEach((bird, i) => {
      const perch = i && (!lead || lead.offsetWidth < 110 || Math.random() > 0.45) ? roll() : lead;
      const ratio = perch?.matches('.ltr') ? 0.5 : i ? 0.77 : 0.23;
      const fallback = {
        x: innerWidth * (i ? 0.84 : 0.16),
        y: innerHeight * (0.34 + Math.random() * 0.44),
      };
      go(bird, perch ? () => point(perch, ratio) : () => fallback, i * 165);
    });
    nextChoice = performance.now() + 4200 + Math.random() * 2400;
  }
  function approach(el) {
    birds.forEach((bird, i) => go(bird, () => point(el, i ? 0.86 : 0.14), 110 * i, 1.35));
    nextChoice = performance.now() + 3600;
  }
  function avoid(e) {
    const now = performance.now();
    if (now < lastMouse || rescue || paused) return;
    for (const b of birds) {
      if (now < b.finish || Math.hypot(e.clientX - b.x, e.clientY - b.y + 10) > 39) continue;
      const side = b.x > innerWidth * 0.5 ? -1 : 1;
      const hop = { x: b.x + side * (76 + Math.random() * 90), y: b.y + (b.y < 175 ? 100 : -70) };
      go(b, () => hop, 0, 1.32);
      nextChoice = now + 800;
      lastMouse = now + 650;
    }
  }
  function watch(e) {
    if (rescue || paused) return;
    const el = e.target.closest('.negative,.brick,.stop,.keepsake,.relic');
    if (el && !el.contains(e.relatedTarget) && inView(el)) approach(el);
  }
  function call(e) {
    if (rescue || paused || e.target.closest('button,a,dialog,input,textarea,.relic,.pull')) return;
    const { clientX: x, clientY: y } = e;
    birds.forEach((b, i) => go(b, () => ({ x: x + (i ? 32 : -32), y: y - 6 }), i * 160, 1.32));
    nextChoice = performance.now() + 2350;
  }
  function help(e) {
    if (e.animationName !== 'topple') return;
    const sign = e.target;
    rescue = sign;
    // Follow the actual rotation so the beak stays next to the falling stem.
    const tip = () => {
      const r = sign.parentElement.getBoundingClientRect();
      const a = (parseFloat(getComputedStyle(sign).rotate) * Math.PI) / 180 || 0;
      return {
        x: r.x + r.width * 0.5 + Math.sin(a) * r.height * 0.69 - size() * 0.41,
        y: r.y + r.height * (0.84 - Math.cos(a) * 0.69) + size() * 0.18,
      };
    };
    const foot = () => {
      const r = sign.parentElement.getBoundingClientRect();
      return {
        x: r.x + r.width * 0.5 + size() * 0.45 + Math.max(0, tip().x - r.x + size() * 0.4),
        y: r.y + r.height * 0.89,
      };
    };
    go(birds[0], tip, 110, 1.32);
    go(birds[1], foot, 0, 1.42);
  }
  function release(e) {
    if (e.target !== rescue) return;
    rescue = null;
    nextChoice = 0;
  }
  function replan() {
    if (!rescue) nextChoice = performance.now() + 100;
  }
  function paint(b, now) {
    if (!b.target || now < b.depart) return;
    const t = clamp((now - b.depart) / (b.finish - b.depart), 0, 1);
    const to = bounds(b.target());
    const progress = t * t * (3 - 2 * t);
    const flying = t < 1 || (!!rescue && !b.index);
    const beat = (now - b.finish) % 3700;
    const hop = !rescue && beat > 900 && beat < 1380;
    const arch = Math.sin(Math.PI * t);
    const lift = hop ? Math.abs(Math.sin(((beat - 900) * Math.PI) / 240)) * 7 : 0;
    b.x = b.from.x + (to.x - b.from.x) * progress;
    b.y = Math.max(40, b.from.y + (to.y - b.from.y) * progress - arch * b.arc - lift);
    if (t === 1) b.dir = rescue ? (b.index ? -1 : 1) : b.x > birds[1 - b.index].x ? -1 : 1;
    const tilt = flying ? -16 * Math.sin(2 * Math.PI * t) : beat > 1800 && beat < 2100 ? 17 : 0;
    const pose = flying ? 'flight' : beat > 2450 && beat < 2900 ? 'sing' : 'rest';
    if (b.el.dataset.pose !== pose) b.el.dataset.pose = pose;
    b.el.style.transform =
      'translate3d(' +
      b.x +
      'px,' +
      b.y +
      'px,0) translate(-50%,-88%) scaleX(' +
      -b.dir +
      ') rotate(' +
      -tilt +
      'deg)';
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (rescue && !rescue.isConnected) rescue = null;
    const still = !!document.querySelector('.cinema[data-paused="true"],dialog[open]');
    if (paused !== still) {
      paused = still;
      root.hidden = still;
      if (!still) nextChoice = 0;
    }
    if (still) return;
    if (!rescue && now >= nextChoice) tour();
    birds.forEach((b) => paint(b, now));
  }
  const events = {
    pointerover: watch,
    pointermove: avoid,
    pointerdown: call,
    animationstart: help,
    animationend: release,
    animationcancel: release,
    resize: replan,
    scroll: replan,
  };
  for (const [type, fn] of Object.entries(events))
    window.addEventListener(type, fn, { passive: true });
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    for (const [type, fn] of Object.entries(events)) window.removeEventListener(type, fn);
  };
}
