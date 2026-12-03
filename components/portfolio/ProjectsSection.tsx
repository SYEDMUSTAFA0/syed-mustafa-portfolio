"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code2,
  ExternalLink,
  Layers,
  Monitor,
  ShieldCheck,
} from "lucide-react";
import { setUniverseProject } from "@/components/universe/universe-state";
import type { PortfolioProject } from "./types";

function ArchitectureViewport({ project }: { project: PortfolioProject }) {
  const isRepo = Boolean(project.githubUrl && !project.demoUrl);
  return (
    <div className="relative flex h-full min-h-[340px] flex-col justify-between overflow-hidden rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-[#071525] via-[#050d17] to-[#0a1226] p-6 sm:p-8">
      {/* Subtle architectural schematic rings */}
      <svg
        viewBox="0 0 560 320"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
        aria-hidden="true"
      >
        <circle cx="430" cy="145" r="120" fill="none" stroke="#38e8ff" strokeOpacity="0.24" strokeDasharray="6 6" />
        <circle cx="430" cy="145" r="76" fill="none" stroke="#8b7bff" strokeOpacity="0.3" />
        <line x1="36" y1="250" x2="524" y2="250" stroke="#38e8ff" strokeOpacity="0.18" />
      </svg>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 font-mono text-xs tracking-wider text-cyan-200 uppercase">
          {isRepo ? <Code2 size={14} /> : <ShieldCheck size={14} />}
          {isRepo ? "Source Repository Architecture" : "Confidential Client Module"}
        </span>
        <span className="font-mono text-xs text-[#8da6ba]">
          {project.year || "Production"} · {project.completionStatus}
        </span>
      </div>

      <div className="relative z-10 my-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-cyan-200/12 bg-[#040a12]/80 p-4">
          <p className="font-mono text-[11px] tracking-wider text-[#7e99ae] uppercase">Domain</p>
          <p className="mt-1.5 text-sm font-medium text-mist">
            {project.industry || project.category}
          </p>
        </div>
        <div className="rounded-xl border border-cyan-200/12 bg-[#040a12]/80 p-4">
          <p className="font-mono text-[11px] tracking-wider text-[#7e99ae] uppercase">Role</p>
          <p className="mt-1.5 text-sm font-medium text-mist">
            {project.role || "Full Stack Engineering"}
          </p>
        </div>
        <div className="rounded-xl border border-cyan-200/12 bg-[#040a12]/80 p-4">
          <p className="font-mono text-[11px] tracking-wider text-[#7e99ae] uppercase">Stack Nodes</p>
          <p className="mt-1.5 text-sm font-medium text-cyan-200">
            {project.technologies.length || 1} Core Modules
          </p>
        </div>
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-cyan-200/12 pt-4">
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="rounded-lg border border-cyan-200/15 bg-white/[0.04] px-3 py-1 font-mono text-xs text-cyan-100"
            >
              {tech}
            </span>
          ))}
        </div>
        <span className="font-mono text-xs text-[#8aa4b8]">
          No public screenshot disclosed
        </span>
      </div>
    </div>
  );
}

export function ProjectsSection({
  projects,
  kicker,
}: {
  projects: PortfolioProject[];
  kicker?: string;
}) {
  const [filter, setFilter] = useState<"featured" | "all">("featured");
  const [selectedSlug, setSelectedSlug] = useState<string>(() => {
    const firstWithMedia =
      projects.find((p) => p.featured && p.media) ||
      projects.find((p) => p.media) ||
      projects.find((p) => p.featured);
    return firstWithMedia?.slug || projects[0]?.slug || "";
  });
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const visibleList = useMemo(() => {
    if (filter === "featured") {
      const feat = projects.filter((p) => p.featured);
      return feat.length ? feat : projects.slice(0, 6);
    }
    return projects;
  }, [filter, projects]);

  const activeIndex = Math.max(
    0,
    visibleList.findIndex((p) => p.slug === selectedSlug)
  );
  const current = visibleList[activeIndex] ?? visibleList[0];

  function selectProject(slug: string, idx: number) {
    setSelectedSlug(slug);
    setUniverseProject(idx);
  }

  function step(delta: number) {
    if (!visibleList.length) return;
    const nextIdx = (activeIndex + delta + visibleList.length) % visibleList.length;
    selectProject(visibleList[nextIdx].slug, nextIdx);
  }

  if (!current) return null;

  const hasValidImage = Boolean(current.media && !brokenImages[current.slug]);
  const displayTitle = current.ogTitle && !current.title ? current.ogTitle : current.title;
  const displayDesc = current.description || current.ogDescription || current.tagline;

  return (
    <section
      id="projects"
      data-section="projects"
      className="relative py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.2em] text-cyan-300 uppercase">
              04 // {kicker || "Product Showcase"}
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.03] tracking-[-0.03em] text-mist sm:text-5xl">
              Production builds{" "}
              <span className="text-gradient">in spatial focus.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl border border-cyan-200/15 bg-[#06111d]/80 p-1">
              <button
                type="button"
                onClick={() => {
                  setFilter("featured");
                  const f = projects.filter((p) => p.featured);
                  if (f[0]) selectProject(f[0].slug, 0);
                }}
                className={`rounded-lg px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors ${
                  filter === "featured"
                    ? "bg-cyan-400/20 text-cyan-100"
                    : "text-[#8fa8bc] hover:text-mist"
                }`}
              >
                Featured ({projects.filter((p) => p.featured).length || projects.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`rounded-lg px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors ${
                  filter === "all"
                    ? "bg-cyan-400/20 text-cyan-100"
                    : "text-[#8fa8bc] hover:text-mist"
                }`}
              >
                All Published ({projects.length})
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous project"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-200/20 bg-[#06111d]/80 text-mist transition-colors hover:border-cyan-300/60"
              >
                <ArrowLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next project"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-200/20 bg-[#06111d]/80 text-mist transition-colors hover:border-cyan-300/60"
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Main Holographic Product Stage */}
        <div className="quantum-glass mt-10 overflow-hidden rounded-3xl p-5 sm:p-8 lg:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Large Visual Preview Frame */}
            <div className="lg:col-span-7">
              {hasValidImage ? (
                <div className="group relative overflow-hidden rounded-2xl border border-cyan-300/25 bg-[#040a12] shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
                  {/* Browser / System Header Bar */}
                  <div className="flex items-center justify-between border-b border-cyan-200/12 bg-[#07121e] px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <Monitor size={14} className="text-cyan-300" />
                      <span className="truncate font-mono text-xs text-[#9cb4c7]">
                        {current.ogUrl || current.demoUrl || current.slug}
                      </span>
                    </div>
                    <span className="rounded bg-cyan-400/12 px-2 py-0.5 font-mono text-[11px] text-cyan-200 uppercase">
                      {current.mediaSource === "og"
                        ? "OG Preview"
                        : current.mediaSource === "screenshot"
                          ? "Live Capture"
                          : "Verified Media"}
                    </span>
                  </div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#040910]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={current.media!}
                      alt={`${displayTitle} authentic preview`}
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [current.slug]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
              ) : (
                <ArchitectureViewport project={current} />
              )}
            </div>

            {/* Project Intelligence Readout */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full border border-cyan-300/35 bg-cyan-400/12 px-3 py-1 font-mono text-xs font-medium text-cyan-200 uppercase">
                    {current.industry || current.category}
                  </span>
                  {current.year && (
                    <span className="font-mono text-xs text-[#8ea9bd]">{current.year}</span>
                  )}
                  {current.clientName && (
                    <span className="font-mono text-xs text-violet-200">
                      · {current.clientName}
                    </span>
                  )}
                </div>

                <h3 className="mt-5 font-display text-3xl font-semibold tracking-[-0.02em] text-mist sm:text-4xl">
                  {displayTitle}
                </h3>

                {current.tagline && (
                  <p className="mt-3 text-base font-medium text-cyan-100/90">
                    {current.tagline}
                  </p>
                )}

                <p className="mt-4 text-sm leading-relaxed text-[#aec3d4] sm:text-base">
                  {displayDesc}
                </p>

                {current.technologies.length > 0 && (
                  <div className="mt-6">
                    <p className="font-mono text-[11px] tracking-[0.15em] text-[#7f9aad] uppercase">
                      Technology Stack
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {current.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-cyan-200/15 bg-[#061220] px-3 py-1.5 font-mono text-xs text-[#cbe3f3]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-cyan-200/12 pt-6">
                <a
                  href={`/projects/${current.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-300 px-5 py-3 text-sm font-semibold text-[#030a12] transition-transform hover:-translate-y-0.5"
                >
                  Open Case Study <ArrowUpRight size={16} />
                </a>

                {current.demoUrl && (
                  <a
                    href={current.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/35 bg-cyan-400/10 px-4 py-3 text-sm font-medium text-cyan-100 transition-colors hover:bg-cyan-400/20"
                  >
                    Live Website <ExternalLink size={15} />
                  </a>
                )}

                {current.githubUrl && (
                  <a
                    href={current.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/20 bg-white/[0.03] px-4 py-3 text-sm font-medium text-[#c5dbe9] transition-colors hover:border-cyan-300/50"
                  >
                    <Code2 size={15} /> Source
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Selector Strip */}
          <div className="mt-8 border-t border-cyan-200/12 pt-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] text-[#8ba5b9] uppercase">
                <Layers size={14} className="text-cyan-300" />
                Select System ({activeIndex + 1} / {visibleList.length})
              </span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {visibleList.map((proj, idx) => {
                const active = proj.slug === current.slug;
                return (
                  <button
                    key={proj.slug}
                    type="button"
                    onClick={() => selectProject(proj.slug, idx)}
                    className={`min-w-[210px] shrink-0 rounded-xl border p-3.5 text-left transition-all ${
                      active
                        ? "border-cyan-300/55 bg-cyan-400/14 text-mist"
                        : "border-cyan-200/12 bg-[#050d17]/80 text-[#96aebf] hover:border-cyan-200/30 hover:text-mist"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-cyan-300">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="truncate font-mono text-[11px] text-[#7c96aa]">
                        {proj.year || proj.category}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate font-display text-sm font-semibold">
                      {proj.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
