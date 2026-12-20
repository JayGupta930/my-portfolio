// Ink, fill and cel-shading helpers shared by every layer of the film.
import { createCanvas, Path2D } from "@napi-rs/canvas";

export const TAU = Math.PI * 2;
export const rad = (d) => (d * Math.PI) / 180;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
export const ramp = (t, a, b) => smooth((t - a) / (b - a));
/** 0 -> 1 -> 0 envelope: in over a..b, out over u..v. */
export const env = (t, a, b, u, v) => ramp(t, a, b) - ramp(t, u, v);
export const INK = "#0b0c1d";

export function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/** Keyframes [time, value] joined with auto-clamped tangents: eased in and out, never overshooting. */
export function track(...keys) {
  const n = keys.length;
  const m = keys.map(([t, v], i) => {
    if (!i || i === n - 1) return 0;
    const a = (v - keys[i - 1][1]) / (t - keys[i - 1][0]);
    const b = (keys[i + 1][1] - v) / (keys[i + 1][0] - t);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0;
    while (t > keys[i + 1][0]) i++;
    const h = keys[i + 1][0] - keys[i][0];
    const u = (t - keys[i][0]) / h;
    const u2 = u * u;
    const u3 = u2 * u;
    return (
      (2 * u3 - 3 * u2 + 1) * keys[i][1] +
      (u3 - 2 * u2 + u) * h * m[i] +
      (3 * u2 - 2 * u3) * keys[i + 1][1] +
      (u3 - u2) * h * m[i + 1]
    );
  };
}

const paths = new Map();
export function path2d(d) {
  let p = paths.get(d);
  if (!p) {
    p = new Path2D(d);
    if (paths.size < 3000) paths.set(d, p);
  }
  return p;
}

/** Drawing surface with a swappable 2D context. */
export class Pen {
  constructor(ctx) {
    this.c = ctx;
  }
  group(x, y, angle, sx, sy, draw) {
    const c = this.c;
    c.save();
    c.translate(x, y);
    if (angle) c.rotate(angle);
    c.scale(sx, sy);
    draw();
    c.restore();
  }
  path(d, fill, stroke = INK, width = 2) {
    const p = path2d(d);
    const c = this.c;
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(p);
    }
  }
  poly(points, fill, stroke, width = 1.5, close = true) {
    const c = this.c;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (close) c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }
  line(x, y, u, v, stroke, width = 1) {
    const c = this.c;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
  box(x, y, w, h, fill, r = 0, stroke = null, width = 1.5) {
    const c = this.c;
    c.beginPath();
    if (r) c.roundRect(x, y, w, h, r);
    else c.rect(x, y, w, h);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }
  oval(x, y, rx, ry, fill, stroke = null, width = 1.5, angle = 0) {
    const c = this.c;
    c.beginPath();
    c.ellipse(x, y, Math.abs(rx), Math.abs(ry), angle, 0, TAU);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }
  linear(x, y, u, v, ...colors) {
    const g = this.c.createLinearGradient(x, y, u, v);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  glow(x, y, r, color, ry = r) {
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.scale(1, ry / r);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(-r, -r, 2 * r, 2 * r);
    c.restore();
  }
  text(value, x, y, fill, font) {
    const c = this.c;
    c.font = font;
    c.fillStyle = fill;
    c.fillText(value, x, y);
  }
}

export const layer = (w, h) => {
  const canvas = createCanvas(w, h);
  const c = canvas.getContext("2d");
  c.lineJoin = c.lineCap = "round";
  return { canvas, c };
};

/** Rounds the joint of a bent limb and returns an evenly sampled centre line. */
export function bend(a, b, c, round = 0.34, n = 26) {
  const p = [mix(b[0], a[0], round), mix(b[1], a[1], round)];
  const q = [mix(b[0], c[0], round), mix(b[1], c[1], round)];
  const out = [];
  const s1 = (1 - round) * 0.5;
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    if (s < s1) out.push([mix(a[0], p[0], s / s1), mix(a[1], p[1], s / s1)]);
    else if (s > 1 - s1) out.push([mix(q[0], c[0], (s - 1 + s1) / s1), mix(q[1], c[1], (s - 1 + s1) / s1)]);
    else {
      const u = (s - s1) / (1 - 2 * s1);
      const v = 1 - u;
      out.push([v * v * p[0] + 2 * u * v * b[0] + u * u * q[0], v * v * p[1] + 2 * u * v * b[1] + u * u * q[1]]);
    }
  }
  return out;
}

/**
 * A tube around a centre line. Every limb, finger and garment is one of these, so a joint
 * can bend without opening a seam. radius(s) returns a number or [left, right].
 */
export class Tube {
  constructor(line, radius) {
    this.line = line;
    const n = line.length - 1;
    this.n = n;
    this.side = line.map((p, i) => {
      const a = line[Math.max(0, i - 1)];
      const b = line[Math.min(n, i + 1)];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const r = radius(i / n);
      const [l, q] = Array.isArray(r) ? r : [r, r];
      return { nx: (b[1] - a[1]) / d, ny: -(b[0] - a[0]) / d, l, q };
    });
  }
  /** Point at length s and lateral position k, from -1 to 1. */
  at(s, k) {
    const f = clamp(s) * this.n;
    const i = Math.min(this.n - 1, Math.floor(f));
    const u = f - i;
    const one = (j) => {
      const o = this.side[j];
      const r = k > 0 ? k * o.l : k * o.q;
      return [this.line[j][0] + o.nx * r, this.line[j][1] + o.ny * r];
    };
    const a = one(i);
    const b = one(i + 1);
    return [mix(a[0], b[0], u), mix(a[1], b[1], u)];
  }
  band(k0, k1, s0 = 0, s1 = 1, n = 24) {
    const p = [];
    const f = (k, s) => (typeof k === "function" ? k(s) : k);
    for (let i = 0; i <= n; i++) {
      const s = mix(s0, s1, i / n);
      p.push(this.at(s, f(k0, s)));
    }
    for (let i = n; i >= 0; i--) {
      const s = mix(s0, s1, i / n);
      p.push(this.at(s, f(k1, s)));
    }
    return p;
  }
  /** Round caps keep the silhouette soft where a tube ends. */
  outline(capA = 0.8, capB = 0.8) {
    const p = this.band(1, 1, 0, 1).slice(0, 25);
    const cap = (s, dir, size) => {
      const a = this.at(s, 1);
      const b = this.at(s, -1);
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const i = s ? this.n : 0;
      const o = this.side[i];
      const r = ((o.l + o.q) / 2) * size;
      const t = [-o.ny * dir, o.nx * dir];
      const v = [(a[0] - b[0]) / 2, (a[1] - b[1]) / 2];
      const out = [];
      for (let j = 1; j < 8; j++) {
        const q = (j / 8) * Math.PI;
        const w = Math.cos(q) * (s ? 1 : -1);
        out.push([m[0] + v[0] * w + t[0] * r * Math.sin(q), m[1] + v[1] * w + t[1] * r * Math.sin(q)]);
      }
      return out;
    };
    const right = [];
    for (let i = 24; i >= 0; i--) right.push(this.at(i / 24, -1));
    return [...p, ...cap(1, 1, capB), ...right, ...cap(0, -1, capA)];
  }
  /** Ink first, flat colour over it, then a hard-edged shadow on the side facing away from the light. */
  paint(pen, { fill, shade, light, ink = INK, width = 1.5, capA, capB, depth = 0.12, s0 = 0, s1 = 1 }) {
    const shape = this.outline(capA, capB);
    if (ink) pen.poly(shape, null, ink, width * 2);
    pen.poly(shape, fill);
    const mid = this.side[this.n >> 1];
    const away = mid.nx * 0.62 + mid.ny * 0.78 > 0 ? 1 : -1;
    const c = pen.c;
    c.save();
    c.beginPath();
    shape.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.clip();
    if (shade) pen.poly(this.band((s) => away * (depth + 0.13 * Math.sin(s * 8)), away * 1.2, s0 - 0.05, s1 + 0.05), shade);
    if (light) pen.poly(this.band(-away * 1.2, (s) => -away * (0.72 + 0.12 * Math.sin(s * 6 + 1)), 0.08, 0.86), light);
    c.restore();
  }
}

/** Two-bone IK. `flex` signs and foreshortens the joint so limbs stay attached through a turn. */
export function solve(a, b, l1, l2, flex) {
  let dx = b[0] - a[0];
  let dy = b[1] - a[1];
  const d = Math.hypot(dx, dy) || 0.001;
  const max = (l1 + l2) * 0.9985;
  const k = d > max ? max / d : 1;
  const end = [a[0] + dx * k, a[1] + dy * k];
  const r = Math.max(Math.abs(l1 - l2) + 1, d * k);
  const along = (l1 * l1 - l2 * l2 + r * r) / (2 * r);
  const out = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * flex;
  dx /= d;
  dy /= d;
  return { joint: [a[0] + dx * along - dy * out, a[1] + dy * along + dx * out], end, over: d - max };
}
