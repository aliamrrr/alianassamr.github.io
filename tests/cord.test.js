import test from 'node:test';
import assert from 'node:assert/strict';
import { Cord } from '../src/components/cord.js';
import { collision, support } from '../src/components/outlines.js';

function setup(width = 960) {
  const cord = new Cord();
  cord.resize(width, 500, 80);
  return cord;
}
function settle(cord, loads) {
  for (let i = 0; i < 320; i++) {
    for (const [x, weight] of loads) cord.addLoad(x, weight);
    cord.advance();
  }
}
test('A single load creates two straight spans, with the bend at the load', () => {
  const line = setup();
  settle(line, [[240, 2]]);
  assert.equal(line.heightAt(0), 500);
  assert.equal(line.heightAt(960), 500);
  const lowest = line.heightAt(240);
  assert.ok(lowest > 530);
  for (const x of [120, 600]) assert.ok(Math.abs(line.heightAt(x) - (lowest + 500) / 2) < 0.1);
  assert.equal(line.moving, false);
});
test('A heavier load sags further, lifting it redistributes the tension', () => {
  const line = setup();
  settle(line, [[240, 0.4]]);
  const shallow = line.heightAt(240);
  settle(line, [
    [240, 2.4],
    [720, 0.3],
  ]);
  assert.ok(line.heightAt(240) > shallow);
  assert.ok(line.heightAt(240) > line.heightAt(720));
  settle(line, [[720, 0.3]]);
  assert.ok(line.heightAt(240) < line.heightAt(720));
  settle(line, []);
  assert.ok(Math.abs(line.heightAt(480) - 500) < 0.05);
});
test('Opposite impulses and a pointer pulled beyond the stage remain bounded', () => {
  for (const w of [300, 1800]) {
    const line = setup(w);
    for (let i = 0; i < 120; i++) {
      line.impulse(i % 2 ? -1 : w + 1, 10);
      line.advance({ x: w * 0.6, y: i % 2 ? 999 : -999 });
      for (const value of line.offset) assert.ok(value >= -106 && value <= 120);
    }
    settle(line, []);
    assert.equal(line.moving, false);
    line.resize(w / 2, 300, 50);
    assert.equal(line.heightAt(100), 300);
  }
});
test('A tilted laptop rests on its corner and separated objects do not collide', () => {
  const line = setup();
  const pc = { id: 9, x: 500, y: 300, size: 180, a: 32 };
  const pos = support(pc, line);
  assert.ok(pos < 500);
  // The corner at (166,185) in the source sprite rotates with the chassis.
  const a = (32 * Math.PI) / 180;
  const x = pc.x + ((56 * Math.cos(a) - 75 * Math.sin(a)) * 180) / 220;
  const y = 500 - ((56 * Math.sin(a) + 75 * Math.cos(a)) * 180) / 220;
  assert.ok(Math.abs(pc.contactX - x) < 0.01 && Math.abs(pos - y) < 0.01);
  const ball = { ball: true, x: 100, y: 300, r: 30 };
  assert.equal(collision(pc, ball, {}), 0);
  ball.x = 500;
  assert.ok(collision(pc, ball, {}) > 0);
});
