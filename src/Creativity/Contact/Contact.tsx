// local card hover handler to avoid missing module error
function CardHoverEffect() {
    return (e: any) => {
        const el = e.currentTarget as HTMLElement;
        if (!el || !e.clientX || !e.clientY) return;
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        // store coordinates in CSS variables for any hover effects in CSS
        el.style.setProperty('--mouse-x', `${x}px`);
        el.style.setProperty('--mouse-y', `${y}px`);
    };
}

import { useNavigate } from "react-router-dom";
import charactervi from "../../assets/suffle_logo/charactervi.webp";

const Contact = () => {
  const navigate = useNavigate();
    const handleMouseMove = CardHoverEffect();

  return (
    <section
      id="contact"
      className="portfolio-section !pt-0"
    >
      <div
        className="relative mx-auto w-full max-w-8xl"
        onMouseMove={handleMouseMove}
      >
        <div className="panel relative overflow-hidden px-4 py-16 sm:py-32 text-center">
          <p className="eyebrow">Join JX Gaming</p>
          <h2 className="display-title relative z-10 mt-6">
            <strong>Let&apos;s build the
            <br /> new era of gaming
            <br /> together.</strong>
          </h2>
          <button
            type="button"
            onClick={() => navigate("/games")}
            className="btn relative z-10 mt-8"
          >
            Play Now
          </button>

          <div className="absolute left-6 top-12 hidden rotate-[-10deg] pointer-events-none lg:block">
            <img
              src="img/contact-1.webp"
              alt="forge artwork"
              className="h-40 w-40 rounded-2xl object-cover"
              style={{ clipPath: 'polygon(10% 8%, 100% 0, 89% 90%, 29% 88%)' }}
              loading="lazy"
            />
          </div>

          <div className="absolute right-6 top-6 hidden rotate-[12deg] pointer-events-none lg:block">
            <img
              src="img/swordman.webp"
              alt="strategist artwork"
              className="h-36 w-36 rounded-2xl object-cover"
              style={{ clipPath: 'polygon(10% 9%, 100% 0, 88% 86%, 14% 100%)' }}
              loading="lazy"
            />
          </div>

          <div className="absolute bottom-4 left-[80%] hidden -translate-x-1/2 rotate-[-18deg] pointer-events-none lg:block">
            <img
              src="img/contact-2.webp"
              alt="elixir artwork"
              className="h-44 w-44 rounded-2xl object-cover"
              style={{ clipPath: 'polygon(20% 0, 83% 15%, 79% 89%, 0 100%)' }}
              loading="lazy"
            />
          </div>

          <div className="absolute bottom-6 left-6 hidden rotate-[15deg] pointer-events-none lg:block">
            <img
              src={charactervi}
              alt="warrior artwork"
              className="h-40 w-40 rounded-2xl object-cover"
              style={{ clipPath: 'polygon(0 15%, 85% 0, 100% 92%, 12% 100%)' }}
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
