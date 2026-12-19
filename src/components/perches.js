import { hulls } from './outlines';

const ledges =
  '.paperboard,.snapshot,.brick,.sampler,.case .asset,.zoo-preview img,.next-project,.signature';
const words =
  '.ltr,.rescue,.case h1:not(.notes-head),.cast-page h1,.cast-grid button span,.missing h1';
const art =
  '.souvenir img,.relic:not(.held) > [data-cut],.charm > [data-cut],.relic:not(.held) > .diagram,.charm > .diagram';
const surfaces = [ledges, words, art].join(',');

// Coordinates on the artwork itself. In particular ALTEN has a wide transparent
// viewBox and the two shoulders of the Belgian shield are below the crown.
const logos = {
  'mark-0': [
    [0.116, 0.091],
    [0.78, 0.09],
  ],
  'mark-1': [
    [0.397, 0.174],
    [0.603, 0.174],
  ],
  'mark-2': [
    [0.11, 0.22],
    [0.89, 0.22],
  ],
  'mark-3': [
    [0.14, 0.01],
    [0.89, 0.006],
  ],
};

function project(el, x, y, angle, scale = 1) {
  const r = el.getBoundingClientRect();
  const c = Math.cos(angle) * scale,
    s = Math.sin(angle) * scale;
  return {
    x: r.left + r.width / 2 + x * c - y * s,
    y: r.top + r.height / 2 + x * s + y * c + 0.75,
  };
}
function rotation(style) {
  return ((parseFloat(style.rotate) || 0) * Math.PI) / 180;
}
function logoPoints(el) {
  if (!el.naturalWidth) return [];
  const points = logos[[...el.classList].find((name) => name in logos)];
  if (!points) return [];
  return points.map(([x, y]) => () => {
    const parent = getComputedStyle(el.parentElement),
      style = getComputedStyle(el);
    const fit = Math.min(
      parseFloat(style.width) / el.naturalWidth,
      parseFloat(style.height) / el.naturalHeight,
    );
    const zoom = (parseFloat(style.scale) || 1) * (parseFloat(parent.scale) || 1);
    return project(
      el,
      (x - 0.5) * el.naturalWidth * fit,
      (y - 0.5) * el.naturalHeight * fit,
      rotation(parent),
      zoom,
    );
  });
}

// Use the same sampled silhouette as the elastic cord. Lock one point to
// the object during idle bobbing so that feet don't slide along the rim.
function cutPoints(el) {
  const hull = hulls[el.dataset.cut];
  if (!hull) return [];
  function pose() {
    const p = getComputedStyle(el.parentElement),
      child = getComputedStyle(el);
    const a = rotation(p) + matrixRotation(p.transform);
    const scale =
      ((parseFloat(child.scale) || 1) * (parseFloat(p.scale) || 1) * parseFloat(child.width)) / 220;
    return { a, scale };
  }
  const { a } = pose();
  const height = ([x, y]) => x * Math.sin(a) + y * Math.cos(a);
  const [x, y] = hull.reduce((best, p) => (height(p) < height(best) ? p : best));
  return [
    () => {
      const { a: angle, scale } = pose();
      if (Math.cos(angle - a) < 0.92) return null;
      const point = project(el, x - 110, y - 110, angle, scale);
      point.y += 0.55;
      return point;
    },
  ];
}
function matrixRotation(transform) {
  if (transform === 'none') return 0;
  const m = new DOMMatrixReadOnly(transform);
  return Math.atan2(m.b, m.a);
}

function diagramPoints(el) {
  const points = {
    220: el.classList.contains('database') ? [151, 55] : [107, 12],
    104: [50, 2],
    90: [20, 5],
    122: [58, 15],
  };
  const p = points[el.viewBox.baseVal.width];
  if (!p) return [];
  return [
    () => {
      const matrix = el.getScreenCTM();
      if (!matrix) return null;
      const { x, y } = new DOMPoint(...p).matrixTransform(matrix);
      return { x, y: y + 0.7 };
    },
  ];
}

// Measure individual glyphs, not the heading's line box. A range handles
// wrapping, tracking and centered text. Pick a continuous run of ink (e.g.
// one arm of Y), never the gap between two strokes.
const inkCache = new Map();
function inkTop(font, letter, h) {
  const key = font + '|' + letter + '|' + h;
  if (inkCache.has(key)) return inkCache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = Math.ceil(h * 2);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.font = font;
  const metrics = ctx.measureText(letter);
  const baseline = (h + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) * 0.5;
  ctx.fillText(letter, 0, baseline);
  const w = canvas.width,
    pixels = ctx.getImageData(0, 0, w, w).data;
  let first = -1,
    best = 0,
    point = null;
  for (let y = 0; y < w && (first < 0 || y < first + 3); y++) {
    let run = 0;
    for (let x = 0; x < w; x++) {
      if (pixels[(y * w + x) * 4 + 3] < 120) {
        run = 0;
        continue;
      }
      if (first < 0) first = y;
      if (++run > best) {
        best = run;
        point = { x: x + 1 - run * 0.5, y: first + 1 };
      }
    }
  }
  if (inkCache.size > 180) inkCache.clear();
  inkCache.set(key, point);
  return point;
}

function textPoints(el) {
  const node = el.firstChild;
  if (node?.nodeType !== Node.TEXT_NODE || document.fonts.status !== 'loaded') return [];
  const indices = Array.from(node.data.matchAll(/[\p{L}\p{N}]/gu), (m) => m.index);
  if (!indices.length) return [];
  const glyphs = indices.length < 2 ? indices : [indices[0], indices.at(-1)];
  return glyphs.map((index) => {
    const range = new Range();
    range.setStart(node, index);
    range.setEnd(node, index + 1);
    return () => {
      if (node !== el.firstChild || node.length <= index) return null;
      const rect = range.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const font = getComputedStyle(el);
      const top = inkTop(
        font.fontWeight + ' ' + font.fontSize + ' ' + font.fontFamily,
        node.data[index],
        rect.height,
      );
      return top && { x: rect.left + top.x, y: rect.top + top.y };
    };
  });
}

function locations(el) {
  if (el.matches(words)) return textPoints(el);
  if (el.matches('.brand-art')) return logoPoints(el);
  if (el.matches('[data-cut]')) return cutPoints(el);
  if (el.matches('.diagram')) return diagramPoints(el);
  if (el.matches('.snapshot'))
    return [0.14, 0.86].map((x) => () => {
      const style = getComputedStyle(el);
      // The white paper can disappear against the page. Land on the photo.
      return project(el, (x - 0.5) * el.offsetWidth, -el.offsetHeight * 0.45, rotation(style));
    });
  if (el.matches('.zoo-preview img')) {
    if (!el.naturalWidth) return [];
    // The two comparison screenshots have different margins above the drawn rail.
    const inset = el.src.endsWith('zoo-unbuilt.png') ? 6 : 12;
    return [0.18, 0.82].map((x) => () => {
      const r = el.getBoundingClientRect();
      const fit = Math.min(r.width / el.naturalWidth, r.height / el.naturalHeight);
      return {
        x: r.left + r.width * x,
        y: r.top + (r.height - el.naturalHeight * fit) / 2 + inset * fit + 0.75,
      };
    });
  }
  return [0.18, 0.82].map((x) => () => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width * x, y: r.top + 0.55 };
  });
}

export function perches() {
  const top = (document.querySelector('.topline')?.getBoundingClientRect().bottom || 65) + 29;
  const spots = [];
  for (const el of document.querySelectorAll(surfaces)) {
    const r = el.getBoundingClientRect();
    if (!r.width || r.bottom < top || r.top > innerHeight) continue;
    for (const read of locations(el)) {
      const pos = read();
      if (!pos || pos.x < 14 || pos.x > innerWidth - 14 || pos.y < top || pos.y > innerHeight - 5)
        continue;
      spots.push({ el, read, ...pos });
    }
  }
  return spots;
}
