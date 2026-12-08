import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader, Badge, statusTone, EmptyState } from "@/components/admin/ui";
import { DeleteButton } from "@/components/admin/client";
import { deleteProjectAction, duplicateProjectAction, quickProjectStatusAction } from "@/app/admin/actions/content";
import { Plus, Search, Star, ExternalLink } from "lucide-react";
import { parseJsonArray } from "@/lib/utils";

export const dynamic = "force-dynamic";

type SP = { q?: string; status?: string };

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const status = sp.status ?? "";

  const projects = await prisma.project.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { category: { contains: q } },
              { description: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: [{ order: "asc" }, { updatedAt: "desc" }],
    include: { _count: { select: { images: true } } },
  });

  const counts = await prisma.project.groupBy({ by: ["status"], _count: true });
  const countFor = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Create, edit, publish and organise portfolio projects. Drafts stay hidden until published."
        actions={
          <Link
            href="/admin/projects/new"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric to-iris px-5 py-2.5 text-sm font-medium text-white"
          >
            <Plus size={16} /> New project
          </Link>
        }
      />

      {/* Filters */}
      <form method="get" className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-52">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-fog/60" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search projects…"
            className="w-full rounded-xl border border-line bg-panel/60 py-2.5 pl-10 pr-4 text-sm text-mist placeholder:text-fog/50 focus:border-electric focus:outline-none"
          />
        </div>
        <select
          name="status"
          defaultValue={status}
          className="rounded-xl border border-line bg-panel/60 px-4 py-2.5 text-sm text-mist focus:border-electric focus:outline-none"
        >
          <option value="">All statuses</option>
          <option value="PUBLISHED">Published ({countFor("PUBLISHED")})</option>
          <option value="DRAFT">Draft ({countFor("DRAFT")})</option>
          <option value="ARCHIVED">Archived ({countFor("ARCHIVED")})</option>
        </select>
        <button className="rounded-xl border border-line px-5 py-2.5 text-sm text-mist hover:border-electric">Filter</button>
      </form>

      {projects.length === 0 ? (
        <EmptyState
          title="No projects found"
          description={q || status ? "Try adjusting your filters." : "Create your first project to showcase your work."}
          action={
            <Link href="/admin/projects/new" className="rounded-xl bg-gradient-to-r from-electric to-iris px-5 py-2.5 text-sm font-medium text-white">
              Create project
            </Link>
          }
        />
      ) : (
        <div className="card-surface overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-fog/60">
                  <th className="px-5 py-4 font-medium">Project</th>
                  <th className="px-4 py-4 font-medium">Category</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="px-4 py-4 font-medium">Tech</th>
                  <th className="px-4 py-4 font-medium">Updated</th>
                  <th className="px-5 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {projects.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <Link href={`/admin/projects/${p.id}`} className="font-medium text-mist hover:text-electric">
                        {p.title}
                      </Link>
                      <p className="mt-0.5 max-w-56 truncate text-xs text-fog/60">{p.tagline}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {p.attribution && p.attribution !== "personal" && (
                          <Badge tone={p.attribution === "reference" ? "amber" : "blue"}>
                            {p.attribution}
                          </Badge>
                        )}
                        {!p.thumbnail && !p.ogImage && (
                          <Badge tone="amber">no image</Badge>
                        )}
                        {!p.description && (
                          <Badge tone="amber">no description</Badge>
                        )}
                        {p.metaError && (
                          <Badge tone="red">fetch error</Badge>
                        )}
                        {!p.demoUrl && !p.githubUrl && (
                          <Badge tone="neutral">no link</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-fog">{p.category}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5">
                        <Badge tone={statusTone(p.status)}>{p.status.toLowerCase()}</Badge>
                        {p.featured && <Star size={12} className="fill-iris text-iris" />}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-xs text-fog">{parseJsonArray(p.technologies).slice(0, 3).join(", ")}</span>
                    </td>
                    <td className="px-4 py-4 text-xs text-fog/70">{p.updatedAt.toLocaleDateString()}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        {p.status !== "PUBLISHED" ? (
                          <form action={quickProjectStatusAction}>
                            <input type="hidden" name="id" value={p.id} />
                            <input type="hidden" name="status" value="PUBLISHED" />
                            <button className="rounded-lg border border-emerald-500/30 px-2.5 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/10">
                              Publish
                            </button>
                          </form>
                        ) : (
                          <form action={quickProjectStatusAction}>
                            <input type="hidden" name="id" value={p.id} />
                            <input type="hidden" name="status" value="DRAFT" />
                            <button className="rounded-lg border border-line px-2.5 py-1 text-[11px] font-medium text-fog hover:border-electric hover:text-mist">
                              Unpublish
                            </button>
                          </form>
                        )}
                        <form action={quickProjectStatusAction}>
                          <input type="hidden" name="id" value={p.id} />
                          <input type="hidden" name="status" value={p.status} />
                          <input type="hidden" name="featured" value={p.featured ? "off" : "on"} />
                          <button
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${p.featured ? "border-iris/40 text-iris" : "border-line text-fog hover:text-mist"}`}
                          >
                            {p.featured ? "★ Featured" : "Feature"}
                          </button>
                        </form>
                        <Link
                          href={`/projects/${p.slug}`}
                          target="_blank"
                          className="rounded-lg border border-line p-1.5 text-fog hover:border-electric hover:text-mist"
                          aria-label="Preview"
                        >
                          <ExternalLink size={13} />
                        </Link>
                        <form action={duplicateProjectAction}>
                          <input type="hidden" name="id" value={p.id} />
                          <button className="rounded-lg border border-line px-2.5 py-1 text-[11px] font-medium text-fog hover:border-electric hover:text-mist">
                            Duplicate
                          </button>
                        </form>
                        <DeleteButton action={deleteProjectAction} id={p.id} confirmText={`Delete "${p.title}"? This cannot be undone.`} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
