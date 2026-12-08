"use client";

import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { Loader2, Trash2 } from "lucide-react";
import type { ActionResult } from "@/app/admin/actions/auth";

// ---------- Delete with confirmation ----------
export function DeleteButton({
  action,
  id,
  label = "Delete",
  confirmText = "Delete this item? This cannot be undone.",
  className = "",
}: {
  action: (formData: FormData) => Promise<void>;
  id?: string;
  label?: string;
  confirmText?: string;
  className?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(confirmText)) e.preventDefault();
      }}
    >
      {id && <input type="hidden" name="id" value={id} />}
      <button
        type="submit"
        className={`inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/10 ${className}`}
      >
        <Trash2 size={13} /> {label}
      </button>
    </form>
  );
}

// ---------- Generic form bound to a server action with useActionState ----------
export function ActionForm({
  action,
  children,
  className = "",
  onSuccess,
}: {
  action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>;
  children: ReactNode;
  className?: string;
  onSuccess?: () => void;
}) {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(action, null);
  const fired = useRef(false);
  useEffect(() => {
    if (state?.ok && !fired.current) {
      fired.current = true;
      onSuccess?.();
    }
    if (state && !state.ok) fired.current = false;
  }, [state, onSuccess]);
  return (
    <form action={formAction} className={className}>
      {children}
      {state?.error && (
        <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
          {state.error}
        </p>
      )}
      {state?.ok && state.message && (
        <p className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.02] disabled:opacity-60"
      >
        {pending && <Loader2 size={15} className="animate-spin" />}
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}

// ---------- Unsaved changes guard ----------
export function UnsavedGuard() {
  const dirty = useRef(false);
  useEffect(() => {
    const mark = () => { dirty.current = true; };
    const clear = () => { dirty.current = false; };
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty.current) { e.preventDefault(); }
    };
    window.addEventListener("input", mark);
    window.addEventListener("submit", clear, true);
    window.addEventListener("portfolio:saved", clear);
    window.addEventListener("beforeunload", handler);
    return () => {
      window.removeEventListener("input", mark);
      window.removeEventListener("submit", clear, true);
      window.removeEventListener("portfolio:saved", clear);
      window.removeEventListener("beforeunload", handler);
    };
  }, []);
  return null;
}

// ---------- Image URL or upload-to-dataURL field ----------
export function ImageField({ name, defaultValue, label }: { name: string; defaultValue?: string; label?: string }) {
  const [preview, setPreview] = useState(defaultValue ?? "");
  const [value, setValue] = useState(defaultValue ?? "");
  const fileRef = useRef<HTMLInputElement>(null);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      alert("Image too large — keep under ~1.5MB or paste a URL instead.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      setPreview(url);
      setValue(url);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div>
      {label && <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70">{label}</span>}
      <div className="flex gap-3">
        <input
          value={value}
          onChange={(e) => { setValue(e.target.value); setPreview(e.target.value); }}
          placeholder="https://… or upload"
          className="flex-1 rounded-xl border border-line bg-panel/60 px-4 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none"
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onFile}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="rounded-xl border border-line px-4 py-2.5 text-xs font-medium text-fog transition-colors hover:border-electric hover:text-mist"
        >
          Upload
        </button>
      </div>
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="preview" className="mt-3 h-24 rounded-lg border border-line object-cover" />
      )}
      <input type="hidden" name={name} value={value} />
    </div>
  );
}

// ---------- Gallery editor (JSON hidden field) ----------
export function GalleryEditor({ defaultImages }: { defaultImages: { url: string; caption: string }[] }) {
  const [images, setImages] = useState(defaultImages);
  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function addFromUrl() {
    if (!url.trim()) return;
    setImages((i) => [...i, { url: url.trim(), caption: caption.trim() }]);
    setUrl(""); setCaption("");
  }
  function addFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) { alert("Image too large — keep under ~1.5MB."); return; }
    const reader = new FileReader();
    reader.onload = () => setImages((i) => [...i, { url: String(reader.result), caption: caption.trim() }]);
    reader.readAsDataURL(file);
    setCaption("");
    e.target.value = "";
  }

  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-fog/70">
        Gallery images
      </span>
      <div className="space-y-3">
        {images.map((img, idx) => (
          <div key={idx} className="flex items-center gap-3 rounded-xl border border-line bg-panel/40 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt="" className="h-14 w-20 rounded-lg object-cover" />
            <input
              value={img.caption}
              onChange={(e) => setImages((arr) => arr.map((x, i) => (i === idx ? { ...x, caption: e.target.value } : x)))}
              placeholder="Caption (optional)"
              className="flex-1 rounded-lg border border-line bg-panel/60 px-3 py-2 text-xs text-mist focus:border-electric focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setImages((arr) => arr.filter((_, i) => i !== idx))}
              className="text-fog transition-colors hover:text-red-400"
              aria-label="Remove image"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Image URL"
          className="flex-1 rounded-xl border border-line bg-panel/60 px-4 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none"
        />
        <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption" className="w-32 rounded-xl border border-line bg-panel/60 px-3 py-2.5 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none" />
        <button type="button" onClick={addFromUrl} className="rounded-xl border border-line px-4 py-2.5 text-xs font-medium text-fog hover:border-electric hover:text-mist">Add</button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={addFile} />
        <button type="button" onClick={() => fileRef.current?.click()} className="rounded-xl border border-line px-4 py-2.5 text-xs font-medium text-fog hover:border-electric hover:text-mist">Upload</button>
      </div>
      <input type="hidden" name="imagesJson" value={JSON.stringify(images)} />
    </div>
  );
}

// ---------- Submit helpers ----------
export function SubmitButton({ label = "Save", pendingLabel = "Saving…" }: { label?: string; pendingLabel?: string }) {
  return (
    <button
      type="submit"
      className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.02]"
    >
      {label}
    </button>
  );
}
