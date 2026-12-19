import { memo } from "react";
import { experiences } from "../../constants";
import SectionHeading from "../SectionHeading";
import Timeline from "../Timeline";

const Experience = ({ heading = "h2" }) => (
  <section id="experience" className="portfolio-section">
    <SectionHeading as={heading} title="Experience">
      My professional journey showcasing hands-on experience in web development
    </SectionHeading>
    <Timeline entries={experiences} />
  </section>
);

export default memo(Experience);
