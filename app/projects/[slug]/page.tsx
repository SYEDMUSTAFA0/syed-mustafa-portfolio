import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { GithubIcon } from "@/components/BrandIcons";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Cursor } from "@/components/Cursor";
import ProjectScene from "@/components/ProjectScene";
import { Reveal } from "@/components/Reveal";
import { getProjectBySlug, getPublishedProjects, getSetting } from "@/lib/data";
import { parseJsonArray } from "@/lib/utils";

export const revalidate = 60;

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    title: `${project.title} — ${project.industry || project.category} | Syed Mustafa`,
    description: project.tagline || project.description,
    alternates: { canonical: `${siteUrl}/projects/${project.slug}` },
    openGraph: {
      title: project.title,
      description: project.tagline || project.description,
      type: "article",
      url: `${siteUrl}/projects/${project.slug}`,
      ...(project.ogImage || project.thumbnail
        ? { images: [{ url: project.ogImage || project.thumbnail }] }
        : {}),
    },
  };
}

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

function CaseStudy({ text }: { text: string }) {
  if (!text.trim()) return null;
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="prose-sm mt-10 space-y-6">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines[0]?.startsWith("### ")) {
          return (
            <h3 key={i} className="font-display pt-4 text-xl font-semibold text-mist">
              {lines[0].slice(4)}
            </h3>
          );
        }
        if (lines.every((l) => l.trim().startsWith("- "))) {
          return (
            <ul key={i} className="space-y-2">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-3 text-sm leading-relaxed text-fog">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-iris" />
                  {l.trim().slice(2)}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="text-[15px] leading-relaxed text-fog">
            {lines.join(" ")}
          </p>
        );
      })}
    </div>
  );
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const [project, githubUrl, linkedinUrl, resumeUrl] = await Promise.all([
    getProjectBySlug(slug),
    getSetting("github_url", "https://github.com/SYEDMUSTAFA0"),
    getSetting("linkedin_url", "https://www.linkedin.com/in/syed-mustafa-3a633326b/"),
    getSetting("resume_url", "/"),
  ]);
  if (!project) notFound();

  const techs = parseJsonArray(project.technologies);
  const mktServices = parseJsonArray(project.marketingServices);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.tagline || project.description,
    url: `${process.env.NEXT_PUBLIC_SITE_URL}/projects/${project.slug}`,
    author: { "@type": "Person", name: "Syed Mustafa" },
    keywords: techs.join(", "),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ScrollProgress />
      <Cursor />
      <Navbar githubUrl={githubUrl} linkedinUrl={linkedinUrl} resumeUrl={resumeUrl} />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden pt-32 pb-16">
          <ProjectScene title={project.title} thumbnail={project.thumbnail} />
          <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />
          <div className="relative z-10 mx-auto max-w-5xl px-5 lg:px-8">
            <Reveal>
              <Link
                href="/#projects"
                className="mb-8 inline-flex items-center gap-2 text-sm text-fog transition-colors hover:text-mist"
              >
                <ArrowLeft size={15} /> All projects
              </Link>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-iris/10 px-3 py-1 text-xs font-medium uppercase tracking-wider text-iris">
                  {project.industry || project.category}
                </span>
                {project.clientName && (
                  <span className="rounded-full border border-line px-3 py-1 text-xs text-fog">
                    {project.clientName}
                  </span>
                )}
                {project.year && (
                  <span className="text-xs text-fog/70">{project.year}</span>
                )}
                <span className="text-xs text-fog/70">· {project.completionStatus}</span>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <h1 className="font-display mt-5 text-5xl font-bold tracking-tight sm:text-6xl">
                {project.title}
              </h1>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="mt-4 max-w-2xl text-lg text-fog">{project.tagline}</p>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-6 flex flex-wrap gap-2">
                {techs.map((t) => (
                  <span key={t} className="rounded-lg border border-line/70 bg-white/[0.03] px-3 py-1.5 text-xs text-fog">
                    {t}
                  </span>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.25}>
              <div className="mt-8 flex flex-wrap gap-3">
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-electric to-iris px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.03]"
                  >
                    Live Demo <ArrowUpRight size={15} />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-medium text-mist transition-colors hover:border-electric"
                  >
                    <GithubIcon className="h-[15px] w-[15px]" /> Source Code
                  </a>
                )}
                {project.linkedinUrl && (
                  <a
                    href={project.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-medium text-mist transition-colors hover:border-electric"
                  >
                    LinkedIn project
                  </a>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        {/* Gallery */}
        {project.images.length > 0 && (
          <section className="mx-auto max-w-6xl px-5 pb-16 lg:px-8">
            <div className="grid gap-4 sm:grid-cols-2">
              {project.images.map((img, i) => (
                <Reveal key={img.id} delay={i * 0.06} className={i === 0 ? "sm:col-span-2" : ""}>
                  <div className="card-surface overflow-hidden rounded-2xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt={img.caption || project.title} className="w-full object-cover" />
                    {img.caption && (
                      <p className="px-4 py-3 text-xs text-fog">{img.caption}</p>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* Case study */}
        <section className="mx-auto max-w-3xl px-5 pb-28 lg:px-8">
          <Reveal>
            <div className="card-surface rounded-3xl p-8 sm:p-12">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-iris">
                Case study
              </p>
              <h2 className="font-display text-3xl font-bold">{project.title}</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-mist">{project.description}</p>
              <CaseStudy text={project.caseStudy} />
              {mktServices.length > 0 && (
                <div className="mt-8">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-fog/60">
                    Marketing services
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {mktServices.map((m) => (
                      <span key={m} className="rounded-lg border border-iris/30 bg-iris/10 px-3 py-1.5 text-xs text-iris">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {(project.role || project.githubUrl || project.demoUrl) && (
                <div className="mt-10 grid gap-4 border-t border-line/60 pt-8 sm:grid-cols-3">
                  {project.role && (
                    <div>
                      <p className="text-xs uppercase tracking-wider text-fog/60">Role</p>
                      <p className="mt-1 text-sm text-mist">{project.role}</p>
                    </div>
                  )}
                  {project.githubUrl && (
                    <div>
                      <p className="text-xs uppercase tracking-wider text-fog/60">Repository</p>
                      <a href={project.githubUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm text-electric hover:underline">
                        GitHub <ExternalLink size={12} />
                      </a>
                    </div>
                  )}
                  {project.demoUrl && (
                    <div>
                      <p className="text-xs uppercase tracking-wider text-fog/60">Live demo</p>
                      <a href={project.demoUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm text-glow hover:underline">
                        Open site <ExternalLink size={12} />
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  );
}
