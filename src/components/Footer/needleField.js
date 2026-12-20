/**
 * A field of small clock hands that turn together to spell a word.
 *
 * - `origin` (the wall clock) sends a ripple through the field on every tick.
 * - The hands near the pointer turn to face it; a press sends out a stronger ripple.
 * - Words change in a sweep that starts at the clock.
 *
 * Plain 2D canvas. It only draws while it is on screen, and holds still for reduced motion.
 */
const HALF_TURN = Math.PI;
const WORD_ANGLE = -1.08; // how the hands lean inside the letters
const SWEEP_SPEED = 1150; // px per second
const RIPPLE_SPEED = 620;
const RIPPLE_WIDTH = 46;

// Dim to bright. Each hand takes the nearest step, so a frame is a few strokes, not thousands.
const RAMP = [[34, 29, 66], [72, 50, 142], [122, 78, 222], [187, 161, 255], [247, 246, 252]];
const STEPS = 14;
const COLORS = Array.from({ length: STEPS }, (_, step) => {
  const at = (step / (STEPS - 1)) * (RAMP.length - 1);
  const from = Math.min(Math.floor(at), RAMP.length - 2);
  const mix = RAMP[from].map((c, i) => Math.round(c + (RAMP[from + 1][i] - c) * (at - from)));
  return `rgb(${mix.join(" ")})`;
});

const clamp01 = (value) => Math.min(1, Math.max(0, value));

/** How much of each cell the word covers, 0 to 1. Uses two lines when that gives bigger letters. */
function rasterise(text, cols, rows, cell, box, family) {
  const scale = 4;
  const canvas = document.createElement("canvas");
  canvas.width = cols * scale;
  canvas.height = rows * scale;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const unit = scale / cell;
  const CAP = 0.7; // cap height of the typeface, in ems
  const font = (size) => `700 ${size}px ${family}`;

  const layout = (lines) => {
    ctx.font = font(100);
    const widest = Math.max(...lines.map((line) => ctx.measureText(line).width)) / 100;
    const gap = 0.2;
    const size = Math.min(box.width / widest, box.height / (lines.length * CAP + (lines.length - 1) * gap));
    return { lines, size, gap };
  };
  const options = [layout([text])];
  if (/^[A-Z]+ [A-Z]+$/.test(text)) options.push(layout(text.split(" ")));
  const { lines, size, gap } = options.reduce((a, b) => (b.size > a.size * 1.15 ? b : a));

  ctx.font = font(size * unit);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const height = size * (lines.length * CAP + (lines.length - 1) * gap);
  lines.forEach((line, i) => {
    const baseline = box.top + (box.height - height) / 2 + size * (CAP + i * (CAP + gap));
    ctx.fillText(line, (box.left + box.width / 2) * unit, baseline * unit);
  });

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const cover = new Float32Array(cols * rows);
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      cover[Math.floor(y / scale) * cols + Math.floor(x / scale)] += data[(y * canvas.width + x) * 4 + 3];
    }
  }
  return cover.map((sum) => clamp01((sum / (255 * scale * scale) - 0.18) / 0.5));
}

export function createNeedleField({ canvas, host, stage, origin, word }) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const stillness = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: 0, y: 0, toX: 0, toY: 0, on: false, strength: 0 };
  let ripples = [];
  let sweep = null;
  let text = word;
  let visible = false;
  let revealed = false;
  let disposed = false;
  let frame = 0;
  let last = 0;

  let width = 0, height = 0, cols = 0, rows = 0, cell = 9, count = 0;
  let clock = { x: 0, y: 0 };
  let px, py, dist, quiet, angle, spin, lit, goal, next;

  const family = getComputedStyle(host).fontFamily;

  function place(el) {
    const a = host.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    return { left: b.left - a.left - host.clientLeft, top: b.top - a.top - host.clientTop, width: b.width, height: b.height };
  }

  // Keeps tall words, such as the time, clear of the links and of the page's bottom edge.
  function wordBox() {
    const box = place(stage);
    return { ...box, top: box.top + 4, height: box.height - 22 };
  }

  function build() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    width = w;
    height = h;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineCap = "round";

    const box = wordBox();
    const spot = place(origin);
    clock = { x: spot.left + spot.width / 2, y: spot.top + spot.height / 2 };
    cell = w < 681 ? 6 : w < 1051 ? 7.5 : 9;
    cols = Math.ceil(w / cell);
    rows = Math.ceil(h / cell);
    count = cols * rows;
    [px, py, dist, quiet, angle, spin, lit] = Array.from({ length: 7 }, () => new Float32Array(count));
    for (let i = 0; i < count; i++) {
      px[i] = ((i % cols) + 0.5) * cell;
      py[i] = (Math.floor(i / cols) + 0.5) * cell;
      dist[i] = Math.hypot(px[i] - clock.x, py[i] - clock.y);
      // The hands behind the links stay faint so that the copy is easy to read.
      quiet[i] = 0.2 + 0.8 * clamp01((py[i] - box.top + 26) / 44);
      angle[i] = Math.random() * HALF_TURN;
    }
    next = rasterise(text, cols, rows, cell, box, family);
    goal = revealed ? next.slice() : new Float32Array(count);
    if (revealed) lit.set(goal);
    if (!frame) draw(performance.now(), 0);
  }

  function draw(now, dt) {
    const t = now / 1000;
    const still = stillness.matches;
    const paths = Array.from({ length: STEPS }, () => null);

    if (sweep !== null) {
      sweep += SWEEP_SPEED * dt;
      if (sweep > Math.hypot(width, height) + 100) sweep = null;
    }
    for (const ripple of ripples) ripple.radius += RIPPLE_SPEED * dt;
    ripples = ripples.filter((ripple) => ripple.radius < ripple.reach);

    const follow = 1 - Math.exp(-dt * 14);
    pointer.x += (pointer.toX - pointer.x) * follow;
    pointer.y += (pointer.toY - pointer.y) * follow;
    pointer.strength += ((pointer.on ? 1 : 0) - pointer.strength) * (1 - Math.exp(-dt * 6));
    const reach = width < 681 ? 80 : 130;
    const ease = 1 - Math.exp(-dt * 7);
    const damping = Math.exp(-dt * 9);

    for (let i = 0; i < count; i++) {
      const x = px[i];
      const y = py[i];
      if (sweep !== null && dist[i] < sweep) goal[i] = next[i];
      if (still) lit[i] = goal[i] = next[i];
      else lit[i] += (goal[i] - lit[i]) * ease;
      const m = lit[i];

      const drift = still ? 0 : t;
      const open = 0.5 * Math.sin(x * 0.006 + drift * 0.32) + 0.45 * Math.cos(y * 0.013 - x * 0.003 + drift * 0.24);
      const inside = WORD_ANGLE + 0.2 * Math.sin(x * 0.012 - drift * 0.9 + y * 0.01);
      let aim = open + (inside - open) * m;
      let glow = 0;

      if (pointer.strength > 0.01) {
        const dx = pointer.x - x;
        const dy = pointer.y - y;
        const pull = Math.exp(-(dx * dx + dy * dy) / (reach * reach)) * pointer.strength;
        if (pull > 0.01) {
          // Blend as doubled angles: a hand turned by half a turn looks the same.
          const to = 2 * Math.atan2(dy, dx);
          const weight = Math.min(1, pull * 1.5);
          aim = 0.5 * Math.atan2(
            Math.sin(2 * aim) * (1 - weight) + Math.sin(to) * weight,
            Math.cos(2 * aim) * (1 - weight) + Math.cos(to) * weight
          );
          glow += pull * 0.42;
        }
      }
      for (const ripple of ripples) {
        const d = (Math.hypot(x - ripple.x, y - ripple.y) - ripple.radius) / RIPPLE_WIDTH;
        if (d > -2.5 && d < 2.5) {
          const push = Math.exp(-d * d) * ripple.power * (1 - ripple.radius / ripple.reach);
          aim += push * 1.5;
          glow += push * 0.34;
        }
      }
      if (sweep !== null) {
        const d = (dist[i] - sweep) / 60;
        if (d > -2.5 && d < 2.5) glow += Math.exp(-d * d) * 0.4;
      }

      if (still) angle[i] = aim;
      else {
        let turn = (aim - angle[i]) % HALF_TURN;
        if (turn > HALF_TURN / 2) turn -= HALF_TURN;
        else if (turn < -HALF_TURN / 2) turn += HALF_TURN;
        spin[i] = (spin[i] + turn * 120 * dt) * damping;
        angle[i] += spin[i] * dt;
      }

      const shade = clamp01((0.07 + m * (0.6 + 0.12 * Math.sin(x * 0.005 - drift * 0.7)) + glow) * quiet[i]);
      const half = cell * (0.2 + 0.3 * Math.min(1, m + glow * 0.6));
      const cx = Math.cos(angle[i]) * half;
      const cy = Math.sin(angle[i]) * half;
      const path = (paths[Math.round(shade * (STEPS - 1))] ??= new Path2D());
      path.moveTo(x - cx, y - cy);
      path.lineTo(x + cx, y + cy);
    }

    ctx.clearRect(0, 0, width, height);
    paths.forEach((path, step) => {
      if (!path) return;
      ctx.strokeStyle = COLORS[step];
      ctx.lineWidth = cell * (0.11 + 0.15 * (step / (STEPS - 1)));
      ctx.stroke(path);
    });
  }

  function loop(now) {
    // Long gaps (a hidden tab, a slow frame) must not fling the hands.
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    draw(now, dt);
    frame = requestAnimationFrame(loop);
  }

  function sync() {
    const run = visible && !document.hidden && !stillness.matches && count > 0;
    if (run && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (stillness.matches && count) draw(performance.now(), 0);
  }

  function send(x, y, power, reach) {
    if (!frame) return;
    ripples = [...ripples.slice(-4), { x, y, radius: 0, power, reach }];
  }

  const at = (event) => {
    const box = host.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };
  function onMove(event) {
    if (event.pointerType === "touch") return;
    [pointer.toX, pointer.toY] = at(event);
    if (!pointer.on && pointer.strength < 0.05) [pointer.x, pointer.y] = [pointer.toX, pointer.toY];
    pointer.on = true;
  }
  const onLeave = () => { pointer.on = false; };
  // A click, not a pointerdown: scrolling past on a phone should not set it off.
  const onClick = (event) => event.detail > 0 && send(...at(event), 1.5, 620);

  const resize = new ResizeObserver(build);
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  // The name assembles once it is properly in view.
  const arrive = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    arrive.disconnect();
    revealed = true;
    sweep = 0;
  }, { threshold: 0.35 });

  document.fonts.load(`700 100px ${family}`, word).catch(() => {}).then(() => {
    if (disposed) return;
    resize.observe(host);
    watch.observe(host);
    arrive.observe(stage);
  });
  host.addEventListener("pointermove", onMove, { passive: true });
  host.addEventListener("pointerleave", onLeave);
  host.addEventListener("click", onClick);
  document.addEventListener("visibilitychange", sync);
  stillness.addEventListener("change", sync);

  return {
    tick: () => send(clock.x, clock.y, 0.62, 760),
    show(value) {
      if (value === text || !count) return;
      text = value;
      next = rasterise(text, cols, rows, cell, wordBox(), family);
      if (revealed) sweep = 0;
      if (!frame) draw(performance.now(), 0);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      arrive.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", sync);
      stillness.removeEventListener("change", sync);
    },
  };
}
