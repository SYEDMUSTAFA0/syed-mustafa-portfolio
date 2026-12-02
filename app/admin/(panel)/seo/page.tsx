import { getSettings } from "@/lib/data";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default async function SeoPage() {
  const s = await getSettings();
  const v = (k: string) => s[k] ?? "";

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="SEO settings"
        description="Metadata used for search engines, social sharing (Open Graph / Twitter cards) and structured data."
      />
      <SettingsForm
        sections={[
          {
            title: "Search engine metadata",
            fields: [
              { name: "seo_title", label: "SEO title", defaultValue: v("seo_title") },
              { name: "seo_description", label: "Meta description", type: "textarea", rows: 3, defaultValue: v("seo_description") },
              { name: "seo_keywords", label: "Keywords (comma separated)", defaultValue: v("seo_keywords") },
            ],
          },
        ]}
      />
      <div className="card-surface mt-6 rounded-2xl p-6 text-sm text-fog">
        <p className="font-medium text-mist">Always included automatically</p>
        <ul className="mt-3 list-inside list-disc space-y-1 text-xs">
          <li>Dynamic sitemap.xml covering all published projects</li>
          <li>robots.txt (admin & API disallowed)</li>
          <li>Person + CreativeWork JSON-LD structured data</li>
          <li>Canonical URLs and Open Graph / Twitter cards</li>
        </ul>
      </div>
    </div>
  );
}
