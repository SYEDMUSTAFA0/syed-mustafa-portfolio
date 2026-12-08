"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { saveProjectAction } from "@/app/admin/actions/content";
import type { ActionResult } from "@/app/admin/actions/auth";
import { ImageField, GalleryEditor, UnsavedGuard } from "./client";
import { MetadataPanel } from "./MetadataPanel";
import { cn, parseJsonArray } from "@/lib/utils";

type Project = {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  status: string;
  featured: boolean;
  order: number;
  year: string;
  role: string;
  clientName: string;
  industry: string;
  githubUrl: string;
  demoUrl: string;
  linkedinUrl: string;
  thumbnail: string;
  ogImage: string;
  technologies: string;
  marketingServices: string;
  caseStudy: string;
  completionStatus: string;
  source: string;
  metaSourceUrl: string;
  metaFetchedAt: string;
  metaError: string;
  attribution: string;
  features: string;
  images: { url: string; caption: string }[];
};

const TABS = ["Details", "Media", "Case Study", "Publishing"] as const;

const inputCls =
  "w-full rounded-xl border border-line bg-panel/60 px-4 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none";
const labelCls = "mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70";

export function ProjectForm({
  project,
  industries = [],
  marketingServices = [],
}: {
  project?: Project;
  industries?: string[];
  marketingServices?: string[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Details");
  const [techInput, setTechInput] = useState("");
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    saveProjectAction,
    null
  );
  const fired = useRef(false);

  useEffect(() => {
    if (state?.ok && project && !fired.current) {
      fired.current = true;
      window.dispatchEvent(new Event("portfolio:saved"));
      router.refresh();
    }
  }, [state, project, router]);

  const existingTech = project ? parseJsonArray(project.technologies) : [];
  const allTech = Array.from(new Set([...existingTech, ...techInput.split(",").map((s) => s.trim()).filter(Boolean)]));
  const [mktInput, setMktInput] = useState("");
  const existingMkt = project ? parseJsonArray(project.marketingServices) : [];
  const allMkt = Array.from(new Set([...existingMkt, ...mktInput.split(",").map((s) => s.trim()).filter(Boolean)]));
  const existingFeatures = project ? parseJsonArray(project.features).join("\n") : "";

  return (
    <form action={formAction} className="space-y-6">
      <UnsavedGuard />
      {project && <input type="hidden" name="id" value={project.id} />}
      <input type="hidden" name="technologies" value={allTech.join(",")} />
      <input type="hidden" name="marketingServices" value={allMkt.join(",")} />

      {project && (
        <MetadataPanel
          projectId={project.id}
          demoUrl={project.demoUrl}
          metaSourceUrl={project.metaSourceUrl}
          metaFetchedAt={project.metaFetchedAt}
          metaError={project.metaError}
        />
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 rounded-xl border border-line bg-panel/40 p-1">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "rounded-lg px-4 py-2 text-sm transition-colors",
              tab === t ? "bg-iris/15 text-mist" : "text-fog hover:text-mist"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className={cn("grid gap-5", tab !== "Details" && "hidden")}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Title *</label>
              <input name="title" defaultValue={project?.title} placeholder="e.g. FundsIndia" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Slug</label>
              <input name="slug" defaultValue={project?.slug} placeholder="auto-generated from title" className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Tagline</label>
            <input name="tagline" defaultValue={project?.tagline} placeholder="One-line summary shown on cards" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Short description</label>
            <textarea name="description" rows={4} defaultValue={project?.description} placeholder="What the project does, who it's for, key outcomes…" className={inputCls} />
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className={labelCls}>Category</label>
              <input name="category" defaultValue={project?.category || "Web Application"} list="project-categories" className={inputCls} />
              <datalist id="project-categories">
                {["Web Application", "FinTech", "Game / 3D", "Government / Civic", "Education", "Travel & Booking", "Job Portal", "Business Tool", "Machine Learning", "E-commerce", "Library", "UI Design", "GitHub Import"].map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <div>
              <label className={labelCls}>Year</label>
              <input name="year" defaultValue={project?.year} placeholder="2026" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Your role</label>
              <input name="role" defaultValue={project?.role} placeholder="Full Stack Developer" className={inputCls} />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Client / brand name</label>
              <input name="clientName" defaultValue={project?.clientName} placeholder="Only if public/confirmed" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Industry</label>
              <input name="industry" defaultValue={project?.industry} list="project-industries" placeholder="e.g. E-commerce & Online Retail" className={inputCls} />
              <datalist id="project-industries">
                {industries.map((i) => (
                  <option key={i} value={i} />
                ))}
              </datalist>
            </div>
          </div>
          <div>
            <label className={labelCls}>Technologies (comma separated)</label>
            <input
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              placeholder="Next.js, TypeScript, Tailwind CSS…"
              className={inputCls}
            />
            {allTech.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {allTech.map((t) => (
                  <span key={t} className="rounded-md bg-white/5 px-2 py-1 text-[11px] text-fog">{t}</span>
                ))}
              </div>
            )}
            <p className="mt-1.5 text-xs text-fog/60">Existing tags are preserved; add new ones above.</p>
          </div>
          <div>
            <label className={labelCls}>Key features (one per line)</label>
            <textarea
              name="features"
              rows={4}
              defaultValue={existingFeatures}
              placeholder={"3D outfit builder on an avatar\n360° rotate & pinch zoom\nCart with free shipping over ₹999"}
              className={inputCls}
            />
            <p className="mt-1.5 text-xs text-fog/60">Shown as a feature list on the public project page.</p>
          </div>
          <div>
            <label className={labelCls}>Marketing services provided (comma separated)</label>
            <input
              value={mktInput}
              onChange={(e) => setMktInput(e.target.value)}
              placeholder="Lead generation, SEO, Meta Ads…"
              list="marketing-services"
              className={inputCls}
            />
            <datalist id="marketing-services">
              {marketingServices.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
            {allMkt.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {allMkt.map((m) => (
                  <span key={m} className="rounded-md bg-iris/10 px-2 py-1 text-[11px] text-iris">{m}</span>
                ))}
              </div>
            )}
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className={labelCls}>Project URL</label>
              <input name="demoUrl" type="url" defaultValue={project?.demoUrl} placeholder="https://live-site…" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>GitHub URL</label>
              <input name="githubUrl" type="url" defaultValue={project?.githubUrl} placeholder="https://github.com/…" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>LinkedIn project URL</label>
              <input name="linkedinUrl" type="url" defaultValue={project?.linkedinUrl} placeholder="https://linkedin.com/…" className={inputCls} />
            </div>
          </div>
      </div>

      <div className={cn("grid gap-6", tab !== "Media" && "hidden")}>
          <ImageField name="thumbnail" defaultValue={project?.thumbnail} label="Thumbnail / card image" />
          <ImageField name="ogImage" defaultValue={project?.ogImage} label="Open Graph image (social sharing) — falls back to thumbnail" />
          <GalleryEditor defaultImages={project?.images ?? []} />
      </div>

      <div className={cn(tab !== "Case Study" && "hidden")}>
          <label className={labelCls}>Case study content</label>
          <textarea
            name="caseStudy"
            rows={16}
            defaultValue={project?.caseStudy}
            placeholder={"### Overview\nWhat the project is…\n\n### What I did\n- Built X\n- Integrated Y\n\n### Stack\nNext.js, TypeScript…"}
            className={cn(inputCls, "font-mono text-[13px] leading-relaxed")}
          />
          <p className="mt-2 text-xs text-fog/60">
            Use ### for headings, - for bullet lists, and blank lines between paragraphs.
          </p>
      </div>

      <div className={cn("grid gap-5 sm:grid-cols-2", tab !== "Publishing" && "hidden")}>
          <div>
            <label className={labelCls}>Status</label>
            <select name="status" defaultValue={project?.status || "DRAFT"} className={inputCls}>
              <option value="DRAFT">Draft — hidden from public site</option>
              <option value="PUBLISHED">Published — live on portfolio</option>
              <option value="ARCHIVED">Archived — hidden, kept for records</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Attribution</label>
            <select name="attribution" defaultValue={project?.attribution || "personal"} className={inputCls}>
              <option value="personal">Personal — I built this</option>
              <option value="contributed">Contributed — I worked on this</option>
              <option value="client">Client website — work for a client</option>
              <option value="reference">Reference — contribution unconfirmed</option>
            </select>
            <p className="mt-1.5 text-xs text-fog/60">Controls how your role is presented publicly.</p>
          </div>
          <div>
            <label className={labelCls}>Completion status</label>
            <select name="completionStatus" defaultValue={project?.completionStatus || "Completed"} className={inputCls}>
              {["Completed", "In Progress", "Prototype", "Ongoing"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Display order</label>
            <input name="order" type="number" defaultValue={project?.order ?? 0} className={inputCls} />
            <p className="mt-1.5 text-xs text-fog/60">Lower numbers appear first.</p>
          </div>
          <div className="flex items-end pb-1">
            <label className="flex cursor-pointer items-center gap-3">
              <input type="checkbox" name="featured" defaultChecked={project?.featured} className="h-4 w-4 accent-violet-500" />
              <span className="text-sm text-mist">Mark as featured</span>
            </label>
          </div>
          {project && (
            <div className="sm:col-span-2 rounded-xl border border-line/60 bg-panel/40 px-4 py-3 text-xs text-fog/70">
              Source: <span className="text-fog">{project.source}</span> · Slug is part of the public URL
              (/projects/{project.slug || "…"})
            </div>
          )}
          <input type="hidden" name="source" value={project?.source || "manual"} />
      </div>

      {state?.error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
          {state.error}
        </p>
      )}
      {state?.ok && (
        <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
          {state.message || "Saved."}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-line/60 pt-6">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris px-7 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.02] disabled:opacity-60"
        >
          {pending && <Loader2 size={15} className="animate-spin" />}
          {pending ? "Saving…" : project ? "Save changes" : "Create project"}
        </button>
        <a
          href={project ? `/projects/${project.slug}` : "/admin/projects"}
          target={project ? "_blank" : undefined}
          className="rounded-xl border border-line px-6 py-3 text-sm text-fog transition-colors hover:border-electric hover:text-mist"
        >
          {project ? "Preview live" : "Cancel"}
        </a>
        <span className="ml-auto text-xs text-fog/50">Ctrl+S to save is not wired — use the button.</span>
      </div>
    </form>
  );
}
