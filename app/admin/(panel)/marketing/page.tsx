import { prisma } from "@/lib/prisma";
import { EntityManager, type FieldDef } from "@/components/admin/EntityManager";

export const dynamic = "force-dynamic";

const CATEGORIES = [
  "Lead Generation",
  "E-commerce & Conversion",
  "Paid Advertising",
  "SEO & Organic Growth",
  "Analytics & Tracking",
];

const FIELDS: FieldDef[] = [
  { key: "name", label: "Service name", required: true, placeholder: "e.g. Technical SEO" },
  { key: "category", label: "Category", required: true, placeholder: CATEGORIES.join(", ") },
  { key: "description", label: "Description", type: "textarea", full: true },
];

export default async function MarketingPage() {
  const items = await prisma.marketingService.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }] });
  return (
    <EntityManager
      entity="marketing"
      title="Marketing services"
      description="Digital growth capabilities shown in the 'Development Meets Digital Growth' section. Grouped by category."
      fields={FIELDS}
      items={items}
      emptyTitle="No marketing services yet"
    />
  );
}
