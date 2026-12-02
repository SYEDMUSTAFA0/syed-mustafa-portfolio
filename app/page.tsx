import type { Metadata } from "next";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  ExternalLink,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Palette,
  Rocket,
  Scroll,
  Search,
  ShoppingCart,
  TrendingUp,
  Trophy,
  Workflow,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Cursor } from "@/components/Cursor";
import { ProjectsBrowser, type BrowserProject } from "@/components/ProjectsBrowser";
import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Footer";
import { Funnel } from "@/components/Funnel";
import ExperienceCanvas from "@/components/experience/ExperienceCanvas";
import { ScrollDriver } from "@/components/experience/ScrollDriver";
import {
  getAchievements,
  getCertifications,
  getEducation,
  getExperience,
  getIndustries,
  getMarketingServices,
  getPublishedProjects,
  getSettings,
  getSkills,
} from "@/lib/data";
import { parseJsonArray } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Syed Mustafa — Full Stack Developer | Creative UI Engineer | Digital Growth Specialist",
};

/* ------------------------------------------------------------------ */
/* small building blocks                                                */
/* ------------------------------------------------------------------ */

function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <p
      data-reveal
      className="mb-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-iris"
    >
      {children}
    </p>
  );
}

function SceneShell({
  id,
  height,
  children,
  className = "",
}: {
  id: string;
  height: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} data-scene={id} className={`relative ${className}`} style={{ height }}>
      <div className="sticky top-0 flex h-screen flex-col overflow-y-auto">
        <div className="m-auto w-full max-w-7xl px-5 py-10 lg:px-8">{children}</div>
      </div>
    </section>
  );
}

const EXPERTISE = [
  {
    icon: Layers,
    title: "Full-Stack Development",
    desc: "Angular, React and Next.js frontends on Node.js, PHP, Python and ASP.NET Core backends, backed by MySQL, SQL Server and modern data workflows.",
    tags: ["Angular", "React", "Next.js", "Node.js", "REST APIs"],
  },
  {
    icon: Palette,
    title: "Creative UI Engineering",
    desc: "Interfaces that feel alive — responsive layouts, micro-interactions, dashboards, geospatial maps and 3D web experiences built with precision.",
    tags: ["TypeScript", "Tailwind", "Three.js", "OpenLayers", "GSAP"],
  },
  {
    icon: TrendingUp,
    title: "Digital Growth",
    desc: "Websites engineered for business outcomes — lead capture, SEO architecture, campaign landing pages and analytics that turn traffic into customers.",
    tags: ["Lead Gen", "SEO", "Meta Ads", "Google Ads", "CRO"],
  },
];

const GROWTH_PILLARS = [
  { icon: Search, title: "Lead Generation", desc: "Landing pages, capture forms, qualification flows and enquiry workflows." },
  { icon: ShoppingCart, title: "E-commerce & Conversion", desc: "Catalogues, product pages, carts and checkout flows optimised for sales." },
  { icon: Rocket, title: "Paid Advertising", desc: "Meta Ads, Google Ads and programmatic-ready landing experiences." },
  { icon: Zap, title: "SEO & Organic Growth", desc: "Technical SEO, schema markup, sitemaps and search-friendly architecture." },
  { icon: Workflow, title: "Analytics & Tracking", desc: "GA4, GTM, conversion events, UTM capture and e-commerce tracking." },
];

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

/* ------------------------------------------------------------------ */
/* page                                                                 */
/* ------------------------------------------------------------------ */

export default async function Home() {
  const [
    settings,
    projects,
    skills,
    experience,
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
    getExperience(),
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

  const skillNodes = skills.map((s) => ({ name: s.name, category: s.category }));
  const skillGroups = skills.reduce<Record<string, { name: string }[]>>((acc, s) => {
    (acc[s.category] ??= []).push({ name: s.name });
    return acc;
  }, {});

  const canvasProjects = projects.slice(0, 6).map((p) => ({
    slug: p.slug,
    title: p.title,
    thumbnail: p.thumbnail,
    featured: p.featured,
    industry: p.industry,
  }));

  const experienceNodes = experience.map((e) => ({
    company: e.company,
    role: e.role,
    period: `${e.startDate} — ${e.current ? "Present" : e.endDate}`,
    points: e.description.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 4),
    techs: parseJsonArray(e.technologies) as string[],
  }));

  const serviceGroups = marketingServices.reduce<Record<string, typeof marketingServices>>((acc, s) => {
    (acc[s.category] ??= []).push(s);
    return acc;
  }, {});

  const featured = projects.filter((p) => p.featured).slice(0, 3);

  return (
    <>
      <ScrollDriver />
      <ExperienceCanvas
        skills={skillNodes}
        projects={canvasProjects}
        experience={experienceNodes}
        industryCount={industries.length}
      />
      <ScrollProgress />
      <Cursor />
      <Navbar
        githubUrl={settings.github_url}
        linkedinUrl={settings.linkedin_url}
        resumeUrl={settings.resume_url || "/#resume"}
      />

      <main className="relative z-10">
        {/* ============ HERO ============ */}
        <SceneShell id="hero" height="210vh">
          <div>
            <div className="max-w-2xl">
              <p data-hero-in className="mb-5 text-[11px] font-semibold uppercase tracking-[0.35em] text-iris">
                {settings.site_title || "Syed Mustafa"} — Available for opportunities
              </p>
              <h1 data-hero-in className="font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                Building Digital Experiences{" "}
                <span className="text-gradient">That Move Businesses Forward.</span>
              </h1>
              <p data-hero-in className="mt-7 max-w-xl text-base leading-relaxed text-fog sm:text-lg">
                {settings.hero_subtitle ||
                  "I'm Syed Mustafa — a Full Stack Developer and Creative UI Engineer with 100+ projects across industries, building modern web applications, high-converting digital experiences and growth-focused marketing solutions."}
              </p>
              <div data-hero-in className="mt-10 flex flex-wrap items-center gap-4">
                <a
                  href="#projects"
                  data-magnetic
                  className="rounded-full bg-gradient-to-r from-electric to-iris px-7 py-3.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
                >
                  View Projects
                </a>
                <a
                  href="#contact"
                  data-magnetic
                  className="rounded-full border border-line bg-panel/60 px-7 py-3.5 text-sm font-semibold text-mist backdrop-blur transition-colors hover:border-iris/60"
                >
                  Contact Me
                </a>
                <a
                  href={settings.resume_url || "/#resume"}
                  className="inline-flex items-center gap-2 text-sm text-electric hover:underline"
                >
                  <Scroll size={15} /> Resume
                </a>
              </div>
              <div data-hero-in className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-xs text-fog/70">
                <a href={settings.github_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-mist">
                  <GithubMini /> GitHub
                </a>
                <a href={settings.linkedin_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-mist">
                  <LinkedinMini /> LinkedIn
                </a>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={13} className="text-iris" /> Bangalore, India
                </span>
              </div>
              <p className="mt-14 text-[10px] uppercase tracking-[0.3em] text-fog/50">
                Scroll to enter ↓
              </p>
            </div>
          </div>
        </SceneShell>

        {/* ============ ABOUT ============ */}
        <SceneShell id="about" height="230vh">
          <div className="grid gap-10 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <Kicker>About me</Kicker>
              <h2 data-reveal className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
                Engineer at the intersection of <span className="text-gradient">design, code & growth</span>
              </h2>
              <p data-reveal className="mt-6 max-w-xl text-base leading-relaxed text-fog">
                {settings.about}
              </p>
              <div data-reveal className="mt-8 flex flex-wrap gap-4">
                {[
                  ["100+", "Projects delivered"],
                  [`${industries.length}+`, "Industries served"],
                  ["3", "Disciplines: dev · UI · growth"],
                ].map(([n, l]) => (
                  <div key={l} className="card-surface rounded-2xl px-6 py-4">
                    <p className="font-display text-2xl font-bold text-gradient">{n}</p>
                    <p className="mt-0.5 text-[11px] uppercase tracking-wider text-fog/70">{l}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-2">
              <div data-reveal className="card-surface h-full rounded-2xl p-7">
                <h3 className="font-display mb-5 text-base font-semibold">Quick facts</h3>
                <ul className="space-y-4 text-sm">
                  <li className="flex items-start gap-3">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-iris" />
                    <div>
                      <p className="text-mist">{settings.location}</p>
                      <p className="text-fog">Open to full-time & freelance work</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Mail size={16} className="mt-0.5 shrink-0 text-iris" />
                    <a href={`mailto:${settings.email}`} className="text-mist transition-colors hover:text-electric">
                      {settings.email}
                    </a>
                  </li>
                  <li className="flex items-start gap-3">
                    <Briefcase size={16} className="mt-0.5 shrink-0 text-iris" />
                    <div>
                      <p className="text-mist">Positioning</p>
                      <p className="text-fog">Full Stack Developer · Creative UI Engineer · Digital Growth Specialist</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </SceneShell>

        {/* ============ SCALE — 100+ PROJECTS ============ */}
        <SceneShell id="scale" height="210vh">
          <div className="w-full text-center">
            <Kicker>{settings.projects_heading_kicker || "Selected work"}</Kicker>
            <h2 data-reveal className="font-display mx-auto max-w-4xl text-3xl font-bold leading-tight sm:text-5xl">
              Building Digital Experiences{" "}
              <span className="text-gradient">Across Industries</span>
            </h2>
            <p data-reveal className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-fog">
              Worked on 100+ projects across diverse clients, industries and business requirements —
              from high-converting e-commerce experiences and marketplaces to financial platforms,
              booking systems, real estate websites and industrial service applications.
            </p>
            <div data-reveal className="mx-auto mt-8 grid max-w-5xl gap-4 text-left sm:grid-cols-3">
              {EXPERTISE.map((e) => {
                const Icon = e.icon;
                return (
                  <div key={e.title} className="card-surface rounded-2xl p-6">
                    <Icon size={20} className="mb-4 text-iris" />
                    <h3 className="font-display text-base font-semibold">{e.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-fog">{e.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </SceneShell>

        {/* ============ INDUSTRIES ============ */}
        <SceneShell id="industries" height="250vh">
          <div className="w-full">
            <Kicker>Industries</Kicker>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 data-reveal className="font-display max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">
                Sectors I&apos;ve <span className="text-gradient">built for</span>
              </h2>
              <p data-reveal className="max-w-sm text-sm text-fog">
                From retail storefronts to financial platforms and civic services — a wide range of
                business domains and requirements.
              </p>
            </div>
            <div className="mt-8 grid gap-x-14 sm:grid-cols-2">
              {industries.map((ind, i) => (
                <div
                  key={ind.id}
                  data-reveal
                  className="group flex items-baseline gap-6 border-t border-line/70 py-5 transition-colors hover:border-electric/50"
                >
                  <span className="w-9 shrink-0 font-display text-xs font-bold text-fog/40 transition-colors group-hover:text-electric">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold leading-snug transition-colors group-hover:text-mist">
                      {ind.name}
                    </h3>
                    {ind.description && (
                      <p className="mt-1.5 text-sm leading-relaxed text-fog">{ind.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SceneShell>

        {/* ============ SKILLS ============ */}
        <SceneShell id="skills" height="250vh">
          <div className="w-full">
            <Kicker>Capabilities</Kicker>
            <h2 data-reveal className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Technical <span className="text-gradient">skills</span>
            </h2>
            <div className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(skillGroups).map(([group, items], gi) => (
                <div key={group} data-reveal>
                  <div className="flex items-baseline gap-4 border-t-2 border-electric/60 pt-4">
                    <span className="font-display text-xs font-bold text-electric">
                      {String(gi + 1).padStart(2, "0")}
                    </span>
                    <h3 className="font-display text-lg font-semibold">{group}</h3>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5">
                    {items.map((s) => (
                      <span key={s.name} className="text-sm text-fog transition-colors hover:text-mist">
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SceneShell>

        {/* ============ PROJECTS (pinned 3D intro) ============ */}
        <SceneShell id="projects" height="280vh">
          <div className="w-full">
            <Kicker>Selected work</Kicker>
            <h2 data-reveal className="font-display max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">
              Projects with <span className="text-gradient">real-world depth</span>
            </h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {featured.map((p, i) => (
                <a
                  key={p.slug}
                  href={`/projects/${p.slug}`}
                  data-reveal
                  data-cursor="view"
                  data-magnetic
                  className="group card-surface relative block overflow-hidden rounded-2xl"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-panel">
                    {p.thumbnail ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.thumbnail} alt={p.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-electric/15 via-panel to-iris/15">
                        <span className="font-display text-5xl font-bold text-white/10">{p.title.charAt(0)}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <p className="text-[10px] uppercase tracking-wider text-iris">{p.industry || p.category}</p>
                      <h3 className="font-display mt-0.5 text-lg font-bold text-white">{p.title}</h3>
                    </div>
                    <ArrowUpRight size={18} className="absolute right-4 top-4 text-white/50 transition-all group-hover:text-white" />
                  </div>
                </a>
              ))}
            </div>
            <p data-reveal className="mt-8 text-xs uppercase tracking-[0.25em] text-fog/50">
              {projects.length} curated projects — keep scrolling to browse all
            </p>
          </div>
        </SceneShell>

        {/* ============ PROJECT BROWSER (flow) ============ */}
        <section id="all-projects" className="relative border-t border-line/40 py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <Kicker>Archive</Kicker>
                <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  Browse <span className="text-gradient">all projects</span>
                </h2>
              </div>
              <p className="max-w-sm text-sm text-fog">
                Search, filter by industry or technology, and open any case study for details.
              </p>
            </div>
            <ProjectsBrowser projects={browserProjects} />
          </div>
        </section>

        {/* ============ EXPERIENCE (public again, cinematic) ============ */}
        <SceneShell id="experience" height="270vh">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <Kicker>Journey</Kicker>
              <h2 data-reveal className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
                Professional <span className="text-gradient">experience</span>
              </h2>
              <p data-reveal className="mt-5 max-w-md text-sm leading-relaxed text-fog">
                A track record across product teams, agencies and startups — shipping Angular,
                React and Next.js applications in Agile environments.
              </p>
            </div>
            <div>
              {experienceNodes.map((e, i) => (
                <div
                  key={e.company + i}
                  data-reveal
                  className="group border-t border-line/70 py-7 transition-colors first:border-t-0 sm:grid sm:grid-cols-[190px_1fr] sm:gap-8"
                >
                  <div>
                    <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-electric">
                      {e.period}
                    </p>
                    <p className="mt-2 hidden text-[11px] uppercase tracking-wider text-fog/50 sm:block">
                      {String(i + 1).padStart(2, "0")} / {String(experienceNodes.length).padStart(2, "0")}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-bold transition-colors group-hover:text-mist">
                      {e.company}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-iris">{e.role}</p>
                    {e.points.length > 0 && (
                      <ul className="mt-4 space-y-1.5">
                        {e.points.map((p, j) => (
                          <li key={j} className="flex gap-3 text-sm leading-relaxed text-fog">
                            <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-electric" />
                            {p.replace(/^[•\-–]\s*/, "")}
                          </li>
                        ))}
                      </ul>
                    )}
                    {e.techs.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
                        {e.techs.map((t) => (
                          <span key={t} className="text-[11px] uppercase tracking-wider text-fog/60">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SceneShell>

        {/* ============ GROWTH (pinned) ============ */}
        <SceneShell id="growth" height="250vh">
          <div className="w-full">
            <Kicker>Digital growth</Kicker>
            <h2 data-reveal className="font-display max-w-3xl text-3xl font-bold leading-tight sm:text-5xl">
              Development Meets <span className="text-gradient">Digital Growth</span>
            </h2>
            <p data-reveal className="mt-5 max-w-2xl text-sm leading-relaxed text-fog sm:text-base">
              I build digital experiences that do more than look good — they help businesses attract
              customers, generate leads and convert traffic into sales.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {GROWTH_PILLARS.map((g) => {
                const Icon = g.icon;
                return (
                  <div key={g.title} data-reveal className="card-surface rounded-xl p-4">
                    <Icon size={17} className="mb-3 text-iris" />
                    <h4 className="font-display text-xs font-semibold leading-snug">{g.title}</h4>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-fog">{g.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </SceneShell>

        {/* ============ GROWTH DETAILS (flow) ============ */}
        <section className="relative border-t border-line/40 py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="card-surface rounded-3xl p-8 sm:p-12">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-iris">
                The growth journey
              </p>
              <h3 className="font-display mb-10 text-2xl font-bold sm:text-3xl">
                From traffic to sale — engineered end to end
              </h3>
              <Funnel />
            </div>

            {Object.keys(serviceGroups).length > 0 && (
              <div className="mt-16 space-y-10">
                {Object.entries(serviceGroups).map(([category, services]) => (
                  <div key={category}>
                    <div className="mb-5 flex items-center gap-3">
                      <h3 className="font-display text-xl font-semibold">{category}</h3>
                      <span className="rounded-full bg-iris/10 px-2.5 py-0.5 text-[11px] font-medium text-iris">
                        {services.length}
                      </span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {services.map((s) => (
                        <div key={s.id} className="card-surface rounded-xl p-4">
                          <p className="text-sm font-medium text-mist">{s.name}</p>
                          {s.description && (
                            <p className="mt-1.5 text-xs leading-relaxed text-fog">{s.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ============ CREDENTIALS (long corridor) ============ */}
        <section data-scene="credentials" className="relative" style={{ height: "620vh" }}>
          <div className="mx-auto max-w-7xl space-y-24 px-5 py-28 lg:px-8">
            {/* github */}
            <div>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <Kicker>Open source</Kicker>
                  <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                    GitHub <span className="text-gradient">activity</span>
                  </h2>
                </div>
                <a
                  href={settings.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-electric hover:underline"
                >
                  @{settings.github_url.split("/").pop()} <ExternalLink size={13} />
                </a>
              </div>
              <div className="card-surface mt-8 divide-y divide-line/60 rounded-2xl">
                {ghEvents.length === 0 && (
                  <p className="p-8 text-center text-sm text-fog">
                    Live activity unavailable — visit the GitHub profile for the latest commits.
                  </p>
                )}
                {ghEvents.map((e) => (
                  <div key={e.id} className="flex items-center justify-between gap-4 px-6 py-4">
                    <p className="text-sm text-fog">{eventLabel(e)}</p>
                    <span className="shrink-0 text-xs text-fog/50">
                      {new Date(e.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* education + certs + achievements */}
            <div className="grid gap-14 lg:grid-cols-3">
              <div>
                <Kicker>Learning</Kicker>
                <h2 className="font-display mb-8 text-2xl font-bold">Education</h2>
                <div className="space-y-5">
                  {education.map((ed) => (
                    <div key={ed.id} className="card-surface rounded-2xl p-6">
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-iris/40 bg-panel">
                        <GraduationCap size={17} className="text-iris" />
                      </div>
                      <h3 className="font-display font-semibold">{ed.degree}</h3>
                      {ed.institution && <p className="mt-1 text-sm text-electric">{ed.institution}</p>}
                      {ed.period && <p className="mt-2 text-xs text-fog/70">{ed.period}</p>}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Kicker>Credentials</Kicker>
                <h2 className="font-display mb-8 text-2xl font-bold">Certifications</h2>
                <div className="space-y-5">
                  {certifications.map((c) => (
                    <div key={c.id} className="card-surface rounded-2xl p-6">
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-iris/40 bg-panel">
                        <Award size={17} className="text-iris" />
                      </div>
                      <h3 className="font-display font-semibold">{c.title}</h3>
                      {c.issuer && <p className="mt-1 text-sm text-electric">{c.issuer}</p>}
                      {c.year && <p className="mt-2 text-xs text-fog/70">{c.year}</p>}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Kicker>Recognition</Kicker>
                <h2 className="font-display mb-8 text-2xl font-bold">Achievements</h2>
                <div className="space-y-4">
                  {achievements.map((a) => (
                    <div key={a.id} className="card-surface flex gap-4 rounded-2xl p-5">
                      <Trophy size={18} className="mt-0.5 shrink-0 text-glow" />
                      <div>
                        <h3 className="font-display text-sm font-semibold">{a.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-fog">{a.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* resume */}
            <div id="resume">
              <div className="card-surface relative overflow-hidden rounded-3xl p-10 sm:p-14">
                <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-iris/20 blur-[100px]" />
                <div className="relative flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
                  <div>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-iris">Resume</p>
                    <h2 className="font-display text-3xl font-bold sm:text-4xl">
                      Download my <span className="text-gradient">resume</span>
                    </h2>
                    <p className="mt-3 max-w-md text-sm text-fog">
                      Full work history, skills and projects — PDF format, always up to date.
                    </p>
                  </div>
                  <a
                    href={settings.resume_url || "/#"}
                    data-magnetic
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-electric to-iris px-7 py-3.5 font-medium text-white transition-transform hover:scale-[1.03]"
                  >
                    Download PDF <ExternalLink size={15} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============ CONTACT (finale) ============ */}
        <SceneShell id="contact" height="220vh">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <Kicker>Get in touch</Kicker>
              <h2 data-reveal className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
                Let&apos;s build something <span className="text-gradient">together</span>
              </h2>
              <p data-reveal className="mt-5 max-w-md text-sm leading-relaxed text-fog">
                Have a project, a role, or just want to talk shop? Drop me a line — I read every message.
              </p>
              <div data-reveal className="mt-8 space-y-3">
                <a
                  href={`mailto:${settings.email}`}
                  className="card-surface flex items-center gap-4 rounded-2xl p-4 transition-colors hover:border-electric/40"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-iris/10 text-iris">
                    <Mail size={17} />
                  </span>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-fog/60">Email</p>
                    <p className="text-sm text-mist">{settings.email}</p>
                  </div>
                </a>
                <div className="card-surface flex items-center gap-4 rounded-2xl p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-electric/10 text-electric">
                    <MapPin size={17} />
                  </span>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-fog/60">Location</p>
                    <p className="text-sm text-mist">{settings.location}</p>
                  </div>
                </div>
              </div>
            </div>
            <div data-reveal>
              <ContactForm />
            </div>
          </div>
        </SceneShell>

        {/* end spacer so the camera has room to settle */}
        <div className="h-[30vh]" />
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </>
  );
}

function GithubMini() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.72-1.53-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedinMini() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.55V9h3.57v11.45Z" />
    </svg>
  );
}
