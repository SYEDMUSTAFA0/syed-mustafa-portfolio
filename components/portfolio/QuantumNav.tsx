"use client";

import { useEffect, useState } from "react";
import { Menu, X, FileText } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/BrandIcons";
import type { UniverseSectionId } from "@/components/universe/universe-state";

type NavItem = {
  id: UniverseSectionId;
  href: string;
  label: string;
};

const BASE_NAV: NavItem[] = [
  { id: "hero", href: "#hero", label: "Core" },
  { id: "identity", href: "#identity", label: "Identity" },
  { id: "industries", href: "#industries", label: "Worlds" },
  { id: "projects", href: "#projects", label: "Projects" },
  { id: "capabilities", href: "#capabilities", label: "Capabilities" },
  { id: "growth", href: "#growth", label: "Growth" },
  { id: "knowledge", href: "#knowledge", label: "Archive" },
  { id: "contact", href: "#contact", label: "Contact" },
];

export function QuantumNav({
  activeSection,
  siteName,
  githubUrl,
  linkedinUrl,
  resumeUrl,
  showExperience,
}: {
  activeSection: UniverseSectionId;
  siteName: string;
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl: string;
  showExperience: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const items = showExperience
    ? [
        ...BASE_NAV.slice(0, 7),
        { id: "experience" as UniverseSectionId, href: "#experience", label: "Journey" },
        BASE_NAV[7],
      ]
    : BASE_NAV;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-cyan-200/12 bg-[#03070c]/85 backdrop-blur-xl"
          : "border-b border-transparent bg-gradient-to-b from-[#03070c]/80 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-[1360px] items-center justify-between px-5 sm:px-8">
        <a
          href="#hero"
          aria-label={`${siteName} home`}
          className="group inline-flex shrink-0 items-center gap-3 whitespace-nowrap focus:outline-none"
        >
          <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-300/30 bg-cyan-400/10">
            <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(56,232,255,0.85)]" />
          </span>
          <span className="font-display text-sm font-semibold tracking-[0.14em] text-mist uppercase">
            {siteName}
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-1 xl:flex">
          {items.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={active ? "location" : undefined}
                className={`relative rounded-lg px-3 py-2 text-xs font-medium tracking-[0.08em] uppercase transition-colors ${
                  active
                    ? "text-cyan-200"
                    : "text-[#9cb4c7] hover:text-mist"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-cyan-400 to-violet-400" />
                )}
              </a>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 xl:flex">
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-200/15 bg-white/[0.03] text-[#9cb4c7] transition-colors hover:border-cyan-300/50 hover:text-mist"
            >
              <GithubIcon className="h-4 w-4" />
            </a>
          )}
          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-200/15 bg-white/[0.03] text-[#9cb4c7] transition-colors hover:border-cyan-300/50 hover:text-mist"
            >
              <LinkedinIcon className="h-4 w-4" />
            </a>
          )}
          {resumeUrl && (
            <a
              href={resumeUrl}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-cyan-300/40 bg-cyan-400/12 px-3.5 text-xs font-semibold tracking-[0.08em] text-cyan-100 uppercase transition-colors hover:bg-cyan-400/20"
            >
              <FileText size={14} /> Resume
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-200/20 bg-[#07111c]/80 text-mist xl:hidden"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-cyan-200/12 bg-[#040a11]/95 px-5 pb-6 pt-3 backdrop-blur-2xl xl:hidden">
          <nav aria-label="Mobile navigation" className="grid gap-1">
            {items.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    active
                      ? "border border-cyan-300/30 bg-cyan-400/10 text-cyan-100"
                      : "text-[#adc2d3] hover:bg-white/[0.04] hover:text-mist"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="h-2 w-2 rounded-full bg-cyan-300" />}
                </a>
              );
            })}
          </nav>
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-cyan-200/10 pt-4">
            {resumeUrl && (
              <a
                href={resumeUrl}
                onClick={() => setOpen(false)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-cyan-300/40 bg-cyan-400/15 px-4 py-2.5 text-sm font-semibold text-cyan-100"
              >
                <FileText size={15} /> Download Resume
              </a>
            )}
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-200/15 text-[#9cb4c7]"
              >
                <GithubIcon className="h-4 w-4" />
              </a>
            )}
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-200/15 text-[#9cb4c7]"
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
