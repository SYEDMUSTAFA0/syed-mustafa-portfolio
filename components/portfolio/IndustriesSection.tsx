"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Globe2, Layers } from "lucide-react";
import { setUniverseIndustry } from "@/components/universe/universe-state";
import type { PortfolioIndustry, PortfolioProject } from "./types";

function IndustryBlueprint({ slug, index }: { slug: string; index: number }) {
  const accent = index % 3 === 1 ? "#8b7bff" : "#38e8ff";

  if (slug.includes("ecommerce") || slug.includes("marketplace")) {
    return (
      <svg viewBox="0 0 420 220" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`g-${index}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
            <stop offset="100%" stopColor="#091828" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <rect x="28" y="34" width="110" height="152" rx="10" fill={`url(#g-${index})`} stroke={accent} strokeOpacity="0.35" />
        <rect x="155" y="34" width="110" height="70" rx="10" fill="rgba(16,38,58,0.45)" stroke="#7dd3fc" strokeOpacity="0.25" />
        <rect x="155" y="116" width="110" height="70" rx="10" fill="rgba(16,38,58,0.45)" stroke="#7dd3fc" strokeOpacity="0.25" />
        <rect x="282" y="34" width="110" height="152" rx="10" fill="rgba(16,38,58,0.3)" stroke={accent} strokeOpacity="0.4" />
        <path d="M138 110 H155 M265 69 H282 M265 151 H282" stroke={accent} strokeWidth="1.6" strokeDasharray="4 4" />
        <circle cx="337" cy="110" r="24" fill="none" stroke={accent} strokeWidth="1.5" />
        <path d="M327 110 l7 7 l14 -14" fill="none" stroke="#eaf7ff" strokeWidth="2" />
      </svg>
    );
  }

  if (slug.includes("travel") || slug.includes("booking")) {
    return (
      <svg viewBox="0 0 420 220" className="h-full w-full" aria-hidden="true">
        <path d="M40 165 Q 210 25 380 140" fill="none" stroke={accent} strokeWidth="1.8" strokeDasharray="6 4" />
        <path d="M70 180 Q 220 75 350 175" fill="none" stroke="#8b7bff" strokeOpacity="0.55" strokeWidth="1.3" />
        <circle cx="40" cy="165" r="6" fill={accent} />
        <circle cx="210" cy="84" r="9" fill="none" stroke="#eaf7ff" strokeWidth="1.6" />
        <circle cx="210" cy="84" r="3" fill={accent} />
        <circle cx="380" cy="140" r="6" fill="#8b7bff" />
        <line x1="25" y1="188" x2="395" y2="188" stroke="rgba(148,172,192,0.22)" />
      </svg>
    );
  }

  if (slug.includes("banking") || slug.includes("financial")) {
    return (
      <svg viewBox="0 0 420 220" className="h-full w-full" aria-hidden="true">
        {[58, 96, 134, 172].map((y) => (
          <line key={y} x1="32" y1={y} x2="388" y2={y} stroke="rgba(148,172,192,0.12)" />
        ))}
        <polyline
          points="36,162 96,138 148,144 210,98 272,110 330,66 384,54"
          fill="none"
          stroke={accent}
          strokeWidth="2.2"
        />
        {[
          [96, 138],
          [210, 98],
          [330, 66],
          [384, 54],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4.5" fill="#03070c" stroke={accent} strokeWidth="2" />
        ))}
      </svg>
    );
  }

  if (slug.includes("real-estate") || slug.includes("civic")) {
    return (
      <svg viewBox="0 0 420 220" className="h-full w-full" aria-hidden="true">
        <polygon points="70,180 70,90 140,56 210,90 210,180" fill="rgba(56,232,255,0.08)" stroke={accent} strokeOpacity="0.55" />
        <polygon points="180,180 180,68 265,36 350,68 350,180" fill="rgba(139,123,255,0.09)" stroke="#8b7bff" strokeOpacity="0.55" />
        <line x1="140" y1="56" x2="140" y2="180" stroke={accent} strokeOpacity="0.3" />
        <line x1="265" y1="36" x2="265" y2="180" stroke="#8b7bff" strokeOpacity="0.3" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 420 220" className="h-full w-full" aria-hidden="true">
      <circle cx="210" cy="110" r="76" fill="none" stroke={accent} strokeOpacity="0.28" strokeDasharray="8 6" />
      <circle cx="210" cy="110" r="46" fill="rgba(56,232,255,0.08)" stroke={accent} strokeOpacity="0.55" />
      <circle cx="210" cy="110" r="14" fill={accent} fillOpacity="0.7" />
      {[0, 60, 120, 180, 240, 300].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x2 = 210 + Math.cos(rad) * 96;
        const y2 = 110 + Math.sin(rad) * 76;
        return (
          <g key={deg}>
            <line x1="210" y1="110" x2={x2} y2={y2} stroke={accent} strokeOpacity="0.22" />
            <circle cx={x2} cy={y2} r="4" fill="#eaf7ff" fillOpacity="0.75" />
          </g>
        );
      })}
    </svg>
  );
}

export function IndustriesSection({
  industries,
  projects,
}: {
  industries: PortfolioIndustry[];
  projects: PortfolioProject[];
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const worlds = useMemo(
    () =>
      industries.length
        ? industries
        : [
            {
              name: "E-commerce & Online Retail",
              slug: "ecommerce-retail",
              description:
                "Online stores, product catalogs, carts and checkout experiences built for conversion.",
            },
          ],
    [industries]
  );

  const current = worlds[selectedIdx] ?? worlds[0];

  const matchingProjects = useMemo(() => {
    const key = current.name.toLowerCase();
    return projects.filter((p) => {
      const ind = (p.industry || "").toLowerCase();
      const cat = (p.category || "").toLowerCase();
      return (
        ind === key ||
        ind.includes(key.split(" ")[0]) ||
        (key.includes("travel") && cat.includes("travel")) ||
        (key.includes("education") && cat.includes("education")) ||
        (key.includes("banking") && cat.includes("fintech")) ||
        (key.includes("civic") && cat.includes("civic"))
      );
    });
  }, [current.name, projects]);

  function selectWorld(index: number) {
    setSelectedIdx(index);
    setUniverseIndustry(index);
  }

  return (
    <section
      id="industries"
      data-section="industries"
      className="relative py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.2em] text-cyan-300 uppercase">
              03 // Digital Worlds
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.03] tracking-[-0.03em] text-mist sm:text-5xl">
              Domain environments{" "}
              <span className="text-gradient">shaped by industry.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#9cb4c7] sm:text-base">
            Select an industry sector to inspect its architectural pattern and connected platforms built in production.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Sector Navigation List */}
          <div className="lg:col-span-6">
            <div
              role="listbox"
              aria-label="Industries"
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
            >
              {worlds.map((world, idx) => {
                const active = idx === selectedIdx;
                return (
                  <button
                    key={world.slug || world.name}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => selectWorld(idx)}
                    className={`group flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                      active
                        ? "border-cyan-300/50 bg-cyan-400/12 text-mist shadow-[0_0_24px_rgba(56,232,255,0.09)]"
                        : "border-cyan-200/10 bg-[#06111d]/70 text-[#9db4c6] hover:border-cyan-200/30 hover:text-mist"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono text-xs ${
                          active ? "text-cyan-300" : "text-[#6c869a]"
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm font-medium">{world.name}</span>
                    </div>
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-colors ${
                        active ? "bg-cyan-300" : "bg-white/15 group-hover:bg-cyan-300/50"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Sector World Stage */}
          <div className="lg:col-span-6">
            <div className="quantum-glass flex h-full flex-col justify-between rounded-3xl p-6 sm:p-8 lg:p-10">
              <div>
                <div className="flex items-center justify-between border-b border-cyan-200/12 pb-4">
                  <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-cyan-200 uppercase">
                    <Globe2 size={15} className="text-cyan-300" />
                    Sector_{String(selectedIdx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-xs text-[#89a3b6]">
                    {matchingProjects.length}{" "}
                    {matchingProjects.length === 1 ? "Connected Build" : "Connected Builds"}
                  </span>
                </div>

                {/* Bespoke Sector Environment Schematic */}
                <div className="mt-6 h-48 overflow-hidden rounded-2xl border border-cyan-200/12 bg-[#040b13]/90 p-4 sm:h-56">
                  <IndustryBlueprint slug={current.slug} index={selectedIdx} />
                </div>

                <h3 className="mt-7 font-display text-2xl font-semibold text-mist sm:text-3xl">
                  {current.name}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[#bdd0de]">
                  {current.description}
                </p>
              </div>

              {/* Matching CMS Projects for this Industry */}
              <div className="mt-8 border-t border-cyan-200/12 pt-6">
                <p className="flex items-center gap-2 font-mono text-xs tracking-[0.15em] text-[#8ea9bd] uppercase">
                  <Layers size={14} className="text-violet-300" />
                  Relevant Published Systems
                </p>
                {matchingProjects.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-3">
                    {matchingProjects.map((proj) => (
                      <a
                        key={proj.slug}
                        href={`/projects/${proj.slug}`}
                        className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/25 bg-cyan-400/8 px-4 py-2.5 text-sm font-medium text-cyan-100 transition-colors hover:border-cyan-300/60 hover:bg-cyan-400/15"
                      >
                        {proj.title}
                        <ArrowUpRight size={15} />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-[#87a0b4]">
                    Experience delivered across client engagements in this domain. Featured public case studies are curated in the Showcase below.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
