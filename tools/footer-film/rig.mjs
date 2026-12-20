// Full-body 2.5D puppet. Turning is a real yaw: shoulders, hips, knees and elbows foreshorten with it.
import { INK, Tube, bend, clamp, mix, rad, solve } from "./draw.mjs";
import { drawHead } from "./head.mjs";

export const BONES = { thigh: 94, shin: 92, ankle: 15, spine: 66, chest: 46, neck: 19, upper: 63, fore: 60, hand: 15 };

const TEE = { fill: "#4a4a6c", shade: "#2b2b48", light: "#77779f" };
const TEE_FAR = { fill: "#343453", shade: "#20203a" };
const PANTS = { fill: "#31365c", shade: "#1c2040", light: "#525b8d" };
const PANTS_FAR = { fill: "#23274a", shade: "#161932" };
const SKIN = { fill: "#d0926c", shade: "#8f5362", light: "#efb98f" };
const SKIN_FAR = { fill: "#a46a5c", shade: "#74434f" };

/** Resolves pose channels into joint positions. All angles are in degrees, positive towards the facing side. */
export function pose(p) {
  const B = BONES;
  const F = Math.sin(rad(p.yaw));
  const Q = Math.cos(rad(p.yaw));
  const hip = [p.x, p.y];
  const up = (from, angle, len) => [from[0] + F * Math.sin(rad(angle)) * len, from[1] - Math.cos(rad(angle)) * len];
  const waist = up(hip, p.lean * 0.75 - (p.slump || 0) * 0.4, B.spine);
  const chest = up(waist, p.lean * 1.1 + (p.slump || 0), B.chest - (p.slump || 0) * 0.12);
  const neck = up(chest, p.lean * 0.55 + (p.slump || 0) + 10 + (p.crane || 0), B.neck);
  const breathe = p.breathe || 0;
  const twist = p.twist || 0;
  const shoulder = (side) => [
    chest[0] + side * 25 * Math.cos(rad(p.yaw + twist)) - F * 1.5 + F * (side > 0 ? p.reachL || 0 : p.reachR || 0),
    chest[1] + 12 - breathe - (p.shrug || 0) - Math.abs(Q) * 2,
  ];
  const hipTwist = p.hipTwist || 0;
  const leg = (side) => {
    const f = side > 0 ? p.footL : p.footR;
    const root = [hip[0] + side * 11 * Math.cos(rad(p.yaw + hipTwist)), hip[1] + side * (p.hipTilt || 0)];
    const ankle = ankleOf(f);
    const k = solve(root, ankle, B.thigh, B.shin, -F);
    return { root, knee: k.joint, ankle: k.end, foot: f, over: k.over };
  };
  return { ...p, F, Q, hip, waist, chest, neck, shoulderL: shoulder(1), shoulderR: shoulder(-1), legL: leg(1), legR: leg(-1) };
}

/** Feet pivot on the heel when the toes are up and on the ball when the heel is up, so contact never slips. */
export function ankleOf(f) {
  const a = rad(f.pitch || 0);
  const pivot = f.pitch > 0 ? -9 : 15;
  const dx = -pivot;
  const dy = BONES.ankle;
  const x = pivot + dx * Math.cos(a) - dy * Math.sin(a);
  const y = dx * Math.sin(a) + dy * Math.cos(a);
  return [f.x + f.dir * x, f.floor - (f.lift || 0) - y];
}

function shoe(pen, f, far) {
  const heel = Math.min(0, f.pitch || 0);
  const toes = Math.max(0, f.pitch || 0);
  pen.group(f.x, f.floor - (f.lift || 0), 0, Math.sign(f.dir || 1) * Math.max(0.42, Math.abs(f.dir)), 1, () => {
    const c = pen.c;
    const pivot = toes ? -9 : 15;
    const spin = (a) => {
      c.translate(pivot, 0);
      c.rotate(rad(a));
      c.translate(-pivot, 0);
    };
    const upper = far ? "#3f3c62" : "#6b6494";
    const sole = far ? "#938cab" : "#e8e1f2";
    // Toe box stays on the floor while the heel peels away.
    c.save();
    if (toes) spin(-toes);
    else spin(heel * -0.12);
    pen.path("M11 -1 Q11 -11 18 -11 Q29 -9 31 -3 L30 0 L11 0Z", upper, INK, 2);
    pen.path("M11 -2.5 L31 -3 Q32 1 28 1 L11 1Z", sole, INK, 1.1);
    c.restore();
    c.save();
    spin(toes ? -toes : -heel);
    pen.path("M-11 -1 Q-13 -13 -8 -21 L7 -21 Q9 -13 19 -9 L19 0 L-11 0Z", upper, INK, 2.2);
    pen.path("M-11 -1 Q-13 -13 -8 -21 L-3 -21 Q-6 -10 -1 -2Z", far ? "#2d2b4b" : "#48436d", null);
    pen.path("M-2 -5 Q4 -9 12 -6", null, far ? "#6a5f94" : "#bba1ff", 2);
    pen.path("M4 -17 L9 -14 M6 -13 L12 -11", null, sole, 1.3);
    pen.path("M-12 -2.5 L19 -2.5 L18 1 L-10 1 Q-13 0 -12 -2.5Z", sole, INK, 1.1);
    c.restore();
  });
}

function leg(pen, l, F, far) {
  shoe(pen, l.foot, far);
  const tone = far ? PANTS_FAR : PANTS;
  const w = mix(1.12, 1, Math.abs(F));
  const line = bend(l.root, l.knee, [mix(l.ankle[0], l.knee[0], 0.04), mix(l.ankle[1], l.knee[1], 0.04)], 0.3);
  const tube = new Tube(line, (s) => (s < 0.5 ? mix(17.5, 12.6, s * 2) : mix(12.6, 9, (s - 0.5) * 2)) * w + (s > 0.93 ? 1.2 : 0));
  tube.paint(pen, { ...tone, width: 1.6, capA: 0.5, capB: 0.14, depth: 0.06 });
  if (far) return;
  const k = tube.at(0.5, F > 0 ? 0.9 : -0.9);
  const n = tube.at(0.53, 0.05);
  pen.line(k[0], k[1], n[0], n[1], "#11132a", 1.5);
  const k2 = tube.at(0.56, F > 0 ? 0.8 : -0.8);
  const n2 = tube.at(0.6, -0.1);
  pen.line(k2[0], k2[1], n2[0], n2[1], "#11132a", 1.1);
  const a = tube.at(0.95, 0.95);
  const b = tube.at(0.95, -0.95);
  pen.line(a[0], a[1], b[0], b[1], "#11132a", 1.2);
}

/**
 * Hand with four jointed fingers and a thumb. `h` = { angle, curl, spread, thumb, tap }
 * curl 0 is flat, 1 is a closed grip. Origin is the wrist, +x runs along the palm.
 */
export function hand(pen, wrist, dir, h, far) {
  const tone = far ? SKIN_FAR : SKIN;
  const scale = 1.06;
  pen.group(wrist[0], wrist[1], 0, dir * scale, scale, () => {
    pen.c.rotate(rad(h.angle));
    const curl = h.curl;
    const thumb = () => {
      const a = rad(mix(-46, 12, curl) + (h.thumb || 0));
      const p = [8, -3];
      const m = [p[0] + Math.cos(a) * 7, p[1] + Math.sin(a) * 7];
      const a2 = a + rad(mix(16, 46, curl));
      new Tube(bend(p, m, [m[0] + Math.cos(a2) * 6, m[1] + Math.sin(a2) * 6], 0.4, 10), (s) => mix(3.2, 2.2, s)).paint(pen, { ...tone, light: null, width: 1 });
    };
    if (h.thumbBack) thumb();
    const finger = (i) => {
      const spread = (i - 1.5) * h.spread;
      const tap = h.tap ? h.tap[i] : 0;
      const a0 = rad(mix(8, 62, curl) + spread * 9 - tap * 16);
      const a1 = a0 + rad(mix(16, 86, curl) + tap * 8);
      const p = [15, mix(-2.4, -3.6, curl) + i * mix(1.2, 2.6, Math.max(curl, Math.abs(h.spread) * 0.5))];
      const len = [8.5, 9.4, 9, 7.6][i];
      const m = [p[0] + Math.cos(a0) * len, p[1] + Math.sin(a0) * len];
      const q = [m[0] + Math.cos(a1) * len * 0.82, m[1] + Math.sin(a1) * len * 0.82];
      new Tube(bend(p, m, q, 0.4, 10), (s) => mix(2.9, 2.2, s)).paint(pen, { ...tone, light: i === 3 ? tone.light : null, width: 0.95 });
    };
    for (let i = 0; i < 3; i++) finger(i);
    new Tube(bend([-4, 0], [7, -1], [17, 1], 0.4, 10), (s) => mix(5, 7, Math.sin(s * 2.4))).paint(pen, { ...tone, width: 1.2, capA: 0.2 });
    finger(3);
    if (!h.thumbBack) thumb();
  });
}

/** Wrist position that puts the centre of the grip on `target`. */
export const wristFor = (target, dir, angle) => [target[0] - dir * Math.cos(rad(angle)) * 17, target[1] - Math.sin(rad(angle)) * 17];

function arm(pen, root, a, F, far) {
  const k = solve(root, a.wrist, BONES.upper, BONES.fore, F * (a.flex ?? 1));
  const skin = far ? SKIN_FAR : SKIN;
  const tee = far ? TEE_FAR : TEE;
  const line = bend(root, k.joint, k.end, 0.26);
  const tube = new Tube(line, (s) => (s < 0.5 ? mix(10, 7.6, s * 2) : mix(8.2, 4.9, (s - 0.5) * 2)));
  hand(pen, k.end, a.dir, a, far);
  tube.paint(pen, { ...skin, width: 1.5, capB: 0.3, depth: 0.1 });
  // Sleeve.
  const end = 0.36;
  const sleeve = [];
  for (let i = 0; i <= 14; i++) sleeve.push(tube.at((i / 14) * end, 0));
  const cloth = new Tube(sleeve, (s) => mix(13.4, 12.6, s) + (s > 0.8 ? 0.8 : 0));
  cloth.paint(pen, { ...tee, width: 1.6, capA: 0.85, capB: 0.12, depth: 0.1 });
  const u = cloth.at(0.88, 0.96);
  const v = cloth.at(0.88, -0.96);
  pen.line(u[0], u[1], v[0], v[1], far ? "#17172b" : "#1c1c34", 1.1);
  if (!far) {
    const m = cloth.at(0.35, 0.5);
    const n = cloth.at(0.62, -0.1);
    pen.line(m[0], m[1], n[0], n[1], "#1c1c34", 1.1);
  }
}

function torso(pen, b) {
  const { F, Q } = b;
  const wide = Math.abs(Q);
  const line = bend([mix(b.hip[0], b.waist[0], -0.12), mix(b.hip[1], b.waist[1], -0.12)], b.waist, b.chest, 0.5);
  const w = (front, depth) => Math.hypot(front * wide, depth * F);
  const belly = (s) => (s < 0.5 ? mix(1.08, 0.94, s * 2) : mix(0.94, 1.14, Math.sin((s - 0.5) * Math.PI * 0.8)));
  const tube = new Tube(line, (s) => {
    const breath = 1 + (b.breathe || 0) * 0.014 * s;
    const r = w(26, 18) * belly(s) * breath * (s > 0.82 ? mix(1, 0.62, ((s - 0.82) / 0.18) ** 1.6) : 1);
    return F < 0 ? [r * 1.04, r * 0.98] : [r * 0.98, r * 1.04];
  });
  // Neck goes in behind the collar.
  const neckLine = bend([mix(b.chest[0], b.waist[0], 0.12), mix(b.chest[1], b.waist[1], 0.12)], b.chest, [b.neck[0] + F * 2, b.neck[1] - 10], 0.4, 12);
  new Tube(neckLine, () => 9.6).paint(pen, { ...SKIN, light: null, depth: -0.5, width: 1.5 });
  tube.paint(pen, { ...TEE, width: 1.7, capA: 0.15, capB: 0.5, depth: 0.16 });
  // Crew collar.
  const dx = b.chest[0] - b.waist[0];
  const dy = b.chest[1] - b.waist[1];
  const tilt = Math.atan2(dx, -dy);
  pen.group(b.chest[0] + dx * 0.06, b.chest[1] + dy * 0.06, tilt * 0.9 + F * 0.16, 1, 1, () => {
    pen.path("M-14 1 Q0 9 14 1 L12 -4 Q0 3 -12 -4Z", "#504f75", INK, 1.5);
    pen.path("M-11 -1 Q0 5 11 -1", null, "#8f86bd", 1);
  });
  // Cloth folds that tighten as he bends.
  const fold = clamp((Math.abs(b.lean) + 6) / 30, 0.25, 1);
  const front = F > 0 ? -1 : 1;
  for (const [s, k, l] of [[0.2, 0.85, 0.3], [0.32, 0.9, 0.36], [0.48, 0.85, 0.2]]) {
    const p = tube.at(s, front * k);
    const q = tube.at(s + 0.05, front * (k - l * fold * 1.6));
    pen.line(p[0], p[1], q[0], q[1], "#1c1c34", 1.2);
  }
  const p = tube.at(0.05, 0.98);
  const q = tube.at(0.05, -0.98);
  pen.line(p[0], p[1], q[0], q[1], "#1c1c34", 1.2);
}

const sides = (b) => (b.F < 0 ? ["L", "R"] : ["R", "L"]);

/** Legs are separate so the desk can sit between them and the rest of him. */
export function drawLegs(pen, b) {
  const [near, far] = sides(b);
  leg(pen, b["leg" + far], b.F, true);
  leg(pen, b["leg" + near], b.F, false);
}

/** arms = { L, R }, each { wrist, angle, curl, ..., behind(), over() } for whatever the hand holds. */
export function drawUpper(pen, b, arms, t) {
  const [near, far] = sides(b);
  const open = Math.abs(b.Q) > 0.55;
  const dir = Math.abs(b.F) < 0.25 ? 0.25 * Math.sign(b.F || 1) : b.F;
  const one = (id, dim) => {
    arms[id].behind?.(dim);
    arm(pen, b["shoulder" + id], { ...arms[id], dir }, b.F, dim);
    arms[id].over?.(dim);
  };
  if (!open) one(far, true);
  torso(pen, b);
  if (open) one(far, false);
  drawHead(pen, b.neck[0], b.neck[1], b.headYaw, b.headPitch, b.headRoll || 0, b.face, t);
  one(near, false);
}
