import { useEffect, useRef } from "react";
import "./BackdropFilm.css";

/*
 * Plays a fixed film behind everything inside it, seen through tinted glass.
 * backdrop.mp4 is hero-3.mp4 graded to the site's navy and violet with its highlights
 * held down, so text stays readable on every frame. Keep that in mind when replacing it.
 */
export default function BackdropFilm({ children }) {
  const area = useRef(null);
  const film = useRef(null);

  useEffect(() => {
    const video = film.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    const sync = () => {
      const still = reducedMotion.matches || navigator.connection?.saveData;
      if (visible && !still && !document.hidden) video.play().catch(() => {});
      else video.pause();
    };
    // Starts a little early, so the film is already moving when it scrolls into view.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !video.poster) video.poster = "/video/backdrop.webp";
      sync();
    }, { rootMargin: "300px 0px" });

    observer.observe(area.current);
    reducedMotion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, []);

  return (
    <div ref={area} className="backdrop-film">
      <video ref={film} className="backdrop-film__video" src="/video/backdrop.mp4" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      {children}
    </div>
  );
}
