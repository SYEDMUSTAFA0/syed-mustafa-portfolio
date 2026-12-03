"use client";

import { Briefcase } from "lucide-react";
import type { PortfolioExperience } from "./types";

export function ExperienceSection({
  experience,
}: {
  experience: PortfolioExperience[];
}) {
  if (!experience.length) return null;

  return (
    <section
      id="experience"
      data-section="experience"
      className="relative py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold tracking-[0.2em] text-cyan-300 uppercase">
            08 // Professional Journey
          </p>
          <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.03] tracking-[-0.03em] text-mist sm:text-5xl">
            Production milestones{" "}
            <span className="text-gradient">in engineering teams.</span>
          </h2>
        </div>

        <div className="mt-12 space-y-6">
          {experience.map((item) => {
            const points = item.description
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean);
            return (
              <article
                key={item.id}
                className="quantum-glass rounded-3xl p-6 sm:p-8"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-cyan-200/12 pb-5 sm:flex-row sm:items-center">
                  <div>
                    <div className="inline-flex items-center gap-2 font-mono text-xs text-cyan-300 uppercase">
                      <Briefcase size={14} />
                      {item.startDate} — {item.current ? "Present" : item.endDate}
                      {item.location ? ` · ${item.location}` : ""}
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-mist">
                      {item.role}
                    </h3>
                    <p className="mt-1 text-base text-[#a4bccf]">{item.company}</p>
                  </div>

                  {item.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-2 sm:max-w-md sm:justify-end">
                      {item.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-cyan-200/15 bg-[#061220] px-2.5 py-1 font-mono text-xs text-[#cbe3f3]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {points.length > 0 && (
                  <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                    {points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#b2c7d7]">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
