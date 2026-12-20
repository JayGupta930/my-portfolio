import { memo, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { SkillsInfo, projects } from "../../constants";
import SectionHeading from "../SectionHeading";
import "./Skills.css";

// Project tags spell the same tool differently: "React JS", "Next.js", "Express".
const toKey = (name) => name.toLowerCase().replace(/[\s.]*js$/, "");

// "JavaScript: used in Ochi, Ilika.Earth and 5 more", or null when no project lists the tool.
const describeUsage = (name) => {
  const titles = projects
    .filter(({ technologies }) => technologies.some((tag) => toKey(tag) === toKey(name)))
    .map(({ title }) => title)
    .sort((a, b) => a.length - b.length);
  if (!titles.length) return null;

  // Name as many projects as fit in two short lines, and always at least one.
  let shown = 1;
  while (shown < titles.length && titles.slice(0, shown + 1).join(", ").length <= 24) shown += 1;
  const rest = titles.length - shown;
  if (rest) return `${name}: used in ${titles.slice(0, shown).join(", ")} and ${rest} more`;
  return `${name}: used in ${new Intl.ListFormat("en").format(titles)}`;
};

const categories = SkillsInfo.map(({ title, skills }) => ({
  title,
  skills: skills.map((skill) => ({ ...skill, usage: describeUsage(skill.name) })),
}));

const useReveal = () => {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  return { ref, "data-seen": seen };
};

const SkillMark = ({ name, logo }) => (
  <>
    <img src={logo} alt="" height="40" decoding="async" />
    <span className="skill-name">{name}</span>
  </>
);

const SkillRow = ({ index, title, skills }) => {
  const reveal = useReveal();
  const [hovered, setHovered] = useState(null);
  const [pinned, setPinned] = useState(null);
  const active = skills.find(({ name }) => name === (hovered ?? pinned));
  const usageId = `skill-usage-${index}`;

  return (
    <div className="skill-row" {...reveal}>
      <h3 className="skill-category">
        <span className="skill-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        {title}
      </h3>
      <ul className="skill-grid">
        {skills.map(({ name, logo, usage }, position) => (
          <li key={name} style={{ "--i": position }}>
            {usage ? (
              <button
                type="button"
                className="skill"
                aria-expanded={pinned === name}
                aria-controls={usageId}
                onClick={() => setPinned(pinned === name ? null : name)}
                onPointerEnter={({ pointerType }) => pointerType === "mouse" && setHovered(name)}
                onPointerLeave={() => setHovered(null)}
              >
                <SkillMark name={name} logo={logo} />
              </button>
            ) : (
              <div className="skill"><SkillMark name={name} logo={logo} /></div>
            )}
          </li>
        ))}
      </ul>
      <p className="skill-usage" id={usageId} aria-live="polite">{active?.usage}</p>
    </div>
  );
};

const Skills = ({ heading = "h2" }) => (
  <section id="skills" className="portfolio-section skills">
    <div className="skills-intro" {...useReveal()}>
      <SectionHeading as={heading} title="Technologies I work with">
        Select an underlined name to see which projects I used it in.
      </SectionHeading>
    </div>
    {categories.map((category, index) => (
      <SkillRow key={category.title} index={index} {...category} />
    ))}
  </section>
);

export default memo(Skills);
