"use client";

import Image from "next/image";
import Link from "next/link";
import { projectPath, type Project } from "@/content/site";
import { ArrowRight } from "./Icons";
import { useLocale } from "./LocaleProvider";
import { ProjectCompany } from "./ProjectCompany";

export function ProjectRow({ project }: { project: Project }) {
  const { ui } = useLocale().content;
  return (
    <li id={project.id} className="project-row" data-brand={project.brand}>
      <div className="project-row-cover">
        {project.coverImage?.src && <Image src={project.coverImage.src} alt="" fill sizes="(max-width: 720px) 104px, 240px" />}
      </div>
      <div className="project-row-copy">
        <ProjectCompany project={project} />
        <h3><Link href={projectPath(project.id)}>{project.title}</Link></h3>
        <p>{project.summary ?? project.results.lead}</p>
      </div>
      <span className="project-row-action" aria-hidden="true">{ui.viewCase} <ArrowRight size={17} /></span>
    </li>
  );
}
