import { useState, useEffect, memo } from "react";
import { Link } from "react-router-dom";
import { FaLinkedin, FaGithub, FaTwitter } from "react-icons/fa";

const WallClock = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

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
    <footer className="site-footer">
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
            <WallClock />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default memo(Footer);
