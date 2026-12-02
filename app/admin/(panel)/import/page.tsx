import { PageHeader } from "@/components/admin/ui";
import { ImportForm } from "@/components/admin/ImportForm";

export const dynamic = "force-dynamic";

export default function ImportPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Import projects"
        description="Add projects manually or paste details from LinkedIn. Imported items are saved as drafts — nothing goes live until you publish it."
      />
      <ImportForm />
    </div>
  );
}
