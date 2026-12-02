"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  Globe,
  Image as ImageIcon,
  Link2,
  Loader2,
  Sparkles,
} from "lucide-react";
import {
  previewImportAction,
  importProjectFromUrlAction,
  bulkImportAction,
  type ImportPreview,
  type BulkImportResult,
} from "@/app/admin/actions/import";
import type { ActionResult } from "@/app/admin/actions/auth";
import { ImportForm } from "./ImportForm";

const inputCls =
  "w-full rounded-xl border border-line bg-panel/60 px-4 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none";
const labelCls = "mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70";

function isLinkedIn(u: string) {
  try {
    return /(^|\.)linkedin\.com$/i.test(new URL(u).hostname);
  } catch {
    return false;
  }
}

export function SmartImport() {
  // ---- URL preview flow ----
  const [url, setUrl] = useState("");
  const [wantScreenshot, setWantScreenshot] = useState(false);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [previewing, startPreview] = useTransition();
  const [previewError, setPreviewError] = useState("");

  // ---- Editable draft fields (prefilled from preview) ----
  const [f, setF] = useState({
    title: "",
    tagline: "",
    description: "",
    industry: "",
    clientName: "",
    category: "",
    year: "",
    role: "",
    technologies: "",
    marketingServices: "",
    demoUrl: "",
    githubUrl: "",
    linkedinUrl: "",
    thumbnail: "",
    ogImage: "",
    notes: "",
    sourceUrl: "",
  });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  const [saveState, saveAction, saving] = useActionState<ActionResult | null, FormData>(
    importProjectFromUrlAction,
    null
  );

  // ---- Bulk flow ----
  const [bulkText, setBulkText] = useState("");
  const [bulkResult, setBulkResult] = useState<BulkImportResult | null>(null);
  const [bulkPending, startBulk] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  function runPreview() {
    setPreviewError("");
    setPreview(null);
    startPreview(async () => {
      const res = await previewImportAction({ url, screenshot: wantScreenshot });
      if (!res.ok) {
        setPreviewError(res.error ?? "Preview failed.");
        return;
      }
      setPreview(res);
      const desc = res.description ?? "";
      setF({
        ...f,
        title: res.title ?? "",
        tagline: desc.slice(0, 200),
        description: desc,
        thumbnail: res.image ?? "",
        ogImage: res.image ?? "",
        sourceUrl: res.url ?? url,
        linkedinUrl: res.url && isLinkedIn(res.url) ? res.url : "",
        demoUrl: res.url && !isLinkedIn(res.url) ? res.url : "",
      });
    });
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setBulkText(String(reader.result ?? ""));
    reader.readAsText(file);
  }

  function runBulk() {
    setBulkResult(null);
    startBulk(async () => {
      setBulkResult(await bulkImportAction({ text: bulkText }));
    });
  }

  return (
    <div className="space-y-8">
      {/* ============ URL IMPORT ============ */}
      <section className="card-surface rounded-2xl p-6 sm:p-8">
        <div className="mb-5 flex items-center gap-2">
          <Link2 size={17} className="text-electric" />
          <h2 className="font-display text-lg font-semibold">Import from URL</h2>
        </div>
        <p className="mb-5 text-sm text-fog">
          Paste a live project URL (or a public LinkedIn project URL). We fetch the site&apos;s
          Open Graph metadata — title, description and image — then let you edit everything before
          saving as a draft. Nothing is scraped from private LinkedIn data.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://yoursite.com/project or https://linkedin.com/in/…"
            className={inputCls}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), runPreview())}
          />
          <button
            type="button"
            onClick={runPreview}
            disabled={previewing || !url.trim()}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris px-5 py-2.5 text-sm font-medium text-white transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {previewing ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
            {previewing ? "Fetching…" : "Fetch preview"}
          </button>
        </div>
        <label className="mt-3 flex items-center gap-2 text-xs text-fog">
          <input
            type="checkbox"
            checked={wantScreenshot}
            onChange={(e) => setWantScreenshot(e.target.checked)}
            className="accent-electric"
          />
          No OG image? Generate a screenshot fallback (uses an external screenshot service)
        </label>

        {previewError && (
          <p className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
            <AlertTriangle size={15} className="mt-0.5 shrink-0" /> {previewError}
          </p>
        )}

        {preview?.ok && (
          <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <CheckCircle2 size={14} /> Preview — edit anything before saving
            </p>
            <div className="flex gap-4">
              {preview.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview.image}
                  alt=""
                  className="h-20 w-32 shrink-0 rounded-lg border border-line object-cover"
                />
              ) : (
                <div className="flex h-20 w-32 shrink-0 items-center justify-center rounded-lg border border-dashed border-line text-fog/50">
                  <ImageIcon size={20} />
                </div>
              )}
              <div className="min-w-0 text-sm">
                <p className="truncate font-medium text-mist">{preview.title || "(no title)"}</p>
                <p className="mt-1 line-clamp-2 text-fog">{preview.description || "(no description)"}</p>
                <p className="mt-1 truncate text-xs text-fog/60">{preview.finalUrl}</p>
                {preview.imageSource && (
                  <p className="mt-1 text-xs text-iris">Image source: {preview.imageSource}</p>
                )}
              </div>
            </div>
            {preview.warnings && preview.warnings.length > 0 && (
              <ul className="mt-3 space-y-1">
                {preview.warnings.map((w) => (
                  <li key={w} className="flex items-start gap-1.5 text-xs text-amber-300/90">
                    <AlertTriangle size={12} className="mt-0.5 shrink-0" /> {w}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {preview?.ok && (
          <form action={saveAction} className="mt-6 grid gap-5 border-t border-line/60 pt-6 sm:grid-cols-2">
            <input type="hidden" name="sourceUrl" value={f.sourceUrl} />
            <div className="sm:col-span-2">
              <label className={labelCls}>Project title *</label>
              <input name="title" required value={f.title} onChange={set("title")} className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Tagline</label>
              <input name="tagline" value={f.tagline} onChange={set("tagline")} className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Description</label>
              <textarea name="description" rows={4} value={f.description} onChange={set("description")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Industry</label>
              <input name="industry" value={f.industry} onChange={set("industry")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Client / brand name</label>
              <input name="clientName" value={f.clientName} onChange={set("clientName")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <input name="category" value={f.category} className={inputCls} placeholder="Web Application" />
            </div>
            <div>
              <label className={labelCls}>Year</label>
              <input name="year" value={f.year} onChange={set("year")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Role</label>
              <input name="role" value={f.role} onChange={set("role")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Technologies (comma separated)</label>
              <input name="technologies" value={f.technologies} onChange={set("technologies")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Marketing services (comma separated)</label>
              <input name="marketingServices" value={f.marketingServices} onChange={set("marketingServices")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Live project URL</label>
              <input name="demoUrl" type="url" value={f.demoUrl} onChange={set("demoUrl")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>GitHub URL</label>
              <input name="githubUrl" type="url" value={f.githubUrl} onChange={set("githubUrl")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>LinkedIn project URL</label>
              <input name="linkedinUrl" type="url" value={f.linkedinUrl} onChange={set("linkedinUrl")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Thumbnail URL</label>
              <input name="thumbnail" type="url" value={f.thumbnail} onChange={set("thumbnail")} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>OG image URL</label>
              <input name="ogImage" type="url" value={f.ogImage} onChange={set("ogImage")} className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Notes / case study</label>
              <textarea name="notes" rows={3} value={f.notes} onChange={set("notes")} className={inputCls} />
            </div>

            {saveState?.error && (
              <p className="sm:col-span-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
                {saveState.error}
              </p>
            )}
            {saveState?.ok && (
              <p className="sm:col-span-2 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
                <CheckCircle2 size={15} /> {saveState.message}
              </p>
            )}

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris px-7 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.02] disabled:opacity-60"
              >
                {saving && <Loader2 size={15} className="animate-spin" />}
                {saving ? "Saving…" : "Save as draft"}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* ============ BULK IMPORT ============ */}
      <section className="card-surface rounded-2xl p-6 sm:p-8">
        <div className="mb-5 flex items-center gap-2">
          <FileUp size={17} className="text-electric" />
          <h2 className="font-display text-lg font-semibold">Bulk import (JSON / CSV)</h2>
        </div>
        <p className="mb-5 text-sm text-fog">
          Upload or paste a <code className="rounded bg-white/10 px-1 text-xs">.json</code> /{" "}
          <code className="rounded bg-white/10 px-1 text-xs">.csv</code> file with your projects. Columns
          are matched flexibly (title/name, description, url/link/website, github, linkedin,
          industry, technologies…). Rows with a URL get their Open Graph metadata fetched automatically.
          Duplicates are skipped; everything lands as a draft.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <input ref={fileRef} type="file" accept=".json,.csv,.txt" onChange={onFile} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm text-mist transition-colors hover:border-electric"
          >
            <FileUp size={15} /> Choose file
          </button>
          <span className="text-xs text-fog/60">or paste content below — max 50 projects</span>
        </div>
        <textarea
          value={bulkText}
          onChange={(e) => setBulkText(e.target.value)}
          rows={8}
          placeholder={'[\n  { "title": "My Project", "description": "…", "url": "https://…" }\n]\n\n— or —\n\ntitle,description,url,technologies\nMy Project,A great app,https://…,React,Node'}
          className={`${inputCls} mt-4 font-mono text-xs`}
        />
        <button
          type="button"
          onClick={runBulk}
          disabled={bulkPending || !bulkText.trim()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris px-7 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.02] disabled:opacity-60"
        >
          {bulkPending && <Loader2 size={15} className="animate-spin" />}
          {bulkPending ? "Importing…" : "Import drafts"}
        </button>

        {bulkResult && (
          <div className="mt-5 rounded-xl border border-line bg-panel/40 p-4 text-sm">
            {bulkResult.ok ? (
              <>
                <p className="flex items-center gap-2 text-emerald-300">
                  <CheckCircle2 size={15} />
                  Imported {bulkResult.created ?? 0} draft{(bulkResult.created ?? 0) === 1 ? "" : "s"}
                  {(bulkResult.skipped ?? 0) > 0 && ` · skipped ${bulkResult.skipped} duplicate/empty`}
                  {(bulkResult.failed?.length ?? 0) > 0 && ` · ${bulkResult.failed!.length} failed`}
                </p>
                {bulkResult.drafts && bulkResult.drafts.length > 0 && (
                  <ul className="mt-3 grid gap-1 sm:grid-cols-2">
                    {bulkResult.drafts.slice(0, 20).map((d) => (
                      <li key={d.id}>
                        <Link
                          href={`/admin/projects/${d.id}`}
                          className="truncate text-electric hover:underline"
                        >
                          {d.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                {bulkResult.failed && bulkResult.failed.length > 0 && (
                  <ul className="mt-3 space-y-1">
                    {bulkResult.failed.map((f2, i) => (
                      <li key={i} className="text-xs text-red-300">
                        {f2.title}: {f2.error}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <p className="text-red-300">{bulkResult.error}</p>
            )}
          </div>
        )}
      </section>

      {/* ============ MANUAL ============ */}
      <section className="rounded-2xl border border-line/60 p-6 sm:p-8">
        <h2 className="font-display mb-2 flex items-center gap-2 text-lg font-semibold">
          <Globe size={17} className="text-electric" /> Manual entry
        </h2>
        <p className="mb-5 text-sm text-fog">
          Paste details from LinkedIn, a CV, or anywhere else.
        </p>
        <ImportForm />
      </section>
    </div>
  );
}
