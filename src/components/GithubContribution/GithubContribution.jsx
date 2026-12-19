import { GithubYears, SiteConfig } from "../../constants";
import { Tooltip } from "@nextui-org/react";
import { useState } from "react";
import GitHubCalendar from "react-github-calendar";
import SectionHeading from "../SectionHeading";

const theme = { dark: ["#28283c", "#493479", "#734cc0", "#a67cf4", "#d6bdff"] };

export default function GithubContributions() {
  const [year, setYear] = useState(GithubYears[0]);
  return (
    <section className="portfolio-section">
      <SectionHeading as="h2" title="GitHub Contribution Graph" />
      <div className="panel panel-pad">
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {GithubYears.map(y => (
            <button type="button" key={y} aria-pressed={year === y} onClick={() => setYear(y)}
              className={year === y ? "btn btn--small" : "btn btn--outline btn--small"}>
              {y}
            </button>
          ))}
        </div>
        <div className="mx-auto w-fit max-w-full overflow-x-auto text-[var(--body)]">
          <GitHubCalendar
            key={year}
            username={SiteConfig.user.socials.githubUserId}
            year={year}
            theme={theme}
            colorScheme="dark"
            renderBlock={(block, activity) => (
              <Tooltip
                showArrow
                content={`${activity.count} activities on ${activity.date}`}
                className="bg-black text-white"
              >
                {block}
              </Tooltip>
            )}
            labels={{
              totalCount: `{{count}} contributions in ${year}`,
            }}
          />
        </div>
      </div>
    </section>
  );
}
