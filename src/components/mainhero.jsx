import { memo, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import RevealPortrait from './RevealPortrait/RevealPortrait';
import motivationalQuotes from './Hero3D/quotes';
import './Hero3D/Hero3D.css';

gsap.registerPlugin(ScrollTrigger);

const HeroSection = ({ introRef }) => {
  const section = useRef(null);
  const traveller = useRef(null);
  const dialog = useRef(null);
  const [currentQuote, setCurrentQuote] = useState(motivationalQuotes[0]);

  useEffect(() => {
    const media = gsap.matchMedia();

    media.add('(min-width: 1200px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)', () => {
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          endTrigger: introRef.current,
          end: 'bottom bottom',
          pin: traveller.current,
          pinSpacing: false,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      timeline.to('.hero3d-copy--left', { x: -16, y: -20, duration: 1 }, 0);
      timeline.to('.hero3d-copy--right', { x: 12, y: 16, duration: 1 }, 0);
      timeline.to('.hero3d-progress span', { scaleX: 1, duration: 1 }, 0);
      timeline.fromTo('.hero3d-visual', { xPercent: 0, scale: 0.93 }, { xPercent: 0, scale: 1, duration: 0.9 }, 0);
    }, section);

    media.add('(max-width: 1199px) and (prefers-reduced-motion: no-preference), (max-height: 599px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.hero3d-visual', { scale: 0.94 }, {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: () => '+=' + Math.max(140, traveller.current.offsetHeight * 0.42),
          scrub: 0.65,
          invalidateOnRefresh: true,
        },
      });
    }, section);

    let mounted = true;
    document.fonts?.ready.then(() => { if (mounted) ScrollTrigger.refresh(); });
    return () => {
      mounted = false;
      media.revert();
    };
  }, [introRef]);

  const nextQuote = () => {
    setCurrentQuote(previous => {
      const options = motivationalQuotes.filter(quote => quote !== previous);
      return options[Math.floor(Math.random() * options.length)] ?? previous;
    });
  };

  const showQuote = () => {
    nextQuote();
    dialog.current?.showModal();
  };

  return (
    <section ref={section} className="cinematic-hero" aria-label="Creative pulse — Jay Gupta">
      <div className="hero3d-stage">
        <div className="hero3d-copy hero3d-copy--left">
          <p className="eyebrow">Creative pulse</p>
          <h1>Stories spark lasting momentum</h1>
          <p className="lead">I craft immersive digital narratives that help daring ideas take flight.</p>
        </div>

        <div className="hero3d-copy hero3d-copy--right">
          <p className="eyebrow">Vision in motion</p>
          <h2>Where curiosity fuels crafted experiences</h2>
          <p className="lead">Dive into interactive experiments that showcase the playful heart of my craft.</p>
          <div className="hero3d-cta mt-6 inline-flex justify-end w-full">
            <Link to="/creativity" className="btn btn--outline">
              Explore Creativity <span aria-hidden="true" className="text-lg leading-none">→</span>
            </Link>
          </div>
        </div>

        <button type="button" onClick={showQuote} className="hero3d-quote-trigger" aria-label="Show motivational quote">
          Code spark of the day
        </button>

        <div className="hero3d-scroll-cue">
          <svg width="12" height="20" viewBox="0 0 12 20" fill="none" aria-hidden="true"><path d="M6 1v16m-4-4 4 4 4-4" stroke="currentColor" /></svg>
          <span>Scroll to explore</span>
          <div className="hero3d-progress" aria-hidden="true"><span /></div>
        </div>
      </div>

      <div ref={traveller} className="hero3d-traveller">
        <div className="hero3d-visual">
          <RevealPortrait
            mask="/images/reveal/look-3-mask"
            face="/images/reveal/look-3-face"
            alt="Illustration of Jay Gupta in a black hood, cap and glowing purple visor, sitting on a cube. A black mask covers the face until it is revealed."
            radius={0.18}
            linger={1.5}
            faceOffset={{ x: 0, y: 0, scale: 1 }}
            sizes="(max-width: 1199px) min(400px, 92vw, 44vh), 56vh"
            priority
          />
        </div>
      </div>

      <dialog ref={dialog} className="hero3d-dialog" aria-labelledby="hero-quote-title" data-lenis-prevent onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}>
        <p id="hero-quote-title" className="eyebrow">Stay curious</p>
        <p className="mt-6 text-2xl leading-[1.35]" aria-live="polite">{currentQuote}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <button type="button" autoFocus onClick={nextQuote} className="btn">Another spark</button>
          <button type="button" onClick={() => dialog.current.close()} className="btn btn--outline">Close</button>
        </div>
      </dialog>
    </section>
  );
};

export default memo(HeroSection);
