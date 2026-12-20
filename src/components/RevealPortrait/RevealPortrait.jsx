/*
 * RevealPortrait: a masked portrait whose face shows through a soft, liquid spotlight.
 *
 *   <RevealPortrait mask="/images/reveal/look-3-mask" face="/images/reveal/look-3-face" alt="..." />
 *
 * Swap the images
 *   Each image is a path WITHOUT size or extension; two files must exist for it:
 *   <path>-1280.webp and <path>-2560.webp (2:3 portrait). To make them from a 4K PNG:
 *     ffmpeg -i in.png -vf scale=1280:-1 -quality 84 public/images/reveal/NAME-1280.webp
 *     ffmpeg -i in.png -quality 82 public/images/reveal/NAME-2560.webp
 *   A transparent PNG stays transparent, which looks best above the hero's moving background.
 *
 * Tune it
 *   radius      size of the spotlight as a share of the image width (0.18 = 18%)
 *   linger      seconds the trail takes to turn back into the mask (0 = no trail)
 *   faceOffset  { x, y, scale }: x and y move the face in % of the image, scale resizes it
 *   priority    set it only when the portrait is visible on first load (no lazy-loading)
 *   sizes       the usual <img sizes> value, if the portrait is not about 54vh wide
 *
 * Line up the face
 *   In `npm run dev`, press "D": the face is drawn at 50% over the mask. Edit faceOffset
 *   until both match, then press "D" again. The key does nothing in a production build.
 */
import { useEffect, useRef, useState } from "react";
import { createRevealRenderer, MAX_POINTS } from "./revealRenderer";
import "./RevealPortrait.css";

const ASPECT = 1.5; // height / width
const FOLLOW = 0.15; // share of the remaining distance covered per 60 fps frame
const GROW_SECONDS = 0.5;
const SHRINK_SECONDS = 0.4;
const HOLD_MS = 140; // a finger resting this long starts a reveal instead of a scroll
const ALIGNED = { x: 0, y: 0, scale: 1 };

const srcSet = (path) => `${path}-1280.webp 1280w, ${path}-2560.webp 2560w`;
const ease = (t) => t * t * (3 - 2 * t);

export default function RevealPortrait({
  mask,
  face,
  alt,
  radius = 0.18,
  linger = 1.5,
  faceOffset = ALIGNED,
  priority = false,
  sizes = "(max-width: 680px) 92vw, 54vh",
  className = "",
}) {
  const frameRef = useRef(null);
  const faceRef = useRef(null);
  const canvasRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [touched, setTouched] = useState(false);
  const [spotlight, setSpotlight] = useState(false);
  const [debug, setDebug] = useState(false);

  const { x = 0, y = 0, scale = 1 } = faceOffset;
  // The running loop reads the latest values from here, so tuning a prop does not restart it.
  const options = useRef({});
  useEffect(() => {
    options.current = { radius, linger, x, y, scale };
  }, [radius, linger, x, y, scale]);

  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    const onKey = (event) => {
      if (event.key.toLowerCase() !== "d" || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
      setDebug((on) => !on);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    const image = faceRef.current;
    const canvas = canvasRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let renderer = null;
    let ready = false; // the face is on the GPU at the current size
    let disposed = false;
    let raf = 0;
    let last = 0;
    let leaveTimer = 0;
    let resizeTimer = 0;

    const target = { x: 0.5, y: 0.75 };
    const head = { x: 0.5, y: 0.75 };
    let inside = false;
    let grown = 0; // 0 = closed, 1 = full radius
    let trail = []; // newest first: { x, y, size, at }

    const locate = (point) => {
      const box = frame.getBoundingClientRect();
      target.x = (point.clientX - box.left) / box.width;
      target.y = ((point.clientY - box.top) / box.height) * ASPECT;
    };

    const tick = (now) => {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const { radius: size, linger: fade, ...offset } = options.current;

      const follow = 1 - Math.pow(1 - FOLLOW, dt * 60);
      head.x += (target.x - head.x) * follow;
      head.y += (target.y - head.y) * follow;
      grown = inside
        ? Math.min(1, grown + dt / GROW_SECONDS)
        : Math.max(0, grown - dt / SHRINK_SECONDS);

      // Drop a crumb whenever the head has moved, spaced so the buffer outlasts the fade.
      trail = fade > 0 ? trail.filter((crumb) => now - crumb.at < fade * 1000) : [];
      const newest = trail[0];
      const moved = newest ? Math.hypot(head.x - newest.x, head.y - newest.y) : Infinity;
      if (fade > 0 && inside && moved > size * 0.06 && (!newest || now - newest.at > (fade * 1000) / (MAX_POINTS - 3))) {
        trail = [{ x: head.x, y: head.y, size: ease(grown), at: now }, ...trail].slice(0, MAX_POINTS - 1);
      }

      // A crumb keeps its size at first and then drains away. Below zero it is invisible.
      const feather = size * 0.42;
      const reach = (amount) => amount * (size + feather) - feather;
      const points = [];
      if (grown > 0) points.push([head.x, head.y, reach(ease(grown))]);
      for (const crumb of trail) {
        const age = (now - crumb.at) / (fade * 1000);
        points.push([crumb.x, crumb.y, reach(crumb.size * (1 - ease(age)))]);
      }

      const active = ready && points.length > 0;
      renderer.draw(active ? points : [], { time: now / 1000, size, feather, offset });
      if (inside || points.length > 0) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (raf || !renderer || disposed) return;
      last = performance.now() - 16;
      raf = requestAnimationFrame(tick);
    };

    const enter = (point) => {
      window.clearTimeout(leaveTimer);
      locate(point);
      if (grown === 0) {
        head.x = target.x;
        head.y = target.y;
      }
      inside = true;
      setRevealed(true);
      wake();
    };
    const leave = () => {
      inside = false;
    };

    // Mouse and pen.
    const onPointerEnter = (event) => event.pointerType !== "touch" && enter(event);
    const onPointerMove = (event) => {
      if (event.pointerType === "touch") return;
      if (inside) locate(event);
      else enter(event);
    };
    const onPointerLeave = (event) => event.pointerType !== "touch" && leave();

    // Touch: a tap, a hold or a sideways drag reveals; a vertical flick still scrolls the page.
    let touch = null;
    const onTouchStart = (event) => {
      if (event.touches.length > 1) return;
      const point = event.touches[0];
      touch = { x: point.clientX, y: point.clientY, at: event.timeStamp, mode: "undecided" };
      setTouched(true);
      enter(point);
    };
    const onTouchMove = (event) => {
      if (!touch || touch.mode === "scroll") return;
      const point = event.touches[0];
      if (touch.mode === "undecided") {
        const dx = Math.abs(point.clientX - touch.x);
        const dy = Math.abs(point.clientY - touch.y);
        touch.mode = event.timeStamp - touch.at > HOLD_MS || dx > dy ? "reveal" : "scroll";
        if (touch.mode === "scroll") {
          setTouched(false);
          leave();
          return;
        }
      }
      if (event.cancelable) event.preventDefault();
      locate(point);
    };
    const onTouchEnd = (event) => {
      if (!touch || event.touches.length) return;
      // Let a quick tap open fully before it closes.
      const open = touch.mode === "scroll" ? 0 : GROW_SECONDS * 1000 + 250 - (event.timeStamp - touch.at);
      touch = null;
      leaveTimer = window.setTimeout(() => {
        setTouched(false);
        leave();
      }, Math.max(0, open));
    };
    const onContextMenu = (event) => touch && event.preventDefault();

    const listeners = [
      ["pointerenter", onPointerEnter],
      ["pointermove", onPointerMove],
      ["pointerleave", onPointerLeave],
      ["touchstart", onTouchStart, { passive: true }],
      ["touchmove", onTouchMove, { passive: false }],
      ["touchend", onTouchEnd],
      ["touchcancel", onTouchEnd],
      ["contextmenu", onContextMenu],
    ];
    for (const [type, handler, config] of listeners) frame.addEventListener(type, handler, config);

    const upload = async () => {
      if (!renderer || !image.currentSrc) return;
      await image.decode().catch(() => {});
      if (disposed || !renderer || !image.naturalWidth) return;
      ready = renderer.setImage(image, frame.clientWidth, frame.clientHeight);
      setSpotlight(ready);
      wake();
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      renderer?.dispose();
      renderer = null;
      ready = false;
      trail = [];
      grown = 0;
      setSpotlight(false);
    };
    const start = () => {
      stop();
      // Without motion (or WebGL) the stylesheet fades the whole face in instead.
      if (reducedMotion.matches) return;
      renderer = createRevealRenderer(canvas);
      if (image.complete) upload();
    };

    image.addEventListener("load", upload);
    reducedMotion.addEventListener("change", start);
    const onLost = (event) => {
      event.preventDefault(); // asks the browser to restore the context later
      stop();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", start);
    const resize = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(upload, 120);
    });
    resize.observe(frame);
    start();

    return () => {
      disposed = true;
      for (const [type, handler, config] of listeners) frame.removeEventListener(type, handler, config);
      image.removeEventListener("load", upload);
      reducedMotion.removeEventListener("change", start);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", start);
      resize.disconnect();
      window.clearTimeout(leaveTimer);
      window.clearTimeout(resizeTimer);
      cancelAnimationFrame(raf);
      renderer?.dispose();
    };
  }, [face]);

  const state = [
    "reveal-portrait",
    spotlight && "has-spotlight",
    touched && "is-touched",
    revealed && "is-revealed",
    debug && "is-debug",
    className,
  ].filter(Boolean).join(" ");
  const image = { sizes, width: 1280, height: 1920, alt: "", draggable: false, decoding: "async" };

  return (
    <div className={state}>
      <div ref={frameRef} className="reveal-portrait__frame" role="img" aria-label={alt} tabIndex={0} onFocus={(event) => event.target.matches(":focus-visible") && setRevealed(true)}>
        <img {...image} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} srcSet={srcSet(mask)} src={`${mask}-1280.webp`} />
        <img {...image} ref={faceRef} loading="lazy" className="reveal-portrait__face" style={{ transform: `translate(${x}%, ${y}%) scale(${scale})` }} srcSet={srcSet(face)} src={`${face}-1280.webp`} />
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
      <p className="reveal-portrait__hint" aria-hidden="true">
        <span className="reveal-portrait__hint-hover">Hover to reveal</span>
        <span className="reveal-portrait__hint-tap">Tap to reveal</span>
      </p>
    </div>
  );
}
