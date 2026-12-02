import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/admin/Sidebar";
import { MobileNav } from "@/components/admin/MobileNav";
import { Topbar } from "@/components/admin/Topbar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  const [newMessages, draftProjects] = await Promise.all([
    prisma.contactMessage.count({ where: { status: "NEW" } }),
    prisma.project.count({ where: { status: "DRAFT" } }),
  ]);

  return (
    <div className="min-h-svh bg-ink">
      <div className="hidden md:block">
        <Sidebar adminName={admin.name} adminEmail={admin.email} />
      </div>
      <MobileNav adminName={admin.name} adminEmail={admin.email} newMessages={newMessages} />
      <div className="md:pl-64">
        <Topbar adminName={admin.name} adminEmail={admin.email} />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
