"use client";

import { useActionState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import type { ActionResult } from "@/app/admin/actions/auth";
import { reindexKnowledgeAction } from "@/app/admin/actions/assistant";

export function ReindexButton() {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    reindexKnowledgeAction,
    null
  );
  return (
    <form action={action} className="flex flex-col items-end gap-2">
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-xl border border-iris/40 bg-iris/10 px-4 py-2 text-sm font-medium text-iris transition-colors hover:bg-iris/20 disabled:opacity-60"
      >
        {pending ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
        {pending ? "Indexing…" : "Rebuild knowledge index"}
      </button>
      {state?.message && (
        <p className="max-w-xs text-right text-xs text-emerald-300">{state.message}</p>
      )}
      {state?.error && (
        <p className="max-w-xs text-right text-xs text-red-300">{state.error}</p>
      )}
    </form>
  );
}
