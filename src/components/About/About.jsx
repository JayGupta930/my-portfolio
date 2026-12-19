import { useReducedMotion } from "framer-motion"
import { memo } from 'react'
import { Typewriter } from 'react-simple-typewriter'
import resumePDF from '../../assets/Resume.pdf'

const About = ({ sectionRef, withPortrait = false }) => {
  const reducedMotion = useReducedMotion()
  return (
    <section
      id="about"
      ref={sectionRef}
      className={withPortrait ? 'hero3d-intro' : 'portfolio-section'}
    >
      <div className="intro-name">
        <p className="eyebrow">
          About Me
        </p>
        <h2>
          Hi, I'm Jay Gupta
        </h2>
        <div className="lead intro-role">
          <span>I am a</span>
          <span className="text-[var(--accent)] font-semibold">
            {reducedMotion ? "MERN Stack Developer, UI/UX Designer, Coder" : <Typewriter
              words={['MERN Stack Developer', 'UI/UX Designer', 'Coder']}
              loop={0}
              cursor
              cursorStyle="|"
              typeSpeed={70}
              deleteSpeed={50}
              delaySpeed={2000}
            />}
          </span>
        </div>
      </div>

      <div className="intro-journey">
        <p className="eyebrow">
          My Journey
        </p>
        <h2>
          Building scalable web experiences
        </h2>
        <p className="lead">
          I am a MERN-Stack developer with over 2 years of experience in building scalable web applications. 
          I specialize in creating seamless user experiences and efficient solutions.
        </p>
        <div className="intro-actions">
          <a
            target="_blank"
            download
            href={resumePDF}
            rel="noopener noreferrer"
            className="btn btn--small"
          >
            Download Resume
            <span aria-hidden="true" className="text-lg leading-none">↓</span>
          </a>
          <a
            target="_blank"
            href={resumePDF}
            rel="noopener noreferrer"
            className="btn btn--outline btn--small"
          >
            View Resume
            <span aria-hidden="true" className="text-lg leading-none">→</span>
          </a>
        </div>
      </div>
    </section>
  )
}

export default memo(About)
