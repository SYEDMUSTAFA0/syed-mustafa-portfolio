import { PageHeader } from "@/components/admin/ui";
import { SmartImport } from "@/components/admin/SmartImport";

export const dynamic = "force-dynamic";

export default function ImportPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Import projects"
        description="Import from a live URL (Open Graph metadata is fetched automatically), bulk-import JSON/CSV, or enter details manually. Everything is saved as a draft — nothing goes live until you publish it."
      />
      <SmartImport />
    </div>
  );
}
