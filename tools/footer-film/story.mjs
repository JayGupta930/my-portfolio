// Code. Coffee. Chaos. Repeat. Choreography for the whole loop; nothing is drawn here.
import { TAU, clamp, env, mix, rad, ramp, smooth, track } from "./draw.mjs";
import { MOUTH, NEUTRAL } from "./head.mjs";
import { BONES, pose, wristFor } from "./rig.mjs";

export const T = 47;
export const FLOOR = 735;
export const DESK_MUG = [777, 613];
export const TRAY_MUG = [1447, 556];
export const CLOTH = [850, 610];

/** Story beats in seconds. Screens, props and body all read the same numbers. */
export const BEAT = {
  error: 4.4, grabMug: 7.3, rise: 9.4, walkOut: 11.15, walkOutEnd: 14.35, trayMug: 15.05, press: 15.75,
  pour: 16.45, pourEnd: 18.9, liftMug: 19.75, sip: 20.75, walkBack: 22.55, walkBackEnd: 25.75, sit: 26.0,
  setMug: 29.05, log: 30.1, aha: 31.5, lunge: 32.3, hit: 32.47, lookDown: 33.85, lookOut: 34.95,
  rightMug: 37.35, rightMugEnd: 38.0, cloth: 38.75, wipe: 39.2, wipeEnd: 41.0, cloth2: 41.6,
  fix: 42.1, fixed: 43.1, success: 43.45, next: 45.9,
};
const B = BEAT;

const wave = (t, cycles, phase = 0) => Math.sin((t / T) * TAU * cycles + phase);

/* ---------- Walking: feet are planted in the room first, the body is carried over them. ---------- */
function walk({ t0, t1, x0, x1, n, first }) {
  const P = (t1 - t0) / (n + 1);
  const dir = Math.sign(x1 - x0);
  const S = Math.abs(x1 - x0) / (n - 1 + 0.72);
  const plant = (k) => (k <= 0 ? x0 : x0 + dir * S * (Math.min(k, n) - 1 + 0.72));
  const land = (k) => t0 + P * k;
  const keys = [[t0 - 0.12, x0]];
  for (let k = 1; k <= n; k++) keys.push([land(k), (plant(k) + plant(k - 1)) / 2]);
  keys.push([t1 + 0.1, x1]);
  const root = track(...keys);
  const other = first === "L" ? "R" : "L";
  const foot = (id, t) => {
    const odd = id === first ? 1 : 0;
    // Latest step of this foot that has begun.
    let k = -1;
    for (let j = 1; j <= n + 1; j++) if (j % 2 === odd && t >= land(j - 1) + (j > 1 ? 0.13 * P : 0)) k = j;
    const from = k < 0 ? x0 : plant(k - 2);
    const to = k < 0 ? x0 : plant(k);
    const a = k < 0 ? 0 : land(k - 1) + (k > 1 ? 0.13 * P : 0);
    const b = k < 0 ? 0 : land(k);
    const toeOff = k <= 1 ? 0 : -40;
    const heel = k === n + 1 ? 4 : 19;
    if (k > 0 && t < b) {
      const u = (t - a) / (b - a);
      const e = mix(u, smooth(u), k <= 1 ? 0.97 : 0.75);
      return {
        x: mix(from, to, e),
        lift: 9 * Math.sin(Math.PI * Math.pow(u, 0.8)) * (k === n + 1 ? 0.7 : 1),
        pitch: (u < 0.55 ? mix(toeOff, 6, smooth(u / 0.55)) : mix(6, heel, smooth((u - 0.55) / 0.45))) - (k <= 1 ? 20 * Math.sin(Math.PI * clamp(u / 0.6)) ** 2 : 0),
      };
    }
    // On the floor: roll from heel to sole, then peel the heel as the other foot arrives.
    let pitch = k > 0 ? heel * (1 - ramp(t, b, b + 0.22 * P)) : 0;
    const nextK = k < 0 ? 2 - odd : k + 2;
    if (nextK > 1 && nextK <= n + 1) {
      const lift = land(nextK - 1) + 0.13 * P;
      pitch -= 40 * ramp(t, lift - 0.5 * P, lift) ** 1.3;
    }
    return { x: to, lift: 0, pitch };
  };
  const strength = (t) => env(t, t0, t0 + P * 1.1, t1 - P * 1.3, t1 + 0.04);
  return {
    active: (t) => t >= t0 && t <= t1 + 0.1,
    root,
    feet: (t) => ({ [first]: foot(first, t), [other]: foot(other, t) }),
    /** +1 when the right foot leads, -1 when the left foot leads. */
    stride: (t) => Math.cos((Math.PI * (t - land(1))) / P) * (first === "R" ? 1 : -1) * strength(t),
    bob: (t) => -3.4 * Math.cos(TAU * ((t - land(1)) / P - 0.13)) * strength(t),
  };
}

const STAND_DESK = 910;
const STAND_BAR = 1364;
const out = walk({ t0: B.walkOut, t1: B.walkOutEnd, x0: STAND_DESK, x1: STAND_BAR, n: 5, first: "R" });
const back = walk({ t0: B.walkBack, t1: B.walkBackEnd, x0: STAND_BAR, x1: STAND_DESK, n: 5, first: "L" });
const walkerAt = (t) => (out.active(t) ? out : back.active(t) ? back : null);

/* ---------- Body channels ---------- */
const bodyX = track([0, 902], [4.7, 902], [5.7, 913], [6.7, 913], [7.3, 905], [8.15, 909], [8.55, 909], [9.15, 958], [9.4, 958], [10.35, 911], [10.7, STAND_DESK]);
const bodyX2 = track([B.sit, STAND_DESK], [26.9, 979], [27.35, 981], [28.2, 902], [31.4, 902], [31.75, 907], [32.2, 909], [32.7, 884], [33.2, 886], [35.9, 890], [36.6, 896], [37.4, 890], [38, 892], [38.7, 898], [39.4, 887], [41.0, 882], [41.6, 898], [42.1, 902], [43.5, 902], [44.4, 914], [45.4, 913], [46.3, 902], [T, 902]);
const height = track([0, 112], [9.45, 112], [9.75, 121], [10.6, 199], [B.sit, 199], [26.95, 112], [27.15, 107.5], [27.5, 112], [32.3, 112], [32.6, 115], [33.2, 112], [T, 112]);
const lean = track([0, 9], [2.2, 10.5], [4.5, 9], [5.7, -9], [6.5, -8], [7.25, 17], [8.1, 0], [8.8, 2], [9.5, 43], [9.75, 42], [10.45, 10], [10.8, 3], [B.walkOut + 0.35, 6.5], [13.6, 5], [14.5, 3], [15, 14], [15.35, 10], [15.75, 13], [16.2, 2], [17.4, 1], [18.9, 5], [19.65, 14], [20.25, 1], [20.8, -5], [21.5, -4], [22, 2], [22.95, 6.5], [25.2, 4], [B.sit, 5], [26.5, 37], [27.05, 26], [27.5, 7], [28.2, 8], [28.95, 22], [29.5, 10], [30.8, 12], [31.6, 4], [32.15, 1], [32.62, 37], [33, 35], [33.8, 33], [34.9, 26], [36, 20], [36.5, 9], [37.3, 24], [38, 19], [38.65, 8], [39.4, 33], [41.0, 39], [41.6, 11], [42, 10], [43.2, 10], [44.3, -11], [45.3, -10], [46.3, 8], [T, 9]);
const slump = track([0, 5], [4.5, 5], [5.7, 8], [7.2, 6], [8.1, 13], [8.8, 10], [9.6, 4], [10.8, 0], [26.5, 0], [27.6, 5], [31.4, 7], [31.8, 0], [32.5, 4], [33.1, 2], [34, 7], [36.1, 16], [37, 9], [42, 6], [43.5, 5], [44.2, 2], [46.4, 5], [T, 5]);
const shrug = track([0, 0], [4.7, 0], [5.5, 2], [7.6, 0], [8.05, 5], [8.55, -3], [9.2, 0], [31.5, 0], [32.0, 4], [32.5, 2], [32.75, 8], [33.8, 7], [34.9, 3], [35.6, 6], [36.4, -4], [37, 0], [43.3, 0], [43.8, 5], [44.5, -3], [46, 0], [T, 0]);
const yaw = track([0, -78], [10.5, -78], [11.12, 78], [21.95, 78], [22.52, -78], [T, -78]);
const footYaw = [
  track([0, -90], [10.62, -90], [10.93, 90], [22.01, 90], [22.28, -90], [T, -90]),
  track([0, -90], [10.81, -90], [11.08, 90], [22.21, 90], [22.48, -90], [T, -90]),
];
const headYaw = track([0, -78], [10.3, -78], [10.78, 78], [21.8, 78], [22.25, -78], [34.45, -78], [34.9, -8], [35.95, -6], [36.3, -70], [36.5, -84], [36.75, -62], [37.0, -84], [37.2, -78], [T, -78]);
const headPitch = track([0, 1], [1.3, 4], [2.6, 0], [4.35, 2], [4.7, -2], [5.7, -5], [6.5, -3], [7, 15], [7.5, 16], [8.1, 27], [8.5, 25], [9.1, 12], [9.6, -6], [10.5, 0], [12, 2], [14.4, 3], [15, 19], [15.7, 10], [16.4, 21], [18.8, 19], [19.6, 20], [20.3, 5], [20.75, -10], [21.25, -8], [21.6, 3], [22.6, 5], [24, 9], [25.8, 5], [26.6, -5], [27.4, 6], [29, 22], [29.7, 3], [31.2, 5], [31.6, -7], [32.2, -6], [32.55, 2], [32.8, -9], [33.5, -8], [34.15, 27], [34.5, 26], [34.95, 4], [35.9, 5], [36.3, 14], [37, 14], [37.7, 22], [38.6, 17], [39.4, 24], [40.9, 23], [41.5, 13], [42, 3], [43.2, 4], [43.7, -3], [44.3, 3], [44.7, -5], [45.4, -4], [46.4, 2], [T, 1]);
const headRoll = track([0, 0], [4.8, 0], [5.8, 5], [6.8, 3], [7.4, 0], [34.6, 0], [35.1, 4], [35.9, 4], [36.4, 0], [T, 0]);

/* ---------- Seated footwork ---------- */
const step = (t, a, b, h) => (t > a && t < b ? h * Math.sin((Math.PI * (t - a)) / (b - a)) : 0);
const seatL = track([0, 838], [8.85, 838], [9.2, 902], [27.45, 918], [27.75, 866], [27.95, 866], [28.3, 838], [T, 838]);
const seatR = track([0, 818], [9.0, 818], [9.35, 914], [27.3, 906], [27.6, 850], [27.85, 850], [28.2, 818], [T, 818]);

function feetAt(t) {
  const w = walkerAt(t);
  let L;
  let R;
  if (w) ({ L, R } = w.feet(t));
  else if (t > B.walkOutEnd && t < B.walkBack) {
    // Waiting for the machine: weight settles, the near toe keeps time with the music.
    const tap = env(t, 16.5, 16.8, 18.5, 18.8);
    const beat = Math.max(0, Math.sin((t - 16.5) * TAU * 1.55));
    L = { x: STAND_BAR - 7 * ramp(t, 14.6, 14.9) * (1 - ramp(t, 22, 22.3)), lift: step(t, 14.6, 14.9, 4) + step(t, 22, 22.3, 7), pitch: 0 };
    R = { x: STAND_BAR + 5 * env(t, 14.85, 15.15, 22.2, 22.5), lift: step(t, 14.85, 15.15, 4) + step(t, 22.2, 22.5, 7), pitch: 13 * tap * beat };
  } else if (t > 10.3 && t < 12) {
    L = { x: mix(902, STAND_DESK, ramp(t, 10.6, 10.95)), lift: step(t, 10.6, 10.95, 7), pitch: 0 };
    R = { x: mix(914, STAND_DESK, ramp(t, 10.8, 11.1)), lift: step(t, 10.8, 11.1, 7), pitch: 0 };
  } else if (t >= B.walkBackEnd && t < 27.3) {
    L = { x: mix(STAND_DESK, 918, ramp(t, 25.85, 26.15)), lift: step(t, 25.85, 26.15, 5), pitch: 0 };
    R = { x: mix(STAND_DESK, 906, ramp(t, 26.1, 26.4)), lift: step(t, 26.1, 26.4, 4), pitch: 0 };
  } else {
    const push = env(t, 32.35, 32.65, 33.4, 34.2);
    const relax = env(t, 43.6, 44.3, 45.6, 46.3);
    L = {
      x: seatL(t) - 14 * relax,
      lift: step(t, 8.85, 9.2, 8) + step(t, 27.45, 27.75, 7) + step(t, 27.95, 28.3, 6),
      pitch: -16 * push - 22 * env(t, 1.4, 1.9, 3.1, 3.6) + 12 * relax,
    };
    R = {
      x: seatR(t) - 20 * relax,
      lift: step(t, 9.0, 9.35, 8) + step(t, 27.3, 27.6, 7) + step(t, 27.85, 28.2, 6),
      pitch: -24 * push - 30 * env(t, 8.2, 8.5, 8.8, 9) + 14 * relax,
    };
  }
  const place = (f, i) => {
    const angle = rad(footYaw[i](t));
    const side = i ? -1 : 1;
    const s = Math.sin(angle);
    return {
      ...f,
      dir: Math.abs(s) < 0.2 ? 0.2 * Math.sign(s || 1) : s,
      x: f.x + side * 10 * Math.cos(angle),
      floor: FLOOR - side * Math.sin(rad(yaw(t))) * 3,
    };
  };
  return { footL: place(L, 0), footR: place(R, 1) };
}

/* ---------- Face ---------- */
const BLINKS = [1.1, 3.35, 3.6, 5.2, 8.35, 10.62, 12.6, 14.9, 17.1, 18.2, 22.1, 24.1, 26.4, 28.4, 30.4, 34.42, 38.3, 40.4, 42.2, 45.6, 46.5];
function faceAt(t, sway) {
  const f = { ...NEUTRAL };
  for (const b of BLINKS) {
    const u = (t - b) / 0.085;
    f.blink = Math.max(f.blink, clamp((u < 0 ? 1 + u : 1 - u / 1.5) * 1.25));
  }
  // The slow, resigned blink at the viewer takes longer than the others.
  f.blink = Math.max(f.blink, env(t, 35.28, 35.42, 35.5, 35.68));
  const k = (...a) => env(t, ...a);
  const typing = k(-1, 0, 4.4, 4.6) + k(29.6, 29.9, 31.4, 31.55) + k(42, 42.1, 43.2, 43.4);
  const puzzled = k(4.6, 5.0, 8.6, 9.2);
  const bliss = k(20.55, 20.85, 21.55, 21.75);
  const aha = k(31.5, 31.65, 32.45, 32.5);
  const shock = k(32.5, 32.6, 34.0, 34.4);
  const deadpan = k(34.5, 34.9, 36.1, 36.3);
  const shake = k(36.15, 36.3, 37.05, 37.25);
  const sulk = k(37.2, 37.5, 41.3, 41.9);
  const win = k(43.5, 43.8, 46.3, 46.9);
  f.blink = Math.max(f.blink, bliss, shake, k(44.2, 44.4, 44.75, 44.95));
  f.squint = 0.22 * typing + 0.35 * puzzled + 0.95 * deadpan + 0.5 * sulk + 0.3 * win + 0.35 * k(16.4, 16.8, 18.7, 19);
  f.wide = aha * 0.5 + shock;
  f.brow = 0.5 * puzzled + 0.9 * aha + 1.25 * shock - 0.35 * typing - 0.15 * deadpan + 0.5 * win + 0.6 * bliss;
  f.worry = 0.35 * puzzled + 0.8 * shock + 0.4 * shake + 0.55 * sulk - 0.35 * typing + 0.45 * win + 0.4 * bliss + 0.3 * deadpan;
  f.cock = deadpan;
  f.smile = 0.12 - 0.5 * puzzled + 0.95 * bliss + 0.75 * aha - 0.9 * shock - 0.75 * deadpan - 0.85 * shake - 0.55 * sulk + 0.95 * win + 0.5 * k(19.2, 19.6, 25.5, 26.5);
  f.open = 0.35 * aha + 0.75 * k(32.55, 32.65, 33.0, 33.5) + 0.3 * k(8.2, 8.35, 8.6, 8.85);
  f.puff = k(8.2, 8.35, 8.6, 8.85);
  f.blush = 0.45 + 0.45 * bliss + 0.3 * win;
  f.lookX = -0.15 * puzzled + 0.5 * k(6.6, 6.8, 7.8, 8) + 0.45 * shock * ramp(t, 33.6, 33.85);
  f.lookY =
    0.15 + 0.25 * Math.sin(t * 2.1) * typing + 0.7 * k(6.6, 6.85, 8.8, 9.1) + 0.6 * k(14.6, 14.9, 20.1, 20.4) +
    0.35 * k(22.8, 23.2, 25, 25.4) + 0.7 * k(28.3, 28.6, 29.3, 29.5) + 0.75 * k(33.45, 33.75, 34.3, 34.45) + 0.6 * sulk - 0.1 * deadpan;
  f.sway = sway;
  return f;
}

const LYING = [767, 613];
/** The mug from the moment it is hit until it stands again. It owes nothing to the hand. */
function restingMug(t) {
  const u = t - B.hit;
  const k = ramp(t, B.rightMug, B.rightMugEnd);
  // Shoved, tips past its balance point, accelerates, lands, rocks on the handle.
  let tilt = -90 * Math.pow(clamp(u / 0.36), 2.1);
  if (u > 0.36) tilt = -90 + 13 * Math.exp(-(u - 0.36) * 7) * Math.abs(Math.sin((u - 0.36) * 14));
  const x = mix(DESK_MUG[0], LYING[0], smooth(u / 0.5)) + 1.6 * Math.exp(-u * 3) * Math.sin(u * 16);
  return { at: [mix(x, DESK_MUG[0], k), 613 - 4 * Math.sin(Math.PI * k)], tilt: tilt * (1 - k) };
}

/* ---------- Hands ---------- */
/** Hands foreshorten with the body, so nothing flips as he turns past the viewer. */
const handDir = (F) => F;
const tapping = (t, side, amount) =>
  [0, 1, 2, 3].map((i) => {
    const s = Math.sin(t * TAU * 1.9 + i * 2.35 + side * 2) * Math.sin(t * TAU * 0.83 + i * 1.3 + side * 4);
    return Math.max(0, s) ** 1.4 * amount * 1.5;
  });
const gripAt = (p, dir, angle = 14) => ({ wrist: wristFor(p, dir, angle), angle, curl: 0.94, spread: 0.05, thumb: 0 });
const mugGrip = (m, hd) => [m[0] + hd * 18, m[1] - 15];

/** Anchors return a target for the wrist; a hand eases from one anchor into the next. */
const A = {
  keys: (side, level = 1) => (t, b) => {
    const drift = Math.sin(t * 2.7 + side) * 2.2 * level + Math.sin(t * 1.1 + side * 2) * 2;
    const bounce = Math.max(0, Math.sin(t * TAU * 1.9 + side * 2)) * 1.3 * level;
    const target = side > 0 ? [811 + drift, 585 - bounce] : [797 + drift * 0.8, 579 - bounce];
    return { wrist: wristFor(target, handDir(b.F), 16), angle: 16, curl: 0.3, spread: 0.35, tap: tapping(t, side, level) };
  },
  hang: (side) => (t, b) => {
    const w = walkerAt(t);
    // The arm trails the hips slightly, the forearm trails the upper arm.
    const s = w ? w.stride(t - 0.05) * side : 0;
    const s2 = w ? w.stride(t - 0.12) * side : 0;
    const a = 2 + 23 * s;
    const f = 14 + 13 * Math.max(0, s2 + 0.35);
    const sh = side > 0 ? b.shoulderL : b.shoulderR;
    const e = [sh[0] + b.F * Math.sin(rad(a)) * BONES.upper, sh[1] + Math.cos(rad(a)) * BONES.upper];
    const g = rad(a + f);
    return {
      wrist: [e[0] + b.F * Math.sin(g) * BONES.fore, e[1] + Math.cos(g) * BONES.fore],
      angle: 84 - (a + f) * 0.9 + 6 * (s2 - s), curl: 0.42, spread: 0.25, thumb: 6,
    };
  },
  carry: (dx = 46, dy = 62, angle = 4) => (t, b) => {
    const w = walkerAt(t);
    const calm = w ? w.bob(t) * 0.6 : 0;
    return gripAt([b.shoulderL[0] + b.F * dx, b.shoulderL[1] + dy + calm], handDir(b.F), angle);
  },
  mug: (m) => (t, b) => gripAt(mugGrip(m, -Math.sign(b.F)), handDir(b.F), 14),
  mouth: () => (t, b) => {
    const a = rad(b.headPitch);
    const x = MOUTH[0] * Math.cos(a) - MOUTH[1] * Math.sin(a);
    const y = MOUTH[0] * Math.sin(a) + MOUTH[1] * Math.cos(a);
    return gripAt([b.neck[0] + b.F * (x - 5), b.neck[1] + y + 15], handDir(b.F), -14);
  },
  /** Follows the handle while the mug is being stood up again. */
  handle: () => (t, b) => {
    const m = restingMug(Math.max(t, B.rightMug));
    const a = rad(m.tilt);
    const x = 30;
    const y = -15;
    const p = [m.at[0] - 12 + x * Math.cos(a) - y * Math.sin(a), m.at[1] + x * Math.sin(a) + y * Math.cos(a)];
    const angle = mix(14, 62, Math.abs(m.tilt) / 90);
    return gripAt(p, handDir(b.F), angle);
  },
  peer: () => (t, b) => gripAt([b.neck[0] + b.F * 34, b.neck[1] + 44], handDir(b.F), -4),
  chin: () => (t, b) => ({ wrist: [b.neck[0] + b.F * 38, b.neck[1] + 34], angle: -116, curl: 0.62, spread: 0.1, thumb: -10 }),
  at: (x, y, angle, curl, spread = 0.3, extra = {}) => (t, b) => ({ wrist: wristFor([x, y], handDir(b.F), angle), angle, curl, spread, ...extra }),
  lap: (side) => (t, b) => ({
    wrist: wristFor([b.x + b.F * 46 + side * 6, b.y - 20], handDir(b.F), 24), angle: 24, curl: 0.25, spread: 0.3,
  }),
  open: () => (t, b) => ({ wrist: [b.shoulderR[0] + b.F * 62, b.shoulderR[1] + 26], angle: -58, curl: 0.16, spread: 1.1, thumb: -24 }),
};

const wipeX = track([B.wipe, 746], [39.52, 724], [39.82, 742], [40.15, 707], [40.5, 732], [B.wipeEnd, 692]);
/** [start, arrive, anchor, arc height] */
const L_KEYS = [
  [-1, 0, A.keys(1)],
  [4.45, 5.0, A.keys(1, 0)],
  [6.55, B.grabMug, A.mug(DESK_MUG), 10],
  [7.45, 8.1, A.peer(), 4],
  [8.6, 9.3, A.carry(40, 56)],
  [10.4, 11.2, A.carry(46, 60)],
  [14.45, B.trayMug, A.mug(TRAY_MUG), 6],
  [15.25, 15.8, A.at(1404, 553, 16, 0.22, 0.4), 5],
  [19.0, B.liftMug - 0.1, A.mug(TRAY_MUG), 4],
  [B.liftMug, 20.6, A.mouth(), 4],
  [21.5, 22.0, A.carry(44, 52)],
  [26.0, 26.9, A.carry(50, 44, 2)],
  [28.25, B.setMug, A.mug(DESK_MUG), 5],
  [29.2, 29.6, A.keys(1), 9],
  [31.45, 31.85, A.at(822, 573, -6, 0.2, 0.7), 4],
  [B.lunge, 32.64, A.at(716, 585, 12, 0.34, 0.3), -3],
  [35.6, 36.3, A.keys(1, 0), 8],
  [36.65, B.rightMug, A.handle(), 8],
  [B.rightMugEnd + 0.12, B.cloth, A.at(CLOTH[0] - 2, CLOTH[1] - 5, 44, 0.45, 0.3), 12],
  [38.76, B.wipe, (t, b) => A.at(wipeX(t), 606, 22, 0.2, 0.45)(t, b), 14],
  [B.wipeEnd, B.cloth2, A.at(CLOTH[0] - 2, CLOTH[1] - 5, 44, 0.45, 0.3), 14],
  [41.65, 42.1, A.keys(1), 5],
  [43.45, 43.75, A.keys(1, 0)],
  [43.9, 44.5, A.lap(1), 6],
  [45.4, 46.1, A.keys(1, 0.6), 6],
  [46.4, T - 0.1, A.keys(1)],
];
const R_KEYS = [
  [-1, 0, A.keys(-1)],
  [4.5, 4.9, A.keys(-1, 0)],
  [5.0, 5.75, A.chin(), 4],
  [7.6, 8.3, A.keys(-1, 0), 4],
  [8.4, 8.75, A.at(838, 579, 22, 0.2), 4],
  [9.95, 10.75, A.hang(-1)],
  [15.1, B.press, A.at(1437, 486, -12, 0.55, 0.1, { thumb: -14 }), 8],
  [15.95, 16.7, A.hang(-1)],
  [25.9, 26.5, A.at(870, 576, 34, 0.2), 4],
  [28.0, 28.5, A.keys(-1, 0), 6],
  [29.5, 29.7, A.keys(-1)],
  [31.45, 31.8, A.keys(-1, 0)],
  [32.5, 32.85, A.open(), 4],
  [34.4, 35.1, A.at(738, 580, 8, 0.25), 2],
  [36.0, 36.5, A.keys(-1, 0), 4],
  [36.7, 37.3, A.at(752, 580, 8, 0.25), 3],
  [38.05, 38.6, A.keys(-1, 0), 4],
  [38.8, 39.35, A.at(738, 579, 8, 0.25), 3],
  [41.1, 41.6, A.keys(-1, 0), 4],
  [41.8, 42.0, A.keys(-1)],
  [43.45, 43.7, A.keys(-1, 0)],
  [43.95, 44.6, A.lap(-1), 6],
  [45.5, 46.2, A.keys(-1, 0.6), 6],
  [46.4, T - 0.1, A.keys(-1)],
];

function handAt(keys, t, b) {
  let i = 0;
  while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const [a0, a1, anchor, arc = 0] = keys[i];
  const to = anchor(t, b);
  if (!i || t >= a1) return to;
  const from = keys[i - 1][2](t, b);
  const k = smooth((t - a0) / (a1 - a0));
  const lift = arc * Math.sin(Math.PI * k);
  const n = (key) => mix(from[key] || 0, to[key] || 0, k);
  return {
    wrist: [mix(from.wrist[0], to.wrist[0], k), mix(from.wrist[1], to.wrist[1], k) - lift],
    angle: n("angle") + lift * 0.6,
    curl: n("curl"),
    spread: n("spread"),
    thumb: n("thumb"),
    tap: [0, 1, 2, 3].map((j) => mix(from.tap?.[j] || 0, to.tap?.[j] || 0, k)),
  };
}

/* ---------- Mug: one object with one state for the whole loop ---------- */
function mugAt(t, b, L) {
  const held = (tilt = 0) => {
    const d = handDir(b.F);
    const a = rad(L.angle);
    return { grip: [L.wrist[0] + d * Math.cos(a) * 17, L.wrist[1] + Math.sin(a) * 17], hd: -b.F, tilt };
  };
  const full = t >= B.pour && t < B.hit ? ramp(t, B.pour, B.pourEnd) : 0;
  const hot = env(t, B.pour + 0.5, B.pour + 1.6, B.hit - 0.05, B.hit + 0.5);
  if (t < B.grabMug) return { at: DESK_MUG, hd: 1, tilt: 0, full: 0, hot: 0 };
  if (t < B.trayMug) return { ...held(38 * env(t, 7.7, 8.15, 8.6, 9.0)), full: 0, hot: 0 };
  if (t < B.liftMug) return { at: TRAY_MUG, hd: -1, tilt: 0, full, hot };
  if (t < B.setMug) return { ...held(24 * env(t, 20.5, 20.8, 21.25, 21.5)), full: full - 0.12 * ramp(t, 20.8, 21.2), hot };
  if (t < B.hit) return { at: DESK_MUG, hd: 1, tilt: 0, full: 0.88, hot };
  if (t < B.rightMugEnd) {
    const u = t - B.hit;
    return { ...restingMug(t), hd: 1, pivot: true, full: 0.88 * (1 - ramp(u, 0.12, 0.8)), hot, fallen: u };
  }
  return { at: DESK_MUG, hd: 1, tilt: 0, full: 0, hot: 0 };
}

/* ---------- Chair ---------- */
const chairOut = track([9.75, 946], [10.35, 991], [11, 984], [20, 984]);
const chairIn = track([20, 984], [26.5, 984], [26.85, 982]);
const recline = track([0, 1], [4.7, 1], [5.7, 8], [6.6, 8], [7.3, 2], [8.1, 5], [9.2, 1], [9.9, -2], [10.3, 3], [10.8, 0], [26.8, 0], [27.1, 6], [27.6, 2], [31.5, 1], [32.1, 4], [32.6, -1], [36.4, 4], [37, 1], [43.6, 1], [44.4, 10], [45.4, 9], [46.3, 1], [T, 1]);

/* ---------- Everything at time t ---------- */
export function sample(time) {
  const t = ((time % T) + T) % T;
  const walker = walkerAt(t);
  let x = bodyX2(t);
  if (t < B.walkOut - 0.12) x = bodyX(t);
  else if (t < B.walkOutEnd + 0.1) x = out.root(t);
  else if (t < B.walkBack - 0.12) x = STAND_BAR;
  else if (t < B.walkBackEnd + 0.1) x = back.root(t);
  const weight = env(t, 14.9, 15.5, 21.6, 22);
  x += weight * (3 * Math.sin((t - 15) * 1.1) + 2);
  const stride = walker ? walker.stride(t) : 0;
  const body = {
    x,
    yaw: yaw(t) + 4 * stride,
    lean: lean(t) + 1.4 * Math.sin(stride * 1.5) + 0.5 * wave(t, 12),
    slump: slump(t),
    shrug: shrug(t),
    breathe: 1.1 * wave(t, 13) + 0.9 * env(t, 44, 44.6, 45, 45.5),
    twist: -11 * (walker ? walker.stride(t - 0.04) : 0),
    hipTwist: 13 * stride,
    hipTilt: 1.5 * stride,
    headRoll: headRoll(t),
    headYaw: headYaw(t),
    reachL:
      9 * env(t, 32.3, 32.65, 35.8, 36.3) + 10 * env(t, 39, 39.4, 41.05, 41.5) + 8 * env(t, 14.5, 15, 15.3, 15.7) +
      8 * env(t, 19.1, 19.6, 19.8, 20.2) + 6 * env(t, 6.8, 7.2, 7.5, 7.9),
    reachR: 10 * env(t, 15.3, 15.7, 15.9, 16.3),
    crane: 5 * env(t, 1, 2, 3.8, 4.4) + 5 * env(t, 29.8, 30.3, 31.3, 31.5),
    ...feetAt(t),
  };
  // Music reaches the head through the torso, a little late.
  const groove = env(t, 16.3, 16.9, 18.5, 18.9) * 2.6 + 0.8 * env(t, 0, 0.4, 4, 4.4);
  body.headPitch = headPitch(t) + groove * Math.sin((t - 16.5) * TAU * 1.55) + 0.5 * wave(t, 17, 1);
  let h = height(t) + (walker ? walker.bob(t) : 0) - 2 * weight * Math.abs(Math.sin((t - 15) * 0.55));
  let b = pose({ ...body, y: FLOOR - h });
  // Never let a planted foot leave the floor: if a leg is too short, the hips come down.
  for (let i = 0; i < 80 && Math.max(b.legL.over, b.legR.over) > 0; i++) {
    h -= 0.4;
    b = pose({ ...body, y: FLOOR - h });
  }
  const drag =
    (headYaw(t + 0.03) - headYaw(t - 0.05)) * 0.0011 + (headPitch(t + 0.02) - headPitch(t - 0.06)) * 0.008 * Math.sign(b.F);
  b.face = faceAt(t, clamp(drag + 0.02 * wave(t, 9), -0.22, 0.22));
  const L = handAt(L_KEYS, t, b);
  const R = handAt(R_KEYS, t, b);

  const seated = t < 9.75 || t > 26.85;
  const chair = { x: seated ? b.x + 3 : t < 20 ? chairOut(t) : chairIn(t), recline: recline(t), press: 1 - ramp(t, 9.6, 10) + ramp(t, 26.8, 27) };
  const puddle = {
    grow: t > B.hit && t < B.wipeEnd ? ramp(t, B.hit + 0.12, B.hit + 1.75) ** 0.8 : 0,
    time: t - B.hit,
    /** Right edge of the coffee that is left; each stroke of the cloth pushes it further. */
    cut: t < B.wipe ? 800 : Math.min(mix(800, wipeX(t) - 8, ramp(t, B.wipe - 0.05, B.wipe + 0.1)), t > 39.52 ? 716 : 800, t > 40.15 ? 699 : 800),
    smear: 0.5 * env(t, B.wipe, 39.4, B.wipeEnd, 43),
  };
  return { t, b, L, R, mug: mugAt(t, b, L), chair, puddle, clothHeld: t >= B.cloth && t < B.cloth2 };
}

/* ---------- Camera: two slow dollies, no cuts ---------- */
const camZ = track([0, 0.93], [8.6, 0.93], [10.9, 0.765], [25.8, 0.765], [28.6, 0.93], [32.3, 0.93], [34.6, 0.99], [36.4, 0.99], [41.5, 0.93], [T, 0.93]);
const camX = track([0, 915], [8.8, 915], [13.6, 1010], [21.6, 1010], [28.6, 915], [T, 915]);
const phoneX = track([0, 790], [8.9, 792], [10.6, 890], [14.4, 1340], [15.5, 1395], [21.6, 1385], [23, 1280], [25.8, 900], [28, 792], [T, 790]);
const phoneZ = track([0, 1.04], [8.6, 1.04], [10.7, 0.85], [25.8, 0.85], [28.6, 1.04], [34.6, 1.1], [36.4, 1.1], [41.5, 1.04], [T, 1.04]);
export const cameraAt = (t, compact) => (compact ? { x: phoneX(t), z: phoneZ(t) } : { x: camX(t), z: camZ(t) });
