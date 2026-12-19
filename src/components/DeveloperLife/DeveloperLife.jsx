import { useRef } from "react";
import lettering from "./lettering.svg";
import "./DeveloperLife.css";

// Each card has its own print proportions and tilt.
const prints = [
  ["daylight", 1.55, -4],
  ["midnight", 0.88, 5],
  ["cat", 0.94, -7],
  ["debug", 1.16, 3],
  ["sunset", 1, -3],
  ["bot", 0.94, 6],
  ["keyboard", 1.22, -5],
  ["orbit", 0.92, 4],
  ["courier", 1.08, -6],
  ["arcade", 0.86, 5],
  ["commute", 1, -4],
  ["forest", 0.94, 3],
  ["rooftop", 0.85, -6],
];

export default function DeveloperLife() {
  const deck = useRef(null);
  const lastPoint = useRef(null);
  const sequence = useRef(0);

  function reveal(x, y) {
    const cards = deck.current.children;
    const index = sequence.current++ % cards.length;
    const card = cards[index];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animations = reduced ? deck.current.getAnimations({ subtree: true }) : card.getAnimations();
    animations.forEach((animation) => animation.cancel());

    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    card.style.zIndex = sequence.current;
    card.animate(
      [
        { opacity: 0, scale: reduced ? 1 : 0.83 },
        { opacity: 1, scale: 1, offset: 0.07, easing: "ease-out" },
        { opacity: 1, scale: 1, offset: 0.6 },
        { opacity: 0, scale: reduced ? 1 : 0.95 },
      ],
      { duration: 3800 }
    );
  }

  function followPointer(event) {
    if (!event.isPrimary) return;
    const { offsetX: x, offsetY: y } = event.nativeEvent;
    const previous = lastPoint.current;
    if (!previous || event.type === "pointerdown") {
      reveal(x, y);
      lastPoint.current = { x, y };
      return;
    }

    // Sample distance instead of time so fast sweeps still leave a continuous trail.
    const spacing = Math.min(165, Math.max(68, event.currentTarget.clientWidth * 0.085));
    const dx = x - previous.x;
    const dy = y - previous.y;
    const distance = Math.hypot(dx, dy);
    for (let step = spacing; step <= distance; step += spacing) {
      const point = { x: previous.x + dx * step / distance, y: previous.y + dy * step / distance };
      reveal(point.x, point.y);
      lastPoint.current = point;
    }
  }

  function resetPointer() {
    lastPoint.current = null;
  }

  return (
    <section className="developer-life" id="developer-life" aria-labelledby="developer-life-title">
      <div className="developer-life__notes" aria-hidden="true">
        <span>React</span><span>Node.js</span><span>UI / UX</span><span>MongoDB</span>
        <span>TypeScript</span><span>Open source</span><span>Git push</span>
      </div>
      <h2 id="developer-life-title"><img src={lettering} alt="Developer Life" /></h2>
      <p className="developer-life__hint" aria-hidden="true">
        <span className="hint-mouse">Wiggle your cursor. Trust me.</span>
        <span className="hint-touch">Tap or swipe to reveal.</span>
        <span className="hint-keyboard">Press Enter to reveal.</span>
      </p>
      <div className="developer-life__deck" ref={deck} aria-hidden="true">
        {prints.map(([name, ratio, tilt]) => (
          <img
            key={name}
            src={`/images/developer-life/${name}.webp`}
            alt=""
            decoding="async"
            style={{ aspectRatio: ratio, rotate: `${tilt}deg` }}
          />
        ))}
      </div>
      <button
        className="developer-life__surface"
        type="button"
        aria-label="Reveal the next developer illustration"
        onPointerMove={followPointer}
        onPointerDown={followPointer}
        onPointerLeave={resetPointer}
        onPointerCancel={resetPointer}
        onClick={(event) => {
          if (event.detail === 0) {
            const { clientWidth, clientHeight } = event.currentTarget;
            reveal(clientWidth / 2, clientHeight / 2);
          }
        }}
      />
    </section>
  );
}
