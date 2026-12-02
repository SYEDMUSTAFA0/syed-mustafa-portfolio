"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, Download, Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

export function Hero({
  title,
  tagline,
  subtitle,
  githubUrl,
  linkedinUrl,
  resumeUrl,
  email,
}: {
  title: string;
  tagline: string;
  subtitle: string;
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl: string;
  email: string;
}) {
  const reduce = useReducedMotion();
  const anim = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 30 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section id="top" className="relative flex min-h-svh items-center overflow-hidden">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]" />
      <div className="pointer-events-none absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-electric/15 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-1/4 h-96 w-96 rounded-full bg-iris/15 blur-[120px]" />

      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[55%] lg:block">
        <HeroScene />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-24 pt-32 lg:px-8">
        <motion.p
          {...anim(0)}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-panel/60 px-4 py-1.5 text-xs tracking-widest text-fog uppercase"
        >
          <span className="h-1.5 w-1.5 animate-pulse-slow rounded-full bg-glow" />
          {title} — Available for opportunities
        </motion.p>

        <h1 className="font-display max-w-4xl text-[13vw] leading-[0.95] font-bold tracking-tight sm:text-7xl lg:text-8xl">
          <motion.span {...anim(0.1)} className="block">
            {tagline.split(" ").slice(0, 2).join(" ")}
          </motion.span>
          <motion.span {...anim(0.25)} className="text-gradient block">
            {tagline.split(" ").slice(2).join(" ")}
          </motion.span>
        </h1>

        <motion.p {...anim(0.4)} className="mt-8 max-w-xl text-lg leading-relaxed text-fog">
          {subtitle}
        </motion.p>

        <motion.div {...anim(0.55)} className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href="#projects"
            className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-electric to-iris px-7 py-3.5 font-medium text-white shadow-lg shadow-iris/25 transition-transform hover:scale-[1.03]"
          >
            View Projects
            <ArrowDown size={16} className="transition-transform group-hover:translate-y-0.5" />
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full border border-line px-7 py-3.5 font-medium text-mist transition-colors hover:border-electric hover:text-white"
          >
            <Mail size={16} /> Contact Me
          </a>
          <a
            href={resumeUrl}
            className="inline-flex items-center gap-2 rounded-full border border-line px-7 py-3.5 font-medium text-mist transition-colors hover:border-electric hover:text-white"
          >
            <Download size={16} /> Resume
          </a>
        </motion.div>

        <motion.div {...anim(0.7)} className="mt-12 flex items-center gap-4">
          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm text-fog transition-colors hover:text-mist"
          >
            <GithubIcon className="h-[18px] w-[18px]" /> GitHub
          </a>
          <span className="h-4 w-px bg-line" />
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm text-fog transition-colors hover:text-mist"
          >
            <LinkedinIcon className="h-[18px] w-[18px]" /> LinkedIn
          </a>
          <span className="h-4 w-px bg-line" />
          <a href={`mailto:${email}`} className="text-sm text-fog transition-colors hover:text-mist">
            {email}
          </a>
        </motion.div>
      </div>

      <motion.div
        initial={reduce ? {} : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
      >
        <motion.div
          animate={reduce ? {} : { y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="h-10 w-6 rounded-full border border-line p-1.5"
        >
          <div className="mx-auto h-2 w-1 rounded-full bg-iris" />
        </motion.div>
      </motion.div>
    </section>
  );
}
