// Continuity test: walks the whole loop at 30 fps and reports anything the eye would read as a glitch.
import { BEAT, T, sample } from "./story.mjs";
import { BONES, ankleOf } from "./rig.mjs";
import { solve } from "./draw.mjs";

const FPS = 30;
const n = T * FPS;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const handOf = (s, id) => solve(s.b["shoulder" + id], s[id].wrist, BONES.upper, BONES.fore, s.b.F);
const problems = [];
const peak = { slide: 0, foot: 0, hip: 0, head: 0, hand: 0, reach: 0, mug: 0, accel: 0 };
const note = (key, value, limit, t, what) => {
  if (value > peak[key]) peak[key] = value;
  if (value > limit) problems.push(`${t.toFixed(2)}s ${what}: ${value.toFixed(1)}`);
};
const mugCentre = (m) => {
  const a = (m.tilt * Math.PI) / 180;
  if (!m.at) return [m.grip[0] - m.hd * 18, m.grip[1]];
  if (!m.pivot) return [m.at[0], m.at[1] - 15];
  return [m.at[0] - 12 + 12 * Math.cos(a) + 15 * Math.sin(a), m.at[1] + 12 * Math.sin(a) - 15 * Math.cos(a)];
};
let prev = sample(-1 / FPS);
const last = {};
/** Speed alone is fine (limbs swing); a sudden change of speed is what reads as a pop. */
const pop = (key, p, limit, t) => {
  const l = last[key] || (last[key] = {});
  if (l.p) {
    const v = [p[0] - l.p[0], p[1] - l.p[1]];
    if (l.v) note("accel", dist(v, l.v), limit, t, `${key} pops`);
    l.v = v;
  }
  l.p = p;
};
for (let i = 0; i <= n; i++) {
  const t = i / FPS;
  const s = sample(t);
  for (const id of ["L", "R"]) {
    const f = s.b["foot" + id];
    const g = prev.b["foot" + id];
    const planted = !(f.lift > 0.3) && !(g.lift > 0.3);
    const chairScoot = t < 11 || t > 25.8;
    if (planted && !chairScoot) note("slide", Math.abs(f.x - g.x), 0.6, t, `${id} foot slides`);
    note("foot", dist(ankleOf(f), ankleOf(g)), 20, t, `${id} foot jumps`);
    pop(`${id} foot`, ankleOf(f), 7, t);
    note("reach", Math.max(0, s.b["leg" + id].over), 1.5, t, `${id} leg detaches from foot`);
    const h = handOf(s, id);
    const hp = handOf(prev, id);
    note("reach", Math.max(0, h.over), 3, t, `${id} arm cannot reach target`);
    const quick = t > BEAT.lunge && t < BEAT.lunge + 0.6;
    note("hand", dist(h.end, hp.end), 20, t, `${id} hand jumps`);
    pop(`${id} hand`, h.end, quick ? 8 : 4.5, t);
  }
  const hip = [s.b.hip[0] - prev.b.hip[0], s.b.hip[1] - prev.b.hip[1]];
  note("hip", Math.hypot(...hip), 8.5, t, "hips jump");
  pop("hips", s.b.hip, 2.4, t);
  pop("head", s.b.neck, 4, t);
  note("head", dist(s.b.neck, prev.b.neck), 11, t, "head jumps");
  note("mug", dist(mugCentre(s.mug), mugCentre(prev.mug)), 18, t, "mug jumps");
  pop("mug", mugCentre(s.mug), t > BEAT.hit && t < BEAT.hit + 0.6 ? 9 : 4.5, t);
  prev = s;
}
console.log("peaks (room units per frame):", Object.fromEntries(Object.entries(peak).map(([k, v]) => [k, +v.toFixed(2)])));
console.log(problems.length ? problems.join("\n") : "no discontinuities");
process.exitCode = problems.length ? 1 : 0;
