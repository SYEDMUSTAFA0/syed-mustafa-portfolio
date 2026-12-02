import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader, StatCard, Badge, Card, EmptyState } from "@/components/admin/ui";
import { FolderKanban, Mail, Rocket, PencilLine, Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [published, drafts, featured, archived, messages, recentProjects, recentActivity] =
    await Promise.all([
      prisma.project.count({ where: { status: "PUBLISHED" } }),
      prisma.project.count({ where: { status: "DRAFT" } }),
      prisma.project.count({ where: { featured: true, status: "PUBLISHED" } }),
      prisma.project.count({ where: { status: "ARCHIVED" } }),
      prisma.contactMessage.count({ where: { status: "NEW" } }),
      prisma.project.findMany({
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: { id: true, title: true, status: true, updatedAt: true },
      }),
      prisma.activityLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { admin: { select: { name: true } } },
      }),
    ]);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Portfolio content overview — projects, messages and recent admin activity."
        actions={
          <Link
            href="/admin/projects/new"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris px-5 py-2.5 text-sm font-medium text-white transition-transform hover:scale-[1.02]"
          >
            <Plus size={16} /> New project
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Published projects" value={published} hint={`${featured} featured`} />
        <StatCard label="Draft projects" value={drafts} hint="Not visible publicly" />
        <StatCard label="Archived" value={archived} hint="Hidden from portfolio" />
        <StatCard label="New messages" value={messages} hint="Contact enquiries" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Recently updated projects</h2>
            <Link href="/admin/projects" className="text-xs text-electric hover:underline">
              View all
            </Link>
          </div>
          {recentProjects.length === 0 ? (
            <EmptyState title="No projects yet" description="Create your first project to see it here." />
          ) : (
            <ul className="divide-y divide-line/60">
              {recentProjects.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-iris/10 text-iris">
                      <FolderKanban size={15} />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-mist">{p.title}</p>
                      <p className="text-xs text-fog/60">
                        Updated {p.updatedAt.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={p.status === "PUBLISHED" ? "green" : p.status === "DRAFT" ? "amber" : "red"}>
                      {p.status.toLowerCase()}
                    </Badge>
                    <Link
                      href={`/admin/projects/${p.id}`}
                      className="rounded-lg border border-line p-1.5 text-fog transition-colors hover:border-electric hover:text-mist"
                      aria-label="Edit"
                    >
                      <PencilLine size={13} />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Recent activity</h2>
            <Link href="/admin/activity" className="text-xs text-electric hover:underline">
              Full log
            </Link>
          </div>
          {recentActivity.length === 0 ? (
            <p className="py-8 text-center text-sm text-fog">No activity yet.</p>
          ) : (
            <ul className="space-y-4">
              {recentActivity.map((a) => (
                <li key={a.id} className="flex gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-iris" />
                  <div>
                    <p className="text-sm text-mist">
                      <span className="font-medium">{a.admin?.name ?? "System"}</span>{" "}
                      <span className="text-fog">{a.action.replace(/_/g, " ")}</span>{" "}
                      {a.entity && <span className="text-fog/60">· {a.entity}</span>}
                    </p>
                    <p className="text-xs text-fog/50">
                      {a.createdAt.toLocaleString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <QuickLink href="/admin/github" icon={<Rocket size={18} />} title="GitHub sync" desc="Import public repos as project drafts" />
        <QuickLink href="/admin/messages" icon={<Mail size={18} />} title="Inbox" desc={`${messages} unread enquiries`} />
        <QuickLink href="/admin/settings" icon={<PencilLine size={18} />} title="Site content" desc="Hero, about, socials & contact" />
      </div>
    </div>
  );
}

function QuickLink({ href, icon, title, desc }: { href: string; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <Link href={href} className="card-surface group flex items-center gap-4 rounded-2xl p-5 transition-colors hover:border-electric/40">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-electric/15 to-iris/15 text-iris transition-transform group-hover:scale-110">
        {icon}
      </span>
      <div>
        <p className="text-sm font-semibold text-mist">{title}</p>
        <p className="text-xs text-fog">{desc}</p>
      </div>
    </Link>
  );
}
