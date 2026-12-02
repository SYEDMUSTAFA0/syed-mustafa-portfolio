import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/ui";
import { ResumeForm } from "@/components/admin/ResumeForm";

export const dynamic = "force-dynamic";

export default async function ResumePage() {
  const [urlRow, dataRow] = await Promise.all([
    prisma.setting.findUnique({ where: { key: "resume_url" } }),
    prisma.setting.findUnique({ where: { key: "resume_data" } }),
  ]);
  const hasCustom = !!(dataRow?.value || (urlRow?.value && urlRow.value !== "/resume/Syed_Mustafa_Resume.pdf"));

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Resume"
        description="Upload a new PDF or point the Download Resume button at an external file."
      />
      <ResumeForm currentUrl={urlRow?.value ?? ""} hasCustom={hasCustom} />
    </div>
  );
}
