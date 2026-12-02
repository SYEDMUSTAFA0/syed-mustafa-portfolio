import { prisma } from "@/lib/prisma";
import { EntityManager, type FieldDef } from "@/components/admin/EntityManager";

export const dynamic = "force-dynamic";

const FIELDS: FieldDef[] = [
  { key: "company", label: "Company", required: true, placeholder: "e.g. Synergos Tech Pvt Ltd" },
  { key: "role", label: "Role", required: true, placeholder: "e.g. Full Stack Developer" },
  { key: "startDate", label: "Start date", placeholder: "e.g. Dec 2025" },
  { key: "endDate", label: "End date", placeholder: "e.g. Jun 2024 (blank if current)" },
  { key: "location", label: "Location" },
  { key: "description", label: "Responsibilities", type: "textarea", full: true, placeholder: "One point per line" },
  { key: "technologies", label: "Technologies (comma separated)", type: "csv", full: true, placeholder: "Angular, TypeScript, MySQL" },
  { key: "current", label: "Current role", type: "checkbox" },
];

export default async function ExperiencePage() {
  const items = await prisma.experience.findMany({ orderBy: [{ order: "asc" }, { startDate: "desc" }] });
  return (
    <EntityManager
      entity="experience"
      title="Professional experience"
      description="Work history shown as an interactive timeline. Lower order appears first (most recent on top)."
      fields={FIELDS}
      items={items}
      emptyTitle="No experience entries yet"
    />
  );
}
