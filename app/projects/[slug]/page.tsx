import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CasePage } from "@/components/CasePage";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SitePreloader } from "@/components/SitePreloader";
import { SkipLink } from "@/components/SkipLink";
import { projectPath, projects } from "@/content/site";

type Props = { params: Promise<{ slug: string }> };

// Static export: only the known projects have a page.
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ id }) => ({ slug: id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find(({ id }) => id === slug);
  if (!project) return {};
  const title = `${project.title} — Resta Giuliano`;
  const images = project.coverImage?.src ? [{ url: `/projects/${slug}/share.jpg`, width: 1200, height: 630, alt: project.coverImage.alt }] : undefined;
  return {
    title,
    description: project.intro,
    alternates: { canonical: projectPath(slug) },
    openGraph: { title, description: project.intro, url: projectPath(slug), type: "article", locale: "en_US", siteName: "Resta Giuliano — Product Designer", images },
    twitter: { card: "summary_large_image", title, description: project.intro, images },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  if (!projects.some(({ id }) => id === slug)) notFound();
  return (
    <>
      <SkipLink />
      <SitePreloader />
      <Header homeHref="/" />
      <main id="main"><CasePage id={slug} /></main>
      <Footer />
    </>
  );
}
