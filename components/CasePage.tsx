"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { projectPath, type Project, type ProjectImage, type ProjectSection } from "@/content/site";
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand } from "./Icons";
import { useLocale } from "./LocaleProvider";
import { ProjectCompany } from "./ProjectCompany";

// Only downloaded when an image is opened.
const ProjectLightbox = dynamic(() => import("./ProjectLightbox").then((module) => module.ProjectLightbox), { ssr: false });
const smallScreen = "(max-width: 720px)";
const smallImage = `${smallScreen} calc(100vw - 32px)`;

function CaseSection({ title, section, decisions, className = "" }: { title: string; section: ProjectSection; decisions?: Project["decisions"]; className?: string }) {
  return (
    <section className={`case-section ${className}`}>
      <h2>{title}</h2>
      <div>
        <p className="case-lead">{section.lead}</p>
        {section.points.length > 0 && <ul>{section.points.map((point) => <li key={point}>{point}</li>)}</ul>}
        {decisions && <ol className="case-decisions">{decisions.map(({ title: decision, text }) => <li key={decision}><h3>{decision}</h3><p>{text}</p></li>)}</ol>}
      </div>
    </section>
  );
}

export function CasePage({ id }: { id: string }) {
  const { projects, ui } = useLocale().content;
  const [openImage, setOpenImage] = useState<{ images: ProjectImage[]; index: number } | null>(null);
  const index = projects.findIndex((project) => project.id === id);
  const project = projects[index];
  if (!project) return null;
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const gallery = project.images.filter((image) => image.src);
  const open = (image: ProjectImage) => {
    // Small screens show the steps instead of the wide image, so the viewer does the same.
    const images = window.matchMedia(smallScreen).matches ? gallery.flatMap((item) => item.steps ?? item) : gallery;
    setOpenImage({ images, index: Math.max(0, images.findIndex(({ src }) => src === image.src)) });
  };
  const liveLabel = project.liveKind === "website" ? ui.viewWebsite : ui.viewPrototype;

  return (
    <article className="case-page shell" data-brand={project.brand} aria-labelledby="case-title">
      <Link href="/#projects" className="case-back"><ArrowLeft size={16} /> {ui.allProjects}</Link>
      <header className="case-opening">
        <div className="case-opening-copy">
          <ProjectCompany project={project} />
          <h1 id="case-title">{project.title}</h1>
          <p className="case-intro">{project.intro}</p>
          <ul className="tags" aria-label={ui.projectDisciplines}>{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
          {project.prototypeUrl && <a className="case-prototype" href={project.prototypeUrl} target="_blank" rel="noreferrer" aria-describedby={project.prototypeNote ? "prototype-note" : undefined} aria-label={`${liveLabel}: ${project.shortTitle} (${ui.opensInNewTab})`}>{liveLabel} <ArrowUpRight size={15} /></a>}
          {project.prototypeUrl && project.prototypeNote && <p id="prototype-note" className="case-prototype-note">{project.prototypeNote}</p>}
        </div>
        {project.coverImage?.src && <div className="case-cover"><Image src={project.coverImage.src} alt={project.coverImage.alt} width={1394} height={1750} sizes={`${smallImage}, (max-width: 1000px) 520px, 42vw`} preload /></div>}
      </header>
      {project.facts && <dl className="case-facts">{project.facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}

      <CaseSection title={ui.tabs.problem} section={project.problem} />
      <CaseSection title={ui.tabs.discovery} section={project.discovery} />
      <CaseSection title={ui.tabs.solution} section={project.solution} decisions={project.decisions} />

      {gallery.length > 0 && (
        <div className="case-gallery">
          {gallery.map((image, imageIndex) => (
            <figure key={image.src} className={image.steps ? "has-steps" : undefined}>
              <button type="button" onClick={() => open(image)} aria-label={`${ui.openImage}: ${image.alt}`}>
                <Image src={image.src!} alt={image.alt} width={2227} height={Math.round(2227 / (image.aspectRatio ?? 2227 / 1509))} sizes={`${smallImage}, ${imageIndex === 0 || (imageIndex === 1 && gallery.length === 2) ? "min(96vw, 1380px)" : "min(48vw, 680px)"}`} />
                <span className="expand-button" aria-hidden="true"><Expand /></span>
              </button>
              {image.caption && <figcaption>{image.caption}</figcaption>}
              {image.steps && (
                <ol className="case-steps">
                  {image.steps.map((step) => <li key={step.src}><figure><button type="button" onClick={() => open(step)} aria-label={`${ui.openImage}: ${step.alt}`}><Image src={step.src!} alt={step.alt} width={1200} height={Math.round(1200 / (step.aspectRatio ?? 1))} sizes={smallImage} /><span className="expand-button" aria-hidden="true"><Expand /></span></button><figcaption>{step.caption}</figcaption></figure></li>)}
                </ol>
              )}
            </figure>
          ))}
        </div>
      )}

      <CaseSection title={ui.tabs.results} section={project.results} className="case-results" />
      {project.metrics.length > 0 && <div className="metrics">{project.metrics.map((metric) => <div className="metric" key={metric.value + metric.label}><strong>{metric.value}</strong><span>{metric.label}</span></div>)}</div>}
      {project.takeaway && <blockquote className="case-takeaway">{project.takeaway}</blockquote>}

      <nav className="case-pagination" aria-label={ui.projects}>
        <Link href={projectPath(previous.id)}><span><ArrowLeft size={16} /> {ui.previousProject}</span><strong>{previous.shortTitle}</strong></Link>
        <Link href={projectPath(next.id)}><span>{ui.nextProject} <ArrowRight size={16} /></span><strong>{next.shortTitle}</strong></Link>
      </nav>
      {openImage !== null && <ProjectLightbox images={openImage.images} title={project.shortTitle} initialIndex={openImage.index} onClose={() => setOpenImage(null)} />}
    </article>
  );
}
