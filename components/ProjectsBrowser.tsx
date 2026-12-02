"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ExternalLink, Search, Star } from "lucide-react";
import { GithubIcon } from "./BrandIcons";
import { cn, parseJsonArray } from "@/lib/utils";

export type BrowserProject = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  industry: string;
  clientName: string;
  year: string;
  technologies: string;
  featured: boolean;
  completionStatus: string;
  githubUrl: string;
  demoUrl: string;
  thumbnail: string;
};

export function ProjectsBrowser({ projects }: { projects: BrowserProject[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [tech, setTech] = useState("All");

  const categories = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
      if (p.industry) set.add(p.industry);
    });
    return ["All", ...Array.from(set)];
  }, [projects]);
  const techs = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => parseJsonArray(p.technologies).forEach((t) => set.add(t)));
    return ["All", ...Array.from(set).sort()];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== "All" && p.category !== category && p.industry !== category) return false;
      if (tech !== "All" && !parseJsonArray(p.technologies).includes(tech)) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.tagline} ${p.description} ${p.category} ${p.technologies}`.toLowerCase();
      return hay.includes(q);
    });
  }, [projects, query, category, tech]);

  return (
    <div>
      {/* Controls */}
      <div className="mb-10 flex flex-col gap-4">
        <div className="relative max-w-md">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-fog" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, technologies…"
            className="w-full rounded-full border border-line bg-panel/60 py-3 pl-11 pr-4 text-sm text-mist placeholder:text-fog/60 focus:border-electric focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-xs transition-colors",
                category === c
                  ? "border-iris bg-iris/15 text-mist"
                  : "border-line text-fog hover:border-electric hover:text-mist"
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs uppercase tracking-wider text-fog/60">Tech:</span>
          {techs.slice(0, 14).map((t) => (
            <button
              key={t}
              onClick={() => setTech(t)}
              className={cn(
                "rounded-md border px-2.5 py-1 text-[11px] transition-colors",
                tech === t
                  ? "border-electric bg-electric/15 text-mist"
                  : "border-line/60 text-fog/80 hover:border-electric/60 hover:text-mist"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="card-surface rounded-2xl p-16 text-center text-fog">
          <p className="font-display text-xl text-mist">No projects match your filters</p>
          <p className="mt-2 text-sm">Try a different search term or clear the filters.</p>
          <button
            onClick={() => { setQuery(""); setCategory("All"); setTech("All"); }}
            className="mt-6 rounded-full border border-line px-5 py-2 text-sm text-mist hover:border-electric"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}

function ProjectCard({ project: p }: { project: BrowserProject }) {
  const techList = parseJsonArray(p.technologies);
  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group card-surface relative flex flex-col overflow-hidden rounded-2xl transition-colors hover:border-electric/40"
    >
      <a href={`/projects/${p.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-panel">
          {p.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.thumbnail}
              alt={p.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-electric/10 via-panel to-iris/10">
              <span className="font-display text-5xl font-bold text-white/10 transition-colors group-hover:text-white/20">
                {p.title.charAt(0)}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
          <div className="absolute left-4 top-4 flex items-center gap-2">
            {p.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-iris/20 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-iris backdrop-blur">
                <Star size={10} fill="currentColor" /> Featured
              </span>
            )}
            <span className="rounded-full bg-ink/60 px-2.5 py-1 text-[10px] uppercase tracking-wider text-fog backdrop-blur">
              {p.industry || p.category}
            </span>
          </div>
          <div className="absolute bottom-4 right-4 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white backdrop-blur">
              View case <ArrowUpRight size={12} />
            </span>
          </div>
        </div>
      </a>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1 flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-semibold text-mist">{p.title}</h3>
          <div className="flex shrink-0 items-center gap-2">
            {p.clientName && (
              <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-fog/80">{p.clientName}</span>
            )}
            {p.year && <span className="text-xs text-fog/70">{p.year}</span>}
          </div>
        </div>
        <p className="mb-4 text-sm leading-relaxed text-fog">{p.tagline}</p>

        <div className="mb-4 flex flex-wrap gap-1.5">
          {techList.slice(0, 5).map((t) => (
            <span key={t} className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-fog">
              {t}
            </span>
          ))}
          {techList.length > 5 && (
            <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-fog">
              +{techList.length - 5}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-line/60 pt-4">
          <span className="text-[11px] uppercase tracking-wider text-fog/60">
            {p.completionStatus}
          </span>
          <div className="flex items-center gap-2">
            {p.githubUrl && (
              <a
                href={p.githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${p.title} on GitHub`}
                className="rounded-full border border-line p-2 text-fog transition-colors hover:border-electric hover:text-mist"
                onClick={(e) => e.stopPropagation()}
              >
                <GithubIcon className="h-3.5 w-3.5" />
              </a>
            )}
            {p.demoUrl && (
              <a
                href={p.demoUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${p.title} live demo`}
                className="rounded-full border border-line p-2 text-fog transition-colors hover:border-glow hover:text-glow"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
