// What is on the two monitors. Real React code, a real mistake (a missing await) and its fix.
import { Pen, clamp, env, layer, ramp } from "./draw.mjs";
import { BEAT as B, T } from "./story.mjs";

const W = 392;
const H = 280;
const main = layer(W, H);
const side = layer(300, 300);
const FONT = "600 12.5px Consolas, Menlo, monospace";
const CW = 6.88;
const C = { bg: "#12142a", tab: "#1b1e3a", dim: "#5d618e", text: "#d9d8ee", key: "#c3a3ff", fn: "#8fc6f2", str: "#efc08f", num: "#f0a3b5", ok: "#86d9b4", bad: "#f08a94" };

const CODE = [
  'import { useState } from "react";',
  'import { brew } from "./coffee";',
  "",
  "export function Cup({ size }) {",
  "  const [ml, setMl] = useState(0);",
  "",
  "  async function refill() {",
  "    const shot = brew(size);",
  "    setMl(shot.volume);",
  "  }",
  "",
  "  return (",
  "    <button onClick={refill}>",
  '      {ml ? "Ready" : "Refill me"}',
  "    </button>",
  "  );",
  "}",
];
const BUG = 7;
const FULL = CODE.join("\n");
const START = CODE.slice(0, 5).join("\n").length;
const TOKEN = /("[^"]*"|\b(?:import|from|export|function|const|return|async|await)\b|\b(?:useState|brew|setMl|refill|log)\b|<\/?button|\b\d+\b)/g;

function paintCode(pen, line, x, y) {
  let at = 0;
  const put = (s, color) => {
    pen.text(s, x + at * CW, y, color, FONT);
    at += s.length;
  };
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    put(line.slice(last, m.index), C.text);
    const s = m[0];
    put(s, s[0] === '"' ? C.str : /^\d/.test(s) || s[0] === "<" ? C.num : /^(useState|brew|setMl|refill|log)$/.test(s) ? C.fn : C.key);
    last = m.index + s.length;
  }
  put(line.slice(last), C.text);
}

export function editor(t) {
  const pen = new Pen(main.c);
  const c = main.c;
  c.clearRect(0, 0, W, H);
  pen.box(0, 0, W, H, C.bg);
  let source = CODE.slice();
  let cursor = [BUG + 1, 23];
  if (t < B.error || t >= B.next) {
    // Typing comes in bursts. The last second of the loop types the lines the first second starts from.
    const u = t / B.error;
    const burst = clamp((u + 0.018 * Math.sin(u * 70) + 0.02 * Math.sin(u * 23)) * 1.06);
    const n = t >= B.next ? START * clamp((t - B.next) / (T - B.next)) : START + (FULL.length - START) * burst;
    source = FULL.slice(0, Math.round(n)).split("\n");
    cursor = [source.length - 1, source.at(-1).length];
  } else if (t >= B.log && t < B.fix) {
    const n = Math.floor(clamp((t - B.log) / 0.95) * 18);
    source.splice(BUG + 1, 0, "    " + "console.log(shot);".slice(0, n));
    cursor = [BUG + 1, 4 + n];
  } else if (t >= B.fix) {
    const n = Math.floor(clamp((t - B.fix - 0.3) / 0.5) * 6);
    if (t < B.fix + 0.25) source.splice(BUG + 1, 0, "    ");
    source[BUG] = "    const shot = " + "await ".slice(0, n) + "brew(size);";
    cursor = [BUG, 17 + n];
  }

  const broken = t >= B.error && t < B.success;
  pen.box(0, 0, 34, H, "#0d0f22");
  for (let i = 0; i < 5; i++) pen.box(11, 14 + i * 26, 12, 11, i ? "#3c4070" : "#bba1ff", 3);
  pen.box(34, 0, W - 34, 24, C.tab);
  pen.box(34, 0, 86, 24, C.bg);
  pen.box(34, 0, 86, 2, "#bba1ff");
  pen.text("Cup.jsx", 48, 16, broken ? C.bad : C.text, FONT);
  pen.text("coffee.js", 134, 16, C.dim, FONT);
  const y0 = 39;
  const lh = 12.2;
  const focus = t >= B.log - 0.3 && t < B.success + 1 ? BUG : cursor[0];
  pen.box(34, y0 + focus * lh - 9.5, W - 34, lh, "#ffffff0b");
  if (t >= B.aha && t < B.fix + 1) pen.box(34, y0 + BUG * lh - 9.5, W - 34, lh, "#bba1ff2b");
  source.slice(0, 18).forEach((line, i) => {
    const n = String(i + 1);
    pen.text(n, 56 - n.length * 6.8, y0 + i * lh, i === focus ? "#a9a6d4" : "#42466f", FONT);
    paintCode(pen, line, 66, y0 + i * lh);
  });
  if (broken && t < B.fix + 0.9) {
    const row = y0 + (BUG + (t >= B.log && t < B.fix + 0.25 ? 2 : 1)) * lh + 2;
    c.beginPath();
    for (let x = 0; x <= 76; x += 3) c.lineTo(135 + x, row + (x % 2 ? 1.6 : 0));
    c.strokeStyle = C.bad;
    c.lineWidth = 1.6;
    c.stroke();
  }
  if ((t * 2) % 2 < 1.25) pen.box(66 + cursor[1] * CW, y0 + cursor[0] * lh - 9.5, 2, 12, "#f1ecff");
  // Terminal.
  pen.box(34, 242, W - 34, 40, "#0c0e20");
  pen.box(34, 242, W - 34, 1, "#2c3058");
  if (broken) {
    if (t < B.log + 1.05 || t > B.fix + 0.2) {
      pen.text("✖ TypeError: Cannot read 'volume'", 44, 256, C.bad, FONT);
      pen.text("  of undefined  Cup.jsx:9", 44, 271, C.dim, FONT);
    } else {
      pen.text("> Promise { <pending> }", 44, 256, C.str, FONT);
      pen.text(t > B.aha ? "  ...a promise. Of course." : "  Cup.jsx:9", 44, 271, t > B.aha ? C.key : C.dim, FONT);
    }
  } else if (t >= B.success && t < B.next) {
    pen.text("✓ Compiled in 212 ms", 44, 256, C.ok, FONT);
    pen.text("  0 errors", 44, 271, C.dim, FONT);
  } else {
    pen.text("vite  ready  localhost:5173", 44, 256, C.dim, FONT);
    pen.text("  watching for changes", 44, 271, "#474b77", FONT);
  }
  const flash = env(t, B.success, B.success + 0.12, B.success + 0.2, B.success + 0.9);
  if (flash > 0) pen.box(0, 0, W, H, `rgba(134,217,180,${0.13 * flash})`);
  return main.canvas;
}

export function preview(t) {
  const pen = new Pen(side.c);
  const c = side.c;
  c.clearRect(0, 0, 300, 300);
  pen.box(0, 0, 300, 300, "#161831");
  pen.box(0, 0, 300, 24, "#22254a");
  for (let i = 0; i < 3; i++) pen.oval(14 + i * 13, 12, 4, 4, ["#b9677a", "#b99a72", "#6fa58f"][i]);
  pen.box(62, 6, 150, 12, "#12142a", 6);
  const broken = t >= B.error + 0.25 && t < B.success;
  const good = t >= B.success + 0.1 && t < B.next + 0.1;
  if (broken) {
    const k = ramp(t, B.error + 0.25, B.error + 0.45);
    c.globalAlpha = k;
    pen.box(20, 52, 260, 190, "#5c223a", 10);
    pen.box(20, 52, 260, 5, C.bad, 2);
    pen.text("TypeError", 40, 98, "#ffc4c6", "700 30px Consolas, monospace");
    pen.text("shot.volume is", 40, 138, "#e0a5b4", "600 22px Consolas, monospace");
    pen.text("undefined", 40, 166, "#e0a5b4", "600 22px Consolas, monospace");
    pen.box(40, 196, 130, 8, "#a15b70", 4);
    pen.box(40, 212, 90, 8, "#a15b70", 4);
    c.globalAlpha = 1;
  } else {
    // A cup that stays empty until the code works.
    const fill = good ? ramp(t, B.success + 0.15, B.success + 1.1) : 0;
    const cup = "M-46 -44 L46 -44 L38 40 Q0 52 -38 40Z";
    pen.group(150, 122, 0, 1, 1, () => {
      pen.path("M44 -26 Q78 -26 70 4 Q64 24 40 20", null, "#8f86c4", 9);
      pen.path(cup, "#2a2d58", "#8f86c4", 5);
      c.save();
      c.beginPath();
      c.rect(-50, 44 - 78 * fill, 100, 100);
      c.clip();
      pen.path(cup, "#b98cff", null);
      c.restore();
      if (good) for (let i = -1; i < 2; i++) pen.path(`M${i * 18} -58 q6 -10 0 -18 q-6 -8 0 -14`, null, "#d7c8ff", 3);
    });
    pen.box(82, 198, 136, 40, good ? "#86d9b4" : "#7541dc", 20);
    pen.text(good ? "Ready" : "Refill me", good ? 122 : 101, 224, good ? "#10261d" : "#ffffff", "700 20px Consolas, monospace");
  }
  return side.canvas;
}

/** Colour the screens throw on the desk and on his face. */
export function screenLight(t) {
  const bad = clamp(env(t, B.error, B.error + 0.25, B.error + 2.2, B.error + 4) + 0.6 * env(t, B.sit, B.sit + 1, B.fix, B.success));
  const ok = env(t, B.success, B.success + 0.2, B.success + 1, B.success + 2.4);
  const pick = (a, b, c) => Math.round(a + (b - a) * bad * 0.8 + (c - a) * ok * 0.8);
  const hex = (v) => clamp(v, 0, 255).toString(16).padStart(2, "0");
  return "#" + hex(pick(150, 236, 140)) + hex(pick(156, 132, 226)) + hex(pick(255, 170, 200));
}
