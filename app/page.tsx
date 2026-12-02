import type { Metadata } from "next";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  GraduationCap,
  Mail,
  MapPin,
  Sparkles,
  Trophy,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Cursor } from "@/components/Cursor";
import { Reveal } from "@/components/Reveal";
import { ProjectsBrowser, type BrowserProject } from "@/components/ProjectsBrowser";
import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import {
  getAchievements,
  getCertifications,
  getEducation,
  getExperience,
  getPublishedProjects,
  getSetting,
  getSettings,
  getSkills,
} from "@/lib/data";
import { parseJsonArray } from "@/lib/utils";

export const revalidate = 60;

function SectionHeading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <Reveal>
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-iris">{kicker}</p>
      <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{title}</h2>
    </Reveal>
  );
}

type GhEvent = {
  id: string;
  type: string;
  repo: { name: string };
  payload?: { action?: string };
  created_at: string;
};

async function getGitHubActivity(): Promise<GhEvent[]> {
  try {
    const res = await fetch("https://api.github.com/users/SYEDMUSTAFA0/events/public?per_page=8", {
      next: { revalidate: 300 },
      headers: { "User-Agent": "portfolio" },
    });
    if (!res.ok) return [];
    return (await res.json()) as GhEvent[];
  } catch {
    return [];
  }
}

function eventLabel(e: GhEvent): string {
  const repo = e.repo.name.replace("SYEDMUSTAFA0/", "");
  switch (e.type) {
    case "PushEvent": return `Pushed commits to ${repo}`;
    case "CreateEvent": return `Created ${e.payload?.action ?? "repository"} in ${repo}`;
    case "PullRequestEvent": return `Pull request ${e.payload?.action ?? "activity"} in ${repo}`;
    case "IssuesEvent": return `Issue ${e.payload?.action ?? "activity"} in ${repo}`;
    case "WatchEvent": return `Starred ${repo}`;
    case "ForkEvent": return `Forked ${repo}`;
    default: return `${e.type.replace("Event", "")} in ${repo}`;
  }
}

export default async function Home() {
  const [
    settings,
    projects,
    skills,
    experience,
    education,
    certifications,
    achievements,
    ghEvents,
  ] = await Promise.all([
    getSettings(),
    getPublishedProjects(),
    getSkills(),
    getExperience(),
    getEducation(),
    getCertifications(),
    getAchievements(),
    getGitHubActivity(),
  ]);

  const browserProjects: BrowserProject[] = projects.map((p) => ({
    slug: p.slug,
    title: p.title,
    tagline: p.tagline,
    description: p.description,
    category: p.category,
    year: p.year,
    technologies: p.technologies,
    featured: p.featured,
    completionStatus: p.completionStatus,
    githubUrl: p.githubUrl,
    demoUrl: p.demoUrl,
    thumbnail: p.thumbnail,
  }));

  const skillGroups = skills.reduce<Record<string, { name: string }[]>>((acc, s) => {
    (acc[s.category] ??= []).push({ name: s.name });
    return acc;
  }, {});

  const featured = projects.filter((p) => p.featured).slice(0, 3);

  return (
    <>
      <ScrollProgress />
      <Cursor />
      <Navbar
        githubUrl={settings.github_url}
        linkedinUrl={settings.linkedin_url}
        resumeUrl={settings.resume_url || "/#resume"}
      />

      <main className="flex-1">
        <Hero
          title={settings.site_title || "Full Stack Developer"}
          tagline={settings.tagline || "Building Digital Experiences That Move Businesses Forward."}
          subtitle={settings.hero_subtitle || ""}
          githubUrl={settings.github_url}
          linkedinUrl={settings.linkedin_url}
          resumeUrl={settings.resume_url || "/#resume"}
          email={settings.email}
        />

        {/* ABOUT */}
        <section id="about" className="relative mx-auto max-w-7xl px-5 py-28 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <SectionHeading kicker="About me" title="Engineer at the intersection of design & code" />
              <Reveal delay={0.1}>
                <p className="mt-8 text-lg leading-relaxed text-fog">{settings.about}</p>
              </Reveal>
              <Reveal delay={0.15}>
                <div className="mt-10 flex flex-wrap gap-4">
                  <div className="card-surface rounded-2xl px-6 py-5">
                    <p className="font-display text-3xl font-bold text-gradient">3+</p>
                    <p className="mt-1 text-xs uppercase tracking-wider text-fog/70">Years experience</p>
                  </div>
                  <div className="card-surface rounded-2xl px-6 py-5">
                    <p className="font-display text-3xl font-bold text-gradient">10+</p>
                    <p className="mt-1 text-xs uppercase tracking-wider text-fog/70">Modules delivered</p>
                  </div>
                  <div className="card-surface rounded-2xl px-6 py-5">
                    <p className="font-display text-3xl font-bold text-gradient">17</p>
                    <p className="mt-1 text-xs uppercase tracking-wider text-fog/70">Projects shipped</p>
                  </div>
                </div>
              </Reveal>
            </div>
            <div className="lg:col-span-2">
              <Reveal delay={0.2} className="card-surface h-full rounded-2xl p-8">
                <h3 className="font-display mb-6 text-lg font-semibold">Quick facts</h3>
                <ul className="space-y-5 text-sm">
                  <li className="flex items-start gap-3">
                    <MapPin size={17} className="mt-0.5 shrink-0 text-iris" />
                    <div>
                      <p className="text-mist">{settings.location}</p>
                      <p className="text-fog">Open to full-time & freelance work</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Mail size={17} className="mt-0.5 shrink-0 text-iris" />
                    <a href={`mailto:${settings.email}`} className="text-mist transition-colors hover:text-electric">
                      {settings.email}
                    </a>
                  </li>
                  <li className="flex items-start gap-3">
                    <Code2 size={17} className="mt-0.5 shrink-0 text-iris" />
                    <div>
                      <p className="text-mist">Focus areas</p>
                      <p className="text-fog">Angular · React · Next.js · Node.js · GIS mapping · AI tooling</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Briefcase size={17} className="mt-0.5 shrink-0 text-iris" />
                    <div>
                      <p className="text-mist">Currently</p>
                      <p className="text-fog">Full Stack Developer at Synergos Tech Pvt Ltd</p>
                    </div>
                  </li>
                </ul>
              </Reveal>
            </div>
          </div>
        </section>

        {/* EXPERIENCE */}
        <section id="experience" className="border-y border-line/50 bg-coal/40">
          <div className="mx-auto max-w-7xl px-5 py-28 lg:px-8">
            <SectionHeading kicker="Career" title="Professional experience" />
            <div className="relative mt-14">
              <div className="absolute left-[19px] top-0 h-full w-px bg-gradient-to-b from-iris via-electric to-transparent sm:left-1/2" />
              <div className="space-y-12">
                {experience.map((exp, i) => (
                  <Reveal key={exp.id} delay={i * 0.08}>
                    <div
                      className={`relative flex flex-col gap-4 pl-14 sm:w-1/2 sm:pl-0 ${
                        i % 2 === 0
                          ? "sm:pr-14 sm:text-right"
                          : "sm:ml-auto sm:pl-14"
                      }`}
                    >
                      <span
                        className={`absolute top-1 flex h-10 w-10 items-center justify-center rounded-full border border-iris/40 bg-panel ${
                          i % 2 === 0
                            ? "left-0 sm:-right-5 sm:left-auto"
                            : "left-0 sm:-left-5"
                        }`}
                      >
                        <Briefcase size={15} className="text-iris" />
                      </span>
                      <div className="card-surface rounded-2xl p-6 transition-colors hover:border-electric/40">
                        <div className={`flex items-center gap-2 text-xs text-fog ${i % 2 === 0 ? "sm:justify-end" : ""}`}>
                          <span className="rounded-full bg-iris/10 px-2.5 py-1 text-iris">
                            {exp.startDate} — {exp.current ? "Present" : exp.endDate}
                          </span>
                          {exp.current && (
                            <span className="rounded-full bg-glow/10 px-2.5 py-1 text-glow">Current</span>
                          )}
                        </div>
                        <h3 className="font-display mt-3 text-xl font-semibold">{exp.role}</h3>
                        <p className="mt-1 text-sm text-electric">{exp.company}</p>
                        {exp.location && <p className="mt-1 text-xs text-fog/70">{exp.location}</p>}
                        <ul className="mt-4 space-y-2">
                          {exp.description.split("\n").filter(Boolean).map((line, j) => (
                            <li key={j} className="flex gap-2 text-sm leading-relaxed text-fog">
                              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-iris" />
                              {line}
                            </li>
                          ))}
                        </ul>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {parseJsonArray(exp.technologies).map((t) => (
                            <span key={t} className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-fog">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SKILLS */}
        <section id="skills" className="mx-auto max-w-7xl px-5 py-28 lg:px-8">
          <SectionHeading kicker="Capabilities" title="Technical skills" />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(skillGroups).map(([group, items], gi) => (
              <Reveal key={group} delay={gi * 0.06}>
                <div className="card-surface group h-full rounded-2xl p-6 transition-colors hover:border-electric/40">
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold">{group}</h3>
                    <Sparkles size={16} className="text-iris opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {items.map((s) => (
                      <span
                        key={s.name}
                        className="rounded-lg border border-line/70 bg-white/[0.03] px-3 py-1.5 text-xs text-fog transition-colors hover:border-iris/50 hover:text-mist"
                      >
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* PROJECTS */}
        <section id="projects" className="border-y border-line/50 bg-coal/40">
          <div className="mx-auto max-w-7xl px-5 py-28 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading kicker="Selected work" title="All projects" />
              <Reveal delay={0.1}>
                <p className="max-w-sm text-sm text-fog">
                  {projects.length} projects — search, filter by category or technology, and open any
                  case study for details.
                </p>
              </Reveal>
            </div>

            {featured.length > 0 && (
              <div className="mt-12">
                <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-fog/60">
                  Featured
                </p>
                <div className="grid gap-6 lg:grid-cols-3">
                  {featured.map((p, i) => (
                    <Reveal key={p.slug} delay={i * 0.08}>
                      <a
                        href={`/projects/${p.slug}`}
                        className="group card-surface relative block overflow-hidden rounded-2xl"
                      >
                        <div className="relative aspect-[16/10] overflow-hidden bg-panel">
                          {p.thumbnail ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.thumbnail} alt={p.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-electric/15 via-panel to-iris/15">
                              <span className="font-display text-6xl font-bold text-white/10">
                                {p.title.charAt(0)}
                              </span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
                          <div className="absolute bottom-5 left-5 right-5">
                            <p className="text-xs uppercase tracking-wider text-iris">{p.category}</p>
                            <h3 className="font-display mt-1 text-2xl font-bold text-white">{p.title}</h3>
                          </div>
                          <ArrowUpRight size={20} className="absolute right-5 top-5 text-white/50 transition-all group-hover:text-white" />
                        </div>
                      </a>
                    </Reveal>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-16">
              <ProjectsBrowser projects={browserProjects} />
            </div>
          </div>
        </section>

        {/* GITHUB ACTIVITY */}
        <section id="github" className="mx-auto max-w-7xl px-5 py-28 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading kicker="Open source" title="GitHub activity" />
            <Reveal delay={0.1}>
              <a
                href={settings.github_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm text-electric hover:underline"
              >
                <GithubIcon /> @{settings.github_url.split("/").pop()} <ExternalLink size={13} />
              </a>
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <div className="card-surface mt-10 divide-y divide-line/60 rounded-2xl">
              {ghEvents.length === 0 && (
                <p className="p-8 text-center text-sm text-fog">
                  Live activity unavailable — visit the GitHub profile for the latest commits.
                </p>
              )}
              {ghEvents.map((e) => (
                <div key={e.id} className="flex items-center justify-between gap-4 px-6 py-4">
                  <p className="text-sm text-fog">{eventLabel(e)}</p>
                  <span className="shrink-0 text-xs text-fog/50">
                    {new Date(e.created_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* EDUCATION / CERTS / ACHIEVEMENTS */}
        <section id="education" className="border-y border-line/50 bg-coal/40">
          <div className="mx-auto max-w-7xl px-5 py-28 lg:px-8">
            <div className="grid gap-14 lg:grid-cols-3">
              <div>
                <SectionHeading kicker="Learning" title="Education" />
                <div className="mt-10 space-y-5">
                  {education.map((ed) => (
                    <Reveal key={ed.id}>
                      <div className="card-surface rounded-2xl p-6">
                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-iris/40 bg-panel">
                          <GraduationCap size={17} className="text-iris" />
                        </div>
                        <h3 className="font-display font-semibold">{ed.degree}</h3>
                        {ed.institution && <p className="mt-1 text-sm text-electric">{ed.institution}</p>}
                        {ed.period && <p className="mt-2 text-xs text-fog/70">{ed.period}</p>}
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>

              <div>
                <SectionHeading kicker="Credentials" title="Certifications" />
                <div className="mt-10 space-y-5">
                  {certifications.map((c) => (
                    <Reveal key={c.id}>
                      <div className="card-surface rounded-2xl p-6">
                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-iris/40 bg-panel">
                          <Award size={17} className="text-iris" />
                        </div>
                        <h3 className="font-display font-semibold">{c.title}</h3>
                        {c.issuer && <p className="mt-1 text-sm text-electric">{c.issuer}</p>}
                        {c.year && <p className="mt-2 text-xs text-fog/70">{c.year}</p>}
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>

              <div>
                <SectionHeading kicker="Recognition" title="Achievements" />
                <div className="mt-10 space-y-4">
                  {achievements.map((a) => (
                    <Reveal key={a.id}>
                      <div className="card-surface flex gap-4 rounded-2xl p-5 transition-colors hover:border-electric/40">
                        <Trophy size={18} className="mt-0.5 shrink-0 text-glow" />
                        <div>
                          <h3 className="font-display text-sm font-semibold">{a.title}</h3>
                          <p className="mt-1 text-sm leading-relaxed text-fog">{a.description}</p>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RESUME */}
        <section id="resume" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
          <Reveal>
            <div className="card-surface relative overflow-hidden rounded-3xl p-10 sm:p-14">
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-iris/20 blur-[100px]" />
              <div className="relative flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-iris">Resume</p>
                  <h2 className="font-display text-3xl font-bold sm:text-4xl">
                    Download my <span className="text-gradient">resume</span>
                  </h2>
                  <p className="mt-3 max-w-md text-sm text-fog">
                    Full work history, skills and projects — PDF format, always up to date.
                  </p>
                </div>
                <a
                  href={settings.resume_url || "/#"}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-electric to-iris px-7 py-3.5 font-medium text-white transition-transform hover:scale-[1.03]"
                >
                  Download PDF <ExternalLink size={15} />
                </a>
              </div>
            </div>
          </Reveal>
        </section>

        {/* CONTACT */}
        <section id="contact" className="border-t border-line/50">
          <div className="mx-auto max-w-7xl px-5 py-28 lg:px-8">
            <div className="grid gap-14 lg:grid-cols-2">
              <div>
                <SectionHeading kicker="Get in touch" title="Let's build something together" />
                <Reveal delay={0.1}>
                  <p className="mt-6 max-w-md text-lg leading-relaxed text-fog">
                    Have a project, a role, or just want to talk shop? Drop me a line — I read every
                    message.
                  </p>
                </Reveal>
                <Reveal delay={0.15}>
                  <div className="mt-10 space-y-4">
                    <a
                      href={`mailto:${settings.email}`}
                      className="card-surface flex items-center gap-4 rounded-2xl p-5 transition-colors hover:border-electric/40"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-iris/10 text-iris">
                        <Mail size={18} />
                      </span>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-fog/60">Email</p>
                        <p className="text-sm text-mist">{settings.email}</p>
                      </div>
                    </a>
                    <div className="card-surface flex items-center gap-4 rounded-2xl p-5">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-electric/10 text-electric">
                        <MapPin size={18} />
                      </span>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-fog/60">Location</p>
                        <p className="text-sm text-mist">{settings.location}</p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              </div>
              <Reveal delay={0.1}>
                <ContactForm />
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.02 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}
