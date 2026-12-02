"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, ArrowUpRight, Code2, ExternalLink, Mail, MoveRight, Send } from "lucide-react";
import { AtelierWorld } from "./AtelierWorld";

gsap.registerPlugin(ScrollTrigger);

export type AtelierProject = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  industry: string;
  year: string;
  role: string;
  technologies: string[];
  featured: boolean;
  completionStatus: string;
  githubUrl: string;
  demoUrl: string;
  media: string | null;
};

export type AtelierSkill = { name: string; category: string };
export type AtelierIndustry = { name: string; description: string };
export type AtelierEducation = { id: string; degree: string; institution: string; period: string; description: string };
export type AtelierCertification = { id: string; title: string; issuer: string; year: string };
export type AtelierExperience = { id: string; company: string; role: string; startDate: string; endDate: string; current: boolean; description: string };
export type AtelierMarketing = { id: string; name: string; category: string };

type Props = {
  settings: Record<string, string>;
  projects: AtelierProject[];
  skills: AtelierSkill[];
  industries: AtelierIndustry[];
  education: AtelierEducation[];
  certifications: AtelierCertification[];
  marketing: AtelierMarketing[];
  experience?: AtelierExperience[];
};

const DISCIPLINES = [
  { id: "frontend", label: "Frontend engineering", predicate: (skill: AtelierSkill) => skill.category === "Frontend", summary: "Interfaces with clarity, performance and character." },
  { id: "backend", label: "Backend development", predicate: (skill: AtelierSkill) => skill.category === "Backend", summary: "Resilient services and application logic." },
  { id: "architecture", label: "Full-stack architecture", predicate: (skill: AtelierSkill) => skill.category === "Methodologies", summary: "Delivery systems that make complex work legible." },
  { id: "data", label: "APIs & databases", predicate: (skill: AtelierSkill) => skill.category === "Databases" || /API|Postman/i.test(skill.name), summary: "Connected data, clean contracts and useful workflows." },
  { id: "cloud", label: "Cloud & deployment", predicate: (skill: AtelierSkill) => skill.category === "Cloud", summary: "Infrastructure for products that need to stay dependable." },
  { id: "creative", label: "UI/UX & creative tools", predicate: (skill: AtelierSkill) => skill.category === "Tools" && /Figma|Canva|Adobe/i.test(skill.name), summary: "Visual systems with product intent." },
  { id: "growth", label: "SEO & digital marketing", predicate: (skill: AtelierSkill) => /SEO|Schema|Sitemap/i.test(skill.name), summary: "Discovery engineered into the product foundation." },
  { id: "mapping", label: "GIS & mapping", predicate: (skill: AtelierSkill) => /OpenLayers|GeoJSON|WMS|WMTS/i.test(skill.name), summary: "Spatial interfaces for real-world decisions." },
  { id: "ai", label: "AI integration & automation", predicate: (skill: AtelierSkill) => /LLM|Prompt|Automation|AI Tooling/i.test(skill.name), summary: "Practical AI systems in the service of workflow." },
] as const;

const GROWTH_STAGES = [
  ["Attention", "Search, ads and content make the right audience aware."],
  ["Website", "A focused product story makes the next action obvious."],
  ["Lead capture", "Forms and intent signals turn interest into opportunity."],
  ["Conversion", "Friction is removed from the purchase or enquiry path."],
  ["Customer growth", "Measurement keeps the system learning after launch."],
] as const;

function Nav({ name }: { name: string }) {
  return <header className="atelier-nav">
    <a className="atelier-mark" href="#top" aria-label={name + " home"}><span>SM</span><i /></a>
    <nav aria-label="Primary navigation"><a href="#work">Work</a><a href="#capabilities">Capabilities</a><a href="#contact">Contact</a></nav>
    <a href="#work" className="atelier-nav-cta">Enter studio <ArrowDownRight size={15} /></a>
  </header>;
}

function Meta({ children }: { children: React.ReactNode }) {
  return <p className="atelier-meta" data-atelier-reveal>{children}</p>;
}

function ProjectMedia({ project }: { project: AtelierProject }) {
  if (!project.media) {
    return <div className="atelier-project-no-media"><span>Project dossier</span><p>Visual media is curated from the CMS when public imagery is available.</p></div>;
  }
  // The CMS accepts remote Open Graph and user-uploaded media, so Next Image cannot
  // safely predeclare every host here.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={project.media} alt={project.title + " project preview"} className="atelier-project-image" />;
}

function ContactForm() {
  const [state, setState] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setState("loading");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(data)) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Unable to send your message.");
      form.reset();
      setState("sent");
      setMessage("Message received. I will be in touch soon.");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Unable to send your message.");
    }
  }
  return <form className="atelier-contact-form" onSubmit={submit} data-atelier-reveal>
    <input className="atelier-honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
    <label><span>Name</span><input name="name" required placeholder="Your name" /></label>
    <label><span>Email</span><input name="email" type="email" required placeholder="you@company.com" /></label>
    <label className="atelier-form-wide"><span>Project or opportunity</span><textarea name="message" required rows={4} placeholder="A few words about what you are building." /></label>
    <div className="atelier-form-actions"><button disabled={state === "loading"}>{state === "loading" ? "Sending" : "Send message"} <Send size={15} /></button>{message && <p aria-live="polite" className={state === "error" ? "is-error" : ""}>{message}</p>}</div>
  </form>;
}

export function AtelierPortfolio({ settings, projects, skills, industries, education, certifications, marketing, experience = [] }: Props) {
  const [activeDiscipline, setActiveDiscipline] = useState("frontend");
  const displayName = settings.site_name || "Syed Mustafa";
  const featured = useMemo(() => {
    const picks = projects.filter((project) => project.featured);
    return (picks.length ? picks : projects).slice(0, 3);
  }, [projects]);
  const disciplines = useMemo(() => DISCIPLINES.map((discipline) => ({ ...discipline, skills: skills.filter(discipline.predicate) })).filter((discipline) => discipline.skills.length > 0), [skills]);
  const active = disciplines.find((discipline) => discipline.id === activeDiscipline) || disciplines[0];
  const industryList = industries.length ? industries : [
    { name: "Ecommerce", description: "Conversion-minded storefronts and product journeys." },
    { name: "Marketplaces", description: "Systems connecting sellers, buyers and services." },
    { name: "Travel & booking", description: "Search, reservation and flight experiences." },
    { name: "Financial services", description: "Trust-led digital products and workflows." },
  ];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-atelier-reveal]").forEach((element) => {
        gsap.fromTo(element, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.85, ease: "power3.out", scrollTrigger: { trigger: element, start: "top 88%", once: true } });
      });
      gsap.fromTo("[data-atelier-hero]", { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.1, delay: 0.18, ease: "power3.out" });
    });
    return () => context.revert();
  }, []);

  return <div className="atelier" id="top">
    <div className="atelier-fallback" aria-hidden="true" />
    <AtelierWorld projects={featured.map((project) => ({ title: project.title, image: project.media }))} />
    <div className="atelier-vignette" aria-hidden="true" />
    <Nav name={displayName} />
    <main>
      <section className="atelier-scene atelier-hero" data-atelier-scene id="hero"><div className="atelier-shell atelier-hero-layout">
        <div className="atelier-hero-copy">
          <Meta>Independent digital atelier · Bangalore, India</Meta>
          <p className="atelier-eyebrow" data-atelier-hero>{displayName}</p>
          <h1 data-atelier-hero>Digital products with<br /><em>architectural intent.</em></h1>
          <p className="atelier-lede" data-atelier-hero>{settings.hero_subtitle || "Full-stack digital products, high-performing websites and business systems designed to move with clarity."}</p>
          <div className="atelier-hero-actions" data-atelier-hero><a className="atelier-button" href="#work">Explore selected work <MoveRight size={16} /></a><a className="atelier-text-link" href="#about">Enter the atelier <ArrowDownRight size={16} /></a></div>
        </div>
        <p className="atelier-hero-note" data-atelier-hero>Scroll to travel through the studio</p>
      </div></section>

      <section className="atelier-scene atelier-about" data-atelier-scene id="about"><div className="atelier-shell atelier-split">
        <div><Meta>01 — The practice</Meta><h2 data-atelier-reveal>Code, craft<br />and <em>commercial clarity.</em></h2></div>
        <div className="atelier-prose" data-atelier-reveal><p>{settings.about || "I build websites, full-stack applications, marketplaces, ecommerce platforms and business-focused digital experiences."}</p><p className="atelier-stat-line"><strong>100+</strong><span>projects informed by real business requirements, from product interface to acquisition path.</span></p></div>
      </div></section>

      <section className="atelier-scene atelier-industries" data-atelier-scene id="industries"><div className="atelier-shell">
        <Meta>02 — Industry rooms</Meta>
        <div className="atelier-industries-heading"><h2 data-atelier-reveal>Different sectors.<br /><em>One considered system.</em></h2><p data-atelier-reveal>Each doorway represents a domain where digital structure, trust and conversion need to work together.</p></div>
        <div className="atelier-industry-rail" data-atelier-reveal>{industryList.map((industry, index) => <article key={industry.name} className="atelier-industry"><span>{String(index + 1).padStart(2, "0")}</span><h3>{industry.name}</h3><p>{industry.description}</p></article>)}</div>
      </div></section>

      <section className="atelier-scene atelier-capabilities" data-atelier-scene id="capabilities"><div className="atelier-shell">
        <Meta>03 — Connected disciplines</Meta>
        <div className="atelier-capability-layout">
          <div><h2 data-atelier-reveal>The system behind<br /><em>the surface.</em></h2><p data-atelier-reveal>Explore the connected layers of the practice. Every technology shown is drawn from the editable skills inventory.</p></div>
          <div className="atelier-discipline-control" data-atelier-reveal>
            <div role="tablist" aria-label="Capability areas">{disciplines.map((discipline, index) => <button key={discipline.id} role="tab" aria-selected={active?.id === discipline.id} onClick={() => setActiveDiscipline(discipline.id)}><span>{String(index + 1).padStart(2, "0")}</span>{discipline.label}</button>)}</div>
            {active && <div className="atelier-discipline-detail" role="tabpanel"><p>{active.summary}</p><div>{active.skills.map((skill) => <span key={skill.name}>{skill.name}</span>)}</div></div>}
          </div>
        </div>
      </div></section>

      <section className="atelier-scene atelier-work" data-atelier-scene id="work"><div className="atelier-shell">
        <Meta>04 — Selected digital products</Meta>
        <div className="atelier-work-heading"><h2 data-atelier-reveal>Work with<br /><em>real-world depth.</em></h2><p data-atelier-reveal>Featured work is CMS-curated. Public project imagery is never substituted with invented visuals.</p></div>
        <div className="atelier-projects">
          {featured.map((project, index) => <article key={project.slug} className="atelier-project" data-atelier-reveal>
            <div className="atelier-project-copy">
              <span>{String(index + 1).padStart(2, "0")} / {project.industry || project.category}</span><h3>{project.title}</h3><p>{project.tagline || project.description}</p>
              <div className="atelier-project-tech">{project.technologies.slice(0, 5).map((technology) => <span key={technology}>{technology}</span>)}</div>
              <div className="atelier-project-links"><a href={"/projects/" + project.slug}>Open case study <ArrowUpRight size={15} /></a>{project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer">Live site <ExternalLink size={14} /></a>}{project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" aria-label={project.title + " repository"}><Code2 size={15} /></a>}</div>
            </div>
            <div className="atelier-project-media"><ProjectMedia project={project} /></div>
          </article>)}
          {!featured.length && <p className="atelier-empty-work">Projects will appear here once they are published in the CMS.</p>}
        </div>
        {projects.length > featured.length && <div className="atelier-project-index" data-atelier-reveal>{projects.slice(featured.length).map((project) => <a key={project.slug} href={"/projects/" + project.slug}><span>{project.title}</span><i>{project.industry || project.category}</i><ArrowUpRight size={15} /></a>)}</div>}
      </div></section>

      <section className="atelier-scene atelier-growth" data-atelier-scene id="growth"><div className="atelier-shell">
        <Meta>05 — Digital growth</Meta>
        <div className="atelier-growth-heading"><h2 data-atelier-reveal>From first signal<br />to <em>lasting growth.</em></h2><p data-atelier-reveal>Technology earns its place when it serves a business outcome.</p></div>
        <ol className="atelier-growth-path" data-atelier-reveal>{GROWTH_STAGES.map(([stage, detail], index) => <li key={stage}><span>{String(index + 1).padStart(2, "0")}</span><h3>{stage}</h3><p>{detail}</p></li>)}</ol>
        <div className="atelier-service-line" data-atelier-reveal>{marketing.slice(0, 12).map((service) => <span key={service.id}>{service.name}</span>)}</div>
      </div></section>

      <section className="atelier-scene atelier-foundation" data-atelier-scene id="foundation"><div className="atelier-shell atelier-foundation-layout">
        <div><Meta>06 — Foundation</Meta><h2 data-atelier-reveal>Quiet confidence<br />built <em>over time.</em></h2></div>
        <div className="atelier-credentials" data-atelier-reveal>
          <div>{education.map((item) => <article key={item.id}><span>Education</span><h3>{item.degree}</h3><p>{item.institution}</p><time>{item.period}</time></article>)}</div>
          {certifications.length > 0 && <div className="atelier-certifications"><span>Certifications</span>{certifications.map((certificate) => <p key={certificate.id}>{certificate.title}{certificate.issuer && <small> · {certificate.issuer}</small>}{certificate.year && <time>{certificate.year}</time>}</p>)}</div>}
        </div>
      </div></section>

      {experience.length > 0 && <section className="atelier-experience"><div className="atelier-shell"><Meta>Optional work history</Meta><h2>Selected <em>experience.</em></h2><div>{experience.map((item) => <article key={item.id}><span>{item.startDate} — {item.current ? "Present" : item.endDate}</span><h3>{item.company}</h3><p>{item.role}</p></article>)}</div></div></section>}

      <section className="atelier-scene atelier-contact" data-atelier-scene id="contact"><div className="atelier-shell atelier-contact-layout">
        <div><Meta>07 — Start a conversation</Meta><h2 data-atelier-reveal>Bring the next<br /><em>idea to life.</em></h2><p data-atelier-reveal>For product builds, digital platforms and growth-focused websites.</p><a data-atelier-reveal href={"mailto:" + settings.email} className="atelier-email"><Mail size={16} /> {settings.email}</a></div>
        <ContactForm />
      </div></section>
    </main>
    <footer className="atelier-footer"><span>© {new Date().getFullYear()} {displayName}</span><div>{settings.github_url && <a href={settings.github_url} target="_blank" rel="noreferrer">GitHub</a>}{settings.linkedin_url && <a href={settings.linkedin_url} target="_blank" rel="noreferrer">LinkedIn</a>}<a href="#top">Back to top ↑</a></div></footer>
  </div>;
}
