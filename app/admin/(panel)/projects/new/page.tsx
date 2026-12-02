import { PageHeader } from "@/components/admin/ui";
import { ProjectForm } from "@/components/admin/ProjectForm";

export const dynamic = "force-dynamic";

export default function NewProjectPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="New project"
        description="Fill in the details, add images and a case study, then publish when ready."
      />
      <div className="card-surface rounded-2xl p-6 sm:p-8">
        <ProjectForm />
      </div>
    </div>
  );
}
