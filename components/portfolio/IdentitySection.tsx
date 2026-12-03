"use client";

import { useState } from "react";
import { MapPin, Terminal, Compass, Sparkles } from "lucide-react";

const TABS = [
  {
    id: "profile",
    label: "Engineering Profile",
    icon: Terminal,
    title: "Full-stack product execution from interface to database",
  },
  {
    id: "architecture",
    label: "Technical Breadth",
    icon: Compass,
    title: "Angular, React, Next.js, Node.js, PHP, Python & GIS",
  },
  {
    id: "growth",
    label: "Business Focus",
    icon: Sparkles,
    title: "Interfaces engineered for conversion, clarity, and speed",
  },
] as const;

export function IdentitySection({
  about,
  location,
  projectsCountLabel,
}: {
  about: string;
  location: string;
  projectsCountLabel: string;
}) {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]["id"]>("profile");

  return (
    <section
      id="identity"
      data-section="identity"
      className="relative py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Editorial Statement */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-semibold tracking-[0.2em] text-cyan-300 uppercase">
              02 // Identity & Practice
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.03] tracking-[-0.03em] text-mist sm:text-5xl">
              Architecture meets{" "}
              <span className="text-gradient">measurable utility.</span>
            </h2>

            <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-[#a8bfcf]">
              <span className="inline-flex items-center gap-2 rounded-lg border border-cyan-200/15 bg-[#071320]/80 px-3.5 py-2">
                <MapPin size={15} className="text-cyan-300" />
                {location || "Bangalore, India"}
              </span>
              <span className="inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-[#0b1325]/80 px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-violet-200">
                {projectsCountLabel || "100+"} Shipped Builds
              </span>
            </div>
          </div>

          {/* Right Interactive Identity Dossier */}
          <div className="lg:col-span-7">
            <div className="quantum-glass rounded-3xl p-6 sm:p-8 lg:p-10">
              <div
                role="tablist"
                aria-label="Identity facets"
                className="flex flex-wrap gap-2 border-b border-cyan-200/12 pb-5"
              >
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold tracking-[0.06em] uppercase transition-all ${
                        selected
                          ? "border border-cyan-300/45 bg-cyan-400/15 text-cyan-100"
                          : "border border-transparent bg-white/[0.03] text-[#96aebf] hover:border-cyan-200/20 hover:text-mist"
                      }`}
                    >
                      <Icon size={14} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div role="tabpanel" className="mt-6">
                {activeTab === "profile" && (
                  <div className="space-y-5">
                    <h3 className="font-display text-xl font-semibold text-mist sm:text-2xl">
                      {TABS[0].title}
                    </h3>
                    <p className="text-base leading-relaxed text-[#bdd0de] sm:text-[17px]">
                      {about ||
                        "I'm a Full Stack Developer based in Bangalore with 3+ years of experience building responsive, scalable web applications across frontend, backend, databases, and interactive GIS mapping."}
                    </p>
                  </div>
                )}

                {activeTab === "architecture" && (
                  <div className="space-y-5">
                    <h3 className="font-display text-xl font-semibold text-mist sm:text-2xl">
                      {TABS[1].title}
                    </h3>
                    <p className="text-base leading-relaxed text-[#bdd0de] sm:text-[17px]">
                      Every layer is engineered as a unified system: modern reactive UI with Angular, React.js, Next.js, and TypeScript; dependable server logic in Node.js, PHP, Python, and ASP.NET Core; relational and document storage with MySQL, SQL Server, and MongoDB; plus specialized spatial mapping with OpenLayers, GeoJSON, WMS, and WMTS.
                    </p>
                  </div>
                )}

                {activeTab === "growth" && (
                  <div className="space-y-5">
                    <h3 className="font-display text-xl font-semibold text-mist sm:text-2xl">
                      {TABS[2].title}
                    </h3>
                    <p className="text-base leading-relaxed text-[#bdd0de] sm:text-[17px]">
                      Software only succeeds when users understand and act on it. Alongside full-stack engineering, I build structured conversion pathways—pairing technical SEO, schema architecture, fast frontend optimization, and measurable analytics tracking with clean product interfaces.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
