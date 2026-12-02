import type { Metadata } from "next";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Palette,
  Rocket,
  Search,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Trophy,
  Workflow,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Cursor } from "@/components/Cursor";
import { Reveal } from "@/components/Reveal";
import { Funnel } from "@/components/Funnel";
import { ProjectsBrowser, type BrowserProject } from "@/components/ProjectsBrowser";
import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import {
  getAchievements,
  getCertifications,
  getEducation,
  getIndustries,
  getMarketingServices,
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

const EXPERTISE = [
  {
    icon: Layers,
    title: "Full-Stack Development",
    desc: "End-to-end product engineering — Angular, React and Next.js frontends on Node.js, PHP, Python and ASP.NET Core backends, backed by MySQL, SQL Server and modern data workflows.",
    tags: ["Angular", "React", "Next.js", "Node.js", "PHP", "Python", "REST APIs"],
  },
  {
    icon: Palette,
    title: "Creative UI Engineering",
    desc: "Interfaces that feel alive — responsive layouts, micro-interactions, dashboards, geospatial maps and 3D web experiences built with precision and performance.",
    tags: ["TypeScript", "Tailwind", "Three.js", "OpenLayers", "GSAP", "Motion"],
  },
  {
    icon: TrendingUp,
    title: "Digital Growth",
    desc: "Websites engineered for business outcomes — lead capture, SEO architecture, campaign landing pages and analytics that turn traffic into customers.",
    tags: ["Lead Gen", "SEO", "Meta Ads", "Google Ads", "CRO", "Analytics"],
  },
];

const GROWTH_PILLARS = [
  { icon: Search, title: "Lead Generation", desc: "Landing pages, capture forms, qualification flows and enquiry workflows designed to turn visitors into leads." },
  { icon: ShoppingCart, title: "E-commerce & Conversion", desc: "Catalogues, product pages, carts and checkout flows optimised for sales, not just looks." },
  { icon: Rocket, title: "Paid Advertising", desc: "Meta Ads, Google Ads and programmatic-ready landing experiences with full campaign tracking." },
  { icon: Zap, title: "SEO & Organic Growth", desc: "Technical SEO, schema markup, sitemaps and search-friendly architecture that compounds over time." },
  { icon: Workflow, title: "Analytics & Tracking", desc: "GA4, GTM, conversion events, UTM capture and e-commerce tracking where implemented and verified." },
];

export default async function Home() {
  const [
    settings,
    projects,
    skills,
    industries,
    marketingServices,
    education,
    certifications,
    achievements,
    ghEvents,
  ] = await Promise.all([
    getSettings(),
    getPublishedProjects(),
    getSkills(),
    getIndustries(),
    getMarketingServices(),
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
    industry: p.industry,
    clientName: p.clientName,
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
  const serviceGroups = marketingServices.reduce<Record<string, typeof marketingServices>>((acc, s) => {
    (acc[s.category] ??= []).push(s);
    return acc;
  }, {});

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
              <SectionHeading kicker="About me" title="Engineer at the intersection of design, code & growth" />
              <Reveal delay={0.1}>
                <p className="mt-8 text-lg leading-relaxed text-fog">{settings.about}</p>
              </Reveal>
              <Reveal delay={0.15}>
                <div className="mt-10 flex flex-wrap gap-4">
                  <div className="card-surface rounded-2xl px-6 py-5">
                    <p className="font-display text-3xl font-bold text-gradient">100+</p>
                    <p className="mt-1 text-xs uppercase tracking-wider text-fog/70">Projects delivered</p>
                  </div>
                  <div className="card-surface rounded-2xl px-6 py-5">
                    <p className="font-display text-3xl font-bold text-gradient">12+</p>
                    <p className="mt-1 text-xs uppercase tracking-wider text-fog/70">Industries served</p>
                  </div>
                  <div className="card-surface rounded-2xl px-6 py-5">
                    <p className="font-display text-3xl font-bold text-gradient">3</p>
                    <p className="mt-1 text-xs uppercase tracking-wider text-fog/70">Disciplines: dev · UI · growth</p>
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
                      <p className="text-fog">Angular · React · Next.js · Node.js · GIS mapping · AI tooling · Digital growth</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Briefcase size={17} className="mt-0.5 shrink-0 text-iris" />
                    <div>
                      <p className="text-mist">Positioning</p>
                      <p className="text-fog">Full Stack Developer · Creative UI Engineer · Digital Growth Specialist</p>
                    </div>
                  </li>
                </ul>
              </Reveal>
            </div>
          </div>
        </section>

        {/* WHAT I BUILD — expertise */}
        <section id="expertise" className="border-y border-line/50 bg-coal/40">
          <div className="mx-auto max-w-7xl px-5 py-28 lg:px-8">
            <SectionHeading kicker="What I build" title="Three disciplines, one engineer" />
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-fog">
                {settings.expertise_subtitle ||
                  "Full-stack product engineering, conversion-focused interfaces and digital growth systems — from first sketch to production."}
              </p>
            </Reveal>
            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              {EXPERTISE.map((e, i) => {
                const Icon = e.icon;
                return (
                  <Reveal key={e.title} delay={i * 0.08}>
                    <div className="card-surface group flex h-full flex-col rounded-2xl p-8 transition-colors hover:border-electric/40">
                      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-electric/20 to-iris/20 text-iris transition-transform group-hover:scale-110">
                        <Icon size={24} />
                      </div>
                      <h3 className="font-display text-2xl font-bold">{e.title}</h3>
                      <p className="mt-4 flex-1 text-sm leading-relaxed text-fog">{e.desc}</p>
                      <div className="mt-6 flex flex-wrap gap-1.5">
                        {e.tags.map((t) => (
                          <span key={t} className="rounded-md bg-white/5 px-2.5 py-1 text-[11px] text-fog">{t}</span>
                        ))}
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 100+ PROJECTS */}
        <section className="relative overflow-hidden py-28">
          <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-iris/10 blur-[120px]" />
          <div className="relative mx-auto max-w-7xl px-5 text-center lg:px-8">
            <Reveal>
              <p className="font-display text-gradient text-[22vw] font-bold leading-none tracking-tighter sm:text-[10rem]">
                {settings.projects_count_label || "100+"}
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="font-display mx-auto mt-4 max-w-3xl text-3xl font-bold sm:text-5xl">
                Building Digital Experiences{" "}
                <span className="text-gradient">Across Industries</span>
              </h2>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-fog">
                Worked on 100+ projects across diverse clients, industries and business requirements —
                from high-converting e-commerce experiences and marketplaces to financial platforms,
                booking systems, real estate websites and industrial service applications.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-xs uppercase tracking-wider text-fog/70">
                {["Full-stack apps", "Interactive UI", "Digital marketing", "Lead generation", "Complex business workflows"].map((t) => (
                  <span key={t} className="rounded-full border border-line bg-panel/60 px-4 py-2">
                    {t}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* INDUSTRIES */}
        <section id="industries" className="border-y border-line/50 bg-coal/40">
          <div className="mx-auto max-w-7xl px-5 py-28 lg:px-8">
            <SectionHeading kicker="Industries" title="Sectors I've built for" />
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-fog">
                From retail storefronts to financial platforms and civic services — experience across
                a wide range of business domains and requirements.
              </p>
            </Reveal>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {industries.map((ind, i) => (
                <Reveal key={ind.id} delay={(i % 3) * 0.06}>
                  <div className="card-surface group h-full rounded-2xl p-6 transition-colors hover:border-electric/40">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-iris/10 text-iris transition-transform group-hover:scale-110">
                        <Layers size={17} />
                      </span>
                      <span className="font-display text-xs font-bold text-white/15">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-semibold">{ind.name}</h3>
                    {ind.description && (
                      <p className="mt-2 text-sm leading-relaxed text-fog">{ind.description}</p>
                    )}
                  </div>
                </Reveal>
              ))}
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
              <SectionHeading kicker={settings.projects_heading_kicker || "Selected work"} title="All projects" />
              <Reveal delay={0.1}>
                <p className="max-w-sm text-sm text-fog">
                  {projects.length} curated projects below — search, filter by industry or technology,
                  and open any case study for details.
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
                            <p className="text-xs uppercase tracking-wider text-iris">
                              {p.industry || p.category}
                            </p>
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

        {/* DEVELOPMENT MEETS DIGITAL GROWTH */}
        <section id="growth" className="mx-auto max-w-7xl px-5 py-28 lg:px-8">
          <SectionHeading kicker="Digital growth" title="Development Meets Digital Growth" />
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-fog">
              I build digital experiences that do more than look good — they help businesses attract
              customers, generate leads and convert traffic into sales.
            </p>
          </Reveal>

          {/* Funnel visualization */}
          <Reveal delay={0.15} className="mt-16">
            <div className="card-surface rounded-3xl p-8 sm:p-12">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-iris">
                The growth journey
              </p>
              <h3 className="font-display mb-10 text-2xl font-bold sm:text-3xl">
                From traffic to sale — engineered end to end
              </h3>
              <Funnel />
            </div>
          </Reveal>

          {/* Pillars */}
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {GROWTH_PILLARS.map((g, i) => {
              const Icon = g.icon;
              return (
                <Reveal key={g.title} delay={i * 0.05}>
                  <div className="card-surface h-full rounded-2xl p-6 text-center transition-colors hover:border-electric/40">
                    <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-electric/15 to-iris/15 text-iris">
                      <Icon size={20} />
                    </span>
                    <h4 className="font-display text-sm font-semibold">{g.title}</h4>
                    <p className="mt-2 text-xs leading-relaxed text-fog">{g.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {/* Service categories */}
          {Object.keys(serviceGroups).length > 0 && (
            <div className="mt-16 space-y-10">
              {Object.entries(serviceGroups).map(([category, services], ci) => (
                <Reveal key={category} delay={ci * 0.05}>
                  <div>
                    <div className="mb-5 flex items-center gap-3">
                      <h3 className="font-display text-xl font-semibold">{category}</h3>
                      <span className="rounded-full bg-iris/10 px-2.5 py-0.5 text-[11px] font-medium text-iris">
                        {services.length}
                      </span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {services.map((s) => (
                        <div
                          key={s.id}
                          className="card-surface rounded-xl p-4 transition-colors hover:border-electric/40"
                        >
                          <p className="text-sm font-medium text-mist">{s.name}</p>
                          {s.description && (
                            <p className="mt-1.5 text-xs leading-relaxed text-fog">{s.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </section>

        {/* GITHUB ACTIVITY */}
        <section id="github" className="border-y border-line/50 bg-coal/40">
          <div className="mx-auto max-w-7xl px-5 py-28 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading kicker="Open source" title="GitHub activity" />
              <Reveal delay={0.1}>
                <a
                  href={settings.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-electric hover:underline"
                >
                  @{settings.github_url.split("/").pop()} <ExternalLink size={13} />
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
          </div>
        </section>

        {/* EDUCATION / CERTS / ACHIEVEMENTS */}
        <section id="education" className="mx-auto max-w-7xl px-5 py-28 lg:px-8">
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
        </section>

        {/* RESUME */}
        <section id="resume" className="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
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
