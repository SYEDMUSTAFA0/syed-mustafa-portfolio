"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Award,
  Bot,
  Briefcase,
  Building2,
  ChevronLeft,
  FolderKanban,
  GraduationCap,
  History,
  LayoutDashboard,
  LogOut,
  Mail,
  Palette,
  Rocket,
  ScrollText,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  User,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/app/admin/actions/auth";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/skills", label: "Skills", icon: Wrench },
  { href: "/admin/experience", label: "Experience", icon: Briefcase },
  { href: "/admin/education", label: "Education", icon: GraduationCap },
  { href: "/admin/certifications", label: "Certifications", icon: Award },
  { href: "/admin/achievements", label: "Achievements", icon: Sparkles },
  { href: "/admin/industries", label: "Industries", icon: Building2 },
  { href: "/admin/marketing", label: "Marketing Services", icon: TrendingUp },
  { href: "/admin/resume", label: "Resume", icon: ScrollText },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/assistant", label: "AI Personal Assistant", icon: Bot },
  { href: "/admin/github", label: "GitHub Sync", icon: Rocket },
  { href: "/admin/import", label: "Import Projects", icon: FolderKanban },
  { href: "/admin/settings", label: "Website Settings", icon: Settings },
  { href: "/admin/seo", label: "SEO Settings", icon: Palette },
  { href: "/admin/account", label: "Admin Account", icon: User },
  { href: "/admin/activity", label: "Activity Logs", icon: History },
  { href: "/admin/security", label: "Security", icon: ShieldCheck },
];

export function Sidebar({ adminName, adminEmail }: { adminName: string; adminEmail: string }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-line bg-coal/90 backdrop-blur-xl transition-all duration-300",
        collapsed ? "w-[72px]" : "w-64"
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-line px-4">
        {!collapsed && (
          <Link href="/admin" className="font-display text-lg font-bold">
            Admin<span className="text-gradient">.</span>
          </Link>
        )}
        {collapsed && <span className="font-display text-lg font-bold text-iris">A.</span>}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-lg p-1.5 text-fog transition-colors hover:bg-panel hover:text-mist"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ChevronLeft size={16} className={cn("transition-transform", collapsed && "rotate-180")} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {NAV.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                    active
                      ? "bg-iris/10 text-mist"
                      : "text-fog hover:bg-panel hover:text-mist"
                  )}
                >
                  <Icon size={18} className={cn("shrink-0", active && "text-iris")} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-line p-3">
        {!collapsed && (
          <div className="mb-2 px-3">
            <p className="truncate text-sm font-medium text-mist">{adminName}</p>
            <p className="truncate text-xs text-fog/70">{adminEmail}</p>
          </div>
        )}
        <form action={logoutAction}>
          <button
            type="submit"
            title={collapsed ? "Log out" : undefined}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-fog transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={18} className="shrink-0" />
            {!collapsed && <span>Log out</span>}
          </button>
        </form>
      </div>
    </aside>
  );
}
