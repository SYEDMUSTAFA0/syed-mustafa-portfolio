import { prisma } from "@/lib/prisma";
import { EntityManager, type FieldDef } from "@/components/admin/EntityManager";

export const dynamic = "force-dynamic";

const FIELDS: FieldDef[] = [
  { key: "title", label: "Certification title", required: true, placeholder: "e.g. Software Developer Certification" },
  { key: "issuer", label: "Issuer", placeholder: "e.g. NSDC" },
  { key: "year", label: "Year", placeholder: "e.g. 2023" },
];

export default async function CertificationsPage() {
  const items = await prisma.certification.findMany({ orderBy: { order: "asc" } });
  return (
    <EntityManager
      entity="certifications"
      title="Certifications & training"
      description="Credentials and training programmes shown on the public site."
      fields={FIELDS}
      items={items}
      emptyTitle="No certifications yet"
    />
  );
}
