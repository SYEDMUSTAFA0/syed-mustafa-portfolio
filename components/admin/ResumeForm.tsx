"use client";

import { useActionState, useRef, useState } from "react";
import { FileText, Loader2, Upload } from "lucide-react";
import { saveResumeAction } from "@/app/admin/actions/content";
import type { ActionResult } from "@/app/admin/actions/auth";

const inputCls =
  "w-full rounded-xl border border-line bg-panel/60 px-4 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none";

export function ResumeForm({ currentUrl, hasCustom }: { currentUrl: string; hasCustom: boolean }) {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    saveResumeAction,
    null
  );
  const [fileName, setFileName] = useState("");
  const [dataUrl, setDataUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      alert("Please choose a PDF file.");
      return;
    }
    if (file.size > 4_000_000) {
      alert("PDF is too large — keep it under 4MB.");
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setDataUrl(String(reader.result));
    reader.readAsDataURL(file);
  }

  return (
    <form action={formAction} className="space-y-8">
      <div className="card-surface rounded-2xl p-6">
        <h2 className="font-display mb-1 text-lg font-semibold">Upload a new PDF</h2>
        <p className="mb-5 text-sm text-fog">
          Replaces the resume served on the public site. Max 4MB.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={onFile} />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-line px-5 py-3 text-sm font-medium text-mist hover:border-electric"
          >
            <Upload size={15} /> {fileName || "Choose PDF…"}
          </button>
          {fileName && <span className="text-xs text-emerald-300">Ready: {fileName}</span>}
        </div>
        <input type="hidden" name="resumeData" value={dataUrl} />
      </div>

      <div className="card-surface rounded-2xl p-6">
        <h2 className="font-display mb-1 text-lg font-semibold">Or link an external URL</h2>
        <p className="mb-5 text-sm text-fog">
          Leave the upload empty and set a URL (Google Drive, Dropbox, CDN…). Uploading a PDF takes
          precedence.
        </p>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70">
          Resume URL
        </label>
        <input
          name="resumeUrl"
          type="url"
          defaultValue={hasCustom ? currentUrl : ""}
          placeholder="https://… or /resume/file.pdf"
          className={inputCls}
        />
      </div>

      <div className="card-surface flex items-center justify-between rounded-2xl p-6">
        <div className="flex items-center gap-3">
          <FileText size={18} className="text-iris" />
          <div>
            <p className="text-sm font-medium text-mist">Current resume</p>
            <p className="text-xs text-fog/70">
              {hasCustom ? "Custom file/URL set via admin" : "Bundled default PDF"} ·{" "}
              <a href="/dl/resume" target="_blank" className="text-electric hover:underline">preview</a>
            </p>
          </div>
        </div>
      </div>

      {state?.error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
          {state.error}
        </p>
      )}
      {state?.ok && (
        <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris px-7 py-3 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending && <Loader2 size={15} className="animate-spin" />}
        {pending ? "Saving…" : "Update resume"}
      </button>
    </form>
  );
}
