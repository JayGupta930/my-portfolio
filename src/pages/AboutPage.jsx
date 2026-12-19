import { useNavigate } from "react-router-dom";

const AboutPage = () => {
  const navigate = useNavigate();

  return (
    <main className="route-page">
      <section className="mx-auto flex max-w-4xl flex-col gap-8">
        <header className="space-y-4 text-center sm:text-left">
          <p className="eyebrow">
            About
          </p>
          <h1 className="display-title">
            I build thoughtful, resilient web experiences.
          </h1>
          <p className="lead">
            I am Jay Gupta, a full-stack developer focused on solving problems with clean design
            and dependable code. My daily toolkit includes the MERN stack, rapid prototyping, and a
            curiosity for how people interact with digital products.
          </p>
        </header>

        <section className="panel panel-pad space-y-6">
          <h2 className="text-2xl font-semibold text-white">What drives my work</h2>
          <ul className="grid gap-6 md:grid-cols-2">
            <li className="space-y-2">
              <h3 className="text-lg font-semibold text-white">User-first thinking</h3>
              <p className="text-sm leading-relaxed text-slate-400">
                Every interface I craft begins with empathy. I prioritize accessibility, clarity, and
                calm user journeys so teams can ship confidently and users feel welcome.
              </p>
            </li>
            <li className="space-y-2">
              <h3 className="text-lg font-semibold text-white">End-to-end ownership</h3>
              <p className="text-sm leading-relaxed text-slate-400">
                From planning data models to polishing animations, I stay close to the entire lifecycle.
                That focus helps keep features robust, maintainable, and on schedule.
              </p>
            </li>
            <li className="space-y-2">
              <h3 className="text-lg font-semibold text-white">Continuous iteration</h3>
              <p className="text-sm leading-relaxed text-slate-400">
                I champion short feedback loops, generous code reviews, and measurable releases—because
                great products are never static.
              </p>
            </li>
            <li className="space-y-2">
              <h3 className="text-lg font-semibold text-white">Collaborative mindset</h3>
              <p className="text-sm leading-relaxed text-slate-400">
                Designers, PMs, and engineers all bring something vital. I love transparent communication
                and building momentum as a team.
              </p>
            </li>
          </ul>
        </section>

        <section className="panel panel-pad text-center sm:text-left">
          <h2 className="text-2xl font-semibold text-white">Let&apos;s collaborate</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            I&apos;m always excited to tackle new challenges—whether it&apos;s refining an existing platform or
            launching something from scratch. If you have an idea in mind, feel free to reach out.
          </p>
          <button
            onClick={() => navigate("/contact")}
            className="btn mt-6"
          >
            Start a conversation
          </button>
        </section>
      </section>
    </main>
  );
};

export default AboutPage;
