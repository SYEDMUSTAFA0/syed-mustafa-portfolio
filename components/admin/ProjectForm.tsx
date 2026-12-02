"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { saveProjectAction } from "@/app/admin/actions/content";
import type { ActionResult } from "@/app/admin/actions/auth";
import { ImageField, GalleryEditor, UnsavedGuard } from "./client";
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
  githubUrl: string;
  demoUrl: string;
  thumbnail: string;
  technologies: string;
  caseStudy: string;
  completionStatus: string;
  source: string;
  images: { url: string; caption: string }[];
};

const TABS = ["Details", "Media", "Case Study", "Publishing"] as const;

const inputCls =
  "w-full rounded-xl border border-line bg-panel/60 px-4 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none";
const labelCls = "mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70";

export function ProjectForm({ project }: { project?: Project }) {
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
      router.refresh();
    }
  }, [state, project, router]);

  const existingTech = project ? parseJsonArray(project.technologies) : [];
  const allTech = Array.from(new Set([...existingTech, ...techInput.split(",").map((s) => s.trim()).filter(Boolean)]));

  return (
    <form action={formAction} className="space-y-6">
      <UnsavedGuard />
      {project && <input type="hidden" name="id" value={project.id} />}
      <input type="hidden" name="technologies" value={allTech.join(",")} />
      <input type="hidden" name="imagesJsonInit" value="" />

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

      {tab === "Details" && (
        <div className="grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Title *</label>
              <input name="title" required defaultValue={project?.title} placeholder="e.g. FundsIndia" className={inputCls} />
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
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelCls}>GitHub URL</label>
              <input name="githubUrl" type="url" defaultValue={project?.githubUrl} placeholder="https://github.com/…" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Live demo URL</label>
              <input name="demoUrl" type="url" defaultValue={project?.demoUrl} placeholder="https://…" className={inputCls} />
            </div>
          </div>
        </div>
      )}

      {tab === "Media" && (
        <div className="grid gap-6">
          <ImageField name="thumbnail" defaultValue={project?.thumbnail} label="Thumbnail image" />
          <GalleryEditor defaultImages={project?.images ?? []} />
        </div>
      )}

      {tab === "Case Study" && (
        <div>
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
      )}

      {tab === "Publishing" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Status</label>
            <select name="status" defaultValue={project?.status || "DRAFT"} className={inputCls}>
              <option value="DRAFT">Draft — hidden from public site</option>
              <option value="PUBLISHED">Published — live on portfolio</option>
              <option value="ARCHIVED">Archived — hidden, kept for records</option>
            </select>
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
      )}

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
