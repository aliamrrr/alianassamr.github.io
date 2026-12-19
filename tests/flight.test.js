import test from 'node:test';
import assert from 'node:assert/strict';
import { Flyer } from '../src/components/flight.js';

// Run the real flight planner without a canvas or a browser clock.
class TestBird extends Flyer {
  constructor() {
    super({ style: {}, dataset: {} }, false, 0.5, 0, 0);
  }
  resize() {
    this.draw = (pose) => {
      this.pose = pose;
    };
  }
  at(ms) {
    this.render(ms, 1 / 60);
    return [this.x, this.y].map(Math.round);
  }
}

test('Both feet follow a moving support through landing and delayed takeoff', () => {
  const bird = new TestBird();
  const perch = { x: 320, y: 145 };
  bird.fly(() => perch, 0, { duration: 900, face: -1 });
  for (let ms = 900; ms <= 1300; ms += 16) {
    perch.y += 1;
    assert.deepEqual(bird.at(ms), [perch.x, perch.y]);
    assert.equal(bird.pose.tuck, 0);
  }
  bird.fly(() => ({ x: 70, y: 210 }), 1400, { delay: 165 });
  perch.x -= 9;
  perch.y += 6;
  assert.deepEqual(bird.at(1610), [perch.x, perch.y]);
  assert.deepEqual(bird.at(bird.plan.end), [70, 210]);
});

test('Mid-flight redirection skips the perched wait', () => {
  const bird = new TestBird();
  bird.fly(() => ({ x: 400, y: 155 }), 0, { duration: 800 });
  const start = bird.at(350);
  bird.fly(() => ({ x: 200, y: 300 }), 350, { delay: 180 });
  assert.equal(bird.plan.launch, 350);
  assert.notDeepEqual(bird.at(440), start);
  assert.equal(bird.landed, false);
  assert.ok(bird.pose.open > 0);
});
