import { useState, useEffect, memo } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import "./Navigation.css";

function SocialLinks() {
  return (
    <div className="site-nav-social">
      <a aria-label="GitHub" href="https://github.com/JayGupta930" target="_blank" rel="noopener noreferrer"><FaGithub /></a>
      <a aria-label="LinkedIn" href="https://www.linkedin.com/in/jaygupta930" target="_blank" rel="noopener noreferrer"><FaLinkedin /></a>
    </div>
  );
}

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const menuItems = [
    { path: "/", label: "Home", end: true, scrollToTop: true },
    { path: "/projects", label: "Projects" },
    { path: "/ecommerce", label: "E-commerce" },
    { path: "/games", label: "Games" },
    { path: "/creativity", label: "Creativity" },
    { path: "/contact", label: "Contact" },
    { path: "/about", label: "About", end: true },
  ];

  useEffect(() => {
    if (!isOpen) return;
    const close = (event) => {
      if (event.key === "Escape" || (event.type === "pointerdown" && !event.target.closest(".site-nav"))) setIsOpen(false);
    };
    window.addEventListener("keydown", close);
    window.addEventListener("pointerdown", close);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("pointerdown", close);
    };
  }, [isOpen]);

  const handleHome = (event) => {
    if (location.pathname === "/") {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setIsOpen(false);
  };

  return (
    <nav className="site-nav" aria-label="Main">
      <div className="site-nav-inner">
        <NavLink className="wordmark" to="/" aria-label="Jay Gupta home" onClick={handleHome}>
          <span>&lt;</span>Jay<span>/</span>Gupta<span>&gt;</span>
        </NavLink>
        <div id="nav-menu" className={isOpen ? "nav-menu is-open" : "nav-menu"} data-lenis-prevent>
          <ul className="site-nav-links">
            {menuItems.map(({ path, label, end, scrollToTop }) => (
              <li key={path}>
                <NavLink to={path} end={end} onClick={scrollToTop ? handleHome : () => setIsOpen(false)}>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
          <SocialLinks />
        </div>
        <button type="button" className="site-nav-toggle" aria-label={isOpen ? "Close navigation" : "Open navigation"} aria-controls="nav-menu" aria-expanded={isOpen} onClick={() => setIsOpen(open => !open)}>
          {isOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>
    </nav>
  );
};

export default memo(Navbar);
