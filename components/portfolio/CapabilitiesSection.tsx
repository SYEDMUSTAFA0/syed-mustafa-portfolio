"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Cpu } from "lucide-react";
import { setUniverseDiscipline } from "@/components/universe/universe-state";
import type { PortfolioSkill } from "./types";

type DisciplineDef = {
  id: string;
  label: string;
  shortLabel: string;
  summary: string;
  test: (skill: PortfolioSkill) => boolean;
};

const DISCIPLINES: DisciplineDef[] = [
  {
    id: "frontend",
    label: "Frontend engineering",
    shortLabel: "Frontend",
    summary:
      "Component-driven interfaces, state management, responsive design systems, and rendering performance across Angular, React.js, Next.js, and TypeScript.",
    test: (s) =>
      s.category === "Frontend" ||
      /Responsive Web Design|Cross-Browser|Frontend Optimization/i.test(s.name),
  },
  {
    id: "backend",
    label: "Backend development",
    shortLabel: "Backend",
    summary:
      "Server-side application logic, authentication flows, business rules, and multi-runtime service engineering in Node.js, PHP, Python, and ASP.NET Core.",
    test: (s) => s.category === "Backend",
  },
  {
    id: "architecture",
    label: "Full-stack architecture",
    shortLabel: "Architecture",
    summary:
      "End-to-end system modularization, Agile/Scrum delivery cycles, component-based architecture, and maintainable production codebases.",
    test: (s) =>
      s.category === "Methodologies" ||
      /Component-Based Architecture|SDLC|Git Workflow|Version Control/i.test(s.name),
  },
  {
    id: "data",
    label: "APIs and databases",
    shortLabel: "APIs & Data",
    summary:
      "Relational and document data modeling, query design, RESTful API integration, and contract verification across MySQL, SQL Server, and MongoDB.",
    test: (s) =>
      s.category === "Databases" || /REST APIs|Postman|API Testing/i.test(s.name),
  },
  {
    id: "cloud",
    label: "Cloud and deployment",
    shortLabel: "Cloud",
    summary:
      "Cloud infrastructure provisioning, hosting workflows, Git-backed release pipelines, and production deployment across AWS and GCP.",
    test: (s) => s.category === "Cloud" || /^Git$|^GitHub$|^VS Code$|^JIRA$/i.test(s.name),
  },
  {
    id: "creative",
    label: "UI/UX and creative tools",
    shortLabel: "UI / UX",
    summary:
      "Visual prototyping, interface hierarchy, wireframe-to-code fidelity, and interactive digital design using Figma, Adobe XD, and Canva.",
    test: (s) => s.category === "Tools" && /Figma|Canva|Adobe/i.test(s.name),
  },
  {
    id: "seo",
    label: "SEO and digital marketing",
    shortLabel: "SEO & Growth",
    summary:
      "Crawlable architecture, semantic HTML, structured JSON-LD Schema Markup, XML sitemaps, and search-led growth foundations.",
    test: (s) => /SEO|Schema|Sitemap/i.test(s.name),
  },
  {
    id: "gis",
    label: "GIS and mapping",
    shortLabel: "GIS & Maps",
    summary:
      "Interactive geospatial web applications rendering vector features, raster layers, and spatial services via OpenLayers, GeoJSON, WMS, and WMTS.",
    test: (s) => /OpenLayers|GeoJSON|WMS|WMTS/i.test(s.name),
  },
  {
    id: "ai",
    label: "AI integration and automation",
    shortLabel: "AI & Auto",
    summary:
      "Integrating language models, structured prompt pipelines, intelligent tooling, and workflow automation into practical web products.",
    test: (s) => /LLM|Prompt|Automation|AI Tooling/i.test(s.name),
  },
];

export function CapabilitiesSection({ skills }: { skills: PortfolioSkill[] }) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(0);

  const modules = useMemo(() => {
    return DISCIPLINES.map((d) => ({
      ...d,
      items: skills.filter(d.test),
    }));
  }, [skills]);

  const activeModule = selectedIdx !== null ? modules[selectedIdx] : null;

  function focusModule(idx: number | null) {
    setSelectedIdx(idx);
    setUniverseDiscipline(idx);
  }

  return (
    <section
      id="capabilities"
      data-section="capabilities"
      className="relative py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.2em] text-cyan-300 uppercase">
              05 // Capability Engine
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.03] tracking-[-0.03em] text-mist sm:text-5xl">
              Nine interconnected{" "}
              <span className="text-gradient">engineering disciplines.</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => focusModule(null)}
            className={`inline-flex items-center gap-2 self-start rounded-xl border px-4 py-2.5 text-xs font-semibold tracking-wider uppercase transition-colors lg:self-auto ${
              selectedIdx === null
                ? "border-cyan-300/50 bg-cyan-400/15 text-cyan-100"
                : "border-cyan-200/20 bg-[#06121f]/80 text-[#9db4c6] hover:border-cyan-300/45 hover:text-mist"
            }`}
          >
            <RotateCcw size={14} /> Full Capability Overview
          </button>
        </div>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-12">
          {/* Interactive Orbital System Schematic */}
          <div className="lg:col-span-6">
            <div className="quantum-glass relative overflow-hidden rounded-3xl p-5 sm:p-7">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-xs tracking-[0.14em] text-cyan-200 uppercase">
                  Interactive System Map
                </span>
                <span className="font-mono text-xs text-[#88a3b7]">
                  {selectedIdx === null
                    ? "All 9 Subsystems"
                    : `Focus: Module ${String(selectedIdx + 1).padStart(2, "0")}`}
                </span>
              </div>

              {/* Desktop / Tablet Radial Topology */}
              <div className="hidden sm:block">
                <svg viewBox="0 0 520 420" className="w-full" role="img" aria-label="9 engineering capability disciplines">
                  <circle
                    cx="260"
                    cy="210"
                    r="152"
                    fill="none"
                    stroke="rgba(56,232,255,0.18)"
                    strokeDasharray="6 6"
                  />
                  <circle
                    cx="260"
                    cy="210"
                    r="62"
                    fill="rgba(8,24,40,0.75)"
                    stroke="rgba(56,232,255,0.35)"
                  />
                  <text
                    x="260"
                    y="206"
                    textAnchor="middle"
                    fill="#eaf7ff"
                    fontSize="12"
                    fontWeight="600"
                  >
                    SYSTEM
                  </text>
                  <text
                    x="260"
                    y="224"
                    textAnchor="middle"
                    fill="#38e8ff"
                    fontSize="10"
                    letterSpacing="2"
                  >
                    CORE
                  </text>

                  {modules.map((mod, idx) => {
                    const angle = (-Math.PI / 2) + (idx / modules.length) * Math.PI * 2;
                    const cx = 260 + Math.cos(angle) * 152;
                    const cy = 210 + Math.sin(angle) * 152;
                    const active = selectedIdx === idx;
                    const labelX = 260 + Math.cos(angle) * 195;
                    const labelY = 210 + Math.sin(angle) * 188;
                    return (
                      <g
                        key={mod.id}
                        className="cursor-pointer"
                        onClick={() => focusModule(idx)}
                      >
                        <line
                          x1="260"
                          y1="210"
                          x2={cx}
                          y2={cy}
                          stroke={active ? "#38e8ff" : "rgba(148,172,192,0.22)"}
                          strokeWidth={active ? "2" : "1"}
                        />
                        <circle
                          cx={cx}
                          cy={cy}
                          r={active ? 18 : 13}
                          fill={active ? "#38e8ff" : "#081726"}
                          stroke={active ? "#eaf7ff" : "rgba(56,232,255,0.45)"}
                          strokeWidth="1.6"
                        />
                        <text
                          x={cx}
                          y={cy + 4}
                          textAnchor="middle"
                          fill={active ? "#03070c" : "#cfe9f7"}
                          fontSize="10"
                          fontWeight="700"
                        >
                          {idx + 1}
                        </text>
                        <text
                          x={labelX}
                          y={labelY + 4}
                          textAnchor={
                            Math.cos(angle) > 0.28
                              ? "start"
                              : Math.cos(angle) < -0.28
                                ? "end"
                                : "middle"
                          }
                          fill={active ? "#67f0ff" : "#9db5c8"}
                          fontSize="11.5"
                          fontWeight={active ? "600" : "500"}
                        >
                          {mod.shortLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Interactive Discipline Selector Buttons (Always accessible on mobile & keyboard) */}
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {modules.map((mod, idx) => {
                  const active = selectedIdx === idx;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => focusModule(idx)}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all ${
                        active
                          ? "border-cyan-300/60 bg-cyan-400/15 text-cyan-100"
                          : "border-cyan-200/12 bg-[#050d17]/75 text-[#9cb4c7] hover:border-cyan-200/35 hover:text-mist"
                      }`}
                    >
                      <span className="font-mono text-[11px] text-cyan-300">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="truncate">{mod.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Discipline Inspection Panel */}
          <div className="lg:col-span-6">
            <div className="quantum-glass rounded-3xl p-6 sm:p-8 lg:p-10">
              {activeModule ? (
                <>
                  <div className="flex items-center justify-between border-b border-cyan-200/12 pb-4">
                    <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-cyan-200 uppercase">
                      <Cpu size={15} className="text-cyan-300" />
                      {`Module ${String((selectedIdx ?? 0) + 1).padStart(2, "0")} // Active`}
                    </span>
                    <span className="font-mono text-xs text-[#89a3b6]">
                      {activeModule.items.length} Verified Technologies
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-2xl font-semibold text-mist sm:text-3xl">
                    {activeModule.label}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-[#bdd0de]">
                    {activeModule.summary}
                  </p>

                  <div className="mt-8">
                    <p className="font-mono text-xs tracking-[0.15em] text-[#839eb3] uppercase">
                      Technologies & Practices in Inventory
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {activeModule.items.map((skill) => (
                        <span
                          key={skill.name}
                          className="rounded-xl border border-cyan-300/25 bg-[#071626] px-4 py-2 text-sm font-medium text-mist"
                        >
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between border-b border-cyan-200/12 pb-4">
                    <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-cyan-200 uppercase">
                      <Cpu size={15} className="text-cyan-300" />
                      Full Capability Overview
                    </span>
                    <span className="font-mono text-xs text-[#89a3b7]">
                      {skills.length} Total Capabilities
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-2xl font-semibold text-mist sm:text-3xl">
                    Complete Full-Stack & Spatial Engineering Inventory
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-[#bdd0de]">
                    Select any of the 9 modules on the left to focus the 3D observatory on that subsystem and inspect its specific technology stack.
                  </p>

                  <div className="mt-7 grid gap-3 sm:grid-cols-2">
                    {modules.map((mod, idx) => (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => focusModule(idx)}
                        className="rounded-xl border border-cyan-200/12 bg-[#06111e]/80 p-3.5 text-left transition-colors hover:border-cyan-300/45"
                      >
                        <span className="font-mono text-[11px] text-cyan-300">
                          {String(idx + 1).padStart(2, "0")} · {mod.items.length} tools
                        </span>
                        <p className="mt-1 font-display text-sm font-semibold text-mist">
                          {mod.label}
                        </p>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
