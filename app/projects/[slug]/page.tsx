import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Code2, ExternalLink } from "lucide-react";
import { GithubIcon } from "@/components/BrandIcons";
import { getProjectBySlug, getPublishedProjects, getSettings } from "@/lib/data";
import { resolveProjectMedia } from "@/lib/project-media";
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
    <div className="mt-8 space-y-5">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines[0]?.startsWith("### ")) {
          return (
            <h3
              key={i}
              className="pt-4 font-display text-xl font-semibold text-mist"
            >
              {lines[0].slice(4)}
            </h3>
          );
        }
        if (lines.every((l) => l.trim().startsWith("- "))) {
          return (
            <ul key={i} className="space-y-2.5">
              {lines.map((l, j) => (
                <li
                  key={j}
                  className="flex gap-3 text-base leading-relaxed text-[#b2c7d7]"
                >
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
                  <span>{l.trim().slice(2)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="text-base leading-relaxed text-[#b2c7d7]">
            {lines.join(" ")}
          </p>
        );
      })}
    </div>
  );
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const [project, settings] = await Promise.all([
    getProjectBySlug(slug),
    getSettings(),
  ]);
  if (!project) notFound();

  const resolved = await resolveProjectMedia({
    thumbnail: project.thumbnail,
    ogImage: project.ogImage,
    firstImageUrl: project.images[0]?.url,
    demoUrl: project.demoUrl,
  });

  const techs = parseJsonArray(project.technologies);
  const features = parseJsonArray(project.features);
  const mktServices = parseJsonArray(project.marketingServices);
  const siteName = settings.site_name || "Syed Mustafa";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.tagline || project.description,
    url: `${siteUrl}/projects/${project.slug}`,
    author: { "@type": "Person", name: siteName },
    keywords: techs.join(", "),
  };

  return (
    <div className="min-h-svh bg-[#03070c] text-mist">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="sticky top-0 z-30 border-b border-cyan-200/12 bg-[#03070c]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#9fb7c9] transition-colors hover:text-cyan-200"
          >
            <ArrowLeft size={16} /> Back to Showcase
          </Link>
          <Link
            href="/"
            className="font-display text-sm font-semibold tracking-[0.14em] text-mist uppercase"
          >
            {siteName}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-cyan-300/35 bg-cyan-400/12 px-3.5 py-1 font-mono text-xs font-medium text-cyan-200 uppercase">
            {project.industry || project.category}
          </span>
          {project.clientName && (
            <span className="rounded-full border border-cyan-200/18 px-3.5 py-1 font-mono text-xs text-[#9fb7c9]">
              {project.clientName}
            </span>
          )}
          {project.year && (
            <span className="font-mono text-xs text-[#89a3b7]">
              {project.year}
            </span>
          )}
          <span className="font-mono text-xs text-[#89a3b7]">
            · {project.completionStatus}
          </span>
        </div>

        <h1 className="mt-5 font-display text-4xl font-semibold tracking-[-0.03em] text-mist sm:text-6xl">
          {project.title}
        </h1>

        {project.tagline && (
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[#bdd0de] sm:text-xl">
            {project.tagline}
          </p>
        )}

        <div className="mt-7 flex flex-wrap gap-2">
          {techs.map((t) => (
            <span
              key={t}
              className="rounded-lg border border-cyan-200/15 bg-[#061220] px-3 py-1.5 font-mono text-xs text-[#cbe3f3]"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-300 px-5 py-3 text-sm font-semibold text-[#030a12]"
            >
              Visit Live Website <ArrowUpRight size={16} />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/25 bg-[#071320] px-5 py-3 text-sm font-medium text-mist hover:border-cyan-300/60"
            >
              <GithubIcon className="h-4 w-4" /> Source Code
            </a>
          )}
          {project.linkedinUrl && (
            <a
              href={project.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/25 bg-[#071320] px-5 py-3 text-sm font-medium text-mist hover:border-cyan-300/60"
            >
              LinkedIn Overview <ExternalLink size={14} />
            </a>
          )}
        </div>

        {resolved.image && (
          <div className="mt-12 overflow-hidden rounded-3xl border border-cyan-300/25 bg-[#040a12]">
            <div className="flex items-center justify-between border-b border-cyan-200/12 bg-[#07121e] px-5 py-3 font-mono text-xs text-[#9cb4c7]">
              <span>{resolved.ogUrl || project.demoUrl || project.slug}</span>
              <span className="text-cyan-200 uppercase">Authentic Preview</span>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolved.image}
              alt={project.title}
              className="max-h-[620px] w-full object-cover"
            />
          </div>
        )}

        {project.images.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {project.images.map((img) => (
              <div
                key={img.id}
                className="overflow-hidden rounded-2xl border border-cyan-200/15 bg-[#050d17]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  alt={img.caption || project.title}
                  className="w-full object-cover"
                />
                {img.caption && (
                  <p className="px-4 py-3 text-xs text-[#9bb3c6]">{img.caption}</p>
                )}
              </div>
            ))}
          </div>
        )}

        <section className="quantum-glass mt-12 rounded-3xl p-7 sm:p-10">
          <p className="font-mono text-xs font-semibold tracking-[0.2em] text-cyan-300 uppercase">
            Case File // Engineering Overview
          </p>
          <p className="mt-4 text-base leading-relaxed text-mist sm:text-lg">
            {project.description}
          </p>

          {features.length > 0 && (
            <div className="mt-8">
              <p className="font-mono text-xs tracking-[0.16em] text-[#849eb3] uppercase">
                Key Features &amp; Functionality
              </p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {features.map((f) => (
                  <li
                    key={f}
                    className="flex gap-3 rounded-xl border border-cyan-200/12 bg-[#061220]/60 px-4 py-3 text-sm leading-relaxed text-[#c5dbe9]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <CaseStudy text={project.caseStudy} />

          {mktServices.length > 0 && (
            <div className="mt-8 border-t border-cyan-200/12 pt-6">
              <p className="font-mono text-xs tracking-[0.16em] text-[#849eb3] uppercase">
                Growth & Marketing Scope
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {mktServices.map((m) => (
                  <span
                    key={m}
                    className="rounded-lg border border-violet-300/30 bg-violet-400/10 px-3 py-1.5 font-mono text-xs text-violet-200"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(project.role || project.githubUrl || project.demoUrl) && (
            <div className="mt-8 grid gap-6 border-t border-cyan-200/12 pt-6 sm:grid-cols-3">
              {project.role && (
                <div>
                  <p className="font-mono text-xs tracking-wider text-[#7f9aad] uppercase">
                    Role
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-mist">
                    {project.role}
                  </p>
                </div>
              )}
              {project.githubUrl && (
                <div>
                  <p className="font-mono text-xs tracking-wider text-[#7f9aad] uppercase">
                    Repository
                  </p>
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-cyan-200 hover:underline"
                  >
                    <Code2 size={14} /> GitHub
                  </a>
                </div>
              )}
              {project.demoUrl && (
                <div>
                  <p className="font-mono text-xs tracking-wider text-[#7f9aad] uppercase">
                    Live Endpoint
                  </p>
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-cyan-200 hover:underline"
                  >
                    Open site <ExternalLink size={13} />
                  </a>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
