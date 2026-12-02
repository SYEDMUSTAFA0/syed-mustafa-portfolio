"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { scrollState, SEGMENT, type SceneMeta } from "@/lib/scroll-state";

gsap.registerPlugin(ScrollTrigger);

/**
 * Ordered scene definitions. `id` must match a `data-scene` attribute in the DOM.
 * cam offsets steer the camera laterally per scene for cinematic composition.
 */
const SCENE_DEFS: { id: string; cam: SceneMeta["cam"] }[] = [
  { id: "hero", cam: { x: 0, y: 0.6, lookX: 0, lookY: 0.4 } },
  { id: "about", cam: { x: -2.4, y: 0.4, lookX: 1.6, lookY: 0.2 } },
  { id: "scale", cam: { x: 2.2, y: -0.3, lookX: -1.4, lookY: 0 } },
  { id: "industries", cam: { x: -1.8, y: 0.5, lookX: 1.9, lookY: -0.3 } },
  { id: "skills", cam: { x: 0, y: 0.9, lookX: 0, lookY: 0 } },
  { id: "projects", cam: { x: 2.6, y: 0.2, lookX: -2.2, lookY: 0 } },
  { id: "experience", cam: { x: -2.6, y: 0.3, lookX: 2.2, lookY: 0 } },
  { id: "growth", cam: { x: 1.9, y: -0.4, lookX: -1.6, lookY: 0.4 } },
  { id: "credentials", cam: { x: 0, y: 0.5, lookX: 0, lookY: 0 } },
  { id: "contact", cam: { x: 0, y: 0.2, lookX: 0, lookY: 0.3 } },
];

const DEPTH = SCENE_DEFS.length * SEGMENT;

function measureMeta(): SceneMeta[] {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const out: SceneMeta[] = [];
  for (const def of SCENE_DEFS) {
    const el = document.querySelector(`[data-scene="${def.id}"]`);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    const centerDocY = rect.top + window.scrollY + rect.height / 2;
    const p = Math.min(1, Math.max(0, (centerDocY - window.innerHeight / 2) / maxScroll));
    out.push({ id: def.id, z: -p * DEPTH - SEGMENT * 0.45, cam: def.cam });
  }
  // ascending z (deepest first) for camera bracketing
  out.sort((a, b) => a.z - b.z);
  return out;
}

export function ScrollDriver() {
  useEffect(() => {
    scrollState.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollState.coarse = window.matchMedia("(pointer: coarse)").matches;

    /* ---------------- Lenis smooth scroll ---------------- */
    const lenis = new Lenis({
      lerp: scrollState.reduced ? 1 : 0.09,
      smoothWheel: !scrollState.reduced,
    });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // anchor navigation through Lenis
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]');
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -72, duration: 1.4 });
    };
    document.addEventListener("click", onClick);

    /* ---------------- pointer ---------------- */
    const onMove = (e: MouseEvent) => {
      scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    /* ---------------- world-Z + progress ---------------- */
    const updateWorld = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      scrollState.progress = p;
      scrollState.worldZ = -p * DEPTH;
    };
    updateWorld();
    window.addEventListener("scroll", updateWorld, { passive: true });
    window.addEventListener("resize", updateWorld);

    /* ---------------- measured scene metas ---------------- */
    const refreshMeta = () => {
      scrollState.sceneMeta = measureMeta();
      ScrollTrigger.refresh();
    };
    refreshMeta();
    const t1 = setTimeout(refreshMeta, 500);
    const t2 = setTimeout(refreshMeta, 1800);
    window.addEventListener("load", refreshMeta);
    window.addEventListener("resize", refreshMeta);

    /* ---------------- DOM scroll reveals ---------------- */
    const sections = gsap.utils.toArray<HTMLElement>("[data-scene]");
    const cleanups: (() => void)[] = [];
    sections.forEach((section) => {
      const reveals = section.querySelectorAll("[data-reveal]");
      if (!reveals.length) return;
      const tween = gsap.fromTo(
        reveals,
        { y: 56, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 72%",
            end: "top 30%",
            scrub: 0.6,
          },
        }
      );
      cleanups.push(() => tween.scrollTrigger?.kill());
      cleanups.push(() => tween.kill());
    });

    // hero intro — plays once on load
    const heroIntro = gsap.fromTo(
      "[data-hero-in]",
      { y: 60, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, stagger: 0.12, ease: "power3.out", delay: 0.4 }
    );

    ScrollTrigger.refresh();

    return () => {
      cleanups.forEach((fn) => fn());
      heroIntro.kill();
      gsap.ticker.remove(raf);
      lenis.destroy();
      document.removeEventListener("click", onClick);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", updateWorld);
      window.removeEventListener("resize", updateWorld);
      window.removeEventListener("load", refreshMeta);
      window.removeEventListener("resize", refreshMeta);
      clearTimeout(t1);
      clearTimeout(t2);
      ScrollTrigger.getAll().forEach((st) => st.kill());
    };
  }, []);

  return null;
}
