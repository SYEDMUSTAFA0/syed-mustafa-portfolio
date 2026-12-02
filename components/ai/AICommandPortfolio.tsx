"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight, Code2, ExternalLink, Mail, MoveRight, Send, X } from "lucide-react";
import { AICommandWorld } from "./AICommandWorld";

gsap.registerPlugin(ScrollTrigger);

export type AIProject = { slug: string; title: string; tagline: string; description: string; category: string; industry: string; year: string; technologies: string[]; featured: boolean; githubUrl: string; demoUrl: string; media: string | null };
export type AISkill = { name: string; category: string };
export type AIIndustry = { name: string; description: string };
export type AIEducation = { id: string; degree: string; institution: string; period: string; description: string };
export type AICertification = { id: string; title: string; issuer: string; year: string };
export type AIExperience = { id: string; company: string; role: string; startDate: string; endDate: string; current: boolean };
export type AIMarketing = { id: string; name: string; category: string };

type Props = { settings: Record<string, string>; projects: AIProject[]; skills: AISkill[]; industries: AIIndustry[]; education: AIEducation[]; certifications: AICertification[]; marketing: AIMarketing[]; experience?: AIExperience[] };

const MODULES = [
  { id: "frontend", label: "Frontend engineering", test: (skill: AISkill) => skill.category === "Frontend" },
  { id: "backend", label: "Backend development", test: (skill: AISkill) => skill.category === "Backend" },
  { id: "architecture", label: "Full-stack architecture", test: (skill: AISkill) => skill.category === "Methodologies" },
  { id: "data", label: "APIs & databases", test: (skill: AISkill) => skill.category === "Databases" || /API|Postman/i.test(skill.name) },
  { id: "cloud", label: "Cloud & deployment", test: (skill: AISkill) => skill.category === "Cloud" },
  { id: "creative", label: "UI/UX & creative tools", test: (skill: AISkill) => skill.category === "Tools" && /Figma|Canva|Adobe/i.test(skill.name) },
  { id: "growth", label: "SEO & digital marketing", test: (skill: AISkill) => /SEO|Schema|Sitemap/i.test(skill.name) },
  { id: "mapping", label: "GIS & mapping", test: (skill: AISkill) => /OpenLayers|GeoJSON|WMS|WMTS/i.test(skill.name) },
  { id: "ai", label: "AI integration & automation", test: (skill: AISkill) => /LLM|Prompt|Automation|AI Tooling/i.test(skill.name) },
] as const;

const FLOW = ["Audience", "Traffic", "Lead capture", "Conversion", "Sales", "Growth"];

function CommandForm() {
  const [status, setStatus] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("TRANSMITTING");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      form.reset(); setStatus("MESSAGE RECEIVED");
    } catch { setStatus("TRANSMISSION FAILED"); }
  }
  return <form className="ai-form" onSubmit={submit} data-ai-reveal>
    <input className="ai-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
    <label>IDENTITY<input required name="name" placeholder="Your name" /></label>
    <label>RETURN CHANNEL<input required name="email" type="email" placeholder="you@company.com" /></label>
    <label className="ai-wide">MISSION BRIEF<textarea required name="message" rows={4} placeholder="Tell me what you want to build." /></label>
    <div><button>Transmit <Send size={15} /></button>{status && <span>{status}</span>}</div>
  </form>;
}

function ProjectScreen({ project }: { project: AIProject }) {
  return <div className="ai-project-screen">{project.media ? <img src={project.media} alt={project.title + " project preview"} /> : <div className="ai-project-empty"><span>AUTHENTIC MEDIA CHANNEL</span><p>Project preview is supplied from the CMS when public imagery is available.</p></div>}</div>;
}

export function AICommandPortfolio({ settings, projects, skills, industries, education, certifications, marketing, experience = [] }: Props) {
  const [active, setActive] = useState("frontend");
  const [activation, setActivation] = useState(true);
  const name = settings.site_name || "Syed Mustafa";
  const featured = useMemo(() => (projects.filter((project) => project.featured).length ? projects.filter((project) => project.featured) : projects).slice(0, 3), [projects]);
  const modules = useMemo(() => MODULES.map((module) => ({ ...module, skills: skills.filter(module.test) })).filter((module) => module.skills.length), [skills]);
  const selected = modules.find((module) => module.id === active) || modules[0];
  const worlds = industries.length ? industries : [{ name: "Ecommerce", description: "Digital commerce systems." }, { name: "Marketplaces", description: "Connected products and services." }, { name: "Travel & booking", description: "Search and reservation systems." }, { name: "Financial services", description: "Trusted financial interfaces." }];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setActivation(false); return; }
    const timer = window.setTimeout(() => setActivation(false), 1800);
    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-ai-reveal]").forEach((element) => gsap.fromTo(element, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .72, ease: "power3.out", scrollTrigger: { trigger: element, start: "top 88%", once: true } }));
      gsap.fromTo("[data-ai-hero]", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .9, delay: .18, stagger: .09, ease: "power3.out" });
    });
    return () => { window.clearTimeout(timer); context.revert(); };
  }, []);

  return <div className="ai-command" id="top">
    <div className="ai-fallback" aria-hidden="true" /><AICommandWorld projects={featured.map((project) => ({ title: project.title, image: project.media }))} /><div className="ai-atmosphere" aria-hidden="true" />
    {activation && <div className="ai-boot" role="status"><div className="ai-boot-core" /><p>INITIALIZING PERSONAL AI SYSTEM</p><button onClick={() => setActivation(false)} aria-label="Skip activation"><X size={16} /> Skip</button></div>}
    <header className="ai-nav"><a href="#top" className="ai-mark" aria-label={name + " home"}><i />SM.AI</a><nav><a href="#projects">Work</a><a href="#modules">Capabilities</a><a href="#contact">Contact</a></nav><span>SYSTEM ONLINE <b /></span></header>
    <main>
      <section className="ai-scene ai-hero" data-ai-scene id="identity"><div className="ai-shell ai-hero-grid">
        <div><p className="ai-kicker" data-ai-hero>AI SYSTEM IDENTIFICATION / 01</p><p className="ai-name" data-ai-hero>{name}</p><h1 data-ai-hero>Full-stack builder.<br /><em>Creative systems thinker.</em></h1><p className="ai-lede" data-ai-hero>{settings.hero_subtitle || "Digital products, interactive interfaces and growth systems engineered for real business outcomes."}</p><div className="ai-actions" data-ai-hero><a href="#projects">Explore system <MoveRight size={16} /></a><a href="#modules">View capabilities</a></div></div>
        <aside data-ai-hero><span>CORE STATUS</span><strong>ACTIVE</strong><small>NEURAL MATRIX · STABLE<br />RESPONSE MODE · READY</small></aside>
        <p className="ai-scroll" data-ai-hero>SCROLL TO ENTER <ArrowDown size={14} /></p>
      </div></section>

      <section className="ai-scene ai-intro" data-ai-scene id="intro"><div className="ai-shell ai-split"><div><p className="ai-kicker" data-ai-reveal>IDENTITY MODULE / 02</p><h2 data-ai-reveal>One practice.<br /><em>Many intelligent outcomes.</em></h2></div><div className="ai-prose" data-ai-reveal><p>{settings.about || "I build websites, full-stack applications, marketplaces, ecommerce platforms and business-focused digital experiences."}</p><div><strong>100+</strong><span>products and platforms informed by actual business requirements.</span></div></div></div></section>

      <section className="ai-scene ai-industries" data-ai-scene id="industries"><div className="ai-shell"><p className="ai-kicker" data-ai-reveal>INDUSTRY SIMULATION / 03</p><div className="ai-heading"><h2 data-ai-reveal>Digital worlds<br /><em>connected to the core.</em></h2><p data-ai-reveal>Each sector is a distinct operating environment, presented through the same intelligent system.</p></div><div className="ai-world-rail" data-ai-reveal>{worlds.map((world, index) => <article key={world.name}><span>WORLD_{String(index + 1).padStart(2, "0")}</span><h3>{world.name}</h3><p>{world.description}</p><i /></article>)}</div></div></section>

      <section className="ai-scene ai-modules" data-ai-scene id="modules"><div className="ai-shell"><p className="ai-kicker" data-ai-reveal>CAPABILITY MATRIX / 04</p><div className="ai-module-layout"><div><h2 data-ai-reveal>Capabilities<br /><em>as a living system.</em></h2><p data-ai-reveal>Activate a module to inspect real technologies from the CMS inventory.</p></div><div className="ai-module-panel" data-ai-reveal><div role="tablist" aria-label="Capability modules">{modules.map((module, index) => <button role="tab" key={module.id} aria-selected={selected?.id === module.id} onClick={() => setActive(module.id)}><span>{String(index + 1).padStart(2, "0")}</span>{module.label}<i /></button>)}</div>{selected && <div className="ai-module-readout" role="tabpanel"><p>MODULE READY / {selected.label.toUpperCase()}</p><div>{selected.skills.map((skill) => <span key={skill.name}>{skill.name}</span>)}</div></div>}</div></div></div></section>

      <section className="ai-scene ai-projects" data-ai-scene id="projects"><div className="ai-shell"><p className="ai-kicker" data-ai-reveal>PRODUCT VISUALIZATION / 05</p><div className="ai-heading"><h2 data-ai-reveal>Real products.<br /><em>Holographic focus.</em></h2><p data-ai-reveal>The system uses CMS-provided project imagery only. No synthetic thumbnails are substituted.</p></div><div className="ai-projects-stack">{featured.map((project, index) => <article key={project.slug} data-ai-reveal><div className="ai-project-data"><span>DISPLAY_{String(index + 1).padStart(2, "0")} / {project.industry || project.category}</span><h3>{project.title}</h3><p>{project.tagline || project.description}</p><div>{project.technologies.slice(0, 5).map((technology) => <b key={technology}>{technology}</b>)}</div><footer><a href={"/projects/" + project.slug}>Open case file <ArrowUpRight size={15} /></a>{project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer">Live system <ExternalLink size={14} /></a>}{project.githubUrl && <a aria-label={project.title + " source"} href={project.githubUrl} target="_blank" rel="noreferrer"><Code2 size={15} /></a>}</footer></div><ProjectScreen project={project} /></article>)}</div></div></section>

      <section className="ai-scene ai-growth" data-ai-scene id="growth"><div className="ai-shell"><p className="ai-kicker" data-ai-reveal>INTELLIGENT GROWTH ENGINE / 06</p><div className="ai-heading"><h2 data-ai-reveal>Signal to sale.<br /><em>Measured by design.</em></h2><p data-ai-reveal>Technology, acquisition and conversion coordinated as one continuously learning system.</p></div><ol className="ai-flow" data-ai-reveal>{FLOW.map((item, index) => <li key={item}><span>{String(index + 1).padStart(2, "0")}</span><h3>{item}</h3></li>)}</ol><div className="ai-service-stream" data-ai-reveal>{marketing.slice(0, 14).map((service) => <span key={service.id}>{service.name}</span>)}</div></div></section>

      <section className="ai-scene ai-knowledge" data-ai-scene id="knowledge"><div className="ai-shell ai-split"><div><p className="ai-kicker" data-ai-reveal>KNOWLEDGE ARCHIVE / 07</p><h2 data-ai-reveal>Learning, stored<br /><em>as signal.</em></h2></div><div className="ai-archive" data-ai-reveal>{education.map((item) => <article key={item.id}><span>EDUCATION</span><h3>{item.degree}</h3><p>{item.institution}</p><time>{item.period}</time></article>)}{certifications.length > 0 && <div><span>CERTIFICATIONS</span>{certifications.map((item) => <p key={item.id}>{item.title}<small>{item.issuer}</small><time>{item.year}</time></p>)}</div>}</div></div></section>
      {experience.length > 0 && <section className="ai-experience"><div className="ai-shell"><p className="ai-kicker">OPTIONAL EXPERIENCE LOG</p><div>{experience.map((item) => <article key={item.id}><span>{item.startDate} — {item.current ? "Present" : item.endDate}</span><h3>{item.company}</h3><p>{item.role}</p></article>)}</div></div></section>}
      <section className="ai-scene ai-contact" data-ai-scene id="contact"><div className="ai-shell ai-contact-grid"><div><p className="ai-kicker" data-ai-reveal>COMMUNICATION CHANNEL / 08</p><h2 data-ai-reveal>Start the next<br /><em>intelligent build.</em></h2><p data-ai-reveal>For product platforms, interactive websites and growth-oriented systems.</p><a data-ai-reveal href={"mailto:" + settings.email}><Mail size={16} /> {settings.email}</a></div><CommandForm /></div></section>
    </main>
    <footer className="ai-footer"><span>© {new Date().getFullYear()} {name}</span><div>{settings.github_url && <a href={settings.github_url} target="_blank" rel="noreferrer">GitHub</a>}{settings.linkedin_url && <a href={settings.linkedin_url} target="_blank" rel="noreferrer">LinkedIn</a>}<a href="#top">Reset system ↑</a></div></footer>
  </div>;
}
