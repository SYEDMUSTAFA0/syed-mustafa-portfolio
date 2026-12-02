"use client";

import { useActionState } from "react";
import { loginAction, type ActionResult } from "@/app/admin/actions/auth";
import { Loader2, Lock, Mail } from "lucide-react";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    loginAction,
    null
  );

  return (
    <form action={formAction} className="card-surface w-full max-w-md rounded-3xl p-8 sm:p-10">
      <div className="mb-8">
        <p className="font-display text-2xl font-bold">
          Admin<span className="text-gradient">.</span>
        </p>
        <p className="mt-1 text-sm text-fog">Sign in to manage the portfolio</p>
      </div>

      <label className="mb-4 block">
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70">
          Email
        </span>
        <div className="relative">
          <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-fog/60" />
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="admin@example.com"
            className="w-full rounded-xl border border-line bg-panel/60 py-3 pl-10 pr-4 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none"
          />
        </div>
      </label>

      <label className="mb-6 block">
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70">
          Password
        </span>
        <div className="relative">
          <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-fog/60" />
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••••"
            className="w-full rounded-xl border border-line bg-panel/60 py-3 pl-10 pr-4 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none"
          />
        </div>
      </label>

      {state?.error && (
        <p className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris py-3.5 text-sm font-medium text-white transition-transform hover:scale-[1.01] disabled:opacity-60"
      >
        {pending && <Loader2 size={16} className="animate-spin" />}
        {pending ? "Signing in…" : "Sign in"}
      </button>

      <p className="mt-6 text-center text-xs text-fog/60">
        Protected area · Rate limited · Sessions expire after 7 days
      </p>
    </form>
  );
}
