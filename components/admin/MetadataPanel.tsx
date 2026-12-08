"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, ExternalLink, Loader2, RefreshCw } from "lucide-react";
import {
  applyProjectMetadataAction,
  fetchProjectMetadataAction,
  type ProjectMetaPreview,
} from "@/app/admin/actions/import";

export function MetadataPanel({
  projectId,
  demoUrl,
  metaSourceUrl,
  metaFetchedAt,
  metaError,
}: {
  projectId: string;
  demoUrl: string;
  metaSourceUrl: string;
  metaFetchedAt: string;
  metaError: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [preview, setPreview] = useState<ProjectMetaPreview | null>(null);
  const [applyMsg, setApplyMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const hasUrl = /^https?:\/\//i.test(demoUrl || metaSourceUrl);

  function fetchMeta() {
    setApplyMsg(null);
    startTransition(async () => {
      const res = await fetchProjectMetadataAction(projectId);
      setPreview(res);
    });
  }

  function apply(mode: "empty" | "overwrite") {
    if (
      mode === "overwrite" &&
      !window.confirm(
        "Overwrite curated title, tagline, thumbnail and OG image with freshly fetched metadata? Manual edits will be replaced."
      )
    ) {
      return;
    }
    startTransition(async () => {
      const res = await applyProjectMetadataAction({ projectId, mode });
      setApplyMsg({ ok: res.ok, text: res.error || res.message || "Done." });
      if (res.ok) {
        setPreview(null);
        router.refresh();
      }
    });
  }

  return (
    <div className="rounded-xl border border-line bg-panel/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-fog/70">
            Website metadata
          </p>
          <p className="mt-1 text-xs text-fog/70">
            {metaSourceUrl ? (
              <>
                Source:{" "}
                <a
                  href={metaSourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-electric hover:underline"
                >
                  {metaSourceUrl.replace(/^https?:\/\//, "").slice(0, 60)}
                  <ExternalLink size={11} />
                </a>
              </>
            ) : (
              "No metadata source recorded"
            )}
            {metaFetchedAt && mounted && (
              <span className="ml-2 text-fog/50">
                · fetched {new Date(metaFetchedAt).toLocaleString()}
              </span>
            )}
          </p>
          {metaError && (
            <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[11px] text-amber-300">
              <AlertTriangle size={12} /> {metaError.slice(0, 140)}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={fetchMeta}
          disabled={pending || !hasUrl}
          className="inline-flex items-center gap-2 rounded-lg border border-electric/40 px-4 py-2 text-xs font-medium text-electric transition-colors hover:bg-electric/10 disabled:opacity-50"
        >
          {pending ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
          {pending ? "Fetching…" : "Fetch metadata"}
        </button>
      </div>
      {!hasUrl && (
        <p className="mt-2 text-xs text-fog/60">
          Add a project URL first — metadata is fetched from the live website.
        </p>
      )}

      {preview && (
        <div className="mt-4 rounded-lg border border-line/70 bg-black/20 p-4">
          {preview.ok ? (
            <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
              <div>
                {preview.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview.image}
                    alt="Fetched OG preview"
                    className="h-28 w-full rounded-lg border border-line object-cover"
                  />
                ) : (
                  <div className="flex h-28 items-center justify-center rounded-lg border border-dashed border-line text-[11px] text-fog/60">
                    No image found
                  </div>
                )}
                <p className="mt-1.5 text-[10px] uppercase tracking-wider text-fog/50">
                  {preview.imageSource || "no image"}
                  {preview.finalUrl && preview.finalUrl !== preview.url ? " · redirected" : ""}
                </p>
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-mist">{preview.title || "(no title)"}</p>
                {preview.siteName && (
                  <p className="text-xs text-fog/70">{preview.siteName}</p>
                )}
                {preview.description && (
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-fog">
                    {preview.description}
                  </p>
                )}
                {preview.techHints && preview.techHints.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {preview.techHints.map((t) => (
                      <span
                        key={t}
                        className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-fog"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                {preview.warnings && preview.warnings.length > 0 && (
                  <ul className="mt-2 space-y-0.5">
                    {preview.warnings.map((w) => (
                      <li
                        key={w}
                        className="flex items-center gap-1 text-[11px] text-amber-300/90"
                      >
                        <AlertTriangle size={11} /> {w}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <p className="flex items-center gap-2 text-sm text-red-300">
              <AlertTriangle size={15} /> {preview.error}
            </p>
          )}

          {preview.ok && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line/60 pt-3">
              <button
                type="button"
                onClick={() => apply("empty")}
                disabled={pending}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-electric to-iris px-4 py-2 text-xs font-medium text-white disabled:opacity-60"
              >
                {pending ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
                Apply to empty fields
              </button>
              <button
                type="button"
                onClick={() => apply("overwrite")}
                disabled={pending}
                className="rounded-lg border border-line px-4 py-2 text-xs font-medium text-fog transition-colors hover:border-amber-400/50 hover:text-amber-200 disabled:opacity-60"
              >
                Overwrite curated fields
              </button>
              <span className="text-[11px] text-fog/60">
                Fills thumbnail, OG image, tagline and merges detected technologies. Title only changes on overwrite.
              </span>
            </div>
          )}
        </div>
      )}

      {applyMsg && (
        <p
          className={`mt-3 flex items-center gap-1.5 text-xs ${applyMsg.ok ? "text-emerald-300" : "text-red-300"}`}
        >
          {applyMsg.ok ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
          {applyMsg.text}
        </p>
      )}
    </div>
  );
}
