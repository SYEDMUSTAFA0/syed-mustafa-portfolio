"use client";

import { useActionState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { importManualProjectAction } from "@/app/admin/actions/content";
import type { ActionResult } from "@/app/admin/actions/auth";

const inputCls =
  "w-full rounded-xl border border-line bg-panel/60 px-4 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none";
const labelCls = "mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70";

export function ImportForm() {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    importManualProjectAction,
    null
  );

  return (
    <form action={formAction} className="card-surface rounded-2xl p-6 sm:p-8">
      <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-200">
        Manual import — paste project details from LinkedIn, a CV, or anywhere else. Everything is
        saved as a <strong>draft</strong> for review before publishing.
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Project title *</label>
          <input name="title" required placeholder="e.g. Client Dashboard Redesign" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Source</label>
          <select name="source" defaultValue="linkedin" className={inputCls}>
            <option value="linkedin">LinkedIn</option>
            <option value="manual">Manual entry</option>
            <option value="resume">Resume</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Tagline</label>
          <input name="tagline" placeholder="One-line summary" className={inputCls} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Description</label>
          <textarea name="description" rows={4} placeholder="Paste the project description…" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Client / brand name</label>
          <input name="clientName" placeholder="Only if public/confirmed" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Industry</label>
          <input name="industry" placeholder="e.g. E-commerce & Online Retail" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Category</label>
          <input name="category" placeholder="Web Application" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Year</label>
          <input name="year" placeholder="2025" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Role</label>
          <input name="role" placeholder="e.g. Front-End Developer" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Technologies (comma separated)</label>
          <input name="technologies" placeholder="React, Node.js, PostgreSQL" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Marketing services (comma separated)</label>
          <input name="marketingServices" placeholder="Lead generation, SEO, Meta Ads" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Live project URL</label>
          <input name="demoUrl" type="url" placeholder="https://…" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>GitHub URL</label>
          <input name="githubUrl" type="url" placeholder="https://github.com/…" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>LinkedIn project URL</label>
          <input name="linkedinUrl" type="url" placeholder="https://linkedin.com/…" className={inputCls} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Extra notes / case study notes</label>
          <textarea name="notes" rows={4} placeholder="Responsibilities, features, outcomes…" className={inputCls} />
        </div>
      </div>

      {state?.error && (
        <p className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
          {state.error}
        </p>
      )}
      {state?.ok && (
        <p className="mt-5 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
          <CheckCircle2 size={16} /> {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris px-7 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.02] disabled:opacity-60"
      >
        {pending && <Loader2 size={15} className="animate-spin" />}
        {pending ? "Importing…" : "Import as draft"}
      </button>
    </form>
  );
}
