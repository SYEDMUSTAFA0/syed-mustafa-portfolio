"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import {
  MousePointerClick,
  FileText,
  Inbox,
  MessagesSquare,
  BadgeCheck,
  ShoppingBag,
} from "lucide-react";

const STAGES = [
  { label: "Traffic", sub: "Ads, search & social", icon: MousePointerClick },
  { label: "Landing Page", sub: "Message-matched experience", icon: FileText },
  { label: "Lead Capture", sub: "Forms built to convert", icon: Inbox },
  { label: "Customer Enquiry", sub: "Qualified, tracked leads", icon: MessagesSquare },
  { label: "Conversion", sub: "Optimised journeys", icon: BadgeCheck },
  { label: "Sales", sub: "Revenue outcomes", icon: ShoppingBag },
];

export function Funnel() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.75", "end 0.45"],
  });

  return (
    <div ref={ref} className="relative">
      {/* connector line */}
      <div className="absolute left-0 right-0 top-8 hidden h-px bg-line lg:block" />
      <motion.div
        className="absolute left-0 top-8 hidden h-px bg-gradient-to-r from-electric via-iris to-glow lg:block"
        style={{ scaleX: reduce ? 1 : scrollYProgress, transformOrigin: "left" }}
      />

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-6 lg:gap-4">
        {STAGES.map((s, i) => {
          const Icon = s.icon;
          const start = i / STAGES.length;
          const end = (i + 1) / STAGES.length;
          return (
            <FunnelStage
              key={s.label}
              icon={<Icon size={18} />}
              label={s.label}
              sub={s.sub}
              index={i}
              progress={scrollYProgress}
              range={[start, end]}
              reduce={!!reduce}
            />
          );
        })}
      </div>
    </div>
  );
}

function FunnelStage({
  icon,
  label,
  sub,
  index,
  progress,
  range,
  reduce,
}: {
  icon: React.ReactNode;
  label: string;
  sub: string;
  index: number;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  range: [number, number];
  reduce: boolean;
}) {
  const opacity = useTransform(progress, [range[0], range[1]], [0.35, 1]);
  const y = useTransform(progress, [range[0], range[1]], [24, 0]);
  const scale = useTransform(progress, [range[0], range[1]], [0.92, 1]);

  return (
    <motion.div
      style={reduce ? undefined : { opacity, y, scale }}
      className="relative flex flex-col items-center text-center"
    >
      <div className="relative z-10 mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-line bg-panel text-iris shadow-lg shadow-iris/10">
        {icon}
        <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-electric to-iris text-[10px] font-bold text-white">
          {index + 1}
        </span>
      </div>
      <p className="font-display text-sm font-semibold text-mist">{label}</p>
      <p className="mt-1 text-[11px] leading-snug text-fog/70">{sub}</p>
    </motion.div>
  );
}
