// Local coordinates are in pen units. Feet touch y=0, bill points to the left.
// The body turns independently of the feet. The returned bill tip is also the
// attachment point for the messenger's paper.
const { sin, cos, PI } = Math;
const mix = (a, b, t) => a + (b - a) * t;
const rad = PI / 180;
const ink = '#121210',
  paper = '#fffdf6',
  hatch = '#57554d';
const paths = new Map();
function line(ctx, d, fill = null, weight = 1.6, color = ink) {
  let path = paths.get(d);
  if (!path) {
    path = new Path2D(d);
    paths.set(d, path);
  }
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(path);
  }
  if (weight) {
    ctx.lineWidth = weight;
    ctx.strokeStyle = color;
    ctx.stroke(path);
  }
}
function oval(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

// A bent leading edge with seven separately swept primaries. The wrist folds
// on recovery and opens on the power stroke. The far wing trails the near one.
function wing(c, swift, far, pose) {
  const { phase, open, glide, brake, bank } = pose;
  const beat = phase - (far ? 0.14 : 0);
  const recovery = Math.max(0, -cos(beat)) * (1 - glide);
  const stroke = mix(sin(beat), far ? -0.52 : -0.24, glide);
  const side = far ? -1 : 1;
  const span = (swift ? 51 : 41) * open * (1 - 0.18 * recovery);
  const reach = span * (1 - 0.13 * Math.abs(bank));
  const perpendicular = Math.sqrt(Math.max(0, 1 - stroke * stroke));
  const spread = (swift ? 19 : 22) + brake * 9 - recovery * 7;
  const elbowX = 8 - open * 12 + spread * 0.18 + side * perpendicular * 6;
  const elbowY = -2 + span * 0.32 * stroke;
  const wristX = 15 - open * 23 + recovery * 12 + side * perpendicular * 12;
  const wristY = span * (stroke * 0.63 - 0.09 + side * bank * 0.19);
  const tipX = mix(27, 8 + side * (12 + perpendicular * 9) + recovery * 15 - brake * 11, open);
  const tipY = reach * (stroke + side * bank * 0.23 + 0.19 * recovery);
  c.save();
  c.translate(-6, far ? -6 : -4);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(elbowX - 6, elbowY, wristX, wristY);
  c.quadraticCurveTo(wristX + 2, wristY * 1.16, tipX, tipY);
  const feathers = [];
  for (let i = 1; i <= 7; i++) {
    const t = i / 7;
    const x = tipX + spread * Math.sin(t * 1.91) + 5 * t;
    const y = tipY * (1 - t * (swift ? 0.66 : 0.5)) + 4 * t + 4 * t * t;
    const prev = feathers.at(-1) || [tipX, tipY];
    c.quadraticCurveTo(prev[0] - 3, prev[1] * 0.83, x, y);
    feathers.push([x, y]);
  }
  c.quadraticCurveTo(13, 10, 0, 4);
  c.closePath();
  c.fillStyle = far ? '#494946' : ink;
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 1.55;
  c.stroke();
  if (!far) {
    c.clip();
    c.strokeStyle = paper;
    c.lineWidth = 1.2;
    for (const [x, y] of feathers) {
      c.beginPath();
      c.moveTo(x - 1, y * 0.96);
      c.lineTo(wristX + 8 + (x - tipX) * 0.27, wristY * 0.84 + 2);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(0, 1);
    c.quadraticCurveTo(elbowX, elbowY, wristX + 1, wristY * 0.88);
    c.quadraticCurveTo(wristX + 17, wristY * 0.68, 19, 6);
    c.quadraticCurveTo(7, 8, 0, 1);
    c.fillStyle = swift ? '#525453' : '#b6ad98';
    c.fill();
    c.stroke();
  }
  c.restore();
}

function tail(c, swift, p) {
  c.save();
  c.translate(11, 0);
  c.rotate(p.tail * rad);
  const fan = 1 + p.brake * 0.92 + 0.18 * p.open;
  c.scale(1, fan);
  if (swift) {
    line(c, 'M-2 -5 Q16 -3 39 -10 Q26 -3 18 1 L40 9 Q17 6 -2 5Z', ink, 1.3);
    line(c, 'M4 -2L21 -4M5 2L22 4', null, 1.4, paper);
  } else {
    line(c, 'M-3 -5L34 -4Q37 -3 33 0L34 2Q32 5 26 5L-2 4Z', ink, 1.2);
    line(c, 'M5 -2L30 -2M7 1L29 2', null, 1.3, paper);
  }
  c.restore();
}

function folded(c, swift) {
  line(
    c,
    swift
      ? 'M-10 -5Q-1 -15 15 -7L34 5Q17 4 5 3Q-7 2 -10 -5Z'
      : 'M-9 -6Q2 -15 15 -6L27 6Q11 5 3 3Q-7 2 -9 -6Z',
    ink,
    1.8,
  );
  line(c, 'M-6 -5Q3 -9 11 -5L18 0Q5 0 -3 -2Z', swift ? '#545554' : '#988d77', 1.25);
  line(c, 'M0 -3L12 -1M7 0L21 3M5 -7L14 -4', null, 1.35, paper);
}

function face(c, swift, p) {
  // Register the envelope at the end of the upper mandible, even during head tilts.
  const x = -17 - 2 * p.open,
    y = swift ? -8 : -10;
  const angle = (p.look - p.pitch * 0.56) * rad;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(1 - 0.15 * p.turn, 1);
  line(c, 'M-7 0L-19 2L-8 5Z', ink, 1.2);
  c.save();
  c.translate(-8, 4);
  c.rotate(-p.chirp * 0.54);
  line(c, 'M0 0L-11 -2L-1 2Z', ink, 1);
  c.restore();
  line(c, 'M-9 5Q-13 0 -9 -7Q-5 -14 5 -11Q11 -10 15 -2L14 7Q11 14 -1 12Q-8 11 -9 5Z', paper, 0);
  line(c, 'M-9 5Q-14 -4 -6 -10Q5 -17 15 -3L16 2Q9 1 4 4L-8 3Z', ink, 1.55);
  if (swift) {
    line(c, 'M-10 4L-5 3L6 5Q-2 14 -10 7Z', '#bf5530', 1.05);
    line(c, 'M-8 10Q-1 13 8 8L10 12Q0 17 -8 10', ink, 1);
  } else {
    line(c, 'M-9 4Q-4 3 1 2Q4 -2 10 2Q13 7 6 8L-2 10Z', paper, 0.75);
    oval(c, 6, 5, 2.4, 2.2, ink);
    line(c, 'M-10 4Q-9 11 -1 13L4 9Q-6 10 -10 4Z', ink, 1);
    line(c, 'M-8 -7Q0 -13 9 -7', null, 2.2, '#aa8c68');
  }
  oval(c, -5, -2, 3.2, Math.max(0.4, 3.1 * p.eye), paper);
  oval(c, -5, -2, 2.4, Math.max(0.3, 2.5 * p.eye), ink);
  if (p.eye > 0.5) oval(c, -5.7, -2.8, 0.76, 0.76, paper);
  c.restore();
  const tip = -19 * (1 - 0.15 * p.turn);
  return [x + tip * cos(angle) - 2 * sin(angle), y + tip * sin(angle) + 2 * cos(angle)];
}

function leg(c, offset, p) {
  const tuck = p.tuck,
    hip = offset - 1;
  const foot = offset + tuck * 12;
  const y = mix(0, p.bodyY + 8, tuck);
  const knee = hip + 4 + tuck * 4;
  c.beginPath();
  c.moveTo(hip, p.bodyY + 6);
  c.lineTo(knee, (p.bodyY + y) * 0.5 + 5);
  c.lineTo(foot, y - 1);
  c.lineTo(foot + 3, y);
  c.moveTo(foot, y - 1);
  c.quadraticCurveTo(foot - 5, y - 2, foot - 6, y + 1);
  c.strokeStyle = ink;
  c.lineWidth = 1.95;
  c.stroke();
}

export function makeIllustration(canvas, swift, unit) {
  const c = canvas.getContext('2d');
  const ratio = Math.max(2, Math.min(3, window.devicePixelRatio));
  const size = 140 * unit;
  canvas.width = canvas.height = Math.round(size * ratio);
  canvas.style.width = canvas.style.height = size + 'px';
  const res = canvas.width / 140;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  return function draw(p) {
    c.resetTransform();
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.setTransform(res, 0, 0, res, 70 * res, 88 * res);
    if (p.turn > 0.88) {
      // A brief face-on view hides the profile switch during a bank or a hop.
      c.save();
      c.translate(0, p.bodyY);
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        line(c, 'M6 4Q13 10 5 20M6 20l5 1', null, 2.1);
        c.scale(1 + p.open * 1.6, 1);
        line(c, 'M5 -6Q16 -10 19 9L10 13Z', ink);
        c.restore();
      }
      oval(c, 0, 1, 14, 16, ink);
      oval(c, 0, 2, 12, 13, paper);
      oval(c, 0, -10, 12, 11, ink);
      oval(c, -6, -10, 1.8, 1.8, paper);
      oval(c, 6, -10, 1.8, 1.8, paper);
      line(c, 'M-4 -8H4L0 -3Z', swift ? '#c16b37' : '#d7bd85', 0);
      c.restore();
      return { x: 0, y: 0 };
    }
    c.scale(-p.dir * (1 - p.turn * 0.34), 1);
    leg(c, 5, p);
    leg(c, -4, p);
    c.translate(0, p.bodyY);
    c.rotate(p.pitch * rad);
    tail(c, swift, p);
    if (p.open > 0.1) wing(c, swift, true, p);
    line(
      c,
      swift
        ? 'M-23 -4Q-19 -13 -3 -11Q12 -10 24 -1Q13 9 2 12Q-17 16 -23 -4Z'
        : 'M-23 -4Q-19 -14 -3 -13Q13 -12 23 0Q13 14 0 15Q-22 16 -23 -4Z',
      paper,
      2.15,
    );
    line(c, 'M-9 7l5 3M-4 7l5 2M4 6l4 1', null, 1.2, hatch);
    const bill = face(c, swift, p);
    if (p.open < 0.32) folded(c, swift);
    if (p.open > 0.1) wing(c, swift, false, p);
    const a = p.pitch * rad;
    return {
      x: -p.dir * (1 - p.turn * 0.34) * unit * (bill[0] * cos(a) - bill[1] * sin(a)),
      y: unit * (p.bodyY + bill[0] * sin(a) + bill[1] * cos(a)),
    };
  };
}
