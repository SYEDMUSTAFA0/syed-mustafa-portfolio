"use client";

import { Award, BookOpen } from "lucide-react";
import type { PortfolioCertification, PortfolioEducation } from "./types";

export function KnowledgeSection({
  education,
  certifications,
}: {
  education: PortfolioEducation[];
  certifications: PortfolioCertification[];
}) {
  return (
    <section
      id="knowledge"
      data-section="knowledge"
      className="relative py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold tracking-[0.2em] text-cyan-300 uppercase">
            07 // Knowledge Archive
          </p>
          <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.03] tracking-[-0.03em] text-mist sm:text-5xl">
            Academic foundation &{" "}
            <span className="text-gradient">verified credentials.</span>
          </h2>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Primary Academic Credential Monolith */}
          <div className="lg:col-span-5">
            <div className="quantum-glass flex h-full flex-col justify-between rounded-3xl p-7 sm:p-9">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-cyan-200 uppercase">
                  <BookOpen size={15} className="text-cyan-300" />
                  Academic Foundation
                </span>

                <div className="mt-8 space-y-8">
                  {education.map((edu) => (
                    <article key={edu.id} className="border-l-2 border-cyan-300/50 pl-5">
                      {edu.period && (
                        <time className="font-mono text-xs tracking-wider text-cyan-300 uppercase">
                          {edu.period}
                        </time>
                      )}
                      <h3 className="mt-2 font-display text-2xl font-semibold text-mist sm:text-3xl">
                        {edu.degree}
                      </h3>
                      {edu.institution && (
                        <p className="mt-2 text-base text-[#b5cad9]">{edu.institution}</p>
                      )}
                      {edu.description && (
                        <p className="mt-3 text-sm leading-relaxed text-[#90a8bb]">
                          {edu.description}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </div>

              <div className="mt-8 border-t border-cyan-200/12 pt-4 font-mono text-xs text-[#809bb0]">
                Archive verified against portfolio CMS records
              </div>
            </div>
          </div>

          {/* Specialized Certifications Archive */}
          <div className="lg:col-span-7">
            <div className="quantum-glass rounded-3xl p-7 sm:p-9">
              <div className="flex items-center justify-between border-b border-cyan-200/12 pb-4">
                <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-violet-200 uppercase">
                  <Award size={15} className="text-violet-300" />
                  Certifications & Specialized Training
                </span>
                <span className="font-mono text-xs text-[#849eb3]">
                  {certifications.length} Entries
                </span>
              </div>

              <div className="mt-4 divide-y divide-cyan-200/10">
                {certifications.map((cert, idx) => (
                  <article
                    key={cert.id}
                    className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-4">
                      <span className="mt-1 font-mono text-xs text-cyan-300">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-semibold text-mist sm:text-xl">
                          {cert.title}
                        </h3>
                        {cert.issuer && (
                          <p className="mt-1 text-sm text-[#9bb3c6]">{cert.issuer}</p>
                        )}
                      </div>
                    </div>
                    {cert.year && (
                      <time className="self-start rounded-lg border border-cyan-200/15 bg-[#061220] px-3 py-1 font-mono text-xs text-cyan-200 sm:self-center">
                        {cert.year}
                      </time>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
