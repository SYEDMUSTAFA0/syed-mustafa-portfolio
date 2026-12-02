import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/ui";
import { ProjectForm } from "@/components/admin/ProjectForm";

export const dynamic = "force-dynamic";

export default async function NewProjectPage() {
  const [industries, services] = await Promise.all([
    prisma.industry.findMany({ orderBy: { order: "asc" }, select: { name: true } }),
    prisma.marketingService.findMany({ orderBy: { order: "asc" }, select: { name: true } }),
  ]);
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="New project"
        description="Fill in the details, add images and a case study, then publish when ready."
      />
      <div className="card-surface rounded-2xl p-6 sm:p-8">
        <ProjectForm industries={industries.map((i) => i.name)} marketingServices={services.map((s) => s.name)} />
      </div>
    </div>
  );
}
