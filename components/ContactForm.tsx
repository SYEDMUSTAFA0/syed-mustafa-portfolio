"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          subject: data.get("subject"),
          message: data.get("message"),
          website: data.get("website"), // honeypot
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Something went wrong");
      setStatus("done");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  if (status === "done") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="card-surface flex flex-col items-center rounded-2xl p-12 text-center"
      >
        <CheckCircle2 size={40} className="mb-4 text-glow" />
        <h3 className="font-display text-xl font-semibold">Message sent</h3>
        <p className="mt-2 text-sm text-fog">
          Thanks for reaching out — I'll get back to you soon.
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-6 text-sm text-electric hover:underline"
        >
          Send another message
        </button>
      </motion.div>
    );
  }

  const inputCls =
    "w-full rounded-xl border border-line bg-panel/60 px-4 py-3 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none transition-colors";

  return (
    <form onSubmit={onSubmit} className="card-surface space-y-4 rounded-2xl p-6 sm:p-8">
      {/* honeypot — hidden from humans */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="name" required placeholder="Your name" className={inputCls} />
        <input name="email" type="email" required placeholder="Your email" className={inputCls} />
      </div>
      <input name="subject" placeholder="Subject (optional)" className={inputCls} />
      <textarea
        name="message"
        required
        rows={5}
        placeholder="Tell me about your project or opportunity…"
        className={inputCls}
      />
      {status === "error" && <p className="text-sm text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-electric to-iris px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.02] disabled:opacity-60"
      >
        {status === "loading" ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        Send Message
      </button>
    </form>
  );
}
