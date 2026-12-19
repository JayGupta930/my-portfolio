import { projects } from "../Projects/projectData";

// Keep the illustrated concept separate from these owner-supplied project scopes.
export const commerceProjects = projects
  .filter((project) => project.category.startsWith("E-commerce"))
  .map((project) => ({
    name: project.title,
    context: project.description,
    screenshot: project.image,
    liveUrl: project.liveUrl,
    capabilities: project.technologies,
    note: project.highlight,
  }));
