import "./Timeline.css";

export default function Timeline({ entries }) {
  return (
    <ol className="timeline">
      {entries.map(({ id, role, degree, company, school, date, img, grade, desc, skills }) => (
        <li key={id}>
          <p className="timeline-date">{date}</p>
          <article className="panel panel-pad">
            <header>
              <img src={img} alt="" width="72" height="56" loading="lazy" decoding="async" />
              <div>
                <h3 className="card-heading">{role || degree}</h3>
                <p>{company || school}</p>
              </div>
            </header>
            {grade && <p className="timeline-grade">Grade: {grade}</p>}
            <p className="timeline-description">{desc}</p>
            {skills?.length > 0 && (
              <div className="mt-5">
                <p className="eyebrow mb-3">Skills</p>
                <ul className="flex flex-wrap gap-2">
                  {skills.map(skill => <li className="tag" key={skill}>{skill}</li>)}
                </ul>
              </div>
            )}
          </article>
        </li>
      ))}
    </ol>
  );
}
