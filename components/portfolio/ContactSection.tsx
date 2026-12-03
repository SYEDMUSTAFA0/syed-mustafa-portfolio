"use client";

import { useState, type FormEvent } from "react";
import { ArrowUp, Check, CheckCircle2, Copy, Loader2, Mail, MapPin, Send } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/BrandIcons";

export function ContactSection({
  siteName,
  email,
  location,
  githubUrl,
  linkedinUrl,
  resumeUrl,
}: {
  siteName: string;
  email: string;
  location: string;
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl: string;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          subject: data.get("subject"),
          message: data.get("message"),
          website: data.get("website"),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to send message.");
      setStatus("done");
      form.reset();
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Failed to send message.");
    }
  }

  function copyEmail() {
    if (!email) return;
    navigator.clipboard?.writeText(email);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <section
        id="contact"
        data-section="contact"
        className="relative py-24 sm:py-32"
      >
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Channel Info */}
            <div className="lg:col-span-5">
              <p className="font-mono text-xs font-semibold tracking-[0.2em] text-cyan-300 uppercase">
                09 // Direct Transmission
              </p>
              <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.03] tracking-[-0.03em] text-mist sm:text-5xl">
                Ready to architect{" "}
                <span className="text-gradient">your next build.</span>
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#aec3d4]">
                Available for full-stack web applications, interactive digital experiences, custom platforms, and growth-focused engineering collaborations.
              </p>

              <div className="mt-8 space-y-3">
                {email && (
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-cyan-200/15 bg-[#071321]/85 px-4 py-3.5">
                    <a
                      href={`mailto:${email}`}
                      className="inline-flex min-w-0 items-center gap-3 text-sm font-medium text-mist hover:text-cyan-200"
                    >
                      <Mail size={16} className="shrink-0 text-cyan-300" />
                      <span className="truncate">{email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      aria-label="Copy email address"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-cyan-200/20 px-2.5 py-1 font-mono text-xs text-[#9cb4c7] hover:border-cyan-300/50 hover:text-mist"
                    >
                      {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                )}

                {location && (
                  <div className="flex items-center gap-3 rounded-2xl border border-cyan-200/12 bg-[#06101c]/75 px-4 py-3.5 text-sm text-[#a6bed0]">
                    <MapPin size={16} className="shrink-0 text-violet-300" />
                    <span>{location}</span>
                  </div>
                )}
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/20 bg-[#071320]/80 px-4 py-2.5 text-sm font-medium text-mist transition-colors hover:border-cyan-300/50"
                  >
                    <GithubIcon className="h-4 w-4" /> GitHub
                  </a>
                )}
                {linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/20 bg-[#071320]/80 px-4 py-2.5 text-sm font-medium text-mist transition-colors hover:border-cyan-300/50"
                  >
                    <LinkedinIcon className="h-4 w-4" /> LinkedIn
                  </a>
                )}
                {resumeUrl && (
                  <a
                    href={resumeUrl}
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/35 bg-cyan-400/10 px-4 py-2.5 text-sm font-medium text-cyan-100 transition-colors hover:bg-cyan-400/20"
                  >
                    Resume PDF
                  </a>
                )}
              </div>
            </div>

            {/* Right Working Contact Form */}
            <div className="lg:col-span-7">
              <div className="quantum-glass rounded-3xl p-6 sm:p-8 lg:p-10">
                {status === "done" ? (
                  <div className="flex flex-col items-center py-10 text-center">
                    <CheckCircle2 size={44} className="text-cyan-300" />
                    <h3 className="mt-4 font-display text-2xl font-semibold text-mist">
                      Transmission Received
                    </h3>
                    <p className="mt-2 max-w-md text-sm text-[#a6bed0]">
                      Thank you for reaching out. Your message has been logged and I will respond shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="mt-6 rounded-xl border border-cyan-300/40 bg-cyan-400/12 px-5 py-2.5 text-xs font-semibold tracking-wider text-cyan-100 uppercase hover:bg-cyan-400/20"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={onSubmit} className="space-y-5">
                    {/* Honeypot field */}
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      className="hidden"
                      aria-hidden="true"
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-2 block font-mono text-xs tracking-[0.14em] text-[#9cb4c7] uppercase"
                        >
                          Name *
                        </label>
                        <input
                          id="contact-name"
                          name="name"
                          required
                          placeholder="Your name"
                          className="w-full rounded-xl border border-cyan-200/18 bg-[#040a12]/90 px-4 py-3 text-sm text-mist placeholder:text-[#5d778b] focus:border-cyan-300 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-2 block font-mono text-xs tracking-[0.14em] text-[#9cb4c7] uppercase"
                        >
                          Email *
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          required
                          placeholder="you@company.com"
                          className="w-full rounded-xl border border-cyan-200/18 bg-[#040a12]/90 px-4 py-3 text-sm text-mist placeholder:text-[#5d778b] focus:border-cyan-300 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="mb-2 block font-mono text-xs tracking-[0.14em] text-[#9cb4c7] uppercase"
                      >
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        name="subject"
                        placeholder="Web application, product build, or collaboration"
                        className="w-full rounded-xl border border-cyan-200/18 bg-[#040a12]/90 px-4 py-3 text-sm text-mist placeholder:text-[#5d778b] focus:border-cyan-300 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-2 block font-mono text-xs tracking-[0.14em] text-[#9cb4c7] uppercase"
                      >
                        Project Brief *
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        required
                        rows={5}
                        placeholder="Tell me about your product goals, timeline, or technical requirements."
                        className="w-full resize-y rounded-xl border border-cyan-200/18 bg-[#040a12]/90 px-4 py-3 text-sm text-mist placeholder:text-[#5d778b] focus:border-cyan-300 focus:outline-none"
                      />
                    </div>

                    {status === "error" && (
                      <p role="alert" className="rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
                        {errorMsg}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                      <button
                        type="submit"
                        disabled={status === "loading"}
                        className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-300 px-6 py-3.5 text-sm font-semibold text-[#030a12] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                      >
                        {status === "loading" ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Send size={16} />
                        )}
                        {status === "loading" ? "Sending..." : "Send Message"}
                      </button>

                      <span className="font-mono text-xs text-[#7f9aad]">
                        Direct CMS inbox delivery
                      </span>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-cyan-200/12 bg-[#02060b]/90 backdrop-blur-lg">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-4 px-5 py-7 text-xs text-[#8ba5b8] sm:flex-row sm:px-8">
          <p className="font-mono">
            © {new Date().getFullYear()} {siteName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="#projects" className="hover:text-cyan-200">Projects</a>
            <a href="#capabilities" className="hover:text-cyan-200">Capabilities</a>
            <a href="#contact" className="hover:text-cyan-200">Contact</a>
            <a
              href="#hero"
              className="inline-flex items-center gap-1.5 font-mono text-cyan-200 hover:text-white"
            >
              Top <ArrowUp size={13} />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
