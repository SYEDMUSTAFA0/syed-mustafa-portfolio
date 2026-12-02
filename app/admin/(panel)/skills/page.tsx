import { prisma } from "@/lib/prisma";
import { EntityManager, type FieldDef } from "@/components/admin/EntityManager";

export const dynamic = "force-dynamic";

const FIELDS: FieldDef[] = [
  { key: "name", label: "Skill name", required: true, placeholder: "e.g. Next.js" },
  { key: "category", label: "Category", required: true, placeholder: "e.g. Frontend" },
];

export default async function SkillsPage() {
  const items = await prisma.skill.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }] });
  return (
    <EntityManager
      entity="skills"
      title="Skills"
      description="Technical skills grouped by category on the public site. Order controls display within each group."
      fields={FIELDS}
      items={items}
      emptyTitle="No skills yet"
    />
  );
}
