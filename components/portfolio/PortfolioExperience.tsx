"use client";

import { useCallback, useEffect, useState } from "react";
import { QuantumCommandWorld } from "@/components/universe/QuantumCommandWorld";
import {
  setUniverseBooted,
  setUniverseSection,
  type UniverseSectionId,
} from "@/components/universe/universe-state";
import { ActivationSequence } from "./ActivationSequence";
import { QuantumNav } from "./QuantumNav";
import { HeroSection } from "./HeroSection";
import { IdentitySection } from "./IdentitySection";
import { IndustriesSection } from "./IndustriesSection";
import { ProjectsSection } from "./ProjectsSection";
import { CapabilitiesSection } from "./CapabilitiesSection";
import { GrowthSection } from "./GrowthSection";
import { KnowledgeSection } from "./KnowledgeSection";
import { ExperienceSection } from "./ExperienceSection";
import { ContactSection } from "./ContactSection";
import { SectionTextFade } from "./SectionTextFade";
import type { PortfolioProps } from "./types";

export function PortfolioExperience({
  settings,
  projects,
  skills,
  industries,
  education,
  certifications,
  marketing,
  experience,
}: PortfolioProps) {
  const [activeSection, setActiveSection] = useState<UniverseSectionId>("hero");

  const siteName = settings.site_name || "Syed Mustafa";
  const showExperience = settings.show_experience === "true" && experience.length > 0;

  const handleBootComplete = useCallback(() => {
    setUniverseBooted(true);
  }, []);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-section]"));
    if (!sections.length) return;

    const updateActive = () => {
      const mid = window.scrollY + window.innerHeight * 0.42;
      let current: UniverseSectionId = "hero";
      for (const sec of sections) {
        if (sec.offsetTop <= mid) {
          current = sec.dataset.section as UniverseSectionId;
        }
      }
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setUniverseSection(current, Math.min(1, Math.max(0, window.scrollY / maxScroll)));
      setActiveSection(current);
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, []);

  return (
    <div className="relative min-h-svh bg-[#03070c] text-mist">
      {/* Persistent 3D AI Observatory World */}
      <QuantumCommandWorld />

      {/* Subtle Atmospheric Readability Vignette */}
      <div className="quantum-vignette pointer-events-none fixed inset-0 z-[1]" aria-hidden="true" />

      {/* Scroll-driven text fade reveals across all sections */}
      <SectionTextFade />

      {/* Fast Skippable Cinematic AI Activation */}
      <ActivationSequence onComplete={handleBootComplete} />

      {/* Persistent Command Navigation */}
      <QuantumNav
        activeSection={activeSection}
        siteName={siteName}
        githubUrl={settings.github_url || ""}
        linkedinUrl={settings.linkedin_url || ""}
        resumeUrl={settings.resume_url || ""}
        showExperience={showExperience}
      />

      <main className="relative z-10">
        <HeroSection
          name={siteName}
          tagline={settings.tagline || ""}
          subtitle={settings.hero_subtitle || ""}
          location={settings.location || "Bangalore, India"}
          primaryCta={settings.hero_primary_cta || "Explore Showcase"}
          secondaryCta={settings.hero_secondary_cta || "Contact Me"}
          projectsCountLabel={settings.projects_count_label || "100+"}
        />

        <IdentitySection
          about={settings.about || ""}
          location={settings.location || "Bangalore, India"}
          projectsCountLabel={settings.projects_count_label || "100+"}
        />

        <IndustriesSection industries={industries} projects={projects} />

        <ProjectsSection
          projects={projects}
          kicker={settings.projects_heading_kicker}
        />

        <CapabilitiesSection skills={skills} />

        <GrowthSection marketing={marketing} />

        <KnowledgeSection
          education={education}
          certifications={certifications}
        />

        {showExperience && <ExperienceSection experience={experience} />}

        <ContactSection
          siteName={siteName}
          email={settings.email || ""}
          location={settings.location || ""}
          githubUrl={settings.github_url || ""}
          linkedinUrl={settings.linkedin_url || ""}
          resumeUrl={settings.resume_url || ""}
        />
      </main>
    </div>
  );
}
