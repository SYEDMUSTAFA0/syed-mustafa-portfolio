"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Search, ExternalLink } from "lucide-react";

const TITLES: [RegExp, string][] = [
  [/^\/admin$/, "Dashboard"],
  [/^\/admin\/projects\/new/, "New Project"],
  [/^\/admin\/projects\//, "Edit Project"],
  [/^\/admin\/projects/, "Projects"],
  [/^\/admin\/skills/, "Skills"],
  [/^\/admin\/experience/, "Experience"],
  [/^\/admin\/education/, "Education"],
  [/^\/admin\/certifications/, "Certifications"],
  [/^\/admin\/achievements/, "Achievements"],
  [/^\/admin\/industries/, "Industries"],
  [/^\/admin\/marketing/, "Marketing Services"],
  [/^\/admin\/resume/, "Resume"],
  [/^\/admin\/messages/, "Contact Messages"],
  [/^\/admin\/github/, "GitHub Integration"],
  [/^\/admin\/import/, "Import Projects"],
  [/^\/admin\/settings/, "Website Settings"],
  [/^\/admin\/seo/, "SEO Settings"],
  [/^\/admin\/account/, "Admin Account"],
  [/^\/admin\/activity/, "Activity Logs"],
  [/^\/admin\/security/, "Security"],
];

export function Topbar({ adminName, adminEmail }: { adminName: string; adminEmail: string }) {
  const pathname = usePathname();
  const title = TITLES.find(([re]) => re.test(pathname))?.[1] ?? "Admin";
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const id = window.requestAnimationFrame(() => setNow(new Date()));
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-line/60 bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-[11px] uppercase tracking-widest text-fog/50">Admin</p>
          <h2 className="font-display text-lg font-semibold leading-tight">{title}</h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative hidden sm:block">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-fog/50" />
            <input
              placeholder="Search admin…"
              className="w-48 rounded-full border border-line bg-panel/60 py-2 pl-9 pr-3 text-xs text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none lg:w-56"
            />
          </div>
          <a
            href="/"
            target="_blank"
            className="hidden items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-xs text-fog transition-colors hover:border-electric hover:text-mist sm:inline-flex"
          >
            View site <ExternalLink size={12} />
          </a>
          <div className="hidden items-center gap-2 rounded-full border border-line py-1.5 pl-1.5 pr-4 md:flex">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-electric to-iris text-xs font-bold text-white">
              {adminName.charAt(0).toUpperCase()}
            </span>
            <div className="leading-tight">
              <p className="text-xs font-medium text-mist">{adminName}</p>
              <p className="text-[10px] text-fog/60">{now ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
