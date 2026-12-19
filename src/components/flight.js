import { makeIllustration } from './birdArt.js';

const { PI, sin, cos, min, max, abs } = Math;
const clamp = (t) => max(0, min(1, t));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const ramp = (t, a, b) => ease(clamp((t - a) / (b - a)));
const pulse = (t, a, b, c) => ramp(t, a, b) * (1 - ramp(t, b, c));
const T = 2 * PI;

// Both the touring birds and the courier use this model. Positions refer to the
// talons. Targets may move while the bird is airborne or after it takes hold.
export class Flyer {
  constructor(el, swift, scale, x, y) {
    this.el = el;
    this.swift = swift;
    this.resize(scale);
    this.x = x;
    this.y = y;
    this.dir = swift ? 1 : -1;
    this.phase = swift ? 1 : 3.1;
    this.seed = Math.random() * 600;
    this.pitch = 0;
    this.look = 0;
    this.started = false;
  }
  resize(scale) {
    this.scale = scale;
    this.draw = makeIllustration(this.el, this.swift, scale);
  }
  fly(getPoint, now, { delay = 0, duration, face = 0, arc = 1 } = {}) {
    const dest = getPoint();
    const dx = dest.x - this.x,
      dy = dest.y - this.y;
    const distance = Math.hypot(dx, dy);
    const inbound = Math.abs(dx) < 18 && face ? face : dx >= 0 ? 1 : -1;
    const restDir = face || inbound;
    const takeoff = this.started && this.landed;
    // Only wait on a real perch. A bird redirected in flight keeps flying.
    const origin = takeoff ? this.plan.getPoint : null;
    const start = now + (takeoff || !this.started ? delay : 0);
    const travel = duration || min(1840, max(510, 330 + distance * (this.swift ? 1.03 : 1.28)));
    const launch = start + (takeoff ? 115 : 0);
    const height = min(178, max(18, distance * 0.225)) * arc;
    this.plan = {
      getPoint,
      origin,
      start,
      launch,
      travel,
      end: launch + travel,
      x: this.x,
      y: this.y,
      fromDir: this.dir,
      inbound,
      restDir,
      takeoff,
      height,
    };
    this.started = true;
  }
  render(
    now,
    dt,
    { still = false, attention, listen = false, carrying = false, hover = false } = {},
  ) {
    const plan = this.plan;
    if (!plan) return;
    const { start, launch, end, travel, height, getPoint, fromDir, inbound } = plan;
    const dest = getPoint();
    const t = still ? 1 : clamp((now - launch) / travel);
    const since = still ? 1100 : now - end;
    const waiting = now < launch && !still;
    if (plan.origin) {
      // The old support may still be floating during the take-off crouch.
      const from = plan.origin();
      plan.x = from.x;
      plan.y = from.y;
      if (!waiting) plan.origin = null;
    }
    const crouch = plan.takeoff && waiting ? pulse(now, start, launch - 35, launch) : 0;
    const landing = since >= 0 && since < 380;
    const clock = still ? 0 : (now + this.seed) * 0.001;
    // Finish turning before contact, so both feet stay planted after landing.
    const pivot = plan.restDir !== inbound ? ramp(since, -310, -35) : 0;
    const hop = sin(PI * pivot);
    const u = clamp((now - start) / max(1, launch - start + travel * 0.17));
    const turning = inbound !== fromDir && !still;
    const turn = max(hop, turning ? sin(PI * u) : 0);
    this.dir = pivot > 0.5 ? plan.restDir : turning && u < 0.5 ? fromDir : inbound;
    this.landed = t >= 1 && !hover;
    const fromGround = plan.takeoff ? ramp(now, launch - 58, launch + 88) : 1;
    const brake = 1 - ramp(t, 0.66, 0.97);
    const flare = pulse(t, 0.64, 0.91, 1);
    const settle = landing ? Math.exp(-since / 100) * sin(since * 0.027) : 0;
    const flying = (!waiting && t < 1) || hover;
    const glide = travel > 790 ? pulse(t, 0.24, 0.48, 0.72) : 0;
    const stretch = fromGround * (hover ? 1 : 1 - ramp(since, -48, 118));
    const open = still ? 0 : stretch * (1 - 0.09 * glide);
    const hz = (this.swift ? 5.8 : 7.25) * (1 + 0.24 * flare - 0.14 * glide);
    this.phase += dt * T * hz;
    const flap = sin(this.phase) * (1 - glide) * open;
    const wingRise = flap * (this.swift ? 1.38 : 1.04) * open;
    // Use a continuous arc with a steep leap, a shallow dive and a small
    // flare. Blend the current target in ahead of the feet touching down.
    const glideX = ease(t);
    const cross = Math.min(85, Math.abs(dest.y - plan.y) * 0.22);
    const bend = cross * sin(PI * t) ** 2 * (this.swift ? -1 : 1);
    const leap =
      min(height, max(18, min(plan.y, dest.y) - 88)) *
      (0.84 * sin(PI * t) + 0.21 * sin(T * t)) *
      (1 - ramp(t, 0.83, 1));
    const lift = flare * min(10, height * 0.13);
    this.x = lerp(plan.x, dest.x, glideX) + bend;
    this.y = lerp(plan.y, dest.y, glideX) - leap - lift + wingRise * brake - hop * 5;
    const roll = sin(T * t);
    const lookAt = attention && Math.hypot(this.x - attention.x, this.y - attention.y) < 210;
    const watch = lookAt ? max(-16, min(18, (this.y - attention.y - 12) * 0.17)) : 0;
    const idle = clock % (this.swift ? 4.7 : 3.85);
    const bob = still ? 0 : pulse(idle, 0.66, 0.82, 0.98) + pulse(idle, 1.08, 1.19, 1.33) * 0.46;
    const song = still || carrying || flying ? 0 : pulse(idle, 2.1, 2.32, 2.68);
    const blink = clock % 3.37;
    const eye = 1 - pulse(blink, 1.38, 1.424, 1.49);
    const breathing = still ? 0 : sin(clock * 4.65) * 0.55;
    const pitch = still
      ? 6
      : !flying
        ? 6 + breathing - crouch * 11 - settle * 7
        : 17 * roll + flare * 34 + wingRise * 1.6;
    const head = still
      ? 0
      : flying
        ? 4
        : watch + song * 13 - bob * (carrying ? 3 : 12) + (listen ? 6 : 0);
    this.pitch = lerp(this.pitch, pitch, still ? 1 : 1 - Math.exp(-dt * 24));
    this.look = lerp(this.look, head, still ? 1 : 1 - Math.exp(-dt * 17));
    const pose = {
      dir: this.dir,
      turn,
      pitch: this.pitch,
      look: this.look,
      bodyY: -20 + breathing + 5 * crouch + settle * 5 + bob * 1.2 + open * 2.7,
      tail: 12 + 9 * roll + 7 * flap + flare * 16 + song * 9 + breathing * 3,
      tuck: hover ? 1 : fromGround * (1 - ramp(t, 0.71, 0.96)),
      phase: this.phase,
      bank: turn * 0.7 + roll * 0.41,
      open,
      glide,
      brake: flare,
      eye,
      chirp: song * max(0, sin(clock * 48)),
    };
    this.bill = this.draw(pose);
    this.el.style.transform =
      'translate3d(' + this.x + 'px,' + this.y + 'px,0) translate(-50%,-62.857143%)';
    const state = this.landed
      ? 'perched'
      : waiting
        ? 'ready'
        : t > 0.74
          ? 'brake'
          : glide > 0.72
            ? 'glide'
            : 'flight';
    if (this.el.dataset.pose !== state) this.el.dataset.pose = state;
  }
}

export function birdScale() {
  return min(0.53, max(0.385, innerWidth / 2830));
}
