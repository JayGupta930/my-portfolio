import { memo } from "react";
import { useReducedMotion } from "framer-motion";
import Tilt from "react-parallax-tilt";
import { SkillsInfo } from "../../constants";
import SectionHeading from "../SectionHeading";
import "./Skills.css";

const Skills = ({ heading = "h2" }) => {
  const reduceMotion = useReducedMotion();
  return (
    <section id="skills" className="portfolio-section">
      <SectionHeading as={heading} title="Skills">
        A collection of my technical skills and expertise honed through various projects and experiences
      </SectionHeading>
      <div className="skill-categories">
        {SkillsInfo.map(({ title, skills }) => (
          <article className="panel panel-pad" key={title}>
            <h3 className="card-heading">{title}</h3>
            <Tilt tiltEnable={!reduceMotion && window.matchMedia("(pointer: fine)").matches}
              tiltMaxAngleX={4} tiltMaxAngleY={4} transitionSpeed={350}>
              <ul className="skill-list">
                {skills.map(({ name, logo }) => (
                  <li key={name} className={["GitHub", "Next JS"].includes(name) ? "skill-mono" : undefined}>
                    <img src={logo} alt="" width="24" height="24" loading="lazy" decoding="async" />
                    {name}
                  </li>
                ))}
              </ul>
            </Tilt>
          </article>
        ))}
      </div>
    </section>
  );
};

export default memo(Skills);
