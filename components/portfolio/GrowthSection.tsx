"use client";

import { useMemo, useState } from "react";
import { ArrowRight, TrendingUp } from "lucide-react";
import { setUniverseGrowthStage } from "@/components/universe/universe-state";
import type { PortfolioMarketing } from "./types";

const STAGES = [
  {
    id: "audience",
    label: "Audience",
    role: "Intent & market segmentation",
    description:
      "Structuring messaging, search intent mapping, and audience alignment before a single pixel or ad impression is served.",
    keywords: /SEO|Local|Audience|Location/i,
  },
  {
    id: "traffic",
    label: "Traffic",
    role: "Search & paid acquisition channels",
    description:
      "Driving qualified visitors through Technical SEO, Programmatic SEO, Schema Markup, Google Ads, and Meta Ads destination architecture.",
    keywords: /Programmatic|Technical SEO|On-page|Schema|XML|Meta Ads|Google Ads/i,
  },
  {
    id: "landing",
    label: "Landing Page",
    role: "High-speed message-matched destinations",
    description:
      "Engineering fast, responsive campaign landing pages and sales-focused websites that preserve continuity from ad or search result.",
    keywords: /Landing|Sales-focused|Ad-to-landing|Architecture|Metadata/i,
  },
  {
    id: "capture",
    label: "Lead Capture",
    role: "Frictionless enquiry & qualification flows",
    description:
      "Designing validated lead forms, multi-step qualification flows, and direct CRM enquiry pipelines engineered to minimize drop-off.",
    keywords: /Lead|Form|Enquiry|CTA|Call-to-action/i,
  },
  {
    id: "conversion",
    label: "Conversion",
    role: "Checkout, UX & funnel optimization",
    description:
      "Refining product catalogs, cart & checkout UX, mobile shopping performance, and conversion event tracking.",
    keywords: /Conversion|Checkout|E-commerce|Product|Funnel|Mobile/i,
  },
  {
    id: "sales",
    label: "Sales",
    role: "Revenue-aligned web systems",
    description:
      "Connecting customer intent directly to booked consultations, qualified pipeline enquiries, and completed digital orders.",
    keywords: /Sales|E-commerce website|Workflow|Promotional/i,
  },
  {
    id: "growth",
    label: "Growth",
    role: "Analytics, attribution & iteration",
    description:
      "Wiring Google Analytics, Google Tag Manager, UTM attribution, and event measurement so every product iteration is grounded in real behavior.",
    keywords: /Analytics|Tag Manager|Tracking|Measurement|Campaign/i,
  },
] as const;

export function GrowthSection({ marketing }: { marketing: PortfolioMarketing[] }) {
  const [stageIdx, setStageIdx] = useState(0);
  const current = STAGES[stageIdx];

  const matchedServices = useMemo(() => {
    const filtered = marketing.filter(
      (m) => current.keywords.test(m.name) || current.keywords.test(m.category)
    );
    return filtered.length ? filtered : marketing.slice(0, 6);
  }, [current, marketing]);

  function selectStage(idx: number) {
    setStageIdx(idx);
    setUniverseGrowthStage(idx);
  }

  return (
    <section
      id="growth"
      data-section="growth"
      className="relative py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.2em] text-cyan-300 uppercase">
              06 // Digital Growth Intelligence
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.03] tracking-[-0.03em] text-mist sm:text-5xl">
              From signal to sale,{" "}
              <span className="text-gradient">engineered as one system.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#9cb4c7] sm:text-base">
            Explore each stage of the acquisition and conversion pipeline to see the technical and marketing capabilities powering business growth.
          </p>
        </div>

        {/* Interactive 7-Stage Connected Pipeline */}
        <div className="quantum-glass mt-12 rounded-3xl p-6 sm:p-8 lg:p-10">
          <div className="grid gap-3 md:grid-cols-7">
            {STAGES.map((stage, idx) => {
              const active = idx === stageIdx;
              const passed = idx <= stageIdx;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => selectStage(idx)}
                  className={`group relative flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                    active
                      ? "border-cyan-300/60 bg-cyan-400/16 text-mist shadow-[0_0_24px_rgba(56,232,255,0.12)]"
                      : passed
                        ? "border-cyan-300/25 bg-[#071625]/85 text-[#cbe3f3]"
                        : "border-cyan-200/12 bg-[#050d17]/75 text-[#8ea7ba] hover:border-cyan-200/30 hover:text-mist"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-cyan-300">
                      0{idx + 1}
                    </span>
                    {idx < STAGES.length - 1 && (
                      <ArrowRight
                        size={13}
                        className={`hidden md:block ${
                          passed ? "text-cyan-300" : "text-[#4e687c]"
                        }`}
                      />
                    )}
                  </div>
                  <p className="mt-5 font-display text-base font-semibold">
                    {stage.label}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Stage Telemetry & Connected Capabilities */}
          <div className="mt-8 grid items-start gap-8 border-t border-cyan-200/12 pt-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.15em] text-cyan-200 uppercase">
                <TrendingUp size={15} className="text-cyan-300" />
                {`Stage 0${stageIdx + 1} // ${current.role}`}
              </span>
              <h3 className="mt-3 font-display text-2xl font-semibold text-mist sm:text-3xl">
                {current.label}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-[#bdd0de]">
                {current.description}
              </p>
            </div>

            <div className="lg:col-span-7">
              <p className="font-mono text-xs tracking-[0.15em] text-[#849eb3] uppercase">
                Active Capabilities at This Stage
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {matchedServices.slice(0, 6).map((srv) => (
                  <div
                    key={srv.id}
                    className="rounded-xl border border-cyan-200/14 bg-[#050e19]/85 p-4"
                  >
                    <p className="font-mono text-[11px] tracking-wider text-violet-200 uppercase">
                      {srv.category}
                    </p>
                    <p className="mt-1 font-display text-sm font-semibold text-mist">
                      {srv.name}
                    </p>
                    {srv.description && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#94acc0]">
                        {srv.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
