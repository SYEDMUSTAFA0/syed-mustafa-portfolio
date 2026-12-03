import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader, Badge, statusTone } from "@/components/admin/ui";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { DeleteButton } from "@/components/admin/client";
import { deleteProjectAction } from "@/app/admin/actions/content";
import { ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const [project, industries, services] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      include: { images: { orderBy: { order: "asc" } } },
    }),
    prisma.industry.findMany({ orderBy: { order: "asc" }, select: { name: true } }),
    prisma.marketingService.findMany({ orderBy: { order: "asc" }, select: { name: true } }),
  ]);
  if (!project) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title={project.title}
        description={`Editing project · ${project.slug}`}
        actions={
          <div className="flex items-center gap-2">
            <Badge tone={statusTone(project.status)}>{project.status.toLowerCase()}</Badge>
            <a
              href={`/projects/${project.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs text-fog hover:border-electric hover:text-mist"
            >
              Preview <ExternalLink size={12} />
            </a>
          </div>
        }
      />
      {saved === "1" && (
        <p className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          Project created — it is live if set to Published.
        </p>
      )}
      <div className="card-surface rounded-2xl p-6 sm:p-8">
        <ProjectForm
          project={{
            ...project,
            images: project.images.map((i) => ({ url: i.url, caption: i.caption })),
          }}
          industries={industries.map((i) => i.name)}
          marketingServices={services.map((s) => s.name)}
        />
      </div>
      <div className="mt-6 flex justify-end">
        <DeleteButton
          action={deleteProjectAction}
          id={project.id}
          confirmText={`Delete "${project.title}" permanently? This cannot be undone.`}
        />
      </div>
    </div>
  );
}
