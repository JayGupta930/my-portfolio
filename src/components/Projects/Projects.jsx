import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { projects } from "../../constants";
import SectionHeading from "../SectionHeading";
import ProjectImage from "./ProjectImage";
import "./Projects.css";
import MorphingCard from '../ui/morphing-card-stack'

const Work = () => {
  const [selectedProject, setSelectedProject] = useState(null);

  const handleOpenModal = (project) => {
    setSelectedProject(project);
  };

  const handleCloseModal = () => {
    setSelectedProject(null);
  };

  const dialogRef = useRef(null);
  useEffect(() => {
    if (!selectedProject) return;
    const previous = document.activeElement;
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => { dialog.close(); previous?.focus(); };
  }, [selectedProject]);

  return (
    <section id="work" className="route-page">
      <SectionHeading title="Projects">
        A showcase of the projects I have worked on, highlighting my skills
        and experience in various technologies
      </SectionHeading>
      <div className="project-gallery">
        <Link to="/ecommerce" className="project-story">
          From Idea to Online Store — explore the illustrated story <span aria-hidden="true">↗</span>
        </Link>
        <MorphingCard cards={projects} defaultLayout="grid" onCardClick={handleOpenModal} />
      </div>
      {selectedProject && (
        <dialog ref={dialogRef} aria-labelledby="project-title" onCancel={handleCloseModal}
          className="project-dialog panel" data-lenis-prevent
          onClick={event => { if (event.target === event.currentTarget) handleCloseModal(); }}>
          <div className="project-modal-body">
            <button aria-label="Close project details" autoFocus onClick={handleCloseModal} className="project-close">
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="project-preview">
              <ProjectImage src={selectedProject.image} alt={selectedProject.title + " website preview"} />
            </div>
            <div className="panel-pad space-y-4">
              <p className="text-purple-300 text-sm pr-8">{selectedProject.category}</p>
              <h2 id="project-title" className="text-2xl font-semibold tracking-tight">{selectedProject.title}</h2>
              {selectedProject.highlight && <p className="project-highlight text-sm">{selectedProject.highlight}</p>}
              <p className="text-[var(--body)] text-sm leading-relaxed">{selectedProject.description}</p>
              <div className="flex flex-wrap gap-2">
                {selectedProject.technologies.map(tag => <span key={tag} className="tag">{tag}</span>)}
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {selectedProject.github && !selectedProject.technologies.includes("Figma") && (
                  <a href={selectedProject.github} target="_blank" rel="noopener noreferrer" className="btn btn--outline">Code</a>
                )}
                <a href={selectedProject.liveUrl} target="_blank" rel="noopener noreferrer" className="btn flex-1">
                  {selectedProject.technologies.includes("Figma") ? "View in Figma" : "Live Demo"}
                </a>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
};

export default Work;
