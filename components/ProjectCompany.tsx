import type { Project } from "@/content/site";

const brandLogos = {
  "app-facilita": "/brands/app-facilita.svg",
  "cv-crm": "/brands/cv-crm.svg",
} as const;

export function ProjectCompany({ project }: { project: Project }) {
  return (
    <span className="project-company">
      {project.brand !== "independent" && <img src={brandLogos[project.brand]} alt="" aria-hidden="true" />}
      <span>{project.company}</span>
    </span>
  );
}
