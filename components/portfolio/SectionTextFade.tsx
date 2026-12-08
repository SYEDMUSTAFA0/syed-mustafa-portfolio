"use client";

import { useEffect } from "react";

function isEl(node: Element | null | undefined): node is HTMLElement {
  return node instanceof HTMLElement;
}

/**
 * Scroll-driven fade reveal for section text.
 * For every [data-section], picks the primary content blocks and
 * fades them up with a stagger when the section enters the viewport.
 */
export function SectionTextFade() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const blocksFor = (sec: HTMLElement): HTMLElement[] => {
      const inner = sec.querySelector<HTMLElement>(":scope > div");
      const topLevel = Array.from(sec.children).filter(isEl);
      const extra = topLevel.filter((c) => c !== inner);

      let nodes = inner
        ? Array.from(inner.children).filter(isEl)
        : topLevel;

      // Single wrapper (e.g. a 2-col grid) — go one level deeper for a nicer stagger
      if (nodes.length <= 1 && isEl(nodes[0])) {
        const deeper = Array.from(nodes[0].children).filter(isEl);
        if (deeper.length > 1) nodes = deeper;
      }

      return [...extra, ...nodes];
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const sec = entry.target as HTMLElement;
          const blocks = blocksFor(sec).filter(
            (b) => b.offsetHeight > 0 && !b.closest("[data-no-fade]")
          );
          blocks.forEach((el, i) => {
            el.animate(
              [
                { opacity: 0, transform: "translateY(28px)", filter: "blur(6px)" },
                { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" },
              ],
              {
                duration: 750,
                delay: i * 110,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                fill: "forwards",
              }
            );
          });
          io.unobserve(sec);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -48px 0px" }
    );

    document
      .querySelectorAll<HTMLElement>("[data-section]")
      .forEach((s) => io.observe(s));

    return () => io.disconnect();
  }, []);

  return null;
}
