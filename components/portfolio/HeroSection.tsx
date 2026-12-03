"use client";

import { ArrowDown, ArrowUpRight, Cpu, Layers } from "lucide-react";

export function HeroSection({
  name,
  tagline,
  subtitle,
  location,
  primaryCta,
  secondaryCta,
  projectsCountLabel,
}: {
  name: string;
  tagline: string;
  subtitle: string;
  location: string;
  primaryCta: string;
  secondaryCta: string;
  projectsCountLabel: string;
}) {
  return (
    <section
      id="hero"
      data-section="hero"
      className="relative flex min-h-svh flex-col justify-between pb-10 pt-28 lg:pb-14 lg:pt-32"
    >
      <div className="mx-auto my-auto w-full max-w-[1360px] px-5 sm:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Editorial Composition — right side stays completely open for the 3D AI Humanoid */}
          <div className="lg:col-span-7 xl:col-span-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-300/25 bg-[#06121f]/80 px-4 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.85)]" />
              <span className="font-mono text-xs font-medium tracking-[0.14em] text-cyan-200 uppercase">
                {name} · {location || "Bangalore, India"}
              </span>
            </div>

            <p className="mt-6 font-mono text-xs font-semibold tracking-[0.15em] text-cyan-300/95 uppercase sm:text-sm">
              Full-Stack Developer | Creative UI Engineer | Digital Growth Specialist
            </p>

            <h1 className="mt-4 font-display text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.035em] text-mist sm:text-6xl xl:text-[4.5rem]">
              Intelligent digital systems{" "}
              <span className="text-gradient">built for real scale.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#c2d4e2] sm:text-lg">
              {subtitle ||
                "Engineering responsive web platforms, immersive interactive interfaces, and conversion-focused digital growth architectures."}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#projects"
                className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-300 px-6 py-3.5 text-sm font-semibold text-[#030a12] shadow-[0_12px_32px_rgba(56,232,255,0.22)] transition-transform hover:-translate-y-0.5"
              >
                {primaryCta || "Explore Showcase"} <ArrowUpRight size={17} />
              </a>
              <a
                href="#capabilities"
                className="inline-flex items-center gap-2.5 rounded-xl border border-cyan-200/25 bg-[#071320]/80 px-6 py-3.5 text-sm font-medium text-mist backdrop-blur-md transition-colors hover:border-cyan-300/60 hover:bg-[#0b1d30]"
              >
                <Cpu size={16} className="text-cyan-300" /> Capability Engine
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-3 py-3 text-sm font-medium text-[#a9c0d1] transition-colors hover:text-cyan-200"
              >
                {secondaryCta || "Start a Conversation"}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Spatial Positioning Strip */}
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8">
        <div className="quantum-glass-subtle flex flex-col justify-between gap-4 rounded-2xl px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] text-cyan-200 uppercase">
              <Layers size={14} className="text-violet-300" />
              {projectsCountLabel || "100+"} Projects Across Industries
            </span>
            <span className="hidden h-4 w-px bg-cyan-200/15 sm:inline-block" />
            <span className="text-sm text-[#9db5c7]">
              {tagline || "Building Digital Experiences That Move Businesses Forward."}
            </span>
          </div>
          <a
            href="#identity"
            className="inline-flex shrink-0 items-center gap-2 font-mono text-xs font-medium tracking-[0.14em] text-cyan-200 uppercase hover:text-white"
          >
            Explore System <ArrowDown size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
