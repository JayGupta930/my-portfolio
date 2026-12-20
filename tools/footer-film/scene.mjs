// The room and everything in it. Painted skyline, inked props, lit character.
import { loadImage } from "@napi-rs/canvas";
import { fileURLToPath } from "node:url";
import { INK, Pen, TAU, clamp, env, layer, mix, path2d, rad, ramp, random } from "./draw.mjs";
import { drawLegs, drawUpper } from "./rig.mjs";
import { editor, preview, screenLight } from "./screens.mjs";
import { BEAT as B, CLOTH, FLOOR, T, TRAY_MUG, cameraAt, sample } from "./story.mjs";

const city = await loadImage(fileURLToPath(new URL("./skyline.png", import.meta.url)));
const WALL = 1318; // Where the window ends and the coffee corner begins.

/* ---------- Outside ---------- */
const rnd = random(129);
const drops = Array.from({ length: 170 }, () => ({ x: rnd() * 2500 - 200, y: rnd(), n: 34 + Math.floor(rnd() * 30), len: 9 + rnd() * 17, a: 0.06 + rnd() * 0.13 }));

function outside(pen, t) {
  const c = pen.c;
  // Sits low enough for the horizon to stay inside the shallow frame.
  c.drawImage(city, -220, 47, 2400, 800);
  // Pull the sky towards the site's navy and keep the colour for the horizon.
  pen.box(-400, -300, 2900, 1100, pen.linear(0, 90, 0, 520, "#0b0b1ed0", "#14133690", "#1b184555", "#1a17403d"));
  pen.box(-400, 240, 2900, 500, pen.linear(0, 390, 0, 660, "#1f1c4600", "#1d1a448c", "#17153ab0"));
  const beacon = Math.max(0, Math.sin((t / T) * TAU * 16)) ** 5;
  pen.glow(1597, 289, 10 + 9 * beacon, "#ff6a4f99");
  // The evening local, twice per loop.
  const front = 2500 - ((((t / T) * 2 + 0.62) % 1) * 3900);
  for (let i = 0; i < 6; i++) {
    const x = front + i * 172;
    if (x > 2300 || x < -500) continue;
    pen.box(x, 561, 168, 34, "#191831", 3);
    pen.box(x + 2, 556, 164, 34, pen.linear(0, 556, 0, 590, "#77759a", "#3c3860", "#201e3d"), 4);
    pen.box(x + 2, 582, 164, 2, "#a9788c");
    for (let j = 0; j < 10; j++) pen.box(x + 10 + j * 15.4, 563, 11, 12, (i * 3 + j) % 7 === 2 ? "#4c485d" : j % 3 ? "#e9b988" : "#f4d5ae", 1);
  }
  pen.box(-300, 588, 2700, 12, "#10122a");
  pen.box(-300, 587, 2700, 1.5, "#4a466f");
  for (const d of drops) {
    const y = ((d.y + (t / T) * d.n) % 1) * 900 - 120;
    c.globalAlpha = d.a;
    pen.line(d.x - y * 0.16, y, d.x - y * 0.16 - d.len * 0.16, y + d.len, "#cfd6f5", 1);
  }
  c.globalAlpha = 1;
}

/* ---------- Room shell ---------- */
function room(pen) {
  const c = pen.c;
  // Floor.
  pen.box(-500, 684, 3000, 140, pen.linear(0, 684, 0, 770, "#2a2344", "#1b1832", "#121226"));
  pen.box(-500, 684, WALL + 500, 60, pen.linear(0, 684, 0, 744, "#7a4f6a59", "#7a4f6a00"));
  for (const [y, w] of [[692, 0.8], [703, 1], [718, 1.2], [738, 1.5]]) pen.line(-500, y, 2500, y, "#0f1023", w);
  const r = random(7);
  for (let i = 0; i < 42; i++) {
    const row = i % 3;
    const x = -300 + r() * 2500;
    pen.line(x, [692, 703, 718][row], x + (x - 960) * 0.012, [703, 718, 738][row], "#0f1023", 1);
  }
  // Window frame and sill.
  pen.box(-500, 655, WALL + 500, 30, pen.linear(0, 655, 0, 685, "#39355c", "#201f3c"));
  pen.box(-500, 655, WALL + 500, 2, "#8c6f93");
  pen.box(-500, 680, WALL + 500, 5, "#14142b");
  for (const x of [-360, 352, 1012]) {
    pen.box(x - 6, -400, 12, 1056, "#141429");
    pen.box(x - 6, -400, 2, 1056, "#3b3760");
    pen.box(x + 6, -400, 1.5, 1056, "#6d5679");
  }
  // Coffee corner wall.
  pen.box(WALL, -400, 1200, 1085, pen.linear(WALL, 0, 2000, 0, "#201e3b", "#1a1932", "#15152b"));
  pen.box(WALL - 9, -400, 12, 1084, "#141429");
  pen.box(WALL - 9, -400, 2, 1084, "#6d5679");
  pen.box(WALL, 672, 1200, 13, "#121226");
  pen.box(WALL, 671, 1200, 1.5, "#34315a");
  // Rug.
  pen.oval(800, 731, 330, 21, "#2c2650", "#14132b", 2);
  pen.oval(800, 731, 312, 18, null, "#5b4d8c", 1.6);
  pen.oval(800, 731, 296, 15.5, null, "#41386b", 1);
  c.globalAlpha = 1;
}

function leaves(pen, x, y, s, t, seed, flip = 1) {
  pen.group(x, y, 0, s * flip, s, () => {
    const r = random(seed);
    for (let i = 0; i < 15; i++) {
      const a = (i - 7) * 0.21 + 0.03 * Math.sin((t / T) * TAU * 6 + 0.7 * i);
      const len = 62 + r() * 88;
      pen.group(0, 0, a, len / 130, len / 130, () => {
        pen.path("M0 0 Q-3 -29 0 -55 Q0 -88 -16 -105", null, "#201d3c", 3);
        pen.path("M0 -35 Q-36 -64 -10 -106 Q-4 -120 -10 -137 C11 -114 26 -70 0 -35Z", i % 2 ? "#3f6f74" : "#33566b", INK, 2);
        pen.path("M0 -35 C26 -70 11 -114 -10 -137 Q4 -90 0 -35Z", "#1f3850", null);
        pen.path("M-2 -44 Q-2 -94 -10 -128", null, "#79aba8", 1.4);
      });
    }
    pen.path("M-40 -6 L40 -6 L31 60 Q0 66 -31 60Z", "#5a4a73", INK, 2.6);
    pen.path("M8 -6 L40 -6 L31 60 Q14 64 2 62Z", "#3a3155", null);
    pen.box(-43, -10, 86, 12, "#6f5b86", 4, INK, 2.2);
    pen.line(-36, -6, 6, -6, "#a58fb4", 1.6);
  });
}

/* ---------- The quiet ends of the room ---------- */
function beanbag(pen) {
  pen.oval(40, 732, 104, 7, "#0b0b1b88");
  pen.path("M-58 722 Q-76 690 -40 662 Q-10 618 46 622 Q98 628 116 668 Q150 700 134 724 Q120 736 36 735 Q-46 736 -58 722Z", "#463b70", INK, 2.6);
  pen.path("M116 668 Q150 700 134 724 Q120 736 36 735 Q88 722 98 690 Q102 664 72 628 Q104 640 116 668Z", "#2d2650", null);
  pen.path("M-36 666 Q6 690 66 664 M-40 662 Q-8 622 44 626", null, "#7567ab", 1.8);
  pen.path("M-20 676 Q-10 704 -24 728 M62 668 Q84 696 76 730", null, "#2d2650", 1.8);
}

function musicCorner(pen) {
  // Bookcase.
  pen.box(1944, 486, 168, 242, "#2c2648", 3, INK, 2.6);
  const r = random(31);
  const tones = ["#7a4a62", "#3f5d7c", "#8b7aa8", "#a5765e", "#4b4478", "#577a7a"];
  for (let k = 0; k < 3; k++) {
    const y = 494 + k * 76;
    pen.box(1952, y, 152, 68, "#17162d", 1, "#12112a", 1.6);
    let x = 1956;
    const end = [2062, 2098, 2030][k];
    while (x < end) {
      const w = 7 + r() * 6;
      const h = 34 + r() * 22;
      pen.box(x, y + 68 - h, w, h, tones[Math.floor(r() * 6)], 1, INK, 1.4);
      x += w + 0.6;
    }
  }
  pen.box(2070, 540, 26, 20, "#5d5389", 2, INK, 1.8);
  pen.box(2042, 694, 54, 20, "#6b4f9e", 2, INK, 1.8);
  pen.line(2060, 704, 2078, 704, "#cbb9ee", 2);
  leaves(pen, 1990, 468, 0.34, 0, 55);
  // Guitar on its stand.
  pen.oval(1852, 733, 50, 5, "#0b0b1b88");
  pen.path("M1836 732 L1852 664 L1870 732", null, INK, 5);
  pen.path("M1836 732 L1852 664 L1870 732", null, "#4f4c79", 2.4);
  pen.group(1852, 680, 0.07, 1, 1, () => {
    pen.box(-4, -150, 8, 112, "#4a2f3c", 1, INK, 2);
    pen.path("M-6 -176 L6 -176 L5 -148 L-5 -148Z", "#6d4650", INK, 2);
    const body = "M-17 -50 Q-32 -34 -20 -12 Q-40 8 -30 32 Q-16 48 0 47 Q16 48 30 32 Q40 8 20 -12 Q32 -34 17 -50 Q0 -58 -17 -50Z";
    pen.path(body, "#b3765a", INK, 2.6);
    pen.path("M17 -50 Q32 -34 20 -12 Q40 8 30 32 Q16 48 0 47 Q22 34 16 8 Q6 -14 14 -30Z", "#7c4a4c", null);
    pen.oval(0, -8, 9, 9, "#2a1826", "#e2b48c", 1.5);
    pen.box(-10, 20, 20, 5, "#3a2230", 1);
    for (const k of [-1.8, 0, 1.8]) pen.line(k, -148, k, 22, "#e8d3c466", 0.6);
  });
}

/* ---------- Dog: sleeps through everything except the crash ---------- */
function dog(pen, t) {
  const up = env(t, B.hit + 0.42, B.hit + 0.62, 36.8, 38.2);
  const breath = Math.sin((t / T) * TAU * 14);
  const wag = env(t, 12.2, 12.5, 13.4, 13.8) + env(t, 24.0, 24.3, 25, 25.4) + env(t, B.success, B.success + 0.3, 45, 45.5);
  pen.group(1170, 716, 0, 1, 1, () => {
    pen.oval(0, 3, 74, 9, "#0b0b1b88");
    pen.path("M-66 -12 Q-70 4 -48 5 L48 5 Q70 4 66 -12 Q60 -22 40 -18 L-40 -18 Q-60 -22 -66 -12Z", "#4a3f70", INK, 2.6);
    pen.path("M-58 -12 Q-30 -2 0 -3 Q30 -2 58 -12 Q40 -20 0 -18 Q-40 -20 -58 -12Z", "#2c2549", null);
    // Tail, body, haunch.
    pen.group(44, -20, 0.12 * wag * Math.sin(t * 26), 1, 1, () => {
      pen.path("M-6 4 Q22 8 24 -10 Q23 -24 10 -22 Q0 -18 8 -10 Q8 -4 -8 -6Z", "#d98c50", INK, 2.2);
      pen.path("M20 -8 Q22 -21 11 -20 Q4 -17 10 -12Z", "#f7dcae", null);
    });
    const body = `M-38 -8 Q-46 -30 -20 ${-40 - breath * 1.2} Q12 ${-50 - breath * 1.6} 38 -34 Q56 -22 48 -6 Q8 2 -38 -8Z`;
    pen.path(body, "#e0964f", INK, 2.6);
    pen.c.save();
    pen.c.clip(path2d(body));
    pen.path("M-60 2 L-30 -10 Q0 -14 18 -10 Q44 -14 60 -30 L60 10 L-60 10Z", "#a35b45", null);
    pen.path("M-44 2 L-38 -14 Q-20 -6 -4 -8 L-2 4Z", "#f7dcae", null);
    pen.c.restore();
    pen.path("M16 -8 Q10 -28 30 -32", null, "#7b3f38", 1.8);
    pen.path("M-34 -4 Q-50 -8 -56 -3 Q-54 3 -34 1Z", "#f7dcae", INK, 1.8);
    // Head: chin on paws, or up with both ears forward.
    const look = up * (0.1 + 0.16 * env(t, 33.4, 33.7, 34.6, 35));
    pen.group(-34, mix(-19, -43, up), mix(-0.12, 0.02 + look, up) + breath * 0.008, 0.4, 0.4, () => {
      const ear = 1 + 0.18 * up;
      pen.path(`M-50 -20 L-46 ${-78 * ear} L-12 -54Z M12 -54 L42 ${-78 * ear} L46 -20Z`, "#d98c50", INK, 5.5);
      pen.path(`M-43 -42 L-41 ${-64 * ear} L-24 -52Z M22 -52 L37 ${-64 * ear} L39 -42Z`, "#8a3d43", null);
      pen.path("M-56 -8 Q-58 -58 0 -60 Q58 -58 54 -8 L62 8 L46 12 Q30 40 0 41 Q-32 40 -48 12 L-64 8Z", "#e9a35e", INK, 5.5);
      pen.path("M-56 4 Q-30 -10 -10 -2 Q0 -20 10 -2 Q30 -10 54 4 L46 12 Q30 38 0 39 Q-32 38 -48 12Z", "#f9e0b6", null);
      const eye = up * (Math.abs(t - 33.6) < 0.09 || Math.abs(t - 35.9) < 0.09 ? 0.1 : 1);
      for (const k of [-1, 1]) {
        if (eye > 0.3) {
          pen.oval(k * 25 - 3, -16, 7.5, 9.5 * eye, "#1b1226");
          pen.oval(k * 25 - 5, -20, 2.8, 2.8, "#fff");
        } else pen.path(`M${k * 25 - 10} -14 Q${k * 25} -6 ${k * 25 + 10} -14`, null, "#3a1f2c", 4.4);
        pen.oval(k * 22, -36, 7, 3.6, "#fbe7c3");
      }
      pen.path("M-9 1 Q0 -5 9 1 Q8 9 0 10 Q-8 9 -9 1Z", "#1b1226", null);
      pen.path("M-13 18 Q-6 23 0 15 Q6 23 13 18", null, "#4a2431", 3.6);
    });
    pen.path("M-58 -2 Q-66 -8 -58 -11 Q-44 -11 -40 -4 Q-46 1 -58 -2Z", "#f7dcae", INK, 1.8);
  });
}

/* ---------- Coffee corner ---------- */
function steam(pen, x, y, t, amount, wind = 0, size = 1) {
  if (amount <= 0.01) return;
  const c = pen.c;
  for (let i = 0; i < 3; i++) {
    const g = pen.linear(0, y, 0, y - 62 * size, "#f3ebff00", "#f3ebff8a", "#f3ebff00");
    c.globalAlpha = amount * (0.5 - 0.1 * i);
    c.beginPath();
    for (let k = 0; k <= 22; k++) {
      const u = k / 22;
      const px = x + (i - 1) * 5 * size + Math.sin(u * 5.2 - (t / T) * TAU * (22 + i * 3) + i * 2) * (1 + u * 7) * size - wind * u * u * 26;
      const py = y - u * 62 * size;
      if (k) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    c.strokeStyle = g;
    c.lineWidth = 3.2 * size;
    c.stroke();
  }
  c.globalAlpha = 1;
}

function coffeeCorner(pen, t, compact) {
  const c = pen.c;
  // Framed print. The wide frame hangs it clear of the footer clock.
  pen.group(compact ? 0 : 314, compact ? 0 : 40, 0, 1, 1, () => {
    pen.box(1470, 356, 62, 78, "#12122a", 2, INK, 2.5);
    pen.box(1474, 360, 54, 70, "#2b2750");
    ["CODE.", "COFFEE.", "CHAOS.", "REPEAT."].forEach((w, i) => pen.text(w, 1480, 377 + i * 14.5, i === 2 ? "#e6a98a" : "#bba1ff", "800 10px Poppins, 'Segoe UI', sans-serif"));
  });
  // Shelf with a warm strip light.
  pen.group(0, 14, 0, 1, 1, () => {
    pen.glow(1620, 480, 190, "#f0a66a30", 120);
    pen.box(1552, 438, 190, 9, "#5a4468", 2, INK, 2);
    pen.box(1556, 447, 182, 2.5, "#ffd9a6");
    pen.path("M1566 438 L1566 414 Q1580 410 1594 414 L1594 438Z", "#6d5f95", INK, 2);
    pen.box(1570, 420, 20, 10, "#cbb9ee", 1);
    for (const [x, h, f] of [[1604, 36, "#7a4a62"], [1613, 30, "#3f5d7c"], [1621, 34, "#8b7aa8"], [1630, 27, "#b07a62"]]) pen.box(x, 438 - h, 8.5, h, f, 1, INK, 1.6);
    leaves(pen, 1686, 420, 0.28, t, 12);
  });
  // Cabinet.
  pen.box(1398, 572, 350, 138, pen.linear(1398, 0, 1748, 0, "#4b3d63", "#352d50", "#282441"), 3, INK, 2.6);
  for (const x of [1408, 1522, 1636]) {
    pen.box(x, 584, 104, 112, "#00000000", 3, "#1a1832", 2);
    pen.line(x + 4, 587, x + 98, 587, "#6f5c88", 1);
    pen.line(x + 44, 598, x + 60, 598, "#c8a98f", 2.6);
  }
  for (const x of [1408, 1730]) pen.box(x, 709, 8, 18, "#17162c", 1, INK, 1.5);
  pen.box(1388, 561, 370, 12, pen.linear(0, 561, 0, 573, "#9a6d6c", "#5b4056"), 3, INK, 2.2);
  pen.line(1392, 563, 1754, 563, "#e7b491", 1.4);
  // Grinder, jar, cups.
  pen.box(1566, 512, 34, 50, "#3a3c5f", 4, INK, 2.2);
  pen.path("M1564 512 L1570 484 L1596 484 L1602 512Z", "#7b6a9a88", INK, 2);
  pen.path("M1567 510 L1570 497 L1596 497 L1599 510Z", "#4a2a2b", null);
  pen.box(1573, 526, 20, 5, "#1c1d38", 2);
  pen.oval(1583, 541, 5, 5, "#bba1ff", INK, 1.5);
  pen.box(1618, 524, 27, 38, "#8f86b066", 5, INK, 2);
  pen.box(1621, 538, 21, 21, "#573135", 3);
  pen.box(1616, 518, 31, 8, "#a5765e", 2, INK, 1.8);
  for (let i = 0; i < 3; i++) pen.path(`M1666 ${552 - i * 11} L1694 ${552 - i * 11} L1690 ${562 - i * 11} L1670 ${562 - i * 11}Z`, ["#cfc3e6", "#8d7fb8", "#cfc3e6"][i], INK, 1.8);
  // Espresso machine.
  pen.oval(1488, 563, 66, 5, "#0b0b1b77");
  pen.path("M1478 468 L1542 468 Q1549 468 1549 475 L1549 561 L1474 561Z", pen.linear(1474, 0, 1549, 0, "#8f8cb4", "#6a6792", "#3b3a60"), INK, 2.6);
  pen.path("M1520 470 L1549 470 L1549 561 L1512 561Z", "#33325688", null);
  pen.path("M1428 468 Q1428 458 1438 458 L1540 458 Q1548 458 1548 468 L1548 497 L1434 497 Q1428 497 1428 490Z", pen.linear(0, 458, 0, 497, "#b7b2d6", "#7a77a3", "#4b4a73"), INK, 2.6);
  pen.line(1437, 462, 1538, 462, "#f4ecff", 1.8);
  const on = env(t, B.press, B.press + 0.1, B.pourEnd, B.pourEnd + 0.3);
  pen.oval(1441, 480, 5, 5, on > 0.5 ? "#ffcf93" : "#bba1ff", INK, 1.6);
  if (on > 0) pen.glow(1441, 480, 20, "#ffcf9388");
  pen.box(1456, 470, 46, 17, "#191b36", 3, INK, 1.4);
  pen.text(on > 0.5 ? "BREW " + ".".repeat(1 + (Math.floor(t * 3) % 3)) : "READY", 1461, 482, on > 0.5 ? "#ffcf93" : "#86d9b4", "700 9.5px Consolas, monospace");
  pen.box(1436, 497, 24, 9, "#3c3b60", 2, INK, 1.8);
  pen.path("M1442 506 L1453 506 L1451 512 L1444 512Z", "#23233f", INK, 1.4);
  pen.path("M1456 499 L1480 503 L1480 507 L1456 505Z", "#2a2a48", INK, 1.6);
  pen.box(1424, 556, 60, 6, "#2b2b4a", 2, INK, 2);
  for (let i = 0; i < 7; i++) pen.line(1430 + i * 7, 557.5, 1434 + i * 7, 557.5, "#8582ab", 1.1);
  const pour = env(t, B.pour, B.pour + 0.18, B.pourEnd - 0.15, B.pourEnd);
  if (pour > 0.02) {
    const level = TRAY_MUG[1] - 6 - 20 * ramp(t, B.pour, B.pourEnd);
    const tail = t > B.pourEnd - 0.2 ? mix(512, level, ramp(t, B.pourEnd - 0.2, B.pourEnd)) : 512;
    const head = t < B.pour + 0.2 ? mix(512, level, ramp(t, B.pour, B.pour + 0.2)) : level;
    for (const k of [-2.6, 2.6]) {
      const sway = Math.sin(t * 23 + k) * 0.35;
      c.beginPath();
      c.moveTo(TRAY_MUG[0] + k, tail);
      c.quadraticCurveTo(TRAY_MUG[0] + k * 0.7 + sway, (tail + head) / 2, TRAY_MUG[0] + k * 0.45, head);
      c.strokeStyle = "#2c1418";
      c.lineWidth = 3.6;
      c.stroke();
      c.strokeStyle = "#8a4e36";
      c.lineWidth = 1.9;
      c.stroke();
    }
  }
}

/* ---------- Mug ---------- */
function mugShape(pen, m, t) {
  const c = pen.c;
  const hx = m.hd;
  if (Math.abs(hx) > 0.12)
    pen.group(0, 0, 0, hx, 1, () => {
      pen.path("M10 -25 Q24 -26 23 -15 Q22 -4 9 -5", null, INK, 6.6);
      pen.path("M10 -25 Q24 -26 23 -15 Q22 -4 9 -5", null, "#8d7fc4", 3.6);
    });
  const body = "M-13 -30 L13 -30 L11.5 -3 Q10 0 0 0.8 Q-10 0 -11.5 -3Z";
  pen.path(body, "#a596dc", INK, 2.6);
  c.save();
  c.clip(path2d(body));
  pen.path("M3 -32 L16 -32 L14 4 L1 4 Q6 -14 3 -32Z", "#6d5da6", null);
  pen.path("M-10.5 -27 L-9.4 -5", null, "#e9e2ff", 2);
  c.restore();
  pen.text("</>", -7.6, -11.5, "#2a2349", "800 8.4px Consolas, monospace");
  // Mouth of the mug. The coffee surface stays level while the mug tips.
  pen.oval(0, -30, 13, 3.4, "#33284f", INK, 1.5);
  if (m.full > 0.3) {
    const y = -30 + (1 - m.full) * 5;
    pen.oval(0, y, 11.2, 2.5, "#4a2620");
    pen.oval(-2.5, y - 0.5, 5.5, 1, "#a86b4c");
  }
  pen.path("M-12 -30.6 Q-6 -33.2 1 -33.2", null, "#f3edff", 1.2);
  void t;
}

function mugHeld(pen, m, t, F) {
  pen.group(m.grip[0], m.grip[1], rad(-Math.sign(F) * m.tilt), 1, 1, () => {
    pen.c.translate(-m.hd * 18, 15);
    mugShape(pen, m, t);
  });
}
function mugStanding(pen, m, t) {
  if (m.pivot) pen.group(m.at[0] - 12, m.at[1], rad(m.tilt), 1, 1, () => (pen.c.translate(12, 0), mugShape(pen, m, t)));
  else pen.group(m.at[0], m.at[1], 0, 1, 1, () => mugShape(pen, m, t));
}

/* ---------- The spill ---------- */
const LOBES = [[-4, 0, 13, 4.6, 0], [-17, 0.6, 14, 5, 0.16], [-31, -0.6, 13, 4.4, 0.34], [-43, 1.2, 11, 3.8, 0.52], [-53, -0.2, 7.5, 2.6, 0.72], [10, 2.2, 9, 2.6, 0.45]];
const COFFEE = { edge: "#1d0e17", deep: "#532a24", lit: "#7b4433" };
function spill(pen, s) {
  const { grow, cut, smear } = s.puddle;
  const c = pen.c;
  const x0 = 734;
  const y0 = 611.5;
  // What the cloth has passed over is only damp, and dries.
  if (smear > 0.01) {
    c.globalAlpha = smear;
    pen.path(`M${cut} 607 Q${(cut + 752) / 2} 605 752 608 M${cut + 4} 611 Q${(cut + 750) / 2} 609.5 748 612 M${cut + 2} 615 L738 615`, null, "#b58a8a", 1.6);
    c.globalAlpha = 1;
  }
  if (grow <= 0) return;
  const each = (extra, fill, dx = 0, dy = 0) =>
    LOBES.forEach(([x, y, rx, ry, d]) => {
      const k = clamp((grow - d * 0.8) / 0.35);
      if (k > 0.04) pen.oval(x0 + x * mix(0.6, 1, grow) + dx, y0 + y + dy, rx * k + extra, ry * mix(0.75, 1, k) + extra * 0.7, fill);
    });
  c.save();
  c.beginPath();
  c.rect(600, 590, Math.max(0, cut - 600), 60);
  c.clip();
  each(1.6, COFFEE.edge);
  each(0, COFFEE.deep);
  if (grow > 0.3) each(-4.5, COFFEE.lit, -1.5, -0.9);
  // Window light on the wet surface.
  if (grow > 0.5) {
    pen.path(`M${x0 - 34} ${y0 - 2} q9 -2 20 -0.6`, null, "#f0b995", 1.3);
    pen.path(`M${x0 - 8} ${y0 - 1.6} q6 -1.2 11 0`, null, "#f0b995", 1.1);
  }
  // One bead reaches the edge, thinks about it, and hangs on.
  const bead = ramp(s.puddle.time, 1.3, 2.6);
  if (bead > 0) {
    pen.path(`M${x0 - 22} 615 L${x0 - 13} 615 Q${x0 - 14.5} ${619 + bead * 5} ${x0 - 17.5} ${620 + bead * 7.5} Q${x0 - 20.5} ${619 + bead * 5} ${x0 - 22} 615Z`, COFFEE.deep, COFFEE.edge, 1);
    pen.line(x0 - 19, 618, x0 - 19, 618 + bead * 4, "#b9795a", 1);
  }
  c.restore();
}

/** Lower lip of the tipping mug, where the coffee leaves it. */
const lipOf = (m) => {
  const a = rad(m.tilt);
  return [m.at[0] - 12 - Math.cos(a) + 30 * Math.sin(a), m.at[1] - Math.sin(a) - 30 * Math.cos(a)];
};

function splash(pen, s) {
  const u = s.mug.fallen;
  if (u === undefined || u > 1.2) return;
  const flow = env(u, 0.17, 0.25, 0.5, 0.95);
  if (flow > 0.04) {
    // A thick tongue slides over the lip, stretches as it falls and folds flat on the desk.
    const [lx, ly] = lipOf(s.mug);
    const drop = 612 - ly;
    const reach = 7 + 9 * flow;
    const w = 5.5 * flow;
    const floorX = lx - reach;
    pen.path(
      `M${lx + 3} ${ly - 1} C${lx - 3} ${ly - 2} ${floorX - w * 0.4} ${ly + drop * 0.2} ${floorX - w * 0.8} ${612 - 2} Q${floorX - w * 2.4} 612.5 ${floorX - w * 2} 613.4
       L${floorX + w * 2.2} 613.4 Q${floorX + w * 0.8} 611 ${floorX + w * 0.8} ${612 - drop * 0.35} C${floorX + w} ${ly + drop * 0.5} ${lx} ${ly + 4} ${lx + 4} ${ly + 4}Z`,
      "#5f3128", COFFEE.edge, 1.5);
    if (drop > 8) pen.path(`M${lx - 1} ${ly + 1} Q${floorX} ${ly + drop * 0.3} ${floorX - 1} ${612 - 3}`, null, "#a4674b", 1.3);
  }
  const r = random(41);
  for (let i = 0; i < 11; i++) {
    const t0 = 0.25 + r() * 0.16;
    const vx = -30 - r() * 130;
    const vy = -35 - r() * 85;
    const size = 0.9 + r() * 1.3;
    const v = u - t0;
    const y = 608 + vy * v + 0.5 * 700 * v * v;
    if (v > 0.02 && y < 612) pen.oval(727 + vx * v, y, size * 1.15, size, COFFEE.lit, COFFEE.edge, 0.8);
  }
}

/* ---------- Desk ---------- */
function deskFrame(pen) {
  for (const x of [452, 756]) {
    pen.box(x, 622, 22, 98, pen.linear(x, 0, x + 22, 0, "#4a4870", "#2a2947"), 2, INK, 2.4);
    pen.path(`M${x - 40} 733 Q${x - 40} 724 ${x - 28} 723 L${x + 50} 723 Q${x + 62} 724 ${x + 62} 733Z`, "#2f2e4e", INK, 2.4);
    pen.line(x - 30, 725.5, x + 50, 725.5, "#5f5c8b", 1.4);
  }
  // Drawer unit, cable and bin.
  pen.box(494, 632, 88, 92, pen.linear(494, 0, 582, 0, "#423a62", "#2a2646"), 3, INK, 2.4);
  for (let i = 0; i < 3; i++) {
    pen.box(499, 637 + i * 28, 78, 24, "#00000000", 2, "#1b1934", 1.6);
    pen.line(530, 643 + i * 28, 546, 643 + i * 28, "#a99bc9", 2);
  }
  pen.path("M640 620 Q636 690 700 690 Q742 690 750 640", null, "#121227", 2.4);
}

/** Maps a flat canvas onto a screen that recedes to the right. */
function project(pen, source, x0, x1, top0, top1, bottom0, bottom1) {
  const n = Math.ceil(x1 - x0);
  const sw = source.width / n;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const y = mix(top0, top1, u);
    pen.c.drawImage(source, i * sw, 0, sw, source.height, x0 + i, y, 1.5, mix(bottom0, bottom1, u) - y);
  }
}

function monitor(pen, source, q, stand) {
  const [x0, x1, t0, t1, b0, b1] = q;
  pen.path(`M${stand - 9} ${b0 - 18} L${stand + 11} ${b0 - 18} L${stand + 13} 588 L${stand - 11} 588Z`, "#34345a", INK, 2.2);
  pen.path(`M${stand - 40} 593 Q${stand - 38} 586 ${stand - 20} 586 L${stand + 22} 586 Q${stand + 38} 586 ${stand + 40} 593Z`, "#3e3d66", INK, 2.2);
  // Thin shell edge, bezel, picture, one soft reflection.
  pen.path(`M${x1 - 2} ${t1 - 5} L${x1 + 9} ${t1 - 2} L${x1 + 9} ${b1 + 3} L${x1 - 2} ${b1 + 6}Z`, "#4a4970", INK, 2);
  pen.poly([[x0 - 5, t0 - 6], [x1 + 4, t1 - 5], [x1 + 4, b1 + 6], [x0 - 5, b0 + 8]], "#191a31", INK, 2.6);
  project(pen, source, x0, x1, t0, t1, b0, b1);
  pen.poly([[x0, t0], [mix(x0, x1, 0.34), mix(t0, t1, 0.34)], [mix(x0, x1, 0.12), mix(b0, b1, 0.12)], [x0, b0]], "#c9c4ff0d");
  pen.line(x0 - 3, t0 - 4, x1 + 2, t1 - 3.4, "#6f6c9c", 1.2);
}

function cloth(pen, x, y, folded, t) {
  if (folded) {
    pen.path(`M${x - 16} ${y + 1} L${x - 11} ${y - 8} L${x + 16} ${y - 8} L${x + 19} ${y + 1} L${x + 18} ${y + 4} L${x - 15} ${y + 4}Z`, "#6b4f9e", INK, 1.8);
    pen.path(`M${x - 15} ${y + 1} L${x + 18} ${y + 1} M${x - 2} ${y - 8} L${x - 4} ${y + 1}`, null, "#3e2c69", 1.2);
    pen.line(x - 9, y - 6.4, x + 13, y - 6.4, "#a58bd6", 1.2);
  } else {
    const w = Math.sin(t * 19) * 1.2;
    pen.path(`M${x - 19} ${y + 6 + w * 0.3} Q${x - 17} ${y - 4} ${x - 6} ${y - 6} Q${x + 6} ${y - 8} ${x + 13} ${y - 3} Q${x + 19} ${y + 2} ${x + 17 + w} ${y + 7} Q${x + 8} ${y + 10} ${x} ${y + 8} Q${x - 10} ${y + 10} ${x - 19} ${y + 6 + w * 0.3}Z`, "#6b4f9e", INK, 1.8);
    pen.path(`M${x - 12} ${y + 5} Q${x - 8} ${y} ${x - 3} ${y - 3} M${x + 4} ${y + 6} Q${x + 5} ${y + 1} ${x + 9} ${y - 2}`, null, "#3e2c69", 1.3);
  }
}

function deskTop(pen, s) {
  const { t } = s;
  const light = screenLight(t);
  // Lamp behind the second monitor.
  pen.path("M408 590 L408 586 Q408 581 418 581 L436 581 Q446 581 446 586 L446 590Z", "#3b3a60", INK, 2.2);
  pen.path("M380 580 L392 575 L868 575 L884 618 L366 618Z", pen.linear(0, 575, 0, 618, "#7c5868", "#59415a"), INK, 2.4);
  const r = random(123);
  for (let i = 0; i < 26; i++) {
    const x = 384 + r() * 440;
    const y = 578 + r() * 38;
    pen.line(x, y, x + 14 + r() * 60, y, "#2c1d3340", 0.8);
  }
  pen.path("M366 618 L884 618 L884 628 L366 628Z", pen.linear(0, 618, 0, 628, "#3d2c47", "#241c36"), INK, 2.2);
  pen.line(368, 618.6, 882, 618.6, "#d19a86", 1.5);
  // Pools of light.
  const c = pen.c;
  c.save();
  c.beginPath();
  c.moveTo(380, 576);
  c.lineTo(868, 576);
  c.lineTo(884, 617);
  c.lineTo(366, 617);
  c.clip();
  pen.glow(430, 600, 120, "#ffbd7a70", 34);
  pen.glow(722, 596, 130, light + "4d", 30);
  pen.oval(655, 594, 46, 5, "#1a102066");
  pen.oval(490, 594, 40, 5, "#1a102066");
  c.restore();

  pen.path("M426 582 L412 520 L452 470", null, INK, 7);
  pen.path("M426 582 L412 520 L452 470", null, "#6e6b9c", 3.6);
  pen.oval(412, 520, 4.5, 4.5, "#8e89bd", INK, 1.8);

  // Books lift the second screen to eye level.
  pen.box(448, 581, 84, 10, "#7a4a62", 2, INK, 2);
  pen.box(453, 572, 76, 9.5, "#46598a", 2, INK, 2);
  pen.box(457, 583.5, 70, 4, "#c8b3bd", 1);
  pen.box(461, 574.5, 64, 3.6, "#c8b3bd", 1);
  monitor(pen, preview(t), [438, 548, 462, 470, 560, 552], 492);
  monitor(pen, editor(t), [566, 744, 424, 440, 568, 554], 650);
  pen.group(577, 579, -0.05, 1, 1, () => {
    pen.box(-8, -7, 15, 14, "#e2bf86", 1, INK, 1.4);
    pen.line(-5, -3, 4, -3, "#8c6642", 1.1);
    pen.line(-5, 0.5, 2, 0.5, "#8c6642", 1.1);
  });
  // Lamp head hangs in front of nothing important.
  pen.group(452, 470, 0.5, 1, 1, () => {
    pen.path("M-9 -6 Q0 -14 9 -6 L17 12 L-17 12Z", "#8a7fbb", INK, 2.4);
    pen.path("M2 -10 Q7 -9 9 -6 L17 12 L5 12Z", "#5c5390", null);
    pen.oval(0, 12, 16, 3.4, "#ffe2b0", INK, 1.4);
  });
  pen.glow(446, 486, 70, "#ffc98a66");
  pen.glow(430, 530, 110, "#ffb46c2b", 90);

  // Keyboard and mouse on the far side of the desk.
  pen.path("M786 585 L842 585 L852 600 L781 600Z", "#262743", INK, 2);
  pen.path("M781 600 L852 600 L852 604 L781 604Z", "#17182f", INK, 1.6);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 9; j++) {
      const u = (i + 0.5) / 4;
      const x = mix(788.5, 784, u) + j * mix(5.8, 7.2, u);
      pen.box(x, 586.6 + i * 3.3, mix(4.6, 5.8, u), 2.4, (i * 3 + j) % 11 === 4 ? "#bba1ff" : "#6d6a97", 0.8);
    }
  const m = [704, 590];
  pen.oval(m[0] - 1, m[1] + 4, 14, 3, "#1a102066");
  pen.path(`M${m[0] - 13} ${m[1] + 3} Q${m[0] - 13} ${m[1] - 7} ${m[0]} ${m[1] - 7} Q${m[0] + 12} ${m[1] - 6} ${m[0] + 12} ${m[1] + 3}Z`, "#7c77a8", INK, 2);
  pen.path(`M${m[0] - 10} ${m[1] - 2} Q${m[0] - 6} ${m[1] - 5} ${m[0] + 1} ${m[1] - 5}`, null, "#cfc8f2", 1.3);

  spill(pen, s);
  if (!s.clothHeld) cloth(pen, CLOTH[0], CLOTH[1], true, t);
}

/* ---------- Chair ---------- */
function chair(pen, s) {
  const { x, recline, press } = s.chair;
  pen.group(x, 0, 0, 1, 1, () => {
    pen.oval(0, 737, 50, 5, "#0b0b1b88");
    for (const k of [-1, 1]) {
      pen.path(`M0 712 L${k * 40} 724 L${k * 40} 728 L0 720Z`, "#2c2b4a", INK, 2);
      pen.oval(k * 39, 731, 5.4, 5.4, "#1a1a30", INK, 2);
    }
    pen.path("M0 712 L10 728 L4 730 L-4 720Z", "#3a3960", INK, 1.8);
    pen.oval(8, 733, 5.4, 5.4, "#23233e", INK, 2);
    pen.box(-5, 662, 10, 52, pen.linear(-5, 0, 5, 0, "#8a86b3", "#403e68"), 1, INK, 2);
    pen.path("M-24 655 L22 655 L12 668 L-12 668Z", "#1e1e38", INK, 2);
    const squash = press * 2.5;
    pen.group(14, 650, rad(recline), 1, 1, () => {
      // Curved spine, mesh back, headrest.
      pen.path("M4 4 Q34 0 33 -34 Q32 -70 40 -104", null, INK, 10);
      pen.path("M4 4 Q34 0 33 -34 Q32 -70 40 -104", null, "#4f4c79", 6);
      pen.path("M20 -18 Q12 -60 30 -122 Q34 -134 44 -131 Q52 -128 49 -116 Q34 -64 40 -14 Q40 -6 31 -6 Q22 -6 20 -18Z", "#2b2b4b", INK, 2.6);
      pen.path("M34 -14 Q28 -64 43 -120 Q46 -129 49 -122 Q36 -66 40 -14Z", "#4d4a78", null);
      pen.path("M24 -26 Q19 -60 33 -112", null, "#8d78cc", 1.8);
      pen.path("M34 -138 Q36 -154 47 -156 Q57 -154 55 -144 L51 -132 Q44 -128 38 -131Z", "#2b2b4b", INK, 2.4);
    });
    pen.path(`M-42 ${640 + squash} Q-44 ${634 + squash} -32 ${633 + squash} L30 ${635 + squash} Q40 ${636 + squash} 38 648 Q36 657 24 657 L-30 657 Q-42 656 -42 ${640 + squash}Z`, "#34335a", INK, 2.6);
    pen.path("M-36 650 Q0 655 34 649 L30 655 L-30 655Z", "#1f1f3a", null);
    pen.path(`M-36 ${636.5 + squash} Q0 ${636 + squash} 28 ${638 + squash}`, null, "#6b65a0", 1.6);
  });
}

/* ---------- Character with the light of the room on him ---------- */
let ink;
let edge;
function lit(target, matrix, size, draw, lights) {
  if (!ink || ink.canvas.width !== size[0]) {
    ink = layer(...size);
    edge = layer(...size);
  }
  const { c } = ink;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = 1;
  c.clearRect(0, 0, ...size);
  c.setTransform(...matrix);
  draw(new Pen(c));
  // Sunset rim: the silhouette minus itself, nudged away from the window light.
  const z = matrix[0];
  const e = edge.c;
  e.setTransform(1, 0, 0, 1, 0, 0);
  e.globalCompositeOperation = "source-over";
  e.clearRect(0, 0, ...size);
  e.drawImage(ink.canvas, 0, 0);
  e.globalCompositeOperation = "source-in";
  e.fillStyle = lights.rim;
  e.fillRect(0, 0, ...size);
  e.globalCompositeOperation = "destination-out";
  e.drawImage(ink.canvas, lights.side * 1.5 * z, 1.5 * z);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "source-atop";
  c.globalAlpha = lights.rimAmount;
  c.drawImage(edge.canvas, 0, 0);
  c.globalAlpha = 1;
  c.setTransform(...matrix);
  const pen = new Pen(c);
  c.globalCompositeOperation = "multiply";
  // Multiply would tint transparent pixels, so colour grading stays source-atop with low alpha.
  c.globalCompositeOperation = "source-atop";
  pen.box(-600, -400, 3200, 1400, "#1a174010");
  for (const [x, y, r, color] of lights.pools) pen.glow(x, y, r, color);
  target.save();
  target.setTransform(1, 0, 0, 1, 0, 0);
  target.drawImage(ink.canvas, 0, 0);
  target.restore();
}

/* ---------- One frame ---------- */
export function paintFrame(c, W, H, time, compact) {
  const s = sample(time);
  const { t, b, mug } = s;
  const cam = cameraAt(t, compact);
  const base = W / (compact ? 720 : 1920);
  const z = cam.z * base;
  // Bottom of the room stays on the bottom edge of the footer.
  const ground = 760;
  const near = [z, 0, 0, z, W / 2 - cam.x * z, H - ground * z];
  const zf = (1 + (cam.z - 1) * 0.45) * base;
  const far = [zf, 0, 0, zf, W / 2 - (960 + (cam.x - 960) * (compact ? 0.72 : 0.55)) * zf, H - ground * zf];

  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";
  c.fillStyle = "#0d0d1d";
  c.fillRect(0, 0, W, H);
  const pen = new Pen(c);
  c.setTransform(...far);
  outside(pen, t);
  c.setTransform(...near);
  room(pen);
  leaves(pen, 300, 664, 1.12, t, 278);
  leaves(pen, 1268, 676, 0.82, t, 91, -1);
  beanbag(pen);
  musicCorner(pen);
  dog(pen, t);
  coffeeCorner(pen, t, compact);

  const before = sample(t - 0.14).mug;
  const spot = (m) => (m.at ? [m.at[0], m.at[1] - 32] : [m.grip[0] - m.hd * 18, m.grip[1] - 17]);
  const p = spot(mug);
  const q = spot(before);
  const wind = clamp((p[0] - q[0]) / 24, -1.4, 1.4);
  const onTray = mug.at && mug.at[0] > 1300;
  if (onTray) {
    mugStanding(pen, mug, t);
    steam(pen, p[0], p[1], t, mug.hot * 0.8, 0, 0.9);
  }

  // Contact shadows follow the feet and fade as they lift.
  for (const f of [b.footR, b.footL]) {
    const k = 1 - clamp((f.lift || 0) / 16);
    pen.oval(f.x + f.dir * 8, f.floor + 1, 25 * mix(0.7, 1, k), 3.6, `rgba(8,8,24,${0.55 * k})`);
  }
  deskFrame(pen);
  chair(pen, s);

  const seated = 1 - ramp(b.hip[1], 600, 560) * 0 - clamp((623 - b.hip[1]) / 87);
  const glow = screenLight(t);
  const bar = env(b.hip[0], 1180, 1380, 1600, 1700);
  const lights = {
    rim: "#f2b49a",
    rimAmount: 0.62,
    side: 1,
    pools: [
      [770, 480, 190, glow + (seated > 0.5 ? "2e" : "16")],
      [1600, 470, 330, "#ffb46c" + Math.round(40 * bar).toString(16).padStart(2, "0")],
    ],
  };
  const size = [W, H];
  lit(c, near, size, (p2) => drawLegs(p2, b), { ...lights, rimAmount: 0.45 });
  deskFrontShade(pen, s);
  deskTop(pen, s);

  const held = !mug.at;
  const upper = (p2) =>
    drawUpper(
      p2,
      b,
      {
        R: s.R,
        L: {
          ...s.L,
          behind: () => {
            if (held) mugHeld(p2, mug, t, b.F);
            if (s.clothHeld) {
              const a = rad(s.L.angle);
              cloth(p2, s.L.wrist[0] + b.F * Math.cos(a) * 20, s.L.wrist[1] + Math.sin(a) * 20 + 2, false, t);
            }
          },
        },
      },
      t,
    );
  lit(c, near, size, upper, lights);
  if (mug.at && !onTray) {
    const lying = Math.abs(mug.tilt) / 90;
    pen.oval(mug.at[0] - 22 * lying, mug.at[1] + 0.5, 15 + 7 * lying, 3, "#1a102088");
    mugStanding(pen, mug, t);
    // Fingers close over the handle while he stands it up.
  }
  splash(pen, s);
  if (!onTray) steam(pen, p[0], p[1], t, mug.hot * (held ? 0.75 : 0.9) * (1 - ramp(Math.abs(mug.tilt), 40, 80)), wind, 0.9);

  // Grade: cool falloff at the edges, nothing glows without a source.
  c.setTransform(1, 0, 0, 1, 0, 0);
  pen.box(0, 0, W, H, pen.linear(0, 0, W, 0, "#09091a8c", "#09091a00", "#09091a00", "#09091a00", "#09091a8c"));
  pen.box(0, H * 0.86, W, H * 0.14, pen.linear(0, H * 0.86, 0, H, "#09091a00", "#09091a99"));
}

/** The underside of the desk keeps his knees in shadow. */
function deskFrontShade(pen) {
  pen.box(372, 628, 506, 26, pen.linear(0, 628, 0, 654, "#0a0a1c99", "#0a0a1c00"));
}
export { FLOOR };
