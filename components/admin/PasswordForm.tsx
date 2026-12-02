"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { changePasswordAction } from "@/app/admin/actions/auth";
import type { ActionResult } from "@/app/admin/actions/auth";

const inputCls =
  "w-full rounded-xl border border-line bg-panel/60 px-4 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none";

export function PasswordForm() {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    changePasswordAction,
    null
  );
  return (
    <form action={formAction} className="card-surface max-w-xl rounded-2xl p-6">
      <h2 className="font-display mb-1 text-lg font-semibold">Change password</h2>
      <p className="mb-5 text-sm text-fog">Use at least 10 characters. Other sessions will be signed out.</p>
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70">Current password</label>
          <input name="current" type="password" required autoComplete="current-password" className={inputCls} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70">New password</label>
          <input name="next" type="password" required minLength={10} autoComplete="new-password" className={inputCls} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70">Confirm new password</label>
          <input name="confirm" type="password" required minLength={10} autoComplete="new-password" className={inputCls} />
        </div>
      </div>
      {state?.error && (
        <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">{state.error}</p>
      )}
      {state?.ok && (
        <p className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">{state.message}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris px-6 py-2.5 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending && <Loader2 size={14} className="animate-spin" />}
        Update password
      </button>
    </form>
  );
}
