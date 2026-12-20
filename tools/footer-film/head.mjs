// The developer's head. Drawn large (about 200 units tall) and scaled down, so line work stays fine.
// Local origin is the top of the neck. Profile faces left; the front drawing covers the turn.
import { INK, clamp, mix, path2d, rad } from "./draw.mjs";

const SKIN = "#d0926c";
const SKIN_LIT = "#ecb48a";
const SKIN_SHADE = "#8f5362";
const HAIR = "#191a33";
const HAIR_MID = "#30345f";
const HAIR_LIT = "#6a6ba8";
const HAIR_DARK = "#0c0d20";
const LINE = "#24142c";

function headphones(pen, x, y, squash, t) {
  pen.group(x, y, 0.16, squash, 1, () => {
    pen.oval(3, 1, 37, 47, HAIR_DARK, INK, 4);
    pen.oval(5, 0, 30, 41, "#454a72", INK, 3);
    pen.oval(8, 0, 25, 36, pen.linear(-10, -34, 34, 30, "#8586ae", "#3c3f66", "#1a1b38"), INK, 2.4);
    pen.oval(9, 0, 19, 28, "#23243f", "#b9a6ef", 2);
    for (let i = 0; i < 4; i++) {
      const k = [8, 18, 24, 12][i] + Math.sin(t * Math.PI * 4 + i * 1.9) * 4;
      pen.line(1 + 5.4 * i, -k / 2, 1 + 5.4 * i, k / 2, "#bba1ff", 3);
    }
  });
}

function profile(pen, e, t) {
  const c = pen.c;
  // Neck root, hidden under the collar.
  // Skull and face.
  const jaw = e.open * 7;
  const face = `M26 46 Q17 66 25 90 Q25 98 22 106 L7 129 Q4 135 13 138 L20 139 Q22 143 19 148 Q14 151 19 155
    L22 157 Q17 162 21 ${166 + jaw * 0.6} L25 ${170 + jaw} Q27 ${184 + jaw} 44 ${186 + jaw} Q62 185 88 172 Q116 160 128 140
    Q164 110 148 66 Q114 18 26 46Z`;
  pen.path(face, null, INK, 6);
  pen.path(face, pen.linear(20, 70, 130, 150, SKIN_LIT, SKIN, SKIN));
  c.save();
  c.clip(path2d(face));
  // Cheek, jaw and fringe shadows with hard anime edges.
  pen.path("M150 60 L112 118 Q104 138 84 152 L60 166 Q44 178 30 180 L40 200 L170 190 L180 60Z", SKIN_SHADE, null);
  pen.path("M18 40 L22 78 L34 92 L44 84 L54 98 L66 86 L78 104 L92 92 L108 122 L130 60 L90 20Z", "#a8655f", null);
  pen.path("M7 130 Q12 141 24 139 L30 133 Q20 134 14 128Z", "#b06a5c", null);
  pen.path("M20 166 Q30 172 40 168 L38 174 L24 173Z", "#b06a5c", null);
  pen.path("M22 106 L8 129 L16 127 L27 108Z", "#ffd2a4", null);
  c.restore();
  if (e.blush) {
    c.globalAlpha = e.blush;
    for (let i = 0; i < 4; i++) pen.line(50 + i * 6, 132, 46 + i * 6, 139, "#c95f58", 2);
    c.globalAlpha = 1;
  }
  pen.path("M14 138 Q19 141 22 138", null, LINE, 2);

  // Eye.
  const lid = clamp(1 - e.blink - e.squint * 0.4, 0.02, 1) * (1 + e.wide * 0.28);
  pen.group(43, 108, 0, 1, 1, () => {
    if (lid > 0.12) {
      const white = `M-15 2 Q-10 ${-17 * lid} 12 ${-12 * lid} L18 ${-3 * lid} Q10 12 -10 10Z`;
      pen.path(white, "#fbeee0", null);
      c.save();
      c.clip(path2d(white));
      const x = -5 + e.lookX * 6;
      const y = -1 + e.lookY * 7;
      const s = 1 - e.wide * 0.22;
      pen.oval(x, y, 8 * s, 13 * s, "#2b1a2c");
      pen.oval(x, y + 4, 5.4 * s, 7 * s, "#8a4a43");
      pen.oval(x, y, 3.6 * s, 7 * s, "#120b1c");
      pen.oval(x + 3, y - 5, 2.7, 3, "#ffffff");
      pen.oval(x - 2.5, y + 5, 1.4, 1.6, "#ffd9b0");
      c.restore();
      pen.path(`M-17 4 Q-11 ${-19 * lid} 13 ${-13 * lid} L22 ${-6 * lid}`, null, LINE, 4.6);
      pen.path("M-9 11 Q0 13 8 9", null, "#7d4148", 1.8);
      pen.path(`M-9 ${-21 * lid - 2} Q2 ${-25 * lid - 2} 14 ${-19 * lid - 2}`, null, "#9d5a55", 1.8);
    } else {
      const up = e.smile > 0.3 ? -1 : 1;
      pen.path(`M-15 4 Q-2 ${4 + 8 * up} 18 ${2 - up}`, null, LINE, 4.4);
      pen.path(`M14 ${3} L22 ${1 + 3 * up}`, null, LINE, 3);
    }
  });
  // Brow: the inner end is on the left, next to the nose.
  const by = 80 - e.brow * 8;
  const tilt = e.worry * 7;
  pen.path(`M27 ${by + 1 - tilt} Q42 ${by - 7 - tilt * 0.3} 68 ${by + 3 + tilt * 0.4} Q44 ${by - 1 - tilt * 0.2} 28 ${by + 6 - tilt}Z`, "#1f1a30", "#1f1a30", 2);

  // Mouth.
  const s = e.smile;
  if (e.open > 0.1) pen.path(`M19 155 Q30 ${154 - s * 4} 40 ${156 - s * 5} Q36 ${162 + jaw} 22 ${163 + jaw}Z`, "#5a2032", LINE, 2);
  else pen.path(`M18 155 Q29 ${155 + s * 2} 41 ${155 - s * 7} Q45 ${154 - s * 8} 46 ${152 - s * 8}`, null, "#5a2536", 2.6);
  if (e.puff) pen.path("M44 150 Q50 156 46 164", null, "#a8625c", 2);

  // Hair, back to front.
  const h = e.sway;
  c.save();
  c.transform(1, 0, -h * 0.5, 1, h * 60, 0);
  pen.path(
    `M36 88 Q21 80 20 66 Q9 79 -3 76 Q8 70 8 58 Q-4 63 -13 53 Q5 54 12 38 Q-1 42 -5 33 Q10 33 20 18 Q32 6 46 8
     Q36 2 34 -8 Q52 1 64 -1 Q50 -13 58 -20 Q65 -9 85 -9 Q123 -18 145 6 Q155 4 159 -5 Q164 6 157 13 Q192 13 201 43
     L214 36 Q214 50 200 56 Q215 62 213 88 L203 82 Q215 108 194 124 L199 136 L186 131 L186 152 L173 145 L163 168 L152 155
     L146 168 L130 148 L113 122 L92 130 Q98 112 82 95 L82 112 Q68 98 66 70 Q60 85 46 92 L50 74 Q39 88 36 88Z`,
    HAIR, INK, 4.5);
  pen.path(
    `M-8 52 Q8 58 21 30 L17 37 L44 13 L38 20 Q68 -1 90 6 Q60 8 42 38 L56 31 Q36 46 25 64 L22 49 L9 67 L13 52Z
     M98 12 Q143 2 162 24 Q190 26 200 52 L190 50 L202 72 L193 64 Q196 90 185 101 Q193 66 165 62 Q178 62 182 68 Q166 38 133 40 L145 33 L117 30 L133 22Z`,
    HAIR_MID, null);
  pen.path("M22 22 Q34 5 58 9 L48 4 Q72 4 97 -4 L128 -1 L100 3 Q78 1 55 16 L58 10 L30 24 L36 15Z", HAIR_LIT, null);
  pen.path("M199 84 L205 98 L186 112 L192 123 L179 118 L178 138 L169 131 L160 152 L146 130 L164 62Z", HAIR_DARK, null);
  pen.path("M24 66 L22 52 M46 72 L56 52 M70 84 L70 62 M84 92 Q82 70 92 54", null, "#0a0b1c", 2.2);
  c.restore();

  // Headphones.
  pen.path("M82 1 Q148 -18 164 84 L143 96 Q134 3 83 11Z", pen.linear(89, 0, 150, 80, "#a99bd6", "#565887", "#262747"), INK, 3.4);
  pen.path("M96 0 Q148 -4 157 74", null, "#e7c6dc", 2.4);
  headphones(pen, 132, 108, 1, t);
}

function front(pen, e, yaw, t) {
  const c = pen.c;
  const s = Math.sin(yaw);
  const q = Math.cos(yaw);
  const cx = s * 26;
  const cup = (side) => {
    const x = side * 73 * q - s * 26;
    const w = clamp(0.36 + side * -s * 0.9, 0.18, 1);
    headphones(pen, x, 112, side < 0 ? -w : w, t);
  };
  // Back hair.
  pen.path("M-86 70 Q-92 130 -70 158 L-58 148 L-46 164 L46 164 L58 148 L70 158 Q92 130 86 70 Q60 -10 0 -12 Q-60 -10 -86 70Z", HAIR_DARK, INK, 4.5);
  cup(s > 0 ? 1 : -1);
  const jaw = e.open * 7;
  const face = `M${-66 + cx * 0.3} 66 Q${-72 + cx * 0.35} 112 ${-58 + cx * 0.6} 142 Q${-42 + cx} ${172} ${-12 + cx} ${187 + jaw}
    Q${cx} ${190 + jaw} ${12 + cx} ${187 + jaw} Q${42 + cx} 172 ${58 + cx * 0.6} 142 Q${72 + cx * 0.35} 112 ${66 + cx * 0.3} 66 Q0 10 ${-66 + cx * 0.3} 66Z`;
  pen.path(face, null, INK, 6);
  pen.path(face, pen.linear(-60, 70, 60, 170, SKIN_LIT, SKIN, SKIN));
  c.save();
  c.clip(path2d(face));
  const shade = s > 0 ? -1 : 1;
  pen.path(`M${shade * 80} 60 L${shade * 46 + cx} 108 Q${shade * 48 + cx} 146 ${shade * 12 + cx} 178 L${shade * 8 + cx} 200 L${shade * 90} 200Z`, SKIN_SHADE, null);
  pen.path("M-80 40 L-62 96 L-48 78 L-36 98 L-18 80 L-4 100 L12 78 L30 100 L46 78 L62 98 L80 40Z", "#a8655f", null);
  c.restore();
  if (e.blush) {
    c.globalAlpha = e.blush;
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) pen.line(cx + k * 40 + i * 6 - 4, 134, cx + k * 40 + i * 6 - 8, 141, "#c95f58", 2);
    c.globalAlpha = 1;
  }
  // Features slide over the face as it turns.
  const lid = clamp(1 - e.blink - e.squint * 0.45, 0.02, 1) * (1 + e.wide * 0.3);
  for (const k of [-1, 1]) {
    const near = clamp(1 + k * -s * 0.1, 0.5, 1.1) * mix(1, k * s > 0 ? 0.8 : 1, Math.abs(s));
    pen.group(cx * 1.25 + k * 29 * q, 112, 0, near * k, 1, () => {
      if (lid > 0.12) {
        const white = `M-15 2 Q-10 ${-16 * lid} 6 ${-15 * lid} Q15 ${-13 * lid} 18 ${-2 * lid} Q12 12 0 12 Q-11 11 -15 2Z`;
        pen.path(white, "#fbeee0", null);
        c.save();
        c.clip(path2d(white));
        const x = 1 + k * (e.lookX * 6 + s * 3);
        const y = -1 + e.lookY * 7;
        const z = 1 - e.wide * 0.25;
        pen.oval(x, y, 10.5 * z, 13.5 * z, "#2b1a2c");
        pen.oval(x, y + 4, 7 * z, 7.5 * z, "#8a4a43");
        pen.oval(x, y, 4.4 * z, 7 * z, "#120b1c");
        pen.oval(x + 3.5 * k, y - 5, 3, 3.2, "#ffffff");
        pen.oval(x - 3 * k, y + 5, 1.6, 1.6, "#ffd9b0");
        c.restore();
        pen.path(`M-17 ${3 - 2 * lid} Q-11 ${-19 * lid} 6 ${-16.5 * lid} Q17 ${-14 * lid} 23 ${-3 * lid}`, null, LINE, 4.6);
        pen.path("M-8 13 Q2 15 10 11", null, "#7d4148", 1.8);
        if (e.squint > 0.3) pen.path(`M-14 ${-20 * lid - 3} Q4 ${-24 * lid - 3} 18 ${-17 * lid - 3}`, null, "#9d5a55", 2);
      } else {
        const up = e.smile > 0.3 ? -1 : 1;
        pen.path(`M-15 2 Q2 ${4 + 8 * up} 19 2`, null, LINE, 4.6);
      }
    });
    const by = 84 - e.brow * 9 + (k < 0 ? -e.cock * 8 : e.cock * 3);
    const tilt = e.worry * 8;
    pen.group(cx * 1.2 + k * 29 * q, by, 0, k * near, 1, () => pen.path(`M-15 ${3 - tilt} Q2 ${-8 - tilt * 0.2} 22 ${4 + tilt * 0.4} Q2 ${-2} -15 ${8 - tilt}Z`, "#1f1a30", "#1f1a30", 2));
  }
  pen.path(`M${cx * 1.7 - 1} 122 L${cx * 1.75 - 5} 139 L${cx * 1.7 + 4} 141`, null, "#8b4b4c", 2.4);
  const m = e.smile;
  const mx = cx * 1.4;
  if (e.open > 0.1) pen.path(`M${mx - 11} 157 Q${mx} ${154 - m * 2} ${mx + 11} 157 Q${mx + 8} ${164 + jaw} ${mx} ${165 + jaw} Q${mx - 8} ${164 + jaw} ${mx - 11} 157Z`, "#5a2032", LINE, 2);
  else pen.path(`M${mx - 15} ${159 - m * 4} Q${mx} ${159 + m * 5} ${mx + 15} ${159 - m * 4 - e.cock * 2}`, null, "#5a2536", 2.8);

  c.save();
  c.transform(1, 0, -e.sway * 0.5, 1, e.sway * 60, 0);
  pen.path(
    `M-84 108 L-90 84 L-98 92 Q-100 66 -88 48 L-100 46 Q-90 22 -66 14 L-74 4 Q-50 4 -38 -6 L-38 -20 Q-20 -10 0 -14 L10 -26 Q16 -12 34 -10
     Q52 -8 60 4 L74 0 Q74 12 78 20 Q98 34 94 56 L104 58 Q100 78 92 86 L88 110 L76 84 L66 104 L54 74 L40 104 L28 72 L10 106 L-2 70 L-20 100 L-30 70 L-48 106 L-58 78 L-70 100 L-74 82Z`,
    HAIR, INK, 4.5);
  pen.path("M-92 50 Q-70 14 -26 2 L-46 22 L-20 12 Q-44 34 -50 66 L-60 48 L-72 70 L-70 48Z M14 -4 Q62 2 84 40 L72 36 L86 60 L74 56 Q70 34 50 26 L60 48 Q40 22 14 18 L28 10Z", HAIR_MID, null);
  pen.path("M-64 22 Q-40 0 -8 0 L-24 6 L2 4 Q-30 10 -46 28 L-44 18Z M24 -2 Q48 2 62 16 L48 10 L52 18 Q38 6 24 -2Z", HAIR_LIT, null);
  c.restore();
  pen.path(`M${-78 - s * 24} 92 Q${-80 - s * 14} -22 0 -24 Q${80 - s * 14} -22 ${78 - s * 24} 92 L${68 - s * 24} 90 Q${68 - s * 14} -10 0 -11 Q${-68 - s * 14} -10 ${-68 - s * 24} 90Z`,
    pen.linear(-70, -20, 70, 60, "#a99bd6", "#565887", "#262747"), INK, 3.2);
  cup(s > 0 ? -1 : 1);
}

/** yaw in degrees: -90 faces left, 0 the viewer, 90 right. Pitch is positive when he looks down. */
export function drawHead(pen, x, y, yaw, pitch, roll, e, t) {
  const size = 0.365;
  const dir = yaw > 0 ? 1 : -1;
  const turned = Math.abs(yaw);
  if (turned > 48) {
    // A little foreshortening hides the swap between the two drawings.
    const w = mix(0.9, 1, clamp((turned - 48) / 22));
    pen.group(x, y, rad(dir * pitch + roll), -dir * size * w, size, () => {
      pen.c.translate(-114, -168);
      profile(pen, e, t);
    });
  } else {
    pen.group(x, y + pitch * 0.12, rad(roll + Math.sin(rad(yaw)) * pitch * 0.7), size, size * (1 - Math.abs(pitch) * 0.002), () => {
      pen.c.translate(0, -170);
      front(pen, e, rad(yaw), t);
    });
  }
}

export const NEUTRAL = { blink: 0, squint: 0, wide: 0, lookX: 0, lookY: 0, brow: 0, worry: 0, cock: 0, smile: 0, open: 0, puff: 0, blush: 0.6, sway: 0 };
/** Mouth position relative to the top of the neck, in world units, facing forward. */
export const MOUTH = [35, -4];
