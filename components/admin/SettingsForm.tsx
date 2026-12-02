"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { saveSettingsAction } from "@/app/admin/actions/content";
import type { ActionResult } from "@/app/admin/actions/auth";

export type SettingField = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "url" | "checkbox";
  placeholder?: string;
  rows?: number;
  defaultValue?: string;
};

const inputCls =
  "w-full rounded-xl border border-line bg-panel/60 px-4 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none";

export function SettingsForm({ sections }: { sections: { title: string; fields: SettingField[] }[] }) {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    saveSettingsAction,
    null
  );

  return (
    <form action={formAction} className="space-y-8">
      {sections.map((section) => (
        <div key={section.title} className="card-surface rounded-2xl p-6">
          <h2 className="font-display mb-5 text-lg font-semibold">{section.title}</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {section.fields.map((f) => (
              <div key={f.name} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70">
                  {f.label}
                </label>
                {f.type === "checkbox" ? (
                  <>
                    <input type="hidden" name={"__present_" + f.name} value="true" />
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-panel/40 px-4 py-3 text-sm text-mist">
                      <input
                        name={f.name}
                        type="checkbox"
                        value="true"
                        defaultChecked={f.defaultValue === "true"}
                        className="h-4 w-4 accent-orange-400"
                      />
                      Show on the public portfolio
                    </label>
                  </>
                ) : f.type === "textarea" ? (
                  <textarea
                    name={f.name}
                    rows={f.rows ?? 4}
                    defaultValue={f.defaultValue}
                    placeholder={f.placeholder}
                    className={inputCls}
                  />
                ) : (
                  <input
                    name={f.name}
                    type={f.type === "url" ? "url" : "text"}
                    defaultValue={f.defaultValue}
                    placeholder={f.placeholder}
                    className={inputCls}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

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

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris px-7 py-3 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending && <Loader2 size={15} className="animate-spin" />}
        {pending ? "Saving…" : "Save changes"}
      </button>
      <p className="ml-3 inline text-xs text-fog/60">Changes go live on the public site immediately.</p>
    </form>
  );
}
