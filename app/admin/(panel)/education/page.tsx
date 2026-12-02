import { prisma } from "@/lib/prisma";
import { EntityManager, type FieldDef } from "@/components/admin/EntityManager";

export const dynamic = "force-dynamic";

const FIELDS: FieldDef[] = [
  { key: "degree", label: "Degree / programme", required: true, placeholder: "e.g. BCA" },
  { key: "institution", label: "Institution / location" },
  { key: "period", label: "Period", placeholder: "e.g. 2019 – 2022" },
  { key: "description", label: "Notes", type: "textarea", full: true },
];

export default async function EducationPage() {
  const items = await prisma.education.findMany({ orderBy: { order: "asc" } });
  return (
    <EntityManager
      entity="education"
      title="Education"
      description="Degrees and programmes displayed on the public portfolio."
      fields={FIELDS}
      items={items}
      emptyTitle="No education entries yet"
    />
  );
}
