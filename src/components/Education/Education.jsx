import { memo } from "react";
import { education } from "../../constants";
import SectionHeading from "../SectionHeading";
import Timeline from "../Timeline";

const Education = ({ heading = "h2" }) => (
  <section id="education" className="portfolio-section">
    <SectionHeading as={heading} title="Education">
      My education has been a journey of learning and development. Here are the details of my academic background
    </SectionHeading>
    <Timeline entries={education} />
  </section>
);

export default memo(Education);
