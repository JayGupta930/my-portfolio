import { useEffect, useRef, useState, Suspense, lazy, memo, useMemo } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { SiReact, SiNextdotjs, SiTypescript, SiTailwindcss } from "react-icons/si";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import "./design.css";
import { scrollToSection } from "./utils/scrollUtils";
import SmoothScroll from "./components/SmoothScroll/SmoothScroll";

// Eagerly loaded components (critical for first paint)
import About from "./components/About/About";
import HeroSection from "./components/mainhero";
import BackdropFilm from "./components/BackdropFilm/BackdropFilm";
import Seo from "./components/Seo";

// Lazy loaded below-the-fold components for better initial load
const Skills = lazy(() => import("./components/Skills/Skills"));
const Experience = lazy(() => import("./components/Experience/Experience"));
const Education = lazy(() => import("./components/Education/Education"));
const preloadGithubContribution = () => import("./components/GithubContribution/GithubContribution");
const GithubContribution = lazy(preloadGithubContribution);
const LogoLoop = lazy(() => import("./components/LogoLoop"));
const DeveloperLife = lazy(() => import("./components/DeveloperLife/DeveloperLife"));
const preloadMagicBento = () => import("./components/MagicBentoWithAuth");
const MagicBento = lazy(preloadMagicBento);

// Lazy loaded pages and components (loaded on-demand)
const Contact = lazy(() => import("./components/Contact/Contact"));
const Project = lazy(() => import("./components/Projects/Projects"));
const Creativity = lazy(() => import("./components/Creativity/Creativity"));
const Music = lazy(() => import("./Creativity/Music/Music"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ECommerceCaseStudy = lazy(() => import("./pages/ECommerceCaseStudy"));
const GamesPage = lazy(() => import("./pages/GamesPageWithAuth"));
const Leaderboard = lazy(() => import("./components/Leaderboard/Leaderboard"));

// Loading fallback - memoized to prevent re-renders
const PageLoader = memo(() => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
  </div>
));

// Smaller loader for inline sections
const SectionLoader = memo(() => (
  <div className="flex items-center justify-center py-12">
    <div className="w-8 h-8 border-3 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
  </div>
));

const ViewportSection = memo(({ children, minHeight = 0 }) => {
  const containerRef = useRef(null);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} style={!shouldRender && minHeight ? { minHeight } : undefined}>
      {shouldRender ? <Suspense fallback={<SectionLoader />}>{children}</Suspense> : null}
    </div>
  );
});

const useIdlePreload = () => {
  useEffect(() => {
    const preload = () => {
      void preloadGithubContribution();
      void preloadMagicBento();
    };

    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(preload, { timeout: 2000 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timeoutId = window.setTimeout(preload, 1200);
    return () => window.clearTimeout(timeoutId);
  }, []);
};

const ScrollToTop = memo(() => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  return null;
});

const LandingPage = () => {
  const sectionRef = useRef(null)
  const location = useLocation();

  useIdlePreload();

  useEffect(() => {
    if (location.state?.scrollToId) {
      const targetId = location.state.scrollToId;
      const timeoutId = setTimeout(() => {
        scrollToSection(targetId);
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [location.state]);

  // Memoize techLogos to prevent recreation on each render
  const techLogos = useMemo(() => {
    return [
      { node: <SiReact />, title: "React", href: "https://react.dev" },
      { node: <SiNextdotjs />, title: "Next.js", href: "https://nextjs.org" },
      {
        node: <SiTypescript />,
        title: "TypeScript",
        href: "https://www.typescriptlang.org",
      },
      {
        node: <SiTailwindcss />,
        title: "Tailwind CSS",
        href: "https://tailwindcss.com",
      },
    ];
  }, []);

  return (
    <>
      <div className="hero3d-story">
        <HeroSection introRef={sectionRef} />
        <About sectionRef={sectionRef} withPortrait />
      </div>
      <BackdropFilm>
        <hr className="section-rule" />
        <Suspense fallback={<SectionLoader />}>
          <Skills />
        </Suspense>
        <hr className="section-rule" />
        <Suspense fallback={<SectionLoader />}>
          <Experience />
        </Suspense>
        <hr className="section-rule" />
        <Suspense fallback={<SectionLoader />}>
          <Education />
        </Suspense>
        <hr className="section-rule" />
        <ViewportSection minHeight={500}>
          <GithubContribution />
        </ViewportSection>
        <hr className="section-rule" />
        <Suspense fallback={<SectionLoader />}>
          <div className="tech-loop">
            <LogoLoop
              logos={techLogos}
              speed={55}
              direction="left"
              logoHeight={36}
              gap={60}
              hoverSpeed={0}
              scaleOnHover
              ariaLabel="Technology partners"
            />
          </div>
        </Suspense>

        <ViewportSection minHeight="90svh">
          <DeveloperLife />
        </ViewportSection>

        <hr className="section-rule" />
        <ViewportSection minHeight={760}>
          <MagicBento
            textAutoHide={true}
            enableStars={false}
            enableSpotlight={true}
            enableBorderGlow={true}
            enableTilt={false}
            enableMagnetism={false}
            clickEffect={true}
            spotlightRadius={300}
            particleCount={12}
            glowColor="157, 120, 245"
          />
        </ViewportSection>
      </BackdropFilm>
    </>
  );
};

const SkillsPage = () => (
  <>
    <Skills heading="h1" />
    <Experience />
  </>
);

const App = () => {
  return (
    <SmoothScroll>
      <div className="site-shell">
        <div className="site-content">
          <Navbar />
          <Seo />
          <ScrollToTop />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/skills" element={<SkillsPage />} />
              <Route path="/projects" element={<Project />} />
              <Route path="/ecommerce" element={<ECommerceCaseStudy />} />
              <Route path="/experience" element={<Experience heading="h1" />} />
              <Route path="/education" element={<Education heading="h1" />} />
              <Route path="/creativity" element={<Creativity />} />
              <Route path="/creativity/music" element={<Music />} />
              <Route path="/games" element={<GamesPage />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<LandingPage />} />
            </Routes>
          </Suspense>
          <Footer />
        </div>
      </div>
    </SmoothScroll>
  );
};

export default App;
