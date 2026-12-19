// Vertical displacement of a light elastic cord under point loads. The two
// ends are fixed. Every position, including the hit target, uses this mesh.
const SEGMENTS = 96;
const SUBSTEPS = 3;
const WAVE_SPEED = 2.4; // mesh intervals per 60 Hz tick. Keep below SUBSTEPS.
const DAMPING = 0.969;
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));

export class Cord {
  constructor() {
    this.offset = new Float64Array(SEGMENTS + 1);
    this.velocity = new Float64Array(SEGMENTS + 1);
    this.pressure = new Float64Array(SEGMENTS + 1);
    this.loads = new Float64Array(SEGMENTS + 1);
  }

  resize(width, baseline, clearance) {
    this.width = width;
    this.baseline = baseline;
    this.clearance = clearance;
    this.offset.fill(0);
    this.velocity.fill(0);
    this.pressure.fill(0);
    this.loads.fill(0);
  }

  index(x) {
    return clamp((x / this.width) * SEGMENTS, 0, SEGMENTS - 1e-6);
  }

  sample(values, x) {
    if (x >= this.width) return values[SEGMENTS];
    const pos = this.index(x),
      left = Math.floor(pos);
    return values[left] + (values[left + 1] - values[left]) * (pos - left);
  }

  heightAt(x) {
    return this.baseline + this.sample(this.offset, x);
  }
  speedAt(x) {
    return this.sample(this.velocity, x);
  }

  slopeAt(x) {
    const dx = this.width / SEGMENTS;
    return (this.heightAt(x + dx) - this.heightAt(x - dx)) / (2 * dx);
  }

  impulse(x, amount, radius = 4) {
    const centre = this.index(x);
    const start = Math.max(1, Math.ceil(centre - radius));
    const end = Math.min(SEGMENTS - 1, Math.floor(centre + radius));
    for (let i = start; i <= end; i++) {
      const influence = 1 - Math.abs(i - centre) / radius;
      this.velocity[i] += amount * influence;
    }
  }

  // Split a load between adjacent nodes. Both force and moment are preserved.
  addLoad(x, weight) {
    const pos = this.index(x),
      left = Math.floor(pos),
      fraction = pos - left;
    this.loads[left] += weight * (1 - fraction);
    this.loads[left + 1] += weight * fraction;
  }

  // A heavier load stretches the cord and raises its tension. Estimate
  // effective load by leverage: objects near the pins deflect it less.
  advance(grip = null) {
    const { offset: y, velocity: v, pressure, loads } = this;
    let moment = 0;
    for (let i = 1; i < SEGMENTS; i++) {
      const x = i / SEGMENTS;
      // Spread a change of support over a few ticks. Contact can switch
      // between adjacent corners without feeding energy back into the string.
      pressure[i] += (loads[i] - pressure[i]) * 0.125;
      moment += x * (1 - x) * pressure[i];
    }
    const capacity = this.clearance * 1.62;
    const compliance = capacity / (0.44 + moment * 0.79) / SEGMENTS;
    const gripIndex = grip && clamp(this.index(grip.x), 1, SEGMENTS - 1);
    const dt = 1 / SUBSTEPS;
    let peak = 0;
    for (let pass = 0; pass < SUBSTEPS; pass++) {
      for (let i = 1; i < SEGMENTS; i++) {
        const curvature = y[i - 1] - 2 * y[i] + y[i + 1];
        const acceleration = WAVE_SPEED ** 2 * (curvature + compliance * pressure[i]);
        v[i] = (v[i] + acceleration * dt) * DAMPING;
      }
      for (let i = 1; i < SEGMENTS; i++) {
        const next = y[i] + v[i] * dt;
        y[i] = clamp(next, -106, this.clearance + 40);
        if (next !== y[i]) v[i] = 0;
        peak = Math.max(peak, Math.abs(v[i]));
      }
      if (grip) {
        // Only constrain the contact patch. Tension carries the pull to both pins.
        const depth = clamp(grip.y - this.baseline, -98, this.clearance + 39);
        const centre = Math.round(gripIndex);
        for (let i = Math.max(1, centre - 2); i <= Math.min(SEGMENTS - 1, centre + 2); i++) {
          const weight = Math.max(0, 1 - Math.abs(i - gripIndex) / 2.5);
          y[i] += (depth - y[i]) * weight * 0.68;
          v[i] *= 1 - weight;
        }
      }
    }
    this.loads.fill(0);
    this.moving = peak > 0.035;
  }

  path() {
    const dx = this.width / SEGMENTS;
    let d = 'M0 ' + this.baseline;
    for (let i = 1; i <= SEGMENTS; i++) {
      d += ' L' + (i * dx).toFixed(2) + ' ' + (this.baseline + this.offset[i]).toFixed(2);
    }
    return d;
  }
}
