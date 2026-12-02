"use client";

import { useActionState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { syncGitHubReposAction } from "@/app/admin/actions/content";
import type { ActionResult } from "@/app/admin/actions/auth";

export function GitHubSyncButton() {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    syncGitHubReposAction,
    null
  );
  return (
    <div>
      <form action={formAction}>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-xl border border-line px-5 py-2.5 text-sm font-medium text-mist transition-colors hover:border-electric disabled:opacity-60"
        >
          {pending ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
          {pending ? "Syncing…" : "Sync all repos"}
        </button>
      </form>
      {state?.error && <p className="mt-2 text-xs text-red-300">{state.error}</p>}
      {state?.ok && <p className="mt-2 text-xs text-emerald-300">{state.message}</p>}
    </div>
  );
}
