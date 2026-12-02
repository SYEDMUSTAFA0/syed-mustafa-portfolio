import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-fog">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "green" | "amber" | "blue" | "red" | "violet";
}) {
  const tones = {
    neutral: "bg-white/5 text-fog border-line",
    green: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
    amber: "bg-amber-500/10 text-amber-300 border-amber-500/30",
    blue: "bg-electric/10 text-electric border-electric/30",
    red: "bg-red-500/10 text-red-300 border-red-500/30",
    violet: "bg-iris/10 text-iris border-iris/30",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider", tones[tone])}>
      {children}
    </span>
  );
}

export function statusTone(status: string): "green" | "amber" | "red" | "neutral" {
  switch (status) {
    case "PUBLISHED": return "green";
    case "DRAFT": return "amber";
    case "ARCHIVED": return "red";
    default: return "neutral";
  }
}

export function messageTone(status: string): "blue" | "green" | "neutral" | "amber" {
  switch (status) {
    case "NEW": return "blue";
    case "READ": return "neutral";
    case "REPLIED": return "green";
    case "ARCHIVED": return "amber";
    default: return "neutral";
  }
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="card-surface flex flex-col items-center rounded-2xl px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-electric/20 to-iris/20 text-iris">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5" />
          <path d="M12 22V12" />
        </svg>
      </div>
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm text-fog">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("card-surface rounded-2xl p-6", className)}>{children}</div>;
}

export function StatCard({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <Card>
      <p className="text-xs font-medium uppercase tracking-wider text-fog/60">{label}</p>
      <p className="font-display mt-2 text-3xl font-bold">{value}</p>
      {hint && <p className="mt-1 text-xs text-fog/60">{hint}</p>}
    </Card>
  );
}
