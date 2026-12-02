"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, X } from "lucide-react";
import { saveEntityAction, deleteEntityAction, type EntityName } from "@/app/admin/actions/content";
import type { ActionResult } from "@/app/admin/actions/auth";
import { cn } from "@/lib/utils";

export type FieldDef = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number" | "checkbox" | "csv";
  placeholder?: string;
  required?: boolean;
  full?: boolean;
};

type Item = Record<string, unknown> & { id: string };

const inputCls =
  "w-full rounded-xl border border-line bg-panel/60 px-4 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none";

export function EntityManager({
  entity,
  title,
  description,
  fields,
  items,
  emptyTitle,
}: {
  entity: EntityName;
  title: string;
  description?: string;
  fields: FieldDef[];
  items: Item[];
  emptyTitle: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const saveAction = saveEntityAction.bind(null, entity);
  const deleteAction = deleteEntityAction.bind(null, entity);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          {description && <p className="mt-2 max-w-2xl text-sm text-fog">{description}</p>}
        </div>
        <button
          onClick={() => setEditing("new")}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris px-5 py-2.5 text-sm font-medium text-white"
        >
          <Plus size={16} /> Add new
        </button>
      </div>

      {editing && (
        <EntityForm
          key={editing === "new" ? "new" : editing.id}
          entity={entity}
          action={saveAction}
          fields={fields}
          item={editing === "new" ? null : editing}
          onDone={() => { setEditing(null); router.refresh(); }}
          onCancel={() => setEditing(null)}
        />
      )}

      {items.length === 0 && !editing ? (
        <div className="card-surface rounded-2xl px-6 py-14 text-center">
          <p className="font-display text-lg font-semibold">{emptyTitle}</p>
          <p className="mt-2 text-sm text-fog">Click “Add new” to create the first entry.</p>
        </div>
      ) : (
        <div className="card-surface overflow-hidden rounded-2xl">
          <ul className="divide-y divide-line/60">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-mist">
                    {String(item[fields[0]?.key] ?? item.id)}
                  </p>
                  <p className="truncate text-xs text-fog/70">
                    {fields
                      .slice(1, 3)
                      .map((f) => String(item[f.key] ?? ""))
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditing(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-fog transition-colors hover:border-electric hover:text-mist"
                  >
                    <Pencil size={12} /> Edit
                  </button>
                  <form
                    action={deleteAction}
                    onSubmit={(e) => {
                      if (!window.confirm("Delete this entry?")) e.preventDefault();
                      const fd = new FormData(e.currentTarget);
                      fd.set("id", item.id);
                    }}
                  >
                    <input type="hidden" name="id" value={item.id} />
                    <button className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/10">
                      Delete
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function EntityForm({
  entity,
  action,
  fields,
  item,
  onDone,
  onCancel,
}: {
  entity: EntityName;
  action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>;
  fields: FieldDef[];
  item: Item | null;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(action, null);
  useEffect(() => {
    if (state?.ok) {
      const t = setTimeout(onDone, 500);
      return () => clearTimeout(t);
    }
  }, [state, onDone]);

  return (
    <div className="card-surface mb-6 rounded-2xl p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">
          {item ? "Edit entry" : "New entry"}
        </h2>
        <button onClick={onCancel} className="text-fog hover:text-mist" aria-label="Close">
          <X size={18} />
        </button>
      </div>
      <form action={formAction}>
        {item && <input type="hidden" name="id" value={item.id} />}
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => {
            const val = item ? String(item[f.key] ?? "") : "";
            if (f.type === "checkbox") {
              return (
                <label key={f.key} className="flex items-center gap-3 self-end pb-2">
                  <input
                    type="checkbox"
                    name={f.key}
                    defaultChecked={item ? Boolean(item[f.key]) : false}
                    className="h-4 w-4 accent-violet-500"
                  />
                  <span className="text-sm text-mist">{f.label}</span>
                </label>
              );
            }
            return (
              <div key={f.key} className={cn(f.full || f.type === "textarea" ? "sm:col-span-2" : "")}>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70">
                  {f.label}
                  {f.required && " *"}
                </label>
                {f.type === "textarea" ? (
                  <textarea name={f.key} rows={4} defaultValue={val} placeholder={f.placeholder} className={cn(inputCls, "font-mono text-[13px]")} />
                ) : (
                  <input
                    name={f.key}
                    type={f.type === "number" ? "number" : "text"}
                    defaultValue={val}
                    placeholder={f.placeholder}
                    required={f.required}
                    className={inputCls}
                  />
                )}
              </div>
            );
          })}
          <div className={cn("sm:col-span-2")}>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70">Display order</label>
            <input name="order" type="number" defaultValue={item ? Number(item.order ?? 0) : 0} className={cn(inputCls, "sm:max-w-32")} />
          </div>
        </div>
        {state?.error && (
          <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
            {state.error}
          </p>
        )}
        <div className="mt-5 flex items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris px-6 py-2.5 text-sm font-medium text-white disabled:opacity-60"
          >
            {pending && <Loader2 size={14} className="animate-spin" />}
            {pending ? "Saving…" : "Save"}
          </button>
          {state?.ok && <span className="text-sm text-emerald-300">Saved ✓</span>}
        </div>
      </form>
    </div>
  );
}
