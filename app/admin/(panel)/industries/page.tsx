import { prisma } from "@/lib/prisma";
import { EntityManager, type FieldDef } from "@/components/admin/EntityManager";

export const dynamic = "force-dynamic";

const FIELDS: FieldDef[] = [
  { key: "name", label: "Industry name", required: true, placeholder: "e.g. E-commerce & Online Retail" },
  { key: "slug", label: "Slug (auto from name if blank)", placeholder: "e.g. ecommerce-retail" },
  { key: "description", label: "Short description", type: "textarea", full: true },
];

export default async function IndustriesPage() {
  const items = await prisma.industry.findMany({ orderBy: { order: "asc" } });
  return (
    <EntityManager
      entity="industries"
      title="Industries"
      description="Sectors shown in the public industry showcase. Order controls display order."
      fields={FIELDS}
      items={items}
      emptyTitle="No industries yet"
    />
  );
}
