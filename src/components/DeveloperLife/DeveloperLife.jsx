import { useRef } from "react";
import lettering from "./lettering.svg";
import "./DeveloperLife.css";

// Each card has its own print proportions and tilt.
const prints = [
  ["daylight", 1.55, -4],
  ["cat", 0.94, -7],
  ["debug", 1.16, 3],
  ["sunset", 1, -3],
  ["bot", 0.94, 6],
  ["keyboard", 1.22, -5],
  ["courier", 1.08, -6],
  ["arcade", 0.86, 5],
  ["commute", 1, -4],
  ["forest", 0.94, 3],
  ["rooftop", 0.85, -6],
  ...Array.from({ length: 20 }, (_, index) => [
    `variety-${String(index + 1).padStart(2, "0")}`,
    [1, 0.914, 1, 0.75, 1.5, 0.75, 1, 1, 1, 0.667, 1, 1.5, 1.5, 0.75, 1, 0.914, 1, 0.75, 0.914, 0.75][index],
    [-4, 5, -7, 3, -3, 6][index % 6],
  ]).filter((_, index) => ![7, 8, 12].includes(index)),
  ...Array.from({ length: 10 }, (_, index) => [
    `extra-${String(index + 1).padStart(2, "0")}`,
    [0.914, 0.75, 1, 1, 1, 0.75, 1, 1, 0.75, 1.778][index],
    [-5, 4, -3, 6, -4, 3][index % 6],
  ]),
];

// Keep cool-toned cards separated by a different palette in the shuffled deck.
const bluePrints = new Set(["daylight", "rooftop", "variety-14", "variety-19"]);

export default function DeveloperLife() {
  const deck = useRef(null);
  const lastPoint = useRef(null);
  const sequence = useRef(0);
  const remaining = useRef([]);
  const previousIndex = useRef(null);

  function reveal(x, y) {
    const cards = deck.current.children;
    if (remaining.current.length === 0) {
      const indices = Array.from({ length: cards.length }, (_, index) => index);
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      remaining.current = indices;
    }
    const previousWasBlue = previousIndex.current !== null && bluePrints.has(prints[previousIndex.current][0]);
    let position = remaining.current.findLastIndex((index) =>
      index !== previousIndex.current && bluePrints.has(prints[index][0]) !== previousWasBlue
    );
    if (position === -1) position = remaining.current.findLastIndex((index) => index !== previousIndex.current);
    if (position === -1) position = remaining.current.length - 1;
    const [index] = remaining.current.splice(position, 1);
    previousIndex.current = index;
    sequence.current++;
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
