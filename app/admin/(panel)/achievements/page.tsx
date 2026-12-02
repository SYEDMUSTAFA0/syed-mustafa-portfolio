import { prisma } from "@/lib/prisma";
import { EntityManager, type FieldDef } from "@/components/admin/EntityManager";

export const dynamic = "force-dynamic";

const FIELDS: FieldDef[] = [
  { key: "title", label: "Achievement title", required: true, placeholder: "e.g. 25% faster page loads" },
  { key: "description", label: "Description", type: "textarea", full: true, placeholder: "What was accomplished and how" },
];

export default async function AchievementsPage() {
  const items = await prisma.achievement.findMany({ orderBy: { order: "asc" } });
  return (
    <EntityManager
      entity="achievements"
      title="Achievements"
      description="Verified wins and measurable outcomes — keep them factual."
      fields={FIELDS}
      items={items}
      emptyTitle="No achievements yet"
    />
  );
}
