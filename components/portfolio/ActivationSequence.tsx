"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

export function ActivationSequence({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fadeTimer = window.setTimeout(() => setFading(true), reduced ? 0 : 750);
    const doneTimer = window.setTimeout(
      () => {
        setVisible(false);
        onComplete();
      },
      reduced ? 16 : 1150
    );

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  function skip() {
    setFading(true);
    window.setTimeout(() => {
      setVisible(false);
      onComplete();
    }, 140);
  }

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Initializing portfolio system"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#020509]/55 backdrop-blur-md transition-opacity duration-400 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="relative flex flex-col items-center px-6 text-center">
        <div className="relative mb-7 flex h-24 w-24 items-center justify-center">
          <svg viewBox="0 0 120 120" className="h-24 w-24 animate-[spin_6s_linear_infinite]">
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="rgba(56, 232, 255, 0.28)"
              strokeWidth="1.2"
              strokeDasharray="18 10 6 10"
            />
            <circle
              cx="60"
              cy="60"
              r="40"
              fill="none"
              stroke="rgba(139, 123, 255, 0.45)"
              strokeWidth="1.2"
              strokeDasharray="48 22"
            />
          </svg>
          <span className="absolute h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_24px_rgba(56,232,255,0.9)]" />
        </div>

        <p className="font-mono text-xs tracking-[0.26em] text-cyan-200 uppercase">
          {"System Calibration // Core Online"}
        </p>
        <p className="mt-2 text-sm text-[#8fa7ba]">
          Entering Syed Mustafa Digital Architecture
        </p>

        <button
          type="button"
          onClick={skip}
          className="mt-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/35 bg-cyan-400/10 px-5 py-2 text-xs font-semibold tracking-[0.14em] text-cyan-100 uppercase transition-colors hover:bg-cyan-400/20"
        >
          Skip Intro <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
