import test from 'node:test';
import assert from 'node:assert/strict';
import { createDirector, techniques } from '../src/components/repairDirector.js';
import { lift, repairQueue } from '../src/components/repairs.js';

test('Two tugs with a little give bring the object home exactly', () => {
  assert.equal(lift(-1), 0);
  assert.ok(lift(0.32) > lift(0.44));
  assert.ok(lift(0.44) > 0);
  assert.equal(lift(1), 1);
  assert.equal(lift(2), 1);
});

test('Both birds hold different spots on Hello, release cleanly and can repeat', (t) => {
  const sign = {
    parentElement: {
      getBoundingClientRect: () => ({ left: 500, top: 200, width: 25, height: 100 }),
    },
    getBoundingClientRect: () => ({ left: 500, top: 200, width: 25, height: 100 }),
    isConnected: true,
    closest: () => null,
    dataset: {},
    style: {
      removeProperty(key) {
        delete this[key];
      },
    },
  };
  Object.assign(globalThis, {
    innerWidth: 1024,
    innerHeight: 720,
    document: { querySelector: (selector) => (selector === '.rescue .sign' ? sign : null) },
  });
  t.after(() => {
    for (const key of ['innerWidth', 'innerHeight', 'document']) delete globalThis[key];
  });
  const paths = Array.from({ length: 4 }, () => ({
    style: {},
    setAttribute(key, value) {
      this[key] = value;
    },
    removeAttribute(key) {
      delete this[key];
    },
  }));
  const root = { dataset: {}, querySelectorAll: () => paths };
  const birds = [-1, 1].map((side) => ({
    scale: 0.5,
    x: 520 + side * 45,
    y: 200,
    bill: { x: -side * 20, y: -12 },
    fly(target) {
      this.target = target;
    },
  }));
  const choose = createDirector(() => 0.3);
  const request = repairQueue(root, birds, (kind) => ({
    ...choose(kind),
    method: 'tandem',
    swap: false,
  }));
  const scene = request(0);
  assert.equal(scene.kind, 'hello');
  assert.equal(scene.advance(1800), true);
  scene.draw();
  const [, left, right] = paths;
  assert.equal(left.style.opacity, 1);
  assert.equal(right.style.opacity, 1);
  assert.match(left.d, /^M495 188Q/);
  assert.match(right.d, /^M545 188Q/);
  const end = (path) => path.d.split('m')[0].split(' ').slice(-2).map(Number);
  assert.ok(end(left)[0] < end(right)[0]);
  assert.ok(birds[0].target().x < birds[1].target().x);
  assert.equal(scene.advance(3900), false);
  scene.clear();
  assert.ok(paths.every((path) => !path.d));
  assert.equal(sign.style.rotate, undefined);
  assert.equal(request(7500), null);
  const replay = request(7510, 'hello');
  sign.isConnected = false;
  assert.equal(replay.advance(7800), false);
  replay.clear();
  assert.equal(root.dataset.repair, undefined);
});

test('Every repair uses all six methods before repeating, even across a shuffle', () => {
  let seed = 5;
  const choose = createDirector(() => (seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const kind of ['hello', 'period', 'photo', 'seam', 'block', 'hub', 'crest']) {
    let last;
    for (let round = 0; round < 12; round++) {
      const methods = new Set();
      for (const _ of techniques) {
        const plan = choose(kind);
        assert.notEqual(plan.method, last);
        methods.add(plan.method);
        last = plan.method;
        for (const f of plan.flights) {
          assert.ok(f.duration + f.delay + 115 < plan.approach);
        }
      }
      assert.equal(methods.size, techniques.length);
    }
  }
});
