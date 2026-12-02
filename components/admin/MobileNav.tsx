"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/app/admin/actions/auth";

const LINKS = [
  ["Dashboard", "/admin"], ["Projects", "/admin/projects"], ["Skills", "/admin/skills"],
  ["Experience", "/admin/experience"], ["Education", "/admin/education"],
  ["Certifications", "/admin/certifications"], ["Achievements", "/admin/achievements"],
  ["Industries", "/admin/industries"], ["Marketing", "/admin/marketing"],
  ["Resume", "/admin/resume"], ["Messages", "/admin/messages"],
  ["GitHub Sync", "/admin/github"], ["Import", "/admin/import"],
  ["Settings", "/admin/settings"], ["SEO", "/admin/seo"],
  ["Account", "/admin/account"], ["Activity", "/admin/activity"], ["Security", "/admin/security"],
] as const;

export function MobileNav({ adminName }: { adminName: string; adminEmail: string; newMessages: number }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="sticky top-0 z-40 border-b border-line bg-coal/95 backdrop-blur-xl md:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <Link href="/admin" className="font-display font-bold" onClick={() => setOpen(false)}>
          Admin<span className="text-gradient">.</span>
        </Link>
        <button onClick={() => setOpen(!open)} aria-label="Menu" className="p-2 text-mist">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-line"
          >
            <div className="grid grid-cols-2 gap-1 px-4 py-4">
              {LINKS.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm",
                    pathname === href || (href !== "/admin" && pathname.startsWith(href))
                      ? "bg-iris/10 text-mist"
                      : "text-fog"
                  )}
                >
                  {label}
                </Link>
              ))}
              <form action={logoutAction} className="col-span-2">
                <button className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-red-300">
                  Log out ({adminName})
                </button>
              </form>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
