// node render.mjs wide|compact              encode the film and its poster into public/video
// node render.mjs wide|compact still 4.2 8  write single frames to ./stills
// node render.mjs wide|compact strip 9 12 .2 write a contact sheet of a time range to ./stills
import { createCanvas } from "@napi-rs/canvas";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { paintFrame } from "./scene.mjs";
import { T } from "./story.mjs";

const [kind = "wide", mode, ...rest] = process.argv.slice(2);
const compact = kind === "compact";
const [W, H] = compact ? [1080, 600] : [1920, 480];
const FPS = 30;
const { canvas, c } = (() => {
  const canvas = createCanvas(W, H);
  const c = canvas.getContext("2d");
  c.lineJoin = c.lineCap = "round";
  return { canvas, c };
})();
const here = (p) => new URL(p, import.meta.url);

if (mode === "still") {
  mkdirSync(here("stills/"), { recursive: true });
  for (const t of rest.map(Number)) {
    paintFrame(c, W, H, t, compact);
    writeFileSync(here(`stills/${kind}-${t}.png`), canvas.toBuffer("image/png"));
  }
} else if (mode === "strip") {
  // Optional crop: x y w h in frame pixels.
  const [a, b, d, cols = 6, x = 0, y = 0, w = W, h = H, out = "strip"] = rest.map((v) => (isNaN(v) ? v : Number(v)));
  mkdirSync(here("stills/"), { recursive: true });
  const n = Math.floor((b - a) / d + 1e-6) + 1;
  const k = 1920 / cols / w;
  const sheet = createCanvas(1920, Math.ceil(n / cols) * h * k);
  const s = sheet.getContext("2d");
  for (let i = 0; i < n; i++) {
    paintFrame(c, W, H, a + i * d, compact);
    const px = (i % cols) * w * k;
    const py = Math.floor(i / cols) * h * k;
    s.drawImage(canvas, x, y, w, h, px, py, w * k, h * k);
    s.fillStyle = "#fff";
    s.font = "14px Consolas";
    s.fillText((a + i * d).toFixed(2), px + 5, py + 15);
  }
  writeFileSync(here(`stills/${out}.png`), sheet.toBuffer("image/png"));
} else {
  const name = compact ? "after-hours-mobile" : "after-hours";
  const dir = here("../../public/video/");
  const { fileURLToPath } = await import("node:url");
  const out = fileURLToPath(new URL(name, dir));
  const ff = spawn("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "pipe:0",
    "-an", "-c:v", "libx264", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709",
    "-color_trc", "bt709", "-preset", "slow", "-tune", "animation", "-crf", compact ? "28" : "27", "-g", "120", "-movflags", "+faststart", out + ".mp4",
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const total = Math.round(T * FPS);
  for (let i = 0; i < total; i++) {
    paintFrame(c, W, H, i / FPS, compact);
    if (i === 0) writeFileSync(out + ".webp", canvas.toBuffer("image/webp", 84));
    if (!ff.stdin.write(Buffer.from(canvas.data()))) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % 150 === 0) console.log(`${Math.round((i / total) * 100)}%`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
}
