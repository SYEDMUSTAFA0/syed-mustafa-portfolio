"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import gsap from "gsap";

type CursorMode = "default" | "view" | "open" | "drag";

const LABELS: Record<CursorMode, string> = {
  default: "",
  view: "VIEW",
  open: "OPEN",
  drag: "DRAG",
};

export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);
  const ringX = useMotionValue(-100);
  const ringY = useMotionValue(-100);
  const ringSX = useSpring(ringX, { stiffness: 260, damping: 28, mass: 0.6 });
  const ringSY = useSpring(ringY, { stiffness: 260, damping: 28, mass: 0.6 });
  const magneticRefs = useRef<HTMLElement[]>([]);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    setEnabled(true);
    document.documentElement.classList.add("custom-cursor");

    const onMove = (e: MouseEvent) => {
      dotX.set(e.clientX);
      dotY.set(e.clientY);
      ringX.set(e.clientX);
      ringY.set(e.clientY);
      const t = e.target as HTMLElement;
      const tagged = t.closest<HTMLElement>("[data-cursor]");
      if (tagged?.dataset.cursor && tagged.dataset.cursor in LABELS) {
        setMode(tagged.dataset.cursor as CursorMode);
      } else if (t.closest("a,button,[data-hover]")) {
        setMode("view");
      } else {
        setMode("default");
      }
      // magnetic elements
      for (const el of magneticRefs.current) {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        const max = 90;
        if (dist < max + r.width / 2) {
          const f = (1 - Math.min(1, dist / (max + r.width / 2))) * 0.35;
          gsap.to(el, { x: dx * f, y: dy * f, duration: 0.4, ease: "power3.out" });
        } else {
          gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1,0.4)" });
        }
      }
    };

    const collect = () => {
      magneticRefs.current = Array.from(document.querySelectorAll<HTMLElement>("[data-magnetic]"));
    };
    collect();
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("load", collect);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("load", collect);
    };
  }, [dotX, dotY, ringX, ringY]);

  if (!enabled) return null;
  const active = mode !== "default";

  return (
    <>
      {/* trailing ring / label */}
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[80] flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-iris/50 mix-blend-difference"
        style={{ x: ringSX, y: ringSY, scale: active ? 1.6 : 1, opacity: active ? 0.95 : 0.45 }}
        transition={{ duration: 0.25 }}
      >
        {active && (
          <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white">
            {LABELS[mode]}
          </span>
        )}
      </motion.div>
      {/* dot */}
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[81] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric"
        style={{ x: dotX, y: dotY }}
      />
    </>
  );
}
