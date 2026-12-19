// Visible hulls in a 220 × 220 local frame. The numbered outlines come from
// the two sprite sheets, sampled in 48 directions at alpha > 150/255.
// prettier-ignore
export const hulls = {
  0: [[203,107],[202,122],[200,135],[196,146],[189,160],[183,169],[167,185],[159,190],[149,195],[141,198],[125,202],[100,203],[94,203],[85,201],[73,197],[66,193],[60,190],[53,183],[39,168],[31,156],[27,148],[21,132],[20,128],[20,108],[23,91],[28,77],[36,63],[43,52],[52,42],[62,34],[72,27],[81,23],[90,20],[101,18],[121,18],[134,20],[150,26],[155,29],[167,37],[171,41],[183,54],[188,62],[200,86],[202,96]],
  3: [[215,116],[213,132],[209,138],[36,192],[31,192],[18,184],[11,148],[11,141],[14,126],[17,114],[26,99],[60,56],[110,31],[114,29],[119,28],[131,28],[143,32],[167,49],[191,72],[207,98],[213,110]],
  4: [[211,156],[211,174],[209,178],[61,179],[12,179],[8,177],[7,172],[8,63],[10,59],[59,26],[159,26],[208,57]],
  9: [[214,136],[214,141],[166,185],[160,187],[155,187],[11,156],[7,153],[6,148],[9,39],[11,35],[16,32],[169,48],[183,50],[186,53]],
  10: [[214,98],[214,106],[212,116],[207,127],[203,134],[192,144],[186,148],[165,158],[129,170],[97,177],[75,178],[60,177],[54,176],[45,172],[39,170],[32,165],[22,155],[18,150],[13,142],[9,134],[7,126],[6,119],[6,108],[7,103],[10,97],[12,92],[16,87],[23,79],[27,76],[35,70],[40,68],[104,48],[137,42],[144,41],[156,42],[167,44],[176,47],[183,51],[189,56],[203,71],[207,76],[211,86]],
  11: [[181,66],[181,73],[155,209],[152,213],[143,214],[46,199],[40,195],[39,189],[64,53],[67,49],[123,7],[146,9],[150,11]],
  14: [[214,182],[214,191],[213,197],[208,202],[203,204],[198,205],[26,208],[20,207],[14,204],[10,201],[7,196],[6,188],[12,65],[13,59],[15,55],[17,50],[28,41],[53,23],[61,21],[158,11],[165,12],[169,14],[174,18],[198,51],[201,56],[204,71]],
  16: [[177,46],[177,50],[157,197],[152,203],[144,208],[140,210],[125,213],[107,214],[88,213],[76,210],[72,209],[62,202],[59,198],[59,194],[43,48],[50,26],[54,23],[60,21],[123,6],[127,6]],
  postgres: [[1,43],[25,10],[66,10],[206,55],[210,191],[13,191]],
  embedding: [[4,182],[8,153],[75,19],[166,15],[211,162],[216,182],[123,198]],
  nodes: [[8,48],[21,18],[105,11],[208,38],[210,59],[208,168],[101,205],[8,168]],
  branch: [[22,33],[43,8],[66,13],[177,29],[191,57],[168,81],[83,188],[56,208],[29,193]],
  note: [[9,70],[25,52],[191,54],[211,73],[209,135],[180,149],[75,149],[40,175],[35,150],[10,132]],
};

// Cache rotated offsets. The collision solver samples the same pose several
// times in one frame, and the rope can move under a stationary body.
const axes = Array.from({ length: 16 }, (_, i) => {
  const angle = (i * Math.PI) / 16;
  return { x: Math.cos(angle), y: Math.sin(angle) };
});

function rotate(body) {
  if (body.pose === body.a) return;
  const outline = hulls[body.id];
  const radians = (body.a * Math.PI) / 180;
  const cos = (Math.cos(radians) * body.size) / 220;
  const sin = (Math.sin(radians) * body.size) / 220;
  const points = (body.points ??= new Float32Array(outline.length * 2));
  let left = 0,
    right = 0,
    top = 0,
    bottom = 0;
  for (let i = 0; i < outline.length; i++) {
    const x = outline[i][0] - 110,
      y = outline[i][1] - 110;
    const dx = (points[2 * i] = x * cos - y * sin);
    const dy = (points[2 * i + 1] = x * sin + y * cos);
    left = Math.max(left, -dx);
    right = Math.max(right, dx);
    top = Math.max(top, -dy);
    bottom = Math.max(bottom, dy);
  }
  // A fixed set of face normals bounds the hull tightly without testing
  // every pair of edges. Cache intervals until orientation changes.
  const ranges = (body.ranges ??= new Float32Array(2 * axes.length));
  for (let i = 0; i < axes.length; i++) {
    const axis = axes[i];
    let min = Infinity,
      max = -Infinity;
    for (let n = 0; n < points.length; n += 2) {
      const value = points[n] * axis.x + points[n + 1] * axis.y;
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
    ranges[2 * i] = min;
    ranges[2 * i + 1] = max;
  }
  Object.assign(body, { left, right, top, bottom, pose: body.a });
}

export function edge(body, angle = 0) {
  if (!hulls[body.id]) return body.r;
  rotate(body);
  if (angle === 180) return body.top;
  if (angle === -90) return body.left;
  if (angle === 90) return body.right;
  return body.bottom;
}

// Find the lowest admissible centre by testing each vertex against the
// current string. The contact can be far from the centre of the sprite.
export function support(body, rope) {
  let x = body.x,
    floor = Infinity;
  if (hulls[body.id]) {
    rotate(body);
    const points = body.points;
    for (let i = 0; i < points.length; i += 2) {
      const px = body.x + points[i];
      const y = rope.heightAt(px) - points[i + 1];
      if (y < floor) {
        x = px;
        floor = y;
      }
    }
  } else {
    const slope = rope.slopeAt(x);
    x -= (body.r * slope) / Math.hypot(1, slope);
    floor = rope.heightAt(x) - Math.sqrt(Math.max(0, body.r ** 2 - (x - body.x) ** 2));
  }
  body.contactX = x;
  return floor;
}

// Separating-axis contact. The red ball uses its true circular support.
export function collision(a, b, normal) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const reach = (a.ball ? a.r : a.size * 0.65) + (b.ball ? b.r : b.size * 0.65);
  if (Math.abs(dx) > reach || Math.abs(dy) > reach) return 0;
  if (!a.ball) rotate(a);
  if (!b.ball) rotate(b);
  let depth = Infinity;
  for (let i = 0; i < axes.length; i++) {
    const { x, y } = axes[i],
      gap = x * dx + y * dy;
    const forward = (a.ball ? a.r : a.ranges[2 * i + 1]) - (b.ball ? -b.r : b.ranges[2 * i]) - gap;
    if (forward <= 0) return 0;
    const backward = (b.ball ? b.r : b.ranges[2 * i + 1]) - (a.ball ? -a.r : a.ranges[2 * i]) + gap;
    if (backward <= 0) return 0;
    if (forward < depth) {
      depth = forward;
      normal.x = x;
      normal.y = y;
    }
    if (backward < depth) {
      depth = backward;
      normal.x = -x;
      normal.y = -y;
    }
  }
  return depth;
}
