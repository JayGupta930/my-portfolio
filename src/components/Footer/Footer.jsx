import { useState, useEffect, useRef, useCallback, memo } from "react";
import { Link } from "react-router-dom";
import { FaLinkedin, FaGithub, FaTwitter } from "react-icons/fa";
import { createNeedleField } from "./needleField";
import "./Footer.css";

const NAME = "JAY GUPTA";
const clockText = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

const WallClock = ({ onTick }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
      onTick();
    }, 1000);
    return () => clearInterval(timer);
  }, [onTick]);

  const hours = time.getHours() % 12;
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();

  const hourDeg = (hours * 30) + (minutes * 0.5);
  const minuteDeg = (minutes * 6) + (seconds * 0.1);
  const secondDeg = seconds * 6;

  return (
    <div className="relative w-24 h-24 rounded-full border border-white/20 bg-[var(--raised)] flex items-center justify-center flex-shrink-0">
      {/* Clock face markers */}
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute w-0.5 h-2 bg-gray-500"
          style={{
            transform: `rotate(${i * 30}deg) translateY(-40px)`,
          }}
        />
      ))}
      {/* Hour hand */}
      <div
        className="absolute w-1 h-6 bg-white rounded-full origin-bottom"
        style={{
          transform: `rotate(${hourDeg}deg)`,
          bottom: '50%',
        }}
      />
      {/* Minute hand */}
      <div
        className="absolute w-0.5 h-8 bg-gray-300 rounded-full origin-bottom"
        style={{
          transform: `rotate(${minuteDeg}deg)`,
          bottom: '50%',
        }}
      />
      {/* Second hand */}
      <div
        className="absolute w-[1px] h-9 bg-[var(--accent)] rounded-full origin-bottom"
        style={{
          transform: `rotate(${secondDeg}deg)`,
          bottom: '50%',
        }}
      />
      {/* Center dot */}
      <div className="absolute w-2 h-2 bg-[var(--accent)] rounded-full" />
    </div>
  );
};

const Footer = () => {
  const footerRef = useRef(null);
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const clockRef = useRef(null);
  const fieldRef = useRef(null);
  const backToName = useRef(0);
  const tick = useCallback(() => fieldRef.current?.tick(), []);

  useEffect(() => {
    const field = createNeedleField({
      canvas: canvasRef.current,
      host: footerRef.current,
      stage: stageRef.current,
      origin: clockRef.current,
      word: NAME,
    });
    fieldRef.current = field;
    return () => {
      clearTimeout(backToName.current);
      field?.dispose();
      fieldRef.current = null;
    };
  }, []);

  function showTime() {
    clearTimeout(backToName.current);
    fieldRef.current?.show(clockText());
  }

  function showName(delay = 0) {
    clearTimeout(backToName.current);
    backToName.current = setTimeout(() => fieldRef.current?.show(NAME), delay);
  }

  const quickLinks = [
    { name: "About", path: "/about" },
    { name: "Skills", path: "/skills" },
    { name: "Projects", path: "/projects" },
    { name: "E-commerce", path: "/ecommerce" },
    { name: "Education", path: "/education" },
    { name: "Experience", path: "/experience" },
    { name: "Contact", path: "/contact" },
  ];

  const socialLinks = [
    { icon: <FaLinkedin size={18} />, link: "https://www.linkedin.com/in/jaygupta930", label: "LinkedIn" },
    { icon: <FaGithub size={18} />, link: "https://github.com/JayGupta930", label: "GitHub" },
    { icon: <FaTwitter size={18} />, link: "https://x.com/JayGupta930", label: "Twitter" },
  ];

  return (
    <footer className="site-footer" ref={footerRef}>
      <canvas className="footer-field" ref={canvasRef} aria-hidden="true" />
      <div className="site-footer-grid">
        <div>
          <h2>Jay Gupta</h2>
          <p>Crafting digital experiences that blend innovation with elegance.</p>
        </div>
        <div>
          <h3 className="eyebrow">Quick Links</h3>
          <div className="footer-links">
            {quickLinks.map(item => <Link key={item.path} to={item.path}>{item.name}</Link>)}
          </div>
        </div>
        <div>
          <h3 className="eyebrow">Connect</h3>
          <div className="footer-connect">
            <div className="flex gap-2">
              {socialLinks.map(item => (
                <a key={item.link} href={item.link} target="_blank" rel="noopener noreferrer" aria-label={item.label}>
                  {item.icon}
                </a>
              ))}
            </div>
            {/* Hover or focus spells the time in the field; a tap shows it for a moment. */}
            <button
              type="button"
              className="footer-clock"
              ref={clockRef}
              aria-label="Show the current time in large type"
              onPointerEnter={(event) => event.pointerType === "mouse" && showTime()}
              onPointerLeave={(event) => event.pointerType === "mouse" && showName()}
              onFocus={(event) => event.currentTarget.matches(":focus-visible") && showTime()}
              onBlur={() => showName()}
              onClick={() => {
                showTime();
                showName(4000);
              }}
            >
              <WallClock onTick={tick} />
            </button>
          </div>
        </div>
      </div>
      <div className="footer-stage" ref={stageRef} aria-hidden="true" />
    </footer>
  );
};

export default memo(Footer);
