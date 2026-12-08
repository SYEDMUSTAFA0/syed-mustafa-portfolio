"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type AssistantVisualState =
  | "idle"
  | "activating"
  | "listening"
  | "processing"
  | "retrieving"
  | "speaking"
  | "collecting"
  | "submitting"
  | "completed"
  | "error";

const STATE_COLOR: Record<AssistantVisualState, string> = {
  idle: "#7dd3fc",
  activating: "#67e8f9",
  listening: "#34d399",
  processing: "#a78bfa",
  retrieving: "#818cf8",
  speaking: "#f0abfc",
  collecting: "#fbbf24",
  submitting: "#38bdf8",
  completed: "#4ade80",
  error: "#f87171",
};

// Animated intelligence core: pulsing rings + rotating arc segments +
// a live frequency-bar waveform driven by an AnalyserNode (when provided)
// or a synthetic idle animation.
export function AssistantVisualizer({
  state,
  size = 120,
  analyser,
  className,
}: {
  state: AssistantVisualState;
  size?: number;
  analyser?: AnalyserNode | null;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(state);
  const analyserRef = useRef(analyser);
  useEffect(() => {
    stateRef.current = state;
    analyserRef.current = analyser;
  }, [state, analyser]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    let raf = 0;
    let t = 0;
    const freqData = new Uint8Array(64);
    const cx = size / 2;
    const cy = size / 2;

    const ACTIVE = new Set(["listening", "processing", "retrieving", "speaking", "activating", "submitting"]);

    const draw = () => {
      t += 0.016;
      const s = stateRef.current;
      const color = STATE_COLOR[s] ?? STATE_COLOR.idle;
      const active = ACTIVE.has(s);
      const pulse = active ? 1 + Math.sin(t * 4) * 0.06 : 1 + Math.sin(t * 1.4) * 0.02;
      const R = size * 0.32 * pulse;

      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.translate(cx, cy);

      // outer rotating dashed ring
      ctx.save();
      ctx.rotate(t * (active ? 1.2 : 0.25));
      ctx.strokeStyle = color;
      ctx.globalAlpha = active ? 0.55 : 0.25;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.45, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // counter-rotating arc segments
      ctx.save();
      ctx.rotate(-t * (active ? 0.9 : 0.15));
      ctx.strokeStyle = color;
      ctx.globalAlpha = active ? 0.8 : 0.35;
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const a0 = (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(0, 0, R * 1.2, a0, a0 + Math.PI * 0.55);
        ctx.stroke();
      }
      ctx.restore();

      // core orb
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
      grad.addColorStop(0, color);
      grad.addColorStop(0.55, `${color}55`);
      grad.addColorStop(1, "transparent");
      ctx.globalAlpha = active ? 0.95 : 0.7;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.fill();

      // inner bright nucleus
      ctx.globalAlpha = active ? 1 : 0.8;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.22 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // waveform bars around nucleus when listening/speaking
      const an = analyserRef.current;
      const showWave = s === "listening" || s === "speaking";
      if (showWave) {
        const bars = 24;
        const baseR = R * 0.55;
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        for (let i = 0; i < bars; i++) {
          const ang = (i / bars) * Math.PI * 2 + t * 0.6;
          let amp = 0;
          if (an) {
            an.getByteFrequencyData(freqData);
            amp = (freqData[i % freqData.length] / 255) * R * 0.45;
          } else {
            amp = (Math.sin(t * 6 + i * 0.9) * 0.5 + 0.5) * R * 0.18;
          }
          const r1 = baseR + amp;
          const r2 = baseR + amp + R * 0.06;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
          ctx.stroke();
        }
      }
      ctx.restore();
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={cn("block", className)}
      aria-hidden
    />
  );
}
